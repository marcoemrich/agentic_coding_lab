# Analysis Report: 2026-12-24_00-29-31_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-6-no-thinking

Generated: 2026-12-24T00:38:37+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-detailed-spec |
| Workflow | exact-ptdd-v1.2-verification-split-refactor-subagent-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 1514s |
| Started | 2026-12-24T00:29:31+01:00 |
| Ended | 2026-12-24T00:54:46+01:00 |

## Code Metrics

- **Implementation files**: base-premium.ts, claim-office.ts, claim.ts, cli.ts, damage-assignment.ts, item-terms.ts, policy-cap.ts, policy.ts, premium.ts, reimbursement.ts, scenario.ts
- **Implementation LOC** (total): 328
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 491
- **Active tests**: 66
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (66 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_00-29-31_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_00-29-31_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-6-no-thinking

 ✓ src/claim-office.spec.ts  (66 tests) 468ms

 Test Files  1 passed (1)
      Tests  66 passed (66)
   Start at  00:38:39
   Duration  1.05s (transform 247ms, setup 0ms, collect 214ms, tests 468ms, environment 0ms, prepare 139ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 95% |
| Branches | 98% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 76 | ×1 | 76 |
| Invocations | 119 | ×2 | 238 |
| Conditionals | 14 | ×4 | 56 |
| Loops | 10 | ×5 | 50 |
| Assignments | 46 | ×6 | 276 |
| **Total Mass** | | | **696** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 268 |
| Functions | 35 |
| Longest Function | 15 lines |
| Avg LOC/Function | 4.63 |
| Median LOC/Function | 3.00 |
| Imports | 20 |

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
| McCabe (Cyclomatic) | 2 | 1.28 | 0 |
| Cognitive (SonarJS) | 1 | 1.00 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 25710793 |
| Context Utilization | 82% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 14 |
| Avg Cycle Time | 34.09s |
| Avg Red Phase | 0s |
| Avg Green Phase | 0s |
| Avg Refactor Phase | 34.09s |

### Prediction Accuracy (Guessing Game) — Self-Reported

| Metric | Value |
|--------|-------|
| Predictions Correct | 84 |
| Predictions Total | 84 |
| Accuracy | 100% |

_Counts come from the red-phase agent's own 'Correct'/'Incorrect' markers and may be biased._

### Refactoring Metrics

| Metric | Value |
|--------|-------|
| Refactorings Applied | 24 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


