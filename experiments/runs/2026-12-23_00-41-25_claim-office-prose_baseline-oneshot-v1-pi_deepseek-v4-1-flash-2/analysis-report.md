# Analysis Report: 2026-12-23_00-41-25_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash-2

Generated: 2026-12-22T23:42:56+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | deepseek-v4-1-flash |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 89s |
| Started | 2026-12-23T00:41:25+01:00 |
| Ended | 2026-12-23T00:42:55+01:00 |

## Code Metrics

- **Implementation files**: claimOffice.ts, cli.ts, node-env.d.ts, types.ts
- **Implementation LOC** (total): 309
- **Test files**: claimOffice.spec.ts
- **Test LOC** (total): 76
- **Active tests**: 4
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (4 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-23_00-41-25_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash-2
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-23_00-41-25_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash-2

 ✓ src/claimOffice.spec.ts  (4 tests) 4ms

 Test Files  1 passed (1)
      Tests  4 passed (4)
   Start at  23:42:58
   Duration  465ms (transform 120ms, setup 0ms, collect 99ms, tests 4ms, environment 0ms, prepare 143ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 84% |
| Branches | 88% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 71 | ×1 | 71 |
| Invocations | 86 | ×2 | 172 |
| Conditionals | 21 | ×4 | 84 |
| Loops | 12 | ×5 | 60 |
| Assignments | 60 | ×6 | 360 |
| **Total Mass** | | | **747** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 257 |
| Functions | 13 |
| Longest Function | 32 lines |
| Avg LOC/Function | 11.85 |
| Median LOC/Function | 7.00 |
| Imports | 4 |

## Code Smells

| Category | Count |
|----------|-------|
| Complexity | 3 |
| Duplication | 0 |
| Magic Numbers | 11 |
| Code Quality | 0 |
| **Total** | **14** |

## Complexity Scores

| Metric | Max | Avg | High (>10) |
|--------|-----|-----|---------------------------|
| McCabe (Cyclomatic) | 6 | 2.26 | 0 |
| Cognitive (SonarJS) | 15 | 3.27 | 1 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 130751 |
| Context Utilization | 0% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 0 |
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


