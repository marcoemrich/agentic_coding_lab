---
id: RQ-tdd-vs-vibe-opus56
question: "What does TDD add to code quality over working without TDD (one-shot and iterative prompting) on Claim Office with Opus 5.6, when every arm gets an unambiguous specification?"
factors:
  workflow_x_prompt:
    # Without TDD
    - {workflow: baseline-oneshot-v1-cc, prompt: detailed-spec}
    - {workflow: baseline-iterative-v1-cc, prompt: detailed-spec}
    # "Do TDD" as a bare instruction: no skills, no phases, no subagent
    - {workflow: baseline-inline-tdd-v1-cc, prompt: detailed-spec}
    - {workflow: baseline-inline-tdd-v1-cc, prompt: example-mapping}
    # EXACT Coding Predictive TDD in one shared context, on both prompts
    - {workflow: exact-ptdd-v1.2-verification-split-cc, prompt: detailed-spec}
    - {workflow: exact-ptdd-v1.2-verification-split-cc, prompt: example-mapping}
    # EXACT Coding Predictive TDD with the refactor subagent
    - {workflow: exact-ptdd-v1.2-verification-split-refactor-subagent-cc, prompt: detailed-spec}
    # The same workflow as it is used in practice, on example mapping
    - {workflow: exact-ptdd-v1.2-verification-split-refactor-subagent-cc, prompt: example-mapping}
controls:
  model: opus-5-6-no-thinking
  kata_base: claim-office
  harness_version: "2.1.355"
outcomes:
  # primary: code quality
  - smell_total
  - cognitive_max
  - cognitive_avg
  - mccabe_max
  - longest_function
  - avg_loc_per_function
  - code_mass
  - production_loc
  - functions
  # gate: quality is only comparable between solutions that work
  - verification_pct
  - tests_passing
  - tests_total
  # manipulation check: did the arm do TDD at all?
  - chain_suite_runs
  - cycles_closed
  - red_batch_max
  - refactor_events
  # cost
  - duration_seconds
  - total_tokens
  - cost_usd
min_replicates: 5
---

# RQ-tdd-vs-vibe-opus56: What does TDD add to code quality?

Compare code written with TDD against code written without it ("vibe coding": one-shot and iterative prompting), with the model, kata and harness held fixed.

## Why a new prompt style

On the `prose` prompt of Claim Office the deciding rules are open, and one-shot runs of all models land at 0.24–0.31 Correctness (external) (RQ-oneshot-models). Quality differences between a wrong and a right solution say little. Example mapping settles the rules, but its examples get turned into tests, so a one-shot run on it is no longer free of test-first influence.

`detailed-spec` settles the same ambiguities as rules, without worked examples. It is the common prompt of all workflows. All TDD workflows additionally run on `example-mapping`; the non-TDD workflows do not, for the reason above.

## Arms and contrasts

| Arm | Prompt | Role |
|---|---|---|
| One-shot | detailed-spec | no TDD |
| Iterative | detailed-spec | no TDD, plan and checklist |
| Inline TDD | detailed-spec | told to use TDD, nothing else |
| Inline TDD | example-mapping | the same instruction, with examples |
| EXACT PTDD | detailed-spec | full workflow with refactor subagent, same prompt as the others |
| EXACT PTDD | example-mapping | the same, as used in practice |
| EXACT PTDD shared | detailed-spec | full workflow without a subagent: Refactor runs in the main context |
| EXACT PTDD shared | example-mapping | the same, as used in practice |

"EXACT PTDD" without an addition means the profile with the refactor subagent.

- **TDD instruction alone:** Inline TDD against One-shot and Iterative.
- **Full workflow:** EXACT PTDD on `detailed-spec` against One-shot and Iterative. This is the main contrast; the prompt is identical.
- **Workflow beyond the instruction:** EXACT PTDD against Inline TDD, once per prompt style.
- **Prompt style within a workflow:** the two arms of each TDD workflow. Together the six TDD arms form a 3×2 of workflow and prompt, so it is visible whether examples help one workflow more than the other.
- **Refactor subagent:** EXACT PTDD against EXACT PTDD shared, once per prompt style. Shows whether the lead over the non-TDD arms needs the isolated subagent.
- **Practice distance:** EXACT PTDD on `example-mapping` against One-shot, Iterative and Inline TDD on `detailed-spec`. Workflow and prompt both differ, so this shows how far classic EXACT Coding is from the alternatives, not what TDD alone contributes.

## Hypotheses

- **H1:** Both EXACT PTDD arms have lower `cognitive_max`, `longest_function` and `smell_total` than One-shot and Iterative. If the arms overlap on `detailed-spec`, the workflow does not improve code quality in this setup.
- **H2:** On the same prompt, Inline TDD lies between the non-TDD arms and EXACT PTDD. If it matches EXACT PTDD, the instruction is enough; if it matches One-shot, the benefit comes from the structure around TDD.
- **H3:** The prompt style does not change code quality within any TDD workflow.
- **H4:** All arms on `detailed-spec` reach high Correctness (external). If One-shot stays low, the spec did not remove the ambiguity and the quality comparison is confounded by correctness.
- **H5:** EXACT PTDD shared keeps most of the lead over One-shot and Iterative at lower cost. If it falls back to their level, the lead comes from the isolated refactor subagent.

## Reading rules

- Read `verification_pct` first. Report code quality next to it, and say so when an arm contains incomplete solutions.
- Check whether the non-TDD arms worked test-first on their own accord (`cycles_closed`, `red_batch_max`). `null` means no recorded suite run, not zero discipline.
- `tdd_discipline` and `cycles_total` are left out on purpose: EXACT PTDD works from a test list and Inline TDD does not, so these columns are not comparable here.

## Caveats

- EXACT PTDD bundles a test list, predictions, a red-green-refactor loop and design guidance for Refactor, with or without a subagent. Its lead over One-shot cannot be assigned to test-first alone.
- Refactor is instructed on the Four Rules and responsibilities, while the non-TDD arms get no design guidance. Structural metrics partly measure that guidance.
- `detailed-spec` leaves open what example mapping leaves open too, for example damages below the deductible.
- One kata, one model, one language. `-no-thinking` is a nominal label on Opus 5.6.
- Completed runs from RQ-ptdd-v12-refactor fill both EXACT PTDD example-mapping cells, so they were not measured concurrently with the others.
