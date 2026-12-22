# Analysis Report: 2026-11-13_14-14-13_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8

Generated: 2026-11-13T14:15:53+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | qwen3-8 |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 96s |
| Started | 2026-11-13T14:14:14+00:00 |
| Ended | 2026-11-13T14:15:53+00:00 |

## Code Metrics

- **Implementation files**: claim.ts, cli.ts, domain.ts, engine.ts, quote.ts
- **Implementation LOC** (total): 407
- **Test files**: claim.spec.ts, cli.spec.ts, engine.spec.ts, quote.spec.ts
- **Test LOC** (total): 509
- **Active tests**: 50
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (50 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_14-14-13_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_14-14-13_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8

 ✓ src/engine.spec.ts  (9 tests) 5ms
 ✓ src/quote.spec.ts  (26 tests) 6ms
 ✓ src/claim.spec.ts  (12 tests) 4ms
 ✓ src/cli.spec.ts  (3 tests) 485ms

 Test Files  4 passed (4)
      Tests  50 passed (50)
   Start at  14:15:54
   Duration  1.42s (transform 108ms, setup 0ms, collect 126ms, tests 500ms, environment 1ms, prepare 284ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 94% |
| Branches | 89% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 90 | ×1 | 90 |
| Invocations | 110 | ×2 | 220 |
| Conditionals | 17 | ×4 | 68 |
| Loops | 18 | ×5 | 90 |
| Assignments | 70 | ×6 | 420 |
| **Total Mass** | | | **888** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 328 |
| Functions | 21 |
| Longest Function | 34 lines |
| Avg LOC/Function | 8.05 |
| Median LOC/Function | 6.00 |
| Imports | 7 |

## Code Smells

| Category | Count |
|----------|-------|
| Complexity | 1 |
| Duplication | 0 |
| Magic Numbers | 4 |
| Code Quality | 0 |
| **Total** | **5** |

## Complexity Scores

| Metric | Max | Avg | High (>10) |
|--------|-----|-----|---------------------------|
| McCabe (Cyclomatic) | 8 | 1.86 | 0 |
| Cognitive (SonarJS) | 13 | 3.30 | 1 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 545644 |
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


