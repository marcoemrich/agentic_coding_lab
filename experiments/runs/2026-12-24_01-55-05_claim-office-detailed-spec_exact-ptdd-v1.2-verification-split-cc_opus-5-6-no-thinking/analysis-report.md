# Analysis Report: 2026-12-24_01-55-05_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-cc_opus-5-6-no-thinking

Generated: 2026-12-24T01:10:06+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-detailed-spec |
| Workflow | exact-ptdd-v1.2-verification-split-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 899s |
| Started | 2026-12-24T01:55:05+01:00 |
| Ended | 2026-12-24T02:10:05+01:00 |

## Code Metrics

- **Implementation files**: catalogue.ts, claim-office.ts, claim.ts, cli.ts, percent.ts, policy.ts, premium.ts
- **Implementation LOC** (total): 211
- **Test files**: claim-office.spec.ts, cli.spec.ts
- **Test LOC** (total): 403
- **Active tests**: 58
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (58 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_01-55-05_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-cc_opus-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_01-55-05_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-cc_opus-5-6-no-thinking

 ✓ src/claim-office.spec.ts  (55 tests) 11ms
 ✓ src/cli.spec.ts  (3 tests) 700ms

 Test Files  2 passed (2)
      Tests  58 passed (58)
   Start at  01:10:07
   Duration  1.66s (transform 191ms, setup 0ms, collect 195ms, tests 711ms, environment 0ms, prepare 299ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 93% |
| Branches | 98% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 59 | ×1 | 59 |
| Invocations | 74 | ×2 | 148 |
| Conditionals | 15 | ×4 | 60 |
| Loops | 7 | ×5 | 35 |
| Assignments | 51 | ×6 | 306 |
| **Total Mass** | | | **608** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 179 |
| Functions | 16 |
| Longest Function | 14 lines |
| Avg LOC/Function | 5.56 |
| Median LOC/Function | 5.00 |
| Imports | 12 |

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
| McCabe (Cyclomatic) | 4 | 1.54 | 0 |
| Cognitive (SonarJS) | 3 | 1.88 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 18650506 |
| Context Utilization | 64% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 7 |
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


