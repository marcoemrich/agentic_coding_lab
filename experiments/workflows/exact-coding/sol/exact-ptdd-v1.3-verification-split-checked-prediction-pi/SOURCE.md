# Source

pi port of `exact-ptdd-v1.3-verification-split-checked-prediction-cc`, branching from
`exact-ptdd-v1.2-verification-split-pi`.

The sole treatment is where a prediction is stated: on the command that runs the
tests, as `TDD_PREDICT="error|fail|pass: <detail>"`, instead of in a
`Red Phase Complete:` text block. See the Claude Code version's `SOURCE.md` for the
reasoning and the limits, and `workflows/MARKERS.md`, "Checked predictions".

GPT models on pi do write the text block, so there the change repairs no missing
data. The port exists so that one version of the method is maintained for all models.

Never compared with v1.2 on pi in an RQ.
