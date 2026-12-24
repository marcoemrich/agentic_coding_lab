# Analysis Report: 2026-11-13_13-44-51_claim-office-prose_baseline-oneshot-v1-pi_glm-5-3

Generated: 2026-11-13T13:47:21+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | glm-5-3 |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 146s |
| Started | 2026-11-13T13:44:52+00:00 |
| Ended | 2026-11-13T13:47:21+00:00 |

## Code Metrics

- **Implementation files**: cli.ts, domain.ts
- **Implementation LOC** (total): 225
- **Test files**: domain.spec.ts
- **Test LOC** (total): 329
- **Active tests**: 28
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (28 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_13-44-51_claim-office-prose_baseline-oneshot-v1-pi_glm-5-3
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_13-44-51_claim-office-prose_baseline-oneshot-v1-pi_glm-5-3

 ✓ src/domain.spec.ts  (28 tests) 371ms

 Test Files  1 passed (1)
      Tests  28 passed (28)
   Start at  13:47:22
   Duration  715ms (transform 86ms, setup 0ms, collect 93ms, tests 371ms, environment 0ms, prepare 92ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 93% |
| Branches | 81% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 100 | ×1 | 100 |
| Invocations | 71 | ×2 | 142 |
| Conditionals | 16 | ×4 | 64 |
| Loops | 7 | ×5 | 35 |
| Assignments | 63 | ×6 | 378 |
| **Total Mass** | | | **719** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 191 |
| Functions | 10 |
| Longest Function | 35 lines |
| Avg LOC/Function | 11.10 |
| Median LOC/Function | 6.00 |
| Imports | 1 |

## Code Smells

| Category | Count |
|----------|-------|
| Complexity | 1 |
| Duplication | 0 |
| Magic Numbers | 1 |
| Code Quality | 0 |
| **Total** | **2** |

## Complexity Scores

| Metric | Max | Avg | High (>10) |
|--------|-----|-----|---------------------------|
| McCabe (Cyclomatic) | 9 | 2.93 | 0 |
| Cognitive (SonarJS) | 10 | 4.25 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 181489 |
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


