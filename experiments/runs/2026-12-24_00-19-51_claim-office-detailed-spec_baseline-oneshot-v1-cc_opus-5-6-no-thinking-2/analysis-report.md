# Analysis Report: 2026-12-24_00-19-51_claim-office-detailed-spec_baseline-oneshot-v1-cc_opus-5-6-no-thinking-2

Generated: 2026-12-24T00:39:38+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-detailed-spec |
| Workflow | baseline-oneshot-v1-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 104s |
| Started | 2026-12-24T00:19:51+01:00 |
| Ended | 2026-12-24T00:21:35+01:00 |

## Code Metrics

- **Implementation files**: catalog.ts, claim-office.ts, cli.ts, policy.ts, premium.ts, scenario.ts
- **Implementation LOC** (total): 307
- **Test files**: claim-office.spec.ts, cli.spec.ts
- **Test LOC** (total): 174
- **Active tests**: 12
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (45 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_00-19-51_claim-office-detailed-spec_baseline-oneshot-v1-cc_opus-5-6-no-thinking-2
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_00-19-51_claim-office-detailed-spec_baseline-oneshot-v1-cc_opus-5-6-no-thinking-2

 ✓ src/claim-office.spec.ts  (42 tests) 15ms
 ✓ src/cli.spec.ts  (3 tests) 2011ms

 Test Files  2 passed (2)
      Tests  45 passed (45)
   Start at  00:39:40
   Duration  2.66s (transform 100ms, setup 0ms, collect 125ms, tests 2.03s, environment 0ms, prepare 189ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 95% |
| Branches | 93% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 80 | ×1 | 80 |
| Invocations | 115 | ×2 | 230 |
| Conditionals | 23 | ×4 | 92 |
| Loops | 9 | ×5 | 45 |
| Assignments | 62 | ×6 | 372 |
| **Total Mass** | | | **819** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 252 |
| Functions | 24 |
| Longest Function | 15 lines |
| Avg LOC/Function | 7.25 |
| Median LOC/Function | 7.00 |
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
| McCabe (Cyclomatic) | 6 | 1.97 | 0 |
| Cognitive (SonarJS) | 6 | 1.76 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 403761 |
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


