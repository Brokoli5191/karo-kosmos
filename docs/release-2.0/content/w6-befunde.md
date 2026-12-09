# Welt 6 · Inhaltsprüfung (Phase 1)

Prüfer: Opus-Inhaltsprüfer Welt 6 · Stand: `main` 6470599 (Checkout `/home/user/kk-base`, nur gelesen)
Gegenstand: `public/js/w6/*.js`, `test/w6.test.mjs`. Ort-Angaben relativ zum Repo.

**Ergebnis:** 4 Befunde: 1 Physikfehler (Bezeichnung), 1 Sprachregel, 1 Text (Klang-Beschriftung), 1 Physik/Text **unsicher**.
Keine falschen Schlüssel, keine Rechenfehler, keine falschen Toleranzen, keine Fehler bei Boss-Punkten oder beim Notenschlüssel gefunden.

---

## w6-01 · Physikfehler (Bezeichnung) · „Dopplerfaktor“ ist hier der Kehrwert

| Feld | Inhalt |
|---|---|
| **Befund** | Zwei Texte nennen $γ·(1 − v/c) = \sqrt{(1 − v/c)/(1 + v/c)}$ „den Dopplerfaktor (Welt 5)“. Welt 5 und das Bullauge in Welt 6 nennen aber $k = \sqrt{(1 + v/c)/(1 − v/c)}$ so. Bei 0,8 c ist das eine 1/3, das andere 3. |
| **Ort** | `public/js/w6/ueberlicht.js:163` (explain „Uhr im Anflug“), `public/js/w6/spick.js:39` |
| **Zitat** | ueberlicht.js:163: „Der Faktor $γ·(1 − v/c)$ ist genau der Dopplerfaktor (Welt 5), wie bei den 3 Geburtstagsgrüßen pro Jahr im Anflug bei $0{,}8\,c$ (Welt 4).“ · spick.js:39: „Der Faktor $γ·(1 − v/c) = \sqrt{\frac{1 − v/c}{1 + v/c}}$ ist der relativistische Dopplerfaktor (Welt 5).“ |
| **Warum falsch** | In Welt 5 lernt man: „Dopplerfaktor des Lichts $k = \sqrt{\frac{1 + v/c}{1 − v/c}}$“, „v = 0,8 c ⇒ Dopplerfaktor k = 3“, ankommende Frequenz beim Annähern $k·f$ (`public/js/w5/comic.js:175`, `:293`, `public/js/w5/gruss.js:148`). Auch Welt 6 selbst schreibt im Bullauge „Dopplerfaktor $D = \sqrt{\frac{1 + v/c}{1 − v/c}} > 1$“ (`public/js/w6/bullauge.js:201`, `:221`). Der Faktor für die **Abstände** der gesehenen Ticks ist $1/k$, nicht $k$. Wer nach dieser Zeile rechnet, bekommt 1/3 statt 3 (oder umgekehrt). Dass die Grüße „3 pro Jahr“ ankommen, passt zu $k = 3$, nicht zu „Faktor = Dopplerfaktor = 1/3“. |
| **Beleg** | `node -e` mit `physics.js`: `gamma*(1-b) = 0.3333` · `k(W5) = sqrt((1+b)/(1-b)) = 3.0000` · `bullauge D voraus = 3.0000` (b = 0,8). |
| **Korrektur (wörtlich)** | ueberlicht.js:163 → `explain: 'Gemessen geht die Uhr langsamer, gesehen beim Anflug **schneller**. Der Faktor $γ·(1 − v/c) = \\sqrt{\\frac{1 − v/c}{1 + v/c}}$ ist der Kehrwert des Dopplerfaktors $k$ (Welt 5): Die Blitze kommen $k$-mal so oft an, wie die 3 Geburtstagsgrüße pro Jahr im Anflug bei $0{,}8\\,c$ (Welt 4).'` · spick.js:39 → `'Der Faktor $γ·(1 − v/c) = \\sqrt{\\frac{1 − v/c}{1 + v/c}} = \\frac{1}{k}$ ist der Kehrwert des relativistischen Dopplerfaktors $k$ (Welt 5): Die Ticks kommen $k$-mal so oft an.'` |
| **Status** | offen |

Nebenbei, nicht im Spiel sichtbar: Kommentar `physics.js:84` und der Testname in `test/w6.test.mjs:85` („= Dopplerfaktor“) mit anpassen.

---

## w6-02 · Sprachregel · „Ein Teleskop beobachtet“ im Fall „gesehen oder gemessen?“

| Feld | Inhalt |
|---|---|
| **Befund** | Im Detektiv-Fall „Überlicht im Teleskop“ steht „beobachtet“ für das Anschauen. Die Welt lehrt an drei Stellen ausdrücklich, dass „beobachten“ hier „messen“ heißt. Ausgerechnet in einer Zuordnungsfrage „gesehen oder gemessen?“ legt das Wort die falsche Antwort nahe. |
| **Ort** | `public/js/w6/detektiv.js:54` |
| **Zitat** | „Ein Teleskop beobachtet ein Raumschiff, das direkt auf die Erde zufliegt.“ |
| **Warum falsch** | `w6.js:11` (Warnung der Welt): „Achtung: ‚beobachten‘ heißt hier ‚messen‘“. `errors.js:80` (richtige Antwort): „In der Physik heißt beobachten: messen.“ `spick.js:56`: „‚Beobachten‘ = anschauen ✗ → in der Physik: messen ✓“. Die richtige Antwort im Fall ist aber „Gesehen: …“. Die Welt widerspricht sich, und wer die Regel gelernt hat, wird in die Irre geführt. |
| **Beleg** | `grep -n beobachtet public/js/w6/*.js` → einzige Fundstelle außerhalb von errors.js ist detektiv.js:54. |
| **Korrektur (wörtlich)** | `const text = \`Ein Teleskop nimmt Bilder von einem Raumschiff auf, das direkt auf die Erde zufliegt. Die Entfernungen sind bekannt. Aus den Bildern ergibt sich: Das Schiff kommt scheinbar mit $v_{schein} = ${tx(c.vs)}\\,c$ näher.\`;` |
| **Status** | offen |

---

## w6-03 · Text (Klang) · Stimmungsklang „w6Shutter“ ist im Modus nicht so beschriftet

| Feld | Inhalt |
|---|---|
| **Befund** | Der Auslöser-Klang bildet keine Größe ab: Er spielt beim Klick auf „Lichtpunkt festhalten“, nicht zu einem physikalischen Zeitpunkt, und hat weder Rate noch Frequenzverhältnis. Er ist also reine Stimmung. Laut README muss das im Modus dabeistehen (Changelog 1.8.2: „Wo ein Klang nur Stimmung macht …, steht das dabei“). In der Laufzeit-Kamera steht dazu nichts. Außerdem ist er als `cls: 'phys'` angemeldet. Diese Klasse ist laut `core.js:722` für „Physik-Klänge … Tonhöhe und Zeitpunkt exakt“ gedacht. |
| **Ort** | `public/js/w6/w6.js:48-50` (Anmeldung), `public/js/w6/kamera.js:149` (Aufruf); Beschriftung fehlt z. B. bei `public/js/w6/kamera.js:191` |
| **Zitat** | w6.js:48: „/* Klang: Kamera-Auslöser (Atmosphäre), wenn ein Bildpunkt aus ankommendem Licht entsteht */“ · w6.js:50: „Sound.register('w6Shutter', …, { cls: 'phys' });“ · kamera.js:149: „Sound.play('w6Shutter'); // Bildpunkt aus ankommendem Licht entsteht“ |
| **Warum falsch** | README, Abschnitt „Ton, Haptik, Effekte“: „Ein Klang, der nur Stimmung macht und keine Physik zeigt, wird im Modus so beschriftet.“ Der Hinweis steht nur im Code-Kommentar. |
| **Beleg** | `grep -n -i "klang\|auslöser\|klick\|\bton\b\|hörst\|geräusch" public/js/w6/*.js` → nur `w6.js:48` (Kommentar), kein Text im Spiel. Sonst nutzt Welt 6 nur `Sound.play('click')`, also gibt es keinen Klang, der eine Größe abbildet und nachzurechnen wäre. |
| **Korrektur (wörtlich)** | kamera.js:191 → `card.add(K.hintLine('Der gelbe Kreis zeigt, wie weit das Licht bis zum Foto gekommen ist. Er muss **genau durch die Kamera** gehen. (Das Auslöser-Klicken beim Festhalten ist nur Stimmung, es zeigt keine Physik.)'));` · optional w6.js:50: `{ cls: 'fb' }` statt `{ cls: 'phys' }` (Pegel/Klasse ist Kern-Sache, Entscheidung beim Lead). |
| **Status** | offen |

---

## w6-04 · Physik/Text · **unsicher** · „Auf dem Foto gebogen“ widerspricht dem eigenen Hinweis zu Bild und Tiefe

| Feld | Inhalt |
|---|---|
| **Befund** | Die Welt sagt an vielen Stellen, das **Foto** einer Kamera genau auf der Flugbahn zeige den Stab gebogen. Das Stab-Labor stellt selbst richtig, dass ein einzelnes Foto von dort die Biegung **nicht** zeigt, weil sie in der Tiefe liegt. Im Spiel heißt „Foto“ in Wahrheit die Draufsicht auf die Aussendeorte. Das wird nirgends ausdrücklich gesagt. |
| **Ort** | `public/js/w6/detektiv.js:15`, `public/js/w6/herleitung.js:37`, `public/js/w6/comic.js:193`; Gegenstelle `public/js/w6/stab.js:259` |
| **Zitat** | detektiv.js:15: „Auf dem Foto wirkt der Stab nach hinten gebogen.“ · herleitung.js:37: „Auf dem Foto erscheinen die Enden darum nach [0] gebogen“ · stab.js:259: „Genau entlang der Flugbahn fotografiert, liegt die Biegung in der **Tiefe** (Entfernung), die ein einzelnes Foto nicht zeigt.“ |
| **Warum (vermutlich) falsch** | Die Stabmitte fliegt genau auf die Kamera zu, also liegen Stab, Flugrichtung und Kamera in einer Ebene. Eine Lochkamera bildet eine Ebene durch ihr Projektionszentrum als Gerade ab. Das flache Foto zeigt deshalb ein gerades Stück (nur kürzer), keine Hyperbel. **Unsicher**, weil die Mitschrift („hyperbolischer Stab: sehen“) dieses Modell so nutzt. Es geht nur darum, die Begriffe in einem Satz zu klären, nicht um eine Änderung der Physik. |
| **Beleg** | Geometrie: Alle Aussendeorte $(X(y), y, 0)$ und die Kamera $(0,0,0)$ liegen in der Ebene $z = 0$, ihr Bild ist die Gerade $z' = 0$ des Fotos. `stab.js:259` sagt dasselbe. |
| **Korrektur (wörtlich)** | Nur eine Stelle, damit der Inhalt bleibt: stab.js:259 → `why('Mit „Foto“ und „gesehen“ meinen wir in dieser Welt die **Orte, aus denen das gleichzeitig ankommende Licht stammt** (die Draufsicht hier). Genau entlang der Flugbahn fotografiert, liegt die Biegung in der **Tiefe** (Entfernung), die ein einzelnes flaches Foto nicht zeigt. Fotografiert man etwas schräg von oben, sieht man sie auch im Bild: Die Enden liegen dann näher am Horizont als die Mitte.', 'Warum genau? (Bild und Tiefe)')` · zusätzlich detektiv.js:15 → `… $${big(c.x)}$ km entfernt. Die Lichtpunkte auf dem Foto stammen von einem nach hinten gebogenen Stab.` |
| **Status** | offen (unsicher) |

---

## Geprüft

Alle Rechnungen habe ich mit `node -e` bzw. mit einer vm-Hülle nachgeprüft (`/tmp/claude-0/s/706417623689/scratchpad/w6/harness.cjs`, `run2.cjs`). Die Hülle lädt `core.js` und `ui.js` echt, stellt das DOM nur nach und fängt jede `numq`/`mcq`/`orderq`/`gapq`/`explainq`-Definition aller Modi ab. Für die Zufallsmodi (Überlicht, Detektiv) lief sie über **1500 Seeds**. Je numq prüft sie: Antwort endlich; der Lösungsweg endet beim Ergebnis (±0,6 %); `firstStep(solution)` („So fängt die Rechnung an“) verrät das Ergebnis nie; der `hint` enthält das Ergebnis nicht; kein `check` greift auf die richtige Antwort. Ergebnis: **0 Verstöße**. Die einzige Meldung ist ein Hinweis: „Zeitstrahl 4“ endet mit einer Kontrollzeile ohne Zahl, das Ergebnis steht davor. `node --test test/w6.test.mjs`: 15/15 grün.

- **physics.js:** lightTime (Wurzel aus $τ^2(1−β^2) − 2βxτ − x^2 − y^2 = 0$), seenX, seenCenter $x/(1−β)$, Hyperbel ($X_0 = x/(1−β^2)$, $a = βx/(1−β^2)$, $b = γx$, Asymptoten $±βγ$, Form der Mitschrift), emission/offset, race, $v/(1∓v/c)$, Umkehrung, seenTick $= \sqrt{(1−β)/(1+β)}$, schräger Jet $v\sin θ/(1−β\cos θ)$ mit Maximum $βγ$ bei $\cos θ = β$, Aberration $\cos θ' = (\cos θ+β)/(1+β\cos θ)$, $D = γ(1+β\cos θ) = 1/(γ(1−β\cos θ'))$, Terrell ($L/γ$, $βL$, $\arcsin β$). Wertebereiche aller Generatoren: genRace (β 0,6–0,9 ⇒ immer Überlicht, Δt ganzzahlig, alles mit ≤ 2 Nachkommastellen), genFormula, genInverse, genClock, genDetective (Jupiter 6,3–9,0·10⁸ km liegt in 5,885–9,685·10⁸ km ⇒ 35–50 min).
- **w6.js:** Intro, Warnung, 10 Modi (Bonus `stars: false`, schaltet keine Formel frei), 3 Formelheft-Einträge (Mond 1,28 s, Sonne 498,7 s = 8 min 19 s, 0,8 c ⇒ 4 c), Klang w6Shutter (→ w6-03).
- **kit.js:** rodSvg/stagesSvg/raceSvg/raceTable, DERIV_SCHEIN (6 Schritte, Tausch 1↔2 erlaubt, Algebra stimmt).
- **comic.js:** 13 Panels, 12 MCQs mit allen Warum. Geprüfte Zahlen: τ Mitte 5,0 s, Enden 5,877 s, Ort damals 5,53 Ls; Sonne 500 s bzw. 498,7 s; Mond/Sonne ≈ 390-fach; Rennen 10/12/2 J; 4 c; Uhr $\frac53·0{,}2 = \frac13$ = 4 Monate.
- **kamera.js:** 2 Pin-Aufträge (TOL 0,04 s, Feinschritt 0,05 s erreicht alle Lampen: ±1 Ls 5,24 s/5,14 Ls, ±2 Ls 5,88 s/5,53 Ls), 2 MCQs, numq $τ = 3/0{,}4 = 7{,}5$ s (Checks 3 / 5 / 1,875 s außerhalb der Toleranz).
- **stab.js:** 4 MCQs, Auftrag „doppelt so weit“ (v = 0,5 c ± 0,0101), numq Faktor 5 (τ 15 s, gesehen 15 Ls). Zahlen im Warum: √8 ≈ 2,8 s; 15,33/15 s; 3,09/1,25 s; Bild nähert sich mit 1,5 c; Biegung wächst beim Anflug für jedes β > 0 (d(Biegung)/dx = β/(1−β²)·(x/√(x²+(1−β²)y²) − 1) < 0). Werte-Tabelle und Warum-Texte.
- **ueberlicht.js:** 8 numq (Zeitstrahl 1–5, Formel, Umkehrung, Uhr im Anflug) mit allen Checks über 1500 Seeds, 2 MCQs, freies Spiel (Wegflug höchstens c/2, Überlicht ab 0,5 c), Quasar-Text (1971, 3C 279/3C 273, M87 4–6 c, Maximum γ·v).
- **herleitung.js:** Ordnung v_schein (genau 2 erlaubte Reihenfolgen, Test), Stab-Kette (eindeutig), 3 Lückentexte (γ·v = 1,33 c bei 0,8 c).
- **detektiv.js:** 6 Falltypen × (MCQ + numq), alle Lösungswege und Checks über 1500 Seeds (Foto $x/(1−β)$, Marken $L_0/γ$, Teleskop $v_s/(1+v_s)$, Uhrenkette $γΔt_0$, Jupiter $s/c$ in min, Blinken $γ(1−β)·60$ min) (→ w6-02, w6-04).
- **bullauge.js (Bonus, sichtbar markiert, nie Pflicht):** Auftrag 60° ⇒ 0,5 c; numq 32,2° (cos θ' = 1,1/1,3); Checks 98,2° / 57,8° / 46,6° außerhalb; Anteil vorne 50(1+β) %; D voraus/S/hinten = √((1+β)/(1−β)) / γ / Kehrwert; Bradley 1728 (20,5″); Terrell 0,8 L / 0,6 L / 37°; Penrose-Kugel; TU-Wien-Experiment 2025 („Licht langsamer als 2 m/s“). Laut Communications Physics 8 (2025), Hornof et al., war die virtuelle Lichtgeschwindigkeit „less than 2 m/s“, die Aussage stimmt also.
- **errors.js:** 9 Karten × (Zeile finden + MCQ). In jeder Karte ist genau eine Zeile falsch, die beiden anderen stimmen (Mond 1,28 s, Sonne 499 s nachgerechnet), jedes Warum geprüft.
- **boss.js:** 8 MC (1 P), 6 Rechnen (2 P: 3 c; 1,2·10⁶ km; 4 J; 0,667 c; 80 m; 16 J), Herleitung 6 P, 2 Erklären à 3 P ⇒ 32 P. Wiederholung 6 P = 18,75 % (w2: train/eigenzeit, w3: signal, w4: raumschiff; alle Modus-IDs gibt es). Teil A–D beschriftet. Notenschlüssel 87,5/75/62,5/50 und Sterne ≥ 90/≥ 70 sowie Teilpunkte (1/0,5/0; 2/1/0,5; 6/4/2/1) wie Welt 1/2. Lösungsweg-Anfang verrät nie das Ergebnis.
- **spick.js:** alle Aussagen und Zahlen (Tabelle 0,5→1 … 0,9→9 c, Jupiter 33–54 min, Bildmitte nähert sich mit v_schein, Enden langsamer) (→ w6-01).
- **Sprachregeln:** „um den Faktor γ“, kein „bewegter Beobachter“, „sehen“ nur für Optik bzw. bewusst als Falle (Zweistein-Zitat, Fehlerjagd), Bonus überall gekennzeichnet. Keine Abweichung außer w6-02.
- **Klänge:** Welt 6 hat nur `w6Shutter` als eigenen Klang (→ w6-03), dazu `click`. Kein Klang bildet eine Größe ab, also gibt es keine Zeitpunkte, Raten oder Frequenzverhältnisse nachzurechnen.
- Sichtprüfung mit Playwright habe ich nicht gemacht (optional). Alle Befunde stützen sich auf den Quelltext und auf Rechnungen.
