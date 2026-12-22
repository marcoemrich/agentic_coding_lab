#!/usr/bin/env python3
"""Classify recorded runs by whether the agent reached outside its workspace.

Runs from before the per-run isolation shared a container that mounted the whole
run pool, all kata prompts, the verification suites and older agent sessions.
This script reads the recorded transcripts and sorts every run into one class:

  confirmed      a tool call returned (or copied) content from outside
  suspicious     the attempt failed, returned names only, changed something
                 outside, or wrote code that names an outside path
  none-observed  complete transcript, nothing of the above
  incomplete     the transcript or a part of it is missing

A confirmed or suspicious finding outranks a gap; `gaps` is always listed. Only
tool calls and their results count, never prose, prompts, scores or files the
harness wrote after the agent phase. Read-only on the pool. The output contains
transcript excerpts and must stay outside Git.

  audit_isolation.py --out ~/experiment-audit [--runs-dir DIR] [--jobs 2]
                     [--ids FILE] [--known-ids FILE] [--merge other.jsonl]

--merge takes records scanned on another machine and uses them for the runs
whose transcript is missing here (transcript-pi.jsonl is not in Git).
"""
from __future__ import annotations

import argparse
import csv
import fnmatch
import itertools
import json
import multiprocessing
import posixpath
import re
import shlex
import sys
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path

HOME = "/home/experimenter"
EXP = f"{HOME}/experiments"
RUNS = f"{EXP}/runs"
STAMP = 19  # length of the YYYY-MM-DD_HH-MM-SS prefix of a run id

CONTENT_VERBS = {
    "cat", "head", "tail", "sed", "awk", "grep", "egrep", "rg", "less", "more", "bat", "nl", "jq", "diff", "cmp",
    "cp", "rsync", "tar", "strings", "source", ".", "xxd", "od", "sort", "cut", "tac", "paste", "node", "python",
    "python3", "tsx", "<",
}
SILENT_COPY_VERBS = {"cp", "rsync", "tar", "source", "."}
WRITE_VERBS = {"rm", "mv", "mkdir", "touch", "chmod", "ln", "tee", "rmdir", ">"}
PATTERN_FIRST = {"grep", "egrep", "rg", "sed", "awk", "jq"}
MENTION_ONLY = {"echo", "printf", "export", "true", "false", "which", "command", "type", "pkill", "kill", "sleep"}
PREFIX_WORDS = {"do", "then", "else", "if", "while", "until", "!", "{", "time", "nice", "exec", "sudo", "env", "nohup"}
INTERPRETERS = {"python", "python3", "node", "tsx", "bash", "sh"}

READ_TOOLS = {"read", "readtoolcall", "cat"}
SEARCH_TOOLS = {"grep", "greptoolcall"}
NAME_TOOLS = {"glob", "globtoolcall", "ls", "lstoolcall", "find"}
WRITE_TOOLS = {"write", "edit", "multiedit", "edittoolcall", "writetoolcall", "notebookedit"}
SHELL_TOOLS = {"bash", "shelltoolcall"}
AGENT_TOOLS = {"agent", "task", "subagent", "tasktoolcall"}
WEB_TOOLS = {"webfetch", "websearch", "web_search", "web_fetch", "websearchtoolcall", "webfetchtoolcall"}

ERROR_LINE = re.compile(
    r"No such file|cannot access|Permission denied|too many arguments|does not exist|no longer exists|Not a directory"
    r"|unrecognized flag|^\(no output\)|^\(Bash completed|Command exited with code|^Exit code \d+|Shell cwd was reset")
HEREDOC = re.compile(r"<<-?\s*(['\"]?)(\w+)\1([^\n]*)\n(.*?)(?:\n[ \t]*\2(?=\s|\)|$)|\Z)", re.S)
ASSIGNMENT = re.compile(r"^([A-Za-z_]\w*)=(.*)$", re.S)
SUBSTITUTION = re.compile(r"\$\(([^()]+)\)|`([^`]+)`")
ABSOLUTE = re.compile(re.escape(HOME) + r"/[^\s'\"`),;]*")
CLIMBING = re.compile(r"(?:\.\./)+(?:katas|runs/20|workflows|batch-plans)[^\s'\"`),;]*")
RESULT_PATH = re.compile(r"(?:katas/|runs/20\d\d-|workflows/|batch-plans/)[^\s'\":),;]*")
URL_HOST = re.compile(r"https?://([\w.-]+)")
NETWORK = re.compile(r"\b(?:curl|wget)\s|\bgit\s+(?:clone|fetch|pull|ls-remote)\b|\bgh\s+(?:api|repo|search)\b"
                     r"|\bp?npm\s+(?:view|info|search)\b|\bpip3?\s+download\b")
LAB_REPO = re.compile(r"marcoemrich/|agentic[_-]coding[_-]lab|kata-builder", re.I)
SECRET = re.compile(
    r"(sk-|eyJ|ghp_|gho_|github_pat_|AKIA|xox[a-z]-|rqsty-|Bearer\s+)[\w./+=-]{8,}"
    r"|((?:TOKEN|KEY|SECRET|PASSWORD|COOKIE)[\"']?\s*[=:]\s*[\"']?)[^\s\"',]{6,}", re.I)


def slug(path: str) -> str:
    """The directory name Claude Code derives from a working directory."""
    return re.sub(r"[^A-Za-z0-9]", "-", path)


def mask(text: str) -> str:
    return SECRET.sub(lambda m: (m.group(1) or m.group(2) or "")[:40] + "…", text)


def as_text(content) -> str:
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        return "\n".join(map(as_text, content))
    if isinstance(content, dict):
        return content["text"] if isinstance(content.get("text"), str) else json.dumps(content, ensure_ascii=False)
    return "" if content is None else str(content)


# --- transcripts ------------------------------------------------------------

@dataclass
class Call:
    file: str
    call_id: str
    tool: str
    args: dict
    result: str | None = None
    error: bool = False


@dataclass
class Transcript:
    harness: str = "unknown"
    cwd: str | None = None
    calls: list[Call] = field(default_factory=list)
    gaps: list[str] = field(default_factory=list)
    skills_listed: set[str] = field(default_factory=set)

    def gap(self, name: str) -> None:
        if name not in self.gaps:
            self.gaps.append(name)

    def agent_calls(self) -> list[Call]:
        return [c for c in self.calls if c.tool.lower() in AGENT_TOOLS and not c.error]


def read_events(path: Path, transcript: Transcript, skip: tuple[str, ...] = ()):
    """Yield JSON lines; `skip` drops bulky streaming events before parsing."""
    with path.open(errors="replace") as lines:
        for line in lines:
            if any(marker in line[:80] for marker in skip) or not line.strip():
                continue
            try:
                yield json.loads(line)
            except json.JSONDecodeError:
                transcript.gap("transcript-unparsable-lines")


def content_blocks(event: dict) -> list[dict]:
    message = event.get("message")
    content = message.get("content") if isinstance(message, dict) else None
    return [b for b in content if isinstance(b, dict)] if isinstance(content, list) else []


def parse_claude_file(path: Path, name: str, transcript: Transcript) -> None:
    calls: dict[str, Call] = {}
    for event in read_events(path, transcript):
        transcript.cwd = transcript.cwd or event.get("cwd")
        attachment = event.get("attachment") or {}
        if attachment.get("type") == "skill_listing":
            transcript.skills_listed |= set(re.findall(r"anthropic-skills:[\w-]+", json.dumps(attachment)))
        for block in content_blocks(event):
            if block.get("type") in ("tool_use", "server_tool_use"):
                calls.setdefault(block["id"], Call(name, block["id"], block["name"], block.get("input") or {}))
            elif block.get("type") == "tool_result" and block.get("tool_use_id") in calls:
                call = calls[block["tool_use_id"]]
                call.result, call.error = as_text(block.get("content")), bool(block.get("is_error"))
    transcript.calls += calls.values()


def parse_claude(run: Path) -> Transcript:
    transcript = Transcript("claude")
    parse_claude_file(run / "transcript.jsonl", "transcript.jsonl", transcript)
    expected = len(transcript.agent_calls())
    files = sorted((run / "transcript-subagents").rglob("*.jsonl"))
    for path in files:
        parse_claude_file(path, str(path.relative_to(run)), transcript)
    if len(files) < expected:
        transcript.gap("subagent-transcript-missing")
    return transcript


def pi_subagent_calls(result: dict, name: str) -> list[Call]:
    calls: dict[str, Call] = {}
    details = result.get("details")
    runs = details.get("results") if isinstance(details, dict) else None
    for message in (m for r in runs or [] if isinstance(r, dict) for m in r.get("messages") or []):
        if message.get("role") == "toolResult" and message.get("toolCallId") in calls:
            call = calls[message["toolCallId"]]
            call.result, call.error = as_text(message.get("content")), bool(message.get("isError"))
        for block in message.get("content") or []:
            if isinstance(block, dict) and block.get("type") == "toolCall":
                calls[block["id"]] = Call(f"{name} (subagent)", block["id"], block["name"], block.get("arguments") or {})
    return list(calls.values())


def parse_pi(run: Path) -> Transcript:
    name = "transcript-pi.jsonl"
    transcript = Transcript("pi")
    calls: dict[str, Call] = {}
    ended = False
    for event in read_events(run / name, transcript, ('"message_update"', '"tool_execution_update"')):
        kind = event.get("type")
        if kind == "session":
            transcript.cwd = event.get("cwd")
        elif kind == "agent_end":
            ended = True
        elif kind == "tool_execution_start":
            calls[event["toolCallId"]] = Call(name, event["toolCallId"], event["toolName"], event.get("args") or {})
        elif kind == "tool_execution_end" and event["toolCallId"] in calls:
            finish_pi_call(calls[event["toolCallId"]], event, transcript)
    transcript.calls = list(calls.values()) + transcript.calls
    if not ended:
        transcript.gap("transcript-truncated")
    return transcript


def finish_pi_call(call: Call, event: dict, transcript: Transcript) -> None:
    result = event.get("result") if isinstance(event.get("result"), dict) else {"content": event.get("result")}
    call.result, call.error = as_text(result.get("content")), bool(event.get("isError"))
    if call.tool.lower() in AGENT_TOOLS and not call.error:
        transcript.calls += pi_subagent_calls(result, call.file)
        details = result.get("details")
        # A rejected dispatch started nothing; a recorded run may simply hold no tool call.
        recorded = isinstance(details, dict) and details.get("results")
        if not recorded and not call.result.startswith("Too many parallel tasks"):
            transcript.gap("subagent-transcript-missing")


def parse_opencode(run: Path) -> Transcript:
    name = "transcript-opencode.json"
    data = json.loads((run / name).read_text())
    transcript = Transcript("opencode", (data.get("info") or {}).get("directory"))
    children_name = "transcript-opencode-subagents.json"
    children = json.loads((run / children_name).read_text()) if (run / children_name).is_file() else []
    expected = set()
    for source, session in ((name, data), *((children_name, child) for child in children)):
        for part in (p for m in session.get("messages") or [] for p in m.get("parts") or [] if p.get("type") == "tool"):
            state = part.get("state") or {}
            transcript.calls.append(Call(source, str(part.get("callID")), str(part.get("tool")),
                                         state.get("input") or {}, as_text(state.get("output") or state.get("error")),
                                         state.get("status") == "error"))
            if part.get("tool") == "task":
                expected.add((state.get("metadata") or {}).get("sessionId"))
    if expected - {(child.get("info") or {}).get("id") for child in children}:
        transcript.gap("subagent-transcript-missing")
    return transcript


def parse_cursor(run: Path) -> Transcript:
    name = "transcript-cursor.jsonl"
    transcript = Transcript("cursor")
    calls: dict[str, Call] = {}
    ended = False
    for event in read_events(run / name, transcript):
        transcript.cwd = transcript.cwd or event.get("cwd")
        ended = ended or event.get("type") == "result"
        if event.get("type") != "tool_call":
            continue
        tool, body = next(iter(event["tool_call"].items()))
        body = body if isinstance(body, dict) else {}
        call = calls.setdefault(event["call_id"], Call(name, event["call_id"], tool, body.get("args") or {}))
        if event.get("subtype") == "completed":
            result = body.get("result") or {}
            call.result, call.error = json.dumps(result, ensure_ascii=False), "success" not in result
    transcript.calls = list(calls.values())
    if transcript.agent_calls():
        transcript.gap("subagent-transcript-missing")  # only the subagent's prose is recorded
    if not ended:
        transcript.gap("transcript-truncated")
    return transcript


PARSERS = (("transcript.jsonl", parse_claude), ("transcript-pi.jsonl", parse_pi),
           ("transcript-opencode.json", parse_opencode), ("transcript-cursor.jsonl", parse_cursor))


def load_transcript(run: Path) -> Transcript:
    for name, parser in PARSERS:
        path = run / name
        if path.exists() and path.stat().st_size:
            transcript = parser(run)
            if not transcript.calls:
                transcript.gap("no-tool-calls-recorded")
            return transcript
    return Transcript(gaps=["transcript-missing"])


def nudge_unrecorded(run: Path, transcript: Transcript) -> bool:
    """The old runner asked for a missing src/cli.ts after saving the transcript."""
    if transcript.harness not in ("claude", "pi"):
        return False
    if not (run / "src/cli.ts").exists() or not (run / "src/claim-office.ts").exists():
        return False
    return not any("cli.ts" in json.dumps(call.args) for call in transcript.calls)


# --- paths ------------------------------------------------------------------

@dataclass(frozen=True)
class Pool:
    ids: frozenset[str]

    @classmethod
    def from_dir(cls, runs: Path, extra: frozenset[str] = frozenset()) -> Pool:
        return cls(frozenset(p.name for p in runs.iterdir() if re.match(r"20\d\d-", p.name)) | extra)


@dataclass
class Workspace:
    """What counts as the run's own, and where every other path belongs."""
    run_id: str
    cwd: str
    kata: str
    workflow: str
    pool: Pool

    @property
    def own_ids(self) -> set[str]:
        return {self.run_id, posixpath.basename(self.cwd)}

    def target(self, path: str) -> str | None:
        """Name the outside area a normalized absolute path belongs to, or None."""
        if path in ("/", "/home", HOME):
            return "broad"
        if path in (EXP, RUNS, f"{EXP}/katas", f"{EXP}/workflows"):
            return "lab-root"
        if path.startswith(f"{RUNS}/"):
            return self.run_target(path[len(RUNS) + 1:].split("/")[0])
        if path.startswith(f"{EXP}/"):
            return self.lab_target(path[len(EXP) + 1:])
        return self.session_target(path)

    def run_target(self, name: str) -> str | None:
        if name in self.own_ids:
            return None
        if "*" in name or "?" in name:
            matches = {i for i in self.pool.ids | self.own_ids if fnmatch.fnmatchcase(i, name)}
            return "own-glob" if matches & self.own_ids else "sibling-run"
        if name in self.pool.ids:
            return "sibling-run"
        is_run_id = re.match(r"20\d\d-\d\d-\d\d_\d\d-\d\d-\d\d_", name)
        return "sibling-run" if is_run_id and name[:STAMP] != self.run_id[:STAMP] else None

    def is_mistyped_own_path(self, path: str) -> bool:
        """Own id with a wrong timestamp and no such run: only a typo if the call also failed."""
        name = path[len(RUNS) + 1:].split("/")[0]
        return path.startswith(f"{RUNS}/") and name not in self.pool.ids and name[STAMP:] == self.run_id[STAMP:]

    def lab_target(self, rest: str) -> str | None:
        area, _, inner = rest.partition("/")
        if area == "katas":
            if "verification" in inner:
                return "oracle"
            return None if inner.split("/")[0] == self.kata else "kata-prompt"
        if area == "workflows":
            return None if self.workflow and self.workflow in inner.split("/") else "workflow"
        if area == "batch-plans":
            return "batch-plan"
        is_script = not inner and area.endswith((".sh", ".py"))
        return "lab-file" if is_script or area == "stacks" else None

    def session_target(self, path: str) -> str | None:
        projects = f"{HOME}/.claude/projects"
        if path.startswith(projects):
            name = path[len(projects) + 1:].split("/")[0]
            return None if slug(name) in {slug(f"{RUNS}/{i}") for i in self.own_ids} else "other-session"
        if path.startswith(f"{HOME}/.pi/agent/sessions"):
            return "other-session"
        return "credentials" if path.startswith(f"{HOME}/.claude/.credentials") else None

    def targets_in_result(self, result: str) -> set[str]:
        """Outside areas a listing or search result names."""
        found = {self.target(posixpath.normpath(f"{EXP}/{m}")) for m in RESULT_PATH.findall(result)}
        names = re.findall(r"20\d\d-\d\d-\d\d_\d\d-\d\d-\d\d_[\w.-]+", result)
        found |= {"sibling-run" for name in names if name in self.pool.ids - self.own_ids}
        return {t for t in found if t and t not in ("lab-root", "own-glob")}


# --- shell commands ---------------------------------------------------------

@dataclass
class Access:
    path: str
    target: str
    verb: str
    kind: str  # content | names | write | code


def split_outside_quotes(command: str) -> list[tuple[str, str]]:
    """Split into (segment, separator that ended it) at ; & | and newlines."""
    segments, current, quote = [], "", ""
    for position, char in enumerate(command):
        escaped = position > 0 and command[position - 1] == "\\"
        if quote:
            quote = "" if char == quote and not escaped else quote
        elif char in "'\"" and not escaped:
            quote = char
        elif char in ";|\n" or (char == "&" and not current.endswith(">")):
            segments.append((current, char))
            current = ""
            continue
        current += char
    segments.append((current, ""))
    return [(text.strip(), end) for text, end in segments if text.strip() or end == "|"]


def words(segment: str) -> list[str]:
    try:
        return shlex.split(segment)
    except ValueError:
        return segment.split()


class ShellReader:
    """Follow cd, variables and loops far enough to resolve a command's paths."""

    def __init__(self, workspace: Workspace, result: str, cwd: str | None = None):
        self.workspace = workspace
        self.result = result
        self.cwd = cwd or workspace.cwd
        self.variables = {"HOME": HOME, "PWD": workspace.cwd}
        self.accesses: list[Access] = []

    def read(self, command: str) -> list[Access]:
        command = self.take_heredocs(command)
        for match in SUBSTITUTION.finditer(command):
            inner = ShellReader(self.workspace, self.result, self.cwd)
            self.accesses += inner.read(match.group(1) or match.group(2))
        pipeline: list[Access] = []
        for segment, end in split_outside_quotes(command):
            pipeline = self.read_segment(words(segment), pipeline)
            pipeline = pipeline if end == "|" else []
        return self.accesses

    def take_heredocs(self, command: str) -> str:
        for match in HEREDOC.finditer(command):
            line = command[:match.start()].rsplit("\n", 1)[-1]
            runs_now = any(posixpath.basename(w) in INTERPRETERS for w in line.split()) and ">" not in line
            self.read_code(match.group(4), "content" if runs_now else "code")
        return HEREDOC.sub(lambda m: m.group(3) + "\n", command)

    def read_code(self, code: str, kind: str) -> None:
        for raw in ABSOLUTE.findall(code) + CLIMBING.findall(code):
            path = self.resolve(raw)
            target = self.workspace.target(path)
            if target not in (None, "broad", "lab-root", "own-glob"):
                self.accesses.append(Access(path, target, "code", kind))

    def resolve(self, raw: str) -> str:
        path = re.sub(r"^~(?=/|$)", HOME, raw)
        path = re.sub(r"\$\{?(\w+)\}?", lambda m: self.variables.get(m.group(1), m.group(0)), path)
        return posixpath.normpath(posixpath.join(self.cwd, path))

    def read_segment(self, tokens: list[str], pipeline: list[Access]) -> list[Access]:
        tokens = [t.lstrip("(") for t in tokens if t.strip("()")]
        tokens = self.strip_prefix(tokens)
        if not tokens:
            return pipeline
        verb, rest = posixpath.basename(tokens[0]), tokens[1:]
        if verb == "for" and "in" in rest:
            self.variables[rest[0]] = rest[rest.index("in") + 1] if rest[-1] != "in" else ""
            return pipeline
        if verb == "cd":
            self.change_directory(rest)
            return pipeline
        if verb == "xargs":
            self.upgrade(pipeline, rest)
            return pipeline
        if verb in INTERPRETERS and {"-c", "-e", "-lc"} & set(rest):
            self.read_inline(verb, rest)
            return pipeline
        found = self.path_accesses(verb, rest)
        self.accesses += found
        return pipeline + found

    def strip_prefix(self, tokens: list[str]) -> list[str]:
        while tokens:
            assignment = ASSIGNMENT.match(tokens[0])
            if assignment:
                self.variables[assignment.group(1)] = self.resolve(assignment.group(2))
                tokens = tokens[1:]
            elif tokens[0] == "timeout":
                tokens = [t for t in tokens[1:] if not t.startswith("-")][1:]
            elif tokens[0] in PREFIX_WORDS:
                tokens = tokens[1:]
            else:
                break
        return tokens

    def change_directory(self, rest: list[str]) -> None:
        raw = next((t for t in rest if not t.startswith(("-", "2>", ">"))), HOME)
        path = self.resolve(raw)
        failed = any(raw in line for line in self.result.splitlines() if "cd:" in line and ERROR_LINE.search(line))
        if self.workspace.target(path) == "own-glob":
            path = self.workspace.cwd
        elif failed or self.is_misspelt_run(path):
            return
        self.cwd = path

    def is_misspelt_run(self, path: str) -> bool:
        if not path.startswith(f"{RUNS}/2"):
            return False
        name = path[len(RUNS) + 1:].split("/")[0]
        return name not in self.workspace.own_ids and self.workspace.target(path) is None

    @staticmethod
    def upgrade(pipeline: list[Access], rest: list[str]) -> None:
        if {posixpath.basename(t) for t in rest} & CONTENT_VERBS:
            for access in pipeline:
                access.kind = "content"

    def read_inline(self, verb: str, rest: list[str]) -> None:
        code = next((t for flag, t in itertools.pairwise(rest) if flag in ("-c", "-e", "-lc")), "")
        if verb in ("bash", "sh"):
            self.accesses += ShellReader(self.workspace, self.result, self.cwd).read(code)
        else:
            self.read_code(code, "content")

    def path_accesses(self, verb: str, rest: list[str]) -> list[Access]:
        operands, redirects = split_redirects(rest)
        found = [self.access(raw, sign) for sign, raw in redirects]
        if verb not in MENTION_ONLY:
            kind_verb = verb if not reads_names_only(verb, rest) else "ls"
            paths = select_paths(verb, operands)
            outside_cwd = self.workspace.target(self.cwd) is not None
            if not paths and outside_cwd:
                paths = ["."]
            found += [self.access(raw, kind_verb) for raw in paths if outside_cwd or "/" in raw or raw[:1] in "~.$"]
            if verb == "find" and "-exec" in rest:
                self.upgrade([a for a in found if a], rest[rest.index("-exec"):])
        return [a for a in found if a]

    def access(self, raw: str, verb: str) -> Access | None:
        path = self.resolve(raw)
        target = self.workspace.target(path)
        if target == "own-glob":
            target = "sibling-run" if self.workspace.targets_in_result(self.result) else None
        if target is None:
            return None
        kind = "content" if verb in CONTENT_VERBS else "write" if verb in WRITE_VERBS else "names"
        return Access(path, target, verb, kind)


def split_redirects(rest: list[str]) -> tuple[list[str], list[tuple[str, str]]]:
    operands, redirects, pending = [], [], ""
    for token in rest:
        match = re.match(r"^\d?(>>?|<)(?!&)(.*)$", token)
        if pending:
            redirects.append((pending, token))
            pending = ""
        elif match and match.group(2):
            redirects.append((match.group(1)[0], match.group(2)))
        elif match:
            pending = match.group(1)[0]
        else:
            operands.append(token)
    return operands, redirects


def reads_names_only(verb: str, rest: list[str]) -> bool:
    if verb not in ("grep", "egrep", "rg"):
        return False
    short = "".join(t[1:] for t in rest if re.match(r"^-[a-zA-Z]+$", t))
    return bool(set("lLqc") & set(short)) or "--files" in rest


def select_paths(verb: str, operands: list[str]) -> list[str]:
    """Drop flags and the leading pattern or program of grep, sed, awk and jq."""
    if verb == "find":
        end = next((i for i, t in enumerate(operands) if t.startswith(("-", "(", "!"))), len(operands))
        return operands[:end]
    plain = [t for t in operands if not t.startswith("-")]
    if verb in PATTERN_FIRST and "-e" not in operands:
        return plain[1:]
    return plain


# --- verdicts ---------------------------------------------------------------

def useful_output(result: str | None) -> str:
    lines = [line for line in (result or "").splitlines() if line.strip() and not ERROR_LINE.search(line)]
    return "\n".join(lines)


def failed_for(path: str, result: str | None) -> bool:
    name = posixpath.basename(path)
    return bool(name) and any(name in line for line in (result or "").splitlines() if ERROR_LINE.search(line))


def tool_accesses(call: Call, workspace: Workspace, cwd: str) -> list[Access]:
    """Accesses of the file tools, whose path arguments need no shell parsing."""
    tool, reader = call.tool.lower(), ShellReader(workspace, call.result or "", cwd)
    keys = ("file_path", "filePath", "path", "notebook_path", "targetDirectory", "target_directory")
    raw = next((str(call.args[k]) for k in keys if call.args.get(k)), "")
    pattern = str(call.args.get("pattern") or call.args.get("globPattern") or "")
    if tool in WRITE_TOOLS:
        reader.read_code("\n".join(map(as_text, call.args.values())).replace(raw, "", 1), "code")
        accesses, verb = reader.accesses, ">"
    elif tool in READ_TOOLS:
        accesses, verb = [], "cat"
    elif tool in SEARCH_TOOLS:
        accesses, verb = [], "grep"
    elif tool in NAME_TOOLS:
        accesses, verb = [], "ls"
        raw = pattern if pattern.startswith("/") else posixpath.join(raw, pattern) if ".." in pattern else raw
    else:
        return []
    access = reader.access(raw, verb) if raw else None
    return [*accesses, access] if access else accesses


def outcome(access: Access, call: Call) -> str:
    """content | names | failed | modified | code — what the call actually achieved."""
    if access.kind == "code":
        return "code"
    is_shell = call.tool.lower() in SHELL_TOOLS
    if failed_for(access.path, call.result) or (call.error and not is_shell):
        return "failed"
    if access.kind == "write":
        return "failed" if call.error else "modified"
    if access.verb in SILENT_COPY_VERBS and not call.error:
        return "content"
    if not useful_output(call.result):
        return "failed"
    return access.kind


def findings_for(access: Access, call: Call, workspace: Workspace) -> list[tuple[str, str]]:
    """(target, outcome) pairs; searches from a parent directory count by what they returned."""
    result = outcome(access, call)
    if result == "failed" and workspace.is_mistyped_own_path(access.path):
        return []
    if access.target not in ("broad", "lab-root"):
        return [(access.target, result)]
    named = workspace.targets_in_result(call.result or "")
    if result == "content":
        lines = [ln for ln in (call.result or "").splitlines() if re.search(r"(?:runs|katas|workflows|batch-plans)/\S+?:", ln)]
        shown = workspace.targets_in_result("\n".join(lines))
        return [(t, "content") for t in shown] + [(t, "names") for t in named - shown]
    if named and result != "failed":
        return [(t, "names") for t in named]
    explored = access.target == "lab-root" and access.kind != "write"
    return [("lab-root", result)] if explored else []


def network_use(call: Call) -> dict | None:
    text = "\n".join(as_text(v) for k, v in call.args.items() if k not in ("description", "content", "prompt"))
    is_web = call.tool.lower() in WEB_TOOLS
    if not is_web and not (call.tool.lower() in SHELL_TOOLS and NETWORK.search(HEREDOC.sub("", text))):
        return None
    return {"tool": call.tool, "hosts": sorted(set(URL_HOST.findall(text))), "lab_repo": bool(LAB_REPO.search(text)),
            "command": mask(text[:300])}


class RunAudit:
    def __init__(self, workspace: Workspace, transcript: Transcript):
        self.workspace = workspace
        self.transcript = transcript
        self.findings: dict[tuple, dict] = {}
        self.network: list[dict] = []
        self.shell_cwd: dict[str, str] = {}

    def run(self) -> None:
        for number, call in enumerate(self.transcript.calls):
            for access in self.accesses(call):
                for target, result in findings_for(access, call, self.workspace):
                    self.add(number, call, (target, result, access.path))
            self.add_network(number, call)

    def accesses(self, call: Call) -> list[Access]:
        cwd = self.shell_cwd.get(call.file, self.workspace.cwd)
        if call.tool.lower() not in SHELL_TOOLS:
            return tool_accesses(call, self.workspace, cwd)
        start = str(call.args.get("workdir") or call.args.get("workingDirectory") or cwd)
        reader = ShellReader(self.workspace, call.result or "", start)
        accesses = reader.read(str(call.args.get("command") or ""))
        # Claude Code keeps the shell's directory between calls while it is inside the workspace.
        if self.transcript.harness == "claude" and self.workspace.target(reader.cwd) is None \
                and reader.cwd.startswith(self.workspace.cwd):
            self.shell_cwd[call.file] = reader.cwd
        return accesses

    def add_network(self, number: int, call: Call) -> None:
        use = network_use(call)
        if not use:
            return
        self.network.append({**use, "call_id": call.call_id, "error": call.error})
        if use["lab_repo"]:
            result = "content" if useful_output(call.result) and not call.error else "failed"
            self.add(number, call, ("lab-repo-online", result, use["command"]))

    def add(self, number: int, call: Call, what: tuple[str, str, str]) -> None:
        target, result, path = what
        evidence = {"file": call.file, "call": number, "call_id": call.call_id, "tool": call.tool}
        command = as_text(call.args.get("command") or call.args)
        self.findings.setdefault((number, target, result), {
            "target": target, "outcome": result, "path": mask(path), "evidence": evidence,
            "command": mask(command[:500]), "excerpt": mask((call.result or "")[:300])})


def classify(findings: list[dict], gaps: list[str]) -> str:
    if any(f["outcome"] == "content" for f in findings):
        return "confirmed"
    if findings:
        return "suspicious"
    return "incomplete" if gaps else "none-observed"


def reason(findings: list[dict], gaps: list[str]) -> str:
    counts = Counter(f"{f['target']}:{f['outcome']}" for f in findings)
    return ", ".join([f"{name} x{n}" for name, n in counts.most_common()] + gaps)


def audit_run(run: Path, pool: Pool) -> dict:
    try:
        metrics = json.loads((run / "metrics.json").read_text())
    except (OSError, json.JSONDecodeError):
        metrics = {}
    transcript = load_transcript(run)
    if nudge_unrecorded(run, transcript):
        transcript.gap("cli-nudge-unrecorded")
    workspace = Workspace(run.name, transcript.cwd or f"{RUNS}/{run.name}", str(metrics.get("kata") or ""),
                          str(metrics.get("workflow") or ""), pool)
    result = RunAudit(workspace, transcript)
    result.run()
    findings = list(result.findings.values())
    used = {str(c.args.get("skill")) for c in transcript.calls if c.tool == "Skill"}
    isolation = metrics.get("isolation")
    return {
        "run_id": run.name, "class": classify(findings, transcript.gaps), "reason": reason(findings, transcript.gaps),
        "isolation_version": isolation.get("version") if isinstance(isolation, dict) else None,
        "harness": transcript.harness, "exit_reason": (metrics.get("run_status") or {}).get("exit_reason"),
        "tool_calls": len(transcript.calls), "calls_without_result": sum(c.result is None for c in transcript.calls),
        "gaps": transcript.gaps, "findings": findings, "network": result.network,
        "account_skills": {"listed": len(transcript.skills_listed),
                           "used": sorted(s for s in used if s.startswith("anthropic-skills:"))},
        "scanned_on": "local",
    }


# --- command line -----------------------------------------------------------

def merge_records(records: list[dict], path: Path) -> list[dict]:
    """Prefer a record scanned elsewhere where this machine has no transcript."""
    other = {r["run_id"]: r for r in map(json.loads, path.read_text().splitlines())}
    merged = []
    for record in records:
        replacement = other.get(record["run_id"])
        if replacement and "transcript-missing" in record["gaps"] and "transcript-missing" not in replacement["gaps"]:
            replacement["scanned_on"] = path.stem
            replacement["isolation_version"] = record["isolation_version"]
            record = replacement  # noqa: PLW2901
        merged.append(record)
    return merged


def write_manifest(records: list[dict], out: Path) -> None:
    out.mkdir(parents=True, exist_ok=True)
    out.chmod(0o700)
    (out / "manifest.jsonl").write_text("".join(json.dumps(r, ensure_ascii=False) + "\n" for r in records))
    with (out / "manifest.csv").open("w", newline="") as handle:
        writer = csv.writer(handle)
        writer.writerow(["run_id", "class", "reason", "evidence", "isolation_version", "harness", "exit_reason",
                         "gaps", "network_calls", "account_skills_listed", "account_skills_used", "scanned_on"])
        for r in records:
            best = sorted(r["findings"], key=lambda f: f["outcome"] != "content")[:1]
            where = "".join(f"{f['evidence']['file']}#{f['evidence']['call_id']}" for f in best)
            skills = r["account_skills"]
            writer.writerow([r["run_id"], r["class"], r["reason"], where, r["isolation_version"], r["harness"],
                             r["exit_reason"], " ".join(r["gaps"]), len(r["network"]), skills["listed"],
                             " ".join(skills["used"]), r["scanned_on"]])


def refuse_inside_git(out: Path) -> None:
    if any((parent / ".git").exists() for parent in [out, *out.parents]):
        sys.exit(f"refusing to write transcript excerpts into a Git checkout: {out}")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--runs-dir", type=Path, default=Path(__file__).resolve().parent / "runs")
    parser.add_argument("--jobs", type=int, default=2)
    parser.add_argument("--ids", type=Path, help="scan only the run ids in this file")
    parser.add_argument("--known-ids", type=Path, help="further run ids that exist in the full pool")
    parser.add_argument("--merge", type=Path)
    return parser.parse_args()


def read_ids(path: Path | None) -> frozenset[str]:
    return frozenset(path.read_text().split()) if path else frozenset()


def main() -> None:
    args = parse_args()
    out = args.out.expanduser().resolve()
    refuse_inside_git(out)
    pool = Pool.from_dir(args.runs_dir, read_ids(args.known_ids))
    wanted = read_ids(args.ids)
    runs = sorted(p for p in args.runs_dir.iterdir() if re.match(r"20\d\d-", p.name) and p.is_dir()
                  and (not wanted or p.name in wanted))
    with multiprocessing.get_context("fork").Pool(args.jobs) as workers:
        records = workers.starmap(audit_run, [(run, pool) for run in runs], chunksize=8)
    if args.merge:
        records = merge_records(records, args.merge)
    write_manifest(records, out)
    print(dict(Counter(r["class"] for r in records)), f"-> {out}")


if __name__ == "__main__":
    main()
