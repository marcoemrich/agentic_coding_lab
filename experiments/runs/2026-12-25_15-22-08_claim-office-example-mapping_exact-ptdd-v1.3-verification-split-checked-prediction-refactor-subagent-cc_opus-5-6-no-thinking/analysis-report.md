# Analysis Report: 2026-12-25_15-22-08_claim-office-example-mapping_exact-ptdd-v1.3-verification-split-checked-prediction-refactor-subagent-cc_opus-5-6-no-thinking

Generated: 2026-12-25T14:47:18+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.3-verification-split-checked-prediction-refactor-subagent-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 1509s |
| Started | 2026-12-25T15:22:08+01:00 |
| Ended | 2026-12-25T15:47:18+01:00 |

## Code Metrics

- **Implementation files**: base-premium.ts, claim-office.ts, claim-settlement.ts, cli.ts, damage-assignment.ts, desired-payout.ts, item-risk-surcharges.ts, item.ts, percentage.ts, policy-wide-modifiers.ts, policy.ts, premium.ts, price-list.ts, reimbursement.ts, rounding.ts
- **Implementation LOC** (total): 327
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 299
- **Active tests**: 48
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (48 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-25_15-22-08_claim-office-example-mapping_exact-ptdd-v1.3-verification-split-checked-prediction-refactor-subagent-cc_opus-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-25_15-22-08_claim-office-example-mapping_exact-ptdd-v1.3-verification-split-checked-prediction-refactor-subagent-cc_opus-5-6-no-thinking

 ✓ src/claim-office.spec.ts  (48 tests) 960ms

 Test Files  1 passed (1)
      Tests  48 passed (48)
   Start at  14:47:19
   Duration  1.29s (transform 110ms, setup 0ms, collect 121ms, tests 960ms, environment 0ms, prepare 69ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 95% |
| Branches | 98% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 87 | ×1 | 87 |
| Invocations | 115 | ×2 | 230 |
| Conditionals | 13 | ×4 | 52 |
| Loops | 9 | ×5 | 45 |
| Assignments | 46 | ×6 | 276 |
| **Total Mass** | | | **690** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 272 |
| Functions | 35 |
| Longest Function | 14 lines |
| Avg LOC/Function | 4.60 |
| Median LOC/Function | 3.00 |
| Imports | 28 |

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
| McCabe (Cyclomatic) | 3 | 1.30 | 0 |
| Cognitive (SonarJS) | 2 | 1.08 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 27980473 |
| Context Utilization | 80% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 22 |
| Avg Cycle Time | 36.36s |
| Avg Red Phase | 0s |
| Avg Green Phase | 0s |
| Avg Refactor Phase | 36.36s |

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
| Refactorings Applied | 26 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


