# Findings — RQ-refactor-subagent-oc-vs-pi

## Key result

**On GPT-6.1 Sol, OpenCode and pi build an equally correct and equally
structured product with the same Predictive-TDD workflow, and the isolated
Refactor subagent buys as little on OpenCode as on pi.** All 40 runs reach
Correctness (external) 1.00 with zero Smell Total findings and one failing test
at a time.

- **OpenCode draws more tokens for the same work:** 1.5× (Claim Office) and
  2.0× (Game of Life) with inline refactoring (F-1.14.3).
- **The subagent costs a multiple on both harnesses:** 2.3×–3.0× the list price
  (F-1.14.2).
- **OpenCode needs a guard rail that pi does not:** with its built-in agents
  allowed, the agent handed over the whole TDD loop in 3 of 5 Claim Office runs
  (F-1.14.4).

Scope: one model (`gpt-6-1-sol-codex`), one route (OpenAI subscription), one
prompt style (Example Mapping), one stack (TypeScript), n=5 per cell.

## Overview

Cell means ± standard deviation. *Inline* is `exact-ptdd-v1-{pi,oc}`,
*subagent* is `exact-ptdd-v1.1-refactor-subagent-{pi,oc}`. The two katas are
reported separately and never share a row.

Bold + 🏆 marks the best value of a row; a cell shares it when its gap to the
best is no larger than the larger of the two standard deviations. All cells
clear the 0.90 correctness gate. `tdd_discipline` and
`predictions_correct_rate` are higher = better, all other trophied rows lower =
better. Rows without a contest carry no trophy, and neither do the rows in
*italics*, which have no unambiguous direction. `tdd_discipline` is comparable
here because all four workflows write a test list.

`tests_total` is left out: it counts `it(` calls statically, and one OpenCode run
generates its 49 tests in a loop and is counted as 1.

### Claim Office

| | pi inline | OC inline | pi subagent | OC subagent |
|---|---:|---:|---:|---:|
| Correctness (external) | 1.00 ± 0.00 | 1.00 ± 0.00 | 1.00 ± 0.00 | 1.00 ± 0.00 |
| Smell Total | 0.00 ± 0.00 | 0.00 ± 0.00 | 0.00 ± 0.00 | 0.00 ± 0.00 |
| `cognitive_max` | **3.00 ± 1.41** 🏆 | **2.60 ± 0.89** 🏆 | **2.40 ± 0.55** 🏆 | **3.00 ± 0.71** 🏆 |
| `cognitive_avg` | **1.47 ± 0.32** 🏆 | **1.46 ± 0.31** 🏆 | **1.33 ± 0.15** 🏆 | **1.44 ± 0.07** 🏆 |
| `mccabe_max` | **3.80 ± 1.10** 🏆 | **3.60 ± 0.89** 🏆 | **3.20 ± 0.45** 🏆 | **3.80 ± 1.10** 🏆 |
| `avg_loc_per_function` | **4.67 ± 0.35** 🏆 | 5.16 ± 0.58 | **4.36 ± 0.26** 🏆 | **4.75 ± 0.57** 🏆 |
| `median_loc_per_function` | **3.70 ± 0.57** 🏆 | 4.00 ± 0.71 | **3.20 ± 0.45** 🏆 | **3.70 ± 0.84** 🏆 |
| `longest_function` | **12.00 ± 1.87** 🏆 | **13.20 ± 1.92** 🏆 | **14.20 ± 3.03** 🏆 | **11.60 ± 2.61** 🏆 |
| `red_batch_max` | 1.00 ± 0.00 | 1.00 ± 0.00 | 1.00 ± 0.00 | 1.00 ± 0.00 |
| `tdd_discipline` | **0.63 ± 0.01** 🏆 | **0.62 ± 0.02** 🏆 | **0.65 ± 0.06** 🏆 | **0.66 ± 0.06** 🏆 |
| `predictions_correct_rate` | 98.4 % | **99.4 %** 🏆 | **98.8 %** 🏆 | **99.0 %** 🏆 |
| `duration_seconds` | 2171 ± 190 | **1842 ± 242** 🏆 | 4683 ± 633 | 4496 ± 941 |
| `total_tokens` | **9.0 M ± 3.4 M** 🏆 | 13.4 M ± 2.7 M | 16.3 M ± 3.1 M | 25.2 M ± 4.9 M |
| `cost_usd` | **$1.47 ± 0.58** 🏆 | **$1.97 ± 0.33** 🏆 | $4.44 ± 0.35 | $5.61 ± 0.97 |
| *`functions`* | 18.2 ± 1.8 | 15.4 ± 1.5 | 25.2 ± 2.6 | 24.0 ± 2.5 |
| *Production LoC* | 130.2 ± 8.0 | 129.8 ± 10.1 | 150.6 ± 8.8 | 154.8 ± 19.6 |
| *Code Mass (APP)* | 561.2 ± 18.0 | 526.6 ± 19.5 | 582.0 ± 14.9 | 603.2 ± 41.6 |
| *`refactor_events`* | 19.6 ± 3.4 | 16.4 ± 3.3 | 31.0 ± 5.1 | 28.2 ± 3.7 |
| *`cycles_closed`* | 25.0 ± 1.0 | 23.0 ± 3.2 | 22.6 ± 2.9 | 23.2 ± 2.4 |
| *`chain_suite_runs`* | 123.6 ± 11.9 | 93.8 ± 19.3 | 171.0 ± 25.3 | 146.6 ± 17.9 |

### Game of Life

| | pi inline | OC inline | pi subagent | OC subagent |
|---|---:|---:|---:|---:|
| Correctness (external) | 1.00 ± 0.00 | 1.00 ± 0.00 | 1.00 ± 0.00 | 1.00 ± 0.00 |
| Smell Total | 0.00 ± 0.00 | 0.00 ± 0.00 | 0.00 ± 0.00 | 0.00 ± 0.00 |
| `cognitive_max` | **7.00 ± 0.00** 🏆 | **5.20 ± 2.68** 🏆 | **5.40 ± 1.95** 🏆 | **6.00 ± 0.00** 🏆 |
| `cognitive_avg` | 3.40 ± 0.72 | **2.40 ± 0.84** 🏆 | **2.49 ± 0.59** 🏆 | **2.23 ± 0.06** 🏆 |
| `mccabe_max` | 5.00 ± 0.00 | **4.40 ± 1.34** 🏆 | **4.20 ± 0.45** 🏆 | **4.00 ± 0.00** 🏆 |
| `avg_loc_per_function` | 6.35 ± 0.82 | **6.22 ± 1.01** 🏆 | **5.38 ± 0.69** 🏆 | **5.78 ± 0.71** 🏆 |
| `median_loc_per_function` | **5.40 ± 2.51** 🏆 | **4.90 ± 2.25** 🏆 | **4.10 ± 0.74** 🏆 | **4.50 ± 1.12** 🏆 |
| `longest_function` | **11.00 ± 1.41** 🏆 | **11.00 ± 2.92** 🏆 | **10.40 ± 2.19** 🏆 | **11.80 ± 0.45** 🏆 |
| `red_batch_max` | 1.00 ± 0.00 | 1.00 ± 0.00 | 1.00 ± 0.00 | 1.00 ± 0.00 |
| `tdd_discipline` | **0.36 ± 0.03** 🏆 | **0.33 ± 0.02** 🏆 | **0.36 ± 0.04** 🏆 | **0.35 ± 0.01** 🏆 |
| `predictions_correct_rate` | **99.3 %** 🏆 | **98.9 %** 🏆 | **97.8 %** 🏆 | **99.3 %** 🏆 |
| `duration_seconds` | **649 ± 36** 🏆 | 768 ± 85 | 1405 ± 160 | 1423 ± 124 |
| `total_tokens` | **1.5 M ± 0.1 M** 🏆 | 3.1 M ± 0.4 M | 2.6 M ± 0.3 M | 5.0 M ± 0.6 M |
| `cost_usd` | **$0.39 ± 0.03** 🏆 | $0.63 ± 0.07 | $1.09 ± 0.09 | $1.46 ± 0.13 |
| *`functions`* | 5.8 ± 0.8 | 5.0 ± 0.7 | 8.8 ± 1.5 | 6.4 ± 0.9 |
| *Production LoC* | 40.6 ± 3.4 | 36.0 ± 2.0 | 48.2 ± 3.8 | 38.4 ± 3.6 |
| *Code Mass (APP)* | 171.4 ± 10.3 | 164.4 ± 9.5 | 172.2 ± 17.3 | 143.0 ± 6.9 |
| *`refactor_events`* | 5.2 ± 1.5 | 5.4 ± 0.5 | 8.6 ± 2.3 | 6.8 ± 1.5 |
| *`cycles_closed`* | 3.4 ± 0.5 | 3.0 ± 0.0 | 3.0 ± 0.7 | 3.0 ± 0.0 |
| *`chain_suite_runs`* | 36.6 ± 0.5 | 34.2 ± 7.4 | 54.0 ± 5.9 | 45.0 ± 7.4 |

---

## F-1.14.1 — The harness leaves correctness, structure and TDD discipline unchanged

With the refactor context held constant, pi and OpenCode differ by less than the
larger standard deviation on `cognitive_max`, `mccabe_max` and every
LoC-per-function measure, on both katas and in both arms. The one structural gap
beyond the spread is `cognitive_avg` on Game of Life with inline refactoring
(3.40 on pi, 2.40 on OpenCode). One gap in 24 comparisons at n=5 does not
carry a harness claim.

`red_batch_max` is 1 in all 40 runs, and predictions are right in 98–99 % of
cases in every cell.

What does shift is size. OpenCode writes fewer functions in all four pairs:

| Kata | Arm | `functions` pi / OC | Production LoC pi / OC | Code Mass (APP) pi / OC |
|---|---|---:|---:|---:|
| Claim Office | inline | 18.2 / 15.4 | 130.2 / 129.8 | 561.2 / 526.6 |
| Claim Office | subagent | 25.2 / 24.0 | 150.6 / 154.8 | 582.0 / 603.2 |
| Game of Life | inline | 5.8 / 5.0 | 40.6 / 36.0 | 171.4 / 164.4 |
| Game of Life | subagent | 8.8 / 6.4 | 48.2 / 38.4 | 172.2 / 143.0 |

The widest gap is Game of Life with the subagent, where Production LoC and Code
Mass (APP) both differ by more than the spread. No quality metric follows it, so
the smaller product is neither better nor worse here.

---

## F-1.14.2 — The isolated Refactor subagent buys little on OpenCode too, at more than twice the price

Change from inline to subagent refactoring:

| Kata | Harness | `cognitive_max` | `cognitive_avg` | `longest_function` | `functions` | Production LoC | Code Mass (APP) |
|---|---|---:|---:|---:|---:|---:|---:|
| Claim Office | pi | -0.60 | -0.13 | +2.2 | +7.0 | +20.4 | +20.8 |
| Claim Office | OpenCode | +0.40 | -0.02 | -1.6 | +8.6 | +25.0 | +76.6 |
| Game of Life | pi | -1.60 | -0.91 | -0.6 | +3.0 | +7.6 | +0.8 |
| Game of Life | OpenCode | +0.80 | -0.17 | +0.8 | +1.4 | +2.4 | -21.4 |

On OpenCode every structural change stays within the larger standard deviation.
On pi, `cognitive_avg`, `mccabe_max` and `avg_loc_per_function` on Game of Life
fall further than that. The one
effect both harnesses share is more functions, clearly so on Claim Office. That
does not lower `cognitive_max` there: OpenCode ends at 3.0 against 2.6 inline.

The price is a multiple on both:

| Kata | Harness | Duration | Tokens | List price |
|---|---|---:|---:|---:|
| Claim Office | pi | 2.2× | 1.8× | 3.0× |
| Claim Office | OpenCode | 2.4× | 1.9× | 2.8× |
| Game of Life | pi | 2.2× | 1.7× | 2.8× |
| Game of Life | OpenCode | 1.9× | 1.6× | 2.3× |

Inline refactoring therefore stays the sensible default on OpenCode as well.

---

## F-1.14.3 — OpenCode draws 1.5 to 2 times pi's tokens for the same workflow

OpenCode relative to pi:

| Kata | Arm | Duration | Tokens | List price |
|---|---|---:|---:|---:|
| Claim Office | inline | 0.85× | 1.50× | 1.34× |
| Claim Office | subagent | 0.96× | 1.55× | 1.26× |
| Game of Life | inline | 1.18× | 2.04× | 1.63× |
| Game of Life | subagent | 1.01× | 1.90× | 1.33× |

The token gap appears in all four pairs and exceeds the spread in each. The list
price follows it only in part. Wall-clock does not follow it at all: OpenCode is
faster on Claim Office inline and slower on Game of Life inline, and the
subagent arms are level.

OpenCode reports reasoning tokens apart from output and runs each subagent in
its own session. Both are included here; every subagent session of every run is
counted.

---

## F-1.14.4 — Given the choice, OpenCode's agent delegates the whole TDD loop

The first version of the OpenCode subagent port allowed the `task` tool without
restriction. In 3 of 5 Claim Office runs the agent then handed nearly the whole
Red-Green-Refactor loop to OpenCode's built-in `general` subagent, which
launched the Refactor subagents itself. The workflow puts Red and Green in the
main context. None of the five Game of Life runs did this.

| | Runs | Correctness (external) | Code Mass (APP) |
|---|---:|---:|---:|
| Left the workflow | 3 | 1.00 | 644, 723, 760 |
| Stayed in it, same version | 2 | 1.00 | 567, 576 |

The three runs were replaced and are not in the tables above. Three replacements
under the restricted port stayed in the workflow, at Code Mass (APP) 584, 621
and 668. With so few runs the size difference is an observation, not an effect.

pi offers no general-purpose subagent, so the same prompt cannot fail this way
there. On OpenCode the restriction belongs in the configuration
(`permission.task` allows only `refactor`), because the prompt alone did not
hold. Any OpenCode workflow that allows the `task` tool without a pattern has the
same opening.
