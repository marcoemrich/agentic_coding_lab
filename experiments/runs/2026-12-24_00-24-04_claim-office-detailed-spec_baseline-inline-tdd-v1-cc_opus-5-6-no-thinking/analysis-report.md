# Analysis Report: 2026-12-24_00-24-04_claim-office-detailed-spec_baseline-inline-tdd-v1-cc_opus-5-6-no-thinking

Generated: 2026-12-24T00:35:51+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-detailed-spec |
| Workflow | baseline-inline-tdd-v1-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 113s |
| Started | 2026-12-24T00:24:04+01:00 |
| Ended | 2026-12-24T00:25:57+01:00 |

## Code Metrics

- **Implementation files**: catalog.ts, cli.ts, policy.ts, premium.ts, scenario.ts
- **Implementation LOC** (total): 216
- **Test files**: cli.spec.ts, policy.spec.ts, premium.spec.ts
- **Test LOC** (total): 212
- **Active tests**: 19
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (55 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_00-24-04_claim-office-detailed-spec_baseline-inline-tdd-v1-cc_opus-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_00-24-04_claim-office-detailed-spec_baseline-inline-tdd-v1-cc_opus-5-6-no-thinking

 ✓ src/policy.spec.ts  (18 tests) 6ms
 ✓ src/premium.spec.ts  (29 tests) 6ms
 ✓ src/cli.spec.ts  (8 tests) 1307ms

 Test Files  3 passed (3)
      Tests  55 passed (55)
   Start at  00:35:52
   Duration  2.01s (transform 79ms, setup 0ms, collect 83ms, tests 1.32s, environment 0ms, prepare 228ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 69% |
| Branches | 95% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 67 | ×1 | 67 |
| Invocations | 65 | ×2 | 130 |
| Conditionals | 15 | ×4 | 60 |
| Loops | 9 | ×5 | 45 |
| Assignments | 48 | ×6 | 288 |
| **Total Mass** | | | **590** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 183 |
| Functions | 13 |
| Longest Function | 31 lines |
| Avg LOC/Function | 8.92 |
| Median LOC/Function | 7.00 |
| Imports | 7 |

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
| McCabe (Cyclomatic) | 5 | 1.70 | 0 |
| Cognitive (SonarJS) | 3 | 1.62 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 984172 |
| Context Utilization | 28% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 8 |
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


