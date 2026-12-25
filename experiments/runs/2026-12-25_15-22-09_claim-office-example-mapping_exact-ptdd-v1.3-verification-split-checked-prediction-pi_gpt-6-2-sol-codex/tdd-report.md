# TDD phase chain — 2026-12-25_15-22-09_claim-office-example-mapping_exact-ptdd-v1.3-verification-split-checked-prediction-pi_gpt-6-2-sol-codex

**106 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Start -> Refactor -> Red -> Green -> Verify -> Red -> Green -> Both -> Refactor -> Refactor -> Red -> Green -> Verify -> Red -> Green -> Verify -> Red -> Green -> Verify -> Red -> Green -> Verify -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Verify -> Both -> Refactor -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Both -> Refactor -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Verify -> Red -> Green -> Verify -> Red -> Green -> Verify -> Red -> Green -> Verify -> Red -> Green -> Verify -> Red -> Green -> Break -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Red -> Skip -> Validated -> Validated -> Validated -> Verify
```

Deviations present: `Both` ×3 (test and implementation changed together — no verified red), `Break` ×1 (implementation change broke a green suite), `Skip` ×1 (test arrived and passed immediately — never red)

Validation part begins at invocation 82. The cycle metrics and `tdd_discipline` read only the invocations before it; the cycle list below shows the whole run.

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 106 |
| `cycles_total` | 27 |
| `cycles_closed` | 23 |
| `test_first_rate` | 0.885 |
| `red_batch_size` | 1.0 |
| `red_batch_max` | 1 |
| `red_batch_unmeasurable` | 0 |
| `green_batch_size` | 1.0 |
| `refactor_events` | 18 |
| `skip_events` | 0 |
| `refactor_per_cycle` | 0.783 |
| `green_attempts` | 0.0 |
| `deviations` | 4 |
| `opens_red` | False |
| `ends_green` | True |
| `validation_tests` | 22 |
| `validation_red` | 1 |
| `tdd_after_cutoff` | 0 |
| `tdd_discipline` | 0.91 |
| `tdd_discipline_test_first` | 0.885 |
| `tdd_discipline_step` | 1.0 |
| `tdd_discipline_closure` | 0.852 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (23 of 28 closed with a Green)

  1. `1–2`  Start -> Refactor  ← never closed
  2. `3–5`  Red -> Green -> Verify
  3. `6–7`  Red -> Green
  4. `8–10`  Both -> Refactor -> Refactor  ← never closed
  5. `11–13`  Red -> Green -> Verify
  6. `14–16`  Red -> Green -> Verify
  7. `17–19`  Red -> Green -> Verify
  8. `20–22`  Red -> Green -> Verify
  9. `23–25`  Red -> Green -> Refactor
 10. `26–28`  Red -> Green -> Refactor
 11. `29–31`  Red -> Green -> Refactor
 12. `32–34`  Red -> Green -> Verify
 13. `35–37`  Both -> Refactor -> Refactor  ← never closed
 14. `38–40`  Red -> Green -> Refactor
 15. `41–43`  Red -> Green -> Refactor
 16. `44–46`  Both -> Refactor -> Refactor  ← never closed
 17. `47–49`  Red -> Green -> Refactor
 18. `50–52`  Red -> Green -> Verify
 19. `53–55`  Red -> Green -> Verify
 20. `56–58`  Red -> Green -> Verify
 21. `59–61`  Red -> Green -> Verify
 22. `62–64`  Red -> Green -> Verify
 23. `65–69`  Red -> Green -> Break -> Green -> Refactor
 24. `70–72`  Red -> Green -> Refactor
 25. `73–75`  Red -> Green -> Refactor
 26. `76–78`  Red -> Green -> Refactor
 27. `79–99`  Red -> Green -> Refactor -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated
 28. `100–106`  Red -> Skip -> Validated -> Validated -> Validated -> Verify -> Verify  ← never closed

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Red` | 24 | a new failing test arrived |
| `Green` | 24 | implementation changed, suite went green |
| `Validated` | 21 | validation test arrived and passed, as planned |
| `Refactor` | 18 | implementation changed, suite stayed green |
| `Verify` | 13 | nothing changed, suite re-run |
| `Both` | 3 | test and implementation changed together — no verified red |
| `Start` | 1 | first invocation |
| `Break` | 1 | implementation change broke a green suite |
| `Skip` | 1 | test arrived and passed immediately — never red |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Start | pass | 0/0 | _(initial tree: 1 files)_ |
| 2 | Refactor | pass | 0/0 | `src/cli.ts`, `src/scenario.ts` |
| 3 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 4 | Green | pass | 1/0 | `src/scenario.ts` |
| 5 | Verify | pass | 1/0 | — |
| 6 | Red | fail | 1/1 | `src/claim-office.spec.ts` |
| 7 | Green | pass | 2/0 | `src/scenario.ts` |
| 8 | Both | pass | 2/0 | `src/claim-office.spec.ts`, `src/premium.ts`, `src/scenario.ts` |
| 9 | Refactor | pass | 2/0 | `src/premium.ts`, `src/scenario.ts` |
| 10 | Refactor | pass | 2/0 | `src/premium.ts`, `src/scenario.ts` |
| 11 | Red | fail | 2/1 | `src/claim-office.spec.ts` |
| 12 | Green | pass | 3/0 | `src/premium.ts` |
| 13 | Verify | pass | 3/0 | — |
| 14 | Red | fail | 3/1 | `src/claim-office.spec.ts` |
| 15 | Green | pass | 4/0 | `src/premium.ts` |
| 16 | Verify | pass | 4/0 | — |
| 17 | Red | fail | 4/1 | `src/claim-office.spec.ts` |
| 18 | Green | pass | 5/0 | `src/premium.ts` |
| 19 | Verify | pass | 5/0 | — |
| 20 | Red | fail | 5/1 | `src/claim-office.spec.ts` |
| 21 | Green | pass | 6/0 | `src/premium.ts` |
| 22 | Verify | pass | 6/0 | — |
| 23 | Red | fail | 6/1 | `src/claim-office.spec.ts` |
| 24 | Green | pass | 7/0 | `src/premium.ts` |
| 25 | Refactor | pass | 7/0 | `src/premium.ts` |
| 26 | Red | fail | 7/1 | `src/claim-office.spec.ts` |
| 27 | Green | pass | 8/0 | `src/premium.ts` |
| 28 | Refactor | pass | 8/0 | `src/premium.ts` |
| 29 | Red | fail | 8/1 | `src/claim-office.spec.ts` |
| 30 | Green | pass | 9/0 | `src/premium.ts` |
| 31 | Refactor | pass | 9/0 | `src/premium.ts` |
| 32 | Red | fail | 9/1 | `src/claim-office.spec.ts` |
| 33 | Green | pass | 10/0 | `src/premium.ts` |
| 34 | Verify | pass | 10/0 | — |
| 35 | Both | fail | 10/1 | `src/claim-office.spec.ts`, `src/scenario.ts` |
| 36 | Refactor | pass | 11/0 | `src/premium.ts`, `src/scenario.ts` |
| 37 | Refactor | pass | 11/0 | `src/premium.ts` |
| 38 | Red | fail | 11/1 | `src/claim-office.spec.ts` |
| 39 | Green | pass | 12/0 | `src/premium.ts`, `src/scenario.ts` |
| 40 | Refactor | pass | 12/0 | `src/premium.ts` |
| 41 | Red | fail | 12/1 | `src/claim-office.spec.ts` |
| 42 | Green | pass | 13/0 | `src/premium.ts` |
| 43 | Refactor | pass | 13/0 | `src/premium.ts` |
| 44 | Both | fail | 13/1 | `src/claim-office.spec.ts`, `src/scenario.ts` |
| 45 | Refactor | pass | 14/0 | `src/scenario.ts` |
| 46 | Refactor | pass | 14/0 | `src/policy.ts`, `src/scenario.ts` |
| 47 | Red | fail | 14/1 | `src/claim-office.spec.ts` |
| 48 | Green | pass | 15/0 | `src/policy.ts` |
| 49 | Refactor | pass | 15/0 | `src/policy.ts` |
| 50 | Red | fail | 15/1 | `src/claim-office.spec.ts` |
| 51 | Green | pass | 16/0 | `src/scenario.ts` |
| 52 | Verify | pass | 16/0 | — |
| 53 | Red | fail | 16/1 | `src/claim-office.spec.ts` |
| 54 | Green | pass | 17/0 | `src/policy.ts` |
| 55 | Verify | pass | 17/0 | — |
| 56 | Red | fail | 17/1 | `src/claim-office.spec.ts` |
| 57 | Green | pass | 18/0 | `src/policy.ts` |
| 58 | Verify | pass | 18/0 | — |
| 59 | Red | fail | 18/1 | `src/claim-office.spec.ts` |
| 60 | Green | pass | 19/0 | `src/policy.ts` |
| 61 | Verify | pass | 19/0 | — |
| 62 | Red | fail | 19/1 | `src/claim-office.spec.ts` |
| 63 | Green | pass | 20/0 | `src/policy.ts` |
| 64 | Verify | pass | 20/0 | — |
| 65 | Red | fail | 20/1 | `src/claim-office.spec.ts` |
| 66 | Green | pass | 21/0 | `src/policy.ts` |
| 67 | Break | fail | 1/20 | `src/catalogue.ts`, `src/policy.ts`, `src/premium.ts`, `src/scenario.ts` |
| 68 | Green | pass | 21/0 | `src/catalogue.ts`, `src/policy.ts`, `src/premium.ts`, `src/scenario.ts` |
| 69 | Refactor | pass | 21/0 | `src/catalogue.ts`, `src/policy.ts`, `src/premium.ts`, `src/scenario.ts` |
| 70 | Red | fail | 21/1 | `src/claim-office.spec.ts` |
| 71 | Green | pass | 22/0 | `src/policy.ts`, `src/scenario.ts` |
| 72 | Refactor | pass | 22/0 | `src/policy.ts` |
| 73 | Red | fail | 22/1 | `src/claim-office.spec.ts` |
| 74 | Green | pass | 23/0 | `src/policy.ts` |
| 75 | Refactor | pass | 23/0 | `src/policy.ts` |
| 76 | Red | fail | 23/1 | `src/claim-office.spec.ts` |
| 77 | Green | pass | 24/0 | `src/policy.ts` |
| 78 | Refactor | pass | 24/0 | `src/policy.ts` |
| 79 | Red | fail | 24/1 | `src/claim-office.spec.ts` |
| 80 | Green | pass | 25/0 | `src/policy.ts` |
| 81 | Refactor | pass | 25/0 | `src/policy.ts` |
| 82 | Validated | pass | 26/0 | `src/claim-office.spec.ts` |
| 83 | Validated | pass | 27/0 | `src/claim-office.spec.ts` |
| 84 | Validated | pass | 28/0 | `src/claim-office.spec.ts` |
| 85 | Validated | pass | 29/0 | `src/claim-office.spec.ts` |
| 86 | Validated | pass | 30/0 | `src/claim-office.spec.ts` |
| 87 | Validated | pass | 31/0 | `src/claim-office.spec.ts` |
| 88 | Validated | pass | 32/0 | `src/claim-office.spec.ts` |
| 89 | Validated | pass | 33/0 | `src/claim-office.spec.ts` |
| 90 | Validated | pass | 34/0 | `src/claim-office.spec.ts` |
| 91 | Validated | pass | 35/0 | `src/claim-office.spec.ts` |
| 92 | Validated | pass | 36/0 | `src/claim-office.spec.ts` |
| 93 | Validated | pass | 37/0 | `src/claim-office.spec.ts` |
| 94 | Validated | pass | 38/0 | `src/claim-office.spec.ts` |
| 95 | Validated | pass | 39/0 | `src/claim-office.spec.ts` |
| 96 | Validated | pass | 40/0 | `src/claim-office.spec.ts` |
| 97 | Validated | pass | 41/0 | `src/claim-office.spec.ts` |
| 98 | Validated | pass | 42/0 | `src/claim-office.spec.ts` |
| 99 | Validated | pass | 43/0 | `src/claim-office.spec.ts` |
| 100 | Red | fail | 43/1 | `src/claim-office.spec.ts` |
| 101 | Skip | pass | 44/0 | `src/claim-office.spec.ts` |
| 102 | Validated | pass | 45/0 | `src/claim-office.spec.ts` |
| 103 | Validated | pass | 46/0 | `src/claim-office.spec.ts` |
| 104 | Validated | pass | 47/0 | `src/claim-office.spec.ts` |
| 105 | Verify | pass | 47/0 | — |
| 106 | Verify | pass | 47/0 | — |

Final suite state: **pass**.

