# TODOs and Ideas - In-Box

* Move `slides/` (My Coding Zone live stream, including the codecentric Slidev theme)
  out of this repo to a better place (2026-12-29).

* RQ-ptdd-v12-refactor: validate a mutation policy for TypeScript implementations housed entirely in `src/cli.ts`. Recheck all five Astra isolated runs and matched controls under the same policy; only two isolated runs are measurable under the adapter exclusion.
* RQ-models-ptdd-v12: detect Vitest reporter overrides on targeted Red checks (Sol 6.2, `2026-12-23_14-51-28`). Verify the chain captures the failing check before treating zero closed cycles as a workflow result.

 * Optimize: Alternative Refactor-Techniques: based on Deterministic Refactorings

* TDD-Micro-Cycle, assertion-first

* Metric gap readability (from RQ-architecture-axis-sol-pi, F-1.11):
  none of the current metrics separates readable from unreadable code.
  3 of 10 cells have Smell Total 0.0 on code manually rated as bad.
  - Decomposition: covered by avg_loc_per_function, ok
  - Declarative instead of imperative: measurable, but unmeasured — ratio of for/while
    to map/filter/reduce/some/flatMap. A simple AST counter in analyze-run.sh
    is enough; eslint-plugin-unicorn would be overkill (no-for-loop does not hit for...of at all,
    plus image rebuild + reanalysis of all existing runs).
    Caution: once it is a metric, it is gameable via the workflow prompt (README "Compliance metrics"),
    and "a reduce chain is better than a clear loop" is debatable on the merits.

* Probably drop the RQ `closed:` field altogether, and with it the results site's
  closed banner on the RQ page (2026-10-15, while mapping the RQ index, which
  shows no closed badge).

* EXACT Coding distribution: current state, release tags missing for the book,
  cross-harness options (APM, rulesync, Vercel skills, pi packages).
  See [exact-coding-distribution-research.md](exact-coding-distribution-research.md) (2026-11-01).

* The Python detector for function lengths closes a function at a nested `def`, as the old
  TypeScript brace counter did; check it.

## Use Architecture Concepts

* Quality Attributes
* Diagramms
* Design Styles
* Arch. Pattterns

## Metrics

* Build a smell-detection agent with knowledge from books, maybe use JEV-like
* research from science papers about TDD Studies
* Typing Strength
* Interdeps

## Skills/Workflows to investigate
  - End-refactor: prevent metric gaming when resolving `no-magic-numbers`. Replacing
    `toFixed(2)` with `TWO_DECIMAL_PLACES` only moves the literal into a name;
    it does not explain why that precision is required. Before introducing a
    constant, identify the rule it represents and name the purpose (e.g.
    `PLAIN_NUMBER_PRECISION` versus `USD_PRECISION`), or keep a clear literal
    when no shared rule exists. Do not treat a lower smell count as evidence of
    better design if the new abstraction adds noise or couples unrelated rules.
  - nWave — Outside-In through the driving port; refactor position unresolved
    (the canon reads RED → GREEN → COMMIT). Expensive to dock: DELIVER needs the
    artifact chain from the preceding waves.
  - TDD-MCP (Chris Lucian) — https://github.com/ChrisLucian-HunterIndustries/TDD-MCP
    Enforces TDD mechanically instead of by prompt: the MCP server is the only write
    path for code (built-in Edit/Write denied), state machine plan → red → green →
    refactor. `plan_tests` requires a test list with name/arrange/act/assert; red
    advances only with exactly one failing test; tests locked in green; branch-coverage
    gate on changed lines removes speculative code; commit per step; no comments.
    Supports pytest + vitest. Candidate workflow: feed the EXACT test list (from
    Example Mapping) into `plan_tests`, use the server as the enforcement layer.
    Open: no human checkpoint on the plan (autonomy levels), does not force
    triangulation (hardcoding per case still passes), fit with the lab's harness.

## Merge with other science framework or take ideas from it

* https://github.com/vercel-labs/agent-eval/
* /plugin install plugin-eval@claude-code-workflows
* Harbor https://www.harborframework.com
* SlopCodeBench (SCBench) — https://github.com/SprocketLab/slop-code-bench,
  https://www.scbench.ai, paper https://arxiv.org/abs/2603.24755 (MIT)
  Multi-checkpoint tasks: the agent extends its own code as the spec grows
  (36 problems, 196 checkpoints, Python track, black-box CLI/API tests).
  Metrics: Erosion = share of CC × √SLOC mass held by functions with CC > 10;
  Verbosity = lines hit by 137 AST-grep rules or clones / LoC.
  Their finding: erosion rises in 77 % of trajectories; anti-slop and plan-first
  prompts only lower the starting point, the slope stays (~1.3 pp per checkpoint).
  Idea for us: a multi-checkpoint RQ measuring the erosion *slope* per checkpoint —
  does a TDD workflow with an enforced refactor phase flatten the curve, or only
  shift the start like a prompt does? Single-shot katas cannot answer this.
  Erosion as a plain column on current katas is not worth it: ~90 % of runs have
  no function above CC 10 (floor effect).
  Open: how to implement in the lab — staged existing kata (claim-office?) vs.
  porting SCBench problems; run-batch.sh has no follow-up turns on the same workspace yet.


* `predictions_correct` / `predictions_total` are unmeasurable on the Claude Code
  arm of the PTDD line — the agent emits `Red Phase Complete` in almost no
  assistant text block (0 of 4–13 blocks per run, 9 of 10 runs across
  `exact-ptdd-v1-cc` and `exact-ptdd-v1.2-verification-split-cc`), so
  `extract_predictions_from_text` never opens its gate. Affects
  RQ-opus55-current-workflow (2026-10-01 runs) as well as
  RQ-ptdd-verification-split F-1.26.6; pi is unaffected. Re-check target: make
  the red-phase command emit the marker in assistant text on CC, then re-run one
  `exact-ptdd-v1.2-verification-split-cc` run and confirm
  `predictions_total ~ 2 * cycles_closed`.
  Confirmed and narrowed on 2026-12-22 (CLI 2.1.355 gate run): the cause is the
  number of assistant *text* blocks, and that tracks the model generation.
  An `opus-5` run emitted 126 text blocks, 69 of them carrying the marker
  (`predictions_total` 138); the `opus-5-6` run emitted 5, none with the marker
  (0). The newer model works through tool calls and barely narrates, so the
  formal block never reaches assistant text — it still predicts, just informally
  ("Prediction: 13 todo, 0 failed, exit 0" in 4 of its 5 blocks). Measured
  `predictions_total = 0` on `exact-ptdd-v1-cc` for opus-5-5 (5 of 6 runs),
  sonnet-5-5 (3 of 5), fable-5-2 (5 of 5) and opus-5-6 (1 of 1), against 0 of 20
  for opus-5, across CLI 2.1.280 / 2.1.311 / 2.1.355 — so it is not a CLI
  regression. Consequence: every Predictive-TDD arm on a 5.5-or-newer model
  currently measures no prediction accuracy at all. Fixing the marker emission
  is therefore a precondition for any PTDD RQ on current models, not a cleanup.
  Diagnosis 2026-12-25: asking for the marker more firmly will not fix this. The
  command and `lab-only.md` already demand it verbatim. Two separate problems:
  (1) missing: 20 of 22 opus-5-5 and 7 of 21 opus-5-6 PTDD/SOL runs count 0;
  (2) not evidence of a prior prediction: 446 of the 492 predictions counted on
  opus-5-6 sit in text blocks with more than four predictions (9 of 21 runs),
  written after a whole batch of checks had run ("All ten passed as predicted",
  then ten blocks). In the run inspected (`2026-12-24_01-55-05_…-opus-5-6-no-thinking-5`)
  they cover the validation group only; its driving cycles have no block. The
  thinking blocks are empty in the transcript, so nothing can be recovered from there.
  Built 2026-12-25: `exact-ptdd-v1.3-verification-split-checked-prediction-cc` states
  the prediction on the test command (`TDD_PREDICT`), graded from the event stream as
  `checked_predictions_*` (contract: `experiments/workflows/MARKERS.md`). Smoke run
  opus-5-6 / claim-office-example-mapping: 106 of 106 suite runs carry one.
  Open: all 106 were correct, so `error`/`fail`/`pass` alone probably hits a ceiling
  and will not separate models. Since 2026-12-25 the reporters also store why a test
  failed, and `checked_values_*` grades the received value named beforehand. The smoke
  run predates that. Replayed from its transcript, 28 of 33 predicted failures name a
  value and none was found wrong, so Opus 5.6 is probably at the ceiling here too.
  Haiku 4.5 run 2026-12-25 (n=1, `verification_pct` 0.47, 39 todos left open): 20 of 27
  outcome words correct, 1 suite run without a prediction, against 106 of 106 on Opus 5.6.
  The word therefore can separate models. The value rate cannot carry a comparison alone:
  only 1 of Haiku's 10 correctly predicted failures names a received value ("cursed
  surcharge not implemented"), against 131 of 159 on Opus 5.6. How often a value is named is the signal.
  That share is its own column now (`checked_failures_named` / `_total`). Re-running a
  suite that is already red while debugging (events 15-18) is easy to predict and
  flatters the word rate.
  RQ-ptdd-checked-prediction (2026-12-25, 5 against 5 runs on opus-5-6) found v1.3
  non-inferior to v1.2 in Correctness, safety net, quality and cost.
  Decided 2026-12-25: v1.3 is the default for all models, one maintained version; pi port and
  isolated-Refactor profiles exist. Consumer snapshot: export/2026-12-25-exact-coding-ptdd-v1.3.
  Done 2026-12-26: synced v1.3 from lab commit 9f36dd802 and pushed all five EXACT-Coding distribution branches.
  Open: test and implementation change together more often in v1.3 (7.4 against 4.2
  `Both` events per run, F-1.28.4). Look at this column in the next v1.3 cell.

* Drop the `[1m]` suffix from `fable-5-2` in `MODEL_CONFIGS` (run-batch.sh).
  It was load-bearing because neither 2.1.290 nor 2.1.311 carried
  `claude-fable-5-2` in its catalog, which silently capped auto-compact at 200k
  on a 1M-context model. The 2.1.355 pin does carry it (the binary has
  `fable_5_2_prompt_bundle` and the Fable 5.2 identity prompt), so the suffix is
  droppable — but the comment there says to re-verify on the new CLI, and the
  2.1.355 bump did not do that. Needs one run with the suffix removed, checking
  that no context-window warning appears and auto-compact is not capped (2026-12-22).

## UI for Run-Filtering->Statistics
Moved to [site/docs/](../../site/docs/README.md).

## More workflows

 * Functional Domain Modelling
 * explicit pre + post steps

## Problem separation first
Prio: High

* ATDD Loop with Acceptance Test (matching Journeys, Matching John Oesterhoods Deep Modules)
* Game of Life: Problem Separation
* iTDD & more by Ralf Westphal (see his book)
* https://ralfw.de/test-first-codierung/
* Anti-Pattern: Pear-Programming / Ship in a bottle
* Integration Segregation Pattern


## Encode well know TDD workflows aka schools in rules

* TDD schools
* Nullables / Portland School of TDD
* Ted Young description of TDD
* Books: Fields, Roy Osheroove, J.B. Rainsberger,

## Further dimensions

* Pradigm-Profile: OOP vs FP, base Immutability Profile, Calisthenics
* FP-Stuff, check for immutabilitym pure functions


## Add in more Refactoring rules and Security Stuff

* https://github.com/VoltAgent/awesome-claude-code-subagents/blob/main/categories/04-quality-security/qa-expert.md
* https://github.com/anthropics/skills/tree/main/skills
* Scanner
* Research

## PBT

## Papers to CHeck out

* https://arxiv.org/html/2510.03029v1##S6


## Usability for others

Currently this is tailored very much to my setup,
e.g. Portkey + Anthropic subs,
with paths etc. -> needs to be generalized

More post-tooling (test vs. on every refactoring):

 * https://github.com/fallow-rs/fallow
 * Agents for refactoring according to different principles

 Refactorstep vs. Postprocessing Steps
   * use other metrics in refactor step


## Optmization Ideas
 * use Hooks
