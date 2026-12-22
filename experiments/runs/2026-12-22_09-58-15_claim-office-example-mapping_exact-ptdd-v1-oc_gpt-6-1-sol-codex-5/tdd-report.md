# TDD phase chain — 2026-12-22_09-58-15_claim-office-example-mapping_exact-ptdd-v1-oc_gpt-6-1-sol-codex-5

**91 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Start -> Both -> Verify -> Refactor -> Refactor -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Red -> Green -> Red -> Green -> Red -> Green -> Red -> Green -> Skip -> Red -> Green -> Refactor -> Skip -> Skip -> Skip -> Skip -> Red -> Green -> Refactor -> Skip -> Red -> Green -> Refactor -> Skip -> Red -> Green -> Refactor -> Skip -> Skip -> Red -> Green -> Refactor -> Skip -> Red -> Green -> Refactor -> Refactor -> Red -> Green -> Red -> Green -> Refactor -> Skip -> Skip -> Skip -> Red -> Green -> Refactor -> Skip -> Skip -> Skip -> Skip -> Red -> Green -> Red -> Green -> Red -> Green -> Red -> Green -> Refactor -> Red -> Green -> Red -> Green -> Skip -> Both -> Refactor -> Red -> Green -> Refactor -> Skip -> Refactor -> Skip -> Red -> Green -> Red -> Green -> Refactor -> Verify
```

Deviations present: `Both` ×2 (test and implementation changed together — no verified red), `Skip` ×20 (test arrived and passed immediately — never red)

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 91 |
| `cycles_total` | 47 |
| `cycles_closed` | 24 |
| `test_first_rate` | 0.522 |
| `red_batch_size` | 1.0 |
| `red_batch_max` | 1 |
| `red_batch_unmeasurable` | 0 |
| `green_batch_size` | 23.5 |
| `refactor_events` | 18 |
| `skip_events` | 20 |
| `refactor_per_cycle` | 0.75 |
| `green_attempts` | 0.0 |
| `deviations` | 22 |
| `opens_red` | False |
| `ends_green` | True |
| `validation_tests` | 0 |
| `validation_red` | 0 |
| `tdd_after_cutoff` | 0 |
| `tdd_discipline` | 0.643 |
| `tdd_discipline_test_first` | 0.522 |
| `tdd_discipline_step` | 1.0 |
| `tdd_discipline_closure` | 0.511 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (24 of 47 closed with a Green)

  1. `1–1`  Start  ← never closed
  2. `2–6`  Both -> Verify -> Refactor -> Refactor -> Refactor  ← never closed
  3. `7–9`  Red -> Green -> Refactor
  4. `10–11`  Red -> Green
  5. `12–13`  Red -> Green
  6. `14–15`  Red -> Green
  7. `16–17`  Red -> Green
  8. `18–19`  Red -> Green
  9. `20–20`  Skip  ← never closed
 10. `21–23`  Red -> Green -> Refactor
 11. `24–24`  Skip  ← never closed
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
 22. `41–43`  Red -> Green -> Refactor
 23. `44–44`  Skip  ← never closed
 24. `45–48`  Red -> Green -> Refactor -> Refactor
 25. `49–50`  Red -> Green
 26. `51–53`  Red -> Green -> Refactor
 27. `54–54`  Skip  ← never closed
 28. `55–55`  Skip  ← never closed
 29. `56–56`  Skip  ← never closed
 30. `57–59`  Red -> Green -> Refactor
 31. `60–60`  Skip  ← never closed
 32. `61–61`  Skip  ← never closed
 33. `62–62`  Skip  ← never closed
 34. `63–63`  Skip  ← never closed
 35. `64–65`  Red -> Green
 36. `66–67`  Red -> Green
 37. `68–69`  Red -> Green
 38. `70–72`  Red -> Green -> Refactor
 39. `73–74`  Red -> Green
 40. `75–76`  Red -> Green
 41. `77–77`  Skip  ← never closed
 42. `78–79`  Both -> Refactor  ← never closed
 43. `80–82`  Red -> Green -> Refactor
 44. `83–84`  Skip -> Refactor  ← never closed
 45. `85–85`  Skip  ← never closed
 46. `86–87`  Red -> Green
 47. `88–91`  Red -> Green -> Refactor -> Verify

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Red` | 24 | a new failing test arrived |
| `Green` | 24 | implementation changed, suite went green |
| `Skip` | 20 | test arrived and passed immediately — never red |
| `Refactor` | 18 | implementation changed, suite stayed green |
| `Both` | 2 | test and implementation changed together — no verified red |
| `Verify` | 2 | nothing changed, suite re-run |
| `Start` | 1 | first invocation |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Start | pass | 0/0 | _(initial tree: 1 files)_ |
| 2 | Both | pass | 0/0 | `src/office.spec.ts`, `src/office.ts` |
| 3 | Verify | fail | 0/1 | — |
| 4 | Refactor | pass | 1/0 | `src/office.ts` |
| 5 | Refactor | pass | 1/0 | `src/office.ts` |
| 6 | Refactor | pass | 1/0 | `src/office.ts` |
| 7 | Red | fail | 0/1 | `src/office.spec.ts` |
| 8 | Green | pass | 2/0 | `src/office.ts` |
| 9 | Refactor | pass | 2/0 | `src/office.ts` |
| 10 | Red | fail | 0/1 | `src/office.spec.ts` |
| 11 | Green | pass | 3/0 | `src/office.ts` |
| 12 | Red | fail | 0/1 | `src/office.spec.ts` |
| 13 | Green | pass | 4/0 | `src/office.ts` |
| 14 | Red | fail | 0/1 | `src/office.spec.ts` |
| 15 | Green | pass | 5/0 | `src/office.ts` |
| 16 | Red | fail | 0/1 | `src/office.spec.ts` |
| 17 | Green | pass | 6/0 | `src/office.ts` |
| 18 | Red | fail | 0/1 | `src/office.spec.ts` |
| 19 | Green | pass | 7/0 | `src/office.ts` |
| 20 | Skip | pass | 8/0 | `src/office.spec.ts` |
| 21 | Red | fail | 0/1 | `src/office.spec.ts` |
| 22 | Green | pass | 9/0 | `src/office.ts` |
| 23 | Refactor | pass | 9/0 | `src/office.ts` |
| 24 | Skip | pass | 10/0 | `src/office.spec.ts` |
| 25 | Skip | pass | 11/0 | `src/office.spec.ts` |
| 26 | Skip | pass | 12/0 | `src/office.spec.ts` |
| 27 | Skip | pass | 13/0 | `src/office.spec.ts` |
| 28 | Red | fail | 0/1 | `src/office.spec.ts` |
| 29 | Green | pass | 14/0 | `src/office.ts` |
| 30 | Refactor | pass | 14/0 | `src/office.ts` |
| 31 | Skip | pass | 15/0 | `src/office.spec.ts` |
| 32 | Red | fail | 0/1 | `src/office.spec.ts` |
| 33 | Green | pass | 16/0 | `src/office.ts` |
| 34 | Refactor | pass | 16/0 | `src/office.ts` |
| 35 | Skip | pass | 17/0 | `src/office.spec.ts` |
| 36 | Red | fail | 0/1 | `src/office.spec.ts` |
| 37 | Green | pass | 18/0 | `src/office.ts` |
| 38 | Refactor | pass | 18/0 | `src/office.ts` |
| 39 | Skip | pass | 19/0 | `src/office.spec.ts` |
| 40 | Skip | pass | 20/0 | `src/office.spec.ts` |
| 41 | Red | fail | 0/1 | `src/office.spec.ts` |
| 42 | Green | pass | 21/0 | `src/office.ts` |
| 43 | Refactor | pass | 21/0 | `src/office.ts` |
| 44 | Skip | pass | 22/0 | `src/office.spec.ts` |
| 45 | Red | fail | 0/1 | `src/office.spec.ts` |
| 46 | Green | pass | 23/0 | `src/office.ts` |
| 47 | Refactor | pass | 23/0 | `src/office.ts` |
| 48 | Refactor | pass | 23/0 | `src/office.ts` |
| 49 | Red | fail | 0/1 | `src/office.spec.ts` |
| 50 | Green | pass | 24/0 | `src/office.ts` |
| 51 | Red | fail | 0/1 | `src/office.spec.ts` |
| 52 | Green | pass | 25/0 | `src/office.ts` |
| 53 | Refactor | pass | 25/0 | `src/office.ts` |
| 54 | Skip | pass | 26/0 | `src/office.spec.ts` |
| 55 | Skip | pass | 27/0 | `src/office.spec.ts` |
| 56 | Skip | pass | 28/0 | `src/office.spec.ts` |
| 57 | Red | fail | 0/1 | `src/office.spec.ts` |
| 58 | Green | pass | 29/0 | `src/office.ts` |
| 59 | Refactor | pass | 29/0 | `src/office.ts` |
| 60 | Skip | pass | 30/0 | `src/office.spec.ts` |
| 61 | Skip | pass | 31/0 | `src/office.spec.ts` |
| 62 | Skip | pass | 32/0 | `src/office.spec.ts` |
| 63 | Skip | pass | 33/0 | `src/office.spec.ts` |
| 64 | Red | fail | 0/1 | `src/office.spec.ts` |
| 65 | Green | pass | 34/0 | `src/office.ts` |
| 66 | Red | fail | 0/1 | `src/office.spec.ts` |
| 67 | Green | pass | 35/0 | `src/office.ts` |
| 68 | Red | fail | 0/1 | `src/office.spec.ts` |
| 69 | Green | pass | 36/0 | `src/office.ts` |
| 70 | Red | fail | 0/1 | `src/office.spec.ts` |
| 71 | Green | pass | 37/0 | `src/office.ts` |
| 72 | Refactor | pass | 37/0 | `src/office.ts` |
| 73 | Red | fail | 0/1 | `src/office.spec.ts` |
| 74 | Green | pass | 38/0 | `src/office.ts` |
| 75 | Red | fail | 0/1 | `src/office.spec.ts` |
| 76 | Green | pass | 39/0 | `src/office.ts` |
| 77 | Skip | pass | 40/0 | `src/office.spec.ts` |
| 78 | Both | fail | 0/1 | `src/cli.ts`, `src/office.spec.ts` |
| 79 | Refactor | pass | 41/0 | `src/cli.ts` |
| 80 | Red | fail | 0/1 | `src/office.spec.ts` |
| 81 | Green | pass | 42/0 | `src/office.ts` |
| 82 | Refactor | pass | 42/0 | `src/cli.ts` |
| 83 | Skip | pass | 43/0 | `src/office.spec.ts` |
| 84 | Refactor | pass | 43/0 | `src/office.ts` |
| 85 | Skip | pass | 44/0 | `src/office.spec.ts` |
| 86 | Red | fail | 0/1 | `src/office.spec.ts` |
| 87 | Green | pass | 45/0 | `src/office.ts` |
| 88 | Red | fail | 0/1 | `src/office.spec.ts` |
| 89 | Green | pass | 46/0 | `src/office.ts` |
| 90 | Refactor | pass | 46/0 | `src/office.ts` |
| 91 | Verify | pass | 46/0 | — |

Final suite state: **pass**.

