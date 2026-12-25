"""red_batch counts tests that arrive failing, not tests that regress.

A red event can carry tests that were green a moment ago: the agent writes a
new test and, in the same step, breaks code that older tests cover. Those older
tests are a regression, not part of the batch. Seen 2026-10-19 on a Rust run
whose red_batch_max read 9 for one new test plus eight regressed ones.
"""
import json

import pytest

from conftest import load_script

tdd = load_script("tdd-report")


def ev(spec, impl, failed=(), passed=()):
    failed, passed = list(failed), list(passed)
    return {
        "suite_failed": bool(failed),
        "tests": {"failed": len(failed), "passed": len(passed),
                  "total": len(failed) + len(passed)},
        "collection_errors": 0,
        "failed_tests": failed,
        "passed_tests": passed,
        "tree": {"src/a.spec.ts": {"sha256": spec}, "src/a.ts": {"sha256": impl}},
    }


def red_batches(events):
    m = tdd.metrics(tdd.build(events))
    return m["red_batch_max"], m["red_batch_size"]


def test_regressed_tests_do_not_count_toward_the_red_batch():
    events = [
        ev("s1", "i1", failed=["t1"]),                         # Red
        ev("s1", "i2", passed=["t1"]),                         # Green
        ev("s2", "i2", failed=["t2"], passed=["t1"]),          # Red, one new test
        ev("s2", "i3", passed=["t1", "t2"]),                   # Green
        ev("s3", "i3", failed=["t3", "t1", "t2"]),             # Red: t3 new, t1/t2 regressed
        ev("s3", "i4", passed=["t1", "t2", "t3"]),             # Green
    ]
    assert red_batches(events) == (1, 1.0)


def test_several_new_failing_tests_still_count_as_a_batch():
    events = [
        ev("s1", "i1", failed=["t1"]),
        ev("s1", "i2", passed=["t1"]),
        ev("s2", "i2", failed=["t2", "t3", "t4"], passed=["t1"]),  # three new at once
        ev("s2", "i3", passed=["t1", "t2", "t3", "t4"]),
    ]
    assert red_batches(events)[0] == 3


# One driving cycle, then a group named "validation" with one test arriving
# green, then one more driving cycle.
VALIDATION_GROUP = "src/a.spec.ts > validation > rejects a negative amount"


def run_with_a_validation_group(tmp_path, workflow):
    (tmp_path / "metrics.json").write_text(json.dumps({"workflow": workflow}))
    events = [
        ev("s1", "i1", failed=["t1"]),
        ev("s1", "i2", passed=["t1"]),
        ev("s2", "i2", passed=["t1", VALIDATION_GROUP]),
        ev("s3", "i2", failed=["t2"], passed=["t1", VALIDATION_GROUP]),
        ev("s3", "i3", passed=["t1", "t2", VALIDATION_GROUP]),
    ]
    return tdd.metrics(tdd.build(events, tdd.declares_split(tmp_path)))


def test_a_validation_group_ends_the_tdd_part_in_a_split_workflow(tmp_path):
    m = run_with_a_validation_group(tmp_path, "exact-ptdd-v1.2-verification-split-cc")
    assert (m["cycles_closed"], m["validation_tests"], m["tdd_after_cutoff"]) == (1, 1, 1)


def test_a_validation_group_in_any_other_workflow_stays_in_the_chain(tmp_path):
    m = run_with_a_validation_group(tmp_path, "external-superpowers-2026-09-04-cc")
    assert (m["cycles_closed"], m["validation_tests"], m["skip_events"]) == (2, 0, 1)


# Checked predictions: stated in TDD_PREDICT, graded from the same event.
CHECKED = "exact-ptdd-v1.3-verification-split-checked-prediction-cc"


def predicted(event, prediction):
    return event | {"prediction": prediction}


def unloaded():
    """A spec whose module does not exist yet: the file fails, no test runs."""
    return ev("s0", "i0") | {"files_failed": 1}


def cli_json(tmp_path, capsys, monkeypatch, workflow, events):
    (tmp_path / "metrics.json").write_text(json.dumps({"workflow": workflow}))
    (tmp_path / "tdd-events.jsonl").write_text(
        "\n".join(json.dumps(e) for e in events) + "\n")
    monkeypatch.setattr("sys.argv", ["tdd-report.py", str(tmp_path), "--json"])
    tdd.main()
    return json.loads(capsys.readouterr().out)


def test_a_prediction_is_graded_against_the_result_of_its_own_run():
    counts = tdd.checked_predictions([
        predicted(unloaded(), "error: cannot find module"),
        predicted(ev("s1", "i1", failed=["t1"]), "fail: expected 5"),
        predicted(ev("s1", "i2", passed=["t1"]), "PASS"),
        predicted(ev("s2", "i2", passed=["t1", "t2"]), "fail: expected 115"),
    ])
    assert counts == {"checked_predictions_total": 4,
                      "checked_failures_total": 1,
                      "checked_failures_named": 0,
                      "checked_predictions_correct": 3,
                      "checked_predictions_missing": 0,
                      "checked_values_total": None,
                      "checked_values_correct": None}


def test_a_run_without_a_readable_prediction_is_missing_not_wrong():
    counts = tdd.checked_predictions([
        ev("s1", "i1", failed=["t1"]),
        predicted(ev("s1", "i2", passed=["t1"]), "passes, I think"),
        predicted(ev("s1", "i2", passed=["t1"]), "pass: 1 passed"),
    ])
    assert counts == {"checked_predictions_total": 1,
                      "checked_failures_total": 0,
                      "checked_failures_named": 0,
                      "checked_predictions_correct": 1,
                      "checked_predictions_missing": 2,
                      "checked_values_total": None,
                      "checked_values_correct": None}


def test_only_a_workflow_that_asks_for_predictions_reports_them(
        tmp_path, capsys, monkeypatch):
    events = [ev("s1", "i1", failed=["t1"]), ev("s1", "i2", passed=["t1"])]
    asked = cli_json(tmp_path, capsys, monkeypatch, CHECKED, events)
    assert asked["checked_predictions_missing"] == 2
    other = cli_json(tmp_path, capsys, monkeypatch,
                     "exact-ptdd-v1.2-verification-split-cc", events)
    assert "checked_predictions_total" not in other


def failing(prediction, **failure):
    return predicted(ev("s1", "i1", failed=["t1"]), prediction) | {
        "failures": [{"test": "t1", "message": "", **failure}]}


@pytest.mark.parametrize("prediction, failure, hit", [
    ("fail: expected premium 115, received 5", {"actual": '{\n  "premium": 5,\n}'}, True),
    ("fail: expected premium 115, received 5", {"actual": '{\n  "premium": 15,\n}'}, False),
    # The expected value is written in the test; naming it earns nothing.
    ("fail: expected 600/0, received 400/600", {"actual": '{"payout": 1400, "cap": 600}'}, False),
    ("fail: expected 71, received 88 (82.5 + 5 rounded up)", {"actual": "88"}, True),
    ("fail: expected 0/2000, received -50/2050", {"actual": '{"a": -50, "b": 2050}'}, True),
    ("fail: expected 60, received NaN", {"actual": "NaN"}, True),
    # pytest and libtest give a message only.
    ("fail: expected 115, got 5", {"message": "assert 5.0 == 115"}, True),
    ("fail: expected 115, got 5", {"message": "left: 7\nright: 115"}, False),
    # vitest puts the received value first.
    ("fail: expected 5 to be 115", {"actual": "5"}, True),
    ("fail: expected 115 to be 5", {"actual": "5"}, False),
    ("fail: expected { premium: NaN } to deeply equal { premium: 93 }", {"actual": '{"premium": NaN}'}, True),
    ("fail: exit status, expected +0 not to be +0", {"actual": "0"}, True),
    ("fail: received { a: 1400 } instead of { a: 600 }", {"actual": '{"a": 1400}'}, True),
    ("fail: 'of undefined' instead of 'no policy was created by step 1'", {"actual": "of undefined"}, True),
    ("fail: status 1 matches, stderr is a stack trace instead of the message", {"actual": "1"}, None),
    ("fail: expected function to throw an error, but it didn't", {"actual": "undefined"}, None),
    # Nothing comparable was stated.
    ("fail: received a stack trace", {"actual": "Error"}, None),
    ("fail: SyntaxError, stdout is empty", {"message": "Unexpected end"}, None),
])
def test_the_received_value_is_compared_with_the_recorded_failure(prediction, failure, hit):
    assert tdd.value_hit(failing(prediction, **failure)) is hit


def test_only_a_predicted_failure_is_graded_on_its_values():
    green = predicted(ev("s1", "i2", passed=["t1"]), "fail: received 5") | {"failures": []}
    counts = tdd.checked_values([green, failing("pass: got 1 passed", actual="1"),
                                 failing("fail: received 5", actual="5")])
    assert counts == {"checked_values_total": 1, "checked_values_correct": 1}


def test_a_reason_without_a_value_is_a_predicted_failure_that_names_none():
    counts = tdd.checked_predictions([
        failing("fail: expected 115, received 5", actual="5"),
        failing("fail: cursed surcharge not implemented", actual="5"),
        failing("pass: all green", actual="5"),
    ])
    assert (counts["checked_failures_named"], counts["checked_failures_total"]) == (1, 2)
