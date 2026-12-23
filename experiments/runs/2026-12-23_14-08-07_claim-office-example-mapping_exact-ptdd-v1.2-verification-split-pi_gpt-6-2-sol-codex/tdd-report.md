# TDD phase chain — 2026-12-23_14-08-07_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-pi_gpt-6-2-sol-codex

**80 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Start -> Both -> Refactor -> Verify -> Both -> Refactor -> Both -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Both -> Refactor -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Both -> Refactor -> Refactor -> Both -> Refactor -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Verify -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Verify
```

Deviations present: `Both` ×6 (test and implementation changed together — no verified red)

Validation part begins at invocation 57. The cycle metrics and `tdd_discipline` read only the invocations before it; the cycle list below shows the whole run.

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 80 |
| `cycles_total` | 20 |
| `cycles_closed` | 13 |
| `test_first_rate` | 0.684 |
| `red_batch_size` | 1.0 |
| `red_batch_max` | 1 |
| `red_batch_unmeasurable` | 0 |
| `green_batch_size` | 1.0 |
| `refactor_events` | 21 |
| `skip_events` | 0 |
| `refactor_per_cycle` | 1.615 |
| `green_attempts` | 0.0 |
| `deviations` | 6 |
| `opens_red` | False |
| `ends_green` | True |
| `validation_tests` | 23 |
| `validation_red` | 0 |
| `tdd_after_cutoff` | 0 |
| `tdd_discipline` | 0.763 |
| `tdd_discipline_test_first` | 0.684 |
| `tdd_discipline_step` | 1.0 |
| `tdd_discipline_closure` | 0.65 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (13 of 20 closed with a Green)

  1. `1–1`  Start  ← never closed
  2. `2–4`  Both -> Refactor -> Verify  ← never closed
  3. `5–6`  Both -> Refactor  ← never closed
  4. `7–8`  Both -> Refactor  ← never closed
  5. `9–11`  Red -> Green -> Refactor
  6. `12–14`  Red -> Green -> Refactor
  7. `15–17`  Both -> Refactor -> Refactor  ← never closed
  8. `18–20`  Red -> Green -> Refactor
  9. `21–23`  Red -> Green -> Refactor
 10. `24–26`  Red -> Green -> Refactor
 11. `27–29`  Both -> Refactor -> Refactor  ← never closed
 12. `30–32`  Both -> Refactor -> Refactor  ← never closed
 13. `33–35`  Red -> Green -> Refactor
 14. `36–38`  Red -> Green -> Refactor
 15. `39–41`  Red -> Green -> Refactor
 16. `42–44`  Red -> Green -> Refactor
 17. `45–47`  Red -> Green -> Refactor
 18. `48–50`  Red -> Green -> Refactor
 19. `51–53`  Red -> Green -> Refactor
 20. `54–80`  Red -> Green -> Verify -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Verify

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Validated` | 23 | validation test arrived and passed, as planned |
| `Refactor` | 21 | implementation changed, suite stayed green |
| `Red` | 13 | a new failing test arrived |
| `Green` | 13 | implementation changed, suite went green |
| `Both` | 6 | test and implementation changed together — no verified red |
| `Verify` | 3 | nothing changed, suite re-run |
| `Start` | 1 | first invocation |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Start | pass | 0/0 | _(initial tree: 1 files)_ |
| 2 | Both | fail | 0/1 | `src/claim-office.spec.ts`, `src/office.ts` |
| 3 | Refactor | pass | 1/0 | `src/office.ts` |
| 4 | Verify | pass | 1/0 | — |
| 5 | Both | fail | 1/1 | `src/claim-office.spec.ts`, `src/office.ts` |
| 6 | Refactor | pass | 2/0 | `src/office.ts` |
| 7 | Both | pass | 2/0 | `src/catalogue.ts`, `src/claim-office.spec.ts`, `src/office.ts` |
| 8 | Refactor | pass | 2/0 | `src/catalogue.ts` |
| 9 | Red | fail | 2/1 | `src/claim-office.spec.ts` |
| 10 | Green | pass | 3/0 | `src/office.ts` |
| 11 | Refactor | pass | 3/0 | `src/office.ts` |
| 12 | Red | fail | 3/1 | `src/claim-office.spec.ts` |
| 13 | Green | pass | 4/0 | `src/office.ts` |
| 14 | Refactor | pass | 4/0 | `src/office.ts` |
| 15 | Both | fail | 4/1 | `src/claim-office.spec.ts`, `src/office.ts` |
| 16 | Refactor | pass | 5/0 | `src/office.ts` |
| 17 | Refactor | pass | 5/0 | `src/office.ts` |
| 18 | Red | fail | 5/1 | `src/claim-office.spec.ts` |
| 19 | Green | pass | 6/0 | `src/office.ts` |
| 20 | Refactor | pass | 6/0 | `src/office.ts` |
| 21 | Red | fail | 6/1 | `src/claim-office.spec.ts` |
| 22 | Green | pass | 7/0 | `src/office.ts` |
| 23 | Refactor | pass | 7/0 | `src/office.ts` |
| 24 | Red | fail | 7/1 | `src/claim-office.spec.ts` |
| 25 | Green | pass | 8/0 | `src/office.ts` |
| 26 | Refactor | pass | 8/0 | `src/office.ts` |
| 27 | Both | fail | 8/1 | `src/claim-office.spec.ts`, `src/cli.ts` |
| 28 | Refactor | pass | 9/0 | `src/catalogue.ts` |
| 29 | Refactor | pass | 9/0 | `src/office.ts`, `src/premium.ts` |
| 30 | Both | fail | 9/1 | `src/claim-office.spec.ts`, `src/office.ts` |
| 31 | Refactor | pass | 10/0 | `src/catalogue.ts`, `src/office.ts` |
| 32 | Refactor | pass | 10/0 | `src/office.ts`, `src/policy.ts` |
| 33 | Red | fail | 10/1 | `src/claim-office.spec.ts` |
| 34 | Green | pass | 11/0 | `src/policy.ts` |
| 35 | Refactor | pass | 11/0 | `src/policy.ts` |
| 36 | Red | fail | 11/1 | `src/claim-office.spec.ts` |
| 37 | Green | pass | 12/0 | `src/policy.ts` |
| 38 | Refactor | pass | 12/0 | `src/policy.ts` |
| 39 | Red | fail | 12/1 | `src/claim-office.spec.ts` |
| 40 | Green | pass | 13/0 | `src/policy.ts` |
| 41 | Refactor | pass | 13/0 | `src/policy.ts` |
| 42 | Red | fail | 13/1 | `src/claim-office.spec.ts` |
| 43 | Green | pass | 14/0 | `src/office.ts`, `src/policy.ts` |
| 44 | Refactor | pass | 14/0 | `src/office.ts`, `src/policy.ts` |
| 45 | Red | fail | 14/1 | `src/claim-office.spec.ts` |
| 46 | Green | pass | 15/0 | `src/policy.ts` |
| 47 | Refactor | pass | 15/0 | `src/policy.ts` |
| 48 | Red | fail | 15/1 | `src/claim-office.spec.ts` |
| 49 | Green | pass | 16/0 | `src/policy.ts` |
| 50 | Refactor | pass | 16/0 | `src/policy.ts` |
| 51 | Red | fail | 16/1 | `src/claim-office.spec.ts` |
| 52 | Green | pass | 17/0 | `src/policy.ts` |
| 53 | Refactor | pass | 17/0 | `src/policy.ts` |
| 54 | Red | fail | 17/1 | `src/claim-office.spec.ts` |
| 55 | Green | pass | 18/0 | `src/policy.ts` |
| 56 | Verify | pass | 18/0 | — |
| 57 | Validated | pass | 19/0 | `src/claim-office.spec.ts` |
| 58 | Validated | pass | 20/0 | `src/claim-office.spec.ts` |
| 59 | Validated | pass | 21/0 | `src/claim-office.spec.ts` |
| 60 | Validated | pass | 22/0 | `src/claim-office.spec.ts` |
| 61 | Validated | pass | 23/0 | `src/claim-office.spec.ts` |
| 62 | Validated | pass | 24/0 | `src/claim-office.spec.ts` |
| 63 | Validated | pass | 25/0 | `src/claim-office.spec.ts` |
| 64 | Validated | pass | 26/0 | `src/claim-office.spec.ts` |
| 65 | Validated | pass | 27/0 | `src/claim-office.spec.ts` |
| 66 | Validated | pass | 28/0 | `src/claim-office.spec.ts` |
| 67 | Validated | pass | 29/0 | `src/claim-office.spec.ts` |
| 68 | Validated | pass | 30/0 | `src/claim-office.spec.ts` |
| 69 | Validated | pass | 31/0 | `src/claim-office.spec.ts` |
| 70 | Validated | pass | 32/0 | `src/claim-office.spec.ts` |
| 71 | Validated | pass | 33/0 | `src/claim-office.spec.ts` |
| 72 | Validated | pass | 34/0 | `src/claim-office.spec.ts` |
| 73 | Validated | pass | 35/0 | `src/claim-office.spec.ts` |
| 74 | Validated | pass | 36/0 | `src/claim-office.spec.ts` |
| 75 | Validated | pass | 37/0 | `src/claim-office.spec.ts` |
| 76 | Validated | pass | 38/0 | `src/claim-office.spec.ts` |
| 77 | Validated | pass | 39/0 | `src/claim-office.spec.ts` |
| 78 | Validated | pass | 40/0 | `src/claim-office.spec.ts` |
| 79 | Validated | pass | 41/0 | `src/claim-office.spec.ts` |
| 80 | Verify | pass | 41/0 | — |

Final suite state: **pass**.

