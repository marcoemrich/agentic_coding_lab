# Analysis Report: 2026-12-23_11-36-58_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-6-no-thinking

Generated: 2026-12-24T00:36:20+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.2-verification-split-refactor-subagent-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 1584s |
| Started | 2026-12-23T11:36:58+01:00 |
| Ended | 2026-12-23T12:03:22+01:00 |

## Code Metrics

- **Implementation files**: base-premium.ts, building-block.ts, claim.ts, cli.ts, coverage.ts, customer.ts, damage.ts, deductible.ts, item.ts, percent.ts, policy-cap.ts, policy-modifiers.ts, policy.ts, premium.ts, price-list.ts, reimbursement.ts, risk-surcharge.ts, rounding.ts, scenario.ts
- **Implementation LOC** (total): 343
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 308
- **Active tests**: 47
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (47 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-23_11-36-58_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-23_11-36-58_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-6-no-thinking

 ✓ src/claim-office.spec.ts  (47 tests) 906ms

 Test Files  1 passed (1)
      Tests  47 passed (47)
   Start at  00:36:22
   Duration  1.65s (transform 243ms, setup 0ms, collect 263ms, tests 906ms, environment 0ms, prepare 192ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 93% |
| Branches | 98% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 87 | ×1 | 87 |
| Invocations | 127 | ×2 | 254 |
| Conditionals | 14 | ×4 | 56 |
| Loops | 9 | ×5 | 45 |
| Assignments | 50 | ×6 | 300 |
| **Total Mass** | | | **742** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 284 |
| Functions | 40 |
| Longest Function | 9 lines |
| Avg LOC/Function | 4.20 |
| Median LOC/Function | 3.00 |
| Imports | 38 |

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
| McCabe (Cyclomatic) | 3 | 1.25 | 0 |
| Cognitive (SonarJS) | 2 | 1.18 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 35726618 |
| Context Utilization | 85% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 19 |
| Avg Cycle Time | 32.97s |
| Avg Red Phase | 0s |
| Avg Green Phase | 0s |
| Avg Refactor Phase | 32.97s |

### Prediction Accuracy (Guessing Game) — Self-Reported

| Metric | Value |
|--------|-------|
| Predictions Correct | 8 |
| Predictions Total | 8 |
| Accuracy | 100% |

_Counts come from the red-phase agent's own 'Correct'/'Incorrect' markers and may be biased._

### Refactoring Metrics

| Metric | Value |
|--------|-------|
| Refactorings Applied | 28 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


