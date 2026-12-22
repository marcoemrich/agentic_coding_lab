# Analysis Report: 2026-11-13_13-49-20_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash

Generated: 2026-11-13T14:06:36+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | deepseek-v4-1-flash |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 1032s |
| Started | 2026-11-13T13:49:21+00:00 |
| Ended | 2026-11-13T14:06:36+00:00 |

## Code Metrics

- **Implementation files**: claim-office.ts, claim.ts, cli.ts, fraction.ts, parse.ts, price-list.ts, quote.ts, run.ts, types.ts
- **Implementation LOC** (total): 577
- **Test files**: claim-office.spec.ts, claim.spec.ts, cli.spec.ts, fraction.spec.ts, parse.spec.ts, quote.spec.ts, scenarios.spec.ts
- **Test LOC** (total): 902
- **Active tests**: 64
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (90 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_13-49-20_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_13-49-20_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash

 ✓ src/scenarios.spec.ts  (10 tests) 9ms
 ✓ src/quote.spec.ts  (29 tests) 7ms
 ✓ src/claim.spec.ts  (22 tests) 7ms
 ✓ src/claim-office.spec.ts  (6 tests) 5ms
 ✓ src/parse.spec.ts  (11 tests) 6ms
 ✓ src/cli.spec.ts  (6 tests) 1392ms
 ✓ src/fraction.spec.ts  (6 tests) 4ms

 Test Files  7 passed (7)
      Tests  90 passed (90)
   Start at  14:06:37
   Duration  3.59s (transform 188ms, setup 0ms, collect 296ms, tests 1.43s, environment 1ms, prepare 722ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 95% |
| Branches | 99% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 96 | ×1 | 96 |
| Invocations | 215 | ×2 | 430 |
| Conditionals | 25 | ×4 | 100 |
| Loops | 19 | ×5 | 95 |
| Assignments | 69 | ×6 | 414 |
| **Total Mass** | | | **1135** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 439 |
| Functions | 50 |
| Longest Function | 11 lines |
| Avg LOC/Function | 5.46 |
| Median LOC/Function | 6.00 |
| Imports | 13 |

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
| McCabe (Cyclomatic) | 4 | 1.55 | 0 |
| Cognitive (SonarJS) | 3 | 1.36 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 3913961 |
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


