# Analysis Report: 2026-12-24_01-55-05_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-cc_opus-5-6-no-thinking-4

Generated: 2026-12-24T01:12:20+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-detailed-spec |
| Workflow | exact-ptdd-v1.2-verification-split-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 1035s |
| Started | 2026-12-24T01:55:05+01:00 |
| Ended | 2026-12-24T02:12:20+01:00 |

## Code Metrics

- **Implementation files**: building-blocks.ts, claim-office.ts, cli.ts, items.ts, percent.ts, policy.ts, premium.ts, reimbursement.ts, risk-surcharge.ts, scenario.ts
- **Implementation LOC** (total): 228
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 327
- **Active tests**: 59
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (59 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_01-55-05_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-cc_opus-5-6-no-thinking-4
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_01-55-05_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-cc_opus-5-6-no-thinking-4

 ✓ src/claim-office.spec.ts  (59 tests) 642ms

 Test Files  1 passed (1)
      Tests  59 passed (59)
   Start at  01:12:22
   Duration  957ms (transform 101ms, setup 0ms, collect 101ms, tests 642ms, environment 0ms, prepare 70ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 94% |
| Branches | 98% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 73 | ×1 | 73 |
| Invocations | 75 | ×2 | 150 |
| Conditionals | 15 | ×4 | 60 |
| Loops | 7 | ×5 | 35 |
| Assignments | 50 | ×6 | 300 |
| **Total Mass** | | | **618** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 186 |
| Functions | 17 |
| Longest Function | 10 lines |
| Avg LOC/Function | 5.00 |
| Median LOC/Function | 5.00 |
| Imports | 19 |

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
| McCabe (Cyclomatic) | 3 | 1.43 | 0 |
| Cognitive (SonarJS) | 2 | 1.33 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 22872162 |
| Context Utilization | 61% |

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
| Predictions Correct | 12 |
| Predictions Total | 12 |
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


