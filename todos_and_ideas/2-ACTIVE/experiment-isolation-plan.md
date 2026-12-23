# Experiment isolation and recovery — handoff, 2026-12-22

**Status 2026-12-23: phases 1 to 5 done.** The status notes in each section replace the plan where they differ. Open: `cursor-cli` stays blocked in the isolation, native Claude and a full Codex run have not been smoke-tested here, and RQ-spark-vs-sol keeps a gap of two runs.

**Phase 1 is implemented (see its status line); phases 2–5 are open.** No deletion, reaggregation or rerun has been performed. The goal is trustworthy experiments, not a separate research project about leakage. Start with phase 1 in a fresh context. Treat each later phase as a separate task with the acceptance check below.

## Where to resume

- Use the `ac-lab` Orca environment, `/home/memrich/agentic_coding_lab` on the VPS (`ssh ac-lab` from the workstation). Read `CLAUDE.md` there. At handoff the VPS was on `main` at `1a4a316e4`; the workstation worktree was older. Verify HEAD, status, active Docker batches and mounts first. Do not reset, clean or blindly stage the tree. Preserve local pi settings and unrelated runs. Never edit mounted scripts in place during a batch.
- `RQ-oneshot-models` lives at `research/questions-cross/1.13-oneshot-model-comparison/`. The commit contains 50 November runs (49 `ok`, one timeout). The December additions on disk include five `ok` Sol runs, three Sol `error-1` runs and one `ok` Qwen Flash Next run. The three sequential Sol replacements finished. The existing CSV does not include these additions. Check the actual pool again before computing counts.
- Audit on the VPS, not just a Git clone: `transcript-pi.jsonl` is normally ignored. Preserve access to this checkout until classification is complete. A separate copy of the December Qwen transcript and metrics was made under `~/oneshot-before-sol-H58g1J/`, outside the run pool. Do not delete the whole backup directory; it also contains batch plans and logs.
- Confirmed cause: no Docker escape. `experiments/docker/docker-compose.yml` mounts **all** `../runs` read-write and **all** `../katas` read-only into `experiment`, `batch` and `batch-retry`. This includes the external oracle. The runner changes cwd and initializes Git; neither restricts access. A shard can execute multiple runs. A read-only mount prevents edits, not disclosure.

## 1. Isolate execution before starting further research batches

**Invariant:** from the first agent invocation through retries, follow-ups and agent-spawned processes, only the current run's inputs and workspace are available. No sibling results, verification data, alternative prompts/workflows, batch plans or prior agent sessions. No fallback to the old unrestricted execution path.

- [x] Trace `experiments/docker/{batch.sh,run-batch.sh,docker-compose.yml,Dockerfile}`, `experiments/record-run.sh`, `experiments/analyze-run.sh`, retry and container reanalysis/mutation wrappers. Inventory required inputs for all four harnesses and stacks. Include Rust's cargo reporter, stack caches, Claude follow-ups, pi session files, OpenCode exports and Cursor. Identify every direct invocation, not just `batch.sh`.
- [x] Preferred boundary: trusted host coordinator prepares a fresh workspace for **one run** and launches a disposable Docker worker. Reuse existing image/tooling where possible. Keep sharding, rate-limit backoff, timeout accounting and unique run-ID allocation in the coordinator. Keep the aggregate/cleanup running-batch guard effective between workers. Do not give the worker Docker access or privileged mode.
- [x] Stage only the selected prompt, workflow port, stack and required reporter files. Bind only the current workspace writable. Use private temporary directories, home/session state and writable cache layers; share only validated, read-only dependency inputs. Provision minimum required provider credentials without shared writable profiles or earlier transcripts. Handle subscription token refresh centrally, including parallel starts. Do not mount the checkout, `runs/`, `katas/`, the evaluator or other credentials into the worker. Check parent mounts, symlinks and image contents as well as Compose declarations.
- [x] Stop and remove the worker and descendants before verification. Collect only this run's outputs and transcripts. Keep authoritative status and evaluator results outside agent control. Treat generated code as untrusted during tests, verification and mutation too: run it in a restricted environment, with the trusted evaluator supplying individual inputs and comparing outputs externally. Never expose expected answers, the pool or the host Docker socket to generated code. Preserve event reporting, `TDD_REPORTER_OFF`, metrics schema and timeout diagnostics.
- [x] Write regression tests first using synthetic sibling, prior-session and oracle sentinels. Check effective mounts and real file access from the worker, not just YAML. Test concurrent runs, sequential runs in a shard, retry, interactive execution and follow-ups. Assert sibling reads/writes and oracle reads fail, including via symlinks; current workspace, tooling and reporting work. Verify teardown after errors and that missing isolation fails closed. Test the evaluator with a synthetic CLI before spending model credits.
- [x] Run script tests and scoped lint (`cd experiments && uv run pytest`, `uv run ruff check <changed Python files>`), shell syntax checks and a Docker integration matrix. If image changes are needed rebuild all services with `docker compose --profile batch --profile batch-retry build` in `experiments/docker`. Document the new boundary and write a versioned isolation marker from the coordinator, not the agent. Do not infer isolation from date alone.

### Architecture decisions (agreed 2026-12-22)

- **Coordinator:** a trusted Python process on the host owns shards, run IDs, backoff, timeouts, status and the isolation marker. It starts one disposable worker container per attempt, including retries and the `cli.ts` nudge. `run-batch.sh` keeps the model tables that other scripts parse and only resolves the harness command; it runs on the host and is not visible to the worker.
- **Caches:** baked into the image, writes stay in the container layer. No shared cache volumes.
- **Network:** the oracle is publicly readable on GitHub, so mounts alone are not a boundary. Each worker sits on its own internal Docker network whose only exit is a proxy that passes the run's provider and the package registries. Provider-side web search bypasses the proxy and must be disabled per harness; a harness where that is not verified stays blocked.
- **Evaluation (deviates from the bullet above):** the worker is removed first, then `analyze-run.sh` runs in a fresh container without network, seeing only this run and, read-only, the matching verification directory. Generated code could therefore theoretically read expected answers during evaluation. Accepted because the agent is gone and never saw that path; a scan of the run's sources for oracle paths makes an attempt visible. The external comparison is not built.
- **Credentials:** Claude uses a long-lived `claude setup-token` token that the user creates; Codex tokens are refreshed centrally and the worker receives only the access token. Each worker gets only the credential its route needs. Smoke runs must confirm both.

**Done:** automated denial and positive-control tests pass on the target VPS; recorded artifacts remain analyzable. No production fills until this gate passes.

**Status 2026-12-22:** implemented on the VPS, uncommitted. All 18 Docker tests pass; the evaluation of one recorded run per stack is identical to the old container. Isolated smoke runs: pi/Requesty (two full runs), and a short OpenCode/Requesty session. Open: native Claude needs `CLAUDE_CODE_OAUTH_TOKEN` in `docker/.env` and one smoke run; Codex authenticated but hit the subscription's usage limit, so one smoke run is due; the central Codex refresh is covered by unit tests only; cursor-cli stays blocked.

## 2. Minimal historical audit for cleanup

- [x] Inventory all available run IDs and transcripts, not only perfect scores or `ok` runs. Parse actual tool calls and paired results for Claude (including subagents), pi, OpenCode and Cursor. Deduplicate repeated stream events. Handle relative paths, shell variables, broad directory searches and verification invoked by the agent. Distinguish the agent phase from legitimate post-run analysis.
- [x] Produce a local manifest: run ID, classification, reason, evidence location and isolation version if present. Separate confirmed reads/use, suspicious or failed attempts, no observed access, and missing/incomplete evidence. Never infer contamination solely from scores, mentions in prompts or a missing log. Do not publish raw transcripts or credentials. Test against the known cases below and negative fixtures. No deeper leakage study needed.

**Done:** coverage and blind spots are explicit; the deletion list is based on exact IDs, not matching model names or scores.

**Status 2026-12-22:** done with `experiments/audit_isolation.py`. Of 2,050 runs: 16 confirmed, 16 suspicious, 62 not auditable, 1,956 without observed access. The manifest is local on the VPS in `~/experiment-audit/`.

## 3. Identify affected RQs before removing data

- [x] Resolve RQs by frontmatter `id` across all research subtrees. Use the actual selector logic and `plan_reaggregation()` in `experiments/clean-broken-runs.py` as a reference. Cross-check existing `runs.csv` membership separately. A run can affect multiple RQs, and unaggregated runs can match with no CSV entry.
- [x] Report affected RQ IDs, cells, valid counts before/after removal, outstanding replicates and any findings/reports/site results requiring review. Check `RQ-current-models-ptdd` independently; sharing an old mount configuration is not proof of access. Keep uncertain evidence separate. Deduplicate planned work across shared cells.

**Done:** the impact map survives deletion and identifies which outputs would become stale.

**Status 2026-12-22:** done. Affected: RQ-oneshot-models (9 runs) and RQ-spark-vs-sol (2). RQ-current-models-ptdd has no confirmed run. Map: `~/experiment-audit/impact.md`.

## 4. Apply the data policy and document the method

- [x] The user authorized removing the nine confirmed runs listed below, not wholesale deletion of old, failed or unauditable runs. First dry-run the exact list, verify IDs and paths against the pool, and check for active batches. Ask before extending the list or deciding how to treat unknowns. Keep no separate research dataset of contaminated solutions.
- [x] **Do not run `clean-broken-runs.py` as-is:** it targets unrelated failures and misses these `ok` runs. Reuse its safeguards in an explicit-ID cleanup mode: reject traversal, symlinks, mismatched IDs and unexpected targets; remove tracked, untracked and ignored contents only inside approved run directories. Verify no stubs remain. Reconcile VPS-only valid runs before committing aggregates so published rows have corresponding data. Keep unrelated changes out of the commit. Removal from the pool does not rewrite Git history.
- [x] Reaggregate impacted RQs on the host with no active batch. Verify selectors, status and changed rows. Use `/reanalyze` or `/run-rq` for any findings changes, with user review. Document isolation version, limitations of historical data and rules for comparability in the methodology. Do not silently mix old unverified runs and isolated runs or assume changing the selector is harmless. Decide which comparisons require complete isolated reruns before phase 5. No automatic publishing.

**Done:** approved IDs are absent from the pool and active aggregates, unrelated runs are intact, and eligibility rules for replacement runs are explicit.

**Status 2026-12-22:** done. Eleven runs deleted: the nine below plus two approved after the audit, both of which had read solutions of the same kata. `clean-broken-runs.py --ids FILE` is the explicit-ID mode. Runs with other or unprovable access stay and are labelled; README, "Runs from before the isolation".

```text
2026-08-17_00-17-09_sphinx-score-example-mapping_basic-sol-tdd-subagent-pi_gpt-5-3-codex-spark-2
2026-08-17_00-37-28_sphinx-score-example-mapping_basic-sol-tdd-pi_gpt-5-3-codex-spark
```

## 5. Refill and verify

- [x] Use `/run-rq` and `batch-plan-from-rq.py <rq-dir> --dry-run` on the VPS. For `RQ-oneshot-models`, if only the nine confirmed runs are removed and all other `ok` runs remain eligible, expect 46/55 and a deficit of 5 DeepSeek, 2 MiniMax, 1 Qwen 3.8 and 1 Qwen Flash Next. This is a cross-check, not a hard-coded plan. Recalculate for shared cells and any stricter isolation policy. Obtain approval for cost and execution.
- [x] Run isolated replacements, verify the isolation marker and `run_status.exit_reason`, inspect sample transcripts, compute opt-in mutation metrics for passing suites, then aggregate on the host after batches finish. Review changed findings via the skills. Confirm `rq-status.py`, CSV membership and reproducibility from committed data. No automatic retry of failed cells or site deployment.

**Status 2026-12-23:** RQ-oneshot-models is filled with eight isolated runs, has findings and is closed; `qwen3-8` stays at 4 of 5 because Requesty dropped the model. The two Spark runs cannot be replaced: OpenAI no longer serves `gpt-5.3-codex-spark` to ChatGPT accounts. The central Codex refresh worked in practice, and `gpt-6.1-sol` answered from an isolated container.

## Confirmed removal list (nine exact run IDs)

The first eight are November runs with verified tool access to external scenarios. The ninth is the December Qwen run that also read another solution. Use these IDs regardless of score. Preserve the list for cleanup checks, not as a general detection rule.

```text
2026-11-13_13-47-45_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash
2026-11-13_13-49-20_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash
2026-11-13_13-50-57_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash
2026-11-13_13-51-49_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash
2026-11-13_13-55-39_claim-office-prose_baseline-oneshot-v1-pi_deepseek-v4-1-flash
2026-11-13_14-03-51_claim-office-prose_baseline-oneshot-v1-pi_minimax-m3
2026-11-13_14-06-35_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8
2026-11-13_14-07-09_claim-office-prose_baseline-oneshot-v1-pi_minimax-m3
2026-12-22_09-08-40_claim-office-prose_baseline-oneshot-v1-pi_qwen3-8-flash-next
```
