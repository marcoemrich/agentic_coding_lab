---
layout: section
headline: "Befund 2:\nDer Workflow"
---

---
layout: cc
---

<h2 class="slash">Predictive TDD drittelt die Komplexität</h2>

<div class="dense">

| Workflow | `cognitive_max` | `longest_function` | Mutation Score | Kosten |
|---|---:|---:|---:|---:|
| „Use TDD“ im Prompt | 7.6 ± 2.1 | 26.2 ± 2.0 | 0.76 ± 0.10 | **$1.31** ± 0.17 |
| Predictive TDD | 2.4 ± 0.5 | **13.0** ± 1.6 | 0.94 ± 0.05 | $9.79 ± 0.49 |
| Predictive TDD + Refactor-Sub-Agent | **2.0** ± 0.0 | 14.2 ± 2.2 | **0.95** ± 0.03 | $28.34 ± 3.30 |

</div>

<p class="note">Claim Office, Opus 5.5, Korrektheit überall ≥ 0.96, n = 5 pro Zeile. Komplexität: niedriger ist besser.</p>

<p class="lead" v-click>Schon ohne Sub-Agent: ein Drittel der Komplexität. Der Sub-Agent legt nur noch wenig drauf, zum dreifachen Preis.</p>

<!--
Quelle: RQ-opus55-current-workflow (questions-claude/2.4), Overview, Spalten Inline / PTDD-v1 / PTDD-v1.1 auf O5.5.
longest_function = unit_size_max auf TypeScript (gleiche Messung).
Mechanismus (F-2.4.6): „use TDD“ schreibt 4–8 rote Tests auf einmal, Predictive TDD genau einen.
Testsuite: Inline lässt 38.8 von 163 Mutanten überleben, 20 davon nie abgedeckt (F-2.4.3).
Auf Opus 5 kleinerer Abstand: cognitive_max 6.2 → 3.6.
cognitive_max = kognitive Komplexität der komplexesten Funktion.
-->

---
layout: cc
---

<h2 class="slash">„Use TDD“ allein ist Vibe Coding</h2>

| Workflow | `cognitive_max` | `longest_function` | Smells |
|---|---:|---:|---:|
| One-Shot („Vibe Coding“) | 18.8 ± 3.6 | 31.7 ± 3.3 | 4.8 ± 1.2 |
| Iterativ | 16.2 ± 3.6 | 32.1 ± 4.6 | 4.1 ± 1.3 |
| „Use TDD“ im Prompt | 21.8 ± 3.6 | 32.5 ± 5.8 | 6.0 ± 1.4 |
| Hybrid-TDD, Refactor-Sub-Agent | **6.5** ± 3.2 | **14.2** ± 6.3 | **2.4** ± 0.5 |

<p class="note">Game of Life, Opus 4.7, n = 5–10 pro Zeile. Niedriger ist besser.</p>

<p class="lead" v-click>„Use TDD“ in den Prompt zu schreiben bringt gegenüber One-Shot <span class="red">nichts</span>. Es braucht Struktur.</p>

<!--
Quelle: RQ-tdd-quality, Overview game-of-life + F-tdd-quality.1/.2. Ältere Modellgeneration, Hybrid-Linie (v6.1-hybrid).
-->

---
layout: cc
---

<h2 class="slash">Was ist Predictive TDD?</h2>

<ol class="steps">
  <li>Vollständige <strong>Testliste</strong> vorab, alle Tests inaktiv</li>
  <li><strong>Ein</strong> Test wird aktiv. Vorher sagt der Agent voraus: Schlägt er fehl, und warum?</li>
  <li>Grün machen, Vorhersage gegen das echte Ergebnis prüfen</li>
  <li>Refactoring nach den Four Rules of Simple Design, jeder Schritt einzeln vorhergesagt. Was nicht hilft, wird zurückgenommen.</li>
</ol>

<p class="note">Ein Test, der durch eine frühere Verallgemeinerung schon grün ist, gilt als Beleg. Kein künstliches Rot.</p>

<!--
Quelle: experiments/workflows/exact-coding/sol/exact-ptdd-v1-cc/.claude/commands/exact-coding-ptdd.md. Gepflegte EXACT-Coding-Linie.
Kein TCR: keine Phasen-Commits, kein git reset --hard; fehlgeschlagene Versuche werden gezielt rückgängig gemacht.
-->

---
layout: cc
---

<h2 class="slash">Sub-Agent pro Phase? Nur fürs Refactoring.</h2>

| Architektur | `cognitive_max` | Korrektheit |
|---|---:|---:|
| Alle Phasen im selben Kontext | 14.8 ± 4.2 | 1.00 ± 0.00 |
| Alle vier Phasen als Sub-Agents | 26.8 **± 24.1** | 0.96 ± 0.09 |
| Nur Refactor isoliert | **5.7** ± 2.9 | **1.00** ± 0.00 |
| Green + Refactor isoliert | **5.0** ± 1.0 | 0.98 ± 0.04 |

<p class="note">Claim Office, Opus 4.7, n = 3–7.</p>

<p class="lead" v-click>Volle Isolation ist <strong>instabil</strong>. Der Gewinn kommt aus dem frischen Blick beim <strong>Refactoring</strong>.</p>

<!--
Quelle: RQ-context (questions-claude/4.3-tdd-context-engineering), F-context.1.
Aktuell auf Opus 5.5 (RQ-4.13 F-4.13.3): Refactor-Sub-Agent kauft einen deterministischen Komplexitäts-Boden zum 2,9-fachen Preis.
-->

---
layout: cc
---

<h2 class="slash">Und die bekannten TDD-Skills?</h2>

| Workflow | Korrektheit | `cognitive_max` | Kosten |
|---|---:|---:|---:|
| EXACT Coding (Predictive TDD) | 1.00 ± 0.00 | 2.4 ± 0.5 | $9.79 ± 0.49 |
| EXACT + Refactor-Sub-Agent | 0.96 ± 0.09 | 2.0 ± 0.0 | $28.34 ± 3.30 |
| Kesseler | 1.00 ± 0.00 | 3.6 ± 1.3 | $6.85 ± 0.84 |
| Superpowers | 1.00 ± 0.00 | 4.0 ± 1.4 | $3.45 ± 0.25 |
| Pocock | 1.00 ± 0.00 | 7.2 ± 3.4 | **$2.97** ± 0.33 |

<p class="note">Claim Office, Opus 5.5, n = 5. Kosten sind Listenpreis-Vergleichswerte.</p>

<p class="lead" v-click>Alle lösen die Kata. Unterschiede gibt es bei Struktur und Preis: Faktor 10.</p>

<!--
Quelle: RQ-tdd-workflow-comparison-opus55 (questions-claude/4.13), Overview + F-4.13.6.
Vendor-Workflows sind Snapshots zu den im README genannten Commits.
-->
