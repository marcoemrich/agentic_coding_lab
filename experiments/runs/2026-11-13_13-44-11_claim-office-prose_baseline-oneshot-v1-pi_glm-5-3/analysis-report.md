# Analysis Report: 2026-11-13_13-44-11_claim-office-prose_baseline-oneshot-v1-pi_glm-5-3

Generated: 2026-11-13T13:51:26+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | glm-5-3 |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 431s |
| Started | 2026-11-13T13:44:12+00:00 |
| Ended | 2026-11-13T13:51:26+00:00 |

## Code Metrics

- **Implementation files**: cli.ts, domain.ts
- **Implementation LOC** (total): 327
- **Test files**: domain.spec.ts
- **Test LOC** (total): 420
- **Active tests**: 31
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (31 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_13-44-11_claim-office-prose_baseline-oneshot-v1-pi_glm-5-3
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_13-44-11_claim-office-prose_baseline-oneshot-v1-pi_glm-5-3

 ✓ src/domain.spec.ts  (31 tests) 197ms

 Test Files  1 passed (1)
      Tests  31 passed (31)
   Start at  13:51:27
   Duration  485ms (transform 73ms, setup 0ms, collect 68ms, tests 197ms, environment 0ms, prepare 73ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 93% |
| Branches | 88% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 82 | ×1 | 82 |
| Invocations | 93 | ×2 | 186 |
| Conditionals | 19 | ×4 | 76 |
| Loops | 15 | ×5 | 75 |
| Assignments | 74 | ×6 | 444 |
| **Total Mass** | | | **863** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 228 |
| Functions | 20 |
| Longest Function | 33 lines |
| Avg LOC/Function | 7.30 |
| Median LOC/Function | 4.00 |
| Imports | 2 |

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
| McCabe (Cyclomatic) | 7 | 2.09 | 0 |
| Cognitive (SonarJS) | 8 | 2.91 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 430537 |
| Context Utilization | 0% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 2 |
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


