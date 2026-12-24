# Analysis Report: 2026-12-23_00-42-50_claim-office-prose_baseline-oneshot-v1-pi_minimax-m3

Generated: 2026-12-22T23:44:46+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | minimax-m3 |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 114s |
| Started | 2026-12-23T00:42:51+01:00 |
| Ended | 2026-12-23T00:44:46+01:00 |

## Code Metrics

- **Implementation files**: claimOffice.ts, cli.ts, node-shims.d.ts
- **Implementation LOC** (total): 322
- **Test files**: claimOffice.spec.ts
- **Test LOC** (total): 252
- **Active tests**: 16
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (16 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-23_00-42-50_claim-office-prose_baseline-oneshot-v1-pi_minimax-m3
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-23_00-42-50_claim-office-prose_baseline-oneshot-v1-pi_minimax-m3

 ✓ src/claimOffice.spec.ts  (16 tests) 6ms

 Test Files  1 passed (1)
      Tests  16 passed (16)
   Start at  23:44:47
   Duration  303ms (transform 72ms, setup 0ms, collect 63ms, tests 6ms, environment 0ms, prepare 72ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 93% |
| Branches | 95% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 63 | ×1 | 63 |
| Invocations | 87 | ×2 | 174 |
| Conditionals | 14 | ×4 | 56 |
| Loops | 10 | ×5 | 50 |
| Assignments | 57 | ×6 | 342 |
| **Total Mass** | | | **685** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 252 |
| Functions | 17 |
| Longest Function | 26 lines |
| Avg LOC/Function | 9.41 |
| Median LOC/Function | 6.00 |
| Imports | 2 |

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
| McCabe (Cyclomatic) | 5 | 1.86 | 0 |
| Cognitive (SonarJS) | 5 | 2.11 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 826035 |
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


