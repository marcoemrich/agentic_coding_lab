# Analysis Report: 2026-12-24_01-55-05_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-cc_opus-5-6-no-thinking-5

Generated: 2026-12-24T01:09:08+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-detailed-spec |
| Workflow | exact-ptdd-v1.2-verification-split-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 842s |
| Started | 2026-12-24T01:55:05+01:00 |
| Ended | 2026-12-24T02:09:08+01:00 |

## Code Metrics

- **Implementation files**: catalogue.ts, claim-office.ts, claim.ts, cli.ts, policy.ts, premium.ts
- **Implementation LOC** (total): 208
- **Test files**: claim-office.spec.ts, cli.spec.ts
- **Test LOC** (total): 286
- **Active tests**: 54
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (54 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_01-55-05_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-cc_opus-5-6-no-thinking-5
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_01-55-05_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-cc_opus-5-6-no-thinking-5

 ✓ src/claim-office.spec.ts  (52 tests) 14ms
 ✓ src/cli.spec.ts  (2 tests) 451ms

 Test Files  2 passed (2)
      Tests  54 passed (54)
   Start at  01:09:10
   Duration  1.49s (transform 266ms, setup 0ms, collect 279ms, tests 465ms, environment 0ms, prepare 271ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 93% |
| Branches | 97% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 65 | ×1 | 65 |
| Invocations | 69 | ×2 | 138 |
| Conditionals | 15 | ×4 | 60 |
| Loops | 6 | ×5 | 30 |
| Assignments | 50 | ×6 | 300 |
| **Total Mass** | | | **593** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 178 |
| Functions | 15 |
| Longest Function | 14 lines |
| Avg LOC/Function | 5.80 |
| Median LOC/Function | 5.00 |
| Imports | 16 |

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
| McCabe (Cyclomatic) | 4 | 1.61 | 0 |
| Cognitive (SonarJS) | 3 | 2.14 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 15313250 |
| Context Utilization | 56% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 9 |
| Avg Cycle Time | 0.00s |
| Avg Red Phase | 0s |
| Avg Green Phase | 0s |
| Avg Refactor Phase | 0s |

### Prediction Accuracy (Guessing Game) — Self-Reported

| Metric | Value |
|--------|-------|
| Predictions Correct | 56 |
| Predictions Total | 56 |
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


