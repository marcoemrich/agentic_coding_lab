# RQ-ptdd-checked-prediction — Findings

Stating the prediction on the test command (v1.3) is **non-inferior** to the text
block (v1.2) on Opus 5.6: Correctness (external) is 1.00 in all ten runs, and no
safety-net, quality or cost metric is worse than the control spread. In return,
every suite run carries a prediction that was made before its result.

## Overview

| Metric | direction | v1.2 text block (control) | v1.3 on the test command |
|---|---|---|---|
| Correctness (external) | higher | 1.00 | 1.00 |
| `tests_passing` | higher | 100 % | 100 % |
| `tests_total` | ambivalent | 56.4 (σ 2.4) | 58.2 (σ 2.7) |
| Mutation Score | higher | **0.97** (σ 0.04) 🏆 | **0.97** (σ 0.04) 🏆 |
| `mutants_survived` / `mutants_total` | lower | **4.0 / 116.6** 🏆 | **4.2 / 124.0** 🏆 |
| Code Mass (APP) | ambivalent | 586.6 (σ 32.7) | 593.6 (σ 32.4) |
| Smell Total | lower | 0 | 0 |
| Production LoC | ambivalent | 182.4 (σ 13.3) | 185.2 (σ 20.6) |
| `cognitive_max` | lower | 3.0 (σ 0) | **2.4** (σ 0.5) 🏆 |
| `cognitive_avg` | lower | **1.62** (σ 0.29) 🏆 | **1.39** (σ 0.14) 🏆 |
| `mccabe_max` | lower | 4.0 (σ 0) | **3.2** (σ 0.4) 🏆 |
| `longest_function` | lower | **14.2** (σ 1.5) 🏆 | **12.8** (σ 2.6) 🏆 |
| `red_batch_max` | — | 1 | 1 |
| `cycles_closed` | ambivalent | 28.6 (σ 3.4) | 26.6 (σ 2.1) |
| `refactor_events` | higher | **15.2** (σ 3.6) 🏆 | **19.2** (σ 4.6) 🏆 |
| `chain_suite_runs` | ambivalent | 111.6 (σ 10.4) | 110.0 (σ 3.7) |
| `validation_tests` | mechanism | 25.0 (σ 2.1) | 26.4 (σ 3.8) |
| `tdd_discipline` | higher | **0.90** (σ 0.05) 🏆 | **0.85** (σ 0.02) 🏆 |
| Suite runs with a prediction | higher | not measurable | 550 of 550 |
| `duration_seconds` | see F-1.28.3 | 1097 (σ 96) | 814 (σ 37) |
| `total_tokens` | see F-1.28.3 | 22.6 M (σ 2.8 M) | 19.2 M (σ 1.4 M) |
| `cost_usd` | see F-1.28.3 | $8.65 (σ 0.77) | $7.85 (σ 0.52) |

n = 5 per cell, `claim-office-example-mapping`, TypeScript/Vitest, all runs isolated
and on Claude Code 2.1.355. Both cells pass the correctness gate. Differences
within about 1 σ count as a tie, and both values carry the trophy. Rows without a
trophy are identical, ambivalent, or not a clean contest (duration, tokens, cost).

---

## F-1.28.1 — Moving the prediction to the test command costs neither Correctness nor safety net nor code quality

All ten runs reach 15 of 15 acceptance scenarios with a green suite. Mutation Score
is the same at 0.97. Each cell has weak runs: 10 and 7 survivors in the control,
15 in the treatment.

`cognitive_max` and `mccabe_max` are one point lower in three and four of the five
v1.3 runs. That is one branch in one function per run, so it shows the absence of
a regression rather than a gain.

With five runs per cell only large differences are visible. This is no proof of
equivalence.

---

## F-1.28.2 — Opus 5.6 states a prediction on every suite run and is almost always right

| | v1.3, Opus 5.6 |
|---|---|
| Suite runs with a readable prediction | 550 of 550 |
| Stated outcome (`error`, `fail`, `pass`) confirmed | 548 of 550 (99.6 %) |
| Predicted failures that also name the received value | 131 of 159 (82.4 %), 21 to 33 per run |
| Named received value confirmed | 103 of 103 (four runs) |

In v1.2 the text block yields 0, 40, 0, 2 and 0 counted predictions in the five
control runs, so there is nothing to grade.

Both wrong predictions are in the same run. Each expected a green suite after an
edit that had left a name undefined: constants left behind when code was moved,
and a test helper that did not exist yet.

The first run predates the recording of failure messages and has no value grade.
Most of the 28 failures without a named value are tests that expect a thrown error
or a certain error text, where there is no number to name.

**The rates are at their ceiling for this model on this kata.** They show that the
instrument works. They cannot rank Opus 5.6 against a similarly strong model.

---

## F-1.28.3 — v1.3 is not more expensive; its shorter duration cannot be credited to the workflow

Every v1.3 run is faster (773 to 866 s) than every v1.2 run (999 to 1243 s). The
batches differed, though: four of the five v1.2 runs started together with four
runs of another model, while the v1.3 runs shared the host with at most one other
run. They also ran on different days. The models wrote the same amount: 133.8 k
output tokens per run in v1.2 and 133.5 k in v1.3. That points to the conditions
rather than the workflow.

List price and tokens do not depend on the load. They are 9 % and 15 % lower in
v1.3, with overlapping ranges ($6.98 to $8.27 against $7.88 to $9.77). The runs
need fewer tool calls (85 to 99 against 94 to 120). This is enough to rule out a
clear cost increase, not to claim a saving.

---

## F-1.28.4 — Test and implementation change together slightly more often in v1.3

`tdd_discipline` is 0.85 against 0.90. The step component is 1 in all ten runs and
`red_batch_max` is 1. The gap comes from `Both` events, where a test and
production code changed between two suite runs, so no Red was verified:

| | per run | mean |
|---|---|---|
| v1.2 | 7, 7, 1, 1, 5 | 4.2 |
| v1.3 | 6, 7, 6, 8, 10 | 7.4 |

The control itself is split: two of its five runs also reach 7, two have 1. The mean difference is within about 1 σ of the control. With five runs
it is open whether v1.3 causes it.
