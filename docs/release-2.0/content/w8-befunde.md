# Welt 8: Inhaltsprüfung (Phase 1)

Stand 6470599 (`/home/user/kk-base`), Prüfer: Opus-Inhaltsprüfer Welt 8.
Geprüft wurden Physik, Lehrtexte, Antwortschlüssel, Zahlen, Schularbeit und Physik-Klänge (Details im Abschnitt „Geprüft“).
Nachgerechnet mit `node` (Skripte in `/tmp/claude-0/s/706417623689/scratchpad/w8/`: `chk1.cjs` Physik und Richtungen, `chk2.cjs` alle Zufallsaufgaben, `chk3.mjs` Hinweis „So fängt die Rechnung an“ über `firstStep`).
Sichtprüfung auf Port 8800: `/tmp/claude-0/s/706417623689/scratchpad/w8/wetter.png`. `node --test test/w8.test.mjs`: 20 von 20 grün.

Ergebnis: 8 Befunde, davon 2 Physik, 1 Rechenfehler, 3 Sprachregel, 2 Text. Kein falscher Antwortschlüssel und keine falsche numq-Lösung. Alle Drehrichtungen (Coriolis, Tiefs, Hochs, Foucault) stimmen.

| ID | Art | Ort | Kurz | Status |
|---|---|---|---|---|
| w8-01 | Physikfehler | `public/js/w8/wetter.js:373` | Foucault: „hält seine Schwingungsebene (gegenüber den Sternen)“ gilt nur am Pol | offen |
| w8-02 | Sprachregel | `public/js/w8/wetter.js:334` | Wind-Klang ist nur Stimmung, im Modus aber nicht so beschriftet | offen |
| w8-03 | Physikfehler | `public/js/w8/comic.js:279` | „jeder bewegte Körper“ wird abgelenkt, das stimmt nicht für $v ∥ ω$ | offen |
| w8-04 | Sprachregel | `public/js/w8/physics.js:118` | eigener Zahlformatierer: Bindestrich statt „−“, Gruppierung „1 200“ | offen |
| w8-05 | Rechenfehler | `public/js/w8/errors.js:90` | 80·1,26·5 = 504, nicht 503 | offen |
| w8-06 | Sprachregel | `public/js/w8/wetter.js:106` | Lösungsweg nicht als „Größe = Ansatz = Ergebnis“ | offen |
| w8-07 | Text | `public/js/w8/draw.js:252` | Uhr der Wetterkarte zeigt „2 d 24 h“ | offen |
| w8-08 | Text (unsicher) | `public/js/w8/w8.js:46` | Corioliskraft heißt „(optional)“, zählt aber in der Schularbeit | offen |

---

### w8-01 · Physikfehler · Foucault-Pendel hält seine Ebene nur am Pol gegenüber den Sternen

- **Befund:** Die allgemeine Aussage, das Pendel halte seine Schwingungsebene gegenüber den Sternen, stimmt nur am Pol. Zusammen mit „einmal pro Sterntag“ legt sie überall eine Drehung pro Tag nahe.
- **Ort:** `public/js/w8/wetter.js:373`
- **Zitat:** „**Foucault-Pendel:** Ein langes, frei aufgehängtes Pendel hält seine Schwingungsebene (gegenüber den Sternen). Am Pol dreht sich der Boden einmal pro Sterntag (Bonus: 23 h 56 min) darunter weg.“
- **Warum falsch:** Abseits des Pols muss die Schwingungsebene immer die örtliche Senkrechte enthalten. Diese Senkrechte läuft selbst einmal am Tag um die Erdachse. Darum kann die Ebene gegenüber den Sternen nicht fest bleiben. Gegenüber dem Boden dreht sie sich nur mit dem senkrechten Anteil $ω·\sin φ$ der Erddrehung. Daher kommt $T = \text{Sterntag}/\sin φ$. So steht es im selben Text zwei Sätze weiter, und so rechnet auch die Simulation. Der erste Satz widerspricht also dem Rest. Das ist eine gängige Schulvereinfachung. **Unsicher** ist nur, ob ihr sie auf Schulniveau so stehen lassen wollt. Mit dem Zusatz „(gegenüber den Sternen)“ ist sie als allgemeine Aussage falsch.
- **Beleg:** `KKRot.foucaultPeriodH`: 90° → 23,934 h, 48,2° → 32,106 h, 0° → ∞ (chk1.cjs). Hielte die Ebene überall gegenüber den Sternen, gäbe es keine Abhängigkeit von $φ$.
  Dieselbe, mildere Vereinfachung steht ohne „gegenüber den Sternen“ in `wetter.js:87`, `comic.js:304`, `boss.js:38` und `physics.js:673`, jeweils für Paris. Eine Korrektur dort ist optional.
- **Korrekturvorschlag (wetter.js:373, erster Satzteil):**
  „**Foucault-Pendel:** Ein langes, frei aufgehängtes Pendel hat keinen Antrieb, der seine Schwingungsebene mitdreht. Am Pol hält es seine Ebene gegenüber den Sternen, und der Boden dreht sich einmal pro Sterntag (Bonus: 23 h 56 min) darunter weg. Abseits des Pols dreht sich der Boden nur mit dem Anteil $ω·\\sin φ$ um die senkrechte Achse, darum dauert eine volle Drehung länger. Auf der Nordhalbkugel dreht sich die Ebene relativ zum Boden im Uhrzeigersinn, auf der Südhalbkugel gegen den Uhrzeigersinn, am Äquator gar nicht.“
  Der Rest des Absatzes (Bonus-Formel, Welt 9) bleibt.
- **Status:** offen

### w8-02 · Sprachregel · Wind-Klang ist reine Stimmung und nicht beschriftet

- **Befund:** Der Dauerklang `w8Wind` zeigt keine Physik, im Modus steht das aber nirgends.
- **Ort:** `public/js/w8/wetter.js:334` (Start des Klangs). Registriert in `public/js/w8/w8.js:70–80`. Die Beschriftung gehört in `public/js/w8/wetter.js:234`.
- **Zitat:** `w8.js:55`: „Wind (Atmosphäre)“. `wetter.js:334`: „let wind = null; // Atmosphäre: Wind rauscht, solange die Luft strömt“
- **Warum falsch:** Die README sagt: „Ein Klang, der nur Stimmung macht und keine Physik zeigt, wird im Modus so beschriftet.“ Der Changelog verspricht das auch (`core.js:30`). `w8Wind` hat einen festen Pegel (0,22) und einen Bandpass bei 500 Hz, der mit einem festen LFO von 0,23 Hz schwankt. Er hängt nur von Start/Pause ab, nicht von der Windgeschwindigkeit der Luftpakete. Die steigt im Modell von 0 auf mehrere m/s. Welt 7 macht es richtig (`w7/labor.js:97`: „Ton-Spielerei: … nur zum Hören gedacht, kein physikalischer Zusammenhang.“).
- **Beleg:** Code `w8.js:70–80` (keine Eingabe `set`, kein Parameter). Eine Suche nach „Wind“ in `wetter.js` findet nur Kommentare, keinen Text am Schirm.
- **Korrekturvorschlag (wetter.js:234, Text des Hinweises):**
  „Modell: Druckkraft zum tiefen Druck, Corioliskraft, Bodenreibung. Zeitraffer: 1 s = 3 h. Das Windrauschen ist nur Stimmung: Es zeigt nicht, wie stark der Wind weht.“
- **Status:** offen

### w8-03 · Physikfehler · „jeder bewegte Körper“ wird abgelenkt

- **Befund:** Der Comic verallgemeinert die Coriolis-Ablenkung auf jede Bewegung. Das widerspricht der Fehlerjagd derselben Welt ($v ∥ ω$ ergibt null).
- **Ort:** `public/js/w8/comic.js:279`
- **Zitat:** „Im rotierenden System wird jeder **bewegte** Körper seitlich abgelenkt: die **Corioliskraft**, ebenfalls eine Scheinkraft.“
- **Warum falsch:** Es gilt $\vec F = −2m\,\vec ω × \vec v′$. Für eine Bewegung parallel zur Drehachse ist die Kraft null. Die Welt lehrt das selbst: `errors.js:82` sagt „Nach Norden am Äquator heißt $v ∥ ω$: Die Corioliskraft ist null.“, ähnlich `spick.js:64`. Im Comic-Kontext (Bewegung über den Boden des Ringelspiels) stimmt die Aussage. Als allgemeiner Satz ist sie falsch.
- **Beleg:** $|\vec ω × \vec v| = ω·v·\sin∠(\vec ω, \vec v)$ wird 0 für $\vec v ∥ \vec ω$. `KKRot.coriolisHorizontal(1, 1, 1, 0) = 0` (Test `w8.test.mjs:32`).
- **Korrekturvorschlag:** „Im rotierenden System wird jeder Körper, der sich quer zur Drehachse bewegt (auf dem Ringelspiel: jede Bewegung über den Boden), seitlich abgelenkt: die **Corioliskraft**, ebenfalls eine Scheinkraft.“
- **Status:** offen

### w8-04 · Sprachregel · eigener Zahlformatierer statt fmt/fmtSig

- **Befund:** `physics.js` formatiert Zahlen selbst. Das ergibt einen Bindestrich statt des echten Minuszeichens und eine andere Tausender-Gruppierung als im restlichen Spiel.
- **Ort:** `public/js/w8/physics.js:118` (`de`). Darauf bauen `sig` (`:119–123`) und `sciTex` (`:127–132`) auf. Sichtbar in `public/js/w8/wetter.js:267` und in allen Zufallsaufgaben (Rechen-Trainer, IS-Detektiv).
- **Zitat:** `const de = (x, d = 2) => (Number.isFinite(x) ? x.toLocaleString('de-AT', { maximumFractionDigits: d, minimumFractionDigits: 0 }) : '–');`
- **Warum falsch:** Die README sagt: „Zahlen immer über `fmtQty`/`fmtSig` ausgeben“, und die Formatierer schreiben das echte Minuszeichen „−“. Welt 8 hat als einzige Welt einen eigenen Formatierer (`grep toLocaleString public/js/w*/` findet nur diese Zeile). Das hat zwei Folgen:
  (a) Auf der Südhalbkugel zeigt die Wetterkarte nach dem ω-Auftrag „f = -1,03·10⁻⁴ 1/s“. Vorne steht ein Bindestrich, im Exponenten das echte „−“.
  (b) Es fehlt `useGrouping: 'min2'`. Darum steht im Rechen-Trainer „1 200 kg“ und „≈ 1 160 N“, in Schularbeit und Spickzettel derselben Welt aber „1200 kg“, „3600 N“, „1160 N“ (`boss.js:73`, `spick.js:57–58`, `core.js:261`).
- **Beleg:** `KKRot.sciTex(KKRot.coriolisParam(-45), 3)` → `"-1,03·10^{−4}"`, ebenso −70° → `"-1,37·10^{−4}"` (chk1). Im Browser liefert `.w8-live` den Text „hier f = -1,03·10−41/s“ (Screenshot `wetter.png`). `KKRot.de(1200, 0)` → `"1 200"`, `KKRot.sig(1163.2, 3)` → `"1 160"`.
- **Korrekturvorschlag (physics.js:118):**
  `const de = (x, d = 2) => (Number.isFinite(x) ? x.toLocaleString('de-AT', { maximumFractionDigits: d, minimumFractionDigits: 0, useGrouping: 'min2' }).replace(/-/g, '−') : '–');`
  Das entspricht `fmt` samt `realMinus` aus `core.js:258–270`. Der Parser im Test `w8.test.mjs:134` liest beide Schreibweisen.
- **Status:** offen

### w8-05 · Rechenfehler · Fehlerjagd „Kettenkarussell gerechnet“: 503 statt 504

- **Befund:** Die falsche Zeile soll nur einen Fehler haben, das fehlende Quadrat. Mit den angezeigten Zahlen kommt aber 504 heraus, nicht 503.
- **Ort:** `public/js/w8/errors.js:90`
- **Zitat:** „$F = 80\,\text{kg}·1{,}26\,\text{1/s}·5\,\text{m} ≈ 503\,\text{N}$“
- **Warum falsch:** 80 · 1,26 · 5 = 504. Auf 503 kommt man nur mit dem ungerundeten ω = 1,2566. In einer Karte, die genau einen Fehler zeigen soll, verwirrt eine zweite Abweichung in der Arithmetik. Der Schlüssel bleibt richtig, die Zeile ist ohnehin die falsche.
- **Beleg:** `node`: `80*1.26*5 = 504`, `80*(2*Math.PI/5)*5 = 502,65` (chk1, Zeile „err8“).
- **Korrekturvorschlag:** „$F = 80\\,\\text{kg}·1{,}26\\,\\text{1/s}·5\\,\\text{m} ≈ 504\\,\\text{N}$“
- **Status:** offen

### w8-06 · Sprachregel · Foucault am Pol: Lösungsweg ohne „Größe = Ansatz = Ergebnis“

- **Befund:** Der Lösungsweg der Zahlenfrage „Foucault am Nordpol“ hat keine Größe und keinen Ansatz.
- **Ort:** `public/js/w8/wetter.js:106`
- **Zitat:** „Am Pol dreht sich der Boden einmal pro Erddrehung unter dem Pendel weg: $≈ 24\,\text{h}$ (Bonus: genau ein Sterntag, 23 h 56 min).“
- **Warum falsch:** Laut README stehen Lösungswege als „Größe = Ansatz = Ergebnis“. Hier besteht der Formelteil nur aus „≈ 24 h“.
- **Beleg:** `firstStep(solution)` → `""` (chk3, Zeile „wetter ""“). Der Hinweis verrät also nichts, der Lösungsweg ist aber nicht im vorgeschriebenen Format.
- **Korrekturvorschlag:** „Am Pol dreht sich der Boden einmal pro Erddrehung unter dem Pendel weg: $T = T_{Erde} ≈ 24\\,\\text{h}$ (Bonus: genau ein Sterntag, 23 h 56 min).“
  Nachgeprüft: `firstStep` gibt dann weiterhin `""` zurück, verrät also das Ergebnis nicht.
- **Status:** offen

### w8-07 · Text · Uhr der Wetterkarte zeigt „2 d 24 h“

- **Befund:** `W8.hours` rundet die Reststunden für sich. Ab 23,5 h Rest steht „24 h“ statt eines neuen Tages.
- **Ort:** `public/js/w8/draw.js:252` (verwendet in `public/js/w8/wetter.js:329`)
- **Zitat:** `const hours = h => (h < 48 ? `${fmt(h, 1)} h` : `${Math.floor(h / 24)} d ${fmt(h % 24, 0)} h`);`
- **Warum falsch:** Bei h = 71,5 / 71,67 / 71,83 h (die Simulationszeit läuft in 600-s-Schritten) erscheint „2 d 24 h“ statt „3 d 0 h“, und so an jedem weiteren Tag. Es ist kurz sichtbar (etwa 0,17 s alle 8 s), aber falsch.
- **Beleg:** `node`: 71,500 → „2 d 24 h“, 71,667 → „2 d 24 h“, 71,833 → „2 d 24 h“, 72,000 → „3 d 0 h“.
- **Korrekturvorschlag:**
  `const hours = h => { if (h < 48) return `${fmt(h, 1)} h`; const H = Math.round(h); return `${Math.floor(H / 24)} d ${H % 24} h`; };`
- **Status:** offen

### w8-08 · Text (unsicher) · Corioliskraft „optional“, in der Schularbeit aber Pflicht

- **Befund:** Formelheft und Spickzettel nennen die Coriolis-Formel „optional“. Rechen-Trainer und Schularbeit verlangen sie aber ohne Bonus-Kennzeichnung.
- **Ort:** `public/js/w8/w8.js:46` (Titel). Dazu `public/js/w8/spick.js:39`, `public/js/w8/physics.js:152` (`CALC_TYPES` enthält immer `coriolis`), `public/js/w8/boss.js:78` (Teil B, 2 P).
- **Zitat:** `w8.js:46`: „title: 'Corioliskraft (optional)'“. `spick.js:39`: „Schulform (im Heft optional), gilt nur für $v ⟂ ω$ …“
- **Warum fraglich:** Die README sagt: „Bonus ist sichtbar markiert und nie Pflicht.“ Heißt „optional“, dass die Formel im Unterricht nicht verlangt wird, dann bewertet die Schularbeit Stoff, der nicht Pflicht ist: 2 von 35 Punkten, also 5,7 %. Dazu kommt in jedem Durchgang des Rechen-Trainers eine Coriolis-Aufgabe, die Sterne kostet. Heißt „optional“ nur „im Heft als Zusatz notiert“, ist alles in Ordnung. **Unsicher**, das entscheidet der Lead.
- **Beleg:** `boss.js:125`: Teil B zählt je 2 P ohne Bonus-Markierung. `rechnen.js:9`: `TYPES = KKRot.CALC_TYPES` mit 6 Pflichtaufgaben.
- **Korrekturvorschlag:** Entweder (a) „(optional)“ streichen: `w8.js:46` → „title: 'Corioliskraft'“ und `spick.js:39` → „Schulform, gilt nur für $v ⟂ ω$: waagrecht auf der Drehscheibe, waagrecht am Pol.“ Oder (b) Boss-Aufgabe `CALC[3]` und die Coriolis-Aufgabe im Rechen-Trainer als „Bonus (freiwillig)“ führen, ohne Punkt- und Sternabzug.
- **Status:** offen

---

## Geprüft

**Dateien (vollständig gelesen):** `public/js/w8/w8.js`, `physics.js`, `draw.js`, `comic.js`, `drehscheibe.js`, `kreis.js`, `kraefte.js`, `is.js`, `wetter.js`, `rechnen.js`, `errors.js`, `boss.js`, `spick.js`. `sprites.js` nur auf Text durchgesehen (enthält keinen). Dazu `test/w8.test.mjs` (20 Tests, grün, keine falsche Physik in den Zusicherungen) und zum Vergleich `public/js/core.js` (Sound, fmt), `public/js/ui.js` (`numq`, `firstStep`), `w1/boss.js` und `w2/boss.js`.

**Physik und Lehrtexte (ohne Befund, außer oben):**
- Coriolis-Richtungen: Drehscheibe gegen den Uhrzeigersinn → rechts, im Uhrzeigersinn → links. Nachgerechnet für `diskPos(...).rot` (Mitte: y = −0,28 bzw. +0,28), Wurf vom Rand (y > 0, also rechts von −x) und Loslassen (driftet nach außen und gegen die Drehrichtung). `fictitious`: Coriolis $2mω(v′_y, −v′_x)$ liegt rechts von $v′$.
- Tiefs und Hochs (RK4-Modell): Nord-Tief gegen den Uhrzeigersinn (+6/6), Süd-Tief im Uhrzeigersinn (−6/6), Nord-Hoch im Uhrzeigersinn, Süd-Hoch gegen den Uhrzeigersinn. Am Äquator rein radial. Comic-Bild `tief` und Modus stimmen überein.
- Foucault: $T$ = Sterntag/$\sin φ$ (Pol 23,93 h, Paris 31,76 h, Wien 32,11 h, mit 24 h: 32,19 h). Nordhalbkugel im Uhrzeigersinn (Drehrate +15,04°/h am Pol), Südhalbkugel dagegen, am Äquator ∞. Die Drehpfeile in den SVG-Skizzen (`spin`) haben überall den richtigen Drehsinn.
- $ω_{Erde}$ = 2π/86 400 s = 7,2722·10⁻⁵ 1/s (Formelheft 7,27·10⁻⁵), Sterntag 7,2921·10⁻⁵ 1/s (Formelheft 7,29·10⁻⁵). Die Badewanne mit 1,45·10⁻⁵ m/s² ist richtig abgeschätzt, ebenso „rund ein Millionstel von g“. Der Badewannen-Mythos ist in Comic, Wetter, Fehlerjagd und Spickzettel korrekt dargestellt.
- Zentripetal- und Zentrifugalkraft je nach Bezugssystem: Kräfte-Zeichner (5 Szenen × IS/rot), Comic, Kreis-Puzzle, Fehlerjagd, Spickzettel und Boss sind konsistent. Die Zentripetalkraft wird nie zusätzlich gezählt, die Scheinkräfte haben keine Gegenkraft.
- IS-Urteile (12 Falltypen), Galilei mit Vorzeichen, Lift $m(g+a)$, Scheinkraft beim Bremsen und Anfahren sowie Kurve nach außen: alles richtig.
- Historisches: Panthéon 1851, 67 m, 28 kg. „Vous êtes invités …“. Coriolis 1835. Michelson-Morley 0,4 gegen < 0,02 Streifen. Wiener Riesenrad 61 m, 2,7 km/h (π·61/255 = 0,7515 m/s). Wirbelstürme fehlen in etwa ±5° um den Äquator.
- Sprachregeln: kein „gesehen“ für relativistische Effekte, kein „oben/unten“ für die Simulation. Bonus ist in Kreis-Puzzle und Foucault markiert und kostet nichts.

**Antwortschlüssel:** alle MCQs mit genau einer richtigen Option und jedes „Warum“ gelesen, insgesamt 14 Comic-Panels (13 Fragen), 4 Labor-MCQs, 3 Kräfte-Nachfragen, 12 IS-Fälle (Einordnen und Nachfrage), 9 Wetter- und Foucault-MCQs, 6 Formelwahl-Fragen, 10 Fehlerjagd-Karten (falsche Zeile und Begründung), 8 Boss-MC und 4 Kreis-Lückensätze. Kein falscher Schlüssel. Ein Grenzfall ist der Ablenker „$u′ = v − u$“: Er liefert beim Gegenverkehr denselben Betrag, ist als allgemeine Formel aber falsch, und das „Warum“ stimmt. Kein Befund.

**Zahlen:**
- Feste numq-Aufgaben nachgerechnet, mit Prüfung jeder Toleranz (2 %, Badewanne 3,5 %) und jedes `checks`-Werts (alle > 6 % vom Ergebnis entfernt):
  - Drehscheibe $v$ = 1 m/s
  - Wetter $ω$ = 7,27·10⁻⁵ 1/s, Badewanne 1,454·10⁻⁵ m/s²
  - Foucault am Pol 24 h (23,9 h wird akzeptiert), Bonus Wien 32,19 h (32,1 h wird akzeptiert)
  - Puck 0,9 N
  - Boss: 4,712 1/s, 0,7515 m/s, 3600 N, 1163,2 N, 95 km/h, γ = 5/3
- Einstellaufgaben: $ω$ = 2,5 1/s (±0,03 m/s) und $T$ = 2 s (±0,04 s) mit Reglerschritt 0,05 lösbar.
- Zufallsaufgaben: alle Varianten von 6 Rechentypen (8, 10, 48, 40, 16, 11, 264, 160, 24 und 210 verschiedene Aufgaben) und 12 IS-Typen durchlaufen. Die letzte Zahl im Lösungsweg liegt immer innerhalb von 2 % des Ergebnisses. Die Wertebereiche sind realistisch: Kurve a = 1–6 m/s², Kettenkarussell a = 3–12 m/s², Riesenrad 0,26–1,12 m/s, Coriolis-Zug 436–3490 N, ω 0,31–5,24 1/s.
- Hinweis „So fängt die Rechnung an“: Für alle Lösungswege (fest und zufällig) mit `firstStep` erzeugt. Er zeigt nie das Ergebnis.
- Formelheft: alle 6 Einträge (`w8-gal` bis `w8-erde`) inhaltlich geprüft.

**Schularbeit (`boss.js`):** 8 × 1 + 6 × 2 + 6 + 3 × 3 = 35 P. Wiederholung: 3 MC aus Welt 1 und Galilei sowie γ in Teil B ergeben 7/35 = 20 %. Notenschlüssel 87,5/75/62,5/50, Abzüge (1/0,5/0; 2/1/0,5, Lösung gezeigt = 0) und Sterne (90/70) sind identisch mit Welt 1/2. Teil A–D ist vorhanden, Herleitung 6/4/2/1 wie Welt 5.

**Physik-Klänge:**
- `w8Creak` (Knarzen): wird einmal pro Umdrehung der gezeichneten Scheibe ausgelöst. Simuliert mit 60 fps: ω = 2 1/s ergibt alle 3,141 s (Soll 3,142 s), Zeitlupe ¼ alle 12,567 s (Soll 12,566 s), ω = 4 1/s alle 1,571 s, Abweichung höchstens 1 Bild. Kein Befund. Die zufällige Tonhöhe von ±3 % (`vary` nicht abgeschaltet) bildet keine Größe ab und ist harmlos.
- `w8Roll`: folgt `diskRelVel`, also der Geschwindigkeit relativ zur Scheibe, mal Zeitlupenfaktor. Ist die Kugel von der Scheibe, ist er stumm. Die Abbildung ist monoton (Filter 200 + 500·v Hz bis v = 3, Pegel bis v = 1). Kein Befund.
- `w8Wind`: siehe w8-02.

**Nicht geprüft:** CSS (`public/css/w8.css`), Layout und Tap-Ziele (Design-Review in Phase 2) sowie die Texte für „Frag Claude“ über das hinaus, was die Tests abdecken.
