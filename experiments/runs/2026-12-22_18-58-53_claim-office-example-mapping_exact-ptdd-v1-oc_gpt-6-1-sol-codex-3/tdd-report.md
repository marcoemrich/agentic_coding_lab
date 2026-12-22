# TDD phase chain — 2026-12-22_18-58-53_claim-office-example-mapping_exact-ptdd-v1-oc_gpt-6-1-sol-codex-3

**89 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Start -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Red -> Green -> Red -> Green -> Red -> Green -> Red -> Green -> Skip -> Red -> Green -> Refactor -> Skip -> Skip -> Skip -> Red -> Green -> Red -> Green -> Refactor -> Skip -> Red -> Green -> Skip -> Skip -> Skip -> Red -> Green -> Skip -> Red -> Green -> Refactor -> Skip -> Red -> Green -> Refactor -> Red -> Green -> Red -> Green -> Red -> Green -> Red -> Green -> Red -> Green -> Red -> Green -> Refactor -> Skip -> Red -> Green -> Refactor -> Skip -> Skip -> Skip -> Skip -> Refactor -> Skip -> Skip -> Skip -> Skip -> Red -> Green -> Skip -> Skip -> Skip -> Red -> Green -> Refactor -> Skip -> Refactor -> Skip -> Red -> Green -> Red -> Green -> Refactor -> Skip -> Verify
```

Deviations present: `Skip` ×25 (test arrived and passed immediately — never red)

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 89 |
| `cycles_total` | 51 |
| `cycles_closed` | 25 |
| `test_first_rate` | 0.5 |
| `red_batch_size` | 1.0 |
| `red_batch_max` | 1 |
| `red_batch_unmeasurable` | 0 |
| `green_batch_size` | 22.0 |
| `refactor_events` | 12 |
| `skip_events` | 25 |
| `refactor_per_cycle` | 0.48 |
| `green_attempts` | 0.0 |
| `deviations` | 25 |
| `opens_red` | False |
| `ends_green` | True |
| `validation_tests` | 0 |
| `validation_red` | 0 |
| `tdd_after_cutoff` | 0 |
| `tdd_discipline` | 0.626 |
| `tdd_discipline_test_first` | 0.5 |
| `tdd_discipline_step` | 1.0 |
| `tdd_discipline_closure` | 0.49 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (25 of 51 closed with a Green)

  1. `1–1`  Start  ← never closed
  2. `2–4`  Red -> Green -> Refactor
  3. `5–7`  Red -> Green -> Refactor
  4. `8–9`  Red -> Green
  5. `10–11`  Red -> Green
  6. `12–13`  Red -> Green
  7. `14–15`  Red -> Green
  8. `16–17`  Red -> Green
  9. `18–18`  Skip  ← never closed
 10. `19–21`  Red -> Green -> Refactor
 11. `22–22`  Skip  ← never closed
 12. `23–23`  Skip  ← never closed
 13. `24–24`  Skip  ← never closed
 14. `25–26`  Red -> Green
 15. `27–29`  Red -> Green -> Refactor
 16. `30–30`  Skip  ← never closed
 17. `31–32`  Red -> Green
 18. `33–33`  Skip  ← never closed
 19. `34–34`  Skip  ← never closed
 20. `35–35`  Skip  ← never closed
 21. `36–37`  Red -> Green
 22. `38–38`  Skip  ← never closed
 23. `39–41`  Red -> Green -> Refactor
 24. `42–42`  Skip  ← never closed
 25. `43–45`  Red -> Green -> Refactor
 26. `46–47`  Red -> Green
 27. `48–49`  Red -> Green
 28. `50–51`  Red -> Green
 29. `52–53`  Red -> Green
 30. `54–55`  Red -> Green
 31. `56–58`  Red -> Green -> Refactor
 32. `59–59`  Skip  ← never closed
 33. `60–62`  Red -> Green -> Refactor
 34. `63–63`  Skip  ← never closed
 35. `64–64`  Skip  ← never closed
 36. `65–65`  Skip  ← never closed
 37. `66–67`  Skip -> Refactor  ← never closed
 38. `68–68`  Skip  ← never closed
 39. `69–69`  Skip  ← never closed
 40. `70–70`  Skip  ← never closed
 41. `71–71`  Skip  ← never closed
 42. `72–73`  Red -> Green
 43. `74–74`  Skip  ← never closed
 44. `75–75`  Skip  ← never closed
 45. `76–76`  Skip  ← never closed
 46. `77–79`  Red -> Green -> Refactor
 47. `80–81`  Skip -> Refactor  ← never closed
 48. `82–82`  Skip  ← never closed
 49. `83–84`  Red -> Green
 50. `85–87`  Red -> Green -> Refactor
 51. `88–89`  Skip -> Verify  ← never closed

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Red` | 25 | a new failing test arrived |
| `Green` | 25 | implementation changed, suite went green |
| `Skip` | 25 | test arrived and passed immediately — never red |
| `Refactor` | 12 | implementation changed, suite stayed green |
| `Start` | 1 | first invocation |
| `Verify` | 1 | nothing changed, suite re-run |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Start | pass | 0/0 | _(initial tree: 1 files)_ |
| 2 | Red | fail | 0/1 | `src/office.spec.ts` |
| 3 | Green | pass | 1/0 | `src/cli.ts` |
| 4 | Refactor | pass | 1/0 | `src/cli.ts`, `src/office.ts` |
| 5 | Red | fail | 0/1 | `src/office.spec.ts` |
| 6 | Green | pass | 2/0 | `src/cli.ts`, `src/office.ts` |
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
| 18 | Skip | pass | 8/0 | `src/office.spec.ts` |
| 19 | Red | fail | 0/1 | `src/office.spec.ts` |
| 20 | Green | pass | 9/0 | `src/office.ts` |
| 21 | Refactor | pass | 9/0 | `src/office.ts` |
| 22 | Skip | pass | 10/0 | `src/office.spec.ts` |
| 23 | Skip | pass | 11/0 | `src/office.spec.ts` |
| 24 | Skip | pass | 12/0 | `src/office.spec.ts` |
| 25 | Red | fail | 0/1 | `src/office.spec.ts` |
| 26 | Green | pass | 13/0 | `src/office.ts` |
| 27 | Red | fail | 0/1 | `src/office.spec.ts` |
| 28 | Green | pass | 14/0 | `src/office.ts` |
| 29 | Refactor | pass | 14/0 | `src/office.ts` |
| 30 | Skip | pass | 15/0 | `src/office.spec.ts` |
| 31 | Red | fail | 0/1 | `src/office.spec.ts` |
| 32 | Green | pass | 16/0 | `src/office.ts` |
| 33 | Skip | pass | 17/0 | `src/office.spec.ts` |
| 34 | Skip | pass | 18/0 | `src/office.spec.ts` |
| 35 | Skip | pass | 19/0 | `src/office.spec.ts` |
| 36 | Red | fail | 0/1 | `src/office.spec.ts` |
| 37 | Green | pass | 20/0 | `src/cli.ts`, `src/office.ts` |
| 38 | Skip | pass | 21/0 | `src/office.spec.ts` |
| 39 | Red | fail | 0/1 | `src/office.spec.ts` |
| 40 | Green | pass | 22/0 | `src/cli.ts`, `src/office.ts` |
| 41 | Refactor | pass | 22/0 | `src/cli.ts`, `src/scenario.ts` |
| 42 | Skip | pass | 23/0 | `src/office.spec.ts` |
| 43 | Red | fail | 0/1 | `src/office.spec.ts` |
| 44 | Green | pass | 24/0 | `src/policy.ts`, `src/scenario.ts` |
| 45 | Refactor | pass | 24/0 | `src/policy.ts` |
| 46 | Red | fail | 0/1 | `src/office.spec.ts` |
| 47 | Green | pass | 25/0 | `src/policy.ts` |
| 48 | Red | fail | 0/1 | `src/office.spec.ts` |
| 49 | Green | pass | 26/0 | `src/policy.ts` |
| 50 | Red | fail | 0/1 | `src/office.spec.ts` |
| 51 | Green | pass | 27/0 | `src/policy.ts` |
| 52 | Red | fail | 0/1 | `src/office.spec.ts` |
| 53 | Green | pass | 28/0 | `src/policy.ts` |
| 54 | Red | fail | 0/1 | `src/office.spec.ts` |
| 55 | Green | pass | 29/0 | `src/policy.ts` |
| 56 | Red | fail | 0/1 | `src/office.spec.ts` |
| 57 | Green | pass | 30/0 | `src/policy.ts`, `src/scenario.ts` |
| 58 | Refactor | pass | 30/0 | `src/policy.ts` |
| 59 | Skip | pass | 31/0 | `src/office.spec.ts` |
| 60 | Red | fail | 0/1 | `src/office.spec.ts` |
| 61 | Green | pass | 32/0 | `src/policy.ts` |
| 62 | Refactor | pass | 32/0 | `src/policy.ts` |
| 63 | Skip | pass | 33/0 | `src/office.spec.ts` |
| 64 | Skip | pass | 34/0 | `src/office.spec.ts` |
| 65 | Skip | pass | 35/0 | `src/office.spec.ts` |
| 66 | Skip | pass | 36/0 | `src/office.spec.ts` |
| 67 | Refactor | pass | 36/0 | `src/policy.ts` |
| 68 | Skip | pass | 37/0 | `src/office.spec.ts` |
| 69 | Skip | pass | 38/0 | `src/office.spec.ts` |
| 70 | Skip | pass | 39/0 | `src/office.spec.ts` |
| 71 | Skip | pass | 40/0 | `src/office.spec.ts` |
| 72 | Red | fail | 0/1 | `src/office.spec.ts` |
| 73 | Green | pass | 41/0 | `src/policy.ts` |
| 74 | Skip | pass | 42/0 | `src/office.spec.ts` |
| 75 | Skip | pass | 43/0 | `src/office.spec.ts` |
| 76 | Skip | pass | 44/0 | `src/office.spec.ts` |
| 77 | Red | fail | 0/1 | `src/office.spec.ts` |
| 78 | Green | pass | 45/0 | `src/office.ts` |
| 79 | Refactor | pass | 45/0 | `src/cli.ts` |
| 80 | Skip | pass | 46/0 | `src/office.spec.ts` |
| 81 | Refactor | pass | 46/0 | `src/policy.ts` |
| 82 | Skip | pass | 47/0 | `src/office.spec.ts` |
| 83 | Red | fail | 0/1 | `src/office.spec.ts` |
| 84 | Green | pass | 48/0 | `src/policy.ts` |
| 85 | Red | fail | 0/1 | `src/office.spec.ts` |
| 86 | Green | pass | 49/0 | `src/policy.ts` |
| 87 | Refactor | pass | 49/0 | `src/policy.ts` |
| 88 | Skip | pass | 49/0 | `src/office.spec.ts` |
| 89 | Verify | pass | 49/0 | — |

Final suite state: **pass**.

