# RQ-workflow-reduction-opus5 — Findings

_How much of the hybrid-v6 architecture can be removed on opus-5 before code quality degrades — and how much of its result comes from the APP subordination patch (hybrid-v7) rather than from the end-refactor phase (hybrid-v8) or the isolated refactor subagent (single-context-v3)?_

## Overview

**The reduction chain in order** — each step removes exactly one component from the one above
it. `avg_loc_per_function` is the primary decomposition metric (mean function length,
lower = better); n=5 per cell, n=6 for hybrid-v6 and for
hybrid-v2 on game-of-life.

| Chain position | Workflow | sphinx `avg_loc_per_function` | game-of-life `avg_loc_per_function` |
|---|---|---:|---:|
| upper bound | exact-hybrid-v6-lab-split-cc | **4.12** 🏆 | **4.04** 🏆 |
| + APP patch | exact-hybrid-v7-app-subordinate-cc | 3.30 ⚠ | **4.11** 🏆 |
| − end-refactor | exact-hybrid-v8-no-end-refactor-cc | **3.96** 🏆 | 6.11 |
| − isolated subagent | exact-single-context-v3-no-subagent-cc | **3.89** 🏆 | 6.64 |
| _anchor (confounded)_ | exact-hybrid-v2-testlist-fix-cc | **4.32** 🏆 | 5.51 |
| _anchor (confounded)_ | exact-single-context-v2-testlist-fix-cc | 6.19 | 5.33 |

⚠ hybrid-v7's 3.30 is the best raw value on sphinx but carries the field's only correctness loss —
see the gating caveat below and F-1.2.

All outcomes per cell (sphinx-score / game-of-life):

| Outcome | single-context-v2 | single-context-v3 | hybrid-v2 | hybrid-v6 | hybrid-v7 | hybrid-v8 |
|---|---:|---:|---:|---:|---:|---:|
| `verification_pct` (higher = better) | **1.00 / 1.00** 🏆 | **1.00 / 1.00** 🏆 | **1.00 / 1.00** 🏆 | **1.00 / 1.00** 🏆 | 0.92 / 1.00 | **1.00 / 1.00** 🏆 |
| `avg_loc_per_function` (lower = better) | 6.19 / 5.33 | **3.89** 🏆 / 6.64 | **4.32** 🏆 / 5.51 | **4.12** 🏆 / **4.04** 🏆 | 3.30 / **4.11** 🏆 | **3.96** 🏆 / 6.11 |
| `longest_function` (lower = better) | 8.6 / 11.6 | **7.6** 🏆 / 20.4 | **7.0** 🏆 / 14.0 | **7.0** 🏆 / 10.33 | 6.6 / **7.2** 🏆 | **7.4** 🏆 / 15.0 |
| `total_tokens` (lower = better) | 16.6 M / 11.8 M | 18.8 M / 21.1 M | **12.5 M** 🏆 / **9.2 M** 🏆 | 25.1 M / 19.7 M | 19.3 M / 19.4 M | 15.3 M / 15.8 M |
| `duration_seconds` (lower = better) | **609 s** 🏆 / **431 s** 🏆 | 745 s / 743 s | 786 s / 621 s | 1475 s / 1145 s | 1264 s / 1183 s | 986 s / 1097 s |
| `cognitive_max` (lower = better) | 1.4 / 1.8 | **1.0** 🏆 / 3.2 | **1.0** 🏆 / 1.8 | **1.0** 🏆 / **1.17** 🏆 | 1.0 / 1.4 | 1.4 / 2.8 |
| `smell_total` (lower = better) | 0.6 / **0.0** 🏆 | 0.4 / **0.0** 🏆 | 0.2 / 1.2 | **0.0** 🏆 / **0.0** 🏆 | 0.0 / 0.6 | 0.0 / 1.6 |
| `refactorings_applied` (higher = better) | 5.8 / 4.4 | 9.0 / **9.2** 🏆 | 6.0 / 4.4 | **11.67** 🏆 / 8.83 | 10.4 / 9.0 | 7.8 / **9.2** 🏆 |

**Caveats binding for both tables:**

- **Correctness-gating.** `hybrid-v7` is the only cell below `verification_pct` 1.00 (0.92 on sphinx-score). Per the gating rule, it receives no trophy for quality or efficiency metrics on that kata — including `avg_loc_per_function` 3.30, which is the best raw value in the row. See F-1.2.
- **Trophies are per-kata, never across katas.** sphinx-score and game-of-life differ in task shape; a cross-kata comparison would measure the kata, not the workflow.
- Code Mass (APP) carries no trophy — per `RQ-architecture-axis-opus5` F-1.6 it ranks opposite to decomposition. It stays as context.
- σ ranges from 0.63 to 2.84 on the primary metric. Cells whose gap to the best eligible value is smaller than the smaller of the two σ share the trophy on the two length metrics. Most adjacent chain steps overlap within 1 σ; the finding blocks name which differences survive.

---

## F-1.1 — The reduction chain loses decomposition on game-of-life at the end-refactor step, and nowhere on sphinx-score

The chain hybrid-v6 → hybrid-v7 → hybrid-v8 → single-context-v3 orders differently on the two katas. On
game-of-life average function length rises along the chain, and the one large step is the removal of
the end-refactor phase; its neighbours lie inside the spread. On sphinx-score no order emerges.

| Chain step | sphinx-score `avg_loc_per_function` | game-of-life `avg_loc_per_function` |
|---|---:|---:|
| hybrid-v6 (upper bound) | 4.12 | 4.04 |
| hybrid-v7 (+ APP patch) | 3.30 | 4.11 |
| hybrid-v8 (− end-refactor) | 3.96 | 6.11 |
| single-context-v3 (− subagent) | 3.89 | 6.64 |

On sphinx-score the leanest cell (single-context-v3) is statistically indistinguishable from the fullest
(hybrid-v6): 3.89 against 4.12 at σ 0.76 / 0.67. On game-of-life the two cells with the end-refactor
phase sit at 4.04 and 4.11, the two without it at 6.11 and 6.64 (σ 2.33 / 2.07).

**Rationale.** sphinx-score is small enough that the architecture has limited room to
differentiate: the inline-tdd-v1 → hybrid-v6 span there is a factor 2.0, and every chain cell sits in the
lower half of it. Once decomposition is good, further architecture adds variance rather than
gain. The step on game-of-life is consistent with `longest_function`: 15.0 in hybrid-v8
(σ 7.62, max 23) and 20.4 in single-context-v3 (σ 14.28, max 43) — in some runs a long function
remains without the end-refactor phase to catch it.

---

## F-1.2 — hybrid-v7 buys its decomposition lead with the only correctness loss in the field

`exact-hybrid-v7-app-subordinate-cc` has the best raw `avg_loc_per_function` on sphinx-score (3.30,
σ 0.92) and the lowest `longest_function` (6.6), both by less than 1 σ. It is also the only cell in all twelve
that falls below `verification_pct` 1.00.

| Cell | n | `verification_pct` | per-run values |
|---|---:|---:|---|
| hybrid-v7 / sphinx-score | 5 | 0.92 (σ 0.10) | 0.81, 0.81, 1.00, 1.00, 1.00 |
| all other 11 cells | 5–6 | 1.00 (σ 0) | — |

Two of five runs pass only 81 % of the external acceptance suite while their own vitest suite
is green (`tests_passing` 100 % across the cell).

**Rationale.** The APP subordination patch removes the brake on extraction: refactor agents are
told that rising mass is normal and must not revert an extraction for it. On sphinx-score the
result is the field's finest-grained decomposition — and, in two runs, a structure whose
self-written tests no longer catch what the external suite checks. This is the failure mode
caveat 3 of the RQ README anticipated for `avg_loc_per_function`: the metric rewards
splitting without judging whether the split is appropriate. The same patch on game-of-life
produces no correctness loss (1.00 across five runs) and no decomposition lead (4.11 against
hybrid-v6's 4.04), so the effect is not a property of the patch alone but of patch × kata.

---

## F-1.3 — The end-refactor phase costs 20 % of tokens and pays off only on game-of-life

hybrid-v7 and hybrid-v8 differ in exactly one component — the end-refactor phase — and both carry the
APP patch. The phase costs measurably on both katas. It returns nothing on sphinx-score and shorter
functions on game-of-life.

| Cell | `total_tokens` | `duration_seconds` | `avg_loc_per_function` sphinx | `avg_loc_per_function` game-of-life |
|---|---:|---:|---:|---:|
| hybrid-v7 (with end-refactor) | 19.3 M / 19.4 M | 1264 s / 1183 s | 3.30 | 4.11 |
| hybrid-v8 (without) | 15.3 M / 15.8 M | 986 s / 1097 s | 3.96 | 6.11 |
| Δ | −16 % / −19 % | −22 % / −7 % | +0.66 | +2.00 |

On sphinx-score the decomposition difference (0.66) sits inside σ (0.92 / 0.74), and the cell with
the phase is the one that loses correctness (F-1.2) — the phase buys nothing measurable there. On
game-of-life the average rises by 2.00 without the phase, inside hybrid-v8's σ of 2.33 but three times
hybrid-v7's 0.63. The peak separates: `longest_function` 7.2 with the phase (σ 1.48, max 9) against 15.0
without (σ 7.62, two of five runs at 23).

**Rationale.** The end phase is a safety net for outliers, not a driver of average quality. Where
the per-cycle refactor agent already decomposes well, it finds nothing to do and costs its
tokens anyway. Its value shows only where a single function escaped the per-cycle pass — which
happens on game-of-life, not on sphinx-score.

---

## F-1.4 — The isolated refactor subagent is not load-bearing on these katas

hybrid-v8 and single-context-v3 differ only in whether refactoring runs in a fresh context (subagent) or the
shared one (skill). Removing the isolated context does not measurably degrade decomposition on either kata.

| Cell | sphinx `avg_loc_per_function` | gol `avg_loc_per_function` | sphinx `cognitive_max` | gol `cognitive_max` | `refactorings_applied` |
|---|---:|---:|---:|---:|---:|
| hybrid-v8 (subagent) | 3.96 | 6.11 | 1.4 | 2.8 | 7.8 / 9.2 |
| single-context-v3 (shared ctx) | 3.89 | 6.64 | 1.0 | 3.2 | 9.0 / 9.2 |

single-context-v3 is level with hybrid-v8 on the primary metric on both katas (0.07 shorter on
sphinx-score, 0.53 longer on game-of-life, at σ 0.74–0.76 and 2.07–2.33), applies more refactorings
on sphinx-score (9.0 against 7.8), and matches it on TDD discipline (`cycle_count` 10.2 both
katas, `predictions_correct_rate` 100 %).

**Rationale.** H3 predicted a marked degradation from removing the isolated context; the data
does not show it. One single-context-v3 run on game-of-life ends with a 43-line function, the longest in the
RQ; at n=5 that is an observation, not a rate. The shared-context variant carries the same rule files and the same APP patch,
and on katas of this size the refactor step apparently does not need a clean context to do its
work. The caveat from the RQ README stands: single-context-v3 → single-context-v2 is not a clean comparison (three
differences), so this finding speaks only to the hybrid-v8 → single-context-v3 step.

---

## F-1.5 — single-context-v3 does not inherit single-context-v2's early-termination mode on these katas

H4 predicted that `exact-single-context-v3-no-subagent-cc` would show the failure documented for single-context-v2 on
claim-office — runs stopping after 2 cycles with a partially implemented rule set. It does not
occur.

| Cell | n | `verification_pct` | `cycle_count` | `completed_within_budget` |
|---|---:|---:|---:|---:|
| single-context-v3 / sphinx-score | 5 | 1.00 (σ 0) | 10.2 (σ 0.45) | 100 % |
| single-context-v3 / game-of-life | 5 | 1.00 (σ 0) | 10.2 (σ 1.79) | 100 % |

**Rationale.** The hypothesis is not confirmed, but it is also not refuted — it is untestable in
this RQ, exactly as caveat 7 of the README anticipated. Eleven of twelve cells saturate at
`verification_pct` 1.00, so no cell *can* fail on correctness here; the metric carries no
signal on these two katas. The mode was observed on claim-office, which this RQ drops for cost
reasons. Deciding H4 requires a follow-up RQ on claim-office at that kata's price.

---

## F-1.6 — Code Mass (APP) does not rank opposite to decomposition on these katas

`RQ-architecture-axis-opus5` F-1.6 found Code Mass (APP) ranking the cells opposite to
decomposition, which motivated the APP subordination patch. On sphinx-score and game-of-life
that inversion does not reproduce.

| Cell | sphinx APP | sphinx `avg_loc_per_function` | gol APP | gol `avg_loc_per_function` |
|---|---:|---:|---:|---:|
| single-context-v2 | 159.8 | 6.19 | 176.2 | 5.33 |
| single-context-v3 | 194.6 | 3.89 | 199.2 | 6.64 |
| hybrid-v2 | 169.8 | 4.32 | 179.0 | 5.51 |
| hybrid-v6 | 182.8 | 4.12 | 195.8 | 4.04 |
| hybrid-v7 | 178.0 | 3.30 | 184.4 | 4.11 |
| hybrid-v8 | 198.4 | 3.96 | 184.4 | 6.11 |

On sphinx-score the worst-decomposing cell (single-context-v2, 6.19) also has the *lowest* mass (159.8),
which is the inversion — but the best-decomposing cell (hybrid-v7, 3.30) sits mid-field at 178.0
rather than at the top, and the highest mass belongs to hybrid-v8 (198.4), a mid-field decomposer.
On game-of-life the spread is 176–199 across all six cells, against a `avg_loc_per_function` spread of
4.04–6.64; mass barely moves, and its two highest values belong to the worst decomposer
(single-context-v3, 199.2) and the best one (hybrid-v6, 195.8).

**Rationale.** The inversion was measured on claim-office, where the architecture has room to
produce genuinely different structures (APP 569–1003). On katas this small the total mass is
dominated by the problem, not by the workflow — a 20 % band across six architectures is not a
ranking. The patch's arithmetic reasoning remains sound; this RQ simply cannot test it, and no
conclusion about the patch's mass behaviour should be drawn from these numbers.

---

## F-1.7 — Cost tracks refactoring volume, and the APP patch is not what drives it

`exact-hybrid-v2-testlist-fix-cc` runs markedly faster and cheaper than
`exact-hybrid-v8-no-end-refactor-cc` although both use the same architecture — a refactor subagent per
cycle, no end-refactor phase. The gap is not a per-unit slowdown; hybrid-v8 simply does more
refactoring.

| Kata | `cycle_count` | `refactorings_applied` | `duration_seconds` | `total_tokens` |
|---|---:|---:|---:|---:|
| game-of-life hybrid-v2 → hybrid-v8 | 10.4 → 10.6 | 4.4 → 9.2 (2.09×) | 621 → 1097 s (1.77×) | 9.2 → 15.8 M (1.72×) |
| sphinx-score hybrid-v2 → hybrid-v8 | 10.4 → 10.2 | 6.0 → 7.8 (1.30×) | 786 → 986 s (1.25×) | 12.5 → 15.3 M (1.22×) |

`cycle_count` is unchanged, so the entire difference arises *inside* the refactor phase, and
the refactoring factor predicts the duration factor closely on both katas.

**The cause is the lab-split, not the APP patch.** hybrid-v2 → hybrid-v8 differs in two components, as
caveat 1 of the RQ README states: the patch *and* the lab-split rule files
(`subagent-prompts.md`, `lab-only.md`). The clean isolation of the patch is hybrid-v6 → hybrid-v7, which
holds architecture constant — and there the effect runs the other way:

| Kata | `refactorings_applied` hybrid-v6 → hybrid-v7 | `duration_seconds` | `total_tokens` |
|---|---:|---:|---:|
| sphinx-score | 11.67 → 10.4 | 1475 → 1264 s | 25.1 → 19.3 M |
| game-of-life | 8.83 → 9.0 | 1145 → 1183 s | 19.7 → 19.4 M |

Adding the patch to an otherwise identical workflow lowers refactoring volume on sphinx-score
and leaves it flat on game-of-life. It does not buy its decomposition behaviour with extra
refactoring passes.

**Rationale.** Refactoring volume is the cost driver in this workflow family — cost scales with
what the refactor phase does, not with how the phase is invoked. Which component raises that
volume is a separate question this RQ cannot answer: the lab-split was never varied in
isolation. Any recommendation to adopt or drop the lab-split needs a single-factor cell that
does not exist here.

---

## Data quality

Four single-context-v3 runs from the first batch were discarded and re-run: they hit the API rate limit and
their `duration_seconds` absorbed ~96 minutes of backoff wait (60 s + 300 s + 1800 s + 3600 s
retries). The same interruption caused the transcript parser to undercount `cycle_count` and
`refactorings_applied` in those runs (values of 1 and 5 against a cell norm of 10). The
replacements completed without rate-limit hits. All 62 runs in this aggregation carry
`exit_reason: ok`, `tests_passing: true` and `cli_built: true`.
