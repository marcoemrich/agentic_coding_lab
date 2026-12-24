# Analysis Report: 2026-12-24_01-55-05_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-cc_opus-5-6-no-thinking-3

Generated: 2026-12-24T01:10:29+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-detailed-spec |
| Workflow | exact-ptdd-v1.2-verification-split-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 922s |
| Started | 2026-12-24T01:55:05+01:00 |
| Ended | 2026-12-24T02:10:28+01:00 |

## Code Metrics

- **Implementation files**: catalogue.ts, claim-office.ts, claim.ts, cli.ts, invalid-input-error.ts, item.ts, percentage.ts, policy.ts, premium.ts, reimbursement.ts, risk.ts, rounding.ts
- **Implementation LOC** (total): 237
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 277
- **Active tests**: 58
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (58 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_01-55-05_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-cc_opus-5-6-no-thinking-3
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_01-55-05_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-cc_opus-5-6-no-thinking-3

 ✓ src/claim-office.spec.ts  (58 tests) 755ms

 Test Files  1 passed (1)
      Tests  58 passed (58)
   Start at  01:10:30
   Duration  1.25s (transform 170ms, setup 0ms, collect 183ms, tests 755ms, environment 0ms, prepare 130ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 94% |
| Branches | 98% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 73 | ×1 | 73 |
| Invocations | 83 | ×2 | 166 |
| Conditionals | 15 | ×4 | 60 |
| Loops | 8 | ×5 | 40 |
| Assignments | 46 | ×6 | 276 |
| **Total Mass** | | | **615** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 195 |
| Functions | 20 |
| Longest Function | 12 lines |
| Avg LOC/Function | 4.65 |
| Median LOC/Function | 4.00 |
| Imports | 25 |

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
| McCabe (Cyclomatic) | 4 | 1.45 | 0 |
| Cognitive (SonarJS) | 3 | 1.56 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 23640967 |
| Context Utilization | 60% |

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
| Tests Passed Immediately | 0 |


