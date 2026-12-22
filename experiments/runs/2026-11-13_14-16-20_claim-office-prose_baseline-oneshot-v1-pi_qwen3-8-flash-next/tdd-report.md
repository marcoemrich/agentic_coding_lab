# TDD phase chain — 2026-11-13_14-16-20_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8-flash-next

**5 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Red -> Green? -> Verify -> Skip -> Refactor
```

Deviations present: `Green?` ×1 (implementation changed, still failing), `Skip` ×1 (test arrived and passed immediately — never red)

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 5 |
| `cycles_total` | 1 |
| `cycles_closed` | 0 |
| `test_first_rate` | 0.5 |
| `red_batch_size` | 7.0 |
| `red_batch_max` | 7 |
| `red_batch_unmeasurable` | 0 |
| `green_batch_size` | None |
| `refactor_events` | 1 |
| `skip_events` | 1 |
| `refactor_per_cycle` | None |
| `green_attempts` | None |
| `deviations` | 1 |
| `opens_red` | True |
| `ends_green` | True |
| `verification_tests` | 0 |
| `verification_red` | 0 |
| `tdd_after_cutoff` | 0 |
| `tdd_discipline` | 0.0 |
| `tdd_discipline_test_first` | 0.5 |
| `tdd_discipline_step` | 0.143 |
| `tdd_discipline_closure` | 0.0 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (0 of 1 closed with a Green)

  1. `1–5`  Red -> Green? -> Verify -> Skip -> Refactor  ← never closed

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Red` | 1 | a new failing test arrived |
| `Green?` | 1 | implementation changed, still failing |
| `Verify` | 1 | nothing changed, suite re-run |
| `Skip` | 1 | test arrived and passed immediately — never red |
| `Refactor` | 1 | implementation changed, suite stayed green |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Red | fail | 48/7 | _(initial tree: 9 files)_ |
| 2 | Green? | fail | 53/2 | `src/quote.ts` |
| 3 | Verify | fail | 6/2 | — |
| 4 | Skip | pass | 55/0 | `src/office.spec.ts` |
| 5 | Refactor | pass | 55/0 | `src/claim.ts`, `src/quote.ts` |

Final suite state: **pass**.

