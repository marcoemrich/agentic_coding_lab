# Analysis Report: 2026-12-25_15-22-09_claim-office-example-mapping_exact-ptdd-v1.3-verification-split-checked-prediction-pi_gpt-6-2-sol-codex

Generated: 2026-12-25T14:36:50+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.3-verification-split-checked-prediction-pi |
| Model | gpt-6-2-sol-codex |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 881s |
| Started | 2026-12-25T15:22:09+01:00 |
| Ended | 2026-12-25T15:36:50+01:00 |

## Code Metrics

- **Implementation files**: catalogue.ts, cli.ts, policy.ts, premium.ts, scenario.ts
- **Implementation LOC** (total): 182
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 232
- **Active tests**: 47
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (47 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-25_15-22-09_claim-office-example-mapping_exact-ptdd-v1.3-verification-split-checked-prediction-pi_gpt-6-2-sol-codex
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-25_15-22-09_claim-office-example-mapping_exact-ptdd-v1.3-verification-split-checked-prediction-pi_gpt-6-2-sol-codex

 ✓ src/claim-office.spec.ts  (47 tests) 1159ms

 Test Files  1 passed (1)
      Tests  47 passed (47)
   Start at  14:36:51
   Duration  1.44s (transform 77ms, setup 0ms, collect 67ms, tests 1.16s, environment 0ms, prepare 66ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 94% |
| Branches | 89% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 58 | ×1 | 58 |
| Invocations | 73 | ×2 | 146 |
| Conditionals | 13 | ×4 | 52 |
| Loops | 10 | ×5 | 50 |
| Assignments | 47 | ×6 | 282 |
| **Total Mass** | | | **588** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 158 |
| Functions | 14 |
| Longest Function | 15 lines |
| Avg LOC/Function | 6.79 |
| Median LOC/Function | 5.00 |
| Imports | 7 |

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
| McCabe (Cyclomatic) | 4 | 1.95 | 0 |
| Cognitive (SonarJS) | 3 | 2.00 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 1328376 |
| Context Utilization | 0% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 47 |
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
| Refactorings Applied | 27 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


