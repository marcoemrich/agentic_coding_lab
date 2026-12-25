# TDD phase chain — 2026-12-24_07-31-16_claim-office-example-mapping_exact-ptdd-v1-cc_sonnet-5-6-no-thinking-4

**109 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Start -> Red(c) -> Red -> Green -> Red(c) -> Red -> Green -> Red -> Green -> Refactor -> Red -> Green -> Red -> Green -> Red -> Green -> Red -> Green -> Red -> Green -> Red -> Green -> Refactor -> Skip -> Skip -> Skip -> Red -> Green -> Refactor -> Red -> Green -> Skip -> Refactor -> Red -> Green -> Refactor -> Skip -> Red -> Green -> Refactor -> Skip -> Skip -> Red -> Green -> Refactor -> Skip -> Red -> Green -> Refactor -> Skip -> Red -> Green -> Red -> Green -> Refactor -> Red -> Green -> Both -> Refactor -> Red -> Both -> Refactor -> Skip -> Skip -> Red -> Green -> Refactor -> Skip -> Skip -> Skip -> Skip -> Red -> Green -> Red -> Green -> Refactor -> Red -> Green -> Red -> Green -> Refactor -> Red -> Both -> Refactor -> Skip -> Red -> Green -> Red -> Green -> Refactor -> Red -> Green -> Red -> Green -> Red -> Green -> Refactor -> Skip -> Skip -> Skip -> Red -> Green -> Refactor -> Red -> Green -> Verify -> Skip -> Skip -> Verify
```

Deviations present: `Both` ×3 (test and implementation changed together — no verified red), `Skip` ×21 (test arrived and passed immediately — never red)

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 109 |
| `cycles_total` | 55 |
| `cycles_closed` | 30 |
| `test_first_rate` | 0.586 |
| `red_batch_size` | 1.0 |
| `red_batch_max` | 1 |
| `red_batch_unmeasurable` | 2 |
| `green_batch_size` | 1.0 |
| `refactor_events` | 18 |
| `skip_events` | 21 |
| `refactor_per_cycle` | 0.6 |
| `green_attempts` | 0.0 |
| `deviations` | 24 |
| `opens_red` | False |
| `ends_green` | True |
| `validation_tests` | 0 |
| `validation_red` | 0 |
| `tdd_after_cutoff` | 0 |
| `tdd_discipline` | 0.684 |
| `tdd_discipline_test_first` | 0.586 |
| `tdd_discipline_step` | 1.0 |
| `tdd_discipline_closure` | 0.545 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (30 of 55 closed with a Green)

  1. `1–1`  Start  ← never closed
  2. `2–4`  Red(c) -> Red -> Green
  3. `5–7`  Red(c) -> Red -> Green
  4. `8–10`  Red -> Green -> Refactor
  5. `11–12`  Red -> Green
  6. `13–14`  Red -> Green
  7. `15–16`  Red -> Green
  8. `17–18`  Red -> Green
  9. `19–20`  Red -> Green
 10. `21–23`  Red -> Green -> Refactor
 11. `24–24`  Skip  ← never closed
 12. `25–25`  Skip  ← never closed
 13. `26–26`  Skip  ← never closed
 14. `27–29`  Red -> Green -> Refactor
 15. `30–31`  Red -> Green
 16. `32–33`  Skip -> Refactor  ← never closed
 17. `34–36`  Red -> Green -> Refactor
 18. `37–37`  Skip  ← never closed
 19. `38–40`  Red -> Green -> Refactor
 20. `41–41`  Skip  ← never closed
 21. `42–42`  Skip  ← never closed
 22. `43–45`  Red -> Green -> Refactor
 23. `46–46`  Skip  ← never closed
 24. `47–49`  Red -> Green -> Refactor
 25. `50–50`  Skip  ← never closed
 26. `51–52`  Red -> Green
 27. `53–55`  Red -> Green -> Refactor
 28. `56–57`  Red -> Green
 29. `58–59`  Both -> Refactor  ← never closed
 30. `60–62`  Red -> Both -> Refactor  ← never closed
 31. `63–63`  Skip  ← never closed
 32. `64–64`  Skip  ← never closed
 33. `65–67`  Red -> Green -> Refactor
 34. `68–68`  Skip  ← never closed
 35. `69–69`  Skip  ← never closed
 36. `70–70`  Skip  ← never closed
 37. `71–71`  Skip  ← never closed
 38. `72–73`  Red -> Green
 39. `74–76`  Red -> Green -> Refactor
 40. `77–78`  Red -> Green
 41. `79–81`  Red -> Green -> Refactor
 42. `82–84`  Red -> Both -> Refactor  ← never closed
 43. `85–85`  Skip  ← never closed
 44. `86–87`  Red -> Green
 45. `88–90`  Red -> Green -> Refactor
 46. `91–92`  Red -> Green
 47. `93–94`  Red -> Green
 48. `95–97`  Red -> Green -> Refactor
 49. `98–98`  Skip  ← never closed
 50. `99–99`  Skip  ← never closed
 51. `100–100`  Skip  ← never closed
 52. `101–103`  Red -> Green -> Refactor
 53. `104–106`  Red -> Green -> Verify
 54. `107–107`  Skip  ← never closed
 55. `108–109`  Skip -> Verify  ← never closed

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Red` | 32 | a new failing test arrived |
| `Green` | 30 | implementation changed, suite went green |
| `Skip` | 21 | test arrived and passed immediately — never red |
| `Refactor` | 18 | implementation changed, suite stayed green |
| `Both` | 3 | test and implementation changed together — no verified red |
| `Red(c)` | 2 | test arrived, suite does not compile yet |
| `Verify` | 2 | nothing changed, suite re-run |
| `Start` | 1 | first invocation |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Start | pass | 0/0 | _(initial tree: 1 files)_ |
| 2 | Red(c) | fail (1 collect err) | 0/0 | `src/claim-office.spec.ts` |
| 3 | Red | fail | 0/1 | `src/scenario.ts` |
| 4 | Green | pass | 1/0 | `src/scenario.ts` |
| 5 | Red(c) | fail (1 collect err) | 0/0 | `src/claim-office.spec.ts` |
| 6 | Red | fail | 1/1 | `src/premium.ts` |
| 7 | Green | pass | 2/0 | `src/premium.ts` |
| 8 | Red | fail | 2/1 | `src/claim-office.spec.ts` |
| 9 | Green | pass | 3/0 | `src/premium.ts` |
| 10 | Refactor | pass | 3/0 | `src/premium.ts` |
| 11 | Red | fail | 3/1 | `src/claim-office.spec.ts` |
| 12 | Green | pass | 4/0 | `src/premium.ts` |
| 13 | Red | fail | 4/1 | `src/claim-office.spec.ts` |
| 14 | Green | pass | 5/0 | `src/premium.ts` |
| 15 | Red | fail | 5/1 | `src/claim-office.spec.ts` |
| 16 | Green | pass | 6/0 | `src/premium.ts` |
| 17 | Red | fail | 6/1 | `src/claim-office.spec.ts` |
| 18 | Green | pass | 7/0 | `src/premium.ts` |
| 19 | Red | fail | 7/1 | `src/claim-office.spec.ts` |
| 20 | Green | pass | 8/0 | `src/premium.ts` |
| 21 | Red | fail | 8/1 | `src/claim-office.spec.ts` |
| 22 | Green | pass | 9/0 | `src/premium.ts` |
| 23 | Refactor | pass | 9/0 | `src/premium.ts` |
| 24 | Skip | pass | 10/0 | `src/claim-office.spec.ts` |
| 25 | Skip | pass | 11/0 | `src/claim-office.spec.ts` |
| 26 | Skip | pass | 12/0 | `src/claim-office.spec.ts` |
| 27 | Red | fail | 12/1 | `src/claim-office.spec.ts` |
| 28 | Green | pass | 13/0 | `src/premium.ts` |
| 29 | Refactor | pass | 13/0 | `src/premium.ts` |
| 30 | Red | fail | 13/1 | `src/claim-office.spec.ts` |
| 31 | Green | pass | 14/0 | `src/scenario.ts` |
| 32 | Skip | pass | 14/0 | `src/claim-office.spec.ts` |
| 33 | Refactor | pass | 14/0 | `src/premium.ts`, `src/scenario.ts` |
| 34 | Red | fail | 14/1 | `src/claim-office.spec.ts` |
| 35 | Green | pass | 15/0 | `src/premium.ts` |
| 36 | Refactor | pass | 15/0 | `src/premium.ts` |
| 37 | Skip | pass | 16/0 | `src/claim-office.spec.ts` |
| 38 | Red | fail | 16/1 | `src/claim-office.spec.ts` |
| 39 | Green | pass | 17/0 | `src/premium.ts` |
| 40 | Refactor | pass | 17/0 | `src/premium.ts` |
| 41 | Skip | pass | 18/0 | `src/claim-office.spec.ts` |
| 42 | Skip | pass | 19/0 | `src/claim-office.spec.ts` |
| 43 | Red | fail | 19/1 | `src/claim-office.spec.ts` |
| 44 | Green | pass | 20/0 | `src/premium.ts`, `src/scenario.ts` |
| 45 | Refactor | pass | 20/0 | `src/premium.ts` |
| 46 | Skip | pass | 21/0 | `src/claim-office.spec.ts` |
| 47 | Red | fail | 21/1 | `src/claim-office.spec.ts` |
| 48 | Green | pass | 22/0 | `src/premium.ts`, `src/scenario.ts` |
| 49 | Refactor | pass | 22/0 | `src/premium.ts` |
| 50 | Skip | pass | 23/0 | `src/claim-office.spec.ts` |
| 51 | Red | fail | 23/1 | `src/claim-office.spec.ts` |
| 52 | Green | pass | 24/0 | `src/premium.ts` |
| 53 | Red | fail | 24/1 | `src/claim-office.spec.ts` |
| 54 | Green | pass | 25/0 | `src/premium.ts` |
| 55 | Refactor | pass | 25/0 | `src/premium.ts` |
| 56 | Red | fail | 25/1 | `src/claim-office.spec.ts` |
| 57 | Green | pass | 26/0 | `src/premium.ts` |
| 58 | Both | pass | 26/0 | `src/claim-office.spec.ts`, `src/premium.ts`, `src/scenario.ts`, `src/tariff.ts` |
| 59 | Refactor | pass | 26/0 | `src/premium.ts` |
| 60 | Red | fail | 26/1 | `src/claim-office.spec.ts` |
| 61 | Both | fail | 26/1 | `src/claim-office.spec.ts`, `src/scenario.ts` |
| 62 | Refactor | pass | 27/0 | `src/claims.ts`, `src/scenario.ts` |
| 63 | Skip | pass | 28/0 | `src/claim-office.spec.ts` |
| 64 | Skip | pass | 29/0 | `src/claim-office.spec.ts` |
| 65 | Red | fail | 29/1 | `src/claim-office.spec.ts` |
| 66 | Green | pass | 30/0 | `src/claims.ts`, `src/scenario.ts` |
| 67 | Refactor | pass | 30/0 | `src/claims.ts` |
| 68 | Skip | pass | 31/0 | `src/claim-office.spec.ts` |
| 69 | Skip | pass | 32/0 | `src/claim-office.spec.ts` |
| 70 | Skip | pass | 33/0 | `src/claim-office.spec.ts` |
| 71 | Skip | pass | 34/0 | `src/claim-office.spec.ts` |
| 72 | Red | fail | 34/1 | `src/claim-office.spec.ts` |
| 73 | Green | pass | 35/0 | `src/claims.ts` |
| 74 | Red | fail | 35/1 | `src/claim-office.spec.ts` |
| 75 | Green | pass | 36/0 | `src/claims.ts` |
| 76 | Refactor | pass | 36/0 | `src/claims.ts` |
| 77 | Red | fail | 36/1 | `src/claim-office.spec.ts` |
| 78 | Green | pass | 37/0 | `src/claims.ts` |
| 79 | Red | fail | 37/1 | `src/claim-office.spec.ts` |
| 80 | Green | pass | 38/0 | `src/claims.ts` |
| 81 | Refactor | pass | 38/0 | `src/claims.ts` |
| 82 | Red | fail | 38/1 | `src/claim-office.spec.ts` |
| 83 | Both | pass | 39/0 | `src/claim-office.spec.ts`, `src/claims.ts`, `src/tariff.ts` |
| 84 | Refactor | pass | 39/0 | `src/claims.ts` |
| 85 | Skip | pass | 40/0 | `src/claim-office.spec.ts` |
| 86 | Red | fail | 40/1 | `src/claim-office.spec.ts` |
| 87 | Green | pass | 41/0 | `src/tariff.ts` |
| 88 | Red | fail | 41/1 | `src/claim-office.spec.ts` |
| 89 | Green | pass | 42/0 | `src/claims.ts`, `src/scenario.ts` |
| 90 | Refactor | pass | 42/0 | `src/claims.ts`, `src/scenario.ts` |
| 91 | Red | fail | 42/1 | `src/claim-office.spec.ts` |
| 92 | Green | pass | 43/0 | `src/tariff.ts` |
| 93 | Red | fail | 43/1 | `src/claim-office.spec.ts` |
| 94 | Green | pass | 44/0 | `src/tariff.ts` |
| 95 | Red | fail | 44/1 | `src/claim-office.spec.ts` |
| 96 | Green | pass | 45/0 | `src/tariff.ts` |
| 97 | Refactor | pass | 45/0 | `src/tariff.ts` |
| 98 | Skip | pass | 46/0 | `src/claim-office.spec.ts` |
| 99 | Skip | pass | 47/0 | `src/claim-office.spec.ts` |
| 100 | Skip | pass | 48/0 | `src/claim-office.spec.ts` |
| 101 | Red | fail | 48/1 | `src/claim-office.spec.ts` |
| 102 | Green | pass | 49/0 | `src/claims.ts` |
| 103 | Refactor | pass | 49/0 | `src/claims.ts` |
| 104 | Red | fail | 49/1 | `src/claim-office.spec.ts` |
| 105 | Green | pass | 50/0 | `src/cli.ts` |
| 106 | Verify | pass | 50/0 | — |
| 107 | Skip | pass | 51/0 | `src/claim-office.spec.ts` |
| 108 | Skip | pass | 52/0 | `src/claim-office.spec.ts` |
| 109 | Verify | pass | 52/0 | — |

Final suite state: **pass**.

