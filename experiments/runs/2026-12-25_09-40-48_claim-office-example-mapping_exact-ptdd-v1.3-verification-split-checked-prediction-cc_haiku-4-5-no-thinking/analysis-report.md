# Analysis Report: 2026-12-25_09-40-48_claim-office-example-mapping_exact-ptdd-v1.3-verification-split-checked-prediction-cc_haiku-4-5-no-thinking

Generated: 2026-12-25T08:48:08+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.3-verification-split-checked-prediction-cc |
| Model | haiku-4-5-no-thinking |
| Model Version(s) | claude-haiku-4-5-20251001 |
| Thinking | unknown |
| Duration | 439s |
| Started | 2026-12-25T09:40:48+01:00 |
| Ended | 2026-12-25T09:48:08+01:00 |

## Code Metrics

- **Implementation files**: claim-office.ts, cli.ts
- **Implementation LOC** (total): 249
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 229
- **Active tests**: 33
- **Remaining todos**: 39

## Test Results

**Status**: ✅ All tests passing (33 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-25_09-40-48_claim-office-example-mapping_exact-ptdd-v1.3-verification-split-checked-prediction-cc_haiku-4-5-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-25_09-40-48_claim-office-example-mapping_exact-ptdd-v1.3-verification-split-checked-prediction-cc_haiku-4-5-no-thinking

 ✓ src/claim-office.spec.ts  (72 tests | 39 skipped) 8ms

 Test Files  1 passed (1)
      Tests  33 passed | 39 todo (72)
   Start at  08:48:09
   Duration  350ms (transform 126ms, setup 0ms, collect 116ms, tests 8ms, environment 0ms, prepare 68ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 72% |
| Branches | 81% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 83 | ×1 | 83 |
| Invocations | 58 | ×2 | 116 |
| Conditionals | 22 | ×4 | 88 |
| Loops | 14 | ×5 | 70 |
| Assignments | 48 | ×6 | 288 |
| **Total Mass** | | | **645** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 196 |
| Functions | 6 |
| Longest Function | 52 lines |
| Avg LOC/Function | 29.17 |
| Median LOC/Function | 32.00 |
| Imports | 2 |

## Code Smells

| Category | Count |
|----------|-------|
| Complexity | 5 |
| Duplication | 0 |
| Magic Numbers | 18 |
| Code Quality | 0 |
| **Total** | **23** |

## Complexity Scores

| Metric | Max | Avg | High (>10) |
|--------|-----|-----|---------------------------|
| McCabe (Cyclomatic) | 12 | 6.14 | 1 |
| Cognitive (SonarJS) | 16 | 9.00 | 2 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 17208534 |
| Context Utilization | 64% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 10 |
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
| Refactorings Applied | 2 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


