---
layout: section
headline: "Befund 3:\nDas Tool"
---

---
layout: cc
---

<h2 class="slash">Gleiches Modell, anderes Harness</h2>

| | Claude Code | OpenCode | pi |
|---|---:|---:|---:|
| Korrektheit | 0.93 | 0.88 | **0.99** |
| Kosten pro Run | $41.09 | $22.30 | **$14.43** |
| Tokens | 54.7 M | 34.1 M | **13.8 M** |
| Dauer | 52 min | 40 min | **31 min** |
| `cognitive_max` | **3.0** | 4.6 | 3.6 |

<p class="note">Opus 4.8, gleicher Workflow, Claim Office, n = 5 pro Zelle.</p>

<p class="lead" v-click>Das Harness <span class="accent">halbiert</span> die Kosten bei gleicher Korrektheit. pi sogar um den Faktor 2,8.</p>

<!--
Quelle: RQ-harness-requesty (questions-cross/1.2-harness-requesty), F-1.1 + F-1.2.
Korrektheit ist harness-invariant (F-1.1). Claude Code zahlt mit Refactor-Volumen für die schlankeste Struktur (F-1.3).
-->

---
layout: cc
---

<h2 class="slash">Modell + Harness zusammen: Faktor 19</h2>

| | GPT-5.6 Sol auf pi | Opus 4.8 auf Claude Code |
|---|---:|---:|
| Kosten pro Run | **$2.13** | $41.09 |
| Korrektheit | **1.00** | 0.93 |
| `cognitive_max` | 9.2 | **3.0** |
| Smells | 15.4 | **0.0** |

<p class="lead" v-click>Billiger heißt nicht sauberer.</p>

<!--
Quelle: RQ-cost-sol-pi-vs-opus-cc (questions-cross/1.3). Confound: Modell und Harness variieren gemeinsam.
Mit dem dafür gebauten Workflow (EXACT Sol-Linie) holt Sol bei der Struktur stark auf — siehe nächste Folie.
-->
