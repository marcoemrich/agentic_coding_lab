# Analysis Report: 2026-11-13_14-06-05_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8

Generated: 2026-11-13T14:08:12+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | qwen3-8 |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 122s |
| Started | 2026-11-13T14:06:06+00:00 |
| Ended | 2026-11-13T14:08:12+00:00 |

## Code Metrics

- **Implementation files**: claimOffice.ts, cli.ts
- **Implementation LOC** (total): 368
- **Test files**: claimOffice.spec.ts, cli.spec.ts
- **Test LOC** (total): 506
- **Active tests**: 46
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (46 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_14-06-05_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_14-06-05_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8

 ✓ src/claimOffice.spec.ts  (43 tests) 9ms
 ✓ src/cli.spec.ts  (3 tests) 668ms

 Test Files  2 passed (2)
      Tests  46 passed (46)
   Start at  14:08:13
   Duration  1.31s (transform 107ms, setup 0ms, collect 103ms, tests 677ms, environment 0ms, prepare 184ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 88% |
| Branches | 86% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 83 | ×1 | 83 |
| Invocations | 103 | ×2 | 206 |
| Conditionals | 16 | ×4 | 64 |
| Loops | 14 | ×5 | 70 |
| Assignments | 81 | ×6 | 486 |
| **Total Mass** | | | **909** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 279 |
| Functions | 16 |
| Longest Function | 31 lines |
| Avg LOC/Function | 11.19 |
| Median LOC/Function | 9.00 |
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
| McCabe (Cyclomatic) | 6 | 2.12 | 0 |
| Cognitive (SonarJS) | 8 | 3.08 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 529898 |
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


