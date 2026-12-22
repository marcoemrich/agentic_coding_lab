# TDD phase chain — 2026-12-22_18-58-53_claim-office-example-mapping_exact-ptdd-v1-oc_gpt-6-1-sol-codex-2

**125 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Start -> Both -> Refactor -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Red -> Green -> Red -> Green -> Red -> Green -> Red -> Green -> Refactor -> Skip -> Verify -> Red -> Green -> Refactor -> Skip -> Verify -> Skip -> Verify -> Skip -> Verify -> Skip -> Verify -> Red -> Green -> Refactor -> Skip -> Verify -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Skip -> Verify -> Skip -> Verify -> Skip -> Verify -> Red -> Green -> Refactor -> Skip -> Verify -> Skip -> Verify -> Red -> Green -> Refactor -> Red -> Green -> Red -> Green -> Red -> Green -> Red -> Green -> Red -> Green -> Skip -> Verify -> Skip -> Verify -> Skip -> Verify -> Skip -> Verify -> Red -> Green -> Refactor -> Skip -> Verify -> Red -> Green -> Refactor -> Skip -> Verify -> Skip -> Verify -> Skip -> Verify -> Skip -> Verify -> Skip -> Verify -> Red -> Green -> Refactor -> Red -> Green -> Skip -> Verify -> Red -> Green -> Both -> Refactor -> Skip -> Verify -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Skip -> Verify -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Skip -> Skip -> Verify
```

Deviations present: `Both` ×2 (test and implementation changed together — no verified red), `Skip` ×26 (test arrived and passed immediately — never red)

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 125 |
| `cycles_total` | 55 |
| `cycles_closed` | 26 |
| `test_first_rate` | 0.481 |
| `red_batch_size` | 1.0 |
| `red_batch_max` | 1 |
| `red_batch_unmeasurable` | 0 |
| `green_batch_size` | 25.5 |
| `refactor_events` | 18 |
| `skip_events` | 26 |
| `refactor_per_cycle` | 0.692 |
| `green_attempts` | 0.0 |
| `deviations` | 28 |
| `opens_red` | False |
| `ends_green` | True |
| `validation_tests` | 0 |
| `validation_red` | 0 |
| `tdd_after_cutoff` | 0 |
| `tdd_discipline` | 0.611 |
| `tdd_discipline_test_first` | 0.481 |
| `tdd_discipline_step` | 1.0 |
| `tdd_discipline_closure` | 0.473 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (26 of 55 closed with a Green)

  1. `1–1`  Start  ← never closed
  2. `2–4`  Both -> Refactor -> Refactor  ← never closed
  3. `5–7`  Red -> Green -> Refactor
  4. `8–9`  Red -> Green
  5. `10–11`  Red -> Green
  6. `12–13`  Red -> Green
  7. `14–15`  Red -> Green
  8. `16–18`  Red -> Green -> Refactor
  9. `19–20`  Skip -> Verify  ← never closed
 10. `21–23`  Red -> Green -> Refactor
 11. `24–25`  Skip -> Verify  ← never closed
 12. `26–27`  Skip -> Verify  ← never closed
 13. `28–29`  Skip -> Verify  ← never closed
 14. `30–31`  Skip -> Verify  ← never closed
 15. `32–34`  Red -> Green -> Refactor
 16. `35–36`  Skip -> Verify  ← never closed
 17. `37–39`  Red -> Green -> Refactor
 18. `40–42`  Red -> Green -> Refactor
 19. `43–44`  Skip -> Verify  ← never closed
 20. `45–46`  Skip -> Verify  ← never closed
 21. `47–48`  Skip -> Verify  ← never closed
 22. `49–51`  Red -> Green -> Refactor
 23. `52–53`  Skip -> Verify  ← never closed
 24. `54–55`  Skip -> Verify  ← never closed
 25. `56–58`  Red -> Green -> Refactor
 26. `59–60`  Red -> Green
 27. `61–62`  Red -> Green
 28. `63–64`  Red -> Green
 29. `65–66`  Red -> Green
 30. `67–68`  Red -> Green
 31. `69–70`  Skip -> Verify  ← never closed
 32. `71–72`  Skip -> Verify  ← never closed
 33. `73–74`  Skip -> Verify  ← never closed
 34. `75–76`  Skip -> Verify  ← never closed
 35. `77–79`  Red -> Green -> Refactor
 36. `80–81`  Skip -> Verify  ← never closed
 37. `82–84`  Red -> Green -> Refactor
 38. `85–86`  Skip -> Verify  ← never closed
 39. `87–88`  Skip -> Verify  ← never closed
 40. `89–90`  Skip -> Verify  ← never closed
 41. `91–92`  Skip -> Verify  ← never closed
 42. `93–94`  Skip -> Verify  ← never closed
 43. `95–97`  Red -> Green -> Refactor
 44. `98–99`  Red -> Green
 45. `100–101`  Skip -> Verify  ← never closed
 46. `102–103`  Red -> Green
 47. `104–105`  Both -> Refactor  ← never closed
 48. `106–107`  Skip -> Verify  ← never closed
 49. `108–110`  Red -> Green -> Refactor
 50. `111–113`  Red -> Green -> Refactor
 51. `114–115`  Skip -> Verify  ← never closed
 52. `116–118`  Red -> Green -> Refactor
 53. `119–121`  Red -> Green -> Refactor
 54. `122–122`  Skip  ← never closed
 55. `123–125`  Skip -> Verify -> Verify  ← never closed

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Red` | 26 | a new failing test arrived |
| `Green` | 26 | implementation changed, suite went green |
| `Skip` | 26 | test arrived and passed immediately — never red |
| `Verify` | 26 | nothing changed, suite re-run |
| `Refactor` | 18 | implementation changed, suite stayed green |
| `Both` | 2 | test and implementation changed together — no verified red |
| `Start` | 1 | first invocation |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Start | pass | 0/0 | _(initial tree: 1 files)_ |
| 2 | Both | fail | 0/1 | `src/office.spec.ts`, `src/office.ts` |
| 3 | Refactor | pass | 1/0 | `src/office.ts` |
| 4 | Refactor | pass | 1/0 | `src/office.ts` |
| 5 | Red | fail | 0/1 | `src/office.spec.ts` |
| 6 | Green | pass | 2/0 | `src/office.ts` |
| 7 | Refactor | pass | 2/0 | `src/office.ts` |
| 8 | Red | fail | 0/1 | `src/office.spec.ts` |
| 9 | Green | pass | 3/0 | `src/office.ts` |
| 10 | Red | fail | 0/1 | `src/office.spec.ts` |
| 11 | Green | pass | 4/0 | `src/office.ts` |
| 12 | Red | fail | 0/1 | `src/office.spec.ts` |
| 13 | Green | pass | 5/0 | `src/office.ts` |
| 14 | Red | fail | 0/1 | `src/office.spec.ts` |
| 15 | Green | pass | 6/0 | `src/office.ts` |
| 16 | Red | fail | 0/1 | `src/office.spec.ts` |
| 17 | Green | pass | 7/0 | `src/office.ts` |
| 18 | Refactor | pass | 7/0 | `src/office.ts` |
| 19 | Skip | pass | 1/0 | `src/office.spec.ts` |
| 20 | Verify | pass | 8/0 | — |
| 21 | Red | fail | 0/1 | `src/office.spec.ts` |
| 22 | Green | pass | 9/0 | `src/office.ts` |
| 23 | Refactor | pass | 9/0 | `src/office.ts` |
| 24 | Skip | pass | 1/0 | `src/office.spec.ts` |
| 25 | Verify | pass | 10/0 | — |
| 26 | Skip | pass | 1/0 | `src/office.spec.ts` |
| 27 | Verify | pass | 11/0 | — |
| 28 | Skip | pass | 1/0 | `src/office.spec.ts` |
| 29 | Verify | pass | 12/0 | — |
| 30 | Skip | pass | 1/0 | `src/office.spec.ts` |
| 31 | Verify | pass | 13/0 | — |
| 32 | Red | fail | 0/1 | `src/office.spec.ts` |
| 33 | Green | pass | 14/0 | `src/office.ts` |
| 34 | Refactor | pass | 14/0 | `src/office.ts` |
| 35 | Skip | pass | 1/0 | `src/office.spec.ts` |
| 36 | Verify | pass | 15/0 | — |
| 37 | Red | fail | 0/1 | `src/office.spec.ts` |
| 38 | Green | pass | 16/0 | `src/office.ts` |
| 39 | Refactor | pass | 16/0 | `src/office.ts` |
| 40 | Red | fail | 0/1 | `src/office.spec.ts` |
| 41 | Green | pass | 17/0 | `src/office.ts` |
| 42 | Refactor | pass | 17/0 | `src/office.ts` |
| 43 | Skip | pass | 1/0 | `src/office.spec.ts` |
| 44 | Verify | pass | 18/0 | — |
| 45 | Skip | pass | 1/0 | `src/office.spec.ts` |
| 46 | Verify | pass | 19/0 | — |
| 47 | Skip | pass | 1/0 | `src/office.spec.ts` |
| 48 | Verify | pass | 20/0 | — |
| 49 | Red | fail | 0/1 | `src/office.spec.ts` |
| 50 | Green | pass | 21/0 | `src/office.ts` |
| 51 | Refactor | pass | 21/0 | `src/office.ts` |
| 52 | Skip | pass | 1/0 | `src/office.spec.ts` |
| 53 | Verify | pass | 22/0 | — |
| 54 | Skip | pass | 1/0 | `src/office.spec.ts` |
| 55 | Verify | pass | 23/0 | — |
| 56 | Red | fail | 0/1 | `src/office.spec.ts` |
| 57 | Green | pass | 24/0 | `src/office.ts` |
| 58 | Refactor | pass | 24/0 | `src/office.ts` |
| 59 | Red | fail | 0/1 | `src/office.spec.ts` |
| 60 | Green | pass | 25/0 | `src/office.ts` |
| 61 | Red | fail | 0/1 | `src/office.spec.ts` |
| 62 | Green | pass | 26/0 | `src/office.ts` |
| 63 | Red | fail | 0/1 | `src/office.spec.ts` |
| 64 | Green | pass | 27/0 | `src/office.ts` |
| 65 | Red | fail | 0/1 | `src/office.spec.ts` |
| 66 | Green | pass | 28/0 | `src/office.ts` |
| 67 | Red | fail | 0/1 | `src/office.spec.ts` |
| 68 | Green | pass | 29/0 | `src/office.ts` |
| 69 | Skip | pass | 1/0 | `src/office.spec.ts` |
| 70 | Verify | pass | 30/0 | — |
| 71 | Skip | pass | 1/0 | `src/office.spec.ts` |
| 72 | Verify | pass | 31/0 | — |
| 73 | Skip | pass | 1/0 | `src/office.spec.ts` |
| 74 | Verify | pass | 32/0 | — |
| 75 | Skip | pass | 1/0 | `src/office.spec.ts` |
| 76 | Verify | pass | 33/0 | — |
| 77 | Red | fail | 0/1 | `src/office.spec.ts` |
| 78 | Green | pass | 34/0 | `src/office.ts` |
| 79 | Refactor | pass | 34/0 | `src/office.ts` |
| 80 | Skip | pass | 1/0 | `src/office.spec.ts` |
| 81 | Verify | pass | 35/0 | — |
| 82 | Red | fail | 0/1 | `src/office.spec.ts` |
| 83 | Green | pass | 36/0 | `src/office.ts` |
| 84 | Refactor | pass | 36/0 | `src/office.ts` |
| 85 | Skip | pass | 1/0 | `src/office.spec.ts` |
| 86 | Verify | pass | 37/0 | — |
| 87 | Skip | pass | 1/0 | `src/office.spec.ts` |
| 88 | Verify | pass | 38/0 | — |
| 89 | Skip | pass | 1/0 | `src/office.spec.ts` |
| 90 | Verify | pass | 39/0 | — |
| 91 | Skip | pass | 1/0 | `src/office.spec.ts` |
| 92 | Verify | pass | 40/0 | — |
| 93 | Skip | pass | 1/0 | `src/office.spec.ts` |
| 94 | Verify | pass | 41/0 | — |
| 95 | Red | fail | 0/1 | `src/office.spec.ts` |
| 96 | Green | pass | 42/0 | `src/office.ts` |
| 97 | Refactor | pass | 42/0 | `src/office.ts` |
| 98 | Red | fail | 0/1 | `src/office.spec.ts` |
| 99 | Green | pass | 43/0 | `src/office.ts` |
| 100 | Skip | pass | 1/0 | `src/office.spec.ts` |
| 101 | Verify | pass | 44/0 | — |
| 102 | Red | fail | 0/1 | `src/office.spec.ts` |
| 103 | Green | pass | 45/0 | `src/office.ts` |
| 104 | Both | fail | 0/1 | `src/cli.ts`, `src/office.spec.ts` |
| 105 | Refactor | pass | 46/0 | `src/cli.ts` |
| 106 | Skip | pass | 1/0 | `src/office.spec.ts` |
| 107 | Verify | pass | 47/0 | — |
| 108 | Red | fail | 0/1 | `src/office.spec.ts` |
| 109 | Green | pass | 48/0 | `src/office.ts` |
| 110 | Refactor | pass | 48/0 | `src/cli.ts` |
| 111 | Red | fail | 0/1 | `src/office.spec.ts` |
| 112 | Green | pass | 49/0 | `src/office.ts` |
| 113 | Refactor | pass | 49/0 | `src/office.ts` |
| 114 | Skip | pass | 1/0 | `src/office.spec.ts` |
| 115 | Verify | pass | 50/0 | — |
| 116 | Red | fail | 0/1 | `src/office.spec.ts` |
| 117 | Green | pass | 51/0 | `src/office.ts` |
| 118 | Refactor | pass | 51/0 | `src/office.ts` |
| 119 | Red | fail | 0/1 | `src/office.spec.ts` |
| 120 | Green | pass | 52/0 | `src/office.ts` |
| 121 | Refactor | pass | 52/0 | `src/office.ts` |
| 122 | Skip | pass | 52/0 | `src/office.spec.ts` |
| 123 | Skip | pass | 1/0 | `src/office.spec.ts` |
| 124 | Verify | pass | 53/0 | — |
| 125 | Verify | pass | 53/0 | — |

Final suite state: **pass**.

