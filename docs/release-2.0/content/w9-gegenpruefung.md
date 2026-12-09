# Welt 9: Gegenprüfung der Inhaltsbefunde (Phase 1)

Prüfgegenstand: `docs/release-2.0/content/w9-befunde.md` (5 Befunde und 2 Anforderungen an den Lead). Code-Stand: `release/2.0` (414e0f9, Kernzeilen nachgeprüft auf 5135567). `public/js/w9/` und `test/w9.test.mjs` sind seit 6470599 unverändert.
Methode: Jeden Befund unabhängig am Code nachgeprüft und zu widerlegen versucht, mit eigener Rechnung (`node`, `core.js` + `ui.js` + `w9/physics.js` in `vm`), Playwright-Screenshots (Server Port 8794) und Quellenprüfung.
Alle Korrekturvorschläge habe ich in einer Kopie eingespielt (`/tmp/claude-0/s/706417623689/scratchpad/gp/kk/`, Skript `/tmp/claude-0/s/706417623689/scratchpad/gp/patch.py`, jede „alt“-Stelle genau einmal vorhanden). Danach war `node --test test/w8.test.mjs test/w9.test.mjs test/ui.test.mjs test/sound.test.mjs` grün, 59 von 59.

## Ergebnis

| ID | Kurz | Status |
|---|---|---|
| w9-01 | Tychos Modell: Die rote Mars-Bahn umschließt die Erde nicht | **bestätigt** (Korrektur: nur `r`) |
| w9-02 | Aristarch „nur aus einer Schrift von Archimedes“ bekannt | **bestätigt** (Korrektur: ein Wort) |
| w9-03 | „1 Fehlversuch.“ statt „Ein Fehlversuch.“ | **bestätigt** |
| w9-04 | Erdumfang im Lösungsweg mit 5 geltenden Ziffern | **teilweise** |
| w9-05 | Stiftkratzen nicht als Stimmungsklang beschriftet | **widerlegt** |

3 bestätigt · 1 teilweise · 1 widerlegt.

---

### w9-01 · Tychos Modell: Mars-Bahn zu klein

| Feld | Inhalt |
|---|---|
| **Befund** | Im Comic-Bild „Tychos Modell“ hat die rote, gestrichelte Bahn um die Sonne nur 0,73 des Abstands Erde–Sonne. Sie umschließt die Erde nicht, obwohl Rot in Welt 9 durchgehend Mars bedeutet. |
| **Ort** | `public/js/w9/comic.js:225` (Szene `tycho`, Zeilen 221–229) |
| **Beleg** | Geometrie: Erde (250 \| 76), Sonne (274 \| 58), Abstand √(24² + 18²) = 30. Das passt zur Sonnenbahn mit r = 30. Rote Bahn r = 22, also 22/30 = 0,73 (Venus 0,723), innerer Kreis 12/30 = 0,40 (Merkur 0,387). Die Klasse heißt `w9-st-mars`. Im Bild direkt davor (Kopernikus, Seite 8 von 14) ist genau diese Farbe als „Mars außen“ beschriftet (Screenshot `/tmp/claude-0/s/706417623689/scratchpad/gp/cop.png`). Physik: Eine Bahn um die Sonne mit Radius 0,73 AE erlaubt höchstens arcsin(22/30) = 47° Winkelabstand von der Sonne (wie bei der Venus). Mars steht aber in Opposition, also 180°, und nur dort entsteht die Schleife aus dem Planetarium. Im tychonischen Modell ist die Mars-Bahn 1,524-mal so groß wie die Sonnenbahn, umschließt die Erde und schneidet die Sonnenbahn. Widerlegungsversuch: Das Bild ist unbeschriftet und zeigt maßstäblich Merkur und Venus, was für sich richtig wäre. Die Mars-Klasse, die Mars-Farbe und die Panel-Frage („Tychos Marsdaten“) lassen aber nur die Lesart Mars zu. Screenshot vorher: `/tmp/claude-0/s/706417623689/scratchpad/gp/tycho.png`. |
| **Status** | bestätigt |
| **Korrektur** | `comic.js:225`, nur der Radius.<br>**alt:** `<circle cx="274" cy="58" r="22" class="w9-st-mars thin dash" fill="none"/>`<br>**neu:** `<circle cx="274" cy="58" r="46" class="w9-st-mars thin dash" fill="none"/>`<br>46/30 = 1,53 (Mars 1,524). Der Kreis reicht bis x = 320 und y = 12 und passt damit in die viewBox `0 0 320 180`. Gerendert nachgeprüft: Die Bahn umschließt die Erde, schneidet die Sonnenbahn, und das Etikett „Erde“ wird nicht überdeckt. Das Etikett muss also nicht verschoben werden (Screenshot nachher: `/tmp/claude-0/s/706417623689/scratchpad/gp/tycho46.png`). |
| **Changelog** | Comic Welt 9, Tychos Modell: Die rote Mars-Bahn um die Sonne ist jetzt größer als der Abstand Erde–Sonne und schließt die Erde ein. Vorher war sie zu klein, Mars hätte so nie gegenüber der Sonne stehen können. |

### w9-02 · Aristarch „nur aus einer Schrift von Archimedes“

| Feld | Inhalt |
|---|---|
| **Befund** | Die Bildunterschrift behauptet, Aristarchs heliozentrische Lehre sei nur aus einer Schrift von Archimedes bekannt. Es gibt weitere antike Zeugen. |
| **Ort** | `public/js/w9/comic.js:354` (Szene `aristarch`, `cap`) |
| **Beleg** | Hauptquelle ist Archimedes, *Sandrechner* (Psammites). Daneben berichten Plutarch, *De facie in orbe lunae* 6, 922F–923A (Kleanthes wollte Aristarch wegen Gottlosigkeit anklagen, weil er die Erde auf einem schiefen Kreis umlaufen und sich drehen lässt), Plutarch, *Platonicae quaestiones* VIII 1 (Aristarch als Hypothese, Seleukos als Behauptung), sowie Aëtios und Sextus Empiricus. Gegengeprüft per Websuche, z. B. [Britannica: Aristarchus of Samos](https://www.britannica.com/biography/Aristarchus-of-Samos) und [S. Wilson, Aristarchus (2022, PDF)](https://sites.utexas.edu/swilson/files/2022/11/Wilson_Aristarchus_Nov2022.pdf), dort Aëtios und Sextus als weitere Zeugen. Widerlegungsversuch: „nur“ könnte „nur aus zweiter Hand“ meinen, weil Aristarchs eigene Schrift verloren ist. Der Satz sagt aber ausdrücklich „aus *einer* Schrift von Archimedes“, und das ist zu eng. |
| **Status** | bestätigt |
| **Korrektur** | `comic.js:354`<br>**alt:** „(Wir kennen das nur aus einer Schrift von Archimedes.)“<br>**neu:** „(Wir kennen das vor allem aus einer Schrift von Archimedes.)“<br>Das ist ein Wort Änderung. Die Fassung des Prüfers mit „Sandrechner“ geht auch, sie fügt aber Inhalt hinzu. |
| **Changelog** | Comic Welt 9, Aristarch: Seine Lehre kennen wir vor allem, aber nicht nur aus einer Schrift von Archimedes. Auch Plutarch berichtet davon. |

### w9-03 · „1 Fehlversuch.“ statt „Ein Fehlversuch.“

| Feld | Inhalt |
|---|---|
| **Befund** | Welt 9 hat in `W9Draw` ein eigenes `missText`, das bei einem Fehler „1 Fehlversuch.“ schreibt. Der Comic-Abschluss macht es genauso. |
| **Ort** | `public/js/w9/draw.js:255` (genutzt von `beweise.js:233`, `eratos.js:234`, `errors.js:215`, `kepler.js:378`, `planetarium.js:258`, `rechnen.js:79`, `zeitstrahl.js:256`), `public/js/w9/comic.js:510` |
| **Beleg** | README: „`missText(m, none)` schreibt „Ein Fehlversuch.“ / „n Fehlversuche.““. Der Kern macht das (`ui.js:644`, Test `test/ui.test.mjs:118`). `W9Draw.missText(1)` ergibt `` `${1} Fehlversuch${''}.` `` = „1 Fehlversuch.“. Widerlegungsversuch: Die README nennt ausdrücklich nur „Fehlversuch(e)“ als verboten. Sie legt aber auch die Schreibweise für einen Fehler fest, und das ist „Ein“. Der laufende Zähler (`draw.js:218`) ist kein Abschluss-Text und bleibt. |
| **Status** | bestätigt |
| **Korrektur** | `draw.js:255`<br>**alt:** ``const missText = (m, none = 'Alles auf Anhieb richtig.') => (m ? `${m} Fehlversuch${m === 1 ? '' : 'e'}.` : none);``<br>**neu:** ``const missText = (m, none = 'Alles auf Anhieb richtig.') => (m ? (m === 1 ? 'Ein Fehlversuch.' : `${m} Fehlversuche.`) : none);``<br>`comic.js:510`<br>**alt:** ```${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'} bei den Vorhersagen.` ``<br>**neu:** ```${mistakes === 1 ? 'Ein Fehlversuch' : `${mistakes} Fehlversuche`} bei den Vorhersagen.` `` |
| **Changelog** | Welt 9: Beim Abschluss steht jetzt „Ein Fehlversuch“ statt „1 Fehlversuch“, wie in allen anderen Welten. |

### w9-04 · Erdumfang im Lösungsweg mit 5 geltenden Ziffern

| Feld | Inhalt |
|---|---|
| **Befund** | Die Zufallsaufgaben im Eratosthenes-Experiment runden das Ergebnis im Lösungsweg mit `fmt(…, 0)` bzw. `fmt(…, 2)` und zeigen so mehr Ziffern, als die Angaben hergeben. |
| **Ort** | `public/js/w9/eratos.js:90` (`eU`), `:93` (`eAlpha`), `:95` (`eS`) |
| **Beleg** | `node` (echte `fmt`/`fmtSig` aus `core.js`, `KKKepler.eratoTask`): `eU` α = 11,8°, s = 1290 km → „≈ 39 356 km“ (5 Ziffern bei 3-ziffrigem Winkel), `eS` α = 15,7° → „≈ 1744 km“, `eAlpha` bis „14,67°“. Dieselbe Aufgabe im Rechen-Trainer (`rechnen.js:42–46`) zeigt mit `fmtSig(…, 3)` „39 400 km“, „1740 km“, „14,7°“. Im Modus selbst wird auf drei Ziffern gerundet („≈ 39 400 km“, „≈ 46 300 km“, `eratos.js:56`). **Teilweise**, weil die Begründung des Prüfers nicht trägt: „README verlangt fmtQty/fmtSig“. `fmt` ist ein zulässiger Formatierer und wird in allen Welten für Lösungswege verwendet (W1 46×, W2 104× gegenüber 0× `fmtSig`). Die README-Regel zielt auf „nie 0 µs“, und das kann hier nicht passieren. Die Zahlen sind auch nicht falsch, nur zu genau. Was bleibt, ist eine Uneinheitlichkeit zwischen zwei Modi derselben Welt bei derselben Aufgabe. Kein Inhaltsfehler, niedrige Priorität. Die Korrektur ist harmlos: `firstStep` zeigt danach weiter nur den Ansatz (nachgeprüft: „$U = \frac{360°}{3,7°}·430\,\text{km}$“), und die Toleranz bleibt (Rundung auf 3 Ziffern ≤ 0,5 %). |
| **Status** | teilweise |
| **Korrektur** | `eratos.js:90`: `≈ ${fmt(R.answer, 0)}\\,\\text{km}$` → `≈ ${fmtSig(R.answer, 3)}\\,\\text{km}$`<br>`eratos.js:93`: `≈ ${fmt(R.answer, 2)}°$` → `≈ ${fmtSig(R.answer, 3)}°$`<br>`eratos.js:95`: `≈ ${fmt(R.answer, 0)}\\,\\text{km}$` → `≈ ${fmtSig(R.answer, 3)}\\,\\text{km}$` |
| **Changelog** | Eratosthenes-Experiment: Der Lösungsweg rundet das Ergebnis jetzt auf drei Ziffern (z. B. 39 400 km statt 39 356 km), wie im Rechen-Trainer. Genauer als die Messung ist die Rechnung nicht. |

### w9-05 · Stiftkratzen nicht als Stimmungsklang beschriftet

| Feld | Inhalt |
|---|---|
| **Befund** | Beim Ellipsenzeichnen erklingt `w9Scratch`, laut Prüfer ein Stimmungsklang ohne Beschriftung. |
| **Ort** | `public/js/w9/kepler.js:189`, `:164`, `public/js/w9/w9.js:46` |
| **Beleg** | `w9Scratch` ist kein Stimmungsklang, der eine Größe vortäuschen könnte. Es ist ein Bedienklang: registriert als `cls: 'ui'` (`w9.js:46`), ausgelöst nur von `penTo` beim Ziehen des Stifts mit Zeiger oder Finger (`kepler.js:186–200`), ohne Parameter. Er entspricht dem Kern-Bedienklang `scratch` („Bleistiftkratzen“, `core.js:1002`, `cls: 'ui'`) und `tap`. Die Bildunterschrift sagt „Stift ziehen“, also ist das Geräusch des gezogenen Stifts von selbst als solches erkennbar. Die README-Regel meint Klänge, die eine Simulation begleiten und als Größe missverstanden werden könnten (Welt 7: Knistern steigt mit der Temperatur, `w7/labor.js:97`; Welt 8: Wind auf der Wetterkarte, w8-02). Sonst bräuchte jeder Modus eine Beschriftung für Klick- und Tippklänge. Nebenbei: Die Aussage des Prüfers, keine Welt habe so eine Beschriftung, stimmt nicht (`w7/labor.js:97`). Der optionale Tick-Text für `kepler.js:234` ist keine Regelpflicht und gehört, wenn überhaupt, ins Design-Backlog. |
| **Status** | widerlegt |
| **Korrektur** | keine |
| **Changelog** | entfällt |

---

## Zu den „Anforderungen an den Lead“ im Prüfbericht

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| `w9Tick` darf von Tonart-Quantisierung bzw. Takt-Ausrichtung nicht verschoben werden | `public/js/core.js:855–872` | Im Kern 2.0 bereits erfüllt: Ausgerichtet wird nur, wenn `def.tonal` gesetzt ist (`M = def.tonal ? music() : null`, dann `alignDelay`). `w9Tick` ist `cls: 'phys'`, nicht tonal. Physik-Klänge sind von der Drossel ausgenommen (`def.cls !== 'phys' && …`, `core.js:856`), und `vary: false` hält die Tonhöhe fest. | erledigt (kein Handlungsbedarf) |
| Ticks mit `when` auf den genauen Zeitpunkt im Frame legen | `public/js/w9/kepler.js:250–253` | Nicht nachgeprüft. Das ist eine Verbesserung, kein Fehler, und gehört dem Welt-Agenten W9. | offen (Hinweis) |
