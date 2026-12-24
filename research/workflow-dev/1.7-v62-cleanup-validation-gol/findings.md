# RQ-1.7: exact-hybrid-v4-cleaned-cc vs exact-hybrid-v3-with-why-cc (game-of-life)

## Overview

Baseline (`exact-hybrid-v3-with-why-cc`, n=5) vs. cleaned (`exact-hybrid-v4-cleaned-cc`, n=10) on `game-of-life-example-mapping × opus-4-7-portkey-no-thinking`. Directions: ↑ = higher = better, ↓ = lower = better.

| Metric | Direction | exact-hybrid-v3-with-why-cc | exact-hybrid-v4-cleaned-cc |
|---|---|---:|---:|
| `tests_passing` rate (Correctness (internal)) | ↑ | **100 %** 🏆 | **100 %** 🏆 |
| `completed_within_budget` rate | ↑ | **100 %** 🏆 | **100 %** 🏆 |
| `predictions_correct_rate` (pooled) | ↑ | 98.8 % | **100 %** 🏆 |
| `refactorings_applied` mean | ↑ | 6.40 (σ 3.21) | **7.90** 🏆 (σ 1.85) |
| `tests_passed_immediately` mean | — | 2.20 (σ 3.03) | 0.70 (σ 2.21) |
| `cycle_count` mean (σ) | — | 8.40 (σ 0.55) | 8.50 (σ 1.35) |
| `code_mass` mean | ↓ | **151.0** 🏆 (σ 11) | **153.3** 🏆 (σ 14) |
| `smell_total` mean | ↓ | **2.80** 🏆 (σ 0.84) | **2.40** 🏆 (σ 0.52) |
| `longest_function` mean (σ, max) | ↓ | **13.20** 🏆 (σ 5.07, max 22) | **15.50** 🏆 (σ 4.90, max 24) |
| `cognitive_max` mean (σ, max) | ↓ | **4.80** 🏆 (σ 5.81, max 15) | **4.30** 🏆 (σ 2.79, max 10) |
| `mccabe_max` mean (σ, max) | ↓ | **4.60** 🏆 (σ 3.13, max 10) | **4.20** 🏆 (σ 1.32, max 6) |
| `duration_seconds` mean | ↓ | **569** 🏆 | 627 (+10 %) |
| `total_tokens` mean | ↓ | **9.50 M** 🏆 | 10.48 M (+10 %) |

Reading in two sentences: the RQ-1.6 recommendation generalizes to GoL — hybrid-v4 is correctness-equivalent (both 100/100), shows **no code quality difference beyond the spread** (`cognitive_max` and `mccabe_max` slightly lower, `longest_function` slightly higher) at a narrower spread on the two complexity peaks, and a moderate discipline drift (+23 % refactorings). The cost surcharge of +10 %/+10 % points the same way as on claim-office.

---

## F-1.1 — Cleanup equivalence generalizes: no correctness regression on GoL

**Statement.** On game-of-life-example-mapping, correctness stays invariant between exact-hybrid-v3-with-why-cc and exact-hybrid-v4-cleaned-cc: `tests_passing` 100 %/100 %, `completed_within_budget` 100 %/100 %, `predictions_correct_rate` 98.8 % / 100 %. This repeats the cleanup equivalence picture from RQ-1.6 (claim-office) — both main finding axes stay stable in the cross-kata validation.

**Data (n=5 / n=10).**

| Metric | exact-hybrid-v3-with-why-cc | exact-hybrid-v4-cleaned-cc |
|---|---|---|
| `tests_passing` | 5/5 (100 %) | 10/10 (100 %) |
| `completed_within_budget` | 5/5 (100 %) | 10/10 (100 %) |
| `predictions_correct_rate` | 98.8 % (83/84) | 100.0 % (170/170) |

**Rationale.** H0 (equivalence on GoL) confirmed. As expected, `verification_pct` is not informative on GoL because internal vitest tests are the only correctness source — both workflows reach 100 %. The difference in prediction rate (98.8 % → 100 %) is statistically within the noise (1 wrong prediction for hybrid-v2 across 84 predictions), but directionally consistent with the RQ-1.6 finding. H1 (kata-specific cleanup effect) is thus clearly refuted on the correctness axis.

---

## F-1.2 — No code quality difference beyond the spread; complexity peaks vary less

**Statement.** exact-hybrid-v4-cleaned-cc and exact-hybrid-v3-with-why-cc are level on code quality on GoL. `cognitive_max` (4.80 → 4.30) and `mccabe_max` (4.60 → 4.20) are slightly lower, `longest_function` (13.20 → 15.50) slightly higher, and every gap is smaller than the σ of either cell. What does differ is the spread of the two complexity peaks: σ falls by 52 % on `cognitive_max` and by 58 % on `mccabe_max`, and the maxima drop from 15 to 10 and from 10 to 6.

**Data (n=5 / n=10).**

| Metric (↓ = better) | exact-hybrid-v3-with-why-cc | exact-hybrid-v4-cleaned-cc | Δ |
|---|---:|---:|---|
| `cognitive_max` mean / σ / max | 4.80 / 5.81 / 15 | 4.30 / 2.79 / 10 | −10 % mean, σ −52 % |
| `mccabe_max` mean / σ / max | 4.60 / 3.13 / 10 | 4.20 / 1.32 / 6 | −9 % mean, σ −58 % |
| `longest_function` mean / σ / max | 13.20 / 5.07 / 22 | 15.50 / 4.90 / 24 | +17 % mean, σ −3 % |

**Rationale.** The wide spread of the exact-hybrid-v3-with-why-cc cell comes from a single run (`cognitive_max` 15, `mccabe_max` 10, `longest_function` 22) at n=5. Whether hybrid-v4 suppresses such outliers or the n=5 cell happened to catch one cannot be told apart here. The spread of `longest_function` is the same in both cells, so there is no general narrowing.

`code_mass` (151.0 → 153.3) and `smell_total` (2.80 → 2.40) are also level within the noise. On claim-office `code_mass` rose by 14 %.

---

## F-1.3 — Discipline drift carries over to GoL: +23 % refactorings (claim-office: +34 %)

**Statement.** exact-hybrid-v4-cleaned-cc refactors +23 % more often on GoL than exact-hybrid-v3-with-why-cc (6.40 → 7.90 mean, σ 3.21 → 1.85), a gap inside the baseline spread. The effect is smaller than on claim-office (+34 %), but the direction is the same. `cycle_count` is nearly identical (8.40 → 8.50), and `tests_passed_immediately` falls from 2.20 to 0.70 (more tests are actually produced in Red instead of going green directly).

**Data (n=5 / n=10).**

| Metric (↑ = better for discipline) | exact-hybrid-v3-with-why-cc | exact-hybrid-v4-cleaned-cc | Δ |
|---|---:|---:|---|
| `refactorings_applied` mean / σ | 6.40 / 3.21 | **7.90 / 1.85** | +23 % mean, σ −42 % |
| `cycle_count` mean / σ / range | 8.40 / 0.55 / 8–9 | 8.50 / 1.35 / 5–10 | +1 % |
| `tests_passed_immediately` mean | 2.20 | 0.70 | −68 % (discipline improvement) |
| `predictions_correct_rate` | 98.8 % | **100 %** | +1.2 pp |

**Rationale.** H1 (kata-specific cleanup effect) is refuted on the discipline axis as well — the refactor.md decoupling effect is not claim-office-specific but also produces additional refactor subagent spawns on GoL. The smaller effect size (+23 % vs +34 %) is plausible: GoL has fewer cycles (mean 8.5 vs 37 on claim-office), hence fewer absolute iterations in which the drift can build up.

The `tests_passed_immediately` reduction (2.20 → 0.70, −68 %) shows that hybrid-v4 stays *stricter in Red* — more tests actually go red before the Green skill makes them pass. This is a qualitative discipline gain that was not visible in RQ-1.6 on claim-office (both were at ~15 there).

---

## F-1.4 — Cost surcharge in the same direction: +10 % wallclock, +10 % tokens

**Statement.** hybrid-v4 costs +58 s wallclock (+10 %) and +0.98 M tokens (+10 %) per run on GoL. Both gaps lie inside the spread; the direction matches claim-office (+13 % / +14 % in RQ-1.6).

**Data (n=5 / n=10).**

| Metric (↓ = better) | exact-hybrid-v3-with-why-cc | exact-hybrid-v4-cleaned-cc | Δ |
|---|---:|---:|---|
| `duration_seconds` mean | **569** 🏆 (σ 171) | 627 (σ 117) | +10 % |
| `total_tokens` mean | **9.50 M** 🏆 (σ 2.68 M) | 10.48 M (σ 2.08 M) | +10 % |
| `cycle_count` mean | 8.40 | 8.50 | +1 % |
| `total_tokens / cycle` (≈) | 1.13 M | 1.23 M | +9 % |

**Rationale.** H2 (cost equivalence on GoL) is not confirmed, but not refuted either: hybrid-v4 is more expensive in the mean, by less than one σ. With the cycle count level, the surcharge arises per cycle (+9 % tokens/cycle). As on claim-office, the spread drops for both `duration_seconds` (σ 171 → 117) and `total_tokens` (σ 2.68 M → 2.08 M) — hybrid-v4 is more consistent in cost, which is an operational advantage for wallclock budgeting.

---

## Hypothesis status

| Hypothesis | Status | Evidence |
|---|---|---|
| **H0** Cleanup equivalence on GoL | confirmed | correctness 100/100, code quality level within the spread, discipline drift in the same direction as on claim-office |
| **H1** Kata-specific cleanup effect | refuted | +23 % refactorings on GoL (vs +34 % on claim-office), same direction; code quality level on both katas |
| **H2** Cost equivalence on GoL | open | +10 % wallclock, +10 % tokens in the mean, both inside the spread |

## Consequences

1. **The exact-hybrid-v4-cleaned-cc recommendation holds for GoL.** The default baseline established in RQ-1.6 is behaviourally equivalent on the training-known kata too, without a code quality gain or loss. The recommendation in [`workflow-construction.md`](../workflow-construction.md) stays unchanged; the cross-kata validation strengthens it.
2. **A narrower spread on the complexity peaks shows up twice.** RQ-1.5 (exact-hybrid-v3-with-why-cc vs v6.1-hybrid on claim-office) finds a σ reduction of 63–80 % on `cognitive_max` and `mccabe_max`; here it is 52–58 % (hybrid-v4 vs exact-hybrid-v3-with-why-cc). More refactorings → more consistent peaks is a candidate mechanism, but both times the wider cell owes its σ to one or two runs.
3. **Open questions for follow-up RQs:**
   - Do the findings hold on other models (Sonnet, Haiku, direct API without Portkey)?
   - Are the +10 % wallclock worth it — is there a hybrid-v4.3 variant that keeps only one of the three cleanup axes and is more cost-optimal?
   - Are the +23 % refactorings on GoL "real" improvements (the code gets better with each iteration) or overshooting (refactorings without marginal value)? A Mutation Score measurement would be the direct test.

**Caveat n=5.** The exact-hybrid-v3-with-why-cc cell holds only five runs, and one of them carries most of its spread. All effect sizes here have wide confidence intervals, the σ comparison in particular.
