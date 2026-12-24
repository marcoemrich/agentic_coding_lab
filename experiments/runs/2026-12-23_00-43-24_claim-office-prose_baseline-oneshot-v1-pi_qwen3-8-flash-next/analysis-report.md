# Analysis Report: 2026-12-23_00-43-24_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8-flash-next

Generated: 2026-12-22T23:45:57+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | qwen3-8-flash-next |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 152s |
| Started | 2026-12-23T00:43:24+01:00 |
| Ended | 2026-12-23T00:45:57+01:00 |

## Code Metrics

- **Implementation files**: claims.ts, cli.ts, pricing.ts, scenario.ts, types.ts
- **Implementation LOC** (total): 383
- **Test files**: claims.spec.ts, cli.spec.ts, pricing.spec.ts, scenario.spec.ts
- **Test LOC** (total): 621
- **Active tests**: 48
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (48 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-23_00-43-24_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8-flash-next
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-23_00-43-24_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8-flash-next

 ✓ src/pricing.spec.ts  (22 tests) 7ms
 ✓ src/claims.spec.ts  (13 tests) 6ms
 ✓ src/scenario.spec.ts  (7 tests) 5ms
 ✓ src/cli.spec.ts  (6 tests) 1190ms

 Test Files  4 passed (4)
      Tests  48 passed (48)
   Start at  23:45:58
   Duration  2.24s (transform 108ms, setup 0ms, collect 133ms, tests 1.21s, environment 1ms, prepare 334ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 87% |
| Branches | 98% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 60 | ×1 | 60 |
| Invocations | 99 | ×2 | 198 |
| Conditionals | 14 | ×4 | 56 |
| Loops | 12 | ×5 | 60 |
| Assignments | 60 | ×6 | 360 |
| **Total Mass** | | | **734** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 317 |
| Functions | 22 |
| Longest Function | 16 lines |
| Avg LOC/Function | 7.09 |
| Median LOC/Function | 6.50 |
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
| McCabe (Cyclomatic) | 5 | 1.75 | 0 |
| Cognitive (SonarJS) | 6 | 1.79 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 1314788 |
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


