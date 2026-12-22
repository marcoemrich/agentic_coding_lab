# TDD phase chain — 2026-12-22_22-32-39_game-of-life-example-mapping_exact-ptdd-v1-cc_opus-5-6-no-thinking

**25 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Start -> Red(c) -> Red -> Green -> Skip -> Skip -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Red -> Green -> Refactor -> Refactor -> Red -> Green -> Refactor -> Skip -> Skip -> Skip -> Skip -> Skip -> Skip
```

Deviations present: `Skip` ×8 (test arrived and passed immediately — never red)

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 25 |
| `cycles_total` | 14 |
| `cycles_closed` | 5 |
| `test_first_rate` | 0.429 |
| `red_batch_size` | 1.0 |
| `red_batch_max` | 1 |
| `red_batch_unmeasurable` | 1 |
| `green_batch_size` | 1.0 |
| `refactor_events` | 5 |
| `skip_events` | 8 |
| `refactor_per_cycle` | 1.0 |
| `green_attempts` | 0.0 |
| `deviations` | 8 |
| `opens_red` | False |
| `ends_green` | True |
| `verification_tests` | 0 |
| `verification_red` | 0 |
| `tdd_after_cutoff` | 0 |
| `tdd_discipline` | 0.535 |
| `tdd_discipline_test_first` | 0.429 |
| `tdd_discipline_step` | 1.0 |
| `tdd_discipline_closure` | 0.357 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (5 of 14 closed with a Green)

  1. `1–1`  Start  ← never closed
  2. `2–4`  Red(c) -> Red -> Green
  3. `5–5`  Skip  ← never closed
  4. `6–6`  Skip  ← never closed
  5. `7–9`  Red -> Green -> Refactor
  6. `10–12`  Red -> Green -> Refactor
  7. `13–16`  Red -> Green -> Refactor -> Refactor
  8. `17–19`  Red -> Green -> Refactor
  9. `20–20`  Skip  ← never closed
 10. `21–21`  Skip  ← never closed
 11. `22–22`  Skip  ← never closed
 12. `23–23`  Skip  ← never closed
 13. `24–24`  Skip  ← never closed
 14. `25–25`  Skip  ← never closed

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Skip` | 8 | test arrived and passed immediately — never red |
| `Red` | 5 | a new failing test arrived |
| `Green` | 5 | implementation changed, suite went green |
| `Refactor` | 5 | implementation changed, suite stayed green |
| `Start` | 1 | first invocation |
| `Red(c)` | 1 | test arrived, suite does not compile yet |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Start | pass | 0/0 | _(initial tree: 1 files)_ |
| 2 | Red(c) | fail (1 collect err) | 0/0 | `src/game-of-life.spec.ts` |
| 3 | Red | fail | 0/1 | `src/game-of-life.ts` |
| 4 | Green | pass | 1/0 | `src/game-of-life.ts` |
| 5 | Skip | pass | 2/0 | `src/game-of-life.spec.ts` |
| 6 | Skip | pass | 3/0 | `src/game-of-life.spec.ts` |
| 7 | Red | fail | 3/1 | `src/game-of-life.spec.ts` |
| 8 | Green | pass | 4/0 | `src/game-of-life.ts` |
| 9 | Refactor | pass | 4/0 | `src/game-of-life.ts` |
| 10 | Red | fail | 4/1 | `src/game-of-life.spec.ts` |
| 11 | Green | pass | 5/0 | `src/game-of-life.ts` |
| 12 | Refactor | pass | 5/0 | `src/game-of-life.ts` |
| 13 | Red | fail | 5/1 | `src/game-of-life.spec.ts` |
| 14 | Green | pass | 6/0 | `src/game-of-life.ts` |
| 15 | Refactor | pass | 6/0 | `src/game-of-life.ts` |
| 16 | Refactor | pass | 6/0 | `src/game-of-life.ts` |
| 17 | Red | fail | 6/1 | `src/game-of-life.spec.ts` |
| 18 | Green | pass | 7/0 | `src/game-of-life.ts` |
| 19 | Refactor | pass | 7/0 | `src/game-of-life.ts` |
| 20 | Skip | pass | 8/0 | `src/game-of-life.spec.ts` |
| 21 | Skip | pass | 9/0 | `src/game-of-life.spec.ts` |
| 22 | Skip | pass | 10/0 | `src/game-of-life.spec.ts` |
| 23 | Skip | pass | 11/0 | `src/game-of-life.spec.ts` |
| 24 | Skip | pass | 12/0 | `src/game-of-life.spec.ts` |
| 25 | Skip | pass | 13/0 | `src/game-of-life.spec.ts` |

Final suite state: **pass**.

