# Analysis Report: 2026-09-17_00-24-43_claim-office-example-mapping_exact-ptdd-v1.1-refactor-subagent-cc_opus-5-no-thinking-3

Generated: 2026-12-24T04:29:55+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.1-refactor-subagent-cc |
| Model | opus-5-no-thinking |
| Model Version(s) | claude-opus-5 |
| Thinking | unknown |
| Duration | 4715s |
| Started | 2026-09-17T00:24:43+00:00 |
| Ended | 2026-09-17T01:43:29+00:00 |

## Code Metrics

- **Implementation files**: claim-office-refusal.ts, claim-office.ts, claim-settlement.ts, cli.ts, item-catalogue.ts, policy-register.ts, scenario.ts
- **Implementation LOC** (total): 534
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 380
- **Active tests**: 52
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (52 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-09-17_00-24-43_claim-office-example-mapping_exact-ptdd-v1.1-refactor-subagent-cc_opus-5-no-thinking-3
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-09-17_00-24-43_claim-office-example-mapping_exact-ptdd-v1.1-refactor-subagent-cc_opus-5-no-thinking-3

 ✓ src/claim-office.spec.ts  (52 tests) 5000ms

 Test Files  1 passed (1)
      Tests  52 passed (52)
   Start at  04:29:56
   Duration  5.41s (transform 124ms, setup 0ms, collect 126ms, tests 5.00s, environment 0ms, prepare 121ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 72% |
| Branches | 92% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 77 | ×1 | 77 |
| Invocations | 147 | ×2 | 294 |
| Conditionals | 11 | ×4 | 44 |
| Loops | 18 | ×5 | 90 |
| Assignments | 69 | ×6 | 414 |
| **Total Mass** | | | **919** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 351 |
| Functions | 46 |
| Longest Function | 22 lines |
| Avg LOC/Function | 5.67 |
| Median LOC/Function | 3.50 |
| Imports | 12 |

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
| McCabe (Cyclomatic) | 3 | 1.38 | 0 |
| Cognitive (SonarJS) | 3 | 1.18 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 66869135 |
| Context Utilization | 116% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 53 |
| Avg Cycle Time | 83.39s |
| Avg Red Phase | 0s |
| Avg Green Phase | 0s |
| Avg Refactor Phase | 83.39s |

### Prediction Accuracy (Guessing Game) — Self-Reported

| Metric | Value |
|--------|-------|
| Predictions Correct | 99 |
| Predictions Total | 103 |
| Accuracy | 96% |

_Counts come from the red-phase agent's own 'Correct'/'Incorrect' markers and may be biased._

### Refactoring Metrics

| Metric | Value |
|--------|-------|
| Refactorings Applied | 40 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


