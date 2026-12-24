# Analysis Report: 2026-12-24_00-28-15_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-6-no-thinking

Generated: 2026-12-24T00:36:20+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-detailed-spec |
| Workflow | exact-ptdd-v1.2-verification-split-refactor-subagent-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 1544s |
| Started | 2026-12-24T00:28:15+01:00 |
| Ended | 2026-12-24T00:54:00+01:00 |

## Code Metrics

- **Implementation files**: base-premium.ts, claim-office.ts, claim-settlement.ts, cli.ts, damage-amount.ts, damage-matching.ts, item-catalogue.ts, node-builtins.d.ts, percentage.ts, policy-modifiers.ts, policy.ts, premium.ts, reimbursement.ts, risk-surcharge.ts, rounding.ts, scenario.ts
- **Implementation LOC** (total): 300
- **Test files**: claim-office.spec.ts, cli.spec.ts
- **Test LOC** (total): 347
- **Active tests**: 61
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (61 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_00-28-15_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_00-28-15_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-6-no-thinking

 ✓ src/claim-office.spec.ts  (58 tests) 25ms
 ✓ src/cli.spec.ts  (3 tests) 915ms

 Test Files  2 passed (2)
      Tests  61 passed (61)
   Start at  00:36:21
   Duration  1.88s (transform 179ms, setup 3ms, collect 247ms, tests 940ms, environment 0ms, prepare 274ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 92% |
| Branches | 98% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 83 | ×1 | 83 |
| Invocations | 96 | ×2 | 192 |
| Conditionals | 14 | ×4 | 56 |
| Loops | 9 | ×5 | 45 |
| Assignments | 50 | ×6 | 300 |
| **Total Mass** | | | **676** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 247 |
| Functions | 28 |
| Longest Function | 11 lines |
| Avg LOC/Function | 4.18 |
| Median LOC/Function | 3.00 |
| Imports | 30 |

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
| McCabe (Cyclomatic) | 5 | 1.38 | 0 |
| Cognitive (SonarJS) | 2 | 1.22 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 26351993 |
| Context Utilization | 86% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 41 |
| Avg Cycle Time | 31.44s |
| Avg Red Phase | 0s |
| Avg Green Phase | 0s |
| Avg Refactor Phase | 31.44s |

### Prediction Accuracy (Guessing Game) — Self-Reported

| Metric | Value |
|--------|-------|
| Predictions Correct | 56 |
| Predictions Total | 56 |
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


