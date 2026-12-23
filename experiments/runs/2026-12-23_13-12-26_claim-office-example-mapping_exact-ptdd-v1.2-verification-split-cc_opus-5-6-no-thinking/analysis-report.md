# Analysis Report: 2026-12-23_13-12-26_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-cc_opus-5-6-no-thinking

Generated: 2026-12-23T12:31:25+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.2-verification-split-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 1139s |
| Started | 2026-12-23T13:12:26+01:00 |
| Ended | 2026-12-23T13:31:25+01:00 |

## Code Metrics

- **Implementation files**: claim-office.ts, claim.ts, cli.ts, item.ts, premium.ts, price-list.ts
- **Implementation LOC** (total): 201
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 420
- **Active tests**: 59
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (59 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-23_13-12-26_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-cc_opus-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-23_13-12-26_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-cc_opus-5-6-no-thinking

 ✓ src/claim-office.spec.ts  (59 tests) 2016ms

 Test Files  1 passed (1)
      Tests  59 passed (59)
   Start at  12:31:27
   Duration  2.53s (transform 184ms, setup 1ms, collect 173ms, tests 2.02s, environment 0ms, prepare 128ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 93% |
| Branches | 98% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 61 | ×1 | 61 |
| Invocations | 77 | ×2 | 154 |
| Conditionals | 14 | ×4 | 56 |
| Loops | 6 | ×5 | 30 |
| Assignments | 56 | ×6 | 336 |
| **Total Mass** | | | **637** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 165 |
| Functions | 18 |
| Longest Function | 10 lines |
| Avg LOC/Function | 5.11 |
| Median LOC/Function | 5.00 |
| Imports | 9 |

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
| McCabe (Cyclomatic) | 4 | 1.52 | 0 |
| Cognitive (SonarJS) | 3 | 1.40 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 26075174 |
| Context Utilization | 68% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 7 |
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


