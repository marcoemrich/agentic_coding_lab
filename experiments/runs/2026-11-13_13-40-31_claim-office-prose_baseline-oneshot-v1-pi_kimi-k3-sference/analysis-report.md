# Analysis Report: 2026-11-13_13-40-31_claim-office-prose_baseline-oneshot-v1-pi_kimi-k3-sference

Generated: 2026-11-13T13:44:24+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | kimi-k3-sference |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 229s |
| Started | 2026-11-13T13:40:32+00:00 |
| Ended | 2026-11-13T13:44:24+00:00 |

## Code Metrics

- **Implementation files**: claims.ts, cli.ts, office.ts, pricing.ts, types.ts
- **Implementation LOC** (total): 288
- **Test files**: office.spec.ts
- **Test LOC** (total): 205
- **Active tests**: 27
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (27 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_13-40-31_claim-office-prose_baseline-oneshot-v1-pi_kimi-k3-sference
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_13-40-31_claim-office-prose_baseline-oneshot-v1-pi_kimi-k3-sference

 ✓ src/office.spec.ts  (27 tests) 7ms

 Test Files  1 passed (1)
      Tests  27 passed (27)
   Start at  13:44:25
   Duration  312ms (transform 76ms, setup 0ms, collect 72ms, tests 7ms, environment 0ms, prepare 81ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 90% |
| Branches | 92% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 72 | ×1 | 72 |
| Invocations | 72 | ×2 | 144 |
| Conditionals | 18 | ×4 | 72 |
| Loops | 15 | ×5 | 75 |
| Assignments | 62 | ×6 | 372 |
| **Total Mass** | | | **735** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 226 |
| Functions | 10 |
| Longest Function | 22 lines |
| Avg LOC/Function | 13.10 |
| Median LOC/Function | 10.00 |
| Imports | 8 |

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
| McCabe (Cyclomatic) | 6 | 2.71 | 0 |
| Cognitive (SonarJS) | 6 | 4.00 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 233878 |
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


