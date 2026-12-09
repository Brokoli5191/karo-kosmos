# Welt 5 · Aufgaben-Pool für Welt 10 (Release 2.1)

Branch `pool-w5`, Code-Commit `71c027e` („Add review pool for world 5“). Der Bericht ist ein eigener Commit danach.
Kein Push.

## Mengen (review-check)

`KK_URL=http://localhost:8775/ KK_WORLD=w5 node scripts/review-check.cjs`:

| Welt | mcq | num | order | gap | state | wahr | falsch | expl | Herl |
|---|---|---|---|---|---|---|---|---|---|
| w5 | 28 | 28 | 3 | 5 | 16 | 8 | 8 | 3 | 0 |

Memory: 7 Formeln, keine Memory-Befunde. Ergebnis: „Alles in Ordnung.“

Wie sich die Mengen zusammensetzen:

| Art | Quellen |
|---|---|
| mcq 28 | Comic 12, Labor 1, Fehlerjagd-Begründungen 9, Spektrum Fall 4 (Andromeda) 1, Schularbeit Teil A (nur `world: 'w5'`) 5 |
| num 28 | fest: Schularbeit Teil B 5, Licht 2, Grußkarten 6, Andromeda 1 · Generatoren 14: Trainer 6, Spektrum 7, Grußkarten-Transfer 1 |
| order 3 | Herleitung 2, Licht 1 |
| gap 5 | Herleitung 3, Licht 2 |
| statements 16 | Fehlerjagd: 8 wahr, 8 falsch (davon 2 `abgeleitet`) |
| explain 3 | Schularbeit Teil D (`e1` bis `e3`) |

## Änderungen

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| Neuer Helfer `W5Kit.poolOf(steps)`: Er sortiert die Schritte mit Quellmodus `m` nach Art. Die Objekte bleiben dieselben. | `public/js/w5/kit.js:301` | `test/w5-review.test.mjs` „Pool = dieselben Objekte wie die Modi“ | behoben |
| Comic: Alle 12 Fragen tragen `m: 'comic'`. Der Kontext für Claude heißt jetzt `task` statt `ctx` (Feldname laut Vertrag), der Text ist unverändert. Danach `registerReview` mit `PANELS[].q`. | `public/js/w5/comic.js:331`, Modus `:408` | Playwright: `_ask.task` der Karte = `W5Data.comic[1].q.task`; `test/w5.test.mjs` prüft `p.q.task` gleich streng wie vorher `ctx` | behoben |
| Labor, Herleitung, Licht: Die Schritte, die für sich stehen, tragen `m`. Die Registrierung erfolgt über `poolOf(STEPS)`. | `labor.js:75,110` · `herleitung.js:27–56,68` · `licht.js:34,53,64,73,83,106` | review-check, Identitätstest | behoben |
| Trainer: Sechs Generatoren (`soundSource`, `soundObserver`, `soundInverse`, `light`, `redshift`, `radar`) ziehen die Rechen-Karte aus `build(D.gen[key](Math.random))`, also aus demselben Baustein wie der Modus. | `trainer.js:137–140` | Test „Generatoren = Modus-Bausteine“ (gleiche Saat, gleiche Karte) | behoben |
| Spektrum: Fall 4 (Andromeda, feste Zahlen) wurde aus `build()` in das Array `ANDROMEDA` herausgezogen. Die Zahlen kommen aus `andromedaCase()` in `physics.js` (Node-testbar). Dazu kommen sieben Generatoren für die Rechen-Karten der Fälle 1, 2, 3 und 5. | `spektrum.js:58–72,143,177–182` · `physics.js:289` | Playwright: Fall 4 mit Spektrum-Grafik, 302 km/s wird als richtig angenommen | behoben |
| Grußkarten: Die 8 Schritte der Hauptreise wurden aus `makeSteps()` in das Array `MAIN_STEPS` herausgezogen. Davon tragen 6 Rechen-Schritte `m`. Die Transferfrage „Umkehr“ wird ein Generator über eine zufällige `TWIN_TRIPS`-Reise. | `gruss.js:25–99,102,128–130` | Playwright: Frage 5 der Hauptreise lösbar (18 J) | behoben |
| Fehlerjagd: 9 Begründungs-mcq tragen `m`. 16 Aussagen wurden wörtlich aus den Zeilen der Karten gebaut (`W5Data.errorStatements`). | `errors.js:178,193–208` | Test „Aussagen wörtlich, je ein Satz“ | behoben |
| Schularbeit: In den Pool kommen nur `MC`, `CALC` und `EXPLAIN` mit `world === 'w5'`. Teil C bleibt draußen. | `boss.js:160` | review-check: 5 mcq, 5 num, 3 explain | behoben |
| Formel-Memory: `memoGroup` ist `doppler-klassisch` für die 4 Schallformeln, `doppler-rel` für die 2 Lichtformeln und `rotverschiebung` für z. | `w5.js:39–57` | Test: `pickMemo` nur aus Welt 5 ergibt 3 Paare | behoben |
| Inhalte sind unverändert: Ich habe eine Momentaufnahme aller Aufgabendaten vorher und nachher verglichen (Comic, Labor, Herleitung, Licht, Fehlerjagd, Schularbeit, Spickzettel, Trainer und Spektrum mit je 5 Saaten, alle 6 Reisen, Formeln). | alle w5-Dateien | Vergleich ohne `m`/`memoGroup` und mit `ctx`→`task`: „gleich“ | bestätigt |
| Neuer Test `test/w5-review.test.mjs` mit 6 Tests. Er prüft: Mengen und `KKReview.check` (Generatoren 50×), Fehlerheft-Rezept, Objektidentität, keine Verweise auf Labor/Diagramm/vorige Frage, Aussagen, Generatoren, Memory-Gruppen. | `test/w5-review.test.mjs` | `node --test`: 350/350 grün | behoben |
| Browser-Durchlauf: Comic, Labor, Herleitung, Licht, Trainer, Spektrum, Grußkarten, Fehlerjagd und Schularbeit bei 360 und 1440 px. Keine Skriptfehler. Einzige Meldung ist `404 /api/progress`, die vom statischen Python-Server kommt (kein Sync-Backend). | – | Screenshots `/tmp/claude-0/s/706417623689/scratchpad/w5/shots/` | bestätigt |
| Fehlerheft-Kennung einer im Comic falsch beantworteten Frage = `Review.feId` des Pool-Eintrags. | `comic.js` Bild 2 | Playwright: `f1735jne` = `f1735jne` | bestätigt |
| layout-check für die 9 Routen `w5-*`, hell und dunkel, 360 und 1440 px | – | „Keine Befunde.“ | bestätigt |

## Herausgezogene Arrays

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| `ANDROMEDA` (2 Karten von Fall 4) aus `build()`. `build()` hängt sie mit `steps.push(...ANDROMEDA)` an. | `public/js/w5/spektrum.js:58` | Momentaufnahme gleich | behoben |
| `andromedaCase()`: feste Zahlen für Fall 4, auch in `spectrumCases()` benutzt | `public/js/w5/physics.js:289,315` | Momentaufnahme gleich | behoben |
| `MAIN_STEPS` (Hauptreise, 8 Schritte) aus `makeSteps(TR)`. `makeSteps` gibt `MAIN_STEPS.concat(Transfer)` zurück. | `public/js/w5/gruss.js:25` | Momentaufnahme gleich (6 Reisen) | behoben |
| `STATEMENTS` (Aussagen aus den Fehlerjagd-Zeilen) | `public/js/w5/errors.js:199` | Test | behoben |

## Aussagen mit `origin`

Es gibt keine Aussage mit `origin: 'neu'`. Zwei Aussagen sind `abgeleitet`, beide `ok: false`. Die Begründung ist jeweils wörtlich die richtige Begründung der Karte.

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| „Weil die Rettung beim Näherkommen lauter wird, wird ihr Ton auch höher.“ Zusammengezogen aus Zeile 1 („Je näher die Rettung kommt …“) und der falschen Zeile 2 („Weil sie lauter wird …“). Allein ist unklar, wer „sie“ ist. | `errors.js:204`, Quelle `errors.js:44–47`, Merksatz `spick.js:25` („Lauter ist nicht höher“) | Test | behoben |
| „Beim Radar gilt für die Frequenzänderung $Δf ≈ \frac{v}{c}·f$.“ Zusammengezogen aus dem Kartentitel und der falschen Zeile 3 („Darum gilt …“). | `errors.js:205`, Quelle `errors.js:110–114`, Spickzettel `spick.js:44–46` (Faktor 2), `spick.js:62` | Test | behoben |

## memo-Texte

Keine. Die Titel der 7 Formeln tragen die Bedeutung, zum Beispiel „Schall: Quelle nähert sich“ und „Licht: Quelle entfernt sich“ (`w5.js:39–57`).

## Ausgelassene Aufgaben

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| Diese Aufgaben verweisen auf das Labor, auf Abspielen, Nachmessen, die Kurve oder das Diagramm: 2 Regler-Aufträge, „das Labor zeigt“, „nachmessen“, 2× „abspielen“, Licht „Kurve erscheint“ und „Diagramm“, Grußkarten-Vorhersage „abspielen“. | `labor.js:37,42,64,83,88,97` · `licht.js:24,94` · `gruss.js:36` | Test-Regex fängt alle Phrasen | verworfen (nicht eigenständig) |
| Diese Aufgaben verweisen auf die vorige Frage: „Gleiche Situation“ (Ohr B), „andere Sicht … wieder“ und „Gleiche Reise“ beim Transfer 2. | `labor.js:53` · `licht.js:45` · `gruss.js:112` | Test-Regex | verworfen (nicht eigenständig) |
| Diese Aufgaben setzen Wissen aus dem Modus voraus. Bei der Grüße-Deutung steht „ein Gruß pro eigenem Jahr“ nicht im Fragetext. Bei der Fehlerjagd „Welches c?“ folgt nur aus Zeile 1, dass es um Schall geht, und für Licht wäre die Rechnung richtig. Die Karte liefert deshalb weder eine Begründungs-mcq noch eine falsche Aussage. | `gruss.js:91` · `errors.js:11` | – | verworfen (nicht eigenständig) |
| Auswahlfragen mit Zufallszahlen: mcq kennt keinen Generator. Betroffen sind 6× Trainer-Formelwahl, Spektrum Fall 1 Richtung, Fall 3 Deutung und Fall 5 Näherung. Die zugehörigen Rechen-Karten sind als Generatoren im Pool. | `trainer.js:22,81,103,116` · `spektrum.js:84,128,155` | – | verworfen (kein Format) |
| Fehlerjagd-Karten „Zeile antippen“ sind `custom` und haben kein Pool-Format. | `errors.js:177` | – | verworfen (kein Format) |
| Fehlerjagd-Zeilen, die als Aussage nicht für sich stehen („sie“, „Es“, „Darum“, „hier“), die Zeile „Beobachter nähert sich“ ohne Schall-Bezug sowie inhaltliche Dubletten | `errors.js:11–120` | Kommentar `errors.js:186–190` | verworfen (nicht eigenständig) |
| Schularbeit Teil C (Herleitung): Dieselbe Herleitung steht schon im Herleitungs-Puzzle. Teil C der Generalprobe nimmt Herleitungen aus Welt 1 und 2. | `boss.js:130,157` | – | verworfen (Dublette) |
| Schularbeits-Wiederholungen anderer Welten: MC w1, w3, w4 und CALC w2, w4 | `boss.js:48,54,60,113,120` | Filter `world === 'w5'` | verworfen (andere Welt) |

## Anforderungen an den Lead

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| Die Pool-Einträge von Welt 5 sind die Modus-Schritte. Sie tragen also auch Modus-Felder: `label` („Fall 2 · …“, „Begründung“, „Auftrag“, „Lückentext“, „Transfer“ …), `kind`, `hide`, `need`, `trip`, `tab`, `after`, `pre`. Welt 10 sollte `label` durch ein eigenes ersetzen oder `label`/`kind` in `POOL_ONLY` aufnehmen. Die übrigen Felder sind harmlos, landen aber im Baustein bzw. im Fehlerheft-Rezept (`pre` ist eine Funktion und wird übersprungen). | `public/js/review.js` (`POOL_ONLY`) | review-check grün; Rezept < 3000 Zeichen (Test) | offen |
| Die explain-ids lauten nur `e1` bis `e3`. Welt 10 sollte Entwurfs-Schlüssel je Welt präfixieren. In der Schularbeit heißen sie `'w5-boss-' + id`. | `boss.js:143–147` | – | offen |
| Die `why`-Texte wahrer Aussagen beginnen wörtlich mit „Stimmt: “. „Stimmt's?“ kann diesen Präfix in der Anzeige weglassen, falls er doppelt wirkt. | `errors.js:46` u. a. | – | offen |
| Eine Schularbeitsaufgabe steht im Fehlerheft unter `m: 'boss'`, im Pool aber unter ihrem `mode` (z. B. `comic`). Die adaptive Gewichtung wirkt für diese 10 Aufgaben deshalb nur über Fehler aus Welt 10. Wenn gewünscht, sollte `review.js` beide Kennungen zusammenführen. | `boss.js:17–120` | – | offen |
| Info: Die 4 Schallformeln teilen sich `doppler-klassisch`. Damit kommt pro Runde höchstens eine von ihnen dran, und Welt 5 allein liefert 3 Memory-Paare. Falls eine andere Welt `doppler-*` oder `rotverschiebung` nutzt, gilt die Gruppe weltübergreifend. Es gibt keine Memory-Befunde. | `w5.js:39–57` | review-check | offen |
