# Analysis Report: 2026-11-13_14-03-51_claim-office-prose_baseline-oneshot-v1-pi_minimax-m3

Generated: 2026-11-13T14:08:59+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | minimax-m3 |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 304s |
| Started | 2026-11-13T14:03:52+00:00 |
| Ended | 2026-11-13T14:08:59+00:00 |

## Code Metrics

- **Implementation files**: claims.ts, cli.ts, engine.ts, verification-scenarios.ts, pricing.ts, types.ts
- **Implementation LOC** (total): 891
- **Test files**: claims.spec.ts, cli.spec.ts, engine.spec.ts, pricing.spec.ts
- **Test LOC** (total): 390
- **Active tests**: 44
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (72 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_14-03-51_claim-office-prose_baseline-oneshot-v1-pi_minimax-m3
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_14-03-51_claim-office-prose_baseline-oneshot-v1-pi_minimax-m3

 ✓ src/pricing.spec.ts  (22 tests) 7ms
 ✓ src/claims.spec.ts  (15 tests) 10ms
 ✓ src/cli.spec.ts  (18 tests) 2154ms
 ✓ src/engine.spec.ts  (17 tests) 6ms

 Test Files  4 passed (4)
      Tests  72 passed (72)
   Start at  14:09:00
   Duration  3.55s (transform 157ms, setup 2ms, collect 205ms, tests 2.18s, environment 1ms, prepare 449ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 94% |
| Branches | 94% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 372 | ×1 | 372 |
| Invocations | 144 | ×2 | 288 |
| Conditionals | 29 | ×4 | 116 |
| Loops | 16 | ×5 | 80 |
| Assignments | 77 | ×6 | 462 |
| **Total Mass** | | | **1318** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 742 |
| Functions | 25 |
| Longest Function | 30 lines |
| Avg LOC/Function | 8.56 |
| Median LOC/Function | 6.00 |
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
| McCabe (Cyclomatic) | 8 | 2.38 | 0 |
| Cognitive (SonarJS) | 9 | 3.00 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 3335603 |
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


