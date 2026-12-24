# Analysis Report: 2026-12-23_13-33-51_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-refactor-subagent-pi_gpt-6-3-astra-codex

Generated: 2026-12-24T00:53:10+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.2-verification-split-refactor-subagent-pi |
| Model | gpt-6-3-astra-codex |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 2025s |
| Started | 2026-12-23T13:33:51+01:00 |
| Ended | 2026-12-23T14:07:37+01:00 |

## Code Metrics

- **Implementation files**: claim.ts, cli.ts, policy.ts, quote.ts, scenario.ts
- **Implementation LOC** (total): 137
- **Test files**: office.spec.ts
- **Test LOC** (total): 175
- **Active tests**: 25
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (25 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-23_13-33-51_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-refactor-subagent-pi_gpt-6-3-astra-codex
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-23_13-33-51_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-refactor-subagent-pi_gpt-6-3-astra-codex

 ✓ src/office.spec.ts  (25 tests) 1410ms

 Test Files  1 passed (1)
      Tests  25 passed (25)
   Start at  00:53:12
   Duration  1.81s (transform 86ms, setup 0ms, collect 81ms, tests 1.41s, environment 0ms, prepare 123ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 92% |
| Branches | 87% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 61 | ×1 | 61 |
| Invocations | 57 | ×2 | 114 |
| Conditionals | 13 | ×4 | 52 |
| Loops | 4 | ×5 | 20 |
| Assignments | 46 | ×6 | 276 |
| **Total Mass** | | | **523** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 121 |
| Functions | 14 |
| Longest Function | 12 lines |
| Avg LOC/Function | 6.50 |
| Median LOC/Function | 5.00 |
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
| McCabe (Cyclomatic) | 4 | 1.76 | 0 |
| Cognitive (SonarJS) | 3 | 1.30 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 5896679 |
| Context Utilization | 0% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 25 |
| Avg Cycle Time | 0.00s |
| Avg Red Phase | 0s |
| Avg Green Phase | 0s |
| Avg Refactor Phase | 0s |

### Prediction Accuracy (Guessing Game) — Self-Reported

| Metric | Value |
|--------|-------|
| Predictions Correct | 50 |
| Predictions Total | 50 |
| Accuracy | 100% |

_Counts come from the red-phase agent's own 'Correct'/'Incorrect' markers and may be biased._

### Refactoring Metrics

| Metric | Value |
|--------|-------|
| Refactorings Applied | 25 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


