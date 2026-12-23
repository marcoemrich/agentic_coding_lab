# Analysis Report: 2026-12-23_00-41-25_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash-5

Generated: 2026-12-22T23:42:32+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | deepseek-v4-1-flash |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 66s |
| Started | 2026-12-23T00:41:25+01:00 |
| Ended | 2026-12-23T00:42:31+01:00 |

## Code Metrics

- **Implementation files**: claimOffice.ts, cli.ts
- **Implementation LOC** (total): 291
- **Test files**: claimOffice.spec.ts
- **Test LOC** (total): 130
- **Active tests**: 4
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (4 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-23_00-41-25_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash-5
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-23_00-41-25_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash-5

 ✓ src/claimOffice.spec.ts  (4 tests) 5ms

 Test Files  1 passed (1)
      Tests  4 passed (4)
   Start at  23:42:33
   Duration  319ms (transform 70ms, setup 0ms, collect 56ms, tests 5ms, environment 0ms, prepare 103ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 88% |
| Branches | 90% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 66 | ×1 | 66 |
| Invocations | 81 | ×2 | 162 |
| Conditionals | 17 | ×4 | 68 |
| Loops | 12 | ×5 | 60 |
| Assignments | 57 | ×6 | 342 |
| **Total Mass** | | | **698** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 231 |
| Functions | 13 |
| Longest Function | 32 lines |
| Avg LOC/Function | 10.92 |
| Median LOC/Function | 7.00 |
| Imports | 1 |

## Code Smells

| Category | Count |
|----------|-------|
| Complexity | 0 |
| Duplication | 0 |
| Magic Numbers | 11 |
| Code Quality | 0 |
| **Total** | **11** |

## Complexity Scores

| Metric | Max | Avg | High (>10) |
|--------|-----|-----|---------------------------|
| McCabe (Cyclomatic) | 5 | 2.15 | 0 |
| Cognitive (SonarJS) | 8 | 2.36 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 106669 |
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


