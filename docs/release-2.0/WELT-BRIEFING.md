# Briefing Welt-Agenten (Phase 4)

Gilt für alle neun Welt-Agenten. Welt-spezifisch sind nur N, Port und die Zeilen in der Tabelle ganz unten.

## Lesen, bevor du anfängst
1. `docs/release-2.0/AUFTRAG.md` ganz (für dich besonders §3, §4, §5, §6)
2. `docs/release-2.0/AGENTS.md` (Eigentum, Arbeitsweise, Berichtsformat)
3. `docs/release-2.0/API.md` (Kern-API, eingefroren)
4. `README.md` (Konventionen, Sprachregeln)
5. `docs/release-2.0/backlog/wN.md` (dein priorisiertes Backlog aus dem Design-Review)
6. `docs/release-2.0/content/FREIGABE.md` und für deine Welt `content/wN-befunde.md` + `content/wN-gegenpruefung.md`

## Ort
- Worktree `/home/user/kk-wt/wN`, Branch `wt-wN`. Nur dort arbeiten, nie im Haupt-Checkout `/home/user/karo-kosmos`.
- Ändern darfst du nur: `public/js/wN/`, `public/css/wN.css`, `test/wN*.test.mjs` und deinen Bericht `docs/release-2.0/reports/wN.md`.
- Server: `python3 -m http.server <Port> --directory public` im Worktree (im Hintergrund). Screenshots, Skripte, Notizen: `/tmp/kk-wN/` (eigener Ordner, nichts ins Repo).

## Aufgaben, in dieser Reihenfolge
1. **Inhaltskorrekturen** aus `FREIGABE.md`, nur die freigegebenen, in der Fassung der Gegenprüfung.
   - Jede Textänderung an einer Aufgabe zusätzlich mit `Fehlerheft.correct('wN', [[alt, neu]])` anmelden (API §12).
   - Ändert sich eine Zahlen-Antwort: als Anforderung an den Lead melden.
   - Je Korrektur eine Changelog-Zeile in deinem Bericht (Abschnitt „Changelog“): Schülersprache, eine Zeile, mit Grund.
   - Für jede Korrektur ein Test (oder eine bestehende Testzeile angepasst), der den neuen Stand festhält.
2. **Backlog** `backlog/wN.md`: erst P1, dann P2, dann P3, soweit es sinnvoll ist. Was Lead-Dateien betrifft, setzt du nicht um (siehe „Schon im Kern“).
3. **Pflicht je Welt aus §3/§4** (Tabellen im Auftrag):
   - **Ambient:** eigenen Partikeltyp mit `Particles.define` bauen und mit `Particles.worlds.wN = { type, rate }` anmelden (API §4). Dezent, ganzzahlig gezeichnet, Weltfarben. Nicht selbst ein- oder ausschalten.
   - **Themen-Feier:** `Fx.celebrations.wN = (x, y) => …` (API §6). Höchstens ≈ 1,2 s, nur Partikel/Sprites, blockiert nichts.
   - **Comic:** Panels zeichnen sich (`.kk-draw`/`.kk-fill`), Blasen poppen (`.kk-pop`) und tippen (`Typewriter.run`), Parallaxe (Hintergrundkritzel langsamer als Vordergrund), Speedlines bei schnellen Objekten. Weltintro-Kritzel dürfen mitspielen.
   - **Simulationen:** Photonen als leuchtende Pixel mit Schweif, Bewegungslinien bei relativistisch schnellen Objekten, Zahlen zählen kurz hoch (`Fx.countUp`). Alles reine Deko auf eigener Ebene: **nie** Positionen, Zeitpunkte oder Raten der Simulation verändern.
   - **Klang:** Jede Interaktion deiner Welt hat einen Klang. Prüfe das selbst und liefere im Bericht die Tabelle „Interaktion × Klang × Effekt × Haptik“ (vorher/nachher). Häufige Klänge `variants: 3`, tonale Klänge `tonal: true`, Ereignisse der Simulation `phys` (Regel API §8).
   - **Physik zum Hören:** Bestehende Welt-Klänge prüfen: Wo ein Klang eine Größe abbildet, müssen Zeitpunkte, Raten und Frequenzverhältnisse stimmen. Befund mit Rechnung belegen.
   - Moduskarten dürfen `music: 'calm' | 'lively'` tragen (API §9). Eigene Figuren bekommen Sprüche über `Figures.lines`.
4. **Feinschliff §5** für deine Welt: Welt 1/2 sind die Referenz für Einheitlichkeit; eigene Textcontainer ≤ 70 Zeichen Zeilenlänge; hell und dunkel; 360×780 und 1440×900.

## Schon im Kern (nicht nachbauen, nicht als Anforderung melden)
- Regler: Rastertick-Klang und Federn beim Loslassen, für jeden `input[type=range]`.
- `profSays` tippt (Blips, Mundanimation, Tipp zeigt alles). Eigene Blasen: `Typewriter.run`.
- Abschluss (`ctx.finish`): Sterne fliegen ein, Item-Get, Konfetti, eure Themen-Feier bei jedem Abschluss mit Sternen; Schularbeit mit Versus-Intro, Trommelwirbel, Hochzählen, Stempel, Feuerwerk (1), Aufmunterung + „Nochmal!“ (5). Keine eigenen Abschluss-Dialoge, kein eigenes Konfetti.
- Figurenreaktionen auf Antworten (`kk-answer`) und Antippen von Figuren.
- Ambient je Bildschirm (ruhig auf Welt-Übersicht/Comic/Spickzettel, aus in der Schularbeit).
- Kopfzeile am Handy (Titel in eigener Zeile, keine Wortbrüche mehr).
- Übergänge, Weltkarte, Titel, Erfolge, Musik, Welt-Signatur-Jingle, Einstellungen.
- Macht der Lead noch selbst (nicht melden): Welt-Titelkarte beim Öffnen, segmentierte Fortschrittsleisten (`qSteps`), Spickzettel-Schloss, Zeilenlänge der globalen Container, Lade- und Leerzustände.

## Regeln
- Lernen vor Show: keine gesperrte Eingabe, keine Zwangswartezeit, alles über die Fx-Stufen abschaltbar. Jede neue Bewegung in `voll`, `dezent` und `aus` prüfen.
- Schularbeit: Prüfungsruhe, nur dezente Animation.
- Keine eigenen rAF-Schleifen für Deko (`Ticker` benutzen), keine fremden Audio- oder Bilddateien, alles synthetisiert.
- Pixel-Regeln: ganzzahlig, `image-rendering: pixelated`, Sprite-Wege in ganzen Sprite-Pixeln (`--u`), Frames über `steps()`.
- Performance: Deko erzeugt keine Long Tasks > 50 ms; Timer, Ticker-Einträge und Audio-Knoten enden mit dem Modus (Cleanup-Funktion von `render`).
- Inhalt bleibt: Lehrtext, Physik, Zahlen und Antwortschlüssel nur dort ändern, wo `FREIGABE.md` es erlaubt.
- Tests: `node --test` (gesamt) bleibt grün. Am Ende einmal `KK_URL=http://localhost:<Port>/ node scripts/ui-check.cjs`. Die Bildraten-Messung kann schwanken, weil neun Agenten parallel laufen: melden, nicht jagen.
- Commit im Worktree, Message auf Englisch, kurz, Imperativ, endet mit genau diesen zwei Zeilen:
  ```
  Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01LDEBWwPf2WmQitDWLanX7K
  ```
  Kein `git push`, kein Merge, keine weiteren Branches.
- Fertig = Bericht `docs/release-2.0/reports/wN.md` (Format AGENTS.md: Befund/Änderung · Ort · Beleg · Status; Abschnitte „Änderungen“, „Changelog“, „Abdeckung“, „Anforderungen an den Lead“, „Offen“) committet, dazu eine Antwort ≤ 300 Wörter mit Branch und Commit-Hash.

## Je Welt
| Welt | Port | Ambient | Themen-Feier | Inhaltskorrekturen (Details in FREIGABE.md) |
|---|---|---|---|---|
| W1 | 8801 | Lichtwellen-Schimmer | Interferenzringe | w12-02, w12-04, w12-05 (`content/w1w2-klaenge*.md`), w4-02-Ablenker in `w1/boss.js:43` (`content/w4-*.md`); w12-06 optional mit `Sound.cancel` |
| W2 | 8802 | schwebende Zahnräder | tickende Uhren | w4-02-Ablenker in `w2/boss.js:14` (`content/w4-*.md`) |
| W3 | 8803 | ferne Blitze und Regen | Blitze | w3-01, w3-02, w3-03, w3-05; w3-04 nur Formangleichung |
| W4 | 8804 | Konfetti-Flocken | Geburtstagskuchen | w4-01 … w4-06; w4-03 mit Fehlversuchs-Zählung wie `liveMiss` |
| W5 | 8805 | Schallringe | Schallwellenringe | w5-01, w5-03 (enge Fassung, ohne neue Zahl), w5-N1 (Sirene nach App-Wechsel) |
| W6 | 8806 | Linsenreflexe | Kamerablitz | w6-01, w6-02, w6-03 (nur Beschriftung „Klang = Stimmung“ unter der Bühne) |
| W7 | 8807 | funkelnde Sterne | Sternexplosion | w7-01, w7-02, w7-03 (inkl. Testzeile), w7-04, w7-05 nur (a), w7-07, w7-09, w7-11 |
| W8 | 8808 | kreisende Blätter | Wirbel | w8-01 … w8-07 (w8-01/w8-03 kürzere Fassung der Gegenprüfung); nicht w8-08 |
| W9 | 8809 | langsam drehender Sternenhimmel | Planetenbahn | w9-01 (nur `r`), w9-02 (ein Wort), w9-03; w9-04 teilweise, niedrige Priorität |
