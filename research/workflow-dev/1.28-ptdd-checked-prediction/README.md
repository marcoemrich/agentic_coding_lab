---
id: RQ-ptdd-checked-prediction
question: "Does stating each prediction on the test command (PTDD v1.3) instead of in a text block (v1.2) keep Correctness, safety net, code quality and cost at the v1.2 level on Opus 5.6?"
factors:
  workflow:
    - exact-ptdd-v1.2-verification-split-cc
    - exact-ptdd-v1.3-verification-split-checked-prediction-cc
controls:
  kata_base: claim-office
  prompt: example-mapping
  model: opus-5-6-no-thinking
outcomes:
  # Correctness: the non-inferiority gate
  - verification_pct
  - tests_passing
  # Safety net
  - tests_total
  - mutation_score
  - mutants_total
  - mutants_survived
  # Code quality
  - code_mass
  - smell_total
  - production_loc
  - cognitive_max
  - cognitive_avg
  - mccabe_max
  - longest_function
  # TDD process
  - cycles_closed
  - red_batch_max
  - refactor_events
  - chain_suite_runs
  - validation_tests
  - tdd_discipline
  # Predictions: each arm fills only its own columns
  - predictions_total
  - checked_predictions_total
  - checked_predictions_missing
  - checked_predictions_correct_rate
  - checked_failures_named_rate
  - checked_values_correct_rate
  # Cost
  - duration_seconds
  - total_tokens
  - cost_usd
min_replicates: 5
---

# RQ-ptdd-checked-prediction: Predictions on the test command

## Question

PTDD v1.2 asks for a `Red Phase Complete:` text block in which the agent grades
its own two predictions. Claude models from the 5.5 generation on mostly leave it
out or write it in bulk after the checks have run, so it says little about
predictions. v1.3 drops the block and has the agent set `TDD_PREDICT` on every
command that runs tests; the stack's reporter records it with the result
(`experiments/workflows/MARKERS.md`, "Checked predictions").

v1.3 is worth adopting only if the better measurement costs nothing else, so the
question is one of **non-inferiority**.

## Cells

| Arm | Workflow |
|---|---|
| Control | `exact-ptdd-v1.2-verification-split-cc` |
| Treatment | `exact-ptdd-v1.3-verification-split-checked-prediction-cc` |

The treatment is where and how often a prediction is stated: v1.2 asks for it in
Red, v1.3 on every test run. The control cell is shared with
RQ-ptdd-v12-refactor and RQ-models-ptdd-v12.

## Primary contrasts

1. **Correctness gate:** Correctness (external) and the internal suite.
2. **Safety net:** `tests_total` and the mutation score with its counts.
3. **Code quality:** Code Mass (APP), Smell Total, Production LoC and the
   complexity metrics.
4. **Process:** `cycles_closed`, `red_batch_max`, `refactor_events`,
   `tdd_discipline`. Both arms write a test list, so these columns compare.
5. **Cost:** duration, tokens, list-price comparison value.

## Hypotheses

- **H1, neutral:** all product and cost metrics stay within the control spread.
- **H2, overhead:** predicting every test run costs more without a product effect.
- **H3, side effect:** predicting every test run changes the process, for example
  fewer suite runs or smaller steps.

## Reading the prediction columns

- `predictions_*` and `checked_predictions_*` differ in unit and grader. Never
  compare them across the arms. `predictions_total` reads 0 in v1.3 by construction.
- Report `checked_predictions_missing` with the outcome rate, and
  `checked_failures_named_rate` with the value rate.
- The first v1.3 run was made before the reporters stored failure messages. It
  counts for every metric except `checked_values_*`, where it is null.

## Limits

- The control runs are one to two days older than the treatment runs. Model, CLI
  version, stack and isolation are the same.
- Five runs per cell show only large differences. "No difference seen" is not proof
  of equivalence.
- One model, one kata, one stack. Whether the prediction columns separate models is
  a different question.

## Decision rule

v1.3 replaces v1.2 as the Claude Code line only if Correctness holds and no
safety-net, quality or cost metric is worse than the control spread.
