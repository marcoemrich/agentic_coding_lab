# TDD phase chain — 2026-11-13_14-11-45_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8-flash-next

**4 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Red -> Green? -> Verify
```

Deviations present: `Green?` ×1 (implementation changed, still failing)

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 4 |
| `cycles_total` | 1 |
| `cycles_closed` | 0 |
| `test_first_rate` | 1.0 |
| `red_batch_size` | 18.0 |
| `red_batch_max` | 18 |
| `red_batch_unmeasurable` | 0 |
| `green_batch_size` | None |
| `refactor_events` | 0 |
| `skip_events` | 0 |
| `refactor_per_cycle` | None |
| `green_attempts` | None |
| `deviations` | 0 |
| `opens_red` | True |
| `ends_green` | False |
| `verification_tests` | 0 |
| `verification_red` | 0 |
| `tdd_after_cutoff` | 0 |
| `tdd_discipline` | 0.0 |
| `tdd_discipline_test_first` | 1.0 |
| `tdd_discipline_step` | 0.056 |
| `tdd_discipline_closure` | 0.0 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (0 of 1 closed with a Green)

  1. `1–4`  Red -> Green? -> Verify -> Verify  ← never closed

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Verify` | 2 | nothing changed, suite re-run |
| `Red` | 1 | a new failing test arrived |
| `Green?` | 1 | implementation changed, still failing |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Red | fail | 26/18 | _(initial tree: 5 files)_ |
| 2 | Green? | fail | 38/6 | `src/claim-office.ts` |
| 3 | Verify | fail | 38/6 | — |
| 4 | Verify | fail | 0/4 | — |

Final suite state: **fail**.

