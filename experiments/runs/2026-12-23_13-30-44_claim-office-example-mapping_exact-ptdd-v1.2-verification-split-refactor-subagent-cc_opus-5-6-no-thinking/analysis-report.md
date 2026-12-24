# Analysis Report: 2026-12-23_13-30-44_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-6-no-thinking

Generated: 2026-12-24T00:37:31+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.2-verification-split-refactor-subagent-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 2307s |
| Started | 2026-12-23T13:30:44+01:00 |
| Ended | 2026-12-23T14:09:12+01:00 |

## Code Metrics

- **Implementation files**: claim-payout.ts, cli.ts, damage-amount.ts, damage-coverage.ts, damage-reimbursement.ts, item-risk-surcharge.ts, item.ts, office-favor-rounding.ts, percentage.ts, policy-base-premium.ts, policy-cap.ts, policy-wide-modifiers.ts, policy.ts, price-list.ts, quote-premium.ts, scenario.ts
- **Implementation LOC** (total): 334
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 427
- **Active tests**: 63
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (63 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-23_13-30-44_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-23_13-30-44_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-6-no-thinking

 ✓ src/claim-office.spec.ts  (63 tests) 1917ms

 Test Files  1 passed (1)
      Tests  63 passed (63)
   Start at  00:37:33
   Duration  2.87s (transform 296ms, setup 1ms, collect 249ms, tests 1.92s, environment 0ms, prepare 250ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 92% |
| Branches | 98% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 81 | ×1 | 81 |
| Invocations | 120 | ×2 | 240 |
| Conditionals | 12 | ×4 | 48 |
| Loops | 7 | ×5 | 35 |
| Assignments | 42 | ×6 | 252 |
| **Total Mass** | | | **656** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 274 |
| Functions | 37 |
| Longest Function | 15 lines |
| Avg LOC/Function | 4.32 |
| Median LOC/Function | 3.00 |
| Imports | 32 |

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
| McCabe (Cyclomatic) | 2 | 1.25 | 0 |
| Cognitive (SonarJS) | 1 | 1.00 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 39500696 |
| Context Utilization | 89% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 7 |
| Avg Cycle Time | 37.18s |
| Avg Red Phase | 0s |
| Avg Green Phase | 0s |
| Avg Refactor Phase | 37.18s |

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
| Refactorings Applied | 30 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


