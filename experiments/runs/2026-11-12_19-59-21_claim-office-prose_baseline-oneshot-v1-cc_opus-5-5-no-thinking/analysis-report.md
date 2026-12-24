# Analysis Report: 2026-11-12_19-59-21_claim-office-prose_baseline-oneshot-v1-cc_opus-5-5-no-thinking

Generated: 2026-11-12T20:00:39+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-cc |
| Model | opus-5-5-no-thinking |
| Model Version(s) | claude-opus-5-5 |
| Thinking | unknown |
| Duration | 74s |
| Started | 2026-11-12T19:59:22+00:00 |
| Ended | 2026-11-12T20:00:39+00:00 |

## Code Metrics

- **Implementation files**: claimOffice.ts, cli.ts
- **Implementation LOC** (total): 181
- **Test files**: claimOffice.spec.ts
- **Test LOC** (total): 71
- **Active tests**: 11
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (11 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-12_19-59-21_claim-office-prose_baseline-oneshot-v1-cc_opus-5-5-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-12_19-59-21_claim-office-prose_baseline-oneshot-v1-cc_opus-5-5-no-thinking

 ✓ src/claimOffice.spec.ts  (11 tests) 6ms

 Test Files  1 passed (1)
      Tests  11 passed (11)
   Start at  20:00:40
   Duration  327ms (transform 61ms, setup 0ms, collect 52ms, tests 6ms, environment 0ms, prepare 81ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 91% |
| Branches | 93% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 58 | ×1 | 58 |
| Invocations | 61 | ×2 | 122 |
| Conditionals | 14 | ×4 | 56 |
| Loops | 6 | ×5 | 30 |
| Assignments | 59 | ×6 | 354 |
| **Total Mass** | | | **620** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 151 |
| Functions | 14 |
| Longest Function | 21 lines |
| Avg LOC/Function | 6.14 |
| Median LOC/Function | 4.00 |
| Imports | 1 |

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
| McCabe (Cyclomatic) | 7 | 2.21 | 0 |
| Cognitive (SonarJS) | 5 | 3.12 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 395392 |
| Context Utilization | 24% |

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


