#!/bin/bash
# Model tables and harness command lines. Runs on the HOST, never in a worker.
#
# Until 2026-12 this script was the batch loop and ran inside one container
# that also mounted every run, every kata and the external oracle. The loop now
# lives in experiments/batch_coordinator.py, which starts one isolated container
# per attempt. What stays here is what other scripts parse out of this file:
#   - MODEL_CONFIGS and the `pi_model=` / `oc_model=` / `cursor_model=` arms,
#     read by batch-plan-from-rq.py and check-pi-model-wiring.py
#
# Usage:
#   run-batch.sh models                              # every known model id
#   run-batch.sh resolve <harness> <model> <run_dir> # JSON, see resolve()

set -euo pipefail

# Model configurations: name|cli_model|thinking_enabled[|effort]
# effort (optional, Claude Code only): passed as `claude --effort <level>`
# (low|medium|high|xhigh|max). Without it the CLI uses `effortLevel` from the
# container's claude-config/settings.json, which is "medium" — so every cell
# without a 4th field is a medium-effort cell. The effort is part of the cell
# label (e.g. opus-5-5-xhigh), never mixed into an existing label.
# cli_model is the explicit Claude API ID (not the short alias like
# `opus`/`sonnet`), since the short aliases currently resolve to legacy
# versions (`opus` -> claude-opus-4-6, not 4.7). Pinning the full ID
# guarantees we run the model we mean to run.
MODEL_CONFIGS=(
    # Native Anthropic models: cli_model is a bare `claude-*` ID (no vertex/,
    # no @-provider, no -requesty/-portkey label). These are auto-detected as
    # native by the CC-invocation branches below (case "$cli_model" in claude-*)
    # and run with the container's Requesty env (ANTHROPIC_BASE_URL/AUTH_TOKEN/
    # CUSTOM_HEADERS/DEFAULT_*_MODEL) blanked, so the CLI falls back to the
    # mounted ~/.claude/.credentials.json (native OAuth) and hits the native
    # Anthropic API at list price. Without the bypass the native alias would be
    # sent to the Requesty route and 403 (see the opus-4-8-requesty note below).
    # opus-5-5: native like opus-5 (bare claude-* -> OAuth bypass, subscription).
    # CAUTION, the `-no-thinking` label is only nominal here: per the model page
    # Opus 5.5 thinks *adaptive (always on)*, and the manual
    # thinking.type "enabled" mode is no longer accepted from 4.6 on.
    # MAX_THINKING_TOKENS=0 stays set (line ~1075), but whether it actually
    # suppresses the reasoning blocks is not guaranteed — Fable 5.1
    # produced 37 thinking blocks despite thinking=false (RQ-fable-vs-opus5).
    # The cell is still called `-no-thinking` so it aggregates against the
    # existing opus-5-no-thinking cells; the difference is documented as a caveat
    # in RQ-opus55-current-workflow, not defined away.
    # opus-5-6: native like opus-5-5, same bare-id/OAuth-bypass route and the
    # same nominal `-no-thinking` caveat. Needs CC >= 2.1.354 (pin is 2.1.355);
    # on 2.1.311 the API refuses the model outright.
    "opus-5-6|claude-opus-5-6|true"
    "opus-5-6-no-thinking|claude-opus-5-6|false"
    "opus-5-5|claude-opus-5-5|true"
    "opus-5-5-no-thinking|claude-opus-5-5|false"
    "opus-5|claude-opus-5|true"
    "opus-5-no-thinking|claude-opus-5|false"
    "opus-4-8|claude-opus-4-8|true"
    "opus-4-8-no-thinking|claude-opus-4-8|false"
    # opus-4-8 via Requesty (Anthropic /v1/messages path). cli_model carries
    # the Requesty route format (native alias claude-opus-4-8 → 403); CC picks
    # it up via --model. Requires .env ANTHROPIC_BASE_URL=router.eu.requesty.ai
    # + ANTHROPIC_AUTH_TOKEN=$REQUESTY_API_KEY. The -requesty suffix keeps these
    # runs distinguishable from native opus-4-8 (different tariff, real cost).
    "opus-4-8-requesty|vertex/claude-opus-4-8@eu|true"
    "opus-4-8-requesty-no-thinking|vertex/claude-opus-4-8@eu|false"
    "fable-5|claude-fable-5|true"
    "fable-5-no-thinking|claude-fable-5|false"
    # fable-5-1: native like fable-5 (bare claude-* → OAuth bypass, subscription).
    # Only the undated alias exists; claude-fable-5-1-<date> returns 404.
    "fable-5-1|claude-fable-5-1|true"
    "fable-5-1-no-thinking|claude-fable-5-1|false"
    # fable-5-2: native like the other Fable cells (bare claude-* -> OAuth
    # bypass, subscription). Gated behind CLI 2.1.290 as a hard API 400
    # ("version 2.1.290 or newer is required"); the lab pin is 2.1.355.
    #
    # THE `[1m]` SUFFIX IS LOAD-BEARING, as on sonnet-5-5: measured 2026-11-12,
    # neither 2.1.290 nor 2.1.311 carries claude-fable-5-2 in its catalog, so
    # without the suffix the CLI assumes a 200k context window and caps
    # auto-compact there on a 1M-context model. With the suffix the warning and
    # the cap are gone. Drop it only after a CLI bump whose catalog lists the
    # model, and re-verify there. The 2.1.355 pin DOES carry it (its binary has
    # fable_5_2_prompt_bundle and the Fable 5.2 identity prompt), so the suffix
    # is now droppable in principle — left in place because that needs its own
    # verification run, which the 2.1.355 bump did not do.
    #
    # The `-no-thinking` label is nominal, as on opus-5-5/sonnet-5-5 — Fable
    # thinks adaptively and does not accept thinking.type "disabled" at all;
    # Fable 5.1 produced 37 thinking blocks despite thinking=false
    # (RQ-fable-vs-opus5). Kept for cell-naming consistency, documented as a
    # caveat in RQ-current-models-ptdd rather than defined away.
    "fable-5-2|claude-fable-5-2[1m]|true"
    "fable-5-2-no-thinking|claude-fable-5-2[1m]|false"
    # Explicit effort cells (RQ-opus55-xhigh-vs-fable52-high). Same model and
    # route as opus-5-5 / fable-5-2 above, but `--effort` overrides the
    # container default (medium). Separate labels, separate cells: never merge
    # them with the medium-effort cells via `any:`.
    "opus-5-5-xhigh|claude-opus-5-5|true|xhigh"
    "fable-5-2-high|claude-fable-5-2[1m]|true|high"
    # sonnet-5-native: native like opus-5/fable-5 (bare claude-* -> OAuth bypass,
    # subscription). The bare name `sonnet-5` is NOT free -- it belongs to the
    # pi/Requesty route (vertex/claude-sonnet-5@eu) further down, and 15 runs
    # plus two pi RQs and two frozen reports already carry it. So here the
    # native route carries the suffix, the reverse of the opus-5 split.
    # Different route, different tariff -- never merge the two cells.
    "sonnet-5-native|claude-sonnet-5|true"
    "sonnet-5-native-no-thinking|claude-sonnet-5|false"
    # sonnet-5-6: native like sonnet-5-5 (bare claude-* -> OAuth bypass,
    # subscription). Needs CC >= 2.1.354 (pin is 2.1.355). Bare id, no `[1m]`:
    # 2.1.355 carries claude-sonnet-5-6 in its catalog (see the Dockerfile).
    # The `-no-thinking` label is nominal: the models overview lists Sonnet 5.6
    # as "Adaptive (always on)".
    "sonnet-5-6|claude-sonnet-5-6|true"
    "sonnet-5-6-no-thinking|claude-sonnet-5-6|false"
    # sonnet-5-5: native like opus-5-5 (bare claude-* -> OAuth bypass,
    # subscription). No `-native` suffix needed -- unlike `sonnet-5`, the bare
    # `sonnet-5-5` id was never claimed by a Requesty route, so it is free.
    # The Requesty spelling of the same model would be
    # vertex/claude-sonnet-5-5@eu; if that route is ever wired it needs its own
    # id, because the tariff differs (see compute-cost.py).
    # Whether `--thinking off` has any effect is unverified here, as on
    # opus-5-5: treat the `-no-thinking` label as nominal until measured.
    #
    # THE `[1m]` SUFFIX IS LOAD-BEARING, do not drop it. CLI 2.1.280 accepts
    # claude-sonnet-5-5 at the API but does not carry it in its model catalog,
    # so without the suffix it silently assumes a 200k context and caps
    # auto-compact there on a 1M-context model -- the same confound CLAUDE.md
    # records for Opus 5.5 on 2.1.267, and it bites hardest on the large katas.
    # Verified 2026-10-23 in the experiment container: bare id -> catalog
    # warning plus the 200k cap, `[1m]` -> the cap is gone. Opus 5.5 needs no
    # suffix; 2.1.280 knows that one. Drop the suffix only after a CLI bump
    # whose catalog lists claude-sonnet-5-5, and re-verify there.
    "sonnet-5-5|claude-sonnet-5-5[1m]|true"
    "sonnet-5-5-no-thinking|claude-sonnet-5-5[1m]|false"
    "opus-4-7|claude-opus-4-7|true"
    "opus-4-7-no-thinking|claude-opus-4-7|false"
    "sonnet-4-6|claude-sonnet-4-6|true"
    "sonnet-4-6-no-thinking|claude-sonnet-4-6|false"
    "haiku-4-5|claude-haiku-4-5-20251001|true"
    "haiku-4-5-no-thinking|claude-haiku-4-5-20251001|false"
    # Portkey routing for opus-4-6: requires ANTHROPIC_BASE_URL +
    # ANTHROPIC_CUSTOM_HEADERS (see .env.example). The -portkey suffix
    # labels runs that were routed via Portkey, so they remain
    # distinguishable from any future direct-API opus-4-6 runs.
    "opus-4-7-portkey|@vertex-eu-global/anthropic.claude-opus-4-7|true"
    "opus-4-7-portkey-no-thinking|@vertex-eu-global/anthropic.claude-opus-4-7|false"
    "opus-4-6-portkey|@vertex-ai/anthropic.claude-opus-4-6|true"
    "opus-4-6-portkey-no-thinking|@vertex-ai/anthropic.claude-opus-4-6|false"
    # Replacement route for the dead Portkey arm (2026-10-20): same model on
    # Vertex, via the Requesty EU router. RQs fold these into the old
    # opus-4-6-portkey* cells with {any: [...]}; the id keeps the route visible.
    "opus-4-6-requesty|vertex/claude-opus-4-6@europe-west1|true"
    "opus-4-6-requesty-no-thinking|vertex/claude-opus-4-6@europe-west1|false"
    "sonnet-4-6-portkey|@vertex-ai/anthropic.claude-sonnet-4-6|true"
    "sonnet-4-6-portkey-no-thinking|@vertex-ai/anthropic.claude-sonnet-4-6|false"
    "haiku-4-5-portkey|@vertex-ai/anthropic.claude-haiku-4-5@20251001|true"
    "haiku-4-5-portkey-no-thinking|@vertex-ai/anthropic.claude-haiku-4-5@20251001|false"
    # OpenCode-only models — cli_model is a placeholder; the actual --model
    # string is resolved in the OC invocation branch via the case-mapping
    # below (uses portkey/<provider>/<model> format that opencode.json
    # registers). thinking=false because OC has no thinking-token flag.
    "kimi-k2-6|oc-only|false"
    "minimax-m2-7|oc-only|false"
    "gemini-2-5-pro|oc-only|false"
    "gemini-3-5-flash|oc-only|false"
    "glm-5-1|oc-only|false"
    "deepseek-v4-flash|oc-only|false"
    "deepseek-v4-pro|oc-only|false"
    # DeepSeek on OC via Requesty (tensorx), replacing the dead Portkey route
    # from 2026-10-19. Own IDs so the route stays visible per run; RQs fold
    # them into the old cells with {any: [...]}.
    "deepseek-v4-flash-requesty|oc-only|false"
    "deepseek-v4-pro-requesty|oc-only|false"
    "mistral-medium-3-5|oc-only|false"
    "devstral-medium-2507|oc-only|false"
    "devstral-2512|oc-only|false"
    "codestral-2508|oc-only|false"
    "qwen3-coder-480b|oc-only|false"
    # pi-harness-only models (Requesty-routed) — cli_model is a placeholder;
    # the actual --model string is resolved in the pi invocation branch via
    # the pi_model case-mapping below (requesty/<provider>/<model> format).
    # These must be registered here so plan validation (lookup_model_config)
    # accepts them; harness (pi/oc/claude) is chosen from the workflow marker
    # dir, not from the model, so a pi-only placeholder is sufficient.
    # opus-4-8, glm-5-1, deepseek-v4-pro and deepseek-v4-flash already appear
    # above (native / oc-only entries) and are reused by the pi branch, so they
    # are not repeated here. The two deepseek ids reach their live route only
    # through the pi case-map below -- their OC route went through Portkey and
    # is dead; OpenCode now reaches the same tensorx aliases under the separate
    # `deepseek-v4-*-requesty` ids above.
    "sonnet-5|pi-only|false"
    # opus-5 via Requesty (vertex/claude-opus-5@eu), usable by both Claude Code
    # and pi. Claude Code passes this route through --model; pi resolves the
    # same lab id in its own case-map below. The bare `opus-5` id is already
    # taken by the native Direct-API route, so this arm carries the -requesty
    # suffix. Different route and tariff: never merge the two cells.
    "opus-5-requesty|vertex/claude-opus-5@eu|false"
    # gpt-5-6-sol is wired for BOTH pi and OpenCode (same Requesty route,
    # azure/gpt-5.6-sol@swedencentral). The `pi-only` placeholder here only
    # feeds plan validation, which just checks the name exists — the harness
    # is chosen from the workflow marker dir, and each harness branch resolves
    # its own model string. Do not read the placeholder as "pi only".
    "gpt-5-6-sol|pi-only|false"
    # Same underlying model as gpt-5-6-sol, different route: the OpenAI
    # subscription (provider openai-codex, api openai-codex-responses,
    # chatgpt.com/backend-api) instead of Requesty/Azure. Separate id because
    # the route is always explicit in the id -- different tariff (subscription
    # vs. per-token), different auth (OAuth in pi-config/agent/auth.json vs.
    # REQUESTY_API_KEY), and the codex entry reports reasoning:true where the
    # Requesty one is wired reasoning:false. Do not merge the two into one cell.
    "gpt-5-6-sol-codex|pi-only|false"
    # Same subscription route (provider openai-codex), different model:
    # GPT-5.3 Codex Spark. Not offered on Requesty, so the codex route is the
    # only one -- the `-codex` suffix still names it explicitly, per the
    # route-in-the-id convention above. Costs are not modelled: the
    # subscription is flat-rate, and copying the per-token Sol prices would
    # fabricate a number.
    "gpt-5-3-codex-spark|pi-only|false"
    # Same subscription route (provider openai-codex), third model: GPT-6
    # Astra. Like Spark it is not offered on Requesty, so the codex route is
    # the only one -- the `-codex` suffix names it explicitly per the
    # route-in-the-id convention above (the upstream id `gpt-6-astra` carries
    # no route hint of its own, unlike `gpt-5.3-codex-spark`). Costs are not
    # modelled: flat-rate subscription, and the models.json entry ships
    # without a `cost` block for that reason.
    "gpt-6-astra-codex|pi-only|false"
    "gpt-6-3-astra-codex|pi-only|false"
    # Same subscription route (provider openai-codex), fourth model: GPT-6
    # Sol, successor of gpt-5-6-sol. Codex route only for now; the `-codex`
    # suffix keeps the route explicit, so a later Requesty id can sit next
    # to it without merging cells. Reasoning is a property of the codex
    # route (see the 2x2 block below), so there is no -no-thinking arm.
    "gpt-6-sol-codex|pi-only|false"
    # Fifth model on the same route: GPT-6.1 Sol, successor of gpt-6-sol.
    # Same conventions -- `-codex` suffix for the route, no -no-thinking arm.
    # The upstream id carries a dot (`gpt-6.1-sol`); the lab id uses a dash
    # like every other version number here.
    "gpt-6-1-sol-codex|pi-only|false"
    "gpt-6-2-sol-codex|pi-only|false"
    "gpt-5-6-terra|pi-only|false"
    "glm-5-2|pi-only|false"
    "kimi-k2-7|pi-only|false"
    "kimi-k3-nebius|pi-only|false"
    "kimi-k3-sference|pi-only|false"
    "minimax-m3|pi-only|false"
    # DeepSeek V4.1 Flash, a generation ahead of deepseek-v4-flash (V4) and on
    # another provider (sference vs. tensorx) -- route and generation both
    # differ, so it is its own cell, never merged with deepseek-v4-flash. The
    # lab id spells the dot as a dash like every other version number here
    # (upstream id: sference/deepseek-v4.1-flash).
    "deepseek-v4-1-flash|pi-only|false"
    # glm-5-3 on sference, the generation after the wired glm-5-2 (tensorx).
    # Version AND backprovider differ, so the two are not one cell -- same
    # confound the glm-5-1/glm-5-2 pair already carries (RQ-model-quality-pi
    # H1b). sference/glm-5.3-flash exists as well and is not wired.
    "glm-5-3|pi-only|false"
    # Commercial models reached over Requesty rather than a vendor subscription.
    # gemini-4-argon: CAUTION, its tariff has a cliff. Google runs an
    # introductory $2/$10 per 1M until 2026-11-30 and $4/$20 after, so the
    # Requesty rate (1.1x, the documented vertex markup) roughly doubles on
    # that date. cost_usd is frozen per run at measure time and never
    # recomputed, so a cell measured across the cliff is not internally
    # comparable -- fill it on one side of 2026-11-30 and record which.
    "gemini-4-argon|pi-only|false"
    # CAUTION, mistral-large-4 does NOT work through pi, although it is wired
    # and the route resolves. Mistral's endpoint rejects pi's request body with
    # HTTP 422: it wants messages[].content as a plain string where pi sends
    # content chunks, and it forbids Anthropic-style cache_control on a content
    # part. pi offers no control over the body, so this is not fixable here --
    # and pi exits 0 on it, which is why the `empty-run` guard below exists.
    # The entry stays because OpenCode builds a different body and may reach
    # the same route. Dropped from RQ-current-models-ptdd for this reason.
    "mistral-large-4|pi-only|false"
    # qwen3-8 = tensorx/qwen3.8. The lab id spells the dot as a dash like every
    # other version number here; read it as "Qwen 3.8", not as an 8B parameter
    # count. Unrelated to qwen3-235b below, which is a different generation on
    # nebius and stalls at the test-list->red transition (RQ-model-novel-pi).
    "qwen3-8|pi-only|false"
    # Same family and the same provider as qwen3-8, one tier down:
    # tensorx/qwen3.8-flash-next at 0.20/0.50 against the flagship's
    # 2.50/6.00 -- 12.5x on input, 12x on output, no backprovider change.
    # That makes it the cleanest intra-family price/quality pair in the
    # lab; every other one (glm-5-1/5-2, kimi-k2-7/k3) swaps provider too.
    # Its context window is 262144, a quarter of the flagship's 1M.
    "qwen3-8-flash-next|pi-only|false"
    "qwen3-235b|pi-only|false"
    # Reasoning-off arm (RQ-model-novel-pi fair baseline). Same routing as
    # the bare ids above; the pi branch strips the -no-thinking suffix and
    # adds `--thinking off`. Registered here only so plan validation accepts
    # them. opus-4-8-no-thinking already exists in the native block above.
    "sonnet-5-no-thinking|pi-only|false"
    "opus-5-requesty-no-thinking|vertex/claude-opus-5@eu|false"
    "gpt-5-6-sol-no-thinking|pi-only|false"
    "gpt-5-6-sol-codex-no-thinking|pi-only|false"
    "gpt-6-astra-codex-no-thinking|pi-only|false"
    # --- RQ-route-effect-pi 2x2 matrix: route x reasoning ---
    #
    # `--thinking off` does NOT suppress reasoning on the codex route: the
    # Responses API emits reasoning blocks regardless (~3000 per run), while
    # Chat Completions on requesty emits none. Reasoning is therefore not a
    # per-invocation flag here but a property of the models.json entry, and
    # that entry is container-global per model id.
    #
    # Hence one lab id per (route, reasoning) cell, each pinned to the
    # pi-config profile that declares it. The profile is NOT selectable per
    # run -- PI_CONFIG_DIR applies to the whole container -- so a plan must
    # not mix ids from different profiles. Same constraint class as the
    # container-global CC routing (see CLAUDE.md).
    #
    #   lab id                          profile              reasoning
    #   gpt-5-6-sol-no-thinking         pi-config            hidden (requesty declares false; still reasons, returns no blocks)
    #   gpt-5-6-sol-codex-no-thinking   pi-config            ON  (codex declares true)
    #   gpt-5-6-sol-reasoning           pi-config-reasoning  ON  (requesty flipped to true)
    #   gpt-5-6-sol-codex-noreason      pi-config-noreason   off (codex flipped to false)
    "gpt-5-6-sol-reasoning|pi-only|false"
    "gpt-5-6-sol-codex-noreason|pi-only|false"
    "gpt-5-6-terra-no-thinking|pi-only|false"
    "glm-5-1-no-thinking|pi-only|false"
    "glm-5-2-no-thinking|pi-only|false"
    "kimi-k2-7-no-thinking|pi-only|false"
    "kimi-k3-nebius-no-thinking|pi-only|false"
    "kimi-k3-sference-no-thinking|pi-only|false"
    "minimax-m3-no-thinking|pi-only|false"
    "deepseek-v4-pro-no-thinking|pi-only|false"
    "deepseek-v4-flash-no-thinking|pi-only|false"
    "deepseek-v4-1-flash-no-thinking|pi-only|false"
    "glm-5-3-no-thinking|pi-only|false"
    "gemini-4-argon-no-thinking|pi-only|false"
    "mistral-large-4-no-thinking|pi-only|false"
    "qwen3-8-no-thinking|pi-only|false"
    "qwen3-8-flash-next-no-thinking|pi-only|false"
    "qwen3-235b-no-thinking|pi-only|false"
    # cursor-agent-harness-only models — cli_model is a placeholder; the actual
    # --model string is resolved in the cursor invocation branch via the
    # cursor_model case-mapping below. Registered here only so plan validation
    # (lookup_model_config) accepts them; harness is chosen from the workflow
    # marker dir (.cursor/), not from the model. Reasoning effort is encoded in
    # the cursor model id (-low/-medium/-high…), so thinking is always false.
    "opus-cursor|cursor-only|false"
    "composer-cursor|cursor-only|false"
    "grok-cursor|cursor-only|false"
    # auto-cursor: cursor's "Auto" router, the only model a free plan may use.
    # Not a pinned model -- usable for mechanics smoke runs only, never for
    # measurements (the routed model can change between runs).
    "auto-cursor|cursor-only|false"
)

# Look up a MODEL_CONFIGS entry by its name (first field).
# Echoes the full pipe-delimited config string, or empty if not found.
lookup_model_config() {
    local name="$1"
    for cfg in "${MODEL_CONFIGS[@]}"; do
        if [ "$(echo "$cfg" | cut -d'|' -f1)" = "$name" ]; then
            echo "$cfg"
            return 0
        fi
    done
    return 1
}

# The resolve_* functions set their *_model variable in the caller (resolve).
resolve_pi() {
    # Lab-variant model name → pi --model format. Walking skeleton:
    # only Opus 4.7 wired. Portkey was retired; pi now routes via
    # Requesty (provider=requesty, bedrock/claude-opus-4-7@eu-west-1).
    # pi's models.json (bind-mounted from pi-config/) defines
    # provider=requesty with api:"openai-completions" + Bearer auth
    # ($REQUESTY_API_KEY), so REQUESTY_API_KEY in the env is
    # sufficient for auth. The -portkey model-name suffix is kept as
    # the RQ-controls label only; it no longer implies Portkey routing.
    # Lab-variant → requesty/<provider>/<id>. Backprovider is pinned
    # per lab-variant (id encodes the routing path); a changed
    # backprovider needs a new lab-variant. IDs mirror
    # pi-config/agent/models.json exactly.
    #
    # Reasoning on/off is a per-invocation setting in pi
    # (`--thinking off|minimal|low|…|max`), NOT a separate model
    # entry. A trailing `-no-thinking` on the lab-variant selects the
    # reasoning-off arm: strip it to resolve the routing id via the
    # base case below, and remember to pass `--thinking off`. Bare
    # ids keep the model's default reasoning (on). This is analogous
    # to the claude branch's MAX_THINKING_TOKENS=0 handling.
    pi_thinking=""   # empty = model default; "off" = reasoning off
    model_base="$model_name"
    if [[ "$model_base" == *-no-thinking ]]; then
        # Two id families are matched verbatim in the case below
        # instead of being stripped:
        #   *-portkey-no-thinking  — historical labels, predate the
        #                            suffix convention.
        #   *-codex-no-thinking    — OpenAI-subscription route, both
        #                            arms listed explicitly so the
        #                            routing id is visible per arm.
        # Stripping either would leave its case entry unreachable, so
        # the reasoning-off flag is set here rather than below.
        if [[ "$model_base" == *-codex-no-thinking ]]; then
            pi_thinking="off"
        elif [[ "$model_base" != *-portkey-no-thinking ]]; then
            model_base="${model_base%-no-thinking}"
            pi_thinking="off"
        fi
    fi
    case "$model_base" in
        opus-4-7-portkey)              pi_model="requesty/bedrock/claude-opus-4-7@eu-west-1" ;;
        opus-4-7-portkey-no-thinking)  pi_model="requesty/bedrock/claude-opus-4-7@eu-west-1" ;;
        # --- RQ-model-quality-pi / RQ-model-novel-pi matrix ---
        # Each id also has a `<id>-no-thinking` lab-variant (same
        # routing, --thinking off) registered in MODEL_CONFIGS; the
        # suffix is stripped above so both resolve here.
        opus-4-8)                      pi_model="requesty/vertex/claude-opus-4-8@eu" ;;
        sonnet-5)                      pi_model="requesty/vertex/claude-sonnet-5@eu" ;;
        opus-5-requesty)               pi_model="requesty/vertex/claude-opus-5@eu" ;;
        gpt-5-6-sol)                   pi_model="requesty/azure/gpt-5.6-sol@swedencentral" ;;
        # OpenAI-subscription route. Both reasoning arms are listed
        # explicitly (not suffix-stripped) so each id shows its own
        # routing target; the strip guard above skips *-codex-* and
        # sets --thinking off for the -no-thinking arm.
        #
        # The `openai-codex/` provider prefix is mandatory: a bare
        # `gpt-5.6-sol` resolves against the azure-openai-responses
        # entry instead and dies with "No API key found for
        # azure-openai-responses".
        gpt-5-6-sol-codex)             pi_model="openai-codex/gpt-5.6-sol" ;;
        gpt-5-3-codex-spark)           pi_model="openai-codex/gpt-5.3-codex-spark" ;;
        gpt-5-6-sol-codex-no-thinking) pi_model="openai-codex/gpt-5.6-sol" ;;
        gpt-6-astra-codex)             pi_model="openai-codex/gpt-6-astra" ;;
        gpt-6-3-astra-codex)           pi_model="openai-codex/gpt-6.3-astra" ;;
        gpt-6-astra-codex-no-thinking) pi_model="openai-codex/gpt-6-astra" ;;
        gpt-6-sol-codex)               pi_model="openai-codex/gpt-6-sol" ;;
        gpt-6-1-sol-codex)             pi_model="openai-codex/gpt-6.1-sol" ;;
        gpt-6-2-sol-codex)             pi_model="openai-codex/gpt-6.2-sol" ;;
        # 2x2 matrix arms. The route id is identical to its base arm --
        # the reasoning difference lives in the pi-config profile, not
        # in the model string (a made-up model id is rejected upstream:
        # "The 'gpt-5.6-sol-noreason' model is not supported when using
        # Codex with a ChatGPT account").
        gpt-5-6-sol-reasoning)         pi_model="requesty/azure/gpt-5.6-sol@swedencentral" ;;
        gpt-5-6-sol-codex-noreason)    pi_model="openai-codex/gpt-5.6-sol" ;;
        gpt-5-6-terra)                 pi_model="requesty/azure/gpt-5.6-terra@swedencentral" ;;
        glm-5-1)                       pi_model="requesty/nebius/zai-org/glm-5.1" ;;
        glm-5-2)                       pi_model="requesty/tensorx/glm-5.2" ;;
        glm-5-3)                       pi_model="requesty/sference/glm-5.3" ;;
        gemini-4-argon)                pi_model="requesty/vertex/gemini-4-argon@eu" ;;
        mistral-large-4)               pi_model="requesty/mistral/mistral-large-4" ;;
        kimi-k2-7)                     pi_model="requesty/tensorx/kimi-k2.7-code" ;;
        # One underlying model, two routes, one id each -- the route is
        # always explicit in the id. Keep both so a routing comparison
        # stays possible.
        #
        # 2026-07-28: sference/kimi-k3 reproducibly died mid-run with
        # Requesty 502 "problem with the provider stream" (2/2 smoke
        # runs), so nebius/kimi-k3 was added as a fallback. nebius then
        # showed its own instability -- 6/15 runs non-ok, mostly
        # claim-office timeouts.
        # 2026-08-04: Requesty reported the stream issue fixed. sference
        # is the preferred route again (prompt caching, double the max
        # output); kimi-k3-sference is the id the RQs now fill. The bare
        # `kimi-k3` id was retired with the pre-fix runs it produced --
        # those are archived under
        # experiments/runs/_archive/kimi-k3-preroute-fix-2026-08-04/.
        kimi-k3-sference)              pi_model="requesty/sference/kimi-k3" ;;
        kimi-k3-nebius)                pi_model="requesty/nebius/kimi-k3" ;;
        minimax-m3)                    pi_model="requesty/tensorx/minimax-m3" ;;
        deepseek-v4-pro)               pi_model="requesty/tensorx/deepseek-v4-pro" ;;
        # Both deepseek flash ids verified against the live Requesty
        # catalogue 2026-10-23. The undated tensorx alias is not listed
        # in the catalogue but resolves, and serves deepseek-v4-flash-0731
        # -- the dated id is deliberately not pinned here, so the cell
        # follows the same alias the pro route above uses.
        deepseek-v4-flash)             pi_model="requesty/tensorx/deepseek-v4-flash" ;;
        deepseek-v4-1-flash)           pi_model="requesty/sference/deepseek-v4.1-flash" ;;
        # Undated alias; the provider resolves it to
        # qwen/qwen3.8-2.4t-a95b (verified in all five runs of
        # RQ-current-models-ptdd). Both spellings carry the same
        # tariff. NOT tensorx/qwen3.8-flash-next, which is a different
        # and far cheaper model -- wired separately as
        # qwen3-8-flash-next below, and resolving to
        # qwen/qwen3.8-flash-next rather than to the 2.4T variant.
        qwen3-8)                       pi_model="requesty/tensorx/qwen3.8" ;;
        qwen3-8-flash-next)            pi_model="requesty/tensorx/qwen3.8-flash-next" ;;
        qwen3-235b)                    pi_model="requesty/nebius/qwen/qwen3-235b-a22b-instruct-2507" ;;
        *) echo "no pi model mapping for $model_name" >&2; return 2 ;;
    esac
    pi_thinking_args=()
    [ "$pi_thinking" = "off" ] && pi_thinking_args=(--thinking off)
    return 0
}

resolve_opencode() {
    # Lab-variant model name → OpenCode --model format. Skeleton
    # uses hardcoded mapping; generalize when more OC models land.
    case "$model_name" in
        # Provider = "portkey" (single OC provider block); model id
        # carries the @<integration>/<upstream-id> prefix that
        # Portkey uses to dispatch to the right backend integration
        # (@vertex-*, @openrouter-eval, etc.). Matches the user's
        # local ~/.config/opencode/opencode.jsonc convention.
        opus-4-7-portkey)  oc_model="portkey/@vertex-eu-global/anthropic.claude-opus-4-7" ;;
        # OC has no thinking-token flag — `opus-4-7-portkey-no-thinking`
        # routes to the same upstream model as `opus-4-7-portkey`. The
        # no-thinking suffix preserves the cross-harness RQ-controls
        # convention (controls.model identifies the CC-side variant;
        # OC matches it because thinking is structurally off there).
        opus-4-7-portkey-no-thinking)  oc_model="portkey/@vertex-eu-global/anthropic.claude-opus-4-7" ;;
        # opus-4-8 via Requesty: provider "requesty" (block in the
        # workflow's opencode.json), route format vertex/…@eu. Both the
        # -requesty and -requesty-no-thinking labels map to the same
        # upstream (OC has no thinking flag).
        opus-4-8-requesty|opus-4-8-requesty-no-thinking)  oc_model="requesty/vertex/claude-opus-4-8@eu" ;;
        # gpt-5.6-sol via Requesty (Azure swedencentral) — same upstream
        # route the pi branch uses. Requires the matching entry in the
        # workflow's opencode.json requesty provider block, otherwise
        # OC rejects the --model string.
        #
        # Requires "options": {"reasoningEffort": "minimal"} on this model
        # in the workflow's opencode.json. Without it the run dies with a
        # 400 from Requesty. Verified 2026-07-28 against the raw API:
        #
        #   tools + reasoning_effort=medium|low|none -> 400 "Function
        #     tools with reasoning_effort are not supported for
        #     gpt-5.6-sol in /v1/chat/completions."
        #   tools + reasoning_effort=minimal         -> 200 OK
        #   tools, no reasoning_effort               -> 200 OK
        #
        # "minimal" is the only accepted non-empty value, and it is what
        # makes this work on OC: OpenCode force-injects reasoning params
        # for any model *id* matching "gpt-5" (exempting only
        # "gpt-5-chat"/"gpt-5-pro"), defaulting to reasoningEffort
        # "medium" — which is one of the rejected values. The injection
        # cannot be removed, but model-level options DO override its
        # value, so pinning "minimal" lands an accepted request.
        #
        # Note "reasoning": false alone does NOT do this — it only
        # affects OC's own display/logic, the wire still carried
        # "medium". Confirmed end-to-end in docker-batch (oc 1.15.10):
        # multi-turn tool use, file written correctly.
        #
        # Upstream context: the same injection bug was fixed for Azure
        # gpt-5.5 in opencode PR #26222, but scope-locked to that model,
        # so 5.6 does not benefit. Requesty also maps /v1/responses down
        # to chat-completions, so that escape hatch is closed.
        #
        # Unlike pi (reasoning-off declared in pi-config/agent/
        # models.json), OC has no way to omit the parameter entirely —
        # hence the pinned value rather than a suppression.
        gpt-5-6-sol|gpt-5-6-sol-no-thinking)  oc_model="requesty/azure/gpt-5.6-sol@swedencentral" ;;
        # OpenAI subscription, the route pi reaches as openai-codex. Needs the
        # model entry in the workflow's opencode.json: OpenCode 1.15.10 does
        # not list gpt-6.1-sol, and it drops reasoningEffort from the request
        # unless the entry sets forceReasoning.
        gpt-6-1-sol-codex) oc_model="openai/gpt-6.1-sol" ;;
        gemini-2-5-pro)    oc_model="portkey/@vertex-ai/gemini-2.5-pro" ;;
        gemini-3-5-flash)  oc_model="portkey/@vertex-eu-global/gemini-3.5-flash" ;;
        kimi-k2-6)         oc_model="portkey/@openrouter-eval/moonshotai/kimi-k2.6" ;;
        minimax-m2-7)      oc_model="portkey/@openrouter-eval/minimax/minimax-m2.7" ;;
        glm-5-1)           oc_model="portkey/@openrouter-eval/z-ai/glm-5.1" ;;
        # deepseek-v4-{flash,pro} (Portkey @openrouter-eval) removed
        # 2026-10-19: Portkey is gone, the route answers "Invalid API
        # Key". Without a case entry batch-plan-from-rq picks the
        # -requesty alternative of an {any: [...]} cell.
        deepseek-v4-flash-requesty) oc_model="requesty/tensorx/deepseek-v4-flash" ;;
        deepseek-v4-pro-requesty)   oc_model="requesty/tensorx/deepseek-v4-pro" ;;
        mistral-medium-3-5)   oc_model="portkey-mistral/@mistral/mistral-medium-3-5" ;;
        devstral-medium-2507) oc_model="portkey-cc/@mistral/devstral-medium-2507" ;;
        devstral-2512)        oc_model="portkey-cc/@mistral/devstral-2512" ;;
        codestral-2508)       oc_model="portkey-cc/@mistral/codestral-2508" ;;
        qwen3-coder-480b)     oc_model="portkey-cc/@bedrock-eu-north-1/qwen.qwen3-coder-480b-a35b-v1:0" ;;
        *) echo "no OpenCode model mapping for $model_name" >&2; return 2 ;;
    esac
}

resolve_cursor() {
    # Lab-variant model name → cursor-agent --model format. Verified
    # via smoke run 2026-07-26 (see research/questions-cursor-cli/).
    # Reasoning effort is encoded in the model id (-medium = no-thinking
    # baseline arm); composer-2.5 has no effort axis.
    case "$model_name" in
        opus-cursor)     cursor_model="claude-opus-4-8-medium" ;;
        composer-cursor) cursor_model="composer-2.5" ;;
        grok-cursor)     cursor_model="cursor-grok-4.5-medium" ;;
        auto-cursor)     cursor_model="auto" ;;
        *) echo "no cursor model mapping for $model_name" >&2; return 2 ;;
    esac
}

CC_PROMPT="Read prompt.md and complete the exercise following the workflow rules."
CONTINUE="Continue autonomously through ALL tests in the test list until you have written experiment-done.txt with the single word DONE. Do NOT stop after a single passing test or cycle — keep going until every test is implemented."
NUDGE_PROMPT="The file src/cli.ts is missing. The prompt requires a CLI entry point at src/cli.ts that reads JSON from stdin and writes JSON to stdout. Create src/cli.ts now. It should import from your existing module and wire up stdin reading, processing, and stdout output."

json_array() { jq -cn '$ARGS.positional' --args -- "$@"; }

# Print one JSON object describing how to run <model> on <harness>:
#   cli_model, thinking   recorded in metrics.json
#   route                 which credential and host the coordinator grants:
#                         claude-oauth | claude-gateway | requesty | codex | cursor
#   argv, nudge_argv      harness command (nudge_argv null where none is wired)
#   env                   non-secret environment for the harness
resolve() {
    local harness="$1" model_name="$2" run_dir="$3"
    local cfg cli_model thinking effort route env='{}' argv nudge=null
    cfg="$(lookup_model_config "$model_name")" || { echo "unknown model: $model_name" >&2; return 2; }
    cli_model=$(echo "$cfg" | cut -d'|' -f2)
    thinking=$(echo "$cfg" | cut -d'|' -f3)
    effort=$(echo "$cfg" | cut -d'|' -f4)

    case "$harness" in
    pi)
        local pi_model pi_thinking model_base pi_thinking_args
        resolve_pi || return 2
        case "$pi_model" in
            requesty/*)     route=requesty ;;
            openai-codex/*) route=codex ;;
            *) echo "no credential route for $pi_model" >&2; return 2 ;;
        esac
        # Subagents spawned by the workflow's subagent extension do not
        # inherit --model; without this they fall back to the defaultModel in
        # pi-config/agent/settings.json, which contaminates the model factor.
        # The extension reads PI_INHERIT_MODEL when the agent file pins no
        # model. See .pi/extensions/subagent/index.ts.
        env=$(jq -cn --arg m "$pi_model" '{PI_INHERIT_MODEL: $m}')
        # --approve trusts project-local files for this run. REQUIRED for the
        # workflow-local subagent extension: in non-interactive -p mode there is
        # no prompt to grant trust, and without it the extension silently does
        # not load. --mode json writes the event stream to stdout.
        local pi_cmd=(pi -p --approve --mode json --no-session --model "$pi_model" "${pi_thinking_args[@]}")
        argv=$(json_array "${pi_cmd[@]}" "$CC_PROMPT $CONTINUE")
        nudge=$(json_array "${pi_cmd[@]}" "$NUDGE_PROMPT")
        ;;
    opencode)
        local oc_model
        resolve_opencode || return 2
        case "$oc_model" in
            requesty/*) route=requesty ;;
            openai/*)   route=codex ;;
            *) echo "route is dead (Portkey): $oc_model" >&2; return 2 ;;
        esac
        # Continuation pressure: some models read a passing test run as the end
        # of the conversation, hence the explicit "continue until" prompt.
        argv=$(json_array opencode run --model "$oc_model" --dangerously-skip-permissions "$CC_PROMPT $CONTINUE")
        ;;
    cursor)
        local cursor_model
        resolve_cursor || return 2
        route=cursor
        argv=$(json_array cursor-agent -p --force --output-format stream-json \
            --model "$cursor_model" --workspace "$run_dir" \
            "Read prompt.md and complete the exercise following the workflow rules in AGENTS.md. $CONTINUE")
        ;;
    claude)
        # A bare claude-* id is a native Anthropic model on the subscription
        # token; anything with a provider prefix goes through the gateway.
        case "$cli_model" in
            claude-*) route=claude-oauth ;;
            *-only)   echo "$model_name is not wired for Claude Code" >&2; return 2 ;;
            *)        route=claude-gateway ;;
        esac
        [ "$thinking" = "false" ] && env='{"MAX_THINKING_TOKENS":"0"}'
        # WebSearch runs on the provider's side and would bypass the network
        # allowlist, so it is removed from the tool set rather than blocked.
        local cc_cmd=(claude --dangerously-skip-permissions --strict-mcp-config
                      --disallowedTools "WebSearch,WebFetch" --model "$cli_model")
        [ -n "$effort" ] && cc_cmd+=(--effort "$effort")
        cc_cmd+=(--print)
        argv=$(json_array "${cc_cmd[@]}" "$CC_PROMPT")
        nudge=$(json_array "${cc_cmd[@]}" "$NUDGE_PROMPT")
        ;;
    *) echo "unknown harness: $harness" >&2; return 2 ;;
    esac

    jq -cn --arg cli_model "$cli_model" --argjson thinking "$thinking" --arg route "$route" \
        --arg effort "$effort" \
        --argjson env "$env" --argjson argv "$argv" --argjson nudge "$nudge" \
        '{cli_model: $cli_model, thinking: $thinking, route: $route, env: $env,
          effort: (if $effort == "" then null else $effort end),
          argv: $argv, nudge_argv: $nudge}'
}

case "${1:-}" in
    models)  printf '%s\n' "${MODEL_CONFIGS[@]}" | cut -d'|' -f1 ;;
    resolve) [ $# -eq 4 ] || { echo "usage: $0 resolve <harness> <model> <run_dir>" >&2; exit 2; }
             resolve "$2" "$3" "$4" ;;
    *)       echo "This script no longer runs batches. Use ./batch.sh <plan>." >&2; exit 2 ;;
esac
