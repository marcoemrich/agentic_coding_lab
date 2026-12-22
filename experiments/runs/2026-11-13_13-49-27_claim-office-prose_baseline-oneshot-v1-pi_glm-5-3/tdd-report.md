# TDD phase chain — 2026-11-13_13-49-27_claim-office-prose_baseline-oneshot-v1-pi_glm-5-3

**10 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Red -> Verify -> Skip -> Verify -> Skip -> Verify -> Skip -> Both -> Verify
```

Deviations present: `Both` ×1 (test and implementation changed together — no verified red), `Skip` ×3 (test arrived and passed immediately — never red)

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 10 |
| `cycles_total` | 2 |
| `cycles_closed` | 0 |
| `test_first_rate` | 0.2 |
| `red_batch_size` | 19.0 |
| `red_batch_max` | 19 |
| `red_batch_unmeasurable` | 0 |
| `green_batch_size` | None |
| `refactor_events` | 0 |
| `skip_events` | 3 |
| `refactor_per_cycle` | None |
| `green_attempts` | None |
| `deviations` | 4 |
| `opens_red` | True |
| `ends_green` | True |
| `verification_tests` | 0 |
| `verification_red` | 0 |
| `tdd_after_cutoff` | 0 |
| `tdd_discipline` | 0.0 |
| `tdd_discipline_test_first` | 0.2 |
| `tdd_discipline_step` | 0.053 |
| `tdd_discipline_closure` | 0.0 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (0 of 2 closed with a Green)

  1. `1–8`  Red -> Verify -> Verify -> Skip -> Verify -> Skip -> Verify -> Skip  ← never closed
  2. `9–10`  Both -> Verify  ← never closed

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Verify` | 5 | nothing changed, suite re-run |
| `Skip` | 3 | test arrived and passed immediately — never red |
| `Red` | 1 | a new failing test arrived |
| `Both` | 1 | test and implementation changed together — no verified red |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Red | fail | 29/19 | _(initial tree: 3 files)_ |
| 2 | Verify | fail | 29/19 | — |
| 3 | Verify | fail | 29/19 | — |
| 4 | Skip | fail | 45/3 | `src/office.spec.ts` |
| 5 | Verify | fail | 45/3 | — |
| 6 | Skip | fail | 48/1 | `src/office.spec.ts` |
| 7 | Verify | fail | 48/1 | — |
| 8 | Skip | pass | 49/0 | `src/office.spec.ts` |
| 9 | Both | pass | 49/0 | `src/office.spec.ts`, `src/office.ts` |
| 10 | Verify | pass | 49/0 | — |

Final suite state: **pass**.

