# Analysis Report: 2026-12-22_09-58-15_claim-office-example-mapping_exact-ptdd-v1-oc_gpt-6-1-sol-codex-5

Generated: 2026-12-24T03:54:32+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1-oc |
| Model | gpt-6-1-sol-codex |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 1917s |
| Started | 2026-12-22T09:58:16+00:00 |
| Ended | 2026-12-22T10:30:16+00:00 |

## Code Metrics

- **Implementation files**: cli.ts, office.ts
- **Implementation LOC** (total): 155
- **Test files**: office.spec.ts
- **Test LOC** (total): 244
- **Active tests**: 46
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (46 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-22_09-58-15_claim-office-example-mapping_exact-ptdd-v1-oc_gpt-6-1-sol-codex-5
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-22_09-58-15_claim-office-example-mapping_exact-ptdd-v1-oc_gpt-6-1-sol-codex-5

 ✓ src/office.spec.ts  (46 tests) 682ms

 Test Files  1 passed (1)
      Tests  46 passed (46)
   Start at  03:54:33
   Duration  1.06s (transform 140ms, setup 0ms, collect 65ms, tests 682ms, environment 0ms, prepare 142ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 93% |
| Branches | 90% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 61 | ×1 | 61 |
| Invocations | 65 | ×2 | 130 |
| Conditionals | 14 | ×4 | 56 |
| Loops | 5 | ×5 | 25 |
| Assignments | 38 | ×6 | 228 |
| **Total Mass** | | | **500** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 132 |
| Functions | 16 |
| Longest Function | 15 lines |
| Avg LOC/Function | 5.00 |
| Median LOC/Function | 4.00 |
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
| McCabe (Cyclomatic) | 4 | 1.57 | 0 |
| Cognitive (SonarJS) | 3 | 1.44 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 12256229 |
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
| Predictions Correct | 92 |
| Predictions Total | 92 |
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


