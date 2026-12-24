# Analysis Report: 2026-12-24_00-23-59_claim-office-detailed-spec_baseline-inline-tdd-v1-cc_opus-5-6-no-thinking

Generated: 2026-12-24T00:39:58+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-detailed-spec |
| Workflow | baseline-inline-tdd-v1-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 105s |
| Started | 2026-12-24T00:23:59+01:00 |
| Ended | 2026-12-24T00:25:45+01:00 |

## Code Metrics

- **Implementation files**: catalog.ts, cli.ts, input.ts, policy.ts, premium.ts, scenario.ts
- **Implementation LOC** (total): 277
- **Test files**: cli.spec.ts, policy.spec.ts, premium.spec.ts
- **Test LOC** (total): 249
- **Active tests**: 25
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (68 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_00-23-59_claim-office-detailed-spec_baseline-inline-tdd-v1-cc_opus-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_00-23-59_claim-office-detailed-spec_baseline-inline-tdd-v1-cc_opus-5-6-no-thinking

 ✓ src/premium.spec.ts  (30 tests) 11ms
 ✓ src/cli.spec.ts  (19 tests) 2779ms
 ✓ src/policy.spec.ts  (19 tests) 6ms

 Test Files  3 passed (3)
      Tests  68 passed (68)
   Start at  00:39:59
   Duration  3.95s (transform 138ms, setup 0ms, collect 155ms, tests 2.80s, environment 0ms, prepare 310ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 51% |
| Branches | 92% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 90 | ×1 | 90 |
| Invocations | 105 | ×2 | 210 |
| Conditionals | 22 | ×4 | 88 |
| Loops | 11 | ×5 | 55 |
| Assignments | 57 | ×6 | 342 |
| **Total Mass** | | | **785** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 232 |
| Functions | 21 |
| Longest Function | 17 lines |
| Avg LOC/Function | 7.43 |
| Median LOC/Function | 6.00 |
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
| McCabe (Cyclomatic) | 5 | 1.96 | 0 |
| Cognitive (SonarJS) | 2 | 1.47 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 614814 |
| Context Utilization | 27% |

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


