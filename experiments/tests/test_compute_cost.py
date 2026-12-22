"""Token pricing in compute-cost.py."""
from __future__ import annotations

from conftest import load_script

cost = load_script("compute-cost")


def test_reasoning_is_billed_at_the_output_rate():
    split = {"input": 1_000_000, "output": 400_000, "reasoning": 600_000}
    merged = {"input": 1_000_000, "output": 1_000_000}
    model = "gpt-6-1-sol-codex"
    assert cost.compute_cost(split, model) == cost.compute_cost(merged, model) == 12.0
