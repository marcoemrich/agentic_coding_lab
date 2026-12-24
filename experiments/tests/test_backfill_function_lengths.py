"""backfill-function-lengths.py: same numbers as analyze-run.sh, and only length fields change."""

import json

import pytest
from conftest import load_script

backfill = load_script("backfill-function-lengths")


def test_fields_match_the_shell_rounding_and_even_median():
    assert backfill.fields([8, 3, 3, 1]) == {
        "functions": 4, "longest_function": 8,
        "avg_loc_per_function": 3.75, "median_loc_per_function": 3.0}


def test_write_replaces_length_fields_and_keeps_the_rest(tmp_path):
    (tmp_path / "metrics.json").write_text(json.dumps(
        {"clean_code": {"loc": 90, "functions": 2, "longest_function": 5}, "cost_usd": 1.5}))
    (tmp_path / "analysis-report.md").write_text(
        "| LOC (non-blank) | 90 |\n| Functions | 2 |\n| Longest Function | 5 lines |\n")

    backfill.write(tmp_path, backfill.fields([8, 3]))

    metrics = json.loads((tmp_path / "metrics.json").read_text())
    assert metrics["cost_usd"] == 1.5
    assert metrics["clean_code"]["loc"] == 90
    assert metrics["clean_code"]["length_source"] == "eslint"
    assert metrics["unit_quality"]["size_max"] == metrics["clean_code"]["longest_function"] == 8
    assert (tmp_path / "analysis-report.md").read_text() == (
        "| LOC (non-blank) | 90 |\n| Functions | 2 |\n| Longest Function | 8 lines |\n")


def test_an_unparsable_file_marks_its_run(tmp_path):
    for name, source in {"good": "function a() {\n  return 1;\n}\n", "bad": "function ( {"}.items():
        (tmp_path / name / "src").mkdir(parents=True)
        (tmp_path / name / "src" / "a.ts").write_text(source)
    try:
        lengths, broken = backfill.measure([tmp_path / "good", tmp_path / "bad"])
    except SystemExit:
        pytest.skip("no run with an installed ESLint on this host")
    assert lengths == {"good": [3]}
    assert broken == {"bad"}
