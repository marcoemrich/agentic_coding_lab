# Analysis Report: 2026-12-24_00-29-06_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-6-no-thinking

Generated: 2026-12-24T00:37:27+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-detailed-spec |
| Workflow | exact-ptdd-v1.2-verification-split-refactor-subagent-cc |
| Model | opus-5-6-no-thinking |
| Model Version(s) | claude-opus-5-6 |
| Thinking | unknown |
| Duration | 1845s |
| Started | 2026-12-24T00:29:06+01:00 |
| Ended | 2026-12-24T00:59:51+01:00 |

## Code Metrics

- **Implementation files**: base-premium.ts, claim-office.ts, claim.ts, cli.ts, coverage.ts, items.ts, percentage.ts, policy.ts, premium.ts, reimbursement.ts, scenario.ts
- **Implementation LOC** (total): 328
- **Test files**: claim-office.spec.ts, cli.spec.ts
- **Test LOC** (total): 463
- **Active tests**: 63
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (63 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-24_00-29-06_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-6-no-thinking
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-24_00-29-06_claim-office-detailed-spec_exact-ptdd-v1.2-verification-split-refactor-subagent-cc_opus-5-6-no-thinking

 ✓ src/claim-office.spec.ts  (58 tests) 30ms
 ✓ src/cli.spec.ts  (5 tests) 1805ms

 Test Files  2 passed (2)
      Tests  63 passed (63)
   Start at  00:37:29
   Duration  2.96s (transform 216ms, setup 0ms, collect 326ms, tests 1.83s, environment 1ms, prepare 316ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 91% |
| Branches | 98% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 73 | ×1 | 73 |
| Invocations | 107 | ×2 | 214 |
| Conditionals | 11 | ×4 | 44 |
| Loops | 10 | ×5 | 50 |
| Assignments | 60 | ×6 | 360 |
| **Total Mass** | | | **741** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 274 |
| Functions | 32 |
| Longest Function | 15 lines |
| Avg LOC/Function | 5.16 |
| Median LOC/Function | 3.50 |
| Imports | 26 |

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
| McCabe (Cyclomatic) | 3 | 1.32 | 0 |
| Cognitive (SonarJS) | 2 | 1.17 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 28615874 |
| Context Utilization | 87% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 20 |
| Avg Cycle Time | 34.97s |
| Avg Red Phase | 0s |
| Avg Green Phase | 0s |
| Avg Refactor Phase | 34.97s |

### Prediction Accuracy (Guessing Game) — Self-Reported

| Metric | Value |
|--------|-------|
| Predictions Correct | 62 |
| Predictions Total | 62 |
| Accuracy | 100% |

_Counts come from the red-phase agent's own 'Correct'/'Incorrect' markers and may be biased._

### Refactoring Metrics

| Metric | Value |
|--------|-------|
| Refactorings Applied | 26 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


