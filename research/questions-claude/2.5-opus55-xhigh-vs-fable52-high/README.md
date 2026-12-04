---
id: RQ-opus55-xhigh-vs-fable52-high
question: "How does the code quality of Opus 5.5 at effort xhigh differ from Fable 5.2 at effort high when both vibe-code game-of-life in one shot?"
factors:
  model:
    - opus-5-5-xhigh
    - fable-5-2-high
controls:
  workflow: baseline-oneshot-v1-cc
  kata_base: game-of-life
  prompt: prose
outcomes:
  # primary: code quality
  - code_mass
  - smell_total
  - production_loc
  - functions
  - avg_loc_per_function
  - longest_function
  - cognitive_max
  - cognitive_avg
  - mccabe_max
  # secondary: correctness (internal + external)
  - tests_passing
  - verification_pct
  # context
  - duration_seconds
  - total_tokens
  - cost_usd
min_replicates: 3
---

# RQ-opus55-xhigh-vs-fable52-high: Opus 5.5 (xhigh) vs Fable 5.2 (high), vibe-coded

Does the larger model at a lower effort level write better code than the smaller
model pushed to a higher effort level — when no workflow structure helps either
of them? The setup removes everything that could carry the difference except the
model and its effort setting: a training-known kata (game-of-life), a prose prompt
and the plain vibe-coding baseline `baseline-oneshot-v1-cc` (one shot, tests added
afterwards, no TDD).

## Why a new RQ

Every Claude Code cell in the lab so far ran at the container default effort,
`effortLevel: "medium"` in `experiments/docker/claude-config/settings.json`.
Effort was never a factor, and the existing `opus-5-5` / `fable-5-2` cells are
medium-effort cells. This RQ introduces two explicit-effort cells
(`opus-5-5-xhigh`, `fable-5-2-high`) that pass `claude --effort <level>` and record
it in `metrics.json.effort`. They are new labels on purpose: mixing them with the
medium cells would smear an uncontrolled factor into existing RQs.

## Design

| Cell | Model | Effort | Thinking |
|---|---|---|---|
| `opus-5-5-xhigh` | `claude-opus-5-5` | xhigh | adaptive (on) |
| `fable-5-2-high` | `claude-fable-5-2[1m]` | high | adaptive (on) |

Both are native routes (OAuth bypass, Max subscription). `cost_usd` is the
list-price comparison value, not an invoice. Effort is not a tariff axis; the
per-token rates equal the medium cells.

The comparison is deliberately confounded on two axes — model *and* effort
differ. It answers the practical question "which of these two settings to pick",
not "how much does effort contribute". Separating the two would need the
crossed cells (`opus-5-5-high`, `fable-5-2-xhigh`), which are a natural extension
if the result is interesting.

## Hypotheses

- **H1 (quality separation)** — the two cells differ in decomposition
  (`avg_loc_per_function`, `longest_function`, `cognitive_max`) rather than in
  correctness, because game-of-life is training-known and correctness is
  expected to saturate on both.
- **H2 (effort buys volume, not structure)** — the higher-effort cell spends more
  `total_tokens` and `duration_seconds`; whether that turns into smaller
  functions or just more Production LoC is the actual question.
- **H3 (smells stay near zero)** — on a vibe-coded game-of-life `smell_total` is
  expected to be low for both; any non-zero value is a real difference, not noise.

## Caveats

- n=5 per cell. On a training-known kata both models may land on near-identical
  memorized solutions; then the honest result is "no measurable difference".
- `baseline-oneshot-v1-cc` has no TDD phases, so all TDD-discipline columns are
  meaningless here and are not outcomes.
- `mutation_score` is not an outcome; add it if test strength becomes interesting
  (post-hoc tests are exactly where it would separate).
