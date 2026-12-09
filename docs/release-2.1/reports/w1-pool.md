# Bericht Welt-Agent w1: Aufgaben-Pool für Welt 10

Branch `pool-w1` (Worktree `/home/user/kk-wt/w1`), Commit siehe Antwort an den Lead.
Geändert: `public/js/w1/{w1,comic,boot,labor,puzzle,sorter,boss}.js`, neu: `test/w1-review.test.mjs`, dieser Bericht.

## Mengen (Ausgabe von review-check)

`KK_URL=http://localhost:8771/ KK_WORLD=w1 node scripts/review-check.cjs`

```
Welt  mcq    num    order  gap    state  wahr   falsch expl   Herl
w1    12     7      4      6      16     10     6      3      4
Memory: 9 Formeln

Alles in Ordnung.
```

| Art | Anzahl | Herkunft (Quellmodus `m`) |
|---|---|---|
| mcq | 12 | Schularbeit Teil A: 7 (`mode` comic 3, boot 1, labor 2, sorter 1), Labor 3, Boot-Zusatzfrage 1, Comic 1 |
| num | 7 | Schularbeit Teil B: 6 (`mode` boot 3, labor 3), Labor 1. Welt 1 hat keine Zufallsaufgaben, darum kein Generator. |
| order | 4 | alle `derivation: true`: Puzzle quer, längs, Verhältnis + Schularbeit Teil C (`m: 'puzzle'`) |
| gap | 6 | Lückentext des Puzzles, ein Satz je Aufgabe |
| statements | 16 | Postulate-Sortierer: 10 wahr, 6 falsch, alle wörtlich |
| explain | 3 | Schularbeit Teil D (`mode` labor, boot, sorter) |
| Memory | 9 | w1-add, w1-gamma, w1-vl, w1-vq, w1-N, w1-tq, w1-tl, w1-ratio, w1-lf |

## Herausgezogene Arrays und Änderungen

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| Labor: Strahlteiler-, hell/dunkel- und „1,5 λ“-Frage sowie Laser-Rechnung aus den Render-Funktionen in Objekte auf IIFE-Ebene gezogen (`Q_SPLIT`, `Q_BRIGHT`, `Q_DARK`, `Q_LASER`), Modus baut sie mit `w1Opts(…)` | `public/js/w1/labor.js:141-171` (vorher Zeilen 297, 307, 396, 408 im Callback) | String-Literale und Zahlen der entfernten und neuen Zeilen identisch (Skript-Vergleich), Browser-Vergleich alt/neu: 9 Baustein-Aufrufe gleich | behoben |
| Puzzle: Herleitungen als `DERIV` (q, steps, task, okText aus `ORDER_Q`/`ORDERS`/`ORDER_TASK`), Lückentext als `GAPS` (q, text, gaps, task); Modus benutzt `DERIV[tabIdx]` bzw. `GAPS[i]` | `public/js/w1/puzzle.js:71-74` (vorher 103-104, 119) | Browser-Vergleich: 3 orderq + 6 gapq gleich wie vorher | behoben |
| Schularbeit Teil C als `DER_Q` (q, steps = Puzzle „längs“, task, okTitle, needDefault); okText (Punkte) bleibt im Modus | `public/js/w1/boss.js:123-127` (vorher 210-217) | Browser: ein Fehlversuch → 4 / 6 P, „Herleitung vollständig!“ wie vorher | behoben |
| Boot: Zusatzfrage trägt `m: 'boot'`, Feld `ctx` heißt jetzt `task` (Wert unverändert, Modus liest `F.task`) | `public/js/w1/boot.js:66-68`, `:242` | Browser: Frag-Claude-Kontext der Karte gleich | behoben |
| Comic: Raumschiff-Frage trägt `m: 'comic'`, Pool nimmt `PANELS.filter(P => P.q && P.q.m)` | `public/js/w1/comic.js:296`, `:419` | Browser-Vergleich: Aufruf gleich | behoben |
| Sortierer: Aussagen `STATEMENTS = CARDS.map(…)`: `t` = Kartentext, `ok` = nicht „klassisch, aber falsch“, `why` = `ex` (wahr) bzw. Korrektur `no` (falsch) | `public/js/w1/sorter.js:160` | Test „Keine Kopie“: Texte identisch mit `CARDS` | behoben |
| Hilfsfunktion `w1Opts(item, more)`: flache Kopie ohne `m`/`derivation`, damit die Fehlerheft-Bauanleitung der Modi gleich bleibt | `public/js/w1/w1.js:104` | Test: `Fehlerheft.recipe` Modus = Pool, gleiche `idOf` | behoben |
| `registerReview('w1', …)` am Ende jeder Datei mit Daten (6 Aufrufe, mit `typeof`-Schutz) | `comic.js:419`, `boot.js:506`, `labor.js:570`, `puzzle.js:146`, `sorter.js:162`, `boss.js:273` | review-check: Alles in Ordnung | behoben |
| Formel-Memory: `memoGroup` gamma / laengenkontraktion / galilei, `memo: false` für 6 Formeln, `memo` für w1-lf | `public/js/w1/w1.js:27-68` | review-check `KK_LIST=1`: 9 Paare, eindeutig | behoben |
| Neuer Test: Mengen, `KKReview.check`, Identität Pool = Modus-Daten, Fehlerheft-Kennung, keine Verweise auf Regler/Bühne, Memory | `test/w1-review.test.mjs` | `node --test`: 351/351 grün | behoben |

## Neue und abgeleitete Aussagen

Keine. Alle 16 Aussagen stehen wörtlich in `public/js/w1/sorter.js:13-34` (Kartentext `t`, Begründung `ex` bzw. `no`), kein `origin` nötig.
Hinweis für den Physik-Agenten: Die Begründungen der falschen Aussagen beginnen mit „Die Aussage stimmt nicht: …“ und haben teils zwei bis drei Sätze (wörtlich aus dem Sortierer, nicht gekürzt).

## memo-Texte

| Formel | memo | Herkunft | Status |
|---|---|---|---|
| w1-lf | „Längenkontraktion“ | Titel „Vorschau Welt 2: Längenkontraktion“ ohne Spielangabe gekürzt (`public/js/w1/w1.js:68`), origin: abgeleitet | offen (Prüfung Physik-Agent) |

`memo: false`: w1-nums (reine Zahlen, kein tex), w1-l2, w1-p1, w1-p2 (Texte ohne tex), w1-hd (hell und dunkel in einer Formel), w1-ds (Δt und Δs in einer Formel).
Alle übrigen tragen ihren Titel als Bedeutung.

## Ausgelassene Aufgaben

| Gruppe | Aufgaben | Ort | Grund |
|---|---|---|---|
| Verweis auf Comic-Bild bzw. Bildtext | Medium („daraus“), Ätherwind („dann“), klassische Addition („nach dieser Rechnung“), Boote („Beide Boote“), Messung 1887 („tatsächlich“) | `comic.js:233, 244, 253, 265, 278` | ohne Panel nicht verständlich |
| Keine Pool-Art, Bühne nötig | 4 Vorhersagen der Boot-Missionen (eigene Wahlkarte, „Welches Boot …“ setzt die zwei Boote voraus) | `boot.js:39-85`, `pickCard` `:193` | kein mcq-Format, auf die Bühne bezogen |
| Regler- und Bau-Aufträge | Interferometer aufbauen, Spiegel auf einen Streifen schieben, echte Messung drehen | `labor.js:248, 386, 492` | Aufträge an der Simulation (qcard) |
| Verweis auf Regler, Simulation oder vorige Aufgabe | Regel λ/2 („musstest du … verschieben“), Welt mit Äther („mit dem Regler“), echte Messung („die echte Messung“, Tipp „Schau auf die Streifen“), Warum drehen (Tipp „Probier den Schalter …“) | `labor.js:407, 482, 512, 522` | Frage oder Tipp an den Modus gebunden |
| Inhaltlich doppelt | Gangunterschied pro Stellung (= Schularbeit B5, gleiche Zahlen, 110 nm); Messung 1887 im Comic (= Schularbeit A4) | `labor.js:532`, `comic.js:278` | die eigenständige Fassung der Schularbeit steht im Pool |

Grenzfälle, aufgenommen (bitte beim Prüfen ansehen):
- Labor „Wozu dient der Strahlteiler, der unter 45° in der Mitte steht?“ (`labor.js:141`): „in der Mitte“ = Mitte des Interferometers, kein Bühnenverweis.
- Labor-Laser und Schularbeit B6 „an der Marke“ (`labor.js:155`, `boss.js:100`): Markierung im Streifenmuster, so auch in der Schularbeit formuliert.
- Boot-Zusatzfrage „(Hier ist γ ≈ 2,29.)“ (`boot.js:67`): „hier“ = in diesem Fall (v = 0,9 c steht in der Frage).
- Lückentext und Herleitungen nennen Quer- und Längs-Boot: die Boot-Analogie ist Stoff der Welt 1, kein Bühnenverweis.

## Prüfungen

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| Pool-Prüfung Welt 1 | `scripts/review-check.cjs` | `KK_WORLD=w1`: Alles in Ordnung (Tabelle oben) | bestätigt |
| Gesamtlauf: 5 Memory-Befunde, die nur w2/w8 lösen (siehe Anforderungen) | `public/js/w2/w2.js:35, 44`, `public/js/w8/w8.js:34` | „gleiche Formel in w1-add, w8-gal / w1-gamma, w2-gamma / w1-lf, w2-lc“, „gleiche Bedeutung Gamma-Faktor / Längenkontraktion“; mit gesetzten Gruppen simuliert: eindeutig | offen (w2, w8) |
| Modi rufen ihre Bausteine wie vorher auf | comic, boot, labor, puzzle, boss | Playwright alt (HEAD) gegen neu, Optionen mit sortierten Schlüsseln: 37 Aufrufe identisch | bestätigt |
| Durchgespielt: Labor a/b, Puzzle (3 Herleitungen, 6 Sätze, Abschluss), Schularbeit Teil C, Boot-Zusatzfrage, Comic-Raumschiff, Sortierer | `public/js/w1/*.js` | Konsole sauber (außer 404 auf `/api/progress`, lokal ohne Worker); Fehlerheft-Kennung im Modus = `Review.feId` des Pool-Eintrags (mcq, numq, orderq) | bestätigt |
| Alle 32 Pool-Aufgaben wie in Welt 10 gebaut (`KKReview.data`, `once: true`) | Browser | ohne Fehler | bestätigt |
| Layout der umgebauten Modi | `KK_ROUTES=w1,w1-comic,w1-boot,w1-labor,w1-puzzle,w1-sorter,w1-boss` | 360×780 und 1440×900, hell/dunkel: keine Befunde | bestätigt |
| Tests | `node --test` | 351 pass, 0 fail | bestätigt |

## Anforderungen an den Lead

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| w2 setzt `memoGroup: 'gamma'` (w2-gamma) und `'laengenkontraktion'` (w2-lc), w8 setzt `'galilei'` (w8-gal); sonst bleiben 5 Memory-Befunde im Gesamtlauf | `public/js/w2/w2.js:35, 44`, `public/js/w8/w8.js:34` | review-check ohne `KK_WORLD` | offen |
| Erklär-Fragen haben nur weltweit eindeutige ids (`e1`–`e3`, in der Schularbeit als `w1-boss-e1` …). Welt 10 sollte die explainq-id mit Welt und eigenem Modus bilden (z. B. `w10-<modus>-w1-e1`), damit Entwürfe nicht zwischen Welten kollidieren und `Progress.clearPart('w10', m)` sie leert | `public/js/w1/boss.js:109-116`, `public/js/core.js:596-598` | Entwurfs-Schlüssel = id, Leeren über Präfix `${w}-${m}-` | offen |
| Schularbeits-Aufgaben tragen ihren Quellmodus (`mode`), im Fehlerheft stehen Fehler aus der Schularbeit aber unter `m = 'boss'`. `Review.feId` findet sie deshalb nicht, das Fehlerheft-Gewicht (+4) greift für diese Aufgaben nicht. Vorschlag: für Einträge mit `mode` zusätzlich `idOf(w, 'boss', …)` prüfen (betrifft alle Welten) | `public/js/review.js` `feId`, `weighter` | w1: 14 Pool-Aufgaben (mcq, num, order) aus der Schularbeit | offen |
| Begründungen falscher Aussagen beginnen oft mit „Die Aussage stimmt nicht: …“ (wörtlich aus dem Sortierer). „Stimmt's?“ sollte das Urteil nicht doppelt davor setzen oder es so gestalten, dass die Wiederholung nicht stört | `public/js/w1/sorter.js:24-34` | `KK_LIST=1`-Ausgabe | offen |
