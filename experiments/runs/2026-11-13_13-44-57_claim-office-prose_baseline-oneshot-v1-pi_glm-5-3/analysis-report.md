# Analysis Report: 2026-11-13_13-44-57_claim-office-prose_baseline-oneshot-v1-pi_glm-5-3

Generated: 2026-11-13T13:48:51+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | glm-5-3 |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 229s |
| Started | 2026-11-13T13:44:58+00:00 |
| Ended | 2026-11-13T13:48:51+00:00 |

## Code Metrics

- **Implementation files**: claims.ts, cli.ts, engine.ts, pricing.ts, types.ts
- **Implementation LOC** (total): 298
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 311
- **Active tests**: 28
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (28 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_13-44-57_claim-office-prose_baseline-oneshot-v1-pi_glm-5-3
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_13-44-57_claim-office-prose_baseline-oneshot-v1-pi_glm-5-3

 ✓ src/claim-office.spec.ts  (28 tests) 1154ms

 Test Files  1 passed (1)
      Tests  28 passed (28)
   Start at  13:48:52
   Duration  1.46s (transform 78ms, setup 0ms, collect 71ms, tests 1.15s, environment 0ms, prepare 83ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 90% |
| Branches | 86% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 79 | ×1 | 79 |
| Invocations | 67 | ×2 | 134 |
| Conditionals | 14 | ×4 | 56 |
| Loops | 11 | ×5 | 55 |
| Assignments | 53 | ×6 | 318 |
| **Total Mass** | | | **642** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 233 |
| Functions | 11 |
| Longest Function | 23 lines |
| Avg LOC/Function | 9.09 |
| Median LOC/Function | 7.00 |
| Imports | 9 |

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
| McCabe (Cyclomatic) | 7 | 2.00 | 0 |
| Cognitive (SonarJS) | 9 | 3.43 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 515474 |
| Context Utilization | 0% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 1 |
| Avg Cycle Time | 0.00s |
| Avg Red Phase | 0s |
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
| Tests Passed Immediately | 0 |


