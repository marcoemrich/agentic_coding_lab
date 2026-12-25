# EXACT Coding — Predictive TDD v1.3 — 2026-12-25

Consumer-ready export of `exact-ptdd-v1.3-verification-split-checked-prediction-pi`, the universal maintained EXACT Coding
Predictive-TDD line.

| Harness | Directory | Invocation |
|---|---|---|
| Claude Code | `.claude/` | `/exact-coding` or ask for EXACT Coding |
| pi | `.pi/` | `/skill:exact-coding` or ask for EXACT Coding |
| OpenCode | `.opencode/` | `/exact-coding` |
| Cursor | `.cursor/` | `/exact-coding` or ask for EXACT Coding |
| GitHub Copilot | `.github/` | `/exact-coding` or ask for EXACT Coding |

The workflow creates a complete test list, then runs one-test Predictive
Red-Green-Refactor cycles in one shared context. Before every deterministic
check it states a falsifiable prediction and compares it with reality.
For test runs the prediction stands on the command itself, as
`TDD_PREDICT="fail: expected 115, received 0" <test command>`, so you see it before
the result. The variable has no effect on the tests.
Refactoring is inline and follows the Four Rules of Simple Design. It treats domain language as the semantic anchor, tests independently changing policies with a concrete boundary trial, and keeps or narrowly undoes the result based on semantic and behavioral evidence.
The loop itself has no APP mass objective, no metric-driven end pass, and no
refactor subagent.

The test list has two parts. **Driving tests** come first and must fail
before they are implemented; each failure justifies the next production
change. **Validation tests** follow in a group named `validation`:
mostly combinations of rules the driving tests already built, expected to
pass on activation. They run only after every driving test is green, each
predicted to pass, and stay in the suite as a safety net. Before activating
a driving test the workflow asks whether it will still fail and moves it
into the validation group if an earlier generalization already covers it.
This keeps every Red in the driving part meaningful instead of spending
cycles on tests that cannot fail for the right reason.

### The other profile: `exact-coding-isolated-refactor`

Every subtree ships a second entry point alongside `exact-coding`. It is the
same Predictive TDD contract — same test list, same predictions, same Four
Rules and boundary trial — with one difference: the per-cycle refactor runs in
an **isolated subagent** instead of in the shared context. The refactor step
then sees the code as it stands, not the red/green history that produced it.

Invoke it by name (`/exact-coding-isolated-refactor`, or ask for it) in place
of `exact-coding`. Do not run both on the same task.

**Which to pick.** On the measured kata the two land in the same place on
quality and differ on price:

| | `exact-coding` | `exact-coding-isolated-refactor` |
|---|---|---|
| Correctness | equal within noise | equal within noise |
| Mutation score, unit size | equal within noise | equal within noise |
| Wall-clock | baseline | roughly 3–4x |
| Tokens | baseline | roughly 1.6–2.3x |
| List-price cost | baseline | roughly 1.3–2x |

So the shared-context profile is the default, and the isolated one is worth its
price when a fresh-eyes refactor is what you are actually after — a long
session where the cycle history has grown noisy, or a codebase where you want
the refactor judgement made without the memory of how the code got there. It is
not a correctness upgrade; on the runs behind this export it did not buy one.

The figures come from Claim Office on TypeScript with the Opus models, n=5 per
cell. They are a direction, not a guarantee for your codebase or your model. They were measured on the base line
without the driving/validation split. With the split (v1.2,
`RQ-ptdd-v12-refactor`, five models) isolation took about twice as long and
cost 1.8 to 3.3 times as much at list price, with correctness unchanged.

### Manual extra: `end-refactor` (not part of the workflow)

> **You have to start this yourself. The workflow never runs it.**

Every subtree ships `skills/end-refactor/SKILL.md`: a measured cleanup across
the whole `src/` (ESLint smells, cognitive complexity, McCabe, APP mass, one
change at a time). Ask for it by name when a piece of work is finished and you
want more than the inline per-cycle refactor. It is deliberately outside the
loop — it costs noticeably more time and tokens, and Predictive TDD does not
depend on it.

### Manual phase control: `red`, `green`, `refactor`

Invoking `exact-coding` runs the whole loop, stopping only where the Autonomy
Level says to. When you want to drive the cycle yourself, one phase per turn,
invoke the phases by name instead:

| Skill | Runs | Stops |
|---|---|---|
| `red` | Activate one behavior, predict, reach behavioral Red | Before any production change |
| `green` | Smallest production change that satisfies the active test | Before refactoring |
| `refactor` | Four Rules review, domain-responsibility review, boundary trial | Before the next behavior |

These carry no method of their own. Each one points at its section of
`skills/predictive-tdd/SKILL.md` and at the shared human-in-the-loop file, so
the rules you get are the same rules the full loop applies — predictions,
mismatch handling, and the boundary trial included. The one thing they add is
that your invocation *is* the checkpoint: a phase never runs on into the next
one, even at an Autonomy Level that would not have stopped there. Mix freely with
`exact-coding` — the phases read and leave the ordinary working tree, with no
phase commits.

### Optional: Example Mapping before the loop

Every subtree also ships `skills/example-mapping/SKILL.md`, a conversation that
collects business rules and concrete examples before any test is written. It
feeds the test list; it is not a phase of the cycle and is never invoked
automatically.

Language and tool details live exclusively in the profiles under
`skills/predictive-tdd/stacks/`; orchestration and method files are stack-neutral.
The export currently includes Java/JUnit 5/Maven, Python/pytest, Rust/Cargo and TypeScript/Vitest profiles.
It removes experiment-specific autonomy,
completion, and measurement content, restores configurable human checkpoints, and gates
the workflow behind explicit invocation.

The base line `exact-ptdd-v1-pi` is validated on `gpt-5-6-sol-codex` with pi and native Opus 5 with Claude Code on three stacks: TypeScript/Vitest in `RQ-test-list-dimensions-replication` (n=10 per workflow and platform cell on Claim Office), Java/JUnit 5/Maven in `RQ-exact-coding-java` and Python/pytest in `RQ-exact-coding-python` (n=5 per cell on Claim Office and Game of Life, each including the isolated-refactor variant). The driving/validation split that `exact-ptdd-v1.2-verification-split-pi` adds was measured against that base in `RQ-ptdd-verification-split` (n=5 per cell, Claim Office, TypeScript/Vitest) on GPT-6.1 Sol with pi and Opus 5.5 with Claude Code: non-inferior on both, with Correctness (external) 1.00 in every cell and no validation test ever red. Opus 5.5 pays about 15 % more time and tokens for it; on Sol it ran faster. Stating the prediction on the test command (v1.3) was measured in `RQ-ptdd-checked-prediction` against v1.2 on Opus 5.6 with Claude Code (five runs each, Claim Office, TypeScript): no worse in correctness, mutation score, code quality or cost. Other models were not compared. The other harness directories ship the same method. They have
been tested manually and in workshops, not in lab batches.

## Project templates

`templates/` holds one project skeleton per stack profile, and `setup.sh` copies
one of them into an empty project root, installs its tools and runs the example
test: `./setup.sh <stack>`. Each template documents its prerequisites and
commands in `templates/<stack>/SETUP.md`.

The `setup` skill in every harness tree wraps the script: `/setup TypeScript`,
`/setup vitest` or `/setup Rust` (`/skill:setup ...` on pi) lets the agent map
the loose name to one template directory and run `setup.sh` with it. The script
needs bash. On Windows the skill runs it through Git Bash from PowerShell;
Git for Windows must be installed, and the stack's tools must be on the Windows
`PATH`.

## Credits

The Guessing Game and Predictive TDD approach used here is inspired by
[Ted M. Young's Predictive TDD and TDD Game](https://tdd.cards/) and
[Jon Jagger's cyber-dojo](https://cyber-dojo.org/).
