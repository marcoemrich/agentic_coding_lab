# Analysis Report: 2026-12-23_13-30-23_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-cc_opus-5-6-no-thinking

Generated: 2026-12-24T00:51:28+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.2-verification-split-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 1243s |
| Started | 2026-12-23T13:30:23+01:00 |
| Ended | 2026-12-23T13:51:06+01:00 |

## Code Metrics

- **Implementation files**: claim-office.ts, claim.ts, cli.ts, policy.ts, premium.ts, price-list.ts, scenario.ts
- **Implementation LOC** (total): 219
- **Test files**: claim-office.spec.ts, cli.spec.ts
- **Test LOC** (total): 354
- **Active tests**: 55
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (55 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-23_13-30-23_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-cc_opus-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-23_13-30-23_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-cc_opus-5-6-no-thinking

 ✓ src/claim-office.spec.ts  (52 tests) 23ms
 ✓ src/cli.spec.ts  (3 tests) 498ms

 Test Files  2 passed (2)
      Tests  55 passed (55)
   Start at  00:51:30
   Duration  1.50s (transform 186ms, setup 0ms, collect 184ms, tests 521ms, environment 0ms, prepare 340ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 93% |
| Branches | 97% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 66 | ×1 | 66 |
| Invocations | 71 | ×2 | 142 |
| Conditionals | 15 | ×4 | 60 |
| Loops | 5 | ×5 | 25 |
| Assignments | 44 | ×6 | 264 |
| **Total Mass** | | | **557** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 185 |
| Functions | 16 |
| Longest Function | 14 lines |
| Avg LOC/Function | 5.81 |
| Median LOC/Function | 5.00 |
| Imports | 15 |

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
| McCabe (Cyclomatic) | 4 | 1.58 | 0 |
| Cognitive (SonarJS) | 3 | 1.40 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 23820837 |
| Context Utilization | 66% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 1 |
| Avg Cycle Time | 6.76s |
| Avg Red Phase | 6.76s |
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
| Tests Passed Immediately | 1 |


