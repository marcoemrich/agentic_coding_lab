# Analysis Report: 2026-12-25_04-42-35_claim-office-prose_baseline-oneshot-v1-cc_sonnet-5-6-no-thinking

Generated: 2026-12-25T03:43:49+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-cc |
| Model | sonnet-5-6-no-thinking |
| Model Version(s) | claude-sonnet-5-6 |
| Thinking | unknown |
| Duration | 73s |
| Started | 2026-12-25T04:42:35+01:00 |
| Ended | 2026-12-25T04:43:49+01:00 |

## Code Metrics

- **Implementation files**: catalog.ts, cli.ts, policy.ts, premium.ts, scenario.ts
- **Implementation LOC** (total): 199
- **Test files**: scenario.spec.ts
- **Test LOC** (total): 102
- **Active tests**: 13
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (21 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-25_04-42-35_claim-office-prose_baseline-oneshot-v1-cc_sonnet-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-25_04-42-35_claim-office-prose_baseline-oneshot-v1-cc_sonnet-5-6-no-thinking

 ✓ src/scenario.spec.ts  (21 tests) 729ms

 Test Files  1 passed (1)
      Tests  21 passed (21)
   Start at  03:43:50
   Duration  1.13s (transform 94ms, setup 0ms, collect 85ms, tests 729ms, environment 0ms, prepare 125ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 92% |
| Branches | 90% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 63 | ×1 | 63 |
| Invocations | 68 | ×2 | 136 |
| Conditionals | 16 | ×4 | 64 |
| Loops | 7 | ×5 | 35 |
| Assignments | 48 | ×6 | 288 |
| **Total Mass** | | | **586** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 165 |
| Functions | 11 |
| Longest Function | 21 lines |
| Avg LOC/Function | 8.36 |
| Median LOC/Function | 6.00 |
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
| McCabe (Cyclomatic) | 5 | 2.06 | 0 |
| Cognitive (SonarJS) | 5 | 2.86 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 363718 |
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


