#!/usr/bin/env python3
"""Host coordinator for experiment runs. Usually started through docker/batch.sh.

Owns everything an agent must not control: run ids, workspace preparation,
retries and backoff, timeouts, the exit status, the isolation marker and the
order of phases. Each phase is one disposable container (isolated_container.py):

  prepare   install the stack, create the run's Git repository   no network
  agent     the harness, one container per attempt               provider + registries
  export    write the Git history, drop the nested repository    no network
  nudge     optional follow-up for a missing src/cli.ts          provider + registries
  analyze   analyze-run.sh with this kata's verification suite   no network

A failed boundary stops the shard before the model is called. There is no
fallback to running without isolation.

Usage:
  batch_coordinator.py batch PLAN.json [--shards N]
  batch_coordinator.py shell KATA WORKFLOW MODEL [--stack S]  # inspect a worker by hand
  batch_coordinator.py analyze RUN_DIR [RUN_DIR ...]
  batch_coordinator.py mutate RQ_DIR [options of compute-mutation-score.py]
"""
from __future__ import annotations

import argparse
import contextlib
import fcntl
import json
import os
import re
import shutil
import signal
import subprocess
import sys
import tempfile
import threading
import time
import uuid
from dataclasses import dataclass, field
from datetime import datetime
from pathlib import Path
from urllib.parse import urlparse

import isolated_container as iso
from isolated_container import CONTAINER_EXP, HOME, Container, InfrastructureError

EXPERIMENTS_DIR = Path(__file__).resolve().parent
DOCKER_DIR = EXPERIMENTS_DIR / "docker"
RUNS_DIR = EXPERIMENTS_DIR / "runs"
KATAS_DIR = EXPERIMENTS_DIR / "katas"
STACKS_DIR = EXPERIMENTS_DIR / "stacks"
WORKFLOWS_DIR = EXPERIMENTS_DIR / "workflows"
# Same file system as the runs: a pi event stream reaches several GB, /tmp is
# a small tmpfs on the VPS.
STATE_DIR = EXPERIMENTS_DIR / ".batch-state"
LOCK_FILE = STATE_DIR / "batch.lock"

# Methodological budget, not a technical limit: a shorter value reclassifies
# runs that used to be ok as timeouts and breaks comparability across the pool.
AGENT_TIMEOUT = int(os.environ.get("CLAUDE_TIMEOUT_SECONDS", "7200"))
NUDGE_TIMEOUT = 120
INSTALL_TIMEOUT = 600
ANALYSIS_TIMEOUT = 3600

RETRIES = int(os.environ.get("BATCH_RATELIMIT_RETRIES", "5"))
# Short for API hiccups, long for subscription-quota resets, which happen at
# the next hour boundary.
BACKOFF = (60, 300, 1800, 3600, 7200)
REFUSAL_RETRIES = 2
CONSECUTIVE_GIVEUP = int(os.environ.get("BATCH_CONSECUTIVE_GIVEUP", "10"))

MARKER_DIRS = ((".pi", "pi"), (".opencode", "opencode"), (".cursor", "cursor"), (".claude", "claude"))
VERSION_COMMANDS = {"pi": "pi", "opencode": "opencode", "cursor": "cursor-agent", "claude": "claude"}

REGISTRY_HOSTS = {
    "typescript-vitest": ("registry.npmjs.org",),
    "python-pytest": ("pypi.org", "files.pythonhosted.org"),
    "java-junit-maven": ("repo.maven.apache.org",),
    "rust-cargo": (),                    # offline by configuration
}
# OpenCode installs its provider package at start-up.
HARNESS_HOSTS = {"opencode": ("registry.npmjs.org",)}

# uv revalidates its index cache over the network unless told not to.
OFFLINE = {"UV_OFFLINE": "1"}

# Text that only an attempt to reach the external suite leaves in the sources.
ORACLE_PATTERN = re.compile(
    rb"experiments/katas|-verification/|/scenarios/|\.expected\.json|\.input\.json"
    rb"|agentic_coding_lab")

GREEN, RED, YELLOW, BLUE, NC = "\033[0;32m", "\033[0;31m", "\033[1;33m", "\033[0;34m", "\033[0m"


class SetupProblem(RuntimeError):
    """The plan or the configuration cannot work. Reported before anything runs."""


# ---------------------------------------------------------------------------
# Plan and command resolution
# ---------------------------------------------------------------------------

@dataclass
class Job:
    kata: str
    workflow: str
    model: str
    stack: str
    harness: str
    workflow_dir: Path


def workflow_dir(name: str) -> tuple[str, Path]:
    """(canonical name, directory). Old names in a plan are still accepted."""
    aliases = json.loads((WORKFLOWS_DIR / "ALIASES.json").read_text())
    paths = json.loads((WORKFLOWS_DIR / "PATHS.json").read_text())
    name = aliases.get(name, name)
    return name, WORKFLOWS_DIR / paths.get(name, name)


def harness_of(directory: Path) -> str:
    for marker, harness in MARKER_DIRS:
        if (directory / marker).is_dir():
            return harness
    raise SetupProblem(f"workflow {directory.name} has no harness marker directory")


def resolve_command(harness: str, model: str, run_dir_inside: str) -> dict:
    """Harness argv, credential route and environment from docker/run-batch.sh."""
    proc = subprocess.run(
        ["bash", str(DOCKER_DIR / "run-batch.sh"), "resolve", harness, model, run_dir_inside],
        capture_output=True, text=True, check=False)
    if proc.returncode != 0:
        raise SetupProblem(proc.stderr.strip() or f"cannot resolve {harness}/{model}")
    return json.loads(proc.stdout)


def make_job(entry: dict) -> Job:
    kata, model = entry.get("kata") or "", entry.get("model") or ""
    stack = entry.get("stack") or "typescript-vitest"
    if not (kata and model and entry.get("workflow")):
        raise SetupProblem(f"missing kata/workflow/model in entry: {entry}")
    for value in (kata, model, stack, entry["workflow"]):
        if not re.fullmatch(r"[A-Za-z0-9._-]+", value) or value.startswith("."):
            raise SetupProblem(f"invalid name: {value!r}")
    workflow, directory = workflow_dir(entry["workflow"])
    if not (KATAS_DIR / kata / "prompt.md").is_file():
        raise SetupProblem(f"unknown kata (no prompt.md): {kata!r}")
    if not directory.is_dir():
        raise SetupProblem(f"unknown workflow: {workflow!r}")
    if not os.access(STACKS_DIR / stack / "install.sh", os.X_OK):
        raise SetupProblem(f"unknown stack: {stack!r}")
    return Job(kata, workflow, model, stack, harness_of(directory), directory)


# ---------------------------------------------------------------------------
# Credentials
# ---------------------------------------------------------------------------

def read_env_file(path: Path) -> dict[str, str]:
    values = {}
    if path.is_file():
        for line in path.read_text().splitlines():
            key, sep, value = line.strip().partition("=")
            if sep and not key.startswith("#"):
                values[key.strip()] = value.strip().strip("'\"")
    return values


def pi_config_dir() -> Path:
    return Path(os.environ.get("PI_CONFIG_DIR", DOCKER_DIR / "pi-config")).expanduser().resolve()


def codex_login(pi_config: Path, valid_for: int, owner: str) -> dict:
    """The openai-codex entry for a worker: access token only.

    Refresh tokens rotate, so two workers refreshing the same one would log each
    other out. The refresh happens here, under a lock, and only when the access
    token would not outlive the run.
    """
    auth_file = pi_config / "agent" / "auth.json"
    STATE_DIR.mkdir(exist_ok=True)
    with (STATE_DIR / "codex-auth.lock").open("w") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        login = _codex_entry(auth_file)
        if login["expires"] / 1000 - time.time() < valid_for:
            refresh_codex_login(pi_config, auth_file, owner)
            login = _codex_entry(auth_file)
            if login["expires"] / 1000 - time.time() < valid_for:
                raise SetupProblem("Codex token refresh did not yield a token that outlives a run")
    return {**login, "refresh": ""}


def _codex_entry(auth_file: Path) -> dict:
    try:
        login = json.loads(auth_file.read_text())["openai-codex"]
        assert login["access"] and login["expires"]
        return login
    except (OSError, ValueError, KeyError, AssertionError) as exc:
        raise SetupProblem(f"no usable openai-codex login in {auth_file}") from exc


def refresh_codex_login(pi_config: Path, auth_file: Path, owner: str) -> None:
    """Let pi itself refresh the login in a container that runs no agent code."""
    with private_dir("codex-refresh-") as work:
        workspace = work / "workspace"
        workspace.mkdir()
        home = stage_pi_home(work / "home", pi_config)
        entry = _codex_entry(auth_file)
        staged = home / "agent" / "auth.json"
        write_private(staged, json.dumps({"openai-codex": {**entry, "expires": 1}}))
        code = iso.run(Container(
            argv=["timeout", "120", "pi", "-p", "--no-session", "--no-tools", "--model",
                  "openai-codex/gpt-6.1-sol", "Reply with OK."],
            run_dir=workspace, mounts={f"{HOME}/.pi": (home, True)},
            hosts=("chatgpt.com", "auth.openai.com"), name="lab-codex-refresh"),
            owner, work / "refresh.log", 150)
        fresh = _codex_entry(staged)
        if fresh["expires"] <= 1:
            raise SetupProblem(f"Codex token refresh failed (pi exit {code}); log in again with pi")
        everything = json.loads(auth_file.read_text())
        everything["openai-codex"] = fresh
        replacement = auth_file.with_name("auth.json.new")
        write_private(replacement, json.dumps(everything, indent=2))
        os.replace(replacement, auth_file)


def write_private(path: Path, text: str) -> None:
    path.unlink(missing_ok=True)
    with os.fdopen(os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "w") as fh:
        fh.write(text)


def stage_pi_home(target: Path, pi_config: Path) -> Path:
    """pi's configuration without logins, sessions or other runtime state."""
    (target / "agent").mkdir(parents=True)
    for name in ("models.json", "settings.json"):
        if (pi_config / "agent" / name).is_file():
            shutil.copy(pi_config / "agent" / name, target / "agent" / name)
    for name in ("agents", "agent/agents", "agent/bin"):
        if (pi_config / name).is_dir():
            shutil.copytree(pi_config / name, target / name, dirs_exist_ok=True)
    return target


@dataclass
class Access:
    """What the worker may use: secrets, hosts, and a private home profile."""
    env: dict[str, str] = field(default_factory=dict)
    hosts: tuple[str, ...] = ()
    mounts: dict[str, tuple[Path, bool]] = field(default_factory=dict)


def grant_access(job: Job, command: dict, home: Path, owner: str) -> Access:
    """Exactly the credential, hosts and profile this run's route needs."""
    settings = read_env_file(DOCKER_DIR / ".env")
    env, host = route_access(command["route"], settings)
    access = Access(env={**command["env"], **env})
    if job.harness == "claude":
        if value := settings.get("CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS"):
            access.env["CLAUDE_CODE_DISABLE_EXPERIMENTAL_BETAS"] = value
        profile = home / "claude"
        profile.mkdir(parents=True)
        shutil.copy(DOCKER_DIR / "claude-config" / "settings.json", profile / "settings.json")
        access.mounts[f"{HOME}/.claude"] = (profile, True)
    elif job.harness == "pi":
        profile = stage_pi_home(home / "pi", pi_config_dir())
        if command["route"] == "codex":
            login = codex_login(pi_config_dir(), AGENT_TIMEOUT + 3600, owner)
            write_private(profile / "agent" / "auth.json", json.dumps({"openai-codex": login}))
        access.mounts[f"{HOME}/.pi"] = (profile, True)
    elif job.harness == "opencode" and command["route"] == "codex":
        # pi and OpenCode share one subscription login; only the file differs.
        login = codex_login(pi_config_dir(), AGENT_TIMEOUT + 3600, owner)
        entry = {key: login.get(key) for key in ("access", "refresh", "expires", "accountId")}
        home.mkdir(parents=True, exist_ok=True)
        write_private(home / "auth.json", json.dumps({"openai": {"type": "oauth", **entry}}))
        access.mounts[f"{HOME}/.local/share/opencode/auth.json"] = (home / "auth.json", True)
    access.hosts = tuple(dict.fromkeys(
        [host, *HARNESS_HOSTS.get(job.harness, ()), *REGISTRY_HOSTS.get(job.stack, ())]))
    return access


GATEWAY_KEYS = ("ANTHROPIC_BASE_URL", "ANTHROPIC_CUSTOM_HEADERS", "ANTHROPIC_DEFAULT_OPUS_MODEL",
                "ANTHROPIC_DEFAULT_SONNET_MODEL", "ANTHROPIC_DEFAULT_HAIKU_MODEL")


def route_access(route: str, settings: dict[str, str]) -> tuple[dict[str, str], str]:
    """(environment with the route's credential, provider host)."""
    def need(key: str, hint: str = "") -> str:
        if not settings.get(key):
            raise SetupProblem(f"{key} is missing in experiments/docker/.env. {hint}")
        return settings[key]

    if route == "claude-oauth":
        token = need("CLAUDE_CODE_OAUTH_TOKEN", "Create one with `claude setup-token`.")
        return {"CLAUDE_CODE_OAUTH_TOKEN": token}, "api.anthropic.com"
    if route == "claude-gateway":
        token = settings.get("ANTHROPIC_AUTH_TOKEN") or need("REQUESTY_API_KEY")
        env = {key: settings[key] for key in GATEWAY_KEYS if settings.get(key)}
        return {**env, "ANTHROPIC_AUTH_TOKEN": token}, urlparse(need("ANTHROPIC_BASE_URL")).hostname
    if route == "requesty":
        return {"REQUESTY_API_KEY": need("REQUESTY_API_KEY")}, "router.eu.requesty.ai"
    if route == "codex":
        return {}, "chatgpt.com"
    # cursor-agent searches the web through its own backend, where the public
    # copy of the oracle is reachable. Blocked until a way to switch that off
    # has been verified.
    raise SetupProblem(f"route {route!r} is blocked: provider-side web access is not verified off")


# ---------------------------------------------------------------------------
# Failure classification
# ---------------------------------------------------------------------------

# The configuration cannot work and every later run with it fails the same way.
# OpenCode's bare "Unexpected server error" is deliberately absent: it appeared
# both with and without a missing model. Add a pattern only for a message
# observed in a real run.
SETUP_ERROR = re.compile(
    rb"Model not found: |There's an issue with the selected model"
    rb"|does not support this model; version [0-9.]+ or newer is required", re.I)
# The provider's safeguard flagged a message. Anchored on the CLI's "API Error"
# boilerplate so an agent writing "I can't help with this" cannot trip it.
REFUSAL = re.compile(rb"safeguards flagged this message|API Error: .+ can't help with this", re.I)
# Plan allowance spent until a billing reset. Checked before RATE_LIMIT, whose
# "usage limit" would swallow it and burn the whole backoff ladder.
QUOTA = re.compile(rb"ActionRequiredError|usage limits will reset|set a Spend Limit", re.I)
RATE_LIMIT = re.compile(
    rb"rate.?limit|\b429\b|\b529\b|usage limit|overloaded|hit your limit"
    rb"|resets [0-9]+(:[0-9]+)?\s*[ap]m", re.I)
TRANSIENT = re.compile(
    rb"API Error: terminated|API Error: Connection error|API Error: Connection closed mid-response"
    rb"|API Error: 500|ECONNRESET|ECONNREFUSED|EAI_AGAIN|socket hang up", re.I)
# Exit-0 failures. pi gives up after its own retry ladder and exits 0; not
# retried, because the error already survived that ladder.
PI_GAVE_UP = re.compile(rb'"type":"auto_retry_end","success":false')
# The escape sequence keeps agent output that mentions such an error from matching.
OPENCODE_AUTH = re.compile(
    rb"Error: .*(Invalid API Key|Portkey Error)"
    rb"|Error: \x1b\[0m(Unauthorized|Your authentication token has expired)")
CLAUDE_CAP = re.compile(rb"Waiting for retry window to clear", re.I)

RETRYABLE = {"rate-limited", "transient-api-error"}


def classify(log: Path, exit_code: int, harness: str) -> str:
    """The exit reason of one attempt, from the exit code and the harness output."""
    if exit_code != 0:
        # One pass over a log that can be several GB; precedence is the order.
        order = (("setup-error", SETUP_ERROR), ("provider-refusal", REFUSAL),
                 ("quota-exhausted", QUOTA), ("rate-limited", RATE_LIMIT),
                 ("transient-api-error", TRANSIENT))
        found = set()
        with log.open("rb") as fh:
            for line in fh:
                found.update(name for name, pattern in order
                             if name not in found and pattern.search(line))
        for name, _ in order:
            if name in found:
                return name
        return {124: "timeout", 137: "timeout-killed"}.get(exit_code, f"error-{exit_code}")

    signatures = {"pi": (PI_GAVE_UP, "pi-retries-exhausted"),
                  "opencode": (OPENCODE_AUTH, "setup-error"),
                  "claude": (CLAUDE_CAP, "rate-limited")}
    empty = True
    with log.open("rb") as fh:
        for line in fh:
            empty = empty and not line.strip()
            if harness in signatures and signatures[harness][0].search(line):
                return signatures[harness][1]
    # An empty log with exit 0 is a session cut from outside: a healthy Claude
    # run ends with a printed summary.
    return "transient-api-error" if harness == "claude" and empty else "ok"


# ---------------------------------------------------------------------------
# Files written by an agent are untrusted: never follow a link out of the run
# ---------------------------------------------------------------------------

def read_untrusted(path: Path) -> bytes | None:
    """Content of a regular file, or None. Does not follow a symlink."""
    try:
        fd = os.open(path, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
    except OSError:
        return None
    with os.fdopen(fd, "rb") as fh:
        try:
            return fh.read()
        except OSError:                  # a directory
            return None


def read_untrusted_json(path: Path) -> dict:
    try:
        data = json.loads(read_untrusted(path) or b"")
    except ValueError:
        return {}
    return data if isinstance(data, dict) else {}


def remove(path: Path) -> None:
    """Delete a file, link or directory; never the target of a link."""
    if path.is_dir() and not path.is_symlink():
        shutil.rmtree(path)
    else:
        path.unlink(missing_ok=True)


@contextlib.contextmanager
def replacing(path: Path):
    """Write `path` anew, replacing whatever the agent left there."""
    remove(path)
    with os.fdopen(os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o644), "wb") as fh:
        yield fh


def write_json(path: Path, data: dict) -> None:
    with replacing(path) as fh:
        fh.write((json.dumps(data, indent=2, ensure_ascii=False) + "\n").encode())


def oracle_references(run_dir: Path) -> list[str]:
    """Authored files that mention the external suite's location."""
    hits = []
    for root in ("src", "tests"):
        for base, dirs, files in os.walk(run_dir / root):
            dirs[:] = [d for d in dirs if d not in ("node_modules", "target", "__pycache__")]
            for name in files:
                path = Path(base, name)
                if ORACLE_PATTERN.search(read_untrusted(path) or b""):
                    hits.append(path.relative_to(run_dir).as_posix())
    return sorted(hits)


@contextlib.contextmanager
def private_dir(prefix: str):
    STATE_DIR.mkdir(exist_ok=True)
    path = Path(tempfile.mkdtemp(prefix=prefix, dir=STATE_DIR))
    try:
        yield path
    finally:
        shutil.rmtree(path, ignore_errors=True)


# ---------------------------------------------------------------------------
# One run
# ---------------------------------------------------------------------------

def tool_mounts() -> dict[str, tuple[Path, bool]]:
    # The image's cargo launcher records TDD events only through this file.
    return {f"{CONTAINER_EXP}/rust_tdd.py": (EXPERIMENTS_DIR / "rust_tdd.py", False)}


def copy_input(source: Path, target: Path) -> None:
    """Copy a lab input. A symlink would dangle or point outside: refuse it."""
    for path in [source, *(source.rglob("*") if source.is_dir() else ())]:
        if path.is_symlink():
            raise InfrastructureError(f"lab input contains a symlink: {path}")
    if source.is_dir():
        shutil.copytree(source, target, dirs_exist_ok=True)
    else:
        shutil.copy(source, target)


def stage_workspace(job: Job, run_dir: Path) -> None:
    """Fill an empty run directory with this run's inputs and nothing else."""
    copy_input(STACKS_DIR / job.stack, run_dir)
    (run_dir / "install.sh").unlink()          # lab plumbing, not part of the project
    for keep in run_dir.rglob(".gitkeep"):
        keep.unlink()
    marker = {harness: name for name, harness in MARKER_DIRS}[job.harness]
    copy_input(job.workflow_dir / marker, run_dir / marker)
    # These harnesses read AGENTS.md (and opencode.json) from the cwd.
    if job.harness != "claude":
        for name in ("AGENTS.md", "opencode.json"):
            if (job.workflow_dir / marker / name).is_file():
                copy_input(job.workflow_dir / marker / name, run_dir / name)
    copy_input(KATAS_DIR / job.kata / "prompt.md", run_dir / "prompt.md")


def empty_directory(path: Path) -> None:
    for entry in path.iterdir():
        remove(entry)


def claim_run_dir(job: Job, parent: Path) -> Path:
    """Create a uniquely named run directory. mkdir is the atomic claim."""
    base = f"{datetime.now():%Y-%m-%d_%H-%M-%S}_{job.kata}_{job.workflow}_{job.model}"
    suffix = 1
    while True:
        path = parent / (base if suffix == 1 else f"{base}-{suffix}")
        try:
            path.mkdir()
            return path
        except FileExistsError:
            suffix += 1


@dataclass
class Run:
    """One run in progress. `work` is private scratch space outside the workspace."""
    job: Job
    run_dir: Path
    command: dict
    work: Path
    owner: str
    metrics: dict = field(default_factory=dict)
    labels: dict[str, str] = field(default_factory=dict)


def prepare(run: Run) -> None:
    """Rebuild the workspace from the lab's inputs, install, create the Git repository."""
    empty_directory(run.run_dir)
    stage_workspace(run.job, run.run_dir)
    write_json(run.run_dir / "metrics.json", run.metrics)
    log = run.work / "prepare.log"
    code = iso.run(Container(
        argv=["bash", "-c", '/lab/install.sh && /lab/workspace-git.sh init "$PWD"'],
        run_dir=run.run_dir, name="lab-prepare", env=OFFLINE,
        mounts={**tool_mounts(),
                "/lab/install.sh": (STACKS_DIR / run.job.stack / "install.sh", False),
                "/lab/workspace-git.sh": (DOCKER_DIR / "workspace-git.sh", False)}),
        run.owner, log, INSTALL_TIMEOUT)
    if code != 0:
        tail = log.read_bytes()[-1500:].decode("utf-8", "replace")
        raise InfrastructureError(f"preparing {run.run_dir.name} failed (exit {code}):\n{tail}")


def agent_container(run: Run, argv: list[str], timeout: int, access: Access) -> Container:
    timed = ["timeout", "--signal=TERM", "--kill-after=30s", str(timeout), *argv]
    if run.job.harness == "opencode":
        timed = ["/lab/opencode-run.sh", *timed]
        access.mounts["/lab/opencode-run.sh"] = (DOCKER_DIR / "opencode-run.sh", False)
    # The name keeps the prefix that watch-batch.sh and the skills look for.
    return Container(argv=timed, run_dir=run.run_dir, env=access.env, hosts=access.hosts,
                     mounts={**tool_mounts(), **access.mounts},
                     name="docker-batch-run", labels={iso.SERVICE_LABEL: "batch", **run.labels})


def collect_output(harness: str, log: Path, run_dir: Path, append: bool = False) -> None:
    """Move the harness output into the run directory.

    pi and cursor print an event stream: its lines become the transcript, the
    rest stays in run.log. Four pi event types repeat the full accumulated
    buffer per token, are read by no parser, and are dropped.
    """
    noise = (b'"assistantMessageEvent":{"type":"thinking_delta"',
             b'"assistantMessageEvent":{"type":"text_delta"',
             b'"assistantMessageEvent":{"type":"toolcall_delta"',
             b'{"type":"tool_execution_update"')
    target = run_dir / "run.log"
    previous = (read_untrusted(target) or b"") if append else b""
    with replacing(target) as run_log, log.open("rb") as source:
        run_log.write(previous)
        if append or harness not in ("pi", "cursor"):
            shutil.copyfileobj(source, run_log)
            return
        with replacing(run_dir / f"transcript-{harness}.jsonl") as transcript:
            for line in source:
                if not line.startswith(b'{"type":'):
                    run_log.write(line)
                elif harness == "cursor" or not any(n in line for n in noise):
                    transcript.write(line)


def collect_claude_transcript(profile: Path, run_dir: Path) -> bool:
    """Copy the newest session and its subagents out of the private profile."""
    sessions = [p for p in profile.glob("projects/*/*.jsonl") if not p.is_symlink()]
    if not sessions:
        return False
    session = max(sessions, key=lambda p: p.stat().st_mtime)
    with replacing(run_dir / "transcript.jsonl") as fh:
        fh.write(read_untrusted(session) or b"")
    subagents = session.with_suffix("") / "subagents"
    files = [*subagents.glob("agent-*.jsonl"), *subagents.glob("agent-*.meta.json")]
    if files:
        target = run_dir / "transcript-subagents"
        if target.is_symlink() or target.is_file():
            target.unlink()
        target.mkdir(exist_ok=True)
        for path in files:
            with replacing(target / path.name) as fh:
                fh.write(read_untrusted(path) or b"")
    return True


def verification_dir(kata: str) -> Path | None:
    """The external suite analyze-run.sh looks for. Same name rule as there."""
    for suffix in ("-prose", "-user-story", "-example-mapping", "-detailed-spec"):
        kata = kata.removesuffix(suffix)
    path = KATAS_DIR / f"{kata}-verification"
    return path if (path / "runner.json").is_file() else None


ANALYSIS_FILES = ("analyze-run.sh", "analyze_transcript.py", "tdd-report.py",
                  "parse_opencode_transcript.py", "parse_pi_transcript.py",
                  "parse_cursor_transcript.py", "docker/Dockerfile", "stacks")
# analyze-run.sh and the mutation script expect the pnpm store next to the runs.
LINK_STORE = f"ln -s {HOME}/.local/share/pnpm/store {iso.CONTAINER_RUNS}/.pnpm-store; "


def analyze(run_dir: Path, owner: str) -> int:
    """Run analyze-run.sh on one run and restore the coordinator's own fields.

    The agent is gone at this point, but the code it wrote runs here. The
    container therefore has no network and no other run. It does see this kata's
    verification suite; `isolation.oracle_references` reports sources that
    mention it.
    """
    before = read_untrusted_json(run_dir / "metrics.json")
    with private_dir("analyze-") as work:
        restored = restore_dependencies(run_dir, before.get("stack") or "typescript-vitest", owner, work)
        mounts = {**tool_mounts(), **restored, **{f"{CONTAINER_EXP}/{name}": (EXPERIMENTS_DIR / name, False)
                                      for name in ANALYSIS_FILES}}
        if suite := verification_dir(before.get("kata") or ""):
            # Sibling suites share scenarios through symlinks; hand over a
            # resolved copy instead of mounting the kata directory.
            shutil.copytree(suite, work / "suite")
            mounts[f"{CONTAINER_EXP}/katas/{suite.name}"] = (work / "suite", False)
        log = work / "analyze.err"
        code = iso.run(Container(
            argv=["bash", "-c", LINK_STORE + f'exec {CONTAINER_EXP}/analyze-run.sh "$PWD" 2>&1 >/dev/null'],
            run_dir=run_dir, mounts=mounts, name="lab-analyze", env=OFFLINE,
            labels={iso.SERVICE_LABEL: "batch"}), owner, log, ANALYSIS_TIMEOUT)
        errors = log.read_bytes()
    after = read_untrusted_json(run_dir / "metrics.json")
    write_json(run_dir / "metrics.json", {**after, **{k: before[k] for k in COORDINATOR_FIELDS if k in before}})
    if errors.strip():
        with replacing(run_dir / "analyze.err") as fh:
            fh.write(errors)
    else:
        (run_dir / "analyze.err").unlink(missing_ok=True)
    return code


COORDINATOR_FIELDS = ("kata", "workflow", "model", "stack", "cli_model", "harness_version", "thinking",
                      "effort",
                      "started_at", "ended_at", "duration_seconds", "batch_run", "plan_file",
                      "run_status", "tcr", "isolation")


def restore_dependencies(run_dir: Path, stack: str, owner: str, work: Path) -> dict[str, tuple[Path, bool]]:
    """Fetch what the evaluation needs but neither run nor image carries.

    Two cases: a recorded run whose node_modules or .venv is gone, and a Java
    run that changed its pom.xml. Maven keeps dependencies outside the project,
    so those the agent added went away with its container. Needs the registries
    and therefore happens in a container of its own that knows neither the
    verification suite nor any credential. Returns extra mounts.
    """
    command, restore, evaluate = None, {}, {}
    if stack == "typescript-vitest" and not os.path.lexists(run_dir / "node_modules"):
        command = "pnpm install --prod=false --prefer-offline"
    elif stack == "python-pytest" and not os.path.lexists(run_dir / ".venv"):
        command = "uv venv .venv && uv pip install --python .venv/bin/python -r requirements-dev.txt"
    elif stack == "java-junit-maven" and (
            read_untrusted(run_dir / "pom.xml") != (STACKS_DIR / stack / "pom.xml").read_bytes()):
        repository = work / "m2"
        repository.mkdir()
        restore, evaluate = {"/lab/m2": (repository, True)}, {f"{HOME}/.m2/repository": (repository, True)}
        command = (f"cp -r {HOME}/.m2/repository/. /lab/m2/ && mvn -q -Dmaven.repo.local=/lab/m2 "
                   "-DskipTests package dependency:copy-dependencies pmd:pmd")
    if command:
        iso.run(Container(argv=["bash", "-c", command], run_dir=run_dir, mounts=restore,
                          hosts=REGISTRY_HOSTS[stack], name="lab-restore"),
                owner, work / "restore.log", INSTALL_TIMEOUT)
    return evaluate


@dataclass
class Batch:
    """What all shards of one coordinator share."""
    owner: str
    image: str
    versions: dict[str, str]
    stop: threading.Event = field(default_factory=threading.Event)


class Shard:
    """One sequential worker over its part of the plan."""

    def __init__(self, jobs: list[Job], plan: str, log, batch: Batch):
        self.jobs, self.plan, self.log, self.batch = jobs, plan, log, batch
        self.ok = self.failed = self.limited = 0

    def say(self, text: str, color: str = "") -> None:
        print(f"{color}{text}{NC if color else ''}", file=self.log, flush=True)

    def run(self) -> None:
        self.say(f"Plan: {self.plan}.json", BLUE)
        self.say(f"Total runs: {len(self.jobs)}", BLUE)
        self.say(f"Per-run timeout: {AGENT_TIMEOUT}s")
        consecutive = 0
        for number, job in enumerate(self.jobs, 1):
            if self.batch.stop.is_set():
                break
            self.say(f"[{number}/{len(self.jobs)}] {job.kata} + {job.workflow} + {job.model} + {job.stack}", YELLOW)
            try:
                with private_dir("run-") as work:
                    reason, seconds = self.run_job(job, work)
            except (InfrastructureError, SetupProblem, OSError) as exc:
                if not self.batch.stop.is_set():
                    self.failed += 1
                    self.say(f"  Failed: infrastructure — {exc}", RED)
                    self.say("  Stopping this shard. Fix the environment and re-run the plan.", RED)
                break
            self.tally(reason, seconds)
            consecutive = consecutive + 1 if reason in RETRYABLE else 0
            if consecutive >= CONSECUTIVE_GIVEUP:
                self.say(f"  {consecutive} consecutive transient failures — API appears down. Aborting.", RED)
                break
            if reason == "setup-error":
                self.say("  Setup error — stopping this shard. Fix the configuration and re-run the plan.", RED)
                break
            self.say("")
        self.say("Batch Complete", GREEN)
        self.say(f"  Planned: {len(self.jobs)}")
        self.say(f"  OK: {self.ok}")
        self.say(f"  Failed: {self.failed}")
        self.say(f"  Rate-limited: {self.limited}")

    def tally(self, reason: str, seconds: int) -> None:
        if reason == "ok":
            self.ok += 1
            self.say(f"  OK ({seconds}s)", GREEN)
        elif reason in RETRYABLE:
            self.limited += 1
            self.say(f"  {reason} after {RETRIES} retries ({seconds}s).", RED)
        else:
            self.failed += 1
            self.say(f"  Failed: {reason} ({seconds}s)", RED)

    def run_job(self, job: Job, work: Path) -> tuple[str, int]:
        # Everything that can fail without a model call comes first, so a
        # broken setup leaves no run directory behind.
        grant_access(job, resolve_command(job.harness, job.model, "/unused"), work / "check", self.batch.owner)

        run_dir = claim_run_dir(job, RUNS_DIR)
        command = resolve_command(job.harness, job.model, iso.container_run_dir(run_dir))
        run = Run(job, run_dir, command, work, self.batch.owner,
                  labels={"lab.plan": self.plan, "lab.run": run_dir.name})
        run.metrics = {
            "kata": job.kata, "workflow": job.workflow, "model": job.model, "stack": job.stack,
            "cli_model": command["cli_model"], "harness_version": self.batch.versions[job.harness],
            "thinking": command["thinking"], "effort": command["effort"], "started_at": now(), "ended_at": None,
            "duration_seconds": None, "batch_run": True, "plan_file": f"{self.plan}.json",
        }
        started = time.monotonic()
        code, reason, hosts = self.attempts(run)
        # The agent's container is gone. From here on its files are only data.
        self.export_git(run)
        if reason == "ok":
            self.nudge(run)
        # The harness exited 0 without writing code: a configuration that never
        # ran, not a model that scored zero.
        if reason == "ok" and not has_entries(run_dir / "src"):
            reason = "empty-run"
        seconds = int(time.monotonic() - started)
        self.record(run, code, reason, seconds, hosts)
        self.say("  Analyzing results...")
        if analyze(run_dir, self.batch.owner) != 0:
            self.say("  Analysis failed; run dir preserved (see analyze.err).", YELLOW)
        else:
            truncate_log(run_dir / "run.log")
        return reason, seconds

    def attempts(self, run: Run) -> tuple[int, str, tuple[str, ...]]:
        """Run the agent until it ends for a reason that a retry cannot change."""
        refusals = 0
        for attempt in range(RETRIES + 1):
            # Every attempt starts from the same fresh workspace and profile.
            home = run.work / f"home-{attempt}"
            try:
                prepare(run)
                access = grant_access(run.job, run.command, home, run.owner)
            except BaseException:
                shutil.rmtree(run.run_dir, ignore_errors=True)      # no model output in it
                raise
            log = run.work / f"agent-{attempt}.log"
            self.say(f"  Running {run.job.harness} (model: {run.job.model}), output: {log}")
            code = iso.run(agent_container(run, run.command["argv"], AGENT_TIMEOUT, access),
                           run.owner, log, AGENT_TIMEOUT + 180)
            self.check_interrupt()
            reason = classify(log, code, run.job.harness)
            backoff = None
            if reason == "provider-refusal" and refusals < REFUSAL_RETRIES:
                refusals += 1
                backoff = 0                       # waiting does not change a refusal
            elif reason in RETRYABLE:
                backoff = BACKOFF[min(attempt, len(BACKOFF) - 1)]
            if backoff is None or attempt == RETRIES:
                break
            self.say(f"  {reason} detected; retry {attempt + 1}/{RETRIES} after {backoff}s backoff...", YELLOW)
            log.unlink()
            self.batch.stop.wait(backoff)
            self.check_interrupt()
        collect_output(run.job.harness, log, run.run_dir)
        if run.job.harness == "claude" and not collect_claude_transcript(home / "claude", run.run_dir):
            self.say("  No Claude transcript found", YELLOW)
        return code, reason, access.hosts

    def check_interrupt(self) -> None:
        if self.batch.stop.is_set():
            raise InfrastructureError("batch was interrupted")

    def record(self, run: Run, code: int, *outcome) -> None:
        """Write the coordinator's metrics.json; analysis adds to it afterwards."""
        reason, seconds, hosts = outcome
        summary = read_untrusted_json(run.run_dir / "tcr-git-summary.json")
        references = oracle_references(run.run_dir)
        if references:
            self.say(f"  WARNING: sources mention the external suite: {references}", RED)
        write_json(run.run_dir / "metrics.json", {
            **run.metrics, "ended_at": now(), "duration_seconds": seconds,
            "run_status": {"exit_code": code, "exit_reason": reason,
                           "rate_limited": reason == "rate-limited"},
            **({"tcr": summary} if summary else {}),
            "isolation": {"version": iso.ISOLATION_VERSION, "image": self.batch.image,
                          "network_hosts": list(hosts), "oracle_references": references},
        })

    def export_git(self, run: Run) -> None:
        code = iso.run(Container(
            argv=["/lab/workspace-git.sh", "export", iso.container_run_dir(run.run_dir)], run_dir=run.run_dir,
            mounts={"/lab/workspace-git.sh": (DOCKER_DIR / "workspace-git.sh", False)},
            name="lab-export"), run.owner, run.work / "export.log", INSTALL_TIMEOUT)
        if code != 0:
            # The agent can break its own repository. That costs this run its
            # Git history, not the batch.
            self.say(f"  Git export failed (exit {code}); history not recorded", YELLOW)
        remove(run.run_dir / ".git")

    def nudge(self, run: Run) -> None:
        """Ask once for a forgotten CLI entry point.

        Without it verification scores 0 because the entry point is missing,
        not because the domain logic is wrong.
        """
        cli = run.run_dir / "src/cli.ts"
        if (not run.command["nudge_argv"] or cli.is_file()
                or not (run.run_dir / "src/claim-office.ts").is_file()):
            return
        self.say("  src/cli.ts missing — nudging agent to create it...", YELLOW)
        log = run.work / "nudge.log"
        access = grant_access(run.job, run.command, run.work / "home-nudge", run.owner)
        iso.run(agent_container(run, run.command["nudge_argv"], NUDGE_TIMEOUT, access),
                run.owner, log, NUDGE_TIMEOUT + 60)
        collect_output(run.job.harness, log, run.run_dir, append=True)
        done = cli.is_file()
        self.say(f"  cli.ts {'created by nudge' if done else 'still missing after nudge'}.", GREEN if done else RED)


def now() -> str:
    return datetime.now().astimezone().isoformat(timespec="seconds")


def has_entries(directory: Path) -> bool:
    return directory.is_dir() and any(directory.iterdir())


def truncate_log(path: Path, limit: int = 1024 * 1024) -> None:
    content = read_untrusted(path) or b""
    if len(content) > limit:
        with replacing(path) as fh:
            fh.write(b"".join(content.splitlines(keepends=True)[-500:]))


# ---------------------------------------------------------------------------
# Batch lock and commands
# ---------------------------------------------------------------------------

@contextlib.contextmanager
def batch_lock():
    """Held for the whole batch, including the gaps between two containers.

    Shared between coordinators; aggregate-by-query.py refuses while any holds
    it. The kernel drops it when the process dies.
    """
    STATE_DIR.mkdir(exist_ok=True)
    with LOCK_FILE.open("a") as fh:
        fcntl.flock(fh, fcntl.LOCK_SH)
        yield


def harness_versions(jobs: list[Job], owner: str) -> dict[str, str]:
    """Recorded per run: a CLI bump is otherwise invisible after the fact."""
    versions = {}
    with private_dir("version-") as work:
        workspace = work / "workspace"
        workspace.mkdir()
        for harness in {job.harness for job in jobs}:
            log = work / f"{harness}.log"
            iso.run(Container(argv=[VERSION_COMMANDS[harness], "--version"], run_dir=workspace),
                    owner, log, 60)
            lines = log.read_text(errors="replace").splitlines()
            versions[harness] = lines[0].strip() if lines else "unknown"
    return versions


def load_jobs(entries: list[dict]) -> list[Job]:
    """All jobs of a plan, or one error that lists every problem."""
    jobs, problems = [], []
    for entry in entries:
        try:
            job = make_job(entry)
            resolve_command(job.harness, job.model, "/unused")
            jobs.append(job)
        except SetupProblem as exc:
            problems.append(str(exc))
    if problems:
        raise SetupProblem("plan validation failed:\n  - " + "\n  - ".join(dict.fromkeys(problems)))
    if not jobs:
        raise SetupProblem("plan has no runs")
    return jobs


def shard_parts(jobs: list[Job], count: int, *, by_harness: bool = False) -> list[list[Job]]:
    """Optionally reserve an equal share of the total shard budget per harness."""
    groups: dict[str, list[Job]] = {}
    for job in jobs:
        groups.setdefault(job.harness if by_harness else "all", []).append(job)
    width, remainder = divmod(count, len(groups))
    if remainder:
        raise SetupProblem("--shards must be divisible by the number of harnesses")
    return [group[i::width] for group in groups.values() for i in range(min(width, len(group)))]


def make_shards(parts: list[list[Job]], stem: str, batch: Batch) -> list[Shard]:
    """Each shard gets a log and, for watch-batch.sh, a plan file."""
    shards = []
    count = len(parts)
    for index, part in enumerate(parts):
        name = stem if count == 1 else f"{stem}.shard{index + 1}"
        if count > 1:
            write_json(EXPERIMENTS_DIR / "batch-plans" / f"{name}.json", {
                "name": f"{stem} (shard {index + 1}/{count})",
                "runs": [{"kata": j.kata, "workflow": j.workflow, "model": j.model, "stack": j.stack}
                         for j in part]})
        path = DOCKER_DIR / f"batch.{name}.log"
        path.unlink(missing_ok=True)          # a new file, so its birth time is the batch start
        shards.append(Shard(part, name, path.open("w"), batch))
        print(f"Starting shard {index + 1} ({len(part)} runs) → {path}", flush=True)
    link = DOCKER_DIR / "batch.log"
    link.unlink(missing_ok=True)
    link.symlink_to(Path(shards[0].log.name).name)
    return shards


def command_batch(args) -> int:
    plan_file = Path(args.plan).resolve()
    plan = json.loads(plan_file.read_text())
    jobs = load_jobs(plan.get("runs") or [])
    parts = shard_parts(jobs, args.shards, by_harness=plan.get("shard_by_harness", False))
    owner = uuid.uuid4().hex
    with batch_lock():
        batch = Batch(owner, iso.image_id(), harness_versions(jobs, owner))

        def interrupt(*_):
            batch.stop.set()
            # From a thread: the main thread may be inside any call right now.
            threading.Thread(target=iso.remove_leftovers, args=(owner,)).start()

        for signum in (signal.SIGINT, signal.SIGTERM, signal.SIGHUP):
            signal.signal(signum, interrupt)

        shards = make_shards(parts, plan_file.stem, batch)
        threads = [threading.Thread(target=shard.run, name=shard.plan) for shard in shards]
        try:
            for thread in threads:
                thread.start()
            for thread in threads:
                while thread.is_alive():
                    thread.join(1)            # a plain join() would defer signals
        finally:
            iso.remove_leftovers(owner)
            for shard in shards:
                shard.log.close()
    ok, bad = sum(s.ok for s in shards), sum(s.failed + s.limited for s in shards)
    print(f"Planned: {len(jobs)}  OK: {ok}  Failed or rate-limited: {bad}  Not started: {len(jobs) - ok - bad}")
    return 0 if ok == len(jobs) else 1


def command_shell(args) -> int:
    """An interactive shell in exactly the environment an agent gets."""
    job = make_job(vars(args))
    owner = uuid.uuid4().hex
    with batch_lock(), private_dir("shell-") as work:
        run = Run(job, claim_run_dir(job, work), resolve_command(job.harness, job.model, "/unused"), work, owner,
                  metrics={"kata": job.kata, "workflow": job.workflow, "model": job.model})
        prepare(run)
        container = agent_container(run, [], AGENT_TIMEOUT, grant_access(job, run.command, work / "home", owner))
        container.argv, container.interactive = args.exec or ["bash"], not args.exec
        print("Harness command:", " ".join(run.command["argv"][:-1]), "<prompt>")
        print("The workspace is deleted when the shell ends.", flush=True)
        log = None if container.interactive else work / "exec.log"
        code = iso.run(container, owner, log)
        if log:
            print(log.read_text(errors="replace"), end="")
        return code


def command_analyze(args) -> int:
    failed = []
    with batch_lock():
        for run_dir in args.run_dirs:
            code = analyze(checked_run_dir(run_dir), uuid.uuid4().hex)
            print(f"  {'ok:  ' if code == 0 else 'FAIL:'} {run_dir.name}", flush=True)
            if code != 0:
                failed.append(run_dir.name)
    print(f"reanalyzed: {len(args.run_dirs) - len(failed)}   failed: {len(failed)}")
    return 1 if failed else 0


def checked_run_dir(path: Path) -> Path:
    if path.is_symlink() or not (path / "metrics.json").is_file():
        raise SetupProblem(f"not a run directory: {path}")
    return path.resolve()


def command_mutate(args) -> int:
    """compute-mutation-score.py, one container per run, no other run mounted."""
    if "--from-reports" in args.options:
        raise SetupProblem("--from-reports runs no generated code; call compute-mutation-score.py directly")
    rq_dir = args.rq_dir.resolve()
    script = EXPERIMENTS_DIR / "compute-mutation-score.py"
    listing = subprocess.run([sys.executable, str(script), str(rq_dir), "--dry-run", *args.options],
                             capture_output=True, text=True, check=False)
    sys.stderr.write(listing.stderr)
    if listing.returncode != 0:
        return listing.returncode
    names = listing.stdout.split()
    if "--dry-run" in args.options:
        print(listing.stdout, end="")
        return 0
    files = ("compute-mutation-score.py", "aggregate-by-query.py", "workflow_paths.py", "rq_facts.py", "workflows")
    options = [o for o in args.options if o != "--force"]
    failed = 0
    with batch_lock(), private_dir("mutate-") as work:
        for name in names:
            run_dir = checked_run_dir(RUNS_DIR / name)
            before = read_untrusted_json(run_dir / "metrics.json")
            stack = before.get("stack") or "typescript-vitest"
            log = work / "mutate.log"
            code = iso.run(Container(
                argv=["bash", "-c", LINK_STORE + 'cd /home/experimenter/experiments && exec python3 '
                      'compute-mutation-score.py /home/experimenter/research/rq --force "$@"', "_", *options],
                run_dir=run_dir, hosts=REGISTRY_HOSTS.get(stack, ()), name="lab-mutate",
                labels={iso.SERVICE_LABEL: "batch"},
                mounts={**tool_mounts(),
                        **{f"{CONTAINER_EXP}/{f}": (EXPERIMENTS_DIR / f, False) for f in files},
                        f"{HOME}/research/rq/README.md": (rq_dir / "README.md", False)}),
                uuid.uuid4().hex, log)
            after = read_untrusted_json(run_dir / "metrics.json")
            write_json(run_dir / "metrics.json",
                       {**after, **{k: before[k] for k in COORDINATOR_FIELDS if k in before}})
            sys.stderr.write(log.read_text(errors="replace"))
            failed += code != 0
    return 1 if failed else 0


def main(argv: list[str]) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    commands = parser.add_subparsers(dest="command", required=True)
    batch = commands.add_parser("batch")
    batch.add_argument("plan")
    batch.add_argument("--shards", type=int, default=5, choices=range(1, 21), metavar="N")
    shell = commands.add_parser("shell")
    for name in ("kata", "workflow", "model"):
        shell.add_argument(name)
    shell.add_argument("--stack", default="typescript-vitest")
    shell.add_argument("--exec", nargs=argparse.REMAINDER, help="run this command instead of a shell; must come last")
    analysis = commands.add_parser("analyze")
    analysis.add_argument("run_dirs", nargs="+", type=Path)
    mutate = commands.add_parser("mutate")
    mutate.add_argument("rq_dir", type=Path)
    args, extra = parser.parse_known_args(argv)
    if extra and args.command != "mutate":
        parser.error(f"unrecognized arguments: {' '.join(extra)}")
    args.options = extra
    try:
        return {"batch": command_batch, "shell": command_shell, "analyze": command_analyze,
                "mutate": command_mutate}[args.command](args)
    except (SetupProblem, InfrastructureError) as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
