# Analysis Report: 2026-11-13_13-37-09_claim-office-prose_baseline-oneshot-v1-pi_gemini-4-argon

Generated: 2026-11-13T13:40:19+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | gemini-4-argon |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 181s |
| Started | 2026-11-13T13:37:12+00:00 |
| Ended | 2026-11-13T13:40:19+00:00 |

## Code Metrics

- **Implementation files**: claim-office.ts, cli.ts, constants.ts, node-shims.d.ts, types.ts
- **Implementation LOC** (total): 330
- **Test files**: claim-office.spec.ts
- **Test LOC** (total): 272
- **Active tests**: 10
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (10 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_13-37-09_claim-office-prose_baseline-oneshot-v1-pi_gemini-4-argon
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_13-37-09_claim-office-prose_baseline-oneshot-v1-pi_gemini-4-argon

 ✓ src/claim-office.spec.ts  (10 tests) 10ms

 Test Files  1 passed (1)
      Tests  10 passed (10)
   Start at  13:40:21
   Duration  891ms (transform 303ms, setup 0ms, collect 293ms, tests 10ms, environment 0ms, prepare 255ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 95% |
| Branches | 85% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 77 | ×1 | 77 |
| Invocations | 86 | ×2 | 172 |
| Conditionals | 20 | ×4 | 80 |
| Loops | 7 | ×5 | 35 |
| Assignments | 71 | ×6 | 426 |
| **Total Mass** | | | **790** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 287 |
| Functions | 14 |
| Longest Function | 24 lines |
| Avg LOC/Function | 11.93 |
| Median LOC/Function | 11.00 |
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
| McCabe (Cyclomatic) | 5 | 2.28 | 0 |
| Cognitive (SonarJS) | 7 | 3.00 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 142251 |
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


