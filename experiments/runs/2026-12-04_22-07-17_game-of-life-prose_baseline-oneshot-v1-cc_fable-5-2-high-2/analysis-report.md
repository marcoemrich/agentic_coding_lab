# Analysis Report: 2026-12-04_22-07-17_game-of-life-prose_baseline-oneshot-v1-cc_fable-5-2-high-2

Generated: 2026-12-04T22:08:06+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | game-of-life-prose |
| Workflow | baseline-oneshot-v1-cc |
| Model | fable-5-2-high |
| Model Version(s) | claude-fable-5-2 |
| Thinking | true |
| Duration | 46s |
| Started | 2026-12-04T22:07:18+00:00 |
| Ended | 2026-12-04T22:08:06+00:00 |

## Code Metrics

- **Implementation files**: game-of-life.ts
- **Implementation LOC** (total): 58
- **Test files**: game-of-life.spec.ts
- **Test LOC** (total): 191
- **Active tests**: 25
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (25 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-04_22-07-17_game-of-life-prose_baseline-oneshot-v1-cc_fable-5-2-high-2
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-04_22-07-17_game-of-life-prose_baseline-oneshot-v1-cc_fable-5-2-high-2

 ✓ src/game-of-life.spec.ts  (25 tests) 7ms

 Test Files  1 passed (1)
      Tests  25 passed (25)
   Start at  22:08:06
   Duration  205ms (transform 39ms, setup 0ms, collect 30ms, tests 7ms, environment 0ms, prepare 57ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 100% |
| Branches | 100% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 21 | ×1 | 21 |
| Invocations | 23 | ×2 | 46 |
| Conditionals | 3 | ×4 | 12 |
| Loops | 5 | ×5 | 25 |
| Assignments | 15 | ×6 | 90 |
| **Total Mass** | | | **194** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 47 |
| Functions | 6 |
| Longest Function | 12 lines |
| Avg LOC/Function | 5.83 |
| Median LOC/Function | 4.50 |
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
| McCabe (Cyclomatic) | 4 | 1.88 | 0 |
| Cognitive (SonarJS) | 3 | 2.67 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 470224 |
| Context Utilization | 22% |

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


