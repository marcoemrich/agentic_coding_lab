# TDD phase chain — 2026-12-23_13-12-27_claim-office-example-mapping_exact-ptdd-v1.2-verification-split-pi_gpt-6-3-astra-codex-4

**102 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Start -> Both -> Refactor -> Verify -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Verify -> Red -> Green -> Verify -> Red -> Green -> Verify -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Both -> Verify -> Refactor -> Refactor -> Refactor -> Red -> Green -> Refactor -> Both -> Refactor -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Verify -> Red -> Green -> Verify -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Verify -> Red -> Green -> Refactor -> Skip -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated
```

Deviations present: `Both` ×3 (test and implementation changed together — no verified red), `Skip` ×1 (test arrived and passed immediately — never red)

Validation part begins at invocation 84. The cycle metrics and `tdd_discipline` read only the invocations before it; the cycle list below shows the whole run.

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 102 |
| `cycles_total` | 28 |
| `cycles_closed` | 23 |
| `test_first_rate` | 0.852 |
| `red_batch_size` | 1.0 |
| `red_batch_max` | 1 |
| `red_batch_unmeasurable` | 0 |
| `green_batch_size` | 1.0 |
| `refactor_events` | 24 |
| `skip_events` | 1 |
| `refactor_per_cycle` | 1.043 |
| `green_attempts` | 0.0 |
| `deviations` | 4 |
| `opens_red` | False |
| `ends_green` | True |
| `validation_tests` | 19 |
| `validation_red` | 0 |
| `tdd_after_cutoff` | 0 |
| `tdd_discipline` | 0.888 |
| `tdd_discipline_test_first` | 0.852 |
| `tdd_discipline_step` | 1.0 |
| `tdd_discipline_closure` | 0.821 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (23 of 28 closed with a Green)

  1. `1–1`  Start  ← never closed
  2. `2–5`  Both -> Refactor -> Verify -> Refactor  ← never closed
  3. `6–8`  Red -> Green -> Refactor
  4. `9–11`  Red -> Green -> Refactor
  5. `12–14`  Red -> Green -> Verify
  6. `15–17`  Red -> Green -> Verify
  7. `18–20`  Red -> Green -> Verify
  8. `21–23`  Red -> Green -> Refactor
  9. `24–26`  Red -> Green -> Refactor
 10. `27–29`  Red -> Green -> Refactor
 11. `30–32`  Red -> Green -> Refactor
 12. `33–35`  Red -> Green -> Refactor
 13. `36–40`  Both -> Verify -> Refactor -> Refactor -> Refactor  ← never closed
 14. `41–43`  Red -> Green -> Refactor
 15. `44–46`  Both -> Refactor -> Refactor  ← never closed
 16. `47–49`  Red -> Green -> Refactor
 17. `50–52`  Red -> Green -> Verify
 18. `53–55`  Red -> Green -> Verify
 19. `56–58`  Red -> Green -> Refactor
 20. `59–61`  Red -> Green -> Refactor
 21. `62–64`  Red -> Green -> Verify
 22. `65–67`  Red -> Green -> Refactor
 23. `68–68`  Skip  ← never closed
 24. `69–71`  Red -> Green -> Refactor
 25. `72–74`  Red -> Green -> Refactor
 26. `75–77`  Red -> Green -> Refactor
 27. `78–80`  Red -> Green -> Refactor
 28. `81–102`  Red -> Green -> Refactor -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated -> Validated

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Refactor` | 24 | implementation changed, suite stayed green |
| `Red` | 23 | a new failing test arrived |
| `Green` | 23 | implementation changed, suite went green |
| `Validated` | 19 | validation test arrived and passed, as planned |
| `Verify` | 8 | nothing changed, suite re-run |
| `Both` | 3 | test and implementation changed together — no verified red |
| `Start` | 1 | first invocation |
| `Skip` | 1 | test arrived and passed immediately — never red |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Start | pass | 0/0 | _(initial tree: 1 files)_ |
| 2 | Both | fail | 0/1 | `src/office.spec.ts`, `src/office.ts` |
| 3 | Refactor | pass | 1/0 | `src/office.ts` |
| 4 | Verify | pass | 1/0 | — |
| 5 | Refactor | pass | 1/0 | `src/office.ts` |
| 6 | Red | fail | 1/1 | `src/office.spec.ts` |
| 7 | Green | pass | 2/0 | `src/office.ts` |
| 8 | Refactor | pass | 2/0 | `src/office.ts` |
| 9 | Red | fail | 2/1 | `src/office.spec.ts` |
| 10 | Green | pass | 3/0 | `src/office.ts` |
| 11 | Refactor | pass | 3/0 | `src/office.ts` |
| 12 | Red | fail | 3/1 | `src/office.spec.ts` |
| 13 | Green | pass | 4/0 | `src/office.ts` |
| 14 | Verify | pass | 4/0 | — |
| 15 | Red | fail | 4/1 | `src/office.spec.ts` |
| 16 | Green | pass | 5/0 | `src/office.ts` |
| 17 | Verify | pass | 5/0 | — |
| 18 | Red | fail | 5/1 | `src/office.spec.ts` |
| 19 | Green | pass | 6/0 | `src/office.ts` |
| 20 | Verify | pass | 6/0 | — |
| 21 | Red | fail | 6/1 | `src/office.spec.ts` |
| 22 | Green | pass | 7/0 | `src/office.ts` |
| 23 | Refactor | pass | 7/0 | `src/office.ts` |
| 24 | Red | fail | 7/1 | `src/office.spec.ts` |
| 25 | Green | pass | 8/0 | `src/office.ts` |
| 26 | Refactor | pass | 8/0 | `src/office.ts` |
| 27 | Red | fail | 8/1 | `src/office.spec.ts` |
| 28 | Green | pass | 9/0 | `src/office.ts` |
| 29 | Refactor | pass | 9/0 | `src/office.ts` |
| 30 | Red | fail | 9/1 | `src/office.spec.ts` |
| 31 | Green | pass | 10/0 | `src/office.ts` |
| 32 | Refactor | pass | 10/0 | `src/office.ts` |
| 33 | Red | fail | 10/1 | `src/office.spec.ts` |
| 34 | Green | pass | 11/0 | `src/office.ts` |
| 35 | Refactor | pass | 11/0 | `src/office.ts` |
| 36 | Both | fail | 11/1 | `src/cli.ts`, `src/office.spec.ts` |
| 37 | Verify | fail | 11/1 | — |
| 38 | Refactor | pass | 12/0 | `src/cli.ts`, `src/office.ts` |
| 39 | Refactor | pass | 12/0 | `src/cli.ts`, `src/scenario.ts` |
| 40 | Refactor | pass | 12/0 | `src/office.ts` |
| 41 | Red | fail | 12/1 | `src/office.spec.ts` |
| 42 | Green | pass | 13/0 | `src/office.ts` |
| 43 | Refactor | pass | 13/0 | `src/cli.ts` |
| 44 | Both | fail | 13/1 | `src/office.spec.ts`, `src/scenario.ts` |
| 45 | Refactor | pass | 14/0 | `src/scenario.ts` |
| 46 | Refactor | pass | 14/0 | `src/claims.ts`, `src/scenario.ts` |
| 47 | Red | fail | 14/1 | `src/office.spec.ts` |
| 48 | Green | pass | 15/0 | `src/claims.ts`, `src/scenario.ts` |
| 49 | Refactor | pass | 15/0 | `src/claims.ts` |
| 50 | Red | fail | 15/1 | `src/office.spec.ts` |
| 51 | Green | pass | 16/0 | `src/claims.ts` |
| 52 | Verify | pass | 16/0 | — |
| 53 | Red | fail | 16/1 | `src/office.spec.ts` |
| 54 | Green | pass | 17/0 | `src/claims.ts` |
| 55 | Verify | pass | 17/0 | — |
| 56 | Red | fail | 17/1 | `src/office.spec.ts` |
| 57 | Green | pass | 18/0 | `src/claims.ts` |
| 58 | Refactor | pass | 18/0 | `src/catalogue.ts`, `src/claims.ts`, `src/office.ts` |
| 59 | Red | fail | 18/1 | `src/office.spec.ts` |
| 60 | Green | pass | 19/0 | `src/claims.ts`, `src/scenario.ts` |
| 61 | Refactor | pass | 19/0 | `src/claims.ts`, `src/scenario.ts` |
| 62 | Red | fail | 19/1 | `src/office.spec.ts` |
| 63 | Green | pass | 20/0 | `src/claims.ts` |
| 64 | Verify | pass | 20/0 | — |
| 65 | Red | fail | 20/1 | `src/office.spec.ts` |
| 66 | Green | pass | 21/0 | `src/claims.ts` |
| 67 | Refactor | pass | 21/0 | `src/claims.ts` |
| 68 | Skip | pass | 21/0 | `src/office.spec.ts` |
| 69 | Red | fail | 21/1 | `src/office.spec.ts` |
| 70 | Green | pass | 22/0 | `src/claims.ts` |
| 71 | Refactor | pass | 22/0 | `src/claims.ts` |
| 72 | Red | fail | 22/1 | `src/office.spec.ts` |
| 73 | Green | pass | 23/0 | `src/claims.ts` |
| 74 | Refactor | pass | 23/0 | `src/claims.ts` |
| 75 | Red | fail | 23/1 | `src/office.spec.ts` |
| 76 | Green | pass | 24/0 | `src/claims.ts` |
| 77 | Refactor | pass | 24/0 | `src/claims.ts` |
| 78 | Red | fail | 24/1 | `src/office.spec.ts` |
| 79 | Green | pass | 25/0 | `src/claims.ts` |
| 80 | Refactor | pass | 25/0 | `src/claims.ts` |
| 81 | Red | fail | 25/1 | `src/office.spec.ts` |
| 82 | Green | pass | 26/0 | `src/claims.ts` |
| 83 | Refactor | pass | 26/0 | `src/claims.ts` |
| 84 | Validated | pass | 27/0 | `src/office.spec.ts` |
| 85 | Validated | pass | 28/0 | `src/office.spec.ts` |
| 86 | Validated | pass | 29/0 | `src/office.spec.ts` |
| 87 | Validated | pass | 30/0 | `src/office.spec.ts` |
| 88 | Validated | pass | 31/0 | `src/office.spec.ts` |
| 89 | Validated | pass | 32/0 | `src/office.spec.ts` |
| 90 | Validated | pass | 33/0 | `src/office.spec.ts` |
| 91 | Validated | pass | 34/0 | `src/office.spec.ts` |
| 92 | Validated | pass | 35/0 | `src/office.spec.ts` |
| 93 | Validated | pass | 36/0 | `src/office.spec.ts` |
| 94 | Validated | pass | 37/0 | `src/office.spec.ts` |
| 95 | Validated | pass | 38/0 | `src/office.spec.ts` |
| 96 | Validated | pass | 39/0 | `src/office.spec.ts` |
| 97 | Validated | pass | 40/0 | `src/office.spec.ts` |
| 98 | Validated | pass | 41/0 | `src/office.spec.ts` |
| 99 | Validated | pass | 42/0 | `src/office.spec.ts` |
| 100 | Validated | pass | 43/0 | `src/office.spec.ts` |
| 101 | Validated | pass | 44/0 | `src/office.spec.ts` |
| 102 | Validated | pass | 45/0 | `src/office.spec.ts` |

Final suite state: **pass**.

