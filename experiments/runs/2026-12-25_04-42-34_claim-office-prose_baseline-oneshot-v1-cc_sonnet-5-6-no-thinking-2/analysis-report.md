# Analysis Report: 2026-12-25_04-42-34_claim-office-prose_baseline-oneshot-v1-cc_sonnet-5-6-no-thinking-2

Generated: 2026-12-25T03:43:53+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-cc |
| Model | sonnet-5-6-no-thinking |
| Model Version(s) | claude-sonnet-5-6 |
| Thinking | unknown |
| Duration | 78s |
| Started | 2026-12-25T04:42:35+01:00 |
| Ended | 2026-12-25T04:43:53+01:00 |

## Code Metrics

- **Implementation files**: catalog.ts, claim.ts, cli.ts, quote.ts, scenario.ts
- **Implementation LOC** (total): 219
- **Test files**: claim.spec.ts, cli.spec.ts, quote.spec.ts
- **Test LOC** (total): 104
- **Active tests**: 12
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (20 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-25_04-42-34_claim-office-prose_baseline-oneshot-v1-cc_sonnet-5-6-no-thinking-2
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-25_04-42-34_claim-office-prose_baseline-oneshot-v1-cc_sonnet-5-6-no-thinking-2

 ✓ src/claim.spec.ts  (5 tests) 14ms
 ✓ src/quote.spec.ts  (14 tests) 5ms
 ✓ src/cli.spec.ts  (1 test) 573ms

 Test Files  3 passed (3)
      Tests  20 passed (20)
   Start at  03:43:56
   Duration  2.64s (transform 337ms, setup 0ms, collect 412ms, tests 592ms, environment 4ms, prepare 733ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 75% |
| Branches | 93% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 63 | ×1 | 63 |
| Invocations | 78 | ×2 | 156 |
| Conditionals | 16 | ×4 | 64 |
| Loops | 9 | ×5 | 45 |
| Assignments | 54 | ×6 | 324 |
| **Total Mass** | | | **652** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 185 |
| Functions | 13 |
| Longest Function | 19 lines |
| Avg LOC/Function | 7.46 |
| Median LOC/Function | 5.00 |
| Imports | 7 |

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
| McCabe (Cyclomatic) | 4 | 1.78 | 0 |
| Cognitive (SonarJS) | 5 | 2.11 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 360762 |
| Context Utilization | 24% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 0 |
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


