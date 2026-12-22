# Source

OpenCode port of the canonical `exact-ptdd-v1-pi` workflow. Content-equivalent to the pi port: Refactor runs inline in the shared context, and `task` is denied so that it cannot be delegated.

Harness adaptations, none of them part of the method: paths point to `.opencode/`; `opencode.json` declares the providers and the tool permissions; `gpt-6.1-sol` is declared by hand because OpenCode 1.15.10 does not list it, with the request options pi sends (`medium` effort, automatic summary, low verbosity). `forceReasoning` is required: without it the SDK does not recognise the model as a reasoning model and silently drops the effort; `bash` is allowed without a pattern list, as on pi and Claude Code, so that no stack command is blocked on one harness only.

Validation status: unmeasured before smoke and fill runs.
