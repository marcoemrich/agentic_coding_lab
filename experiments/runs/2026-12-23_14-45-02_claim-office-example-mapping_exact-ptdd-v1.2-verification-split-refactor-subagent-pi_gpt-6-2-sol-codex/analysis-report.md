# Analysis Report: 2026-12-23_14-45-02_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-refactor-subagent-pi_gpt-6-2-sol-codex

Generated: 2026-12-24T00:47:09+00:00

## Configuration

| Property | Value |
|----------|-------|
| Kata | claim-office-example-mapping |
| Workflow | exact-ptdd-v1.2-verification-split-refactor-subagent-pi |
| Model | gpt-6-2-sol-codex |
| Model Version(s) | N/A |
| Thinking | unknown |
| Duration | 2284s |
| Started | 2026-12-23T14:45:03+01:00 |
| Ended | 2026-12-23T15:23:07+01:00 |

## Code Metrics

- **Implementation files**: claim.ts, cli.ts, quote.ts, scenario.ts
- **Implementation LOC** (total): 184
- **Test files**: cli.spec.ts
- **Test LOC** (total): 208
- **Active tests**: 45
- **Remaining todos**: 0

## Test Results

**Status**: ✅ All tests passing (45 passed)

```

> tdd-experiment-run@ test /home/experimenter/experiments/runs/2026-12-23_14-45-02_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-refactor-subagent-pi_gpt-6-2-sol-codex
> vitest run


 RUN  v1.6.1 /home/experimenter/experiments/runs/2026-12-23_14-45-02_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-refactor-subagent-pi_gpt-6-2-sol-codex

 ✓ src/cli.spec.ts  (45 tests) 13051ms

 Test Files  1 passed (1)
      Tests  45 passed (45)
   Start at  00:47:11
   Duration  13.61s (transform 114ms, setup 0ms, collect 104ms, tests 13.05s, environment 0ms, prepare 184ms)
```

## Coverage

| Metric | Coverage |
|--------|----------|
| Statements | 0% |
| Branches | 0% |

## APP Mass Estimation

| Component | Count | Weight | Score |
|-----------|-------|--------|-------|
| Constants | 65 | ×1 | 65 |
| Invocations | 84 | ×2 | 168 |
| Conditionals | 14 | ×4 | 56 |
| Loops | 8 | ×5 | 40 |
| Assignments | 52 | ×6 | 312 |
| **Total Mass** | | | **641** |

## Clean Code Metrics

| Metric | Value |
|--------|-------|
| LOC (non-blank) | 152 |
| Functions | 23 |
| Longest Function | 13 lines |
| Avg LOC/Function | 4.61 |
| Median LOC/Function | 4.00 |
| Imports | 4 |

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
| McCabe (Cyclomatic) | 3 | 1.39 | 0 |
| Cognitive (SonarJS) | 2 | 1.30 | 0 |

## Transcript Metrics

### Token Usage

| Metric | Value |
|--------|-------|
| Total Tokens | 8103301 |
| Context Utilization | 0% |

### TDD Cycle Metrics

| Metric | Value |
|--------|-------|
| Cycle Count | 45 |
| Avg Cycle Time | 0.00s |
| Avg Red Phase | 0s |
| Avg Green Phase | 0s |
| Avg Refactor Phase | 0s |

### Prediction Accuracy (Guessing Game) — Self-Reported

| Metric | Value |
|--------|-------|
| Predictions Correct | 90 |
| Predictions Total | 90 |
| Accuracy | 100% |

_Counts come from the red-phase agent's own 'Correct'/'Incorrect' markers and may be biased._

### Refactoring Metrics

| Metric | Value |
|--------|-------|
| Refactorings Applied | 20 |

### TDD Discipline

| Metric | Value |
|--------|-------|
| Tests Passed Immediately | 0 |


