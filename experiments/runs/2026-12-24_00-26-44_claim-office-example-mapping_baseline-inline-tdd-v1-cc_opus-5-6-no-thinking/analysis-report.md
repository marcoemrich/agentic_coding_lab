# Analysis Report: 2026-12-24_00-26-44_claim-office-example-mapping_baseline-inline-tdd-v1-cc_opus-5-6-no-thinking

Generated: 2026-12-24T00:39:48+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | baseline-inline-tdd-v1-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 114s |
| Started | 2026-12-24T00:26:44+01:00 |
| Ended | 2026-12-24T00:28:38+01:00 |

## Code Metrics

- **Implementation files**: claimOffice.ts, cli.ts, parseScenario.ts, policy.ts, premium.ts, priceList.ts, types.ts
- **Implementation LOC** (total): 285
- **Test files**: cli.spec.ts, policy.spec.ts, premium.spec.ts
- **Test LOC** (total): 275
- **Active tests**: 34
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (70 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_00-26-44_claim-office-example-mapping_baseline-inline-tdd-v1-cc_opus-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_00-26-44_claim-office-example-mapping_baseline-inline-tdd-v1-cc_opus-5-6-no-thinking

 ✓ src/cli.spec.ts  (18 tests) 2559ms
 ✓ src/policy.spec.ts  (24 tests) 6ms
 ✓ src/premium.spec.ts  (28 tests) 25ms

 Test Files  3 passed (3)
      Tests  70 passed (70)
   Start at  00:39:50
   Duration  3.65s (transform 174ms, setup 0ms, collect 182ms, tests 2.59s, environment 0ms, prepare 310ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 52% |
| Branches | 92% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 94 | ×1 | 94 |
| Invocations | 110 | ×2 | 220 |
| Conditionals | 22 | ×4 | 88 |
| Loops | 9 | ×5 | 45 |
| Assignments | 50 | ×6 | 300 |
| **Total Mass** | | | **747** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 237 |
| Functions | 25 |
| Longest Function | 17 lines |
| Avg LOC/Function | 6.36 |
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
| McCabe (Cyclomatic) | 5 | 1.84 | 0 |
| Cognitive (SonarJS) | 2 | 1.38 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 603066 |
| Context Utilization | 28% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 3 |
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


