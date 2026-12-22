# Analysis Report: 2026-11-13_13-37-09_claim-office-prose_baseline-oneshot-v1-pi_gemini-4-argon-2

Generated: 2026-11-13T13:41:26+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | gemini-4-argon |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 248s |
| Started | 2026-11-13T13:37:12+00:00 |
| Ended | 2026-11-13T13:41:26+00:00 |

## Code Metrics

- **Implementation files**: claim-office.ts, cli.ts, types.ts
- **Implementation LOC** (total): 292
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 397
- **Active tests**: 17
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (17 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_13-37-09_claim-office-prose_baseline-oneshot-v1-pi_gemini-4-argon-2
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_13-37-09_claim-office-prose_baseline-oneshot-v1-pi_gemini-4-argon-2

 ✓ src/claim-office.spec.ts  (17 tests) 8ms

 Test Files  1 passed (1)
      Tests  17 passed (17)
   Start at  13:41:27
   Duration  312ms (transform 64ms, setup 0ms, collect 57ms, tests 8ms, environment 0ms, prepare 89ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 84% |
| Branches | 91% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 67 | ×1 | 67 |
| Invocations | 79 | ×2 | 158 |
| Conditionals | 15 | ×4 | 60 |
| Loops | 9 | ×5 | 45 |
| Assignments | 77 | ×6 | 462 |
| **Total Mass** | | | **792** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 253 |
| Functions | 13 |
| Longest Function | 22 lines |
| Avg LOC/Function | 11.15 |
| Median LOC/Function | 10.00 |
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
| McCabe (Cyclomatic) | 6 | 2.26 | 0 |
| Cognitive (SonarJS) | 7 | 2.73 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 242524 |
| Context Utilization | 0% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 2 |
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
| Refactorings Applied | 1 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


