# Analysis Report: 2026-12-23_13-12-27_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-pi_gpt-6-3-astra-codex-2

Generated: 2026-12-24T00:49:52+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.2-verification-split-pi |
| Model | gpt-6-3-astra-codex |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 1219s |
| Started | 2026-12-23T13:12:28+01:00 |
| Ended | 2026-12-23T13:32:47+01:00 |

## Code Metrics

- **Implementation files**: catalogue.ts, cli.ts, office.ts
- **Implementation LOC** (total): 135
- **Test files**: office.spec.ts
- **Test LOC** (total): 206
- **Active tests**: 44
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (44 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-23_13-12-27_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-pi_gpt-6-3-astra-codex-2
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-23_13-12-27_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-pi_gpt-6-3-astra-codex-2

 ✓ src/office.spec.ts  (44 tests) 2153ms

 Test Files  1 passed (1)
      Tests  44 passed (44)
   Start at  00:49:54
   Duration  2.74s (transform 169ms, setup 0ms, collect 156ms, tests 2.15s, environment 0ms, prepare 163ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 92% |
| Branches | 88% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 51 | ×1 | 51 |
| Invocations | 65 | ×2 | 130 |
| Conditionals | 15 | ×4 | 60 |
| Loops | 5 | ×5 | 25 |
| Assignments | 46 | ×6 | 276 |
| **Total Mass** | | | **542** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 119 |
| Functions | 15 |
| Longest Function | 14 lines |
| Avg LOC/Function | 6.53 |
| Median LOC/Function | 5.00 |
| Imports | 3 |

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
| McCabe (Cyclomatic) | 3 | 1.64 | 0 |
| Cognitive (SonarJS) | 2 | 1.30 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 6377248 |
| Context Utilization | 0% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 44 |
| Avg Cycle Time | 0.00s |
| Avg Red Phase | 0s |
| Avg Green Phase | 0s |
| Avg Refactor Phase | 0s |

### Prediction Accuracy (Guessing Game) — Self-Reported

| Metric | Value |
|--------|-------|
| Predictions Correct | 88 |
| Predictions Total | 88 |
| Accuracy | 100% |

_Counts come from the red-phase agent's own 'Correct'/'Incorrect' markers and may be biased._

### Refactoring Metrics

| Metric | Value |
|--------|-------|
| Refactorings Applied | 44 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


