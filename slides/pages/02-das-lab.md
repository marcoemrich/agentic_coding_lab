---
layout: section
headline: 'Das Agentic Coding Lab'
---

---
layout: cc
---

<h2 class="slash">Fünf Dimensionen, kontrolliert variiert</h2>

<div class="cards">
  <div class="card y"><h3>Workflow</h3>vom One-Shot-„Vibe Coding“ bis zu streng getrenntem TDD mit Sub-Agents</div>
  <div class="card b"><h3>Modell</h3>Opus, Sonnet, Fable, GPT-Sol, Gemini, Qwen, Kimi, GLM, DeepSeek …</div>
  <div class="card g"><h3>Harness</h3>Claude Code, OpenCode, pi, cursor-agent</div>
  <div class="card p"><h3>Kata</h3>bekannt (Game of Life) oder neu und mehrdeutig (Claim Office)</div>
  <div class="card y"><h3>Prompt-Stil</h3>Prosa, User Story, Example Mapping</div>
</div>

<p class="note" style="margin-top: 0.8em;">Pro Forschungsfrage wird genau ein Faktor variiert, der Rest bleibt fest.</p>

---
layout: cc
---

<h2 class="slash">Ein Run</h2>

<div class="flow compact">
  <div class="step">Forschungsfrage</div>
  <div class="arrow">→</div>
  <div class="step">Batch-Plan</div>
  <div class="arrow">→</div>
  <div class="step">Docker: Agent löst Kata</div>
  <div class="arrow">→</div>
  <div class="step">Metriken</div>
  <div class="arrow">→</div>
  <div class="step">Findings</div>
</div>

<div class="two-col" style="margin-top: 0.6em; font-size: 0.85em;">
<div>

**Was gemessen wird**

- Korrektheit gegen eine **externe** Suite
- Komplexität, Smells, Mutation Score
- TDD-Disziplin aus den Test-Events
- Tokens, Dauer, Kosten

</div>
<div>

**Wie oft**

<p class="huge" style="margin: 0;">1.991</p>
<p>gültige Runs · 62 Workflows · 75 Modell-Varianten · 73 Forschungsfragen</p>

</div>
</div>

<!--
Zahlen Stand 2026-12-04: 1.991 Runs mit exit_reason ok. claim-office ~1.000 Runs, game-of-life ~670.
Kosten sind Listenpreis-Vergleichswerte („was hätte es über die API gekostet“), keine Rechnung.
Nie über Katas mitteln — 3 LoC vs. 300 LoC.
-->

---
layout: cc
---

<h2 class="slash">Warum zwei Katas?</h2>

<div class="two-col">
<div>

### Game of Life

- kennt jedes Modell aus dem Training
- Korrektheit fast immer 100 %
- misst **Code-Qualität**

</div>
<div>

### Claim Office

- neu, mit eingebauten Mehrdeutigkeiten
- CLI, 15 externe Akzeptanz-Szenarien
- misst **Korrektheit**

</div>
</div>

<p class="lead" v-click style="margin-top: 1em;">Auf einer bekannten Kata ist fast jeder Workflow „korrekt“. Unterschiede sieht man erst bei echter Spezifikationsarbeit.</p>
