# Analysis Report: 2026-11-13_14-09-31_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8

Generated: 2026-11-13T14:12:39+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | qwen3-8 |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 184s |
| Started | 2026-11-13T14:09:32+00:00 |
| Ended | 2026-11-13T14:12:39+00:00 |

## Code Metrics

- **Implementation files**: claimOffice.ts, cli.ts, model.ts
- **Implementation LOC** (total): 330
- **Test files**: claimOffice.spec.ts, cli.spec.ts
- **Test LOC** (total): 654
- **Active tests**: 35
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (35 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_14-09-31_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_14-09-31_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8

 ✓ src/claimOffice.spec.ts  (32 tests) 8ms
 ✓ src/cli.spec.ts  (3 tests) 532ms

 Test Files  2 passed (2)
      Tests  35 passed (35)
   Start at  14:12:40
   Duration  1.06s (transform 71ms, setup 0ms, collect 77ms, tests 540ms, environment 0ms, prepare 163ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 89% |
| Branches | 80% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 89 | ×1 | 89 |
| Invocations | 74 | ×2 | 148 |
| Conditionals | 16 | ×4 | 64 |
| Loops | 15 | ×5 | 75 |
| Assignments | 71 | ×6 | 426 |
| **Total Mass** | | | **802** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 246 |
| Functions | 9 |
| Longest Function | 58 lines |
| Avg LOC/Function | 14.56 |
| Median LOC/Function | 10.00 |
| Imports | 3 |

## Code Smells

| Category | Count |
|----------|-------|
| Complexity | 2 |
| Duplication | 0 |
| Magic Numbers | 1 |
| Code Quality | 0 |
| **Total** | **3** |

## Complexity Scores

| Metric | Max | Avg | High (>10) |
|--------|-----|-----|---------------------------|
| McCabe (Cyclomatic) | 8 | 2.86 | 0 |
| Cognitive (SonarJS) | 10 | 3.75 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 327763 |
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


