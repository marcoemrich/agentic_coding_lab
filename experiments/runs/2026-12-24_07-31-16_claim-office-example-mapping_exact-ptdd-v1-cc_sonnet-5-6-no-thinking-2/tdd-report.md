# TDD phase chain — 2026-12-24_07-31-16_claim-office-example-mapping_exact-ptdd-v1-cc_sonnet-5-6-no-thinking-2

**102 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Start -> Red(c) -> Red -> Green -> Red -> Green -> Refactor -> Red -> Green -> Red -> Green -> Red -> Green -> Red -> Green -> Refactor -> Red -> Green -> Red -> Green -> Skip -> Red -> Green -> Refactor -> Skip -> Skip -> Skip -> Red -> Green -> Refactor -> Skip -> Red -> Green -> Refactor -> Skip -> Red -> Green -> Refactor -> Skip -> Skip -> Skip -> Red -> Green -> Refactor -> Skip -> Red -> Green -> Refactor -> Skip -> Red -> Both -> Both -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Skip -> Skip -> Skip -> Skip -> Red -> Green -> Refactor -> Skip -> Skip -> Red -> Skip -> Red -> Green -> Red -> Green -> Refactor -> Skip -> Skip -> Skip -> Red -> Green -> Refactor -> Skip -> Red -> Green -> Skip -> Skip -> Red -> Green -> Refactor -> Red -> Green -> Skip -> Refactor -> Skip -> Skip -> Skip -> Verify
```

Deviations present: `Both` ×2 (test and implementation changed together — no verified red), `Skip` ×28 (test arrived and passed immediately — never red)

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 102 |
| `cycles_total` | 56 |
| `cycles_closed` | 25 |
| `test_first_rate` | 0.483 |
| `red_batch_size` | 1.0 |
| `red_batch_max` | 1 |
| `red_batch_unmeasurable` | 1 |
| `green_batch_size` | 1.0 |
| `refactor_events` | 17 |
| `skip_events` | 28 |
| `refactor_per_cycle` | 0.68 |
| `green_attempts` | 0.0 |
| `deviations` | 30 |
| `opens_red` | False |
| `ends_green` | True |
| `validation_tests` | 0 |
| `validation_red` | 0 |
| `tdd_after_cutoff` | 0 |
| `tdd_discipline` | 0.6 |
| `tdd_discipline_test_first` | 0.483 |
| `tdd_discipline_step` | 1.0 |
| `tdd_discipline_closure` | 0.446 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (25 of 56 closed with a Green)

  1. `1–1`  Start  ← never closed
  2. `2–4`  Red(c) -> Red -> Green
  3. `5–7`  Red -> Green -> Refactor
  4. `8–9`  Red -> Green
  5. `10–11`  Red -> Green
  6. `12–13`  Red -> Green
  7. `14–16`  Red -> Green -> Refactor
  8. `17–18`  Red -> Green
  9. `19–20`  Red -> Green
 10. `21–21`  Skip  ← never closed
 11. `22–24`  Red -> Green -> Refactor
 12. `25–25`  Skip  ← never closed
 13. `26–26`  Skip  ← never closed
 14. `27–27`  Skip  ← never closed
 15. `28–30`  Red -> Green -> Refactor
 16. `31–31`  Skip  ← never closed
 17. `32–34`  Red -> Green -> Refactor
 18. `35–35`  Skip  ← never closed
 19. `36–38`  Red -> Green -> Refactor
 20. `39–39`  Skip  ← never closed
 21. `40–40`  Skip  ← never closed
 22. `41–41`  Skip  ← never closed
 23. `42–44`  Red -> Green -> Refactor
 24. `45–45`  Skip  ← never closed
 25. `46–48`  Red -> Green -> Refactor
 26. `49–49`  Skip  ← never closed
 27. `50–51`  Red -> Both  ← never closed
 28. `52–52`  Both  ← never closed
 29. `53–55`  Red -> Green -> Refactor
 30. `56–58`  Red -> Green -> Refactor
 31. `59–61`  Red -> Green -> Refactor
 32. `62–64`  Red -> Green -> Refactor
 33. `65–65`  Skip  ← never closed
 34. `66–66`  Skip  ← never closed
 35. `67–67`  Skip  ← never closed
 36. `68–68`  Skip  ← never closed
 37. `69–71`  Red -> Green -> Refactor
 38. `72–72`  Skip  ← never closed
 39. `73–73`  Skip  ← never closed
 40. `74–75`  Red -> Skip  ← never closed
 41. `76–77`  Red -> Green
 42. `78–80`  Red -> Green -> Refactor
 43. `81–81`  Skip  ← never closed
 44. `82–82`  Skip  ← never closed
 45. `83–83`  Skip  ← never closed
 46. `84–86`  Red -> Green -> Refactor
 47. `87–87`  Skip  ← never closed
 48. `88–89`  Red -> Green
 49. `90–90`  Skip  ← never closed
 50. `91–91`  Skip  ← never closed
 51. `92–94`  Red -> Green -> Refactor
 52. `95–96`  Red -> Green
 53. `97–98`  Skip -> Refactor  ← never closed
 54. `99–99`  Skip  ← never closed
 55. `100–100`  Skip  ← never closed
 56. `101–102`  Skip -> Verify  ← never closed

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Skip` | 28 | test arrived and passed immediately — never red |
| `Red` | 27 | a new failing test arrived |
| `Green` | 25 | implementation changed, suite went green |
| `Refactor` | 17 | implementation changed, suite stayed green |
| `Both` | 2 | test and implementation changed together — no verified red |
| `Start` | 1 | first invocation |
| `Red(c)` | 1 | test arrived, suite does not compile yet |
| `Verify` | 1 | nothing changed, suite re-run |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Start | pass | 0/0 | _(initial tree: 1 files)_ |
| 2 | Red(c) | fail (1 collect err) | 0/0 | `src/claim-office.spec.ts` |
| 3 | Red | fail | 0/1 | `src/claim-office.ts` |
| 4 | Green | pass | 1/0 | `src/claim-office.ts` |
| 5 | Red | fail | 1/1 | `src/claim-office.spec.ts` |
| 6 | Green | pass | 2/0 | `src/claim-office.ts` |
| 7 | Refactor | pass | 2/0 | `src/claim-office.ts` |
| 8 | Red | fail | 2/1 | `src/claim-office.spec.ts` |
| 9 | Green | pass | 3/0 | `src/claim-office.ts` |
| 10 | Red | fail | 3/1 | `src/claim-office.spec.ts` |
| 11 | Green | pass | 4/0 | `src/claim-office.ts` |
| 12 | Red | fail | 4/1 | `src/claim-office.spec.ts` |
| 13 | Green | pass | 5/0 | `src/claim-office.ts` |
| 14 | Red | fail | 5/1 | `src/claim-office.spec.ts` |
| 15 | Green | pass | 6/0 | `src/claim-office.ts` |
| 16 | Refactor | pass | 6/0 | `src/claim-office.ts` |
| 17 | Red | fail | 6/1 | `src/claim-office.spec.ts` |
| 18 | Green | pass | 7/0 | `src/claim-office.ts` |
| 19 | Red | fail | 7/1 | `src/claim-office.spec.ts` |
| 20 | Green | pass | 8/0 | `src/claim-office.ts` |
| 21 | Skip | pass | 9/0 | `src/claim-office.spec.ts` |
| 22 | Red | fail | 9/1 | `src/claim-office.spec.ts` |
| 23 | Green | pass | 10/0 | `src/claim-office.ts` |
| 24 | Refactor | pass | 10/0 | `src/claim-office.ts` |
| 25 | Skip | pass | 11/0 | `src/claim-office.spec.ts` |
| 26 | Skip | pass | 12/0 | `src/claim-office.spec.ts` |
| 27 | Skip | pass | 13/0 | `src/claim-office.spec.ts` |
| 28 | Red | fail | 13/1 | `src/claim-office.spec.ts` |
| 29 | Green | pass | 14/0 | `src/claim-office.ts` |
| 30 | Refactor | pass | 14/0 | `src/claim-office.ts` |
| 31 | Skip | pass | 15/0 | `src/claim-office.spec.ts` |
| 32 | Red | fail | 15/1 | `src/claim-office.spec.ts` |
| 33 | Green | pass | 16/0 | `src/claim-office.ts` |
| 34 | Refactor | pass | 16/0 | `src/claim-office.ts` |
| 35 | Skip | pass | 17/0 | `src/claim-office.spec.ts` |
| 36 | Red | fail | 17/1 | `src/claim-office.spec.ts` |
| 37 | Green | pass | 18/0 | `src/claim-office.ts` |
| 38 | Refactor | pass | 18/0 | `src/claim-office.ts` |
| 39 | Skip | pass | 19/0 | `src/claim-office.spec.ts` |
| 40 | Skip | pass | 20/0 | `src/claim-office.spec.ts` |
| 41 | Skip | pass | 21/0 | `src/claim-office.spec.ts` |
| 42 | Red | fail | 21/1 | `src/claim-office.spec.ts` |
| 43 | Green | pass | 22/0 | `src/claim-office.ts` |
| 44 | Refactor | pass | 22/0 | `src/claim-office.ts` |
| 45 | Skip | pass | 23/0 | `src/claim-office.spec.ts` |
| 46 | Red | fail | 23/1 | `src/claim-office.spec.ts` |
| 47 | Green | pass | 24/0 | `src/claim-office.ts` |
| 48 | Refactor | pass | 24/0 | `src/claim-office.ts`, `src/item.ts`, `src/premium.ts` |
| 49 | Skip | pass | 25/0 | `src/claim-office.spec.ts` |
| 50 | Red | fail | 25/1 | `src/claim-office.spec.ts` |
| 51 | Both | pass | 26/0 | `src/claim-office.spec.ts`, `src/claim-office.ts`, `src/claim.ts` |
| 52 | Both | pass | 26/0 | `src/claim-office.spec.ts`, `src/claim-office.ts`, `src/premium.ts` |
| 53 | Red | fail | 26/1 | `src/claim-office.spec.ts` |
| 54 | Green | pass | 27/0 | `src/claim.ts` |
| 55 | Refactor | pass | 27/0 | `src/claim.ts`, `src/premium.ts`, `src/price-list.ts` |
| 56 | Red | fail | 27/1 | `src/claim-office.spec.ts` |
| 57 | Green | pass | 28/0 | `src/price-list.ts` |
| 58 | Refactor | pass | 28/0 | `src/claim.ts` |
| 59 | Red | fail | 28/1 | `src/claim-office.spec.ts` |
| 60 | Green | pass | 29/0 | `src/claim.ts` |
| 61 | Refactor | pass | 29/0 | `src/claim.ts` |
| 62 | Red | fail | 29/1 | `src/claim-office.spec.ts` |
| 63 | Green | pass | 30/0 | `src/claim.ts` |
| 64 | Refactor | pass | 30/0 | `src/claim.ts` |
| 65 | Skip | pass | 31/0 | `src/claim-office.spec.ts` |
| 66 | Skip | pass | 32/0 | `src/claim-office.spec.ts` |
| 67 | Skip | pass | 33/0 | `src/claim-office.spec.ts` |
| 68 | Skip | pass | 34/0 | `src/claim-office.spec.ts` |
| 69 | Red | fail | 34/1 | `src/claim-office.spec.ts` |
| 70 | Green | pass | 35/0 | `src/claim.ts` |
| 71 | Refactor | pass | 35/0 | `src/claim.ts` |
| 72 | Skip | pass | 36/0 | `src/claim-office.spec.ts` |
| 73 | Skip | pass | 37/0 | `src/claim-office.spec.ts` |
| 74 | Red | fail | 37/1 | `src/claim-office.spec.ts` |
| 75 | Skip | pass | 38/0 | `src/claim-office.spec.ts` |
| 76 | Red | fail | 38/1 | `src/claim-office.spec.ts` |
| 77 | Green | pass | 39/0 | `src/price-list.ts` |
| 78 | Red | fail | 39/1 | `src/claim-office.spec.ts` |
| 79 | Green | pass | 40/0 | `src/price-list.ts` |
| 80 | Refactor | pass | 40/0 | `src/claim.ts`, `src/price-list.ts` |
| 81 | Skip | pass | 41/0 | `src/claim-office.spec.ts` |
| 82 | Skip | pass | 42/0 | `src/claim-office.spec.ts` |
| 83 | Skip | pass | 43/0 | `src/claim-office.spec.ts` |
| 84 | Red | fail | 43/1 | `src/claim-office.spec.ts` |
| 85 | Green | pass | 44/0 | `src/claim-office.ts`, `src/claim.ts` |
| 86 | Refactor | pass | 44/0 | `src/claim.ts` |
| 87 | Skip | pass | 45/0 | `src/claim-office.spec.ts` |
| 88 | Red | fail | 45/1 | `src/claim-office.spec.ts` |
| 89 | Green | pass | 46/0 | `src/claim.ts` |
| 90 | Skip | pass | 47/0 | `src/claim-office.spec.ts` |
| 91 | Skip | pass | 48/0 | `src/claim-office.spec.ts` |
| 92 | Red | fail | 48/1 | `src/claim-office.spec.ts` |
| 93 | Green | pass | 49/0 | `src/claim.ts` |
| 94 | Refactor | pass | 49/0 | `src/claim.ts` |
| 95 | Red | fail | 49/1 | `src/claim-office.spec.ts` |
| 96 | Green | pass | 50/0 | `src/cli.ts` |
| 97 | Skip | pass | 51/0 | `src/claim-office.spec.ts` |
| 98 | Refactor | pass | 51/0 | `src/cli.ts` |
| 99 | Skip | pass | 52/0 | `src/claim-office.spec.ts` |
| 100 | Skip | pass | 53/0 | `src/claim-office.spec.ts` |
| 101 | Skip | pass | 54/0 | `src/claim-office.spec.ts` |
| 102 | Verify | pass | 54/0 | — |

Final suite state: **pass**.

