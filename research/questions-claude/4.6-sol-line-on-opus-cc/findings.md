# Findings — RQ-sol-line-on-opus-cc

Is the native Sol workflow line (basic-sol-tdd, Predictive TDD, Four Rules refactor)
better only on Sol/pi, or does it also beat the opus line on Opus with native Claude
Code — and does the APP effect that suppresses decomposition on Sol reproduce there?

Data base: 31 runs, 6 cells (n=5, one n=6 from the existing pool). Kata
`claim-office-example-mapping`, native Claude Code, thinking off in every cell.
All cells `completed_within_budget` 100 % and `tests_passing` 100 %.

## Overview

Direction column applies to both model columns. Trophies compare **within a model**,
i.e. per column pair, since the question is which workflow wins on a given model.

| Metric | inline-tdd-v1 · o4-8 | inline-tdd-v1 · o5 | sol-cc · o4-8 | sol-cc · o5 | hybrid-v4 · o4-8 | hybrid-v4 · o5 | Direction |
|---|---:|---:|---:|---:|---:|---:|---|
| Correctness (external) `verification_pct` | **100 %** 🏆 | **100 %** 🏆 | **100 %** 🏆 | **100 %** 🏆 | 80 % | 99 % | higher = better |
| Correctness (internal) `tests_passing` | 100 % | 100 % | 100 % | 100 % | 100 % | 100 % | higher = better |
| `avg_loc_per_function` | 9.13 ± 1.76 | 11.19 ± 1.71 | **7.01 ± 1.00** 🏆 | 8.37 ± 2.03 | 5.47 ± 0.93 | **5.48 ± 0.92** 🏆 | lower = better |
| `median_loc_per_function` | 8.00 | 9.17 | **6.20** 🏆 | 6.90 | 3.50 ± 1.66 | **2.90 ± 1.52** 🏆 | lower = better |
| `longest_function` | 23.4 | 29.0 | **19.4 ± 3.58** 🏆 | **22.4 ± 4.51** 🏆 | 22.4 | 27.8 | lower = better |
| `cognitive_max` | 7.0 ± 2.24 | 5.33 ± 1.86 | **4.6 ± 1.82** 🏆 | **3.4 ± 0.89** 🏆 | 3.4 ± 0.89 | 3.6 ± 1.14 | lower = better |
| `cognitive_avg` | 2.49 | 2.55 | **1.70 ± 0.38** 🏆 | 1.91 | 1.49 | **1.43 ± 0.24** 🏆 | lower = better |
| `mccabe_max` | 6.0 | 5.33 | **4.4** 🏆 | 4.0 ± 0.71 | 3.8 | **3.8 ± 0.84** 🏆 | lower = better |
| Smell Total | **0.0** 🏆 | **0.0** 🏆 | **0.0** 🏆 | **0.0** 🏆 | 1.0 | 0.2 | lower = better |
| Code Mass (APP) | 927.0 | 758.2 | 723.8 | 631.4 | 882.2 | 928.8 | no 🏆 — see caveat |
| `predictions_correct_rate` | n/a | n/a | 99.2 % | 98.3 % | 99.7 % | 99.5 % | no 🏆 — indistinguishable |
| `duration_seconds` | **365** 🏆 | **330** 🏆 | 958 | 1016 | 3196 | 3637 | lower = better |
| `cost_usd` | **$4.87** 🏆 | **$3.89** 🏆 | $17.80 | $17.37 | $71.05 | $76.31 | lower = better |

Caveats for reading the table:

- **Correctness gating at 90 %**: quality and efficiency trophies go only to cells at
  `verification_pct` ≥ 0.90. That admits `hybrid-v4 · o5` (99 %, one scenario short in one of
  five runs) and excludes `hybrid-v4 · o4-8` (80 %, one total failure in five) — its leading
  values on `avg_loc_per_function`, `median_loc_per_function`, `cognitive_max` and
  `mccabe_max` therefore carry no trophy. A single missed scenario is within this kata's
  normal variation, a zeroed run is not.
- **`predictions_correct_rate` is n/a for inline-tdd-v1**, not zero — inline-tdd-v1
  prescribes no predictions. Across the four predictive cells it spans 98.3–99.7 %, so it
  separates nothing.
- **Code Mass gets no trophy**: APP has no notion of nesting and rewards one long
  function (metric blind spot, RQ README). Here it is reported as the mechanism
  witness — see F-4.6.3.
- All cells are n=5, `inline-tdd-v1 · o5` n=6.

## F-4.6.1 — Workflow optimisation does not transfer across models

This is the load-bearing result of the RQ, and it is larger than the specific workflows
it was measured on. **The workflow that decomposes best on Opus decomposes worst on
Sol**, at constant kata, prompt style and metric — the same three documents, judged
on the same decomposition metric:

| Rank | `gpt-5-6-sol-codex` (RQ-1.17) | `opus-4-8` | `opus-5` |
|---|---|---|---|
| 1 | `inline-tdd-v1` 9.88 | `hybrid-v4` 5.47 | `hybrid-v4` 5.48 |
| 2 | `exact-sol-v1-pi` 9.97 | `exact-sol-v1-cc` 7.01 | `exact-sol-v1-cc` 8.37 |
| 3 | `hybrid-v4.2` (APP) 23.41 | `inline-tdd-v1` 9.13 | `inline-tdd-v1` 11.19 |

Values are `avg_loc_per_function`, lower = better, best value in the first
row. On Sol the first two are tied (9.88 ± 3.43 against 9.97 ± 1.55), so the reversal is
carried by the APP line: first on both Opus models, last by a wide margin on Sol. The
native line's lead over the structureless floor exists only on Opus.

The two Opus generations agree with each other and disagree with Sol, so this is not
noise between adjacent model versions: it is a property of the model family. What
separates them is legible in the briefs. `hybrid-v4` instructs the agent to minimise APP mass
*and* carries a guard that clarity outranks it. Opus follows the guard and extracts named
functions; Sol optimises the number it was given and inlines (F-1.17.1, F-4.6.2). Same
instruction, opposite behaviour.

**Consequence for this lab's method.** Every workflow-development RQ that ran on one
model produced findings whose scope is that model, whether or not the finding says so.
The opus line was developed and validated on Opus and is genuinely good there — it wins here
— but F-1.6 and F-1.16 already showed it losing to structureless TDD on Sol, and this RQ
now shows the reverse holding on Opus. A workflow recommendation without a model
attached is not a finding, it is an extrapolation.

The practical rule that follows: **a workflow ported to a new model must be re-ranked
there, not assumed.** The cheapest form of that is the three-cell shape used here —
floor, candidate, incumbent — on one kata.

## F-4.6.2 — On Opus the APP line decomposes best, reversing the Sol result

The decomposition metrics put the APP line first, where `gpt-5-6-sol-codex` puts it
last, and they do so identically on both Opus generations:

| Metric | inline-tdd-v1 | exact-sol-v1-cc | hybrid-v4 (APP) | Direction |
|---|---:|---:|---:|---|
| `avg_loc_per_function` · o4-8 | 9.13 | 7.01 | **5.47** | lower = better |
| `avg_loc_per_function` · o5 | 11.19 | 8.37 | **5.48** | lower = better |
| `median_loc_per_function` · o4-8 | 8.00 | 6.20 | **3.50** | lower = better |
| `median_loc_per_function` · o5 | 9.17 | 6.90 | **2.90** | lower = better |

The gap to the next-best workflow exceeds 1 σ on every row, and the median is the sharper
signal: hybrid-v4's median function is two lines long in five of ten runs across both models.
The function counts show why — on opus-5, hybrid-v4 produces 29–37 functions
for 238–403 Production LoC, while the native
line builds 14–19 larger functions from a comparable spec (194–228 Production LoC).

On Sol the same comparison ran the other way: `exact-sol-v1-pi` reached
`avg_loc_per_function` 9.97 against 23.41 for `exact-hybrid-v4.2-phase-continuation-pi`
(F-1.17.1). **The workflow that decomposes worst on Sol decomposes best on Opus.**

This supports H2: the APP mass table is not inherently decomposition-hostile. Both
Opus generations honour the brief's own guard ("Rule 2 trumps APP: Clarity over low
mass") that Sol optimises past.

### The head-to-head on `opus-5-no-thinking`

The full picture of the trade-off, both cells n=5 at the same kata, model and prompt
style — this is the comparison the recommendation rests on:

| Metric | exact-sol-v1-cc | hybrid-v4 (APP) | Direction |
|---|---:|---:|---|
| Correctness (external) | **100 %** 🏆 | 99 % | higher = better |
| `avg_loc_per_function` | 8.37 ± 2.03 | **5.48 ± 0.92** 🏆 | lower = better |
| `median_loc_per_function` | 6.90 | **2.90 ± 1.52** 🏆 | lower = better |
| `longest_function` | **22.4 ± 4.51** 🏆 | 27.8 ± 7.01 | lower = better |
| `cognitive_max` | **3.4 ± 0.89** 🏆 | 3.6 ± 1.14 | lower = better |
| `mccabe_max` | 4.0 ± 0.71 | **3.8 ± 0.84** 🏆 | lower = better |
| Smell Total | **0.0 ± 0.00** 🏆 | 0.2 ± 0.45 | lower = better |
| Code Mass (APP) | **631.4** | 928.8 | no 🏆 (blind spot) |
| `duration_seconds` | **1016** 🏆 | 3637 | lower = better |
| `cost_usd` | **$17.37** 🏆 | $76.31 | lower = better |

Read as three groups:

- **Decomposition — hybrid-v4, decisively.** 1.5× on the mean, 2.4× on the median, both
  outside 1 σ. Concretely: 29–37 functions for 238–403 production LoC against 14–19
  larger ones.
- **Complexity — a tie.** `cognitive_max` and `mccabe_max` sit within 1 σ of each other;
  `longest_function` leans towards the native line (22.4 against 27.8), inside hybrid-v4's
  spread. These metrics do
  not see the difference the length metrics see, exactly as the blind spot predicts.
- **Cost and correctness — the native line.** 4.4× cheaper, 3.6× faster, and 5/5 perfect
  against one scenario missed.

So the choice is not "better vs. worse workflow" but "structure vs. budget", and only the
decomposition metrics distinguish them at all.

## F-4.6.3 — Code Mass confirms the mechanism by failing to move

The APP brief exists to minimise Code Mass. On Sol it succeeded at that and paid for it
in structure — lowest mass (492) and worst decomposition of the field (F-1.17.1). On
Opus it achieves neither:

| Cell | Code Mass (APP) | `avg_loc_per_function` |
|---|---:|---:|
| hybrid-v4 · o4-8 | 882.2 | 5.47 |
| hybrid-v4 · o5 | 928.8 | 5.48 |
| sol-cc · o4-8 | 723.8 | 7.01 |
| sol-cc · o5 | **631.4** | 8.37 |
| inline-tdd-v1 · o4-8 | 927.0 | 9.13 |
| inline-tdd-v1 · o5 | 758.2 | 11.19 |

The APP-optimising cells sit at the **top** of the mass range (882–929, level with the
structureless floor on o4-8), and the line that never mentions APP carries the lowest. Opus does not chase the number the brief names;
it extracts named functions instead, which costs mass (`Invocation`, 2 per call site)
and buys structure.

That is the same trade-off Sol resolved in the opposite direction, and it makes the
mass metric a clean witness here: on this model the brief's stated priority order is
followed, so the metric it names loses to the goal it serves.

## F-4.6.4 — The native line clears the inline-tdd-v1 floor on Opus, but not by the Sol margin

`exact-sol-v1-cc` beats the structureless floor on every quality metric, on both
models, at equal (perfect) correctness:

| Metric | inline-tdd-v1 · o4-8 | sol-cc · o4-8 | inline-tdd-v1 · o5 | sol-cc · o5 | Direction |
|---|---:|---:|---:|---:|---|
| `avg_loc_per_function` | 9.13 | **7.01** | 11.19 | **8.37** | lower = better |
| `longest_function` | 23.4 | **19.4** | 29.0 | **22.4** | lower = better |
| `cognitive_max` | 7.0 | **4.6** | 5.33 | **3.4** | lower = better |
| `mccabe_max` | 6.0 | **4.4** | 5.33 | **4.0** | lower = better |
| Code Mass (APP) | 927.0 | **723.8** | 758.2 | **631.4** | lower = better |

So F-1.16.1 does transfer in direction: the native line is a real improvement over
structureless TDD on Opus too. But the margin is smaller than on Sol, where the same
comparison showed `cognitive_max` 11.4 → 4.0 (2.85×) with the spread collapsing from
σ 8.96 to σ 0.63. Here the ratio is 1.5× on o4-8 and 1.6× on o5, and both cells were
already well-behaved: inline-tdd-v1 on Opus produces zero smells in 11 of 11 runs, where inline-tdd-v1 on Sol
averaged 4.2.

The reading is that the native line's Sol advantage came substantially from **rescuing a
badly behaved baseline**. On Opus the baseline is not badly behaved, so there is less to
rescue — and the opus line, which was developed on this model, is ahead of both.

## F-4.6.5 — hybrid-v4 is the only line with a correctness regression on Opus

Quality is not free here. The two hybrid-v4 cells are the only ones in the RQ that fail
external verification:

| Cell | `verification_pct` | Detail |
|---|---:|---|
| hybrid-v4 · o4-8 | 0.80 ± 0.45 | one run at 0.0 of five |
| hybrid-v4 · o5 | 0.99 ± 0.03 | one run at 0.93 of five |
| all four other cells | 1.00 ± 0.00 | 21/21 runs |

The o4-8 figure rests on n=5 with one total failure, which is thin — but the direction
matches the pattern this kata has produced for Opus-derived workflows before (RQ-1.9,
RQ-1.10), and no other cell in this RQ shows any regression at all. Per the RQ's H4 this
withholds a recommendation for hybrid-v4 on `opus-4-8-no-thinking` regardless of its
decomposition win.

`hybrid-v4 · o5` at 0.99 is a single scenario short in one run and does not disqualify the
cell.

## F-4.6.6 — Cost separates the three lines by an order of magnitude

| Cell | `duration_seconds` | `cost_usd` | vs. inline-tdd-v1 |
|---|---:|---:|---:|
| inline-tdd-v1 · o5 | 330 | $3.89 | — |
| inline-tdd-v1 · o4-8 | 365 | $4.87 | — |
| sol-cc · o5 | 1016 | $17.37 | 4.5× |
| sol-cc · o4-8 | 958 | $17.80 | 3.7× |
| hybrid-v4 · o5 | 3637 | $76.31 | 19.6× |
| hybrid-v4 · o4-8 | 3196 | $71.05 | 14.6× |

The ordering is stable across both models: the floor is cheapest, the native line costs
~4×, the opus line 15–20×.

Against Sol these absolute figures do not transfer (different route, different billing);
only the internal ordering is comparable, and there the native line was also the middle
option at 6.9× the floor (F-1.16.1).

## F-4.6.7 — The native line wins the duration/quality trade-off on both Opus generations

F-4.6.2 establishes that hybrid-v4 decomposes better on Opus. It does not come free, and the
exchange rate is unfavourable on both models. Comparing the two structured lines directly
— inline-tdd-v1 is not a reference here, its quality is inadequate on Opus and its wide spread
(`avg_loc_per_function` σ 1.71–1.76) makes it a poor baseline for a marginal figure:

| Model | hybrid-v4 duration | vs. native line | Decomposition gain | **Seconds per point** |
|---|---:|---:|---:|---:|
| opus-4-8 | 3196 s | **3.34×** | 1.28× (7.01 → 5.47) | 1454 s |
| opus-5 | 3637 s | **3.58×** | 1.53× (8.37 → 5.48) | 907 s |

Duration grows faster than quality on both models: three and a half times the wallclock
buys about 1.3 to 1.5 times the decomposition. Expressed per unit, each point of
`avg_loc_per_function` costs 15.1 minutes of additional runtime on opus-5 and 24.2
minutes on opus-4-8.

Two qualifications keep this from being a blanket verdict for the native line:

- **The advantage per point is shrinking across generations.** 1454 s on opus-4-8 against
  907 s on opus-5 — and the reason is not that hybrid-v4 improved (5.47 → 5.48, unchanged)
  but that the native line degraded (7.01 → 8.37). The trend runs against it.
- **It is a trade-off only on decomposition.** On every other quality metric the native
  line already wins or ties — `cognitive_max` on opus-5, `longest_function` on both, Smell
  Total on both — while also reaching 10/10 perfect external correctness against hybrid-v4's
  80 % / 99 %. There the comparison is not "faster but coarser", it is simply faster and
  at least as good.

So the duration/quality argument reinforces the recommendation on `opus-4-8`, where hybrid-v4
is disqualified on correctness anyway (F-4.6.5), and makes the `opus-5` choice a genuine
decision: hybrid-v4 for structure, the native line for throughput.

## Recommendation

- **Pick the workflow per model, never per line.** The workflow that decomposes best on
  Opus decomposes worst on Sol (F-4.6.1). A workflow that is best on one model
  is a plausible candidate on the next, not a recommendation — re-rank it against the
  floor and the incumbent before adopting it.
- **On Opus, for claim-office-like work: `exact-hybrid-v4-cleaned-cc` on `opus-5-no-thinking`.**
  Best decomposition in the field (`avg_loc_per_function` 5.48, median 2.90) at 99 %
  correctness. Not on `opus-4-8-no-thinking` — that cell shows a total verification
  failure in one of five runs (F-4.6.5).
- **`exact-sol-v1-cc` wins on duration/quality on both models** (F-4.6.7): hybrid-v4 needs
  3.3–3.6× the wallclock for 1.3–1.5× the decomposition, i.e. 15–24 minutes per point of
  `avg_loc_per_function`. It is also 4.4× cheaper on opus-5, reaches perfect external
  correctness in 10/10 runs, and wins or ties every quality metric except decomposition.
  Choose it whenever throughput matters or decomposition is not the binding goal.

## Open questions

- Why does Opus honour the "clarity trumps APP" guard that Sol optimises past? A
  targeted probe would give one model both briefs on the same kata and compare how often
  the guard is followed — this is now an instruction-following question, not a
  brief-design one.
- Is the `hybrid-v4 · o4-8` correctness regression a rate or an artefact of n=5? → n=10 on
  that cell, the cheapest way to firm up the one recommendation this RQ withholds.
- Does the ordering hold on game-of-life, where the Sol comparison found the floor
  unbeaten (F-1.16.2)? The three workflows on the small kata would show whether hybrid-v4's
  decomposition win survives where there is less to decompose.
- Does `basic-sol-tdd-subagent-cc` (refactor isolated) behave as on Sol, where isolation
  bought nothing and cost 2.7× (F-1.16.3)?
