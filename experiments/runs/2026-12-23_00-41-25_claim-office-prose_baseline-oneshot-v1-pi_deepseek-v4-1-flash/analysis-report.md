# Analysis Report: 2026-12-23_00-41-25_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash

Generated: 2026-12-22T23:43:18+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | deepseek-v4-1-flash |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 112s |
| Started | 2026-12-23T00:41:25+01:00 |
| Ended | 2026-12-23T00:43:17+01:00 |

## Code Metrics

- **Implementation files**: catalog.ts, claims.ts, cli.ts, env.d.ts, index.ts, office.ts, premium.ts, types.ts
- **Implementation LOC** (total): 321
- **Test files**: office.spec.ts
- **Test LOC** (total): 122
- **Active tests**: 6
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (6 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-23_00-41-25_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-23_00-41-25_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash

 ✓ src/office.spec.ts  (6 tests) 9ms

 Test Files  1 passed (1)
      Tests  6 passed (6)
   Start at  23:43:19
   Duration  513ms (transform 166ms, setup 0ms, collect 167ms, tests 9ms, environment 0ms, prepare 118ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 89% |
| Branches | 90% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 74 | ×1 | 74 |
| Invocations | 92 | ×2 | 184 |
| Conditionals | 15 | ×4 | 60 |
| Loops | 7 | ×5 | 35 |
| Assignments | 63 | ×6 | 378 |
| **Total Mass** | | | **731** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 275 |
| Functions | 24 |
| Longest Function | 20 lines |
| Avg LOC/Function | 7.33 |
| Median LOC/Function | 6.50 |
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
| McCabe (Cyclomatic) | 7 | 1.67 | 0 |
| Cognitive (SonarJS) | 4 | 2.00 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 170250 |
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


