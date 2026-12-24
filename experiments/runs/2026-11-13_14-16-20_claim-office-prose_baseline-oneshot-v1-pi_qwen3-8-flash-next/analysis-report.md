# Analysis Report: 2026-11-13_14-16-20_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8-flash-next

Generated: 2026-11-13T14:34:06+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | qwen3-8-flash-next |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 1062s |
| Started | 2026-11-13T14:16:21+00:00 |
| Ended | 2026-11-13T14:34:06+00:00 |

## Code Metrics

- **Implementation files**: claim.ts, cli.ts, office.ts, quote.ts, types.ts
- **Implementation LOC** (total): 448
- **Test files**: claim.spec.ts, cli.spec.ts, office.spec.ts, quote.spec.ts
- **Test LOC** (total): 577
- **Active tests**: 55
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (55 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_14-16-20_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8-flash-next
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_14-16-20_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8-flash-next

 ✓ src/quote.spec.ts  (27 tests) 5ms
 ✓ src/office.spec.ts  (8 tests) 6ms
 ✓ src/claim.spec.ts  (15 tests) 6ms
 ✓ src/cli.spec.ts  (5 tests) 794ms

 Test Files  4 passed (4)
      Tests  55 passed (55)
   Start at  14:34:07
   Duration  1.67s (transform 108ms, setup 0ms, collect 114ms, tests 811ms, environment 1ms, prepare 276ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 89% |
| Branches | 96% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 130 | ×1 | 130 |
| Invocations | 117 | ×2 | 234 |
| Conditionals | 21 | ×4 | 84 |
| Loops | 18 | ×5 | 90 |
| Assignments | 78 | ×6 | 468 |
| **Total Mass** | | | **1006** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 350 |
| Functions | 14 |
| Longest Function | 28 lines |
| Avg LOC/Function | 11.71 |
| Median LOC/Function | 12.50 |
| Imports | 8 |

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
| McCabe (Cyclomatic) | 6 | 2.18 | 0 |
| Cognitive (SonarJS) | 8 | 2.54 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 1434262 |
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


