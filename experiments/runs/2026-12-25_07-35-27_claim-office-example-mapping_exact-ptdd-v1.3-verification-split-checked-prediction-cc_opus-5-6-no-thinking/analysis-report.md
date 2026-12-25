# Analysis Report: 2026-12-25_07-35-27_claim-office-example-mapping_exact-ptdd-v1.3-verification-split-checked-prediction-cc_opus-5-6-no-thinking

Generated: 2026-12-25T06:48:20+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.3-verification-split-checked-prediction-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 773s |
| Started | 2026-12-25T07:35:27+01:00 |
| Ended | 2026-12-25T07:48:20+01:00 |

## Code Metrics

- **Implementation files**: claim-office.ts, cli.ts, premium.ts, price-list.ts, reimbursement.ts, scenario.ts, sum-of.ts
- **Implementation LOC** (total): 214
- **Test files**: claim-office.spec.ts, cli.spec.ts
- **Test LOC** (total): 349
- **Active tests**: 54
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (54 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-25_07-35-27_claim-office-example-mapping_exact-ptdd-v1.3-verification-split-checked-prediction-cc_opus-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-25_07-35-27_claim-office-example-mapping_exact-ptdd-v1.3-verification-split-checked-prediction-cc_opus-5-6-no-thinking

 ✓ src/claim-office.spec.ts  (51 tests) 13ms
 ✓ src/cli.spec.ts  (3 tests) 533ms

 Test Files  2 passed (2)
      Tests  54 passed (54)
   Start at  06:48:21
   Duration  1.09s (transform 100ms, setup 0ms, collect 107ms, tests 546ms, environment 0ms, prepare 149ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 92% |
| Branches | 97% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 57 | ×1 | 57 |
| Invocations | 71 | ×2 | 142 |
| Conditionals | 14 | ×4 | 56 |
| Loops | 3 | ×5 | 15 |
| Assignments | 48 | ×6 | 288 |
| **Total Mass** | | | **558** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 181 |
| Functions | 18 |
| Longest Function | 17 lines |
| Avg LOC/Function | 5.00 |
| Median LOC/Function | 4.00 |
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
| McCabe (Cyclomatic) | 3 | 1.44 | 0 |
| Cognitive (SonarJS) | 3 | 1.62 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 18858872 |
| Context Utilization | 60% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 3 |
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


