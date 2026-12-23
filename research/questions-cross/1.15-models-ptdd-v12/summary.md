# RQ-models-ptdd-v12 — Aggregation

_How do GPT-6.3 Astra, GPT-6.2 and 6.1 Sol on pi and Opus 5.6 and 5.5 on Claude Code compare on Claim Office under shared-context Predictive TDD v1.2?_

Generated: 2026-12-23T18:45:11Z

Cells declared: 5 · matched runs: 27 · min_replicates: 5

## Cell coverage

| kata | workflow | model | n | n_ok | status |
|---|---|---|---:|---:|---|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-3-astra-codex | 5 | 5 | ✅ |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-2-sol-codex | 5 | 5 | ✅ |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-1-sol-codex | 6 | 6 | ✅ |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking | 5 | 5 | ✅ |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-5-no-thinking | 6 | 6 | ✅ |

## Outcome pivots (per cell)

### verification_pct

| kata                         | cell_workflow                         | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-3-astra-codex  |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-2-sol-codex    |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-1-sol-codex    |   6 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-5-no-thinking |   6 |      0 |      1 |    0 |

### tests_passing

| kata                         | cell_workflow                         | cell_model           |   n |   k |   null |   rate_% |
|:-----------------------------|:--------------------------------------|:---------------------|----:|----:|-------:|---------:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-3-astra-codex  |   5 |   5 |      0 |      100 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-2-sol-codex    |   5 |   5 |      0 |      100 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-1-sol-codex    |   6 |   6 |      0 |      100 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking |   5 |   5 |      0 |      100 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-5-no-thinking |   6 |   6 |      0 |      100 |

### tests_total

| kata                         | cell_workflow                         | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-3-astra-codex  |   5 |      0 |  42    | 3.67 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-2-sol-codex    |   5 |      0 |  47.2  | 4.27 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-1-sol-codex    |   6 |      0 |  54.83 | 2.32 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking |   5 |      0 |  56.4  | 2.41 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-5-no-thinking |   6 |      0 |  47    | 2.83 |

### mutation_score

| kata                         | cell_workflow                         | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-3-astra-codex  |   5 |      0 |   0.89 | 0.02 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-2-sol-codex    |   5 |      0 |   0.92 | 0.03 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-1-sol-codex    |   6 |      0 |   0.94 | 0.02 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking |   5 |      0 |   0.97 | 0.04 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-5-no-thinking |   6 |      0 |   0.91 | 0.03 |

### mutants_total

| kata                         | cell_workflow                         | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-3-astra-codex  |   5 |      0 | 110.6  | 7.06 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-2-sol-codex    |   5 |      0 | 109.6  | 8.32 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-1-sol-codex    |   6 |      0 | 113.33 | 4.27 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking |   5 |      0 | 116.6  | 2.79 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-5-no-thinking |   6 |      0 | 124.33 | 2.58 |

### mutants_survived

| kata                         | cell_workflow                         | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-3-astra-codex  |   5 |      0 |  12.2  | 2.95 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-2-sol-codex    |   5 |      0 |   9    | 3.46 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-1-sol-codex    |   6 |      0 |   6.33 | 2.25 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking |   5 |      0 |   4    | 4.24 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-5-no-thinking |   6 |      0 |  10.67 | 3.98 |

### code_mass

| kata                         | cell_workflow                         | cell_model           |   n |   null |   mean |    sd |
|:-----------------------------|:--------------------------------------|:---------------------|----:|-------:|-------:|------:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-3-astra-codex  |   5 |      0 | 582.4  | 27.57 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-2-sol-codex    |   5 |      0 | 575.8  | 41.03 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-1-sol-codex    |   6 |      0 | 514.83 | 26.39 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking |   5 |      0 | 586.6  | 32.65 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-5-no-thinking |   6 |      0 | 628.67 | 43.17 |

### smell_total

| kata                         | cell_workflow                         | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-3-astra-codex  |   5 |      0 |      0 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-2-sol-codex    |   5 |      0 |      0 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-1-sol-codex    |   6 |      0 |      0 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking |   5 |      0 |      0 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-5-no-thinking |   6 |      0 |      0 |    0 |

### production_loc

| kata                         | cell_workflow                         | cell_model           |   n |   null |   mean |    sd |
|:-----------------------------|:--------------------------------------|:---------------------|----:|-------:|-------:|------:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-3-astra-codex  |   5 |      0 | 127.6  | 10.19 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-2-sol-codex    |   5 |      0 | 124.8  | 21.8  |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-1-sol-codex    |   6 |      0 | 121.33 |  7.79 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking |   5 |      0 | 182.4  | 13.3  |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-5-no-thinking |   6 |      0 | 182.83 | 13.24 |

### functions

| kata                         | cell_workflow                         | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-3-astra-codex  |   5 |      0 |  15.4  | 2.07 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-2-sol-codex    |   5 |      0 |  14    | 2.92 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-1-sol-codex    |   6 |      0 |  16.5  | 1.38 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking |   5 |      0 |  17    | 3    |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-5-no-thinking |   6 |      0 |  22.17 | 2.71 |

### avg_loc_per_function

| kata                         | cell_workflow                         | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-3-astra-codex  |   5 |      0 |   6.39 | 0.22 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-2-sol-codex    |   5 |      0 |   5.61 | 0.49 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-1-sol-codex    |   6 |      0 |   4.73 | 0.3  |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking |   5 |      0 |   5.41 | 0.48 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-5-no-thinking |   6 |      0 |   4.75 | 0.51 |

### cognitive_max

| kata                         | cell_workflow                         | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-3-astra-codex  |   5 |      0 |   2.4  | 0.89 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-2-sol-codex    |   5 |      0 |   3.2  | 0.45 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-1-sol-codex    |   6 |      0 |   2.33 | 0.52 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking |   5 |      0 |   3    | 0    |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-5-no-thinking |   6 |      0 |   2.33 | 0.52 |

### cognitive_avg

| kata                         | cell_workflow                         | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-3-astra-codex  |   5 |      0 |   1.36 | 0.22 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-2-sol-codex    |   5 |      0 |   1.92 | 0.15 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-1-sol-codex    |   6 |      0 |   1.36 | 0.1  |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking |   5 |      0 |   1.62 | 0.29 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-5-no-thinking |   6 |      0 |   1.42 | 0.2  |

### mccabe_max

| kata                         | cell_workflow                         | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-3-astra-codex  |   5 |      0 |   3.6  | 0.89 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-2-sol-codex    |   5 |      0 |   4    | 0    |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-1-sol-codex    |   6 |      0 |   3.17 | 0.41 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking |   5 |      0 |   4    | 0    |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-5-no-thinking |   6 |      0 |   3.33 | 0.52 |

### longest_function

| kata                         | cell_workflow                         | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-3-astra-codex  |   5 |      0 |  13.8  | 0.45 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-2-sol-codex    |   5 |      0 |  14.2  | 1.1  |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-1-sol-codex    |   6 |      0 |  12.83 | 0.75 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking |   5 |      0 |  13.2  | 2.28 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-5-no-thinking |   6 |      0 |  13    | 2.83 |

### validation_tests

| kata                         | cell_workflow                         | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-3-astra-codex  |   5 |      0 |  19.8  | 2.28 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-2-sol-codex    |   5 |      0 |  25.2  | 2.28 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-1-sol-codex    |   6 |      0 |  33.83 | 3.37 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking |   5 |      0 |  25    | 2.12 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-5-no-thinking |   6 |      0 |  19.5  | 3.27 |

### validation_red

| kata                         | cell_workflow                         | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-3-astra-codex  |   5 |      0 |      0 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-2-sol-codex    |   5 |      0 |      0 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-1-sol-codex    |   6 |      0 |      0 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking |   5 |      0 |      0 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-5-no-thinking |   6 |      0 |      0 |    0 |

### red_batch_max

| kata                         | cell_workflow                         | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-3-astra-codex  |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-2-sol-codex    |   4 |      1 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-1-sol-codex    |   6 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-5-no-thinking |   6 |      0 |      1 |    0 |

### cycles_closed

| kata                         | cell_workflow                         | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-3-astra-codex  |   5 |      0 |   19.4 | 3.05 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-2-sol-codex    |   5 |      0 |   14.4 | 9.04 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-1-sol-codex    |   6 |      0 |   18.5 | 3.27 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking |   5 |      0 |   28.6 | 3.44 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-5-no-thinking |   6 |      0 |   26   | 0.63 |

### refactor_events

| kata                         | cell_workflow                         | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-3-astra-codex  |   5 |      0 |  21    | 3.24 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-2-sol-codex    |   5 |      0 |  14.8  | 4.15 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-1-sol-codex    |   6 |      0 |  17.67 | 1.21 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking |   5 |      0 |  15.2  | 3.56 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-5-no-thinking |   6 |      0 |  18.83 | 2.79 |

### tdd_discipline

| kata                         | cell_workflow                         | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-3-astra-codex  |   5 |      0 |   0.88 | 0.06 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-2-sol-codex    |   4 |      1 |   0.89 | 0.08 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-1-sol-codex    |   6 |      0 |   0.9  | 0.04 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking |   5 |      0 |   0.9  | 0.05 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-5-no-thinking |   6 |      0 |   0.94 | 0.03 |

### predictions_correct_rate

| kata                         | cell_workflow                         | cell_model           |   n |   k |   t |   null |   rate_% |
|:-----------------------------|:--------------------------------------|:---------------------|----:|----:|----:|-------:|---------:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-3-astra-codex  |   5 | 420 | 420 |      0 |    100   |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-2-sol-codex    |   5 | 192 | 192 |      0 |    100   |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-1-sol-codex    |   6 | 652 | 658 |      0 |     99.1 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking |   2 |  42 |  42 |      3 |    100   |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-5-no-thinking |   1 |   6 |   6 |      5 |    100   |

### duration_seconds

| kata                         | cell_workflow                         | cell_model           |   n |   null |    mean |     sd |
|:-----------------------------|:--------------------------------------|:---------------------|----:|-------:|--------:|-------:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-3-astra-codex  |   5 |      0 | 1154.6  | 183.86 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-2-sol-codex    |   5 |      0 | 1006.4  | 263.49 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-1-sol-codex    |   6 |      0 | 1576    | 684.05 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking |   5 |      0 | 1097.2  |  96    |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-5-no-thinking |   6 |      0 | 1053.17 |  87.29 |

### total_tokens

| kata                         | cell_workflow                         | cell_model           |   n |   null |        mean |          sd |
|:-----------------------------|:--------------------------------------|:---------------------|----:|-------:|------------:|------------:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-3-astra-codex  |   5 |      0 | 5.71095e+06 | 1.11832e+06 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-2-sol-codex    |   5 |      0 | 2.94568e+06 | 2.5884e+06  |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-1-sol-codex    |   6 |      0 | 9.75865e+06 | 1.08928e+06 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking |   5 |      0 | 2.25958e+07 | 2.84461e+06 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-5-no-thinking |   6 |      0 | 2.85729e+07 | 2.26036e+06 |

### cost_usd

| kata                         | cell_workflow                         | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-3-astra-codex  |   5 |      0 |   6.37 | 1    |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-2-sol-codex    |   5 |      0 |   0.91 | 0.56 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-1-sol-codex    |   6 |      0 |   1.55 | 0.21 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking |   5 |      0 |   8.65 | 0.77 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-5-no-thinking |   6 |      0 |  11.31 | 0.69 |
