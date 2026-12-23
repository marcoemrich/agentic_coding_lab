# Analysis Report: 2026-12-23_14-06-51_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-5-no-thinking

Generated: 2026-12-23T13:38:12+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.2-verification-split-refactor-subagent-cc |
| Model | opus-5-5-no-thinking |
| Model Version(s) | claude-opus-5-5 |
| Thinking | unknown |
| Duration | 1880s |
| Started | 2026-12-23T14:06:51+01:00 |
| Ended | 2026-12-23T14:38:11+01:00 |

## Code Metrics

- **Implementation files**: catalogue.ts, claim-office.ts, claim.ts, cli.ts, mhpco-rounding.ts, premium.ts
- **Implementation LOC** (total): 201
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 230
- **Active tests**: 41
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (41 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-23_14-06-51_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-5-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-23_14-06-51_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-5-no-thinking

 ✓ src/claim-office.spec.ts  (41 tests) 2470ms

 Test Files  1 passed (1)
      Tests  41 passed (41)
   Start at  13:38:13
   Duration  3.23s (transform 322ms, setup 0ms, collect 301ms, tests 2.47s, environment 0ms, prepare 176ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 95% |
| Branches | 98% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 67 | ×1 | 67 |
| Invocations | 89 | ×2 | 178 |
| Conditionals | 11 | ×4 | 44 |
| Loops | 10 | ×5 | 50 |
| Assignments | 73 | ×6 | 438 |
| **Total Mass** | | | **777** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 153 |
| Functions | 29 |
| Longest Function | 16 lines |
| Avg LOC/Function | 3.86 |
| Median LOC/Function | 3.00 |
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
| McCabe (Cyclomatic) | 3 | 1.46 | 0 |
| Cognitive (SonarJS) | 2 | 1.31 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 31290947 |
| Context Utilization | 77% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 10 |
| Avg Cycle Time | 51.92s |
| Avg Red Phase | 0s |
| Avg Green Phase | 0s |
| Avg Refactor Phase | 51.92s |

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
| Refactorings Applied | 20 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


