# Analysis Report: 2026-12-25_10-08-22_claim-office-example-mapping_exact-ptdd-v1.3-verification-split-checked-prediction-cc_opus-5-6-no-thinking

Generated: 2026-12-25T09:21:26+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.3-verification-split-checked-prediction-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 783s |
| Started | 2026-12-25T10:08:22+01:00 |
| Ended | 2026-12-25T10:21:26+01:00 |

## Code Metrics

- **Implementation files**: claim-office.ts, claim.ts, cli.ts, item.ts, policy.ts, premium.ts, price-list.ts
- **Implementation LOC** (total): 229
- **Test files**: claim-office.spec.ts, cli.spec.ts
- **Test LOC** (total): 327
- **Active tests**: 60
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (60 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-25_10-08-22_claim-office-example-mapping_exact-ptdd-v1.3-verification-split-checked-prediction-cc_opus-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-25_10-08-22_claim-office-example-mapping_exact-ptdd-v1.3-verification-split-checked-prediction-cc_opus-5-6-no-thinking

 ✓ src/claim-office.spec.ts  (55 tests) 12ms
 ✓ src/cli.spec.ts  (5 tests) 582ms

 Test Files  2 passed (2)
      Tests  60 passed (60)
   Start at  09:21:27
   Duration  1.09s (transform 83ms, setup 0ms, collect 93ms, tests 594ms, environment 1ms, prepare 145ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 94% |
| Branches | 98% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 60 | ×1 | 60 |
| Invocations | 78 | ×2 | 156 |
| Conditionals | 15 | ×4 | 60 |
| Loops | 7 | ×5 | 35 |
| Assignments | 47 | ×6 | 282 |
| **Total Mass** | | | **593** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 193 |
| Functions | 20 |
| Longest Function | 12 lines |
| Avg LOC/Function | 5.40 |
| Median LOC/Function | 5.00 |
| Imports | 12 |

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
| McCabe (Cyclomatic) | 3 | 1.50 | 0 |
| Cognitive (SonarJS) | 2 | 1.33 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 16845320 |
| Context Utilization | 59% |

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


