# TDD phase chain — 2026-12-24_00-26-35_claim-office-example-mapping_baseline-inline-tdd-v1-cc_opus-5-6-no-thinking

**9 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Red(c) -> Green -> Red -> Green -> Red(c) -> Green -> Red -> Green -> Refactor
```

No deviations — every invocation falls in the healthy vocabulary.

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 9 |
| `cycles_total` | 4 |
| `cycles_closed` | 4 |
| `test_first_rate` | 1.0 |
| `red_batch_size` | 15.0 |
| `red_batch_max` | 17 |
| `red_batch_unmeasurable` | 2 |
| `green_batch_size` | 15.5 |
| `refactor_events` | 1 |
| `skip_events` | 0 |
| `refactor_per_cycle` | 0.25 |
| `green_attempts` | 0.0 |
| `deviations` | 0 |
| `opens_red` | True |
| `ends_green` | True |
| `validation_tests` | 0 |
| `validation_red` | 0 |
| `tdd_after_cutoff` | 0 |
| `tdd_discipline` | 0.405 |
| `tdd_discipline_test_first` | 1.0 |
| `tdd_discipline_step` | 0.067 |
| `tdd_discipline_closure` | 1.0 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (4 of 4 closed with a Green)

  1. `1–2`  Red(c) -> Green
  2. `3–4`  Red -> Green
  3. `5–6`  Red(c) -> Green
  4. `7–9`  Red -> Green -> Refactor

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Green` | 4 | implementation changed, suite went green |
| `Red(c)` | 2 | test arrived, suite does not compile yet |
| `Red` | 2 | a new failing test arrived |
| `Refactor` | 1 | implementation changed, suite stayed green |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Red(c) | fail (1 collect err) | 0/0 | _(initial tree: 1 files)_ |
| 2 | Green | pass | 14/0 | `src/premium.ts`, `src/priceList.ts` |
| 3 | Red | fail | 14/13 | `src/premium.spec.ts` |
| 4 | Green | pass | 27/0 | `src/premium.ts` |
| 5 | Red(c) | fail (1 collect err) | 27/0 | `src/policy.spec.ts` |
| 6 | Green | pass | 49/0 | `src/policy.ts`, `src/premium.ts` |
| 7 | Red | fail | 49/17 | `src/cli.spec.ts` |
| 8 | Green | pass | 66/0 | `src/claimOffice.ts`, `src/cli.ts`, `src/parseScenario.ts` |
| 9 | Refactor | pass | 66/0 | `src/priceList.ts` |

Final suite state: **pass**.

