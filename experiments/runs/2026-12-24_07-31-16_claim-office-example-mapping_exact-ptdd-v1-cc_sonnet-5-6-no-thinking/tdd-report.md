# TDD phase chain — 2026-12-24_07-31-16_claim-office-example-mapping_exact-ptdd-v1-cc_sonnet-5-6-no-thinking

**90 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Start -> Both -> Refactor -> Red -> Green -> Red -> Green -> Red -> Green -> Red -> Green -> Red -> Green -> Red -> Green -> Red -> Green -> Refactor -> Skip -> Skip -> Skip -> Red -> Green -> Refactor -> Both -> Refactor -> Refactor -> Red -> Green -> Refactor -> Refactor -> Red -> Green -> Skip -> Red -> Green -> Refactor -> Skip -> Skip -> Red -> Green -> Refactor -> Skip -> Red -> Green -> Red -> Green -> Refactor -> Red -> Green -> Both -> Refactor -> Skip -> Red -> Green -> Skip -> Red -> Green -> Refactor -> Skip -> Skip -> Skip -> Red -> Green -> Red -> Green -> Refactor -> Skip -> Skip -> Skip -> Skip -> Red -> Green -> Refactor -> Skip -> Red -> Green -> Refactor -> Skip -> Skip -> Red -> Green -> Red -> Green -> Skip -> Refactor -> Skip -> Skip -> Red -> Green
```

Deviations present: `Both` ×3 (test and implementation changed together — no verified red), `Skip` ×22 (test arrived and passed immediately — never red)

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 90 |
| `cycles_total` | 50 |
| `cycles_closed` | 24 |
| `test_first_rate` | 0.49 |
| `red_batch_size` | 1.0 |
| `red_batch_max` | 1 |
| `red_batch_unmeasurable` | 0 |
| `green_batch_size` | 1.0 |
| `refactor_events` | 16 |
| `skip_events` | 22 |
| `refactor_per_cycle` | 0.667 |
| `green_attempts` | 0.0 |
| `deviations` | 25 |
| `opens_red` | False |
| `ends_green` | True |
| `validation_tests` | 0 |
| `validation_red` | 0 |
| `tdd_after_cutoff` | 0 |
| `tdd_discipline` | 0.617 |
| `tdd_discipline_test_first` | 0.49 |
| `tdd_discipline_step` | 1.0 |
| `tdd_discipline_closure` | 0.48 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (24 of 50 closed with a Green)

  1. `1–1`  Start  ← never closed
  2. `2–3`  Both -> Refactor  ← never closed
  3. `4–5`  Red -> Green
  4. `6–7`  Red -> Green
  5. `8–9`  Red -> Green
  6. `10–11`  Red -> Green
  7. `12–13`  Red -> Green
  8. `14–15`  Red -> Green
  9. `16–18`  Red -> Green -> Refactor
 10. `19–19`  Skip  ← never closed
 11. `20–20`  Skip  ← never closed
 12. `21–21`  Skip  ← never closed
 13. `22–24`  Red -> Green -> Refactor
 14. `25–27`  Both -> Refactor -> Refactor  ← never closed
 15. `28–31`  Red -> Green -> Refactor -> Refactor
 16. `32–33`  Red -> Green
 17. `34–34`  Skip  ← never closed
 18. `35–37`  Red -> Green -> Refactor
 19. `38–38`  Skip  ← never closed
 20. `39–39`  Skip  ← never closed
 21. `40–42`  Red -> Green -> Refactor
 22. `43–43`  Skip  ← never closed
 23. `44–45`  Red -> Green
 24. `46–48`  Red -> Green -> Refactor
 25. `49–50`  Red -> Green
 26. `51–52`  Both -> Refactor  ← never closed
 27. `53–53`  Skip  ← never closed
 28. `54–55`  Red -> Green
 29. `56–56`  Skip  ← never closed
 30. `57–59`  Red -> Green -> Refactor
 31. `60–60`  Skip  ← never closed
 32. `61–61`  Skip  ← never closed
 33. `62–62`  Skip  ← never closed
 34. `63–64`  Red -> Green
 35. `65–67`  Red -> Green -> Refactor
 36. `68–68`  Skip  ← never closed
 37. `69–69`  Skip  ← never closed
 38. `70–70`  Skip  ← never closed
 39. `71–71`  Skip  ← never closed
 40. `72–74`  Red -> Green -> Refactor
 41. `75–75`  Skip  ← never closed
 42. `76–78`  Red -> Green -> Refactor
 43. `79–79`  Skip  ← never closed
 44. `80–80`  Skip  ← never closed
 45. `81–82`  Red -> Green
 46. `83–84`  Red -> Green
 47. `85–86`  Skip -> Refactor  ← never closed
 48. `87–87`  Skip  ← never closed
 49. `88–88`  Skip  ← never closed
 50. `89–90`  Red -> Green

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Red` | 24 | a new failing test arrived |
| `Green` | 24 | implementation changed, suite went green |
| `Skip` | 22 | test arrived and passed immediately — never red |
| `Refactor` | 16 | implementation changed, suite stayed green |
| `Both` | 3 | test and implementation changed together — no verified red |
| `Start` | 1 | first invocation |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Start | pass | 0/0 | _(initial tree: 2 files)_ |
| 2 | Both | fail | 0/1 | `src/claim-office.spec.ts`, `src/premium.ts` |
| 3 | Refactor | pass | 1/0 | `src/premium.ts` |
| 4 | Red | fail | 1/1 | `src/claim-office.spec.ts` |
| 5 | Green | pass | 2/0 | `src/premium.ts` |
| 6 | Red | fail | 2/1 | `src/claim-office.spec.ts` |
| 7 | Green | pass | 3/0 | `src/premium.ts` |
| 8 | Red | fail | 3/1 | `src/claim-office.spec.ts` |
| 9 | Green | pass | 4/0 | `src/premium.ts` |
| 10 | Red | fail | 4/1 | `src/claim-office.spec.ts` |
| 11 | Green | pass | 5/0 | `src/premium.ts` |
| 12 | Red | fail | 5/1 | `src/claim-office.spec.ts` |
| 13 | Green | pass | 6/0 | `src/premium.ts` |
| 14 | Red | fail | 6/1 | `src/claim-office.spec.ts` |
| 15 | Green | pass | 7/0 | `src/premium.ts` |
| 16 | Red | fail | 7/1 | `src/claim-office.spec.ts` |
| 17 | Green | pass | 8/0 | `src/premium.ts` |
| 18 | Refactor | pass | 8/0 | `src/premium.ts` |
| 19 | Skip | pass | 9/0 | `src/claim-office.spec.ts` |
| 20 | Skip | pass | 10/0 | `src/claim-office.spec.ts` |
| 21 | Skip | pass | 11/0 | `src/claim-office.spec.ts` |
| 22 | Red | fail | 11/1 | `src/claim-office.spec.ts` |
| 23 | Green | pass | 12/0 | `src/premium.ts` |
| 24 | Refactor | pass | 12/0 | `src/premium.ts` |
| 25 | Both | fail | 12/1 | `src/claim-office.spec.ts`, `src/claim-office.ts` |
| 26 | Refactor | pass | 13/0 | `src/claim-office.ts` |
| 27 | Refactor | pass | 13/0 | `src/claim-office.ts` |
| 28 | Red | fail | 13/1 | `src/claim-office.spec.ts` |
| 29 | Green | pass | 14/0 | `src/claim-office.ts` |
| 30 | Refactor | pass | 14/0 | `src/claim-office.ts`, `src/premium.ts` |
| 31 | Refactor | pass | 14/0 | `src/premium.ts` |
| 32 | Red | fail | 14/1 | `src/claim-office.spec.ts` |
| 33 | Green | pass | 15/0 | `src/premium.ts` |
| 34 | Skip | pass | 16/0 | `src/claim-office.spec.ts` |
| 35 | Red | fail | 16/1 | `src/claim-office.spec.ts` |
| 36 | Green | pass | 17/0 | `src/premium.ts` |
| 37 | Refactor | pass | 17/0 | `src/premium.ts` |
| 38 | Skip | pass | 18/0 | `src/claim-office.spec.ts` |
| 39 | Skip | pass | 19/0 | `src/claim-office.spec.ts` |
| 40 | Red | fail | 19/1 | `src/claim-office.spec.ts` |
| 41 | Green | pass | 20/0 | `src/claim-office.ts`, `src/premium.ts` |
| 42 | Refactor | pass | 20/0 | `src/premium.ts` |
| 43 | Skip | pass | 21/0 | `src/claim-office.spec.ts` |
| 44 | Red | fail | 21/1 | `src/claim-office.spec.ts` |
| 45 | Green | pass | 22/0 | `src/claim-office.ts`, `src/premium.ts` |
| 46 | Red | fail | 22/1 | `src/claim-office.spec.ts` |
| 47 | Green | pass | 23/0 | `src/premium.ts` |
| 48 | Refactor | pass | 23/0 | `src/premium.ts` |
| 49 | Red | fail | 23/1 | `src/claim-office.spec.ts` |
| 50 | Green | pass | 24/0 | `src/premium.ts` |
| 51 | Both | fail | 24/1 | `src/claim-office.spec.ts`, `src/claim-office.ts` |
| 52 | Refactor | pass | 25/0 | `src/claim-office.ts`, `src/claim.ts` |
| 53 | Skip | pass | 26/0 | `src/claim-office.spec.ts` |
| 54 | Red | fail | 26/1 | `src/claim-office.spec.ts` |
| 55 | Green | pass | 27/0 | `src/claim.ts` |
| 56 | Skip | pass | 28/0 | `src/claim-office.spec.ts` |
| 57 | Red | fail | 28/1 | `src/claim-office.spec.ts` |
| 58 | Green | pass | 29/0 | `src/claim-office.ts`, `src/claim.ts` |
| 59 | Refactor | pass | 29/0 | `src/claim.ts`, `src/money.ts`, `src/premium.ts` |
| 60 | Skip | pass | 30/0 | `src/claim-office.spec.ts` |
| 61 | Skip | pass | 31/0 | `src/claim-office.spec.ts` |
| 62 | Skip | pass | 32/0 | `src/claim-office.spec.ts` |
| 63 | Red | fail | 32/1 | `src/claim-office.spec.ts` |
| 64 | Green | pass | 33/0 | `src/claim.ts` |
| 65 | Red | fail | 33/1 | `src/claim-office.spec.ts` |
| 66 | Green | pass | 34/0 | `src/claim-office.ts`, `src/claim.ts` |
| 67 | Refactor | pass | 34/0 | `src/claim.ts`, `src/premium.ts`, `src/price-list.ts` |
| 68 | Skip | pass | 35/0 | `src/claim-office.spec.ts` |
| 69 | Skip | pass | 36/0 | `src/claim-office.spec.ts` |
| 70 | Skip | pass | 37/0 | `src/claim-office.spec.ts` |
| 71 | Skip | pass | 38/0 | `src/claim-office.spec.ts` |
| 72 | Red | fail | 38/1 | `src/claim-office.spec.ts` |
| 73 | Green | pass | 39/0 | `src/claim-office.ts` |
| 74 | Refactor | pass | 39/0 | `src/claim-office.ts`, `src/claim.ts` |
| 75 | Skip | pass | 40/0 | `src/claim-office.spec.ts` |
| 76 | Red | fail | 40/1 | `src/claim-office.spec.ts` |
| 77 | Green | pass | 41/0 | `src/claim.ts` |
| 78 | Refactor | pass | 41/0 | `src/claim.ts` |
| 79 | Skip | pass | 42/0 | `src/claim-office.spec.ts` |
| 80 | Skip | pass | 43/0 | `src/claim-office.spec.ts` |
| 81 | Red | fail | 43/1 | `src/claim-office.spec.ts` |
| 82 | Green | pass | 44/0 | `src/claim.ts` |
| 83 | Red | fail | 44/1 | `src/cli.spec.ts` |
| 84 | Green | pass | 45/0 | `src/cli.ts` |
| 85 | Skip | pass | 46/0 | `src/cli.spec.ts` |
| 86 | Refactor | pass | 46/0 | `src/cli.ts` |
| 87 | Skip | pass | 47/0 | `src/cli.spec.ts` |
| 88 | Skip | pass | 48/0 | `src/cli.spec.ts` |
| 89 | Red | fail | 48/1 | `src/cli.spec.ts` |
| 90 | Green | pass | 49/0 | `src/cli.ts` |

Final suite state: **pass**.

