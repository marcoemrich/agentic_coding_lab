# Analysis Report: 2026-12-24_00-22-07_claim-office-detailed-spec_baseline-iterative-v1-cc_opus-5-6-no-thinking

Generated: 2026-12-24T00:38:31+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-detailed-spec |
| Workflow | baseline-iterative-v1-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 80s |
| Started | 2026-12-24T00:22:07+01:00 |
| Ended | 2026-12-24T00:23:28+01:00 |

## Code Metrics

- **Implementation files**: catalog.ts, claim-office.ts, cli.ts, policy.ts, premium.ts, scenario.ts
- **Implementation LOC** (total): 299
- **Test files**: claim-office.spec.ts, cli.spec.ts
- **Test LOC** (total): 187
- **Active tests**: 17
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (45 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_00-22-07_claim-office-detailed-spec_baseline-iterative-v1-cc_opus-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_00-22-07_claim-office-detailed-spec_baseline-iterative-v1-cc_opus-5-6-no-thinking

 ✓ src/claim-office.spec.ts  (42 tests) 15ms
 ✓ src/cli.spec.ts  (3 tests) 940ms

 Test Files  2 passed (2)
      Tests  45 passed (45)
   Start at  00:38:33
   Duration  1.81s (transform 182ms, setup 0ms, collect 220ms, tests 955ms, environment 0ms, prepare 234ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 95% |
| Branches | 93% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 77 | ×1 | 77 |
| Invocations | 96 | ×2 | 192 |
| Conditionals | 23 | ×4 | 92 |
| Loops | 11 | ×5 | 55 |
| Assignments | 82 | ×6 | 492 |
| **Total Mass** | | | **908** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 244 |
| Functions | 26 |
| Longest Function | 21 lines |
| Avg LOC/Function | 6.04 |
| Median LOC/Function | 5.00 |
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
| McCabe (Cyclomatic) | 4 | 1.62 | 0 |
| Cognitive (SonarJS) | 3 | 1.53 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 323494 |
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


