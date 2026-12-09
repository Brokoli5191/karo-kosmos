# Regeln für alle Agenten (Release 2.0)

Lies zuerst: `docs/release-2.0/AUFTRAG.md` (der Auftrag), `README.md` (Konventionen), `docs/release-2.0/API.md` (Kern-API).

## Eigentum an Dateien
- **Lead-Dateien (nie anfassen):** `public/js/{core,ui,fx,sprites,screens,main,merge,sync,fehlerheft,motion}.js`,
  `public/css/{base,ui,screens}.css`, `public/index.html`, `src/worker.js`, `scripts/ui-check.cjs`.
  Wenn du dort etwas brauchst: als **Anforderung an den Lead** in deinen Bericht schreiben (Abschnitt „Anforderungen“), nicht selbst ändern.
- **Welt-Agent wN:** nur `public/js/wN/`, `public/css/wN.css`, `test/wN*.test.mjs`.
- **Pixel-Art-Agent:** nur die eigene Datei `public/js/sprites/<gruppe>.js` (+ Bericht).
- **Andere:** nur die Dateien, die im Briefing genannt sind.
- Berichte und Arbeitsdokumente: `docs/release-2.0/…` (Pfad steht im Briefing).

## Arbeitsweise
- Lokaler Server: `python3 -m http.server <port> --directory public` (eigener Port laut Briefing, nie 8765 = Lead).
  Playwright ist installiert: `require('playwright')`, `chromium.launch()` ohne Optionen. Screenshots nach `/tmp/<dein-name>/` (nicht ins Repo).
  Vor Screenshots den Erststart-Zettel und Titel überspringen:
  `localStorage.setItem('karoKosmos.v1', JSON.stringify({settings:{soundAsked:true,musicAsked:true,onboarded:true}}))` und `sessionStorage.setItem('kk.title','1')` per `page.addInitScript`.
- Tests: `node --test` muss grün bleiben. Neue Tests in den eigenen Testdateien.
- Kein `git push`. Im Worktree: am Ende **committen** (Message auf Englisch, kurz, Imperativ), dann im Bericht Branch-Namen und Commit-Hash nennen.
- Inhalt bleibt: Lehrtext, Physik, Zahlen und Antwortschlüssel nur ändern, wenn das Briefing es ausdrücklich erlaubt.
- Sprache in Texten fürs Spiel: Deutsch (Österreich), Sprachregeln aus der README. Code-Kommentare wie im Bestand (Deutsch).

## Ausgabeformat (Bericht)
Bericht als Markdown-Datei (Pfad laut Briefing) **und** als kurze Antwort (≤ 300 Wörter: Zusammenfassung, Zahlen, Branch/Commit, Anforderungen an den Lead).
Jeder Eintrag in der Datei als Tabellenzeile oder Block mit genau diesen Feldern:

| Feld | Inhalt |
|---|---|
| **Befund/Änderung** | was ist falsch bzw. was wurde geändert (ein Satz) |
| **Ort** | `Datei:Zeile` (relativ zum Repo) |
| **Beleg** | Screenshot-Pfad, Messwert, Testausgabe, Rechnung oder Diff-Ausschnitt |
| **Status** | `offen` · `bestätigt` · `widerlegt` · `behoben` · `verworfen (Grund)` |

Prioritäten (nur Backlogs): `P1` (stört Lernen/kaputt) · `P2` (deutlich sichtbar, uneinheitlich) · `P3` (Kür).
