# TDD phase chain — 2026-11-12_19-53-40_claim-office-prose_baseline-oneshot-v1-cc_fable-5-2-no-thinking-2

**4 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Start -> Break -> Green -> Verify
```

Deviations present: `Break` ×1 (implementation change broke a green suite)

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 4 |
| `cycles_total` | 1 |
| `cycles_closed` | 1 |
| `test_first_rate` | None |
| `red_batch_size` | None |
| `red_batch_max` | None |
| `red_batch_unmeasurable` | 0 |
| `green_batch_size` | 13.0 |
| `refactor_events` | 0 |
| `skip_events` | 0 |
| `refactor_per_cycle` | 0.0 |
| `green_attempts` | 0.0 |
| `deviations` | 1 |
| `opens_red` | False |
| `ends_green` | True |
| `verification_tests` | 0 |
| `verification_red` | 0 |
| `tdd_after_cutoff` | 0 |
| `tdd_discipline` | None |
| `tdd_discipline_test_first` | None |
| `tdd_discipline_step` | None |
| `tdd_discipline_closure` | 1.0 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (1 of 1 closed with a Green)

  1. `1–4`  Start -> Break -> Green -> Verify

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Start` | 1 | first invocation |
| `Break` | 1 | implementation change broke a green suite |
| `Green` | 1 | implementation changed, suite went green |
| `Verify` | 1 | nothing changed, suite re-run |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Start | pass | 76/0 | _(initial tree: 12 files)_ |
| 2 | Break | fail | 63/13 | `src/quote.ts` |
| 3 | Green | pass | 76/0 | `src/quote.ts` |
| 4 | Verify | pass | 76/0 | — |

Final suite state: **pass**.

