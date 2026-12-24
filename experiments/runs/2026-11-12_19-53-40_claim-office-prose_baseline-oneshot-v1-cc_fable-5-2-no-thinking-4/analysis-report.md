# Analysis Report: 2026-11-12_19-53-40_claim-office-prose_baseline-oneshot-v1-cc_fable-5-2-no-thinking-4

Generated: 2026-11-12T20:00:51+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-cc |
| Model | fable-5-2-no-thinking |
| Model Version(s) | claude-fable-5-2 |
| Thinking | unknown |
| Duration | 424s |
| Started | 2026-11-12T19:53:40+00:00 |
| Ended | 2026-11-12T20:00:51+00:00 |

## Code Metrics

- **Implementation files**: claim-office.ts, claim.ts, cli.ts, fraction.ts, parse.ts, price-list.ts, quote.ts, run.ts, types.ts
- **Implementation LOC** (total): 520
- **Test files**: claim-office.spec.ts, claim.spec.ts, cli.spec.ts, fraction.spec.ts, parse.spec.ts, quote.spec.ts
- **Test LOC** (total): 734
- **Active tests**: 76
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (112 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-12_19-53-40_claim-office-prose_baseline-oneshot-v1-cc_fable-5-2-no-thinking-4
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-12_19-53-40_claim-office-prose_baseline-oneshot-v1-cc_fable-5-2-no-thinking-4

 ✓ src/quote.spec.ts  (33 tests) 6ms
 ✓ src/claim.spec.ts  (27 tests) 6ms
 ✓ src/parse.spec.ts  (27 tests) 8ms
 ✓ src/claim-office.spec.ts  (13 tests) 6ms
 ✓ src/cli.spec.ts  (6 tests) 361ms
 ✓ src/fraction.spec.ts  (6 tests) 4ms

 Test Files  6 passed (6)
      Tests  112 passed (112)
   Start at  20:00:52
   Duration  1.80s (transform 145ms, setup 0ms, collect 201ms, tests 391ms, environment 1ms, prepare 446ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 97% |
| Branches | 99% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 91 | ×1 | 91 |
| Invocations | 207 | ×2 | 414 |
| Conditionals | 21 | ×4 | 84 |
| Loops | 15 | ×5 | 75 |
| Assignments | 60 | ×6 | 360 |
| **Total Mass** | | | **1024** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 398 |
| Functions | 50 |
| Longest Function | 11 lines |
| Avg LOC/Function | 5.16 |
| Median LOC/Function | 4.00 |
| Imports | 14 |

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
| McCabe (Cyclomatic) | 4 | 1.54 | 0 |
| Cognitive (SonarJS) | 2 | 1.30 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 2754457 |
| Context Utilization | 45% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 1 |
| Avg Cycle Time | 144.57s |
| Avg Red Phase | 90.47s |
| Avg Green Phase | 54.1s |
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
| Tests Passed Immediately | 1 |


