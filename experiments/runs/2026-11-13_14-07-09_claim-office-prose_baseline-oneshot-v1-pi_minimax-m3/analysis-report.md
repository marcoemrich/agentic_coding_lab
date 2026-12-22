# Analysis Report: 2026-11-13_14-07-09_claim-office-prose_baseline-oneshot-v1-pi_minimax-m3

Generated: 2026-11-13T14:13:46+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | minimax-m3 |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 392s |
| Started | 2026-11-13T14:07:10+00:00 |
| Ended | 2026-11-13T14:13:46+00:00 |

## Code Metrics

- **Implementation files**: claim-office.ts, cli.ts
- **Implementation LOC** (total): 487
- **Test files**: claim-office.spec.ts, cli.spec.ts
- **Test LOC** (total): 347
- **Active tests**: 26
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (40 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_14-07-09_claim-office-prose_baseline-oneshot-v1-pi_minimax-m3
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_14-07-09_claim-office-prose_baseline-oneshot-v1-pi_minimax-m3

 ✓ src/claim-office.spec.ts  (34 tests) 8ms
 ✓ src/cli.spec.ts  (6 tests) 996ms

 Test Files  2 passed (2)
      Tests  40 passed (40)
   Start at  14:13:47
   Duration  1.57s (transform 85ms, setup 0ms, collect 91ms, tests 1.00s, environment 0ms, prepare 153ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 84% |
| Branches | 75% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 92 | ×1 | 92 |
| Invocations | 120 | ×2 | 240 |
| Conditionals | 29 | ×4 | 116 |
| Loops | 14 | ×5 | 70 |
| Assignments | 69 | ×6 | 414 |
| **Total Mass** | | | **932** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 401 |
| Functions | 15 |
| Longest Function | 28 lines |
| Avg LOC/Function | 11.73 |
| Median LOC/Function | 7.00 |
| Imports | 1 |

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
| McCabe (Cyclomatic) | 8 | 3.14 | 0 |
| Cognitive (SonarJS) | 7 | 2.88 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 2842395 |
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
| Refactorings Applied | 0 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


