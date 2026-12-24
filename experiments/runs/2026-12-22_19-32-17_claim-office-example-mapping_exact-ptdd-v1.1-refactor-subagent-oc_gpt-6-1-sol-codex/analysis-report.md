# Analysis Report: 2026-12-22_19-32-17_claim-office-example-mapping_exact-ptdd-v1.1-refactor-subagent-oc_gpt-6-1-sol-codex

Generated: 2026-12-24T03:56:09+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.1-refactor-subagent-oc |
| Model | gpt-6-1-sol-codex |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 5901s |
| Started | 2026-12-22T19:32:18+00:00 |
| Ended | 2026-12-22T21:10:40+00:00 |

## Code Metrics

- **Implementation files**: claims.ts, cli.ts, policy.ts, premium.ts, scenario.ts
- **Implementation LOC** (total): 166
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 234
- **Active tests**: 47
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (47 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-22_19-32-17_claim-office-example-mapping_exact-ptdd-v1.1-refactor-subagent-oc_gpt-6-1-sol-codex
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-22_19-32-17_claim-office-example-mapping_exact-ptdd-v1.1-refactor-subagent-oc_gpt-6-1-sol-codex

 ✓ src/claim-office.spec.ts  (47 tests) 5665ms

 Test Files  1 passed (1)
      Tests  47 passed (47)
   Start at  03:56:10
   Duration  6.02s (transform 96ms, setup 0ms, collect 88ms, tests 5.67s, environment 0ms, prepare 105ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 0% |
| Branches | 0% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 67 | ×1 | 67 |
| Invocations | 84 | ×2 | 168 |
| Conditionals | 11 | ×4 | 44 |
| Loops | 9 | ×5 | 45 |
| Assignments | 42 | ×6 | 252 |
| **Total Mass** | | | **576** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 134 |
| Functions | 25 |
| Longest Function | 9 lines |
| Avg LOC/Function | 4.12 |
| Median LOC/Function | 3.00 |
| Imports | 8 |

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
| McCabe (Cyclomatic) | 3 | 1.43 | 0 |
| Cognitive (SonarJS) | 3 | 1.55 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 26865822 |
| Context Utilization | 0% |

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
| Predictions Correct | 93 |
| Predictions Total | 94 |
| Accuracy | 98% |

_Counts come from the red-phase agent's own 'Correct'/'Incorrect' markers and may be biased._

### Refactoring Metrics

| Metric | Value |
|--------|-------|
| Refactorings Applied | 47 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


