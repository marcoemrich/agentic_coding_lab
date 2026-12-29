# RQ-route-effect-pi — Findings

Effect of transport route and reasoning channel on one and the same model
(GPT-5.6 Sol), at constant harness, workflow, kata and prompt style.
`game-of-life-example-mapping` × `exact-hybrid-v4.2-phase-continuation-pi`, n=5 per cell.

**The harness is pi in every cell — this is not a harness comparison.** The
`codex` in the lab ids names the pi provider `openai-codex` through which the
OpenAI subscription is reached, not the Codex CLI (a separate harness, unused
in this lab). Prose below says "subscription route"; ids keep the literal
`codex`. See the RQ README, section "Naming".

## Overview

Median per cell. Direction per column; ties get a trophy on every winning cell.

| Cell | Route | Reasoning tokens per run | Throughput (tok/s) higher = better | Duration (s) lower = better | `cognitive_max` lower = better | Smell Total lower = better | Production LoC lower = better | Correctness (external) higher = better |
|---|---|---|---:|---:|---:|---:|---:|---:|
| `gpt-5-6-sol-no-thinking` | Requesty | 449 | **3379** 🏆 | **251** 🏆 | 8.0 | 2.0 | **28** 🏆 | **100 %** 🏆 |
| `gpt-5-6-sol-reasoning` | Requesty | 859 | 2899 | 304 | 9.0 | 2.0 | **28** 🏆 | **100 %** 🏆 |
| `gpt-5-6-sol-codex-no-thinking` | OpenAI subscription | 1822 | 2074 | 614 | **4.0** 🏆 | **0.0** 🏆 | 41 | **100 %** 🏆 |
| _subscription route without reasoning_ | OpenAI subscription | 0 | _not constructible — see F-1.3.5_ | | | | | |

## F-1.3.6 — The subscription route writes structurally cleaner code; whether transport or reasoning volume causes it is open

At the same model, harness, workflow, kata and prompt, the subscription cell sits
apart from both Requesty cells on every structural metric:

| | Requesty, `reasoning: false` | Requesty, `reasoning: true` | subscription |
|---|---:|---:|---:|
| Reasoning tokens, median (range) | 449 (214–707) | 859 (368–1465) | 1822 (1238–2201) |
| `cognitive_max` | 8.0 | 9.0 | **4.0** |
| Smell Total | 2.0 | 2.0 | **0.0** |
| Production LoC | 28 | 28 | 41 |
| Cycles / Refactorings | 8 / 5 | 8 / 5 | 10 / 7 |

**The three cells differ in the amount of reasoning, not in whether it happens.**
The model reasons in all 15 runs (`usage.reasoning` in `transcript-pi.jsonl`).
`reasoning: false` on Requesty hides the thinking blocks and roughly halves the
tokens, it does not switch reasoning off. No cell of this RQ is a no-reasoning
control.

What the data supports: declaring reasoning on Requesty (median 449 → 859 tokens)
does not move any quality metric. What it does not support is ruling reasoning
out. The subscription cell reasons about twice as much as the larger Requesty
cell, and all five of its runs lie above nine of the ten Requesty runs, so route and
reasoning volume move together. Within the ten Requesty runs, more reasoning
tokens tend to go with a lower `cognitive_max` (Spearman −0.48, not
distinguishable from chance at n=10).

**Consequence**: read the difference as the effect of the *subscription cell as a
whole*. The candidates are not separated here: reasoning volume, server-side
defaults of the Responses API (sampling parameters, system-prompt handling,
tool-call semantics), or a different serving backend behind the same model name.
Separating them needs cells with matched reasoning volume across the routes.

## F-1.3.5 — No setting switches reasoning off, on either route

The two routes speak different APIs. That decides whether the reasoning is
visible in the event stream, not whether it happens:

| Route | API | `reasoning:` | thinking events per run | reasoning tokens per run |
|---|---|---|---|---|
| Requesty | `openai-completions` | `false` | 0 (all 5 runs) | 214–707 |
| Requesty | `openai-completions` | `true` | 207–1649 | 368–1465 |
| OpenAI subscription | `openai-codex-responses` | `true` | 2667–3311 (all 5 runs) | 1238–2201 |

`--thinking off` sets pi's thinking *level*; on the Responses API the lowest level
still reasons. Declaring `reasoning: false` in `models.json` makes pi omit the
parameter on Requesty, and the model then reasons at the endpoint's own default
without returning the text. On the subscription route the declaration is not
honoured at all: a run with a verified `reasoning: false` profile, verified
`PI_CONFIG_DIR` and verified API produced 2882 thinking events, the same volume as
the standard runs. A cell without reasoning is therefore unattainable on both
routes.

Count reasoning by tokens, not by thinking events: an empty event stream reads
like "no reasoning" and is not.

## F-1.3.1 — Requesty delivers 1.63× the throughput, mostly a transport effect

Median 3379 vs 2074 tokens/second between the two `-no-thinking` cells. Stable
across replicates and unchanged across two batches roughly ten hours apart
(Requesty 3448/3427, subscription 2035/2123), so upstream load is not the driver. Cache
behaviour explains part of it (93–94 % hits vs 83 %).

Reasoning volume accounts for part of the gap at most. On Requesty, about twice the
reasoning tokens (449 → 859) cost 14 % throughput (3379 → 2899 tok/s). The
subscription cell reasons about twice as much again and sits at 2074, a further
28 % lower. Reasoning tokens are a fraction of a percent of all tokens in every
cell, which points to transport as the larger part, but no cell isolates it.

**Replicated on a second kata.** On `sphinx-score-example-mapping` (n=3 per
route) the gap is 3432 vs 2388 tok/s — 1.44×, the same order as the 1.63× here.
Requesty's absolute throughput is nearly identical across both katas (3379 /
3432), the subscription route's a little higher on sphinx (2074 / 2388). This is the most robust
finding of the RQ: it holds across katas, across replicates, across time of day,
and it holds against both Requesty cells.

## F-1.3.2 — The subscription cell produces the structurally cleaner artefact — on game-of-life

`cognitive_max` halves against both Requesty cells (4.0 vs 8.0/9.0), Smell Total
drops to zero (vs 2.0/2.0), `smell_complexity` is 0 in all 5 subscription-route runs.

Variance is part of the finding: Requesty's `cognitive_max` spans 4–17 (σ=5.6)
in both Requesty cells, subscription 3–7 (σ=1.5). The subscription cell is
both better and markedly more predictable. Attribution: route or reasoning volume,
not separated (F-1.3.6).

**This does not generalise across katas.** A replication on
`sphinx-score-example-mapping` (n=3 per route, same workflow, default profile)
holds only half of it:

| | game-of-life | sphinx-score |
|---|---|---|
| `cognitive_max` (Req / subscription) | 8.0 / **4.0** | 2.0 / 2.0 — no difference |
| Smell Total (Req / subscription) | 2.0 / **0.0** | 3.0 / **0.0** |
| Production LoC (Req / subscription) | 28 / 41 | 49 / **36** |

The smell advantage replicates. The complexity advantage does not: on
sphinx-score both routes sit at 2.0, essentially at the floor — that kata does
not generate enough structural complexity to discriminate. The metric needs a
kata that produces complexity before it can show a route difference.

The LoC relation even **inverts**: the subscription route writes more code than Requesty on
game-of-life (41 vs 28) and less on sphinx-score (36 vs 49). An earlier reading
of this finding — "the subscription route buys structure with volume" — is therefore not
supported; the volume relation is kata-dependent, not a property of the route.

Scope: the structural advantage is established for smells across two katas, and
for `cognitive_max` only where the kata generates complexity.

## F-1.3.3 — More TDD cycles and refactorings in the subscription cell

Median 10 vs 8 cycles and 7 vs 5 refactorings against both Requesty cells, which
are identical to each other on both counts. In the first eight runs the
separation was absolute; the fifth replicate broke that and the ranges now
overlap (cycles 8–9 vs 8–11, refactorings 3–6 vs 5–9), so only the medians
separate. Weakest of the findings, and like F-1.3.6 it does not separate the route
from the reasoning volume.

## F-1.3.4 — Correctness is invariant across every cell

All 17 runs pass: `tests_passing` true and `verification_pct` 1.0 everywhere,
including both feasibility smokes, `completed_within_budget` 100 %. Neither route
nor reasoning volume affects whether the task gets solved — they affect speed, work
volume and code structure.

`tests_total` tracks `cycle_count` (9.8 subscription vs 8.4 Requesty mean), i.e. the
subscription cell also writes more tests. Whether those tests are worth their count is
not answered here; `mutation_score` is not among this RQ's outcomes.

The sphinx-score replication tests this against a kata where external
verification is **not** saturated by construction: `sphinx-score` is built
around ambiguity (does a Sphinx count itself as a type? do three Undead-Warrior
variants count as one type or three?), so `verification_pct` had room to
separate. It did not. Both routes score 100 % median, with an identical
per-run distribution (16/16, 15/16, 16/16) — even the single failing scenario
appears once on each side. Ambiguity resolution is route-invariant too.

## Reading the cost column

`cost_usd` is a **list-price comparison value** — what the work would have cost
over the API — not a billed amount. Both sides are priced with the same tariff
($5/$30/$0.50) from the table in `compute-cost.py`, which since 2026-09-05 is
the single source for every pi run on both routes. It replaced pi's own inline
figure on the subscription route, which was not reproducible from the recorded
token counts (a fit over 83 codex runs returns a negative input price at 33.6 %
mean error, most likely because the >272k tariff tiers apply per request).

Two limits stand. On a subscription no per-token charge is incurred at all, so
this is never a bill. And the tiers are not modelled, so the figures are a lower
bound for runs with large single requests — consistently across all cells, which
is what a comparison needs.
