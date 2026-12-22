# TDD phase chain — 2026-11-13_13-49-20_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash

**7 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Red -> Verify -> Skip -> Verify -> Both -> Verify
```

Deviations present: `Both` ×1 (test and implementation changed together — no verified red), `Skip` ×1 (test arrived and passed immediately — never red)

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 7 |
| `cycles_total` | 2 |
| `cycles_closed` | 0 |
| `test_first_rate` | 0.333 |
| `red_batch_size` | 6.0 |
| `red_batch_max` | 6 |
| `red_batch_unmeasurable` | 0 |
| `green_batch_size` | None |
| `refactor_events` | 0 |
| `skip_events` | 1 |
| `refactor_per_cycle` | None |
| `green_attempts` | None |
| `deviations` | 2 |
| `opens_red` | True |
| `ends_green` | True |
| `verification_tests` | 0 |
| `verification_red` | 0 |
| `tdd_after_cutoff` | 0 |
| `tdd_discipline` | 0.0 |
| `tdd_discipline_test_first` | 0.333 |
| `tdd_discipline_step` | 0.167 |
| `tdd_discipline_closure` | 0.0 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (0 of 2 closed with a Green)

  1. `1–4`  Red -> Verify -> Skip -> Verify  ← never closed
  2. `5–7`  Both -> Verify -> Verify  ← never closed

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Verify` | 4 | nothing changed, suite re-run |
| `Red` | 1 | a new failing test arrived |
| `Skip` | 1 | test arrived and passed immediately — never red |
| `Both` | 1 | test and implementation changed together — no verified red |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Red | fail | 74/6 | _(initial tree: 15 files)_ |
| 2 | Verify | fail | 74/6 | — |
| 3 | Skip | pass | 80/0 | `src/claim-office.spec.ts`, `src/claim.spec.ts`, `src/quote.spec.ts` |
| 4 | Verify | pass | 80/0 | — |
| 5 | Both | pass | 90/0 | `src/claim.ts`, `src/scenarios.spec.ts` |
| 6 | Verify | pass | 90/0 | — |
| 7 | Verify | pass | 90/0 | — |

Final suite state: **pass**.

