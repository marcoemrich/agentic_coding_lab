# Analysis Report: 2026-12-24_00-19-51_claim-office-detailed-spec_baseline-oneshot-v1-cc_opus-5-6-no-thinking-5

Generated: 2026-12-24T00:36:53+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-detailed-spec |
| Workflow | baseline-oneshot-v1-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 93s |
| Started | 2026-12-24T00:19:51+01:00 |
| Ended | 2026-12-24T00:21:25+01:00 |

## Code Metrics

- **Implementation files**: catalog.ts, claim-office.ts, cli.ts, policy.ts, premium.ts, scenario.ts
- **Implementation LOC** (total): 259
- **Test files**: claim-office.spec.ts, cli.spec.ts
- **Test LOC** (total): 151
- **Active tests**: 8
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (46 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_00-19-51_claim-office-detailed-spec_baseline-oneshot-v1-cc_opus-5-6-no-thinking-5
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_00-19-51_claim-office-detailed-spec_baseline-oneshot-v1-cc_opus-5-6-no-thinking-5

 ✓ src/claim-office.spec.ts  (43 tests) 10ms
 ✓ src/cli.spec.ts  (3 tests) 728ms

 Test Files  2 passed (2)
      Tests  46 passed (46)
   Start at  00:36:55
   Duration  1.81s (transform 245ms, setup 0ms, collect 367ms, tests 738ms, environment 0ms, prepare 292ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 94% |
| Branches | 90% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 87 | ×1 | 87 |
| Invocations | 110 | ×2 | 220 |
| Conditionals | 23 | ×4 | 92 |
| Loops | 10 | ×5 | 50 |
| Assignments | 55 | ×6 | 330 |
| **Total Mass** | | | **779** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 216 |
| Functions | 20 |
| Longest Function | 16 lines |
| Avg LOC/Function | 7.15 |
| Median LOC/Function | 6.50 |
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
| McCabe (Cyclomatic) | 6 | 2.04 | 0 |
| Cognitive (SonarJS) | 6 | 1.93 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 277116 |
| Context Utilization | 25% |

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


