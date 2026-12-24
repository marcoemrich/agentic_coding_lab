# Analysis Report: 2026-12-24_00-26-27_claim-office-example-mapping_baseline-inline-tdd-v1-cc_opus-5-6-no-thinking

Generated: 2026-12-24T00:38:42+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | baseline-inline-tdd-v1-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 94s |
| Started | 2026-12-24T00:26:27+01:00 |
| Ended | 2026-12-24T00:28:01+01:00 |

## Code Metrics

- **Implementation files**: cli.ts, policy.ts, premium.ts, price-list.ts, scenario.ts
- **Implementation LOC** (total): 211
- **Test files**: cli.spec.ts, policy.spec.ts, premium.spec.ts
- **Test LOC** (total): 213
- **Active tests**: 30
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (60 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_00-26-27_claim-office-example-mapping_baseline-inline-tdd-v1-cc_opus-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_00-26-27_claim-office-example-mapping_baseline-inline-tdd-v1-cc_opus-5-6-no-thinking

 ✓ src/policy.spec.ts  (21 tests) 13ms
 ✓ src/premium.spec.ts  (29 tests) 7ms
 ✓ src/cli.spec.ts  (10 tests) 2014ms

 Test Files  3 passed (3)
      Tests  60 passed (60)
   Start at  00:38:43
   Duration  3.54s (transform 203ms, setup 0ms, collect 243ms, tests 2.03s, environment 0ms, prepare 396ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 69% |
| Branches | 92% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 65 | ×1 | 65 |
| Invocations | 65 | ×2 | 130 |
| Conditionals | 16 | ×4 | 64 |
| Loops | 7 | ×5 | 35 |
| Assignments | 46 | ×6 | 276 |
| **Total Mass** | | | **570** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 175 |
| Functions | 14 |
| Longest Function | 28 lines |
| Avg LOC/Function | 7.86 |
| Median LOC/Function | 7.00 |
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
| McCabe (Cyclomatic) | 5 | 1.95 | 0 |
| Cognitive (SonarJS) | 3 | 1.67 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 495634 |
| Context Utilization | 27% |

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


