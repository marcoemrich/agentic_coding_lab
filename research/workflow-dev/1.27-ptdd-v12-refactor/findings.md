## Overview

Claim Office, TypeScript, Example Mapping, Predictive TDD v1.2. Each pair is **shared context → isolated Refactor**, compared within a model. Means per run. Lower is better for time, API list price and Code Mass (APP); higher is better for Correctness (external). Trophies mark clear within-pair differences, not statistical significance. No trophy for identical outcomes or differences smaller than the larger within-cell SD.

| Model | n | Correctness (external) | Minutes | USD | Code Mass (APP) |
|---|---:|---:|---:|---:|---:|
| GPT-6.1 Sol | 6 → 5 | 100% → 100% | **26.3** 🏆 → 54.3 | **1.55** 🏆 → 3.67 | **514.8** 🏆 → 592.6 |
| GPT-6.2 Sol | 5 → 5 | 100% → 100% | **16.8** 🏆 → 35.4 | **0.91** 🏆 → 3.01 | 575.8 → 625.8 |
| GPT-6.3 Astra | 5 → 5 | 100% → 100% | **19.2** 🏆 → 36.3 | **6.37** 🏆 → 11.52 | 582.4 → **521.2** 🏆 |
| Opus 5.5 | 6 → 5 | 100% → 100% | **17.6** 🏆 → 38.2 | **11.31** 🏆 → 21.16 | 628.7 → 659.4 |
| Opus 5.6 | 5 → 5 | 100% → 100% | **18.3** 🏆 → 34.0 | **8.65** 🏆 → 24.45 | **586.6** 🏆 → 681.6 |

Correctness (internal) is 100% and Smell Total is zero in every cell. The shared Sol 6.1 and Opus 5.5 controls lack `isolation.version`; the other 40 runs carry version 1. Treat the two historical contrasts as descriptive. The three current pairs alone support the cost and time direction. Sol and Astra use pi; Opus uses Claude Code with thinking disabled.

## F-1.27.1 — Delegating Refactor roughly doubles elapsed time without a consistent Mutation Score gain

| Model | Time ratio | Price ratio | Mutation Score | Mutants: survived / total |
|---|---:|---:|---:|---:|
| GPT-6.1 Sol | 2.07× | 2.37× | 94.4% → 92.8% | 6.3 / 113.3 → 8.8 / 122.2 |
| GPT-6.2 Sol | 2.11× | 3.29× | 91.9% → 94.1% | 9.0 / 109.6 → 7.2 / 121.2 |
| GPT-6.3 Astra | 1.89× | 1.81× | 89.0% → n/a | 12.2 / 110.6 → n/a |
| Opus 5.5 | 2.17× | 1.87× | 91.4% → 93.7% | 10.7 / 124.3 → 8.0 / 129.0 |
| Opus 5.6 | 1.86× | 2.83× | 96.6% → 96.3% | 4.0 / 116.6 → 5.2 / 139.4 |

Ratios divide unrounded isolated means by shared means. In the four complete comparisons, Mutation Score differences are smaller than the larger within-cell SD. Keep shared context as the default. These are list-price comparisons, not subscription invoices.

## F-1.27.2 — Astra produces smaller implementations, but three isolated runs put all production code in the CLI file

| Astra | n | Code Mass (APP) | Production LoC | Mutation Score coverage |
|---|---:|---:|---:|---:|
| Shared | 5 | 582.4 | 127.6 | 5/5 |
| Isolated, all | 5 | 521.2 | 112.6 | 2/5 |
| Isolated, CLI only | 3 | 507.7 | 105.0 | 0/3 |
| Isolated, separate files | 2 | 541.5 | 124.0 | 2/2 |

Code Mass (APP) includes `src/cli.ts`; the mutation engine excludes it as an adapter. The three single-file implementations therefore have nonzero Code Mass (APP) but no mutation target. Even the two separate-file runs average below the shared mean. The split is observational, not a causal explanation. The two measurable runs average 89.3% (11.5 survivors out of 108.5 mutants); selecting only those layouts cannot establish the profile's Mutation Score. No missing value is a zero.

## F-1.27.3 — Opus 5.6 reduces `cognitive_max` and `mccabe_max` at the expense of larger implementations

| Opus 5.6 | `cognitive_max` | `mccabe_max` | Production LoC | Code Mass (APP) | `refactor_events` |
|---|---:|---:|---:|---:|---:|
| Shared | 3.0 | 4.0 | 182.4 | 586.6 | 15.2 |
| Isolated | 1.6 | 2.6 | 271.4 | 681.6 | 32.4 |

The lower maxima come with 49% more Production LoC and 16% higher Code Mass (APP). This is a trade-off, not a general quality improvement. Choose isolation only if the reduced maxima justify the additional code and cost.

## F-1.27.4 — Isolated Refactor more than doubles the function count on Opus 5.6, while Astra shortens its longest functions without adding more

Shared → isolated, averaging each run equally. The last column gives the largest `longest_function` observed in each profile from `runs.csv`, not a mean.

| Model | `functions` | `avg_loc_per_function` | `cognitive_avg` | Mean `longest_function` | Observed maximum (lines) |
|---|---:|---:|---:|---:|---:|
| GPT-6.1 Sol | 16.2 → 22.4 | 4.85 → 4.68 | 1.36 → 1.35 | 12.83 → 15.00 | 14 → 18 |
| GPT-6.2 Sol | 13.0 → 20.2 | 6.19 → 5.47 | 1.92 → 1.53 | 14.20 → 14.60 | 16 → 17 |
| GPT-6.3 Astra | 16.2 → 16.0 | 6.32 → 5.51 | 1.36 → 1.40 | 13.80 → 10.20 | 14 → 12 |
| Opus 5.5 | 21.7 → 29.0 | 4.95 → 4.49 | 1.42 → 1.29 | 13.00 → 14.60 | 18 → 17 |
| Opus 5.6 | 16.8 → 35.6 | 5.89 → 4.52 | 1.62 → 1.09 | 14.20 → 12.80 | 16 → 16 |

On Opus 5.6, `functions` rises from 16.8 ± 2.6 to 35.6 ± 4.0 while `cognitive_avg` falls from 1.62 to 1.09. The largest observed function is still 16 lines in both profiles. Astra shows a different pattern: mean `longest_function` falls from 13.8 ± 0.45 to 10.2 ± 1.30 lines with almost no change in mean `functions`. The CLI exclusion affects mutation, not these measures.

Across all 52 runs the largest measured function is 18 lines. Neither a shorter function nor a larger function count establishes better domain boundaries; assessing cohesion requires inspecting the implementations.

### Measurement checks

All 25 isolated transcripts contain explicit `refactor` calls (17–53 distinct call IDs per run). This checks delegation separately from `refactor_events`, which counts observed changes. Every cell records validation tests. One shared Sol 6.2 run overrides the Vitest reporter on Red; its zero `cycles_closed` cannot establish TDD noncompliance. See [the model comparison](../../questions-cross/1.15-models-ptdd-v12/findings.md) for the sensitivity check. Prediction markers are too incomplete to rank profiles by accuracy.
