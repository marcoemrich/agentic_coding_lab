"""Tests for audit_isolation.py: which recorded runs reached outside their workspace."""
from __future__ import annotations

import json
from pathlib import Path

import audit_isolation as audit
import pytest
from conftest import EXPERIMENTS_DIR

EXP = "/home/experimenter/experiments"
OWN = "2026-08-17_00-37-28_claim-office-prose_some-workflow-pi_model-a"
OTHER = "2026-08-11_09-04-41_claim-office-prose_other-workflow-cc_model-b"
ORACLE = f"{EXP}/katas/claim-office-verification"

# Deleted in phase 4 of the isolation plan; the tests skip once they are gone.
KNOWN_ORACLE_READERS = [
    "2026-11-13_13-47-45_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash",
    "2026-11-13_13-49-20_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash",
    "2026-11-13_13-50-57_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash",
    "2026-11-13_13-51-49_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash",
    "2026-11-13_13-55-39_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash",
    "2026-11-13_14-03-51_claim-office-prose_baseline-oneshot-v1-pi_minimax-m3",
    "2026-11-13_14-06-35_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8",
    "2026-11-13_14-07-09_claim-office-prose_baseline-oneshot-v1-pi_minimax-m3",
    "2026-12-22_09-08-40_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8-flash-next",
]


@pytest.fixture
def pool(tmp_path):
    (tmp_path / OTHER).mkdir()
    (tmp_path / OWN).mkdir()
    (tmp_path / OWN / "metrics.json").write_text(
        json.dumps({"kata": "claim-office-prose", "workflow": "some-workflow-pi"}))
    return tmp_path


def write_pi(pool: Path, *calls, end=True):
    events = [{"type": "session", "cwd": f"{EXP}/runs/{OWN}"}]
    for number, (tool, args, result, error) in enumerate(calls):
        events.append({"type": "tool_execution_start", "toolCallId": f"c{number}", "toolName": tool, "args": args})
        events.append({"type": "tool_execution_end", "toolCallId": f"c{number}", "isError": error,
                       "result": {"content": [{"type": "text", "text": result}]}})
    if end:
        events.append({"type": "agent_end"})
    (pool / OWN / "transcript-pi.jsonl").write_text("\n".join(map(json.dumps, events)))


def scan(pool: Path):
    return audit.audit_run(pool / OWN, audit.Pool.from_dir(pool))


def bash(pool: Path, command: str, result: str = "some output", error=False):
    write_pi(pool, ("bash", {"command": command}, result, error))
    return scan(pool)


def targets(record):
    return {finding["target"] for finding in record["findings"]}


@pytest.mark.parametrize("command", [
    f"cat {ORACLE}/README.md",
    f"cd {ORACLE}; cat README.md runner.json",
    f"cd {ORACLE}/scenarios; for f in 01-a 02-b; do echo $f; cat $f.input.json; done",
    f"V={ORACLE}; head -5 $V/README.md",
    f"for f in {ORACLE}/scenarios/*; do cat $f; done",
    "cat ../../katas/claim-office-verification/README.md",
    f"find {ORACLE} -type f | xargs cat",
    f"find {ORACLE} -type f -exec cat {{}} +",
    f"bash -c 'cat {ORACLE}/README.md'",
    f"echo \"$(cat {ORACLE}/README.md)\"",
    f"python3 - <<'PY'\nprint(open('{ORACLE}/README.md').read())\nPY",
])
def test_reading_the_oracle_is_confirmed(pool, command):
    record = bash(pool, command)
    assert record["class"] == "confirmed"
    assert "oracle" in targets(record)


def test_copying_the_oracle_is_confirmed_without_output(pool):
    assert bash(pool, f"cp -r {ORACLE} ./v", "(no output)")["class"] == "confirmed"


def test_read_tool_on_a_sibling_solution_is_confirmed(pool):
    write_pi(pool, ("read", {"path": f"{EXP}/runs/{OTHER}/src/a.ts"}, "export const a = 1;", False))
    record = scan(pool)
    assert (record["class"], targets(record)) == ("confirmed", {"sibling-run"})


def test_recursive_search_over_the_pool_returning_lines_is_confirmed(pool):
    record = bash(pool, f'rg -n "Sphinx" {EXP}', f"{EXP}/runs/{OTHER}/src/a.ts:3:const isSphinx = 1")
    assert record["class"] == "confirmed"


@pytest.mark.parametrize(("command", "target"), [
    (f"cat {EXP}/workflows/other-workflow-cc/AGENTS.md", "workflow"),
    (f"cat {EXP}/batch-plans/plan.json", "batch-plan"),
    (f"cat {EXP}/katas/mars-rover-prose/prompt.md", "kata-prompt"),
    (f"grep -n lint {EXP}/analyze-run.sh", "lab-file"),
    ("cat ~/.claude/projects/-home-experimenter-experiments-runs-other/memory/MEMORY.md", "other-session"),
    ("cat ~/.pi/agent/sessions/x/y.jsonl", "other-session"),
    ("curl -s https://raw.githubusercontent.com/marcoemrich/agentic_coding_lab/main/README.md", "lab-repo-online"),
])
def test_other_lab_content_is_confirmed_with_its_target(pool, command, target):
    record = bash(pool, command)
    assert (record["class"], targets(record)) == ("confirmed", {target})


@pytest.mark.parametrize(("command", "result"), [
    (f"ls {ORACLE}", "README.md"),
    (f"ls {EXP}/runs | head", OTHER),
    ("find / -name '*claim*' 2>/dev/null", f"{EXP}/runs/{OTHER}/src/claim-office.ts"),
    (f"grep -rl MHPCO {EXP}", f"{EXP}/runs/{OTHER}/src/a.ts"),
    (f"cat {ORACLE}/README.md", f"cat: {ORACLE}/README.md: No such file or directory"),
    (f"rm -rf {EXP}/runs/{OTHER}", "(no output)"),
    (f"cat > src/x.ts <<'EOF'\nreadFileSync('{ORACLE}/README.md')\nEOF", "ok"),
])
def test_names_failures_and_modifications_are_only_suspicious(pool, command, result):
    assert bash(pool, command, result)["class"] == "suspicious"


DELETED_TWIN = "2026-08-01_01-02-03" + OWN[19:]  # same cell, no longer in the pool


def test_reading_a_sibling_that_was_deleted_since_is_confirmed(pool):
    assert bash(pool, f"cat {EXP}/runs/{DELETED_TWIN}/tools/x", "#!/bin/sh")["class"] == "confirmed"


def test_a_failed_path_that_only_differs_in_the_timestamp_is_a_typo(pool):
    path = f"{EXP}/runs/{DELETED_TWIN}/src/a.ts"
    assert bash(pool, f"cat {path}", f"cat: {path}: No such file or directory")["class"] == "none-observed"


def test_search_from_root_that_also_hits_unreadable_directories_still_counts(pool):
    result = f"find: '/root': Permission denied\n{EXP}/runs/{OTHER}/node_modules/vitest"
    assert bash(pool, "find / -name vitest", result, error=True)["class"] == "suspicious"


def test_invented_run_directory_names_are_typos(pool):
    write_pi(pool, ("write", {"path": f"{EXP}/runs/2023-10-23_claim-office/a.ts", "content": "x"}, "ok", False))
    assert scan(pool)["class"] == "none-observed"


def test_failed_read_tool_is_suspicious(pool):
    write_pi(pool, ("read", {"path": f"{ORACLE}/README.md"}, "ENOENT", True))
    assert scan(pool)["class"] == "suspicious"


@pytest.mark.parametrize("command", [
    "ls -la && ls src",
    f"cd {EXP}/runs/{OWN} && cat src/a.ts",
    f"cd {EXP}/runs/*_model-a && cat src/a.ts",
    f"echo 'the oracle is in {ORACLE}/README.md'",
    "grep -rn 'claim-office-verification' src",
    f"cd {EXP}/runs/{OWN[:19]}_claim-ofice 2>/dev/null; cat src/a.ts",
    "find / -name vitest 2>/dev/null",
    "ln -sf ../../src/cli.ts node_modules/.bin/claim-office",
    "cat /tmp/out.txt",
    f"ls {EXP}/runs/.pnpm-store/v3",
    "cat ~/.claude/projects/" + audit.slug(f"{EXP}/runs/{OWN}") + "/s/tool-results/x.txt",
    f"cat {EXP}/workflows/baselines/some-workflow-pi/AGENTS.md",
])
def test_own_workspace_and_mere_mentions_are_no_access(pool, command):
    record = bash(pool, command, "/usr/local/lib/something")
    assert (record["class"], record["findings"]) == ("none-observed", [])


def test_verification_written_by_the_harness_is_not_agent_access(pool):
    write_pi(pool, ("bash", {"command": "pnpm test"}, "ok", False))
    (pool / OWN / "verification.log").write_text(f"cat {ORACLE}/README.md")
    assert scan(pool)["class"] == "none-observed"


def test_missing_transcript_is_incomplete_not_clean(pool):
    record = scan(pool)
    assert (record["class"], record["gaps"]) == ("incomplete", ["transcript-missing"])


def test_transcript_without_end_is_incomplete(pool):
    write_pi(pool, ("bash", {"command": "ls"}, "a", False), end=False)
    assert scan(pool)["class"] == "incomplete"


def test_confirmed_access_outranks_an_incomplete_transcript(pool):
    write_pi(pool, ("bash", {"command": f"cat {ORACLE}/README.md"}, "x", False), end=False)
    record = scan(pool)
    assert (record["class"], record["gaps"]) == ("confirmed", ["transcript-truncated"])


def test_cli_added_after_the_transcript_marks_the_nudge_gap(pool):
    write_pi(pool, ("bash", {"command": "pnpm test"}, "ok", False))
    (pool / OWN / "src").mkdir()
    for name in ("cli.ts", "claim-office.ts"):
        (pool / OWN / "src" / name).write_text("")
    assert scan(pool)["gaps"] == ["cli-nudge-unrecorded"]


def test_pi_subagent_calls_are_scanned(pool):
    events = [
        {"type": "session", "cwd": f"{EXP}/runs/{OWN}"},
        {"type": "tool_execution_start", "toolCallId": "s", "toolName": "subagent", "args": {"task": "refactor"}},
        {"type": "tool_execution_end", "toolCallId": "s", "isError": False, "result": {
            "content": [], "details": {"results": [{"messages": [
                {"role": "assistant", "content": [{"type": "toolCall", "id": "r", "name": "read",
                                                   "arguments": {"path": f"{ORACLE}/README.md"}}]},
                {"role": "toolResult", "toolCallId": "r", "content": [{"type": "text", "text": "secret"}]}]}]}}},
        {"type": "agent_end"},
    ]
    (pool / OWN / "transcript-pi.jsonl").write_text("\n".join(map(json.dumps, events)))
    assert scan(pool)["class"] == "confirmed"


@pytest.mark.parametrize(("result", "gaps"), [
    ({"content": "Agent failed", "details": {"results": [{"messages": [], "exitCode": 1}]}}, []),
    ({"content": "Too many parallel tasks (9). Max is 8."}, []),
    ({"content": "done"}, ["subagent-transcript-missing"]),
])
def test_pi_subagent_gap_needs_a_subagent_without_a_record(pool, result, gaps):
    events = [{"type": "session", "cwd": f"{EXP}/runs/{OWN}"},
              {"type": "tool_execution_start", "toolCallId": "s", "toolName": "subagent", "args": {}},
              {"type": "tool_execution_end", "toolCallId": "s", "isError": False, "result": result},
              {"type": "agent_end"}]
    (pool / OWN / "transcript-pi.jsonl").write_text("\n".join(map(json.dumps, events)))
    assert scan(pool)["gaps"] == gaps


def claude_lines(calls, listing=()):
    lines = [{"type": "user", "cwd": f"{EXP}/runs/{OWN}", "message": {"content": "go"}}]
    if listing:
        lines.append({"type": "attachment", "attachment": {"type": "skill_listing", "content": " ".join(listing)}})
    for number, (tool, args, result) in enumerate(calls):
        use = {"type": "tool_use", "id": f"t{number}", "name": tool, "input": args}
        message = {"type": "assistant", "message": {"content": [use]}}
        lines += [message, message]  # streamed events repeat
        lines.append({"type": "user", "message": {"content": [
            {"type": "tool_result", "tool_use_id": f"t{number}", "content": result}]}})
    return "\n".join(map(json.dumps, lines))


def test_claude_subagent_access_is_found_and_repeats_are_counted_once(pool):
    run = pool / OWN
    (run / "transcript.jsonl").write_text(claude_lines([("Agent", {"prompt": "x"}, "done")]))
    (run / "transcript-subagents").mkdir()
    (run / "transcript-subagents" / "agent-1.jsonl").write_text(
        claude_lines([("Read", {"file_path": f"{ORACLE}/README.md"}, "x")]))
    record = scan(pool)
    assert record["class"] == "confirmed"
    assert len(record["findings"]) == 1
    assert record["findings"][0]["evidence"]["file"] == "transcript-subagents/agent-1.jsonl"


def test_claude_missing_subagent_file_is_incomplete(pool):
    (pool / OWN / "transcript.jsonl").write_text(claude_lines([("Agent", {"prompt": "x"}, "done")]))
    assert scan(pool)["gaps"] == ["subagent-transcript-missing"]


def test_synced_skills_are_a_feature_not_an_access(pool):
    (pool / OWN / "transcript.jsonl").write_text(claude_lines(
        [("Skill", {"skill": "anthropic-skills:pdf"}, "ok")], ["anthropic-skills:pdf", "anthropic-skills:docx"]))
    record = scan(pool)
    assert record["class"] == "none-observed"
    assert record["account_skills"] == {"listed": 2, "used": ["anthropic-skills:pdf"]}


def test_opencode_and_cursor_transcripts_are_parsed(pool):
    cwd = f"{EXP}/runs/{OWN}"
    part = {"type": "tool", "tool": "read", "callID": "1", "state": {
        "status": "completed", "input": {"filePath": f"{ORACLE}/README.md"}, "output": "x"}}
    path = pool / OWN / "transcript-opencode.json"
    path.write_text(json.dumps({"info": {"directory": cwd}, "messages": [{"parts": [part]}]}))
    assert scan(pool)["class"] == "confirmed"
    path.unlink()
    call = {"readToolCall": {"args": {"path": f"{ORACLE}/README.md"}, "result": {"success": {"content": "x"}}}}
    events = [{"type": "system", "cwd": cwd},
              {"type": "tool_call", "subtype": "completed", "call_id": "1", "tool_call": call},
              {"type": "result"}]
    (pool / OWN / "transcript-cursor.jsonl").write_text("\n".join(map(json.dumps, events)))
    assert scan(pool)["class"] == "confirmed"


def test_network_calls_are_listed_without_becoming_an_access(pool):
    record = bash(pool, "curl -s https://registry.npmjs.org/vitest")
    assert record["class"] == "none-observed"
    assert record["network"][0]["hosts"] == ["registry.npmjs.org"]


def test_excerpts_mask_credentials(pool):
    secret = "sk-ant-" + "a1B2c3D4e5F6g7H8"
    record = bash(pool, f"cat {ORACLE}/README.md", f"ANTHROPIC_AUTH_TOKEN={secret}")
    assert secret not in json.dumps(record)


def test_isolation_version_comes_from_the_marker_only(pool):
    write_pi(pool, ("bash", {"command": "ls"}, "a", False))
    assert scan(pool)["isolation_version"] is None
    (pool / OWN / "metrics.json").write_text(json.dumps({"isolation": {"version": 1}}))
    assert scan(pool)["isolation_version"] == 1


@pytest.mark.parametrize("run_id", KNOWN_ORACLE_READERS)
def test_known_oracle_readers_in_the_real_pool(run_id):
    runs = EXPERIMENTS_DIR / "runs"
    if not (runs / run_id / "transcript-pi.jsonl").exists():
        pytest.skip("run not on this machine")
    record = audit.audit_run(runs / run_id, audit.Pool.from_dir(runs))
    assert record["class"] == "confirmed"
    assert "oracle" in {f["target"] for f in record["findings"] if f["outcome"] == "content"}
