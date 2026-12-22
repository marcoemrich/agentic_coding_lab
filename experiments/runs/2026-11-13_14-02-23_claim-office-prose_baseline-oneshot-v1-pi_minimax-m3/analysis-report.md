# Analysis Report: 2026-11-13_14-02-23_claim-office-prose_baseline-oneshot-v1-pi_minimax-m3

Generated: 2026-11-13T14:05:32+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | minimax-m3 |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 184s |
| Started | 2026-11-13T14:02:24+00:00 |
| Ended | 2026-11-13T14:05:32+00:00 |

## Code Metrics

- **Implementation files**: claims.ts, cli.ts, node-shims.d.ts, premium.ts, pricing.ts, scenario.ts, types.ts
- **Implementation LOC** (total): 376
- **Test files**: claims.spec.ts, cli.spec.ts, premium.spec.ts, pricing.spec.ts, scenario.spec.ts
- **Test LOC** (total): 392
- **Active tests**: 39
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (39 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_14-02-23_claim-office-prose_baseline-oneshot-v1-pi_minimax-m3
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_14-02-23_claim-office-prose_baseline-oneshot-v1-pi_minimax-m3

 ✓ src/pricing.spec.ts  (13 tests) 6ms
 ✓ src/claims.spec.ts  (8 tests) 5ms
 ✓ src/scenario.spec.ts  (5 tests) 6ms
 ✓ src/premium.spec.ts  (10 tests) 7ms
 ✓ src/cli.spec.ts  (3 tests) 184ms

 Test Files  5 passed (5)
      Tests  39 passed (39)
   Start at  14:05:34
   Duration  1.78s (transform 192ms, setup 0ms, collect 243ms, tests 208ms, environment 1ms, prepare 521ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 91% |
| Branches | 93% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 76 | ×1 | 76 |
| Invocations | 115 | ×2 | 230 |
| Conditionals | 24 | ×4 | 96 |
| Loops | 13 | ×5 | 65 |
| Assignments | 70 | ×6 | 420 |
| **Total Mass** | | | **887** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 314 |
| Functions | 26 |
| Longest Function | 22 lines |
| Avg LOC/Function | 6.42 |
| Median LOC/Function | 3.00 |
| Imports | 11 |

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
| McCabe (Cyclomatic) | 5 | 1.65 | 0 |
| Cognitive (SonarJS) | 3 | 1.40 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 1244633 |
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


