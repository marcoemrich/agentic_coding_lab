# Analysis Report: 2026-12-24_00-19-51_claim-office-detailed-spec_baseline-oneshot-v1-cc_opus-5-6-no-thinking

Generated: 2026-12-24T00:39:13+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-detailed-spec |
| Workflow | baseline-oneshot-v1-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 107s |
| Started | 2026-12-24T00:19:51+01:00 |
| Ended | 2026-12-24T00:21:38+01:00 |

## Code Metrics

- **Implementation files**: catalog.ts, cli.ts, errors.ts, input.ts, policy.ts, premium.ts, scenario.ts
- **Implementation LOC** (total): 340
- **Test files**: cli.spec.ts, scenario.spec.ts
- **Test LOC** (total): 147
- **Active tests**: 12
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (48 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_00-19-51_claim-office-detailed-spec_baseline-oneshot-v1-cc_opus-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_00-19-51_claim-office-detailed-spec_baseline-oneshot-v1-cc_opus-5-6-no-thinking

 ✓ src/scenario.spec.ts  (45 tests) 10ms
 ✓ src/cli.spec.ts  (3 tests) 806ms

 Test Files  2 passed (2)
      Tests  48 passed (48)
   Start at  00:39:15
   Duration  1.63s (transform 160ms, setup 1ms, collect 174ms, tests 816ms, environment 0ms, prepare 220ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 93% |
| Branches | 93% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 86 | ×1 | 86 |
| Invocations | 119 | ×2 | 238 |
| Conditionals | 24 | ×4 | 96 |
| Loops | 10 | ×5 | 50 |
| Assignments | 63 | ×6 | 378 |
| **Total Mass** | | | **848** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 285 |
| Functions | 26 |
| Longest Function | 19 lines |
| Avg LOC/Function | 7.85 |
| Median LOC/Function | 7.00 |
| Imports | 13 |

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
| McCabe (Cyclomatic) | 5 | 1.81 | 0 |
| Cognitive (SonarJS) | 3 | 1.44 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 457036 |
| Context Utilization | 25% |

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
| Predictions Correct | 0 |
| Predictions Total | 0 |
| Accuracy | N/A |

_Counts come from the red-phase agent's own 'Correct'/'Incorrect' markers and may be biased._

### Refactoring Metrics

| Metric | Value |
|--------|-------|
| Refactorings Applied | 0 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


