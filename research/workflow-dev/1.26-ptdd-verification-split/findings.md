# RQ-ptdd-verification-split — Findings

Splitting the PTDD v1 test list into driving tests and a trailing `validation`
group is **non-inferior on both platforms** and the split fires in every run.
Correctness (external) stays at 1.00, the safety net holds on both platforms,
and no code-quality metric degrades beyond control spread. The price is
platform-dependent: Opus 5.5 pays ~15 % more time, tokens and list price; Sol
gets faster.

## Overview

Control and treatment are compared **within platform only** — the two platforms
differ in model and harness at once, so a trophy across them would rank the
platform, not the split. Each block is its own contest.

### Opus 5.5 / Claude Code — `exact-ptdd-v1-cc` → `exact-ptdd-v1.2-verification-split-cc`

| Metric | direction | v1 (control) | v1.2 driving/validation split |
|---|---|---|---|
| Correctness (external) | higher | 1.00 | 1.00 |
| `tests_passing` | higher | 100 % | 100 % |
| `tests_total` | ambivalent | 47.8 (σ 1.6) | 47.0 (σ 2.8) |
| Mutation Score | higher | **0.938** 🏆 | **0.914** 🏆 |
| `mutants_survived` / `mutants_total` | lower | **7.8 / 124.0** 🏆 | **10.7 / 124.3** 🏆 |
| Code Mass (APP) | ambivalent | 632.4 (σ 36.0) | 628.7 (σ 43.2) |
| Smell Total | lower | 0 | 0 |
| `cognitive_max` | lower | **2.4** 🏆 | **2.3** 🏆 |
| `cognitive_avg` | lower | **1.43** 🏆 | **1.42** 🏆 |
| `mccabe_max` | lower | **3.4** 🏆 | **3.3** 🏆 |
| `unit_size_avg` | lower | **4.94** 🏆 | **4.95** 🏆 |
| Production LoC | ambivalent | 222.2 | 223.5 |
| `red_batch_max` | — | 1 | 1 |
| `refactor_events` | higher | **16.6** 🏆 | **18.8** 🏆 |
| `cycles_closed` | ambivalent | 24.2 | 26.0 |
| `validation_tests` | mechanism | — | 19.5 (17–25) |
| `validation_red` | lower | — | 0 |
| `tdd_after_cutoff` | lower | — | 0 |
| `skip_events` | see F-1.26.3 | 23.8 | 2.3 |
| `tdd_discipline` | see F-1.26.3 | 0.63 | 0.94 |
| `predictions_correct` / `_total` | see F-1.26.6 | not measurable | not measurable |
| `duration_seconds` | lower | **922.2** 🏆 (15.4 min) | 1053.2 (17.6 min) |
| `total_tokens` | lower | **24.4 M** 🏆 | 28.6 M |
| `cost_usd` | lower | **$9.79** 🏆 | $11.31 |

### GPT-6.1 Sol / pi — `exact-ptdd-v1-pi` → `exact-ptdd-v1.2-verification-split-pi`

| Metric | direction | v1 (control) | v1.2 driving/validation split |
|---|---|---|---|
| Correctness (external) | higher | 1.00 | 1.00 |
| `tests_passing` | higher | 100 % | 100 % |
| `tests_total` | ambivalent | 48.8 (σ 1.1) | 54.8 (σ 2.3) |
| Mutation Score | higher | **0.928** 🏆 | **0.944** 🏆 |
| `mutants_survived` / `mutants_total` | lower | **8.2 / 113.0** 🏆 | **6.3 / 113.3** 🏆 |
| Code Mass (APP) | ambivalent | 561.2 (σ 18.0) | 514.8 (σ 26.4) |
| Smell Total | lower | 0 | 0 |
| `cognitive_max` | lower | **3.0** 🏆 | **2.3** 🏆 |
| `cognitive_avg` | lower | **1.47** 🏆 | **1.36** 🏆 |
| `mccabe_max` | lower | **3.8** 🏆 | **3.2** 🏆 |
| `unit_size_avg` | lower | **4.67** 🏆 | **4.85** 🏆 |
| Production LoC | ambivalent | 139.6 | 135.0 |
| `red_batch_max` | — | 1 | 1 |
| `refactor_events` | higher | **19.6** 🏆 | **17.7** 🏆 |
| `cycles_closed` | ambivalent | 25.0 | 18.5 |
| `validation_tests` | mechanism | — | 33.8 (28–37) |
| `validation_red` | lower | — | 0 |
| `tdd_after_cutoff` | lower | — | 0 |
| `skip_events` | see F-1.26.3 | 23.0 | 0.2 |
| `tdd_discipline` | see F-1.26.3 | 0.63 | 0.90 |
| `predictions_correct` / `_total` | higher | 96.0 / 97.6 (98.4 %) | **108.7 / 109.7 (99.1 %)** 🏆 |
| `duration_seconds` | lower | 2171.4 (36.2 min) | **1576.0** 🏆 (26.3 min) |
| `total_tokens` | lower | **9.0 M** 🏆 | **9.8 M** 🏆 |
| `cost_usd` | lower | **$1.47** 🏆 | **$1.55** 🏆 |

n = 5 per control cell and 6 per treatment cell, `claim-office-example-mapping`,
TypeScript/Vitest. Trophies: every cell passes the correctness gate at 1.00, so
the quality and efficiency rows are all eligible. Where the gap is below 1 σ the
row is a tie and every near-tied value carries a trophy — that is the whole
quality block on both platforms, and it is the point of a non-inferiority RQ.
Rows with no trophy at all are either identical in both cells (Correctness,
Smell Total, `red_batch_max`), ambivalent in direction (`tests_total`, Code Mass
(APP), Production LoC, `cycles_closed`), treatment-only (the mechanism rows), or
not a contest because the measurement window differs (`skip_events`,
`tdd_discipline` — F-1.26.3).

---

## F-1.26.1 — The non-inferiority gate holds on both platforms

Correctness (external) is 1.00 in all 22 runs and every internal suite is
green. No treatment run needed investigation under the RQ's first contrast.

| Cell | Correctness (external) | `tests_passing` |
|---|---|---|
| `exact-ptdd-v1-cc` / Opus 5.5 | 1.00 (σ 0) | 100 % |
| `exact-ptdd-v1.2-verification-split-cc` / Opus 5.5 | 1.00 (σ 0) | 100 % |
| `exact-ptdd-v1-pi` / GPT-6.1 Sol | 1.00 (σ 0) | 100 % |
| `exact-ptdd-v1.2-verification-split-pi` / GPT-6.1 Sol | 1.00 (σ 0) | 100 % |

Claim Office's `14-family-steinheim` case, which caps the achievable mean at
0.93 in several other RQs, is solved here by every cell of both arms.

---

## F-1.26.2 — The split fires in every run, and the agent never misjudges which tests pass

All 12 treatment runs produced a populated `validation` group, so H5
(model-dependent adoption) is refuted: both platforms follow the instruction.

| Cell | `validation_tests` | `validation_red` | `tdd_after_cutoff` |
|---|---|---|---|
| `exact-ptdd-v1.2-verification-split-cc` / Opus 5.5 | 19.5 (17–25) | 0 | 0 |
| `exact-ptdd-v1.2-verification-split-pi` / GPT-6.1 Sol | 33.8 (28–37) | 0 | 0 |

`validation_red` is 0 across all 12 runs: not one test placed in the validation
group turned out to need a cycle. `tdd_after_cutoff` is 0 as well, so no driving
work continued after the cutoff. H3 is refuted on both counts — the window the
discipline score reads is the TDD part of the run.

Sol places about 70 % more tests in the validation group than Opus 5.5 (33.8
against 19.5) at a similar total suite size, so the two models draw the
driving/validation line in substantially different places. Both lines are
self-consistent, since neither produced a red validation test.

---

## F-1.26.3 — The discipline columns move as designed, which is a measurement effect and not a discipline gain

`skip_events` collapses and `tdd_discipline` rises on both platforms. Per the
RQ's reading rule these columns read only the chain before the first validation
test in the treatment, but the whole chain in the control, so the movement is
partly the shorter window by construction. The rows carry no trophy.

| Cell | `skip_events` | `tdd_discipline` | `red_batch_max` | `refactor_events` |
|---|---|---|---|---|
| `exact-ptdd-v1-cc` / Opus 5.5 | 23.8 | 0.63 | 1 | 16.6 |
| `exact-ptdd-v1.2-verification-split-cc` / Opus 5.5 | 2.3 | 0.94 | 1 | 18.8 |
| `exact-ptdd-v1-pi` / GPT-6.1 Sol | 23.0 | 0.63 | 1 | 19.6 |
| `exact-ptdd-v1.2-verification-split-pi` / GPT-6.1 Sol | 0.2 | 0.90 | 1 | 17.7 |

Read together with F-1.26.2 the reading is nevertheless substantive: the skips
did not disappear into an unmeasured region, because `tdd_after_cutoff` is 0 and
`validation_red` is 0. The tests that register as skips in the control are the
ones now sitting in the validation group, where passing immediately is the
expected outcome rather than a chain deviation. What the treatment buys is a
discipline number that means what it says for a test-list workflow; it is not
evidence that the agent worked more strictly.

`red_batch_max` is 1 in all 22 runs and `refactor_events` reads the whole run in
both arms. Both are directly comparable and both stay level within spread — one
test at a time, refactoring throughout, in control and treatment alike.

---

## F-1.26.4 — The safety net holds on both platforms

H2 (the split thins the suite) is refuted. No treatment cell writes fewer tests
than its control beyond spread, and the mutation pair stays within control
spread on both platforms.

| Cell | `tests_total` | Mutation Score | `mutants_survived` / `mutants_total` |
|---|---|---|---|
| `exact-ptdd-v1-cc` / Opus 5.5 | 47.8 (σ 1.6) | 0.938 (σ 0.05) | 7.8 / 124.0 |
| `exact-ptdd-v1.2-verification-split-cc` / Opus 5.5 | 47.0 (σ 2.8) | 0.914 (σ 0.03) | 10.7 / 124.3 |
| `exact-ptdd-v1-pi` / GPT-6.1 Sol | 48.8 (σ 1.1) | 0.928 (σ 0.04) | 8.2 / 113.0 |
| `exact-ptdd-v1.2-verification-split-pi` / GPT-6.1 Sol | 54.8 (σ 2.3) | 0.944 (σ 0.02) | 6.3 / 113.3 |

On Opus 5.5 suite size is unchanged (47.8 → 47.0) and the mutation pair moves
within spread: 0.024 score and 2.9 survivors against σ 0.05 and σ 6.3 in the
control. Mutant populations are near-identical (124.0 → 124.3), so the score and
the pair agree here.

On Sol the treatment writes 6 more tests (48.8 → 54.8, beyond both σ). The
mutation pair leans the same way — 6.3 survivors against 8.2 in a population of
the same size — but the gap of 1.9 survivors sits inside the control's σ 5.3,
so it is a tie, not a gain.

---

## F-1.26.5 — The cost of the split is platform-dependent, and only Opus 5.5 pays

H4 (overhead without product effect) holds on Opus 5.5 and is inverted on Sol.

| Cell | `duration_seconds` | `total_tokens` | `cost_usd` |
|---|---|---|---|
| `exact-ptdd-v1-cc` / Opus 5.5 | 922.2 (15.4 min) | 24.4 M | $9.79 |
| `exact-ptdd-v1.2-verification-split-cc` / Opus 5.5 | 1053.2 (17.6 min) | 28.6 M | $11.31 |
| `exact-ptdd-v1-pi` / GPT-6.1 Sol | 2171.4 (36.2 min) | 9.0 M | $1.47 |
| `exact-ptdd-v1.2-verification-split-pi` / GPT-6.1 Sol | 1576.0 (26.3 min) | 9.8 M | $1.55 |

Opus 5.5 pays 14 % on duration, 17 % on tokens and 16 % on list price, each
beyond control σ. On Sol the treatment is 27 % **faster** (2171 → 1576 s) at a
token and price difference inside spread (σ $0.58 on the control), consistent
with the lower `cycles_closed` of 18.5 against 25.0: re-examining each driving
test before activation appears to replace cycles rather than add to them there.

The Sol duration carries one 2956 s run against a 1181–1463 s band for the
other five (σ 684), so the direction is firm but the magnitude is not. Cost
levels are not compared across platforms — different model, different route.

---

## F-1.26.6 — The prediction pair is not measurable on the Claude Code arm, in either workflow version

`predictions_correct` and `predictions_total` read 0 in 9 of 11 Claude Code runs
across both the control and the treatment. This is a missing marker, not an
absence of predictions, and it is not caused by the split.

| Cell | assistant text blocks emitting `Red Phase Complete` | `predictions_total` |
|---|---|---|
| `exact-ptdd-v1-cc` / Opus 5.5 | 0, 0, 0, 0, 5 | 0, 0, 0, 0, 10 |
| `exact-ptdd-v1.2-verification-split-cc` / Opus 5.5 | 0, 0, 0, 0, 0, 3 | 0, 0, 0, 0, 0, 6 |
| `exact-ptdd-v1.2-verification-split-pi` / GPT-6.1 Sol | n/a (pi parser) | 104–114 |

`MARKERS.md` makes the literal string `Red Phase Complete` the gate for
prediction parsing, and `extract_predictions_from_text` reads assistant text
blocks only. In the Claude Code runs that string occurs in the transcript mostly
as workflow-document content delivered as an attachment and as user text — the
agent itself emits it in 0 of 4–13 assistant text blocks per run, two runs
excepted, and even those two emit it for only a fraction of their 25–26 closed
cycles. The Opus 5.5 agent works almost entirely through Skill tool calls and
emits very little free text at all, so the gate rarely opens.

The same shape is present in the control runs, which were produced for
RQ-opus55-current-workflow on 2026-10-01, so the gap predates this RQ and is not
a treatment effect. Sol on pi is unaffected: its transcripts are read by
`parse_pi_transcript.py` and its prediction counts are complete (109.7 total at
99.1 % correct, against 97.6 at 98.4 % in the control).

Consequence for this RQ: the two prediction columns support no control/treatment
comparison on Claude Code. They are reported as not measurable rather than as
zero, and the smoke-test expectation `predictions_total ~ 2 * cycles_closed`
does not apply to the Claude Code arm until the marker is emitted.

---

## Decision

The RQ's decision rule is met on both platforms: Correctness holds at the
control level, `tests_total` and the mutation pair are not worse than control
spread, no code-quality metric degrades beyond it, and every treatment run shows
a working split. The Opus 5.5 overhead of 14–17 % is the "moderate cost
increase" the rule admits in exchange for a readable discipline measure, and on
Sol there is no overhead to trade.

`exact-ptdd-v1.2-verification-split-*` is therefore keepable as the next PTDD
version on the evidence of this RQ.

## Caveats

- **The sixth treatment run per cell names the group `validation`.** The two
  runs from 2026-12-08/09 were made after the trailing group was renamed from
  `verification` to `validation` in both ports, the stack profiles and
  `tdd-report.py`. The prompts differ from the other five treatment runs in that
  one word; the parser reads both names, and neither run is an outlier in its
  cell. They are counted into the same cells as outcome-neutral.
- **No cross-platform comparison.** The two blocks differ in model and harness
  simultaneously; cost and token levels between them are not causal.
- **One kata.** `claim-office-example-mapping` only, so nothing here separates
  the split's effect from Claim Office's particular shape.
- **The cc treatment carries one non-treatment difference** from its parent:
  `commands/exact-coding-ptdd.md` points at the real
  `.claude/commands/{test-list,predictive-tdd}.md` files instead of a
  non-existent path. The agent reached both documents through the rules file in
  either case, so no effect is expected, but the arms are not byte-identical
  outside the split.
- **Quality values are not comparable to other stacks.** TypeScript/Vitest with
  ESLint/SonarJS and Stryker throughout.
