# Analysis Report: 2026-11-12_19-53-40_claim-office-prose_baseline-oneshot-v1-cc_fable-5-2-no-thinking-2

Generated: 2026-11-12T19:59:57+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-cc |
| Model | fable-5-2-no-thinking |
| Model Version(s) | claude-fable-5-2 |
| Thinking | unknown |
| Duration | 370s |
| Started | 2026-11-12T19:53:40+00:00 |
| Ended | 2026-11-12T19:59:57+00:00 |

## Code Metrics

- **Implementation files**: claim.ts, cli.ts, model.ts, office.ts, parse.ts, priceList.ts, quote.ts
- **Implementation LOC** (total): 394
- **Test files**: claim.spec.ts, cli.spec.ts, office.spec.ts, parse.spec.ts, quote.spec.ts
- **Test LOC** (total): 479
- **Active tests**: 50
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (76 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-12_19-53-40_claim-office-prose_baseline-oneshot-v1-cc_fable-5-2-no-thinking-2
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-12_19-53-40_claim-office-prose_baseline-oneshot-v1-cc_fable-5-2-no-thinking-2

 ✓ src/quote.spec.ts  (26 tests) 6ms
 ✓ src/claim.spec.ts  (16 tests) 5ms
 ✓ src/parse.spec.ts  (19 tests) 7ms
 ✓ src/office.spec.ts  (11 tests) 4ms
 ✓ src/cli.spec.ts  (4 tests) 933ms

 Test Files  5 passed (5)
      Tests  76 passed (76)
   Start at  19:59:58
   Duration  2.24s (transform 145ms, setup 0ms, collect 182ms, tests 955ms, environment 1ms, prepare 374ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 91% |
| Branches | 98% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 78 | ×1 | 78 |
| Invocations | 151 | ×2 | 302 |
| Conditionals | 24 | ×4 | 96 |
| Loops | 13 | ×5 | 65 |
| Assignments | 69 | ×6 | 414 |
| **Total Mass** | | | **955** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 311 |
| Functions | 36 |
| Longest Function | 10 lines |
| Avg LOC/Function | 5.72 |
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
| McCabe (Cyclomatic) | 5 | 1.66 | 0 |
| Cognitive (SonarJS) | 3 | 1.52 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 1703053 |
| Context Utilization | 43% |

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


