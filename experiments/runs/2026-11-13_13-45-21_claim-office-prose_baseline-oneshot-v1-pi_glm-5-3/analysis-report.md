# Analysis Report: 2026-11-13_13-45-21_claim-office-prose_baseline-oneshot-v1-pi_glm-5-3

Generated: 2026-11-13T13:50:31+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | glm-5-3 |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 306s |
| Started | 2026-11-13T13:45:22+00:00 |
| Ended | 2026-11-13T13:50:31+00:00 |

## Code Metrics

- **Implementation files**: claim-office.ts, cli.ts
- **Implementation LOC** (total): 315
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 351
- **Active tests**: 35
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (35 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_13-45-21_claim-office-prose_baseline-oneshot-v1-pi_glm-5-3
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_13-45-21_claim-office-prose_baseline-oneshot-v1-pi_glm-5-3

 ✓ src/claim-office.spec.ts  (35 tests) 14ms

 Test Files  1 passed (1)
      Tests  35 passed (35)
   Start at  13:50:32
   Duration  333ms (transform 120ms, setup 1ms, collect 90ms, tests 14ms, environment 0ms, prepare 72ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 94% |
| Branches | 92% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 82 | ×1 | 82 |
| Invocations | 87 | ×2 | 174 |
| Conditionals | 17 | ×4 | 68 |
| Loops | 17 | ×5 | 85 |
| Assignments | 78 | ×6 | 468 |
| **Total Mass** | | | **877** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 211 |
| Functions | 17 |
| Longest Function | 25 lines |
| Avg LOC/Function | 8.12 |
| Median LOC/Function | 6.00 |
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
| McCabe (Cyclomatic) | 5 | 1.92 | 0 |
| Cognitive (SonarJS) | 4 | 2.30 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 489449 |
| Context Utilization | 0% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 4 |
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


