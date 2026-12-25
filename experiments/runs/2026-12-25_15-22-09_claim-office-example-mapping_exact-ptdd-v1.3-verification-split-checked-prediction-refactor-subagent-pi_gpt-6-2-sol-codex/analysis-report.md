# Analysis Report: 2026-12-25_15-22-09_claim-office-example-mapping_exact-ptdd-v1.3-verification-split-checked-prediction-refactor-subagent-pi_gpt-6-2-sol-codex

Generated: 2026-12-25T14:53:39+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.3-verification-split-checked-prediction-refactor-subagent-pi |
| Model | gpt-6-2-sol-codex |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 1890s |
| Started | 2026-12-25T15:22:09+01:00 |
| Ended | 2026-12-25T15:53:39+01:00 |

## Code Metrics

- **Implementation files**: cli.ts, policy.ts, scenario.ts
- **Implementation LOC** (total): 157
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 204
- **Active tests**: 38
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (38 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-25_15-22-09_claim-office-example-mapping_exact-ptdd-v1.3-verification-split-checked-prediction-refactor-subagent-pi_gpt-6-2-sol-codex
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-25_15-22-09_claim-office-example-mapping_exact-ptdd-v1.3-verification-split-checked-prediction-refactor-subagent-pi_gpt-6-2-sol-codex

 ✓ src/claim-office.spec.ts  (38 tests) 1169ms

 Test Files  1 passed (1)
      Tests  38 passed (38)
   Start at  14:53:40
   Duration  1.44s (transform 76ms, setup 0ms, collect 65ms, tests 1.17s, environment 0ms, prepare 72ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 93% |
| Branches | 89% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 60 | ×1 | 60 |
| Invocations | 76 | ×2 | 152 |
| Conditionals | 13 | ×4 | 52 |
| Loops | 7 | ×5 | 35 |
| Assignments | 53 | ×6 | 318 |
| **Total Mass** | | | **617** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 135 |
| Functions | 18 |
| Longest Function | 15 lines |
| Avg LOC/Function | 5.89 |
| Median LOC/Function | 5.00 |
| Imports | 4 |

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
| McCabe (Cyclomatic) | 3 | 1.64 | 0 |
| Cognitive (SonarJS) | 3 | 1.55 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 9869050 |
| Context Utilization | 0% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 38 |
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
| Refactorings Applied | 17 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


