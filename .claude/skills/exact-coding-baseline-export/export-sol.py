#!/usr/bin/env python3
"""Export the promoted SOL/Predictive-TDD line to consumer harness trees."""

from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
import tempfile
import textwrap
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
MATRIX = ROOT / "research/workflow-dev/model-recommendation-matrix.md"
WORKFLOWS = ROOT / "experiments/workflows"
DEFAULT_HARNESSES = ("cc", "pi", "oc", "cursor", "copilot")

# The harness-neutral part of the distribution the lab owns: the per-stack
# project skeletons and the script that installs one. Each entry is copied
# verbatim into the snapshot root and, on --sync-distribution, replaces the same
# entry on every distribution branch. Everything else at the distribution root
# (README intro, .devcontainer/, .gitignore) stays hand-maintained there.
DISTRIBUTION_ROOT = Path(__file__).parent / "distribution-root"
# `.gitattributes` keeps the shell scripts at LF line endings on a Windows
# checkout, where Git for Windows otherwise converts them and bash refuses them.
DISTRIBUTION_ROOT_ENTRIES = (".gitattributes", "setup.sh", "templates")
TEMPLATE_CONTRACT = ("SETUP.md", "install.sh", "verify.sh", "files")


def promoted_source() -> str:
    text = MATRIX.read_text()
    match = re.search(
        r"`(exact-ptdd-[^`]+)` is the universal EXACT Coding default on GPT-5\.6 SOL/pi", text
    )
    if not match:
        raise SystemExit("No promoted SOL default found in model-recommendation-matrix.md")
    return match.group(1)


def source_dir(name: str) -> Path:
    paths = json.loads((WORKFLOWS / "PATHS.json").read_text())
    aliases = json.loads((WORKFLOWS / "ALIASES.json").read_text())
    canonical = aliases.get(name, name)
    relative = paths.get(canonical)
    if not relative:
        raise SystemExit(f"Unknown workflow: {name}")
    result = WORKFLOWS / relative
    if not (result / ".pi").is_dir():
        raise SystemExit(f"SOL source has no .pi tree: {result}")
    return result


def replace_once(text: str, old: str, new: str, label: str) -> str:
    if text.count(old) != 1:
        raise SystemExit(f"SOL export anchor {label!r} occurs {text.count(old)} times")
    return text.replace(old, new)


ST_PAULI_NOTE = ('\n\nThe term *validation test* comes from the St. Pauli School of TDD (Steven\nCollins), whose cycle ends with "finish off with a validation test". There it\ncloses each cycle once a stub has been replaced; here the validation tests form\none block after all driving tests.')


# The lab version that introduced the driving/validation split. Its measurements
# belong to it, not to whatever later version is being exported.
SPLIT_VERSION = "1.2"
SPLIT_SOURCE = "exact-ptdd-v1.2-verification-split-pi"

CHECKED_HEADING = "## State the prediction on the test command"
CHECKED_EVIDENCE = (
    "Stating the prediction on the test command (v1.3) was measured in "
    "`RQ-ptdd-checked-prediction` against v1.2 on Opus 5.6 with Claude Code "
    "(five runs each, Claim Office, TypeScript): no worse in correctness, "
    "mutation score, code quality or cost. Other models were not compared."
)


def has_checked_prediction(predictive: str) -> bool:
    return CHECKED_HEADING in predictive


def consumer_checked_prediction(text: str) -> str:
    """Reframe `TDD_PREDICT` for a project without the lab's event reporter.

    In the lab the stack's reporter records the variable and a script grades it.
    A consumer project has neither, so the promise of a mechanical comparison
    would be false. The variable stays: it puts the prediction in the command the
    human sees, before the result exists.
    """
    text = replace_once(
        text,
        "On the command, it is recorded together with the outcome of that run, and "
        "the two are compared mechanically. You do not grade your own prediction.",
        "On the command, it stands in front of the outcome of that run, where the "
        "human can check it and it cannot be adjusted afterwards. The variable has no "
        "effect on the tests. Compare it with the result yourself, and say so when it was wrong.",
        "checked prediction rationale",
    )
    return replace_once(
        text,
        "- Checks that run no tests, such as type checking and linting, need no variable; "
        "state their prediction as before.",
        "- Checks that run no tests, such as type checking and linting, need no variable; "
        "state their prediction as before.\n"
        "- In a shell that cannot set a variable in front of a command, such as PowerShell, "
        "write the same prediction in your message right before the call.",
        "checked prediction shells",
    )


def consumer_refactor_agent(text: str, checked: bool) -> str:
    """The isolated agent never reads the method file, so it needs the rule itself."""
    if not checked:
        return text
    anchor = (
        "- Before every deterministic check, state a falsifiable prediction; compare it "
        "honestly with the result and investigate mismatches.\n"
    )
    return replace_once(
        text,
        anchor,
        anchor + "- Put the prediction for every test run on the command that starts the tests, as "
        '`TDD_PREDICT="<word>: <detail>" <test command>`. The word is `error` (the tests do not '
        "load or compile), `fail` (at least one test fails; name the message or values) or `pass` "
        "(every test that runs passes). Decide it anew for every run; do not export the variable. "
        "In `a && b`, a variable in front of `a` does not reach `b`. In a shell that cannot set a "
        "variable in front of a command, such as PowerShell, write the prediction right before "
        "the call.\n",
        "refactor agent prediction",
    )


def consumer_predictive(text: str, hitl_path: str) -> str:
    """Add the HITL checkpoints without removing the phase markers.

    Earlier versions stripped `## Red`, `## Green`, `## Refactor` and the
    `Red Phase Complete:` block on the reasoning that a human checkpoint
    replaces the marker as the structural break per cycle. Two problems with
    that. At the `autonomous` Autonomy Level the checkpoint does not stop for
    anything, so removing the marker leaves no break at all — and the exported
    workflow then behaves differently from the one the lab validated, which is
    the one claim an export must not break. And the headings carry their own
    value for whoever reads along: they are what makes the cycle visible in a
    transcript, which is why the Opus/Hybrid export keeps them and reframes
    their table header to "What It Makes Visible".

    So the markers stay verbatim and the checkpoints are additive. What still
    changes is the *framing*: the consumer is told what a marker makes visible,
    never that a pipeline counts it.
    """
    split_intro = (
        "and it stays in the suite to protect that behavior against later changes."
    )
    if split_intro in text:
        # Provenance of the term, for the human reader of the consumer skill.
        # Kept out of the lab prompt: an added line there changes the treatment.
        text = replace_once(text, split_intro, split_intro + ST_PAULI_NOTE,
                            "validation-test provenance")
    checked = has_checked_prediction(text)
    if checked:
        text = consumer_checked_prediction(text)
    text = replace_once(
        text,
        ("Phases are" if checked else "Predictions and phases are")
        + " read mechanically from your output text. Emit these markers verbatim.",
        "Each phase opens with a heading, so the cycle is visible to anyone reading\n"
        "along and the structure holds even at an Autonomy Level that never stops\n"
        "for approval. Emit them verbatim.",
        "markers intro framing",
    )
    if checked:
        # No closing block since v1.3; the checkpoint follows the step's last paragraph.
        red_close = (
            "record that no production change was needed, and do not manufacture a failure.\n"
        )
        red_checkpoint = (
            red_close + f"\nClose the phase by consulting `{hitl_path}` and applying the Red "
            "checkpoint for the active Autonomy Level.\n"
        )
    else:
        red_close = "Close the phase with the `Red Phase Complete:` block and both prediction lines."
        red_checkpoint = (
            f"Close the phase with the `Red Phase Complete:` block and both prediction "
            f"lines. Then consult `{hitl_path}` and apply the Red checkpoint for the "
            f"active Autonomy Level."
        )
    text = replace_once(text, red_close, red_checkpoint, "predictive red close")
    text = replace_once(
        text,
        "**In this workflow the refactoring runs in this context.** Open the phase with\nthe `## Refactor` marker (see below) and emit it also when the review concludes\nthat no refactoring improves the code.",
        f"**The invoking EXACT Coding profile selects the Refactor execution context.**\n"
        f"Apply the Four Rules and domain-boundary contract through that profile's\n"
        f"inline or isolated mechanism. Open the phase with the `## Refactor` marker\n"
        f"(see below) and emit it also when the review concludes that no refactoring\n"
        f"improves the code. After the review, consult `{hitl_path}` and apply the\n"
        f"Refactor checkpoint for the active Autonomy Level.",
        "refactor marker",
    )
    text = replace_once(
        text,
        "This heading is the only signal that the Four Rules review happened. Emit it\nevery cycle, including the cycles where the review changes nothing.",
        "This heading is the only signal that the Four Rules review happened. Emit it\n"
        "every cycle, including the cycles where the review changes nothing — a cycle\n"
        "with no heading is indistinguishable from a cycle where the review was\n"
        "skipped.",
        "refactor heading rationale",
    )
    text = replace_once(
        text,
        "2. Stop feature implementation.\n3. Use the smallest deterministic check",
        f"2. Stop feature implementation and consult `{hitl_path}`. Unless the Autonomy Level is `autonomous`, report the discrepancy and wait for the human's decision.\n3. Use the smallest deterministic check",
        "prediction mismatch HITL",
    )
    return text


def line_version(source: str) -> str:
    """`exact-ptdd-v1.2-verification-split-pi` -> `1.2`."""
    match = re.match(r"exact-ptdd-v(\d+(?:\.\d+)*)", source)
    if not match:
        raise SystemExit(f"Cannot read a PTDD version from {source}")
    return match.group(1)


def consumer_stack(text: str) -> str:
    """Reframe the v1.2 group-name rule for a consumer.

    The lab profiles justify the fixed `validation` group name with "the name
    is how the run is measured" — true in the lab, where tdd-report.py cuts the
    scored chain at that group, and meaningless to a consumer. The name still
    matters there: the method files refer to the group by it.
    """
    return text.replace(
        "The name is how the run is measured; do not translate or extend it:",
        "The workflow refers to the group by this name; do not translate or extend it:",
    )


def consumer_test_list(text: str, hitl_path: str) -> str:
    # v1.6+ has an independent-dimensions cross-check before the summary, and
    # v1.2 adds the driving/validation split, so the continuation step's
    # number varies. Preserve that validated product content; replace only
    # the lab continuation, keeping its step number.
    continuation = re.search(r"^### Step (\d+): Continue the Workflow\n", text, re.M)
    if continuation:
        step = continuation.group(1)
        start = continuation.start()
        end = text.index("## Important Guidelines\n", start)
        replacement = f'''### Step {step}: Verify the Inactive List and Apply the HITL Checkpoint

Predict and run the full suite. Continue only when the inactive list leaves the
suite green; correct the list without implementing behavior if it does not.
Then consult `{hitl_path}`. Apply the Test-List checkpoint for the active
Autonomy Level and wait for explicit approval when required; otherwise continue
to the first Predictive TDD cycle.

'''
        return text[:start] + replacement + text[end:]

    start = text.index("### Step 5: Provide Summary\n")
    end = text.index("## Important Guidelines\n", start)
    replacement = f'''### Step 5: Provide Summary

After creating the test list, provide this summary:

```
Test List Created:
**Feature**: [feature name]
**Test File**: [test file path]
**Tests**: [count]

**Test Cases** (ordered simple -> complex):
1. [first test description]
2. [second test description]
3. [third test description]
...
```

### Step 6: Verify the Inactive List and Apply the HITL Checkpoint

Predict and run the full suite. Continue only when the inactive list leaves the
suite green; correct the list without implementing behavior if it does not.
Then consult `{hitl_path}`. Apply the Test-List checkpoint for the active
Autonomy Level and wait for explicit approval when required; otherwise continue
to the first Predictive TDD cycle.

'''
    return text[:start] + replacement + text[end:]


def refactor_delegation(harness: str) -> str:
    """How the isolated profile tells the main context to delegate the Refactor phase."""
    return {
        "cc": "through the Agent tool with `subagent_type: refactor`",
        "cursor": "through the Task tool with the `refactor` custom agent",
        "copilot": "through the `refactor` custom agent",
        "pi": "through the `subagent` tool with `agent: refactor` and `agentScope: both`",
        "oc": "through the Task tool with the `refactor` custom agent",
    }[harness]


def has_validation_split(predictive: str) -> bool:
    # "## Verification part" is the heading before the 2026-12-08 rename.
    return "## Validation part" in predictive or "## Verification part" in predictive


def exact_coding_skill(config: str, hitl_path: str, source: str, domain_boundary: bool,
                       isolated: bool = False, harness: str = "cc",
                       validation_split: bool = False,
                       checked_prediction: bool = False) -> str:
    boundary_intro = (
        " Refactoring also applies a domain-responsibility review and a mandatory "
        "concrete boundary trial whenever it finds a credible semantic seam."
        if domain_boundary
        else ""
    )
    boundary_step = (
        "\n   - perform the mandatory domain-boundary trial and retain or narrowly undo it based on semantic and test evidence,"
        if domain_boundary
        else ""
    )
    refactor_step = (
        f"after every Green, delegate the Four Rules review {refactor_delegation(harness)}; "
        "invoke it even when Green changed no production code"
        if isolated
        else "review and refactor inline under the Four Rules"
    )
    subagent_note = (
        "\n\nThe subagent never manages checkpoints or waits for the user. The main "
        "context reads its report, verifies Green, and applies the shared Refactor checkpoint."
        if isolated
        else ""
    )
    name = "exact-coding-isolated-refactor" if isolated else "exact-coding"
    version = line_version(source)
    title = (
        f"# EXACT Coding — Predictive TDD v{version} — Isolated Refactor"
        if isolated
        else f"# EXACT Coding — Predictive TDD v{version}"
    )
    if validation_split:
        list_step = (
            "1. Create the complete ordered test list with every future behavior inactive:\n"
            "   the driving tests first, the validation tests after them in their\n"
            "   `validation` group. Then predict and verify that the inactive list\n"
            "   leaves the full suite green."
        )
        cycle_intro = (
            "3. For exactly one driving behavior at a time, follow the Predictive TDD skill:\n"
            "   - reconsider whether the next driving test will still fail, and move it\n"
            "     into the `validation` group before activating it if an earlier\n"
            "     generalization already covers it,\n"
            "   - activate one behavior and reach behavioral Red,"
        )
        closing = (
            "4. When every driving test is active and green, activate the validation\n"
            "   tests one at a time, each predicted to pass, as described under\n"
            "   \"Validation part\" in the Predictive TDD skill.\n"
            "5. Continue until every listed behavior is executable and all applicable gates\n"
            "   from the active stack profile pass.\n"
            "\n"
            "A test already satisfied by an earlier generalization is legitimate evidence,\n"
            "not a gap. If you foresee it before activation, it belongs in the\n"
            "`validation` group. If it surprises you after activation, record the missed\n"
            "prediction. In neither case manufacture a failure or production change."
        )
    else:
        list_step = (
            "1. Create the complete ordered test list with every future behavior inactive,\n"
            "   then predict and verify that the inactive list leaves the full suite green."
        )
        cycle_intro = (
            "3. For exactly one behavior at a time, follow the Predictive TDD skill:\n"
            "   - activate one behavior and reach behavioral Red,"
        )
        closing = (
            "4. Continue until every listed behavior is executable and all applicable gates\n"
            "   from the active stack profile pass.\n"
            "\n"
            "A test already satisfied by an earlier generalization is legitimate evidence.\n"
            "Confirm it and do not manufacture a failure or production change."
        )
    provenance_validation = "The methodology was validated\non GPT-5.6 SOL with pi."
    if validation_split:
        provenance_validation += (
            " The driving/validation split of the test list was measured\n"
            "as non-inferior to that base on GPT-6.1 Sol with pi and on Opus 5.5 with\n"
            "Claude Code."
        )
    if checked_prediction:
        provenance_validation += " " + CHECKED_EVIDENCE
    if isolated:
        intro = (
            f"Refactoring uses the Four Rules of Simple Design in an isolated subagent."
            f"{boundary_intro} This profile deliberately has no APP calculation or "
            "metric-driven end pass."
        )
    else:
        intro = (
            f"Refactoring uses the Four Rules of Simple Design inline.{boundary_intro} This\n"
            "line deliberately has no APP calculation, metric-driven end pass, or refactor\n"
            "subagent."
        )
    return f'''---
name: {name}
description: Predictive Test-Driven Development with a complete up-front test list, falsifiable predictions before deterministic checks, one-test Red-Green-Refactor cycles, domain-responsibility review, and configurable human checkpoints. Invoke when the user explicitly asks for TDD or Predictive TDD. Do NOT invoke for ordinary coding tasks where TDD was not requested.
---

{title}

This is the consumer form of the universal EXACT Coding Predictive-TDD line. It runs in
one shared context: Test List once, then one-test Red-Green-Refactor cycles.
{intro}

## Preparation

1. Read `{config}/skills/test-list/SKILL.md`.
2. Read `{config}/skills/predictive-tdd/SKILL.md`.
3. Determine the project's language and test framework. Read the matching file
   under `{config}/skills/predictive-tdd/stacks/` before changing code.
4. Read the complete specification and establish the applicable baseline gates.

Do not assume TypeScript or Vitest from this orchestration file. Concrete
inactive-test syntax, examples, paths, commands, compiler behavior, and quality
tools belong only to the selected stack profile.

## Sequence

{list_step}
2. Apply the Test-List checkpoint from `{hitl_path}`.
{cycle_intro}
   - state falsifiable predictions before deterministic checks and compare them
     explicitly with reality,
   - apply the Red checkpoint,
   - reach Green with the smallest production change,
   - {refactor_step},{boundary_step}
   - apply the Refactor checkpoint.
{closing}

## Method boundary

This is Predictive TDD, not TCR. Do not create phase commits or use a hard reset
as a phase mechanism. Preserve successful work in the working tree. If a
refactoring trial fails a check or does not improve intent, undo only that trial
before continuing.{subagent_note}

## Human-in-the-loop

`{hitl_path}` is the single source of truth for checkpoints. Its default
`full-hitl` level stops after Test List, Red, and Refactor, and whenever a
prediction is wrong. Green has no default stop.

## Provenance

Exported from the promoted `{source}` workflow. {provenance_validation} Other harness trees ship the
same method; they have been tested manually and in workshops, not in lab batches.
'''


def optional_skills(harness: str) -> dict[str, str]:
    """Step 2b: the user-invoked skills that are not phases of the workflow.

    `end-refactor` is a manual extra, never invoked automatically and never
    wired into the orchestration; `example-mapping` is the requirements
    conversation that runs before the loop; `setup` resolves a loosely named
    stack to a `templates/` directory and runs `setup.sh` with it. cc keeps the
    AskUserQuestion and slash-command wording for example-mapping; every other
    harness gets the neutral port. `setup` is the same on every harness.
    """
    templates = Path(__file__).parent / "templates/optional-skills"
    mapping = "example-mapping-cc.md" if harness == "cc" else "example-mapping-neutral.md"
    return {
        "skills/end-refactor/SKILL.md": (templates / "end-refactor.md").read_text(),
        "skills/example-mapping/SKILL.md": (templates / mapping).read_text(),
        "skills/setup/SKILL.md": (templates / "setup.md").read_text(),
    }


PHASE_SKILLS = ("red", "green", "refactor")


def phase_control_skills(config: str, hitl_path: str, harness: str) -> dict[str, str]:
    """Step 2c: `red`, `green`, `refactor` as single-phase manual controls.

    These carry no method content. Each one names the section of
    `predictive-tdd/SKILL.md` that governs it, states which phase boundary it
    stops at, and adds the one thing a manual invocation needs and the full
    cycle does not: that the invocation itself is the checkpoint, so the phase
    must not run on into the next one regardless of Autonomy Level.
    """
    templates = Path(__file__).parent / "templates/phase-skills"
    execution_context = (
        "Both refactor profiles ship in this tree. If the human named the "
        f"isolated profile, delegate the review {refactor_delegation(harness)} and "
        "verify Green before applying the checkpoint yourself; otherwise refactor "
        "inline in this context."
    )
    out = {}
    for phase in PHASE_SKILLS:
        # `refactor` would collide with the subagent template's name.
        filename = "refactor-phase.md" if phase == "refactor" else f"{phase}.md"
        body = (templates / filename).read_text()
        body = body.replace("{config}", config).replace("{hitl}", hitl_path)
        body = body.replace("{execution_context}", execution_context)
        out[f"skills/{phase}/SKILL.md"] = body
    return out


def hitl(config: str) -> str:
    return '''# Human-in-the-Loop (HITL)

This file is the single source of truth for Predictive TDD checkpoints.

## Autonomy Level

**Current setting:** `full-hitl`

| Level | Stops after |
|---|---|
| `full-hitl` | Test List, Red, Refactor, and prediction mismatch |
| `refactor-only` | Refactor and prediction mismatch |
| `red-only` | Red and prediction mismatch |
| `every-n-tests N` | Every N completed cycles and prediction mismatch |
| `task-end` | End of task; prediction mismatches are reported but do not stop |
| `autonomous` | Never |

Green has no default checkpoint because it is the most mechanical phase.

At a required checkpoint, summarize the evidence and wait for explicit human
approval. After Test List, show the ordered inactive behaviors. After Red, show
the active behavior, prediction, actual result, and why the failure is the
intended behavioral Red. After Refactor, name the Four Rules decision, any
change made, and the passing gates.

When a prediction is wrong, preserve predicted and actual outcomes, stop feature
implementation, and ask whether to investigate or continue. Only `autonomous`
may investigate and resume without waiting.
'''


STACK_LABELS = {
    "typescript-vitest.md": "TypeScript/Vitest",
    "java-junit-maven.md": "Java/JUnit 5/Maven",
    "python-pytest.md": "Python/pytest",
    "rust-cargo.md": "Rust/Cargo",
}

# The base the PTDD line was validated on, before any later branch.
V1_VALIDATION = (
    "Validated on `gpt-5-6-sol-codex` with pi and native Opus 5 with "
    "Claude Code on three stacks: TypeScript/Vitest in "
    "`RQ-test-list-dimensions-replication` (n=10 per workflow and "
    "platform cell on Claim Office), Java/JUnit 5/Maven in "
    "`RQ-exact-coding-java` and Python/pytest in `RQ-exact-coding-python` "
    "(n=5 per cell on Claim Office and Game of Life, each including the "
    "isolated-refactor variant)."
)


def readme(source: str, stamp: str, harnesses: tuple[str, ...], domain_boundary: bool,
           validation_split: bool = False, stack_files: tuple[str, ...] = (),
           checked_prediction: bool = False) -> str:
    version = line_version(source)
    boundary_summary = (
        " It treats domain language as the semantic anchor, tests independently "
        "changing policies with a concrete boundary trial, and keeps or narrowly "
        "undoes the result based on semantic and behavioral evidence."
        if domain_boundary
        else ""
    )
    if source == "exact-ptdd-v1-pi":
        validation = V1_VALIDATION
    elif validation_split:
        validation = (
            "The base line `exact-ptdd-v1-pi` is " + V1_VALIDATION[0].lower()
            + V1_VALIDATION[1:] + " The driving/validation split that "
            f"`{SPLIT_SOURCE}` adds was measured against that base in "
            "`RQ-ptdd-verification-split` (n=5 per cell, Claim Office, "
            "TypeScript/Vitest) on GPT-6.1 Sol with pi and Opus 5.5 with Claude "
            "Code: non-inferior on both, with Correctness (external) 1.00 in every "
            "cell and no validation test ever red. Opus 5.5 pays about 15 % more "
            "time and tokens for it; on Sol it ran faster."
        )
    else:
        validation = (
            "Validated on `gpt-5-6-sol-codex` with pi in "
            "`RQ-stack-profile-extraction-sol` (20/20 fresh runs internally and "
            "externally correct)."
        )
    if checked_prediction:
        validation += " " + CHECKED_EVIDENCE
    split_summary = (
        "\n\nThe test list has two parts. **Driving tests** come first and must fail\n"
        "before they are implemented; each failure justifies the next production\n"
        "change. **Validation tests** follow in a group named `validation`:\n"
        "mostly combinations of rules the driving tests already built, expected to\n"
        "pass on activation. They run only after every driving test is green, each\n"
        "predicted to pass, and stay in the suite as a safety net. Before activating\n"
        "a driving test the workflow asks whether it will still fail and moves it\n"
        "into the validation group if an earlier generalization already covers it.\n"
        "This keeps every Red in the driving part meaningful instead of spending\n"
        "cycles on tests that cannot fail for the right reason."
        if validation_split
        else ""
    )
    checked_summary = (
        "\nFor test runs the prediction stands on the command itself, as\n"
        "`TDD_PREDICT=\"fail: expected 115, received 0\" <test command>`, so you see it before\n"
        "the result. The variable has no effect on the tests."
        if checked_prediction
        else ""
    )
    isolated_split_note = (
        " They were measured on the base line\nwithout the driving/validation "
        "split. With the split (v1.2,\n`RQ-ptdd-v12-refactor`, five models) isolation took about twice as long and\n"
        "cost 1.8 to 3.3 times as much at list price, with correctness unchanged."
        if validation_split
        else ""
    )
    labels = [STACK_LABELS.get(name, name.removesuffix(".md")) for name in stack_files]
    stack_list = (
        ", ".join(labels[:-1]) + " and " + labels[-1] if len(labels) > 1
        else (labels[0] if labels else "no")
    )
    rows = {
        "cc": "| Claude Code | `.claude/` | `/exact-coding` or ask for EXACT Coding |",
        "pi": "| pi | `.pi/` | `/skill:exact-coding` or ask for EXACT Coding |",
        "oc": "| OpenCode | `.opencode/` | `/exact-coding` |",
        "cursor": "| Cursor | `.cursor/` | `/exact-coding` or ask for EXACT Coding |",
        "copilot": "| GitHub Copilot | `.github/` | `/exact-coding` or ask for EXACT Coding |",
    }
    table = "\n".join(rows[h] for h in harnesses)
    return f'''# EXACT Coding — Predictive TDD v{version} — {stamp}

Consumer-ready export of `{source}`, the universal maintained EXACT Coding
Predictive-TDD line.

| Harness | Directory | Invocation |
|---|---|---|
{table}

The workflow creates a complete test list, then runs one-test Predictive
Red-Green-Refactor cycles in one shared context. Before every deterministic
check it states a falsifiable prediction and compares it with reality.{checked_summary}
Refactoring is inline and follows the Four Rules of Simple Design.{boundary_summary}
The loop itself has no APP mass objective, no metric-driven end pass, and no
refactor subagent.{split_summary}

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
cell. They are a direction, not a guarantee for your codebase or your model.{isolated_split_note}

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
The export currently includes {stack_list} profiles.
It removes experiment-specific autonomy,
completion, and measurement content, restores configurable human checkpoints, and gates
the workflow behind explicit invocation.

{validation} The other harness directories ship the same method. They have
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
'''


# Every other permission stays the consumer's decision.
OC_PERMISSION = {"task": {"general": "deny"}}


def write_harness(target: Path, harness: str, predictive: str, test_list: str, stacks: dict[str, str], stamp: str, source: str, subagent_extension: Path | None = None) -> None:
    names = {"cc": ".claude", "pi": ".pi", "oc": ".opencode", "cursor": ".cursor", "copilot": ".github"}
    config = names[harness]
    root = target / config
    hitl_path = {
        "cc": ".claude/skills/exact-coding-shared/human-in-the-loop.md",
        "pi": ".pi/skills/exact-coding-shared/human-in-the-loop.md",
        "copilot": ".github/skills/exact-coding-shared/human-in-the-loop.md",
        "oc": ".opencode/skills/exact-coding-shared/human-in-the-loop.md",
        "cursor": ".cursor/skills/exact-coding-shared/human-in-the-loop.md",
    }[harness]
    pred = consumer_predictive(predictive, hitl_path)
    tests = consumer_test_list(test_list, hitl_path)
    domain_boundary = (
        "## Mandatory domain-boundary trial" in predictive
        and "#### Domain responsibility review" in predictive
    )
    split = has_validation_split(predictive)
    checked = has_checked_prediction(predictive)
    body = exact_coding_skill(
        config, hitl_path, source, domain_boundary, harness=harness, validation_split=split,
        checked_prediction=checked,
    )
    isolated_body = exact_coding_skill(
        config, hitl_path, source, domain_boundary, isolated=True, harness=harness,
        validation_split=split, checked_prediction=checked,
    )

    phase_skills = {
        "skills/predictive-tdd/SKILL.md": pred,
        "skills/test-list/SKILL.md": tests,
    }
    manual_phases = phase_control_skills(config, hitl_path, harness)
    for rel, content in {**phase_skills, **optional_skills(harness), **manual_phases}.items():
        path = root / rel
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(content)
    for filename, content in stacks.items():
        path = root / "skills/predictive-tdd/stacks" / filename
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(consumer_stack(content))

    # The HITL file is shared by both refactor profiles.
    (root / "skills/exact-coding-shared").mkdir(parents=True, exist_ok=True)
    (root / "skills/exact-coding-shared/human-in-the-loop.md").write_text(hitl(config))

    if harness == "oc":
        # OpenCode exposes both profiles as commands rather than skill dirs.
        def strip(s: str) -> str:
            return re.sub(r"\A---\n.*?\n---\n", "", s, count=1, flags=re.S)

        config_json = {
            "$schema": "https://opencode.ai/config.json",
            # The one permission this export sets. Left available, the built-in
            # `general` subagent was handed the whole Red-Green-Refactor loop
            # in 3 of 5 lab runs (RQ-refactor-subagent-oc-vs-pi F-1.14.4). The
            # loop and its checkpoints belong in the main conversation. It has to be project-wide:
            # an agent-scoped rule ends with the command's first turn, and the
            # workflow continues over many.
            "permission": dict(OC_PERMISSION),
            "command": {
                "exact-coding": {
                    "description": "Run EXACT Coding Predictive TDD with inline refactoring.",
                    "template": strip(body),
                },
                "exact-coding-isolated-refactor": {
                    "description": "Run EXACT Coding Predictive TDD with an isolated refactor agent after every Green.",
                    "template": strip(isolated_body),
                },
            },
        }
        # A skill directory is not an invocation mechanism on OpenCode, so the
        # manual phase controls need command entries of their own.
        phase_descriptions = {
            "red": "Run only the Red phase: activate one behavior and reach a predicted behavioral Red.",
            "green": "Run only the Green phase: the smallest production change that satisfies the active test.",
            "refactor": "Run only the Refactor phase: Four Rules review, domain-responsibility review, boundary trial.",
        }
        for phase in PHASE_SKILLS:
            config_json["command"][phase] = {
                "description": phase_descriptions[phase],
                "template": strip(manual_phases[f"skills/{phase}/SKILL.md"]),
            }
        # `/setup TypeScript` must reach the skill with its argument; an
        # OpenCode template only sees the words after the command through
        # $ARGUMENTS.
        setup_body = (Path(__file__).parent / "templates/optional-skills/setup.md").read_text()
        config_json["command"]["setup"] = {
            "description": "Set up the exercise project for a stack named loosely, e.g. /setup TypeScript.",
            "template": strip(setup_body) + "\n## Requested stack\n\n$ARGUMENTS\n",
        }
        (root / "opencode.json").write_text(json.dumps(config_json, indent=2) + "\n")
    else:
        for skill_name, content in (
            ("exact-coding", body),
            ("exact-coding-isolated-refactor", isolated_body),
        ):
            (root / "skills" / skill_name).mkdir(parents=True, exist_ok=True)
            (root / "skills" / skill_name / "SKILL.md").write_text(content)

    # The refactor subagent backs the isolated profile on every harness.
    agent_name = "refactor.agent.md" if harness == "copilot" else "refactor.md"
    (root / "agents").mkdir(parents=True, exist_ok=True)
    (root / "agents" / agent_name).write_text(
        consumer_refactor_agent(
            (Path(__file__).parent / "templates/refactor-agent.md").read_text(), checked
        )
    )

    # pi has no native subagent mechanism; the isolated profile needs the extension.
    if harness == "pi" and subagent_extension is not None:
        shutil.copytree(subagent_extension, root / "extensions/subagent", dirs_exist_ok=True)

    (root / "VERSION").write_text(stamp + "\n")


def validate(target: Path, harnesses: tuple[str, ...]) -> None:
    leaked = re.compile(
        # Lab wording that must never reach a consumer export. Two generations
        # of metric names: the ones the 2026-10 phase-chain migration retired
        # (cycle_count, refactorings_applied, predictions_* — now legacy_* in
        # the corpus) and the ones that replaced them. The guard needs both.
        # Without the second group a workflow mentioning `tdd_discipline` or
        # `red_batch_size` would ship untouched — the names changed, the
        # obligation not to tell the consumer they are being measured did not.
        r"LAB-ONLY|experiment-done|tdd-events|measurement pipeline"
        r"|predictions_correct|predictions_total|cycle_count|refactorings_applied"
        r"|tdd_discipline|test_first_rate|red_batch_|green_batch_|cycles_closed"
        r"|cycles_total|chain_deviations|refactor_events|skip_events|suite_cycles"
        r"|What the Parser Counts|parsed mechanically|Run autonomously"
        r"|how the run is measured|read mechanically",
        re.I,
    )
    for path in target.rglob("*"):
        if path.is_file() and path.suffix in {".md", ".mdc", ".json"}:
            match = leaked.search(path.read_text())
            if match:
                raise SystemExit(f"Lab wording {match.group()!r} leaked into {path}")
    # Every profile the distribution promises. The collection step globs
    # *.md, so a new stack is picked up automatically — this tuple is what
    # makes a MISSING one fail the export instead of shipping silently.
    required_stacks = (
        "typescript-vitest.md", "java-junit-maven.md", "python-pytest.md",
        "rust-cargo.md")
    required_optional = (
        "skills/end-refactor/SKILL.md", "skills/example-mapping/SKILL.md",
        "skills/setup/SKILL.md")
    # A stack profile without a project template is a stack the agent can work
    # in but a participant cannot set up — the gap rust-cargo had until
    # 2026-11. The reverse is as wrong: a template the workflow has no
    # conventions for.
    setup = target / "setup.sh"
    if not setup.is_file() or not setup.stat().st_mode & 0o111:
        raise SystemExit(f"Missing or non-executable setup script: {setup}")
    attributes = target / ".gitattributes"
    if not attributes.is_file() or "*.sh text eol=lf" not in attributes.read_text():
        raise SystemExit(f"Missing LF rule for shell scripts: {attributes}")
    templates = {path.name for path in (target / "templates").iterdir() if path.is_dir()}
    profiles = {name.removesuffix(".md") for name in required_stacks}
    if templates != profiles:
        raise SystemExit(
            f"Project templates and stack profiles differ: templates without a "
            f"profile {sorted(templates - profiles)}, profiles without a template "
            f"{sorted(profiles - templates)}"
        )
    for stack in sorted(templates):
        root = target / "templates" / stack
        for entry in TEMPLATE_CONTRACT:
            if not (root / entry).exists():
                raise SystemExit(f"Template {stack} is missing {entry}")
        for script in ("install.sh", "verify.sh"):
            if not (root / script).stat().st_mode & 0o111:
                raise SystemExit(f"Template script is not executable: {root / script}")
        if not any((root / "files").iterdir()):
            raise SystemExit(f"Template {stack} has an empty files/ directory")
    for harness in harnesses:
        config = {"cc": ".claude", "pi": ".pi", "oc": ".opencode", "cursor": ".cursor", "copilot": ".github"}[harness]
        for filename in required_stacks:
            stack = target / config / "skills/predictive-tdd/stacks" / filename
            if not stack.is_file():
                raise SystemExit(f"Missing stack profile: {stack}")
        # Step 2b: every user-invoked skill ships in every subtree.
        for rel in required_optional:
            skill = target / config / rel
            if not skill.is_file():
                raise SystemExit(f"Missing optional skill: {skill}")
        # Step 2c: the three manual phase controls ship, carry no method of their
        # own, and never run on into the next phase.
        for phase in PHASE_SKILLS:
            skill = target / config / "skills" / phase / "SKILL.md"
            if not skill.is_file():
                raise SystemExit(f"Missing manual phase control: {skill}")
            body = skill.read_text()
            if "manual phase control, not a separate method" not in body:
                raise SystemExit(f"Phase control {phase} lost its manual-control framing: {config}")
            if f"{config}/skills/predictive-tdd/SKILL.md" not in body:
                raise SystemExit(f"Phase control {phase} no longer defers to the method file: {config}")
            if "that invocation is the checkpoint" not in body:
                raise SystemExit(f"Phase control {phase} lost its stop-after-one-phase rule: {config}")
            if "{config}" in body or "{hitl}" in body or "{execution_context}" in body:
                raise SystemExit(f"Phase control {phase} has an unfilled placeholder: {config}")
        # end-refactor is a manual extra: no agent file, no orchestration call.
        if (target / config / "agents/end-refactor.md").exists():
            raise SystemExit(f"end-refactor must not ship as an agent: {config}")
        # Both refactor profiles ship, over one shared HITL file, backed by the agent.
        shared = target / config / "skills/exact-coding-shared/human-in-the-loop.md"
        if not shared.is_file():
            raise SystemExit(f"Missing shared human-in-the-loop file: {shared}")
        agent = target / config / (
            "agents/refactor.agent.md" if harness == "copilot" else "agents/refactor.md"
        )
        if not agent.is_file():
            raise SystemExit(f"Missing refactor subagent: {agent}")
        if harness == "oc":
            commands = json.loads((target / config / "opencode.json").read_text())["command"]
            for key in ("exact-coding", "exact-coding-isolated-refactor", *PHASE_SKILLS, "setup"):
                if key not in commands:
                    raise SystemExit(f"OpenCode is missing the {key} command")
                if "template" not in commands[key]:
                    raise SystemExit(f"OpenCode command {key} has no template")
            permission = json.loads((target / config / "opencode.json").read_text()).get("permission")
            if permission != OC_PERMISSION:
                raise SystemExit(f"OpenCode must deny only the general subagent, got: {permission}")
            if "$ARGUMENTS" not in commands["setup"]["template"]:
                raise SystemExit("OpenCode setup command does not receive the stack argument")
        else:
            for profile in ("exact-coding", "exact-coding-isolated-refactor"):
                skill = target / config / "skills" / profile / "SKILL.md"
                if not skill.is_file():
                    raise SystemExit(f"Missing refactor profile: {skill}")
            isolated = (target / config / "skills/exact-coding-isolated-refactor/SKILL.md").read_text()
            if "isolated subagent" not in isolated:
                raise SystemExit(f"Isolated profile lost its subagent delegation: {config}")
            default = (target / config / "skills/exact-coding/SKILL.md").read_text()
            if "inline" not in default:
                raise SystemExit(f"Default profile is no longer the inline one: {config}")
        if harness == "pi" and not (target / config / "extensions/subagent/index.ts").is_file():
            raise SystemExit("pi export is missing the subagent extension")
        end_refactor = (target / config / "skills/end-refactor/SKILL.md").read_text()
        if "optional, manually invoked" not in end_refactor:
            raise SystemExit(f"end-refactor lost its manual-extra framing: {config}")
        # setup only resolves the name; the script stays the executor.
        setup_skill = (target / config / "skills/setup/SKILL.md").read_text()
        if "./setup.sh <stack>" not in setup_skill or "templates/" not in setup_skill:
            raise SystemExit(f"setup skill no longer hands a templates/ name to setup.sh: {config}")
    oc = target / ".opencode/opencode.json"
    if oc.exists():
        data = json.loads(oc.read_text())
        assert "template" in data["command"]["exact-coding"]
        assert "provider" not in data and "instructions" not in data


def copy_entry(source: Path, dest: Path) -> None:
    """Replace dest with source, keeping file modes (git tracks the exec bit).

    Build output from trying a template out in place is never part of it.
    """
    if dest.is_dir():
        shutil.rmtree(dest)
    elif dest.exists():
        dest.unlink()
    if source.is_dir():
        shutil.copytree(source, dest, ignore=shutil.ignore_patterns(
            "target", "node_modules", ".venv", "__pycache__"))
    else:
        shutil.copy2(source, dest)


def run_git(repo: Path, *args: str, capture: bool = False) -> str:
    result = subprocess.run(
        ["git", "-C", str(repo), *args],
        check=True,
        text=True,
        stdout=subprocess.PIPE if capture else None,
    )
    return result.stdout.strip() if capture else ""


def distribution_fill(source: str, validation_split: bool,
                      checked_prediction: bool = False) -> dict[str, str]:
    """Version-dependent text for the distribution README section."""
    base_promotion = (
        "The Predictive TDD line was promoted after "
        "`RQ-test-list-dimensions-replication` at n=10 per workflow and platform "
        "cell on Claim Office."
    )
    if not validation_split:
        return {
            "{{VERSION}}": line_version(source),
            "{{VERIFICATION_STEP}}": (
                "\nA test already satisfied by an earlier generalization is valid evidence. The\n"
                "workflow confirms it instead of manufacturing a failure.\n"
            ),
            "{{VERSION_MEASUREMENT}}": "",
            "{{PROMOTION_EVIDENCE}}": base_promotion,
        }
    return {
        "{{VERSION}}": line_version(source),
        "{{VERIFICATION_STEP}}": """
The test list has two parts. **Driving tests** run through the cycle above, one
at a time; each must fail first, because that failure is what justifies the
next production change. **Validation tests** sit after them in a group named
`validation`: mostly combinations of rules the driving tests already built.
They are expected to pass on activation, so they cannot drive anything — but
they protect the result against a later change that breaks a combination or
drops an entry.

So the workflow keeps them apart. Before activating a driving test it asks
whether the test will still fail, and moves it into the validation group if
an earlier generalization already covers it. Once every driving test is green,
it activates the validation tests one at a time, each predicted to pass. If
one fails, the split was wrong, and that test gets a full Red-Green-Refactor
cycle of its own.

A test that passes is never a reason to manufacture a failure — expected in the
validation group, a recorded missed prediction in the driving part.

The term *validation test* follows the St. Pauli School of TDD (Steven Collins:
https://nextjournal.com/lomin/st-pauli-school-of-tdd), whose cycle ends with
"finish off with a validation test". There the validation test closes each cycle
after a stub has been replaced; EXACT Coding collects them in one block after the
driving tests.
""",
        "{{VERSION_MEASUREMENT}}": """
#### What the driving/validation split changes

v{version} adds the split to that base. Measured against it on Claim Office,
five runs per cell, TypeScript:

| What we measured | v1, Opus 5.5 | **v{version}**, Opus 5.5 | v1, GPT-6.1 Sol | **v{version}**, GPT-6.1 Sol |
|---|---:|---:|---:|---:|
| Hidden acceptance scenarios passed | 100 % | 100 % | 100 % | 100 % |
| Validation tests per run | — | 20 | — | 33 |
| Validation tests that turned out red | — | 0 | — | 0 |
| Mutation score (higher is better) | 0.94 | 0.92 | 0.90 | 0.94 |
| Cognitive complexity, hardest function¹ | 2.4 | 2.2 | 3.0 | 2.2 |
| Time per task | 15 min | 18 min | 36 min | 27 min |
| Tokens used | 24.4 M | 28.4 M | 9.0 M | 9.8 M |

*(The v1 mutation score on Sol rests on three of its five runs.)*

The split costs nothing in correctness or code quality, and the agent never
misjudged which tests would pass. On Opus 5.5 it costs about 15 % more time and
tokens; on Sol it was faster. What it buys is a cleaner method — every Red in
the driving part means something — not better numbers.

The refactor-profile comparison further up was measured on v1. With the split
(five models, TypeScript) isolation took about twice as long and cost 1.8 to 3.3
times as much at list price, with correctness unchanged.
""".replace("{version}", SPLIT_VERSION)
        + (f"\n#### What stating the prediction on the test command changes\n\n{CHECKED_EVIDENCE}\n"
           if checked_prediction else ""),
        "{{PROMOTION_EVIDENCE}}": (
            base_promotion + " The driving/validation split was promoted after "
            "`RQ-ptdd-verification-split` showed it non-inferior to that base."
        ),
    }


HARNESS_LABELS = {
    "cc": "Claude Code", "pi": "pi", "oc": "OpenCode", "cursor": "Cursor",
    "copilot": "GitHub Copilot",
}


def previous_release(worktree: Path, config: str) -> str:
    """What the branch shipped before this sync, read before it is overwritten."""
    version = None
    readme = worktree / "README.md"
    if readme.is_file():
        match = re.search(r"Predictive TDD v(\d+(?:\.\d+)*)\*\*", readme.read_text())
        version = match.group(1) if match else None
    stamp_file = worktree / config / "VERSION"
    stamp = stamp_file.read_text().strip() if stamp_file.is_file() else None
    if version and stamp:
        return f"Predictive TDD v{version}, distribution {stamp}"
    if version or stamp:
        return f"Predictive TDD v{version}" if version else f"distribution {stamp}"
    return "none on this branch"


def lab_revision(source: str) -> str:
    """The lab commit the export came from, or a plain note when the inputs are dirty.

    Only the source workflow and the exporter itself shape the output, so only
    those decide whether the commit can be named as the origin.
    """
    try:
        sha = subprocess.run(
            ["git", "-C", str(ROOT), "rev-parse", "--short", "HEAD"],
            check=True, text=True, stdout=subprocess.PIPE,
        ).stdout.strip()
        dirty = subprocess.run(
            ["git", "-C", str(ROOT), "status", "--porcelain", "--",
             str(source_dir(source)), str(Path(__file__).parent)],
            check=True, text=True, stdout=subprocess.PIPE,
        ).stdout.strip()
    except (subprocess.CalledProcessError, FileNotFoundError):
        return "agentic_coding_lab (revision unknown)"
    if dirty:
        return f"agentic_coding_lab {sha} plus uncommitted changes to the source or exporter"
    # The commit message is public; the revision it names must be too. A commit
    # that exists only locally can still be rewritten by a rebase before the
    # push — which happened on 2026-10-29 and left the distribution pointing at
    # a sha GitHub did not have (rescued by the tag export/2026-10-29-ptdd-v1.2).
    published = subprocess.run(
        ["git", "-C", str(ROOT), "branch", "-r", "--contains", "HEAD"],
        check=True, text=True, stdout=subprocess.PIPE,
    ).stdout.strip()
    if not published:
        raise SystemExit(
            f"Lab commit {sha} is not on any remote branch. Push the lab before "
            "syncing the distribution, so the revision its commits name exists "
            "publicly and cannot be rewritten by a later rebase."
        )
    return f"agentic_coding_lab {sha}"


def distribution_commit_message(source: str, stamp: str, harness: str, config: str,
                                previous: str, notes: tuple[str, ...], lab: str) -> str:
    version = line_version(source)
    lines = [
        f"feat(workflow): ship EXACT Coding Predictive TDD v{version} ({stamp})",
        "",
        f"Source:   {source}",
        f"From:     {lab}",
        f"Previous: {previous}",
        f"Harness:  {HARNESS_LABELS[harness]} ({config}/)",
        "",
        "What's new:",
    ]
    for note in notes:
        # No hyphen breaks: RQ and workflow ids must stay greppable.
        wrapped = textwrap.wrap(note, width=70, break_on_hyphens=False) or [""]
        lines.append(f"- {wrapped[0]}")
        lines.extend(f"  {line}" for line in wrapped[1:])
    return "\n".join(lines) + "\n"


def sync_distribution(snapshot: Path, repo: Path, source: str, stamp: str,
                      validation_split: bool = False,
                      checked_prediction: bool = False,
                      notes: tuple[str, ...] = ()) -> None:
    if not notes:
        raise SystemExit(
            "Distribution sync needs at least one --note: the commit must say what "
            "this release changes, and that cannot be derived from the diff."
        )
    lab = lab_revision(source)
    if not (repo / ".git").exists():
        raise SystemExit(f"Distribution repo is not a normal git checkout: {repo}")
    if run_git(repo, "status", "--porcelain", capture=True):
        raise SystemExit(f"Distribution repo is dirty: {repo}")
    current_branch = run_git(repo, "branch", "--show-current", capture=True)
    distribution_branches = {
        "main", "harness/pi", "harness/opencode", "harness/cursor", "harness/copilot"
    }
    if current_branch in distribution_branches:
        raise SystemExit("Detach HEAD or check out a non-distribution branch before sync")
    for key in ("user.name", "user.email"):
        if not run_git(repo, "config", "--get", key, capture=True):
            raise SystemExit(f"Distribution repo has no local {key}")

    section = (
        Path(__file__).parent
        / "templates/SOL-DISTRIBUTION-README-SECTION.template.md"
    ).read_text()
    for placeholder, value in distribution_fill(
            source, validation_split, checked_prediction).items():
        section = section.replace(placeholder, value)
    section = section.replace("{{DATE}}", stamp).replace("{{SOURCE_WORKFLOW}}", source)
    if "{{" in section:
        raise SystemExit("Distribution README section has an unfilled placeholder")
    variants = {
        "cc": ("main", "origin/main", ".claude"),
        "pi": ("harness/pi", "origin/harness/pi", ".pi"),
        "oc": ("harness/opencode", "origin/harness/opencode", ".opencode"),
        "cursor": ("harness/cursor", "origin/harness/cursor", ".cursor"),
        "copilot": ("harness/copilot", "origin/harness/copilot", ".github"),
    }
    available = {p.name for p in snapshot.iterdir() if p.is_dir()}
    for harness, (branch, initial_base, config) in variants.items():
        if config not in available:
            continue
        local_exists = subprocess.run(
            ["git", "-C", str(repo), "show-ref", "--verify", "--quiet", f"refs/heads/{branch}"]
        ).returncode == 0
        remote_exists = subprocess.run(
            ["git", "-C", str(repo), "show-ref", "--verify", "--quiet", f"refs/remotes/origin/{branch}"]
        ).returncode == 0
        with tempfile.TemporaryDirectory(prefix=f"exact-sol-{harness}-") as raw:
            worktree = Path(raw) / "worktree"
            if local_exists:
                run_git(repo, "worktree", "add", str(worktree), branch)
            else:
                base = f"origin/{branch}" if remote_exists else initial_base
                run_git(repo, "worktree", "add", "-b", branch, str(worktree), base)
            try:
                previous = previous_release(worktree, config)
                for old in (".claude", ".pi", ".opencode", ".cursor", ".github"):
                    shutil.rmtree(worktree / old, ignore_errors=True)
                shutil.copytree(snapshot / config, worktree / config)
                for entry in DISTRIBUTION_ROOT_ENTRIES:
                    copy_entry(snapshot / entry, worktree / entry)
                readme_path = worktree / "README.md"
                readme = readme_path.read_text()
                marker = "## Agent Configuration\n"
                if marker not in readme:
                    raise SystemExit(f"README marker missing on {branch}")
                intro = readme.split(marker, 1)[0]
                # The intro's stack table is hand-maintained; a template it does
                # not name ships, but nobody reading the README learns about it.
                for stack in sorted(p.name for p in (snapshot / "templates").iterdir()):
                    if f"./setup.sh {stack}" not in intro:
                        print(f"WARNING: README on {branch} does not mention "
                              f"`./setup.sh {stack}`; add it to the stack table",
                              file=sys.stderr)
                readme_path.write_text(intro + section)
                run_git(worktree, "add", "-A")
                changed = subprocess.run(
                    ["git", "-C", str(worktree), "diff", "--cached", "--quiet"]
                )
                if changed.returncode != 0:
                    message = distribution_commit_message(
                        source, stamp, harness, config, previous, notes, lab
                    )
                    run_git(worktree, "commit", "-m", message)
            finally:
                run_git(repo, "worktree", "remove", "--force", str(worktree))
    print(f"distribution={repo}")
    print("distribution_push=not-performed")


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--date", default=date.today().isoformat())
    parser.add_argument("--source")
    parser.add_argument("--harness", action="append", choices=DEFAULT_HARNESSES)
    parser.add_argument("--target", type=Path)
    parser.add_argument("--force", action="store_true")
    parser.add_argument(
        "--sync-distribution",
        type=Path,
        help="Create or update the parallel sol/* branches in EXACT-Coding; never pushes",
    )
    parser.add_argument(
        "--note",
        action="append",
        default=[],
        help="One change this release brings, for the distribution commit message; "
        "repeat per change. Required with --sync-distribution.",
    )
    args = parser.parse_args()
    if args.sync_distribution and not args.note:
        parser.error("--sync-distribution needs at least one --note")
    source = args.source or promoted_source()
    src = source_dir(source) / ".pi"
    harnesses = tuple(args.harness or DEFAULT_HARNESSES)
    # The directory names the exported version, not just the line: a v1.2 source
    # writes `-ptdd-v1.2`, so the folder never contradicts the README inside it.
    target = args.target or ROOT / (
        f"research/workflow-dev/export/{args.date}-exact-coding-ptdd-v{line_version(source)}"
    )
    if target.exists():
        if not args.force:
            raise SystemExit(f"Target exists: {target}; pass --force to replace")
        shutil.rmtree(target)
    target.mkdir(parents=True)

    predictive = (src / "skills/predictive-tdd/SKILL.md").read_text()
    test_list = (src / "skills/test-list/SKILL.md").read_text()
    stack_candidates = (
        src / "skills/predictive-tdd/stacks",
        src / "skills/exact-coding-ptdd/stacks",
    )
    stacks_dir = next((path for path in stack_candidates if path.is_dir()), None)
    if stacks_dir is None:
        checked = ", ".join(str(path) for path in stack_candidates)
        raise SystemExit(f"SOL source has no stack profile directory; checked: {checked}")
    stacks = {
        path.name: path.read_text() for path in sorted(stacks_dir.glob("*.md"))
    }
    if not stacks:
        raise SystemExit(f"SOL source has no stack profiles: {stacks_dir}")
    # The isolated-refactor profile's pi extension lives in the .1 refactor-subagent
    # branch of the promoted source's major version — for every branch of v1, not
    # just v1 itself (exact-ptdd-v1.2-verification-split-pi ->
    # exact-ptdd-v1.1-refactor-subagent-pi).
    subagent_extension = None
    if "pi" in harnesses:
        major = line_version(source).split(".")[0]
        sibling = f"exact-ptdd-v{major}.1-refactor-subagent-pi"
        try:
            candidate = source_dir(sibling) / ".pi/extensions/subagent"
        except SystemExit:
            candidate = None
        if candidate is not None and candidate.is_dir():
            subagent_extension = candidate
        else:
            raise SystemExit(
                f"pi export needs the subagent extension for the isolated profile; "
                f"not found via {sibling}"
            )

    for harness in harnesses:
        write_harness(target, harness, predictive, test_list, stacks, args.date, source, subagent_extension)
    domain_boundary = (
        "## Mandatory domain-boundary trial" in predictive
        and "#### Domain responsibility review" in predictive
    )
    (target / "README.md").write_text(
        readme(source, args.date, harnesses, domain_boundary,
               validation_split=has_validation_split(predictive),
               stack_files=tuple(stacks),
               checked_prediction=has_checked_prediction(predictive))
    )
    (target / "VERSION").write_text(args.date + "\n")
    for entry in DISTRIBUTION_ROOT_ENTRIES:
        copy_entry(DISTRIBUTION_ROOT / entry, target / entry)
    validate(target, harnesses)
    if args.sync_distribution:
        sync_distribution(target, args.sync_distribution.resolve(), source, args.date,
                          validation_split=has_validation_split(predictive),
                          checked_prediction=has_checked_prediction(predictive),
                          notes=tuple(args.note))
    print(f"source={source}")
    print(f"target={target}")
    print("harnesses=" + ",".join(harnesses))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
