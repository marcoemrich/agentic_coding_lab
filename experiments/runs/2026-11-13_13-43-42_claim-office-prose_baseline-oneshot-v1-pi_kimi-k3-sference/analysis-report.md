# Analysis Report: 2026-11-13_13-43-42_claim-office-prose_baseline-oneshot-v1-pi_kimi-k3-sference

Generated: 2026-11-13T13:48:57+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | kimi-k3-sference |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 310s |
| Started | 2026-11-13T13:43:43+00:00 |
| Ended | 2026-11-13T13:48:57+00:00 |

## Code Metrics

- **Implementation files**: claim.ts, cli.ts, quote.ts, rounding.ts, scenario.ts, types.ts
- **Implementation LOC** (total): 254
- **Test files**: claim.spec.ts, quote.spec.ts, scenario.spec.ts
- **Test LOC** (total): 386
- **Active tests**: 40
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (40 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_13-43-42_claim-office-prose_baseline-oneshot-v1-pi_kimi-k3-sference
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_13-43-42_claim-office-prose_baseline-oneshot-v1-pi_kimi-k3-sference

 ✓ src/quote.spec.ts  (23 tests) 6ms
 ✓ src/claim.spec.ts  (11 tests) 5ms
 ✓ src/scenario.spec.ts  (6 tests) 207ms

 Test Files  3 passed (3)
      Tests  40 passed (40)
   Start at  13:48:58
   Duration  1.14s (transform 105ms, setup 0ms, collect 117ms, tests 218ms, environment 0ms, prepare 273ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 87% |
| Branches | 95% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 80 | ×1 | 80 |
| Invocations | 79 | ×2 | 158 |
| Conditionals | 13 | ×4 | 52 |
| Loops | 6 | ×5 | 30 |
| Assignments | 67 | ×6 | 402 |
| **Total Mass** | | | **722** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 207 |
| Functions | 10 |
| Longest Function | 26 lines |
| Avg LOC/Function | 9.10 |
| Median LOC/Function | 7.00 |
| Imports | 9 |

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
| McCabe (Cyclomatic) | 5 | 1.57 | 0 |
| Cognitive (SonarJS) | 4 | 2.57 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 676401 |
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


