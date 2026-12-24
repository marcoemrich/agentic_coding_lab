# Analysis Report: 2026-12-24_01-55-05_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-cc_opus-5-6-no-thinking-2

Generated: 2026-12-24T01:16:13+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-detailed-spec |
| Workflow | exact-ptdd-v1.2-verification-split-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 1267s |
| Started | 2026-12-24T01:55:05+01:00 |
| Ended | 2026-12-24T02:16:13+01:00 |

## Code Metrics

- **Implementation files**: catalogue.ts, claim-office.ts, claim.ts, cli.ts, policy.ts, premium.ts
- **Implementation LOC** (total): 239
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 299
- **Active tests**: 60
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (60 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_01-55-05_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-cc_opus-5-6-no-thinking-2
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_01-55-05_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-cc_opus-5-6-no-thinking-2

 ✓ src/claim-office.spec.ts  (60 tests) 378ms

 Test Files  1 passed (1)
      Tests  60 passed (60)
   Start at  01:16:14
   Duration  672ms (transform 79ms, setup 0ms, collect 82ms, tests 378ms, environment 0ms, prepare 72ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 94% |
| Branches | 98% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 67 | ×1 | 67 |
| Invocations | 82 | ×2 | 164 |
| Conditionals | 14 | ×4 | 56 |
| Loops | 6 | ×5 | 30 |
| Assignments | 49 | ×6 | 294 |
| **Total Mass** | | | **611** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 200 |
| Functions | 21 |
| Longest Function | 13 lines |
| Avg LOC/Function | 5.00 |
| Median LOC/Function | 4.00 |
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
| McCabe (Cyclomatic) | 4 | 1.39 | 0 |
| Cognitive (SonarJS) | 3 | 1.50 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 23818846 |
| Context Utilization | 62% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 1 |
| Avg Cycle Time | 0.00s |
| Avg Red Phase | 0s |
| Avg Green Phase | 0s |
| Avg Refactor Phase | 0s |

### Prediction Accuracy (Guessing Game) — Self-Reported

| Metric | Value |
|--------|-------|
| Predictions Correct | 18 |
| Predictions Total | 18 |
| Accuracy | 100% |

_Counts come from the red-phase agent's own 'Correct'/'Incorrect' markers and may be biased._

### Refactoring Metrics

| Metric | Value |
|--------|-------|
| Refactorings Applied | 0 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


