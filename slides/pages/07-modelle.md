---
layout: section
headline: 'Und die Modelle?'
---

---
layout: cc
---

<h2 class="slash">Aktuelle Modelle, gleicher Workflow</h2>

| Modell | Korrektheit | `cognitive_max` | Kosten |
|---|---:|---:|---:|
| Fable 5.2 | 1.00 | **2.2** | $48.90 |
| Sonnet 5.5 | 1.00 | 2.6 | $14.59 |
| Opus 5.5 | 1.00 | 2.4 | $9.79 |
| Gemini 4 Argon | 1.00 | 4.8 | $3.48 |
| GPT-6.1 Sol | 1.00 | 3.0 | $1.47 |
| Qwen3.8 Flash Next | 1.00 | 4.6 | **$0.90** |

<p class="note">Claim Office, EXACT Coding Predictive TDD, n = 5 pro Zelle. Auszug aus 11 Modellen.</p>

<!--
Quelle: RQ-current-models-ptdd (questions-cross/1.12), Overview + F-1.12.8.
Weitere Zellen: GLM 5.3, Qwen3.8, Kimi K3 (0.99), DeepSeek V4.1 Flash (0.80), MiniMax M3 (0.77) — die beiden letzten mit je einem Totalausfall von fünf.
-->

---
layout: cc
---

<h2 class="slash">Opus oder Sonnet?</h2>

<div class="cards">
  <div class="card b"><h3>Sonnet 5.5 ist nicht billiger</h3>Doppelt so viele Tokens wie Opus 5.5 (49 M gegen 24 M), am Ende 1,5-mal so teuer.</div>
  <div class="card y"><h3>Fable 5.2 kauft keine Korrektheit</h3>Mehr Refactoring, stärkere Tests, aber 5-facher Preis bei gleichem Ergebnis.</div>
  <div class="card g"><h3>Die Spanne ist riesig</h3>Das billigste Modell mit 100 % kostet ein Vierundfünfzigstel des teuersten.</div>
</div>

<p class="lead" v-click style="margin-top: 1em;">Neuer ist nicht automatisch besser: Opus 4.7 war auf Claim Office schwächer als 4.6.</p>

<!--
Quellen: RQ-current-models-ptdd F-1.12.8, F-1.12.12; RQ-model-novel F-model-novel.1 (opus-4-7 0.67 vs opus-4-6 0.93).
Kostenwerte sind Listenpreise; auf den Abos wird nicht pro Token abgerechnet.
-->
