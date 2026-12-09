# Release 2.1 · Aufgaben-Pool Welt 3 (Relativität der Gleichzeitigkeit)

Branch `pool-w3`, Code-Commit `cf76199` (Pool, Tests), Bericht im Folge-Commit.
Pool-Einträge zeigen auf dieselben Objekte wie die Modi. Inhalte sind unverändert, nur die neue Formel `w3-vsim` und die `memo`-Texte sind dazugekommen.

## Mengen (Ausgabe `KK_URL=http://localhost:8773/ KK_WORLD=w3 node scripts/review-check.cjs`)

| Welt | mcq | num | order | gap | state | wahr | falsch | expl | Herl |
|---|---|---|---|---|---|---|---|---|---|
| w3 | 10 | 5 (davon 1 Generator) | 1 | 0 | 14 | 7 | 7 | 3 | 0 |

Memory: 3 Formeln. Ergebnis: „Alles in Ordnung.“
`node --test`: 351/351 grün, davon 7 neue Tests in `test/w3-review.test.mjs`.
Ohne `KK_WORLD` bleiben 4 Memory-Befunde, keiner betrifft w3 (siehe Anforderungen).

Woher die Aufgaben kommen:

| Art | Quelle | Anzahl |
|---|---|---|
| mcq | Schularbeit `MC` mit `world: 'w3'` (comic, lamp, comic, clocks, order) | 5 |
| mcq | Comic: Blitze rechnen, Warum Mitte | 2 |
| mcq | Fehlerjagd: Begründungen „Ursache und Wirkung“ und „Quer zur Bewegung“ | 2 |
| mcq | Längen-Labor: Fazit | 1 |
| num | Schularbeit `CALC` mit `world: 'w3'` (lamp, signal, order, length) | 4 |
| num | Generator `v-gleichzeitig` (Reihenfolge-Richter) | 1 |
| order | Schularbeit Teil C (Profi-Check, 6 Schritte) | 1 |
| statements | Fehlerjagd | 14 |
| explain | Schularbeit `EXPLAIN` (e1–e3, alle w3) | 3 |

## Änderungen (herausgezogene Arrays, Kennzeichnungen)

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| Urteil- und v-Rechnung des Richters aus `make` herausgezogen: `situation`, `sceneText`, `judgeQ`, `calcQ`. Der Modus ruft jetzt `mcq({ ...judgeQ(cs, pr), … })` bzw. `numq({ ...calcQ(cs, pr), … })` auf. | `public/js/w3/order.js:71`, `:73`, `:74`, `:78` | Playwright-Schnappschuss aller 12 Richter-Fragen vorher/nachher identisch (`/tmp/claude-0/s/706417623689/scratchpad/before.txt` = `after.txt`, `cmp` ohne Unterschied) | behoben |
| Rundenziehung als `draw(seed)` (gleiche Saat ⇒ gleiche Runde wie vorher), Generator `V_GEN = { m: 'order', key: 'v-gleichzeitig', gen }`. Der Generator nimmt den ersten Fall „hängt vom IS ab“ einer frisch gezogenen Runde. | `public/js/w3/order.js:92`, `:95` | Test „Generator“: 300 Ziehungen, Antwort = `KKSim.simultaneousBeta`, ≥ 15 Varianten, `KKReview.check` 50× ohne Befund | behoben |
| Teil-C-Herleitung der Schularbeit als `PRO_Q` (mit `world`/`mode: 'clocks'`) aus dem `orderq`-Aufruf im Render herausgezogen. Der Aufruf übergibt die Felder einzeln, das Fehlerheft-Rezept bleibt gleich. | `public/js/w3/boss.js:108` | Boss Teil C zeigt 6 Schritte, Fehlerheft-Schlüssel unverändert | behoben |
| Comic: Feld `ctx` der Bildfragen in `task` umbenannt (Vertrag), Modus liest `P.q.task`. `m: 'comic'` nur an den 2 eigenständigen Fragen. | `public/js/w3/comic.js:207`, `:211`, `:220`, `:459` | `test/w3.test.mjs` angepasst (4 Stellen), Comic-Bild 3 gelöst, Konsole sauber | behoben |
| Fehlerjagd: `m: 'errors'` an den 2 eigenständigen Begründungen, Aussagen-Array `STATEMENTS` mit Hilfen `line(k, i)` und `fix(k)`. Das Array liest Zeile, `wrong` und Korrektur direkt aus `ITEMS` (keine Kopie). | `public/js/w3/errors.js:51`, `:95`, `:134`, `:136`, `:233` | Test „Aussagen“: `t` wörtlich aus `lines`, `ok` passt zu `wrong`, `why` wörtlich oder mit `origin`, genau ein Satz | behoben |
| Längen-Labor: `m: 'length'` am Fazit (Array existierte schon). | `public/js/w3/length.js:67`, `:253` | Pool-Karte baut mit `KKReview.data` | behoben |
| Schularbeit: Pool filtert `world === 'w3'` aus `MC`, `CALC`, `EXPLAIN`, dazu `PRO_Q`. | `public/js/w3/boss.js:10`, `:61`, `:114`, `:268` | Mengen-Tabelle oben | behoben |
| Neue Formel `w3-vsim` (`v = c²·Δt/Δx`), Formelheft-Zeile im Spickzettel. Der Inhalt stand schon in der Notiz zu `w3-order`, im Richter und im Spickzettel (Kausalität). Ohne sie hätte Welt 3 nur 2 Memory-Formeln. | `public/js/w3/w3.js:44`, `public/js/w3/spick.js:60` | Screenshot `/tmp/claude-0/s/706417623689/scratchpad/formel.png`; `layout-check` auf w3-order, w3-spick, Formelheft ohne Befund | behoben, Physik-Prüfung erbeten |

Durchgespielt (Playwright, Port 8773): Richter (alle 12 Fragen), Comic, Fehlerjagd, Längen-Labor, Schularbeit, Spickzettel und alle 19 Pool-Karten über `KKReview.data`. Die Konsole blieb sauber, und `layout-check` meldete auf den umgebauten Seiten keinen Befund.

## Aussagen für „Stimmt's?“ (alle 14, Quelle `public/js/w3/errors.js`)

`t` ist immer wörtlich die Zeile der Fehlerjagd-Karte. Kein Text hat `origin: 'neu'`, 3 `why` haben `origin: 'abgeleitet'`.

| # | ok | Aussage (Zeile) | `why` aus | origin |
|---|---|---|---|---|
| 1 | wahr | Gleichzeitig heißt: Synchronisierte Uhren dieses IS zeigen … dieselbe Zeit. (`:15`) | gekürzt aus `ok[1]` (`:16`): „Stimmt: Das ist die Definition der Gleichzeitigkeit in einem IS.“ | **abgeleitet** |
| 2 | falsch | Mitschrift (IMG_45846): „Wenn 2 Ereignisse in einem IS gleichzeitig sind, dann … in keinem anderen IS …“ (`:15`) | richtige Begründung (`:20`) | wörtlich |
| 3 | falsch | Mitschrift (IMG_45846): „Sind 2 Ereignisse … nicht gleichzeitig, dann … in mind. einem IS gleichzeitig.“ (`:26`) | richtige Begründung (`:31`) | wörtlich |
| 4 | wahr | Ist $Δx ≤ c·Δt$, ist die Reihenfolge in allen IS gleich. (`:26`) | `ok[2]` (`:27`) | wörtlich |
| 5 | wahr | Alles, was man sieht, ist in der Vergangenheit passiert. (`:37`) | gekürzt aus `ok[0]` (`:38`): „Stimmt: Licht braucht Zeit bis zum Auge.“ | **abgeleitet** |
| 6 | falsch | Die Relativität der Gleichzeitigkeit ist nur ein Laufzeit-Effekt. (`:37`) | richtige Begründung (`:42`) | wörtlich |
| 7 | wahr | Bei Ursache und Wirkung gilt $Δx ≤ c·Δt$. (`:48`) | `ok[0]` (`:49`) | wörtlich |
| 8 | falsch | „Schnell genug, und Ursache und Wirkung tauschen.“ (`:48`) | zwei Sätze der richtigen Begründung (`:53`) zu einem zusammengezogen: „Dafür bräuchte es $Δx > c·Δt$; Ursache und Wirkung verbindet aber ein Signal mit höchstens $c$.“ | **abgeleitet** |
| 9 | wahr | Zwei Züge stoßen zusammen: Das ist ein einziges Ereignis. (`:59`) | `ok[0]` (`:60`) | wörtlich |
| 10 | falsch | Zwei Ereignisse, die am selben Ort gleichzeitig passieren, können in einem anderen IS ungleichzeitig sein. (`:59`) | richtige Begründung (`:64`) | wörtlich |
| 11 | falsch | Im Bahnsteigsystem geht die vordere Zuguhr vor. (`:81`) | Tipp der Karte (`:83`): Mitschrift „Hintere Uhren gehen vor, vordere gehen nach.“ | wörtlich |
| 12 | wahr | Gleichzeitigkeit kippt nur, wenn die Bewegung … einen Anteil entlang der Verbindungslinie hat. (`:92`) | `ok[0]` (`:93`) | wörtlich |
| 13 | falsch | Quer zur Bewegung wird Gleichzeitigkeit auch relativ. (`:92`) | richtige Begründung (`:97`) | wörtlich |
| 14 | wahr | Quer zur Bewegung gibt es auch keine Längenkontraktion. (`:92`) | `ok[2]` (`:93`) | wörtlich |

Neue Texte außerhalb der Aussagen (origin **neu**, zur Physik-Prüfung):
- `w3-vsim` Titel „Beide gleichzeitig im IS mit“ und Notiz (`public/js/w3/w3.js:44`). Abgeleitet aus der Notiz zu `w3-order` (`w3.js:41`), Spickzettel Kausalität (`spick.js:35`) und der Richter-Lösung (`order.js:80`). Beispiel: 300 m, 0,5 µs ⇒ $v = 0{,}5\,c$.
- Formelheft-Zeile „Beide gleichzeitig im IS mit (nur bei $Δx > c·Δt$): $v = c^2·Δt/Δx$“ (`public/js/w3/spick.js:60`).

## Formel-Memory (`public/js/w3/w3.js:32ff`)

| Formel | memo | origin | Grund |
|---|---|---|---|
| `w3-sim` | `false` | – | Nur Text, kein `tex`, darum kein Paar. |
| `w3-lead` `Δt = v·L₀/c²` | „Vorsprung der hinteren Zuguhr (Bonus)“ (37 Zeichen) | abgeleitet (`errors.js:82`, `spick.js:31`) | Der Titel „Hintere Uhr geht vor um (Bonus)“ endet offen und trägt allein nicht. |
| `w3-order` `Δx > c·Δt` | „Reihenfolge zweier Ereignisse kann kippen“ (41 Zeichen) | abgeleitet (Titel `w3.js:41`) | Der Titel „… kann nur kippen, wenn“ endet offen. |
| `w3-vsim` `v = c²·Δt/Δx` | „IS, in dem zwei Ereignisse gleichzeitig sind“ (44 Zeichen) | abgeleitet (Richter-Frage `order.js:80`) | Der Titel „Beide gleichzeitig im IS mit“ endet offen. |

Keine `memoGroup`: Keine Formel der Welt 3 steht in einer anderen Welt gleich da (siehe Befund F3).

## Ausgelassen (mit Grund)

| Gruppe | Ort | Grund |
|---|---|---|
| Schularbeit mit `world` ≠ w3: MC w1/sorter, w2/eigenzeit, w2/train; CALC w2/eigenzeit, w1/comic | `public/js/w3/boss.js:10`, `:61` | Laut Briefing meldet die andere Welt ihren Stoff selbst. |
| Comic, 11 von 13 Bildfragen (Zugwände, „diese Zeitstempel“, „dieser Merksatz“, Treffer B, Folgerungen von Einstein/Zweistein …) | `public/js/w3/comic.js:229–323` | Brauchen Bild oder Bildtext. |
| Fehlerjagd, 8 von 10 Begründungen („an diesem Merksatz“, „diese Aussage/Zeile“, Zuguhren, $1{,}6\,c$) | `public/js/w3/errors.js:18–117` | Verweisen auf die falsche Zeile der Karte. |
| Fehlerjagd-Zeilen, die die Situation brauchen (Lampe/80 m/250 ns, „die Zuguhren“, „beide Beobachter“, „sind das“, Licht und Wand), dazu die Zuglängen-Zeile IMG_45848 | `public/js/w3/errors.js:26`, `:37`, `:70`, `:103`, `:114` | Allein nicht beurteilbar. |
| Fehlerjagd-Zeilen: Doppelung „Alles, was man sieht …“ mit Fotonummer, Bonus-Formel-Zeile, „Kein IS ist so schnell wie Licht“, „Relativ ist nur die Gleichzeitigkeit …“ | `public/js/w3/errors.js:15`, `:81`, `:48`, `:59` | Doppelung; Begründung nur zweisätzig; allein missverständlich (auch Zeitspannen und Längen hängen vom IS ab). |
| Uhrenkette: Schritte mit H/V, Reglern, Blitz-Knopf; Profi-Check 1–3 (aufeinander aufbauend) | `public/js/w3/clocks.js:20–63` | Brauchen Labor bzw. vorige Frage. Profi-Check 3 steckt als Herleitung in `PRO_Q`. |
| Uhrenkette Bonus-Rechnung ($L_0 = 300$ m, $0{,}8\,c$) | `public/js/w3/clocks.js:71` | Im Modus freiwillig („kostet nie einen Stern“), in Welt 10 wäre sie Pflicht. Inhaltlich wäre sie eigenständig, der Lead darf sie aufnehmen (siehe A4). |
| Lampe im Zug: alle Schritte | `public/js/w3/lamp.js:27–66` | Brauchen Labor (Wandabstand, Zeitstempel, Zuguhren). Lampe ist über `MC`/`CALC`/`EXPLAIN` der Schularbeit abgedeckt. |
| Sehen oder Passieren: 6 Zufallsfälle | `public/js/w3/signal.js:185ff` | Eigenes Kartenformat (zwei Zeitpunkte plus Urteil), kein `numq`/`mcq`. Ein Umbau würde den Inhalt ändern. Über `CALC`/`EXPLAIN` (mode signal) abgedeckt. |
| Sehen oder Passieren: Fazit | `public/js/w3/signal.js:161` | Baut auf den eben gerechneten Fällen auf („du hast sie gerade selbst gemacht“). |
| Richter: Urteil-Frage | `public/js/w3/order.js:74` | Zufallsfall; der Vertrag kennt Generatoren nur für `num`, ein fixer Fall wäre eine Kopie. |
| Längen-Labor: Versionen 1 und 2 | `public/js/w3/length.js:29–57` | Farbmarken im Labor, Kette aufeinander aufbauender Fragen. |

## Befunde

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| F1 (P3): Im Richter fällt der Check „Das ist $Δt$ in µs“ bei $Δx = 300$ m genau auf die richtige Antwort ($v/c = c·Δt/Δx = Δt$ in µs). Wer fälschlich $Δt$ eintippt, bekommt richtig. Das betrifft etwa ¼ der „hängt vom IS ab“-Fälle, im Modus wie im Generator. Die Rückmeldung bleibt korrekt, weil `numq` zuerst `ok` prüft. | `public/js/w3/order.js:85`, `public/js/w3/physics.js:122` | Rechnung: `dx = 300·k`, k = 1 ⇒ `beta = ratio = dtUs`; Test überspringt den Check bei `dx === 300` | offen (Zahlen nicht geändert: Inhalt bleibt) |
| F2: Erklär-Ids der Schularbeit sind `e1`–`e3`. Der Modus macht daraus `w3-boss-e1`, im Pool stehen sie roh und sind weltübergreifend nicht eindeutig. | `public/js/w3/boss.js:115–119` | `explainq({ id: 'w3-boss-' + e.id })` in `boss.js:221` | offen, siehe A1 |
| F3: `w4-sprung` ($2·v·L/c^2$) ist verwandt mit `w3-lead` ($v·L_0/c^2$), aber eine andere Größe. Darum keine gemeinsame `memoGroup`. Beide tragen „(Bonus)“ im Memory-Text und sind gut unterscheidbar. | `public/js/w3/w3.js:38`, `public/js/w4/w4.js:124` | review-check ohne `KK_WORLD`: kein Befund zu w3/w4 | verworfen (keine gleiche Formel) |
| F4: Der Generator-Fragetext ist Szene + `<br>` + Frage. Im Modus steht die Szene in der Karte über der Frage, im Pool muss sie im `q` stehen. | `public/js/w3/order.js:95–100` | Test „Generator“: Szene steht in `q` | bestätigt |

## Anforderungen an den Lead

- **A1** Erklär-Ids in Welt 10 mit Welt-Präfix führen (z. B. `w3-e1`), sonst kollidieren Fehlerheft- und Speicher-Schlüssel mit anderen Welten.
- **A2** Generator `w3:num:gen:order:v-gleichzeitig` liefert `q` mit Szene und Frage (`<br>` dazwischen). Bitte nicht kürzen.
- **A3** Neue Texte zur Physik-Prüfung: Formel `w3-vsim` (Titel, Notiz, memo), Formelheft-Zeile `spick.js:60`, 3 abgeleitete `why` (Aussagen 1, 5, 8). Veto zu `w3-vsim` möglich: Ohne sie hätte Welt 3 nur 2 Memory-Formeln.
- **A4** Entscheidung: Soll die freiwillige Bonus-Rechnung der Uhrenkette (`clocks.js:71`) in den Rechen-Mix? Sie ist eigenständig, nur im Modus freiwillig. Aufnahme: eine Zeile (`m: 'clocks'` plus `num: [BONUS]`).
- **A5** Memory-Befunde anderer Welten (nicht w3): `w1-add`/`w8-gal`, `w1-gamma`/`w2-gamma` (auch Text „Gamma-Faktor“), `w1-lf`/`w2-lc` ohne gemeinsame `memoGroup`.
- **A6** F1 entscheiden: Fälle mit $Δx = 300$ m für „hängt vom IS ab“ in `KKSim.orderCases` meiden (ändert Zufallszahlen von Welt 3) oder so lassen.
