# Welt 6 · Pool für die Wiederholungswelt 10 (Release 2.1)

Branch `pool-w6`, Worktree `/home/user/kk-wt/w6`. Nur Dateien aus `public/js/w6/*`, `test/w6*.test.mjs` und dieser Bericht.

## Mengen (Ausgabe von `scripts/review-check.cjs`, `KK_WORLD=w6`)

```
Welt  mcq    num    order  gap    state  wahr   falsch expl   Herl
w6    20     13     2      0      14     7      7      2      0
Memory: 3 Formeln
Alles in Ordnung.
```

| Art | Anzahl | davon (Quellmodus `m`) |
|---|---|---|
| mcq | 20 | comic 11 (alle Vorhersagen) · errors 2 (Begründen-Karten 1, 3) · ueberlicht 1 (Uhr-Frage „Nachgedacht“) · Schularbeit 6 (`world: 'w6'`: kamera, stab ×2, comic, ueberlicht, detektiv) |
| num | 13 | **9 Generatoren**: ueberlicht `flug`, `umkehrung`, `uhr`; detektiv je Falltyp `photo`, `marks`, `telescope`, `clocks`, `jupiter`, `blink` · Schularbeit 4 feste (stab, ueberlicht ×3) |
| order | 2 | herleitung: Scheinbare Überlichtgeschwindigkeit (`W6Kit.DERIV_SCHEIN`), Hyperbolischer Stab |
| gap | 0 | Lückentexte setzen die Karte davor voraus (siehe unten) |
| statements | 14 (7 wahr, 7 falsch) | errors 7 wörtlich + 3 `abgeleitet` · spick 4 wörtlich (m: detektiv, kamera, errors ×2) |
| explain | 2 | Schularbeit `e1` (stab), `e2` (ueberlicht) |
| Formel-Memory | 3 | `w6-laufzeit`, `w6-mitte` (**neu**, siehe unten), `w6-schein`; `w6-sehen` hat `memo: false` |

Gesamtlauf über alle Welten: keine Memory-Befunde mit w6. Die 4 übrigen Befunde betreffen nur andere Welten (siehe Anforderungen).

## Herausgezogene Arrays und Bauanleitungen

Reines Refactoring. Der Mitschnitt aller `mcq`/`numq`/`orderq`/`gapq`/`explainq`/`qcard`-Aufrufe aller 9 Modi (Playwright, fester Zwischenstand, alles gelöst) ist vor und nach dem Umbau gleich. Die einzigen Unterschiede sind die neuen `m`-Felder und die Zufallsmischung der Schritte in `orderq` (ui.js:1138). `parts`-Schlüssel sind unverändert.

| Datei:Zeile | was | vorher |
|---|---|---|
| `public/js/w6/ueberlicht.js:22` | `flightQ(R)`: Zeitstrahl-1-Frage aus einer Ziehung `KKSeen.genRace` | im Render-Callback |
| `public/js/w6/ueberlicht.js:36` | `inverseQ(I)`: Umkehrung (`genInverse`) | im Render-Callback |
| `public/js/w6/ueberlicht.js:50` | `clockQ(Cl)`: Uhr im Anflug (`genClock`) | im Render-Callback |
| `public/js/w6/ueberlicht.js:65` | `CLOCK_MCQ`: „Nachgedacht“ zur Borduhr | im Render-Callback |
| `public/js/w6/errors.js:141` | `REASONS`: Begründen-Karte je Fehlerjagd-Karte (`reasonDef` nutzt sie) | `reasonDef` im Render-Callback |
| `public/js/w6/herleitung.js:54` | `ORDERS`: beide Reihenfolgen als orderq-Optionen (`orderDef` nutzt sie, `label` kommt erst im Modus dazu) | Objekt in `orderDef` |
| `public/js/w6/comic.js:180` | `PANELS[].q`: schon auf IIFE-Ebene, nur `m: 'comic'` ergänzt | – |
| `public/js/w6/detektiv.js:13` | `CASES[t](genDetective(t)).calc`: schon auf IIFE-Ebene | – |
| `public/js/w6/boss.js:12/63/99` | `MC`, `CALC`, `EXPLAIN` mit `.filter(x => x.world === 'w6')` | – |

Die Modi legen `type`/`label` mit `Object.assign({ type, label }, gemeinsamesObjekt)` darüber. Die Pool-Objekte tragen darum keine positionsabhängigen Labels wie „Zeitstrahl 1“ oder „Karte 3: begründen“.

Einbindung (`registerReview('w6', …)`): comic.js:403, ueberlicht.js:258, herleitung.js:93, detektiv.js:168, errors.js:190, boss.js:257, spick.js:86.

## Aussagen mit `origin`

Alle drei sind falsche Fehlerjagd-Zeilen, die auf die Zeilen davor verweisen („Damals“, „Also“, „Darum“). Als eigenständige Fassung sind sie zusammengezogen: die falsche Zeile plus der Kontext der Karte. Das `why` ist jeweils die richtige Begründungs-Option der Karte, wörtlich oder minimal gekürzt. Bitte vom Physik-Agenten prüfen lassen.

| # | Ort | ok | Text (`t`) | `why` | Quellen |
|---|---|---|---|---|---|
| A1 | errors.js:180 | falsch | Fliegt ein Stab quer zu seiner Länge direkt auf eine Kamera zu, erscheinen seine Enden auf dem Foto nach vorne gebogen. | Ihr Licht flog früher los, als der anfliegende Stab weiter weg war, also Biegung nach hinten. | errors.js:40 (Kontext Karte 4) · errors.js:49 (falsche Zeile Karte 5) · errors.js:53 (richtige Option) · spick.js:53 (Häufiger Fehler „nach vorne“) |
| A2 | errors.js:183 | falsch | Bei Annäherung gilt $v_{schein} = \frac{v}{1 + v/c}$. | Bei Annäherung gilt $\frac{v}{1 − v/c}$; $1 + v/c$ gehört zum Wegflug. | errors.js:58 (falsche Zeile Karte 6, ohne „Also“) · errors.js:62 (richtige Option „Einsetzen gibt …“) · spick.js:54 |
| A3 | errors.js:186 | falsch | Beim Anflug sieht man die Borduhr eines Raumschiffs langsamer gehen als die eigene Uhr. | Die Stauchung überwiegt: Gesehen geht die Uhr beim Anflug schneller. | errors.js:85 (Kontext Karte 9) · errors.js:87 (falsche Zeile „Darum sieht man …“) · errors.js:89 (richtige Option, wörtlich) |

„sehen“ steht nur in A1 und A3. Dort geht es um die optische Erscheinung (Foto, gesehene Uhr), wie in der Welt üblich. Gemessene Effekte heißen „gemessen“.

Wörtlich übernommen, ohne `origin` (der Test `test/w6-review.test.mjs` prüft, dass sie wörtlich in den Quellen stehen):
- errors.js:13 (Karte 1): 2 wahre Zeilen mit ihrem „Stimmt“-Satz (ohne das Präfix „Stimmt: “) und die falsche Zeile mit der richtigen Option als Korrektur.
- errors.js:31 (Karte 3): genauso.
- errors.js:85 (Karte 9): die wahre Zeile „Gemessen geht die Borduhr … um den Faktor $γ$ langsamer.“
- spick.js:11 und spick.js:15: Merksätze aus je zwei Sätzen, am ersten Satzende geteilt in Aussage und `why`. Bei :15 ist der Rahmen „Mitschrift (IMG_45843): „…““ entfernt.
- spick.js:50 und spick.js:52: „Häufige Fehler“ der Form „Aussage“ ✗ → Korrektur ✓. Die Korrektur bekommt nur einen Schlusspunkt.

## `memo`-Texte

Keine. Die Titel tragen die Bedeutung. Gesetzt ist nur:
- `w6-sehen`: `memo: false` (w6.js:39). Das ist eine Textformel ohne `tex`; das Memory würde sie ohnehin überspringen, so ist es ausdrücklich.
- `memoGroup`: keine. Lichtlaufzeit, gesehene Stabmitte und scheinbare Geschwindigkeit stehen in keiner anderen Welt als Formel; der Gesamtlauf zeigt keinen Befund mit w6.

## Neue Formel `w6-mitte` (Formelheft-Ergänzung, bitte freigeben)

| Feld | Inhalt |
|---|---|
| **Befund/Änderung** | Ohne Ergänzung hätte w6 nur 2 Memory-Formeln (`w6-sehen` hat kein `tex`). Darum steht die dritte Display-Formel des Spickzettels jetzt im Formelheft: `w6-mitte`, „Gesehene Lage der Stabmitte“, $X = \frac{x}{1 − v/c}$, freigeschaltet mit `stab`. |
| **Ort** | public/js/w6/w6.js:43. Folgeänderungen: public/js/w6/stab.js:283 (Abschlusstext nennt jetzt beide Formeln: „„Sehen ≠ Messen“ und „Gesehene Lage der Stabmitte“ stehen jetzt im Formelheft.“) und test/w6.test.mjs (Formel-ids und `tex`). |
| **Beleg** | Formel wörtlich aus spick.js:22. Der Text der Notiz kommt aus spick.js:20 und :23, boss.js:74–75 und stab.js:259 ($τ = \frac{x}{c − v}$, gesehen bei $x + v·τ$). Der Stab-Abschluss zeigt „Du hast 2 Formeln erhalten!“, die Karte rendert im Formelheft sauber (Screenshot geprüft, nicht im Repo). Die physikalische Rechnung ist durch die bestehenden Tests in test/w6.test.mjs (`seenCenter`, Hyperbel-Scheitel) gedeckt. |
| **Status** | behoben, Freigabe durch Lead und Physik-Agent offen |

## Ausgelassene Aufgaben

**Verweisen auf Simulation, Regler, Bühne oder Labor** (Briefing Regel 2):
- stab.js:202, :243, :262, :269 („Stell $v$ … ein“, „Schalte auf messen“, „Spiel den Anflug ab“)
- stab.js:209 (eigene Karte am Labor)
- stab.js:250 („… danach kannst du es im Labor nachprüfen“)
- kamera.js:224 („Die anderen Lampen sitzen seitlich am Stab“)
- kamera.js:253 („aus seinem Foto“, Lösung nennt die 2 Ls des Labors)
- kamera.js:212, :231 (eigene Karten am Foto)
- bullauge.js:160 (Auftrag am Regler)
- bullauge.js:215 („Danach kannst du die Doppler-Farben einschalten“)
- ueberlicht.js: Zeitstrahl-Abspielen

**Verweisen auf eine vorige Frage:**
- ueberlicht.js: Zeitstrahl 2 bis 5 und die erste Nachgedacht-Frage (bauen auf den Bojen der vorigen Fragen auf)
- ueberlicht.js:183 („Ein anderes Raumschiff …“)
- kamera.js:243 („Ein anderer Stab fliegt ebenfalls …“)
- herleitung.js:25 `GAPS` (setzen den Stab bzw. das anfliegende Objekt der Karte davor voraus)
- errors.js Begründen-Karten 2, 4–9 und ihre übrigen Zeilen: Die falsche Zeile verweist auf die Zeilen davor („Also widerlegt …“, „seine Längenkontraktion“, „Damals war …“, „Es kommt also …“, Mitschrift-Zitate, „Darum sieht man …“). Davon sind nur A1–A3 als abgeleitete Aussagen drin.

**Zufallszahlen in einer mcq** (für mcq gibt es keinen Generator):
- detektiv.js: die Zuordnungsfragen „gesehen oder gemessen?“ je Fall. Die Rechenfrage jedes Falltyps ist als Generator drin.

**Bonus-Modus:**
- bullauge.js:198 (Aberration, Rechnung), :208 (warum drängen sich die Sterne?) und :222 (Terrell-Würfel) wären eigenständig verständlich.
- Der Modus sagt aber selbst, er gehe über den Schulstoff hinaus und sei weder für die Schularbeit noch für das Formelheft Pflicht. Darum sind die drei nicht im Pool. Siehe Anforderungen.

**Andere Welten:**
- boss.js: alle `MC`/`CALC`/`EXPLAIN` mit `world` ≠ 'w6' (w2, w3, w4)
- boss.js:204: die Herleitung (Teil C). Sie ist `W6Kit.DERIV_SCHEIN` und steckt schon als `order` aus der Herleitung im Pool. `derivation: true` gibt es nur für Welt 1 und 2.

## Prüfungen

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| Pool besteht die Pool-Prüfung | scripts/review-check.cjs | `KK_URL=http://localhost:8776/ KK_WORLD=w6` → „Alles in Ordnung.“ | bestätigt |
| Tests grün, neuer Pool-Test | test/w6-review.test.mjs (neu), test/w6.test.mjs | `node --test`: 349/349 bestanden. Der neue Test prüft: `KKReview.check` je Aufgabe und 50 Generator-Ziehungen; Mindestmengen; nur eigene Schularbeitsfragen, aber alle eigenen; Aussagen ohne `origin` wörtlich in den Quellen; dieselben Objekte wie im Modus. | bestätigt |
| Umbau ändert kein Verhalten | ueberlicht, errors, herleitung, comic, detektiv, boss | Aufruf-Mitschnitt vorher/nachher gleich (siehe oben) | bestätigt |
| Modi aus frischem Stand bis zum Ende durchgespielt | ueberlicht 10/10, errors 18/18, herleitung 5/5, comic 12/12, detektiv 12/12, Schularbeit abgegeben, Stab-Labor ab Karte 3 bis zum Abschluss | Playwright, 0 Konsolenfehler (einzige 404 ist `/api/progress`, weil der statische Server kein Sync-Backend hat) | bestätigt |
| Layout | Routen w6, w6-stab, -ueberlicht, -errors, -herleitung, -detektiv, -comic, -boss, -spick, formelheft | `node scripts/layout-check.cjs`: hell/dunkel × 360/1440, 0 Befunde | bestätigt |

## Anforderungen an den Lead

1. **Formel `w6-mitte` freigeben**, auch durch den Physik-Agenten (Notiz-Text siehe oben). Ohne sie hat w6 nur 2 Memory-Formeln.
2. **Memory-Befunde anderer Welten.** Nur w1, w2 und w8 können sie lösen, w6 ist nicht beteiligt:
   - `w1-add` / `w8-gal`: gleiche Formel ohne gemeinsame `memoGroup` (Vorschlag `galilei`);
   - `w1-gamma` / `w2-gamma`: gleiche Formel und gleiche Bedeutung „Gamma-Faktor“ ohne gemeinsame `memoGroup` (`gamma`);
   - `w1-lf` / `w2-lc`: gleiche Formel ohne gemeinsame `memoGroup` (`laengenkontraktion`).
3. **`label`/`type` in Pool-Objekten.** `KKReview.data` entfernt sie nicht (nicht in `POOL_ONLY`). w6 hält sie aus dem Pool heraus. Welt 10 sollte trotzdem eigene Labels setzen bzw. `type` ignorieren, falls eine andere Welt sie mitliefert.
4. **`explain`-ids `e1`/`e2`** sind nur innerhalb der Welt eindeutig. `explainq` speichert Entwürfe unter `id` (`Progress.draft`). Welt 10 sollte die id mit der Welt präfixen, sonst teilen sich `e1` aus w6 und `e1` aus einer anderen Welt den Entwurf.
5. **Optional: mcq-Generatoren** (`{ m, key, gen: () => mcq-Optionen }`). Dann kämen die Zuordnungsfragen des Detektivs (6 Falltypen) dazu.
6. **Entscheidung Bonus-Stoff:** Soll ein Bonus-Modus in den Pool? Wenn ja, kämen bullauge.js:198/:208/:222 dazu. Dafür müssten sie aus dem Render-Callback auf IIFE-Ebene gezogen werden; :208 nutzt das Render-lokale `SETUP` nur im `task`.
