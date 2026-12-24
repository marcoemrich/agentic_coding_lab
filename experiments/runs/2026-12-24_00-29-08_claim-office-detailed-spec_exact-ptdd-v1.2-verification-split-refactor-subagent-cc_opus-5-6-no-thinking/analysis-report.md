# Analysis Report: 2026-12-24_00-29-08_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-6-no-thinking

Generated: 2026-12-24T00:38:02+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-detailed-spec |
| Workflow | exact-ptdd-v1.2-verification-split-refactor-subagent-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 2049s |
| Started | 2026-12-24T00:29:08+01:00 |
| Ended | 2026-12-24T01:03:17+01:00 |

## Code Metrics

- **Implementation files**: amounts.ts, base-premium.ts, claim-office.ts, claim.ts, cli.ts, damage-matching.ts, damage.ts, item-catalogue.ts, item.ts, policy-register.ts, policy.ts, premium.ts, reimbursement.ts, rounding.ts
- **Implementation LOC** (total): 352
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 477
- **Active tests**: 64
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (64 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_00-29-08_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_00-29-08_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-6-no-thinking

 ✓ src/claim-office.spec.ts  (64 tests) 1421ms

 Test Files  1 passed (1)
      Tests  64 passed (64)
   Start at  00:38:04
   Duration  2.29s (transform 336ms, setup 0ms, collect 319ms, tests 1.42s, environment 0ms, prepare 179ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 94% |
| Branches | 98% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 82 | ×1 | 82 |
| Invocations | 128 | ×2 | 256 |
| Conditionals | 14 | ×4 | 56 |
| Loops | 8 | ×5 | 40 |
| Assignments | 46 | ×6 | 276 |
| **Total Mass** | | | **710** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 297 |
| Functions | 38 |
| Longest Function | 10 lines |
| Avg LOC/Function | 4.63 |
| Median LOC/Function | 3.00 |
| Imports | 37 |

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
| McCabe (Cyclomatic) | 3 | 1.26 | 0 |
| Cognitive (SonarJS) | 2 | 1.18 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 42505328 |
| Context Utilization | 91% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 12 |
| Avg Cycle Time | 35.17s |
| Avg Red Phase | 0s |
| Avg Green Phase | 0s |
| Avg Refactor Phase | 35.17s |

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


