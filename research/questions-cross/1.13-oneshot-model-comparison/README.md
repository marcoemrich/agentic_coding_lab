---
id: RQ-oneshot-models
question: "How do the current commercial and open-weight coding models differ in correctness and code quality on claim-office when they are given no workflow at all — one prompt, no TDD, no phase structure — each model reached over its own native route?"
# Coupled model+harness+port factor, exactly as in RQ-current-models-ptdd: the
# three axes vary JOINTLY as a practice bundle, never as a cross product. Each
# model is reached the way one would actually reach it (Anthropic subscription
# for the Claude models, OpenAI subscription for Sol, Requesty for the rest),
# and the workflow is that harness's port of the same one-shot instruction.
# The port is the simplest one in the lab -- a single instruction file per
# harness -- which is why the port effect is smaller here than in any
# workflow RQ. See "Confounds".
factors:
  model_x_workflow:
    # Anthropic subscription, Claude Code.
    - {model: fable-5-2-no-thinking, workflow: baseline-oneshot-v1-cc}
    - {model: opus-5-5-no-thinking, workflow: baseline-oneshot-v1-cc}
    - {model: sonnet-5-5-no-thinking, workflow: baseline-oneshot-v1-cc}
    - {model: sonnet-5-6-no-thinking, workflow: baseline-oneshot-v1-cc}
    # OpenAI subscription, pi.
    - {model: gpt-6-1-sol-codex, workflow: baseline-oneshot-v1-pi}
    # Commercial model over Requesty rather than a vendor subscription -- the
    # cell that keeps the route effect separable from the
    # commercial/open-weight split, as in RQ-current-models-ptdd.
    - {model: gemini-4-argon, workflow: baseline-oneshot-v1-pi}
    # Open-weight models, all on pi/Requesty.
    - {model: kimi-k3-sference, workflow: baseline-oneshot-v1-pi}
    - {model: glm-5-3, workflow: baseline-oneshot-v1-pi}
    - {model: deepseek-v4-1-flash, workflow: baseline-oneshot-v1-pi}
    - {model: minimax-m3, workflow: baseline-oneshot-v1-pi}
    - {model: qwen3-8, workflow: baseline-oneshot-v1-pi}
    - {model: qwen3-8-flash-next, workflow: baseline-oneshot-v1-pi}
controls:
  kata_base: claim-office
  # `baseline-oneshot-*` is prose-only by the methodology constraint in the
  # top-level README, so the prompt style is pinned with the workflow rather
  # than varied.
  prompt: prose
  # No `harness_version` control: the two harnesses have different version
  # axes and a single control value cannot span them (same reason as in
  # RQ-current-models-ptdd). The pins are in "Harness status" below.
outcomes:
  # primary: correctness (external). This is the axis the one-shot baseline
  # actually separates -- under the maintained workflow every current model
  # saturates at 1.00 on this kata (RQ-current-models-ptdd), the five
  # opus-4-7 one-shot runs sit at 0.20-0.33.
  - verification_pct
  - verification_passed
  - verification_total
  - tests_passing
  # primary: code quality
  - production_loc
  - code_mass
  - smell_total
  - cognitive_max
  - cognitive_avg
  - mccabe_max
  - longest_function
  - unit_count
  - unit_size_max
  - unit_size_avg
  - unit_size_median
  # suite shape and strength. On a one-shot run the suite is written after the
  # fact, so expect few tests and a weak score; report mutants_total and
  # mutants_survived next to the ratio, as RQ-current-models-ptdd F-1.12.6 does.
  # Stryker on this stack; not comparable to the PIT/mutmut/cargo-mutants
  # numbers in the per-language RQs.
  - tests_total
  - test_lines
  - mutation_score
  - mutants_total
  - mutants_survived
  - mutants_no_coverage
  # context
  - duration_seconds
  - total_tokens
  - cost_usd
min_replicates: 5
closed: "gap accepted — qwen3-8 holds 4 of 5 runs; Requesty no longer offers tensorx/qwen3.8"
---

# RQ-oneshot-models: Current models without a workflow

The complement to `RQ-current-models-ptdd`
(`../1.12-current-models-ptdd/`). Same models, same kata, same prompt family,
same route per model — and no workflow at all. Where that RQ asks what the
models do with the method the lab recommends, this one asks what they do
without any method.

## Why the pair exists

`RQ-current-models-ptdd` finds the correctness axis **saturated**: ten of its
twelve cells sit at 1.00 (rounded), and the two below the gate are each one failed run
out of five. A saturated axis cannot rank models, and the lab currently has no
claim-office measurement of the current generation without scaffolding.

The one-shot baseline is hard on this kata. The five existing
`opus-4-7-no-thinking` runs in `RQ-tdd-quality`
(`../../questions-claude/4.1-tdd-effect-code-quality/`) score 0.20, 0.267,
0.267, 0.333, 0.333 — a kata that the same lab's workflow runs solve
completely. Whatever model differences exist should be visible here and are
invisible there.

Reading the two RQs cell by cell answers the question neither can answer alone:
**does the maintained workflow lift the weaker models to the level of the
stronger ones, or does it lift everyone equally?**

## Why this is not an arm of an existing RQ

The two RQs that already carry `baseline-oneshot-v1-cc` — `RQ-tdd-quality` and
`RQ-stability` (`../../questions-claude/5.1-workflow-stability/`) — both
**control** `model` to `opus-4-7-no-thinking`, because their factor is the
workflow. Adding a model there would convert a control into an uncontrolled
factor, which the project forbids. This RQ inverts the design: the workflow is
the control and the model is the factor.

## Why the Claude cells are measured rather than inherited

`RQ-tdd-quality` holds five `claim-office-prose` × `baseline-oneshot-v1-cc` ×
`opus-4-7-no-thinking` runs. They are **prior data, not a cell of this RQ**:
they predate the `harness_version` field entirely and are two model generations
back. They remain useful as a historical reference for the *magnitude* of the
one-shot correctness drop, quoted with the generation gap named.

## The route decision, and why it is a bundle

| Cell | Harness | Route | Workflow port |
|---|---|---|---|
| `fable-5-2-no-thinking` | Claude Code | Anthropic subscription (native OAuth) | `baseline-oneshot-v1-cc` |
| `opus-5-5-no-thinking` | Claude Code | Anthropic subscription (native OAuth) | `baseline-oneshot-v1-cc` |
| `sonnet-5-5-no-thinking` | Claude Code | Anthropic subscription (native OAuth) | `baseline-oneshot-v1-cc` |
| `sonnet-5-6-no-thinking` | Claude Code | Anthropic subscription (native OAuth) | `baseline-oneshot-v1-cc` |
| `gpt-6-1-sol-codex` | pi | OpenAI subscription (`openai-codex`) | `baseline-oneshot-v1-pi` |
| `gemini-4-argon` | pi | Requesty `vertex/gemini-4-argon@eu` | `baseline-oneshot-v1-pi` |
| `kimi-k3-sference` | pi | Requesty `sference/kimi-k3` | `baseline-oneshot-v1-pi` |
| `glm-5-3` | pi | Requesty `sference/glm-5.3` | `baseline-oneshot-v1-pi` |
| `deepseek-v4-1-flash` | pi | Requesty `sference/deepseek-v4.1-flash` | `baseline-oneshot-v1-pi` |
| `minimax-m3` | pi | Requesty `tensorx/minimax-m3` | `baseline-oneshot-v1-pi` |
| `qwen3-8` | pi | Requesty `tensorx/qwen3.8` | `baseline-oneshot-v1-pi` |
| `qwen3-8-flash-next` | pi | Requesty `tensorx/qwen3.8-flash-next` | `baseline-oneshot-v1-pi` |

The reasoning is the one `RQ-current-models-ptdd` sets out: routing every model
through Requesty is not an available alternative, and it would measure a
configuration nobody runs. `mistral-large-4` is absent for the reason given
there — pi cannot talk to Mistral's endpoint.

## Confounds (binding)

1. **Harness and port, but the smallest version of it in the lab.** Four
   cells run Claude Code, eight run pi. The one-shot workflow is a *single
   instruction file* per harness (`.claude/rules/experiment-mode.md`,
   `.pi/AGENTS.md`), not a multi-file skill with phase markers, so the port
   carries less of the result here than in any workflow RQ. It is still not
   zero: harness scaffolding, default tool surface and context handling differ.
2. **The route has a demonstrated quality effect of its own.**
   `RQ-route-effect-pi` F-1.3.6 measured one model at constant harness,
   workflow, kata and prompt across the OpenAI subscription and Requesty, and
   found a real difference (transport and reasoning volume not separated). The five
   subscription cells carry it on top of the model effect; the comparison free
   of it runs **within** the Requesty route — `gemini-4-argon` against the six
   open-weight cells.
3. **`cost_usd` is a list-price comparison value, never an invoice.** Nothing
   is billed per token on either subscription, and the Requesty cells carry the
   catalogue tariff without workspace discounts. Read `total_tokens` first.
4. **No TDD discipline columns.** The one-shot baseline has no phase chain to
   report, so `cycles_closed`, `refactor_events`, `red_batch_max` and the
   Skip-fed columns are absent by construction, not missing by accident. This
   also means the test-list boundary does not apply to this RQ at all.
5. **Claude Code version varies with the model.** `sonnet-5-6` needs Claude
   Code 2.1.354 or newer and runs on 2.1.355; the other three Claude cells ran
   on 2.1.311. A difference between `sonnet-5-6` and `sonnet-5-5` is therefore
   model plus CLI version.

## Harness status

Versions the cells ran on: **Claude Code 2.1.311** (`sonnet-5-6`: **2.1.355**,
see Confound 5), **pi 0.81.1**. Not declarable as a control (see the frontmatter
note). A future CLI bump does not invalidate these cells;
it means a later refill would have to be checked against them by hand.

`fable-5-2` is gated behind Claude Code 2.1.290 and pinned as
`claude-fable-5-2[1m]`; the catalog gap and the `[1m]` reasoning are in
`RQ-current-models-ptdd`, "The CLI gate: Fable 5.2".

## Inclusion rule per model

Unlike the workflow RQs, **there is no loop to drop out of**, so the drop
criteria of `RQ-current-models-ptdd` do not transfer. A cell that produces no
`src/cli.ts`, or a red suite, or a 0.00 external score, is a **result** here:
it is what that model does without scaffolding. No cell is removed for a weak
outcome. Only an infrastructure failure (timeout, provider refusal, routing
error) is replaced, by the usual `is_replicate()` rule.

## Isolation and the qwen3-8 gap

Runs from 2026-12-23 on (five `deepseek-v4-1-flash`, two `minimax-m3`, one
`qwen3-8-flash-next`, all `sonnet-5-6`) ran in the per-run isolation and carry
`metrics.json.isolation`. All others predate it and were audited from their
transcripts afterwards; see the top-level README, "Runs from before the
isolation". Runs that had read the acceptance suite are not in the pool.

`qwen3-8` stays at four replicates. Its refill on 2026-12-23 ended as
`empty-run`: Requesty answered 404 for `tensorx/qwen3.8`, and its catalogue
lists no other route to the model. A different provider would be a different
route and therefore its own cell.

## Hypotheses

- **H1 (the one-shot axis separates what PTDD saturates)**: Correctness
  (external) spreads by more than 0.2 between the cells, where the same models
  are all at or near 1.00 under `exact-ptdd-v1-*`.
- **H2 (the workflow lifts the weak more than the strong)**: the gap between
  the best and worst cell is larger here than in `RQ-current-models-ptdd`. If
  it is, the maintained workflow is doing more for the weaker models than for
  the stronger ones, and the near-tie at the top of the PTDD field is an
  artifact of the method rather than of the models.
- **H3 (quality without a workflow is a different regime)**: `cognitive_max`
  lands far above the 2.2–3.0 band the frontier models produce under
  `exact-ptdd-v1-cc`. The opus-4-7 one-shot runs sit at 8–18 against 2.4 for
  opus-5-5 under the workflow.
- **H4 (the suite is an afterthought in every cell)**: `tests_total` stays
  below 20 and Mutation Score below the 0.70–0.98 band of the PTDD cells in
  every cell — i.e. a property of the no-workflow baseline, not of a model.
- **H5 (qwen3-8 gets a fair test here)**: its failure in
  `RQ-current-models-ptdd` was a test-list failure — it wrote the list and
  treated the turn as finished. A one-shot run has no test list, so that
  failure mode cannot occur. Whether the model can produce this kata at all is
  currently unknown.
