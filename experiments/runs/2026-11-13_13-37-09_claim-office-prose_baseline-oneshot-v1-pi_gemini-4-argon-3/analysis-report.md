# Analysis Report: 2026-11-13_13-37-09_claim-office-prose_baseline-oneshot-v1-pi_gemini-4-argon-3

Generated: 2026-11-13T13:43:17+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | gemini-4-argon |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 359s |
| Started | 2026-11-13T13:37:11+00:00 |
| Ended | 2026-11-13T13:43:17+00:00 |

## Code Metrics

- **Implementation files**: claim.ts, cli.ts, constants.ts, engine.ts, quote.ts, types.ts
- **Implementation LOC** (total): 371
- **Test files**: engine.spec.ts
- **Test LOC** (total): 315
- **Active tests**: 14
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (14 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_13-37-09_claim-office-prose_baseline-oneshot-v1-pi_gemini-4-argon-3
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_13-37-09_claim-office-prose_baseline-oneshot-v1-pi_gemini-4-argon-3

 ✓ src/engine.spec.ts  (14 tests) 8ms

 Test Files  1 passed (1)
      Tests  14 passed (14)
   Start at  13:43:18
   Duration  384ms (transform 127ms, setup 1ms, collect 132ms, tests 8ms, environment 0ms, prepare 82ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 97% |
| Branches | 91% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 83 | ×1 | 83 |
| Invocations | 98 | ×2 | 196 |
| Conditionals | 25 | ×4 | 100 |
| Loops | 8 | ×5 | 40 |
| Assignments | 91 | ×6 | 546 |
| **Total Mass** | | | **965** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 324 |
| Functions | 15 |
| Longest Function | 26 lines |
| Avg LOC/Function | 13.13 |
| Median LOC/Function | 12.00 |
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
| McCabe (Cyclomatic) | 6 | 2.58 | 0 |
| Cognitive (SonarJS) | 7 | 2.85 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 234311 |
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


