# Analysis Report: 2026-11-12_20-02-26_claim-office-prose_baseline-oneshot-v1-cc_sonnet-5-5-no-thinking-2

Generated: 2026-11-12T20:03:17+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-cc |
| Model | sonnet-5-5-no-thinking |
| Model Version(s) | claude-sonnet-5-5 |
| Thinking | unknown |
| Duration | 48s |
| Started | 2026-11-12T20:02:26+00:00 |
| Ended | 2026-11-12T20:03:17+00:00 |

## Code Metrics

- **Implementation files**: cli.ts, office.ts
- **Implementation LOC** (total): 140
- **Test files**: office.spec.ts
- **Test LOC** (total): 48
- **Active tests**: 5
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (5 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-12_20-02-26_claim-office-prose_baseline-oneshot-v1-cc_sonnet-5-5-no-thinking-2
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-12_20-02-26_claim-office-prose_baseline-oneshot-v1-cc_sonnet-5-5-no-thinking-2

 ✓ src/office.spec.ts  (5 tests) 5ms

 Test Files  1 passed (1)
      Tests  5 passed (5)
   Start at  20:03:18
   Duration  325ms (transform 81ms, setup 0ms, collect 58ms, tests 5ms, environment 0ms, prepare 81ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 96% |
| Branches | 89% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 52 | ×1 | 52 |
| Invocations | 50 | ×2 | 100 |
| Conditionals | 16 | ×4 | 64 |
| Loops | 5 | ×5 | 25 |
| Assignments | 30 | ×6 | 180 |
| **Total Mass** | | | **421** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 121 |
| Functions | 8 |
| Longest Function | 21 lines |
| Avg LOC/Function | 10.12 |
| Median LOC/Function | 9.00 |
| Imports | 2 |

## Code Smells

| Category | Count |
|----------|-------|
| Complexity | 0 |
| Duplication | 0 |
| Magic Numbers | 14 |
| Code Quality | 0 |
| **Total** | **14** |

## Complexity Scores

| Metric | Max | Avg | High (>10) |
|--------|-----|-----|---------------------------|
| McCabe (Cyclomatic) | 7 | 2.58 | 0 |
| Cognitive (SonarJS) | 5 | 2.83 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 244420 |
| Context Utilization | 22% |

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


