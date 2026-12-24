# RQ-current-ptdd-vs-exact-opus-native — Findings

## Overview

Both cells use `claim-office-example-mapping` with native `opus-5-no-thinking`. Lower is better for decomposition and efficiency metrics; higher is better for Correctness (external). Code Mass (APP) is shown as context without a trophy because lower mass can reflect either parsimony or omitted structure.

The PTDD cell pools ten runs from two batches on the same native route and Claude Code 2.1.267: five from this RQ's batch (2026-09-15) and five from the RQ-test-list-dimensions-opus-native batch (2026-09-16), which ran the identical workflow, model and kata. The default cell's 18 runs span 2026-08-10 to 2026-09-10.

| Outcome | `exact-sol-v1.5-tcr-parity-domain-trial-cc` (n=10) | `exact-hybrid-v2-testlist-fix-cc` (n=18) |
|---|---:|---:|
| Correctness (external) ↑ | **0.96 ± 0.08** 🏆 | **0.96 ± 0.03** 🏆 |
| Internal tests passing | 100% | 100% |
| Completed within budget | 100% | 100% |
| Mean LoC/function ↓ | 5.92 ± 0.77 | **5.12 ± 0.82** 🏆 |
| Median LoC/function ↓ | 4.95 ± 1.12 | **3.28 ± 1.14** 🏆 |
| `longest_function` ↓ | 18.7 ± 5.38 | 22.78 ± 7.95 |
| `cognitive_max` ↓ | 2.80 ± 0.63 | 2.78 ± 1.35 |
| `cognitive_avg` ↓ | 1.52 ± 0.21 | 1.30 ± 0.29 |
| `mccabe_max` ↓ | 3.30 ± 0.95 | 3.39 ± 0.78 |
| Smell Total ↓ | 0 | 0 |
| Code Mass (APP) | 661.7 ± 26.47 | 859.5 ± 99.25 |
| Production LoC | 236.2 ± 22.5 | 264.5 ± 37.6 |
| Test LoC | 457.0 ± 131.8 | 765.4 ± 111.9 |
| TDD cycles | 54.3 ± 26.5 | 45.9 ± 4.9 |
| Refactor phases | 45.0 ± 11.2 | 21.3 ± 7.6 |
| Prediction accuracy ↑ | 97.1% | **99.6%** 🏆 |
| Duration ↓ | **23.9 ± 8.6 min** 🏆 | 44.2 ± 7.7 min |
| Tokens ↓ | **30.4 ± 26.0 M** 🏆 | 94.2 ± 17.6 M |
| List-price comparison ↓ | **$23.12 ± $17.33** 🏆 | $61.94 ± $10.74 |

Correctness is statistically indistinguishable at the cell-mean level, so both cells receive the trophy. The PTDD cell remains eligible for quality and efficiency comparison because its mean Correctness (external) is above the 0.90 gate, but its single 0.733 run is treated explicitly in the findings below. No trophy is awarded where the difference is within the observed spread, every cell ties, the metric is ambivalent, or the workflows measure process activity through different execution mechanisms. Production LoC, Test LoC, Code Mass (APP), cycle count, and refactor-phase count are therefore contextual rather than winner metrics. The PTDD cycle count is additionally noisy: one run records a single cycle alongside 132 predictions, a marker-count artefact rather than a one-cycle run.

## F-4.9.1 — The Opus default writes a smaller typical function than the transferred PTDD workflow, not a smaller longest one

The default EXACT Coding workflow produces smaller typical functions than the current SOL PTDD workflow on native Opus 5. The separation is clear in the median and modest in the mean, while `longest_function` leans the other way, within the broad run-level spread.

| Metric (lower is better) | PTDD | Opus default | Difference |
|---|---:|---:|---:|
| Mean LoC/function | 5.92 ± 0.77 | 5.12 ± 0.82 | PTDD +16% |
| Median LoC/function | 4.95 ± 1.12 | 3.28 ± 1.14 | PTDD +51% |
| `longest_function` | 18.7 ± 5.38 | 22.78 ± 7.95 | PTDD −18% |

The median gap of 1.67 LoC exceeds the standard deviation of either cell; the mean gap of 0.80 LoC is about one standard deviation. That `longest_function` does not follow means the distinction is distributional: the default consistently creates more small functions rather than merely suppressing the single largest function. The mandatory domain-boundary trial in PTDD therefore does not reproduce the default workflow's finer-grained decomposition when transferred to Opus.

## F-4.9.2 — PTDD trades decomposition for lower runtime and token use

PTDD completes the same kata with about a third of the tokens and just over half the wallclock time of the Opus default. Its list-price comparison is lower on average, but much less predictable.

| Efficiency metric (lower is better) | PTDD | Opus default | PTDD change |
|---|---:|---:|---:|
| Duration | 1434.6 ± 518.4 s | 2650.1 ± 464.9 s | −46% |
| Total tokens | 30.4 ± 26.0 M | 94.2 ± 17.6 M | −68% |
| List-price comparison | $23.12 ± $17.33 | $61.94 ± $10.74 | −63% |

The one-context PTDD workflow avoids the default's repeated isolated-refactor context cost. The gain is not stable per run: PTDD ranges from 10.9 M to 96.2 M tokens and from $9.46 to $65.09, whereas the default has a narrower relative spread. PTDD is therefore cheaper in expectation in this sample, not a deterministic low-cost path.

## F-4.9.3 — Equal mean correctness hides a PTDD completeness failure

The two workflows have nearly identical mean Correctness (external), and every run passes its internal test suite. Their lower tails differ: PTDD has one run at 0.733, while all 18 default runs remain at or above 0.933.

| Correctness measure | PTDD | Opus default |
|---|---:|---:|
| Mean Correctness (external) | 0.96 ± 0.08 | 0.96 ± 0.03 |
| Minimum Correctness (external) | 0.733 | 0.933 |
| Perfect external runs | 7/10 | 7/18 |
| Internal tests passing | 10/10 | 18/18 |
| Completed within budget | 10/10 | 18/18 |

The PTDD outlier is not an infrastructure failure: it completed within budget, built the CLI, and finished with 59 passing internal tests. It omitted externally verified behavior despite an apparently complete local suite. Consequently, the mean supports no correctness winner, but the default has the stronger observed floor and lower correctness variance.

## F-4.9.4 — Complexity peaks tie despite different code mass and test volume

The decomposition difference does not become a broad static-complexity advantage. Both workflows produce zero detected smells, nearly identical `cognitive_max`s, and overlapping `mccabe_max`s. PTDD emits less production and test code and lower Code Mass (APP), but these quantities do not establish better design on their own.

| Metric | PTDD | Opus default |
|---|---:|---:|
| `cognitive_max` | 2.80 ± 0.63 | 2.78 ± 1.35 |
| `cognitive_avg` | 1.52 ± 0.21 | 1.30 ± 0.29 |
| `mccabe_max` | 3.30 ± 0.95 | 3.39 ± 0.78 |
| Smell Total | 0 | 0 |
| Production LoC | 236.2 ± 22.5 | 264.5 ± 37.6 |
| Test LoC | 457.0 ± 131.8 | 765.4 ± 111.9 |
| Code Mass (APP) | 661.7 ± 26.5 | 859.5 ± 99.3 |

PTDD's lower Code Mass (APP), Production LoC, and Test LoC coexist with larger typical functions and one externally incomplete run. The safest interpretation is a smaller implementation and test surface, not an unqualified quality improvement. The default spends additional code and context on finer decomposition and broader test expression without reducing the already-low complexity peaks.
