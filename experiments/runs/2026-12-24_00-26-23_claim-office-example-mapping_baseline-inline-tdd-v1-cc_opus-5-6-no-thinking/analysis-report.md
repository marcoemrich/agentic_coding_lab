# Analysis Report: 2026-12-24_00-26-23_claim-office-example-mapping_baseline-inline-tdd-v1-cc_opus-5-6-no-thinking

Generated: 2026-12-24T00:38:04+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | baseline-inline-tdd-v1-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 84s |
| Started | 2026-12-24T00:26:23+01:00 |
| Ended | 2026-12-24T00:27:47+01:00 |

## Code Metrics

- **Implementation files**: catalog.ts, cli.ts, policy.ts, premium.ts, scenario.ts
- **Implementation LOC** (total): 192
- **Test files**: cli.spec.ts, policy.spec.ts, premium.spec.ts
- **Test LOC** (total): 205
- **Active tests**: 26
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (61 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_00-26-23_claim-office-example-mapping_baseline-inline-tdd-v1-cc_opus-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_00-26-23_claim-office-example-mapping_baseline-inline-tdd-v1-cc_opus-5-6-no-thinking

 ✓ src/policy.spec.ts  (22 tests) 6ms
 ✓ src/premium.spec.ts  (28 tests) 8ms
 ✓ src/cli.spec.ts  (11 tests) 3409ms

 Test Files  3 passed (3)
      Tests  61 passed (61)
   Start at  00:38:06
   Duration  4.63s (transform 159ms, setup 0ms, collect 189ms, tests 3.42s, environment 0ms, prepare 412ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 67% |
| Branches | 95% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 68 | ×1 | 68 |
| Invocations | 66 | ×2 | 132 |
| Conditionals | 16 | ×4 | 64 |
| Loops | 7 | ×5 | 35 |
| Assignments | 47 | ×6 | 282 |
| **Total Mass** | | | **581** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 158 |
| Functions | 13 |
| Longest Function | 26 lines |
| Avg LOC/Function | 7.15 |
| Median LOC/Function | 5.00 |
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
| McCabe (Cyclomatic) | 5 | 2.28 | 0 |
| Cognitive (SonarJS) | 4 | 1.73 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 564963 |
| Context Utilization | 27% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 4 |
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


