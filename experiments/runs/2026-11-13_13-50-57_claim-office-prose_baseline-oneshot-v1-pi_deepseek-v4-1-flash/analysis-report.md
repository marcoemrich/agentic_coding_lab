# Analysis Report: 2026-11-13_13-50-57_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash

Generated: 2026-11-13T13:56:40+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | deepseek-v4-1-flash |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 337s |
| Started | 2026-11-13T13:50:58+00:00 |
| Ended | 2026-11-13T13:56:39+00:00 |

## Code Metrics

- **Implementation files**: claims.ts, cli.ts, errors.ts, pricing.ts, scenario.ts, types.ts
- **Implementation LOC** (total): 356
- **Test files**: acceptance.spec.ts, claims.spec.ts, cli.spec.ts, pricing.spec.ts, scenario.spec.ts
- **Test LOC** (total): 662
- **Active tests**: 46
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (62 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_13-50-57_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_13-50-57_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash

 ✓ src/acceptance.spec.ts  (15 tests) 5ms
 ✓ src/claims.spec.ts  (18 tests) 6ms
 ✓ src/pricing.spec.ts  (20 tests) 5ms
 ✓ src/scenario.spec.ts  (4 tests) 4ms
 ✓ src/cli.spec.ts  (5 tests) 482ms

 Test Files  5 passed (5)
      Tests  62 passed (62)
   Start at  13:56:41
   Duration  1.70s (transform 138ms, setup 0ms, collect 169ms, tests 502ms, environment 1ms, prepare 356ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 88% |
| Branches | 95% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 64 | ×1 | 64 |
| Invocations | 111 | ×2 | 222 |
| Conditionals | 18 | ×4 | 72 |
| Loops | 14 | ×5 | 70 |
| Assignments | 70 | ×6 | 420 |
| **Total Mass** | | | **848** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 285 |
| Functions | 24 |
| Longest Function | 21 lines |
| Avg LOC/Function | 6.33 |
| Median LOC/Function | 5.00 |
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
| McCabe (Cyclomatic) | 4 | 1.88 | 0 |
| Cognitive (SonarJS) | 4 | 1.69 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 1523360 |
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


