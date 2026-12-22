# Analysis Report: 2026-11-12_20-01-16_claim-office-prose_baseline-oneshot-v1-cc_opus-5-5-no-thinking

Generated: 2026-11-12T20:03:03+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-cc |
| Model | opus-5-5-no-thinking |
| Model Version(s) | claude-opus-5-5 |
| Thinking | unknown |
| Duration | 104s |
| Started | 2026-11-12T20:01:16+00:00 |
| Ended | 2026-11-12T20:03:03+00:00 |

## Code Metrics

- **Implementation files**: claim.ts, cli.ts, office.ts, priceList.ts, quote.ts, types.ts
- **Implementation LOC** (total): 234
- **Test files**: office.spec.ts
- **Test LOC** (total): 110
- **Active tests**: 18
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (18 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-12_20-01-16_claim-office-prose_baseline-oneshot-v1-cc_opus-5-5-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-12_20-01-16_claim-office-prose_baseline-oneshot-v1-cc_opus-5-5-no-thinking

 ✓ src/office.spec.ts  (18 tests) 164ms

 Test Files  1 passed (1)
      Tests  18 passed (18)
   Start at  20:03:04
   Duration  442ms (transform 75ms, setup 0ms, collect 74ms, tests 164ms, environment 0ms, prepare 69ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 91% |
| Branches | 96% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 71 | ×1 | 71 |
| Invocations | 87 | ×2 | 174 |
| Conditionals | 17 | ×4 | 68 |
| Loops | 6 | ×5 | 30 |
| Assignments | 55 | ×6 | 330 |
| **Total Mass** | | | **673** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 197 |
| Functions | 11 |
| Longest Function | 25 lines |
| Avg LOC/Function | 8.27 |
| Median LOC/Function | 5.00 |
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
| McCabe (Cyclomatic) | 6 | 2.20 | 0 |
| Cognitive (SonarJS) | 5 | 3.11 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 510763 |
| Context Utilization | 26% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 2 |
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


