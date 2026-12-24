# TDD phase chain — 2026-12-24_00-26-27_claim-office-example-mapping_baseline-inline-tdd-v1-cc_opus-5-6-no-thinking

**11 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Red(c) -> Green -> Red -> Green -> Red -> Green -> Red(c) -> Green -> Red -> Green -> Verify
```

No deviations — every invocation falls in the healthy vocabulary.

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 11 |
| `cycles_total` | 5 |
| `cycles_closed` | 5 |
| `test_first_rate` | 1.0 |
| `red_batch_size` | 10.0 |
| `red_batch_max` | 15 |
| `red_batch_unmeasurable` | 2 |
| `green_batch_size` | 10.0 |
| `refactor_events` | 0 |
| `skip_events` | 0 |
| `refactor_per_cycle` | 0.0 |
| `green_attempts` | 0.0 |
| `deviations` | 0 |
| `opens_red` | True |
| `ends_green` | True |
| `validation_tests` | 0 |
| `validation_red` | 0 |
| `tdd_after_cutoff` | 0 |
| `tdd_discipline` | 0.464 |
| `tdd_discipline_test_first` | 1.0 |
| `tdd_discipline_step` | 0.1 |
| `tdd_discipline_closure` | 1.0 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (5 of 5 closed with a Green)

  1. `1–2`  Red(c) -> Green
  2. `3–4`  Red -> Green
  3. `5–6`  Red -> Green
  4. `7–8`  Red(c) -> Green
  5. `9–11`  Red -> Green -> Verify

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Green` | 5 | implementation changed, suite went green |
| `Red` | 3 | a new failing test arrived |
| `Red(c)` | 2 | test arrived, suite does not compile yet |
| `Verify` | 1 | nothing changed, suite re-run |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Red(c) | fail (1 collect err) | 0/0 | _(initial tree: 1 files)_ |
| 2 | Green | pass | 6/0 | `src/premium.ts`, `src/price-list.ts` |
| 3 | Red | fail | 12/2 | `src/premium.spec.ts` |
| 4 | Green | pass | 14/0 | `src/premium.ts`, `src/price-list.ts` |
| 5 | Red | fail | 14/15 | `src/premium.spec.ts` |
| 6 | Green | pass | 29/0 | `src/premium.ts` |
| 7 | Red(c) | fail (1 collect err) | 29/0 | `src/policy.spec.ts` |
| 8 | Green | pass | 50/0 | `src/policy.ts` |
| 9 | Red | fail | 50/10 | `src/cli.spec.ts` |
| 10 | Green | pass | 60/0 | `src/cli.ts`, `src/policy.ts`, `src/price-list.ts`, `src/scenario.ts` |
| 11 | Verify | pass | 60/0 | — |

Final suite state: **pass**.

