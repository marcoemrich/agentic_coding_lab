# RQ-opus55-xhigh-vs-fable52-high — Aggregation

_How does the code quality of Opus 5.5 at effort xhigh differ from Fable 5.2 at effort high when both vibe-code game-of-life in one shot?_

Generated: 2026-12-04T22:09:52Z

Cells declared: 2 · matched runs: 8 · min_replicates: 3

## Cell coverage

| kata | workflow | model | n | n_ok | status |
|---|---|---|---:|---:|---|
| game-of-life-prose | baseline-oneshot-v1-cc | opus-5-5-xhigh | 3 | 3 | ✅ |
| game-of-life-prose | baseline-oneshot-v1-cc | fable-5-2-high | 5 | 3 | ✅ |

## Outcome pivots (per cell)

### code_mass

| kata               | cell_workflow          | cell_model     |   n |   null |   mean |    sd |
|:-------------------|:-----------------------|:---------------|----:|-------:|-------:|------:|
| game-of-life-prose | baseline-oneshot-v1-cc | opus-5-5-xhigh |   3 |      0 | 188.67 | 15.95 |
| game-of-life-prose | baseline-oneshot-v1-cc | fable-5-2-high |   3 |      0 | 191.33 |  4.62 |

### smell_total

| kata               | cell_workflow          | cell_model     |   n |   null |   mean |   sd |
|:-------------------|:-----------------------|:---------------|----:|-------:|-------:|-----:|
| game-of-life-prose | baseline-oneshot-v1-cc | opus-5-5-xhigh |   3 |      0 |      0 |    0 |
| game-of-life-prose | baseline-oneshot-v1-cc | fable-5-2-high |   3 |      0 |      0 |    0 |

### production_loc

| kata               | cell_workflow          | cell_model     |   n |   null |   mean |   sd |
|:-------------------|:-----------------------|:---------------|----:|-------:|-------:|-----:|
| game-of-life-prose | baseline-oneshot-v1-cc | opus-5-5-xhigh |   3 |      0 |  46    | 5.57 |
| game-of-life-prose | baseline-oneshot-v1-cc | fable-5-2-high |   3 |      0 |  40.33 | 5.86 |

### functions

| kata               | cell_workflow          | cell_model     |   n |   null |   mean |   sd |
|:-------------------|:-----------------------|:---------------|----:|-------:|-------:|-----:|
| game-of-life-prose | baseline-oneshot-v1-cc | opus-5-5-xhigh |   3 |      0 |   5.67 | 1.15 |
| game-of-life-prose | baseline-oneshot-v1-cc | fable-5-2-high |   3 |      0 |   6.33 | 0.58 |

### avg_loc_per_function

| kata               | cell_workflow          | cell_model     |   n |   null |   mean |   sd |
|:-------------------|:-----------------------|:---------------|----:|-------:|-------:|-----:|
| game-of-life-prose | baseline-oneshot-v1-cc | opus-5-5-xhigh |   3 |      0 |   6.21 |  0.9 |
| game-of-life-prose | baseline-oneshot-v1-cc | fable-5-2-high |   3 |      0 |   4.71 |  1.3 |

### longest_function

| kata               | cell_workflow          | cell_model     |   n |   null |   mean |   sd |
|:-------------------|:-----------------------|:---------------|----:|-------:|-------:|-----:|
| game-of-life-prose | baseline-oneshot-v1-cc | opus-5-5-xhigh |   3 |      0 |  12.67 | 3.06 |
| game-of-life-prose | baseline-oneshot-v1-cc | fable-5-2-high |   3 |      0 |  10.33 | 1.53 |

### cognitive_max

| kata               | cell_workflow          | cell_model     |   n |   null |   mean |   sd |
|:-------------------|:-----------------------|:---------------|----:|-------:|-------:|-----:|
| game-of-life-prose | baseline-oneshot-v1-cc | opus-5-5-xhigh |   3 |      0 |   5.67 | 2.31 |
| game-of-life-prose | baseline-oneshot-v1-cc | fable-5-2-high |   3 |      0 |   3.67 | 0.58 |

### cognitive_avg

| kata               | cell_workflow          | cell_model     |   n |   null |   mean |   sd |
|:-------------------|:-----------------------|:---------------|----:|-------:|-------:|-----:|
| game-of-life-prose | baseline-oneshot-v1-cc | opus-5-5-xhigh |   3 |      0 |   2.96 | 0.39 |
| game-of-life-prose | baseline-oneshot-v1-cc | fable-5-2-high |   3 |      0 |   2.56 | 0.51 |

### mccabe_max

| kata               | cell_workflow          | cell_model     |   n |   null |   mean |   sd |
|:-------------------|:-----------------------|:---------------|----:|-------:|-------:|-----:|
| game-of-life-prose | baseline-oneshot-v1-cc | opus-5-5-xhigh |   3 |      0 |   4.33 | 0.58 |
| game-of-life-prose | baseline-oneshot-v1-cc | fable-5-2-high |   3 |      0 |   4    | 0    |

### tests_passing

| kata               | cell_workflow          | cell_model     |   n |   k |   null |   rate_% |
|:-------------------|:-----------------------|:---------------|----:|----:|-------:|---------:|
| game-of-life-prose | baseline-oneshot-v1-cc | opus-5-5-xhigh |   3 |   3 |      0 |      100 |
| game-of-life-prose | baseline-oneshot-v1-cc | fable-5-2-high |   3 |   3 |      0 |      100 |

### verification_pct

| kata               | cell_workflow          | cell_model     |   n |   null |   mean |   sd |
|:-------------------|:-----------------------|:---------------|----:|-------:|-------:|-----:|
| game-of-life-prose | baseline-oneshot-v1-cc | opus-5-5-xhigh |   3 |      0 |      1 |    0 |
| game-of-life-prose | baseline-oneshot-v1-cc | fable-5-2-high |   3 |      0 |      1 |    0 |

### duration_seconds

| kata               | cell_workflow          | cell_model     |   n |   null |   mean |    sd |
|:-------------------|:-----------------------|:---------------|----:|-------:|-------:|------:|
| game-of-life-prose | baseline-oneshot-v1-cc | opus-5-5-xhigh |   3 |      0 |  80.67 | 27.3  |
| game-of-life-prose | baseline-oneshot-v1-cc | fable-5-2-high |   3 |      0 |  46.33 |  3.51 |

### total_tokens

| kata               | cell_workflow          | cell_model     |   n |   null |   mean |     sd |
|:-------------------|:-----------------------|:---------------|----:|-------:|-------:|-------:|
| game-of-life-prose | baseline-oneshot-v1-cc | opus-5-5-xhigh |   3 |      0 | 852644 | 396771 |
| game-of-life-prose | baseline-oneshot-v1-cc | fable-5-2-high |   3 |      0 | 425146 |  41888 |

### cost_usd

| kata               | cell_workflow          | cell_model     |   n |   null |   mean |   sd |
|:-------------------|:-----------------------|:---------------|----:|-------:|-------:|-----:|
| game-of-life-prose | baseline-oneshot-v1-cc | opus-5-5-xhigh |   3 |      0 |   0.94 | 0.42 |
| game-of-life-prose | baseline-oneshot-v1-cc | fable-5-2-high |   3 |      0 |   1.44 | 0.22 |
