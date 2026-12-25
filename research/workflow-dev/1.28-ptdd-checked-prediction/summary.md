# RQ-ptdd-checked-prediction — Aggregation

_Does stating each prediction on the test command (PTDD v1.3) instead of in a text block (v1.2) keep Correctness, safety net, code quality and cost at the v1.2 level on Opus 5.6?_

Generated: 2026-12-25T09:29:04Z

Cells declared: 2 · matched runs: 10 · min_replicates: 5

## Cell coverage

| kata | workflow | model | n | n_ok | status |
|---|---|---|---:|---:|---|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking | 5 | 5 | ✅ |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking | 5 | 5 | ✅ |

## Outcome pivots (per cell)

### verification_pct

| kata                         | cell_workflow                                            | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:---------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                    | opus-5-6-no-thinking |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking |   5 |      0 |      1 |    0 |

### tests_passing

| kata                         | cell_workflow                                            | cell_model           |   n |   k |   null |   rate_% |
|:-----------------------------|:---------------------------------------------------------|:---------------------|----:|----:|-------:|---------:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                    | opus-5-6-no-thinking |   5 |   5 |      0 |      100 |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking |   5 |   5 |      0 |      100 |

### tests_total

| kata                         | cell_workflow                                            | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:---------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                    | opus-5-6-no-thinking |   5 |      0 |   56.4 | 2.41 |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking |   5 |      0 |   58.2 | 2.68 |

### mutation_score

| kata                         | cell_workflow                                            | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:---------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                    | opus-5-6-no-thinking |   5 |      0 |   0.97 | 0.04 |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking |   5 |      0 |   0.97 | 0.04 |

### mutants_total

| kata                         | cell_workflow                                            | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:---------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                    | opus-5-6-no-thinking |   5 |      0 |  116.6 | 2.79 |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking |   5 |      0 |  124   | 9.67 |

### mutants_survived

| kata                         | cell_workflow                                            | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:---------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                    | opus-5-6-no-thinking |   5 |      0 |    4   | 4.24 |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking |   5 |      0 |    4.2 | 6.06 |

### code_mass

| kata                         | cell_workflow                                            | cell_model           |   n |   null |   mean |    sd |
|:-----------------------------|:---------------------------------------------------------|:---------------------|----:|-------:|-------:|------:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                    | opus-5-6-no-thinking |   5 |      0 |  586.6 | 32.65 |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking |   5 |      0 |  593.6 | 32.35 |

### smell_total

| kata                         | cell_workflow                                            | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:---------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                    | opus-5-6-no-thinking |   5 |      0 |      0 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking |   5 |      0 |      0 |    0 |

### production_loc

| kata                         | cell_workflow                                            | cell_model           |   n |   null |   mean |    sd |
|:-----------------------------|:---------------------------------------------------------|:---------------------|----:|-------:|-------:|------:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                    | opus-5-6-no-thinking |   5 |      0 |  182.4 | 13.3  |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking |   5 |      0 |  185.2 | 20.64 |

### cognitive_max

| kata                         | cell_workflow                                            | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:---------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                    | opus-5-6-no-thinking |   5 |      0 |    3   | 0    |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking |   5 |      0 |    2.4 | 0.55 |

### cognitive_avg

| kata                         | cell_workflow                                            | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:---------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                    | opus-5-6-no-thinking |   5 |      0 |   1.62 | 0.29 |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking |   5 |      0 |   1.39 | 0.14 |

### mccabe_max

| kata                         | cell_workflow                                            | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:---------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                    | opus-5-6-no-thinking |   5 |      0 |    4   | 0    |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking |   5 |      0 |    3.2 | 0.45 |

### longest_function

| kata                         | cell_workflow                                            | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:---------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                    | opus-5-6-no-thinking |   5 |      0 |   14.2 | 1.48 |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking |   5 |      0 |   12.8 | 2.59 |

### cycles_closed

| kata                         | cell_workflow                                            | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:---------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                    | opus-5-6-no-thinking |   5 |      0 |   28.6 | 3.44 |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking |   5 |      0 |   26.6 | 2.07 |

### red_batch_max

| kata                         | cell_workflow                                            | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:---------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                    | opus-5-6-no-thinking |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking |   5 |      0 |      1 |    0 |

### refactor_events

| kata                         | cell_workflow                                            | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:---------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                    | opus-5-6-no-thinking |   5 |      0 |   15.2 | 3.56 |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking |   5 |      0 |   19.2 | 4.55 |

### chain_suite_runs

| kata                         | cell_workflow                                            | cell_model           |   n |   null |   mean |    sd |
|:-----------------------------|:---------------------------------------------------------|:---------------------|----:|-------:|-------:|------:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                    | opus-5-6-no-thinking |   5 |      0 |  111.6 | 10.45 |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking |   5 |      0 |  110   |  3.74 |

### validation_tests

| kata                         | cell_workflow                                            | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:---------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                    | opus-5-6-no-thinking |   5 |      0 |   25   | 2.12 |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking |   5 |      0 |   26.4 | 3.85 |

### tdd_discipline

| kata                         | cell_workflow                                            | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:---------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                    | opus-5-6-no-thinking |   5 |      0 |   0.9  | 0.05 |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking |   5 |      0 |   0.85 | 0.02 |

### predictions_total

| kata                         | cell_workflow                                            | cell_model           |   n |   null |   mean |    sd |
|:-----------------------------|:---------------------------------------------------------|:---------------------|----:|-------:|-------:|------:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                    | opus-5-6-no-thinking |   5 |      0 |    8.4 | 17.69 |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking |   5 |      0 |    0   |  0    |

### checked_predictions_total

| kata                         | cell_workflow                                            | cell_model           |   n |   null |   mean |     sd |
|:-----------------------------|:---------------------------------------------------------|:---------------------|----:|-------:|-------:|-------:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                    | opus-5-6-no-thinking |   0 |      5 |    nan | nan    |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking |   5 |      0 |    110 |   3.74 |

### checked_predictions_missing

| kata                         | cell_workflow                                            | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:---------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                    | opus-5-6-no-thinking |   0 |      5 |    nan |  nan |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking |   5 |      0 |      0 |    0 |

### checked_predictions_correct_rate

| kata                         | cell_workflow                                            | cell_model           |   n |   null |   mean |   sd |   k |   t |   rate_% |
|:-----------------------------|:---------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|----:|----:|---------:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                    | opus-5-6-no-thinking |   0 |      5 |    nan |  nan | nan | nan |    nan   |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking |   5 |      0 |    nan |  nan | 548 | 550 |     99.6 |

### checked_failures_named_rate

| kata                         | cell_workflow                                            | cell_model           |   n |   null |   mean |   sd |   k |   t |   rate_% |
|:-----------------------------|:---------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|----:|----:|---------:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                    | opus-5-6-no-thinking |   0 |      5 |    nan |  nan | nan | nan |    nan   |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking |   5 |      0 |    nan |  nan | 131 | 159 |     82.4 |

### checked_values_correct_rate

| kata                         | cell_workflow                                            | cell_model           |   n |   null |   mean |   sd |   k |   t |   rate_% |
|:-----------------------------|:---------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|----:|----:|---------:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                    | opus-5-6-no-thinking |   0 |      5 |    nan |  nan | nan | nan |      nan |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking |   4 |      1 |    nan |  nan | 103 | 103 |      100 |

### duration_seconds

| kata                         | cell_workflow                                            | cell_model           |   n |   null |   mean |    sd |
|:-----------------------------|:---------------------------------------------------------|:---------------------|----:|-------:|-------:|------:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                    | opus-5-6-no-thinking |   5 |      0 | 1097.2 | 96    |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking |   5 |      0 |  813.6 | 37.11 |

### total_tokens

| kata                         | cell_workflow                                            | cell_model           |   n |   null |        mean |          sd |
|:-----------------------------|:---------------------------------------------------------|:---------------------|----:|-------:|------------:|------------:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                    | opus-5-6-no-thinking |   5 |      0 | 2.25958e+07 | 2.84461e+06 |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking |   5 |      0 | 1.91532e+07 | 1.44503e+06 |

### cost_usd

| kata                         | cell_workflow                                            | cell_model           |   n |   null |   mean |   sd |
|:-----------------------------|:---------------------------------------------------------|:---------------------|----:|-------:|-------:|-----:|
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                    | opus-5-6-no-thinking |   5 |      0 |   8.65 | 0.77 |
| claim-office-example-mapping | exact-ptdd-v1.3-verification-split-checked-prediction-cc | opus-5-6-no-thinking |   5 |      0 |   7.85 | 0.52 |
