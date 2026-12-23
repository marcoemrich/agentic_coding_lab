# Analysis Report: 2026-12-23_14-27-02_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-5-no-thinking

Generated: 2026-12-23T14:02:40+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.2-verification-split-refactor-subagent-cc |
| Model | opus-5-5-no-thinking |
| Model Version(s) | claude-opus-5-5 |
| Thinking | unknown |
| Duration | 2136s |
| Started | 2026-12-23T14:27:02+01:00 |
| Ended | 2026-12-23T15:02:39+01:00 |

## Code Metrics

- **Implementation files**: claimOffice.ts, claimSettlement.ts, cli.ts, itemCatalog.ts, premiumQuote.ts
- **Implementation LOC** (total): 278
- **Test files**: claimOffice.spec.ts
- **Test LOC** (total): 281
- **Active tests**: 44
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (44 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-23_14-27-02_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-5-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-23_14-27-02_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-5-no-thinking

 ✓ src/claimOffice.spec.ts  (44 tests) 1614ms

 Test Files  1 passed (1)
      Tests  44 passed (44)
   Start at  14:02:41
   Duration  2.08s (transform 127ms, setup 0ms, collect 122ms, tests 1.61s, environment 1ms, prepare 156ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 93% |
| Branches | 93% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 66 | ×1 | 66 |
| Invocations | 98 | ×2 | 196 |
| Conditionals | 16 | ×4 | 64 |
| Loops | 8 | ×5 | 40 |
| Assignments | 43 | ×6 | 258 |
| **Total Mass** | | | **624** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 232 |
| Functions | 31 |
| Longest Function | 14 lines |
| Avg LOC/Function | 4.52 |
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
| McCabe (Cyclomatic) | 3 | 1.47 | 0 |
| Cognitive (SonarJS) | 2 | 1.21 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 36480153 |
| Context Utilization | 82% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 10 |
| Avg Cycle Time | 41.94s |
| Avg Red Phase | 0s |
| Avg Green Phase | 0s |
| Avg Refactor Phase | 41.94s |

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
| Refactorings Applied | 27 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


