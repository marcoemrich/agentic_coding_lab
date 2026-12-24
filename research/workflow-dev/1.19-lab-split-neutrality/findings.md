# Findings — RQ-1.19: Lab/Product Rule Split Neutrality

Four workflows on `opus-5-no-thinking`. `exact-hybrid-v2-testlist-fix-cc` is the
measurement basis; the other three are lab/product rule splits that differ only
in how much text the split carries and how it is worded. Production files
(`agents/refactor.md`, all three commands, `settings.json`) are byte-identical
across all four.

| Workflow | what the split carries | rules | vs. hybrid-v2 |
|---|---|---:|---:|
| `exact-hybrid-v2-testlist-fix-cc` | no split | 7202 B | — |
| `exact-hybrid-v2.8-pure-split-cc` | pure partition of hybrid-v2, nothing added | 7451 B | +3.5 % |
| `exact-hybrid-v2.7-continuation-guard-cc` | hybrid-v2.4 minus the duplicated cycle enumeration | 10320 B | +43 % |
| `exact-hybrid-v2.4-lab-split-cc` | derived from the hybrid-v6 lineage | 10625 B | +48 % |

n per cell: hybrid-v2 18 (claim-office) / 6 (GoL), hybrid-v2.8 10 / 5, hybrid-v2.4 and hybrid-v2.7
5 / 5. The hybrid-v2 claim-office cell spans two measurement periods (2026-08 and
2026-09) that are indistinguishable in cost and refactor rate.

**Tables are split by kata.** `kata_base` is a factor here and the two katas
differ in task size by roughly a factor of five (Code Mass (APP) ~180 against
~860). A cross-kata row would compare the kata, not the workflow.

## Overview — game-of-life

All four cells are 5/5 perfect on Correctness (external), so no gating applies.

| Metric | `hybrid-v2` | `hybrid-v2.8` | `hybrid-v2.7` | `hybrid-v2.4` |
|---|---:|---:|---:|---:|
| **Correctness (external)** — higher = better | **1.00 ± 0.00** 🏆 | **1.00 ± 0.00** 🏆 | **1.00 ± 0.00** 🏆 | **1.00 ± 0.00** 🏆 |
| `avg_loc_per_function` — lower = better | 5.51 ± 0.69 | 5.87 ± 2.70 | 5.44 ± 1.05 | **4.01 ± 0.82** 🏆 |
| **`longest_function`** — lower = better | 14.00 ± 3.58 | **13.40 ± 6.35** 🏆 | 16.20 ± 7.60 | **10.80 ± 3.11** 🏆 |
| `cognitive_max` — lower = better | **1.80 ± 0.84** 🏆 | 3.60 ± 1.95 | 2.20 ± 1.10 | 2.40 ± 2.61 |
| `mccabe_max` — lower = better | 3.20 ± 0.45 | 3.80 ± 1.48 | 3.00 ± 0.71 | **2.80 ± 1.30** 🏆 |
| **Smell Total** — lower = better | 1.20 ± 1.64 | 1.20 ± 1.64 | **0.80 ± 1.10** 🏆 | 1.80 ± 1.64 |
| **Code Mass (APP)** — lower = better | 182 ± 26 | 177 ± 24 | **156 ± 25** 🏆 | 180 ± 36 |
| `duration_seconds` — lower = better | **621 ± 90** 🏆 | 679 ± 213 | 640 ± 131 | 687 ± 106 |
| `total_tokens` — lower = better | **9.2 M ± 2.3 M** 🏆 | 12.5 M ± 4.2 M | 11.8 M ± 2.0 M | 12.0 M ± 1.8 M |
| `refactorings_applied` | 4.40 ± 0.55 | 5.60 ± 3.36 | 5.00 ± 2.45 | 6.20 ± 3.11 |
| `cycle_count` | 10.40 ± 1.52 | 9.80 ± 0.45 | 10.40 ± 1.52 | 10.00 ± 0.71 |
| **Refactor rate per cycle** | **0.43 ± 0.05** | 0.58 ± 0.35 | 0.50 ± 0.30 | 0.63 ± 0.34 |
| Runs with rate ≥ 0.95 | **0/5** | 1/5 | 1/5 | 2/5 |

> The quality rows of this table carry trophies because all four cells are
> level on correctness. They are weak nonetheless: at n=5–6 most gaps lie inside
> the spread. The one exception on decomposition is `hybrid-v2.4`, whose
> `avg_loc_per_function` is 1.5 lines below `hybrid-v2` (σ 0.82 / 0.69). The
> direction does not repeat on claim-office, where `hybrid-v2` is lower.

## Overview — claim-office

| Metric | `hybrid-v2` (n=18) | `hybrid-v2.8` (n=10) | `hybrid-v2.7` (n=5) | `hybrid-v2.4` (n=5) |
|---|---:|---:|---:|---:|
| **Correctness (external)** — higher = better | 0.96 ± 0.03 | 0.95 ± 0.03 | 0.96 ± 0.04 | 0.96 ± 0.04 |
| perfect runs | 7/18 | 2/10 | 2/5 | 2/5 |
| `avg_loc_per_function` — lower = better | 5.12 ± 0.82 | 5.70 ± 1.10 | 6.26 ± 1.02 | 5.52 ± 0.84 |
| **`longest_function`** — lower = better | 22.78 ± 7.95 | 22.30 ± 2.21 | 28.00 ± 9.62 | 22.80 ± 6.30 |
| `cognitive_max` — lower = better | 2.78 ± 1.35 | 3.20 ± 1.03 | 2.80 ± 0.84 | 2.80 ± 0.84 |
| `mccabe_max` — lower = better | 3.39 ± 0.78 | 3.80 ± 0.79 | 3.40 ± 0.55 | 3.40 ± 0.55 |
| **Smell Total** — lower = better | 0.00 ± 0.00 | 0.00 ± 0.00 | 0.00 ± 0.00 | 0.00 ± 0.00 |
| **Code Mass (APP)** — lower = better | 860 ± 99 | 857 ± 177 | 954 ± 136 | 821 ± 111 |
| `duration_seconds` — lower = better | 2650 ± 465 | 3215 ± 599 | 3521 ± 765 | 3841 ± 1523 |
| `total_tokens` — lower = better | **94.2 M ± 17.6 M** 🏆 | 113.7 M ± 24.4 M | 130.4 M ± 30.2 M | 140.9 M ± 46.4 M |
| `refactorings_applied` | 21.28 ± 7.55 | 24.10 ± 4.79 | 26.40 ± 11.61 | 33.00 ± 14.27 |
| `cycle_count` | 45.89 ± 4.93 | 46.10 ± 3.67 | 46.80 ± 4.76 | 48.00 ± 2.55 |
| **Refactor rate per cycle** | 0.46 ± 0.16 | 0.52 ± 0.08 | 0.56 ± 0.23 | 0.69 ± 0.29 |
| Runs with rate ≥ 0.95 | 0/13 | 0/10 | 1/5 | 2/5 |

> **No trophies on claim-office.** The correctness gating rule awards trophies
> for quality and cost metrics only to cells with `verification_pct` = 1.0.
> None of the four cells reaches that on average; all sit at 0.95–0.96. The
> field is therefore empty, and a trophy on the survivor of an empty selection
> would mislead. The correctness row itself is ungated but carries no trophy
> either: the four cells are indistinguishable (F-1.19.4).

---

## F-1.19.1 — The rule split raises refactor frequency, independently of text volume

All three split variants refactor more often per cycle than `hybrid-v2`, at a
practically unchanged cycle count.

| claim-office | refactor rate | `refactorings_applied` | `cycle_count` | rule text |
|---|---:|---:|---:|---:|
| `hybrid-v2` (n=18) | 0.46 ± 0.16 | 21.28 | 45.89 | 7202 B |
| `hybrid-v2.8` (n=10) | 0.52 ± 0.08 | 24.10 | 46.10 | 7451 B |
| `hybrid-v2.7` (n=5) | 0.56 ± 0.23 | 26.40 | 46.80 | 10320 B |
| `hybrid-v2.4` (n=5) | 0.69 ± 0.29 | 33.00 | 48.00 | 10625 B |

`hybrid-v2.8` is the defensible case: a pure partition of `hybrid-v2` at +3.5 %
text. Welch against `hybrid-v2` gives p = 0.220 for the rate, p = 0.239 for
`refactorings_applied`, p = 0.899 for `cycle_count` — **none of them
significant.** The cycle count is genuinely unchanged; the rate difference is
real in direction across all three split variants (0.46 → 0.52 → 0.56 → 0.69)
but is not separable from the spread at this n. The `hybrid-v2` baseline grew
from 13 to 18 runs as sister RQs filled the shared cell, and its rate rose from
0.41 to 0.46 with σ from 0.10 to 0.16, which is what dissolved the earlier
p = 0.009.

The monotone ordering across the four variants is the part that survives, and it
still refutes the obvious explanation — that the split costs because it writes
more text into every turn, since `hybrid-v2.8` adds only 3.5 % text and moves
with the rest. What it no longer supports is the stronger claim that refactor
frequency is the measured mechanism behind the cost gap. The mechanism is open;
one conjecture is framing: in `hybrid-v2` the cycle sequence sits in a file
named "TDD Experiment Mode (No HITL)" and reads as measurement scaffolding,
while in the split variants the same list sits under its own heading "Workflow
Sequence" in a methodology file.

---

## F-1.19.2 — The split costs around 20 % wallclock and 20 % tokens; refactor frequency no longer explains it

| claim-office, `hybrid-v2.8` against `hybrid-v2` | | | Welch p |
|---|---:|---:|---:|
| refactor rate | 0.46 → 0.52 | +13 % | 0.220 |
| `refactorings_applied` | 21.3 → 24.1 | +13 % | 0.239 |
| `cycle_count` | 45.9 → 46.1 | +0 % | 0.899 |
| `duration_seconds` | 2650 → 3215 | +21 % | 0.021 |
| `total_tokens` | 94.2 M → 113.7 M | +21 % | 0.043 |

Arithmetic: 2.8 additional subagent launches per run at a mean refactor
duration of 66 s give 186 s, against a total gap of 565 s — about a third, not
two thirds. The rest spreads across the remaining phases and is unexplained.

**No test survives Bonferroni correction (α = 0.01 across five comparisons.)**
The two that come closest are the cost pair — wallclock at p = 0.021 and tokens
at p = 0.043 — and the mechanism that was supposed to explain them is the one
that fails: the refactor rate lands at p = 0.220.

Two things moved this finding. The `hybrid-v2` cell grew from n=13 to n=18 as
sister RQs filled it, which halved the apparent rate difference and cost it its
significance; and the token column gained the subagent consumption it had been
missing, which raised the difference from +15 % to +21 % and brought it from
undetectable to borderline
([RQ-old-vs-new-exact-line-opus55 F-4.12.5](../../questions-claude/4.12-old-vs-new-exact-line-opus55/findings.md)).
The split does cost something on claim-office; what it costs is not accounted
for by how often it refactors.

None of this resolves on game-of-life (580 → 679 s, 9.2 → 12.5 M, all σ
overlapping). The kata damps the effect because it acts multiplicatively with
cycle count and codebase size — over ten cycles, +0.11 rate is roughly one
additional spawn; over 46 cycles it is five.

---

## F-1.19.3 — The additional refactoring buys no measurable quality in return

On claim-office no split cell is better than `hybrid-v2` on any quality metric by
more than 1 σ, and `Smell Total` is deterministically 0. One gap exceeds both σ,
and it runs against the split: `avg_loc_per_function` 6.26 in `hybrid-v2.7`
against 5.12 in `hybrid-v2`. The cell with the highest
refactor rate (`hybrid-v2.4`, 0.69) has neither the best decomposition nor the
lowest `longest_function`.

On game-of-life, `hybrid-v2.4` decomposes more finely than `hybrid-v2`
(`avg_loc_per_function` 4.01 against 5.51), while `hybrid-v2.7` (5.44) and
`hybrid-v2.8` (5.87) are level with it. Since all three show the same raised
refactor rate, the rate cannot explain that difference, and at n=5 on one kata it
does not support a general advantage of `hybrid-v2.4`.

The split's surcharge therefore buys nothing that holds on both katas.

---

## F-1.19.4 — Correctness does not separate the four workflows, and the metric has one bit of resolution

| claim-office | `verification_pct` | perfect runs |
|---|---:|---:|
| `hybrid-v2` | 0.96 ± 0.03 | 6/13 |
| `hybrid-v2.8` | 0.95 ± 0.03 | 2/10 |
| `hybrid-v2.7` | 0.96 ± 0.04 | 2/5 |
| `hybrid-v2.4` | 0.96 ± 0.04 | 2/5 |

On game-of-life all four cells are 5/5 perfect.

The reason for the lack of discrimination lies in the metric. Across all 33
claim-office runs of these four cells, **without exception the same** one of the
15 verification cases fails, `14-family-steinheim`; the other 14 always pass.
On this kata `verification_pct` is therefore not a degree of correctness but a
yes/no question about one scenario, and 0.9333 does not mean "93 % right" but
"this one case wrong".

The error is also deterministic: the claim half of the scenario is right in
every run (`payout` 1800, `remainingCap` 5400); only the premium is wrong, and
in **every** failing run with the same value of 137 against an expected 401.
The model reads the rule either correctly or in exactly one wrong way.

Consequence for any statement about correctness on claim-office: it rests on a
coin flip per run. At n=5 the standard error of a proportion is around 0.22 —
cells can differ by 2/5 against 4/5 without any effect being present.

---

## F-1.19.5 — The always-refactor tipper belongs to the extra text, not to the split

Some runs refactor after **every** cycle — `refactorings_applied` equal to
`cycle_count`, or one cycle off. These runs are the most expensive in the field
(claim-office: 4860–5923 s against 2400–3700 s otherwise).

| | tippers (rate ≥ 0.95), both katas | Fisher against `hybrid-v2` 0/18 |
|---|---:|---:|
| `hybrid-v2.4` | 4/10 | **0.010** |
| `hybrid-v2.7` | 2/10 | 0.119 |
| `hybrid-v2.8` | 1/15 | 0.455 |

Only `hybrid-v2.4` separates. `hybrid-v2.8` — the pure partition — is
indistinguishable from `hybrid-v2` and has **0 of 10** on claim-office. The
tipper therefore hangs on `hybrid-v2.4`'s extra text, not on the partition.

Within that extra text, suspicion falls on the second mention of the cycle.
`hybrid-v2` enumerates the cycle once, in `tdd-experiment-mode.md`;
`hybrid-v2.4` carries the same list forward into `subagent-prompts.md` **and**
states it a second time as an arrow chain in `lab-only.md` under the heading
"Phase Continuation", reinforced by "Red/Green/Refactor for every test" and
"After Green → launch the refactor subagent". `hybrid-v2.7` removes exactly that
second mention and halves the tipper rate — not significant at n=10, but
consistent in direction.

---

## F-1.19.6 — `hybrid-v2.4` varies three to four times more in cost, `hybrid-v2.8` does not

| claim-office | `duration_seconds` σ | `total_tokens` σ | refactor rate σ |
|---|---:|---:|---:|
| `hybrid-v2` | 455 | 16.2 M | 0.10 |
| `hybrid-v2.8` | 599 | 21.9 M | **0.08** |
| `hybrid-v2.7` | 765 | 25.1 M | 0.23 |
| `hybrid-v2.4` | 1523 | 41.9 M | 0.29 |

The variance follows the tipper rate, not the mean: `hybrid-v2.4` runs range
from 2685 s to 5923 s. `hybrid-v2.8` has the tightest rate variance in the whole
field, tighter than the measurement basis.

For a workflow exported as a product baseline, predictable runtime is a quality
attribute in its own right. On that axis `hybrid-v2.8` is level with
`hybrid-v2` and `hybrid-v2.4` is markedly worse.

---

## F-1.19.7 — Marker health is unchanged across all four workflows

All four produce the four markers from `MARKERS.md` on both katas.
`predictions_total` sits at ≈ 2 × `cycle_count` (hybrid-v2.8 GoL: 20 predictions
over 10 cycles), `refactorings_applied` is non-zero everywhere, and
`tests_passing` is true in all 53 runs. The rule split is harmless from a
measurement standpoint — all four cells are usable without restriction.

---

## F-1.19.8 — The original 2.9 σ anomaly was an n=3 artifact

The motivation for this RQ was a value of 2.9 σ on `refactorings_applied`
across three game-of-life control runs, computed against the σ of `hybrid-v2`.

| | control (n=3, σ of `hybrid-v2`) | this RQ (n=5, pooled σ) |
|---|---:|---:|
| `refactorings_applied` GoL | 2.9 σ | 0.80 σ |

The value shrinks because `hybrid-v2.4` itself varies widely (σ 3.11 against
0.55 for `hybrid-v2`) — a deviation computed one-sidedly against the narrower σ
overstates the effect.

The directional result stands (F-1.19.1), and so does the methodological core
of the criticism: `refactorings_applied` was not among the compared metrics in
the control at all, the control ran on only one kata, and it ran outside the RQ
pipeline.

---

## F-1.19.9 — A period control was necessary and came back negative

The original measurement compared `hybrid-v2` runs from 2026-08 against
`hybrid-v2.4` runs from 2026-09, with a container rebuild in between
(2026-09-04, floating `node:22-slim` base). "`hybrid-v2.4` costs more" was
therefore indistinguishable from "September costs more".

| `hybrid-v2`, claim-office | `duration_seconds` | `total_tokens` | refactor rate | tippers |
|---|---:|---:|---:|---:|
| 2026-08 (n=5) | 2661 ± 411 | 81.9 M ± 17.0 M | 0.41 | 0/5 |
| 2026-09 (n=8) | 2704 ± 507 | 92.0 M ± 15.5 M | 0.39 | 0/8 |

No drift in cost or rate; `hybrid-v2` produces no tipper in either period. The
cells are merged.

On correctness the question stayed open: `14-family-steinheim` succeeds in 4 of
5 runs in 2026-08, in 2 of 8 in 2026-09 (Fisher p = 0.103). The August arm is
frozen at n=5, and further runs can no longer close this. It remains a
documented anomaly without the status of a finding — and one more reason to
read correctness statements on this kata with restraint (F-1.19.4).

---

## F-1.19.10 — An aborted run is recorded by the pipeline as a success

One `hybrid-v2.6` run ended its turn after the test-list phase: one `test-list`
skill call, no red/green/refactor, no `experiment-done.txt`, 71 s. It is
recorded in `metrics.json` as `exit_reason: "ok"` because the CLI exited with 0.

`aggregate-by-query.py:284` derives `completed_within_budget` from
`exit_reason` alone and excludes only `timeout`, `rate-limited`,
`transient-api-error`, `quota-exhausted` and `pi-retries-exhausted`. Such a run
therefore counts as complete, with `null` metrics throughout — precisely the
class the comment at that location warns about ("visually identical to a model
that failed the task").

The documented completion signal from `CLAUDE.md`
(`jq .run_status.exit_reason`) reports this run as fine. Only the existence of
`experiment-done.txt` is reliable. All numbers in this RQ are filtered on that
criterion.
