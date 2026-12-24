# Analysis Report: 2026-12-23_13-31-20_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-refactor-subagent-pi_gpt-6-3-astra-codex

Generated: 2026-12-24T00:52:01+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.2-verification-split-refactor-subagent-pi |
| Model | gpt-6-3-astra-codex |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 2304s |
| Started | 2026-12-23T13:31:21+01:00 |
| Ended | 2026-12-23T14:09:46+01:00 |

## Code Metrics

- **Implementation files**: cli.ts
- **Implementation LOC** (total): 116
- **Test files**: office.spec.ts
- **Test LOC** (total): 202
- **Active tests**: 37
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (37 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-23_13-31-20_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-refactor-subagent-pi_gpt-6-3-astra-codex
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-23_13-31-20_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-refactor-subagent-pi_gpt-6-3-astra-codex

 ✓ src/office.spec.ts  (37 tests) 6554ms

 Test Files  1 passed (1)
      Tests  37 passed (37)
   Start at  00:52:02
   Duration  7.33s (transform 142ms, setup 1ms, collect 122ms, tests 6.55s, environment 0ms, prepare 204ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 0% |
| Branches | 0% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 58 | ×1 | 58 |
| Invocations | 64 | ×2 | 128 |
| Conditionals | 11 | ×4 | 44 |
| Loops | 8 | ×5 | 40 |
| Assignments | 42 | ×6 | 252 |
| **Total Mass** | | | **522** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 97 |
| Functions | 15 |
| Longest Function | 10 lines |
| Avg LOC/Function | 5.07 |
| Median LOC/Function | 5.00 |
| Imports | 1 |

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
| McCabe (Cyclomatic) | 4 | 1.54 | 0 |
| Cognitive (SonarJS) | 3 | 1.30 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 7155150 |
| Context Utilization | 0% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 37 |
| Avg Cycle Time | 0.00s |
| Avg Red Phase | 0s |
| Avg Green Phase | 0s |
| Avg Refactor Phase | 0s |

### Prediction Accuracy (Guessing Game) — Self-Reported

| Metric | Value |
|--------|-------|
| Predictions Correct | 74 |
| Predictions Total | 74 |
| Accuracy | 100% |

_Counts come from the red-phase agent's own 'Correct'/'Incorrect' markers and may be biased._

### Refactoring Metrics

| Metric | Value |
|--------|-------|
| Refactorings Applied | 37 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


