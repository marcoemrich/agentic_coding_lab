# Analysis Report: 2026-11-13_13-47-45_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash

Generated: 2026-11-13T13:57:21+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | deepseek-v4-1-flash |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 572s |
| Started | 2026-11-13T13:47:46+00:00 |
| Ended | 2026-11-13T13:57:21+00:00 |

## Code Metrics

- **Implementation files**: claims.ts, cli.ts, execute.ts, node-globals.d.ts, office.ts, premium.ts, price-list.ts, types.ts
- **Implementation LOC** (total): 327
- **Test files**: execute.spec.ts, office.spec.ts
- **Test LOC** (total): 330
- **Active tests**: 39
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (39 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_13-47-45_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_13-47-45_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash

 ✓ src/office.spec.ts  (32 tests) 9ms
 ✓ src/execute.spec.ts  (7 tests) 5ms

 Test Files  2 passed (2)
      Tests  39 passed (39)
   Start at  13:57:22
   Duration  527ms (transform 109ms, setup 1ms, collect 99ms, tests 14ms, environment 0ms, prepare 146ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 92% |
| Branches | 96% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 72 | ×1 | 72 |
| Invocations | 86 | ×2 | 172 |
| Conditionals | 16 | ×4 | 64 |
| Loops | 20 | ×5 | 100 |
| Assignments | 80 | ×6 | 480 |
| **Total Mass** | | | **888** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 254 |
| Functions | 23 |
| Longest Function | 18 lines |
| Avg LOC/Function | 4.83 |
| Median LOC/Function | 2.00 |
| Imports | 10 |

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
| McCabe (Cyclomatic) | 4 | 1.84 | 0 |
| Cognitive (SonarJS) | 3 | 1.60 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 1855880 |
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


