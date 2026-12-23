---
id: RQ-ptdd-v12-refactor
question: "Does isolating Refactor improve code quality enough to justify its cost under the v1.2 validation split on Claim Office?"
factors:
  model_x_workflow:
    - {model: gpt-6-3-astra-codex, workflow: exact-ptdd-v1.2-verification-split-pi}
    - {model: gpt-6-3-astra-codex, workflow: exact-ptdd-v1.2-verification-split-refactor-subagent-pi}
    - {model: gpt-6-2-sol-codex, workflow: exact-ptdd-v1.2-verification-split-pi}
    - {model: gpt-6-2-sol-codex, workflow: exact-ptdd-v1.2-verification-split-refactor-subagent-pi}
    - {model: gpt-6-1-sol-codex, workflow: exact-ptdd-v1.2-verification-split-pi}
    - {model: gpt-6-1-sol-codex, workflow: exact-ptdd-v1.2-verification-split-refactor-subagent-pi}
    - {model: opus-5-6-no-thinking, workflow: exact-ptdd-v1.2-verification-split-cc}
    - {model: opus-5-6-no-thinking, workflow: exact-ptdd-v1.2-verification-split-refactor-subagent-cc}
    - {model: opus-5-5-no-thinking, workflow: exact-ptdd-v1.2-verification-split-cc}
    - {model: opus-5-5-no-thinking, workflow: exact-ptdd-v1.2-verification-split-refactor-subagent-cc}
controls:
  kata_base: claim-office
  prompt: example-mapping
outcomes:
  - verification_pct
  - tests_passing
  - tests_total
  - mutation_score
  - mutants_total
  - mutants_survived
  - code_mass
  - smell_total
  - production_loc
  - functions
  - avg_loc_per_function
  - cognitive_max
  - cognitive_avg
  - mccabe_max
  - longest_function
  - validation_tests
  - validation_red
  - red_batch_max
  - cycles_closed
  - refactor_events
  - tdd_discipline
  - predictions_correct_rate
  - duration_seconds
  - total_tokens
  - cost_usd
min_replicates: 5
---

# Does isolating Refactor improve code quality enough to justify its cost under the v1.2 validation split on Claim Office?

Compare profiles within each model and harness, not pooled across generations. The shared cells also feed RQ-models-ptdd-v12. Check whether a fresh context reduces Code Mass (APP) or Smell Total without reducing Correctness (external). Inspect delegated calls in transcripts and the validation cutoff in both profiles; refactor_events measures changes, not delegation.

Use all matching completed replicates, including historical controls. Report sample sizes and isolation metadata; historical runs are not concurrent controls. Report Mutation Score with mutant counts. Use the larger RQ-ptdd-v12-refactor plan alone to fill both studies.
