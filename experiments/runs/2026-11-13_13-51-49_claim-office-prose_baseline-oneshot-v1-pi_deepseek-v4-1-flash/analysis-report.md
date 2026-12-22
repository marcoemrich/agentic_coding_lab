# Analysis Report: 2026-11-13_13-51-49_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash

Generated: 2026-11-13T14:03:26+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | deepseek-v4-1-flash |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 692s |
| Started | 2026-11-13T13:51:50+00:00 |
| Ended | 2026-11-13T14:03:26+00:00 |

## Code Metrics

- **Implementation files**: claims.ts, cli.ts, node-shims.d.ts, pricing.ts, scenario.ts
- **Implementation LOC** (total): 363
- **Test files**: claim-office.spec.ts, scenarios.spec.ts
- **Test LOC** (total): 593
- **Active tests**: 22
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (36 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_13-51-49_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_13-51-49_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash

 ✓ src/scenarios.spec.ts  (15 tests) 5ms
 ✓ src/claim-office.spec.ts  (21 tests) 714ms

 Test Files  2 passed (2)
      Tests  36 passed (36)
   Start at  14:03:28
   Duration  1.24s (transform 94ms, setup 0ms, collect 101ms, tests 719ms, environment 0ms, prepare 145ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 92% |
| Branches | 90% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 68 | ×1 | 68 |
| Invocations | 101 | ×2 | 202 |
| Conditionals | 17 | ×4 | 68 |
| Loops | 8 | ×5 | 40 |
| Assignments | 58 | ×6 | 348 |
| **Total Mass** | | | **726** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 306 |
| Functions | 24 |
| Longest Function | 20 lines |
| Avg LOC/Function | 4.92 |
| Median LOC/Function | 3.00 |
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
| McCabe (Cyclomatic) | 4 | 1.92 | 0 |
| Cognitive (SonarJS) | 4 | 1.64 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 2273001 |
| Context Utilization | 0% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 2 |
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


