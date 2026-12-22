---
id: RQ-refactor-subagent-oc-vs-pi
question: "Does EXACT Coding Predictive TDD behave differently under OpenCode than under pi on GPT-6.1 Sol, and does isolating the Refactor phase in a subagent have the same effect on both harnesses?"
# Model and route are constants: the OpenAI subscription, which pi reaches as
# provider openai-codex and OpenCode as provider openai with an OAuth login.
# Harness and refactor context are both encoded in the workflow name.
factors:
  workflow:
    - exact-ptdd-v1-pi                          # pi, refactor inline
    - exact-ptdd-v1.1-refactor-subagent-pi      # pi, refactor in an isolated subagent
    - exact-ptdd-v1-oc                          # OpenCode, refactor inline
    - exact-ptdd-v1.1-refactor-subagent-oc      # OpenCode, refactor in an isolated subagent
  kata_base:
    - claim-office         # correctness kata
    - game-of-life         # code-quality kata
controls:
  model: gpt-6-1-sol-codex
  prompt: example-mapping
outcomes:
  # primary: correctness. A cell that drops here disqualifies itself
  # regardless of its quality numbers.
  - verification_pct
  - tests_passing
  # primary: code quality
  - code_mass
  - smell_total
  - production_loc
  - cognitive_max
  - cognitive_avg
  - mccabe_max
  - avg_loc_per_function
  - median_loc_per_function
  - longest_function
  - functions
  - tests_total
  - test_lines
  # TDD discipline from the phase chain. All four workflows are test-list
  # workflows, so tdd_discipline compares across every cell.
  - tdd_discipline
  - tdd_discipline_step
  - red_batch_max
  - refactor_events
  - cycles_closed
  - chain_suite_runs
  - predictions_correct_rate
  # cost
  - duration_seconds
  - total_tokens
  - cost_usd
min_replicates: 5
---

# RQ-refactor-subagent-oc-vs-pi: The Refactor Subagent under OpenCode

## Question

`RQ-workflow-axis-gpt61-sol` measured on pi that isolating the per-cycle
Refactor phase adds little on GPT-6.1 Sol, at about three times the list price.
The maintained Predictive-TDD line had no OpenCode port, so nothing said whether
that holds on OpenCode, whose subagents are built in rather than supplied by an
extension. This RQ adds the two missing ports and asks two things:

1. **Harness effect:** does the same workflow produce the same product and the
   same TDD discipline on OpenCode as on pi?
2. **Interaction:** is the step from inline to isolated Refactor the same size
   on both harnesses?

## Design

| | Refactor inline | Refactor in subagent |
|---|---|---|
| pi | `exact-ptdd-v1-pi` | `exact-ptdd-v1.1-refactor-subagent-pi` |
| OpenCode | `exact-ptdd-v1-oc` | `exact-ptdd-v1.1-refactor-subagent-oc` |

4 workflows × 2 katas × 5 replicates = 40 runs. The 20 pi runs are pooled from
`RQ-workflow-axis-gpt61-sol`; the 20 OpenCode runs are new. Results are reported
per kata; the two katas are never averaged.

## Hypotheses

- **H1 (no harness effect on the product):** Correctness (external) and the
  structural metrics of each workflow stay within one standard deviation
  between pi and OpenCode.
- **H2 (same subagent effect):** the inline-to-subagent difference points the
  same way on both harnesses, and is as small on OpenCode as on pi.
- **H3 (isolation costs a multiple on both):** the subagent arm draws a multiple
  of the inline arm's tokens and time on OpenCode too.
- **H4 (discipline holds):** `red_batch_max` stays at 1 in every cell.

## Request parity

OpenCode does not send what pi sends by default, so the ports pin it. Verified
on the wire on 2026-12-22 with a local capture server: `medium` reasoning
effort, automatic reasoning summary, low text verbosity. Without
`forceReasoning` OpenCode silently drops the effort for this model.

## Caveats

- **The pi runs are older.** They date from October 2026, the OpenCode runs from
  December. Serving changes behind the same model id would read as a harness
  effect.
- **System prompts and tool sets differ by harness.** That is part of the
  harness effect measured here, not a confound to remove.
- **`cost_usd` is a list-price comparison value**, not a billed amount: the
  subscription is flat-rate. Both harnesses are priced from `PRICES` in
  `compute-cost.py`; OpenCode reports reasoning tokens apart from output, and
  they are added back at the output rate.
- **OpenCode tokens include the subagent sessions.** Each runs in a session of
  its own. A run counts only if `subagent_sessions.counted` equals `expected` in
  its `transcript-metrics.json`; check that before aggregating.
- **Three Claim Office runs were replaced because they left the workflow.** With
  every subagent type allowed, the agent handed nearly the whole
  Red-Green-Refactor loop to OpenCode's built-in `general` subagent in 3 of the
  5 first subagent-arm runs (started 2026-12-22 18:58, 19:23 and 19:33 UTC), and
  that agent launched the Refactor subagents itself. Red and Green belong in the
  main context. All three reached Correctness (external) 1.0; their Code Mass
  (APP) was 644, 723 and 760 against 567 and 576 in the two compliant runs. The
  port now allows only the `refactor` subagent, as on pi, which has no general
  one. The compliant runs of that arm predate the restriction; none of them
  launched another subagent type.
- **None of the 40 runs was isolated.** All predate the per-run containers and
  shared a container that mounted the kata prompts, the verification suite and
  the run pool. `audit_isolation.py`, extended to read OpenCode's subagent
  sessions, classifies all 40 as `none-observed` (2026-12-23): complete
  transcripts, no tool call that reached outside the workspace.
- **Smoke runs excluded.** Four of the five smoke runs of 2026-12-22 are not in
  the pool: they ran before the plugin-preinstall fix (stalls, one
  out-of-memory kill) or before the subagent export was complete.
