# Analysis Report: 2026-11-12_20-00-25_claim-office-prose_baseline-oneshot-v1-cc_opus-5-5-no-thinking

Generated: 2026-11-12T20:02:02+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-cc |
| Model | opus-5-5-no-thinking |
| Model Version(s) | claude-opus-5-5 |
| Thinking | unknown |
| Duration | 94s |
| Started | 2026-11-12T20:00:25+00:00 |
| Ended | 2026-11-12T20:02:02+00:00 |

## Code Metrics

- **Implementation files**: claimOffice.ts, cli.ts, node-globals.d.ts
- **Implementation LOC** (total): 189
- **Test files**: claimOffice.spec.ts, cli.spec.ts
- **Test LOC** (total): 99
- **Active tests**: 12
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (12 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-12_20-00-25_claim-office-prose_baseline-oneshot-v1-cc_opus-5-5-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-12_20-00-25_claim-office-prose_baseline-oneshot-v1-cc_opus-5-5-no-thinking

 ✓ src/claimOffice.spec.ts  (11 tests) 5ms
 ✓ src/cli.spec.ts  (1 test) 275ms

 Test Files  2 passed (2)
      Tests  12 passed (12)
   Start at  20:02:03
   Duration  882ms (transform 85ms, setup 0ms, collect 90ms, tests 280ms, environment 0ms, prepare 173ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 88% |
| Branches | 90% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 56 | ×1 | 56 |
| Invocations | 71 | ×2 | 142 |
| Conditionals | 15 | ×4 | 60 |
| Loops | 6 | ×5 | 30 |
| Assignments | 55 | ×6 | 330 |
| **Total Mass** | | | **618** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 158 |
| Functions | 12 |
| Longest Function | 19 lines |
| Avg LOC/Function | 6.42 |
| Median LOC/Function | 4.50 |
| Imports | 1 |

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
| McCabe (Cyclomatic) | 6 | 2.32 | 0 |
| Cognitive (SonarJS) | 6 | 2.78 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 445898 |
| Context Utilization | 23% |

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


