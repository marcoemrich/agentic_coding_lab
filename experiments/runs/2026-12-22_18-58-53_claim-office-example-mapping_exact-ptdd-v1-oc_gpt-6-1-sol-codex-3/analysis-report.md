# Analysis Report: 2026-12-22_18-58-53_claim-office-example-mapping_exact-ptdd-v1-oc_gpt-6-1-sol-codex-3

Generated: 2026-12-24T03:54:25+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1-oc |
| Model | gpt-6-1-sol-codex |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 1777s |
| Started | 2026-12-22T18:58:54+00:00 |
| Ended | 2026-12-22T19:28:34+00:00 |

## Code Metrics

- **Implementation files**: cli.ts, office.ts, policy.ts, scenario.ts
- **Implementation LOC** (total): 134
- **Test files**: office.spec.ts
- **Test LOC** (total): 92
- **Active tests**: 1
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (49 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-22_18-58-53_claim-office-example-mapping_exact-ptdd-v1-oc_gpt-6-1-sol-codex-3
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-22_18-58-53_claim-office-example-mapping_exact-ptdd-v1-oc_gpt-6-1-sol-codex-3

 ✓ src/office.spec.ts  (49 tests) 9976ms

 Test Files  1 passed (1)
      Tests  49 passed (49)
   Start at  03:54:26
   Duration  10.35s (transform 69ms, setup 0ms, collect 53ms, tests 9.98s, environment 0ms, prepare 137ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 0% |
| Branches | 0% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 65 | ×1 | 65 |
| Invocations | 66 | ×2 | 132 |
| Conditionals | 12 | ×4 | 48 |
| Loops | 6 | ×5 | 30 |
| Assignments | 40 | ×6 | 240 |
| **Total Mass** | | | **515** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 113 |
| Functions | 16 |
| Longest Function | 10 lines |
| Avg LOC/Function | 4.56 |
| Median LOC/Function | 4.00 |
| Imports | 5 |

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
| McCabe (Cyclomatic) | 3 | 1.50 | 0 |
| Cognitive (SonarJS) | 2 | 1.20 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 13518402 |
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
| Predictions Correct | 98 |
| Predictions Total | 98 |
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


