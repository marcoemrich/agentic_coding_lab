# Source

OpenCode port of `exact-ptdd-v1.1-refactor-subagent-pi`, branching from `exact-ptdd-v1-oc`.

The sole treatment is execution context for the per-cycle Refactor phase: it runs in the isolated `refactor` subagent (`.opencode/agents/refactor.md`, `mode: subagent`), launched through OpenCode's built-in `task` tool instead of the pi subagent extension. The contract is unchanged.

`permission.task` allows only `refactor`. With every subagent allowed, the agent handed the whole Red-Green-Refactor loop to OpenCode's built-in `general` subagent in 3 of 5 Claim Office runs (2026-12-22), although Red and Green belong in the main context. pi offers no such agent.

Harness adaptations, none of them part of the method: paths point to `.opencode/`; `opencode.json` declares the providers and the tool permissions; `gpt-6.1-sol` is declared by hand because OpenCode 1.15.10 does not list it, with the request options pi sends (`medium` effort, automatic summary, low verbosity). `forceReasoning` is required: without it the SDK does not recognise the model as a reasoning model and silently drops the effort; `bash` is allowed without a pattern list, as on pi and Claude Code, so that no stack command is blocked on one harness only.

Validation status: unmeasured before smoke and fill runs.
