# Analysis Report: 2026-12-23_00-41-25_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash-4

Generated: 2026-12-22T23:43:17+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | deepseek-v4-1-flash |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 111s |
| Started | 2026-12-23T00:41:25+01:00 |
| Ended | 2026-12-23T00:43:17+01:00 |

## Code Metrics

- **Implementation files**: claims.ts, cli.ts, constants.ts, engine.ts, fraction.ts, index.ts, policies.ts, pricing.ts, types.ts
- **Implementation LOC** (total): 312
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 88
- **Active tests**: 7
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (7 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-23_00-41-25_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash-4
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-23_00-41-25_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash-4

 ✓ src/claim-office.spec.ts  (7 tests) 755ms

 Test Files  1 passed (1)
      Tests  7 passed (7)
   Start at  23:43:19
   Duration  1.31s (transform 142ms, setup 0ms, collect 174ms, tests 755ms, environment 0ms, prepare 160ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 92% |
| Branches | 89% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 84 | ×1 | 84 |
| Invocations | 77 | ×2 | 154 |
| Conditionals | 14 | ×4 | 56 |
| Loops | 7 | ×5 | 35 |
| Assignments | 84 | ×6 | 504 |
| **Total Mass** | | | **833** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 270 |
| Functions | 24 |
| Longest Function | 13 lines |
| Avg LOC/Function | 5.79 |
| Median LOC/Function | 5.50 |
| Imports | 15 |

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
| McCabe (Cyclomatic) | 5 | 1.72 | 0 |
| Cognitive (SonarJS) | 3 | 1.73 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 129874 |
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


