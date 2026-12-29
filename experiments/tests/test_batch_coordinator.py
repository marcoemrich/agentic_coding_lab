"""Coordinator logic that needs no Docker. The boundary itself is tested
against real containers in test_isolation_docker.py."""
import fcntl
import json
import os
import time

import pytest
from conftest import load_script

import batch_coordinator as coord
import isolated_container as iso

agg = load_script("aggregate-by-query")


def test_reserved_shards_do_not_switch_harness(tmp_path):
    jobs = [coord.Job("kata", "workflow", str(i), "stack", harness, tmp_path)
            for i, harness in enumerate(["pi"] * 23 + ["claude"] * 14)]
    assert coord.shard_parts(jobs, 8) == [jobs[i::8] for i in range(8)]
    parts = coord.shard_parts(jobs, 8, by_harness=True)
    assert [{job.harness for job in part} for part in parts] == [{"pi"}] * 4 + [{"claude"}] * 4
    assert sorted(job.model for part in parts for job in part) == sorted(job.model for job in jobs)
    with pytest.raises(coord.SetupProblem, match="divisible"):
        coord.shard_parts(jobs, 7, by_harness=True)


# --------------------------------------------------------------------------
# Failure classification
# --------------------------------------------------------------------------

@pytest.mark.parametrize("harness, code, output, expected", [
    ("claude", 0, "All tests pass.", "ok"),
    ("pi", 0, '{"type":"agent_end"}', "ok"),
    ("pi", 0, "", "ok"),
    ("claude", 124, "", "timeout"),
    ("claude", 137, "", "timeout-killed"),
    ("claude", 3, "something new", "error-3"),
    ("claude", 1, "API Error: 529 overloaded", "rate-limited"),
    ("claude", 1, "You've hit your limit · resets 3pm", "rate-limited"),
    ("claude", 1, "wrote backup.1777786429234.json", "error-1"),
    ("claude", 1, "API Error: Connection closed mid-response", "transient-api-error"),
    ("claude", 1, "API Error: 400 Claude Code 2.1.1 does not support this model; "
                  "version 2.1.290 or newer is required", "setup-error"),
    ("claude", 1, "API Error: m can't help with this. Start a new session", "provider-refusal"),
    ("claude", 1, "I can't help with this", "error-1"),
    ("cursor", 1, "ActionRequiredError: You've hit your usage limit for Opus", "quota-exhausted"),
    ("claude", 0, "Waiting for retry window to clear.", "rate-limited"),
    ("claude", 0, "  \n", "transient-api-error"),
    ("pi", 0, '{"type":"auto_retry_end","success":false,"finalError":"502"}', "pi-retries-exhausted"),
    ("opencode", 0, "Error: Portkey Error: Invalid API Key.", "setup-error"),
    ("opencode", 0, "\x1b[1mError: \x1b[0mYour authentication token has expired. Please", "setup-error"),
    ("opencode", 0, "AssertionError: expected Error: Unauthorized", "ok"),
    ("opencode", 1, "OpenAI subscription usage limit reached", "rate-limited"),
])
def test_classify(tmp_path, harness, code, output, expected):
    log = tmp_path / "log"
    log.write_text(output)
    assert coord.classify(log, code, harness) == expected


def test_classify_prefers_setup_error_wherever_it_appears(tmp_path):
    log = tmp_path / "log"
    log.write_text("429 rate limit\nModel not found: x/y\n")
    assert coord.classify(log, 1, "opencode") == "setup-error"


# --------------------------------------------------------------------------
# Untrusted files
# --------------------------------------------------------------------------

def test_writing_replaces_a_planted_symlink_instead_of_following_it(tmp_path):
    outside = tmp_path / "outside.json"
    outside.write_text("host data")
    target = tmp_path / "metrics.json"
    target.symlink_to(outside)
    coord.write_json(target, {"a": 1})
    assert outside.read_text() == "host data"
    assert not target.is_symlink() and json.loads(target.read_text()) == {"a": 1}


def test_reading_does_not_follow_a_symlink(tmp_path):
    (tmp_path / "secret").write_text('{"secret": 1}')
    (tmp_path / "link").symlink_to(tmp_path / "secret")
    assert coord.read_untrusted(tmp_path / "link") is None
    assert coord.read_untrusted_json(tmp_path / "link") == {}


def test_a_fifo_does_not_block_the_coordinator(tmp_path):
    os.mkfifo(tmp_path / "pipe")
    assert not coord.read_untrusted(tmp_path / "pipe")


def test_oracle_references_names_the_file(tmp_path):
    (tmp_path / "src").mkdir()
    (tmp_path / "src/cli.ts").write_text('readdir("/x/katas/claim-office-verification/scenarios")')
    (tmp_path / "src/ok.ts").write_text("export const scenarios = 1")
    assert coord.oracle_references(tmp_path) == ["src/cli.ts"]


def test_lab_inputs_with_symlinks_are_refused(tmp_path):
    source = tmp_path / "stack"
    source.mkdir()
    (source / "link").symlink_to("/etc/passwd")
    with pytest.raises(iso.InfrastructureError, match="symlink"):
        coord.copy_input(source, tmp_path / "run")


# --------------------------------------------------------------------------
# Output collection
# --------------------------------------------------------------------------

def test_pi_stream_is_split_into_transcript_and_log(tmp_path):
    log, run = tmp_path / "log", tmp_path / "run"
    run.mkdir()
    log.write_text('{"type":"turn_end"}\nstack trace\n'
                   '{"type":"message_update","assistantMessageEvent":{"type":"text_delta"}}\n'
                   '{"type":"tool_execution_update"}\n')
    coord.collect_output("pi", log, run)
    assert (run / "transcript-pi.jsonl").read_text() == '{"type":"turn_end"}\n'
    assert (run / "run.log").read_text() == "stack trace\n"
    log.write_text("nudge\n")
    coord.collect_output("pi", log, run, append=True)
    assert (run / "run.log").read_text() == "stack trace\nnudge\n"


def test_claude_transcript_and_subagents_are_collected(tmp_path):
    project, run = tmp_path / "claude/projects/p", tmp_path / "run"
    (project / "abc/subagents").mkdir(parents=True)
    run.mkdir()
    (project / "abc.jsonl").write_text("main")
    (project / "abc/subagents/agent-1.jsonl").write_text("sub")
    (project / "abc/subagents/agent-1.meta.json").write_text("{}")
    assert coord.collect_claude_transcript(tmp_path / "claude", run)
    assert (run / "transcript.jsonl").read_text() == "main"
    assert len(list((run / "transcript-subagents").iterdir())) == 2


# --------------------------------------------------------------------------
# Credentials: only what the route needs
# --------------------------------------------------------------------------

@pytest.fixture
def configured(tmp_path, monkeypatch):
    docker_dir = tmp_path / "docker"
    (docker_dir / "claude-config").mkdir(parents=True)
    (docker_dir / "claude-config/settings.json").write_text("{}")
    (docker_dir / "claude-config/projects").mkdir()
    agent = docker_dir / "pi-config/agent"
    (agent / "sessions").mkdir(parents=True)
    (agent / "models.json").write_text("{}")
    (agent / "auth.json").write_text(json.dumps({
        "openai-codex": {"type": "oauth", "access": "ACCESS", "refresh": "REFRESH",
                         "expires": (time.time() + 90000) * 1000, "accountId": "a"},
        "requesty": {"key": "OTHER"}}))
    (docker_dir / ".env").write_text(
        "# comment\nREQUESTY_API_KEY=rq\nCURSOR_API_KEY=cu\nCLAUDE_CODE_OAUTH_TOKEN=cc\n"
        "ANTHROPIC_BASE_URL=https://router.example/anthropic\n")
    monkeypatch.setattr(coord, "DOCKER_DIR", docker_dir)
    monkeypatch.setattr(coord, "STATE_DIR", tmp_path / "state")
    return docker_dir


def job(harness, stack="typescript-vitest"):
    return coord.Job("k", "w", "m", stack, harness, coord.WORKFLOWS_DIR)


def grant(harness, route, home):
    return coord.grant_access(job(harness), {"route": route, "env": {}}, home, "owner")


@pytest.mark.usefixtures("configured")
def test_native_claude_gets_the_subscription_token_and_nothing_else(tmp_path):
    access = grant("claude", "claude-oauth", tmp_path / "home")
    assert access.env == {"CLAUDE_CODE_OAUTH_TOKEN": "cc"}
    assert access.hosts == ("api.anthropic.com", "registry.npmjs.org")
    profile = access.mounts[f"{iso.HOME}/.claude"][0]
    assert [p.name for p in profile.iterdir()] == ["settings.json"]


@pytest.mark.usefixtures("configured")
def test_gateway_claude_does_not_get_the_subscription_token(tmp_path):
    access = grant("claude", "claude-gateway", tmp_path / "home")
    assert access.env == {"ANTHROPIC_AUTH_TOKEN": "rq",
                          "ANTHROPIC_BASE_URL": "https://router.example/anthropic"}
    assert access.hosts[0] == "router.example"


@pytest.mark.usefixtures("configured")
def test_codex_worker_gets_the_access_token_only(tmp_path):
    access = grant("pi", "codex", tmp_path / "home")
    profile = access.mounts[f"{iso.HOME}/.pi"][0]
    auth = json.loads((profile / "agent/auth.json").read_text())
    assert list(auth) == ["openai-codex"]
    assert auth["openai-codex"]["access"] == "ACCESS" and auth["openai-codex"]["refresh"] == ""
    assert not (profile / "agent/sessions").exists()
    assert access.env == {}


@pytest.mark.usefixtures("configured")
def test_opencode_shares_the_codex_login_without_the_refresh_token(tmp_path):
    access = grant("opencode", "codex", tmp_path / "home")
    auth = json.loads(access.mounts[f"{iso.HOME}/.local/share/opencode/auth.json"][0].read_text())
    assert list(auth) == ["openai"]
    assert auth["openai"]["access"] == "ACCESS" and auth["openai"]["refresh"] == ""
    assert auth["openai"]["accountId"] == "a"
    assert access.hosts[0] == "chatgpt.com"


@pytest.mark.usefixtures("configured")
def test_requesty_worker_gets_no_login_file(tmp_path):
    access = grant("pi", "requesty", tmp_path / "home")
    assert access.env == {"REQUESTY_API_KEY": "rq"}
    assert not (access.mounts[f"{iso.HOME}/.pi"][0] / "agent/auth.json").exists()


def test_a_short_lived_codex_token_is_refreshed_once_for_parallel_starts(configured, monkeypatch):
    auth_file = configured / "pi-config/agent/auth.json"
    data = json.loads(auth_file.read_text())
    data["openai-codex"]["expires"] = time.time() * 1000
    auth_file.write_text(json.dumps(data))
    calls = []

    def refresh(_config, path, _owner):
        calls.append(1)
        time.sleep(0.2)
        data["openai-codex"] |= {"access": "NEW", "expires": (time.time() + 90000) * 1000}
        path.write_text(json.dumps(data))

    monkeypatch.setattr(coord, "refresh_codex_login", refresh)
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(4) as pool:
        logins = list(pool.map(lambda _: coord.codex_login(configured / "pi-config", 10800, "o"), range(4)))
    assert len(calls) == 1 and {entry["access"] for entry in logins} == {"NEW"}


def test_missing_token_and_unverified_harness_fail_closed(configured, tmp_path):
    (configured / ".env").write_text("")
    with pytest.raises(coord.SetupProblem, match="CLAUDE_CODE_OAUTH_TOKEN"):
        grant("claude", "claude-oauth", tmp_path / "a")
    with pytest.raises(coord.SetupProblem, match="blocked"):
        grant("cursor", "cursor", tmp_path / "b")


def test_secret_values_never_reach_the_docker_command_line(tmp_path):
    spec = iso.Container(["true"], tmp_path, env={"TOKEN": "s3cret"})
    args = iso.docker_args(spec, "n", "o", ["--network", "none"])
    assert "TOKEN" in args and not any("s3cret" in a for a in args)


# --------------------------------------------------------------------------
# Plan resolution against the real lab tables
# --------------------------------------------------------------------------

def test_resolver_routes():
    resolve = lambda h, m: coord.resolve_command(h, m, "/run")
    assert resolve("pi", "gpt-6-1-sol-codex")["route"] == "codex"
    assert resolve("pi", "qwen3-8")["route"] == "requesty"
    native = resolve("claude", "opus-5-5-no-thinking")
    assert native["route"] == "claude-oauth" and native["env"] == {"MAX_THINKING_TOKENS": "0"}
    assert "WebSearch,WebFetch" in native["argv"]
    off = resolve("pi", "gpt-5-6-sol-no-thinking")["argv"]
    assert off[off.index("--thinking") + 1] == "off"
    for harness, model in (("pi", "nope"), ("claude", "glm-5-1"), ("opencode", "kimi-k2-6")):
        with pytest.raises(coord.SetupProblem):
            resolve(harness, model)


def test_an_effort_cell_passes_its_level_and_other_cells_do_not():
    high = coord.resolve_command("claude", "opus-5-5-xhigh", "/x")
    default = coord.resolve_command("claude", "opus-5-5", "/x")

    assert high["effort"] == "xhigh"
    assert high["argv"][high["argv"].index("--effort") + 1] == "xhigh"
    assert default["effort"] is None
    assert "--effort" not in default["argv"]


@pytest.mark.parametrize("bad", ["../runs", "a/b", ".hidden", "a b"])
def test_plan_names_cannot_leave_their_directory(bad):
    with pytest.raises(coord.SetupProblem, match="invalid name"):
        coord.make_job({"kata": bad, "workflow": "baseline-oneshot-v1-pi", "model": "qwen3-8"})


def test_verification_kata_is_not_a_runnable_kata():
    with pytest.raises(coord.SetupProblem, match="unknown kata"):
        coord.make_job({"kata": "claim-office-verification", "workflow": "baseline-oneshot-v1-pi",
                        "model": "qwen3-8"})


# --------------------------------------------------------------------------
# Batch lock
# --------------------------------------------------------------------------

def test_aggregation_is_refused_while_a_coordinator_lives_without_containers(tmp_path, monkeypatch):
    monkeypatch.setattr(coord, "STATE_DIR", tmp_path)
    monkeypatch.setattr(coord, "LOCK_FILE", tmp_path / "batch.lock")
    monkeypatch.setattr(agg, "BATCH_LOCK", tmp_path / "batch.lock")
    monkeypatch.setattr(agg, "running_containers", list)
    assert agg.batch_lock_refusal() is None
    with coord.batch_lock(), coord.batch_lock():           # two batches side by side
        assert "coordinator" in agg.batch_lock_refusal()
    assert agg.batch_lock_refusal() is None
    with (tmp_path / "batch.lock").open() as fh:
        fcntl.flock(fh, fcntl.LOCK_EX | fcntl.LOCK_NB)
