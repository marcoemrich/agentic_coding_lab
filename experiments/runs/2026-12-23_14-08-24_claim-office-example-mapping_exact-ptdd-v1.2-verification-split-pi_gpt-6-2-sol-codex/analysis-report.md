# Analysis Report: 2026-12-23_14-08-24_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-pi_gpt-6-2-sol-codex

Generated: 2026-12-24T00:49:19+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.2-verification-split-pi |
| Model | gpt-6-2-sol-codex |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 769s |
| Started | 2026-12-23T14:08:24+01:00 |
| Ended | 2026-12-23T14:21:14+01:00 |

## Code Metrics

- **Implementation files**: claim-office.ts, cli.ts
- **Implementation LOC** (total): 144
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 258
- **Active tests**: 48
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (48 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-23_14-08-24_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-pi_gpt-6-2-sol-codex
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-23_14-08-24_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-pi_gpt-6-2-sol-codex

 ✓ src/claim-office.spec.ts  (48 tests) 2367ms

 Test Files  1 passed (1)
      Tests  48 passed (48)
   Start at  00:49:20
   Duration  3.00s (transform 185ms, setup 0ms, collect 177ms, tests 2.37s, environment 0ms, prepare 152ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 93% |
| Branches | 89% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 55 | ×1 | 55 |
| Invocations | 69 | ×2 | 138 |
| Conditionals | 12 | ×4 | 48 |
| Loops | 11 | ×5 | 55 |
| Assignments | 44 | ×6 | 264 |
| **Total Mass** | | | **560** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 118 |
| Functions | 13 |
| Longest Function | 14 lines |
| Avg LOC/Function | 6.08 |
| Median LOC/Function | 5.00 |
| Imports | 2 |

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
| McCabe (Cyclomatic) | 4 | 1.86 | 0 |
| Cognitive (SonarJS) | 3 | 2.11 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 2012551 |
| Context Utilization | 0% |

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
| Predictions Correct | 12 |
| Predictions Total | 12 |
| Accuracy | 100% |

_Counts come from the red-phase agent's own 'Correct'/'Incorrect' markers and may be biased._

### Refactoring Metrics

| Metric | Value |
|--------|-------|
| Refactorings Applied | 6 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


