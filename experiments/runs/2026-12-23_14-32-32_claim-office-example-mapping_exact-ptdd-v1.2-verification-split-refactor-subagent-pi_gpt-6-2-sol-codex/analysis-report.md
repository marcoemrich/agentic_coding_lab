# Analysis Report: 2026-12-23_14-32-32_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-refactor-subagent-pi_gpt-6-2-sol-codex

Generated: 2026-12-24T00:53:16+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.2-verification-split-refactor-subagent-pi |
| Model | gpt-6-2-sol-codex |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 2083s |
| Started | 2026-12-23T14:32:32+01:00 |
| Ended | 2026-12-23T15:07:15+01:00 |

## Code Metrics

- **Implementation files**: cli.ts, office.ts, scenario.ts
- **Implementation LOC** (total): 185
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 203
- **Active tests**: 35
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (35 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-23_14-32-32_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-refactor-subagent-pi_gpt-6-2-sol-codex
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-23_14-32-32_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-refactor-subagent-pi_gpt-6-2-sol-codex

 ✓ src/claim-office.spec.ts  (35 tests) 9334ms

 Test Files  1 passed (1)
      Tests  35 passed (35)
   Start at  00:53:17
   Duration  9.81s (transform 101ms, setup 0ms, collect 95ms, tests 9.33s, environment 0ms, prepare 164ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 0% |
| Branches | 0% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 62 | ×1 | 62 |
| Invocations | 84 | ×2 | 168 |
| Conditionals | 14 | ×4 | 56 |
| Loops | 11 | ×5 | 55 |
| Assignments | 45 | ×6 | 270 |
| **Total Mass** | | | **611** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 161 |
| Functions | 17 |
| Longest Function | 17 lines |
| Avg LOC/Function | 6.71 |
| Median LOC/Function | 5.00 |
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
| McCabe (Cyclomatic) | 5 | 2.04 | 0 |
| Cognitive (SonarJS) | 4 | 1.62 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 7064478 |
| Context Utilization | 0% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 35 |
| Avg Cycle Time | 0.00s |
| Avg Red Phase | 0s |
| Avg Green Phase | 0s |
| Avg Refactor Phase | 0s |

### Prediction Accuracy (Guessing Game) — Self-Reported

| Metric | Value |
|--------|-------|
| Predictions Correct | 70 |
| Predictions Total | 70 |
| Accuracy | 100% |

_Counts come from the red-phase agent's own 'Correct'/'Incorrect' markers and may be biased._

### Refactoring Metrics

| Metric | Value |
|--------|-------|
| Refactorings Applied | 17 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


