# Analysis Report: 2026-11-13_13-37-09_claim-office-prose_baseline-oneshot-v1-pi_gemini-4-argon-4

Generated: 2026-11-13T13:40:02+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | gemini-4-argon |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 164s |
| Started | 2026-11-13T13:37:12+00:00 |
| Ended | 2026-11-13T13:40:02+00:00 |

## Code Metrics

- **Implementation files**: claim.ts, cli.ts, constants.ts, engine.ts, node-env.d.ts, quote.ts, types.ts
- **Implementation LOC** (total): 305
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 241
- **Active tests**: 9
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (9 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_13-37-09_claim-office-prose_baseline-oneshot-v1-pi_gemini-4-argon-4
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_13-37-09_claim-office-prose_baseline-oneshot-v1-pi_gemini-4-argon-4

 ✓ src/claim-office.spec.ts  (9 tests) 7ms

 Test Files  1 passed (1)
      Tests  9 passed (9)
   Start at  13:40:03
   Duration  430ms (transform 133ms, setup 0ms, collect 125ms, tests 7ms, environment 0ms, prepare 104ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 97% |
| Branches | 88% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 81 | ×1 | 81 |
| Invocations | 73 | ×2 | 146 |
| Conditionals | 16 | ×4 | 64 |
| Loops | 7 | ×5 | 35 |
| Assignments | 72 | ×6 | 432 |
| **Total Mass** | | | **758** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 259 |
| Functions | 12 |
| Longest Function | 24 lines |
| Avg LOC/Function | 12.42 |
| Median LOC/Function | 11.00 |
| Imports | 11 |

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
| McCabe (Cyclomatic) | 5 | 2.29 | 0 |
| Cognitive (SonarJS) | 7 | 2.70 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 115509 |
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
| Refactorings Applied | 0 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


