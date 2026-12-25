# Analysis Report: 2026-12-25_04-42-35_claim-office-prose_baseline-oneshot-v1-cc_sonnet-5-6-no-thinking-3

Generated: 2026-12-25T03:43:47+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-cc |
| Model | sonnet-5-6-no-thinking |
| Model Version(s) | claude-sonnet-5-6 |
| Thinking | unknown |
| Duration | 71s |
| Started | 2026-12-25T04:42:35+01:00 |
| Ended | 2026-12-25T04:43:46+01:00 |

## Code Metrics

- **Implementation files**: catalog.ts, claims.ts, cli.ts, premium.ts, scenario.ts
- **Implementation LOC** (total): 186
- **Test files**: scenario.spec.ts
- **Test LOC** (total): 94
- **Active tests**: 12
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (17 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-25_04-42-35_claim-office-prose_baseline-oneshot-v1-cc_sonnet-5-6-no-thinking-3
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-25_04-42-35_claim-office-prose_baseline-oneshot-v1-cc_sonnet-5-6-no-thinking-3

 ✓ src/scenario.spec.ts  (17 tests) 351ms

 Test Files  1 passed (1)
      Tests  17 passed (17)
   Start at  03:43:48
   Duration  863ms (transform 134ms, setup 0ms, collect 138ms, tests 351ms, environment 0ms, prepare 126ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 94% |
| Branches | 91% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 61 | ×1 | 61 |
| Invocations | 73 | ×2 | 146 |
| Conditionals | 16 | ×4 | 64 |
| Loops | 8 | ×5 | 40 |
| Assignments | 50 | ×6 | 300 |
| **Total Mass** | | | **611** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 155 |
| Functions | 11 |
| Longest Function | 15 lines |
| Avg LOC/Function | 7.27 |
| Median LOC/Function | 5.00 |
| Imports | 7 |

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
| McCabe (Cyclomatic) | 5 | 1.81 | 0 |
| Cognitive (SonarJS) | 6 | 2.71 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 354512 |
| Context Utilization | 24% |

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


