# TDD phase chain — 2026-12-23_04-03-05_mars-rover-example-mapping_exact-ptdd-v1.1-refactor-subagent-pi_gpt-6-1-sol-codex

**63 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Start -> Both -> Refactor -> Verify -> Red -> Green -> Verify -> Refactor -> Red -> Green -> Verify -> Refactor -> Red -> Green -> Verify -> Red -> Green -> Verify -> Red -> Green -> Verify -> Refactor -> Red -> Green -> Verify -> Red -> Green -> Verify -> Red -> Green -> Verify -> Refactor -> Red -> Green -> Verify -> Refactor -> Red -> Green -> Verify -> Red -> Green -> Verify -> Red -> Green -> Verify -> Red -> Green -> Verify -> Refactor -> Skip -> Verify -> Skip -> Verify
```

Deviations present: `Both` ×1 (test and implementation changed together — no verified red), `Skip` ×2 (test arrived and passed immediately — never red)

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 63 |
| `cycles_total` | 17 |
| `cycles_closed` | 13 |
| `test_first_rate` | 0.812 |
| `red_batch_size` | 1.0 |
| `red_batch_max` | 1 |
| `red_batch_unmeasurable` | 0 |
| `green_batch_size` | 8.0 |
| `refactor_events` | 7 |
| `skip_events` | 2 |
| `refactor_per_cycle` | 0.538 |
| `green_attempts` | 0.0 |
| `deviations` | 3 |
| `opens_red` | False |
| `ends_green` | True |
| `validation_tests` | 0 |
| `validation_red` | 0 |
| `tdd_after_cutoff` | 0 |
| `tdd_discipline` | 0.853 |
| `tdd_discipline_test_first` | 0.812 |
| `tdd_discipline_step` | 1.0 |
| `tdd_discipline_closure` | 0.765 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (13 of 17 closed with a Green)

  1. `1–1`  Start  ← never closed
  2. `2–5`  Both -> Refactor -> Verify -> Verify  ← never closed
  3. `6–9`  Red -> Green -> Verify -> Refactor
  4. `10–13`  Red -> Green -> Verify -> Refactor
  5. `14–16`  Red -> Green -> Verify
  6. `17–20`  Red -> Green -> Verify -> Verify
  7. `21–24`  Red -> Green -> Verify -> Refactor
  8. `25–27`  Red -> Green -> Verify
  9. `28–31`  Red -> Green -> Verify -> Verify
 10. `32–35`  Red -> Green -> Verify -> Refactor
 11. `36–39`  Red -> Green -> Verify -> Refactor
 12. `40–43`  Red -> Green -> Verify -> Verify
 13. `44–47`  Red -> Green -> Verify -> Verify
 14. `48–51`  Red -> Green -> Verify -> Verify
 15. `52–55`  Red -> Green -> Verify -> Refactor
 16. `56–59`  Skip -> Verify -> Verify -> Verify  ← never closed
 17. `60–63`  Skip -> Verify -> Verify -> Verify  ← never closed

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Verify` | 26 | nothing changed, suite re-run |
| `Red` | 13 | a new failing test arrived |
| `Green` | 13 | implementation changed, suite went green |
| `Refactor` | 7 | implementation changed, suite stayed green |
| `Skip` | 2 | test arrived and passed immediately — never red |
| `Start` | 1 | first invocation |
| `Both` | 1 | test and implementation changed together — no verified red |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Start | pass | 0/0 | _(initial tree: 1 files)_ |
| 2 | Both | fail | 0/1 | `src/mars-rover.spec.ts`, `src/mars-rover.ts` |
| 3 | Refactor | pass | 1/0 | `src/mars-rover.ts` |
| 4 | Verify | pass | 1/0 | — |
| 5 | Verify | pass | 1/0 | — |
| 6 | Red | fail | 0/1 | `src/mars-rover.spec.ts` |
| 7 | Green | pass | 2/0 | `src/mars-rover.ts` |
| 8 | Verify | pass | 2/0 | — |
| 9 | Refactor | pass | 2/0 | `src/mars-rover.ts` |
| 10 | Red | fail | 0/1 | `src/mars-rover.spec.ts` |
| 11 | Green | pass | 3/0 | `src/mars-rover.ts` |
| 12 | Verify | pass | 3/0 | — |
| 13 | Refactor | pass | 3/0 | `src/mars-rover.ts` |
| 14 | Red | fail | 0/1 | `src/mars-rover.spec.ts` |
| 15 | Green | pass | 4/0 | `src/mars-rover.ts` |
| 16 | Verify | pass | 4/0 | — |
| 17 | Red | fail | 0/1 | `src/mars-rover.spec.ts` |
| 18 | Green | pass | 5/0 | `src/mars-rover.ts` |
| 19 | Verify | pass | 5/0 | — |
| 20 | Verify | pass | 5/0 | — |
| 21 | Red | fail | 0/1 | `src/mars-rover.spec.ts` |
| 22 | Green | pass | 6/0 | `src/mars-rover.ts` |
| 23 | Verify | pass | 6/0 | — |
| 24 | Refactor | pass | 6/0 | `src/mars-rover.ts` |
| 25 | Red | fail | 0/1 | `src/mars-rover.spec.ts` |
| 26 | Green | pass | 7/0 | `src/mars-rover.ts` |
| 27 | Verify | pass | 7/0 | — |
| 28 | Red | fail | 0/1 | `src/mars-rover.spec.ts` |
| 29 | Green | pass | 8/0 | `src/mars-rover.ts` |
| 30 | Verify | pass | 8/0 | — |
| 31 | Verify | pass | 8/0 | — |
| 32 | Red | fail | 0/1 | `src/mars-rover.spec.ts` |
| 33 | Green | pass | 9/0 | `src/mars-rover.ts` |
| 34 | Verify | pass | 9/0 | — |
| 35 | Refactor | pass | 9/0 | `src/mars-rover.ts` |
| 36 | Red | fail | 0/1 | `src/mars-rover.spec.ts` |
| 37 | Green | pass | 10/0 | `src/mars-rover.ts` |
| 38 | Verify | pass | 10/0 | — |
| 39 | Refactor | pass | 10/0 | `src/mars-rover.ts` |
| 40 | Red | fail | 0/1 | `src/mars-rover.spec.ts` |
| 41 | Green | pass | 11/0 | `src/mars-rover.ts` |
| 42 | Verify | pass | 11/0 | — |
| 43 | Verify | pass | 11/0 | — |
| 44 | Red | fail | 0/1 | `src/mars-rover.spec.ts` |
| 45 | Green | pass | 12/0 | `src/mars-rover.ts` |
| 46 | Verify | pass | 12/0 | — |
| 47 | Verify | pass | 12/0 | — |
| 48 | Red | fail | 0/1 | `src/mars-rover.spec.ts` |
| 49 | Green | pass | 13/0 | `src/mars-rover.ts` |
| 50 | Verify | pass | 13/0 | — |
| 51 | Verify | pass | 13/0 | — |
| 52 | Red | fail | 0/1 | `src/mars-rover.spec.ts` |
| 53 | Green | pass | 14/0 | `src/mars-rover.ts` |
| 54 | Verify | pass | 14/0 | — |
| 55 | Refactor | pass | 14/0 | `src/mars-rover.ts` |
| 56 | Skip | pass | 1/0 | `src/mars-rover.spec.ts` |
| 57 | Verify | pass | 15/0 | — |
| 58 | Verify | pass | 15/0 | — |
| 59 | Verify | pass | 15/0 | — |
| 60 | Skip | pass | 1/0 | `src/mars-rover.spec.ts` |
| 61 | Verify | pass | 16/0 | — |
| 62 | Verify | pass | 1/0 | — |
| 63 | Verify | pass | 16/0 | — |

Final suite state: **pass**.

