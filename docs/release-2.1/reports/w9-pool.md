# Welt 9 · Aufgaben-Pool für die Wiederholung (Release 2.1)

Branch `pool-w9`, Worktree `/home/user/kk-wt/w9`. Welt 9: Weltbilder und Kepler’sche Gesetze.

## Mengen

Ausgabe von `KK_URL=http://localhost:8779/ KK_WORLD=w9 node scripts/review-check.cjs`:

```
Welt  mcq    num    order  gap    state  wahr   falsch expl   Herl
w9    32     24     1      1      16     8      8      3      0
Memory: 3 Formeln

Alles in Ordnung.
```

| Art | Menge | Quellmodi |
|---|---|---|
| mcq | 32 | Comic 12 (+ 2 aus der Schularbeit), Beweise 9 (+ 1), Kepler 3 (+ 2), Planetarium 2, Eratosthenes 1 |
| num | 24, davon 14 Generatoren | Rechen-Trainer 11 Generatoren (+ 2 feste aus der Schularbeit), Beweise 2 Generatoren (Polarstern), Eratosthenes 2 feste + 1 Generator (+ 1 aus der Schularbeit), Kepler 3 (+ 2) |
| order | 1 | Eratosthenes (Herleitung des Erdumfangs, **ohne** `derivation`) |
| gap | 1 | Eratosthenes (Lückentext zur Methode) |
| statements | 16 (8 wahr, 8 falsch) | Fehlerjagd 15, Spickzettel 1 |
| explain | 3 | Schularbeit `EXPLAIN` (Quellmodi Eratosthenes, Planetarium, Kepler) |
| Memory | 3 Formeln | `w9-kepler3` (memoGroup `kepler3`), `w9-erato`, `w9-flaeche` (neu, siehe unten) |

Alle 14 Generatoren gehen über dieselben Funktionen wie die Modi (`randTask` + `numOpts`, `polarisNum` + `polarisQ`, `KKKepler.trainerTask` + `question`).

## Prüfungen

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| Pool-Prüfung ohne Befund | `scripts/review-check.cjs` | „Alles in Ordnung.“, Exit 0 (Ausgabe oben) | bestätigt |
| Alle Welten zusammen: kein Befund zu Welt 9 | `scripts/review-check.cjs` ohne `KK_WORLD` | 4 Memory-Befunde, alle zu w1/w2/w8 (`w1-add`/`w8-gal`, `w1-gamma`/`w2-gamma`, `w1-lf`/`w2-lc`) | bestätigt |
| Alle Tests grün | `node --test` | 353 Tests, 353 bestanden (vorher 344, dazu 9 in `test/w9-review.test.mjs`) | bestätigt |
| Modi zeigen dieselben Fragen wie vorher | Beweise, Eratosthenes, Planetarium, Kepler, Rechen-Trainer, Fehlerjagd | Playwright, Stand `HEAD` (Port 8780) gegen Worktree (Port 8779), gleicher Zufall: 90 Ansichten (jede Frage einzeln über den Zwischenstand), Argumente aller `mcq`/`numq`/`orderq`/`gapq`/`checkCard`/`taskCard`-Aufrufe identisch, Seitentext identisch bis auf Live-Zahlen der Animation (9 Ansichten: Planetarium „Tag 12/13“, Kepler „Tempo jetzt 1,47/1,48“) | bestätigt |
| Durchgespielt, Konsole sauber | Eratosthenes (9 Aufträge inkl. Herleitung, Lückentext, Zufallsaufgabe), Beweise (9 Indizien + 2 Polarstern-Rechnungen), Rechen-Trainer (7 Aufgaben) | alle Karten gelöst (Beweise: „Noch kein Fehler.“), „Fertig“ geklickt; alle 13 Routen von Welt 9 plus Formelheft und Fehlerheft besucht; nur `404 /api/progress` (kein Worker am Python-Server) | bestätigt |
| Layout ohne Befund | `scripts/layout-check.cjs`, `KK_ROUTES=formelheft,w9,w9-comic,w9-beweise,w9-eratos,w9-planetarium,w9-kepler,w9-rechnen,w9-errors,w9-boss,w9-spick` | „Keine Befunde.“ (hell/dunkel, 360 und 1440 px); Spickzettel freigeschaltet bei 360 px: keine scrollende Formel | bestätigt |

## Herausgezogene Arrays und Umbauten

Reine Umbauten: Die Modi lesen jetzt dieselben Objekte, die der Pool meldet (Vorher/Nachher-Vergleich oben).

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| Indiz-Fragen als Array `CLUE_Q` (Frage, Label, Antworten, Tipp), der Modus baut die Karte daraus | `public/js/w9/beweise.js:187`, Modus `:229` | Test „Keine Kopie“: `CLUE_Q[i].opts === CLUES[i].opts`, Fragetext wie vorher | behoben |
| Polarstern-Rechnung als `polarisQ(n)`, Modus und Generatoren nutzen dieselbe Funktion | `public/js/w9/beweise.js:188`, Modus `:234`, Pool `:254` | Quelltext-Test in `test/w9-review.test.mjs` | behoben |
| Eratosthenes: Herleitung (`label`, `steps: DERIV`, `free`, `okText`) und Lückentext (`label`, `text`, `gaps`) stehen jetzt im Auftrag statt in `make()` | `public/js/w9/eratos.js:67`, `:71`, `make()` `:235`–`:240` | `TASKS[order].steps === DERIV`, `TASKS[gap].gaps === GAPS.gaps` | behoben |
| Eratosthenes: Rechen-Optionen als `numOpts(T)` (feste und Zufallsaufgabe), Modus und Generator nutzen dieselbe Funktion | `public/js/w9/eratos.js:105` | Label „Rechnen“/„Neue Zahlen“, `rel: .02` wie vorher | behoben |
| Rechen-Trainer: `trainerTask(rng, typ)` aus `trainerSet` herausgezogen, `trainerSet` zieht in derselben Reihenfolge | `public/js/w9/physics.js:307`, Generatoren `public/js/w9/rechnen.js:66` | Test: `trainerSet(mulberry32(11))` gleich der Folge über `trainerTask` | behoben |
| Quellmodus `m` direkt an den Daten | `comic.js:556` (Vorhersage-Fragen), `kepler.js:403`, `planetarium.js:35`, `:58`, `eratos.js:39`, `:46`, `:60`, `:67`, `:71` | – | behoben |
| Schularbeit: nur `world: 'w9'`, Quellmodus über das vorhandene Feld `mode` | `public/js/w9/boss.js:271` | 5 von 8 MC, 5 von 7 Rechnungen, 3 Erklär-Fragen | behoben |

## Aussagen (`statements`)

Keine Aussage mit `origin: 'neu'`. Vier mit `origin: 'abgeleitet'`: Die Fehlerjagd-Zeile allein wäre ohne ihre Karte nicht verständlich, darum steht der Kartentitel bzw. die Zeile davor (beide wörtlich) davor. Das `why` ist jeweils die richtige Antwort der Begründungs-Frage derselben Karte (wörtlich).

| origin | Aussage | Quelle |
|---|---|---|
| abgeleitet | Erstes Kepler’sches Gesetz: Die Sonne steht im Mittelpunkt der Ellipse. (falsch) | `public/js/w9/errors.js:21` (Titel) + `:24` |
| abgeleitet | Zweites Kepler’sches Gesetz: In gleichen Zeiten legt der Planet gleich lange Bahnstücke zurück. (falsch) | `public/js/w9/errors.js:129` (Titel) + `:132` |
| abgeleitet | Jupiter ist 5,2-mal so weit von der Sonne entfernt wie die Erde. Also braucht Jupiter 5,2-mal so lange wie die Erde: 5,2 Jahre. (falsch) | `public/js/w9/errors.js:83` + `:85` |
| abgeleitet | Galilei sah 1610 Venus in allen Phasen, auch fast voll. Damit war bewiesen, dass sich die Erde um die Sonne bewegt. (falsch) | `public/js/w9/errors.js:107` + `:109` |

Die übrigen 12 Aussagen sind wörtlich: 4 falsche Fehlerjagd-Zeilen (Mittelalter, Kopernikus, Mars-Schleife, Sommer und Winter), 7 richtige Fehlerjagd-Zeilen mit ihrem `why` und aus dem Spickzettel „Kepler 3 gilt nur für Körper um denselben Zentralkörper.“ (`public/js/w9/spick.js:38`, am Satzende geteilt, zweiter Satz als `why`). Erzeugt in `public/js/w9/errors.js:231`–`:245` und `public/js/w9/spick.js:78`.

## Formel-Memory

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| `w9-kepler3`: `memoGroup: 'kepler3'`, Bedeutung = Titel „3. Kepler’sches Gesetz“ | `public/js/w9/w9.js:35` | review-check Memory-Liste | behoben |
| `w9-erato`: `memo: 'Erdumfang nach Eratosthenes'` (Titel ohne „(optional)“) | `public/js/w9/w9.js:38` | – | behoben |
| **Neue Formel** `w9-flaeche` „Flächensatz in Perihel und Aphel (optional)“, `tex: 'r_P·v_P = r_A·v_A'`, `memo: 'Flächensatz in Perihel und Aphel'`, freigeschaltet in Kepler. Welt 9 hatte nur 2 Formeln, review-check verlangt 3. Formel wörtlich aus dem Tipp `kepler.js:67`, Begründung aus dem Stationstext `kepler.js:26`, Erdwerte aus der Aufgabe `kepler.js:62`, gerechnet auch in der Schularbeit `boss.js:82`. Dazu dieselbe Zeile im Spickzettel-Formelheft | `public/js/w9/w9.js:41`, `public/js/w9/spick.js:58`, Test `test/w9.test.mjs` (Registry) | `29,3 · 152,1 / 147,1 = 30,30` km/s | offen (Physik-Prüfung) |

## Ausgelassen

| Gruppe | Aufgaben | Grund |
|---|---|---|
| Braucht das Experiment bzw. die Zeichnung | Eratosthenes: Schattenwinkel einstellen (`set`), „In der Zeichnung sind zwei Winkel …“, Stadion-Bereich („Probier es mit dem Regler …“); Planetarium: Rückläufigkeit anhalten (`retro`), Umlaufzeit aus dem Protokoll (`num`), „Vergleiche die Bilder …“, Stellung von Erde und Mars (Begründung „Im Modell sind die Bahnen Kreise …“); Kepler: Faden zeichnen, Sonne antippen, Exzentrizität einstellen | ohne Bühne nicht lösbar |
| Fehlerjagd-Begründungen (`mcq`) | 11 Karten | Die Frage bezieht sich auf „die Aussage“ der Karte; ihr Inhalt steckt in den Aussagen (`why`) |
| Zeitstrahl | Ordnungsaufgabe `EVENTS`, Zuordnungen `PEOPLE`/`CHIPS`/`BINS`/`TRAPS`/`ARGS` | Keine Herleitung. Das `okText` verweist auf den Zeitstrahl darunter („Darunter findest du …“), der Standardtext von `orderq` („Jeder Schritt folgt aus dem vorherigen“) passt nicht zu einer Zeitfolge, eigenständig nur mit neuem Text. Zuordnungen sind keine Pool-Art |
| Schularbeit, andere Welten | 3 MC (`w1`), 2 Rechnungen (`w1`, `w2`) | gehören in die Pools von Welt 1 und 2 |
| Schularbeit, Herleitung | `DERIV_TASK` | dieselben Schritte wie die Eratosthenes-Herleitung (schon im Pool); `okText` ist eine Punkte-Funktion |

## Anforderungen an den Lead

1. **Dritte Formel freigeben oder ablehnen.** `w9-flaeche` ist neu (Formelheft und Spickzettel), nur wegen „mindestens 3 Formeln“. Der Physik-Agent soll Formel und Notiz prüfen. Ablehnen heißt: `w9.js:41` und `spick.js:58` entfernen und die Mindestzahl für Welt 9 senken. Auch w3, w6 und w7 haben weniger als 3 Formeln.
2. **Erklär-Fragen namensräumen.** Die `id`s `e1`–`e3` sind nur innerhalb der Schularbeit eindeutig, andere Welten nutzen dieselben. Bitte in `review.js` mit der Welt präfixen.
3. **Fehlerheft-Kennungen aus der Schularbeit.** Die Boss-Aufgaben stehen mit ihrem `mode` im Pool (beweise, comic, kepler, eratos, rechnen). Das Fehlerheft speichert sie in der Schularbeit unter `boss`. Dieselbe Aufgabe hat also zwei Kennungen; bitte entscheiden, welche gilt.
4. **Einheit „Stadien“.** Sie steht nicht in `UNITS`. Als reine Zählgröße geht sie trotzdem durch (`parseQty`/`toUnit` geprüft). Optional ein Alias „Stadion/Stadien“ in `core.js`.
5. **Ähnliche Fragen in einer Runde.** Comic und Schularbeit fragen beide „Wo steht die Sonne …“. Falls Runden nach Thema entdoppeln sollen, braucht `review.js` eine Regel; aus Welt 9 heraus geht das nicht.
6. **`kepler3` ist bisher nur in Welt 9 belegt.** Steht das 3. Kepler’sche Gesetz in einer anderen Welt, muss es dort `memoGroup: 'kepler3'` tragen.
7. Keine Memory-Befunde, die eine andere Welt lösen muss (Stand dieses Worktrees).
