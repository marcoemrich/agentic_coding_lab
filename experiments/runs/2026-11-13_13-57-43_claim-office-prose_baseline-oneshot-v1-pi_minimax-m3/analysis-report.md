# Analysis Report: 2026-11-13_13-57-43_claim-office-prose_baseline-oneshot-v1-pi_minimax-m3

Generated: 2026-11-13T14:06:02+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | minimax-m3 |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 494s |
| Started | 2026-11-13T13:57:44+00:00 |
| Ended | 2026-11-13T14:06:01+00:00 |

## Code Metrics

- **Implementation files**: claims.ts, cli.ts, node-shims.d.ts, office.ts, pricing.ts, types.ts
- **Implementation LOC** (total): 542
- **Test files**: claims.spec.ts, cli.spec.ts, office.spec.ts, pricing.spec.ts
- **Test LOC** (total): 502
- **Active tests**: 46
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (46 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_13-57-43_claim-office-prose_baseline-oneshot-v1-pi_minimax-m3
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_13-57-43_claim-office-prose_baseline-oneshot-v1-pi_minimax-m3

 ✓ src/pricing.spec.ts  (22 tests) 9ms
 ✓ src/office.spec.ts  (9 tests) 6ms
 ✓ src/claims.spec.ts  (13 tests) 5ms
 ✓ src/cli.spec.ts  (2 tests) 1089ms

 Test Files  4 passed (4)
      Tests  46 passed (46)
   Start at  14:06:03
   Duration  2.20s (transform 120ms, setup 0ms, collect 145ms, tests 1.11s, environment 1ms, prepare 343ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 88% |
| Branches | 94% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 136 | ×1 | 136 |
| Invocations | 132 | ×2 | 264 |
| Conditionals | 30 | ×4 | 120 |
| Loops | 35 | ×5 | 175 |
| Assignments | 80 | ×6 | 480 |
| **Total Mass** | | | **1175** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 393 |
| Functions | 19 |
| Longest Function | 35 lines |
| Avg LOC/Function | 10.11 |
| Median LOC/Function | 6.00 |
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
| McCabe (Cyclomatic) | 6 | 2.00 | 0 |
| Cognitive (SonarJS) | 6 | 2.20 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 1245625 |
| Context Utilization | 0% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 3 |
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


