# Findings: RQ-tdd-vs-vibe-opus56

## Overview

Claim Office, TypeScript, Opus 5.6 (`opus-5-6-no-thinking`), Claude Code 2.1.355, n = 5 per arm. Means per run; ↑ higher is better, ↓ lower is better. Prices are API list-price estimates, not subscription charges.

| Outcome | One-shot, spec | Iterative, spec | Inline TDD, spec | Inline TDD, EM | EXACT PTDD, spec | EXACT PTDD, EM |
|---|---:|---:|---:|---:|---:|---:|
| Correctness (external) ↑ | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 |
| Smell Total ↓ | 0 | 0 | 0 | 0 | 0 | 0 |
| `cognitive_max` ↓ | 5.4 | 2.8 | 3.4 | 3.2 | **1.6** 🏆 | **1.6** 🏆 |
| `cognitive_avg` ↓ | 1.78 | 1.53 | 1.64 | 1.63 | **1.11** 🏆 | **1.09** 🏆 |
| `mccabe_max` ↓ | 5.8 | 4.2 | 5.2 | 5.0 | **3.0** 🏆 | **2.6** 🏆 |
| `longest_function` ↓ | 17.6 | 20.4 | 27.4 | 21.2 | **12.6** 🏆 | **12.8** 🏆 |
| `avg_loc_per_function` ↓ | 7.5 | 6.9 | 8.1 | 6.8 | **4.7** 🏆 | **4.5** 🏆 |
| Minutes ↓ | **1.6** 🏆 | **1.6** 🏆 | 1.9 | 1.7 | 30.5 | 34.0 |
| USD ↓ | **0.82** 🏆 | 0.90 | 1.19 | 1.45 | 24.23 | 24.45 |

"spec" is the `detailed-spec` prompt, "EM" is `example-mapping`. Trophies mark descriptive leads, not significance; the two EXACT PTDD arms share them because they lie within one standard deviation of each other. Rows without a contest get none. Code size is reported in F-4.14.5 without trophies, because the arms did not implement the same scope.

## F-4.14.1 — With an unambiguous spec, every arm solves Claim Office completely

All 30 runs reach Correctness (external) 1.00 with a passing suite. On the `prose` prompt, one-shot runs of eleven other models land at 0.24–0.31 (RQ-oneshot-models). That comparison spans different models, but it fits the reading that the open rules in `prose`, not the missing workflow, cause the failures there.

For this RQ it means that the quality differences below are differences between working solutions. It also means that this setup shows no correctness benefit of TDD: the axis is saturated.

## F-4.14.2 — EXACT PTDD produces the most finely decomposed code

Mean ± SD, all on `detailed-spec`:

| | One-shot | Iterative | EXACT PTDD |
|---|---:|---:|---:|
| `cognitive_max` | 5.4 ± 1.3 | 2.8 ± 0.4 | 1.6 ± 0.5 |
| `mccabe_max` | 5.8 ± 0.4 | 4.2 ± 0.4 | 3.0 ± 1.2 |
| `longest_function` | 17.6 ± 2.1 | 20.4 ± 3.3 | 12.6 ± 2.3 |
| `avg_loc_per_function` | 7.5 ± 0.3 | 6.9 ± 0.6 | 4.7 ± 0.4 |

The prompt is identical, so the difference belongs to the workflow. The ranges of `avg_loc_per_function` do not overlap. In four of five one-shot runs, `cognitive_max` comes from the same function, the policy base premium with its building-block rule, at a value of 6.

Two limits on the reading:

- **The absolute level is low everywhere.** Smell Total is 0 in all 30 runs, and a `cognitive_max` of 6 is not a problematic function. The workflow makes good code finer-grained; it does not rescue bad code here.
- **The workflow is a bundle.** Its refactor subagent is told to look for domain boundaries and review responsibilities. The one-shot arm gets no design guidance. The data cannot say how much of the lead comes from test-first and how much from that guidance.

## F-4.14.3 — Telling the agent to use TDD is not enough

| Mean per run | One-shot, spec | Iterative, spec | Inline TDD, spec | EXACT PTDD, spec |
|---|---:|---:|---:|---:|
| `red_batch_max` | — | — | 12.8 | 1.0 |
| `cycles_closed` | 0 | 0 | 5.8 | 24.6 |
| `refactor_events` | 0 | 0 | 0 | 36.4 |
| Tests | 9.6 | 15.8 | 22.2 | 62.8 |
| `cognitive_max` | 5.4 | 2.8 | 3.4 | 1.6 |
| `longest_function` | 17.6 | 20.4 | 27.4 | 12.6 |

With the bare instruction the agent writes tests first, but in large batches: up to 19 new tests at once, few cycles and no recorded refactoring. The code is not better than iterative prompting without TDD. `cognitive_max` is lower than One-shot's, while `longest_function` is the highest of all arms.

The non-TDD arms did not drift into TDD: neither closed a single cycle, and they ran the suite 1.4 times on average. They do write tests, but no recorded suite run fails first and then turns green.

## F-4.14.4 — The prompt style does not change what EXACT PTDD delivers

| | EXACT PTDD, spec | EXACT PTDD, EM | Inline TDD, spec | Inline TDD, EM |
|---|---:|---:|---:|---:|
| `cognitive_max` | 1.6 ± 0.5 | 1.6 ± 0.5 | 3.4 ± 1.7 | 3.2 ± 1.3 |
| `longest_function` | 12.6 ± 2.3 | 12.8 ± 2.9 | 27.4 ± 5.9 | 21.2 ± 5.4 |
| `avg_loc_per_function` | 4.7 ± 0.4 | 4.5 ± 0.3 | 8.1 ± 0.9 | 6.8 ± 0.7 |
| Tests | 62.8 ± 2.4 | 53.4 ± 6.0 | 22.2 ± 5.1 | 29.0 ± 3.2 |

Under EXACT PTDD all quality metrics agree within one standard deviation. Classic EXACT Coding on example mapping therefore keeps the same distance from the non-TDD arms as the controlled comparison shows. Inline TDD writes somewhat shorter functions on example mapping, with overlapping ranges.

## F-4.14.5 — Code size is not comparable across the arms, because the non-TDD arms build more than was asked

| Mean per run | One-shot, spec | Iterative, spec | Inline TDD, spec | Inline TDD, EM | EXACT PTDD, spec | EXACT PTDD, EM |
|---|---:|---:|---:|---:|---:|---:|
| Code Mass (APP) | 806 | 852 | 623 | 696 | 706 | 682 |
| Production LoC | 249 | 267 | 186 | 199 | 275 | 271 |
| `functions` | 22.4 | 25.4 | 15.4 | 18.6 | 34.0 | 35.6 |

All ten one-shot and iterative runs validate the types and structure of the JSON input, although the prompt does not list malformed JSON among the invalid inputs. No EXACT PTDD run does. Inline TDD is mixed. EXACT PTDD's lower Code Mass (APP) therefore partly reflects a smaller scope, not parsimony. Whether the extra validation is useful robustness or unrequested work is a question of requirements.

The complexity result is not affected: `cognitive_max` sits in domain code, not in input validation, in every arm.

## F-4.14.6 — The finer decomposition costs about thirty times as much

| Mean per run, spec | One-shot | EXACT PTDD | Factor |
|---|---:|---:|---:|
| Minutes | 1.6 | 30.5 | 19 |
| Tokens | 0.39 M | 32.7 M | 85 |
| USD | 0.82 | 24.23 | 30 |

On a task of this size with a complete spec, the return is finer-grained code and a suite six times as large, at equal correctness. Whether that pays off depends on later changes to the code, which this RQ does not measure.
