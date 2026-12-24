# Analysis Report: 2026-05-16_09-42-34_claim-office-prose_v2-iterative_opus-4-7-no-thinking

Generated: 2026-05-23T11:51:31+02:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | v2-iterative |
| Model | opus-4-7-no-thinking |
| Model Version(s) | claude-opus-4-7 |
| Thinking | unknown |
| Duration | 310s |
| Started | 2026-05-16T09:42:34+00:00 |
| Ended | 2026-05-16T09:47:45+00:00 |

## Code Metrics

- **Implementation files**: claim.ts, cli.ts, engine.ts, pricing.ts, quote.ts, types.ts
- **Implementation LOC** (total): 323
- **Test file**: engine.spec.ts
- **Test file LOC**: 74
- **Active tests**: 3
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (18 passed)

```

> tdd-experiment-run@ test /home/memrich/sync/workspace/agentic_coding_lab_project/main/experiments/runs/2026-05-16_09-42-34_claim-office-prose_v2-iterative_opus-4-7-no-thinking
> vitest run


 RUN  v1.6.1 /home/memrich/sync/workspace/agentic_coding_lab_project/main/experiments/runs/2026-05-16_09-42-34_claim-office-prose_v2-iterative_opus-4-7-no-thinking

 ✓ src/__tests__/claim.spec.ts  (6 tests) 2ms
 ✓ src/__tests__/quote.spec.ts  (9 tests) 3ms
 ✓ src/__tests__/engine.spec.ts  (3 tests) 3ms

 Test Files  3 passed (3)
      Tests  18 passed (18)
   Start at  11:51:32
   Duration  412ms (transform 63ms, setup 0ms, collect 89ms, tests 8ms, environment 1ms, prepare 415ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 82% |
| Branches | 85% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 91 | ×1 | 91 |
| Invocations | 95 | ×2 | 190 |
| Conditionals | 16 | ×4 | 64 |
| Loops | 15 | ×5 | 75 |
| Assignments | 69 | ×6 | 414 |
| **Total Mass** | | | **834** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 257 |
| Functions | 14 |
| Longest Function | 47 lines |
| Avg LOC/Function | 12.29 |
| Median LOC/Function | 6.00 |
| Imports | 10 |

## Code Smells

| Category | Count |
|----------|-------|
| Complexity | 2 |
| Duplication | 0 |
| Magic Numbers | 10 |
| Code Quality | 0 |
| **Total** | **12** |

## Complexity Scores

| Metric | Max | Avg | High (>10) |
|--------|-----|-----|---------------------------|
| McCabe (Cyclomatic) | 10 | 2.14 | 0 |
| Cognitive (SonarJS) | 14 | 4.00 | 1 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 2659631 |
| Context Utilization | 7% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 1 |
| Avg Cycle Time | 74.50s |
| Avg Red Phase | 35.09s |
| Avg Green Phase | 39.41s |
| Avg Refactor Phase | 0s |

### Prediction Accuracy (Guessing Game) — Self-Reported

| Metric | Value |
|--------|-------|
| Predictions Correct | N/A |
| Predictions Total | N/A |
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


