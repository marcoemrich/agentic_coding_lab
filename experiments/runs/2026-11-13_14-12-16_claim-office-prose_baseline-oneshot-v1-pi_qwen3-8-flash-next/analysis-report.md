# Analysis Report: 2026-11-13_14-12-16_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8-flash-next

Generated: 2026-11-13T14:38:08+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | qwen3-8-flash-next |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 1547s |
| Started | 2026-11-13T14:12:17+00:00 |
| Ended | 2026-11-13T14:38:08+00:00 |

## Code Metrics

- **Implementation files**: claims.ts, cli.ts, office.ts, pricing.ts
- **Implementation LOC** (total): 313
- **Test files**: claims.spec.ts, cli.spec.ts, office.spec.ts, pricing.spec.ts
- **Test LOC** (total): 574
- **Active tests**: 55
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (55 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_14-12-16_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8-flash-next
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_14-12-16_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8-flash-next

 ✓ src/pricing.spec.ts  (30 tests) 9ms
 ✓ src/claims.spec.ts  (15 tests) 6ms
 ✓ src/office.spec.ts  (6 tests) 4ms
 ✓ src/cli.spec.ts  (4 tests) 658ms

 Test Files  4 passed (4)
      Tests  55 passed (55)
   Start at  14:38:09
   Duration  1.59s (transform 100ms, setup 0ms, collect 117ms, tests 677ms, environment 1ms, prepare 273ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 87% |
| Branches | 87% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 78 | ×1 | 78 |
| Invocations | 80 | ×2 | 160 |
| Conditionals | 16 | ×4 | 64 |
| Loops | 11 | ×5 | 55 |
| Assignments | 53 | ×6 | 318 |
| **Total Mass** | | | **675** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 241 |
| Functions | 13 |
| Longest Function | 24 lines |
| Avg LOC/Function | 7.23 |
| Median LOC/Function | 4.00 |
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
| McCabe (Cyclomatic) | 5 | 2.22 | 0 |
| Cognitive (SonarJS) | 8 | 2.60 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 2817382 |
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


