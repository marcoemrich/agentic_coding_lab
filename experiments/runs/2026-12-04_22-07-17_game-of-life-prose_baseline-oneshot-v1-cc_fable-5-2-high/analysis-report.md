# Analysis Report: 2026-12-04_22-07-17_game-of-life-prose_baseline-oneshot-v1-cc_fable-5-2-high

Generated: 2026-12-04T22:08:03+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | game-of-life-prose |
| Workflow | baseline-oneshot-v1-cc |
| Model | fable-5-2-high |
| Model Version(s) | claude-fable-5-2 |
| Thinking | true |
| Duration | 43s |
| Started | 2026-12-04T22:07:17+00:00 |
| Ended | 2026-12-04T22:08:03+00:00 |

## Code Metrics

- **Implementation files**: game-of-life.ts
- **Implementation LOC** (total): 48
- **Test files**: game-of-life.spec.ts
- **Test LOC** (total): 273
- **Active tests**: 20
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (20 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-04_22-07-17_game-of-life-prose_baseline-oneshot-v1-cc_fable-5-2-high
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-04_22-07-17_game-of-life-prose_baseline-oneshot-v1-cc_fable-5-2-high

 ✓ src/game-of-life.spec.ts  (20 tests) 7ms

 Test Files  1 passed (1)
      Tests  20 passed (20)
   Start at  22:08:04
   Duration  192ms (transform 41ms, setup 0ms, collect 33ms, tests 7ms, environment 0ms, prepare 54ms)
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
| Invocations | 21 | ×2 | 42 |
| Conditionals | 1 | ×4 | 4 |
| Loops | 7 | ×5 | 35 |
| Assignments | 14 | ×6 | 84 |
| **Total Mass** | | | **186** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 38 |
| Functions | 6 |
| Longest Function | 10 lines |
| Avg LOC/Function | 5.00 |
| Median LOC/Function | 3.00 |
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
| Cognitive (SonarJS) | 4 | 3.00 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 417792 |
| Context Utilization | 22% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 1 |
| Avg Cycle Time | 1.04s |
| Avg Red Phase | 1.04s |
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


