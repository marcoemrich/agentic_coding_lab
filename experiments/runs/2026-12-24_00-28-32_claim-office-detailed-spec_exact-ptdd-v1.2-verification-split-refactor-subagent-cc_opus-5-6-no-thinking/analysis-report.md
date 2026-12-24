# Analysis Report: 2026-12-24_00-28-32_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-6-no-thinking

Generated: 2026-12-24T00:36:53+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-detailed-spec |
| Workflow | exact-ptdd-v1.2-verification-split-refactor-subagent-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 2192s |
| Started | 2026-12-24T00:28:32+01:00 |
| Ended | 2026-12-24T01:05:04+01:00 |

## Code Metrics

- **Implementation files**: claim-office.ts, claim.ts, cli.ts, damage-assignment.ts, enchantment.ts, item-surcharges.ts, item-tariff.ts, percentage.ts, policy-base-premium.ts, policy-cap.ts, policy.ts, premium.ts, reimbursement.ts, scenario.ts
- **Implementation LOC** (total): 344
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 351
- **Active tests**: 60
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (60 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_00-28-32_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_00-28-32_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-6-no-thinking

 ✓ src/claim-office.spec.ts  (60 tests) 831ms

 Test Files  1 passed (1)
      Tests  60 passed (60)
   Start at  00:36:55
   Duration  1.68s (transform 264ms, setup 0ms, collect 341ms, tests 831ms, environment 1ms, prepare 162ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 91% |
| Branches | 98% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 82 | ×1 | 82 |
| Invocations | 123 | ×2 | 246 |
| Conditionals | 11 | ×4 | 44 |
| Loops | 8 | ×5 | 40 |
| Assignments | 49 | ×6 | 294 |
| **Total Mass** | | | **706** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 287 |
| Functions | 37 |
| Longest Function | 12 lines |
| Avg LOC/Function | 4.76 |
| Median LOC/Function | 4.00 |
| Imports | 31 |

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
| McCabe (Cyclomatic) | 2 | 1.27 | 0 |
| Cognitive (SonarJS) | 1 | 1.00 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 40103209 |
| Context Utilization | 92% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 35 |
| Avg Cycle Time | 34.09s |
| Avg Red Phase | 0s |
| Avg Green Phase | 0s |
| Avg Refactor Phase | 34.09s |

### Prediction Accuracy (Guessing Game) — Self-Reported

| Metric | Value |
|--------|-------|
| Predictions Correct | 32 |
| Predictions Total | 32 |
| Accuracy | 100% |

_Counts come from the red-phase agent's own 'Correct'/'Incorrect' markers and may be biased._

### Refactoring Metrics

| Metric | Value |
|--------|-------|
| Refactorings Applied | 35 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


