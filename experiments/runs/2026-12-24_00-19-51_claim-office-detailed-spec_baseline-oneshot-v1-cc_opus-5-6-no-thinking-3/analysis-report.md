# Analysis Report: 2026-12-24_00-19-51_claim-office-detailed-spec_baseline-oneshot-v1-cc_opus-5-6-no-thinking-3

Generated: 2026-12-24T00:40:08+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-detailed-spec |
| Workflow | baseline-oneshot-v1-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 89s |
| Started | 2026-12-24T00:19:51+01:00 |
| Ended | 2026-12-24T00:21:21+01:00 |

## Code Metrics

- **Implementation files**: catalog.ts, cli.ts, parse.ts, policy.ts, premium.ts, scenario.ts
- **Implementation LOC** (total): 301
- **Test files**: cli.spec.ts, scenario.spec.ts
- **Test LOC** (total): 148
- **Active tests**: 8
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (47 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_00-19-51_claim-office-detailed-spec_baseline-oneshot-v1-cc_opus-5-6-no-thinking-3
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_00-19-51_claim-office-detailed-spec_baseline-oneshot-v1-cc_opus-5-6-no-thinking-3

 ✓ src/scenario.spec.ts  (43 tests) 11ms
 ✓ src/cli.spec.ts  (4 tests) 973ms

 Test Files  2 passed (2)
      Tests  47 passed (47)
   Start at  00:40:09
   Duration  1.70s (transform 157ms, setup 0ms, collect 199ms, tests 984ms, environment 0ms, prepare 204ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 90% |
| Branches | 93% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 80 | ×1 | 80 |
| Invocations | 116 | ×2 | 232 |
| Conditionals | 23 | ×4 | 92 |
| Loops | 12 | ×5 | 60 |
| Assignments | 61 | ×6 | 366 |
| **Total Mass** | | | **830** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 252 |
| Functions | 22 |
| Longest Function | 20 lines |
| Avg LOC/Function | 7.73 |
| Median LOC/Function | 6.50 |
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
| McCabe (Cyclomatic) | 6 | 2.03 | 0 |
| Cognitive (SonarJS) | 6 | 1.88 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 356598 |
| Context Utilization | 25% |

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


