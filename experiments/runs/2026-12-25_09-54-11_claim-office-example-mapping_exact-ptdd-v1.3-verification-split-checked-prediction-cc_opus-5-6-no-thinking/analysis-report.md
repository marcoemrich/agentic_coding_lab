# Analysis Report: 2026-12-25_09-54-11_claim-office-example-mapping_exact-ptdd-v1.3-verification-split-checked-prediction-cc_opus-5-6-no-thinking

Generated: 2026-12-25T09:07:56+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.3-verification-split-checked-prediction-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 824s |
| Started | 2026-12-25T09:54:11+01:00 |
| Ended | 2026-12-25T10:07:56+01:00 |

## Code Metrics

- **Implementation files**: claim-office.ts, claims.ts, cli.ts, premium.ts, price-list.ts, rounding.ts, scenario-builders.spec-helper.ts
- **Implementation LOC** (total): 227
- **Test files**: claim-office.spec.ts, cli.spec.ts
- **Test LOC** (total): 251
- **Active tests**: 58
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (58 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-25_09-54-11_claim-office-example-mapping_exact-ptdd-v1.3-verification-split-checked-prediction-cc_opus-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-25_09-54-11_claim-office-example-mapping_exact-ptdd-v1.3-verification-split-checked-prediction-cc_opus-5-6-no-thinking

 ✓ src/claim-office.spec.ts  (53 tests) 11ms
 ✓ src/cli.spec.ts  (5 tests) 1051ms

 Test Files  2 passed (2)
      Tests  58 passed (58)
   Start at  09:07:57
   Duration  1.66s (transform 122ms, setup 0ms, collect 131ms, tests 1.06s, environment 0ms, prepare 172ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 94% |
| Branches | 98% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 63 | ×1 | 63 |
| Invocations | 82 | ×2 | 164 |
| Conditionals | 15 | ×4 | 60 |
| Loops | 8 | ×5 | 40 |
| Assignments | 53 | ×6 | 318 |
| **Total Mass** | | | **645** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 190 |
| Functions | 22 |
| Longest Function | 12 lines |
| Avg LOC/Function | 4.64 |
| Median LOC/Function | 4.00 |
| Imports | 10 |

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
| McCabe (Cyclomatic) | 3 | 1.41 | 0 |
| Cognitive (SonarJS) | 2 | 1.27 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 19372324 |
| Context Utilization | 65% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 6 |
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


