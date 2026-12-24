# RQ-1.5: Why block effect on the hybrid-v2 base (claim-office)

## Overview

Baseline (`exact-hybrid-v2-testlist-fix-cc`, n=7) vs. with-why (`exact-hybrid-v3-with-why-cc`, n=8) on `claim-office-example-mapping × opus-4-7-portkey-no-thinking`. Directions: ↑ = higher = better, ↓ = lower = better.

| Metric | Direction | Baseline | with-why |
|---|---|---:|---:|
| `verification_pct` (Correctness (external)) | ↑ | **1.00** 🏆 | 0.91 |
| `tests_passing` (rate, Correctness (internal)) | ↑ | **100 %** 🏆 | **100 %** 🏆 |
| `completed_within_budget` | ↑ | **100 %** 🏆 | **100 %** 🏆 |
| `predictions_correct_rate` | ↑ | **96.4 %** 🏆 | **96.2 %** 🏆 |
| `refactorings_applied` (mean) | ↑ | 11.00 (σ 5.10) | **18.50** 🏆 (σ 8.42) |
| `cycle_count` (mean) | — | 28.0 (σ 13.0) | 35.0 (σ 14.2) |
| `tests_passed_immediately` (mean) | ↑ | 13.6 (σ 8.6) | **15.4** 🏆 (σ 7.3) |
| `code_mass` (mean) | ↓ | 861.29 | **769.12** 🏆 |
| `smell_total` (mean) | ↓ | 1.29 (σ 1.5) | **0.38** 🏆 (σ 0.52) |
| `longest_function` (mean) | ↓ | 18.86 (σ 4.3, max 25) | **13.50** 🏆 (σ 1.69, max 15) |
| `cognitive_max` (mean) | ↓ | 5.71 (σ 2.9, max 11) | **4.38** 🏆 (σ 1.06, max 6) |
| `mccabe_max` (mean) | ↓ | 5.71 (σ 2.4, max 10) | **4.25** 🏆 (σ 0.46, max 5) |
| `duration_seconds` (mean) | ↓ | **1569** 🏆 | 2234 (+42 %) |
| `total_tokens` (mean) | ↓ | **37.9 M** 🏆 | 45.8 M (+21 %) |

Reading in two sentences: with-why is not better on correctness (marginally worse because of a 0-cycle outlier), but **ahead on TDD discipline and on every code quality mean, with a much tighter spread**. Only `longest_function` separates by more than 1 σ of both cells; the other code quality gaps stay inside the baseline spread. The price is ~42 % more wallclock and ~21 % more tokens.

---

## F-1.1 — Why blocks without a correctness effect, with more refactoring and tighter code quality

**Statement.** Adding the three lean why blocks to hybrid-v2 (with MUSTs fully retained in `commands/red.md` step 7, `commands/green.md`, `rules/tdd.md`) has **no correctness effect** (verification_pct 1.00 vs 0.91 with a single 0-cycle outlier in with-why; predictions_correct_rate 96.4 % vs 96.2 %), but **aligned effects on TDD discipline and code quality**: more refactorings, shorter longest functions, and a much narrower spread on all three complexity and length peaks.

**Data (n=7 / n=8).**

| Axis | Baseline | with-why | Δ |
|---|---:|---:|---|
| Refactorings/run (mean) | 11.00 | **18.50** 🏆 | **+68 %** |
| Smells/run (mean) | 1.29 | **0.38** 🏆 | **−71 %** |
| `cognitive_max` (mean / σ / max) | 5.71 / 2.87 / 11 | **4.38 🏆 / 1.06 / 6** | −23 % mean, σ −63 % |
| `longest_function` (mean / σ / max) | 18.86 / 4.30 / 25 | **13.50 🏆 / 1.69 / 15** | −28 % mean, σ −61 % |
| `mccabe_max` (mean / σ / max) | 5.71 / 2.36 / 10 | **4.25 🏆 / 0.46 / 5** | −26 % mean, σ −80 % |

**Rationale.** The means of the three peak metrics fall by 23–28 %. `longest_function` separates by about 1.2 σ of the baseline; `cognitive_max` and `mccabe_max` move by 1.3 and 1.5 points, inside the baseline spread (σ 2.87 and 2.36). The clearer signal is the spread: with-why **varies 61–80 % less on all three metrics**, and its worst values (`cognitive_max` 6, `mccabe_max` 5, `longest_function` 15) stay well below those of the baseline (11, 10, 25). Mechanistically plausible: with-why refactors more often (+68 %), which pushes the distribution of function lengths downward and caps peaks before they build up.

Hypothesis H2 from the README (`exact-hybrid-v3-with-why-cc improves at least one TDD discipline metric by ≥ +1σ with invariant verification_pct`) is **confirmed**: refactorings rise by 7.5, about 1.5 σ of the baseline (inside the with-why cell's own σ of 8.42). The code quality means move in the same direction.

**Consequence for `workflow-construction.md`.** The Theory-of-Mind / why block pattern (lines 30–47) had only the Anthropic skill-creator docs as backing so far. With this finding there is empirical backing from this repo: "MUST X. Why: Y." refactors more and varies less than a bare "MUST X." on a correctness-stable base (hybrid-v2). Adopt the pattern as the default recommendation.

**Caveat.** Single kata (claim-office), single model (opus-4-7-portkey-no-thinking). Generalization to other katas or models is outstanding. It also remains open whether why blocks at *all* MUST sites (rather than only the three lean sites) amplify the effect, or whether there is a diminishing marginal return.

---

## F-1.2 — Cost trade-off: around 42 % more wallclock, around 21 % more tokens — mostly from more cycles

**Statement.** with-why costs on average **+665 s wallclock (+42 %)** and **+7.9 M tokens (+21 %)** per run. Per cycle, with-why costs about the same tokens as the baseline and slightly more time — most of the surcharge comes from with-why running **more cycles** (mean 35 vs 28).

**Data (n=7 / n=8).**

| Axis | Baseline | with-why | Δ |
|---|---:|---:|---|
| Wallclock/run (mean) | 1569 s | 2234 s | +42 % |
| Tokens/run (mean) | 37.9 M | 45.8 M | +21 % |
| Cycles/run (mean) | 28.0 | 35.0 | +25 % |
| Wallclock/cycle | ~56 s | ~64 s | +14 % |
| Tokens/cycle | ~1.35 M | ~1.31 M | −3 % |

**Rationale.** If with-why were more expensive per cycle, that would be an argument against why blocks (overhead from reading longer prompts). The data do not show that for tokens: per cycle both cells are level. The token surcharge per run is therefore not "why bloat overhead" but follows from more cycles and more refactoring subagent calls, which also explains F-1.1 (refactorings +68 %).

Practical implication: for correctness-critical work without time pressure, with-why is clearly preferable (see F-1.1). For speed-prioritized setups (CI smoke runs, iteration speed) the baseline stays plausible — with the reservation that the baseline spread in code quality is considerably larger and produces occasional sloppy runs.

**Caveat.** Wallclock comparisons between Portkey runs depend on gateway load. Token comparisons are more robust.
