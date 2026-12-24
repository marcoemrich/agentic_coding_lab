# Analysis Report: 2026-12-24_00-21-59_claim-office-detailed-spec_baseline-iterative-v1-cc_opus-5-6-no-thinking

Generated: 2026-12-24T00:37:59+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-detailed-spec |
| Workflow | baseline-iterative-v1-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 86s |
| Started | 2026-12-24T00:21:59+01:00 |
| Ended | 2026-12-24T00:23:26+01:00 |

## Code Metrics

- **Implementation files**: catalog.ts, claim.ts, cli.ts, office.ts, premium.ts, scenario.ts
- **Implementation LOC** (total): 297
- **Test files**: cli.spec.ts, office.spec.ts
- **Test LOC** (total): 163
- **Active tests**: 11
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (48 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_00-21-59_claim-office-detailed-spec_baseline-iterative-v1-cc_opus-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_00-21-59_claim-office-detailed-spec_baseline-iterative-v1-cc_opus-5-6-no-thinking

 ✓ src/office.spec.ts  (45 tests) 16ms
 ✓ src/cli.spec.ts  (3 tests) 1094ms

 Test Files  2 passed (2)
      Tests  48 passed (48)
   Start at  00:38:01
   Duration  2.02s (transform 171ms, setup 0ms, collect 212ms, tests 1.11s, environment 0ms, prepare 250ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 95% |
| Branches | 96% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 77 | ×1 | 77 |
| Invocations | 118 | ×2 | 236 |
| Conditionals | 23 | ×4 | 92 |
| Loops | 10 | ×5 | 50 |
| Assignments | 65 | ×6 | 390 |
| **Total Mass** | | | **845** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 248 |
| Functions | 23 |
| Longest Function | 15 lines |
| Avg LOC/Function | 7.00 |
| Median LOC/Function | 6.00 |
| Imports | 10 |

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
| McCabe (Cyclomatic) | 4 | 1.79 | 0 |
| Cognitive (SonarJS) | 3 | 1.47 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 409275 |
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


