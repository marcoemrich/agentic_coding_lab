---
layout: section
headline: 'Live-Ergebnisse'
---

---
layout: cc
---

<h2 class="slash">Was eure Runs ergeben haben</h2>

| Frage | Zelle | Korrektheit | `cognitive_max` | Kosten |
|---|---|---:|---:|---:|
| TODO | | | | |
| TODO | | | | |

<p class="note">Live-n ist klein: Das ist eine Anekdote, kein Befund.</p>

<!--
Abfrage nach dem Batch:
jq '{workflow, model, v: .final_metrics.verification_pct, tests: .final_metrics.tests_passing, cog: .clean_code, cost: .cost_usd}' experiments/runs/<run>/metrics.json
Abschlusssignal: .run_status.exit_reason
-->
