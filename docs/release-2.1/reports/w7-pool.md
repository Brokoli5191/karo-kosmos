# Welt 7 – Aufgaben-Pool für Welt 10 (Release 2.1)

Branch `pool-w7`, Code-Commit `64f0207` („Add review pool for world 7“). Der Bericht kommt im Commit danach.

## Mengen (Ausgabe von `KK_WORLD=w7 node scripts/review-check.cjs`)

| Welt | mcq | num | order | gap | Aussagen | wahr | falsch | explain | Herleitung | Memory |
|---|---|---|---|---|---|---|---|---|---|---|
| w7 | 26 | 11 | 0 | 1 | 16 | 8 | 8 | 3 | 0 | 4 Formeln |

Ergebnis: „Alles in Ordnung.“

Woher die Aufgaben kommen:
- **mcq 26:** Comic 8, HRD-Größenfragen 2, Sonne 2, Fehlerjagd-Begründungen 9, Boss-MC mit `world: 'w7'` 5.
- **num 11:**
  - 7 Generatoren: Wien-Rechner `starT2L`, `starL2T`, `glowC`, `camL2T`, `coolC`, `ratio`; Detektiv `temperatur`;
  - Boss-Rechnungen mit `world: 'w7'`: 4.
- **gap 1:** Sonne.
- **Aussagen 16:** aus der Fehlerjagd.
- **explain 3:** Boss.

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| Pool angemeldet, Aufrufe je am Dateiende neben den Daten. | `public/js/w7/comic.js:452`, `hrd.js:222`, `sonne.js:133`, `errors.js:197`, `boss.js:136`, `wien.js:191`, `detektiv.js:157` | review-check: „Alles in Ordnung.“ (Tabelle oben) | behoben |
| `node --test` grün, auch mit der neuen Datei `test/w7-review.test.mjs` (7 Tests). | `test/w7-review.test.mjs` | `# tests 351 · # pass 351 · # fail 0` | behoben |
| Umgebaute Modi im Browser durchgespielt. Ergebnis: Wien-Rechner 8 von 8 Aufgaben, Detektiv Fall 1 (3 von 3), Sonne Lückentext, Comic-Vorhersage, Fehlerjagd (Zeile und Begründung). HRD, Boss, Sternleben und Labor öffnen. Konsole überall sauber. | Playwright, Port 8777 | Screenshots `/tmp/claude-0/s/706417623689/scratchpad/shots/` (`wien.png`, `sonne-gap.png`, `formelheft-w7.png`) | behoben |
| layout-check über `w7-wien, w7-detektiv, w7-sonne, w7-comic, w7-hrd, w7-errors, w7-boss, formelheft` | `scripts/layout-check.cjs` | keine Befunde, 4 Varianten | behoben |
| Die Testdatei `w7.test.mjs` ist jetzt strenger. Sie prüft die genaue Formelliste statt nur „1 Formel“ und zusätzlich: Wien unverändert, memoGroups, `origin` der neuen Formeln. `w7fix` und `w7rel2` sind unverändert. | `test/w7.test.mjs:113-123` | Diff: `assert.equal(w.formulas.length, 1)` → `ids === 'w7-wien,w7-kelvin,w7-ratio,w7-sb'` und weitere | behoben |

## Herausgezogene Arrays und Felder

Ich habe keine Texte, Zahlen, Schlüssel oder Toleranzen geändert. Ergänzt sind nur `m` und die Felder, die vorher in der Render-Funktion standen.

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| Lückentext: `q` und `task` standen im `gapq`-Aufruf der Render-Funktion. Sie liegen jetzt im Datenobjekt `GAPS` (dazu `m: 'sonne'`). Der Modus liest sie von dort. | `public/js/w7/sonne.js:51-54`, Aufruf `sonne.js:121` | Text wörtlich übernommen; Playwright: Lückentext gleich | behoben |
| numq-Optionen von Wien-Rechner und Detektiv standen als Objektliteral in der Render-Funktion. Jetzt gibt es dafür `W7.numOpts(t)` (q, unit, answer, `rel: .02`, checks, hint, solution, explain). Modi und Generatoren benutzen ihn. | `public/js/w7/kit.js:359-360`; `wien.js:176`, `detektiv.js:139` | Test „Generatoren“: Ausgabe = `numOpts(task(seed, i))` bzw. `questions(makeCase(seed, 0))[0]`, `rel` 0,02 | behoben |
| Generatoren ziehen mit derselben Funktion wie der Modus: `task(W7.newSeed(), i)` bzw. `makeCase(W7.newSeed(), 0)`. Kennung `m:key`. | `wien.js:191-194`, `detektiv.js:157-159` | 30 Züge, jeweils mindestens 3 Varianten (review-check und Test) | behoben |
| `m` ergänzt: Comic-Panels `q` (9×), HRD `SIZE` (2×), Sonne `MCS` (2×), Fehlerjagd `reason` (9×) | `comic.js:246…319`, `hrd.js:72,78`, `sonne.js:37,43`, `errors.js:15…87` | Test „Identität“: Pool-Objekte `===` Modus-Objekte | behoben |
| Boss: Der Pool filtert `MC`, `CALC` und `EXPLAIN` mit `world === 'w7'` und kopiert nichts. `world` und `mode` bleiben. | `boss.js:133-136` | Test: keine Pool-Aufgabe mit `world` ≠ `w7` | behoben |
| Fehlerjagd-Aussagen: `STATEMENTS` werden aus `ITEMS` berechnet (wörtliche Zeilen; Begründung aus `ok[i]` bzw. der richtigen Antwort von `reason`). Die Auswahl steht in `ALONE`. | `errors.js:181-196` | Test „Aussagen“: Texte wörtlich, `ok`/`why` nach Regel, 8 wahr / 8 falsch | behoben |

## Aussagen mit `origin` (für den Physik-Agenten)

Neue Texte gibt es nicht (`origin: 'neu'` kommt nicht vor). Zwei Aussagen sind `abgeleitet`: Jede zieht zwei wörtliche Fehlerjagd-Zeilen zusammen, weil die zweite Zeile mit „Also“ bzw. „Deshalb“ auf der ersten aufbaut. Die anderen 14 Aussagen sind einzelne Zeilen, wörtlich.

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| `ok: false` · „Die Heizspirale einer Herdplatte glüht bei 800 °C. Also setzt man $T = 800\,\text{K}$ in das Wien’sche Gesetz ein.“ · why: „Man muss 273 addieren: $T = 800 + 273 = 1073\,\text{K}$.“ | Zeilen `errors.js:58` (0 + 1), why `errors.js:62` | wörtlich zusammengesetzt | offen (Physik-Prüfung) |
| `ok: false` · „Die Sonne hat ihr Strahlungsmaximum bei etwa 500 nm, also im Blaugrünen. Deshalb leuchtet die Sonne grün.“ · why: „Alle sichtbaren Farben kommen kräftig an, die Mischung ist Weiß.“ | Zeilen `errors.js:67` (0 + 1), why `errors.js:71` | wörtlich zusammengesetzt | offen (Physik-Prüfung) |

## Formel-Memory und `memo`-Texte

`memo`-Texte gibt es keine, alle Titel tragen. Welt 7 hatte nur eine Formel. Für mindestens 3 Formeln habe ich drei ergänzt, die in der Welt schon als Text stehen (`origin: 'abgeleitet'`). Das Formelheft zeigt sie sauber an (`formelheft-w7.png`).

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| `w7-wien` bekommt `memoGroup: 'wien'`, sonst unverändert. | `public/js/w7/w7.js:36` | Test: tex und unlock unverändert | behoben |
| Neu: `w7-kelvin` „Celsius in Kelvin“, $T = ϑ + 273$, freigeschaltet mit `wien` | `w7.js:41-43` | Quellen: `spick.js:15`, `wien.js:88`, `wien.js:124`, `wien.js:181` | offen (Physik-Prüfung) |
| Neu: `w7-ratio` „Verhältnis zweier Sterne (Wien)“, $\frac{T_A}{T_B} = \frac{λ_B}{λ_A}$, freigeschaltet mit `wien` | `w7.js:44-46` | Quellen: `spick.js:16`, `wien.js:133`, `wien.js:135-136` | offen (Physik-Prüfung) |
| Neu: `w7-sb` „Bonus: Stefan-Boltzmann-Gesetz“, $L = 4πR^2·σT^4$, `memoGroup: 'stefan-boltzmann'`, freigeschaltet mit `hrd` | `w7.js:47-48` | Quellen: `hrd.js:214`, `labor.js:101`, `spick.js:32` | offen (Physik-Prüfung) |
| Der Spickzettel-Abschnitt „Formelheft“ nennt nur Wien. Kelvin, Verhältnis und $L ∼ R^2·T^4$ stehen dort in anderen Abschnitten. Nicht geändert, weil der Inhalt bleibt. | `public/js/w7/spick.js:53-54` | – | offen (Entscheidung Lead) |

## Ausgelassene Aufgaben (in Gruppen)

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| Labor-MC (3): Sie verweisen auf das Labor („… im Labor …“, „Probier es im Labor aus“, „Kurve merken“). Die Einstellaufgaben haben kein mcq- bzw. num-Format. | `labor.js:18-50` | Briefing Regel 2 | verworfen (Modusbezug) |
| Sternleben: MC 0, 2 und 3 verweisen auf Simulation bzw. Diagramm („Im Diagramm steht …“, „Der Stern im Diagramm …“, „Spiel ihn bis zum Ende ab“). MC 5 hat den Tipp „Wähle 0,3 Sonnenmassen …“. Die `run`-Aufträge haben kein Pool-Format. | `leben.js:34-75` | Text-Filter in `w7-review.test.mjs` trifft alle | verworfen (Modusbezug) |
| HRD Platzieren und Gruppe: Diagramm-Schritte ohne mcq-Daten | `hrd.js:94` | – | verworfen (Modusbezug) |
| Comic-Panel `shift`: Das richtige `why` sagt „Genau das zeigen die drei Kurven“. | `comic.js:264-268` | – | verworfen (Bildbezug) |
| Wien-Rechner `band` und `color`, Detektiv Schritte 2 und 3: Zufalls-MC. Für mcq kennt der Pool keine Generatoren. | `wien.js:92`, `wien.js:138`, `detektiv.js:64` | `review.js` erlaubt `gen` nur bei num | offen (siehe Anforderung 1) |
| Sonne `ORDERS` und Boss `PRO` (Teil C): keine Herleitung (`order` nur Welt 1/2). Die Bedientexte der Reihenfolge stehen außerdem in `orderCard`. | `sonne.js:10`, `boss.js:108` | Briefing Regel 4 | verworfen (nicht vorgesehen) |
| Boss-Aufgaben mit `world` w1, w2, w4 (3 MC, 2 CALC) | `boss.js:45`, `:51`, `:57`, `:88`, `:97` | Briefing Regel 3 | verworfen (andere Welt) |
| Aus der Fehlerjagd fehlen: „Rechnung: Sonne“ (Formelzeilen ohne Satz), Anschlusszeilen mit „Danach …“ bzw. „Dort …“ und einzelne Zeilen, die eine zusammengezogene Aussage vorwegnehmen würden. | `errors.js:48`, `ALONE` in `errors.js:186-189` | Test „Aussagen“: kein Anfang mit Also/Deshalb/Danach/Dort | verworfen (nicht eigenständig) |

## Anforderungen an den Lead

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| 1. (optional) MC-Generatoren im Pool zulassen (`{ m, key, gen }` auch bei `mcq`). Dann könnten Wien `band`/`color` und Detektiv-Schritte 2/3 dazu. | `public/js/review.js` (`check`) | 4 weitere Zufallsaufgaben | offen |
| 2. Fehlerheft-Kennung: Der Boss speichert seine Aufgaben unter Modus `'boss'`, der Pool unter `mode` (z. B. `comic`, `hrd`). Dieselbe Aufgabe bekommt so zwei verschiedene Fehlerheft-Kennungen. Bitte entscheiden, ob das gewollt ist. | `public/js/fehlerheft.js` (`idOf(w, m, k, d)`), `boss.js:136` | – | offen |
| 3. Die Erklär-Fragen haben kurze IDs (`e1`–`e3`, im Boss mit dem Präfix `'w7-boss-'`). Im Pool brauchen sie einen Namensraum je Welt, sonst kollidieren sie mit anderen Welten. | `boss.js:120` | – | offen |
| 4. Memory-Befunde, die nur andere Welten lösen können (review-check ohne `KK_WORLD`): `w1-add`/`w8-gal` haben dieselbe Formel; `w1-gamma`/`w2-gamma` haben dieselbe Formel und dieselbe Bedeutung „Gamma-Faktor“; `w1-lf`/`w2-lc` | `public/js/w1/w1.js`, `w2/w2.js`, `w8/w8.js` | review-check ohne Filter: 4 Befunde, keiner aus w7 | offen (Welten 1, 2, 8) |
| 5. Bitte den Physik-Agenten prüfen lassen: die 3 neuen Formeltexte (`w7-kelvin`, `w7-ratio`, `w7-sb`) und die 2 abgeleiteten Aussagen | `w7.js:41-48`, `errors.js:186-195` | Abschnitte oben | offen |
