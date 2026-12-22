# TDD phase chain — 2026-11-13_13-57-07_claim-office-prose_baseline-oneshot-v1-pi_minimax-m3

**7 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Red -> Skip -> Refactor -> Refactor -> Refactor -> Skip -> Verify
```

Deviations present: `Skip` ×2 (test arrived and passed immediately — never red)

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 7 |
| `cycles_total` | 2 |
| `cycles_closed` | 0 |
| `test_first_rate` | 0.333 |
| `red_batch_size` | 1.0 |
| `red_batch_max` | 1 |
| `red_batch_unmeasurable` | 0 |
| `green_batch_size` | None |
| `refactor_events` | 3 |
| `skip_events` | 2 |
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
| `tdd_discipline_step` | 1.0 |
| `tdd_discipline_closure` | 0.0 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (0 of 2 closed with a Green)

  1. `1–5`  Red -> Skip -> Refactor -> Refactor -> Refactor  ← never closed
  2. `6–7`  Skip -> Verify  ← never closed

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Refactor` | 3 | implementation changed, suite stayed green |
| `Skip` | 2 | test arrived and passed immediately — never red |
| `Red` | 1 | a new failing test arrived |
| `Verify` | 1 | nothing changed, suite re-run |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Red | fail | 28/1 | _(initial tree: 9 files)_ |
| 2 | Skip | pass | 29/0 | `src/domain/claims.spec.ts` |
| 3 | Refactor | pass | 29/0 | `src/domain/claims.ts`, `src/domain/pricing.ts`, `src/domain/rounding.ts` |
| 4 | Refactor | pass | 29/0 | `src/cli.ts`, `src/domain/rounding.ts`, `src/domain/validation.ts` |
| 5 | Refactor | pass | 29/0 | `src/domain/validation.ts` |
| 6 | Skip | pass | 36/0 | `src/domain/validation.spec.ts` |
| 7 | Verify | pass | 36/0 | — |

Final suite state: **pass**.

