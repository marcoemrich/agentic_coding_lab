# Analysis Report: 2026-12-24_07-31-16_claim-office-example-mapping_exact-ptdd-v1-cc_sonnet-5-6-no-thinking-4

Generated: 2026-12-24T06:43:38+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1-cc |
| Model | sonnet-5-6-no-thinking |
| Model Version(s) | claude-sonnet-5-6 |
| Thinking | unknown |
| Duration | 740s |
| Started | 2026-12-24T07:31:16+01:00 |
| Ended | 2026-12-24T07:43:37+01:00 |

## Code Metrics

- **Implementation files**: claims.ts, cli.ts, premium.ts, scenario.ts, tariff.ts
- **Implementation LOC** (total): 200
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 240
- **Active tests**: 52
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (52 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_07-31-16_claim-office-example-mapping_exact-ptdd-v1-cc_sonnet-5-6-no-thinking-4
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_07-31-16_claim-office-example-mapping_exact-ptdd-v1-cc_sonnet-5-6-no-thinking-4

 ✓ src/claim-office.spec.ts  (52 tests) 691ms

 Test Files  1 passed (1)
      Tests  52 passed (52)
   Start at  06:43:39
   Duration  1.17s (transform 207ms, setup 0ms, collect 194ms, tests 691ms, environment 0ms, prepare 106ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 97% |
| Branches | 98% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 60 | ×1 | 60 |
| Invocations | 75 | ×2 | 150 |
| Conditionals | 13 | ×4 | 52 |
| Loops | 7 | ×5 | 35 |
| Assignments | 41 | ×6 | 246 |
| **Total Mass** | | | **543** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 163 |
| Functions | 18 |
| Longest Function | 12 lines |
| Avg LOC/Function | 5.67 |
| Median LOC/Function | 5.00 |
| Imports | 7 |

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
| McCabe (Cyclomatic) | 3 | 1.60 | 0 |
| Cognitive (SonarJS) | 2 | 1.50 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 30912467 |
| Context Utilization | 66% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 110 |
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


