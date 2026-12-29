# Analysis Report: 2026-12-04_21-46-04_game-of-life-prose_baseline-oneshot-v1-cc_opus-5-5-xhigh

Generated: 2026-12-04T21:47:59+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | game-of-life-prose |
| Workflow | baseline-oneshot-v1-cc |
| Model | opus-5-5-xhigh |
| Model Version(s) | claude-opus-5-5 |
| Thinking | true |
| Duration | 112s |
| Started | 2026-12-04T21:46:05+00:00 |
| Ended | 2026-12-04T21:47:59+00:00 |

## Code Metrics

- **Implementation files**: game-of-life.ts
- **Implementation LOC** (total): 64
- **Test files**: game-of-life.spec.ts
- **Test LOC** (total): 211
- **Active tests**: 29
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (29 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-04_21-46-04_game-of-life-prose_baseline-oneshot-v1-cc_opus-5-5-xhigh
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-04_21-46-04_game-of-life-prose_baseline-oneshot-v1-cc_opus-5-5-xhigh

 ✓ src/game-of-life.spec.ts  (29 tests) 9ms

 Test Files  1 passed (1)
      Tests  29 passed (29)
   Start at  21:48:00
   Duration  214ms (transform 61ms, setup 0ms, collect 53ms, tests 9ms, environment 0ms, prepare 52ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 100% |
| Branches | 100% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 20 | ×1 | 20 |
| Invocations | 24 | ×2 | 48 |
| Conditionals | 3 | ×4 | 12 |
| Loops | 5 | ×5 | 25 |
| Assignments | 17 | ×6 | 102 |
| **Total Mass** | | | **207** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 51 |
| Functions | 5 |
| Longest Function | 16 lines |
| Avg LOC/Function | 7.20 |
| Median LOC/Function | 6.00 |
| Imports | 0 |

## Code Smells

| Category | Count |
|----------|-------|
| Complexity | 0 |
| Duplication | 0 |
| Magic Numbers | 0 |
| Code Quality | 0 |
| **Total** | **0** |

## Complexity Scores

| Metric | Max | Avg | High (>10) |
|--------|-----|-----|---------------------------|
| McCabe (Cyclomatic) | 4 | 2.00 | 0 |
| Cognitive (SonarJS) | 7 | 2.80 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 1308557 |
| Context Utilization | 27% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 1 |
| Avg Cycle Time | 38.13s |
| Avg Red Phase | 38.13s |
| Avg Green Phase | 0s |
| Avg Refactor Phase | 0s |

### Prediction Accuracy (Guessing Game) — Self-Reported

| Metric | Value |
|--------|-------|
| Predictions Correct | 0 |
| Predictions Total | 0 |
| Accuracy | N/A |

_Counts come from the red-phase agent's own 'Correct'/'Incorrect' markers and may be biased._

### Refactoring Metrics

| Metric | Value |
|--------|-------|
| Refactorings Applied | 0 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 1 |


