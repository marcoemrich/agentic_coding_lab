# TDD phase chain — 2026-11-13_13-44-51_claim-office-prose_baseline-oneshot-v1-pi_glm-5-3

**5 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Red -> Verify -> Skip -> Verify
```

Deviations present: `Skip` ×1 (test arrived and passed immediately — never red)

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 5 |
| `cycles_total` | 1 |
| `cycles_closed` | 0 |
| `test_first_rate` | 0.5 |
| `red_batch_size` | 2.0 |
| `red_batch_max` | 2 |
| `red_batch_unmeasurable` | 0 |
| `green_batch_size` | None |
| `refactor_events` | 0 |
| `skip_events` | 1 |
| `refactor_per_cycle` | None |
| `green_attempts` | None |
| `deviations` | 1 |
| `opens_red` | True |
| `ends_green` | True |
| `verification_tests` | 0 |
| `verification_red` | 0 |
| `tdd_after_cutoff` | 0 |
| `tdd_discipline` | 0.0 |
| `tdd_discipline_test_first` | 0.5 |
| `tdd_discipline_step` | 0.5 |
| `tdd_discipline_closure` | 0.0 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (0 of 1 closed with a Green)

  1. `1–5`  Red -> Verify -> Verify -> Skip -> Verify  ← never closed

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Verify` | 3 | nothing changed, suite re-run |
| `Red` | 1 | a new failing test arrived |
| `Skip` | 1 | test arrived and passed immediately — never red |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Red | fail | 26/2 | _(initial tree: 3 files)_ |
| 2 | Verify | fail | 26/2 | — |
| 3 | Verify | fail | 26/2 | — |
| 4 | Skip | pass | 28/0 | `src/domain.spec.ts` |
| 5 | Verify | pass | 28/0 | — |

Final suite state: **pass**.

