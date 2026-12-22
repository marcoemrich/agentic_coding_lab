# Analysis Report: 2026-12-22_21-26-36_claim-office-example-mapping_exact-ptdd-v1.1-refactor-subagent-oc_gpt-6-1-sol-codex-2

Generated: 2026-12-22T22:21:42+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.1-refactor-subagent-oc |
| Model | gpt-6-1-sol-codex |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 3303s |
| Started | 2026-12-22T21:26:37+00:00 |
| Ended | 2026-12-22T22:21:42+00:00 |

## Code Metrics

- **Implementation files**: cli.ts, office.ts
- **Implementation LOC** (total): 220
- **Test files**: office.spec.ts
- **Test LOC** (total): 217
- **Active tests**: 30
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (30 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-22_21-26-36_claim-office-example-mapping_exact-ptdd-v1.1-refactor-subagent-oc_gpt-6-1-sol-codex-2
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-22_21-26-36_claim-office-example-mapping_exact-ptdd-v1.1-refactor-subagent-oc_gpt-6-1-sol-codex-2

 ✓ src/office.spec.ts  (30 tests) 475ms

 Test Files  1 passed (1)
      Tests  30 passed (30)
   Start at  22:21:43
   Duration  664ms (transform 42ms, setup 0ms, collect 53ms, tests 475ms, environment 0ms, prepare 44ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 94% |
| Branches | 92% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 66 | ×1 | 66 |
| Invocations | 95 | ×2 | 190 |
| Conditionals | 18 | ×4 | 72 |
| Loops | 8 | ×5 | 40 |
| Assignments | 50 | ×6 | 300 |
| **Total Mass** | | | **668** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 185 |
| Functions | 28 |
| Longest Function | 15 lines |
| Avg LOC/Function | 4.50 |
| Median LOC/Function | 3.00 |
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
| McCabe (Cyclomatic) | 5 | 1.49 | 0 |
| Cognitive (SonarJS) | 4 | 1.38 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 17253388 |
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
| Predictions Correct | 59 |
| Predictions Total | 60 |
| Accuracy | 98% |

_Counts come from the red-phase agent's own 'Correct'/'Incorrect' markers and may be biased._

### Refactoring Metrics

| Metric | Value |
|--------|-------|
| Refactorings Applied | 30 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


