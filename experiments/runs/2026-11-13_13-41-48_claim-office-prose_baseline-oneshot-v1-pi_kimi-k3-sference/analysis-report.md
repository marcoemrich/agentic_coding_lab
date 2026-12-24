# Analysis Report: 2026-11-13_13-41-48_claim-office-prose_baseline-oneshot-v1-pi_kimi-k3-sference

Generated: 2026-11-13T13:44:30+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | kimi-k3-sference |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 158s |
| Started | 2026-11-13T13:41:49+00:00 |
| Ended | 2026-11-13T13:44:30+00:00 |

## Code Metrics

- **Implementation files**: claimOffice.ts, cli.ts, scenario.ts
- **Implementation LOC** (total): 300
- **Test files**: claimOffice.spec.ts, scenario.spec.ts
- **Test LOC** (total): 360
- **Active tests**: 33
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (33 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_13-41-48_claim-office-prose_baseline-oneshot-v1-pi_kimi-k3-sference
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_13-41-48_claim-office-prose_baseline-oneshot-v1-pi_kimi-k3-sference

 ✓ src/claimOffice.spec.ts  (28 tests) 10ms
 ✓ src/scenario.spec.ts  (5 tests) 4ms

 Test Files  2 passed (2)
      Tests  33 passed (33)
   Start at  13:44:31
   Duration  628ms (transform 114ms, setup 0ms, collect 134ms, tests 14ms, environment 1ms, prepare 178ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 87% |
| Branches | 95% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 73 | ×1 | 73 |
| Invocations | 84 | ×2 | 168 |
| Conditionals | 14 | ×4 | 56 |
| Loops | 15 | ×5 | 75 |
| Assignments | 65 | ×6 | 390 |
| **Total Mass** | | | **762** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 243 |
| Functions | 14 |
| Longest Function | 24 lines |
| Avg LOC/Function | 10.36 |
| Median LOC/Function | 8.50 |
| Imports | 2 |

## Code Smells

| Category | Count |
|----------|-------|
| Complexity | 0 |
| Duplication | 0 |
| Magic Numbers | 2 |
| Code Quality | 0 |
| **Total** | **2** |

## Complexity Scores

| Metric | Max | Avg | High (>10) |
|--------|-----|-----|---------------------------|
| McCabe (Cyclomatic) | 6 | 1.76 | 0 |
| Cognitive (SonarJS) | 5 | 2.75 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 159370 |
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


