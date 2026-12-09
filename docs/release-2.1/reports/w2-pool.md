# Bericht Welt 2: Aufgaben-Pool für Welt 10

Branch `pool-w2`, Code-Commit `6a60291` („Add review pool for world 2“). Kein Push.

## Mengen (review-check)

`KK_URL=http://localhost:8772/ KK_WORLD=w2 node scripts/review-check.cjs` meldet **„Alles in Ordnung.“**

```
Welt  mcq    num    order  gap    state  wahr   falsch expl   Herl
w2    16     13     2      3      16     9      7      2      2
Memory: 4 Formeln
```

| Art | Menge | Quellen (Modus: Anzahl) |
|---|---|---|
| mcq | 16 | comic 6 · gamma 2 · myon 3 · errors 4 · boss 1 |
| num | 13 | gamma 4 · boss 3 · eigenzeit 6 Generatoren |
| order | 2 | derive: Zeitdilatation (7 Schritte), Längenkontraktion (4 Schritte), beide `derivation: true` |
| gap | 3 | derive: Lückentext-Sätze 1, 5, 6 |
| statements | 16 (9 wahr, 7 falsch) | errors |
| explain | 2 | boss (Teil D) |
| Memory | 4 | w2-gamma, w2-v, w2-td, w2-lc |

Weitere Prüfungen:
- `node --test`: 350 Tests grün, davon 6 neue in `test/w2-review.test.mjs` (Mengen, `KKReview.check` mit 30 Generator-Zügen, kein Welt-1-Stoff, **Objektidentität** Pool ↔ Modus, Aussagen wörtlich aus der Fehlerjagd, Generator-Varianten, Memory-Gruppen).
- `node scripts/layout-check.cjs` mit `KK_ROUTES=w2-comic,w2-gamma,w2-derive,w2-myon,w2-eigenzeit,w2-errors,w2-boss`: 4 Varianten × 7 Seiten, keine Befunde.
- Playwright (Skript im Scratchpad): 28 Karten in den umgebauten Modi geöffnet. Fehlerheft-Kennung und Claude-Text jeder Karte sind gleich wie beim Pool-Eintrag. Alle 36 Pool-Einträge lassen sich wie in Welt 10 bauen (`KKReview.data`, Generatoren gezogen). Konsole sauber.
- Volle Prüfung ohne `KK_WORLD`: nur Memory-Befunde, die Welt 1 lösen muss (siehe Anforderungen).

## Änderungen

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| `memoGroup` an drei Formeln: `gamma`, `zeitdilatation`, `laengenkontraktion`. Kein `memo`-Text nötig, alle Titel tragen. | `public/js/w2/w2.js:36`, `:42`, `:45` | review-check: 4 Memory-Paare, keine Befunde mit `KK_WORLD=w2` | behoben |
| Schularbeit meldet MC, Rechnen und Erklären, gefiltert: nur `world: 'w2'`, ohne inhaltsgleiche Zwillinge (`TWIN`) | `public/js/w2/boss.js:254–262` | Test „Keine Kopie“ | behoben |
| Comic: Feld `ctx` der Vorhersage-Fragen heißt jetzt `task` (Wert unverändert), der Modus liest `P.q.task`; `m: 'comic'` an jeder Frage; Pool nimmt 6 eigenständige | `public/js/w2/comic.js:255–350`, `:425`, `:481–484` | Playwright: Claude-Text der Karte = Pool-`task` | behoben |
| γ-Werkstatt: `task` (bisher im Render-Callback `G_SCENE + ' ' + T.q`) und `m` hängen auf IIFE-Ebene an `TASKS`, der Modus liest `T.task` | `public/js/w2/gamma.js:75`, `:182–183`, `:256–262` | Playwright gamma 0–4, 6 | behoben |
| Myon-Mission: dasselbe für `QUESTIONS` (`task` = `MYON_SCENE + ' ' + q`) | `public/js/w2/myon.js:55`, `:292`, `:325–327` | Playwright myon 0, 2, 3 | behoben |
| Herleitungs-Puzzle: `q` und `task` (bisher aus `ORDER_Q`/`ORDER_TASK` im Render-Callback) hängen an `ORDERS`, dazu `m`, `derivation` (nicht beim Bonus). Lückentext-Sätze tragen `q`, `task`, `m` (bisher im `qFlow`-`make`). Reiter-Feld `label` heißt `tab`, damit es in Welt 10 nicht als Kartenlabel in `orderq` landet. | `public/js/w2/derive.js:11`, `:22`, `:29`, `:75–76`, `:101`, `:115`, `:119`, `:137`, `:153–158` | Playwright derive td, lc, gap 0/4/5; Screenshot Reiter unverändert | behoben |
| Eigenzeit-Detektiv: Claude-Text als `taskOf(C, Q)` auf IIFE-Ebene (Modus und Pool gleich). Die 6 Rechnungen sind Generatoren über dieselben `SCENARIOS`, `mulberry32` mit Zufallssaat. | `public/js/w2/eigenzeit.js:155`, `:188`, `:241–246` | Test „Generatoren“ (40 Züge je Fall, tol < Antwort, ≥ 3 Varianten) | behoben |
| Fehlerjagd: `m: 'errors'` an den Begründungsfragen; 4 eigenständige als mcq; 16 Aussagen aus den Zeilen | `public/js/w2/errors.js:266–275` | review-check `KK_LIST=1`, Test „Keine Kopie“ | behoben |
| Test-Exporte `W2Q.{boss, comic, gamma, myon, derive, eigenzeit}` wie schon bei `errors` und `lightclock` | je am Dateiende | `test/w2-review.test.mjs` | behoben |

**Herausgezogene Arrays:** Kein Aufgaben-Array musste aus einer Render-Funktion wandern: `MC`, `CALC`, `EXPLAIN`, `PANELS`, `TASKS`, `QUESTIONS`, `ORDERS`, `GAP_SENTENCES`, `SCENARIOS` und `ITEMS` standen schon auf IIFE-Ebene. Aus den Render-Callbacks herausgezogen sind nur die dort zusammengesetzten Felder `q` und `task` (Zeilen oben). Texte, Reihenfolge und `parts`-Schlüssel sind unverändert. Die einzige Aufgabe, die noch im Render-Callback steht (Zug-Rätsel, `train.js:292`), kommt nicht in den Pool.

**Herleitung doppelt im Code:** Die Schularbeit (Teil C, `DERIVATION`, `boss.js:89`) und der Herleitungs-Modus (`ORDERS[0]`, `derive.js:11`) enthalten dieselbe Herleitung mit verschiedenem Wortlaut. Im Pool steht nur die Fassung, die der Herleitungs-Modus benutzt (`m: 'derive'`, wie auch Teil C der Schularbeit auf `derive` verweist).

**Generatoren:** Die Frage ist Fallbeschreibung + Rechenfrage, beides wörtlich aus dem Szenario (`C.text + ' ' + C.calc.q`). Im Modus steht die Fallbeschreibung als Kasten über der Frage. Schlüssel, Toleranzen, Einheiten, `checks` und `solution` kommen unverändert aus `C.calc`. Kennungen: `station`, `myon`, `zug`, `flugzeug`, `raumschiffe`, `bahnsteig`.

## Aussagen (alle wörtlich, keine mit `origin`)

Es gibt **keine** neuen oder abgeleiteten Texte: Die Fehlerjagd der Welt 2 hat schon zu jeder Karte richtige Zeilen mit eigener Begründung (`LINE_OK`). Darum ist auch die wahre Fassung einer Fehlerjagd-Aussage wörtlich vorhanden.

- Eine falsche Zeile wird `ok: false`. Das `why` ist die richtige Antwort ihrer Begründungsfrage.
- Eine richtige Zeile wird `ok: true`. Das `why` ist ihr `LINE_OK`-Text.

| Aussage (`t`) | ok | `t` aus | `why` aus |
|---|---|---|---|
| $γ ≥ 1$ für $0 ≤ v < c$ | wahr | errors.js:43 | errors.js:121 |
| $γ < 1$ bei kleinen Geschwindigkeiten | falsch | errors.js:43 | errors.js:47 |
| Quer zur Bewegung bleibt die Länge gleich | wahr | errors.js:53 | errors.js:124 |
| Quer zur Bewegung ist der Gegenstand um den Faktor $γ$ verkürzt | falsch | errors.js:53 | errors.js:57 |
| $L = L_0/γ$ | wahr | errors.js:63 | errors.js:125 |
| $L = L_0·γ$ | falsch | errors.js:63 | errors.js:67 |
| Licht hat kein Inertialsystem, in dem es ruht | wahr | errors.js:73 | errors.js:127 |
| Licht hat ein Inertialsystem, in dem es ruht | falsch | errors.js:73 | errors.js:77 |
| Zeitdilatation durch Geschwindigkeit ist spezielle Relativitätstheorie | wahr | errors.js:83 | errors.js:129 |
| Gravitative Zeitdilatation ist allgemeine Relativitätstheorie | wahr | errors.js:83 | errors.js:130 |
| Uhren nahe schwarzen Löchern sind ein Beispiel für die spezielle Relativitätstheorie | falsch | errors.js:83 | errors.js:87 |
| Für $v > c$ wird $1 − v^2/c^2$ negativ | wahr | errors.js:93 | errors.js:131 |
| Man kann $v > c$ einsetzen und erhält eine endliche Zeitdilatation | falsch | errors.js:93 | errors.js:97 |
| Die Eigenzeit misst die Uhr im eigenen Ruhesystem | wahr | errors.js:103 | errors.js:133 |
| Für wen sich die Uhr bewegt, der misst die längere Zeit | wahr | errors.js:103 | errors.js:134 |
| Die Eigenzeit misst der Beobachter, relativ zu dem sich die Uhr bewegt | falsch | errors.js:103 | errors.js:107 |

Hinweis: Alle `why` sind genau ein Satz (Test). Die Begründungen wahrer Aussagen beginnen wörtlich mit „Stimmt: “. Begründungen falscher Aussagen beginnen mit „Weil …“, denn sie sind die Antwort auf „Warum ist diese Zeile falsch?“.

## memo-Texte

Keine. Alle vier Formeln haben eine `tex`-Formel und einen tragenden Titel. Gruppen: `w2-gamma` → `gamma`, `w2-td` → `zeitdilatation`, `w2-lc` → `laengenkontraktion`, `w2-v` ohne Gruppe (keine andere Welt hat $v(γ)$).

## Ausgelassene Aufgaben (mit Grund)

| Gruppe | Aufgaben | Grund |
|---|---|---|
| Wiederholung aus Welt 1 | boss.js MC 1–4, Rechnen 1 (`world: 'w1'`) | meldet Welt 1 selbst |
| Inhaltsgleiche Zwillinge in der Schularbeit | MC „Zug verkürzt“ (boss.js:42) ≈ Comic-Bild „length“; MC „γ für v → c“ (boss.js:48) ≈ Comic-Bild „limits“; Rechnen „γ bei 0,6 c“ (boss.js:62) und „v/c aus γ = 2“ (boss.js:82) ≈ γ-Werkstatt | gleiche Frage mit fast gleichen Antworten; im Pool bleibt die Fassung des Übungsmodus |
| Dieselbe Herleitung zweimal | Teil C der Schularbeit (`DERIVATION`, boss.js:89) | der Pool nimmt die Fassung des Herleitungs-Modus |
| Bezug auf Bild, Bildtext oder vorige Frage | Comic: „clock“, „rs1“, „rs2“, „pyth“, „algebra“, „symmetry“ („Die Uhr ruht“, „daraus“, „Wer hat recht?“); Myon Frage 2 („dasselbe Ergebnis“); Lückentext Sätze 2–4 („Nach dem Einsetzen …“) | ohne den Modus nicht verständlich |
| Verweis auf ein Modus-Element | γ-Werkstatt „0,9 c → 0,99 c“ (gamma.js:43), Tipp „Schau in die Wertetabelle“ | Tipp zeigt in Welt 10 ins Leere |
| Simulation, Regler, Bühne | Lichtuhr-Missionen (3 Regler-Aufträge); Zug-Rätsel (Männchen der Bühne, Claude-Text aus Reglerwerten) | Regel 2 |
| Nur mit gezogenem Zufallsfall | Eigenzeit-Detektiv „Wer misst was?“ (6 mcq) | mcq kennt keinen Generator; ohne Fall nicht verständlich (siehe Anforderung 6) |
| Fehlerjagd | Zeilen-Antippen (qcard, kein mcq); Begründungsfragen der Karten 1, 2, 3, 5, 9, 10 („diese Zeile/Aussage“, Lichtuhr-Bezeichnungen aus der Szene) | ohne die Karte nicht verständlich |
| Fehlerjagd-Zeilen als Aussagen | Karten 1–3 (Δt′, Δt″, d, e, s, Mitschrift-Seiten); „$γ = 1$ bei $v = 0$“ (Ziel ≤ 16, in γ ≥ 1 enthalten); „Längenkontraktion nur in Bewegungsrichtung“ (Begründung wiederholt nur die Aussage); „$L_0 = L·γ$“ (Begründung „dieselbe Formel“); „Für Licht ist $c$ … gleich“ (Postulat 2, Stoff Welt 1); „Dann ist $γ$ nicht reell“ („Dann“) | nicht eigenständig oder doppelt |
| Bonus | Lorentz-FitzGerald (derive.js:29) | freiwillig, wird in der Wiederholung nicht Pflicht |

## Befund (nicht geändert, Inhalt bleibt)

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| P2: Im Fehlerheft fehlt bei einigen Karten der Kasten über der Frage. Betroffen sind Rechenfragen des Eigenzeit-Detektivs („Wie lange dauert die Reise für die Crew …“), Begründungsfragen der Fehlerjagd („Warum ist diese Zeile falsch?“) und Comic-Fragen ohne Bildtext. Grund: Die Bauanleitung kennt `q`, nicht den eingefügten `.q-scene`. Claude bekommt den Fall über `task`, der Mensch sieht ihn nicht. Die Pool-Generatoren haben das Problem nicht, ihre Frage enthält den Fall. | `eigenzeit.js:193`, `errors.js:221`, `fehlerheft.js` | Code gelesen | offen |

## Anforderungen an den Lead

1. **Welt 1 (Memory):** `w1-gamma` braucht `memoGroup: 'gamma'` und `w1-lf` braucht `memoGroup: 'laengenkontraktion'`. Sonst meldet die volle review-check 3 Befunde mit Welt 2: gleiche Formel w1-gamma/w2-gamma, gleiche Formel w1-lf/w2-lc und gleiche Bedeutung „Gamma-Faktor“. Welt 4: Falls `w4-reise` ins Memory geht, gilt Gruppe `zeitdilatation`.
2. **„Stimmt's?“:** Die Begründungen wahrer Aussagen beginnen wörtlich mit „Stimmt: “. Das gilt auch für die `LINE_OK`-Texte in w3–w9. Vorschlag: Die Anzeige streicht `/^Stimmt:\s*/`, wenn sie das Urteil selbst schreibt.
3. **Einheit „Jahre“** steht nicht in `UNITS`. Betroffen sind Schularbeit Rechnen 5 und der Generator `station`. `numq` nimmt sie wie im Modus ohne Umrechnung. Falls der Rechen-Mix nach `UNITS` filtert: „Jahre“ als Alias von `a` aufnehmen oder zulassen.
4. **Erklär-Fragen:** Die `id` ist lokal (`e1`, `e2`). Die Schularbeit speichert Entwürfe unter `'w2-boss-' + id`, und `clearPart('w2', 'boss')` leert alles mit dem Präfix `w2-boss-`. Welt 10 sollte die `id` präfixieren, z. B. `w10-…-w2-e1`, damit nichts mit anderen Welten kollidiert und kein Entwurf mit der Schularbeit geteilt wird.
5. **Teil C:** Zwei Herleitungen tragen `derivation: true`: Zeitdilatation (7 Schritte, `free: [[0, 1]]`) und Längenkontraktion (4 Schritte). Soll Teil C nur lange Herleitungen ziehen (wie die 6 P der Schularbeit), bitte nach `steps.length` filtern oder Bescheid geben, dann nehme ich die Markierung bei der Längenkontraktion weg.
6. **Optional:** mcq-Generatoren (`{ m, key, gen }` auch für `mcq`) würden die 6 „Wer misst was?“-Fragen des Eigenzeit-Detektivs erschließen. Sie gibt es nur zusammen mit einem gezogenen Fall.
7. **Hinweis Quellmodus:** Schularbeits-Aufgaben behalten ihren `mode` (lightclock, eigenzeit) für „Hier üben“. Im Fehlerheft stehen sie aus der Schularbeit unter `boss`. Die Kennung aus Welt 10 ist darum eine andere als die aus der Schularbeit. Das ist so im Briefing vorgesehen.
