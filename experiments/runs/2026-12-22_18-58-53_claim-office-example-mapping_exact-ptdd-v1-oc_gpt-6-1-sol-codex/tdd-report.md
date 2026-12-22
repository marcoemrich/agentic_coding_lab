# TDD phase chain — 2026-12-22_18-58-53_claim-office-example-mapping_exact-ptdd-v1-oc_gpt-6-1-sol-codex

**72 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Start -> Both -> Refactor -> Both -> Refactor -> Red -> Green -> Red -> Green -> Refactor -> Skip -> Red -> Green -> Red -> Green -> Refactor -> Red -> Green -> Skip -> Red -> Green -> Refactor -> Red -> Green -> Skip -> Skip -> Skip -> Red -> Green -> Both -> Refactor -> Refactor -> Red -> Green -> Red -> Green -> Skip -> Red -> Green -> Refactor -> Skip -> Red -> Green -> Red -> Green -> Skip -> Skip -> Skip -> Skip -> Skip -> Red -> Green -> Both -> Refactor -> Red -> Green -> Refactor -> Both -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Skip -> Red -> Green -> Refactor -> Skip -> Refactor -> Skip -> Verify
```

Deviations present: `Both` ×5 (test and implementation changed together — no verified red), `Skip` ×15 (test arrived and passed immediately — never red)

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 72 |
| `cycles_total` | 39 |
| `cycles_closed` | 18 |
| `test_first_rate` | 0.474 |
| `red_batch_size` | 1.0 |
| `red_batch_max` | 1 |
| `red_batch_unmeasurable` | 0 |
| `green_batch_size` | 1.0 |
| `refactor_events` | 14 |
| `skip_events` | 15 |
| `refactor_per_cycle` | 0.778 |
| `green_attempts` | 0.0 |
| `deviations` | 20 |
| `opens_red` | False |
| `ends_green` | True |
| `validation_tests` | 0 |
| `validation_red` | 0 |
| `tdd_after_cutoff` | 0 |
| `tdd_discipline` | 0.602 |
| `tdd_discipline_test_first` | 0.474 |
| `tdd_discipline_step` | 1.0 |
| `tdd_discipline_closure` | 0.462 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (18 of 39 closed with a Green)

  1. `1–1`  Start  ← never closed
  2. `2–3`  Both -> Refactor  ← never closed
  3. `4–5`  Both -> Refactor  ← never closed
  4. `6–7`  Red -> Green
  5. `8–10`  Red -> Green -> Refactor
  6. `11–11`  Skip  ← never closed
  7. `12–13`  Red -> Green
  8. `14–16`  Red -> Green -> Refactor
  9. `17–18`  Red -> Green
 10. `19–19`  Skip  ← never closed
 11. `20–22`  Red -> Green -> Refactor
 12. `23–24`  Red -> Green
 13. `25–25`  Skip  ← never closed
 14. `26–26`  Skip  ← never closed
 15. `27–27`  Skip  ← never closed
 16. `28–29`  Red -> Green
 17. `30–32`  Both -> Refactor -> Refactor  ← never closed
 18. `33–34`  Red -> Green
 19. `35–36`  Red -> Green
 20. `37–37`  Skip  ← never closed
 21. `38–40`  Red -> Green -> Refactor
 22. `41–41`  Skip  ← never closed
 23. `42–43`  Red -> Green
 24. `44–45`  Red -> Green
 25. `46–46`  Skip  ← never closed
 26. `47–47`  Skip  ← never closed
 27. `48–48`  Skip  ← never closed
 28. `49–49`  Skip  ← never closed
 29. `50–50`  Skip  ← never closed
 30. `51–52`  Red -> Green
 31. `53–54`  Both -> Refactor  ← never closed
 32. `55–57`  Red -> Green -> Refactor
 33. `58–59`  Both -> Refactor  ← never closed
 34. `60–62`  Red -> Green -> Refactor
 35. `63–64`  Red -> Green
 36. `65–65`  Skip  ← never closed
 37. `66–68`  Red -> Green -> Refactor
 38. `69–70`  Skip -> Refactor  ← never closed
 39. `71–72`  Skip -> Verify  ← never closed

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Red` | 18 | a new failing test arrived |
| `Green` | 18 | implementation changed, suite went green |
| `Skip` | 15 | test arrived and passed immediately — never red |
| `Refactor` | 14 | implementation changed, suite stayed green |
| `Both` | 5 | test and implementation changed together — no verified red |
| `Start` | 1 | first invocation |
| `Verify` | 1 | nothing changed, suite re-run |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Start | pass | 0/0 | _(initial tree: 1 files)_ |
| 2 | Both | fail | 0/1 | `src/office.spec.ts`, `src/office.ts` |
| 3 | Refactor | pass | 1/0 | `src/office.ts` |
| 4 | Both | fail | 1/1 | `src/office.spec.ts`, `src/office.ts` |
| 5 | Refactor | pass | 2/0 | `src/office.ts` |
| 6 | Red | fail | 2/1 | `src/office.spec.ts` |
| 7 | Green | pass | 3/0 | `src/office.ts` |
| 8 | Red | fail | 3/1 | `src/office.spec.ts` |
| 9 | Green | pass | 4/0 | `src/office.ts` |
| 10 | Refactor | pass | 4/0 | `src/office.ts` |
| 11 | Skip | pass | 5/0 | `src/office.spec.ts` |
| 12 | Red | fail | 5/1 | `src/office.spec.ts` |
| 13 | Green | pass | 6/0 | `src/office.ts` |
| 14 | Red | fail | 6/1 | `src/office.spec.ts` |
| 15 | Green | pass | 7/0 | `src/office.ts` |
| 16 | Refactor | pass | 7/0 | `src/office.ts` |
| 17 | Red | fail | 7/1 | `src/office.spec.ts` |
| 18 | Green | pass | 8/0 | `src/office.ts` |
| 19 | Skip | pass | 9/0 | `src/office.spec.ts` |
| 20 | Red | fail | 9/1 | `src/office.spec.ts` |
| 21 | Green | pass | 10/0 | `src/office.ts` |
| 22 | Refactor | pass | 10/0 | `src/office.ts` |
| 23 | Red | fail | 10/1 | `src/office.spec.ts` |
| 24 | Green | pass | 11/0 | `src/office.ts` |
| 25 | Skip | pass | 12/0 | `src/office.spec.ts` |
| 26 | Skip | pass | 13/0 | `src/office.spec.ts` |
| 27 | Skip | pass | 14/0 | `src/office.spec.ts` |
| 28 | Red | fail | 14/1 | `src/office.spec.ts` |
| 29 | Green | pass | 15/0 | `src/office.ts` |
| 30 | Both | fail | 15/1 | `src/office.spec.ts`, `src/office.ts` |
| 31 | Refactor | pass | 16/0 | `src/office.ts` |
| 32 | Refactor | pass | 16/0 | `src/office.ts` |
| 33 | Red | fail | 16/1 | `src/office.spec.ts` |
| 34 | Green | pass | 17/0 | `src/office.ts` |
| 35 | Red | fail | 17/1 | `src/office.spec.ts` |
| 36 | Green | pass | 18/0 | `src/office.ts` |
| 37 | Skip | pass | 19/0 | `src/office.spec.ts` |
| 38 | Red | fail | 19/1 | `src/office.spec.ts` |
| 39 | Green | pass | 20/0 | `src/office.ts` |
| 40 | Refactor | pass | 20/0 | `src/office.ts` |
| 41 | Skip | pass | 21/0 | `src/office.spec.ts` |
| 42 | Red | fail | 21/1 | `src/office.spec.ts` |
| 43 | Green | pass | 22/0 | `src/office.ts` |
| 44 | Red | fail | 22/1 | `src/office.spec.ts` |
| 45 | Green | pass | 23/0 | `src/office.ts` |
| 46 | Skip | pass | 24/0 | `src/office.spec.ts` |
| 47 | Skip | pass | 25/0 | `src/office.spec.ts` |
| 48 | Skip | pass | 26/0 | `src/office.spec.ts` |
| 49 | Skip | pass | 27/0 | `src/office.spec.ts` |
| 50 | Skip | pass | 28/0 | `src/office.spec.ts` |
| 51 | Red | fail | 28/1 | `src/office.spec.ts` |
| 52 | Green | pass | 29/0 | `src/office.ts` |
| 53 | Both | fail | 29/1 | `src/office.spec.ts`, `src/office.ts` |
| 54 | Refactor | pass | 30/0 | `src/office.ts` |
| 55 | Red | fail | 30/1 | `src/office.spec.ts` |
| 56 | Green | pass | 31/0 | `src/office.ts` |
| 57 | Refactor | pass | 31/0 | `src/office.ts` |
| 58 | Both | fail | 31/1 | `src/cli.ts`, `src/office.spec.ts` |
| 59 | Refactor | pass | 32/0 | `src/cli.ts` |
| 60 | Red | fail | 32/1 | `src/office.spec.ts` |
| 61 | Green | pass | 33/0 | `src/office.ts` |
| 62 | Refactor | pass | 33/0 | `src/cli.ts` |
| 63 | Red | fail | 33/1 | `src/office.spec.ts` |
| 64 | Green | pass | 34/0 | `src/office.ts` |
| 65 | Skip | pass | 35/0 | `src/office.spec.ts` |
| 66 | Red | fail | 35/1 | `src/office.spec.ts` |
| 67 | Green | pass | 36/0 | `src/office.ts` |
| 68 | Refactor | pass | 36/0 | `src/office.ts` |
| 69 | Skip | pass | 37/0 | `src/office.spec.ts` |
| 70 | Refactor | pass | 37/0 | `src/office.ts` |
| 71 | Skip | pass | 1/0 | `src/office.spec.ts` |
| 72 | Verify | pass | 37/0 | — |

Final suite state: **pass**.

