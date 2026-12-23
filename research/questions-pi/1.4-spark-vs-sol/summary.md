# RQ-spark-vs-sol — Aggregation

_On the OpenAI subscription route, how does GPT-5.3 Codex Spark compare to GPT-5.6 Sol on the two native Sol workflows — does the smaller, cheaper-tier model hold correctness and code quality, or does it only look competitive because the workflow carries it?_

Generated: 2026-12-23T02:48:04Z

Cells declared: 4 · matched runs: 18 · min_replicates: 5

## Cell coverage

| kata | workflow | model | n | n_ok | status |
|---|---|---|---:|---:|---|
| sphinx-score-example-mapping | exact-sol-v1-pi | gpt-5-6-sol-codex | 5 | 5 | ✅ |
| sphinx-score-example-mapping | exact-sol-v1.1-subagent-pi | gpt-5-6-sol-codex | 5 | 5 | ✅ |
| sphinx-score-example-mapping | exact-sol-v1-pi | gpt-5-3-codex-spark | 4 | 4 | ⚠️ below min_replicates (4/5) |
| sphinx-score-example-mapping | exact-sol-v1.1-subagent-pi | gpt-5-3-codex-spark | 4 | 4 | ⚠️ below min_replicates (4/5) |

## Outcome pivots (per cell)

### verification_pct

| kata                         | cell_workflow              | cell_model          |   n |   null |   mean |   sd |
|:-----------------------------|:---------------------------|:--------------------|----:|-------:|-------:|-----:|
| sphinx-score-example-mapping | exact-sol-v1-pi            | gpt-5-6-sol-codex   |   5 |      0 |   0.99 | 0.03 |
| sphinx-score-example-mapping | exact-sol-v1.1-subagent-pi | gpt-5-6-sol-codex   |   5 |      0 |   0.96 | 0.03 |
| sphinx-score-example-mapping | exact-sol-v1-pi            | gpt-5-3-codex-spark |   4 |      0 |   0.77 | 0.06 |
| sphinx-score-example-mapping | exact-sol-v1.1-subagent-pi | gpt-5-3-codex-spark |   4 |      0 |   0.8  | 0.13 |

### tests_passing

| kata                         | cell_workflow              | cell_model          |   n |   k |   null |   rate_% |
|:-----------------------------|:---------------------------|:--------------------|----:|----:|-------:|---------:|
| sphinx-score-example-mapping | exact-sol-v1-pi            | gpt-5-6-sol-codex   |   5 |   5 |      0 |      100 |
| sphinx-score-example-mapping | exact-sol-v1.1-subagent-pi | gpt-5-6-sol-codex   |   5 |   5 |      0 |      100 |
| sphinx-score-example-mapping | exact-sol-v1-pi            | gpt-5-3-codex-spark |   4 |   4 |      0 |      100 |
| sphinx-score-example-mapping | exact-sol-v1.1-subagent-pi | gpt-5-3-codex-spark |   4 |   4 |      0 |      100 |

### cognitive_max

| kata                         | cell_workflow              | cell_model          |   n |   null |   mean |   sd |
|:-----------------------------|:---------------------------|:--------------------|----:|-------:|-------:|-----:|
| sphinx-score-example-mapping | exact-sol-v1-pi            | gpt-5-6-sol-codex   |   5 |      0 |   1.8  | 0.45 |
| sphinx-score-example-mapping | exact-sol-v1.1-subagent-pi | gpt-5-6-sol-codex   |   5 |      0 |   1.6  | 1.14 |
| sphinx-score-example-mapping | exact-sol-v1-pi            | gpt-5-3-codex-spark |   4 |      0 |   3.5  | 1.91 |
| sphinx-score-example-mapping | exact-sol-v1.1-subagent-pi | gpt-5-3-codex-spark |   4 |      0 |   3.75 | 2.99 |

### cognitive_avg

| kata                         | cell_workflow              | cell_model          |   n |   null |   mean |   sd |
|:-----------------------------|:---------------------------|:--------------------|----:|-------:|-------:|-----:|
| sphinx-score-example-mapping | exact-sol-v1-pi            | gpt-5-6-sol-codex   |   5 |      0 |   1.8  | 0.45 |
| sphinx-score-example-mapping | exact-sol-v1.1-subagent-pi | gpt-5-6-sol-codex   |   5 |      0 |   1.6  | 1.14 |
| sphinx-score-example-mapping | exact-sol-v1-pi            | gpt-5-3-codex-spark |   4 |      0 |   3.38 | 1.89 |
| sphinx-score-example-mapping | exact-sol-v1.1-subagent-pi | gpt-5-3-codex-spark |   4 |      0 |   3.17 | 3.25 |

### mccabe_max

| kata                         | cell_workflow              | cell_model          |   n |   null |   mean |   sd |
|:-----------------------------|:---------------------------|:--------------------|----:|-------:|-------:|-----:|
| sphinx-score-example-mapping | exact-sol-v1-pi            | gpt-5-6-sol-codex   |   5 |      0 |   2.8  | 0.45 |
| sphinx-score-example-mapping | exact-sol-v1.1-subagent-pi | gpt-5-6-sol-codex   |   5 |      0 |   2.6  | 1.14 |
| sphinx-score-example-mapping | exact-sol-v1-pi            | gpt-5-3-codex-spark |   4 |      0 |   4.25 | 1.89 |
| sphinx-score-example-mapping | exact-sol-v1.1-subagent-pi | gpt-5-3-codex-spark |   4 |      0 |   4.25 | 2.63 |

### longest_function

| kata                         | cell_workflow              | cell_model          |   n |   null |   mean |   sd |
|:-----------------------------|:---------------------------|:--------------------|----:|-------:|-------:|-----:|
| sphinx-score-example-mapping | exact-sol-v1-pi            | gpt-5-6-sol-codex   |   5 |      0 |  13.2  | 2.39 |
| sphinx-score-example-mapping | exact-sol-v1.1-subagent-pi | gpt-5-6-sol-codex   |   5 |      0 |  16.2  | 5.63 |
| sphinx-score-example-mapping | exact-sol-v1-pi            | gpt-5-3-codex-spark |   4 |      0 |  22.5  | 2.38 |
| sphinx-score-example-mapping | exact-sol-v1.1-subagent-pi | gpt-5-3-codex-spark |   4 |      0 |  19.25 | 7.8  |

### avg_loc_per_function

| kata                         | cell_workflow              | cell_model          |   n |   null |   mean |   sd |
|:-----------------------------|:---------------------------|:--------------------|----:|-------:|-------:|-----:|
| sphinx-score-example-mapping | exact-sol-v1-pi            | gpt-5-6-sol-codex   |   5 |      0 |  13.2  | 2.39 |
| sphinx-score-example-mapping | exact-sol-v1.1-subagent-pi | gpt-5-6-sol-codex   |   5 |      0 |  15.9  | 6.25 |
| sphinx-score-example-mapping | exact-sol-v1-pi            | gpt-5-3-codex-spark |   4 |      0 |  17.96 | 6.72 |
| sphinx-score-example-mapping | exact-sol-v1.1-subagent-pi | gpt-5-3-codex-spark |   4 |      0 |  16.88 | 8.64 |

### smell_total

| kata                         | cell_workflow              | cell_model          |   n |   null |   mean |   sd |
|:-----------------------------|:---------------------------|:--------------------|----:|-------:|-------:|-----:|
| sphinx-score-example-mapping | exact-sol-v1-pi            | gpt-5-6-sol-codex   |   5 |      0 |   0    |  0   |
| sphinx-score-example-mapping | exact-sol-v1.1-subagent-pi | gpt-5-6-sol-codex   |   5 |      0 |   0    |  0   |
| sphinx-score-example-mapping | exact-sol-v1-pi            | gpt-5-3-codex-spark |   4 |      0 |   1.25 |  2.5 |
| sphinx-score-example-mapping | exact-sol-v1.1-subagent-pi | gpt-5-3-codex-spark |   4 |      0 |   0    |  0   |

### code_mass

| kata                         | cell_workflow              | cell_model          |   n |   null |   mean |    sd |
|:-----------------------------|:---------------------------|:--------------------|----:|-------:|-------:|------:|
| sphinx-score-example-mapping | exact-sol-v1-pi            | gpt-5-6-sol-codex   |   5 |      0 |  129.2 | 11.67 |
| sphinx-score-example-mapping | exact-sol-v1.1-subagent-pi | gpt-5-6-sol-codex   |   5 |      0 |  136   | 10.02 |
| sphinx-score-example-mapping | exact-sol-v1-pi            | gpt-5-3-codex-spark |   4 |      0 |  157   | 25.39 |
| sphinx-score-example-mapping | exact-sol-v1.1-subagent-pi | gpt-5-3-codex-spark |   4 |      0 |  154.5 | 25.37 |

### predictions_correct_rate

| kata                         | cell_workflow              | cell_model          |   n |   k |   t |   null |   rate_% |
|:-----------------------------|:---------------------------|:--------------------|----:|----:|----:|-------:|---------:|
| sphinx-score-example-mapping | exact-sol-v1-pi            | gpt-5-6-sol-codex   |   5 |  68 |  68 |      0 |    100   |
| sphinx-score-example-mapping | exact-sol-v1.1-subagent-pi | gpt-5-6-sol-codex   |   5 |  76 |  76 |      0 |    100   |
| sphinx-score-example-mapping | exact-sol-v1-pi            | gpt-5-3-codex-spark |   4 |  46 |  58 |      0 |     79.3 |
| sphinx-score-example-mapping | exact-sol-v1.1-subagent-pi | gpt-5-3-codex-spark |   4 |  45 |  60 |      0 |     75   |

### duration_seconds

| kata                         | cell_workflow              | cell_model          |   n |   null |   mean |     sd |
|:-----------------------------|:---------------------------|:--------------------|----:|-------:|-------:|-------:|
| sphinx-score-example-mapping | exact-sol-v1-pi            | gpt-5-6-sol-codex   |   5 |      0 |  440.2 |  14.77 |
| sphinx-score-example-mapping | exact-sol-v1.1-subagent-pi | gpt-5-6-sol-codex   |   5 |      0 |  945.8 | 103.48 |
| sphinx-score-example-mapping | exact-sol-v1-pi            | gpt-5-3-codex-spark |   4 |      0 |  312   | 109.16 |
| sphinx-score-example-mapping | exact-sol-v1.1-subagent-pi | gpt-5-3-codex-spark |   4 |      0 |  654   | 236.5  |

### total_tokens

| kata                         | cell_workflow              | cell_model          |   n |   null |        mean |               sd |
|:-----------------------------|:---------------------------|:--------------------|----:|-------:|------------:|-----------------:|
| sphinx-score-example-mapping | exact-sol-v1-pi            | gpt-5-6-sol-codex   |   5 |      0 | 1.57168e+06 | 200749           |
| sphinx-score-example-mapping | exact-sol-v1.1-subagent-pi | gpt-5-6-sol-codex   |   5 |      0 | 2.47616e+06 | 752930           |
| sphinx-score-example-mapping | exact-sol-v1-pi            | gpt-5-3-codex-spark |   4 |      0 | 4.25795e+06 |      3.24953e+06 |
| sphinx-score-example-mapping | exact-sol-v1.1-subagent-pi | gpt-5-3-codex-spark |   4 |      0 | 7.09677e+06 |      3.81128e+06 |
