# TDD phase chain — 2026-11-13_14-07-39_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8

**3 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Red -> Green -> Refactor
```

No deviations — every invocation falls in the healthy vocabulary.

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 3 |
| `cycles_total` | 1 |
| `cycles_closed` | 1 |
| `test_first_rate` | 1.0 |
| `red_batch_size` | 5.0 |
| `red_batch_max` | 5 |
| `red_batch_unmeasurable` | 0 |
| `green_batch_size` | 5.0 |
| `refactor_events` | 1 |
| `skip_events` | 0 |
| `refactor_per_cycle` | 1.0 |
| `green_attempts` | 0.0 |
| `deviations` | 0 |
| `opens_red` | True |
| `ends_green` | True |
| `verification_tests` | 0 |
| `verification_red` | 0 |
| `tdd_after_cutoff` | 0 |
| `tdd_discipline` | 0.585 |
| `tdd_discipline_test_first` | 1.0 |
| `tdd_discipline_step` | 0.2 |
| `tdd_discipline_closure` | 1.0 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (1 of 1 closed with a Green)

  1. `1–3`  Red -> Green -> Refactor

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Red` | 1 | a new failing test arrived |
| `Green` | 1 | implementation changed, suite went green |
| `Refactor` | 1 | implementation changed, suite stayed green |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Red | fail | 16/5 | _(initial tree: 3 files)_ |
| 2 | Green | pass | 21/0 | `src/claimOffice.ts` |
| 3 | Refactor | pass | 21/0 | `src/claimOffice.ts` |

Final suite state: **pass**.

