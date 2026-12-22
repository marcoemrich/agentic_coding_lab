# TDD phase chain — 2026-12-22_18-58-53_claim-office-example-mapping_exact-ptdd-v1-oc_gpt-6-1-sol-codex-4

**92 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Start -> Both -> Verify -> Refactor -> Refactor -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Red -> Green -> Red -> Green -> Red -> Green -> Red -> Green -> Skip -> Red -> Green -> Refactor -> Skip -> Skip -> Skip -> Skip -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Skip -> Skip -> Red -> Green -> Refactor -> Skip -> Red -> Green -> Refactor -> Skip -> Refactor -> Both -> Refactor -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Red -> Green -> Red -> Green -> Refactor -> Skip -> Skip -> Skip -> Red -> Green -> Refactor -> Skip -> Red -> Green -> Refactor -> Skip -> Skip -> Skip -> Skip -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Skip -> Skip -> Red -> Green -> Refactor -> Skip -> Skip -> Red -> Green -> Skip -> Skip -> Verify
```

Deviations present: `Both` ×2 (test and implementation changed together — no verified red), `Skip` ×23 (test arrived and passed immediately — never red)

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 92 |
| `cycles_total` | 48 |
| `cycles_closed` | 22 |
| `test_first_rate` | 0.468 |
| `red_batch_size` | 1.0 |
| `red_batch_max` | 1 |
| `red_batch_unmeasurable` | 0 |
| `green_batch_size` | 21.5 |
| `refactor_events` | 20 |
| `skip_events` | 23 |
| `refactor_per_cycle` | 0.909 |
| `green_attempts` | 0.0 |
| `deviations` | 25 |
| `opens_red` | False |
| `ends_green` | True |
| `validation_tests` | 0 |
| `validation_red` | 0 |
| `tdd_after_cutoff` | 0 |
| `tdd_discipline` | 0.599 |
| `tdd_discipline_test_first` | 0.468 |
| `tdd_discipline_step` | 1.0 |
| `tdd_discipline_closure` | 0.458 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (22 of 48 closed with a Green)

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
 16. `31–33`  Red -> Green -> Refactor
 17. `34–34`  Skip  ← never closed
 18. `35–35`  Skip  ← never closed
 19. `36–38`  Red -> Green -> Refactor
 20. `39–39`  Skip  ← never closed
 21. `40–42`  Red -> Green -> Refactor
 22. `43–44`  Skip -> Refactor  ← never closed
 23. `45–47`  Both -> Refactor -> Refactor  ← never closed
 24. `48–50`  Red -> Green -> Refactor
 25. `51–53`  Red -> Green -> Refactor
 26. `54–55`  Red -> Green
 27. `56–57`  Red -> Green
 28. `58–60`  Red -> Green -> Refactor
 29. `61–61`  Skip  ← never closed
 30. `62–62`  Skip  ← never closed
 31. `63–63`  Skip  ← never closed
 32. `64–66`  Red -> Green -> Refactor
 33. `67–67`  Skip  ← never closed
 34. `68–70`  Red -> Green -> Refactor
 35. `71–71`  Skip  ← never closed
 36. `72–72`  Skip  ← never closed
 37. `73–73`  Skip  ← never closed
 38. `74–74`  Skip  ← never closed
 39. `75–77`  Red -> Green -> Refactor
 40. `78–80`  Red -> Green -> Refactor
 41. `81–81`  Skip  ← never closed
 42. `82–82`  Skip  ← never closed
 43. `83–85`  Red -> Green -> Refactor
 44. `86–86`  Skip  ← never closed
 45. `87–87`  Skip  ← never closed
 46. `88–89`  Red -> Green
 47. `90–90`  Skip  ← never closed
 48. `91–92`  Skip -> Verify  ← never closed

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Skip` | 23 | test arrived and passed immediately — never red |
| `Red` | 22 | a new failing test arrived |
| `Green` | 22 | implementation changed, suite went green |
| `Refactor` | 20 | implementation changed, suite stayed green |
| `Both` | 2 | test and implementation changed together — no verified red |
| `Verify` | 2 | nothing changed, suite re-run |
| `Start` | 1 | first invocation |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Start | pass | 0/0 | _(initial tree: 1 files)_ |
| 2 | Both | pass | 0/0 | `src/claim-office.spec.ts`, `src/cli.ts` |
| 3 | Verify | fail | 0/1 | — |
| 4 | Refactor | pass | 1/0 | `src/cli.ts` |
| 5 | Refactor | pass | 1/0 | `src/cli.ts`, `src/premium.ts` |
| 6 | Refactor | pass | 1/0 | `src/premium.ts` |
| 7 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 8 | Green | pass | 2/0 | `src/cli.ts`, `src/premium.ts` |
| 9 | Refactor | pass | 2/0 | `src/cli.ts`, `src/items.ts`, `src/premium.ts` |
| 10 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 11 | Green | pass | 3/0 | `src/items.ts` |
| 12 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 13 | Green | pass | 4/0 | `src/items.ts` |
| 14 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 15 | Green | pass | 5/0 | `src/items.ts` |
| 16 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 17 | Green | pass | 6/0 | `src/items.ts` |
| 18 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 19 | Green | pass | 7/0 | `src/items.ts` |
| 20 | Skip | pass | 8/0 | `src/claim-office.spec.ts` |
| 21 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 22 | Green | pass | 9/0 | `src/premium.ts` |
| 23 | Refactor | pass | 9/0 | `src/items.ts`, `src/premium.ts` |
| 24 | Skip | pass | 10/0 | `src/claim-office.spec.ts` |
| 25 | Skip | pass | 11/0 | `src/claim-office.spec.ts` |
| 26 | Skip | pass | 12/0 | `src/claim-office.spec.ts` |
| 27 | Skip | pass | 13/0 | `src/claim-office.spec.ts` |
| 28 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 29 | Green | pass | 14/0 | `src/premium.ts` |
| 30 | Refactor | pass | 14/0 | `src/premium.ts` |
| 31 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 32 | Green | pass | 15/0 | `src/premium.ts` |
| 33 | Refactor | pass | 15/0 | `src/premium.ts` |
| 34 | Skip | pass | 16/0 | `src/claim-office.spec.ts` |
| 35 | Skip | pass | 17/0 | `src/claim-office.spec.ts` |
| 36 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 37 | Green | pass | 18/0 | `src/cli.ts`, `src/premium.ts` |
| 38 | Refactor | pass | 18/0 | `src/premium.ts` |
| 39 | Skip | pass | 19/0 | `src/claim-office.spec.ts` |
| 40 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 41 | Green | pass | 20/0 | `src/cli.ts`, `src/premium.ts` |
| 42 | Refactor | pass | 20/0 | `src/cli.ts`, `src/office.ts` |
| 43 | Skip | pass | 21/0 | `src/claim-office.spec.ts` |
| 44 | Refactor | pass | 21/0 | `src/premium.ts` |
| 45 | Both | fail | 0/1 | `src/claim-office.spec.ts`, `src/office.ts` |
| 46 | Refactor | pass | 22/0 | `src/items.ts`, `src/office.ts` |
| 47 | Refactor | pass | 22/0 | `src/claims.ts`, `src/office.ts` |
| 48 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 49 | Green | pass | 23/0 | `src/items.ts` |
| 50 | Refactor | pass | 23/0 | `src/claims.ts`, `src/office.ts`, `src/policies.ts` |
| 51 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 52 | Green | pass | 24/0 | `src/claims.ts`, `src/items.ts` |
| 53 | Refactor | pass | 24/0 | `src/claims.ts`, `src/policies.ts` |
| 54 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 55 | Green | pass | 25/0 | `src/items.ts` |
| 56 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 57 | Green | pass | 26/0 | `src/items.ts` |
| 58 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 59 | Green | pass | 27/0 | `src/claims.ts` |
| 60 | Refactor | pass | 27/0 | `src/claims.ts` |
| 61 | Skip | pass | 28/0 | `src/claim-office.spec.ts` |
| 62 | Skip | pass | 29/0 | `src/claim-office.spec.ts` |
| 63 | Skip | pass | 30/0 | `src/claim-office.spec.ts` |
| 64 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 65 | Green | pass | 31/0 | `src/items.ts` |
| 66 | Refactor | pass | 31/0 | `src/items.ts`, `src/policies.ts` |
| 67 | Skip | pass | 32/0 | `src/claim-office.spec.ts` |
| 68 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 69 | Green | pass | 33/0 | `src/claims.ts` |
| 70 | Refactor | pass | 33/0 | `src/claims.ts` |
| 71 | Skip | pass | 34/0 | `src/claim-office.spec.ts` |
| 72 | Skip | pass | 35/0 | `src/claim-office.spec.ts` |
| 73 | Skip | pass | 36/0 | `src/claim-office.spec.ts` |
| 74 | Skip | pass | 37/0 | `src/claim-office.spec.ts` |
| 75 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 76 | Green | pass | 38/0 | `src/claims.ts` |
| 77 | Refactor | pass | 38/0 | `src/claims.ts` |
| 78 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 79 | Green | pass | 39/0 | `src/items.ts`, `src/policies.ts` |
| 80 | Refactor | pass | 39/0 | `src/cli.ts` |
| 81 | Skip | pass | 40/0 | `src/claim-office.spec.ts` |
| 82 | Skip | pass | 41/0 | `src/claim-office.spec.ts` |
| 83 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 84 | Green | pass | 42/0 | `src/claims.ts` |
| 85 | Refactor | pass | 42/0 | `src/claims.ts` |
| 86 | Skip | pass | 43/0 | `src/claim-office.spec.ts` |
| 87 | Skip | pass | 44/0 | `src/claim-office.spec.ts` |
| 88 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 89 | Green | pass | 45/0 | `src/claims.ts` |
| 90 | Skip | pass | 45/0 | `src/claim-office.spec.ts` |
| 91 | Skip | pass | 46/0 | `src/claim-office.spec.ts` |
| 92 | Verify | pass | 46/0 | — |

Final suite state: **pass**.

