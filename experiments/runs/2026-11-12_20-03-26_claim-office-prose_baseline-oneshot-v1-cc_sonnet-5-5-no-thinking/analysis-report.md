# Analysis Report: 2026-11-12_20-03-26_claim-office-prose_baseline-oneshot-v1-cc_sonnet-5-5-no-thinking

Generated: 2026-11-12T20:04:03+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-cc |
| Model | sonnet-5-5-no-thinking |
| Model Version(s) | claude-sonnet-5-5 |
| Thinking | unknown |
| Duration | 34s |
| Started | 2026-11-12T20:03:26+00:00 |
| Ended | 2026-11-12T20:04:03+00:00 |

## Code Metrics

- **Implementation files**: cli.ts, office.ts
- **Implementation LOC** (total): 133
- **Test files**: office.spec.ts
- **Test LOC** (total): 31
- **Active tests**: 3
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (3 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-12_20-03-26_claim-office-prose_baseline-oneshot-v1-cc_sonnet-5-5-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-12_20-03-26_claim-office-prose_baseline-oneshot-v1-cc_sonnet-5-5-no-thinking

 ✓ src/office.spec.ts  (3 tests) 3ms

 Test Files  1 passed (1)
      Tests  3 passed (3)
   Start at  20:04:04
   Duration  245ms (transform 45ms, setup 0ms, collect 36ms, tests 3ms, environment 0ms, prepare 77ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 96% |
| Branches | 77% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 56 | ×1 | 56 |
| Invocations | 53 | ×2 | 106 |
| Conditionals | 13 | ×4 | 52 |
| Loops | 6 | ×5 | 30 |
| Assignments | 43 | ×6 | 258 |
| **Total Mass** | | | **502** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 112 |
| Functions | 9 |
| Longest Function | 18 lines |
| Avg LOC/Function | 8.67 |
| Median LOC/Function | 6.00 |
| Imports | 2 |

## Code Smells

| Category | Count |
|----------|-------|
| Complexity | 0 |
| Duplication | 0 |
| Magic Numbers | 15 |
| Code Quality | 1 |
| **Total** | **16** |

## Complexity Scores

| Metric | Max | Avg | High (>10) |
|--------|-----|-----|---------------------------|
| McCabe (Cyclomatic) | 6 | 2.00 | 0 |
| Cognitive (SonarJS) | 8 | 3.17 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 201627 |
| Context Utilization | 21% |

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


