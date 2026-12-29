# Analysis Report: 2026-12-04_21-46-04_game-of-life-prose_baseline-oneshot-v1-cc_opus-5-5-xhigh-2

Generated: 2026-12-04T21:47:15+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | game-of-life-prose |
| Workflow | baseline-oneshot-v1-cc |
| Model | opus-5-5-xhigh |
| Model Version(s) | claude-opus-5-5 |
| Thinking | true |
| Duration | 68s |
| Started | 2026-12-04T21:46:05+00:00 |
| Ended | 2026-12-04T21:47:15+00:00 |

## Code Metrics

- **Implementation files**: game-of-life.ts
- **Implementation LOC** (total): 50
- **Test files**: game-of-life.spec.ts
- **Test LOC** (total): 185
- **Active tests**: 27
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (27 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-04_21-46-04_game-of-life-prose_baseline-oneshot-v1-cc_opus-5-5-xhigh-2
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-04_21-46-04_game-of-life-prose_baseline-oneshot-v1-cc_opus-5-5-xhigh-2

 ✓ src/game-of-life.spec.ts  (27 tests) 13ms

 Test Files  1 passed (1)
      Tests  27 passed (27)
   Start at  21:47:16
   Duration  247ms (transform 67ms, setup 0ms, collect 50ms, tests 13ms, environment 0ms, prepare 68ms)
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
| Invocations | 28 | ×2 | 56 |
| Conditionals | 2 | ×4 | 8 |
| Loops | 7 | ×5 | 35 |
| Assignments | 12 | ×6 | 72 |
| **Total Mass** | | | **181** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 40 |
| Functions | 7 |
| Longest Function | 10 lines |
| Avg LOC/Function | 5.43 |
| Median LOC/Function | 4.00 |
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
| McCabe (Cyclomatic) | 5 | 2.71 | 0 |
| Cognitive (SonarJS) | 7 | 3.40 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 663863 |
| Context Utilization | 24% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 1 |
| Avg Cycle Time | 6.58s |
| Avg Red Phase | 6.58s |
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


