# Analysis Report: 2026-11-12_20-02-02_claim-office-prose_baseline-oneshot-v1-cc_sonnet-5-5-no-thinking

Generated: 2026-11-12T20:02:46+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-cc |
| Model | sonnet-5-5-no-thinking |
| Model Version(s) | claude-sonnet-5-5 |
| Thinking | unknown |
| Duration | 40s |
| Started | 2026-11-12T20:02:02+00:00 |
| Ended | 2026-11-12T20:02:46+00:00 |

## Code Metrics

- **Implementation files**: cli.ts, office.ts
- **Implementation LOC** (total): 109
- **Test files**: office.spec.ts
- **Test LOC** (total): 40
- **Active tests**: 5
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (5 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-12_20-02-02_claim-office-prose_baseline-oneshot-v1-cc_sonnet-5-5-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-12_20-02-02_claim-office-prose_baseline-oneshot-v1-cc_sonnet-5-5-no-thinking

 ✓ src/office.spec.ts  (5 tests) 3ms

 Test Files  1 passed (1)
      Tests  5 passed (5)
   Start at  20:02:47
   Duration  239ms (transform 50ms, setup 1ms, collect 36ms, tests 3ms, environment 0ms, prepare 66ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 93% |
| Branches | 81% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 57 | ×1 | 57 |
| Invocations | 50 | ×2 | 100 |
| Conditionals | 17 | ×4 | 68 |
| Loops | 6 | ×5 | 30 |
| Assignments | 37 | ×6 | 222 |
| **Total Mass** | | | **477** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 99 |
| Functions | 5 |
| Longest Function | 29 lines |
| Avg LOC/Function | 12.80 |
| Median LOC/Function | 6.00 |
| Imports | 2 |

## Code Smells

| Category | Count |
|----------|-------|
| Complexity | 1 |
| Duplication | 0 |
| Magic Numbers | 17 |
| Code Quality | 0 |
| **Total** | **18** |

## Complexity Scores

| Metric | Max | Avg | High (>10) |
|--------|-----|-----|---------------------------|
| McCabe (Cyclomatic) | 12 | 3.75 | 1 |
| Cognitive (SonarJS) | 11 | 6.00 | 1 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 371272 |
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


