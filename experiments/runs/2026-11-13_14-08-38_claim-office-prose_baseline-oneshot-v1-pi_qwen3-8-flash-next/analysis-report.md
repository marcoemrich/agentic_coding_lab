# Analysis Report: 2026-11-13_14-08-38_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8-flash-next

Generated: 2026-11-13T14:32:04+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | qwen3-8-flash-next |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 1400s |
| Started | 2026-11-13T14:08:40+00:00 |
| Ended | 2026-11-13T14:32:04+00:00 |

## Code Metrics

- **Implementation files**: cli.ts, office.ts
- **Implementation LOC** (total): 300
- **Test files**: office.spec.ts
- **Test LOC** (total): 352
- **Active tests**: 29
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (29 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_14-08-38_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8-flash-next
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_14-08-38_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8-flash-next

 ✓ src/office.spec.ts  (29 tests) 368ms

 Test Files  1 passed (1)
      Tests  29 passed (29)
   Start at  14:32:05
   Duration  664ms (transform 66ms, setup 0ms, collect 58ms, tests 368ms, environment 0ms, prepare 74ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 91% |
| Branches | 86% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 88 | ×1 | 88 |
| Invocations | 87 | ×2 | 174 |
| Conditionals | 14 | ×4 | 56 |
| Loops | 12 | ×5 | 60 |
| Assignments | 86 | ×6 | 516 |
| **Total Mass** | | | **894** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 209 |
| Functions | 17 |
| Longest Function | 17 lines |
| Avg LOC/Function | 6.53 |
| Median LOC/Function | 6.00 |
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
| McCabe (Cyclomatic) | 5 | 1.73 | 0 |
| Cognitive (SonarJS) | 7 | 2.67 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 1179285 |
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


