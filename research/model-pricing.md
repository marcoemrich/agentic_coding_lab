# Token Prices Coding Models (as of 2026-05-29)

Sources: Anthropic API (claude.com/pricing), OpenRouter API (`/api/oneshot-v1/models`).
All prices in USD per 1M tokens.

## Requesty prices pi-harness models (as of 2026-07-25)

For the current pi/Requesty models (RQ-model-novel-pi, RQ-model-quality-pi, RQ-harness-requesty). Requesty charges the upstream provider price (no markup according to the vendor; an older state mentioned 5 %). Prices = **live Requesty catalogue** (`curl https://router.eu.requesty.ai/oneshot-v1/models`), per route from the `pi_model` map in `experiments/docker/run-batch.sh`. All prices USD per 1M tokens.

| lab-variant | Requesty route | Input | Output | Cache Read | Cache? |
|---|---|---:|---:|---:|:--:|
| opus-4-8 | `vertex/claude-opus-4-8@eu` | $5.50 | $27.50 | $0.55 | yes |
| opus-5-requesty | `vertex/claude-opus-5@eu` | $5.50 | $27.50 | $0.55 | yes |
| opus-4-6-requesty | `vertex/claude-opus-4-6@europe-west1` | $5.50 | $27.50 | $0.55 | yes |
| sonnet-5 | `vertex/claude-sonnet-5@eu` | $2.20 | $11.00 | $0.22 | yes |
| gpt-5-6-sol | `azure/gpt-5.6-sol@swedencentral` | $4.40 | $22.00 | $0.44 | yes |
| gpt-5-6-terra | `azure/gpt-5.6-terra@swedencentral` | $2.20 | $13.20 | $0.22 | yes |
| glm-5-1 | `nebius/zai-org/glm-5.1` | $1.40 | $4.40 | $1.40 | **no** |
| glm-5-2 | `tensorx/glm-5.2` | $1.50 | $4.50 | $0.38 | yes |
| glm-5-3 | `sference/glm-5.3` | $1.20 | $4.20 | $0.26 | yes |
| gemini-4-argon | `vertex/gemini-4-argon@eu` | $2.20 | $11.00 | $0.11 | yes |
| mistral-large-4 | `mistral/mistral-large-4` | $0.68 | $2.09 | $0.07 | yes (pi: unusable, see note) |
| kimi-k2-7 | `tensorx/kimi-k2.7-code` | $1.25 | $4.50 | $0.31 | yes |
| kimi-k3-sference | `sference/kimi-k3` | $3.00 | $15.00 | $0.45 | yes |
| kimi-k3-nebius | `nebius/kimi-k3` | $3.00 | $15.00 | $3.00 | **no** |
| minimax-m3 | `tensorx/minimax-m3` | $0.40 | $2.00 | $0.10 | yes |
| deepseek-v4-pro | `tensorx/deepseek-v4-pro` | $1.75 | $3.50 | $0.44 | yes |
| deepseek-v4-flash | `tensorx/deepseek-v4-flash` | $0.25 | $0.30 | $0.06 | yes |
| deepseek-v4-1-flash | `sference/deepseek-v4.1-flash` | $0.50 | $1.50 | $0.05 | yes |
| qwen3-8 | `tensorx/qwen3.8` | $2.50 | $6.00 | $0.63 | yes |
| qwen3-8-flash-next | `tensorx/qwen3.8-flash-next` | $0.20 | $0.50 | $0.05 | yes |
| deepseek-v4-pro-requesty (OC) | `tensorx/deepseek-v4-pro` | $1.75 | $3.50 | $0.44 | yes |
| deepseek-v4-flash-requesty (OC) | `tensorx/deepseek-v4-flash` | $0.25 | $0.30 | $0.06 | yes |
| qwen3-235b | `nebius/qwen/qwen3-235b-a22b-instruct-2507` | $0.20 | $0.60 | $0.20 | **no** |

Notes:
- **Retariffed 2026-10-23** against the live catalogue: `gpt-5-6-sol` $5.00/$30.00/$0.50 → $4.40/$22.00/$0.44, `gpt-5-6-terra` $2.50/$15.00/$0.25 → $2.20/$13.20/$0.22, `kimi-k3-sference` $2.25/$11.25/$0.225 → $3.00/$15.00/$0.45. The other rows were re-checked the same day and are unchanged. The GPT rows cover the **azure/Requesty** route only — the OpenAI-subscription table below keeps $5.00/$30.00/$0.50, because that route is the OpenAI list price and not a Requesty tariff.
- `opus-4-7-portkey` keeps the **native Anthropic list price** $5.00/$25.00/$0.50 in `compute-cost.py`, although Requesty's `bedrock/claude-opus-4-7@eu-west-1` reads $5.50/$27.50/$0.55. The lab id predates the harness suffix and is carried by 143 Claude-Code runs over Portkey against 12 pi runs over Requesty; retariffing it would reprice the CC majority at a route they never used. Should the pi cells ever need their own tariff, they need their own id.
- These values deliberately deviate from the **native** Anthropic list prices: on the vertex routes Requesty is ~10 % higher (opus-4-8 $5.50/$27.50 instead of $5.00/$25.00 native). In the current run pool ALL `opus-4-8` runs go over pi/Requesty, which is why the shared lab-variant in `compute-cost.py` carries the Requesty tariff.
- **`sonnet-5` is the Requesty route, not the model.** The native Direct-API route of the same model is called `sonnet-5-native` ($2.00/$10.00/$0.20, table "Overview") and is a cell of its own. The naming direction here is the reverse of `opus-5` / `opus-5-requesty`: the bare name was already taken by the pi route when the native one was added. Runs of the two routes are not interchangeable in cost comparisons.
- **`supports_caching=false`** (glm-5-1, qwen3-235b, kimi-k3-nebius): Requesty bills cache_read at the full input price → in `compute-cost.py`, `cache_read = input` is set (no discount).
- **kimi-k3** has two lab-variants for two routes: `kimi-k3-sference` (primary route) and `kimi-k3-nebius` (fallback, `run-batch.sh:749`). **The tariff gap closed on 2026-10-23**: sference rose from $2.25/$11.25/$0.225 to nebius's $3.00/$15.00, so the two now differ only in the cache read ($0.45 against nebius's full $3.00, which has no discount). The earlier "sference is ~25 % cheaper" reading describes the pre-retariff state and does not apply to runs costed after that date; runs of the two routes still are not interchangeable in cost comparisons.
- Cache write is not reported separately on the OpenAI/GLM/Kimi/MiniMax/DeepSeek routes → carried as 0 in `compute-cost.py`.
- **The two DeepSeek flash generations are separate cells** (wired for pi 2026-10-23, rates from the live catalogue that day): `deepseek-v4-flash` on tensorx and `deepseek-v4-1-flash` on sference. Different generation *and* different provider, at a 2x input / 5x output spread — never merge them, and do not read the $0.10/$0.20 in "Further DeepSeek variants" below as the Requesty rate: that figure is OpenRouter's and does not apply to either route.
- **The undated tensorx aliases are not in the catalogue but resolve.** `tensorx/deepseek-v4-pro` serves `deepseek-v4-pro`, `tensorx/deepseek-v4-flash` serves `deepseek-v4-flash-0731` (probed 2026-10-23). The catalogue lists only dated snapshots (`-0731`, `-0813`, `-0424`); the aliases are deliberately not pinned to a date, so a cell follows the provider's current snapshot. The flash rates above are the `-0731` ones.
- **`deepseek-v4-flash` and `deepseek-v4-flash-requesty` are the same tensorx alias on two harnesses** — the bare id is the pi route, the `-requesty` one the OpenCode route that replaced the dead Portkey route on 2026-10-19. The tariff is identical and was read from the catalogue independently on 2026-10-19 and 2026-10-23 with the same result; the ids differ because the harness does, not the price. `deepseek-v4-pro` / `deepseek-v4-pro-requesty` are the same pair.
- **`gemini-4-argon` has a tariff cliff on 2026-11-30.** The rate above is 1.1x Google's *introductory* price ($2/$10 per 1M, cached input at 95 % off); Google's standard price from 2026-12-01 is $4/$20, so the Requesty route is expected at $4.40/$22.00 then. `cost_usd` is written once per run and never recomputed, so an Argon cell filled across that date mixes two tariffs and is not internally comparable. Fill on one side of it and record which in the RQ README.
- **`mistral-large-4` is priced but not usable from pi.** Mistral's endpoint rejects pi's request body with HTTP 422 (it requires `messages[].content` as a plain string and forbids Anthropic-style `cache_control` on content parts), and pi exits 0 on that, so the runs look successful and are empty. The tariff above is kept for a possible OpenCode route, which builds a different body. **A `curl` probe with a plain-string message does not detect this** — a route probe has to reproduce the harness's body shape.
- **`gemini-4-argon` and `mistral-large-4` wired 2026-10-23**, both probed with a real completion on the EU router. They are the first commercial models in the lab reached over Requesty rather than a vendor subscription — which is what lets RQ-current-models-ptdd separate the route effect from the commercial/open-weight split. Every previous Gemini and Mistral id in `run-batch.sh` routes through Portkey and is dead.
- **`qwen3-8` resolves to the 2.4T A95B variant, not to Flash-Next.** pi sends the undated alias `tensorx/qwen3.8` and the provider answers as `qwen/qwen3.8-2.4t-a95b` (identical in all five runs of RQ-current-models-ptdd). The catalogue prices both spellings at $2.50/$6.00/$0.63, so the tariff above is right either way. Do not confuse the cell with `qwen3-8-flash-next` ($0.20/$0.50, wired 2026-10-23 and a separate cell), whose alias resolves to `qwen/qwen3.8-flash-next` rather than the 2.4T variant — at that tariff the flagship cell's measured $7.80 per run would be impossible. Same alias caveat as the tensorx deepseek entries: the alias may move to a newer variant without notice.
- **`glm-5-3` and `qwen3-8` wired 2026-10-23** for RQ-current-models-ptdd. `glm-5-3` sits on sference where `glm-5-2` sits on tensorx, so the version jump carries a backprovider confound — the same one the glm-5-1/glm-5-2 pair has. `qwen3-8` is `tensorx/qwen3.8` ("Qwen 3.8", not an 8B model) and is a different generation *and* provider from `qwen3-235b` on nebius; at $2.50/$6.00 it is also an order of magnitude dearer than that cell.
- Requesty rotates models/providers quickly — on deviations, diff the live catalogue against `compute-cost.py` `PRICES` and `experiments/docker/pi-config/agent/models.json`.

## OpenAI subscription route (openai-codex, as of 2026-09-05)

The models that pi reaches over `openai-codex` (`chatgpt.com/backend-api`, OAuth).
**Nothing is billed per token on this route** — the values
are pure comparison prices: what the same work would have cost over the API,
on the same basis as the Requesty cells they are compared against.

| lab-variant | pi route | Input | Output | Cache Read | Cache Write |
|---|---|---:|---:|---:|---:|
| gpt-5-6-sol-codex | `openai-codex/gpt-5.6-sol` | $5.00 | $30.00 | $0.50 | $6.25 |
| gpt-6-3-astra-codex | `openai-codex/gpt-6.3-astra` | $8.00 | $40.00 | $0.40 | $10.00 |
| gpt-6-astra-codex | `openai-codex/gpt-6-astra` | $10.00 | $50.00 | $1.00 | $12.50 |
| gpt-6-sol-codex | `openai-codex/gpt-6-sol` | $2.00 | $10.00 | $0.20 | $0 |
| gpt-6-2-sol-codex | `openai-codex/gpt-6.2-sol` | $2.00 | $10.00 | $0.10 | $0 |
| gpt-6-1-sol-codex | `openai-codex/gpt-6.1-sol` | $2.00 | $10.00 | $0.10 | $0 |
| gpt-5-3-codex-spark | `openai-codex/gpt-5.3-codex-spark` | $1.75 | $14.00 | $0.175 | $0 |

GPT-6.2 Sol: pi's OpenAI model catalog (`gpt-6.2-sol`, 2026-12-23), short-context rates. As for GPT-6.1 Sol, no separate cache writes are charged on this route.

GPT-6.3 Astra (added 2026-12-23): [OpenAI model docs](https://developers.openai.com/api/docs/models/gpt-6.3-astra).
The API supports 1,050,000 context tokens and 128,000 output tokens; the lab
keeps the short-context 272,000-token cap, as for the other Codex entries.
Reasoning cannot be disabled. Codex-route availability still requires an isolated smoke run.

Sources (each independently cross-checked, 2026-09-05): Astra —
[OpenAI API-Docs](https://developers.openai.com/api/docs/models/gpt-6-astra),
[OpenRouter](https://openrouter.ai/openai/gpt-6-astra),
[pi.dev](https://pi.dev/models/openai/gpt-6-astra); Spark —
[pi.dev](https://pi.dev/models/openai/gpt-5-3-codex-spark),
[OpenRouter](https://openrouter.ai/openai/gpt-5.3-codex).
GPT-6 Sol (added 2026-09-22, launch day) —
[OpenAI API-Docs](https://developers.openai.com/api/docs/models/gpt-6-sol),
[TechCrunch](https://techcrunch.com/2026/09/22/openai-launches-gpt-6-sol-and-luna/),
[VentureBeat](https://venturebeat.com/technology/openai-releases-gpt-6-sol-and-luna-models-slashing-api-costs-50-or-more).
Its `models.json` entry copies Astra's limits (272,000 / 128,000); no source for
the codex-route limits was reachable yet, so re-check once pi.dev lists the model.
GPT-6.1 Sol (added 2026-10-05) —
[OpenAI API-Docs](https://developers.openai.com/api/docs/models/gpt-6.1-sol),
[Requesty](https://www.requesty.ai/models/openai/gpt-6.1-sol). Cached input is
5 % of input ($0.10), half of 6 Sol's rate. The API lists a 1,050,000 context
window; the `models.json` entry keeps the 272,000 codex-route limit of the other
Sol entries, which the API's >272k tariff step also points to. pi.dev does not
list the model yet.

Notes:
- **Cache write is irrelevant on this route**, even though it is reported: across
  all 119 codex runs in the pool, `cache_write` = 0 tokens. `compute-cost.py`
  therefore carries it as 0, as on the other OpenAI routes.
- **The long-context tariff jump is deliberately NOT modelled.** Sol and Astra
  bill requests above 272k input at 2× input/cache and 1.5× output
  (Astra: $20/$75/$2). `compute-cost.py` calculates flat. The values are thus
  a **lower bound** for runs with large single requests — consistent across all
  cells, which is what counts for the comparison, but not a billed amount.
- **pi's own inline costs are not the source** and must not become it.
  They are not reproducible from our token counts: a least-squares fit
  over 83 codex runs yields a *negative* input price at 33.6 % mean
  error — presumably because the tariff jumps apply per request and behave
  nonlinearly in the sum. `compute-cost.py` PRICES is the sole source
  for all pi runs, both routes (`cli_model == "pi-only"`).
- Astra's context window is **disputed**: OpenRouter states 1,050,000,
  [pi.dev](https://pi.dev/models/openai/gpt-6-astra) states 272,000.
  `models.json` follows pi.dev; the 272k from the price sources is the
  tariff boundary, not necessarily the limit. Under-declaration is the safe
  direction.
- Spark is carried in `models.json` with contextWindow 272000 / maxTokens 128000,
  pi.dev states 128,000 / 32,000. That is an **over**-declaration and
  thus the unsafe direction — unverified, noted here only.

Older sources (for traceability): [Requesty GLM-5.2](https://www.requesty.ai/models/zai/glm-5.2), [aipricing.guru GPT-5.6](https://www.aipricing.guru/openai-pricing/).

## Overview

| Model | Input | Output | Cache Read |
|---|---:|---:|---:|
| Claude Opus 5 | $5.00 | $25.00 | $0.50 |
| Claude Opus 4.8 | $5.00 | $25.00 | $0.50 |
| Claude Opus 4.7 | $5.00 | $25.00 | $0.50 |
| Claude Sonnet 5 | $2.00 | $10.00 | $0.20 |
| Claude Sonnet 5.6 | $2.00 | $10.00 | $0.10 |
| Claude Sonnet 5.5 | $2.00 | $10.00 | $0.10 |
| Claude Sonnet 4.6 | $3.00 | $15.00 | $0.30 |
| Moonshot Kimi K2.6 | $0.73 | $3.49 | $0.37 |
| Z-AI GLM 5.1 | $0.98 | $3.08 | $0.18 |
| MiniMax M2.7 | $0.28 | $1.20 | – |
| DeepSeek V4 Pro | $0.44 | $0.87 | – |
| Qwen3-Coder-Plus | $0.65 | $3.25 | – |
| OpenAI GPT-5.5 | $5.00 | $30.00 | – |
| OpenAI GPT-5.3-Codex | $1.75 | $14.00 | – |

## Notes

- **GPT-5.5-codex does not exist** on OpenRouter. Available: `gpt-5.5` ($5/$30), `gpt-5.5-pro` ($30/$180). The newest Codex build is `gpt-5.3-codex` (March 2026).
- **DeepSeek V4 Pro** is the current flagship. The V4 family no longer has a separate Coder variant — Pro is coding-capable.
- **Qwen3-Coder-Plus** is the paid flagship variant. Alternatives: `qwen3-coder-next` (preview, $0.11/$0.80), `qwen3-coder` (480B base, $0.22/$1.80).
- **Kimi K2.6** price fluctuates between providers ($0.73–$0.77 input / $3.49–$4.00 output); the main price is given above.
- **Opus 4.7/4.8** support prompt caching (cache hit = 10% of the base input price). Opus 4.8 has token tariffs identical to 4.7. Kimi and GLM also offer cache reads via OpenRouter.
- **Fast mode** (Research Preview): Opus 4.7 = $30/$150, Opus 4.8 = $10/$50 (4.8 is markedly cheaper in fast mode).

## Relative order of magnitude

Per 1M tokens in equal parts input/output:

1. DeepSeek V4 Pro — **$0.66**
2. MiniMax M2.7 — **$0.74**
3. Qwen3-Coder-Plus — **$1.95**
4. GLM 5.1 — **$2.03**
5. Kimi K2.6 — **$2.11**
6. GPT-5.3-Codex — **$7.88**
7. Sonnet 4.6 — **$9.00**
8. Opus 4.7 — **$15.00**
9. GPT-5.5 — **$17.50**

## Opus 4.7 vs DeepSeek V4 Pro

- ~11× more expensive on input, ~29× on output.
- Coding workloads are output-heavy → realistically more like a 20–25× factor.
- With prompt caching active on Opus (cache hit $0.50/M), the input share drops markedly.

## Further DeepSeek variants (for comparison)

| Model | Input | Output |
|---|---:|---:|
| deepseek-v4-flash | $0.10 | $0.20 |
| deepseek-v4-flash:free | $0 | $0 |
| deepseek-v3.2 | $0.252 | $0.378 |
| deepseek-v3.2-speciale | $0.287 | $0.431 |
| deepseek-v3.1-terminus | $0.27 | $0.95 |
| deepseek-r1-0528 | $0.50 | $2.15 |

## Further OpenAI Codex variants

| Model | Input | Output |
|---|---:|---:|
| gpt-5-codex | $1.25 | $10.00 |
| gpt-5.1-codex | $1.25 | $10.00 |
| gpt-5.1-codex-max | $1.25 | $10.00 |
| gpt-5.1-codex-mini | $0.25 | $2.00 |
| gpt-5.2-codex | $1.75 | $14.00 |
| gpt-5.3-codex | $1.75 | $14.00 |
