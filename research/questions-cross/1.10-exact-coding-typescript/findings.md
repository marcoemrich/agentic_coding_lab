# Findings — RQ-exact-coding-typescript

## Overview

Cell means ± standard deviation. **Inline** is the minimal inline-TDD
instruction, **EXACT v1** the shared-context Predictive TDD workflow, **EXACT
v1.1** the same workflow with the per-cycle Refactor step delegated to an
isolated subagent. Kata is Claim Office, prompt is Example Mapping.

The two models are separate tables and are never compared with each other: they
run on different harnesses and routes, so absolute duration, token and cost
levels are not causal comparisons. Trophies are awarded **within a table**.

Complexity, unit size, duration and cost are lower = better; Mutation Score is
higher = better. Bold values with 🏆 mark the winner of that row. A trophy is
shared when the gap to the best cell is smaller than the best cell's own
standard deviation, so several trophies in a row read as "no effect".

Production LoC, Code Mass (APP), Test LoC, test count, unit count and
`mutants_total` have no unambiguous direction and receive no trophy; they appear
below as context.

`mutants_survived` is split into its two parts. A **Survived** mutant means a
test ran the mutated line and still passed — a weak assertion. An **uncovered**
one (`mutants_no_coverage`) means no test reaches the line at all — untested
code. Mutation Score cannot tell them apart, and on Opus they separate arms
whose scores are identical (F-1.10.8).

**Data basis — pooled cells.** Aggregation is query-based, so every run in the
pool with the same workflow, model and kata counts. Four cells pool more than
one batch:

| Cell | Runs | Batches |
|---|---:|---|
| Opus Inline | 10 | 5 from this RQ (Claude Code 2.1.267) + 5 from the RQ-opus55-current-workflow refill (2.1.280) |
| Opus EXACT v1 | 15 | 10 from the earlier Opus RQs (2.1.267) + 5 from the RQ-opus55-current-workflow refill (2.1.280) |
| Opus EXACT v1.1 | 9 | 4 from this RQ (2.1.267) + 3 from the RQ-opus55-current-workflow refill (2.1.280) + 2 from the 2026-10-19 fill (2.1.280) |
| SOL EXACT v1 | 15 | 10 from the earlier SOL RQs + 5 from the GPT-5.6 reference arm of RQ-gpt6-sol-vs-gpt56-sol (all pi 0.81.1) |

The other two SOL cells hold one batch of five each. The Opus cells therefore mix
two Claude Code versions; see Caveats for where the two halves differ.

**TDD discipline is not an outcome of this RQ and cannot become one.** The six
marker- and transcript-derived columns it used to declare were retired in 2026-10;
the phase chain that replaced them exists only for runs made after the stack
reporter landed, which covers the refilled Opus halves and none of the
gpt-5-6-sol-codex cells. Neither family of columns spans this RQ's central
comparison, so no discipline claim is made here.

**Correctness guard — all six cells pass.** Every cell reaches
`verification_pct` ≥ 0.99 and is eligible for every quality and cost trophy.
Correctness (internal) is 100 % in all six cells. Only `ok` runs count as
replicates, so the Opus EXACT v1.1 cell describes its nine finished runs; the
three attempts that hit the two-hour budget ceiling are not in it and appear only
in the "Completed within budget" row (9 of 12 attempts, F-1.10.4).

### Opus 5 — native Claude Code

| Metric | Inline (n=10) | EXACT v1 (n=15) | EXACT v1.1 (n=9) |
|---|---:|---:|---:|
| Correctness (external) | **1.00 ± 0.00** 🏆 | **1.00 ± 0.02** 🏆 | **0.99 ± 0.02** 🏆 |
| Completed within budget (`ok` / attempts) | **100 %** 🏆 | **100 %** 🏆 | 75 % (9/12) |
| `cognitive_max` | 6.10 ± 1.91 | **3.07 ± 0.96** 🏆 | **3.00 ± 1.12** 🏆 |
| `cognitive_avg` | 2.46 ± 0.37 | **1.48 ± 0.24** 🏆 | **1.30 ± 0.19** 🏆 |
| `mccabe_max` | 5.30 ± 1.16 | **3.33 ± 0.49** 🏆 | **3.22 ± 0.44** 🏆 |
| `mccabe_avg` | 2.02 ± 0.18 | 1.57 ± 0.11 | **1.36 ± 0.09** 🏆 |
| Smell Total | 0.10 ± 0.32 | **0.00 ± 0.00** 🏆 | **0.00 ± 0.00** 🏆 |
| `unit_size_max` | 24.30 ± 4.14 | **17.93 ± 4.93** 🏆 | **18.22 ± 7.16** 🏆 |
| `unit_size_avg` | 8.56 ± 1.19 | 6.00 ± 0.70 | **5.11 ± 0.42** 🏆 |
| `unit_size_median` | 6.05 ± 1.54 | 5.10 ± 0.87 | **3.33 ± 0.43** 🏆 |
| Mutation Score | **0.93 ± 0.05** 🏆 | **0.94 ± 0.05** 🏆 | 0.88 ± 0.08 |
| `duration_seconds` | **298.40 ± 68.09** 🏆 | 1234.40 ± 267.31 | 4901.56 ± 1191.11 |
| `cost_usd` | **3.47 ± 0.85** 🏆 | 16.38 ± 3.65 | 64.39 ± 16.32 |
| *Production LoC* | 293.90 ± 41.20 | 308.27 ± 36.23 | 575.33 ± 93.19 |
| *Code Mass (APP)* | 721.10 ± 43.97 | 712.67 ± 70.77 | 920.89 ± 103.10 |
| *Test LoC* | 424.90 ± 62.45 | 630.60 ± 232.13 | 451.33 ± 61.09 |
| *`unit_count`* | 17.20 ± 2.39 | 27.27 ± 3.90 | 41.56 ± 3.43 |
| *`mutants_total` / survived* | 133.30 / 9.80 | 135.20 / 8.40 | 160.44 / 19.11 |
| *of those uncovered* | 1.00 ± 1.33 | 4.27 ± 5.79 | 11.56 ± 11.77 |
| *`total_tokens`* | 3.05 M | 21.77 M | 68.44 M |

`cognitive_max`, `cognitive_avg` and `mccabe_max` carry two trophies: the gap
between EXACT v1 and EXACT v1.1 (0.07, 0.18, 0.11) is smaller than EXACT v1.1's
own standard deviation, so those rows read as no effect between the two EXACT
arms. The same holds for `unit_size_max`, where EXACT v1 is ahead by 0.29. On
`mccabe_avg`, `unit_size_avg` and `unit_size_median` the gap exceeds it, and
EXACT v1.1 wins alone. Mutation Score is shared by Inline and EXACT v1 (0.93 and 0.94);
EXACT v1.1 at 0.88 trails EXACT v1 by more than EXACT v1's standard deviation.

### GPT-5.6 SOL — pi

| Metric | Inline (n=5) | EXACT v1 (n=15) | EXACT v1.1 (n=5) |
|---|---:|---:|---:|
| Correctness (external) | **1.00 ± 0.00** 🏆 | **1.00 ± 0.00** 🏆 | **1.00 ± 0.00** 🏆 |
| Completed within budget | **100 %** 🏆 | **100 %** 🏆 | **100 %** 🏆 |
| `cognitive_max` | 6.60 ± 2.07 | 4.07 ± 1.22 | **2.60 ± 0.89** 🏆 |
| `cognitive_avg` | 2.77 ± 0.74 | 1.86 ± 0.35 | **1.24 ± 0.29** 🏆 |
| `mccabe_max` | 8.40 ± 3.58 | 4.73 ± 1.44 | **3.60 ± 0.55** 🏆 |
| `mccabe_avg` | 2.91 ± 0.50 | 1.74 ± 0.27 | **1.37 ± 0.09** 🏆 |
| Smell Total | 0.00 ± 0.00 | 0.00 ± 0.00 | 0.00 ± 0.00 |
| `unit_size_max` | 21.20 ± 3.56 | **18.00 ± 2.93** 🏆 | **15.80 ± 3.56** 🏆 |
| `unit_size_avg` | 9.02 ± 2.48 | 7.40 ± 2.07 | **4.70 ± 0.64** 🏆 |
| `unit_size_median` | 7.70 ± 2.95 | 6.47 ± 2.39 | **3.30 ± 0.45** 🏆 |
| Mutation Score | 0.77 ± 0.04 | **0.863 ± 0.045** 🏆 *(n=14)* | **0.88 ± 0.02** 🏆 *(n=4)* |
| `duration_seconds` | **278.20 ± 40.71** 🏆 | 1573.93 ± 495.01 | 4927.00 ± 610.52 |
| `cost_usd` | **0.60 ± 0.09** 🏆 | 4.67 ± 2.62 | 18.27 ± 3.05 |
| *Production LoC* | 197.00 ± 14.23 | 169.00 ± 34.15 | 265.20 ± 32.51 |
| *Code Mass (APP)* | 770.20 ± 73.72 | 616.47 ± 87.10 | 685.40 ± 63.25 |
| *Test LoC* | 122.60 ± 27.31 | 217.60 ± 78.21 | 266.40 ± 70.77 |
| *`unit_count`* | 15.00 ± 4.18 | 13.60 ± 4.94 | 31.60 ± 4.16 |
| *`mutants_total` / survived* | 204.00 / 47.60 | 128.00 / 17.6 *(n=14)* | 143.00 / 16.8 *(n=4)* |
| *of those uncovered* | 12.20 ± 8.07 | 4.9 *(n=14)* | 4.00 ± 1.41 *(n=4)* |
| *`total_tokens`* | 0.34 M | 6.72 M | 17.52 M |

Smell Total is identical at 0.00 in all three GPT-5.6 SOL cells. There is no
contest in that row, so it carries no trophy.

Mutation Score reaches fewer replicates than every other metric in two SOL cells.
Both gaps are instrument failures, not workflow outcomes — see
[F-1.10.6](#f-1106--two-mutation-cells-lose-replicates-to-the-instrument-not-to-the-workflow).

---

## F-1.10.1 — EXACT Coding lowers complexity and unit size on both models

The effect that motivated this RQ is present, on every complexity and size
measure, for both models. It is monotone across the three methods except for
`unit_size_max` on Opus, which stops improving after EXACT v1 (24.30 → 17.93 →
18.22).

| Measure | Opus: Inline → v1 → v1.1 | SOL: Inline → v1 → v1.1 |
|---|---|---|
| `cognitive_max` | 6.10 → 3.07 → 3.00 | 6.60 → 4.07 → 2.60 |
| `cognitive_avg` | 2.46 → 1.48 → 1.30 | 2.77 → 1.86 → 1.24 |
| `mccabe_max` | 5.30 → 3.33 → 3.22 | 8.40 → 4.73 → 3.60 |
| `unit_size_avg` | 8.56 → 6.00 → 5.11 | 9.02 → 7.40 → 4.70 |

The first step carries most of it. `cognitive_max` halves between Inline and
EXACT v1 on Opus (6.10 → 3.07) and falls by 38 % on SOL (6.60 → 4.07);
`cognitive_avg` drops by 40 % and 33 % respectively. Every one of these
complexity gaps
exceeds the standard deviation of both cells involved.

The direction is the same on both models, which is what makes it a property of
the method rather than of one harness. The *size* of the step differs — see
[F-1.10.3](#f-1103--the-second-structural-step-is-worth-more-on-sol-than-on-opus).

**H2 is confirmed.**

---

## F-1.10.2 — The isolated Refactor subagent buys flatness by producing more code, not simpler code

On Opus the second structural step shortens the average and the median function
while the product grows sharply:

| | EXACT v1 | EXACT v1.1 | change |
|---|---:|---:|---|
| `unit_size_avg` | 6.00 | 5.11 | −15 % |
| `unit_count` | 27.27 | 41.56 | +52 % |
| Production LoC | 308.27 | 575.33 | +87 % |
| Code Mass (APP) | 712.67 | 920.89 | +29 % |

Production LoC nearly doubles while the average unit shrinks by 15 % and the
longest one does not shrink at all.
The isolated Refactor phase is therefore not simplifying the solution; it is
splitting it into more and smaller pieces and adding code in the process.
Per-function averages reward that, and no per-function metric can distinguish it
from genuine simplification — which is why Production LoC, Code Mass (APP) and
`unit_count` are reported alongside and carry no trophy.

The same shape appears on SOL but weaker in code volume: `unit_count` 13.60 →
31.60 with Production LoC 169.00 → 265.20 (+57 %), and Code Mass (APP) rises by
11 % against 29 % on Opus. On neither model does the extra structure buy
correctness: Opus finishes at 0.99 against 1.00 and SOL stays at 1.00.

The mutation decomposition shows what happens to the added code on Opus. While
Production LoC rises by 87 %, the number of mutants the suite never reaches rises
from 4.27 to 11.56 per run, and the number it reaches but fails to kill rises
from 4.13 to 7.56. The suite neither covers the added code nor keeps its
sharpness on what it does cover — see
[F-1.10.8](#f-1108--on-opus-the-arms-miss-mutants-for-opposite-reasons).

---

## F-1.10.3 — The second structural step is worth more on SOL than on Opus

Both models improve from Inline to EXACT v1. They differ in what the *second*
step adds.

| Step | Opus `cognitive_max` | SOL `cognitive_max` |
|---|---|---|
| Inline → v1 | 6.10 → 3.07 (−50 %) | 6.60 → 4.07 (−38 %) |
| v1 → v1.1 | 3.07 → 3.00 (−2 %) | 4.07 → 2.60 (−36 %) |

On Opus, EXACT v1 already lands at a `cognitive_max` of 3.07 and an `mccabe_max`
of 3.33 — close to the floor these measures can reach on this kata. The isolated
Refactor subagent then has little left to remove: the 0.07 it takes off
`cognitive_max` sits inside both cells' standard deviations and costs an 87 %
increase in Production LoC, three budget failures in twelve attempts and 3.9×
the money.

On SOL, EXACT v1 stops at 4.07 and `mccabe_max` 4.73, leaving real headroom, and
v1.1 closes most of it — `mccabe_max` 4.73 → 3.60, `unit_size_avg` 7.40 → 4.70 —
without a correctness or budget penalty.

**H4 is confirmed:** the size of the method effect differs by model. The
practical reading is that the isolated Refactor phase is worth its cost where
the shared-context workflow leaves headroom, and not where it does not.

---

## F-1.10.4 — Isolation's budget cost falls only on Opus

The treatment is the same on both platforms; its cost is not.

| | Opus v1 | Opus v1.1 | SOL v1 | SOL v1.1 |
|---|---:|---:|---:|---:|
| Completed within budget (`ok` / attempts) | 100 % | **75 % (9/12)** | 100 % | 100 % |
| Correctness (external) | 1.00 ± 0.02 | 0.99 ± 0.02 | 1.00 ± 0.00 | 1.00 ± 0.00 |
| `duration_seconds` | 1234 | 4902 | 1574 | 4927 |
| `cost_usd` | 16.38 | 64.39 | 4.67 | 18.27 |

Both platforms pay a similar multiple for the isolation — 4.0× wallclock and
3.9× price on Opus, 3.1× and 3.9× on SOL. In absolute terms the gap is wide:
$64.39 against $18.27.

Only Opus converts that into lost runs. **Three of its twelve v1.1 attempts hit
the two-hour ceiling.** They are not replicates and were refilled, so the cell's
Correctness (external) of 0.99 describes the nine runs that finished; one of
those misses a single scenario. The finished runs themselves sit close to the
ceiling: 2678 to 6398 s, four of nine above 5500 s. The SOL arm finishes 5/5
within budget at a comparable wallclock multiple.

Isolating the Refactor phase is therefore a platform-conditional recommendation,
not a general one, and on Opus it is at the edge of what the budget allows.
**H7 is confirmed.**

---

## F-1.10.5 — Cost separates the three methods far more sharply than quality does

The quality gaps in F-1.10.1 are real but bounded; the price gaps are an order
of magnitude.

| | Inline | EXACT v1 | EXACT v1.1 |
|---|---:|---:|---:|
| Opus `cost_usd` | **3.47** 🏆 | 16.38 (4.7×) | 64.39 (18.6×) |
| SOL `cost_usd` | **0.60** 🏆 | 4.67 (7.8×) | 18.27 (30.5×) |
| Opus `total_tokens` | 3.05 M | 21.77 M | 68.44 M |
| SOL `total_tokens` | 0.34 M | 6.72 M | 17.52 M |

Inline TDD reaches the correctness ceiling on this kata in both models, at
roughly a fifth to an eighth of the price of EXACT v1 and a nineteenth to a
thirtieth of EXACT v1.1. What the money buys is structure, not working software:
halved complexity, smaller units and — on SOL — a markedly stronger test suite
(F-1.10.7).

**H5 is confirmed.** The overhead is real, and it is justified only where the
structural gain matters more than the price.

---

## F-1.10.6 — Two mutation cells lose replicates to the instrument, not to the workflow

Mutation Score is the only outcome in this RQ that does not reach full
replicates, and in both cases the cause is the measurement, not the run.

| Cell | Replicates | Cause |
|---|---|---|
| SOL EXACT v1 | 14 of 15 | one run scored 0.00 with every mutant surviving |
| SOL EXACT v1.1 | 4 of 5 | Stryker aborted in the initial dry run |

Both runs are otherwise healthy: green suites, `verification_pct` 1.00, no
timeout. The aborted run's suite passes standalone in 2 seconds (35 of 35),
and the test that fails under instrumentation is the one that executes
`src/cli.ts` as a subprocess. A score of 0.00 against a suite that passes every
external acceptance scenario is not a measurement of test strength — it means no
test was associated with any mutant.

Both runs drive the CLI out of process. That is the common factor, but it is
**not an established cause**: other runs with the same visible test style score
between 0.92 and 0.97. The mechanism is unresolved; what is established is that
neither value measures the suite.

The 0.00 is therefore excluded from the SOL EXACT v1 cell. Both figures are on
record:

| SOL EXACT v1 | n | Mutation Score | survived |
|---|---:|---:|---:|
| with the 0.00 | 15 | 0.806 ± 0.227 | 23.9 |
| without it | 14 | 0.863 ± 0.045 | 17.6 |

Every table in this document uses the n=14 figure and marks it; `summary.md`
reports the unfiltered n=15 value, because the aggregation applies no exclusion.
Carrying the 0.00 would move the cell by 0.06 and inflate its standard deviation
fivefold, burying the SOL ordering in F-1.10.7 in instrument noise.

---

## F-1.10.7 — Mutation Score does not order the methods the same way on both models

| | Inline | EXACT v1 | EXACT v1.1 |
|---|---:|---:|---:|
| Opus score | 0.93 | 0.94 | 0.88 |
| Opus survived / total | 9.80 / 133.30 | 8.40 / 135.20 | 19.11 / 160.44 |
| SOL score | 0.77 | 0.863 *(n=14)* | 0.88 *(n=4)* |
| SOL survived / total | 47.60 / 204.00 | 17.6 / 128.00 *(n=14)* | 16.8 / 143.00 *(n=4)* |

On SOL the ordering is monotone and large: the suite misses 47.60 mutants under
Inline against 17.6 under EXACT v1 — the Inline arm lets through 2.7 times as
many, and the score understates it, because that arm's mutant population is also
59 % larger (204.00 against 128.00). This is the case the paired reporting exists
for: a score gap of 0.09 corresponds to an absolute gap of 30 missed mutants.

On Opus, Inline and EXACT v1 are indistinguishable (0.93 and 0.94, inside each
other's standard deviation). EXACT v1.1 is lower at 0.88 ± 0.08, and the paired
counts make the gap larger than the score suggests: 19.11 mutants survive per run
against 8.40 under EXACT v1 — 2.3 times as many — from a population only 19 %
larger (160.44 against 135.20). The gap exceeds EXACT v1's standard deviation but
not EXACT v1.1's own, so it is a direction, not a settled ranking.

**H3 is not confirmed.** Mutation Score does not rank the three methods
consistently across models. On SOL, structure buys a substantially stronger
suite; on Opus, Inline and EXACT v1 produce suites of the same strength and the
isolated Refactor arm, if anything, a weaker one. There the structural
investment shows up in shape (F-1.10.1) rather than in test power.

---

## F-1.10.8 — On Opus the arms miss mutants for opposite reasons

Mutation Score does not separate Inline and EXACT v1 on Opus (0.93 / 0.94, inside
each other's standard deviation). Splitting the missed mutants shows that the
suites are not alike at all.

| Opus, per run | Inline | EXACT v1 | EXACT v1.1 |
|---|---:|---:|---:|
| Survived — reached, not killed | 8.80 | 4.13 | 7.56 |
| Uncovered — never reached | 1.00 ± 1.33 | 4.27 ± 5.79 | 11.56 ± 11.77 |
| Uncovered share of misses | 10 % | 51 % | 60 % |

The Inline suite reaches essentially all of the product and asserts weakly
against it: 8.80 mutants per run survive execution, 1.00 goes untouched. EXACT v1
is the mirror image: 4.13 survive execution — assertions roughly twice as sharp —
while 4.27 per run are never reached at all. The score averages these two failure
modes into the same number. EXACT v1.1 has both: 7.56 mutants survive execution
and 11.56 are never reached, which is why it is the one Opus arm whose score
drops (F-1.10.7).

**The uncovered counts are bimodal, not uniform.** Per-run values expose it:

| Arm | Uncovered mutants per run |
|---|---|
| Inline | 0, 0, 0, 0, 0, 1, 1, 2, 2, 4 |
| EXACT v1 | 0, 0, 0, 0, 2, 2, 2, 2, 2, 3, 4, 4, 8, 16, 19 |
| EXACT v1.1 | 0, 0, 2, 4, 6, 18, 20, 21, 33 |

Five of nine EXACT v1.1 runs leave at most 6 mutants uncovered; four leave 18 to 33
untouched. The cell mean of 11.56 therefore describes a split population rather
than a typical run, which is what the standard deviation of 11.77 says. EXACT v1
spreads more evenly, with two of 15 runs at 16 or more. The reliable part of the
finding is the Inline arm's floor — 9 of 10 runs at or below 2, the tenth at 4 —
and the fact that large uncovered regions appear only once the structured
workflow is used.

On SOL the pattern does not reproduce: uncovered shares run 26 % / 19 % / 24 %
across the three arms, with the Inline arm carrying the *most* uncovered mutants
in absolute terms (12.20 against 4.9 and 4.00). The Opus asymmetry is therefore a
property of that platform's arms, not of the method.
