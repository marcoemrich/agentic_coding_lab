# TDD phase chain — 2026-12-22_15-54-33_game-of-life-example-mapping_exact-ptdd-v1-oc_gpt-6-1-sol-codex

**28 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Start -> Both -> Refactor -> Skip -> Skip -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Skip -> Skip -> Skip -> Red -> Green -> Refactor -> Refactor -> Red -> Skip -> Refactor -> Skip -> Skip -> Skip -> Skip -> Skip -> Skip -> Verify
```

Deviations present: `Both` ×1 (test and implementation changed together — no verified red), `Skip` ×12 (test arrived and passed immediately — never red)

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 28 |
| `cycles_total` | 17 |
| `cycles_closed` | 3 |
| `test_first_rate` | 0.235 |
| `red_batch_size` | 1.0 |
| `red_batch_max` | 1 |
| `red_batch_unmeasurable` | 0 |
| `green_batch_size` | 5.0 |
| `refactor_events` | 6 |
| `skip_events` | 12 |
| `refactor_per_cycle` | 2.0 |
| `green_attempts` | 0.0 |
| `deviations` | 13 |
| `opens_red` | False |
| `ends_green` | True |
| `validation_tests` | 0 |
| `validation_red` | 0 |
| `tdd_after_cutoff` | 0 |
| `tdd_discipline` | 0.346 |
| `tdd_discipline_test_first` | 0.235 |
| `tdd_discipline_step` | 1.0 |
| `tdd_discipline_closure` | 0.176 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (3 of 17 closed with a Green)

  1. `1–1`  Start  ← never closed
  2. `2–3`  Both -> Refactor  ← never closed
  3. `4–4`  Skip  ← never closed
  4. `5–5`  Skip  ← never closed
  5. `6–8`  Red -> Green -> Refactor
  6. `9–11`  Red -> Green -> Refactor
  7. `12–12`  Skip  ← never closed
  8. `13–13`  Skip  ← never closed
  9. `14–14`  Skip  ← never closed
 10. `15–18`  Red -> Green -> Refactor -> Refactor
 11. `19–21`  Red -> Skip -> Refactor  ← never closed
 12. `22–22`  Skip  ← never closed
 13. `23–23`  Skip  ← never closed
 14. `24–24`  Skip  ← never closed
 15. `25–25`  Skip  ← never closed
 16. `26–26`  Skip  ← never closed
 17. `27–28`  Skip -> Verify  ← never closed

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Skip` | 12 | test arrived and passed immediately — never red |
| `Refactor` | 6 | implementation changed, suite stayed green |
| `Red` | 4 | a new failing test arrived |
| `Green` | 3 | implementation changed, suite went green |
| `Start` | 1 | first invocation |
| `Both` | 1 | test and implementation changed together — no verified red |
| `Verify` | 1 | nothing changed, suite re-run |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Start | pass | 0/0 | _(initial tree: 1 files)_ |
| 2 | Both | fail | 0/1 | `src/game-of-life.spec.ts`, `src/game-of-life.ts` |
| 3 | Refactor | pass | 1/0 | `src/game-of-life.ts` |
| 4 | Skip | pass | 2/0 | `src/game-of-life.spec.ts` |
| 5 | Skip | pass | 3/0 | `src/game-of-life.spec.ts` |
| 6 | Red | fail | 0/1 | `src/game-of-life.spec.ts` |
| 7 | Green | pass | 4/0 | `src/game-of-life.ts` |
| 8 | Refactor | pass | 4/0 | `src/game-of-life.ts` |
| 9 | Red | fail | 0/1 | `src/game-of-life.spec.ts` |
| 10 | Green | pass | 5/0 | `src/game-of-life.ts` |
| 11 | Refactor | pass | 5/0 | `src/game-of-life.ts` |
| 12 | Skip | pass | 6/0 | `src/game-of-life.spec.ts` |
| 13 | Skip | pass | 7/0 | `src/game-of-life.spec.ts` |
| 14 | Skip | pass | 8/0 | `src/game-of-life.spec.ts` |
| 15 | Red | fail | 0/1 | `src/game-of-life.spec.ts` |
| 16 | Green | pass | 9/0 | `src/game-of-life.ts` |
| 17 | Refactor | pass | 9/0 | `src/game-of-life.ts` |
| 18 | Refactor | pass | 9/0 | `src/game-of-life.ts` |
| 19 | Red | fail | 9/1 | `src/game-of-life.spec.ts` |
| 20 | Skip | pass | 10/0 | `src/game-of-life.spec.ts` |
| 21 | Refactor | pass | 10/0 | `src/game-of-life.ts` |
| 22 | Skip | pass | 11/0 | `src/game-of-life.spec.ts` |
| 23 | Skip | pass | 12/0 | `src/game-of-life.spec.ts` |
| 24 | Skip | pass | 13/0 | `src/game-of-life.spec.ts` |
| 25 | Skip | pass | 14/0 | `src/game-of-life.spec.ts` |
| 26 | Skip | pass | 15/0 | `src/game-of-life.spec.ts` |
| 27 | Skip | pass | 16/0 | `src/game-of-life.spec.ts` |
| 28 | Verify | pass | 16/0 | — |

Final suite state: **pass**.

