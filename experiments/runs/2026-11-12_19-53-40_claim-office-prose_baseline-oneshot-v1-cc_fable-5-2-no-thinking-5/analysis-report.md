# Analysis Report: 2026-11-12_19-53-40_claim-office-prose_baseline-oneshot-v1-cc_fable-5-2-no-thinking-5

Generated: 2026-11-12T19:59:37+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-cc |
| Model | fable-5-2-no-thinking |
| Model Version(s) | claude-fable-5-2 |
| Thinking | unknown |
| Duration | 350s |
| Started | 2026-11-12T19:53:41+00:00 |
| Ended | 2026-11-12T19:59:37+00:00 |

## Code Metrics

- **Implementation files**: amount.ts, claim.ts, cli.ts, items.ts, office.ts, quote.ts, scenario.ts
- **Implementation LOC** (total): 502
- **Test files**: amount.spec.ts, claim.spec.ts, cli.spec.ts, items.spec.ts, office.spec.ts, quote.spec.ts, scenario.spec.ts
- **Test LOC** (total): 662
- **Active tests**: 80
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (114 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-12_19-53-40_claim-office-prose_baseline-oneshot-v1-cc_fable-5-2-no-thinking-5
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-12_19-53-40_claim-office-prose_baseline-oneshot-v1-cc_fable-5-2-no-thinking-5

 ✓ src/quote.spec.ts  (33 tests) 9ms
 ✓ src/claim.spec.ts  (25 tests) 7ms
 ✓ src/scenario.spec.ts  (23 tests) 5ms
 ✓ src/office.spec.ts  (13 tests) 8ms
 ✓ src/cli.spec.ts  (4 tests) 648ms
 ✓ src/amount.spec.ts  (8 tests) 4ms
 ✓ src/items.spec.ts  (8 tests) 5ms

 Test Files  7 passed (7)
      Tests  114 passed (114)
   Start at  19:59:38
   Duration  2.45s (transform 173ms, setup 0ms, collect 211ms, tests 686ms, environment 1ms, prepare 555ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 94% |
| Branches | 99% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 79 | ×1 | 79 |
| Invocations | 213 | ×2 | 426 |
| Conditionals | 27 | ×4 | 108 |
| Loops | 20 | ×5 | 100 |
| Assignments | 85 | ×6 | 510 |
| **Total Mass** | | | **1223** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 404 |
| Functions | 33 |
| Longest Function | 11 lines |
| Avg LOC/Function | 5.91 |
| Median LOC/Function | 6.00 |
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
| McCabe (Cyclomatic) | 4 | 1.58 | 0 |
| Cognitive (SonarJS) | 2 | 1.44 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 1901332 |
| Context Utilization | 42% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 3 |
| Avg Cycle Time | 167.26s |
| Avg Red Phase | 0s |
| Avg Green Phase | 167.26s |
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


