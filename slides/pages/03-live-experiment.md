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
