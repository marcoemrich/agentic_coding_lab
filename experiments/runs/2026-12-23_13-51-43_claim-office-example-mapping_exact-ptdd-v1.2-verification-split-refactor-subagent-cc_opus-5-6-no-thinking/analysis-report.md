# Analysis Report: 2026-12-23_13-51-43_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-6-no-thinking

Generated: 2026-12-24T00:38:38+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.2-verification-split-refactor-subagent-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 2087s |
| Started | 2026-12-23T13:51:43+01:00 |
| Ended | 2026-12-23T14:26:30+01:00 |

## Code Metrics

- **Implementation files**: base-premium.ts, claim-office.ts, claim-settlement.ts, cli.ts, damage-coverage.ts, damage-reimbursement.ts, percentage.ts, policy-modifiers.ts, policy.ts, premium.ts, price-list.ts, risk-surcharge.ts
- **Implementation LOC** (total): 360
- **Test files**: claim-office.spec.ts, cli.spec.ts
- **Test LOC** (total): 381
- **Active tests**: 53
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (53 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-23_13-51-43_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-23_13-51-43_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-6-no-thinking

 ✓ src/claim-office.spec.ts  (50 tests) 26ms
 ✓ src/cli.spec.ts  (3 tests) 1070ms

 Test Files  2 passed (2)
      Tests  53 passed (53)
   Start at  00:38:40
   Duration  2.02s (transform 204ms, setup 0ms, collect 267ms, tests 1.10s, environment 0ms, prepare 234ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 93% |
| Branches | 98% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 74 | ×1 | 74 |
| Invocations | 124 | ×2 | 248 |
| Conditionals | 12 | ×4 | 48 |
| Loops | 8 | ×5 | 40 |
| Assignments | 48 | ×6 | 288 |
| **Total Mass** | | | **698** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 294 |
| Functions | 38 |
| Longest Function | 13 lines |
| Avg LOC/Function | 4.79 |
| Median LOC/Function | 3.00 |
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
| McCabe (Cyclomatic) | 3 | 1.27 | 0 |
| Cognitive (SonarJS) | 2 | 1.08 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 29739785 |
| Context Utilization | 85% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 37 |
| Avg Cycle Time | 41.23s |
| Avg Red Phase | 0s |
| Avg Green Phase | 0s |
| Avg Refactor Phase | 41.23s |

### Prediction Accuracy (Guessing Game) — Self-Reported

| Metric | Value |
|--------|-------|
| Predictions Correct | 36 |
| Predictions Total | 36 |
| Accuracy | 100% |

_Counts come from the red-phase agent's own 'Correct'/'Incorrect' markers and may be biased._

### Refactoring Metrics

| Metric | Value |
|--------|-------|
| Refactorings Applied | 26 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


