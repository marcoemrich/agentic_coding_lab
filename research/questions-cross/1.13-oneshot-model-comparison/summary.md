# RQ-oneshot-models — Aggregation

_How do the current commercial and open-weight coding models differ in correctness and code quality on claim-office when they are given no workflow at all — one prompt, no TDD, no phase structure — each model reached over its own native route?_

Generated: 2026-12-25T03:49:16Z

Cells declared: 12 · matched runs: 64 · min_replicates: 5

## Cell coverage

| kata | workflow | model | n | n_ok | status |
|---|---|---|---:|---:|---|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking | 5 | 5 | ✅ |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking | 5 | 5 | ✅ |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking | 5 | 5 | ✅ |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-6-no-thinking | 5 | 5 | ✅ |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex | 8 | 5 | ✅ |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon | 5 | 5 | ✅ |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference | 5 | 5 | ✅ |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3 | 5 | 5 | ✅ |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash | 5 | 5 | ✅ |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3 | 5 | 5 | ✅ |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8 | 5 | 4 | ⚠️ below min_replicates (4/5) |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next | 6 | 5 | ✅ |

## Outcome pivots (per cell)

### verification_pct

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |   sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-----:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |   0.27 | 0    |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |   0.24 | 0.04 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |   0.31 | 0.04 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-6-no-thinking |   5 |      0 |   0.33 | 0    |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   5 |      0 |   0.27 | 0    |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |   0.29 | 0.04 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |   0.28 | 0.03 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |   0.27 | 0    |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |   0.27 | 0    |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |   0.28 | 0.03 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   4 |      0 |   0.27 | 0    |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   5 |      0 |   0.27 | 0    |

### verification_passed

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |   sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-----:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |    4   | 0    |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |    3.6 | 0.55 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |    4.6 | 0.55 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-6-no-thinking |   5 |      0 |    5   | 0    |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   5 |      0 |    4   | 0    |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |    4.4 | 0.55 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |    4.2 | 0.45 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |    4   | 0    |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |    4   | 0    |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |    4.2 | 0.45 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   4 |      0 |    4   | 0    |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   5 |      0 |    4   | 0    |

### verification_total

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |   sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-----:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |     15 |    0 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |     15 |    0 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |     15 |    0 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-6-no-thinking |   5 |      0 |     15 |    0 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   5 |      0 |     15 |    0 |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |     15 |    0 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |     15 |    0 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |     15 |    0 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |     15 |    0 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |     15 |    0 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   4 |      0 |     15 |    0 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   5 |      0 |     15 |    0 |

### tests_passing

| kata               | cell_workflow          | cell_model             |   n |   k |   null |   rate_% |
|:-------------------|:-----------------------|:-----------------------|----:|----:|-------:|---------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |   5 |      0 |      100 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |   5 |      0 |      100 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |   5 |      0 |      100 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-6-no-thinking |   5 |   5 |      0 |      100 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   5 |   5 |      0 |      100 |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |   5 |      0 |      100 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |   5 |      0 |      100 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |   5 |      0 |      100 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |   5 |      0 |      100 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |   5 |      0 |      100 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   4 |   4 |      0 |      100 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   5 |   5 |      0 |      100 |

### production_loc

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |    sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 | 385.8  | 42.07 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 | 161.8  | 19.92 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 | 111.8  |  7.98 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-6-no-thinking |   5 |      0 | 162.8  | 13.97 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   5 |      0 | 115    |  3.24 |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 | 278.6  | 28.48 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 | 230    | 16.58 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 | 217.4  | 16.86 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 | 256.4  | 17.54 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 | 323.4  | 62.25 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   4 |      0 | 275.75 | 37.81 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   5 |      0 | 282.4  | 57.07 |

### code_mass

| kata               | cell_workflow          | cell_model             |   n |   null |    mean |     sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|--------:|-------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 | 1103.2  | 115.09 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |  619    |  34.53 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |  474    |  37.17 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-6-no-thinking |   5 |      0 |  613.4  |  28.52 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   5 |      0 |  517    |  17.56 |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |  817.2  |  83.72 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |  773    |  62.12 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |  776    |  98.72 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |  731    |  68.87 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |  966.2  | 229.33 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   4 |      0 |  855.25 |  51.32 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   5 |      0 |  864.6  | 155.07 |

### smell_total

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |   sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-----:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |    0   | 0    |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |    0   | 0    |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |   18.2 | 3.49 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-6-no-thinking |   5 |      0 |    0   | 0    |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   5 |      0 |    0   | 0    |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |    0   | 0    |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |    0.4 | 0.89 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |    0.4 | 0.89 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |    7.4 | 6.84 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |    0   | 0    |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   4 |      0 |    2   | 2.45 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   5 |      0 |    0   | 0    |

### cognitive_max

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |   sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-----:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |    3   | 1    |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |    5.6 | 0.55 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |    8.4 | 2.61 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-6-no-thinking |   5 |      0 |    4.8 | 1.1  |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   5 |      0 |    6.2 | 1.64 |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |    6.6 | 0.89 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |    5.2 | 0.84 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |    8   | 2.35 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |    7.6 | 4.72 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |    5   | 1.58 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   4 |      0 |    9.5 | 2.65 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   5 |      0 |    7   | 1    |

### cognitive_avg

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |   sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-----:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |   1.45 | 0.13 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |   2.95 | 0.18 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |   3.87 | 1.29 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-6-no-thinking |   5 |      0 |   2.39 | 0.41 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   5 |      0 |   2.96 | 0.51 |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |   2.6  | 0.5  |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |   3.03 | 0.65 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |   3.31 | 0.74 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |   2.49 | 0.68 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |   1.94 | 0.36 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   4 |      0 |   3.12 | 0.59 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   5 |      0 |   2.4  | 0.36 |

### mccabe_max

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |   sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-----:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |   4.6  | 0.55 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |   6    | 0.71 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |   8    | 2.55 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-6-no-thinking |   5 |      0 |   4.6  | 0.55 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   5 |      0 |   6.4  | 1.52 |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |   5.4  | 0.55 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |   6.4  | 1.52 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |   7.4  | 1.67 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |   5.8  | 0.84 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |   5.2  | 0.45 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   4 |      0 |   7.75 | 1.26 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   5 |      0 |   5.4  | 0.55 |

### longest_function

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |    sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |  12.6  |  2.7  |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |  20.6  |  3.36 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |  25.4  |  6.35 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-6-no-thinking |   5 |      0 |  17.6  |  2.61 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   5 |      0 |  19.4  |  1.82 |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |  23.6  |  1.67 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |  25.6  |  2.7  |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |  28.6  |  5.18 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |  26    |  9.03 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |  27.6  |  6.11 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   4 |      0 |  40.25 | 12.18 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   5 |      0 |  22.4  |  5.59 |

### unit_count

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |   sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-----:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |   43.8 | 5.93 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |   14.6 | 0.55 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |    7.4 | 1.82 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-6-no-thinking |   5 |      0 |   11.2 | 1.1  |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   5 |      0 |    8.2 | 1.3  |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |   14.6 | 2.7  |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |   13.2 | 2.28 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |   15.6 | 3.78 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |   17.4 | 6.02 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |   22.2 | 5.07 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   4 |      0 |   15   | 4.97 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   5 |      0 |   17.2 | 3.83 |

### unit_size_max

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |    sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |  12.6  |  2.7  |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |  20.6  |  3.36 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |  25.4  |  6.35 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-6-no-thinking |   5 |      0 |  17.6  |  2.61 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   5 |      0 |  19.4  |  1.82 |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |  23.6  |  1.67 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |  25.6  |  2.7  |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |  28.6  |  5.18 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |  26    |  9.03 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |  27.6  |  6.11 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   4 |      0 |  40.25 | 12.18 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   5 |      0 |  22.4  |  5.59 |

### unit_size_avg

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |   sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-----:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |   5.83 | 0.67 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |   6.45 | 0.76 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |  10.43 | 2.08 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-6-no-thinking |   5 |      0 |   7.6  | 0.54 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   5 |      0 |   8.45 | 0.92 |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |  11.67 | 1.84 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |  10.95 | 1.78 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |   8.99 | 1.2  |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |  10.04 | 3.26 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |   9.03 | 1.04 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   4 |      0 |  12    | 3.87 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   5 |      0 |   8.43 | 1.93 |

### unit_size_median

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |   sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-----:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |   5.6  | 1.14 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |   4.6  | 1.14 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |   7.3  | 1.4  |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-6-no-thinking |   5 |      0 |   5.5  | 0.71 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   5 |      0 |   6.5  | 0.5  |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |  10.2  | 2.95 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |   8.4  | 1.88 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |   5.4  | 1.71 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |   6.8  | 1.35 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |   6    | 1.22 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   4 |      0 |   8.62 | 1.8  |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   5 |      0 |   7.3  | 2.93 |

### tests_total

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |    sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |   67.4 | 12.52 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |   14.2 |  3.11 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |    4.2 |  1.1  |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-6-no-thinking |   5 |      0 |   13   |  1.73 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   5 |      0 |   21.4 |  3.21 |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |   11.8 |  3.56 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |   30.4 |  6.27 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |   34.2 |  8.76 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |    6   |  2.12 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |   29.2 | 15.87 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   4 |      0 |   38   | 12.99 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   5 |      0 |   44.8 | 11.5  |

### test_lines

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |     sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |  626.6 | 100.52 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |   95.8 |  17.85 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |   40.6 |   9.91 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-6-no-thinking |   5 |      0 |  108   |  13.21 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   5 |      0 |  129   |  19.9  |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |  294.6 |  64.14 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |  309.2 |  80.61 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |  438   | 195.05 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |  104.2 |  22.59 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |  329.8 | 126.65 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   4 |      0 |  497   | 137.31 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   5 |      0 |  498.8 | 127.32 |

### mutation_score

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |   sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-----:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |   0.97 | 0.01 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |   0.9  | 0.02 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |   0.74 | 0.11 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-6-no-thinking |   5 |      0 |   0.85 | 0.07 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   5 |      0 |   0.95 | 0.03 |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |   0.85 | 0.04 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |   0.9  | 0.04 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |   0.92 | 0.03 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |   0.84 | 0.02 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |   0.87 | 0.06 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   4 |      0 |   0.88 | 0.04 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   5 |      0 |   0.93 | 0.03 |

### mutants_total

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |    sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |  264.2 | 20.05 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |  120.2 | 11.63 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |  108   |  9.87 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-6-no-thinking |   5 |      0 |  135.4 |  6.99 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   5 |      0 |   99   |  3.08 |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |  151   | 13.27 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |  129   | 18.75 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |  138.4 | 14.77 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |  131.4 |  7.23 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |  175   | 78.47 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   4 |      0 |  156.5 | 11.39 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   5 |      0 |  141.2 | 16.45 |

### mutants_survived

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |    sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |    8.6 |  3.29 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |   12.6 |  3.29 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |   29   | 14.71 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-6-no-thinking |   5 |      0 |   20.8 | 10.5  |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   5 |      0 |    5.2 |  3.11 |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |   22.4 |  7.89 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |   12.6 |  6.02 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |   10.4 |  4.34 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |   20.6 |  2.88 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |   26   | 24.94 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   4 |      0 |   19.5 |  7.94 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   5 |      0 |   10.2 |  5.02 |

### mutants_no_coverage

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |   sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-----:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |   0    | 0    |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |   1    | 0    |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |   6.4  | 4.16 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-6-no-thinking |   5 |      0 |  10.2  | 9.52 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   5 |      0 |   0.4  | 0.55 |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |   4    | 2.35 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |   4.6  | 3.21 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |   2.8  | 1.3  |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |   4.2  | 2.17 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |   6.4  | 9.91 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   4 |      0 |   7.75 | 5.68 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   5 |      0 |   3.6  | 3.36 |

### duration_seconds

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |     sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 | 367.2  |  43.22 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |  88.2  |  11.76 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |  39.2  |   5.4  |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-6-no-thinking |   5 |      0 |  78.2  |   7.79 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   5 |      0 | 136.2  |   6.06 |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 | 226.4  |  80.87 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 | 222.4  |  60.6  |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 | 290.8  | 108.74 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |  92.2  |  19.54 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 | 306    | 223.05 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   4 |      0 | 154.75 |  55.54 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   5 |      0 | 995.6  | 551.26 |

### total_tokens

| kata               | cell_workflow          | cell_model             |   n |   null |             mean |       sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-----------------:|---------:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |      2.12057e+06 | 441480   |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 | 441155           |  68034.2 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 | 269930           |  64516.8 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-6-no-thinking |   5 |      0 | 371068           |  24063.6 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   5 |      0 | 105736           |   5501   |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 | 181599           |  55843.1 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 | 331843           | 200509   |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 | 546988           | 345506   |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 | 127907           |  27053.3 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |      1.41173e+06 | 477849   |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   4 |      0 | 448381           | 106515   |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   5 |      0 |      1.45658e+06 | 835852   |

### cost_usd

| kata               | cell_workflow          | cell_model             |   n |   null |   mean |   sd |
|:-------------------|:-----------------------|:-----------------------|----:|-------:|-------:|-----:|
| claim-office-prose | baseline-oneshot-v1-cc | fable-5-2-no-thinking  |   5 |      0 |  11.64 | 6.88 |
| claim-office-prose | baseline-oneshot-v1-cc | opus-5-5-no-thinking   |   5 |      0 |   0.66 | 0.04 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-5-no-thinking |   5 |      0 |   0.23 | 0.08 |
| claim-office-prose | baseline-oneshot-v1-cc | sonnet-5-6-no-thinking |   5 |      0 |   0.36 | 0.02 |
| claim-office-prose | baseline-oneshot-v1-pi | gpt-6-1-sol-codex      |   5 |      0 |   0.07 | 0    |
| claim-office-prose | baseline-oneshot-v1-pi | gemini-4-argon         |   5 |      0 |   0.2  | 0.04 |
| claim-office-prose | baseline-oneshot-v1-pi | kimi-k3-sference       |   5 |      0 |   0.42 | 0.18 |
| claim-office-prose | baseline-oneshot-v1-pi | glm-5-3                |   5 |      0 |   0.26 | 0.14 |
| claim-office-prose | baseline-oneshot-v1-pi | deepseek-v4-1-flash    |   5 |      0 |   0.04 | 0.01 |
| claim-office-prose | baseline-oneshot-v1-pi | minimax-m3             |   5 |      0 |   0.2  | 0.06 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8                |   4 |      0 |   0.4  | 0.08 |
| claim-office-prose | baseline-oneshot-v1-pi | qwen3-8-flash-next     |   5 |      0 |   0.1  | 0.05 |
