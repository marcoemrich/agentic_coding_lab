# Predictive TDD v1.3 — isolated refactoring (pi)

Derived from `exact-ptdd-v1.3-verification-split-checked-prediction-pi` with the
delegation contract and agent assets of `exact-ptdd-v1.2-verification-split-refactor-subagent-pi`.
Only Refactor is isolated; test planning, driving cycles, validation and final
checks stay with the driver.

The `refactor` agent starts with a fresh context and never reads the Predictive
TDD document, so the `TDD_PREDICT` rule is repeated in its own file. Without it
the agent's suite runs would count as `checked_predictions_missing`.

Never compared with v1.2 in an RQ.
