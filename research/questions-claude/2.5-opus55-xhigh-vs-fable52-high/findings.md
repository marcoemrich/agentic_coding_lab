# RQ-opus55-xhigh-vs-fable52-high Findings

Opus 5.5 at effort `xhigh` against Fable 5.2 at effort `high` on
`game-of-life-prose × baseline-oneshot-v1-cc` (vibe coding: one shot, tests
added afterwards, no TDD). n=3 per cell. This RQ was run as a lab
demonstration, not as a precision measurement — read every difference below
with the caveats at the end.

## Overview

Code quality (lower = better), correctness (higher = better) and effort
(lower = better). Mean values, σ in parentheses.

| Metric | opus-5-5-xhigh | fable-5-2-high |
|---|---:|---:|
| `verification_pct` ↑ | **1.00** 🏆 (0) | **1.00** 🏆 (0) |
| `tests_passing` ↑ | **3/3** 🏆 | **3/3** 🏆 |
| Code Mass (APP) ↓ | **188.7** 🏆 (16.0) | **191.3** 🏆 (4.6) |
| Smell Total ↓ | **0.0** 🏆 (0) | **0.0** 🏆 (0) |
| Production LoC ↓ | **46.0** 🏆 (5.6) | **40.3** 🏆 (5.9) |
| `functions` | 5.7 (1.2) | 6.3 (0.6) |
| `avg_loc_per_function` ↓ | 6.21 (0.90) | **4.71** 🏆 (1.30) |
| `longest_function` ↓ | **12.7** 🏆 (3.1) | **10.3** 🏆 (1.5) |
| `cognitive_max` ↓ | **5.7** 🏆 (2.3) | **3.7** 🏆 (0.6) |
| `cognitive_avg` ↓ | **2.96** 🏆 (0.39) | **2.56** 🏆 (0.51) |
| `mccabe_max` ↓ | **4.3** 🏆 (0.6) | **4.0** 🏆 (0) |
| `duration_seconds` ↓ | 81 (27) | **46** 🏆 (4) |
| `total_tokens` ↓ | 853 k (397 k) | **425 k** 🏆 (42 k) |
| `cost_usd` ↓ | **0.94** 🏆 (0.42) | 1.44 (0.22) |

Trophy rules applied: both cells pass the correctness gate (`verification_pct`
1.00), so every quality and efficiency row is a real contest. Where the gap is
below 1 σ of the noisier cell, both cells get the trophy (no effect at n=3).
`functions` carries no trophy — more functions is neither better nor worse on
its own; `avg_loc_per_function` is the row that reads it.

---

## F-2.5.1 — Both settings vibe-code a correct, smell-free game-of-life of the same size

Every run in both cells passes its own suite and the external verification
suite, and no run produces a single smell. Code Mass (APP) is
indistinguishable (188.7 vs 191.3, σ 16.0 on the Opus side).

| Cell | n | `verification_pct` | `tests_passing` | Smell Total | Code Mass (APP) |
|---|---:|---:|---:|---:|---:|
| opus-5-5-xhigh | 3 | 1.00 | 3/3 | 0.0 | 188.7 |
| fable-5-2-high | 3 | 1.00 | 3/3 | 0.0 | 191.3 |

game-of-life is training-known; on this kata neither model needs the higher
effort setting to reach a correct solution. Correctness and overall size do
not separate the two settings — if anything does, it is how the code is cut
into functions (F-2.5.2).

---

## F-2.5.2 — Fable 5.2 (high) cuts the same code into smaller functions

At equal Code Mass (APP), Fable's functions are shorter on average
(`avg_loc_per_function` 4.71 vs 6.21, a gap above 1 σ of either cell) and it
writes slightly less Production LoC (40.3 vs 46.0). `longest_function`,
`cognitive_max` and `cognitive_avg` point the same way, but each gap stays
inside the Opus cell's σ.

| Cell | Production LoC | `functions` | `avg_loc_per_function` | `longest_function` | `cognitive_max` |
|---|---:|---:|---:|---:|---:|
| opus-5-5-xhigh | 46.0 | 5.7 | 6.21 | 12.7 | 5.7 |
| fable-5-2-high | 40.3 | 6.3 | 4.71 | 10.3 | 3.7 |

The direction is consistent across all decomposition metrics, which is the
only reason to report it at n=3. The Opus cell is also the noisier one (σ 2.3
on `cognitive_max` against 0.6), so the contrast is "Fable is uniformly
compact" more than "Opus is uniformly worse".

---

## F-2.5.3 — Fable 5.2 (high) needs half the tokens, but Opus 5.5 (xhigh) is cheaper at list price

Fable finishes in 46 s on 425 k tokens; Opus takes 81 s on 853 k tokens and
varies much more between runs. Despite that, Opus costs less per run
(0.94 vs 1.44 USD), because Fable 5.2's list price is twice Opus 5.5's on
input and output (8/40 vs 4/20 USD per MTok).

| Cell | `duration_seconds` | `total_tokens` | `cost_usd` |
|---|---:|---:|---:|
| opus-5-5-xhigh | 81 | 853 k | 0.94 |
| fable-5-2-high | 46 | 425 k | 1.44 |

`xhigh` spends more tokens than `high` here, as expected — but that extra
spend bought no measurable quality on this kata (F-2.5.1, F-2.5.2). The cost
ranking is a tariff effect: compare `total_tokens` first. `cost_usd` is a
list-price comparison value; on the Max subscription nothing is billed per
token.

---

## Caveats

- **n=3 per cell.** Every difference above is a direction, not an established
  effect.
- **Mixed CLI versions.** The three Opus runs ran on Claude Code 2.1.280, the
  three Fable runs on 2.1.311 — the batch image was rebuilt between the two
  because Fable 5.2 requires ≥ 2.1.290. Kept deliberately for this
  demonstration; a precision rerun would pin `harness_version` as a control.
- **Model and effort vary together.** The RQ answers "which of these two
  settings", not "how much does effort contribute". The crossed cells
  (`opus-5-5-high`, `fable-5-2-xhigh`) would separate the two.
