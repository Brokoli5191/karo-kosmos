# Karo & Kosmos

Lernspiel für die Physik-Schularbeit (Oberstufe, Österreich). Welt für Welt, im Schulheft-Look.
Live: https://physik.cowsay.win

## Aufbau

```
public/            statische Dateien (werden 1:1 ausgeliefert, kein Build-Schritt)
  index.html       lädt alle Skripte als klassische <script defer>
  css/             base (Tokens, Motion-Tokens, Papier), ui (Bausteine), screens (Karte, Formelheft, Titel, Urkunde),
                   fonts.css (eigene Schriften), wN.css (eine Datei pro Welt)
  fonts/           Patrick Hand, Pixelify Sans, STIX Two Text als woff2-Teilmengen (OFL, siehe OFL.txt)
  js/core.js       Version + Changelog, Speicher (localStorage), Welten-Registry, Router, Formel-Renderer,
                   Eingaben lesen (parseQty, toUnit, Einheitentabelle UNITS), Zahlen ausgeben (fmtQty, fmtSig, fmtSci),
                   Ton-Engine (Sound: Klassen ui/fb/fan/phys, Varianten, Tonart-Raster, Ducking), Ticker (ein rAF für alles)
  js/merge.js      Merge-Regeln für den Sync – dieselbe Datei läuft im Browser und im Worker
  js/sync.js       Local-first-Sync mit /api/progress
  js/ui.js         Bausteine: Fragen (mcq, numq, qcard, orderq, gapq, explainq), Frage-Stepper (qSteps, qFlow),
                   Drag & Drop, Regler, Stempel, „Frag Claude“ (askCtx, askTry, askText)
  js/sprites.js    Pixel-Sprites (Palette PAL, Sprites.img) und Frame-Animationen (Anim.play)
  js/sprites/*.js  Sprite-Daten: Figuren, Gegenstände, Orden, Knoten der Weltkarte
  js/fx.js         Haptik, Ton-Anbindung an die Bedienung, Effekte (Fx: voll/dezent/aus), reagierende Figuren (Figures),
                   Partikel, Pixel-Mauszeiger
  js/motion.js     Motion-Tokens in JS (Motion.T, Motion.dur), Übergänge, Schreibmaschine der Sprechblasen
  js/music.js      Hintergrundmusik: ein synthetisiertes Thema pro Welt, Stimmungen, Signatur, Musik-Box (#musik)
  js/erfolge.js    Orden
  js/title.js      Titelbild (einmal pro Sitzung), drei Zettel beim ersten Start (Onboard)
  js/urkunde.js    Urkunde „Schularbeit-bereit“ nach allen neun Welten
  js/fehlerheft.js Mein Fehlerheft: falsch beantwortete Aufgaben sammeln, Runde „Wiederholen“
  js/screens.js    Weltkarte, Welt-Übersicht, Modus-Rahmen, Formelheft (Fenster am Handy, Spalte ab 1100 px), Fehlerheft, Info
  js/w1/*.js       Welt 1: w1.js meldet Welt, Modi und Formeln an, jede weitere Datei ist ein Modus
  js/w2/*.js       Welt 2: γ, Zeitdilatation, Längenkontraktion; physics.js ist auch in Node testbar
  js/w3/*.js       Welt 3: Relativität der Gleichzeitigkeit; physics.js (Node-testbar), draw.js (gemeinsame Zeichenhilfen)
  js/w4/*.js       Welt 4: Garage, Sternreise, Zwillinge, Rezept für Verknüpfungsaufgaben; physics.js (KKLink) in Node testbar
  js/w5/ … w9/     Welt 5 Doppler-Effekt, 6 Sehen und Messen, 7 Strahlung und Sterne, 8 Bezugssysteme und Drehung, 9 Weltbilder;
                   je physics.js (Node-testbar), sprites.js, kit.js bzw. draw.js
  js/review.js     Aufgaben-Pools für die Wiederholung: registerReview(wid, pool), Prüfung (KKReview.check), Rundenwahl
                   (pickRound, pickMemo), Gewichte aus Fehlerheft, Sternen und Pause (Review)
  js/w10/*.js      Welt 10 „Generalprobe“: nur Wiederholung aus den Pools der Welten 1–9 (Blitzrunde, Formel-Memory,
                   Stimmt’s?, Rechen-Mix, Generalprobe mit Schwachstellen-Karte, Alle Spickzettel, Zusammenfassung mit
                   Karteikarten und Druckansicht; Inhalt in zettel-data.js)
  manifest.webmanifest, icons/   PWA (kein Service Worker, damit Updates sofort ankommen)
src/worker.js      Worker: /api/* (Login, Fortschritt, Reset) mit eigener Prüfung des Access-JWT
test/              node --test (Merge-Regeln, Sync mit zwei Geräten, Eingaben/Einheiten, UI-Bausteine ohne DOM,
                   JWT-Prüfung, Physik, Aufgaben und Registry der Welten)
scripts/ui-check.cjs  Browser-Prüfung mit Playwright (Sprechblasen, Konsole, rAF-Schleifen, Konfetti-Bildrate)
scripts/coverage-check.cjs  Abdeckung: tippt jedes Bedienelement an und meldet fehlenden Klang oder fehlende Rückmeldung
scripts/layout-check.cjs    alle Seiten in 360×780 und 1440×900, hell und dunkel: Overflow, Formeln, Tippflächen, Konsole
scripts/perf-check.cjs      Long Tasks und Bildrate bei Musik + Effekten (360×780, CPU ×4)
scripts/music-check.cjs     rendert jedes Musik-Thema offline: Pegel, Clipping, Wiederholung, Ducking, Musik-Box
scripts/sprite-check.cjs    Frame-Animationen ohne Browser: Pflicht-Animationen je Figur, Frame-Größen, Paletten
scripts/sharp-check.cjs     Sprites bei DPR 1–3 (auch 1,5 und 2,625): keine Mischfarben im Inneren
scripts/review-check.cjs    Pools aller Welten: Schlüssel, Toleranzen, Einheiten, Memory-Eindeutigkeit, 200 Runden je Welt-10-Modus
docs/release-2.0/API.md     Kern-API für Animation, Ton, Musik, Sprites, Fortschritt (Vertrag für neue Welten)
wrangler.jsonc     Worker + Static Assets, /api/* läuft immer zuerst durch den Worker
```

## Regeln für neue Welten

- Neue Welt = `public/js/wN/wN.js` (registerWorld) + eine Datei pro Modus (registerMode). Skripte und CSS kommen in `index.html` zwischen die Marker `<!-- wN:js -->` bzw. `<!-- wN:css -->`, damit parallele Welten konfliktfrei zusammengehen. Sprites mit `Object.assign(SPR, {…})` in der Welt-Datei.
- Akzentfarbe der Welt: `#app[data-world="wN"] { --w-accent; --w-wash }`, für das dunkle Theme eigene Werte.
- **Eine Frage pro Bildschirm.** Folgen von Fragen laufen über `qSteps` bzw. `qFlow` (Zurück/Weiter, Simulation bleibt darüber sichtbar). Nach dem Neuladen steht man wieder bei derselben Frage, gelöste bleiben gelöst.
- **Frag Claude:** Jede Frage ist eine Karte mit eigenem, vollständigem Kontext: `mcq`/`numq` mit `task`, eigene Fragetypen über `qcard` + `askTry`/`askCtx`, Erklärungen über `explainq`. Der Text für Claude enthält Situation, gegebene Werte und die Frage, aber keine Spielangaben (Welt, Modus, Level, Sterne, Aufgabennummern). `ctx.setHelp({ values })` nur für Regler-Werte, Karten ohne Bezug zur Simulation bekommen `lab: false`.
- **Aufgaben:** Multiple Choice mit genau einer richtigen Antwort, Ablenker plausibel und etwa gleich lang, jede Option mit eigenem „Warum“. Zahlenfragen über `numq` mit einer Einheit aus `UNITS`, Toleranz passend zur Rundung im Spiel, gezielte `checks` für typische Fehler. Lösungswege als „Größe = Ansatz = Ergebnis“ schreiben: Der Hinweis „So fängt die Rechnung an“ zeigt „Größe = Ansatz“ und nie das Ergebnis. Zahlen immer über `fmtQty`/`fmtSig` ausgeben (nie „0 µs“). Bonus ist sichtbar markiert und nie Pflicht.
- Schularbeit (Boss): Teil A–D, rund 20 % Wiederholung aus früheren Welten, Notenschlüssel wie in Welt 1/2, beliebig oft wiederholbar. Der Spickzettel ist nach der Abgabe frei, egal mit welcher Note.
- Keine Wisch-Navigation. Blättern nur per Knopf und Pfeiltasten. Drag & Drop in Puzzles ist erlaubt (Finger und Maus).
- Handy (360×780) und Laptop (auch mit Formelheft-Spalte, `body.fb-docked`) gleich gut: keine seitlich verschiebbare Seite, Tippflächen ≥ 44 px, Formeln nie abgeschnitten, rAF-Animationen beim Verlassen beenden.
- Abschluss-Texte und Schularbeiten: `missText(m, none)` schreibt „Ein Fehlversuch.“ / „n Fehlversuche.“ (nie „Fehlversuch(e)“). `bossPct(got, total)` rechnet die Prozent der Schularbeit ohne Gleitkomma-Rauschen, `bossPctText(pct)` zeigt sie auf eine Stelle abgerundet. Die Zahlenformatierer (`fmt`, `fmtFix`, `fmtSci`, `fmtSig`, `fmtQty`) schreiben das echte Minuszeichen „−“; `parseQty` liest es wieder ein.
- CSS, das mehrere Welten brauchen, gehört in `ui.css`, nicht in `w1.css`/`w2.css`. Allgemeine Klassennamen einer Welt (`.slot`, `.bin`, …) stehen dort unter `:where(#app[data-world="wN"])`.
- Labore mit Bühne und Fragen: `labSplit(sim, side)`. Am Laptop steht die Simulation links neben Reglern und Frage und bleibt beim Scrollen stehen, solange sie ganz auf den Schirm passt. Am Handy bleibt alles untereinander. Stehen die Teile am Handy in anderer Reihenfolge (Reiter über der Bühne, Frage zwischen Bühne und Reglern), gibt der dritte Parameter `phone` diese Reihenfolge vor. `makeCanvas` nimmt als Höchsthöhe auch eine Funktion, damit die Bühne nebeneinander niedriger sein kann. Canvas-Modi, die nur bei Änderungen zeichnen, brauchen `state.onResize`. Fragetexte verweisen nicht mit „oben“ oder „unten“ auf die Simulation.
- Zwischenstand eines Modus in `Store.data.parts['wN/modus']` speichern (Android-Zurück-Geste darf nichts kosten). Den Schlüssel `t` setzt `Store.save()` selbst, ein Modus darf ihn nicht für eigene Daten verwenden. Beim Abschluss `Progress.clearPart(w, m)` aufrufen: Zwischenstand und Erklär-Entwürfe des Modus werden auf allen Geräten leer, eine Wiederholung beginnt frisch. Nach dem Abschluss nichts mehr speichern.
- Sprachregel: Relativistische Effekte werden **gemessen**, nicht „gesehen“ („sehen“ nur für Doppler und optische Verzerrung). Statt „bewegter Beobachter“: „der Beobachter, relativ zu dem sich X bewegt“. „um den Faktor γ“ bzw. „auf L₀/γ“, nie „um γ“.
- **Ton, Haptik, Effekte:** Rückmeldungen immer über `stamp(card, ok)` geben. Daran hängen Ton, Vibration, Serie, Effekte, die Reaktion der Figuren und das Fehlerheft. Klänge nur über `Sound.play(name, { pitch, pan, vol, when, el })` bzw. `Sound.hold`, eigene Klänge einer Welt mit `Sound.register` am Ende von `wN.js`. Jeder Klang, den die Simulation auslöst, ist Klasse `phys` (exakt, ohne Variation und Tonart-Raster). Ein Klang, der nur Stimmung macht und keine Physik zeigt, wird im Modus so beschriftet. Regler mit eigenem Messklang bekommen `data-tick="off"`. Details: `docs/release-2.0/API.md`.
- **Bewegung:** Nur `transform` und `opacity`, Dauern aus den Motion-Tokens (`--dur-xs` … `--dur-xl`, höchstens 600 ms), Kurven `--ease-*`. Sprites laufen absichtlich ruckelig (8–12 fps über `steps()`). Animationen hängen am `Ticker`, nie an einer eigenen rAF-Schleife, und melden ihren Stopp in `Fx.stops` an. Alles beachtet `Fx.level()` (voll, dezent, aus) und blockiert nie die Eingabe.
- **Musik:** Welten rufen `Music` nicht selbst auf. Die Moduskarte darf `music: 'calm' | 'normal' | 'lively'` tragen, Thema, Stimmung, Signatur und Belohnung setzt der Kern.
- **Grafik und Klang sind synthetisiert:** Pixel-Sprites als Daten in `js/sprites/*.js` bzw. `wN/sprites.js`, Klänge und Musik mit der Web-Audio-API. Keine fremden Bild- oder Audiodateien.
- **Fehlerheft:** Aufgaben über `mcq`, `numq`, `orderq` oder `gapq` kommen von selbst wieder, auch Zufallsaufgaben mit ihren Werten. Dafür müssen die Aufgabendaten reine Daten sein. Funktionen (z. B. `checks`) fallen beim Wiederholen weg.
- **Wiederholung (Welt 10):** Jede Welt meldet in `wN.js` ihren Pool mit `registerReview(wid, { mcq, num, order, gap, statements, explain })` an. Die Einträge sind dieselben Datenarrays, die der Modus selbst benutzt (keine Kopie), jeweils mit dem Quellmodus `m`. Zufallsaufgaben als Generator `{ gen: () => numq-Daten }`. Neue Texte (wahre Fassung einer Fehlerjagd-Aussage, Memory-Bedeutung) tragen `origin: 'abgeleitet'`. Gleiche Formeln in mehreren Welten teilen sich eine `memoGroup`. `scripts/review-check.cjs` muss grün sein.
- Version und Changelog in `public/js/core.js` hochzählen.
- Beispiele aus dem Schulbuch: Liegen keine Fotos der Buchseiten im Projekt, wird ein Standardbeispiel gebaut und im Spiel als „Standardbeispiel“ gekennzeichnet (Welt 4: Garage, Sternreise, Station).

## Sync

- Spielen geht ohne Login. `localStorage` bleibt der Arbeitsspeicher.
- Login nur für den Sync: Cloudflare Access (One-time PIN) schützt ausschließlich `physik.cowsay.win/api`.
- Der Worker prüft das JWT aus `Cf-Access-Jwt-Assertion` selbst (RS256 gegen JWKS, iss, aud, exp). Schlüssel in KV ist die E-Mail.
- Merge statt Überschreiben (siehe `public/js/merge.js`). Der Worker schreibt nur bei geändertem Inhalt; ein reiner Sprung von `updatedAt` oder `t` zählt nicht (`KKMerge.sameContent`).
- Upload-Regeln (KV Free-Plan: 1000 Writes pro Tag für das ganze Konto, siehe `test/sync-upload.test.mjs`):
  - Wichtiges geht gebündelt nach 10 s Ruhe hoch, spätestens 60 s nach dem ersten Anlass: `modes` (Abschluss, Sterne, damit auch Freischaltungen), `erfolge`, `epoch` (Reset) und Fehlerheft-Änderungen auf den Bildschirmen `fehlerheft` und `wiederholen`.
  - Alles andere (`parts`, `drafts`, Fehlerheft-Einträge aus Modi) löst keinen eigenen Upload aus. Es fährt mit beim nächsten Upload, beim Verlassen eines Modus, bei `visibilitychange: hidden` und `pagehide` (keepalive), sonst spätestens 5 min nach der ersten offenen Änderung.
  - Eine simulierte Lernstunde (200 Antworten, 30 Entwürfe, 5 Modi) braucht 17 PUTs; vor 2.0.1 waren es 217.
- Scheitert `KV.put`, antwortet der Worker mit 503 `{ error: 'kv-limit', retryAt }` (nächstes 00:00 UTC, dazu `Retry-After`). Nur der dokumentierte 429 bei mehr als einem Write pro Sekunde auf denselben Schlüssel gibt `kv-busy` mit einer Minute. Der Client zeigt dann „Sync pausiert bis …“, hebt alles lokal auf (`Store.data.sync.pausedUntil` überlebt einen Neustart) und lädt erst nach `retryAt` wieder hoch.
- `modes` (echter Fortschritt) sind monoton: done per ODER, Sterne und last per Maximum. `parts` (Zwischenstände) sind Last-Write-Wins pro Schlüssel über den Zeitstempel `t`, den `Store.save()` setzt.
- `fehler` (Fehlerheft) ist Last-Write-Wins pro Eintrag über `t`. Gestrichene Einträge bleiben als Grabstein `{ t, x: 1 }`, damit das Streichen auch auf den anderen Geräten ankommt.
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

Browser-Prüfung (Server wie oben, aber auf Port 8765; braucht ein installiertes `playwright`):

```bash
node scripts/ui-check.cjs
```

Weitere Prüfungen mit demselben Server (vor einem Release):

```bash
node scripts/layout-check.cjs
```

```bash
node scripts/coverage-check.cjs
```

```bash
node scripts/perf-check.cjs
```

```bash
node scripts/sharp-check.cjs
```

```bash
node scripts/sprite-check.cjs --strict
```

```bash
KK_URL=http://localhost:8765/ node scripts/music-check.cjs
```

```bash
KK_URL=http://localhost:8765/ node scripts/review-check.cjs
```
