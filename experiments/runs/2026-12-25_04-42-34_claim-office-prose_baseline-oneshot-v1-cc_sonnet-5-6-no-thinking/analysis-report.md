# Analysis Report: 2026-12-25_04-42-34_claim-office-prose_baseline-oneshot-v1-cc_sonnet-5-6-no-thinking

Generated: 2026-12-25T03:43:54+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-cc |
| Model | sonnet-5-6-no-thinking |
| Model Version(s) | claude-sonnet-5-6 |
| Thinking | unknown |
| Duration | 78s |
| Started | 2026-12-25T04:42:35+01:00 |
| Ended | 2026-12-25T04:43:53+01:00 |

## Code Metrics

- **Implementation files**: catalog.ts, claim.ts, cli.ts, premium.ts, scenario.ts
- **Implementation LOC** (total): 179
- **Test files**: scenario.spec.ts
- **Test LOC** (total): 111
- **Active tests**: 12
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (27 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-25_04-42-34_claim-office-prose_baseline-oneshot-v1-cc_sonnet-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-25_04-42-34_claim-office-prose_baseline-oneshot-v1-cc_sonnet-5-6-no-thinking

 ✓ src/scenario.spec.ts  (27 tests) 1189ms

 Test Files  1 passed (1)
      Tests  27 passed (27)
   Start at  03:43:56
   Duration  1.94s (transform 219ms, setup 0ms, collect 141ms, tests 1.19s, environment 0ms, prepare 338ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 94% |
| Branches | 93% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 61 | ×1 | 61 |
| Invocations | 64 | ×2 | 128 |
| Conditionals | 16 | ×4 | 64 |
| Loops | 8 | ×5 | 40 |
| Assignments | 49 | ×6 | 294 |
| **Total Mass** | | | **587** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 148 |
| Functions | 10 |
| Longest Function | 18 lines |
| Avg LOC/Function | 7.90 |
| Median LOC/Function | 6.50 |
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
| McCabe (Cyclomatic) | 5 | 2.12 | 0 |
| Cognitive (SonarJS) | 5 | 2.38 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 413636 |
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


