# Findings: RQ-tdd-vs-vibe-opus56

## Overview

Claim Office, TypeScript, Opus 5.6 (`opus-5-6-no-thinking`), Claude Code 2.1.355, n = 5 per arm. Means per run; ↑ higher is better, ↓ lower is better. Prices are API list-price estimates, not subscription charges.

"spec" is the `detailed-spec` prompt, "EM" is `example-mapping`. "shared" runs Refactor in the main context, "subagent" delegates it to an isolated refactor subagent.

| Outcome | One-shot, spec | Iterative, spec | Inline TDD, spec | Inline TDD, EM | EXACT shared, spec | EXACT shared, EM | EXACT subagent, spec | EXACT subagent, EM |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Correctness (external) ↑ | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 |
| Smell Total ↓ | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| `cognitive_max` ↓ | 5.4 | 2.8 | 3.4 | 3.2 | 2.8 | 3.0 | **1.6** 🏆 | **1.6** 🏆 |
| `cognitive_avg` ↓ | 1.78 | 1.53 | 1.64 | 1.63 | 1.68 | 1.62 | **1.11** 🏆 | **1.09** 🏆 |
| `mccabe_max` ↓ | 5.8 | 4.2 | 5.2 | 5.0 | 3.8 | 4.0 | **3.0** 🏆 | **2.6** 🏆 |
| `longest_function` ↓ | 17.6 | 20.4 | 27.4 | 21.2 | **12.6** 🏆 | **14.2** 🏆 | **12.6** 🏆 | **12.8** 🏆 |
| `avg_loc_per_function` ↓ | 7.5 | 6.9 | 8.1 | 6.8 | 5.2 | 5.9 | **4.7** 🏆 | **4.5** 🏆 |
| Minutes ↓ | **1.6** 🏆 | **1.6** 🏆 | 1.9 | 1.7 | 16.6 | 18.3 | 30.5 | 34.0 |
| USD ↓ | **0.82** 🏆 | 0.90 | 1.19 | 1.45 | 7.81 | 8.65 | 24.23 | 24.45 |

Trophies mark descriptive leads, not significance; near-tied arms share them. Rows without a contest get none. Code size is reported in F-4.14.6 without trophies, because the arms did not implement the same scope.

## F-4.14.1 — With an unambiguous spec, every arm solves Claim Office completely

All 40 runs reach Correctness (external) 1.00 with a passing suite. On the `prose` prompt, one-shot runs of eleven other models land at 0.24–0.31 (RQ-oneshot-models). That comparison spans different models, but it fits the reading that the open rules in `prose`, not the missing workflow, cause the failures there.

For this RQ it means that the quality differences below are differences between working solutions. It also means that this setup shows no correctness benefit of TDD: the axis is saturated.

## F-4.14.2 — EXACT PTDD yields shorter functions than working without TDD, with or without a refactor subagent

Mean ± SD, all on `detailed-spec`:

| | One-shot | Iterative | EXACT shared | EXACT subagent |
|---|---:|---:|---:|---:|
| `longest_function` | 17.6 ± 2.1 | 20.4 ± 3.3 | 12.6 ± 1.7 | 12.6 ± 2.3 |
| `avg_loc_per_function` | 7.5 ± 0.3 | 6.9 ± 0.6 | 5.2 ± 0.5 | 4.7 ± 0.4 |
| `cognitive_max` | 5.4 ± 1.3 | 2.8 ± 0.4 | 2.8 ± 0.4 | 1.6 ± 0.5 |
| `cognitive_avg` | 1.78 ± 0.20 | 1.53 ± 0.05 | 1.68 ± 0.32 | 1.11 ± 0.11 |
| `mccabe_max` | 5.8 ± 0.4 | 4.2 ± 0.4 | 3.8 ± 0.4 | 3.0 ± 1.2 |

The prompt is identical, so the differences belong to the workflow. In `avg_loc_per_function` neither EXACT arm overlaps with a non-TDD arm.

Two limits on the reading:

- **The absolute level is low everywhere.** Smell Total is 0 in all 40 runs. The highest `cognitive_max` is 6, which is not a problematic function. In four of five one-shot runs it is the same one, the policy base premium with its building-block rule.
- **The workflow is a bundle.** Its Refactor phase carries guidance on responsibilities and domain boundaries, while the non-TDD arms get no design guidance. The data cannot say how much of the lead comes from test-first and how much from that guidance.

## F-4.14.3 — Only the isolated refactor subagent lowers branching complexity below iterative prompting

EXACT shared has the same mean `cognitive_max` as Iterative (2.8) and no lower `cognitive_avg`. It beats One-shot, but so does Iterative, at about a ninth of the price. The step to 1.6 appears only with the subagent, and it appears on both prompts:

| Shared → subagent | spec | EM |
|---|---:|---:|
| `cognitive_max` | 2.8 → 1.6 | 3.0 → 1.6 |
| `cognitive_avg` | 1.68 → 1.11 | 1.62 → 1.09 |
| `longest_function` | 12.6 → 12.6 | 14.2 → 12.8 |
| `functions` | 17.8 → 34.0 | 16.8 → 35.6 |
| Production LoC | 188 → 275 | 182 → 271 |
| Code Mass (APP) | 609 → 706 | 587 → 682 |
| `refactor_events` | 18.0 → 36.4 | 15.2 → 32.4 |
| Minutes | 16.6 → 30.5 | 18.3 → 34.0 |
| USD | 7.81 → 24.23 | 8.65 → 24.45 |

The subagent splits the same behavior into twice as many functions, with about half again as much Production LoC, for roughly three times the price. The longest function does not get shorter on the spec. This is a trade-off, not a plain gain in quality.

## F-4.14.4 — Telling the agent to use TDD is not enough

| Mean per run, spec | One-shot | Iterative | Inline TDD | EXACT shared | EXACT subagent |
|---|---:|---:|---:|---:|---:|
| `red_batch_max` | — | — | 12.8 | 1.0 | 1.0 |
| `cycles_closed` | 0 | 0 | 5.8 | 26.6 | 24.6 |
| `refactor_events` | 0 | 0 | 0 | 18.0 | 36.4 |
| Tests | 9.6 | 15.8 | 22.2 | 57.8 | 62.8 |
| `cognitive_max` | 5.4 | 2.8 | 3.4 | 2.8 | 1.6 |
| `longest_function` | 17.6 | 20.4 | 27.4 | 12.6 | 12.6 |

With the bare instruction the agent writes tests first, but in large batches: up to 19 new tests at once, few cycles and no recorded refactoring on the spec. The code is not better than iterative prompting without TDD. `cognitive_max` is lower than One-shot's, while `longest_function` is the highest of all arms.

The non-TDD arms did not drift into TDD: neither closed a single cycle, and they ran the suite 1.4 times on average. They do write tests, but no recorded suite run fails first and then turns green.

## F-4.14.5 — The prompt style hardly changes what the EXACT workflows deliver

| | EXACT shared, spec | EXACT shared, EM | EXACT subagent, spec | EXACT subagent, EM |
|---|---:|---:|---:|---:|
| `cognitive_max` | 2.8 ± 0.4 | 3.0 ± 0.0 | 1.6 ± 0.5 | 1.6 ± 0.5 |
| `longest_function` | 12.6 ± 1.7 | 14.2 ± 1.5 | 12.6 ± 2.3 | 12.8 ± 2.9 |
| `avg_loc_per_function` | 5.2 ± 0.5 | 5.9 ± 0.7 | 4.7 ± 0.4 | 4.5 ± 0.3 |
| Tests | 57.8 ± 2.3 | 56.4 ± 2.4 | 62.8 ± 2.4 | 53.4 ± 6.0 |

The quality metrics agree within one standard deviation of the wider arm. Classic EXACT Coding on example mapping therefore keeps about the same distance from the non-TDD arms as the controlled comparison on the spec. Inline TDD writes somewhat shorter functions on example mapping (`longest_function` 27.4 → 21.2, `avg_loc_per_function` 8.1 → 6.8), with overlapping ranges.

## F-4.14.6 — Code size is not comparable across the arms, because the non-TDD arms build more than was asked

| Mean per run | One-shot, spec | Iterative, spec | Inline TDD, spec | Inline TDD, EM | EXACT shared, spec | EXACT shared, EM | EXACT subagent, spec | EXACT subagent, EM |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Code Mass (APP) | 806 | 852 | 623 | 696 | 609 | 587 | 706 | 682 |
| Production LoC | 249 | 267 | 186 | 199 | 188 | 182 | 275 | 271 |
| `functions` | 22.4 | 25.4 | 15.4 | 18.6 | 17.8 | 16.8 | 34.0 | 35.6 |

All ten one-shot and iterative runs validate the types and structure of the JSON input, although the prompt does not list malformed JSON among the invalid inputs. No EXACT run does, with or without the subagent. Inline TDD is mixed. The lower Code Mass (APP) of the EXACT arms therefore partly reflects a smaller scope, not parsimony. Whether the extra validation is useful robustness or unrequested work is a question of requirements.

The two EXACT profiles have the same scope and can be compared with each other. `cognitive_max` peaks in domain code, not in input validation, so the complexity result is not affected.

## F-4.14.7 — EXACT costs ten times as much as one-shot without the subagent, and thirty times with it

| Mean per run, spec | One-shot | EXACT shared | EXACT subagent |
|---|---:|---:|---:|
| Minutes | 1.6 | 16.6 (10×) | 30.5 (19×) |
| Tokens | 0.39 M | 20.9 M (54×) | 32.7 M (85×) |
| USD | 0.82 | 7.81 (10×) | 24.23 (30×) |

On a task of this size with a complete spec, the return is finer-grained code and a suite six times as large, at equal correctness. EXACT shared delivers the shorter functions and nearly the same suite for about a third of the subagent profile's price. Whether either pays off depends on later changes to the code, which this RQ does not measure.
