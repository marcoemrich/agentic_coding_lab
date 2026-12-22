# TDD phase chain — 2026-12-22_15-28-28_game-of-life-example-mapping_exact-ptdd-v1-oc_gpt-6-1-sol-codex

**25 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Start -> Both -> Refactor -> Skip -> Skip -> Red -> Green -> Refactor -> Red -> Green -> Skip -> Skip -> Skip -> Skip -> Red -> Green -> Refactor -> Skip -> Refactor -> Skip -> Refactor -> Skip -> Skip -> Skip -> Skip
```

Deviations present: `Both` ×1 (test and implementation changed together — no verified red), `Skip` ×12 (test arrived and passed immediately — never red)

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 25 |
| `cycles_total` | 17 |
| `cycles_closed` | 3 |
| `test_first_rate` | 0.188 |
| `red_batch_size` | 1.0 |
| `red_batch_max` | 1 |
| `red_batch_unmeasurable` | 0 |
| `green_batch_size` | 5.0 |
| `refactor_events` | 5 |
| `skip_events` | 12 |
| `refactor_per_cycle` | 1.667 |
| `green_attempts` | 0.0 |
| `deviations` | 13 |
| `opens_red` | False |
| `ends_green` | True |
| `validation_tests` | 0 |
| `validation_red` | 0 |
| `tdd_after_cutoff` | 0 |
| `tdd_discipline` | 0.321 |
| `tdd_discipline_test_first` | 0.188 |
| `tdd_discipline_step` | 1.0 |
| `tdd_discipline_closure` | 0.176 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (3 of 17 closed with a Green)

  1. `1–1`  Start  ← never closed
  2. `2–3`  Both -> Refactor  ← never closed
  3. `4–4`  Skip  ← never closed
  4. `5–5`  Skip  ← never closed
  5. `6–8`  Red -> Green -> Refactor
  6. `9–10`  Red -> Green
  7. `11–11`  Skip  ← never closed
  8. `12–12`  Skip  ← never closed
  9. `13–13`  Skip  ← never closed
 10. `14–14`  Skip  ← never closed
 11. `15–17`  Red -> Green -> Refactor
 12. `18–19`  Skip -> Refactor  ← never closed
 13. `20–21`  Skip -> Refactor  ← never closed
 14. `22–22`  Skip  ← never closed
 15. `23–23`  Skip  ← never closed
 16. `24–24`  Skip  ← never closed
 17. `25–25`  Skip  ← never closed

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Skip` | 12 | test arrived and passed immediately — never red |
| `Refactor` | 5 | implementation changed, suite stayed green |
| `Red` | 3 | a new failing test arrived |
| `Green` | 3 | implementation changed, suite went green |
| `Start` | 1 | first invocation |
| `Both` | 1 | test and implementation changed together — no verified red |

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
| 11 | Skip | pass | 6/0 | `src/game-of-life.spec.ts` |
| 12 | Skip | pass | 7/0 | `src/game-of-life.spec.ts` |
| 13 | Skip | pass | 8/0 | `src/game-of-life.spec.ts` |
| 14 | Skip | pass | 9/0 | `src/game-of-life.spec.ts` |
| 15 | Red | fail | 0/1 | `src/game-of-life.spec.ts` |
| 16 | Green | pass | 10/0 | `src/game-of-life.ts` |
| 17 | Refactor | pass | 10/0 | `src/game-of-life.ts` |
| 18 | Skip | pass | 11/0 | `src/game-of-life.spec.ts` |
| 19 | Refactor | pass | 11/0 | `src/game-of-life.ts` |
| 20 | Skip | pass | 12/0 | `src/game-of-life.spec.ts` |
| 21 | Refactor | pass | 12/0 | `src/game-of-life.ts` |
| 22 | Skip | pass | 13/0 | `src/game-of-life.spec.ts` |
| 23 | Skip | pass | 14/0 | `src/game-of-life.spec.ts` |
| 24 | Skip | pass | 15/0 | `src/game-of-life.spec.ts` |
| 25 | Skip | pass | 16/0 | `src/game-of-life.spec.ts` |

Final suite state: **pass**.

