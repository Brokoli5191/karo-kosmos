# Welt 3 – Inhaltsprüfung (Phase 1)

Prüfer: Opus-Inhaltsprüfer Welt 3 · Stand: `6470599` (Checkout `/home/user/kk-base`, nur gelesen) · Datum: 08.12.2026

Geprüft wurden Physik, Lehrtexte, Antwortschlüssel, Zahlen, Lösungswege, Zufallsaufgaben, Formelheft, Schularbeit und Physik-Klänge. Gemeldet werden nur echte Fehler. Grenzfälle sind als „unsicher“ markiert.

## Übersicht

| ID | Art | Ort | Kurz | Status |
|---|---|---|---|---|
| w3-01 | Physikfehler | `public/js/w3/boss.js:41` | Fragestamm behauptet, Licht aus der Mitte erreiche in jedem IS beide Uhren gleichzeitig | offen |
| w3-02 | Physikfehler (Warum-Text) | `public/js/w3/lamp.js:60` | vordere Uhr läuft „bis zum Eintreffen genau 200 ns weiter“, richtig sind 266,7 ns | offen |
| w3-03 | Text (Lösungsweg) | `public/js/w3/length.js:52` | Hinweis „So fängt die Rechnung an“ zeigt nur einen Satzrest | offen |
| w3-04 | Sprachregel (Lösungsweg-Format) | `public/js/w3/boss.js:76`, `:86` | Lösungswege nicht als „Größe = Ansatz = Ergebnis“ | offen |
| w3-05 | Text (Grammatik) | `public/js/w3/w3.js:39`, `public/js/w3/spick.js:59` | „Reihenfolge kann kippen nur wenn“ | offen |
| w3-06 | Sprachregel (Grenzfall) | `public/js/w3/boss.js:26` (unsicher: `comic.js:227`) | „Bahnsteig-Sicht“ statt Beschreibung im System | offen |

Zahl der Befunde je Art: Physikfehler 2 · falscher Schlüssel 0 · Rechenfehler 0 · Sprachregel 2 · Text 2.

---

## Befunde

### w3-01 · Physikfehler · Fragestamm widerspricht dem Kern der Welt
- **Befund:** Die Wiederholungsfrage aus Welt 1 behauptet im Stamm, ein Lichtblitz aus der Mitte erreiche **in jedem IS** beide Uhren gleichzeitig. Genau das stuft Welt 3 an anderer Stelle als falsch ein.
- **Ort:** `public/js/w3/boss.js:41` (Teil A, MC[5], `world: 'w1', mode: 'sorter'`)
- **Zitat:** „Welche Aussage sorgt dafür, dass der Lichtblitz aus der Mitte in **jedem** IS beide Uhren gleichzeitig erreicht?“
- **Warum falsch:** Licht aus der Mitte erreicht beide Uhren nur in dem IS gleichzeitig, in dem die Uhren ruhen. Für dieselben Uhren gilt das in einem anderen IS nicht. Die Uhrenkette markiert diese Aussage ausdrücklich als falsch: `clocks.js:33` „Ja: Licht aus der Mitte kommt immer gleichzeitig bei beiden an, egal in welchem System man es betrachtet.“ mit dem Warum „Nur in dem System, in dem die Mitte und die Uhren **ruhen**.“ Das Warum der richtigen Option („Darum funktioniert die Einstein-Synchronisation in jedem IS.“) stimmt, der Stamm nicht. Wer Welt 3 verstanden hat, stolpert genau in der Schularbeit über diesen Satz.
- **Beleg:** `node -e` mit `KKSim.lamp(100, .6)`: Im Bahnsteigsystem trifft das Licht aus der Zugmitte hinten nach 83,333 ns und vorne nach 333,333 ns ein, also nicht gleichzeitig. Im Zugsystem trifft es beide Enden nach 166,667 ns.
- **Korrekturvorschlag (wörtlich):**
  `q: 'Welche Aussage sorgt dafür, dass in **jedem** IS ein Lichtblitz aus der Mitte zwischen zwei Uhren, die in diesem IS ruhen, beide Uhren gleichzeitig erreicht?'`
- **Status:** offen

### w3-02 · Physikfehler (Warum-Text eines Ablenkers) · falsche Laufzeit der vorderen Zuguhr
- **Befund:** Das Warum zum Ablenker „Die vordere zeigt 250 ns mehr …“ sagt, die vordere Uhr laufe „bis zum Eintreffen genau 200 ns weiter“. Vom Blitz bis zu ihrem Eintreffen läuft sie 266,7 ns. Die 200 ns gelten nur für die Zeit zwischen den beiden Treffern.
- **Ort:** `public/js/w3/lamp.js:60`
- **Zitat:** „Die vordere Uhr startete im Bahnsteigsystem $200\,\text{ns}$ im Rückstand und läuft bis zum Eintreffen genau $200\,\text{ns}$ weiter. Beim Eintreffen zeigen beide gleich viel.“
- **Warum falsch:** Wörtlich gelesen startet die vordere Uhr beim Blitz bei −100 ns, also 200 ns hinter der hinteren mit +100 ns. Liefe sie bis zum Eintreffen 200 ns weiter, zeigte sie +100 ns und nicht 166,7 ns. Tatsächlich läuft sie bis zum Eintreffen 333,3 ns / 1,25 = 266,7 ns. Die hintere Uhr läuft bis zu ihrem Eintreffen 66,7 ns. Der Unterschied von 200 ns entsteht nur zwischen den beiden Treffern. Die richtige Option (Zeile 58) sagt es korrekt: „In den 250 ns Bahnsteigzeit zwischen den Treffern …“.
- **Beleg (node -e, `KKSim.trainClock(50, t, .6)`):** vordere Uhr bei t = 0: −100 ns · beim hinteren Treffer (83,3 ns): −33,3 ns · beim vorderen Treffer (333,3 ns): 166,7 ns. Weiterlaufen vom Blitz bis zum eigenen Eintreffen 266,667 ns, zwischen den Treffern 200 ns. Die hintere Uhr läuft vom Blitz bis zu ihrem Eintreffen 66,667 ns.
- **Korrekturvorschlag (wörtlich):**
  `why: 'Nicht $250\\,\\text{ns}$: In den $250\\,\\text{ns}$ Bahnsteigzeit zwischen den beiden Treffern läuft die vordere Uhr als bewegte Uhr nur $250/1{,}25 = 200\\,\\text{ns}$ weiter – genau so viel, wie sie im selben Bahnsteig-Moment hinter der hinteren liegt. Beim Eintreffen zeigen beide gleich viel.'`
- **Status:** offen

### w3-03 · Text (Lösungsweg) · Hinweis zeigt nur einen Satzrest
- **Befund:** Der Lösungsweg von Zuglänge Frage 5 (Version 2, Bahnhofszeit) beginnt mit Fließtext. Deshalb schneidet `firstStep` beim ersten `$…$` ab, und der Hinweis nach einem Fehlversuch lautet nur „So fängt die Rechnung an: Die vordere Uhr muss noch 200 ns“. Das ist ein Satzrest ohne „Größe = Ansatz“.
- **Ort:** `public/js/w3/length.js:52`
- **Zitat:** `solution: 'Die vordere Uhr muss noch $200\\,\\text{ns}$ (Zugzeit) laufen. Im Bahnhofssystem dauert das $γ·200\\,\\text{ns} = 1{,}25·200\\,\\text{ns} = 250\\,\\text{ns}$.'`
- **Warum falsch:** Die README verlangt: „Lösungswege als ‚Größe = Ansatz = Ergebnis‘ schreiben: Der Hinweis ‚So fängt die Rechnung an‘ zeigt ‚Größe = Ansatz‘“. Hier ist der Hinweis abgebrochen und enthält keinen Ansatz. Der Test in `test/w3.test.mjs` prüft nur, ob das Ergebnis fehlt, und schlägt deshalb nicht an.
- **Beleg:** Im VM (core.js, ui.js, w3/*.js geladen) liefert `plain(firstStep(Q.length.Q[4].solution, acc))` den Text „Die vordere Uhr muss noch 200 ns“.
- **Korrekturvorschlag (wörtlich):**
  `solution: 'Bahnhofszeit bis zum vorderen Schuss: $Δt = γ·Δt_{Zug} = 1{,}25·200\\,\\text{ns} = 250\\,\\text{ns}$. Die vordere Uhr muss noch $200\\,\\text{ns}$ Zugzeit laufen; im Bahnhofssystem geht sie um den Faktor $γ$ langsamer und braucht dafür entsprechend länger.'`
  Geprüft: `firstStep` liefert dann „Bahnhofszeit bis zum vorderen Schuss: Δt = γ·Δt_Zug“, ohne Ergebnis und gleich mit und ohne Schutz.
- **Status:** offen

### w3-04 · Sprachregel (Lösungsweg-Format) · Boss-Rechnungen ohne „Größe = Ansatz = Ergebnis“
- **Befund:** Zwei Lösungswege der Schularbeit beginnen mit einer Beschriftung statt mit einer Größe. Der Hinweis „So fängt die Rechnung an“ zeigt deshalb ein Zwischenergebnis und keinen Ansatz. Das Zwischenergebnis ist jeweils genau der Wert eines typischen Fehlers.
- **Ort:** `public/js/w3/boss.js:76` (Teil B, Rechnung 2) und `public/js/w3/boss.js:86` (Teil B, Rechnung 4)
- **Zitat:** `solution: 'Laufzeit: $\\frac{240\\,\\text{m}}{0{,}3\\,\\text{m/ns}} = 800\\,\\text{ns}$. Einschlag: …'` und `solution: 'Bahnhof: $200/1{,}25 = 160\\,\\text{m}$. Zug: $160/1{,}25 = 128\\,\\text{m}$ (…)'`
- **Warum falsch:** Das verstößt gegen die README-Regel „Größe = Ansatz = Ergebnis“. Der Hinweis lautet hier „Laufzeit: 240 m/0,3 m/ns = 800 ns“ bzw. „Bahnhof: 200/1,25 = 160 m“, beides ohne gesuchte Größe. Das Endergebnis verrät er nicht, darum nur Format.
- **Beleg:** `firstStep` im VM: „Laufzeit: (240 m)/(0,3 m/ns) = 800 ns“ und „Bahnhof: 200/1,25 = 160 m“. Zum Vergleich setzen W1/W2 die Größe vorne (z. B. `w2/boss.js:74` „$L = 100/1{,}25 = 80$ m“).
- **Korrekturvorschlag (wörtlich):**
  - `boss.js:76`: `solution: '$t_E = t_{an} − \\frac{d}{c} = 1000\\,\\text{ns} − \\frac{240\\,\\text{m}}{0{,}3\\,\\text{m/ns}} = 1000\\,\\text{ns} − 800\\,\\text{ns} = 200\\,\\text{ns}$'`
    Der Hinweis lautet dann „t_E = t_an − d/c“.
  - `boss.js:86`: `solution: '$d = \\frac{L}{γ} = \\frac{160\\,\\text{m}}{1{,}25} = 128\\,\\text{m}$, dabei ist $L = \\frac{L_0}{γ} = \\frac{200\\,\\text{m}}{1{,}25} = 160\\,\\text{m}$ der Abstand der Marken im Bahnhofssystem. Anders gerechnet: vorne $400\\,\\text{ns}$ früher markiert, die Marke wandert $72\\,\\text{m}$ zurück: $200\\,\\text{m} − 72\\,\\text{m} = 128\\,\\text{m}$.'`
    Der Hinweis lautet dann „d = L/γ“.
  Beide sind im VM geprüft: kein Ergebnis im ersten Schritt, gleich mit und ohne Schutz.
- **Status:** offen

### w3-05 · Text (Grammatik) · Formel-Titel mit falscher Wortstellung
- **Befund:** Der Titel des Formelheft-Eintrags hat eine im Deutschen falsche Wortstellung und kein Komma.
- **Ort:** `public/js/w3/w3.js:39` (Formel `w3-order`, `title`) und dieselbe Zeile im Spickzettel `public/js/w3/spick.js:59`
- **Zitat:** `title: 'Reihenfolge kann kippen nur wenn'` und `'Reihenfolge kann kippen nur wenn: $$Δx > c·Δt$$'`
- **Warum falsch:** Richtig steht „nur“ vor dem Infinitiv und vor dem Nebensatz ein Komma: „Reihenfolge kann nur kippen, wenn“.
- **Beleg:** Quelltext, siehe Zitat.
- **Korrekturvorschlag (wörtlich):** `title: 'Reihenfolge kann nur kippen, wenn'` und in `spick.js:59` `'Reihenfolge kann nur kippen, wenn: $$Δx > c·Δt$$'`. `test/w3.test.mjs` prüft diesen Titel nicht, die Tests bleiben grün.
- **Status:** offen

### w3-06 · Sprachregel (Grenzfall) · „Sicht“ statt Beschreibung im System
- **Befund:** Ein Warum-Text beschreibt den Befund im Bahnsteigsystem als „Bahnsteig-Sicht“, also mit einem Wort des Sehens. Gemeint ist eine Messung bzw. Beschreibung in einem IS.
- **Ort:** `public/js/w3/boss.js:26` (Teil A, MC[2], Warum zur Option „Beide schlugen gleichzeitig ein …“). Unsicher auch `public/js/w3/comic.js:227` („Zuerst schauen wir aus dem **Zugsystem**“).
- **Zitat:** „Das ist die Bahnsteig-Sicht. Im Zugsystem ruht der Zug und fährt nirgendwohin.“
- **Warum falsch:** Die README sagt: „Relativistische Effekte werden gemessen, nicht ‚gesehen‘“. Der Test sperrt „vom Bahnsteig aus gesehen“, und „Bahnsteig-Sicht“ meint dasselbe. Welt 3 selbst schreibt an gleicher Stelle sonst „Beschreibung“ (`signal.js:166`: „‚Entgegenfahren‘ ist die Beschreibung des Bahnsteigs.“). Bei `comic.js:227` ist es nur eine Erzählformel ohne Effekt. Deshalb ist diese Stelle unsicher.
- **Beleg:** `grep -n "Sicht\|schau" public/js/w3/*.js`. Sonst sind alle Treffer Bedienhinweise („Schau auf die Zeitstempel“) oder gehören zum Thema Sehen ≠ Stattfinden, sind also erlaubt.
- **Korrekturvorschlag (wörtlich):** `boss.js:26`: `why: 'So beschreibt es das Bahnsteigsystem. Im Zugsystem ruht der Zug und fährt nirgendwohin.'` Unsicher, `comic.js:227`: „Zuerst schauen wir aus dem **Zugsystem**:“ → „Zuerst beschreiben wir alles im **Zugsystem**:“
- **Status:** offen

---

## Geprüft

### Dateien (alle vollständig gelesen)
`public/js/w3/w3.js`, `physics.js`, `draw.js`, `comic.js`, `lamp.js`, `signal.js`, `clocks.js`, `order.js`, `length.js`, `errors.js`, `boss.js`, `spick.js` sowie `test/w3.test.mjs`. Zum Vergleich gelesen: `ui.js` (`numq`, `firstStep`, `liveMiss`, `missText`), `core.js` (`fmt*`, `loop`, `Sound`) und die Notenschlüssel in `w1/boss.js`, `w2/boss.js`.
`node --test test/w3.test.mjs`: 23/23 grün.

### Physik-Kern (`physics.js`)
- `toTrain`/`toPlatform` (Lorentz hin und zurück) sind richtig, ebenso `trainClock` mit t′ = t/γ − βx′/c (hergeleitet).
- `lamp`: L = L₀/γ, hinten (L/2)/(c+v), vorne (L/2)/(c−v), Differenz = γ·v·L₀/c² (algebraisch bestätigt), Zuguhren beim Eintreffen gleich.
- `bolts`: Zweistein-Empfang vorne (L/2)/(c+v), hinten (L/2)/(c−v), Aussendezeiten ∓βL₀/(2c).
- `lengthV1`: Δt′ = βL₀/c, Drift β²L₀, Abstand L₀/γ². `lengthV2`: Δt = γβL₀/c, Abstand γL₀.
- `classify`, `simultaneousBeta`, `runNs` sind richtig.

Nachgerechnet mit `node -e`:
- L₀ = 100 m bei 0,6c: 83,333 / 333,333 / 250 ns, Uhren beim Eintreffen 166,667 ns.
- Zweistein: Aussendung −100/+100 ns (+ 400 ns Offset = 300/500 ns), Empfang 466,7/666,7 ns.
- V1: 80 / 200 ns / 36 / 64 m. V2: 250 ns / 45 / 125 m.
- Bonus 300 m bei 0,8c: 800 ns. Die Checks 1333,3 (·γ) und 480 (/γ) treffen.
- Sonne: 8,3 min. 100 m Licht: 333,3 ns.

### Zufallsaufgaben (Wertebereiche)
- **`orderCases`:** Δx = 300·k m mit k ∈ {1…4}. Δt = ratio·k µs mit ratio ∈ {1,5; 2; 3; 4} (zeitartig), 1 (Licht) und {0,25; 0,4; 0,5; 0,6; 0,75; 0,8} (raumartig, ohne Doppel). Je Runde 1 Licht-, 4 raum- und 3 zeitartige Fälle. Alle Δt sind auf 3 Stellen exakt, β = ratio < 1, die Richtung „von A in Richtung B“ stimmt (Δt′ = γ(Δt − vΔx/c²) = 0). Die Toleranz 0,005 passt zu den exakten Brüchen. Einziger Effekt: Der Check „Das ist Δt in µs“ trifft bei k = 1 die richtige Antwort. Das ist unkritisch, weil richtige Eingaben vor den Checks angenommen werden.
- **`signalCase`:** Abstände sind Vielfache von 30 m, daher sind die Laufzeiten ganze Vielfache von 100 ns und gleitkommaexakt.
  - „flip“: Die Laufzeitdifferenz (300–500 ns) ist immer größer als der Versatz (100/200 ns). Damit wird die nähere Lampe immer zuerst gesehen, obwohl sie später geblitzt hat.
  - „seenSame“: rA = rB exakt.
  - Alle Aussendezeiten sind ≥ 0, die größte Entfernung (240 m) passt in die Skizze. Die Eingabetoleranz beträgt 1,5 ns.
- Der Test mit 1000 Seeds läuft grün.

### Antwortschlüssel (alle MCQ, jede Option und jedes Warum gelesen)
- Comic: 11 Fragen.
- Lampen-Labor: 2 Fragen.
- Uhrenkette: 4 Fragen (Warum, Vorhersage, Ablesen, Profi-Check 3).
- Sehen oder Passieren: Fazit.
- Zuglänge: Auswahl 200 ns und Fazit.
- Fehlerjagd: 10 Karten mit je 3 Zeilen (inkl. Bestätigungen) und 10 Begründungs-MCQ.
- Schularbeit: 8 MCQ.
- Reihenfolge-Richter: `judgeOpts` für alle drei Fallarten, jede Begründung mit Zahlen.

Überall gibt es genau eine richtige Option, und die Ablenker sind falsch. Abweichungen: w3-01 (Stamm) und w3-02 (Warum).

### Zahlenfragen (Lösung, Toleranz, Checks, erster Schritt)
- Lampe: 166,7 ns und 250 ns.
- Uhrenkette: 250, 200 und Bonus 800 ns.
- Zuglänge: 80 / 36 / 64 m, 250 ns, 45 / 125 m.
- Schularbeit: 375 ns (tol 3), 200 ns (tol 2), 0,75 c (tol 0,005), 128 m (tol 0,5), 36 m (tol 0,3), 40 m/s (tol 0,1).
- Richter: v/c.

Alle Antworten stimmen. Die Toleranzen vertragen Rundung, kein Check trifft die richtige Antwort und keine Check-Bereiche überlappen. Einheiten `ns` und `$c$` werden gelesen (`toUnit`, geprüft für „0,5 c“, „0,1667 µs“, „8e-7 s“). Der erste Schritt verrät nie das Ergebnis. Formfehler stehen in w3-03 und w3-04.

### Schularbeit (`boss.js`)
- Punkte: Teil A 8 × 1, B 6 × 2, C 6, D 3 × 3, zusammen 35.
- Wiederholung: 3 MCQ (w1 sorter, w2 eigenzeit, w2 train) und 2 Rechnungen (w2 eigenzeit, w1 comic) ergeben 7 von 35 P = 20 %.
- Notenschlüssel [87,5 / 75 / 62,5 / 50 / 0] und Sterne (≥ 90 → 3, ≥ 70 → 2) sind identisch mit W1/W2, ebenso die Punktvergabe bei Fehlversuchen (MC 1/0,5/0, Rechnen 2/1/0,5, Lösung gezeigt 0).
- Profi-Check-Reihenfolge ist physikalisch richtig.
- Die Erklär-Schlüssel e1–e3 sind richtig.
- Die Bonus-Formel v·L₀/c² wird nie zur Pflicht. Die Rechnung mit 375 ns geht über (L/2)/(c ± v).

### Formelheft und Spickzettel
`w3-sim`, `w3-lead` (Bonus, Beispiel 200 ns richtig), `w3-order` (Bedingung und v = c²Δt/Δx richtig, Titel siehe w3-05). Alle Spickzettel-Zeilen sind nachgerechnet, ebenso „Zuganfang zu spät, Zugende zu früh“ (V2, vorne 250 ns später).

### Sprachregeln
- „gesehen/sieht“ kommt nur im Thema Sehen ≠ Stattfinden bzw. Signal-Laufzeit vor, das ist erlaubt.
- „um den Faktor γ“ wird überall eingehalten. „bewegter Beobachter“ kommt nicht vor, die Beschreibung lautet „Beobachterin, relativ zu der sich die Uhr bewegt“.
- Grenzfall siehe w3-06.

### Physik-Klänge (`w3.js:47–48`, `lamp.js:251/266–270`, `clocks.js:217/224`)
- **`w3Ping` (Licht erreicht eine Zugwand), Klasse `phys`, `vary: false`:** Die Zeitpunkte folgen dem Zeitmaßstab der Animation, 2,6 s für tEnd. Nachgerechnet:
  - Bahnsteig, 0,6c: Ping hinten bei 0,600 s, vorne bei 2,399 s, Abstand 1,799 s.
  - Zug, 0,6c, und v = 0: ein einziger Ping in der Mitte.
  - Bahnsteig, 0,05c: Abstand 0,224 s.
  - Ein Bild rückt höchstens 7 ns Simulationszeit vor, die Pings fallen also nie fälschlich zusammen.
  - Bei reduzierter Bewegung werden die Abstände über `when` mit demselben Maßstab nachgebildet.
  - Die Drossel umgeht `force: true`. Zeitpunkte und Abstände stimmen.
- **Kein Befund, Hinweis (unsicher):** Der vordere Ping klingt um den Faktor 1,26 (große Terz, 1318,5 → 1661 Hz) höher. Diese Tonhöhe bildet keine Größe ab, sie dient nur zur Unterscheidung (zusätzlich Stereo links/rechts) und ist im Modus nicht beschriftet. Wer möchte, ergänzt im Lampen-Labor einen Satz, etwa „Ping = Licht erreicht eine Wand (vorne etwas höher, nur zur Unterscheidung)“. Sonst könnte man die Tonhöhe für eine Frequenzverschiebung halten.
- **`w3Flash` (Blitz der Lampe, t = 0):** Der Zeitpunkt stimmt. Die Klasse ist `phys`, aber `vary` steht auf dem Standardwert, daher gibt es ±3 % Zufallstonhöhe. Laut `core.js:723` sind `phys`-Klänge „exakt, keine Zufallsvariation“. Physikalisch ist das egal (Rauschstoß ohne Frequenzbedeutung), es ist aber ein Konsistenzhinweis für die Sound-Erweiterung in Phase 3/4.
- **Uhrenkette:** Der UI-Klick beim Stellen von H und V liegt zeitrichtig: im Zugsystem ein Klick, im Bahnsteigsystem zwei im Animationsabstand. Bei reduzierter Bewegung erklingt im Bahnsteigsystem nur ein Klick. Das ist eine Kleinigkeit ohne Physikanspruch (UI-Klasse) und kein Befund.
- Reine Stimmungsklänge gibt es in Welt 3 nicht.

### Nicht durchgeführt
Die Sichtprüfung mit Playwright auf Port 8800 (optional) entfiel. Alle Befunde sind aus dem Quelltext und aus Rechnungen belegt.

### Anforderungen an den Lead
Keine. Alle Korrekturen liegen in `public/js/w3/` (Welt-Agent w3).
