# TDD phase chain — 2026-12-24_00-26-44_claim-office-example-mapping_baseline-inline-tdd-v1-cc_opus-5-6-no-thinking

**8 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Red(c) -> Green -> Red -> Green -> Red(c) -> Green -> Red -> Green
```

No deviations — every invocation falls in the healthy vocabulary.

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 8 |
| `cycles_total` | 4 |
| `cycles_closed` | 4 |
| `test_first_rate` | 1.0 |
| `red_batch_size` | 15.5 |
| `red_batch_max` | 18 |
| `red_batch_unmeasurable` | 2 |
| `green_batch_size` | 16.5 |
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
| `tdd_discipline` | 0.401 |
| `tdd_discipline_test_first` | 1.0 |
| `tdd_discipline_step` | 0.065 |
| `tdd_discipline_closure` | 1.0 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (4 of 4 closed with a Green)

  1. `1–2`  Red(c) -> Green
  2. `3–4`  Red -> Green
  3. `5–6`  Red(c) -> Green
  4. `7–8`  Red -> Green

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Green` | 4 | implementation changed, suite went green |
| `Red(c)` | 2 | test arrived, suite does not compile yet |
| `Red` | 2 | a new failing test arrived |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Red(c) | fail (1 collect err) | 0/0 | _(initial tree: 1 files)_ |
| 2 | Green | pass | 15/0 | `src/premium.ts`, `src/priceList.ts`, `src/types.ts` |
| 3 | Red | fail | 15/13 | `src/premium.spec.ts` |
| 4 | Green | pass | 28/0 | `src/premium.ts`, `src/types.ts` |
| 5 | Red(c) | fail (1 collect err) | 28/0 | `src/policy.spec.ts` |
| 6 | Green | pass | 52/0 | `src/policy.ts`, `src/types.ts` |
| 7 | Red | fail | 52/18 | `src/cli.spec.ts` |
| 8 | Green | pass | 70/0 | `src/claimOffice.ts`, `src/cli.ts`, `src/parseScenario.ts`, `src/types.ts` |

Final suite state: **pass**.

