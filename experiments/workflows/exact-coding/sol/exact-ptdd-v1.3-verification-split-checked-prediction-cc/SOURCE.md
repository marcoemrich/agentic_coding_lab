# Source

Branches from `exact-ptdd-v1.2-verification-split-cc`.

The sole treatment is where a prediction is stated. v1.2 asks for a `Red Phase Complete:` text block in which the agent grades its own two predictions. v1.3 drops that block and puts the prediction on the command that runs the tests, as `TDD_PREDICT="error|fail|pass: <detail>"`. The stack's TDD event reporter stores the string next to the outcome of the same run, and `tdd-report.py` grades it.

Why: Claude models from the 5.5 generation on write almost no assistant text, so the block is missing from most runs, and where it does appear on Opus 5.6 it is mostly written in bulk after the checks have run. See `workflows/MARKERS.md`, "Checked predictions".

The slug parts `verification-split` and `checked-prediction` are both measurement contracts read by `tdd-report.py`.

Test list, driving/validation split, dimensions cross-check, stack profiles, domain-boundary trial, narrow undo, the remaining lab markers, and autonomy are unchanged. `predictions_correct` / `predictions_total` read 0 here by construction; use `checked_predictions_*`.

Limits: beyond the outcome word, only a received value is graded (`checked_values_*`), not other stated reasons. On Java a compile error aborts the build before the reporter runs, so an `error` prediction leaves no event. The pi port is `exact-ptdd-v1.3-verification-split-checked-prediction-pi`; there is no OpenCode port.
