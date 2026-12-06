# Analysis Report: 2026-12-04_22-08-24_game-of-life-prose_baseline-oneshot-v1-cc_fable-5-2-high

Generated: 2026-12-04T22:09:16+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | game-of-life-prose |
| Workflow | baseline-oneshot-v1-cc |
| Model | fable-5-2-high |
| Model Version(s) | claude-fable-5-2 |
| Thinking | true |
| Duration | 50s |
| Started | 2026-12-04T22:08:24+00:00 |
| Ended | 2026-12-04T22:09:16+00:00 |

## Code Metrics

- **Implementation files**: game-of-life.ts
- **Implementation LOC** (total): 46
- **Test files**: game-of-life.spec.ts
- **Test LOC** (total): 310
- **Active tests**: 25
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (25 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-04_22-08-24_game-of-life-prose_baseline-oneshot-v1-cc_fable-5-2-high
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-04_22-08-24_game-of-life-prose_baseline-oneshot-v1-cc_fable-5-2-high

 ✓ src/game-of-life.spec.ts  (25 tests) 7ms

 Test Files  1 passed (1)
      Tests  25 passed (25)
   Start at  22:09:17
   Duration  196ms (transform 43ms, setup 0ms, collect 33ms, tests 7ms, environment 0ms, prepare 52ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 100% |
| Branches | 100% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 10 | ×1 | 10 |
| Invocations | 23 | ×2 | 46 |
| Conditionals | 0 | ×4 | 0 |
| Loops | 6 | ×5 | 30 |
| Assignments | 18 | ×6 | 108 |
| **Total Mass** | | | **194** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 36 |
| Functions | 7 |
| Longest Function | 9 lines |
| Avg LOC/Function | 3.29 |
| Median LOC/Function | 2.00 |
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
| McCabe (Cyclomatic) | 4 | 1.54 | 0 |
| Cognitive (SonarJS) | 4 | 2.00 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 387422 |
| Context Utilization | 23% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 1 |
| Avg Cycle Time | 0.72s |
| Avg Red Phase | 0.72s |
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


