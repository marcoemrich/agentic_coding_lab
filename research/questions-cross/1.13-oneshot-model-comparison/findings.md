# RQ-oneshot-models — Findings

Twelve model cells on `claim-office` (`prose` prompt) with no workflow: one
instruction file per harness, no TDD, no phases. 59 `ok` runs, n=5 per cell
(`qwen3-8` n=4), `typescript-vitest` throughout.

## Overview

### Correctness (external) — primary outcome

| Cell | n | Correctness (external) | σ | scenarios passed (of 15) | `tests_passing` |
|---|---:|---:|---:|---:|---:|
| `fable-5-2-no-thinking` | 5 | 0.27 | 0.00 | 4–4 | 5/5 |
| `opus-5-5-no-thinking` | 5 | 0.24 | 0.04 | 3–4 | 5/5 |
| `sonnet-5-5-no-thinking` | 5 | 0.31 | 0.04 | 4–5 | 5/5 |
| `sonnet-5-6-no-thinking` | 5 | 0.33 | 0.00 | 5–5 | 5/5 |
| `gpt-6-1-sol-codex` | 5 | 0.27 | 0.00 | 4–4 | 5/5 |
| `gemini-4-argon` | 5 | 0.29 | 0.04 | 4–5 | 5/5 |
| `kimi-k3-sference` | 5 | 0.28 | 0.03 | 4–5 | 5/5 |
| `glm-5-3` | 5 | 0.27 | 0.00 | 4–4 | 5/5 |
| `deepseek-v4-1-flash` | 5 | 0.27 | 0.00 | 4–4 | 5/5 |
| `minimax-m3` | 5 | 0.28 | 0.03 | 4–5 | 5/5 |
| `qwen3-8` | 4 | 0.27 | 0.00 | 4–4 | 4/4 |
| `qwen3-8-flash-next` | 5 | 0.27 | 0.00 | 4–4 | 5/5 |

Higher = better. **No trophy**: all twelve means lie between 0.24 and 0.33, less
than one and a half scenarios apart. The value is a floor set by the prompt, not a model
score — see F-1.13.1.

### Code quality

| Cell | `cognitive_max` | `cognitive_avg` | `mccabe_max` | `longest_function` | Production LoC | Code Mass (APP) | Smell Total |
|---|---:|---:|---:|---:|---:|---:|---:|
| `fable-5-2-no-thinking` | 3.0 ± 1.0 | 1.45 | 4.6 | 12.6 | 386 | 1103 | 0.0 ± 0.0 |
| `opus-5-5-no-thinking` | 5.6 ± 0.5 | 2.95 | 6.0 | 20.6 | 162 | 619 | 0.0 ± 0.0 |
| `sonnet-5-5-no-thinking` | 8.4 ± 2.6 | 3.87 | 8.0 | 25.4 | 112 | 474 | 18.2 ± 3.5 |
| `sonnet-5-6-no-thinking` | 4.8 ± 1.1 | 2.39 | 4.6 | 17.6 | 163 | 613 | 0.0 ± 0.0 |
| `gpt-6-1-sol-codex` | 6.2 ± 1.6 | 2.96 | 6.4 | 19.4 | 115 | 517 | 0.0 ± 0.0 |
| `gemini-4-argon` | 6.6 ± 0.9 | 2.60 | 5.4 | 23.6 | 279 | 817 | 0.0 ± 0.0 |
| `kimi-k3-sference` | 5.2 ± 0.8 | 3.03 | 6.4 | 25.6 | 230 | 773 | 0.4 ± 0.9 |
| `glm-5-3` | 8.0 ± 2.3 | 3.31 | 7.4 | 28.6 | 217 | 776 | 0.4 ± 0.9 |
| `deepseek-v4-1-flash` | 7.6 ± 4.7 | 2.49 | 5.8 | 26.0 | 256 | 731 | 7.4 ± 6.8 |
| `minimax-m3` | 5.0 ± 1.6 | 1.94 | 5.2 | 27.6 | 323 | 966 | 0.0 ± 0.0 |
| `qwen3-8` | 9.5 ± 2.6 | 3.12 | 7.8 | 40.2 | 276 | 855 | 2.0 ± 2.4 |
| `qwen3-8-flash-next` | 7.0 ± 1.0 | 2.40 | 5.4 | 22.4 | 282 | 865 | 0.0 ± 0.0 |

Lower = better. **No trophies**: quality trophies require Correctness (external)
of at least 0.90, which no cell reaches.

### Test suite

| Cell | Tests | Test LoC | Mutation Score | mutants | survived |
|---|---:|---:|---:|---:|---:|
| `fable-5-2-no-thinking` | 67.4 ± 12.5 | 627 | 0.97 | 264.2 | 8.6 |
| `opus-5-5-no-thinking` | 14.2 ± 3.1 | 96 | 0.90 | 120.2 | 12.6 |
| `sonnet-5-5-no-thinking` | 4.2 ± 1.1 | 41 | 0.74 | 108.0 | 29.0 |
| `sonnet-5-6-no-thinking` | 13.0 ± 1.7 | 108 | 0.85 | 135.4 | 20.8 |
| `gpt-6-1-sol-codex` | 21.4 ± 3.2 | 129 | 0.95 | 99.0 | 5.2 |
| `gemini-4-argon` | 11.8 ± 3.6 | 295 | 0.85 | 151.0 | 22.4 |
| `kimi-k3-sference` | 30.4 ± 6.3 | 309 | 0.90 | 129.0 | 12.6 |
| `glm-5-3` | 34.2 ± 8.8 | 438 | 0.92 | 138.4 | 10.4 |
| `deepseek-v4-1-flash` | 6.0 ± 2.1 | 104 | 0.84 | 131.4 | 20.6 |
| `minimax-m3` | 29.2 ± 15.9 | 330 | 0.87 | 175.0 | 26.0 |
| `qwen3-8` | 38.0 ± 13.0 | 497 | 0.88 | 156.5 | 19.5 |
| `qwen3-8-flash-next` | 44.8 ± 11.5 | 499 | 0.93 | 141.2 | 10.2 |

Read Mutation Score with the mutant counts: the populations differ by a factor of
2.7.

### Cost

| Cell | duration (s) | total tokens | `cost_usd` | range |
|---|---:|---:|---:|---:|
| `fable-5-2-no-thinking` | 367 | 2.12 M | $11.64 | $5.47–21.10 |
| `opus-5-5-no-thinking` | 88 | 0.44 M | $0.66 | $0.62–0.71 |
| `sonnet-5-5-no-thinking` | 39 | 0.27 M | $0.23 | $0.15–0.32 |
| `sonnet-5-6-no-thinking` | 78 | 0.37 M | $0.36 | $0.34–0.40 |
| `gpt-6-1-sol-codex` | 136 | 0.11 M | $0.07 | $0.07–0.08 |
| `gemini-4-argon` | 226 | 0.18 M | $0.20 | $0.14–0.25 |
| `kimi-k3-sference` | 222 | 0.33 M | $0.42 | $0.26–0.73 |
| `glm-5-3` | 291 | 0.55 M | $0.26 | $0.12–0.49 |
| `deepseek-v4-1-flash` | 92 | 0.13 M | $0.04 | $0.04–0.05 |
| `minimax-m3` | 306 | 1.41 M | $0.20 | $0.14–0.30 |
| `qwen3-8` | 155 | 0.45 M | $0.40 | $0.32–0.48 |
| `qwen3-8-flash-next` | 996 | 1.46 M | $0.10 | $0.04–0.17 |

`cost_usd` is a list-price comparison value, not an invoice. No trophies, for the
same gating reason.

---

## F-1.13.1 — The prose prompt sets a correctness floor that every model lands on

The same four scenarios carry nearly the whole score in every cell:
`01-block-exact-three`, `03-alike-different-types` and `06-dragon-material-clause`
pass in 59 of 59 runs, `10-cap-exhaustion` in 57. `15-unlucky-tordan` passes in 12.
The other ten pass in none.

The failures are shared, not random. One run per model was replayed on the
scenarios, without `qwen3-8`, and all five runs of `sonnet-5-6-no-thinking`. Wherever
a single rule is at stake, the models return the identical non-matching answer, with
one exception in the last row:

| Scenario | Acceptance suite | the models | reading the models chose |
|---|---|---|---|
| `02-block-not-four` | premium 115 | 99 | four runes are one block of three plus one single |
| `04-deductible-per-item` | payout 600 | 700 | the deductible applies once per incident |
| `08-newcomer-cursed` | premium 165 | 170 | the first-insurance surcharge applies on top of the cursed surcharge |
| `07-clause-conflict` | payout 400 | 900 | full reimbursement for dragon material beats the 50 % clause |

The exception is `sonnet-5-6-no-thinking`: four of its five runs pay 400, as the suite
does, because they let the 50 % clause win; the fifth pays 900. The scenario still
fails in all five, on its premium (148 against 145).

The prose prompt does not decide these points. It says "a building block of 3 alike
components" and "a deductible of 100 G applies per damage event"; the
`example-mapping` variant of the kata settles each with an example (4 runes → 100 G,
deductible "once per damaged item"). Each shared answer is a defensible reading of
the prose.

H1 is rejected: the cells spread by 0.09, not by more than 0.2. The one-shot axis
does not separate the models on correctness, because the prompt withholds the
information the score depends on.

---

## F-1.13.2 — The low score must not be read as the price of having no workflow

This RQ and RQ-current-models-ptdd differ in two factors at once, workflow **and**
prompt style. Their distance (0.24–0.33 here, 0.77–1.00 there) cannot be assigned
to the workflow. RQ-prompt-correctness holds the workflow constant and points to the
prompt: under a full TDD workflow, its Opus and Sonnet cells (4.6 and 4.7) score
0.21–0.29 on the prose prompt, overlapping the range measured here without any workflow.

H2, whether the workflow lifts weak models more than strong ones, is therefore not
testable with this pair: all cells sit on the same floor.

---

## F-1.13.3 — Green, strong suites confirm the wrong reading

`tests_passing` is true in 59 of 59 runs while no run exceeds five of fifteen
scenarios. The suites are not weak either: Mutation Score spans 0.74 to 0.97. They
pin the behavior the model decided on, including the four readings above. Neither
the internal suite nor its Mutation Score signals a misread requirement.

H4 is rejected. Seven of twelve cells write more than 20 tests, `fable-5-2-no-thinking`
67.4 on average. Suite size is a model property here: `sonnet-5-5-no-thinking` (4.2)
and `deepseek-v4-1-flash` (6.0) write a handful.

---

## F-1.13.4 — Without a workflow, smells return in two cells

Smell Total is 0.0 in all twelve cells of RQ-current-models-ptdd. Here it reaches
18.2 in `sonnet-5-5-no-thinking` (14 to 23 in every run) and 7.4 in
`deepseek-v4-1-flash` (0 to 14); the other ten cells stay at 2.0 or below. The
two-factor caveat of F-1.13.2 applies to this comparison as well.

Complexity does not move uniformly, so H3 holds only for the frontier cells.
`cognitive_max` is higher here than under the workflow for `fable-5-2-no-thinking`
(3.0 against 2.2), `opus-5-5-no-thinking` (5.6 against 2.4), `sonnet-5-5-no-thinking`
(8.4 against 2.6), `sonnet-5-6-no-thinking` (4.8 against 2.0) and `gpt-6-1-sol-codex` (6.2 against 3.0), and lower for
`kimi-k3-sference` (5.2 against 8.6), `glm-5-3` (8.0 against 9.0) and `minimax-m3`
(5.0 against 6.8).

---

## F-1.13.5 — A price factor of about 270 buys no correctness on this prompt

`fable-5-2-no-thinking` costs $11.64 per run, `deepseek-v4-1-flash` $0.04, at the
same Correctness (external) of 0.27. What the expensive cell buys is structure: the
lowest `cognitive_max` (3.0) and `longest_function` (12.6) and the largest suite, at
the highest Production LoC (386). Its cost varies by a factor of four between runs.

---

## F-1.13.6 — `qwen3-8` completes the kata when no test list is involved

All four valid `qwen3-8` runs deliver a working CLI and a green suite, at the same
0.27 as the field. The test-list drop mode seen in earlier workflow runs of this
model has no counterpart here. This answers H5; with n=4 and the floor of F-1.13.1 it
says nothing about how the model ranks.

---

## F-1.13.7 — Without a workflow, Sonnet 5.6 writes more and cleaner code than Sonnet 5.5, at a higher cost

| | `sonnet-5-6-no-thinking` | `sonnet-5-5-no-thinking` | runs overlap |
|---|---:|---:|---|
| Correctness (external) | 0.33 ± 0.00 | 0.31 ± 0.04 | yes |
| Smell Total | 0.0 ± 0.0 | 18.2 ± 3.5 | **no** |
| `cognitive_max` | 4.8 ± 1.1 | 8.4 ± 2.6 | yes |
| `mccabe_max` | 4.6 ± 0.5 | 8.0 ± 2.5 | **no** |
| `longest_function` | 17.6 ± 2.6 | 25.4 ± 6.3 | yes |
| Production LoC | 163 ± 14 | 112 ± 8 | **no** |
| Code Mass (APP) | 613 ± 29 | 474 ± 37 | **no** |
| Tests | 13.0 ± 1.7 | 4.2 ± 1.1 | **no** |
| Mutation Score | 0.85 ± 0.07 | 0.74 ± 0.11 | yes |
| duration (s) | 78 ± 8 | 39 ± 5 | **no** |
| total tokens | 0.37 M ± 0.02 M | 0.27 M ± 0.06 M | yes |
| `cost_usd` | $0.36 ± 0.02 | $0.23 ± 0.08 | **no** |

**The smells of Sonnet 5.5 are almost all magic numbers** (17.6 of 18.2 per run).
Sonnet 5.6 has none in any run.

**The direction on size and cost is the opposite of the workflow runs.** Under
`exact-ptdd-v1-cc`, Sonnet 5.6 is the leaner and cheaper of the two
(RQ-current-models-ptdd F-1.12.13). Here it writes 46 % more Production LoC, three
times the tests, and takes twice the time. The two RQs also differ in prompt style
(F-1.13.2), so the reversal cannot be assigned to the workflow alone.

**The correctness lead is one scenario in two runs.** All five Sonnet 5.6 runs pass
`15-unlucky-tordan`, three of five Sonnet 5.5 runs do. On the floor of F-1.13.1 that
is not a ranking.

**Model and Claude Code version vary together**: 2.1.355 for Sonnet 5.6, 2.1.311 for
Sonnet 5.5 (README, Confound 5).

---

## Caveats

**Isolated and audited runs are mixed.** Thirteen runs carry the isolation marker
(all five `deepseek-v4-1-flash`, all five `sonnet-5-6-no-thinking`, two `minimax-m3`,
one `qwen3-8-flash-next`); the other 46 were audited from their transcripts. The
isolated runs score 0.27 or 0.33, inside the range of the audited ones.

**`qwen3-8` holds four replicates.** The model is no longer offered on its route; see
the README, "Isolation and the qwen3-8 gap".

**Harness and route vary with the model**, as set out in the README's "Confounds".
