---
layout: section
headline: "Befund 1:\nDer Prompt-Stil"
---

---
layout: cc
---

<h2 class="slash">Example Mapping in 30 Sekunden</h2>

<div class="em-row">
  <div class="em-card em-story">Story</div>
  <div class="em-card em-rule">Regel</div>
  <div class="em-card em-ex">Beispiel</div>
  <div class="em-card em-q">offene Frage</div>
</div>

<p class="lead" style="margin-top: 1em;">Statt Prosa bekommt der Agent <strong>Regeln mit konkreten Beispielen</strong>. Die Mehrdeutigkeiten sind vorher geklärt.</p>

---
layout: cc
---

<h2 class="slash">Example Mapping: von 21 % auf 97 %</h2>

| Modell | Prosa | User Story | Example Mapping |
|---|---:|---:|---:|
| Opus 4.7 | 0.21 ± 0.06 | 0.28 ± 0.11 | **0.97** ± 0.09 |
| Opus 4.6 | 0.23 ± 0.10 | 0.18 ± 0.15 | **0.87** ± 0.30 |
| Sonnet 4.6 | 0.23 ± 0.06 | 0.17 ± 0.08 | **0.71** ± 0.18 |
| Haiku 4.5 | 0.00 ± 0.00 | 0.00 ± 0.00 | 0.00 ± 0.00 |

<p class="note">Korrektheit gegen die externe Suite, Claim Office, ohne Thinking, n ≥ 5 pro Zelle.</p>

<ul class="dots" v-click>
  <li>User Story bringt <strong>nichts</strong> gegenüber Prosa.</li>
  <li>Ein schwaches Modell rettet auch der beste Prompt nicht.</li>
</ul>

<!--
Quelle: RQ-prompt-correctness (research/questions-claude/1.1-prompt-style-correctness), 129 Runs.
Bonus: Mit Thinking ist Example Mapping teils schlechter (Sonnet 4.6: 0.35 statt 0.71) — F-prompt-correctness.3.
-->

---
layout: statement
---

<p class="big">Der Workflow ist es nicht.</p>
<p class="lead">Mit Prosa-Spec landen Agents bei 0.21–0.28, ob sie Tests vorher, nachher oder gar nicht strukturiert schreiben. Mit Example Mapping bei ≥ 0.96.</p>
<p class="huge accent">Die Spec erklärt die ganze Differenz.</p>

<!--
Quelle: RQ-tdd-quality F-tdd-quality.8 (opus-4-7-no-thinking).
-->
