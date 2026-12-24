# Analysis Report: 2026-12-22_19-29-02_claim-office-example-mapping_exact-ptdd-v1.1-refactor-subagent-oc_gpt-6-1-sol-codex

Generated: 2026-12-24T03:55:43+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.1-refactor-subagent-oc |
| Model | gpt-6-1-sol-codex |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 4285s |
| Started | 2026-12-22T19:29:03+00:00 |
| Ended | 2026-12-22T20:40:29+00:00 |

## Code Metrics

- **Implementation files**: cli.ts, office.ts, scenario.ts
- **Implementation LOC** (total): 189
- **Test files**: office.spec.ts
- **Test LOC** (total): 249
- **Active tests**: 52
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (52 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-22_19-29-02_claim-office-example-mapping_exact-ptdd-v1.1-refactor-subagent-oc_gpt-6-1-sol-codex
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-22_19-29-02_claim-office-example-mapping_exact-ptdd-v1.1-refactor-subagent-oc_gpt-6-1-sol-codex

 ✓ src/office.spec.ts  (52 tests) 1489ms

 Test Files  1 passed (1)
      Tests  52 passed (52)
   Start at  03:55:44
   Duration  1.92s (transform 97ms, setup 0ms, collect 92ms, tests 1.49s, environment 0ms, prepare 132ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 79% |
| Branches | 90% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 65 | ×1 | 65 |
| Invocations | 80 | ×2 | 160 |
| Conditionals | 14 | ×4 | 56 |
| Loops | 8 | ×5 | 40 |
| Assignments | 41 | ×6 | 246 |
| **Total Mass** | | | **567** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 162 |
| Functions | 22 |
| Longest Function | 12 lines |
| Avg LOC/Function | 4.86 |
| Median LOC/Function | 3.50 |
| Imports | 3 |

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
| McCabe (Cyclomatic) | 5 | 1.55 | 0 |
| Cognitive (SonarJS) | 3 | 1.45 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 28056338 |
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
| Predictions Correct | 104 |
| Predictions Total | 104 |
| Accuracy | 100% |

_Counts come from the red-phase agent's own 'Correct'/'Incorrect' markers and may be biased._

### Refactoring Metrics

| Metric | Value |
|--------|-------|
| Refactorings Applied | 52 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


