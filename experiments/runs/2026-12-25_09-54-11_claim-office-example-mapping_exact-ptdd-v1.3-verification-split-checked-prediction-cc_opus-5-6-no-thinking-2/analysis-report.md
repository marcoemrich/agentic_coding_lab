# Analysis Report: 2026-12-25_09-54-11_claim-office-example-mapping_exact-ptdd-v1.3-verification-split-checked-prediction-cc_opus-5-6-no-thinking-2

Generated: 2026-12-25T09:08:38+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.3-verification-split-checked-prediction-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 866s |
| Started | 2026-12-25T09:54:11+01:00 |
| Ended | 2026-12-25T10:08:38+01:00 |

## Code Metrics

- **Implementation files**: claim-office.ts, claim-settlement.ts, cli.ts, item.ts, policy.ts, premium.ts, price-list.ts, rounding.ts
- **Implementation LOC** (total): 184
- **Test files**: claim-office.spec.ts, cli.spec.ts
- **Test LOC** (total): 297
- **Active tests**: 58
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (58 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-25_09-54-11_claim-office-example-mapping_exact-ptdd-v1.3-verification-split-checked-prediction-cc_opus-5-6-no-thinking-2
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-25_09-54-11_claim-office-example-mapping_exact-ptdd-v1.3-verification-split-checked-prediction-cc_opus-5-6-no-thinking-2

 ✓ src/claim-office.spec.ts  (53 tests) 11ms
 ✓ src/cli.spec.ts  (5 tests) 655ms

 Test Files  2 passed (2)
      Tests  58 passed (58)
   Start at  09:08:40
   Duration  1.26s (transform 134ms, setup 1ms, collect 139ms, tests 666ms, environment 0ms, prepare 153ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 93% |
| Branches | 98% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 69 | ×1 | 69 |
| Invocations | 64 | ×2 | 128 |
| Conditionals | 14 | ×4 | 56 |
| Loops | 6 | ×5 | 30 |
| Assignments | 49 | ×6 | 294 |
| **Total Mass** | | | **577** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 153 |
| Functions | 18 |
| Longest Function | 13 lines |
| Avg LOC/Function | 4.11 |
| Median LOC/Function | 4.00 |
| Imports | 16 |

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
| McCabe (Cyclomatic) | 4 | 1.50 | 0 |
| Cognitive (SonarJS) | 3 | 1.40 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 20182942 |
| Context Utilization | 64% |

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


