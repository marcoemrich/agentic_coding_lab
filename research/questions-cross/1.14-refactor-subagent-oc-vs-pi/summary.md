# RQ-refactor-subagent-oc-vs-pi — Aggregation

_Does EXACT Coding Predictive TDD behave differently under OpenCode than under pi on GPT-6.1 Sol, and does isolating the Refactor phase in a subagent have the same effect on both harnesses?_

Generated: 2026-12-22T22:45:40Z

Cells declared: 8 · matched runs: 40 · min_replicates: 5

## Cell coverage

| kata | workflow | model | n | n_ok | status |
|---|---|---|---:|---:|---|
| claim-office-example-mapping | exact-ptdd-v1-pi | gpt-6-1-sol-codex | 5 | 5 | ✅ |
| game-of-life-example-mapping | exact-ptdd-v1-pi | gpt-6-1-sol-codex | 5 | 5 | ✅ |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex | 5 | 5 | ✅ |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex | 5 | 5 | ✅ |
| claim-office-example-mapping | exact-ptdd-v1-oc | gpt-6-1-sol-codex | 5 | 5 | ✅ |
| game-of-life-example-mapping | exact-ptdd-v1-oc | gpt-6-1-sol-codex | 5 | 5 | ✅ |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex | 5 | 5 | ✅ |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex | 5 | 5 | ✅ |

## Outcome pivots (per cell)

### verification_pct

| kata                         | cell_workflow                        | cell_model        |   n |   null |   mean |   sd |
|:-----------------------------|:-------------------------------------|:------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |      1 |    0 |
| game-of-life-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |      1 |    0 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |      1 |    0 |
| game-of-life-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |      1 |    0 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |      1 |    0 |

### tests_passing

| kata                         | cell_workflow                        | cell_model        |   n |   k |   null |   rate_% |
|:-----------------------------|:-------------------------------------|:------------------|----:|----:|-------:|---------:|
| claim-office-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |   5 |      0 |      100 |
| game-of-life-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |   5 |      0 |      100 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |   5 |      0 |      100 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |   5 |      0 |      100 |
| claim-office-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |   5 |      0 |      100 |
| game-of-life-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |   5 |      0 |      100 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |   5 |      0 |      100 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |   5 |      0 |      100 |

### code_mass

| kata                         | cell_workflow                        | cell_model        |   n |   null |   mean |    sd |
|:-----------------------------|:-------------------------------------|:------------------|----:|-------:|-------:|------:|
| claim-office-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |  561.2 | 18.05 |
| game-of-life-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |  171.4 | 10.26 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |  582   | 14.88 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |  172.2 | 17.31 |
| claim-office-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |  526.6 | 19.51 |
| game-of-life-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |  164.4 |  9.5  |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |  603.2 | 41.64 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |  143   |  6.89 |

### smell_total

| kata                         | cell_workflow                        | cell_model        |   n |   null |   mean |   sd |
|:-----------------------------|:-------------------------------------|:------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |      0 |    0 |
| game-of-life-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |      0 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |      0 |    0 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |      0 |    0 |
| claim-office-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |      0 |    0 |
| game-of-life-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |      0 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |      0 |    0 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |      0 |    0 |

### production_loc

| kata                         | cell_workflow                        | cell_model        |   n |   null |   mean |    sd |
|:-----------------------------|:-------------------------------------|:------------------|----:|-------:|-------:|------:|
| claim-office-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |  130.2 |  7.98 |
| game-of-life-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |   40.6 |  3.44 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |  150.6 |  8.76 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |   48.2 |  3.83 |
| claim-office-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |  129.8 | 10.08 |
| game-of-life-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |   36   |  2    |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |  154.8 | 19.61 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |   38.4 |  3.65 |

### cognitive_max

| kata                         | cell_workflow                        | cell_model        |   n |   null |   mean |   sd |
|:-----------------------------|:-------------------------------------|:------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |    3   | 1.41 |
| game-of-life-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |    7   | 0    |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |    2.4 | 0.55 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |    5.4 | 1.95 |
| claim-office-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |    2.6 | 0.89 |
| game-of-life-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |    5.2 | 2.68 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |    3   | 0.71 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |    6   | 0    |

### cognitive_avg

| kata                         | cell_workflow                        | cell_model        |   n |   null |   mean |   sd |
|:-----------------------------|:-------------------------------------|:------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |   1.47 | 0.32 |
| game-of-life-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |   3.4  | 0.72 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |   1.33 | 0.15 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |   2.49 | 0.59 |
| claim-office-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |   1.46 | 0.31 |
| game-of-life-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |   2.4  | 0.84 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |   1.44 | 0.07 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |   2.23 | 0.06 |

### mccabe_max

| kata                         | cell_workflow                        | cell_model        |   n |   null |   mean |   sd |
|:-----------------------------|:-------------------------------------|:------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |    3.8 | 1.1  |
| game-of-life-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |    5   | 0    |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |    3.2 | 0.45 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |    4.2 | 0.45 |
| claim-office-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |    3.6 | 0.89 |
| game-of-life-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |    4.4 | 1.34 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |    3.8 | 1.1  |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |    4   | 0    |

### avg_loc_per_function

| kata                         | cell_workflow                        | cell_model        |   n |   null |   mean |   sd |
|:-----------------------------|:-------------------------------------|:------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |   4.56 | 0.41 |
| game-of-life-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |   6    | 1.1  |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |   4.36 | 0.26 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |   5.38 | 0.69 |
| claim-office-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |   4.9  | 0.51 |
| game-of-life-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |   5.78 | 1.06 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |   4.75 | 0.57 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |   5.78 | 0.71 |

### median_loc_per_function

| kata                         | cell_workflow                        | cell_model        |   n |   null |   mean |   sd |
|:-----------------------------|:-------------------------------------|:------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |    3.5 | 0.61 |
| game-of-life-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |    5   | 2.55 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |    3.2 | 0.45 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |    4.1 | 0.74 |
| claim-office-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |    3.7 | 0.67 |
| game-of-life-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |    4.2 | 2.17 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |    3.7 | 0.84 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |    4.5 | 1.12 |

### longest_function

| kata                         | cell_workflow                        | cell_model        |   n |   null |   mean |   sd |
|:-----------------------------|:-------------------------------------|:------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |   12   | 1.87 |
| game-of-life-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |   10.6 | 1.67 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |   14.2 | 3.03 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |   10.4 | 2.19 |
| claim-office-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |   13.2 | 1.92 |
| game-of-life-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |   10.6 | 2.88 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |   11.6 | 2.61 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |   11.8 | 0.45 |

### functions

| kata                         | cell_workflow                        | cell_model        |   n |   null |   mean |   sd |
|:-----------------------------|:-------------------------------------|:------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |   18.6 | 1.95 |
| game-of-life-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |    6   | 0.71 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |   25.2 | 2.59 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |    8.8 | 1.48 |
| claim-office-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |   16   | 1.58 |
| game-of-life-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |    5.2 | 0.45 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |   24   | 2.55 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |    6.4 | 0.89 |

### tests_total

| kata                         | cell_workflow                        | cell_model        |   n |   null |   mean |    sd |
|:-----------------------------|:-------------------------------------|:------------------|----:|-------:|-------:|------:|
| claim-office-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |   48.8 |  1.1  |
| game-of-life-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |   15.2 |  0.45 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |   42.4 |  0.55 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |   13.8 |  1.1  |
| claim-office-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |   36.6 | 20.7  |
| game-of-life-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |   16.4 |  1.14 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |   44   |  8.63 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |   14.2 |  0.84 |

### test_lines

| kata                         | cell_workflow                        | cell_model        |   n |   null |   mean |    sd |
|:-----------------------------|:-------------------------------------|:------------------|----:|-------:|-------:|------:|
| claim-office-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |  148.2 | 54.73 |
| game-of-life-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |   72.4 |  5.86 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |  186.8 | 19.29 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |   69.2 |  4.21 |
| claim-office-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |  221.4 | 74.25 |
| game-of-life-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |   78.6 |  6.47 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |  242.2 | 17.43 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |   76.4 |  5.94 |

### tdd_discipline

| kata                         | cell_workflow                        | cell_model        |   n |   null |   mean |   sd |
|:-----------------------------|:-------------------------------------|:------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |   0.63 | 0.01 |
| game-of-life-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |   0.36 | 0.03 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |   0.65 | 0.06 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |   0.36 | 0.04 |
| claim-office-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |   0.62 | 0.02 |
| game-of-life-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |   0.33 | 0.02 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |   0.66 | 0.06 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |   0.35 | 0.01 |

### tdd_discipline_step

| kata                         | cell_workflow                        | cell_model        |   n |   null |   mean |   sd |
|:-----------------------------|:-------------------------------------|:------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |      1 |    0 |
| game-of-life-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |      1 |    0 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |      1 |    0 |
| game-of-life-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |      1 |    0 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |      1 |    0 |

### red_batch_max

| kata                         | cell_workflow                        | cell_model        |   n |   null |   mean |   sd |
|:-----------------------------|:-------------------------------------|:------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |      1 |    0 |
| game-of-life-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |      1 |    0 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |      1 |    0 |
| game-of-life-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |      1 |    0 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |      1 |    0 |

### refactor_events

| kata                         | cell_workflow                        | cell_model        |   n |   null |   mean |   sd |
|:-----------------------------|:-------------------------------------|:------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |   19.6 | 3.36 |
| game-of-life-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |    5.2 | 1.48 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |   31   | 5.1  |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |    8.6 | 2.3  |
| claim-office-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |   16.4 | 3.29 |
| game-of-life-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |    5.4 | 0.55 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |   28.2 | 3.7  |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |    6.8 | 1.48 |

### cycles_closed

| kata                         | cell_workflow                        | cell_model        |   n |   null |   mean |   sd |
|:-----------------------------|:-------------------------------------|:------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |   25   | 1    |
| game-of-life-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |    3.4 | 0.55 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |   22.6 | 2.88 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |    3   | 0.71 |
| claim-office-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |   23   | 3.16 |
| game-of-life-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |    3   | 0    |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |   23.2 | 2.39 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |    3   | 0    |

### chain_suite_runs

| kata                         | cell_workflow                        | cell_model        |   n |   null |   mean |    sd |
|:-----------------------------|:-------------------------------------|:------------------|----:|-------:|-------:|------:|
| claim-office-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |  123.6 | 11.87 |
| game-of-life-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |   36.6 |  0.55 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |  171   | 25.29 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |   54   |  5.87 |
| claim-office-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |   93.8 | 19.25 |
| game-of-life-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |   34.2 |  7.43 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |  146.6 | 17.85 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |   45   |  7.42 |

### predictions_correct_rate

| kata                         | cell_workflow                        | cell_model        |   n |   k |   t |   null |   rate_% |
|:-----------------------------|:-------------------------------------|:------------------|----:|----:|----:|-------:|---------:|
| claim-office-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 | 480 | 488 |      0 |     98.4 |
| game-of-life-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 | 151 | 152 |      0 |     99.3 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 | 421 | 426 |      0 |     98.8 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 | 136 | 139 |      0 |     97.8 |
| claim-office-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 | 459 | 462 |      0 |     99.4 |
| game-of-life-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 | 166 | 168 |      0 |     98.8 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 | 437 | 441 |      0 |     99.1 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 | 141 | 142 |      0 |     99.3 |

### duration_seconds

| kata                         | cell_workflow                        | cell_model        |   n |   null |   mean |     sd |
|:-----------------------------|:-------------------------------------|:------------------|----:|-------:|-------:|-------:|
| claim-office-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 | 2171.4 | 190.46 |
| game-of-life-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |  649.2 |  36.36 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 | 4683.2 | 633.13 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 | 1404.8 | 160.1  |
| claim-office-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 | 1842   | 242.46 |
| game-of-life-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |  768.4 |  85.42 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 | 4496.4 | 940.62 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 | 1423.4 | 123.87 |

### total_tokens

| kata                         | cell_workflow                        | cell_model        |   n |   null |        mean |               sd |
|:-----------------------------|:-------------------------------------|:------------------|----:|-------:|------------:|-----------------:|
| claim-office-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 | 8.97392e+06 |      3.43777e+06 |
| game-of-life-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 | 1.51481e+06 | 104257           |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 | 1.62672e+07 |      3.07539e+06 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 | 2.64734e+06 | 296154           |
| claim-office-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 | 1.34385e+07 |      2.67513e+06 |
| game-of-life-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 | 3.0827e+06  | 395891           |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 | 2.52267e+07 |      4.89143e+06 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 | 5.02416e+06 | 637228           |

### cost_usd

| kata                         | cell_workflow                        | cell_model        |   n |   null |   mean |   sd |
|:-----------------------------|:-------------------------------------|:------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |   1.47 | 0.58 |
| game-of-life-example-mapping | exact-ptdd-v1-pi                     | gpt-6-1-sol-codex |   5 |      0 |   0.39 | 0.03 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |   4.44 | 0.35 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-pi | gpt-6-1-sol-codex |   5 |      0 |   1.09 | 0.09 |
| claim-office-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |   1.97 | 0.33 |
| game-of-life-example-mapping | exact-ptdd-v1-oc                     | gpt-6-1-sol-codex |   5 |      0 |   0.63 | 0.07 |
| claim-office-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |   5.61 | 0.97 |
| game-of-life-example-mapping | exact-ptdd-v1.1-refactor-subagent-oc | gpt-6-1-sol-codex |   5 |      0 |   1.46 | 0.13 |
