# Analysis Report: 2026-11-13_13-37-09_claim-office-prose_baseline-oneshot-v1-pi_gemini-4-argon-5

Generated: 2026-11-13T13:40:18+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | gemini-4-argon |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 180s |
| Started | 2026-11-13T13:37:12+00:00 |
| Ended | 2026-11-13T13:40:18+00:00 |

## Code Metrics

- **Implementation files**: claim-office.ts, cli.ts, node.d.ts, types.ts
- **Implementation LOC** (total): 326
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 248
- **Active tests**: 9
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (9 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_13-37-09_claim-office-prose_baseline-oneshot-v1-pi_gemini-4-argon-5
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_13-37-09_claim-office-prose_baseline-oneshot-v1-pi_gemini-4-argon-5

 ✓ src/claim-office.spec.ts  (9 tests) 5ms

 Test Files  1 passed (1)
      Tests  9 passed (9)
   Start at  13:40:19
   Duration  556ms (transform 162ms, setup 0ms, collect 190ms, tests 5ms, environment 0ms, prepare 163ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 98% |
| Branches | 91% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 69 | ×1 | 69 |
| Invocations | 83 | ×2 | 166 |
| Conditionals | 15 | ×4 | 60 |
| Loops | 6 | ×5 | 30 |
| Assignments | 76 | ×6 | 456 |
| **Total Mass** | | | **781** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 270 |
| Functions | 20 |
| Longest Function | 22 lines |
| Avg LOC/Function | 7.35 |
| Median LOC/Function | 3.50 |
| Imports | 4 |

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
| McCabe (Cyclomatic) | 5 | 1.92 | 0 |
| Cognitive (SonarJS) | 5 | 1.73 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 173399 |
| Context Utilization | 0% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 1 |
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


