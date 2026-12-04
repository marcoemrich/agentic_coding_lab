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

---
layout: section
headline: 'Quiz'
---

<p class="lead">1. Platz: JetBrains-Abo · 2. und 3. Platz: 20 % im Merch-Shop</p>

---
layout: cc
---

<h2 class="slash">Frage 1</h2>

<p class="big">Welcher Prompt-Stil hebt die Korrektheit von Opus 4.7 von 21 % auf 97 %?</p>

<p class="lead">A) User Story · B) Example Mapping · C) Prosa mit Thinking</p>

<p v-click class="huge accent">B) Example Mapping</p>

---
layout: cc
---

<h2 class="slash">Frage 2</h2>

<p class="big">Was bringt „use TDD“ im Prompt bei der Komplexität gegenüber One-Shot?</p>

<p class="lead">A) Drittelt sie · B) Halbiert sie · C) Nichts</p>

<p v-click class="huge accent">C) Nichts (21.8 gegen 18.8)</p>

---
layout: cc
---

<h2 class="slash">Frage 3</h2>

<p class="big">Was ist auf Claim Office teurer pro Run?</p>

<p class="lead">A) Sonnet 5.5 · B) Opus 5.5</p>

<p v-click class="huge accent">A) Sonnet 5.5 ($14.59 gegen $9.79)</p>

---
layout: cc
---

<h2 class="slash">Frage 4</h2>

<p class="big">Für welche TDD-Phase bringt ein eigener Sub-Agent messbar etwas?</p>

<p class="lead">A) Red · B) Green · C) Refactor</p>

<p v-click class="huge accent">C) Refactor</p>

---
layout: cc
---

<h2 class="slash">Frage 5</h2>

<p class="big">Gleiches Modell, gleicher Workflow: Um welchen Faktor ist pi billiger als Claude Code?</p>

<p class="lead">A) 1,2 · B) 2,8 · C) 10</p>

<p v-click class="huge accent">B) 2,8 ($14.43 gegen $41.09)</p>
