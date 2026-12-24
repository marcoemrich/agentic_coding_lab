# Analysis Report: 2026-11-12_20-01-02_claim-office-prose_baseline-oneshot-v1-cc_sonnet-5-5-no-thinking

Generated: 2026-11-12T20:01:41+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-cc |
| Model | sonnet-5-5-no-thinking |
| Model Version(s) | claude-sonnet-5-5 |
| Thinking | unknown |
| Duration | 36s |
| Started | 2026-11-12T20:01:02+00:00 |
| Ended | 2026-11-12T20:01:41+00:00 |

## Code Metrics

- **Implementation files**: claim-office.ts, cli.ts
- **Implementation LOC** (total): 136
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 31
- **Active tests**: 3
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (3 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-12_20-01-02_claim-office-prose_baseline-oneshot-v1-cc_sonnet-5-5-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-12_20-01-02_claim-office-prose_baseline-oneshot-v1-cc_sonnet-5-5-no-thinking

 ✓ src/claim-office.spec.ts  (3 tests) 3ms

 Test Files  1 passed (1)
      Tests  3 passed (3)
   Start at  20:01:42
   Duration  315ms (transform 74ms, setup 0ms, collect 57ms, tests 3ms, environment 0ms, prepare 102ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 96% |
| Branches | 67% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 67 | ×1 | 67 |
| Invocations | 52 | ×2 | 104 |
| Conditionals | 16 | ×4 | 64 |
| Loops | 9 | ×5 | 45 |
| Assignments | 39 | ×6 | 234 |
| **Total Mass** | | | **514** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 114 |
| Functions | 6 |
| Longest Function | 34 lines |
| Avg LOC/Function | 12.33 |
| Median LOC/Function | 8.50 |
| Imports | 2 |

## Code Smells

| Category | Count |
|----------|-------|
| Complexity | 1 |
| Duplication | 0 |
| Magic Numbers | 19 |
| Code Quality | 0 |
| **Total** | **20** |

## Complexity Scores

| Metric | Max | Avg | High (>10) |
|--------|-----|-----|---------------------------|
| McCabe (Cyclomatic) | 9 | 2.75 | 0 |
| Cognitive (SonarJS) | 11 | 4.17 | 1 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 243417 |
| Context Utilization | 22% |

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


