# Analysis Report: 2026-12-22_09-08-40_claim-office-prose_baseline-oneshot-v1-pi_gpt-6-1-sol-codex

Generated: 2026-12-22T09:11:03+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | gpt-6-1-sol-codex |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 133s |
| Started | 2026-12-22T09:08:42+00:00 |
| Ended | 2026-12-22T09:11:03+00:00 |

## Code Metrics

- **Implementation files**: claim-office.ts, cli.ts
- **Implementation LOC** (total): 120
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 126
- **Active tests**: 19
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (30 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-22_09-08-40_claim-office-prose_baseline-oneshot-v1-pi_gpt-6-1-sol-codex
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-22_09-08-40_claim-office-prose_baseline-oneshot-v1-pi_gpt-6-1-sol-codex

 ✓ src/claim-office.spec.ts  (30 tests) 318ms

 Test Files  1 passed (1)
      Tests  30 passed (30)
   Start at  09:11:04
   Duration  597ms (transform 169ms, setup 0ms, collect 72ms, tests 318ms, environment 0ms, prepare 73ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 90% |
| Branches | 97% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 32 | ×1 | 32 |
| Invocations | 52 | ×2 | 104 |
| Conditionals | 15 | ×4 | 60 |
| Loops | 7 | ×5 | 35 |
| Assignments | 47 | ×6 | 282 |
| **Total Mass** | | | **513** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 111 |
| Functions | 8 |
| Longest Function | 21 lines |
| Avg LOC/Function | 7.88 |
| Median LOC/Function | 5.00 |
| Imports | 2 |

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
| McCabe (Cyclomatic) | 5 | 2.31 | 0 |
| Cognitive (SonarJS) | 5 | 2.57 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 103682 |
| Context Utilization | 0% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 1 |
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


