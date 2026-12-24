from conftest import load_script
from rq_facts import is_replicate, run_timestamp


def test_a_run_that_ended_ok_is_a_replicate():
    assert is_replicate({"run_status": {"exit_reason": "ok"}})


def test_a_timeout_is_not_a_replicate():
    assert not is_replicate({"run_status": {"exit_reason": "timeout"}})


def test_a_run_still_executing_is_not_a_replicate():
    assert not is_replicate({})


def test_a_hyphenated_script_loads_as_a_module():
    aggregate = load_script("aggregate-by-query")
    assert callable(aggregate.parse_frontmatter)


# 2026-12-24 01:55:05 +01:00 is 00:55:05 UTC.
LOCAL_NAME = "2026-12-24_01-55-05_claim-office-prose_workflow_model"
START = 1798073705.0


def test_the_start_time_follows_the_offset_in_started_at_not_the_name():
    assert run_timestamp(LOCAL_NAME, {"started_at": "2026-12-24T01:55:05+01:00"}) == START


def test_a_run_without_started_at_is_dated_by_its_name_in_utc():
    assert run_timestamp(LOCAL_NAME, {}) == START + 3600


def test_a_started_at_without_an_offset_falls_back_to_the_name():
    assert run_timestamp(LOCAL_NAME, {"started_at": "2026-12-24T01:55:05"}) == START + 3600
