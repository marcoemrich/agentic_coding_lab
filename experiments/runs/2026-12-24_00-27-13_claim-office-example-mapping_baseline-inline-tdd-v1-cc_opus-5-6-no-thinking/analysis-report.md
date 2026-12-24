# Analysis Report: 2026-12-24_00-27-13_claim-office-example-mapping_baseline-inline-tdd-v1-cc_opus-5-6-no-thinking

Generated: 2026-12-24T00:40:19+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | baseline-inline-tdd-v1-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 109s |
| Started | 2026-12-24T00:27:13+01:00 |
| Ended | 2026-12-24T00:29:03+01:00 |

## Code Metrics

- **Implementation files**: cli.ts, parse-scenario.ts, policy.ts, premium.ts, price-list.ts, scenario.ts, types.ts
- **Implementation LOC** (total): 254
- **Test files**: cli.spec.ts, policy.spec.ts, premium.spec.ts
- **Test LOC** (total): 220
- **Active tests**: 28
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (63 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_00-27-13_claim-office-example-mapping_baseline-inline-tdd-v1-cc_opus-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_00-27-13_claim-office-example-mapping_baseline-inline-tdd-v1-cc_opus-5-6-no-thinking

 ✓ src/premium.spec.ts  (29 tests) 5ms
 ✓ src/policy.spec.ts  (21 tests) 6ms
 ✓ src/cli.spec.ts  (13 tests) 2538ms

 Test Files  3 passed (3)
      Tests  63 passed (63)
   Start at  00:40:20
   Duration  3.68s (transform 134ms, setup 0ms, collect 166ms, tests 2.55s, environment 0ms, prepare 386ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 58% |
| Branches | 92% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 84 | ×1 | 84 |
| Invocations | 103 | ×2 | 206 |
| Conditionals | 20 | ×4 | 80 |
| Loops | 9 | ×5 | 45 |
| Assignments | 64 | ×6 | 384 |
| **Total Mass** | | | **799** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 211 |
| Functions | 21 |
| Longest Function | 18 lines |
| Avg LOC/Function | 6.52 |
| Median LOC/Function | 5.00 |
| Imports | 11 |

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
| McCabe (Cyclomatic) | 5 | 1.93 | 0 |
| Cognitive (SonarJS) | 5 | 1.92 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 600144 |
| Context Utilization | 28% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 4 |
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


