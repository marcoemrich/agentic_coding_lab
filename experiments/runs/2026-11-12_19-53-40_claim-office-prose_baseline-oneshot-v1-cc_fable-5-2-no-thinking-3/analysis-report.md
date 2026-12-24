# Analysis Report: 2026-11-12_19-53-40_claim-office-prose_baseline-oneshot-v1-cc_fable-5-2-no-thinking-3

Generated: 2026-11-12T20:00:12+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-cc |
| Model | fable-5-2-no-thinking |
| Model Version(s) | claude-fable-5-2 |
| Thinking | unknown |
| Duration | 385s |
| Started | 2026-11-12T19:53:40+00:00 |
| Ended | 2026-11-12T20:00:12+00:00 |

## Code Metrics

- **Implementation files**: claims.ts, cli.ts, money.ts, office.ts, pricing.ts, types.ts, validation.ts
- **Implementation LOC** (total): 502
- **Test files**: claims.spec.ts, cli.spec.ts, money.spec.ts, office.spec.ts, pricing.spec.ts, validation.spec.ts
- **Test LOC** (total): 683
- **Active tests**: 72
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (106 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-12_19-53-40_claim-office-prose_baseline-oneshot-v1-cc_fable-5-2-no-thinking-3
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-12_19-53-40_claim-office-prose_baseline-oneshot-v1-cc_fable-5-2-no-thinking-3

 ✓ src/pricing.spec.ts  (37 tests) 7ms
 ✓ src/claims.spec.ts  (22 tests) 5ms
 ✓ src/validation.spec.ts  (29 tests) 8ms
 ✓ src/office.spec.ts  (9 tests) 5ms
 ✓ src/cli.spec.ts  (4 tests) 686ms
 ✓ src/money.spec.ts  (5 tests) 3ms

 Test Files  6 passed (6)
      Tests  106 passed (106)
   Start at  20:00:13
   Duration  2.19s (transform 128ms, setup 0ms, collect 190ms, tests 714ms, environment 1ms, prepare 459ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 95% |
| Branches | 98% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 89 | ×1 | 89 |
| Invocations | 174 | ×2 | 348 |
| Conditionals | 26 | ×4 | 104 |
| Loops | 20 | ×5 | 100 |
| Assignments | 78 | ×6 | 468 |
| **Total Mass** | | | **1109** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 411 |
| Functions | 40 |
| Longest Function | 15 lines |
| Avg LOC/Function | 6.90 |
| Median LOC/Function | 7.00 |
| Imports | 14 |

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
| McCabe (Cyclomatic) | 5 | 1.71 | 0 |
| Cognitive (SonarJS) | 4 | 1.35 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 2400763 |
| Context Utilization | 42% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 2 |
| Avg Cycle Time | 87.36s |
| Avg Red Phase | 29.55s |
| Avg Green Phase | 57.81s |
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
| Tests Passed Immediately | 2 |


