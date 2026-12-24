# Analysis Report: 2026-12-24_00-24-04_claim-office-detailed-spec_baseline-inline-tdd-v1-cc_opus-5-6-no-thinking-2

Generated: 2026-12-24T00:36:20+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-detailed-spec |
| Workflow | baseline-inline-tdd-v1-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 108s |
| Started | 2026-12-24T00:24:04+01:00 |
| Ended | 2026-12-24T00:25:53+01:00 |

## Code Metrics

- **Implementation files**: cli.ts, office.ts
- **Implementation LOC** (total): 201
- **Test files**: cli.spec.ts, office.spec.ts
- **Test LOC** (total): 251
- **Active tests**: 16
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (52 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_00-24-04_claim-office-detailed-spec_baseline-inline-tdd-v1-cc_opus-5-6-no-thinking-2
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_00-24-04_claim-office-detailed-spec_baseline-inline-tdd-v1-cc_opus-5-6-no-thinking-2

 ✓ src/office.spec.ts  (49 tests) 10ms
 ✓ src/cli.spec.ts  (3 tests) 582ms

 Test Files  2 passed (2)
      Tests  52 passed (52)
   Start at  00:36:21
   Duration  1.47s (transform 123ms, setup 0ms, collect 140ms, tests 592ms, environment 0ms, prepare 257ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 93% |
| Branches | 97% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 58 | ×1 | 58 |
| Invocations | 70 | ×2 | 140 |
| Conditionals | 13 | ×4 | 52 |
| Loops | 8 | ×5 | 40 |
| Assignments | 50 | ×6 | 300 |
| **Total Mass** | | | **590** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 163 |
| Functions | 16 |
| Longest Function | 28 lines |
| Avg LOC/Function | 7.06 |
| Median LOC/Function | 5.50 |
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
| McCabe (Cyclomatic) | 5 | 1.56 | 0 |
| Cognitive (SonarJS) | 2 | 1.25 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 772103 |
| Context Utilization | 28% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 5 |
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


