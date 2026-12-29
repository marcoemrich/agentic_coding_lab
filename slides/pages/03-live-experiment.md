---
layout: section
headline: "Eure Fragen —\nwir starten die Runs jetzt"
---

---
layout: cc
---

<h2 class="slash">Live-Experiment</h2>

<div class="two-col live">
<div>

**Ihr fragt im Chat, zum Beispiel:**

- Modell A gegen Modell B?
- One-Shot gegen strenges TDD?
- Claude Code gegen OpenCode?

</div>
<div>

**Wir starten sofort:**

```json
{
  "runs": [
    { "kata": "game-of-life-prose",
      "workflow": "baseline-oneshot-v1-cc",
      "model": "sonnet-5-5-no-thinking",
      "stack": "typescript-vitest" }
  ]
}
```

```bash
./batch.sh live-mycodingzone --shards 5
```

</div>
</div>

<p class="note">Game of Life ist schnell genug für den Stream, Claim Office dauert pro Run 15–50 Minuten.</p>

<!--
Ablauf: 2–3 Fragen aus dem Chat nehmen, Batch-Plan live schreiben, batch.sh im Hintergrund starten.
Ergebnisse am Ende der Show (Folie „Live-Ergebnisse“).
Vorher prüfen: Docker-Image docker-batch aktuell, .env mit Requesty-Key, Rate-Limits bei Opus → lieber 2 Shards.
Ehrlich bleiben: n ist live klein, das ist eine Anekdote, kein Befund.
-->

---
layout: cc
---

<h2 class="slash">Was wir pro Run messen</h2>

<div class="cards grid4">
  <div class="card y"><h3>Korrektheit</h3><strong>extern</strong>: Anteil bestandener Akzeptanz-Szenarien, Suite für den Agent unsichtbar<br><strong>intern</strong>: sind die eigenen Tests grün?</div>
  <div class="card b"><h3>Größe</h3>Production LoC · Test LoC · Code Mass (APP) · Anzahl Funktionen</div>
  <div class="card g"><h3>Funktionen</h3><code>longest_function</code> · LoC pro Funktion (Ø, Median) · Größe der kleinsten Einheit</div>
  <div class="card p"><h3>Komplexität</h3><strong>kognitiv</strong>: <code>cognitive_max</code> / <code>_avg</code> (SonarJS)<br><strong>zyklomatisch</strong> (McCabe): <code>mccabe_max</code> / <code>_avg</code></div>
  <div class="card y"><h3>Smells</h3>Smell Total aus Komplexität, Duplikation, Magic Numbers, Code-Qualität (ESLint + SonarJS)</div>
  <div class="card b"><h3>Testqualität</h3>Mutation Score · Mutanten gesamt · Mutanten unentdeckt (Stryker)</div>
  <div class="card g"><h3>TDD-Disziplin</h3>aus den Test-Events: geschlossene Zyklen · Rot-Batch-Größe · Refactorings · Test-first-Rate · Vorhersagen richtig</div>
  <div class="card p"><h3>Aufwand</h3>Tokens · Dauer · Kosten (Listenpreis) · Kontextauslastung</div>
</div>

<p class="note">Zahlen in den Tabellen: Mittelwert ± Standardabweichung über n Runs einer Zelle.</p>

<!--
Quelle: README, Abschnitt „Metrics“.
Sprechpunkte zu dem, was später in keiner Tabelle steht:
- Korrektheit intern vs. extern: grüne eigene Tests sagen wenig — auf Claim Office liegen intern grün und extern 21 % nebeneinander (Prosa-Prompt).
- Code Mass (APP): gewichtete Summe der Konstrukte (Konstanten, Aufrufe, Bedingungen, Schleifen, Zuweisungen) — ein Maß für Code-Gewicht unabhängig von Formatierung.
- Komplexität: zyklomatisch (McCabe) zählt unabhängige Pfade durch eine Funktion — jedes if/for/&& +1, egal wie tief. Kognitiv (SonarJS) bestraft zusätzlich Verschachtelung und Sprünge und trifft „schwer zu lesen“ besser. Beide als max (schlimmste Funktion) und avg.
- Mutation Score immer mit Mutanten gesamt/unentdeckt lesen: mehr Code = mehr Mutanten, der Score kann steigen, während die absolute Lücke gleich bleibt.
- TDD-Disziplin kommt aus einem Reporter im Test-Framework: jeder Testlauf wird als Rot/Grün/Refactor/Skip/Both klassifiziert. Ein-Test-zur-Zeit = red_batch_max 1.
  Vorsicht: der Gesamtscore ist über die Test-Listen-Grenze nicht vergleichbar — ein „Skip“ ist bei Predictive TDD erlaubt, bei Superpowers ein Grund zum Neuanfang.
- Vorhersagen: Predictive TDD lässt den Agent vor jedem Testlauf vorhersagen, ob und wie er scheitert (~2 Vorhersagen pro Zyklus).
- Kosten sind Listenpreis-Vergleichswerte, keine Rechnung. Kontextauslastung = Füllstand des Kontextfensters am Ende.
- Qualitätswerte sind über Sprachen hinweg nicht vergleichbar (ESLint vs. PMD vs. ruff vs. clippy).
-->
