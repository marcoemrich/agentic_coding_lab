# Analysis Report: 2026-12-23_14-08-07_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-pi_gpt-6-2-sol-codex

Generated: 2026-12-23T13:32:04+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.2-verification-split-pi |
| Model | gpt-6-2-sol-codex |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 1436s |
| Started | 2026-12-23T14:08:07+01:00 |
| Ended | 2026-12-23T14:32:04+01:00 |

## Code Metrics

- **Implementation files**: catalogue.ts, cli.ts, office.ts, policy.ts, premium.ts
- **Implementation LOC** (total): 190
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 190
- **Active tests**: 41
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (41 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-23_14-08-07_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-pi_gpt-6-2-sol-codex
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-23_14-08-07_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-pi_gpt-6-2-sol-codex

 ✓ src/claim-office.spec.ts  (41 tests) 1279ms

 Test Files  1 passed (1)
      Tests  41 passed (41)
   Start at  13:32:06
   Duration  1.69s (transform 120ms, setup 0ms, collect 137ms, tests 1.28s, environment 0ms, prepare 103ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 94% |
| Branches | 91% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 60 | ×1 | 60 |
| Invocations | 83 | ×2 | 166 |
| Conditionals | 16 | ×4 | 64 |
| Loops | 12 | ×5 | 60 |
| Assignments | 46 | ×6 | 276 |
| **Total Mass** | | | **626** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 162 |
| Functions | 19 |
| Longest Function | 14 lines |
| Avg LOC/Function | 5.42 |
| Median LOC/Function | 5.00 |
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
| McCabe (Cyclomatic) | 4 | 1.81 | 0 |
| Cognitive (SonarJS) | 4 | 1.91 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 7324306 |
| Context Utilization | 0% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 41 |
| Avg Cycle Time | 0.00s |
| Avg Red Phase | 0s |
| Avg Green Phase | 0s |
| Avg Refactor Phase | 0s |

### Prediction Accuracy (Guessing Game) — Self-Reported

| Metric | Value |
|--------|-------|
| Predictions Correct | 82 |
| Predictions Total | 82 |
| Accuracy | 100% |

_Counts come from the red-phase agent's own 'Correct'/'Incorrect' markers and may be biased._

### Refactoring Metrics

| Metric | Value |
|--------|-------|
| Refactorings Applied | 18 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


