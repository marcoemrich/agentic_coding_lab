# Analysis Report: 2026-12-24_00-19-51_claim-office-detailed-spec_baseline-oneshot-v1-cc_opus-5-6-no-thinking-4

Generated: 2026-12-24T00:36:19+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-detailed-spec |
| Workflow | baseline-oneshot-v1-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 98s |
| Started | 2026-12-24T00:19:51+01:00 |
| Ended | 2026-12-24T00:21:30+01:00 |

## Code Metrics

- **Implementation files**: catalogue.ts, cli.ts, parse.ts, policy.ts, premium.ts, scenario.ts, types.ts
- **Implementation LOC** (total): 282
- **Test files**: cli.spec.ts, scenario.spec.ts
- **Test LOC** (total): 150
- **Active tests**: 8
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (46 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_00-19-51_claim-office-detailed-spec_baseline-oneshot-v1-cc_opus-5-6-no-thinking-4
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_00-19-51_claim-office-detailed-spec_baseline-oneshot-v1-cc_opus-5-6-no-thinking-4

 ✓ src/scenario.spec.ts  (41 tests) 23ms
 ✓ src/cli.spec.ts  (5 tests) 1423ms

 Test Files  2 passed (2)
      Tests  46 passed (46)
   Start at  00:36:21
   Duration  2.40s (transform 125ms, setup 0ms, collect 152ms, tests 1.45s, environment 0ms, prepare 312ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 60% |
| Branches | 95% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 82 | ×1 | 82 |
| Invocations | 105 | ×2 | 210 |
| Conditionals | 23 | ×4 | 92 |
| Loops | 8 | ×5 | 40 |
| Assignments | 55 | ×6 | 330 |
| **Total Mass** | | | **754** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 238 |
| Functions | 20 |
| Longest Function | 18 lines |
| Avg LOC/Function | 7.65 |
| Median LOC/Function | 6.50 |
| Imports | 11 |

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
| McCabe (Cyclomatic) | 6 | 2.08 | 0 |
| Cognitive (SonarJS) | 6 | 1.87 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 434564 |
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


