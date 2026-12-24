# Analysis Report: 2026-12-24_00-22-13_claim-office-detailed-spec_baseline-iterative-v1-cc_opus-5-6-no-thinking

Generated: 2026-12-24T00:39:04+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-detailed-spec |
| Workflow | baseline-iterative-v1-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 121s |
| Started | 2026-12-24T00:22:13+01:00 |
| Ended | 2026-12-24T00:24:15+01:00 |

## Code Metrics

- **Implementation files**: claim-office.ts, cli.ts, errors.ts, items.ts, parse.ts, policy.ts, premium.ts
- **Implementation LOC** (total): 318
- **Test files**: claim-office.spec.ts, cli.spec.ts
- **Test LOC** (total): 202
- **Active tests**: 17
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (48 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_00-22-13_claim-office-detailed-spec_baseline-iterative-v1-cc_opus-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_00-22-13_claim-office-detailed-spec_baseline-iterative-v1-cc_opus-5-6-no-thinking

 ✓ src/claim-office.spec.ts  (45 tests) 9ms
 ✓ src/cli.spec.ts  (3 tests) 818ms

 Test Files  2 passed (2)
      Tests  48 passed (48)
   Start at  00:39:05
   Duration  1.75s (transform 207ms, setup 0ms, collect 199ms, tests 827ms, environment 0ms, prepare 298ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 95% |
| Branches | 93% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 87 | ×1 | 87 |
| Invocations | 113 | ×2 | 226 |
| Conditionals | 24 | ×4 | 96 |
| Loops | 12 | ×5 | 60 |
| Assignments | 59 | ×6 | 354 |
| **Total Mass** | | | **823** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 267 |
| Functions | 25 |
| Longest Function | 21 lines |
| Avg LOC/Function | 7.00 |
| Median LOC/Function | 6.00 |
| Imports | 12 |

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
| McCabe (Cyclomatic) | 4 | 1.68 | 0 |
| Cognitive (SonarJS) | 2 | 1.50 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 622608 |
| Context Utilization | 26% |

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


