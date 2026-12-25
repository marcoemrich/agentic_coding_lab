# Analysis Report: 2026-12-24_07-31-16_claim-office-example-mapping_exact-ptdd-v1-cc_sonnet-5-6-no-thinking-2

Generated: 2026-12-24T06:43:26+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1-cc |
| Model | sonnet-5-6-no-thinking |
| Model Version(s) | claude-sonnet-5-6 |
| Thinking | unknown |
| Duration | 729s |
| Started | 2026-12-24T07:31:16+01:00 |
| Ended | 2026-12-24T07:43:25+01:00 |

## Code Metrics

- **Implementation files**: claim-office.ts, claim.ts, cli.ts, item.ts, premium.ts, price-list.ts
- **Implementation LOC** (total): 228
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 269
- **Active tests**: 54
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (54 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_07-31-16_claim-office-example-mapping_exact-ptdd-v1-cc_sonnet-5-6-no-thinking-2
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_07-31-16_claim-office-example-mapping_exact-ptdd-v1-cc_sonnet-5-6-no-thinking-2

 ✓ src/claim-office.spec.ts  (54 tests) 1120ms

 Test Files  1 passed (1)
      Tests  54 passed (54)
   Start at  06:43:27
   Duration  1.73s (transform 220ms, setup 0ms, collect 228ms, tests 1.12s, environment 0ms, prepare 126ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 94% |
| Branches | 98% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 60 | ×1 | 60 |
| Invocations | 81 | ×2 | 162 |
| Conditionals | 14 | ×4 | 56 |
| Loops | 8 | ×5 | 40 |
| Assignments | 42 | ×6 | 252 |
| **Total Mass** | | | **570** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 190 |
| Functions | 21 |
| Longest Function | 12 lines |
| Avg LOC/Function | 4.86 |
| Median LOC/Function | 4.00 |
| Imports | 10 |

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
| McCabe (Cyclomatic) | 3 | 1.39 | 0 |
| Cognitive (SonarJS) | 2 | 1.20 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 32483475 |
| Context Utilization | 70% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 1 |
| Avg Cycle Time | 3.78s |
| Avg Red Phase | 3.78s |
| Avg Green Phase | 0s |
| Avg Refactor Phase | 0s |

### Prediction Accuracy (Guessing Game) — Self-Reported

| Metric | Value |
|--------|-------|
| Predictions Correct | 4 |
| Predictions Total | 4 |
| Accuracy | 100% |

_Counts come from the red-phase agent's own 'Correct'/'Incorrect' markers and may be biased._

### Refactoring Metrics

| Metric | Value |
|--------|-------|
| Refactorings Applied | 0 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 1 |


