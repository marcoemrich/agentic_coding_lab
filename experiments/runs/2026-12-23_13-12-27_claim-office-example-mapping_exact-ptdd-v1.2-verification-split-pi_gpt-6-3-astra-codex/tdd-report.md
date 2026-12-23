# TDD phase chain — 2026-12-23_13-12-27_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-pi_gpt-6-3-astra-codex

**88 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Start -> Both -> Refactor -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Red -> Green -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Both -> Refactor -> Refactor -> Both -> Refactor -> Refactor -> Both -> Refactor -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Both -> Refactor -> Both -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Skip -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated
```

Deviations present: `Both` ×6 (test and implementation changed together — no verified red), `Skip` ×1 (test arrived and passed immediately — never red)

Validation part begins at invocation 66. The cycle metrics and `tdd_discipline` read only the invocations before it; the cycle list below shows the whole run.

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 88 |
| `cycles_total` | 25 |
| `cycles_closed` | 17 |
| `test_first_rate` | 0.708 |
| `red_batch_size` | 1.0 |
| `red_batch_max` | 1 |
| `red_batch_unmeasurable` | 0 |
| `green_batch_size` | 1.0 |
| `refactor_events` | 23 |
| `skip_events` | 1 |
| `refactor_per_cycle` | 1.353 |
| `green_attempts` | 0.0 |
| `deviations` | 7 |
| `opens_red` | False |
| `ends_green` | True |
| `validation_tests` | 23 |
| `validation_red` | 0 |
| `tdd_after_cutoff` | 0 |
| `tdd_discipline` | 0.784 |
| `tdd_discipline_test_first` | 0.708 |
| `tdd_discipline_step` | 1.0 |
| `tdd_discipline_closure` | 0.68 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (17 of 25 closed with a Green)

  1. `1–1`  Start  ← never closed
  2. `2–4`  Both -> Refactor -> Refactor  ← never closed
  3. `5–7`  Red -> Green -> Refactor
  4. `8–9`  Red -> Green
  5. `10–11`  Red -> Green
  6. `12–14`  Red -> Green -> Refactor
  7. `15–17`  Red -> Green -> Refactor
  8. `18–20`  Red -> Green -> Refactor
  9. `21–23`  Red -> Green -> Refactor
 10. `24–26`  Red -> Green -> Refactor
 11. `27–29`  Red -> Green -> Refactor
 12. `30–32`  Both -> Refactor -> Refactor  ← never closed
 13. `33–35`  Both -> Refactor -> Refactor  ← never closed
 14. `36–38`  Both -> Refactor -> Refactor  ← never closed
 15. `39–41`  Red -> Green -> Refactor
 16. `42–44`  Red -> Green -> Refactor
 17. `45–46`  Red -> Green
 18. `47–49`  Red -> Green -> Refactor
 19. `50–52`  Red -> Green -> Refactor
 20. `53–54`  Both -> Refactor  ← never closed
 21. `55–55`  Both  ← never closed
 22. `56–58`  Red -> Green -> Refactor
 23. `59–61`  Red -> Green -> Refactor
 24. `62–64`  Red -> Green -> Refactor
 25. `65–88`  Skip -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated  ← never closed

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Refactor` | 23 | implementation changed, suite stayed green |
| `Validated` | 23 | validation test arrived and passed, as planned |
| `Red` | 17 | a new failing test arrived |
| `Green` | 17 | implementation changed, suite went green |
| `Both` | 6 | test and implementation changed together — no verified red |
| `Start` | 1 | first invocation |
| `Skip` | 1 | test arrived and passed immediately — never red |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Start | pass | 0/0 | _(initial tree: 1 files)_ |
| 2 | Both | fail | 0/1 | `src/office.spec.ts`, `src/office.ts` |
| 3 | Refactor | pass | 1/0 | `src/office.ts` |
| 4 | Refactor | pass | 1/0 | `src/office.ts` |
| 5 | Red | fail | 1/1 | `src/office.spec.ts` |
| 6 | Green | pass | 2/0 | `src/office.ts` |
| 7 | Refactor | pass | 2/0 | `src/office.ts` |
| 8 | Red | fail | 2/1 | `src/office.spec.ts` |
| 9 | Green | pass | 3/0 | `src/office.ts` |
| 10 | Red | fail | 3/1 | `src/office.spec.ts` |
| 11 | Green | pass | 4/0 | `src/office.ts` |
| 12 | Red | fail | 4/1 | `src/office.spec.ts` |
| 13 | Green | pass | 5/0 | `src/office.ts` |
| 14 | Refactor | pass | 5/0 | `src/office.ts` |
| 15 | Red | fail | 5/1 | `src/office.spec.ts` |
| 16 | Green | pass | 6/0 | `src/office.ts` |
| 17 | Refactor | pass | 6/0 | `src/office.ts` |
| 18 | Red | fail | 6/1 | `src/office.spec.ts` |
| 19 | Green | pass | 7/0 | `src/office.ts` |
| 20 | Refactor | pass | 7/0 | `src/office.ts` |
| 21 | Red | fail | 7/1 | `src/office.spec.ts` |
| 22 | Green | pass | 8/0 | `src/office.ts` |
| 23 | Refactor | pass | 8/0 | `src/office.ts` |
| 24 | Red | fail | 8/1 | `src/office.spec.ts` |
| 25 | Green | pass | 9/0 | `src/office.ts` |
| 26 | Refactor | pass | 9/0 | `src/office.ts` |
| 27 | Red | fail | 9/1 | `src/office.spec.ts` |
| 28 | Green | pass | 10/0 | `src/office.ts` |
| 29 | Refactor | pass | 10/0 | `src/office.ts` |
| 30 | Both | fail | 10/1 | `src/office.spec.ts`, `src/scenario.ts` |
| 31 | Refactor | pass | 11/0 | `src/office.ts`, `src/scenario.ts` |
| 32 | Refactor | pass | 11/0 | `src/office.ts` |
| 33 | Both | fail | 11/1 | `src/cli.ts`, `src/office.spec.ts` |
| 34 | Refactor | pass | 12/0 | `src/office.ts` |
| 35 | Refactor | pass | 12/0 | `src/office.ts` |
| 36 | Both | fail | 12/1 | `src/office.spec.ts`, `src/policy.ts` |
| 37 | Refactor | pass | 13/0 | `src/policy.ts` |
| 38 | Refactor | pass | 13/0 | `src/policy.ts` |
| 39 | Red | fail | 13/1 | `src/office.spec.ts` |
| 40 | Green | pass | 14/0 | `src/policy.ts` |
| 41 | Refactor | pass | 14/0 | `src/catalogue.ts`, `src/office.ts`, `src/policy.ts` |
| 42 | Red | fail | 14/1 | `src/office.spec.ts` |
| 43 | Green | pass | 15/0 | `src/policy.ts` |
| 44 | Refactor | pass | 15/0 | `src/policy.ts` |
| 45 | Red | fail | 15/1 | `src/office.spec.ts` |
| 46 | Green | pass | 16/0 | `src/policy.ts` |
| 47 | Red | fail | 16/1 | `src/office.spec.ts` |
| 48 | Green | pass | 17/0 | `src/policy.ts` |
| 49 | Refactor | pass | 17/0 | `src/policy.ts` |
| 50 | Red | fail | 17/1 | `src/office.spec.ts` |
| 51 | Green | pass | 18/0 | `src/policy.ts` |
| 52 | Refactor | pass | 18/0 | `src/policy.ts` |
| 53 | Both | fail | 18/1 | `src/office.spec.ts`, `src/scenario.ts` |
| 54 | Refactor | pass | 19/0 | `src/policy.ts`, `src/scenario.ts` |
| 55 | Both | pass | 19/0 | `src/office.spec.ts`, `src/policy.ts`, `src/scenario.ts` |
| 56 | Red | fail | 19/1 | `src/office.spec.ts` |
| 57 | Green | pass | 20/0 | `src/policy.ts` |
| 58 | Refactor | pass | 20/0 | `src/policy.ts` |
| 59 | Red | fail | 20/1 | `src/office.spec.ts` |
| 60 | Green | pass | 21/0 | `src/policy.ts` |
| 61 | Refactor | pass | 21/0 | `src/policy.ts` |
| 62 | Red | fail | 21/1 | `src/office.spec.ts` |
| 63 | Green | pass | 22/0 | `src/policy.ts` |
| 64 | Refactor | pass | 22/0 | `src/policy.ts` |
| 65 | Skip | pass | 22/0 | `src/office.spec.ts` |
| 66 | Validated | pass | 23/0 | `src/office.spec.ts` |
| 67 | Validated | pass | 24/0 | `src/office.spec.ts` |
| 68 | Validated | pass | 25/0 | `src/office.spec.ts` |
| 69 | Validated | pass | 26/0 | `src/office.spec.ts` |
| 70 | Validated | pass | 27/0 | `src/office.spec.ts` |
| 71 | Validated | pass | 28/0 | `src/office.spec.ts` |
| 72 | Validated | pass | 29/0 | `src/office.spec.ts` |
| 73 | Validated | pass | 30/0 | `src/office.spec.ts` |
| 74 | Validated | pass | 31/0 | `src/office.spec.ts` |
| 75 | Validated | pass | 32/0 | `src/office.spec.ts` |
| 76 | Validated | pass | 33/0 | `src/office.spec.ts` |
| 77 | Validated | pass | 34/0 | `src/office.spec.ts` |
| 78 | Validated | pass | 35/0 | `src/office.spec.ts` |
| 79 | Validated | pass | 36/0 | `src/office.spec.ts` |
| 80 | Validated | pass | 37/0 | `src/office.spec.ts` |
| 81 | Validated | pass | 38/0 | `src/office.spec.ts` |
| 82 | Validated | pass | 39/0 | `src/office.spec.ts` |
| 83 | Validated | pass | 40/0 | `src/office.spec.ts` |
| 84 | Validated | pass | 41/0 | `src/office.spec.ts` |
| 85 | Validated | pass | 42/0 | `src/office.spec.ts` |
| 86 | Validated | pass | 43/0 | `src/office.spec.ts` |
| 87 | Validated | pass | 44/0 | `src/office.spec.ts` |
| 88 | Validated | pass | 45/0 | `src/office.spec.ts` |

Final suite state: **pass**.

