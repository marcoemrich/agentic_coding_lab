"""Token accounting of OpenCode runs that delegate to subagents."""
from __future__ import annotations

import json

import parse_opencode_transcript as oc


def session(sid, tokens, parts=()):
    inp, out, read = tokens
    return {
        "info": {
            "id": sid,
            "tokens": {"input": inp, "output": out, "reasoning": 0,
                       "cache": {"read": read, "write": 0}},
        },
        "messages": [{"info": {"role": "assistant"}, "parts": list(parts)}],
    }


def task(child_id):
    return {"type": "tool", "tool": "task",
            "state": {"input": {"subagent_type": "refactor"},
                      "metadata": {"sessionId": child_id}}}


def parse(tmp_path, main, children=None):
    (tmp_path / "transcript-opencode.json").write_text(json.dumps(main))
    if children is not None:
        (tmp_path / "transcript-opencode-subagents.json").write_text(json.dumps(children))
    assert oc.main(str(tmp_path)) == 0
    return json.loads((tmp_path / "transcript-metrics.json").read_text())


def test_subagent_tokens_are_added(tmp_path):
    main = session("main", (10, 1, 100), [task("a"), task("b")])
    children = [session("a", (20, 2, 200)), session("b", (30, 3, 300))]
    metrics = parse(tmp_path, main, children)
    assert metrics["total_tokens"] == {
        "input": 60, "output": 6, "reasoning": 0,
        "cache_read": 600, "cache_write": 0, "total": 666,
    }
    assert metrics["subagent_sessions"] == {"expected": 2, "counted": 2}
    assert metrics["phase_summary"]["refactorings_applied"] == 2


def test_missing_child_exports_are_visible(tmp_path):
    metrics = parse(tmp_path, session("main", (10, 1, 100), [task("a")]))
    assert metrics["total_tokens"]["total"] == 111
    assert metrics["subagent_sessions"] == {"expected": 1, "counted": 0}


def test_inline_run_expects_no_children(tmp_path):
    metrics = parse(tmp_path, session("main", (10, 1, 100)))
    assert metrics["total_tokens"]["total"] == 111
    assert metrics["subagent_sessions"] == {"expected": 0, "counted": 0}


def test_nested_subagents_are_counted(tmp_path):
    main = session("main", (10, 0, 0), [task("a")])
    children = [session("a", (20, 0, 0), [task("b"), task("c")]), session("b", (30, 0, 0))]
    metrics = parse(tmp_path, main, children)
    assert metrics["total_tokens"]["total"] == 60
    assert metrics["subagent_sessions"] == {"expected": 3, "counted": 2}
