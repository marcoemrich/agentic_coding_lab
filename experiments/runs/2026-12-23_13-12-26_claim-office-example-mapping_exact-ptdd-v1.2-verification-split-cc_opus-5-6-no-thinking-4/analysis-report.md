# Analysis Report: 2026-12-23_13-12-26_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-cc_opus-5-6-no-thinking-4

Generated: 2026-12-24T00:48:47+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.2-verification-split-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 1063s |
| Started | 2026-12-23T13:12:26+01:00 |
| Ended | 2026-12-23T13:30:09+01:00 |

## Code Metrics

- **Implementation files**: claim.ts, cli.ts, item.ts, percent.ts, policy.ts, premium.ts, price-list.ts, scenario.ts
- **Implementation LOC** (total): 215
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 331
- **Active tests**: 58
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (58 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-23_13-12-26_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-cc_opus-5-6-no-thinking-4
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-23_13-12-26_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-cc_opus-5-6-no-thinking-4

 ✓ src/claim-office.spec.ts  (58 tests) 1819ms

 Test Files  1 passed (1)
      Tests  58 passed (58)
   Start at  00:48:49
   Duration  2.53s (transform 236ms, setup 0ms, collect 279ms, tests 1.82s, environment 0ms, prepare 184ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 93% |
| Branches | 98% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 63 | ×1 | 63 |
| Invocations | 75 | ×2 | 150 |
| Conditionals | 15 | ×4 | 60 |
| Loops | 9 | ×5 | 45 |
| Assignments | 47 | ×6 | 282 |
| **Total Mass** | | | **600** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 181 |
| Functions | 17 |
| Longest Function | 14 lines |
| Avg LOC/Function | 5.24 |
| Median LOC/Function | 5.00 |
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
| McCabe (Cyclomatic) | 4 | 1.58 | 0 |
| Cognitive (SonarJS) | 3 | 2.00 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 22977388 |
| Context Utilization | 60% |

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
| Predictions Correct | 2 |
| Predictions Total | 2 |
| Accuracy | 100% |

_Counts come from the red-phase agent's own 'Correct'/'Incorrect' markers and may be biased._

### Refactoring Metrics

| Metric | Value |
|--------|-------|
| Refactorings Applied | 0 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


