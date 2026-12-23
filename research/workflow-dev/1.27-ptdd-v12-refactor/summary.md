# RQ-ptdd-v12-refactor — Aggregation

_Does isolating Refactor improve code quality enough to justify its cost under the v1.2 validation split on Claim Office?_

Generated: 2026-12-23T18:45:11Z

Cells declared: 10 · matched runs: 52 · min_replicates: 5

## Cell coverage

| kata | workflow | model | n | n_ok | status |
|---|---|---|---:|---:|---|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-3-astra-codex | 5 | 5 | ✅ |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-3-astra-codex | 5 | 5 | ✅ |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-2-sol-codex | 5 | 5 | ✅ |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-2-sol-codex | 5 | 5 | ✅ |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi | gpt-6-1-sol-codex | 6 | 6 | ✅ |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-1-sol-codex | 5 | 5 | ✅ |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking | 5 | 5 | ✅ |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 5 | 5 | ✅ |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-5-no-thinking | 6 | 6 | ✅ |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-5-no-thinking | 5 | 5 | ✅ |

## Outcome pivots (per cell)

### verification_pct

| kata                         | cell_workflow                                           | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-3-astra-codex  |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-3-astra-codex  |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-2-sol-codex    |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-2-sol-codex    |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-1-sol-codex    |   6 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-1-sol-codex    |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-5-no-thinking |   6 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-5-no-thinking |   5 |      0 |      1 |    0 |

### tests_passing

| kata                         | cell_workflow                                           | cell_model           |   n |   k |   null |   rate_% |
|:-----------------------------|:--------------------------------------------------------|:---------------------|----:|----:|-------:|---------:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-3-astra-codex  |   5 |   5 |      0 |      100 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-3-astra-codex  |   5 |   5 |      0 |      100 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-2-sol-codex    |   5 |   5 |      0 |      100 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-2-sol-codex    |   5 |   5 |      0 |      100 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-1-sol-codex    |   6 |   6 |      0 |      100 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-1-sol-codex    |   5 |   5 |      0 |      100 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking |   5 |   5 |      0 |      100 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking |   5 |   5 |      0 |      100 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-5-no-thinking |   6 |   6 |      0 |      100 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-5-no-thinking |   5 |   5 |      0 |      100 |

### tests_total

| kata                         | cell_workflow                                           | cell_model           |   n |   null |   mean |    sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|----:|-------:|-------:|------:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-3-astra-codex  |   5 |      0 |  42    |  3.67 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-3-astra-codex  |   5 |      0 |  36.2  |  7.19 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-2-sol-codex    |   5 |      0 |  47.2  |  4.27 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-2-sol-codex    |   5 |      0 |  40.8  |  5.07 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-1-sol-codex    |   6 |      0 |  54.83 |  2.32 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-1-sol-codex    |   5 |      0 |  41.8  | 11.69 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking |   5 |      0 |  56.4  |  2.41 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking |   5 |      0 |  53.4  |  6.02 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-5-no-thinking |   6 |      0 |  47    |  2.83 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-5-no-thinking |   5 |      0 |  44.2  |  3.11 |

### mutation_score

| kata                         | cell_workflow                                           | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-3-astra-codex  |   5 |      0 |   0.89 | 0.02 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-3-astra-codex  |   2 |      3 |   0.89 | 0.04 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-2-sol-codex    |   5 |      0 |   0.92 | 0.03 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-2-sol-codex    |   5 |      0 |   0.94 | 0.04 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-1-sol-codex    |   6 |      0 |   0.94 | 0.02 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-1-sol-codex    |   5 |      0 |   0.93 | 0.03 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking |   5 |      0 |   0.97 | 0.04 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking |   5 |      0 |   0.96 | 0.03 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-5-no-thinking |   6 |      0 |   0.91 | 0.03 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-5-no-thinking |   5 |      0 |   0.94 | 0.04 |

### mutants_total

| kata                         | cell_workflow                                           | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-3-astra-codex  |   5 |      0 | 110.6  | 7.06 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-3-astra-codex  |   2 |      3 | 108.5  | 4.95 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-2-sol-codex    |   5 |      0 | 109.6  | 8.32 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-2-sol-codex    |   5 |      0 | 121.2  | 6.02 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-1-sol-codex    |   6 |      0 | 113.33 | 4.27 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-1-sol-codex    |   5 |      0 | 122.2  | 7.53 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking |   5 |      0 | 116.6  | 2.79 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking |   5 |      0 | 139.4  | 3.36 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-5-no-thinking |   6 |      0 | 124.33 | 2.58 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-5-no-thinking |   5 |      0 | 129    | 4.42 |

### mutants_survived

| kata                         | cell_workflow                                           | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-3-astra-codex  |   5 |      0 |  12.2  | 2.95 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-3-astra-codex  |   2 |      3 |  11.5  | 3.54 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-2-sol-codex    |   5 |      0 |   9    | 3.46 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-2-sol-codex    |   5 |      0 |   7.2  | 4.49 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-1-sol-codex    |   6 |      0 |   6.33 | 2.25 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-1-sol-codex    |   5 |      0 |   8.8  | 4.21 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking |   5 |      0 |   4    | 4.24 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking |   5 |      0 |   5.2  | 3.83 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-5-no-thinking |   6 |      0 |  10.67 | 3.98 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-5-no-thinking |   5 |      0 |   8    | 5.34 |

### code_mass

| kata                         | cell_workflow                                           | cell_model           |   n |   null |   mean |    sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|----:|-------:|-------:|------:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-3-astra-codex  |   5 |      0 | 582.4  | 27.57 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-3-astra-codex  |   5 |      0 | 521.2  | 24.32 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-2-sol-codex    |   5 |      0 | 575.8  | 41.03 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-2-sol-codex    |   5 |      0 | 625.8  | 65.56 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-1-sol-codex    |   6 |      0 | 514.83 | 26.39 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-1-sol-codex    |   5 |      0 | 592.6  | 30.61 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking |   5 |      0 | 586.6  | 32.65 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking |   5 |      0 | 681.6  | 41.66 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-5-no-thinking |   6 |      0 | 628.67 | 43.17 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-5-no-thinking |   5 |      0 | 659.4  | 75.79 |

### smell_total

| kata                         | cell_workflow                                           | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-3-astra-codex  |   5 |      0 |      0 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-3-astra-codex  |   5 |      0 |      0 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-2-sol-codex    |   5 |      0 |      0 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-2-sol-codex    |   5 |      0 |      0 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-1-sol-codex    |   6 |      0 |      0 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-1-sol-codex    |   5 |      0 |      0 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking |   5 |      0 |      0 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking |   5 |      0 |      0 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-5-no-thinking |   6 |      0 |      0 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-5-no-thinking |   5 |      0 |      0 |    0 |

### production_loc

| kata                         | cell_workflow                                           | cell_model           |   n |   null |   mean |    sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|----:|-------:|-------:|------:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-3-astra-codex  |   5 |      0 | 127.6  | 10.19 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-3-astra-codex  |   5 |      0 | 112.6  | 11.72 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-2-sol-codex    |   5 |      0 | 124.8  | 21.8  |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-2-sol-codex    |   5 |      0 | 152.8  |  7.5  |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-1-sol-codex    |   6 |      0 | 121.33 |  7.79 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-1-sol-codex    |   5 |      0 | 138.2  | 13.37 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking |   5 |      0 | 182.4  | 13.3  |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking |   5 |      0 | 271.4  | 19.82 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-5-no-thinking |   6 |      0 | 182.83 | 13.24 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-5-no-thinking |   5 |      0 | 202.2  | 35.97 |

### functions

| kata                         | cell_workflow                                           | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-3-astra-codex  |   5 |      0 |  15.4  | 2.07 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-3-astra-codex  |   5 |      0 |  15.4  | 1.52 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-2-sol-codex    |   5 |      0 |  14    | 2.92 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-2-sol-codex    |   5 |      0 |  20.2  | 2.39 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-1-sol-codex    |   6 |      0 |  16.5  | 1.38 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-1-sol-codex    |   5 |      0 |  23.2  | 3.9  |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking |   5 |      0 |  17    | 3    |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking |   5 |      0 |  36    | 3.81 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-5-no-thinking |   6 |      0 |  22.17 | 2.71 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-5-no-thinking |   5 |      0 |  29.4  | 1.14 |

### avg_loc_per_function

| kata                         | cell_workflow                                           | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-3-astra-codex  |   5 |      0 |   6.39 | 0.22 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-3-astra-codex  |   5 |      0 |   5.53 | 0.6  |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-2-sol-codex    |   5 |      0 |   5.61 | 0.49 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-2-sol-codex    |   5 |      0 |   5.4  | 0.94 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-1-sol-codex    |   6 |      0 |   4.73 | 0.3  |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-1-sol-codex    |   5 |      0 |   4.48 | 0.16 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking |   5 |      0 |   5.41 | 0.48 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking |   5 |      0 |   4.26 | 0.3  |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-5-no-thinking |   6 |      0 |   4.75 | 0.51 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-5-no-thinking |   5 |      0 |   4.31 | 0.31 |

### cognitive_max

| kata                         | cell_workflow                                           | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-3-astra-codex  |   5 |      0 |   2.4  | 0.89 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-3-astra-codex  |   5 |      0 |   2.8  | 0.45 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-2-sol-codex    |   5 |      0 |   3.2  | 0.45 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-2-sol-codex    |   5 |      0 |   3.2  | 1.1  |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-1-sol-codex    |   6 |      0 |   2.33 | 0.52 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-1-sol-codex    |   5 |      0 |   2.6  | 0.55 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking |   5 |      0 |   3    | 0    |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking |   5 |      0 |   1.6  | 0.55 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-5-no-thinking |   6 |      0 |   2.33 | 0.52 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-5-no-thinking |   5 |      0 |   2    | 0    |

### cognitive_avg

| kata                         | cell_workflow                                           | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-3-astra-codex  |   5 |      0 |   1.36 | 0.22 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-3-astra-codex  |   5 |      0 |   1.4  | 0.14 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-2-sol-codex    |   5 |      0 |   1.92 | 0.15 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-2-sol-codex    |   5 |      0 |   1.53 | 0.18 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-1-sol-codex    |   6 |      0 |   1.36 | 0.1  |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-1-sol-codex    |   5 |      0 |   1.35 | 0.16 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking |   5 |      0 |   1.62 | 0.29 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking |   5 |      0 |   1.09 | 0.09 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-5-no-thinking |   6 |      0 |   1.42 | 0.2  |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-5-no-thinking |   5 |      0 |   1.29 | 0.09 |

### mccabe_max

| kata                         | cell_workflow                                           | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-3-astra-codex  |   5 |      0 |   3.6  | 0.89 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-3-astra-codex  |   5 |      0 |   4    | 0    |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-2-sol-codex    |   5 |      0 |   4    | 0    |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-2-sol-codex    |   5 |      0 |   4    | 1    |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-1-sol-codex    |   6 |      0 |   3.17 | 0.41 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-1-sol-codex    |   5 |      0 |   3.6  | 0.55 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking |   5 |      0 |   4    | 0    |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking |   5 |      0 |   2.6  | 0.55 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-5-no-thinking |   6 |      0 |   3.33 | 0.52 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-5-no-thinking |   5 |      0 |   3    | 0    |

### longest_function

| kata                         | cell_workflow                                           | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-3-astra-codex  |   5 |      0 |  13.8  | 0.45 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-3-astra-codex  |   5 |      0 |  10.2  | 1.3  |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-2-sol-codex    |   5 |      0 |  14.2  | 1.1  |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-2-sol-codex    |   5 |      0 |  14.6  | 1.52 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-1-sol-codex    |   6 |      0 |  12.83 | 0.75 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-1-sol-codex    |   5 |      0 |  15    | 2.83 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking |   5 |      0 |  13.2  | 2.28 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking |   5 |      0 |  12.4  | 2.97 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-5-no-thinking |   6 |      0 |  13    | 2.83 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-5-no-thinking |   5 |      0 |  13.6  | 3.21 |

### validation_tests

| kata                         | cell_workflow                                           | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-3-astra-codex  |   5 |      0 |  19.8  | 2.28 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-3-astra-codex  |   5 |      0 |  18.8  | 6.72 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-2-sol-codex    |   5 |      0 |  25.2  | 2.28 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-2-sol-codex    |   5 |      0 |  22.2  | 3.35 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-1-sol-codex    |   6 |      0 |  33.83 | 3.37 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-1-sol-codex    |   5 |      0 |  23    | 8.09 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking |   5 |      0 |  25    | 2.12 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking |   5 |      0 |  26    | 5    |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-5-no-thinking |   6 |      0 |  19.5  | 3.27 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-5-no-thinking |   5 |      0 |  17.6  | 2.19 |

### validation_red

| kata                         | cell_workflow                                           | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-3-astra-codex  |   5 |      0 |    0   | 0    |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-3-astra-codex  |   5 |      0 |    0   | 0    |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-2-sol-codex    |   5 |      0 |    0   | 0    |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-2-sol-codex    |   5 |      0 |    0.2 | 0.45 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-1-sol-codex    |   6 |      0 |    0   | 0    |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-1-sol-codex    |   5 |      0 |    0.2 | 0.45 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking |   5 |      0 |    0   | 0    |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking |   5 |      0 |    0   | 0    |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-5-no-thinking |   6 |      0 |    0   | 0    |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-5-no-thinking |   5 |      0 |    0.2 | 0.45 |

### red_batch_max

| kata                         | cell_workflow                                           | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-3-astra-codex  |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-3-astra-codex  |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-2-sol-codex    |   4 |      1 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-2-sol-codex    |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-1-sol-codex    |   6 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-1-sol-codex    |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-5-no-thinking |   6 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-5-no-thinking |   5 |      0 |      1 |    0 |

### cycles_closed

| kata                         | cell_workflow                                           | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-3-astra-codex  |   5 |      0 |   19.4 | 3.05 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-3-astra-codex  |   5 |      0 |   16.2 | 1.3  |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-2-sol-codex    |   5 |      0 |   14.4 | 9.04 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-2-sol-codex    |   5 |      0 |   16.8 | 1.64 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-1-sol-codex    |   6 |      0 |   18.5 | 3.27 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-1-sol-codex    |   5 |      0 |   16.6 | 3.91 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking |   5 |      0 |   28.6 | 3.44 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking |   5 |      0 |   23.8 | 2.17 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-5-no-thinking |   6 |      0 |   26   | 0.63 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-5-no-thinking |   5 |      0 |   25.6 | 3.21 |

### refactor_events

| kata                         | cell_workflow                                           | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-3-astra-codex  |   5 |      0 |  21    | 3.24 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-3-astra-codex  |   5 |      0 |  19.4  | 2.3  |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-2-sol-codex    |   5 |      0 |  14.8  | 4.15 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-2-sol-codex    |   5 |      0 |  22.4  | 1.67 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-1-sol-codex    |   6 |      0 |  17.67 | 1.21 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-1-sol-codex    |   5 |      0 |  23.2  | 4.21 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking |   5 |      0 |  15.2  | 3.56 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking |   5 |      0 |  32.4  | 2.19 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-5-no-thinking |   6 |      0 |  18.83 | 2.79 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-5-no-thinking |   5 |      0 |  24.6  | 2.79 |

### tdd_discipline

| kata                         | cell_workflow                                           | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-3-astra-codex  |   5 |      0 |   0.88 | 0.06 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-3-astra-codex  |   5 |      0 |   0.91 | 0.05 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-2-sol-codex    |   4 |      1 |   0.89 | 0.08 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-2-sol-codex    |   5 |      0 |   0.9  | 0.05 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-1-sol-codex    |   6 |      0 |   0.9  | 0.04 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-1-sol-codex    |   5 |      0 |   0.9  | 0.02 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking |   5 |      0 |   0.9  | 0.05 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking |   5 |      0 |   0.86 | 0.04 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-5-no-thinking |   6 |      0 |   0.94 | 0.03 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-5-no-thinking |   5 |      0 |   0.92 | 0.03 |

### predictions_correct_rate

| kata                         | cell_workflow                                           | cell_model           |   n |   k |   t |   null |   rate_% |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|----:|----:|----:|-------:|---------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-3-astra-codex  |   5 | 420 | 420 |      0 |    100   |    nan |  nan |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-3-astra-codex  |   5 | 362 | 362 |      0 |    100   |    nan |  nan |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-2-sol-codex    |   5 | 192 | 192 |      0 |    100   |    nan |  nan |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-2-sol-codex    |   5 | 407 | 408 |      0 |     99.8 |    nan |  nan |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-1-sol-codex    |   6 | 652 | 658 |      0 |     99.1 |    nan |  nan |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-1-sol-codex    |   5 | 414 | 418 |      0 |     99   |    nan |  nan |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking |   2 |  42 |  42 |      3 |    100   |    nan |  nan |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking |   4 | 124 | 124 |      1 |    100   |    nan |  nan |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-5-no-thinking |   1 |   6 |   6 |      5 |    100   |    nan |  nan |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-5-no-thinking |   0 | nan | nan |      5 |    nan   |    nan |  nan |

### duration_seconds

| kata                         | cell_workflow                                           | cell_model           |   n |   null |    mean |     sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|----:|-------:|--------:|-------:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-3-astra-codex  |   5 |      0 | 1154.6  | 183.86 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-3-astra-codex  |   5 |      0 | 2177.6  | 138.89 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-2-sol-codex    |   5 |      0 | 1006.4  | 263.49 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-2-sol-codex    |   5 |      0 | 2124    | 177.43 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-1-sol-codex    |   6 |      0 | 1576    | 684.05 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-1-sol-codex    |   5 |      0 | 3257.2  | 940.2  |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking |   5 |      0 | 1097.2  |  96    |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking |   5 |      0 | 2037.6  | 270.26 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-5-no-thinking |   6 |      0 | 1053.17 |  87.29 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-5-no-thinking |   5 |      0 | 2289    | 292.56 |

### total_tokens

| kata                         | cell_workflow                                           | cell_model           |   n |   null |        mean |          sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|----:|-------:|------------:|------------:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-3-astra-codex  |   5 |      0 | 5.71095e+06 | 1.11832e+06 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-3-astra-codex  |   5 |      0 | 6.54656e+06 | 1.20988e+06 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-2-sol-codex    |   5 |      0 | 2.94568e+06 | 2.5884e+06  |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-2-sol-codex    |   5 |      0 | 7.60008e+06 | 1.07958e+06 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-1-sol-codex    |   6 |      0 | 9.75865e+06 | 1.08928e+06 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-1-sol-codex    |   5 |      0 | 1.50107e+07 | 6.23848e+06 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking |   5 |      0 | 2.25958e+07 | 2.84461e+06 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking |   5 |      0 | 3.43455e+07 | 3.99348e+06 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-5-no-thinking |   6 |      0 | 2.85729e+07 | 2.26036e+06 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-5-no-thinking |   5 |      0 | 4.04497e+07 | 8.23414e+06 |

### cost_usd

| kata                         | cell_workflow                                           | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-3-astra-codex  |   5 |      0 |   6.37 | 1    |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-3-astra-codex  |   5 |      0 |  11.52 | 2.2  |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-2-sol-codex    |   5 |      0 |   0.91 | 0.56 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-2-sol-codex    |   5 |      0 |   3.01 | 0.35 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-pi                   | gpt-6-1-sol-codex    |   6 |      0 |   1.55 | 0.21 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-pi | gpt-6-1-sol-codex    |   5 |      0 |   3.67 | 1.2  |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking |   5 |      0 |   8.65 | 0.77 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking |   5 |      0 |  24.45 | 2.27 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-5-no-thinking |   6 |      0 |  11.31 | 0.69 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-5-no-thinking |   5 |      0 |  21.16 | 3.65 |
