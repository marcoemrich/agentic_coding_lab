## Overview

Claim Office, TypeScript, Example Mapping, shared-context Predictive TDD v1.2. Means per run; ↑ higher is better, ↓ lower is better. Prices are API list-price estimates, not subscription charges. Trophies mark descriptive leads, not significance. No trophy for identical outcomes or overlapping times at the front of the field.

| Outcome | GPT-6.1 Sol | GPT-6.2 Sol | GPT-6.3 Astra | Opus 5.5 | Opus 5.6 |
|---|---:|---:|---:|---:|---:|
| Runs | 6 | 5 | 5 | 6 | 5 |
| Correctness (external) ↑ | 100% | 100% | 100% | 100% | 100% |
| Correctness (internal) ↑ | 100% | 100% | 100% | 100% | 100% |
| Mutation Score ↑ | 94.4% | 91.9% | 89.0% | 91.4% | **96.6%** 🏆 |
| Mutants: survived / total | 6.3 / 113.3 | 9.0 / 109.6 | 12.2 / 110.6 | 10.7 / 124.3 | 4.0 / 116.6 |
| Code Mass (APP) ↓ | **514.8** 🏆 | 575.8 | 582.4 | 628.7 | 586.6 |
| Smell Total ↓ | 0 | 0 | 0 | 0 | 0 |
| Minutes ↓ | 26.3 | 16.8 | 19.2 | 17.6 | 18.3 |
| USD ↓ | 1.55 | **0.91** 🏆 | 6.37 | 11.31 | 8.65 |

All 27 runs pass. Compare model–harness pairs: Sol and Astra use pi, Opus uses Claude Code with thinking disabled. The six runs each for Sol 6.1 and Opus 5.5 are historical controls without `isolation.version`; the other 15 carry version 1. Generation comparisons therefore include a change in execution conditions. Astra has no matched predecessor here.

## F-1.15.1 — Sol 6.2 has the lowest list price, while Sol 6.1 produces less code by Code Mass (APP)

| Sol on pi | USD (mean ± SD) | Minutes (mean ± SD) | Code Mass (APP) (mean ± SD) |
|---|---:|---:|---:|
| 6.1 | 1.55 ± 0.21 | 26.3 ± 11.4 | 514.8 ± 26.4 |
| 6.2 | 0.91 ± 0.56 | 16.8 ± 4.4 | 575.8 ± 41.0 |

Sol 6.2 costs 41% less on average than Sol 6.1, with a 12% higher Code Mass (APP). Its mean time is also lower, but the historical control varies widely. Astra costs about seven times as much as Sol 6.2 without improving Correctness (external) or the observed Mutation Score.

## F-1.15.2 — Opus 5.6 leaves fewer mutants alive than Opus 5.5 at a lower list price

| Claude Code | Tests | Mutation Score (mean ± SD) | Mutants: survived / total | USD |
|---|---:|---:|---:|---:|
| Opus 5.5 | 47.0 | 91.4% ± 3.2 pp | 10.7 / 124.3 | 11.31 |
| Opus 5.6 | 56.4 | 96.6% ± 3.6 pp | 4.0 / 116.6 | 8.65 |

The absolute gap shrinks as well as the fraction missed. Opus 5.6 is the choice here when Mutation Score matters most, not a clear winner over every alternative: its lead over Sol 6.1 is smaller than its own run-to-run SD. Its list price is about 9.5 times Sol 6.2's.

## F-1.15.3 — The newer Sol and Opus models write fewer, longer functions in shared context

Run means, not pooled functions. The final column shows the mean of each run's `longest_function` and the largest individual observation in `runs.csv`, in lines.

| Model | `functions` | `avg_loc_per_function` | `cognitive_avg` | `cognitive_max` | `mccabe_max` | `longest_function` mean / max |
|---|---:|---:|---:|---:|---:|---:|
| GPT-6.1 Sol | 16.2 | 4.85 | 1.36 | 2.33 | 3.17 | 12.83 / 14 |
| GPT-6.2 Sol | 13.0 | 6.19 | 1.92 | 3.20 | 4.00 | 14.20 / 16 |
| GPT-6.3 Astra | 16.2 | 6.32 | 1.36 | 2.40 | 3.60 | 13.80 / 14 |
| Opus 5.5 | 21.7 | 4.95 | 1.42 | 2.33 | 3.33 | 13.00 / 18 |
| Opus 5.6 | 16.8 | 5.89 | 1.62 | 3.00 | 4.00 | 14.20 / 16 |

Production LoC changes little within either family (121.3 → 124.8 for Sol, 182.8 → 182.4 for Opus). Yet `avg_loc_per_function` rises by 28% and 19% respectively. The increase in `cognitive_avg` is clearer for Sol (1.36 ± 0.10 → 1.92 ± 0.15) than for Opus (1.42 ± 0.20 → 1.62 ± 0.29). On Opus, mean `longest_function` moves by less than one standard deviation (13.0 → 14.2); the shift concerns typical functions, not necessarily the longest one.

Sol 6.1 combines the lowest Code Mass (APP) with short functions and low `cognitive_max`. Astra matches its rounded `cognitive_avg` despite longer functions. These exploratory contrasts do not isolate model generation from the historical execution conditions. Older Sol and Astra runs using other workflows are not controls for v1.2.

### Measurement limits

In the Sol 6.2 run `2026-12-23_14-51-28`, the agent used `vitest run -t … --reporter=dot` for failing checks, overriding the configured event reporter. The chain sees 84 suite invocations but no closed cycles. This is not evidence that the agent skipped Red. `red_batch_max` and `tdd_discipline` are missing for that run. Keeping the other four alone gives 17.6 minutes and $1.00, still the lowest mean list price. All five count in the overview. Prediction outcome markers are incomplete on Claude Code and in some pi runs; do not rank prediction accuracy.
