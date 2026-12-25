# Workflow Recommendation per Model

Guardrail for workflow development: **there is no universally best workflow.** The
quality of a workflow depends on the model used — on the architecture axis (subagents-v1/single-context-v1/hybrid-v1),
subagents-v1 and hybrid-v1 swap places depending on the model. Anyone optimising a workflow must name the target model;
an improvement on opus-4-7 is not automatically one on opus-4-6.

Full finding (table, samples, mechanism):
`research/questions/3.1-workflow-model-interaction/findings.md` (RQ-workflow-model, F-workflow-model.1/F-workflow-model.2).

## One maintained version: PTDD v1.3

**PTDD v1.3 is the default for all models and harnesses.** The lab does not maintain
different versions of the method for different models. What varies by model or goal is the
profile: shared context (default) or isolated Refactor.

| Harness | Shared context (default) | Isolated Refactor |
|---|---|---|
| Claude Code | `exact-ptdd-v1.3-verification-split-checked-prediction-cc` | `exact-ptdd-v1.3-verification-split-checked-prediction-refactor-subagent-cc` |
| pi | `exact-ptdd-v1.3-verification-split-checked-prediction-pi` | `exact-ptdd-v1.3-verification-split-checked-prediction-refactor-subagent-pi` |

v1.3 changes one thing against v1.2: the agent states its prediction on the command that
runs the tests (`TDD_PREDICT="fail: expected 115, received 0"`) instead of grading itself
in a text block that Claude models from 5.5 on mostly leave out.

**Evidence boundary:** v1.3 was compared with v1.2 only on Opus 5.6 with Claude Code,
shared context, Claim Office, TypeScript, five runs each: no worse in Correctness, safety
net, code quality or cost ([RQ-ptdd-checked-prediction](1.28-ptdd-checked-prediction/findings.md)).
On every other model, on pi, and in the isolated profile, the change to v1.3 is a
maintenance decision, not a measured result. All numbers below that name v1 or v1.2
were measured on those versions.

## Claim Office on PTDD v1.2 — GPT-6.1/6.2 Sol, GPT-6.3 Astra and Opus 5.5/5.6

**Use shared context by default on all five model–harness pairs.** All 52 runs
pass both suites. For this TypeScript task with Example Mapping, choose by goal:

| Goal | Shared-context choice | Evidence per run |
|---|---|---|
| Lowest API list price | GPT-6.2 Sol on pi | $0.91, 16.8 min, Mutation Score 91.9% (9.0 survivors / 109.6 mutants) |
| Highest observed Mutation Score | Opus 5.6 on Claude Code, thinking disabled | 96.6% (4.0 survivors / 116.6 mutants), $8.65, 18.3 min |
| Lowest Code Mass (APP) | GPT-6.1 Sol on pi | 514.8, $1.55, 26.3 min; historical control |

GPT-6.3 Astra on pi does not justify its price premium over Sol 6.2 on these
outcomes. Its isolated profile reduces Code Mass (APP), but three of five
implementations cannot be mutation-tested under the CLI exclusion. On Opus 5.6,
isolation reduces `cognitive_max` and `mccabe_max` but increases Production LoC
by 49% and list price by a factor of 2.83. Across all five pairs, isolation takes
1.86–2.17 times as long. These are small samples on one kata, not a general
model ranking. Shared Sol 6.1 and Opus 5.5 lack isolation metadata.

Sources: [RQ-models-ptdd-v12](../questions-cross/1.15-models-ptdd-v12/findings.md)
and [RQ-ptdd-v12-refactor](1.27-ptdd-v12-refactor/findings.md).

## Recommendation opus-4-6 / opus-4-7 (Correctness (external) on novel kata, `claim-office-example-mapping`)

| Model | recommended workflow | verification_pct (n) | Rationale |
|---|---|---:|---|
| opus-4-7-no-thinking | **exact-hybrid-v1-cc** | 1.00 (5) | handles orchestration delegation in the shared context |
| opus-4-6-portkey-no-thinking | **exact-subagents-v1-cc** | 0.93 (5) | benefits from the explicit subagent prompt per phase |
| (model-independent fallback) | exact-single-context-v1-cc | 0.97 (9) / 0.87 (5) | least model-sensitive, no peak value |

## Recommendation native Opus — `opus-5-no-thinking`, `opus-5-5-no-thinking`

**`exact-ptdd-v1.3-verification-split-checked-prediction-cc` is the universal EXACT Coding default on
native Opus.** It replaces `exact-hybrid-v2-testlist-fix-cc` as the maintained and exported line. The
hybrid line remains a reproducible research and decomposition reference, but is no longer
recommended as a product profile because of its substantially higher context, token and
runtime demands.

| Goal | recommended workflow | Evidence | Rationale |
|---|---|---|---|
| Correctness and price/performance | **`exact-ptdd-v1.3-verification-split-checked-prediction-cc`** | RQ-test-list-dimensions-opus-native; RQ-test-list-dimensions-replication (v1); RQ-ptdd-verification-split (v1.2); RQ-ptdd-checked-prediction | v1 carries the correctness floor at n=10 on Claim Office (Correctness (external) 0.993, 9/10 perfect runs, minimum 0.933); the validation split is non-inferior to it on Opus 5.5 at n=5, and v1.3 to v1.2 on Opus 5.6 at n=5 |
| Historical decomposition reference | `exact-hybrid-v2-testlist-fix-cc` | RQ-current-ptdd-vs-exact-opus-native | smaller typical functions, but substantially more runtime and tokens; superseded, no active product recommendation |

### Why the validation split is part of the default

v1.2, whose split v1.3 keeps, changes one thing against its parent `exact-ptdd-v1-cc`: the test list
separates **driving tests**, which must fail first and drive the next
production change, from a trailing **`validation` group** of tests expected
to pass once their parts exist — mostly the cross-dimension combinations from
the independent-dimensions cross-check. Driving tests are re-examined before
activation and may still move into the group; validation tests are activated
only after every driving test is green, each predicted to pass.

The reason is method, not a metric gain. In v1 those combination tests pass on
activation in the middle of the driving sequence, which reads as a skipped Red
and spends a cycle on a test that cannot fail for the right reason. With the
split, every Red in the driving part is meaningful and the combinations still
end up in the suite as a safety net.

RQ-ptdd-verification-split (n=5 per cell, Claim Office, TypeScript) shows the
split is non-inferior on both platforms: Correctness (external) 1.00 in every
cell, the split fires in every run, and no validation test ever turns red, so
the agent's judgement of which tests pass is reliable. The safety net holds on
Opus 5.5 (Mutation Score 0.938 → 0.920, inside spread) and improves on Sol. The
price on Opus 5.5 is ~15 % more time, tokens and list price.

The rise of `tdd_discipline` (0.63 → 0.93) is **not** a discipline gain: the
treatment's scored window ends at the first validation test (F-1.26.3).

**Evidence boundary:** the split is measured on Opus 5.5, not on Opus 5, and on
TypeScript only. The Opus 5 and Java/Python evidence in this section belongs to
the parent v1, which the split leaves unchanged everywhere except the test-list
order and the validation part.

### Why the recommendation extends to Opus 5.5 — and on what

The two models do **not** rest on the same evidence, and the difference matters
when quoting this section.

| | Opus 5 | Opus 5.5 |
|---|---|---|
| Evidence | RQ-test-list-dimensions-opus-native; RQ-test-list-dimensions-replication | RQ-opus55-current-workflow |
| Carried by | the correctness floor at n=10 | code quality and Mutation Score at n=5 |
| Katas | Claim Office, Game of Life, Sphinx Score | Claim Office only |
| Stacks | TypeScript, Java, Python | TypeScript only |

On Opus 5.5 the correctness argument is unavailable: Correctness (external) is
saturated at 1.00 in RQ-opus55-current-workflow for both `exact-ptdd-v1-cc` and
the minimal inline-TDD comparison arm. The recommendation there rests on three
other results:

- **The workflow gap is larger on Opus 5.5 than on Opus 5.** Against the inline
  instruction, `exact-ptdd-v1-cc` lowers `cognitive_max` by 68 % (Opus 5: 42 %)
  and `unit_size_avg` by 36 % (Opus 5: 30 %), and raises Mutation Score by +0.18
  where it moves +0.01 on Opus 5.
- **Unscaffolded, Opus 5.5 is a regression against Opus 5** — worse on
  `cognitive_max` and `mccabe_max` and 0.20 lower on Mutation Score, at full
  correctness. The newer model does not need less structural guidance on this
  kata; it needs at least as much.
- Under the workflow the spread collapses: `cognitive_max` and `mccabe_max` vary
  by σ = 0.55 in the default arm and σ = 0 in the isolated-refactor arm, against
  σ = 2.07 and 1.52 for the inline instruction.

**Do not transfer this to Java or Python without measuring.** The Opus 5
recommendation spans three stacks; the Opus 5.5 extension spans one, and
RQ-exact-coding-python already showed that the method's benefit is narrower on
Python than Java suggested.

### Shared context or isolated Refactor subagent

Both profiles ship side by side in the consumer export
(`exact-coding` and `exact-coding-isolated-refactor`, all five harness ports),
so this is a selection rule rather than a ranking. On Claim Office / TypeScript,
CLI 2.1.280, n=5 per cell (RQ-opus55-current-workflow):

| | `exact-ptdd-v1-cc` | `exact-ptdd-v1.1-refactor-subagent-cc` |
|---|---|---|
| Correctness (external), Opus 5.5 | 1.00 | 0.96 |
| Correctness (external), Opus 5 | 1.00 | 0.79 |
| Mutation Score, Opus 5.5 | 0.94 ± 0.05 | 0.95 ± 0.03 |
| `unit_size_avg`, Opus 5.5 | 4.81 ± 0.62 | 4.46 ± 0.40 |
| `duration_seconds`, Opus 5.5 | 922 ± 80 | 2664 ± 433 |
| `cost_usd`, Opus 5.5 | $9.79 ± 0.49 | $28.34 ± 3.30 |

**The shared-context profile stays the default**, on both models. The
comparison above is between the parent v1 and its isolated-refactor branch
v1.1. For the exported combination with the v1.2 validation split, see
[RQ-ptdd-v12-refactor](1.27-ptdd-v12-refactor/findings.md). In the v1 comparison, every quality
difference above sits inside the standard deviations, while wall-clock and
list-price cost both rise by a factor of 2.9. Isolation is not a correctness
upgrade on this kata either: on Opus 5.5 one of five runs ends at 0.80, and on
Opus 5 the isolated arm hits the two-hour budget in 2 of 5 runs (F-2.4.7).

Take `exact-ptdd-v1.3-verification-split-checked-prediction-refactor-subagent-cc` when the fresh-eyes property is
what is actually wanted: a long session whose cycle history has grown noisy, or
a judgement that should be made without the memory of how the code got there.

**For workflow development against Opus 5.5, measure the refactor step on the
phase chain.** `refactorings_applied` is text-derived, and in the shared-context
arm Opus 5.5 does not write the text, so that reading is unusable there. The
phase chain's `refactor_events` reads the test framework's event stream and is
populated in both arms: 16.6 ± 2.4 shared-context against 30.6 ± 9.7 isolated
(F-2.4.5). Neither profile is needed just to make the step observable.

### Operational notes for Opus 5.5

- **Claude Code ≥ 2.1.280 is mandatory.** 2.1.267 rejects `claude-opus-5-5` with
  a hard 400 (*"version 2.1.280 or newer is required"*). Earlier CLIs also lack
  the model in their catalog, which caps auto-compact at 200k on a 1M-context
  model — a silent context confound, not just a warning.
- **Cost comparisons against Opus 5 are decided by the tariff, not by the model.**
  Opus 5.5 prices cache reads at 0.05× base input ($0.20/MTok) against Opus 5's
  0.1× ($0.50). Under this workflow Opus 5.5 spends 8 % *more* tokens and still
  costs 42 % less (F-2.4.4). Read `total_tokens` before `cost_usd`.
- **The text-derived TDD markers do not measure on Opus 5.5; the phase chain
  does.** In the shared-context arm Opus 5.5 emits 7–14 text blocks against
  134–145 thinking blocks, where Opus 5 emits 102–126 text blocks and no
  thinking at all; thinking content is encrypted in the transcript. Gate on the
  phase-chain columns (`red_batch_max`, `tdd_discipline_step`,
  `refactor_events`), correctness and code quality, not on
  `refactorings_applied`, `predictions_*` or `cycle_count` (F-2.4.5).

`exact-ptdd-v1-cc` is the canonical product name for the content measured as
`exact-sol-v1.6-test-list-dimensions-cc`. The rename changes no
methodology: single-context Predictive TDD, compilation and runtime predictions, Four Rules,
domain boundary trial, narrow undo and the independent dimension cross-check of the test list
all remain.

The n=10 replication corrects the early cost interpretation: the large mean advantage
of v1.6 over v1.5 on Opus was carried by long v1.5 outliers. The medians of
tokens and list price are practically equal. The promotion therefore rests primarily on the
correctness floor, not on a claimed intrinsic cost advantage within the
PTDD line. Compared to the earlier hybrid default, however, PTDD remains substantially leaner.

## Recommendation GPT-5.6 SOL on pi (OpenAI subscription route)

**`exact-ptdd-v1.3-verification-split-checked-prediction-pi` is the universal EXACT Coding default on GPT-5.6 SOL/pi.**
It is `exact-ptdd-v1-pi` — the canonical product name for the
content measured as `exact-sol-v1.6-test-list-dimensions-pi` — plus the
driving/validation split of the test list (v1.2, described in the native-Opus
section) and the prediction on the test command (v1.3).

| Use | recommended workflow | Evidence | Rationale |
|---|---|---|---|
| Large or novel specifications | **`exact-ptdd-v1.3-verification-split-checked-prediction-pi`** | RQ-test-list-dimensions-sol-pi; RQ-test-list-dimensions-multikata-sol-pi; RQ-test-list-dimensions-replication (v1); RQ-ptdd-verification-split (v1.2) | v1 carries full correctness on Claim Office at n=10; the split is non-inferior to it at n=5, kills more mutants (6.6 against 11.7 survivors) and runs 25 % faster; the same maintained contract as the Opus port |

**Evidence boundary:** the split is measured on GPT-6.1 Sol/pi, not on GPT-5.6
SOL. The GPT-5.6 evidence belongs to v1. v1.3 was not compared with v1.2 on any GPT model.
| Small/training-familiar katas with no need for the full method | `baseline-inline-tdd-v1-pi` | RQ-1.16 | cheap comparison floor, but not a second EXACT Coding product workflow |

PTDD v1.5 remains a reproducible research reference: on SOL/pi it reaches the same
correctness and is cheaper on Claim Office in duration and median tokens. The difference
does not, however, justify a second maintained and exported product line. The choice of PTDD v1
is therefore explicitly a maintenance decision under an empirically manageable SOL premium,
not a claim that v1.6 wins every efficiency metric on every model.

The universal contract contains the independent dimension cross-check of the test list. On
SOL it shows no additional correctness gain across Claim Office, Game of Life and Sphinx
Score; on Opus it improves the observed correctness floor. A single
workflow therefore keeps the more robust cross-check on all ports.

## Consequence for further development

- New productive Predictive TDD variants branch off `exact-ptdd-v1.3-verification-split-checked-prediction-pi` or the matching harness port and receive versioned names (`exact-ptdd-v2-*`, then further major or branch versions). Historical `exact-sol-*` names remain solely for reproduction and RQ assignment.
- Workflow optimisations measured on opus-4-7 (the entire v6.5 reduction chain under
  `research/workflow-dev/2.*`/`3.*`) apply **only to opus-4-7** until they have been replicated
  cross-model.
- The lab maintains one PTDD version for all models. A variant that only helps one model stays a
  research branch; it does not become a second maintained line.
- Before any "this workflow is better" claim: on which model? Cross-model replication is
  mandatory before a recommendation is stated as model-independent.
- **And on which target metric?** On opus-5, quality, price/performance and duration/performance
  diverge; a recommendation without a named optimisation goal is incomplete.
- The ranking itself is not model-invariant: on Sol, structureless inline-tdd-v1 beat every
  architecture (`RQ-architecture-axis-sol-pi` F-1.6), on opus-5 the ordering holds
  (`RQ-architecture-axis-opus5` F-1.1).
