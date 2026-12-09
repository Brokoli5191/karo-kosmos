# Welt 8 – Aufgaben-Pool für die Wiederholung (Release 2.1)

Branch `pool-w8`, Code-Commit `e21847d` („Add review pool for world 8“). Bericht im Folge-Commit.

## Mengen (Ausgabe von `scripts/review-check.cjs`, `KK_WORLD=w8`)

| Welt | mcq | num | order | gap | state | wahr | falsch | expl | Herl |
|---|---|---|---|---|---|---|---|---|---|
| w8 | 44 | 18 | 3 | 3 | 16 | 9 | 7 | 3 | 0 |

Memory: 5 Formeln. Ergebnis: „Alles in Ordnung.“

- Ohne Filter bleibt für Welt 8 ein Befund: „gleiche Formel in w1-add, w8-gal ohne gemeinsame memoGroup“. `w8-gal` trägt `memoGroup: 'galilei'`, den Rest kann nur Welt 1 lösen (siehe Anforderungen).
- `node --test`: 351/351 grün, davon 7 neue Tests in `test/w8-review.test.mjs`.
- Playwright: alle umgebauten Modi durchgespielt (comic, drehscheibe, kreis, kraefte, is, wetter, rechnen, errors, boss). Konsole sauber bis auf die erwartete 404 von `/api/progress` (lokal kein Worker). Alle 71 festen Pool-Aufgaben und je ein Zug pro Generator wurden mit den echten Bausteinen gebaut.
- `layout-check`: keine Befunde.

Zusammensetzung:
- mcq 44: Formelwahl Rechnen 6, IS-Detektiv (feste Fälle) 4, Kraftpfeile-Nachfragen 3, Drehscheibe 4, Wetter 9, Comic 13, Schularbeit 5.
- num 18: Generatoren Rechnen 6 und IS-Detektiv 3 sowie fest Kraftpfeile 1, Drehscheibe 1, Wetter 3, Schularbeit 4.
- order 3: Kreis-Herleitungen v und F sowie Schularbeit Teil C (ohne `derivation`).
- gap 3: Kreis-Lückentext, Sätze 1 bis 3.
- Aussagen 16: Fehlerjagd, 14 wörtlich und 2 abgeleitet.
- explain 3: Schularbeit.

## Herausgezogene Arrays und Umbauten

Inhalte bleiben gleich. Ein Vergleich alt gegen neu lief über `isCase` und `calcTask` (je 200 Seeds), `FORCE_SCENES` und `FORMULA`: inhaltlich gleich, nur das neue Feld `m` kommt dazu.

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| Gemeinsame Funktion `checksOf` ergänzt `{ value, msg }` um `test` (±2 %), `value` bleibt erhalten. Grund: `KKReview.check` verlangt `test`. | `public/js/w8/physics.js:137`, `public/js/w8/draw.js:170` (`W8.checksOf` = `KKRot.checksOf`) | Test „Checks ±2 %“ | behoben |
| Feste Fälle des IS-Detektivs (raumFrei, labor: Einordnung und Nachfrage) aus `isRaw` nach `IS_FIXED` gezogen. `isRaw` gibt jetzt dieselben Objekte zurück. | `public/js/w8/physics.js:430–465`, `:558`, `:684` | Test „keine Kopien“, Vergleich über 200 Seeds | behoben |
| Formelwahl-Fragen `FORMULA` (6) mit `m: 'rechnen'` | `public/js/w8/physics.js:366–401` | review-check | behoben |
| Kraftpfeile-Nachfragen mit `m: 'kraefte'`. Puck-Checks über `checksOf`, `followCard` übergibt `Q.checks`. | `public/js/w8/physics.js:716`, `:735`, `:750`, `:766`; `public/js/w8/kraefte.js:152`, `:171–172` | review-check, Playwright | behoben |
| Rechnen: Die Render-Funktion baute die numq-Optionen selbst, jetzt übernimmt das `numOf(T)`. Im Pool läuft ein Generator je `CALC_TYPES`-Typ. | `public/js/w8/rechnen.js:12`, `:47–50` | Test „Generatoren“ (≥ 5 Varianten in 40 Zügen) | behoben |
| IS-Detektiv: `numOf(follow)` wie oben. Generatoren für die Zahl-Nachfragen zug, autobahn und liftAn. | `public/js/w8/is.js:14`, `:50–53` | Test „Generatoren“ | behoben |
| Drehscheibe: `m` an mcq/num, Checks von Aufgabe 2 an der Quelle über `checksOf`, der Modus übergibt `T.checks` | `public/js/w8/drehscheibe.js:23–79`, `:178`, `:446` | Playwright | behoben |
| Wetter: `m` an 9 mcq und 3 num, Checks an der Quelle, `taskFlow` übergibt `T.checks` | `public/js/w8/wetter.js:19–108`, `:188`, `:459` | Playwright | behoben |
| Kreis: `m` an den Herleitungen. Frage `q` (bisher Literal in `make`) und `task` stehen jetzt in jedem Lückentext-Satz (`GAP_Q`). | `public/js/w8/kreis.js:11`, `:23`, `:50–70`, `:173–176` | Test „Lückentext unverändert“ | behoben |
| Comic: `m: 'comic'` an den 13 Panel-Fragen | `public/js/w8/comic.js:221–308`, `:448` | review-check | behoben |
| Schularbeit: CALC-Checks an der Quelle (`W8.checksOf`), Teil B übergibt `d.checks`. `DERIV` trägt `world`/`mode`, Teil C nutzt `data: DERIV`. Im Pool landen nur Aufgaben mit `world === 'w8'`. | `public/js/w8/boss.js:62–97`, `:98`, `:126`, `:261–267` | Test „Teil C unverändert“, Playwright | behoben |
| Aussagen aus der Fehlerjagd (`STATEMENTS`) | `public/js/w8/errors.js:200–218` | Test „wörtliche Aussagen“ | behoben |
| Formel-Memory: `memo`/`memoGroup` gesetzt, Kopfkommentar ergänzt | `public/js/w8/w8.js:6–7`, `:36`, `:45`, `:48`, `:51` | review-check Memory 5 | behoben |

## Aussagen mit `origin` (nur `abgeleitet`, keine `neu`)

Die anderen 14 Aussagen sind wörtliche Fehlerjagd-Zeilen. Wahre Zeilen bekommen ihr „Stimmt:“-Feedback als `why`, falsche Zeilen die richtige Korrektur der Karte.

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| `ok: false`: „Kreist eine Kugel reibungsfrei an einem Faden und der Faden reißt, fliegt sie von außen betrachtet radial nach außen, weg von der Mitte.“ Situation und falsche Zeile der Karte „Der Faden reißt“ zu einem Satz zusammengezogen. `why` = Korrektur der Karte. | Aussage `public/js/w8/errors.js:214`; Quelle `errors.js:9` (Situation), `:13` (Zeile), `:16` (Korrektur); Spickzettel `public/js/w8/spick.js:33`, `:61` | Spickzettel: „tangential geradeaus … nicht radial nach außen“ | offen (Prüfung Physik-Agent) |
| `ok: false`: „Ein Flugzeug, das genau am Äquator waagrecht nach Norden fliegt, wird mit $F = 2·m·v·ω$ zur Seite abgelenkt.“ Situation und falsche Zeile der Karte „Coriolisformel blind angewendet“ zusammengezogen. `why` = Korrektur der Karte. | Aussage `public/js/w8/errors.js:216`; Quelle `errors.js:75`, `:79`, `:82`; Spickzettel `public/js/w8/spick.js:41`, `:64` | Spickzettel: „nur für $v ⟂ ω$ (am Äquator nach Norden: null)“ | offen (Prüfung Physik-Agent) |

## memo-Texte

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| `w8-cor`: `memo: 'Corioliskraft'`. Herkunft: Titel „Corioliskraft (optional)“ ohne den Meta-Zusatz. `memoGroup: 'coriolis'`. | `public/js/w8/w8.js:48` | KK_LIST=1 | behoben |
| `w8-erde`: `memo: false` (reiner Zahlenwert $ω_E$) | `public/js/w8/w8.js:51` | Briefing Punkt 6 | behoben |
| `w8-gal`: `memoGroup: 'galilei'` (Titel trägt) | `public/js/w8/w8.js:36` | gleiche Formel wie `w1-add` | behoben |
| `w8-zp`: `memoGroup: 'zentripetal'` (Titel trägt) | `public/js/w8/w8.js:45` | gemeinsamer Name laut Briefing | behoben |

Im Memory stehen damit 5 Formeln: gal, omega, v, zp, cor.

## Ausgelassene Aufgaben (Gruppen)

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| Fehlerjagd-Begründungen (10 mcq „Warum ist diese Zeile falsch?“): nur mit der Karte verständlich | `public/js/w8/errors.js` (`reason` je Karte) | – | verworfen (braucht Kartenkontext) |
| 14 Fehlerjagd-Zeilen: Rechenzeilen (Kettenkarussell, Drehscheiben-Coriolis) oder Zeilen, die sich auf die Karte beziehen. 2 weitere stecken in den abgeleiteten Aussagen. | `public/js/w8/errors.js:86–118` u. a. | – | verworfen (allein nicht beurteilbar) |
| Kraftpfeil-Karten (14, Szene + Kraft-Kasten) | `public/js/w8/kraefte.js:21` | – | verworfen (Skizze nötig) |
| Drehscheibe-Einstellaufträge (2, `type: 'set'`) | `public/js/w8/drehscheibe.js` | – | verworfen (Regler nötig) |
| IS-Detektiv: Einordnungen der 10 Zufallsfälle und mcq-Nachfragen von 7 Typen | `public/js/w8/physics.js` (`isRaw`) | Vertrag: Generatoren nur für `num` | verworfen (Zufallszahlen im mcq) |
| Kreis-Bonus-Herleitung und Wetter-Bonus | `public/js/w8/kreis.js`, `public/js/w8/wetter.js` | – | verworfen (freiwillig) |
| Lückentext Satz 4 | `public/js/w8/kreis.js:70` | „gleich große Kraft“ baut auf Satz 3 auf | verworfen (nicht eigenständig) |
| Schularbeit Wiederholung Welt 1/2 (MC 3, CALC 2) | `public/js/w8/boss.js` | Briefing: world ≠ 'w8' nicht in den Pool | verworfen (gehört Welt 1/2) |
| Comic-Bildtexte, ein Panel ohne Frage, Spickzettel | `public/js/w8/comic.js`, `public/js/w8/spick.js` | – | verworfen (keine Aufgaben) |

## Anforderungen an den Lead

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| `w1-add` braucht `memoGroup: 'galilei'` (Welt 1 oder Lead). Erst dann ist review-check ohne Filter frei von w8-Befunden. | `public/js/w1/w1.js:28` | review-check: „gleiche Formel in w1-add, w8-gal“ | offen |
| Die `explain`-ids `e1`–`e3` sind nur je Welt eindeutig (jede Schularbeit hat e1 …). Welt 10 muss für `explainq` die Welt voranstellen, sonst teilen sich Welten die Entwürfe (`Progress.draft(id)`). | Welt-10-Modus | `public/js/ui.js:1315`; Schularbeiten nutzen `'wN-boss-' + id` | offen |
| `data(item)` reicht `label` (z. B. „Beobachten“, „Nachgerechnet“) und Modusfelder (`todo`, `setup`, `type`) an die Bausteine und ins Fehlerheft-Rezept weiter. Welt 10 sollte `label` selbst setzen. | `public/js/review.js:53` | Pool-Labels: Nachgedacht, Nachgerechnet, Beobachten, Rechnen | offen |
| Hinweis: Fehlerheft-Kennungen hängen an Welt und Modus. Schularbeitsaufgaben bekommen im Pool `m` = Quellmodus (z. B. kreis), im Boss gilt `boss`. Derselbe Fehler kann daher zweimal im Fehlerheft stehen. | `public/js/fehlerheft.js:47` | `idOf(w, m, …)` | offen |
| Hinweis: Herleitungen tragen ihren Abschlusstext als `ok`, `orderq` erwartet `okText`. Welt 10 kann `okText: item.ok` übergeben, wenn der Text erscheinen soll. | `public/js/w8/kreis.js:14`, `public/js/ui.js:1137` | – | offen |
| Nicht von Welt 8: w1-gamma/w2-gamma und w1-lf/w2-lc ohne gemeinsame memoGroup | review-check ohne Filter | 4 Befunde gesamt | offen (Welt 1/2) |
