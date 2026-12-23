# TDD phase chain — 2026-12-23_14-08-24_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-pi_gpt-6-2-sol-codex

**101 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Start -> Refactor -> Red -> Green -> Refactor -> Both -> Refactor -> Verify -> Refactor -> Refactor -> Red -> Green -> Verify -> Red -> Green -> Verify -> Red -> Green -> Verify -> Red -> Green -> Verify -> Red -> Green -> Verify -> Red -> Green -> Verify -> Red -> Green -> Refactor -> Red -> Green -> Verify -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Both -> Refactor -> Refactor -> Red -> Green -> Verify -> Red -> Green -> Verify -> Red -> Green -> Refactor -> Red -> Green -> Verify -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Verify -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Refactor
```

Deviations present: `Both` ×2 (test and implementation changed together — no verified red)

Validation part begins at invocation 76. The cycle metrics and `tdd_discipline` read only the invocations before it; the cycle list below shows the whole run.

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 101 |
| `cycles_total` | 24 |
| `cycles_closed` | 21 |
| `test_first_rate` | 0.913 |
| `red_batch_size` | 1.0 |
| `red_batch_max` | 1 |
| `red_batch_unmeasurable` | 0 |
| `green_batch_size` | 1.0 |
| `refactor_events` | 17 |
| `skip_events` | 0 |
| `refactor_per_cycle` | 0.762 |
| `green_attempts` | 0.0 |
| `deviations` | 2 |
| `opens_red` | False |
| `ends_green` | True |
| `validation_tests` | 25 |
| `validation_red` | 0 |
| `tdd_after_cutoff` | 0 |
| `tdd_discipline` | 0.928 |
| `tdd_discipline_test_first` | 0.913 |
| `tdd_discipline_step` | 1.0 |
| `tdd_discipline_closure` | 0.875 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (21 of 24 closed with a Green)

  1. `1–2`  Start -> Refactor  ← never closed
  2. `3–5`  Red -> Green -> Refactor
  3. `6–11`  Both -> Refactor -> Verify -> Verify -> Refactor -> Refactor  ← never closed
  4. `12–14`  Red -> Green -> Verify
  5. `15–17`  Red -> Green -> Verify
  6. `18–21`  Red -> Green -> Verify -> Verify
  7. `22–24`  Red -> Green -> Verify
  8. `25–27`  Red -> Green -> Verify
  9. `28–30`  Red -> Green -> Verify
 10. `31–33`  Red -> Green -> Refactor
 11. `34–36`  Red -> Green -> Verify
 12. `37–39`  Red -> Green -> Refactor
 13. `40–42`  Red -> Green -> Refactor
 14. `43–45`  Red -> Green -> Refactor
 15. `46–48`  Both -> Refactor -> Refactor  ← never closed
 16. `49–51`  Red -> Green -> Verify
 17. `52–54`  Red -> Green -> Verify
 18. `55–57`  Red -> Green -> Refactor
 19. `58–60`  Red -> Green -> Verify
 20. `61–63`  Red -> Green -> Refactor
 21. `64–66`  Red -> Green -> Refactor
 22. `67–69`  Red -> Green -> Refactor
 23. `70–72`  Red -> Green -> Refactor
 24. `73–101`  Red -> Green -> Verify -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Refactor

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Validated` | 25 | validation test arrived and passed, as planned |
| `Red` | 21 | a new failing test arrived |
| `Green` | 21 | implementation changed, suite went green |
| `Refactor` | 17 | implementation changed, suite stayed green |
| `Verify` | 14 | nothing changed, suite re-run |
| `Both` | 2 | test and implementation changed together — no verified red |
| `Start` | 1 | first invocation |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Start | pass | 0/0 | _(initial tree: 1 files)_ |
| 2 | Refactor | pass | 0/0 | `src/cli.ts` |
| 3 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 4 | Green | pass | 1/0 | `src/cli.ts` |
| 5 | Refactor | pass | 1/0 | `src/claim-office.ts`, `src/cli.ts` |
| 6 | Both | fail | 1/1 | `src/claim-office.spec.ts`, `src/claim-office.ts` |
| 7 | Refactor | pass | 2/0 | `src/claim-office.ts` |
| 8 | Verify | pass | 0/0 | — |
| 9 | Verify | pass | 1/0 | — |
| 10 | Refactor | pass | 2/0 | `src/claim-office.ts` |
| 11 | Refactor | pass | 2/0 | `src/claim-office.ts` |
| 12 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 13 | Green | pass | 1/0 | `src/claim-office.ts` |
| 14 | Verify | pass | 3/0 | — |
| 15 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 16 | Green | pass | 1/0 | `src/claim-office.ts` |
| 17 | Verify | pass | 4/0 | — |
| 18 | Red | fail | 2/1 | `src/claim-office.spec.ts` |
| 19 | Green | pass | 3/0 | `src/claim-office.ts` |
| 20 | Verify | pass | 1/0 | — |
| 21 | Verify | pass | 5/0 | — |
| 22 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 23 | Green | pass | 1/0 | `src/claim-office.ts` |
| 24 | Verify | pass | 6/0 | — |
| 25 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 26 | Green | pass | 1/0 | `src/claim-office.ts` |
| 27 | Verify | pass | 7/0 | — |
| 28 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 29 | Green | pass | 1/0 | `src/claim-office.ts` |
| 30 | Verify | pass | 8/0 | — |
| 31 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 32 | Green | pass | 1/0 | `src/claim-office.ts` |
| 33 | Refactor | pass | 9/0 | `src/claim-office.ts` |
| 34 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 35 | Green | pass | 1/0 | `src/claim-office.ts` |
| 36 | Verify | pass | 10/0 | — |
| 37 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 38 | Green | pass | 1/0 | `src/claim-office.ts` |
| 39 | Refactor | pass | 11/0 | `src/claim-office.ts` |
| 40 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 41 | Green | pass | 1/0 | `src/claim-office.ts` |
| 42 | Refactor | pass | 12/0 | `src/claim-office.ts` |
| 43 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 44 | Green | pass | 1/0 | `src/claim-office.ts` |
| 45 | Refactor | pass | 13/0 | `src/cli.ts` |
| 46 | Both | fail | 0/1 | `src/claim-office.spec.ts`, `src/claim-office.ts` |
| 47 | Refactor | pass | 1/0 | `src/claim-office.ts` |
| 48 | Refactor | pass | 14/0 | `src/claim-office.ts` |
| 49 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 50 | Green | pass | 1/0 | `src/claim-office.ts` |
| 51 | Verify | pass | 15/0 | — |
| 52 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 53 | Green | pass | 1/0 | `src/claim-office.ts` |
| 54 | Verify | pass | 16/0 | — |
| 55 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 56 | Green | pass | 1/0 | `src/claim-office.ts` |
| 57 | Refactor | pass | 17/0 | `src/claim-office.ts` |
| 58 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 59 | Green | pass | 1/0 | `src/claim-office.ts` |
| 60 | Verify | pass | 18/0 | — |
| 61 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 62 | Green | pass | 1/0 | `src/claim-office.ts` |
| 63 | Refactor | pass | 19/0 | `src/claim-office.ts` |
| 64 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 65 | Green | pass | 1/0 | `src/claim-office.ts` |
| 66 | Refactor | pass | 20/0 | `src/claim-office.ts` |
| 67 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 68 | Green | pass | 1/0 | `src/claim-office.ts` |
| 69 | Refactor | pass | 21/0 | `src/claim-office.ts` |
| 70 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 71 | Green | pass | 1/0 | `src/claim-office.ts` |
| 72 | Refactor | pass | 22/0 | `src/claim-office.ts` |
| 73 | Red | fail | 0/1 | `src/claim-office.spec.ts` |
| 74 | Green | pass | 1/0 | `src/claim-office.ts` |
| 75 | Verify | pass | 23/0 | — |
| 76 | Validated | pass | 24/0 | `src/claim-office.spec.ts` |
| 77 | Validated | pass | 25/0 | `src/claim-office.spec.ts` |
| 78 | Validated | pass | 26/0 | `src/claim-office.spec.ts` |
| 79 | Validated | pass | 27/0 | `src/claim-office.spec.ts` |
| 80 | Validated | pass | 28/0 | `src/claim-office.spec.ts` |
| 81 | Validated | pass | 29/0 | `src/claim-office.spec.ts` |
| 82 | Validated | pass | 30/0 | `src/claim-office.spec.ts` |
| 83 | Validated | pass | 31/0 | `src/claim-office.spec.ts` |
| 84 | Validated | pass | 32/0 | `src/claim-office.spec.ts` |
| 85 | Validated | pass | 33/0 | `src/claim-office.spec.ts` |
| 86 | Validated | pass | 34/0 | `src/claim-office.spec.ts` |
| 87 | Validated | pass | 35/0 | `src/claim-office.spec.ts` |
| 88 | Validated | pass | 36/0 | `src/claim-office.spec.ts` |
| 89 | Validated | pass | 37/0 | `src/claim-office.spec.ts` |
| 90 | Validated | pass | 38/0 | `src/claim-office.spec.ts` |
| 91 | Validated | pass | 39/0 | `src/claim-office.spec.ts` |
| 92 | Validated | pass | 40/0 | `src/claim-office.spec.ts` |
| 93 | Validated | pass | 41/0 | `src/claim-office.spec.ts` |
| 94 | Validated | pass | 42/0 | `src/claim-office.spec.ts` |
| 95 | Validated | pass | 43/0 | `src/claim-office.spec.ts` |
| 96 | Validated | pass | 44/0 | `src/claim-office.spec.ts` |
| 97 | Validated | pass | 45/0 | `src/claim-office.spec.ts` |
| 98 | Validated | pass | 46/0 | `src/claim-office.spec.ts` |
| 99 | Validated | pass | 47/0 | `src/claim-office.spec.ts` |
| 100 | Validated | pass | 48/0 | `src/claim-office.spec.ts` |
| 101 | Refactor | pass | 48/0 | `src/claim-office.ts` |

Final suite state: **pass**.

