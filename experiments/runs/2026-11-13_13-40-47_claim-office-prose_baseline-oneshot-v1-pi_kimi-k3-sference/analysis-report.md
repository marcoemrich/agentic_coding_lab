# Analysis Report: 2026-11-13_13-40-47_claim-office-prose_baseline-oneshot-v1-pi_kimi-k3-sference

Generated: 2026-11-13T13:43:45+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | kimi-k3-sference |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 173s |
| Started | 2026-11-13T13:40:48+00:00 |
| Ended | 2026-11-13T13:43:45+00:00 |

## Code Metrics

- **Implementation files**: claim-office.ts, cli.ts, scenario.ts
- **Implementation LOC** (total): 281
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 241
- **Active tests**: 24
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (24 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_13-40-47_claim-office-prose_baseline-oneshot-v1-pi_kimi-k3-sference
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_13-40-47_claim-office-prose_baseline-oneshot-v1-pi_kimi-k3-sference

 ✓ src/claim-office.spec.ts  (24 tests) 636ms

 Test Files  1 passed (1)
      Tests  24 passed (24)
   Start at  13:43:46
   Duration  1.06s (transform 119ms, setup 0ms, collect 103ms, tests 636ms, environment 0ms, prepare 108ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 88% |
| Branches | 82% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 88 | ×1 | 88 |
| Invocations | 84 | ×2 | 168 |
| Conditionals | 14 | ×4 | 56 |
| Loops | 13 | ×5 | 65 |
| Assignments | 65 | ×6 | 390 |
| **Total Mass** | | | **767** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 225 |
| Functions | 12 |
| Longest Function | 27 lines |
| Avg LOC/Function | 10.92 |
| Median LOC/Function | 6.50 |
| Imports | 2 |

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
| McCabe (Cyclomatic) | 9 | 2.00 | 0 |
| Cognitive (SonarJS) | 5 | 2.44 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 293206 |
| Context Utilization | 0% |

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


