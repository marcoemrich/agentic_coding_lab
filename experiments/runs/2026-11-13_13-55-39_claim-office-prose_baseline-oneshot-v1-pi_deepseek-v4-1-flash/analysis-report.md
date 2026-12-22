# Analysis Report: 2026-11-13_13-55-39_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash

Generated: 2026-11-13T14:01:52+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | deepseek-v4-1-flash |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 369s |
| Started | 2026-11-13T13:55:40+00:00 |
| Ended | 2026-11-13T14:01:52+00:00 |

## Code Metrics

- **Implementation files**: claims.ts, cli.ts, engine.ts, pricing.ts, types.ts
- **Implementation LOC** (total): 327
- **Test files**: claims.spec.ts, cli.spec.ts, engine.spec.ts, pricing.spec.ts
- **Test LOC** (total): 450
- **Active tests**: 42
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (42 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_13-55-39_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_13-55-39_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash

 ✓ src/pricing.spec.ts  (22 tests) 6ms
 ✓ src/claims.spec.ts  (11 tests) 16ms
 ✓ src/engine.spec.ts  (5 tests) 5ms
 ✓ src/cli.spec.ts  (4 tests) 2338ms

 Test Files  4 passed (4)
      Tests  42 passed (42)
   Start at  14:01:53
   Duration  3.36s (transform 147ms, setup 0ms, collect 167ms, tests 2.37s, environment 1ms, prepare 296ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 87% |
| Branches | 96% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 69 | ×1 | 69 |
| Invocations | 96 | ×2 | 192 |
| Conditionals | 20 | ×4 | 80 |
| Loops | 13 | ×5 | 65 |
| Assignments | 71 | ×6 | 426 |
| **Total Mass** | | | **832** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 272 |
| Functions | 18 |
| Longest Function | 19 lines |
| Avg LOC/Function | 8.00 |
| Median LOC/Function | 6.00 |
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
| McCabe (Cyclomatic) | 4 | 1.96 | 0 |
| Cognitive (SonarJS) | 5 | 2.54 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 1431069 |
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


