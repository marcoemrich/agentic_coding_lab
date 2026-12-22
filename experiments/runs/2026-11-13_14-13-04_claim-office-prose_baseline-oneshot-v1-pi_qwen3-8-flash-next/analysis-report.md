# Analysis Report: 2026-11-13_14-13-04_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8-flash-next

Generated: 2026-11-13T14:26:45+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | qwen3-8-flash-next |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 817s |
| Started | 2026-11-13T14:13:05+00:00 |
| Ended | 2026-11-13T14:26:45+00:00 |

## Code Metrics

- **Implementation files**: cli.ts, office.ts
- **Implementation LOC** (total): 368
- **Test files**: cli.spec.ts, office.spec.ts
- **Test LOC** (total): 370
- **Active tests**: 37
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (37 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_14-13-04_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8-flash-next
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_14-13-04_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8-flash-next

 ✓ src/office.spec.ts  (34 tests) 8ms
 ✓ src/cli.spec.ts  (3 tests) 471ms

 Test Files  2 passed (2)
      Tests  37 passed (37)
   Start at  14:26:46
   Duration  939ms (transform 77ms, setup 0ms, collect 87ms, tests 479ms, environment 0ms, prepare 133ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 90% |
| Branches | 90% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 94 | ×1 | 94 |
| Invocations | 131 | ×2 | 262 |
| Conditionals | 20 | ×4 | 80 |
| Loops | 16 | ×5 | 80 |
| Assignments | 83 | ×6 | 498 |
| **Total Mass** | | | **1014** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 295 |
| Functions | 20 |
| Longest Function | 27 lines |
| Avg LOC/Function | 7.05 |
| Median LOC/Function | 4.50 |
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
| McCabe (Cyclomatic) | 6 | 2.00 | 0 |
| Cognitive (SonarJS) | 6 | 2.38 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 537170 |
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


