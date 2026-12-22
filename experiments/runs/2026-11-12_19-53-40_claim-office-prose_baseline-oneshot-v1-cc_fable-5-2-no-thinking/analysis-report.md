# Analysis Report: 2026-11-12_19-53-40_claim-office-prose_baseline-oneshot-v1-cc_fable-5-2-no-thinking

Generated: 2026-11-12T19:58:54+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-cc |
| Model | fable-5-2-no-thinking |
| Model Version(s) | claude-fable-5-2 |
| Thinking | unknown |
| Duration | 307s |
| Started | 2026-11-12T19:53:40+00:00 |
| Ended | 2026-11-12T19:58:54+00:00 |

## Code Metrics

- **Implementation files**: amount.ts, claim-office.ts, claim.ts, cli.ts, price-list.ts, quote.ts, scenario.ts
- **Implementation LOC** (total): 491
- **Test files**: amount.spec.ts, claim-office.spec.ts, claim.spec.ts, cli.spec.ts, quote.spec.ts
- **Test LOC** (total): 575
- **Active tests**: 59
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (95 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-12_19-53-40_claim-office-prose_baseline-oneshot-v1-cc_fable-5-2-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-12_19-53-40_claim-office-prose_baseline-oneshot-v1-cc_fable-5-2-no-thinking

 ✓ src/claim-office.spec.ts  (31 tests) 8ms
 ✓ src/quote.spec.ts  (29 tests) 6ms
 ✓ src/claim.spec.ts  (27 tests) 10ms
 ✓ src/amount.spec.ts  (6 tests) 5ms
 ✓ src/cli.spec.ts  (2 tests) 472ms

 Test Files  5 passed (5)
      Tests  95 passed (95)
   Start at  19:58:55
   Duration  2.33s (transform 202ms, setup 0ms, collect 281ms, tests 501ms, environment 1ms, prepare 624ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 96% |
| Branches | 99% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 88 | ×1 | 88 |
| Invocations | 206 | ×2 | 412 |
| Conditionals | 29 | ×4 | 116 |
| Loops | 17 | ×5 | 85 |
| Assignments | 84 | ×6 | 504 |
| **Total Mass** | | | **1205** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 405 |
| Functions | 29 |
| Longest Function | 16 lines |
| Avg LOC/Function | 6.69 |
| Median LOC/Function | 6.00 |
| Imports | 13 |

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
| McCabe (Cyclomatic) | 5 | 1.71 | 0 |
| Cognitive (SonarJS) | 4 | 1.62 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 1843239 |
| Context Utilization | 40% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 1 |
| Avg Cycle Time | 127.41s |
| Avg Red Phase | 79.79s |
| Avg Green Phase | 47.62s |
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


