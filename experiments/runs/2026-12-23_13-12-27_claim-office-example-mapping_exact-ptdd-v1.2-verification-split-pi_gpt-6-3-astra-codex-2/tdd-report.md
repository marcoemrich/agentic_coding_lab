# TDD phase chain — 2026-12-23_13-12-27_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-pi_gpt-6-3-astra-codex-2

**97 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Start -> Both -> Refactor -> Refactor -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Verify -> Red -> Green -> Verify -> Red -> Green -> Verify -> Red -> Green -> Verify -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Both -> Refactor -> Refactor -> Skip -> Both -> Refactor -> Refactor -> Red -> Green -> Verify -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Verify -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated
```

Deviations present: `Both` ×3 (test and implementation changed together — no verified red), `Skip` ×1 (test arrived and passed immediately — never red)

Validation part begins at invocation 79. The cycle metrics and `tdd_discipline` read only the invocations before it; the cycle list below shows the whole run.

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 97 |
| `cycles_total` | 27 |
| `cycles_closed` | 22 |
| `test_first_rate` | 0.846 |
| `red_batch_size` | 1.0 |
| `red_batch_max` | 1 |
| `red_batch_unmeasurable` | 0 |
| `green_batch_size` | 1.0 |
| `refactor_events` | 23 |
| `skip_events` | 1 |
| `refactor_per_cycle` | 1.045 |
| `green_attempts` | 0.0 |
| `deviations` | 4 |
| `opens_red` | False |
| `ends_green` | True |
| `validation_tests` | 19 |
| `validation_red` | 0 |
| `tdd_after_cutoff` | 0 |
| `tdd_discipline` | 0.883 |
| `tdd_discipline_test_first` | 0.846 |
| `tdd_discipline_step` | 1.0 |
| `tdd_discipline_closure` | 0.815 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (22 of 27 closed with a Green)

  1. `1–1`  Start  ← never closed
  2. `2–5`  Both -> Refactor -> Refactor -> Refactor  ← never closed
  3. `6–8`  Red -> Green -> Refactor
  4. `9–11`  Red -> Green -> Verify
  5. `12–14`  Red -> Green -> Verify
  6. `15–17`  Red -> Green -> Verify
  7. `18–20`  Red -> Green -> Verify
  8. `21–23`  Red -> Green -> Refactor
  9. `24–26`  Red -> Green -> Refactor
 10. `27–29`  Red -> Green -> Refactor
 11. `30–32`  Red -> Green -> Refactor
 12. `33–35`  Red -> Green -> Refactor
 13. `36–38`  Red -> Green -> Refactor
 14. `39–41`  Both -> Refactor -> Refactor  ← never closed
 15. `42–42`  Skip  ← never closed
 16. `43–45`  Both -> Refactor -> Refactor  ← never closed
 17. `46–48`  Red -> Green -> Verify
 18. `49–51`  Red -> Green -> Refactor
 19. `52–54`  Red -> Green -> Refactor
 20. `55–57`  Red -> Green -> Refactor
 21. `58–60`  Red -> Green -> Refactor
 22. `61–63`  Red -> Green -> Verify
 23. `64–66`  Red -> Green -> Refactor
 24. `67–69`  Red -> Green -> Refactor
 25. `70–72`  Red -> Green -> Refactor
 26. `73–75`  Red -> Green -> Refactor
 27. `76–97`  Red -> Green -> Refactor -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Refactor` | 23 | implementation changed, suite stayed green |
| `Red` | 22 | a new failing test arrived |
| `Green` | 22 | implementation changed, suite went green |
| `Validated` | 19 | validation test arrived and passed, as planned |
| `Verify` | 6 | nothing changed, suite re-run |
| `Both` | 3 | test and implementation changed together — no verified red |
| `Start` | 1 | first invocation |
| `Skip` | 1 | test arrived and passed immediately — never red |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Start | pass | 0/0 | _(initial tree: 1 files)_ |
| 2 | Both | fail | 0/1 | `src/office.spec.ts`, `src/office.ts` |
| 3 | Refactor | pass | 1/0 | `src/office.ts` |
| 4 | Refactor | pass | 1/0 | `src/office.ts` |
| 5 | Refactor | pass | 1/0 | `src/office.ts` |
| 6 | Red | fail | 0/1 | `src/office.spec.ts` |
| 7 | Green | pass | 1/0 | `src/office.ts` |
| 8 | Refactor | pass | 2/0 | `src/office.ts` |
| 9 | Red | fail | 0/1 | `src/office.spec.ts` |
| 10 | Green | pass | 1/0 | `src/office.ts` |
| 11 | Verify | pass | 3/0 | — |
| 12 | Red | fail | 0/1 | `src/office.spec.ts` |
| 13 | Green | pass | 1/0 | `src/office.ts` |
| 14 | Verify | pass | 4/0 | — |
| 15 | Red | fail | 0/1 | `src/office.spec.ts` |
| 16 | Green | pass | 1/0 | `src/office.ts` |
| 17 | Verify | pass | 5/0 | — |
| 18 | Red | fail | 0/1 | `src/office.spec.ts` |
| 19 | Green | pass | 1/0 | `src/office.ts` |
| 20 | Verify | pass | 6/0 | — |
| 21 | Red | fail | 0/1 | `src/office.spec.ts` |
| 22 | Green | pass | 1/0 | `src/office.ts` |
| 23 | Refactor | pass | 7/0 | `src/office.ts` |
| 24 | Red | fail | 0/1 | `src/office.spec.ts` |
| 25 | Green | pass | 1/0 | `src/office.ts` |
| 26 | Refactor | pass | 8/0 | `src/office.ts` |
| 27 | Red | fail | 0/1 | `src/office.spec.ts` |
| 28 | Green | pass | 1/0 | `src/office.ts` |
| 29 | Refactor | pass | 9/0 | `src/office.ts` |
| 30 | Red | fail | 0/1 | `src/office.spec.ts` |
| 31 | Green | pass | 1/0 | `src/office.ts` |
| 32 | Refactor | pass | 10/0 | `src/office.ts` |
| 33 | Red | fail | 0/1 | `src/office.spec.ts` |
| 34 | Green | pass | 1/0 | `src/office.ts` |
| 35 | Refactor | pass | 11/0 | `src/office.ts` |
| 36 | Red | fail | 0/1 | `src/office.spec.ts` |
| 37 | Green | pass | 1/0 | `src/office.ts` |
| 38 | Refactor | pass | 12/0 | `src/office.ts` |
| 39 | Both | fail | 0/1 | `src/office.spec.ts`, `src/office.ts` |
| 40 | Refactor | pass | 1/0 | `src/office.ts` |
| 41 | Refactor | pass | 13/0 | `src/office.ts` |
| 42 | Skip | pass | 13/0 | `src/office.spec.ts` |
| 43 | Both | fail | 0/1 | `src/cli.ts`, `src/office.spec.ts` |
| 44 | Refactor | pass | 1/0 | `src/office.ts` |
| 45 | Refactor | pass | 14/0 | `src/catalogue.ts`, `src/office.ts` |
| 46 | Red | fail | 0/1 | `src/office.spec.ts` |
| 47 | Green | pass | 1/0 | `src/catalogue.ts` |
| 48 | Verify | pass | 15/0 | — |
| 49 | Red | fail | 0/1 | `src/office.spec.ts` |
| 50 | Green | pass | 1/0 | `src/catalogue.ts` |
| 51 | Refactor | pass | 16/0 | `src/catalogue.ts`, `src/office.ts` |
| 52 | Red | fail | 0/1 | `src/office.spec.ts` |
| 53 | Green | pass | 1/0 | `src/office.ts` |
| 54 | Refactor | pass | 17/0 | `src/catalogue.ts`, `src/office.ts` |
| 55 | Red | fail | 0/1 | `src/office.spec.ts` |
| 56 | Green | pass | 1/0 | `src/office.ts` |
| 57 | Refactor | pass | 18/0 | `src/office.ts` |
| 58 | Red | fail | 0/1 | `src/office.spec.ts` |
| 59 | Green | pass | 1/0 | `src/office.ts` |
| 60 | Refactor | pass | 19/0 | `src/office.ts` |
| 61 | Red | fail | 0/1 | `src/office.spec.ts` |
| 62 | Green | pass | 1/0 | `src/office.ts` |
| 63 | Verify | pass | 20/0 | — |
| 64 | Red | fail | 0/1 | `src/office.spec.ts` |
| 65 | Green | pass | 1/0 | `src/office.ts` |
| 66 | Refactor | pass | 21/0 | `src/office.ts` |
| 67 | Red | fail | 0/1 | `src/office.spec.ts` |
| 68 | Green | pass | 1/0 | `src/office.ts` |
| 69 | Refactor | pass | 22/0 | `src/catalogue.ts`, `src/office.ts` |
| 70 | Red | fail | 0/1 | `src/office.spec.ts` |
| 71 | Green | pass | 1/0 | `src/office.ts` |
| 72 | Refactor | pass | 23/0 | `src/office.ts` |
| 73 | Red | fail | 0/1 | `src/office.spec.ts` |
| 74 | Green | pass | 1/0 | `src/office.ts` |
| 75 | Refactor | pass | 24/0 | `src/office.ts` |
| 76 | Red | fail | 0/1 | `src/office.spec.ts` |
| 77 | Green | pass | 1/0 | `src/office.ts` |
| 78 | Refactor | pass | 25/0 | `src/cli.ts` |
| 79 | Validated | pass | 26/0 | `src/office.spec.ts` |
| 80 | Validated | pass | 27/0 | `src/office.spec.ts` |
| 81 | Validated | pass | 28/0 | `src/office.spec.ts` |
| 82 | Validated | pass | 29/0 | `src/office.spec.ts` |
| 83 | Validated | pass | 30/0 | `src/office.spec.ts` |
| 84 | Validated | pass | 31/0 | `src/office.spec.ts` |
| 85 | Validated | pass | 32/0 | `src/office.spec.ts` |
| 86 | Validated | pass | 33/0 | `src/office.spec.ts` |
| 87 | Validated | pass | 34/0 | `src/office.spec.ts` |
| 88 | Validated | pass | 35/0 | `src/office.spec.ts` |
| 89 | Validated | pass | 36/0 | `src/office.spec.ts` |
| 90 | Validated | pass | 37/0 | `src/office.spec.ts` |
| 91 | Validated | pass | 38/0 | `src/office.spec.ts` |
| 92 | Validated | pass | 39/0 | `src/office.spec.ts` |
| 93 | Validated | pass | 40/0 | `src/office.spec.ts` |
| 94 | Validated | pass | 41/0 | `src/office.spec.ts` |
| 95 | Validated | pass | 42/0 | `src/office.spec.ts` |
| 96 | Validated | pass | 43/0 | `src/office.spec.ts` |
| 97 | Validated | pass | 44/0 | `src/office.spec.ts` |

Final suite state: **pass**.

