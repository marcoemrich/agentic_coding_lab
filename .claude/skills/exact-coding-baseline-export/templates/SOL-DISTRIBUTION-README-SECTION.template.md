## Agent Configuration

This repository distributes **EXACT Coding Predictive TDD v{{VERSION}}** as the universal
maintained workflow: one shared context, falsifiable predictions before
deterministic checks, and inline refactoring under the Four Rules of Simple
Design. The historical Opus/Hybrid branches remain available for reproduction,
but are superseded as the maintained product line.

Each PTDD branch carries exactly one agent configuration. This branch is part
of **Predictive TDD v{{VERSION}}**, distribution version **{{DATE}}**.

| Agent | Predictive TDD branch | Config | Start EXACT Coding with |
|---|---|---|---|
| Claude Code | `main` | `.claude/` | `/exact-coding`, or ask for EXACT Coding |
| GitHub Copilot | `harness/copilot` | `.github/` | `/exact-coding`, or ask for EXACT Coding |
| Cursor | `harness/cursor` | `.cursor/` | `/exact-coding`, or ask for EXACT Coding |
| OpenCode | `harness/opencode` | `.opencode/` | `/exact-coding` |
| pi | `harness/pi` | `.pi/` | `/skill:exact-coding`, or ask for EXACT Coding |

Every branch ships **two refactor profiles**. `exact-coding` is the default;
append `-isolated-refactor` to the same invocation for the subagent variant
(`/exact-coding-isolated-refactor`, `/skill:exact-coding-isolated-refactor`).
See "Choosing a refactor profile" below.

```bash
git checkout main                 # Claude Code
git checkout harness/copilot      # GitHub Copilot
git checkout harness/cursor       # Cursor
git checkout harness/opencode     # OpenCode
git checkout harness/pi           # pi
```

Keeping line and harness combinations on separate branches prevents agents that
scan several vendors' directories from loading duplicate workflows.

### Predictive TDD v{{VERSION}} workflow

The workflow first creates a complete ordered test list with all future
behaviors inactive. It then handles exactly one behavior per cycle:

1. **Red** — activate one behavior, state a falsifiable prediction, and verify
   the behavior fails for the predicted reason.
2. **Green** — make the smallest production change that satisfies it.
3. **Refactor** — review and, where useful, refactor inline under the Four Rules
   of Simple Design.
4. **Close** — predict and run the complete suite and applicable stack gates.
{{VERIFICATION_STEP}}
The Predictive TDD loop deliberately has **no APP mass objective, no refactor
subagent, and no metric-driven end pass**. Those are product-method choices,
not missing port features.

### Choosing a refactor profile

The Refactor phase can run in the main context or in a separate subagent. Both
profiles are otherwise the same workflow over the same files.

| | `exact-coding` (default) | `exact-coding-isolated-refactor` |
|---|---|---|
| Refactor runs | inline, in the main context | in a subagent with a fresh context |
| Cost | baseline | 3–4.5× the time, 2.5× the tokens |
| Structure | good | measurably better |

The subagent sees the code, the tests and the specification, but not the
reasoning that produced the implementation — so it reviews the result rather
than defending it. That is where the structural gain comes from, and it is also
why it costs more: the context has to be rebuilt after every Green.

Measured on Claim Office, ten runs per inline cell and five per isolated cell:

| What we measured | inline | **isolated** | inline | **isolated** |
|---|---:|---:|---:|---:|
| | *Opus 5* | *Opus 5* | *SOL* | *SOL* |
| Hidden acceptance scenarios passed | 99 % | 96 % | 100 % | 100 % |
| Cognitive complexity, hardest function | 2.8 | **2.2** | 3.9 | **2.6** |
| Cognitive complexity, average | 1.47 | **1.13** | 1.83 | **1.24** |
| Average function length (lines) | 5.95 | **4.6** | 6.42 | **4.21** |
| Longest function (lines) | 18.9 | **15.2** | 18.4 | **15.8** |
| Code smells found by the linter | 0 | 0 | 0 | 0 |
| Time per task | 20 min | 92 min | 25 min | 82 min |
| Tokens used | 21.4 M | 48.4 M | 6.9 M | 17.5 M |
| Runs that finished in budget | 100 % | 80 % | 100 % | 100 % |

**Use the default** for everyday work and for anything on a clock. **Use the
isolated profile** when the structure of the result matters more than the bill —
a kata you want to study afterwards, a piece of code that will be read often, a
workshop exercise about refactoring.

Two caveats on the isolated profile: on Opus 5 one of five runs hit our time
budget, and correctness did not improve on either model. It buys structure, not
correctness.

### Manual extra: `end-refactor` (not part of the workflow)

> **You have to start this yourself. The workflow never runs it.**

Every branch ships `skills/end-refactor/SKILL.md`: a measured cleanup across the
whole `src/` (ESLint smells, cognitive complexity, McCabe, APP mass, one change
at a time). Ask for it by name when a piece of work is finished and you want
more than the inline per-cycle refactor. It sits outside the loop on purpose —
it costs noticeably more time and tokens, and Predictive TDD does not depend
on it.

### OpenCode: the `general` subagent is off

`.opencode/opencode.json` denies OpenCode's built-in `general` subagent in this
project. With it available, the agent handed it the whole Red-Green-Refactor
loop in 3 of 5 lab runs. The loop and its checkpoints belong in your main
conversation. No other permission is set. Remove the `permission` entry if you need that subagent for other work.

### Manual phase control: `red`, `green`, `refactor`

Invoking the workflow runs the whole loop and stops where your Autonomy Level
says to. When you want to hold the wheel yourself — one phase per turn — invoke
the phases by name instead: `/red`, `/green`, `/refactor` in Claude Code,
Copilot and OpenCode, the same-named skills in Cursor and pi.

| Skill | Runs | Stops |
|---|---|---|
| `red` | Activate one behavior, predict, reach behavioral Red | Before any production change |
| `green` | Smallest production change that satisfies the active test | Before refactoring |
| `refactor` | Four Rules review, domain-responsibility review, boundary trial | Before the next behavior |

They carry no method of their own. Each points at its section of
`skills/predictive-tdd/SKILL.md` and at the shared human-in-the-loop file, so
you get the same rules the full loop applies — predictions, mismatch handling,
the domain-boundary trial. What they add is that your invocation *is* the
checkpoint: a phase never runs on into the next one, even at an Autonomy Level
that would not have stopped there.

Mix them with the full workflow as you like. The phases read and leave the
ordinary working tree — no phase commits, no reset — so you can hand control
back mid-feature.

### Optional: Example Mapping before the loop

Every branch also ships `skills/example-mapping/SKILL.md`, a conversation that
collects business rules and concrete examples before any test is written:
`/example-mapping` in Claude Code and Copilot, the `example-mapping` skill in
Cursor, OpenCode and pi. It facilitates a session over story, rules, examples
and questions, plus New Story cards for behavior that turns out to belong to a
different story. The result goes to a markdown file. It asks you for the rules
and examples; it does not invent them.

Note that this runs as an **interview**, not as a Three Amigos workshop: since
the domain expert is right there in the conversation, open questions get asked
immediately rather than parked. A red card is what happens when you cannot
answer — not the default move.

Concrete examples are the single biggest lever for getting a task right (see
the measurements below). It feeds the test list and is never invoked
automatically.

### Stack profiles

Workflow methodology and language/tooling are separate. Test syntax, inactive-test
conventions, commands, compiler behavior, and lint advice live only in the stack
profiles. Every branch ships four:

```text
<agent-config>/skills/predictive-tdd/stacks/typescript-vitest.md
<agent-config>/skills/predictive-tdd/stacks/java-junit-maven.md
<agent-config>/skills/predictive-tdd/stacks/python-pytest.md
<agent-config>/skills/predictive-tdd/stacks/rust-cargo.md
```

| Profile | Reads | Test command | Quality gate | Inactive test |
|---|---|---|---|---|
| TypeScript + Vitest | `package.json` | the project's `test` script | type check, lint, smell rules | `it.todo()` |
| Java + JUnit 5 + Maven | `pom.xml` | `mvn test` (wrapper if present) | `mvn pmd:check` | `@Disabled` |
| Python + pytest | `pyproject.toml` | `pytest` | `ruff check` | `@pytest.mark.skip` |
| Rust + Cargo | `Cargo.toml` | `cargo test` | `cargo clippy` | `#[ignore]` |

The TDD orchestration reads the project's manifest first — `package.json`,
`pom.xml`, `pyproject.toml` or `Cargo.toml` — and selects the matching profile before
changing code. It uses only gates the project actually declares — a profile
never invents a plugin or rewrites the build to get a check it prefers.

The exercises in this repository are set up per stack: `./setup.sh
typescript-vitest`, `./setup.sh java-junit-maven` or `./setup.sh python-pytest`
installs the matching skeleton, and the profile follows from what it finds.
Rust has no exercise skeleton yet; point the workflow at an existing Cargo
project and the Rust profile is selected the same way.
Each profile works just as well in any other project on that stack that you
point the workflow at. Adding another language means one more stack profile and
one more template, not another copy of the workflow.

### Why this workflow: what we measured

We did not pick this workflow on gut feeling. We ran AI agents on the same
programming task many times, without anyone intervening, and measured the
resulting code. The task is **Claim Office**, an insurance-claims command-line
tool we wrote ourselves, so the model cannot know it from training. Its spec
contains deliberate ambiguities, and correctness is checked by 15 acceptance
scenarios the agent never sees.

#### The base workflow, ten runs per model

Predictive TDD v1 — the base the shipped version builds on — on the two models
it is validated on. Ten runs per cell, the largest sample in our data.

| What we measured | Opus 5 (Claude Code) | GPT-5.6 SOL (pi) |
|---|---:|---:|
| Hidden acceptance scenarios passed | 99 % | 100 % |
| Internal tests passing | 100 % | 100 % |
| Cognitive complexity, hardest function¹ | 2.8 | 3.9 |
| Cognitive complexity, average¹ | 1.47 | 1.83 |
| Code smells found by the linter | 0 | 0 |
| Average function length (lines) | 5.95 | 6.42 |
| Longest function (lines) | 18.9 | 18.4 |
| Tokens used | 21.4 M | 6.9 M |
| Time per task | 20 min | 25 min |

¹ *Cognitive complexity (SonarJS): roughly, how hard a function is to read.
A value below 5 means every function stays easy to follow.*

Zero linter findings in all twenty runs, and no function that is hard to read
on either model.
{{VERSION_MEASUREMENT}}
#### Structure beats "just use TDD"

The floor is the same agent told only to work test-driven, with no further
structure. Measured on the SOL line with pi; five runs per cell. Lower is
better.

| What we measured | "Just use TDD" | **Predictive TDD** |
|---|---:|---:|
| **GPT-5.6 SOL** | | |
| Hidden acceptance scenarios passed | 100 % | 100 % |
| Cognitive complexity, hardest function¹ | 11.4 | **4.8** |
| Cognitive complexity, average¹ | 3.40 | **2.10** |
| Code smells found by the linter | 4.2 | **0.0** |
| Tokens used | 0.27 M | 4.9 M |
| Time per task | 3.6 min | 18 min |
| **GPT-6 Astra** | | |
| Hidden acceptance scenarios passed | 100 % | 100 % |
| Cognitive complexity, hardest function¹ | 13.8 | **3.2** |
| Cognitive complexity, average¹ | 6.10 | **2.36** |
| Code smells found by the linter | 16.6 | **0.0** |
| Tokens used | 0.53 M | 7.5 M |
| Time per task | 5.7 min | 30 min |

- **"Just use TDD" is not enough.** Without structure the agent writes long,
  deeply branched functions and leaves linter findings behind.
- **Readability is where the workflow pays.** The hardest function drops by a
  factor of two to four, and the average function drops with it — so this is
  not one outlier being smoothed away.
- **Correctness is not where it pays.** On this task both reach 100 %. What
  makes the difference for correctness is the spec (see below), not the loop.
- **It costs tokens and time**, roughly 15× the tokens and 5× the time.

*(These two cells were measured on an earlier version of the same line, before
the test-list cross-check was added. They are the best floor comparison we
have; the base of the shipped version is measured in the table above.)*

#### Concrete examples matter more than any workflow

For getting the task *right*, it matters far less whether tests come before or
after the code than whether the spec contains concrete examples:

| Task | Spec as prose | Spec as examples |
|---|---:|---:|
| Claim Office (Opus 4.7) | 21 % | **97 %** |
| Claim Office (Opus 4.6) | 23 % | **87 %** |

*(Measured on the TDD line that preceded this one. The effect is a property of
the specification, not of the TDD skill — it is why Example Mapping comes
first, and it has held across every model and workflow we have measured it on.)*

#### What these numbers do not show

- The agents ran **unattended**. The shipped workflow stops for your approval by
  default, and many misses we saw are the kind a single clarifying question
  prevents.
- Small, self-contained tasks, no legacy code. The numbers above are the
  **TypeScript** stack. We have measured the same workflow separately on
  **Java**; those results are their own comparison and are not averaged in
  here, because quality tools do not produce comparable numbers across
  languages. The Python and Rust profiles ship with the same method but are
  not yet covered by measurements of their own.
- Results are **per model**. Rankings between workflows have flipped between
  model versions before — including within this workflow line.

### Human-in-the-loop

The default Autonomy Level is `full-hitl`: stop after Test List, Red, and
Refactor, and whenever a prediction is wrong. Green has no default stop. Change
the single setting in the `human-in-the-loop` file beside the TDD workflow (or
under the harness's rules directory for Cursor/OpenCode).

### pi: one extra step

pi has no built-in subagent mechanism. Predictive TDD refactors inline and does
not need one, so nothing extra is required for the workflow itself. **On first
use pi may ask whether you trust the project — say yes**, otherwise project-local
skills are not loaded.

### Copilot: CLI and VS Code

The `harness/copilot` branch runs in both **Copilot CLI** and **VS Code agent
mode** from the same `.github/` tree, in any of the shipped stacks. Skills live in
`.github/skills/`. In the CLI and in VS Code alike the skills appear under `/`.

### Invocation and provenance

The workflow is opt-in. Ordinary coding sessions do not load Predictive TDD
unless you ask for it. Provider credentials, routing, model selection, and
permission policy are intentionally not shipped.

This distribution is generated from
`{{SOURCE_WORKFLOW}}` in the `agentic_coding_lab` repository. {{PROMOTION_EVIDENCE}} Our lab experiments for this method run on **GPT-5.6 SOL
with pi** and **native Opus 5 with Claude Code**, and the numbers in this README
come from those two. Copilot, Cursor and OpenCode ship the same method; we have
tested them by hand and in workshops.

### Credits

The Guessing Game and Predictive TDD approach used here is inspired by
[Ted M. Young's Predictive TDD and TDD Game](https://tdd.cards/) and
[Jon Jagger's cyber-dojo](https://cyber-dojo.org/).

---

Built with EXACT Coding: **EX**ample-guided, **A**I-**C**ollaborative &
**T**est-driven Development.
