"""The frontmatter block ends at a line that is exactly `---`, nowhere else."""

import pytest

from conftest import load_script

agg = load_script("aggregate-by-query")


def readme(tmp_path, text):
    path = tmp_path / "README.md"
    path.write_text(text)
    return path


def test_a_comment_ending_in_dashes_does_not_end_the_block(tmp_path):
    path = readme(tmp_path, "---\nid: RQ-x\nfactors:\n  # --- one arm ---\n  model: [a, b]\n---\nbody\n")

    assert agg.parse_frontmatter(path) == {"id": "RQ-x", "factors": {"model": ["a", "b"]}}


def test_a_rule_in_the_body_is_not_part_of_the_block(tmp_path):
    path = readme(tmp_path, "---\nid: RQ-x\n---\nbody\n\n---\nmore: text\n")

    assert agg.parse_frontmatter(path) == {"id": "RQ-x"}


def test_a_readme_without_frontmatter_is_rejected(tmp_path):
    with pytest.raises(SystemExit, match="no YAML frontmatter"):
        agg.parse_frontmatter(readme(tmp_path, "# Title\n"))
