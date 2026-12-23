# RQ-spark-vs-sol — Findings

/ GPT-5.3 Codex Spark vs. GPT-5.6 Sol on the two native Sol workflows,
sphinx-score-example-mapping, OpenAI subscription route, n=5 per Sol cell and n=4 per Spark cell.

## Overview

Primary outcome is Correctness (external) — the 16-scenario acceptance suite the
agent never sees. Everything below it is gated on that result.

| Metric | Direction | Sol / inline | Sol / subagent | Spark / inline | Spark / subagent |
|---|---|---:|---:|---:|---:|
| **Correctness (external)** | higher = better | **0.99** 🏆 | 0.96 | 0.77 | 0.80 |
| Correctness (internal) | higher = better | **100 %** 🏆 | **100 %** 🏆 | **100 %** 🏆 | **100 %** 🏆 |
| completed_within_budget | higher = better | **100 %** 🏆 | **100 %** 🏆 | **100 %** 🏆 | **100 %** 🏆 |
| `cognitive_max` (cognitive) | lower = better | 1.8 | **1.6** 🏆 | 3.5 | 3.75 |
| `cognitive_max` (mccabe) | lower = better | 2.8 | **2.6** 🏆 | 4.25 | 4.25 |
| `longest_function` | lower = better | **13.2** 🏆 | 16.2 | 22.5 | 19.25 |
| `avg_loc_per_function` | lower = better | **13.2** 🏆 | 15.9 | 18.0 | 16.9 |
| Smell Total | lower = better | **0** 🏆 | **0** 🏆 | 1.25 | 0 |
| Code Mass (APP) | — | 129.2 | 136.0 | 157.0 | 154.5 |
| `predictions_correct_rate` | higher = better | **100 %** 🏆 | **100 %** 🏆 | 79.3 % | 75.0 % |
| duration_seconds | lower = better | 440 | 946 | 312 | 654 |
| total_tokens | lower = better | **1.6 M** 🏆 | 2.5 M | 4.3 M | 7.1 M |

**Correctness-gating applies to every quality and cost row.** No Spark cell reaches
`verification_pct = 1.0`, so no Spark cell is eligible for a 🏆 on complexity, mass,
duration or tokens — even where its raw number is lower. Spark/inline is the fastest
cell in the field at 312 s, and that is precisely the artifact the rule guards against:
it is fast because it ships a smaller, wrong rule set. The same holds for its
`legacy_cycle_count` mean of 9.5, which includes one run that stopped after 3 cycles.

`duration_seconds` therefore carries **no** trophy: the fastest cell in the row is
Spark/inline, which gating excludes, and the fastest eligible cell (Sol/inline, 440 s)
is not the row's best value. Gating narrows a field of competitors; it never moves a
trophy onto a worse number. `total_tokens` does keep its trophy — there Sol/inline is
both eligible and the row's lowest value.

Code Mass (APP) carries no trophy at all — see the metric blind spot noted in RQ-1.14:
APP has no notion of nesting and rewards a single long function.

`cost_usd` is deliberately absent. Both models bill against the flat-rate subscription
and are wired without per-token prices, so the field is a constant 0 for all four cells;
a row of zeros would read as a tie rather than as an unmeasured quantity.

---

## F-1.4.1 — Spark does not hold Correctness on this kata

Spark loses Correctness (external) against Sol on both workflows, by a margin far
outside the replicate spread. Internal tests stay green in 18/18 runs, so the gap is
invisible from inside the run — it only surfaces against the external suite.

| cell | n | Correctness (external) mean | min | max | σ |
|---|---:|---:|---:|---:|---:|
| Sol / inline | 5 | **0.99** 🏆 | 0.94 | 1.00 | 0.03 |
| Sol / subagent | 5 | 0.96 | 0.94 | 1.00 | 0.03 |
| Spark / subagent | 4 | 0.80 | 0.69 | 0.94 | 0.13 |
| Spark / inline | 4 | 0.77 | 0.69 | 0.81 | 0.06 |

*higher = better*

The gap between the model groups (0.96–0.99 vs. 0.77–0.80) is roughly 5σ of the Sol
cells and is not explained by the workflow axis: both Spark cells sit below both Sol
cells. This answers H1 and rules out H3.

The failures are systematic rather than random. Across the eight Spark runs the same
scenarios recur: `15-two-sphinxes-broad-army` (7 runs), `04-below-three-types` and
`09-undead-warrior-below` (5 runs each), `02-lone-sphinx`, `11-two-sphinxes-alone` and
`14-three-sphinxes` (3 each). Sol fails at most one scenario per run and never the same
one repeatedly.

The mechanism is a rule error, not a crash. On `15-two-sphinxes-broad-army` a failing
Spark build returns `{"score":10}` against an expected `{"score":14}` — the CLI runs,
parses input and emits well-formed output. `cli_built` is true and `tests_passing` is
true in all eight runs. Spark converges on a self-consistent but wrong reading of the
scoring rule and then writes tests that confirm it.

That is a property of this kata worth naming: sphinx-score is an ambiguity probe. Its
card text ("2 per type beyond three, else 1") is deliberately underdetermined, and the
example-mapping prompt resolves it only through examples. Sol resolves the ambiguity
correctly, Spark does not.

---

## F-1.4.2 — Spark pays in code quality on every structural metric

Where Correctness already separates the models, code quality separates them again in
the same direction. Spark produces roughly twice the `cognitive_max` and longest functions
about 40 % longer.

| cell | n | cognitive_max | mccabe_max | `longest_function` | Smell Total |
|---|---:|---:|---:|---:|---:|
| Sol / subagent | 5 | **1.6** 🏆 | **2.6** 🏆 | 16.2 | **0** 🏆 |
| Sol / inline | 5 | 1.8 | 2.8 | **13.2** 🏆 | **0** 🏆 |
| Spark / inline | 4 | 3.5 | 4.25 | 22.5 | 1.25 |
| Spark / subagent | 4 | 3.75 | 4.25 | 19.25 | 0 |

*lower = better; gated on Correctness (external) = 1.0, which no Spark cell reaches*

Sol's Smell Total is 0 in all ten of its runs (σ = 0), and Spark's is 0 in seven of
eight; the inline mean of 1.25 comes from a single run with 5 smells, so Smell Total does
not separate the models. The `longest_function` gap (13.2–16.2 vs.
19.25–22.5) says Spark extracts less: it writes one long function where Sol writes
several short ones.

Two caveats on reading the size of this effect. Spark's variance is large — cognitive_max
σ is 1.91 and 2.99 against Sol's 0.45 and 1.14 — so individual Spark runs do reach
Sol-like values (min 1 in the subagent cell). And the quality numbers are measured on
code that is partly wrong: a build that implements a smaller rule set has less to be
complex about, which if anything understates the gap.

This answers H2 in combination with F-1.4.1: Spark loses on both axes, not just one.

---

## F-1.4.3 — Prediction discipline degrades on Spark, and the marker count is unreliable

Sol predicts the outcome of its own red phase correctly in 144 of 144 pooled
predictions across both workflows. Spark reaches 79.3 % inline and 75.0 %
with the subagent.

| cell | n | correct | total | rate |
|---|---:|---:|---:|---:|
| Sol / inline | 5 | 68 | 68 | **100 %** 🏆 |
| Sol / subagent | 5 | 76 | 76 | **100 %** 🏆 |
| Spark / inline | 4 | 46 | 58 | 79.3 % |
| Spark / subagent | 4 | 45 | 60 | 75.0 % |

*higher = better*

A perfect 100 % across 144 predictions is itself worth flagging: it means Sol never
once mispredicted whether a new test would fail to compile or fail at runtime. Spark
misses between one prediction in five and one in four.

**`predictions_total` must not be compared across the two models here.** Spark's
predictions per run range far more widely than Sol's, and do not scale with the cycle count
the way they do within Sol. Whether Spark emits
prediction lines at a different rate per cycle, or the pi parser picks them up
inconsistently on this route, is unresolved. The rate is comparable because it is a
ratio within each model; the absolute count is not.

---

## F-1.4.4 — The workflow axis is real but smaller than the model axis

H4 asked whether inline-vs-subagent separates the cells more than Spark-vs-Sol does.
It does not, but it is not negligible either, and it points the opposite way for the
two models.

| axis | contrast | Correctness (external) | duration_seconds |
|---|---|---:|---:|
| model (within inline) | Sol → Spark | 0.99 → 0.77 | 440 → 312 |
| model (within subagent) | Sol → Spark | 0.96 → 0.80 | 946 → 654 |
| workflow (within Sol) | inline → subagent | 0.99 → 0.96 | 440 → 946 |
| workflow (within Spark) | inline → subagent | 0.77 → 0.80 | 312 → 654 |

On Correctness the model axis moves the number by 0.16–0.22, the workflow axis by
0.03 in either direction — model dominates by a factor of five or more. H4 is rejected for
Correctness.

On cost the workflow axis dominates instead: isolating the refactor into a subagent
roughly doubles wall-clock for both models (440 → 946 s on Sol, 312 → 654 s on Spark)
without buying Correctness on Sol, where it costs 0.03. The subagent variant does
appear to help Spark (0.77 → 0.80), but the Spark/subagent cell has σ = 0.13 against a
0.03 difference, so this is not separable from noise at n=4.

The practical reading for the subscription route is unchanged from RQ-1.16: on Sol,
`exact-sol-v1-pi` is the better default — same Correctness, half the wall-clock, a
third fewer tokens.

---

## Caveats

**The Spark cells hold four replicates, one below `min_replicates`.** Two Spark runs that
read solutions of other runs are not part of the data, and they cannot be replaced: on
2026-12-23 the backend refused `gpt-5.3-codex-spark` for ChatGPT accounts. All remaining runs predate the per-run
isolation and were only audited afterwards; see README, "Runs from before the isolation".

**Single kata.** All 18 runs are `sphinx-score-example-mapping`. sphinx-score is an
ambiguity probe, and F-1.4.1 traces Spark's loss specifically to mis-resolving that
ambiguity. Whether Spark trails Sol on a kata with unambiguous rules is untested and
must not be inferred from this RQ. This is the single most important open question
against these findings.

**Phase timings and context utilization are not measured on the codex route.**
`avg_cycle_seconds`, `avg_red_seconds`, `avg_green_seconds`, `avg_refactor_seconds`
and `context_utilization_pct` return 0 in every run of both models despite millions of
tokens. Parser gap, not a measurement — excluded from `outcomes:` for that reason.

**Spark's token variance is extreme.** σ ≈ 3.2 M and 3.8 M against means of 4.3 M and
7.1 M; individual runs range from 877 k to 11.8 M. Any per-run token budgeting on this
model has to plan against the maximum, not the mean.

**Spark was newly wired for this RQ** (2026-08-17, `pi-config/agent/models.json` and
`run-batch.sh`). Routing is verified — transcript entries name `gpt-5.3-codex-spark`
and a deliberately invalid id is rejected by the backend — so there is no silent
fallback to another model. No long-run history exists on this id yet.

**Both cells run with reasoning on**, as declared by the `openai-codex` provider entry.
This RQ does not vary reasoning; see RQ-route-effect-pi (1.3) for that axis.
