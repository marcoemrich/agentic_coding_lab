# Analysis Report: 2026-12-24_07-31-16_claim-office-example-mapping_exact-ptdd-v1-cc_sonnet-5-6-no-thinking

Generated: 2026-12-24T06:43:20+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1-cc |
| Model | sonnet-5-6-no-thinking |
| Model Version(s) | claude-sonnet-5-6 |
| Thinking | unknown |
| Duration | 723s |
| Started | 2026-12-24T07:31:16+01:00 |
| Ended | 2026-12-24T07:43:20+01:00 |

## Code Metrics

- **Implementation files**: claim-office.ts, claim.ts, cli.ts, money.ts, premium.ts, price-list.ts
- **Implementation LOC** (total): 171
- **Test files**: claim-office.spec.ts, cli.spec.ts
- **Test LOC** (total): 245
- **Active tests**: 49
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (49 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_07-31-16_claim-office-example-mapping_exact-ptdd-v1-cc_sonnet-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_07-31-16_claim-office-example-mapping_exact-ptdd-v1-cc_sonnet-5-6-no-thinking

 ✓ src/claim-office.spec.ts  (44 tests) 11ms
 ✓ src/cli.spec.ts  (5 tests) 1305ms

 Test Files  2 passed (2)
      Tests  49 passed (49)
   Start at  06:43:21
   Duration  1.85s (transform 105ms, setup 0ms, collect 107ms, tests 1.32s, environment 0ms, prepare 149ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 93% |
| Branches | 97% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 58 | ×1 | 58 |
| Invocations | 63 | ×2 | 126 |
| Conditionals | 15 | ×4 | 60 |
| Loops | 7 | ×5 | 35 |
| Assignments | 44 | ×6 | 264 |
| **Total Mass** | | | **543** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 145 |
| Functions | 15 |
| Longest Function | 12 lines |
| Avg LOC/Function | 4.93 |
| Median LOC/Function | 5.00 |
| Imports | 9 |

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
| McCabe (Cyclomatic) | 3 | 1.71 | 0 |
| Cognitive (SonarJS) | 2 | 1.50 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 25174407 |
| Context Utilization | 59% |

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
| Predictions Correct | 4 |
| Predictions Total | 4 |
| Accuracy | 100% |

_Counts come from the red-phase agent's own 'Correct'/'Incorrect' markers and may be biased._

### Refactoring Metrics

| Metric | Value |
|--------|-------|
| Refactorings Applied | 0 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


