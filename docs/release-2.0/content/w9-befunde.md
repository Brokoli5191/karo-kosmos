# Welt 9 – Inhaltsprüfung (Phase 1)

Prüfer: Opus-Inhaltsprüfer Welt 9 · Stand: `6470599` (Checkout `/home/user/kk-base`, nur gelesen) · Datum: 08.12.2026

Geprüft wurden Physik, Geschichte, Lehrtexte, Antwortschlüssel, Zahlen, Lösungswege, Zufallsaufgaben, Formelheft, Schularbeit und Physik-Klänge von `public/js/w9/*.js` sowie `test/w9.test.mjs`. Gemeldet werden nur echte Fehler. Grenzfälle sind als „unsicher“ markiert.

Methode: Quelltext vollständig gelesen. Zahlen und Zufallsaufgaben mit `node` nachgerechnet; dazu wurden `core.js`, `ui.js` und die Welt-9-Dateien in einer `vm`-Umgebung geladen und `W9Q.*.randTask`, `present`, `firstStep` und `W9Draw.missText` über 1000 Seeds ausgeführt. Die Tick-Logik aus `kepler.js` wurde mit festem und schwankendem `dt` nachgebaut. Sichtprüfung mit Playwright auf `http://localhost:8800/#w9` (nur gelesen). Screenshots liegen in `/tmp/claude-0/s/706417623689/scratchpad/shots/` (`tycho.png`, `galilei.png`, `copernicus.png`, `ptolemy.png`). `node --test test/w9.test.mjs`: 20 von 20 grün.

## Übersicht

| ID | Art | Ort | Kurz | Status |
|---|---|---|---|---|
| w9-01 | Physikfehler (Grafik) | `public/js/w9/comic.js:225` | Tychos Modell: Die Mars-Bahn ist so groß wie die Venus-Bahn gezeichnet und umschließt die Erde nicht | offen |
| w9-02 | Text (Geschichte) | `public/js/w9/comic.js:354` | Aristarch sei „nur aus einer Schrift von Archimedes“ bekannt | offen |
| w9-03 | Sprachregel | `public/js/w9/draw.js:255`, `public/js/w9/comic.js:510` | Abschluss-Texte schreiben „1 Fehlversuch.“ statt „Ein Fehlversuch.“ | offen |
| w9-04 | Sprachregel (gering) | `public/js/w9/eratos.js:90`, `:93` | Lösungsweg mit 5 bzw. 4 geltenden Ziffern über `fmt` statt `fmtSig` | offen |
| w9-05 | Sprachregel | `public/js/w9/kepler.js:164`, `:189`, `public/js/w9/w9.js:46` | Stimmungsklang „Stiftkratzen“ ist im Modus nicht als solcher beschriftet | offen |

Zahl der Befunde je Art: Physikfehler 1 · falscher Schlüssel 0 · Rechenfehler 0 · Sprachregel 3 · Text 1.

---

## Befunde

### w9-01 · Physikfehler (Grafik) · Mars-Bahn in Tychos Modell zu klein
- **Befund:** Im Comic-Bild „Tychos Modell“ läuft die rot gestrichelte Mars-Bahn um die Sonne mit dem Radius der Venus-Bahn. Sie umschließt die Erde nicht und schneidet die Sonnenbahn nicht.
- **Ort:** `public/js/w9/comic.js:225` (Szene `tycho`, Zeilen 222–229)
- **Zitat:** `<circle cx="274" cy="58" r="22" class="w9-st-mars thin dash" fill="none"/>`
- **Warum falsch:** Im tychonischen Modell ist der Abstand Sonne–Mars 1,524-mal so groß wie der Abstand Erde–Sonne. Die Mars-Bahn um die Sonne muss deshalb die Erde einschließen und die Sonnenbahn kreuzen. Genau dieses Kreuzen war der Grund, warum Tycho die festen Kristallsphären aufgab. Das Bild zeigt das Gegenteil: Mars bliebe immer näher bei der Sonne als die Erde und würde nie in Opposition stehen. Es widerspricht damit auch der Mars-Schleife im Planetarium, die nur in Opposition entsteht.
- **Beleg:** Erde bei (250|76), Sonne bei (274|58), also Abstand Erde–Sonne = √(24² + 18²) = 30 (passt zur Sonnenbahn r = 30 in Zeile 223). Roter Kreis: 22/30 = 0,73 → Venus (0,723). Innerer Kreis (Zeile 226): 12/30 = 0,40 → Merkur (0,387). Mars maßstäblich: 1,524·30 = 45,7. Sichtprüfung: `/tmp/claude-0/s/706417623689/scratchpad/shots/tycho.png`, der rote Kreis liegt ganz neben der Erde.
- **Korrekturvorschlag (wörtlich):**
  `<circle cx="274" cy="58" r="46" class="w9-st-mars thin dash" fill="none"/>`
  (passt in die viewBox `0 0 320 180`: rechts bis x = 320, oben bis y = 12). Wenn die Bahn das Wort „Erde“ (Zeile 229, `txt(232, 92, …)`) schneidet, das Etikett auf `txt(226, 96, 'Erde', 'svt tiny')` setzen. Optional die Venus-Bahn (r = 22) behalten, dann aber neutral einfärben, z. B. `class="st-ink thin dash"`.
- **Status:** offen

### w9-02 · Text (Geschichte) · „nur aus einer Schrift von Archimedes“
- **Befund:** Die Bildunterschrift sagt, Aristarchs heliozentrische Lehre sei nur aus einer Schrift von Archimedes bekannt. Es gibt weitere antike Zeugen.
- **Ort:** `public/js/w9/comic.js:354` (Szene `aristarch`, `cap`)
- **Zitat:** „(Wir kennen das nur aus einer Schrift von Archimedes.)“
- **Warum falsch:** Der wichtigste Beleg ist der „Sandrechner“ (Psammites) von Archimedes. Aber auch Plutarch berichtet davon (De facie in orbe lunae 923A, Kleanthes wollte Aristarch wegen Gottlosigkeit anklagen; Platonicae quaestiones 1006C) und ebenso Sextus Empiricus (Adversus mathematicos X 174). Aristarchs erhaltene Schrift „Über die Größen und Abstände von Sonne und Mond“ enthält die heliozentrische Lehre nicht, darum ist „vor allem“ richtig, „nur“ nicht.
- **Beleg:** Quellenlage wie oben; Standarddarstellung z. B. T. L. Heath, *Aristarchus of Samos* (1913), Kap. XVIII.
- **Korrekturvorschlag (wörtlich):** „(Wir kennen das vor allem aus dem „Sandrechner“ von Archimedes.)“
- **Status:** offen

### w9-03 · Sprachregel · „1 Fehlversuch.“ statt „Ein Fehlversuch.“
- **Befund:** Welt 9 hat einen eigenen `missText`, der bei genau einem Fehler „1 Fehlversuch.“ schreibt. Die README und der Kern (`ui.js:644`) verlangen „Ein Fehlversuch.“. Dasselbe gilt für den Abschluss-Text des Comics.
- **Ort:** `public/js/w9/draw.js:255` (benutzt von `beweise.js:233`, `eratos.js:234`, `errors.js:215`, `kepler.js:378`, `planetarium.js:258`, `rechnen.js:79`, `zeitstrahl.js:256`) und `public/js/w9/comic.js:510`
- **Zitat:**
  `draw.js:255`: ``const missText = (m, none = 'Alles auf Anhieb richtig.') => (m ? `${m} Fehlversuch${m === 1 ? '' : 'e'}.` : none);``
  `comic.js:510`: ``${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'} bei den Vorhersagen.``
- **Warum falsch:** README.md:43: „`missText(m, none)` schreibt „Ein Fehlversuch.“ / „n Fehlversuche.““. Changelog 1.8.1 (`core.js:39`): „Beim Abschluss steht jetzt „Ein Fehlversuch“ oder „2 Fehlversuche“.“ Welt 9 überdeckt die globale Funktion mit einer eigenen, die das nicht tut.
- **Beleg:** `node` (vm mit `core.js`, `ui.js`, `w9/*.js`): `W9Draw.missText(1)` → `"1 Fehlversuch."`, globales `missText(1)` → `"Ein Fehlversuch."`.
- **Korrekturvorschlag (wörtlich):**
  `draw.js:255`: ``const missText = (m, none = 'Alles auf Anhieb richtig.') => (m ? (m === 1 ? 'Ein Fehlversuch.' : `${m} Fehlversuche.`) : none);``
  `comic.js:510`: ``${mistakes === 1 ? 'Ein Fehlversuch' : `${mistakes} Fehlversuche`} bei den Vorhersagen.``
  (Der laufende Zähler `draw.js:218` „1 Fehlversuch“ ist kein Abschluss-Text und kann bleiben.)
- **Status:** offen

### w9-04 · Sprachregel (gering) · Erdumfang im Lösungsweg mit 5 geltenden Ziffern
- **Befund:** Die Zufallsaufgabe „Erdumfang“ rundet das Ergebnis mit `fmt(…, 0)` auf ganze Kilometer. Aus einem Winkel mit 2 geltenden Ziffern entsteht so ein Umfang mit 5 geltenden Ziffern. Der Rechen-Trainer zeigt dieselbe Aufgabe richtig mit `fmtSig(…, 3)`. Bei „Winkel“ entstehen mit `fmt(…, 2)` ab 10° vier Ziffern.
- **Ort:** `public/js/w9/eratos.js:90` (Typ `eU`), `public/js/w9/eratos.js:93` (Typ `eAlpha`)
- **Zitat:**
  `:90`: ``solution: `$U = \\frac{360°}{${A}°}·${Sk}\\,\\text{km} ≈ ${fmt(R.answer, 0)}\\,\\text{km}$` }``
  `:93`: ``solution: `$α = \\frac{${Sk}\\,\\text{km}}{40\\,000\\,\\text{km}}·360° ≈ ${fmt(R.answer, 2)}°$` }``
- **Warum falsch:** README.md:39: „Zahlen immer über `fmtQty`/`fmtSig` ausgeben.“ Fünf Ziffern täuschen eine Genauigkeit vor, die die Messung des Eratosthenes (und die gerundeten Eingaben) nicht hat, und das ausgerechnet in dem Modus, der den Umgang mit Messgenauigkeit lehrt. Die Bewertung ist nicht betroffen (Toleranz stimmt).
- **Beleg:** `node`, Seeds 1–60:
  `eU`: „U = 360°/3,7°·430 km ≈ 41 838 km“, „U = 360°/10,5°·1150 km ≈ 39 429 km“, „U = 360°/13,2°·1420 km ≈ 38 727 km“.
  `eAlpha`: „α = (1630 km)/(40 000 km)·360° ≈ 14,67°“.
  Gleiche Aufgabe im Rechen-Trainer (`rechnen.js:42`): „U = 360°/3,7°·430 km ≈ 97,3·430 km ≈ 41 800 km“. `eU` kommt in 341 von 1000 Seeds vor.
- **Korrekturvorschlag (wörtlich):**
  `:90`: ``solution: `$U = \\frac{360°}{${A}°}·${Sk}\\,\\text{km} ≈ ${fmtSig(R.answer, 3)}\\,\\text{km}$` }``
  `:93`: ``solution: `$α = \\frac{${Sk}\\,\\text{km}}{40\\,000\\,\\text{km}}·360° ≈ ${fmtSig(R.answer, 3)}°$` }``
  (`:95`, Typ `eS`, liefert schon 3 Ziffern, z. B. „≈ 722 km“; für die Einheitlichkeit ebenfalls `fmtSig(R.answer, 3)`.)
- **Status:** offen

### w9-05 · Sprachregel · Stimmungsklang „Stiftkratzen“ nicht beschriftet
- **Befund:** Beim Ellipsenzeichnen im Kepler-Labor (Schritt „Faden“) erklingt `w9Scratch`, ein reines Geräusch ohne Physik. Der Modus sagt das nirgends.
- **Ort:** `public/js/w9/kepler.js:189` (Aufruf), `public/js/w9/kepler.js:164` (Bildunterschrift des Schritts), `public/js/w9/w9.js:46` (Klang)
- **Zitat:**
  `kepler.js:189`: `if (Math.abs(th - S.th) > .02) Sound.play('w9Scratch'); // Zirkel-/Stiftkratzen beim Ellipsenzeichnen`
  `kepler.js:164`: `'Stift ziehen (oder ◀ ▶): Der Faden bleibt gespannt.'`
- **Warum falsch:** README.md:48: „Ein Klang, der nur Stimmung macht und keine Physik zeigt, wird im Modus so beschriftet.“ Changelog (`core.js:30`): „Wo ein Klang nur Stimmung macht und keine Physik zeigt, steht das dabei.“ Hier steht nichts dabei. Der zweite Klang des Labors, `w9Tick`, zeigt dagegen Physik und ist richtig (siehe „Geprüft“). Hinweis: Auch in anderen Welten fand ich keine solche Beschriftung, der Lead sollte also eine einheitliche Form vorgeben.
- **Beleg:** `grep -rn "Stimmung\|keine Physik" public/js/w*/` → keine Treffer. `w9Scratch` ist mit `{ cls: 'ui' }` registriert, nicht als `phys`.
- **Korrekturvorschlag (wörtlich):** `kepler.js:164`, zweiter Teil:
  `'Stift ziehen (oder ◀ ▶): Der Faden bleibt gespannt. (Das Kratzen ist nur Geräusch, keine Physik.)'`
  Optional (unsicher, keine Regelpflicht) für `kepler.js:234`, damit der Physik-Klang verstanden wird:
  `'Jede der 12 Flächen gehört zu 1/12 der Umlaufzeit. Mit Ton: ein Tick pro gleich langem Bahnstück – schnelleres Ticken heißt schnellere Bewegung.'`
- **Status:** offen

---

## Anforderungen an den Lead

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| `w9Tick` (`cls: 'phys'`) darf von der 2.0-Quantisierung bzw. Ausrichtung auf den Takt nicht verschoben werden (höchstens ~60 ms). Der Abstand der Ticks ist die Information: Tickrate ∝ Bahngeschwindigkeit (Kepler 2). | `public/js/core.js` (`Sound.play`), Aufruf `public/js/w9/kepler.js:253` | Umlauf 12 s, Wegstück 2πa/24 → Kreisbahn 2 Ticks/s. Im Perihel 2·√((1+e)/(1−e)) Ticks/s: bei e = 0,5 → 3,5/s (Abstand 289 ms), bei e = 0,9 → 8,7/s (Abstand 115 ms). Perihel : Aphel = (1+e)/(1−e). Ein Raster von z. B. 125 ms würde die schnellen Ticks im Perihel zusammenschieben und den Effekt verfälschen. | offen |
| Optional: Ticks mit `when` auf den genauen Zeitpunkt innerhalb des Frames legen, statt sie am Frame-Ende auszulösen. Das entfernt das Zittern durch die Frame-Taktung. | `public/js/w9/kepler.js:250–253` (Welt-Datei, nur als Hinweis an den Welt-Agenten) | Nachbau mit schwankendem `dt` (16–33 ms): Abweichung vom idealen Tickabstand ≤ 4 % bei mäßigem e, ≤ 10 % bei e = 0,9. | offen |

## Geprüft

Alles hier ohne Befund, sofern oben nichts steht.

- **`physics.js`:** Konstanten (AE 149 597 870,7 km, Jahr 365,25 d, R = 6371 km, U = 40 000 km, 111 km/°), Stadion 157,5 / 185 / 160 m, Planetendaten a, T, e (T²/a³ zwischen 0,9985 und 1,0021), Halley (a = 17,8 AE, e = 0,967 → T ≈ 75 a), Monde Io, Europa, Ganymed, Kallisto, Mond, Mars-Bahnneigung 1,85° und Knoten 49,6°, Breiten der Städtepaare. Kepler-Gleichung, `orbitAt` (Bahngeschwindigkeit nach Vis-viva), Himmelsrechnung, Epizykel, `lamRate`, `retroWindow`, `polarisTask`, `keplerTask`, `eratoTask`, `trainerSet`, Zufallsbereiche aller Aufgaben.
- **`w9.js`:** Formelheft `w9-kepler3` und `w9-erato` (Stadionbereich 39 000–46 000 km plausibel), Weltregistrierung, Klänge (siehe unten).
- **`comic.js`:** alle Szenen und Jahreszahlen (Aristoteles ~350 v. Chr., Aristarch ~280, Eratosthenes ~240, Ptolemäus ~150, Sacrobosco ~1230, Irving 1828, Kopernikus 1543, Tycho 1576–1601, Astronomia nova 1609, Galilei Jänner bzw. Ende 1610, Harmonices mundi 1619 mit Entdeckung am 15. Mai 1618, Graz/Prag/Linz, Newton 1687, Bessel 1838 mit 0,3″, Foucault 1851). Alle Vorhersage-MCQs haben genau eine richtige Antwort, die Warum-Texte stimmen. Sichtprüfung der Bilder Ptolemäus, Kopernikus, Tycho, Galilei. Galileis Venusphasen 1610: in Ordnung.
- **`draw.js`:** `flow`, `mc`, `taskCard`, `checkCard`, `ERATO_DERIV` (6 Schritte richtig).
- **`zeitstrahl.js`:** alle Zuordnungen Wer–Wann–Was richtig.
- **`beweise.js`:** 5 Belege und 4 Scheinbelege richtig eingeordnet, Warum-Texte richtig. Polaris-Höhe = geografische Breite, Zahlenaufgaben und Lösungen richtig. Schiff hinter dem Horizont: 2 m Absenkung auf 5 km (d²/2R = 1,96 m) richtig.
- **`eratos.js`:** Herleitung, Aufgaben `eU`/`eAlpha`/`eS`, Toleranzen, `checks`, `firstStep` (zeigt nie das Ergebnis). Bis auf w9-04 ohne Befund.
- **`planetarium.js`:** Schleifenfenster Mars 36 d / 73 d / 16°, synodische Periode 779,8 d, Lösung „889 − 110 ≈ 780 d“ (genau 779 d, im Rahmen der Toleranz und gerundet richtig). Mars läuft nie rückwärts, die Schleife ist Projektion: richtig erklärt.
- **`kepler.js`:** Fadenkonstruktion, Brennpunkte, Flächensatz (12 Flächen = 12 gleiche Zeiten), Perihelgeschwindigkeit der Erde 30,3 km/s, Jupiter T²/a³ = 140,66/140,85 ≈ 1,00, Mond-Aufgabe ≈ 330 000 (Sonnenmasse/Erdmasse), Halley 75 a, Halbjahre 179 d / 186 d, 1050 = Sonnenmasse/Jupitermasse. „Mittlerer Abstand“ für a: auf Schulniveau in Ordnung.
- **`rechnen.js`:** alle Trainer-Aufgaben, Lösungswege im Format „Größe = Ansatz = Ergebnis“, `fmtSig`-Rundung, Toleranzen, Einheiten (`Jahre`/`Tage`/`Stunden` → a/d/h). `firstStep` über 1000 Seeds: Ergebnis wird nie gezeigt.
- **`errors.js`:** jede Fehlerkarte hat genau eine falsche Zeile; Erklärungen richtig.
- **`spick.js`:** Spickzettel-Inhalte und Formeln richtig.
- **`boss.js`:** Teile A–D vorhanden. Punkte: MC 8×1 + Rechnen 7×2 + Herleitung 6 + Erklären 3×3 = 37. Notenschlüssel `[87.5, 75, 62.5, 50]`, `derPts`, Sterne und Wertung gleich wie Welt 1/2. Wiederholung aus Welt 1/2: 3 MC + 2 Rechenaufgaben = 7 von 37 Punkten = 18,9 % (≈ 20 %); alle verwiesenen Modi in w1/w2 existieren. Alle Rechen-Lösungen nachgerechnet: 39 960; 4; 671 046; 21,97; 29,79; 0,4; 5/3.
- **Klänge (`w9.js:46–47`, `kepler.js:189`, `:250–253`):**
  `w9Tick` (C6, 1046,5 Hz, Rechteck, 30 ms, `exact`, `vary: false`, `force: true`, also kein 60-ms-Drosseln): ein Tick pro Wegstück 2πa/24. Die Tickrate ist damit proportional zur Bahngeschwindigkeit; das Verhältnis Perihel/Aphel ist im Nachbau genau (1+e)/(1−e), wie Kepler 2 verlangt. Etwa 23–24 Ticks je Umlauf bei e ≈ 0. Der Code-Kommentar „im Mittel 2 Ticks/s“ stimmt nur für die Kreisbahn (bei e = 0,9 ≈ 1,5/s, weil der Umfang kleiner wird), betrifft aber keinen Text im Spiel.
  `w9Scratch`: siehe w9-05.
- **`test/w9.test.mjs`:** 20 Tests, alle grün.
