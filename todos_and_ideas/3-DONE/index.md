# DONE

* Programming language: Python, Rust
* H: custom kata needed for Example Mapping, but other katas can measure quality
* H: Opus faster than Sonnet
* H: spread lower for v4 than v5
* mix of v4 and v5: subagent only for refactoring
* Parallelization (problem: rate limit?)
* reduce workflow rules
* remove reasoning
## Mutation Testing
* Mutation Testing as metric
* Manual reduction ()
* Optimize skill with: https://github.com/anthropics/skills/blob/main/skills/skill-creator/SKILL.md
## EXACT-Coding workflow optmization, Chris Meta Framework: https://github.com/chdalski/claude_orchestration
Reanalyze-Skill
* Game of Life may be enough for all questions except Example Mapping
* Distinguish between General Research and Workflow Optmization
* Control workflow: oneshot+review and/or refactoring at the end
* Stryker
* reiterate optmization:
 * pep-talk,
 * Emojis,
 * skill-creator,
 * Theory of Mind
 * cuts?
* v8b fix
* https://www.skills.sh/mattpocock/skills/tdd
* Harness (PI, OpenCode, ...)
* Red→Green workflow with refactoring only at the end
* Omakase investigated and excluded from TDD workflow comparisons
* Ponytail investigated, integrated, and evaluated
* Superpowers investigated, integrated, and evaluated
* External TDD workflow candidate analysis and measurement design
* Smaller novel katas (`sphinx-score`, `claim-office-lite`)
* SOL-specific workflow development starting from the lean v3 architecture
* TCR and TCRDD workflows
  - https://github.com/bsene/approvalsTypescript/blob/main/.agents/skills/tcrdd/SKILL.md
  - https://www.skills.sh/bsene/skills/tcrdd
  - https://github.com/xpepper/tcr-skill
  - https://www.skill.fish/skill/tcr-practice-test-commit-revert
* Claim Office reduced for workshop use (`claim-office-lite`)
* Lab switched to English throughout (RQ corpus, glossary, docs, skills, code comments, todos); German kata-design and workshop material moved to the sister repo kata-builder
* Every run in its own isolated container, audit of 2,050 historical runs, 11 contaminated runs removed and
  RQ-oneshot-models refilled. See [experiment-isolation-plan.md](experiment-isolation-plan.md) (2026-12-23).
