# Analysis Report: 2026-12-23_13-12-26_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-cc_opus-5-6-no-thinking-2

Generated: 2026-12-23T12:29:49+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.2-verification-split-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 1042s |
| Started | 2026-12-23T13:12:26+01:00 |
| Ended | 2026-12-23T13:29:48+01:00 |

## Code Metrics

- **Implementation files**: amounts.ts, claim-office.ts, claim.ts, cli.ts, policy.ts, premium.ts, price-list.ts
- **Implementation LOC** (total): 251
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 351
- **Active tests**: 57
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (57 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-23_13-12-26_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-cc_opus-5-6-no-thinking-2
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-23_13-12-26_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-cc_opus-5-6-no-thinking-2

 ✓ src/claim-office.spec.ts  (57 tests) 1086ms

 Test Files  1 passed (1)
      Tests  57 passed (57)
   Start at  12:29:50
   Duration  1.58s (transform 184ms, setup 0ms, collect 193ms, tests 1.09s, environment 0ms, prepare 105ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 94% |
| Branches | 98% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 62 | ×1 | 62 |
| Invocations | 80 | ×2 | 160 |
| Conditionals | 14 | ×4 | 56 |
| Loops | 2 | ×5 | 10 |
| Assignments | 48 | ×6 | 288 |
| **Total Mass** | | | **576** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 202 |
| Functions | 20 |
| Longest Function | 12 lines |
| Avg LOC/Function | 5.45 |
| Median LOC/Function | 5.50 |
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
| McCabe (Cyclomatic) | 4 | 1.45 | 0 |
| Cognitive (SonarJS) | 3 | 1.44 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 18367407 |
| Context Utilization | 61% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 20 |
| Avg Cycle Time | 0.00s |
| Avg Red Phase | 0s |
| Avg Green Phase | 0s |
| Avg Refactor Phase | 0s |

### Prediction Accuracy (Guessing Game) — Self-Reported

| Metric | Value |
|--------|-------|
| Predictions Correct | 40 |
| Predictions Total | 40 |
| Accuracy | 100% |

_Counts come from the red-phase agent's own 'Correct'/'Incorrect' markers and may be biased._

### Refactoring Metrics

| Metric | Value |
|--------|-------|
| Refactorings Applied | 3 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


