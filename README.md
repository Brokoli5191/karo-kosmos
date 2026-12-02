# Karo & Kosmos

Lernspiel für die Physik-Schularbeit (Oberstufe, Österreich). Welt für Welt, im Schulheft-Look.
Live: https://physik.cowsay.win

## Aufbau

```
public/            statische Dateien (werden 1:1 ausgeliefert, kein Build-Schritt)
  index.html       lädt alle Skripte als klassische <script defer>
  css/             base (Tokens, Papier), ui (Bausteine), screens (Karte, Formelheft), w1–w4 (Welten)
  js/core.js       Version + Changelog, Speicher (localStorage), Welten-Registry, Router, Formel-Renderer
  js/merge.js      Merge-Regeln für den Sync – dieselbe Datei läuft im Browser und im Worker
  js/sync.js       Local-first-Sync mit /api/progress
  js/ui.js         Bausteine (Fragen, Drag & Drop, Stempel, „Frag Claude“)
  js/screens.js    Weltkarte, Welt-Übersicht, Modus-Rahmen, Formelheft, Info
  js/w1/*.js       Welt 1: w1.js meldet Welt, Modi und Formeln an, jede weitere Datei ist ein Modus
  js/w2/*.js       Welt 2: γ, Zeitdilatation, Längenkontraktion; physics.js ist auch in Node testbar
  js/w3/*.js       Welt 3: Relativität der Gleichzeitigkeit; physics.js (Node-testbar), draw.js (gemeinsame Zeichenhilfen)
  js/w4/*.js       Welt 4: Garage, Sternreise, Zwillinge, Rezept für Verknüpfungsaufgaben; physics.js (KKLink) in Node testbar
  manifest.webmanifest, icons/   PWA (kein Service Worker, damit Updates sofort ankommen)
src/worker.js      Worker: /api/* (Login, Fortschritt, Reset) mit eigener Prüfung des Access-JWT
test/              node --test (Merge-Regeln, Sync mit zwei Geräten, Eingaben/Einheiten, JWT-Prüfung, Physik und Registry der Welten)
wrangler.jsonc     Worker + Static Assets, /api/* läuft immer zuerst durch den Worker
```

## Regeln für neue Welten

- Neue Welt = `public/js/wN/wN.js` (registerWorld) + eine Datei pro Modus (registerMode), Skripte in `index.html` eintragen.
- Jeder Modus meldet seinen Zustand mit `ctx.setHelp({ task, answer, feedback, values })` – Pflicht, sonst weiß „Frag Claude“ nicht, worum es geht.
- Keine Wisch-Navigation. Blättern nur per Knopf und Pfeiltasten. Drag & Drop in Puzzles ist erlaubt.
- Zwischenstand eines Modus in `Store.data.parts['wN/modus']` speichern (Android-Zurück-Geste darf nichts kosten). Beim Abschluss `Progress.clearPart(w, m)` aufrufen, damit der Zwischenstand auf allen Geräten leer wird.
- Sprachregel: Relativistische Effekte werden **gemessen**, nicht „gesehen“ („sehen“ nur für Doppler und optische Verzerrung). Statt „bewegter Beobachter“: „der Beobachter, relativ zu dem sich X bewegt“. „um den Faktor γ“ bzw. „auf L₀/γ“, nie „um γ“.
- Version und Changelog in `public/js/core.js` hochzählen.
- Beispiele aus dem Schulbuch: Liegen keine Fotos der Buchseiten im Projekt, wird ein Standardbeispiel gebaut und im Spiel als „Standardbeispiel“ gekennzeichnet (Welt 4: Garage, Sternreise, Station).
- Zwischenstände, die nach dem Abschluss neu beginnen (Rezept-Trainer, Boss von Welt 4), laufen über einen Durchgangszähler `run`, weil der Sync Zahlen per Maximum zusammenführt.

## Sync

- Spielen geht ohne Login. `localStorage` bleibt der Arbeitsspeicher.
- Login nur für den Sync: Cloudflare Access (One-time PIN) schützt ausschließlich `physik.cowsay.win/api`.
- Der Worker prüft das JWT aus `Cf-Access-Jwt-Assertion` selbst (RS256 gegen JWKS, iss, aud, exp). Schlüssel in KV ist die E-Mail.
- Merge statt Überschreiben (siehe `public/js/merge.js`), Schreiben nur bei echten Änderungen, gebündelt nach ca. 3 s.
- `modes` (echter Fortschritt) sind monoton: done per ODER, Sterne und last per Maximum. `parts` (Zwischenstände) sind Last-Write-Wins pro Schlüssel über den Zeitstempel `t`, den `Store.save()` setzt.
- Reset über den Zähler `epoch` statt über Uhrzeiten: Ein Reset mit Konto (auch offline) setzt `epoch = bekannte Server-Epoch + 1`. Höhere Epoch gewinnt komplett, Gleichstand wird gemergt, die Epoch sinkt nie.

## Deploy

Jeder Push auf `main` geht über Cloudflare Workers Builds live (Git-Integration, keine API-Tokens im Repo).
`TEAM_DOMAIN`, `POLICY_AUD` und die KV-ID stehen in `wrangler.jsonc`.

## Lokal

```bash
python3 -m http.server 8000 --directory public
```

Ohne Worker gibt es lokal keinen Sync (Status „Nicht angemeldet“), sonst läuft alles.

```bash
node --test
```
