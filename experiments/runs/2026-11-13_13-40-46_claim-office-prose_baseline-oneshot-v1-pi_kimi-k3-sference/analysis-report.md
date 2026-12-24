# Analysis Report: 2026-11-13_13-40-46_claim-office-prose_baseline-oneshot-v1-pi_kimi-k3-sference

Generated: 2026-11-13T13:44:53+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | kimi-k3-sference |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 242s |
| Started | 2026-11-13T13:40:47+00:00 |
| Ended | 2026-11-13T13:44:53+00:00 |

## Code Metrics

- **Implementation files**: claim.ts, cli.ts, engine.ts, quote.ts, types.ts
- **Implementation LOC** (total): 301
- **Test files**: claim.spec.ts, cli.spec.ts, quote.spec.ts
- **Test LOC** (total): 354
- **Active tests**: 28
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (28 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_13-40-46_claim-office-prose_baseline-oneshot-v1-pi_kimi-k3-sference
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_13-40-46_claim-office-prose_baseline-oneshot-v1-pi_kimi-k3-sference

 ✓ src/quote.spec.ts  (16 tests) 5ms
 ✓ src/cli.spec.ts  (4 tests) 546ms
 ✓ src/claim.spec.ts  (8 tests) 4ms

 Test Files  3 passed (3)
      Tests  28 passed (28)
   Start at  13:44:54
   Duration  1.31s (transform 84ms, setup 0ms, collect 110ms, tests 555ms, environment 1ms, prepare 215ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 86% |
| Branches | 88% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 89 | ×1 | 89 |
| Invocations | 98 | ×2 | 196 |
| Conditionals | 16 | ×4 | 64 |
| Loops | 10 | ×5 | 50 |
| Assignments | 80 | ×6 | 480 |
| **Total Mass** | | | **879** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 249 |
| Functions | 14 |
| Longest Function | 29 lines |
| Avg LOC/Function | 12.00 |
| Median LOC/Function | 10.50 |
| Imports | 7 |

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
| McCabe (Cyclomatic) | 6 | 1.96 | 0 |
| Cognitive (SonarJS) | 6 | 3.38 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 296360 |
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


