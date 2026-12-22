# Analysis Report: 2026-11-13_13-57-07_claim-office-prose_baseline-oneshot-v1-pi_minimax-m3

Generated: 2026-11-13T14:07:09+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | minimax-m3 |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 597s |
| Started | 2026-11-13T13:57:08+00:00 |
| Ended | 2026-11-13T14:07:09+00:00 |

## Code Metrics

- **Implementation files**: cli.ts, claims.ts, pricing.ts, rounding.ts, types.ts, validation.ts, scenario.ts
- **Implementation LOC** (total): 478
- **Test files**: cli.spec.ts, claims.spec.ts, pricing.spec.ts, validation.spec.ts, scenario.spec.ts
- **Test LOC** (total): 330
- **Active tests**: 36
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (36 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_13-57-07_claim-office-prose_baseline-oneshot-v1-pi_minimax-m3
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_13-57-07_claim-office-prose_baseline-oneshot-v1-pi_minimax-m3

 ✓ src/domain/pricing.spec.ts  (12 tests) 4ms
 ✓ src/scenario.spec.ts  (5 tests) 6ms
 ✓ src/domain/claims.spec.ts  (8 tests) 4ms
 ✓ src/cli.spec.ts  (4 tests) 421ms
 ✓ src/domain/validation.spec.ts  (7 tests) 5ms

 Test Files  5 passed (5)
      Tests  36 passed (36)
   Start at  14:07:11
   Duration  2.10s (transform 202ms, setup 1ms, collect 286ms, tests 440ms, environment 1ms, prepare 472ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 89% |
| Branches | 84% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 108 | ×1 | 108 |
| Invocations | 185 | ×2 | 370 |
| Conditionals | 39 | ×4 | 156 |
| Loops | 23 | ×5 | 115 |
| Assignments | 80 | ×6 | 480 |
| **Total Mass** | | | **1229** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 381 |
| Functions | 30 |
| Longest Function | 33 lines |
| Avg LOC/Function | 9.33 |
| Median LOC/Function | 7.00 |
| Imports | 12 |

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
| McCabe (Cyclomatic) | 5 | 1.88 | 0 |
| Cognitive (SonarJS) | 4 | 1.75 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 1655944 |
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


