# Analysis Report: 2026-12-24_07-12-01_claim-office-example-mapping_exact-ptdd-v1-cc_sonnet-5-6-no-thinking

Generated: 2026-12-24T06:27:08+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1-cc |
| Model | sonnet-5-6-no-thinking |
| Model Version(s) | claude-sonnet-5-6 |
| Thinking | unknown |
| Duration | 906s |
| Started | 2026-12-24T07:12:02+01:00 |
| Ended | 2026-12-24T07:27:08+01:00 |

## Code Metrics

- **Implementation files**: claim-office.ts, claim.ts, cli.ts, item.ts, premium.ts, price-list.ts, reimbursement.ts, rounding.ts
- **Implementation LOC** (total): 211
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 251
- **Active tests**: 55
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (55 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_07-12-01_claim-office-example-mapping_exact-ptdd-v1-cc_sonnet-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_07-12-01_claim-office-example-mapping_exact-ptdd-v1-cc_sonnet-5-6-no-thinking

 ✓ src/claim-office.spec.ts  (55 tests) 662ms

 Test Files  1 passed (1)
      Tests  55 passed (55)
   Start at  06:27:09
   Duration  931ms (transform 78ms, setup 1ms, collect 68ms, tests 662ms, environment 0ms, prepare 66ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 94% |
| Branches | 98% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 62 | ×1 | 62 |
| Invocations | 73 | ×2 | 146 |
| Conditionals | 13 | ×4 | 52 |
| Loops | 7 | ×5 | 35 |
| Assignments | 56 | ×6 | 336 |
| **Total Mass** | | | **631** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 176 |
| Functions | 21 |
| Longest Function | 12 lines |
| Avg LOC/Function | 4.19 |
| Median LOC/Function | 4.00 |
| Imports | 13 |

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
| McCabe (Cyclomatic) | 3 | 1.34 | 0 |
| Cognitive (SonarJS) | 2 | 1.38 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 34993757 |
| Context Utilization | 71% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 1 |
| Avg Cycle Time | 6.47s |
| Avg Red Phase | 6.47s |
| Avg Green Phase | 0s |
| Avg Refactor Phase | 0s |

### Prediction Accuracy (Guessing Game) — Self-Reported

| Metric | Value |
|--------|-------|
| Predictions Correct | 6 |
| Predictions Total | 6 |
| Accuracy | 100% |

_Counts come from the red-phase agent's own 'Correct'/'Incorrect' markers and may be biased._

### Refactoring Metrics

| Metric | Value |
|--------|-------|
| Refactorings Applied | 0 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 1 |


