# RQ-oneshot-models — Aggregation

_How do the current commercial and open-weight coding models differ in correctness and code quality on claim-office when they are given no workflow at all — one prompt, no TDD, no phase structure — each model reached over its own native route?_

Generated: 2026-11-13T17:03:16Z

Cells declared: 11 · matched runs: 50 · min_replicates: 5

## Cell coverage

| kata | workflow | model | n | n_ok | status |
|---|---|---|---:|---:|---|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking | 5 | 5 | ✅ |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking | 5 | 5 | ✅ |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking | 5 | 5 | ✅ |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex | 0 | 0 | ❌ no runs |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon | 5 | 5 | ✅ |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference | 5 | 5 | ✅ |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3 | 5 | 5 | ✅ |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash | 5 | 5 | ✅ |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3 | 5 | 5 | ✅ |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8 | 5 | 5 | ✅ |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next | 5 | 4 | ⚠️ below min_replicates (4/5) |

## Outcome pivots (per cell)

### verification_pct

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |     sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |   0.27 |   0    |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |   0.24 |   0.04 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |   0.31 |   0.04 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   0 |      0 | nan    | nan    |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |   0.29 |   0.04 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |   0.28 |   0.03 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |   0.27 |   0    |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |   1    |   0    |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |   0.57 |   0.39 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   5 |      0 |   0.41 |   0.33 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   4 |      0 |   0.27 |   0    |

### verification_passed

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |     sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |    4   |   0    |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |    3.6 |   0.55 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |    4.6 |   0.55 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   0 |      0 |  nan   | nan    |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |    4.4 |   0.55 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |    4.2 |   0.45 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |    4   |   0    |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |   15   |   0    |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |    8.6 |   5.86 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   5 |      0 |    6.2 |   4.92 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   4 |      0 |    4   |   0    |

### verification_total

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |   sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-----:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |     15 |    0 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |     15 |    0 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |     15 |    0 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   0 |      0 |    nan |  nan |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |     15 |    0 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |     15 |    0 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |     15 |    0 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |     15 |    0 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |     15 |    0 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   5 |      0 |     15 |    0 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   4 |      0 |     15 |    0 |

### tests_passing

| kata               | cell_workflow          | cell_model             |   n |   k |   null |   rate_% |   mean |   sd |
|:-------------------|:-----------------------|:-----------------------|----:|----:|-------:|---------:|-------:|-----:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |   5 |      0 |      100 |    nan |  nan |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |   5 |      0 |      100 |    nan |  nan |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |   5 |      0 |      100 |    nan |  nan |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   0 | nan |      0 |      nan |    nan |  nan |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |   5 |      0 |      100 |    nan |  nan |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |   5 |      0 |      100 |    nan |  nan |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |   5 |      0 |      100 |    nan |  nan |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |   5 |      0 |      100 |    nan |  nan |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |   5 |      0 |      100 |    nan |  nan |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   5 |   5 |      0 |      100 |    nan |  nan |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   4 |   4 |      0 |      100 |    nan |  nan |

### production_loc

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |     sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 | 385.8  |  42.07 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 | 161.8  |  19.92 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 | 111.8  |   7.98 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   0 |      0 | nan    | nan    |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 | 278.6  |  28.48 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 | 230    |  16.58 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 | 217.4  |  16.86 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 | 311.2  |  73.92 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 | 446.2  | 168.89 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   5 |      0 | 265.4  |  40.1  |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   4 |      0 | 273.75 |  62    |

### code_mass

| kata               | cell_workflow          | cell_model             |   n |   null |    mean |     sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|--------:|-------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 | 1103.2  | 115.09 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |  619    |  34.53 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |  474    |  37.17 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   0 |      0 |  nan    | nan    |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |  817.2  |  83.72 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |  773    |  62.12 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |  776    |  98.72 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |  885.8  | 151.63 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 | 1108.2  | 189.11 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   5 |      0 |  823.6  |  83.57 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   4 |      0 |  897.25 | 157.97 |

### smell_total

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |     sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |    0   |   0    |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |    0   |   0    |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |   18.2 |   3.49 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   0 |      0 |  nan   | nan    |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |    0   |   0    |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |    0.4 |   0.89 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |    0.4 |   0.89 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |    0   |   0    |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |    0   |   0    |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   5 |      0 |    1.6 |   2.3  |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   4 |      0 |    0   |   0    |

### cognitive_max

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |     sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |   3    |   1    |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |   5.6  |   0.55 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |   8.4  |   2.61 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   0 |      0 | nan    | nan    |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |   6.6  |   0.89 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |   5.2  |   0.84 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |   8    |   2.35 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |   3.8  |   0.84 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |   5.8  |   2.39 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   5 |      0 |   8.6  |   3.05 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   4 |      0 |   7.25 |   0.96 |

### cognitive_avg

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |     sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |   1.45 |   0.13 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |   2.95 |   0.18 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |   3.87 |   1.29 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   0 |      0 | nan    | nan    |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |   2.6  |   0.5  |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |   3.03 |   0.65 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |   3.31 |   0.74 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |   1.77 |   0.45 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |   2.25 |   0.7  |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   5 |      0 |   2.96 |   0.61 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   4 |      0 |   2.55 |   0.12 |

### mccabe_max

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |     sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |    4.6 |   0.55 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |    6   |   0.71 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |    8   |   2.55 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   0 |      0 |  nan   | nan    |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |    5.4 |   0.55 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |    6.4 |   1.52 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |    7.4 |   1.67 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |    4   |   0    |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |    6.4 |   1.52 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   5 |      0 |    7   |   2    |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   4 |      0 |    5.5 |   0.58 |

### longest_function

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |     sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |   12.4 |   2.88 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |   20.6 |   3.36 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |   25.4 |   6.35 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   0 |      0 |  nan   | nan    |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |   23.6 |   1.67 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |   25.6 |   2.7  |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |   28.6 |   5.18 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |   17.8 |   3.96 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |   29.6 |   5.03 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   5 |      0 |   32.4 |  16.23 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   4 |      0 |   24   |   4.97 |

### unit_count

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |     sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |  36.4  |   7.23 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |  11.6  |   1.52 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |   7.4  |   1.82 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   0 |      0 | nan    | nan    |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |  15.8  |   2.77 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |  11.6  |   2.19 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |  15.2  |   4.02 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |  27.8  |  12.66 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |  22.6  |   6.35 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   5 |      0 |  13.2  |   5.36 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   4 |      0 |  16.25 |   2.99 |

### unit_size_max

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |     sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |   12.4 |   2.88 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |   20.6 |   3.36 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |   25.4 |   6.35 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   0 |      0 |  nan   | nan    |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |   23.6 |   1.67 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |   25.6 |   2.7  |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |   28.6 |   5.18 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |   17.8 |   3.96 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |   29.6 |   5.03 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   5 |      0 |   32.4 |  16.23 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   4 |      0 |   24   |   4.97 |

### unit_size_avg

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |     sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |   5.91 |   0.72 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |   6.82 |   0.85 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |   9.99 |   2.59 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   0 |      0 | nan    | nan    |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |   9.48 |   1.41 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |   9.75 |   1.9  |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |   7.94 |   1.14 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |   5.91 |   1.31 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |   9.18 |   1.94 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   5 |      0 |  10.06 |   2.61 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   4 |      0 |   7.57 |   1.3  |

### unit_size_median

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |     sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |   5.6  |   1.29 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |   4.2  |   0.91 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |   6    |   2.21 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   0 |      0 | nan    | nan    |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |   7.8  |   2.51 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |   7.3  |   1.99 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |   4.6  |   1.82 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |   4.4  |   1.82 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |   5.8  |   1.64 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   5 |      0 |   7.9  |   2.04 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   4 |      0 |   5.62 |   1.8  |

### tests_total

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |     sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |   67.4 |  12.52 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |   14.2 |   3.11 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |    4.2 |   1.1  |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   0 |      0 |  nan   | nan    |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |   11.8 |   3.56 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |   30.4 |   6.27 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |   34.2 |   8.76 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |   42.6 |  15.06 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |   38.2 |   7.89 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   5 |      0 |   37.4 |  11.33 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   4 |      0 |   44   |  13.11 |

### test_lines

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |     sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 | 626.6  | 100.52 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |  95.8  |  17.85 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |  40.6  |   9.91 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   0 |      0 | nan    | nan    |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 | 294.6  |  64.14 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 | 309.2  |  80.61 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 | 438    | 195.05 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 | 587.4  | 217.77 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 | 392.2  |  67.03 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   5 |      0 | 461.8  | 142.6  |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   4 |      0 | 468.25 | 124.07 |

### mutation_score

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |     sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |   0.97 |   0.01 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |   0.9  |   0.02 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |   0.74 |   0.11 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   0 |      0 | nan    | nan    |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |   0.85 |   0.04 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |   0.9  |   0.04 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |   0.92 |   0.03 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |   0.89 |   0.07 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |   0.82 |   0.08 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   5 |      0 |   0.87 |   0.04 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   4 |      0 |   0.92 |   0.02 |

### mutants_total

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |     sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |  264.2 |  20.05 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |  120.2 |  11.63 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |  108   |   9.87 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   0 |      0 |  nan   | nan    |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |  151   |  13.27 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |  129   |  18.75 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |  138.4 |  14.77 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |  168.8 |  60.62 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |  303.4 | 201.12 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   5 |      0 |  149.6 |  18.31 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   4 |      0 |  144   |  17.57 |

### mutants_survived

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |     sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |    8.6 |   3.29 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |   12.6 |   3.29 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |   29   |  14.71 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   0 |      0 |  nan   | nan    |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |   22.4 |   7.89 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |   12.6 |   6.02 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |   10.4 |   4.34 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |   20.2 |  16.83 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |   53   |  31.48 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   5 |      0 |   19.4 |   6.88 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   4 |      0 |   12   |   3.46 |

### mutants_no_coverage

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |     sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |    0   |   0    |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |    1   |   0    |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |    6.4 |   4.16 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   0 |      0 |  nan   | nan    |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |    4   |   2.35 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |    4.6 |   3.21 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |    2.8 |   1.3  |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |    1.8 |   2.95 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |   11.8 |  12.6  |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   5 |      0 |    7   |   5.2  |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   4 |      0 |    4.5 |   3.11 |

### duration_seconds

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |     sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |  367.2 |  43.22 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |   88.2 |  11.76 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |   39.2 |   5.4  |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   0 |      0 |  nan   | nan    |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |  226.4 |  80.87 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |  222.4 |  60.6  |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |  290.8 | 108.74 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |  600.4 | 282.14 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |  394.2 | 160.79 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   5 |      0 |  184.8 |  82.64 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   4 |      0 | 1206.5 | 329.63 |

### total_tokens

| kata               | cell_workflow          | cell_model             |   n |   null |             mean |               sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-----------------:|-----------------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |      2.12057e+06 | 441480           |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 | 441155           |  68034.2         |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 | 269930           |  64516.8         |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   0 |      0 |    nan           |    nan           |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 | 181599           |  55843.1         |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 | 331843           | 200509           |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 | 546988           | 345506           |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |      2.19945e+06 |      1.01372e+06 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |      2.06484e+06 | 965722           |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   5 |      0 | 689231           | 546399           |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   4 |      0 |      1.49202e+06 | 960809           |

### cost_usd

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |     sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |  11.64 |   6.88 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |   0.66 |   0.04 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |   0.25 |   0.07 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   0 |      0 | nan    | nan    |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |   0.2  |   0.04 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |   0.42 |   0.18 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |   0.26 |   0.14 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |   0.27 |   0.1  |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |   0.28 |   0.12 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   5 |      0 |   0.59 |   0.42 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   4 |      0 |   0.1  |   0.05 |
