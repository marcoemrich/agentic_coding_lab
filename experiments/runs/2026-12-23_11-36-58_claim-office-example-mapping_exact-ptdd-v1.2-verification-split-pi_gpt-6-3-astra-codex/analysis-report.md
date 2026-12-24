# Analysis Report: 2026-12-23_11-36-58_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-pi_gpt-6-3-astra-codex

Generated: 2026-12-24T00:52:42+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.2-verification-split-pi |
| Model | gpt-6-3-astra-codex |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 863s |
| Started | 2026-12-23T11:36:58+01:00 |
| Ended | 2026-12-23T11:51:21+01:00 |

## Code Metrics

- **Implementation files**: cli.ts, office.ts
- **Implementation LOC** (total): 140
- **Test files**: office.spec.ts
- **Test LOC** (total): 183
- **Active tests**: 38
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (38 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-23_11-36-58_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-pi_gpt-6-3-astra-codex
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-23_11-36-58_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-pi_gpt-6-3-astra-codex

 ✓ src/office.spec.ts  (38 tests) 639ms

 Test Files  1 passed (1)
      Tests  38 passed (38)
   Start at  00:52:44
   Duration  1.01s (transform 92ms, setup 0ms, collect 92ms, tests 639ms, environment 0ms, prepare 114ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 91% |
| Branches | 90% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 57 | ×1 | 57 |
| Invocations | 74 | ×2 | 148 |
| Conditionals | 13 | ×4 | 52 |
| Loops | 8 | ×5 | 40 |
| Assignments | 45 | ×6 | 270 |
| **Total Mass** | | | **567** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 121 |
| Functions | 15 |
| Longest Function | 14 lines |
| Avg LOC/Function | 6.53 |
| Median LOC/Function | 5.00 |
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
| McCabe (Cyclomatic) | 5 | 1.87 | 0 |
| Cognitive (SonarJS) | 4 | 1.73 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 4179784 |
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
| Predictions Correct | 76 |
| Predictions Total | 76 |
| Accuracy | 100% |

_Counts come from the red-phase agent's own 'Correct'/'Incorrect' markers and may be biased._

### Refactoring Metrics

| Metric | Value |
|--------|-------|
| Refactorings Applied | 38 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


