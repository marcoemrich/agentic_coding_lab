# Analysis Report: 2026-11-13_14-11-45_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8-flash-next

Generated: 2026-11-13T16:11:52+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-prose |
| Workflow | baseline-oneshot-v1-pi |
| Model | qwen3-8-flash-next |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 7202s |
| Started | 2026-11-13T14:11:46+00:00 |
| Ended | 2026-11-13T16:11:52+00:00 |

## Code Metrics

- **Implementation files**: claim-office.ts, cli.ts
- **Implementation LOC** (total): 268
- **Test files**: claim.spec.ts, cli.spec.ts, quote.spec.ts
- **Test LOC** (total): 460
- **Active tests**: 44
- **Remaining todos**: 0

## Test Results

**Status**: ❌ Tests failed or not runnable

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-11-13_14-11-45_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8-flash-next
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-11-13_14-11-45_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8-flash-next

 ✓ src/claim.spec.ts  (16 tests) 9ms
 ❯ src/quote.spec.ts  (24 tests | 2 failed) 15ms
   ❯ src/quote.spec.ts > quotePremium > prices 4 alike components as one block plus one single
     → expected 99 to be 97 // Object.is equality
   ❯ src/quote.spec.ts > createPolicy > caps a policy at twice the insurance sum
     → expected 1000 to be 500 // Object.is equality
 ❯ src/cli.spec.ts  (4 tests | 4 failed) 20035ms
   ❯ src/cli.spec.ts > claim-office CLI > quotes a plain sword for a new customer (schema example 1)
     → Test timed out in 5000ms.
If this is a long-running test, pass a timeout value as the last argument or configure it globally with "testTimeout".
   ❯ src/cli.spec.ts > claim-office CLI > quotes and then processes two claims (schema example 2)
     → Test timed out in 5000ms.
If this is a long-running test, pass a timeout value as the last argument or configure it globally with "testTimeout".
   ❯ src/cli.spec.ts > claim-office CLI > keeps results aligned with the step order for mixed operations
     → Test timed out in 5000ms.
If this is a long-running test, pass a timeout value as the last argument or configure it globally with "testTimeout".
   ❯ src/cli.spec.ts > claim-office CLI > fails with a non-zero exit code on invalid JSON
     → Test timed out in 5000ms.
If this is a long-running test, pass a timeout value as the last argument or configure it globally with "testTimeout".

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 6 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  src/cli.spec.ts > claim-office CLI > quotes a plain sword for a new customer (schema example 1)
 FAIL  src/cli.spec.ts > claim-office CLI > quotes and then processes two claims (schema example 2)
 FAIL  src/cli.spec.ts > claim-office CLI > keeps results aligned with the step order for mixed operations
 FAIL  src/cli.spec.ts > claim-office CLI > fails with a non-zero exit code on invalid JSON
Error: Test timed out in 5000ms.
If this is a long-running test, pass a timeout value as the last argument or configure it globally with "testTimeout".
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/6]⎯

 FAIL  src/quote.spec.ts > quotePremium > prices 4 alike components as one block plus one single
AssertionError: expected 99 to be 97 // Object.is equality

- Expected
+ Received

- 97
+ 99

 ❯ src/quote.spec.ts:60:50
     58|     // (60 + 25) * 1.10 + 5 = 96.5 -> 97
     59|     const runes = Array.from({ length: 4 }, () => ({ type: 'rune' as c…
     60|     expect(quotePremium(runes, NEW_CUSTOMER, 0)).toBe(97);
       |                                                  ^
     61|   });
     62| 

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/6]⎯

 FAIL  src/quote.spec.ts > createPolicy > caps a policy at twice the insurance sum
AssertionError: expected 1000 to be 500 // Object.is equality

- Expected
+ Received

- 500
+ 1000

 ❯ src/quote.spec.ts:140:77
    138|     expect(createPolicy([sword()]).remainingCap).toBe(2000);
    139|     expect(createPolicy([{ type: 'potion' }]).remainingCap).toBe(800);
    140|     expect(createPolicy([{ type: 'rune' }, { type: 'rune' }]).remainin…
       |                                                                             ^
    141|   });
    142| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/6]⎯

 Test Files  2 failed | 1 passed (3)
      Tests  6 failed | 38 passed (44)
   Start at  16:11:53
   Duration  20.82s (transform 81ms, setup 0ms, collect 96ms, tests 20.06s, environment 0ms, prepare 253ms)

 ELIFECYCLE  Test failed. See above for more details.
```

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 56 | ×1 | 56 |
| Invocations | 79 | ×2 | 158 |
| Conditionals | 16 | ×4 | 64 |
| Loops | 10 | ×5 | 50 |
| Assignments | 56 | ×6 | 336 |
| **Total Mass** | | | **664** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 218 |
| Functions | 19 |
| Longest Function | 17 lines |
| Avg LOC/Function | 6.79 |
| Median LOC/Function | 6.00 |
| Imports | 1 |

## Code Smells

| Category | Count |
|----------|-------|
| Complexity | 0 |
| Duplication | 0 |
| Magic Numbers | 1 |
| Code Quality | 0 |
| **Total** | **1** |

## Complexity Scores

| Metric | Max | Avg | High (>10) |
|--------|-----|-----|---------------------------|
| McCabe (Cyclomatic) | 4 | 1.67 | 0 |
| Cognitive (SonarJS) | 4 | 2.11 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 450718 |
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


