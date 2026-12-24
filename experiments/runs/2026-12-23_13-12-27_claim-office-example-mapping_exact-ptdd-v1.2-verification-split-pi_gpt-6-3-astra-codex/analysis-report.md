# Analysis Report: 2026-12-23_13-12-27_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-pi_gpt-6-3-astra-codex

Generated: 2026-12-24T00:49:22+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.2-verification-split-pi |
| Model | gpt-6-3-astra-codex |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 1244s |
| Started | 2026-12-23T13:12:28+01:00 |
| Ended | 2026-12-23T13:33:13+01:00 |

## Code Metrics

- **Implementation files**: catalogue.ts, cli.ts, office.ts, policy.ts, scenario.ts
- **Implementation LOC** (total): 155
- **Test files**: office.spec.ts
- **Test LOC** (total): 206
- **Active tests**: 45
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (45 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-23_13-12-27_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-pi_gpt-6-3-astra-codex
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-23_13-12-27_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-pi_gpt-6-3-astra-codex

 ✓ src/office.spec.ts  (45 tests) 1732ms

 Test Files  1 passed (1)
      Tests  45 passed (45)
   Start at  00:49:23
   Duration  2.23s (transform 162ms, setup 0ms, collect 150ms, tests 1.73s, environment 0ms, prepare 132ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 93% |
| Branches | 91% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 61 | ×1 | 61 |
| Invocations | 77 | ×2 | 154 |
| Conditionals | 14 | ×4 | 56 |
| Loops | 8 | ×5 | 40 |
| Assignments | 48 | ×6 | 288 |
| **Total Mass** | | | **599** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 133 |
| Functions | 18 |
| Longest Function | 13 lines |
| Avg LOC/Function | 6.06 |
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
| McCabe (Cyclomatic) | 3 | 1.80 | 0 |
| Cognitive (SonarJS) | 2 | 1.17 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 6029105 |
| Context Utilization | 0% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 45 |
| Avg Cycle Time | 0.00s |
| Avg Red Phase | 0s |
| Avg Green Phase | 0s |
| Avg Refactor Phase | 0s |

### Prediction Accuracy (Guessing Game) — Self-Reported

| Metric | Value |
|--------|-------|
| Predictions Correct | 90 |
| Predictions Total | 90 |
| Accuracy | 100% |

_Counts come from the red-phase agent's own 'Correct'/'Incorrect' markers and may be biased._

### Refactoring Metrics

| Metric | Value |
|--------|-------|
| Refactorings Applied | 45 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


