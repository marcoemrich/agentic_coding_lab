---
id: RQ-models-ptdd-v12
question: "How do GPT-6.3 Astra, GPT-6.2 and 6.1 Sol on pi and Opus 5.6 and 5.5 on Claude Code compare on Claim Office under shared-context Predictive TDD v1.2?"
factors:
  model_x_workflow:
    - {model: gpt-6-3-astra-codex, workflow: exact-ptdd-v1.2-verification-split-pi}
    - {model: gpt-6-2-sol-codex, workflow: exact-ptdd-v1.2-verification-split-pi}
    - {model: gpt-6-1-sol-codex, workflow: exact-ptdd-v1.2-verification-split-pi}
    - {model: opus-5-6-no-thinking, workflow: exact-ptdd-v1.2-verification-split-cc}
    - {model: opus-5-5-no-thinking, workflow: exact-ptdd-v1.2-verification-split-cc}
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

# How do GPT-6.3 Astra, GPT-6.2 and 6.1 Sol on pi and Opus 5.6 and 5.5 on Claude Code compare on Claim Office under shared-context Predictive TDD v1.2?

Compare generations within Sol and within Opus. Astra has no matched predecessor here. Cross-harness contrasts describe model–harness pairs, not isolated model effects. Check whether a newer generation improves Correctness (external) or reduces cost without weakening the test suite.

Use all matching completed replicates, including historical controls. Report sample sizes and isolation metadata; historical runs are not concurrent controls. Report Mutation Score with mutant counts. Use the larger RQ-ptdd-v12-refactor plan alone to fill both studies.
