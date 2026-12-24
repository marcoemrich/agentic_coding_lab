# RQ-tdd-vs-vibe-opus56 — Aggregation

_What does TDD add to code quality over working without TDD (one-shot and iterative prompting) on Claim Office with Opus 5.6, when every arm gets an unambiguous specification?_

Generated: 2026-12-24T01:16:42Z

Cells declared: 8 · matched runs: 40 · min_replicates: 5

## Cell coverage

| kata | workflow | model | harness | n | n_ok | status |
|---|---|---|---|---:|---:|---|
| claim-office-detailed-spec | baseline-oneshot-v1-cc | opus-5-6-no-thinking | 2.1.355 | 5 | 5 | ✅ |
| claim-office-detailed-spec | baseline-iterative-v1-cc | opus-5-6-no-thinking | 2.1.355 | 5 | 5 | ✅ |
| claim-office-detailed-spec | baseline-inline-tdd-v1-cc | opus-5-6-no-thinking | 2.1.355 | 5 | 5 | ✅ |
| claim-office-example-mapping | baseline-inline-tdd-v1-cc | opus-5-6-no-thinking | 2.1.355 | 5 | 5 | ✅ |
| claim-office-detailed-spec | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking | 2.1.355 | 5 | 5 | ✅ |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc | opus-5-6-no-thinking | 2.1.355 | 5 | 5 | ✅ |
| claim-office-detailed-spec | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355 | 5 | 5 | ✅ |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355 | 5 | 5 | ✅ |

## Outcome pivots (per cell)

### smell_total

| kata                         | cell_workflow                                           | cell_model           | cell_harness   |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|:---------------|----:|-------:|-------:|-----:|
| claim-office-detailed-spec   | baseline-oneshot-v1-cc                                  | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |      0 |    0 |
| claim-office-detailed-spec   | baseline-iterative-v1-cc                                | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |      0 |    0 |
| claim-office-detailed-spec   | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |      0 |    0 |
| claim-office-example-mapping | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |      0 |    0 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |      0 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |      0 |    0 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |      0 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |      0 |    0 |

### cognitive_max

| kata                         | cell_workflow                                           | cell_model           | cell_harness   |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|:---------------|----:|-------:|-------:|-----:|
| claim-office-detailed-spec   | baseline-oneshot-v1-cc                                  | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    5.4 | 1.34 |
| claim-office-detailed-spec   | baseline-iterative-v1-cc                                | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    2.8 | 0.45 |
| claim-office-detailed-spec   | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    3.4 | 1.67 |
| claim-office-example-mapping | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    3.2 | 1.3  |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    2.8 | 0.45 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    3   | 0    |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    1.6 | 0.55 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    1.6 | 0.55 |

### cognitive_avg

| kata                         | cell_workflow                                           | cell_model           | cell_harness   |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|:---------------|----:|-------:|-------:|-----:|
| claim-office-detailed-spec   | baseline-oneshot-v1-cc                                  | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   1.78 | 0.2  |
| claim-office-detailed-spec   | baseline-iterative-v1-cc                                | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   1.53 | 0.05 |
| claim-office-detailed-spec   | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   1.64 | 0.36 |
| claim-office-example-mapping | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   1.63 | 0.22 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   1.68 | 0.32 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   1.62 | 0.29 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   1.11 | 0.11 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   1.09 | 0.09 |

### mccabe_max

| kata                         | cell_workflow                                           | cell_model           | cell_harness   |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|:---------------|----:|-------:|-------:|-----:|
| claim-office-detailed-spec   | baseline-oneshot-v1-cc                                  | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    5.8 | 0.45 |
| claim-office-detailed-spec   | baseline-iterative-v1-cc                                | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    4.2 | 0.45 |
| claim-office-detailed-spec   | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    5.2 | 0.45 |
| claim-office-example-mapping | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    5   | 0    |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    3.8 | 0.45 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    4   | 0    |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    3   | 1.22 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    2.6 | 0.55 |

### longest_function

| kata                         | cell_workflow                                           | cell_model           | cell_harness   |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|:---------------|----:|-------:|-------:|-----:|
| claim-office-detailed-spec   | baseline-oneshot-v1-cc                                  | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   17.6 | 2.07 |
| claim-office-detailed-spec   | baseline-iterative-v1-cc                                | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   20.4 | 3.29 |
| claim-office-detailed-spec   | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   27.4 | 5.94 |
| claim-office-example-mapping | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   21.2 | 5.36 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   12.6 | 1.67 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   14.2 | 1.48 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   12.6 | 2.3  |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   12.8 | 2.86 |

### avg_loc_per_function

| kata                         | cell_workflow                                           | cell_model           | cell_harness   |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|:---------------|----:|-------:|-------:|-----:|
| claim-office-detailed-spec   | baseline-oneshot-v1-cc                                  | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   7.53 | 0.31 |
| claim-office-detailed-spec   | baseline-iterative-v1-cc                                | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   6.89 | 0.6  |
| claim-office-detailed-spec   | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   8.06 | 0.93 |
| claim-office-example-mapping | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   6.85 | 0.65 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   5.2  | 0.47 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   5.89 | 0.75 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   4.67 | 0.35 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   4.52 | 0.26 |

### code_mass

| kata                         | cell_workflow                                           | cell_model           | cell_harness   |   n |   null |   mean |     sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|:---------------|----:|-------:|-------:|-------:|
| claim-office-detailed-spec   | baseline-oneshot-v1-cc                                  | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |  806   |  38.54 |
| claim-office-detailed-spec   | baseline-iterative-v1-cc                                | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |  852   |  33.12 |
| claim-office-detailed-spec   | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |  623   |  91.01 |
| claim-office-example-mapping | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |  696.2 | 111.86 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |  609   |   9.72 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |  586.6 |  32.65 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |  705.8 |  23.67 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |  681.6 |  41.66 |

### production_loc

| kata                         | cell_workflow                                           | cell_model           | cell_harness   |   n |   null |   mean |    sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|:---------------|----:|-------:|-------:|------:|
| claim-office-detailed-spec   | baseline-oneshot-v1-cc                                  | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |  248.6 | 25.12 |
| claim-office-detailed-spec   | baseline-iterative-v1-cc                                | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |  267.2 | 21.53 |
| claim-office-detailed-spec   | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |  186   | 26.8  |
| claim-office-example-mapping | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |  198.8 | 31.78 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |  187.6 |  9.71 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |  182.4 | 13.3  |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |  274.6 | 19.11 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |  271.4 | 19.82 |

### functions

| kata                         | cell_workflow                                           | cell_model           | cell_harness   |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|:---------------|----:|-------:|-------:|-----:|
| claim-office-detailed-spec   | baseline-oneshot-v1-cc                                  | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   22.4 | 2.61 |
| claim-office-detailed-spec   | baseline-iterative-v1-cc                                | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   25.4 | 1.52 |
| claim-office-detailed-spec   | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   15.4 | 3.51 |
| claim-office-example-mapping | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   18.6 | 5.03 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   17.8 | 2.59 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   16.8 | 2.59 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   34   | 4.06 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   35.6 | 4.04 |

### verification_pct

| kata                         | cell_workflow                                           | cell_model           | cell_harness   |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|:---------------|----:|-------:|-------:|-----:|
| claim-office-detailed-spec   | baseline-oneshot-v1-cc                                  | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |      1 |    0 |
| claim-office-detailed-spec   | baseline-iterative-v1-cc                                | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |      1 |    0 |
| claim-office-detailed-spec   | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |      1 |    0 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |      1 |    0 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |      1 |    0 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |      1 |    0 |

### tests_passing

| kata                         | cell_workflow                                           | cell_model           | cell_harness   |   n |   k |   null |   rate_% |
|:-----------------------------|:--------------------------------------------------------|:---------------------|:---------------|----:|----:|-------:|---------:|
| claim-office-detailed-spec   | baseline-oneshot-v1-cc                                  | opus-5-6-no-thinking | 2.1.355        |   5 |   5 |      0 |      100 |
| claim-office-detailed-spec   | baseline-iterative-v1-cc                                | opus-5-6-no-thinking | 2.1.355        |   5 |   5 |      0 |      100 |
| claim-office-detailed-spec   | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |   5 |      0 |      100 |
| claim-office-example-mapping | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |   5 |      0 |      100 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |   5 |      0 |      100 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |   5 |      0 |      100 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |   5 |      0 |      100 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |   5 |      0 |      100 |

### tests_total

| kata                         | cell_workflow                                           | cell_model           | cell_harness   |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|:---------------|----:|-------:|-------:|-----:|
| claim-office-detailed-spec   | baseline-oneshot-v1-cc                                  | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    9.6 | 2.19 |
| claim-office-detailed-spec   | baseline-iterative-v1-cc                                | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   15.8 | 2.77 |
| claim-office-detailed-spec   | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   22.2 | 5.07 |
| claim-office-example-mapping | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   29   | 3.16 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   57.8 | 2.28 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   56.4 | 2.41 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   62.8 | 2.39 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   53.4 | 6.02 |

### chain_suite_runs

| kata                         | cell_workflow                                           | cell_model           | cell_harness   |   n |   null |   mean |    sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|:---------------|----:|-------:|-------:|------:|
| claim-office-detailed-spec   | baseline-oneshot-v1-cc                                  | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    1.4 |  0.55 |
| claim-office-detailed-spec   | baseline-iterative-v1-cc                                | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    1.4 |  0.89 |
| claim-office-detailed-spec   | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   12   |  1.87 |
| claim-office-example-mapping | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    9.2 |  1.3  |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |  109.8 |  5.36 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |  111.6 | 10.45 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |  163   | 16.14 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |  153.8 | 16.66 |

### cycles_closed

| kata                         | cell_workflow                                           | cell_model           | cell_harness   |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|:---------------|----:|-------:|-------:|-----:|
| claim-office-detailed-spec   | baseline-oneshot-v1-cc                                  | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    0   | 0    |
| claim-office-detailed-spec   | baseline-iterative-v1-cc                                | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    0   | 0    |
| claim-office-detailed-spec   | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    5.8 | 1.1  |
| claim-office-example-mapping | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    4.2 | 0.45 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   26.6 | 1.52 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   28.6 | 3.44 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   24.6 | 5.68 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   23.8 | 2.17 |

### red_batch_max

| kata                         | cell_workflow                                           | cell_model           | cell_harness   |   n |   null |   mean |     sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|:---------------|----:|-------:|-------:|-------:|
| claim-office-detailed-spec   | baseline-oneshot-v1-cc                                  | opus-5-6-no-thinking | 2.1.355        |   0 |      5 |  nan   | nan    |
| claim-office-detailed-spec   | baseline-iterative-v1-cc                                | opus-5-6-no-thinking | 2.1.355        |   0 |      5 |  nan   | nan    |
| claim-office-detailed-spec   | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   12.8 |   4.49 |
| claim-office-example-mapping | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   15   |   2.55 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    1   |   0    |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    1   |   0    |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    1   |   0    |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    1   |   0    |

### refactor_events

| kata                         | cell_workflow                                           | cell_model           | cell_harness   |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|:---------------|----:|-------:|-------:|-----:|
| claim-office-detailed-spec   | baseline-oneshot-v1-cc                                  | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    0   | 0    |
| claim-office-detailed-spec   | baseline-iterative-v1-cc                                | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    0   | 0    |
| claim-office-detailed-spec   | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    0   | 0    |
| claim-office-example-mapping | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |    0.4 | 0.55 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   18   | 4.06 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   15.2 | 3.56 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   36.4 | 7.3  |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   32.4 | 2.19 |

### duration_seconds

| kata                         | cell_workflow                                           | cell_model           | cell_harness   |   n |   null |   mean |     sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|:---------------|----:|-------:|-------:|-------:|
| claim-office-detailed-spec   | baseline-oneshot-v1-cc                                  | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   98.2 |   7.46 |
| claim-office-detailed-spec   | baseline-iterative-v1-cc                                | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   93.6 |  16.1  |
| claim-office-detailed-spec   | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |  113.8 |  10.13 |
| claim-office-example-mapping | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |  104.4 |  15.11 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |  993   | 168.46 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 | 1097.2 |  96    |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 | 1828.8 | 300.36 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 | 2037.6 | 270.26 |

### total_tokens

| kata                         | cell_workflow                                           | cell_model           | cell_harness   |   n |   null |             mean |               sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|:---------------|----:|-------:|-----------------:|-----------------:|
| claim-office-detailed-spec   | baseline-oneshot-v1-cc                                  | opus-5-6-no-thinking | 2.1.355        |   5 |      0 | 385815           |  71484.4         |
| claim-office-detailed-spec   | baseline-iterative-v1-cc                                | opus-5-6-no-thinking | 2.1.355        |   5 |      0 | 430232           | 113739           |
| claim-office-detailed-spec   | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 | 771174           | 154600           |
| claim-office-example-mapping | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 | 598245           |  84186.9         |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |      2.08591e+07 |      3.74785e+06 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |      2.25958e+07 |      2.84461e+06 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |      3.26574e+07 |      8.01201e+06 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |      3.43455e+07 |      3.99348e+06 |

### cost_usd

| kata                         | cell_workflow                                           | cell_model           | cell_harness   |   n |   null |   mean |   sd |
|:-----------------------------|:--------------------------------------------------------|:---------------------|:---------------|----:|-------:|-------:|-----:|
| claim-office-detailed-spec   | baseline-oneshot-v1-cc                                  | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   0.82 | 0.07 |
| claim-office-detailed-spec   | baseline-iterative-v1-cc                                | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   0.9  | 0.07 |
| claim-office-detailed-spec   | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   1.19 | 0.13 |
| claim-office-example-mapping | baseline-inline-tdd-v1-cc                               | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   1.45 | 0.31 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   7.81 | 0.68 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-cc                   | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |   8.65 | 0.77 |
| claim-office-detailed-spec   | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |  24.23 | 4.06 |
| claim-office-example-mapping | exact-ptdd-v1.2-verification-split-refactor-subagent-cc | opus-5-6-no-thinking | 2.1.355        |   5 |      0 |  24.45 | 2.27 |
