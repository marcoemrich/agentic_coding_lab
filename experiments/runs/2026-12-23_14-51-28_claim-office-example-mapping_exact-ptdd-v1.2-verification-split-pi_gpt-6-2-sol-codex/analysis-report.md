# Analysis Report: 2026-12-23_14-51-28_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-pi_gpt-6-2-sol-codex

Generated: 2026-12-24T00:48:39+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.2-verification-split-pi |
| Model | gpt-6-2-sol-codex |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 815s |
| Started | 2026-12-23T14:51:29+01:00 |
| Ended | 2026-12-23T15:05:05+01:00 |

## Code Metrics

- **Implementation files**: claim-office.ts, cli.ts
- **Implementation LOC** (total): 142
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 200
- **Active tests**: 51
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (51 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-23_14-51-28_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-pi_gpt-6-2-sol-codex
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-23_14-51-28_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-pi_gpt-6-2-sol-codex

 ✓ src/claim-office.spec.ts  (51 tests) 1663ms

 Test Files  1 passed (1)
      Tests  51 passed (51)
   Start at  00:48:40
   Duration  2.30s (transform 201ms, setup 0ms, collect 200ms, tests 1.66s, environment 0ms, prepare 167ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 92% |
| Branches | 95% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 53 | ×1 | 53 |
| Invocations | 61 | ×2 | 122 |
| Conditionals | 15 | ×4 | 60 |
| Loops | 10 | ×5 | 50 |
| Assignments | 54 | ×6 | 324 |
| **Total Mass** | | | **609** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 124 |
| Functions | 11 |
| Longest Function | 16 lines |
| Avg LOC/Function | 7.09 |
| Median LOC/Function | 6.00 |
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
| McCabe (Cyclomatic) | 4 | 1.84 | 0 |
| Cognitive (SonarJS) | 3 | 2.00 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 1360791 |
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
| Predictions Correct | 4 |
| Predictions Total | 4 |
| Accuracy | 100% |

_Counts come from the red-phase agent's own 'Correct'/'Incorrect' markers and may be biased._

### Refactoring Metrics

| Metric | Value |
|--------|-------|
| Refactorings Applied | 4 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


