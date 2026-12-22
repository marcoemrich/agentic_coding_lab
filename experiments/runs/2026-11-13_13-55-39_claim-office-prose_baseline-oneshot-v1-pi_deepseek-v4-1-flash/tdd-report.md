# TDD phase chain — 2026-11-13_13-55-39_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash

**6 suite invocations.** Derived from `tdd-events.jsonl`; no workflow markers, tool calls or commits were read.

## Chain

```
Red -> Verify -> Both -> Skip -> Refactor -> Refactor
```

Deviations present: `Both` ×1 (test and implementation changed together — no verified red), `Skip` ×1 (test arrived and passed immediately — never red)

## Metrics

| Metric | Value |
|---|---:|
| `suite_runs` | 6 |
| `cycles_total` | 2 |
| `cycles_closed` | 0 |
| `test_first_rate` | 0.333 |
| `red_batch_size` | 4.0 |
| `red_batch_max` | 4 |
| `red_batch_unmeasurable` | 0 |
| `green_batch_size` | None |
| `refactor_events` | 2 |
| `skip_events` | 1 |
| `refactor_per_cycle` | None |
| `green_attempts` | None |
| `deviations` | 2 |
| `opens_red` | True |
| `ends_green` | True |
| `verification_tests` | 0 |
| `verification_red` | 0 |
| `tdd_after_cutoff` | 0 |
| `tdd_discipline` | 0.0 |
| `tdd_discipline_test_first` | 0.333 |
| `tdd_discipline_step` | 0.25 |
| `tdd_discipline_closure` | 0.0 |

`red_batch_size` is the one to read for step size: 1 means one failing test at a time, higher means a batch of tests was authored before any implementation existed. `green_batch_size` is its mirror on the implementation side — the two separate when a workflow writes several tests up front and then implements them one by one.

## Cycles (0 of 2 closed with a Green)

  1. `1–3`  Red -> Verify -> Both  ← never closed
  2. `4–6`  Skip -> Refactor -> Refactor  ← never closed

## Label counts

| Label | n | Meaning |
|---|---:|---|
| `Refactor` | 2 | implementation changed, suite stayed green |
| `Red` | 1 | a new failing test arrived |
| `Verify` | 1 | nothing changed, suite re-run |
| `Both` | 1 | test and implementation changed together — no verified red |
| `Skip` | 1 | test arrived and passed immediately — never red |

## Per invocation

| # | Phase | Suite | Tests p/f | Changed since previous |
|---:|---|---|---|---|
| 1 | Red | fail | 34/4 | _(initial tree: 8 files)_ |
| 2 | Verify | fail | 34/4 | — |
| 3 | Both | pass | 38/0 | `src/engine.spec.ts`, `src/pricing.spec.ts`, `src/pricing.ts` |
| 4 | Skip | pass | 42/0 | `src/cli.spec.ts` |
| 5 | Refactor | pass | 42/0 | `src/engine.ts` |
| 6 | Refactor | pass | 42/0 | `src/claims.ts` |

Final suite state: **pass**.

