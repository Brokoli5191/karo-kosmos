# Gegenprüfung: Physik-Klänge Welt 1 und 2

Gegenprüfer (Opus) zu `docs/release-2.0/content/w1w2-klaenge.md` · 08.12.2026 · Es wurde nichts geändert, nichts committet.

## Geprüfter Stand

- **Welt-Dateien:** `public/js/w1/`, `public/js/w2/` wie in 6470599. `git diff --stat 6470599 HEAD -- public/js/w1 public/js/w2 public/js/w3` ist leer.
- **Kern, zwei Stände.** Der Lead hat den Sound-Kern während der Prüfung erweitert: erst im Arbeitsbaum, dann als **4a52cab** committet (aktueller HEAD 5135567, Sound-Teil Byte für Byte gleich dem geprüften Stand). Deshalb wurde jeder Klangbefund gegen beide Stände gerechnet:
  - **Alt:** 414e0f9, `core.js` Blob 2f645f1 (2.0-Kern vor 4a52cab, Verhalten wie 6470599). Die Drossel `GAP = .06` gilt für alle Klassen ohne `force` (Z. 855). `register` übernimmt `vary` unverändert.
  - **Neu:** ab 4a52cab, im Folgenden „Kern 4a52cab“:
    - Z. 856: `def.cls !== 'phys' && …`, also keine Drossel für Physik-Klänge.
    - Z. 915: `if (cls === 'phys') { tonal = false; variants = 0; vary = false; }`.
    - Z. 919: neu `Sound.cancel(name)`.
    - `test/sound.test.mjs` hat zwei neue Tests dazu.
- **Tests:** `node --test test/w1.test.mjs test/w2.test.mjs test/w3.test.mjs test/sound.test.mjs` mit Kern 4a52cab: 54/54 grün. `node --test` im Repo (HEAD 5135567): 227/227 grün.

**Methode:** eigene Prüfumgebung, unabhängig vom Erstprüfer gebaut.
- Die echte Engine (`core.js` alt 414e0f9 bzw. Kern 4a52cab) und die `Sound.register`-Blöcke aus `w1.js`, `w2.js` und `w3.js` laufen in einer Node-VM.
- Eine Audio-Attrappe protokolliert pro Stimme Startzeit, Panorama, erste Oszillator- und Filterfrequenz sowie den Abbruch (`setTargetAtTime`).
- Die Kopplung an die Simulation ist mit den Originalzeilen der Modi nachgebaut: Boot-Rennen Z. 303–306, 389–394, 408; Lichtuhr Z. 88–92, 194–216; Labor Z. 343–349. Gerechnet wird bei 60 Bildern/s.
- Physik mit `node -e` nachgerechnet.

## Übersicht

| ID | Kurz | Status | Korrektur in der Welt nötig? |
|---|---|---|---|
| w12-01 | Zweite Ankunftsglocke fällt bei kleinem Zeitabstand weg | **bestätigt** (alter Kern) | nein, seit Kern 4a52cab behoben; ohne ihn `force: true` |
| w12-02 | Lichtuhr, Sicht RS1: Panorama vertauscht | **bestätigt** | ja |
| w12-03 | `w1Splash` mit Zufallsverstimmung | **teilweise** | nein (der Kern erzwingt `vary: false`) |
| w12-04 | Sprung > 4 Streifen gibt nur 4 Ticks | **bestätigt** | ja |
| w12-05 | Tick beim Quellenwechsel ohne Spiegelbewegung | **bestätigt** | ja |
| w12-06 | Alt-Tick nach dem Zurücksetzen der Lichtuhr | **teilweise** | optional (Feinschliff, keine Inhaltskorrektur) |

Ergebnis: 4 bestätigt · 0 widerlegt · 2 teilweise.

---

### w12-01 · Ankunftsglocke des Längs-Boots fehlt bei v = 0 und kleinem v
- **Befund:** Die Drossel verwirft die zweite `w1Arrive`-Glocke, wenn beide Boote weniger als 60 ms nacheinander ankommen. In Mission 1 (v = 0, Antwort „Gleichzeitig“) hört man deshalb nur die Glocke des Quer-Boots.
- **Ort:** `public/js/w1/boot.js:393` (Aufruf ohne `force`), Ursache `public/js/core.js:855` (alt, 414e0f9)
- **Beleg (eigene Simulation, Originalzeilen, 60 Bilder/s):**
  - **Alt (414e0f9):**
    - c = 5, v = 0: `q gespielt @13,605 · l VERWORFEN`
    - v = 0,5: `l VERWORFEN`
    - v = 1,5 mit ×4: `l VERWORFEN`
    - v = 0,9 / 1 / 3 / 4,5: beide gespielt
    - Über alle Reglerstellungen (c = 1…10 in 0,5-Schritten, v = 0…c in 0,05-Schritten, 2090 Fälle): **385/2090** ohne Längs-Glocke bei ×1 (bis v/c = 0,189), **725/2090** bei ×4 (bis v/c = 0,365).
    - Analytisch: Der reale Abstand ist 3,6 s·(γ − 1)/Tempo, weil tl/tq = γ. Unter 60 ms liegt er für γ < 1,0167 (v/c < 0,180) bzw. bei ×4 für γ < 1,0667 (v/c < 0,348). Die Bild-Quantisierung erklärt den kleinen Überhang.
    - Mit `force: true` werden in allen Fällen beide gespielt.
  - **Kern 4a52cab** (Z. 856): 0/2090 Verluste bei ×1 und ×4, auch ohne Änderung in `boot.js`.
  - **Widerlegungsversuch gescheitert:** Bei v = 0 ist `tq === tl` gleitkommaexakt (200/5 = 40 = 100/5 + 100/5). Beide Glocken fallen damit ins selbe Bild. Die fehlende Glocke ist ein Ereignis (Ankunft Längs-Boot), das nicht hörbar wird. Das widerspricht dem Kommentar Z. 391 („genau im Moment der Simulation“).
- **Status:** bestätigt für 6470599 und 414e0f9. Seit Kern 4a52cab behoben, ohne Änderung in Welt 1.
- **Korrektur-Vorschlag:** Der Kern-Stand `core.js:856` (Physik-Klänge ohne Drossel) ist mit 4a52cab committet. Damit ist in Welt 1 nichts zu ändern. Nur falls der Kern das wieder zurücknimmt, in `boot.js:393`:
  `Sound.play('w1Arrive', { pan, pitch: id === 'q' ? 1 : 1.122 })` → `Sound.play('w1Arrive', { pan, pitch: id === 'q' ? 1 : 1.122, force: true })`.
  Der Ganzton-Abstand (1,122) beim Gleichstand ist reine Klanggestaltung und keine Physik, darum kein Teil der Korrektur.
- **Changelog-Satz:** „Boot-Rennen: Kommen beide Boote gleichzeitig oder fast gleichzeitig an, klingen jetzt beide Ankunftsglocken. Vorher fehlte die zweite, als wäre das Längs-Boot nie angekommen.“

### w12-02 · Lichtuhr, Sicht RS1: Die langsamen Ticks kommen von der Seite der ruhenden Uhr
- **Befund:** Das Panorama hängt an „bewegt/ruhend“ statt an der gezeichneten Seite. In der Sicht RS1 kommt der Ton der links gezeichneten, bewegten Uhr A von rechts.
- **Ort:** `public/js/w2/lightclock.js:203` (Kommentar `:192`). Zeichnung `:228`/`:229`, `panelRect` (`:94–98`) legt die Felder immer nebeneinander, A links, B rechts.
- **Beleg (eigene Simulation, 40 s, v = 0,6 c):**
  ```
  Sicht rs2: Ton links  = Uhr A, 160 Ticks, Periode 0,2500 s | links gezeichnet: Uhr A (ruht)   ✓
  Sicht rs2: Ton rechts = Uhr B, 128 Ticks, Periode 0,3125 s | rechts gezeichnet: Uhr B (bewegt) ✓
  Sicht rs1: Ton links  = Uhr B, 160 Ticks, Periode 0,2500 s | links gezeichnet: Uhr A (bewegt) ✗
  Sicht rs1: Ton rechts = Uhr A, 128 Ticks, Periode 0,3125 s | rechts gezeichnet: Uhr B (ruht)   ✗
  ```
  **Widerlegungsversuch gescheitert:** Die feste Zuordnung „ruhend links“ steht zwar als Absicht im Kommentar Z. 192. In Sicht RS2 fällt sie aber mit der Zeichnung zusammen, man lernt also „linker Ton = linke Uhr“. In RS1 sagt das Gehör dann das Gegenteil der Aussage dieser Sicht. Dazu kommt Auftrag §4: „Das Panorama folgt der Bildschirmposition“.
- **Status:** bestätigt
- **Korrektur-Vorschlag:** `lightclock.js:203`: `pan: moving ? .7 : -.7` → `pan: c === 'A' ? -.7 : .7`. Kommentar Z. 192: „ruhende Uhr links, bewegte rechts im Stereobild“ → „jede Uhr auf ihrer Bildschirmseite (A links, B rechts)“. `el` ist hier keine Lösung, weil beide Uhren auf einer Canvas liegen.
- **Changelog-Satz:** „Lichtuhr: Jeder Tick kommt jetzt von der Seite, auf der seine Uhr steht. In der Sicht RS1 klang die langsam tickende Uhr vorher von der falschen Seite.“

### w12-03 · `w1Splash` ist ein Physik-Klang, hat aber Zufallsvariation
- **Befund:** `w1Splash` ist mit `cls: 'phys'` registriert, aber ohne `vary: false`. Die Engine verstimmt den Klang deshalb zufällig um ±3 %.
- **Ort:** `public/js/w1/w1.js:100`
- **Beleg:**
  - **Alt (414e0f9):** Startfrequenz des ersten Tiefpasses (Soll 1400 Hz) bei acht Aufrufen: `1412,6 · 1361,8 · 1366,4 · 1364,1 · 1398,4 · 1396,2 · 1411,6 · 1430,5 Hz`, `REG.w1Splash.vary = true`.
  - **Kern 4a52cab:** achtmal `1400,0 Hz`, `vary = false`, erzwungen durch `core.js:915`. Dasselbe gilt für `w3Flash`.
- **Widerlegt ist der physikalische Teil:**
  - Der Klang trägt nur den Zeitpunkt t = 0 (`boot.js:307`, in `startRace` bei `race.t = 0`), und der ist exakt. `vary` wirkt nur auf die Tonhöhe.
  - Die Filterlage eines Rauschstoßes bildet keine Größe ab, es wird kein Zeitpunkt, keine Rate und kein Frequenzverhältnis verfälscht.
  - Der Klang ist auch kein „reiner Stimmungsklang“ (er markiert den Start), die Beschriftungsregel greift also nicht.
  - Bestätigt bleibt nur der Verstoß gegen die Kern-Konvention „phys: keine Zufallsvariation“ (`core.js:731`). Der Inhaltsprüfer von Welt 3 wertet den gleichen Fall `w3Flash` ebenso nur als Konsistenzhinweis.
- **Status:** teilweise (Konventionsverstoß bestätigt, Physikfehler widerlegt; seit Kern 4a52cab erledigt)
- **Korrektur-Vorschlag:** Keine Welt-Änderung nötig, `core.js:915` ist mit 4a52cab committet. Ohne diesen Kern-Stand: `w1.js:100` `{ cls: 'phys' }` → `{ cls: 'phys', vary: false }`. Den Test deckt der neue Test in `test/sound.test.mjs` ab („Physik-Klänge ohne … Varianten“).
- **Changelog-Satz:** kein Eintrag unter Inhaltskorrekturen (kein Inhalt betroffen). Höchstens unter Sound: „Physik-Klänge klingen jetzt immer exakt gleich, ohne Zufallsvariation.“

### w12-04 · Streifen-Ticks: Bei Sprüngen über 4 Streifen stimmt die Zahl nicht
- **Befund:** `Math.min(4, …)` kappt die Ticks. Springt N = 2Δx/λ um 5 oder 6 Streifen, hört man nur 4.
- **Ort:** `public/js/w1/labor.js:349` (Kommentar `:347`). Auslöser: „Zurück auf 0“ (`:335`), Pos1/Ende und ein Tipp auf die Schiene. `slider()` ist ein natives `input type=range` (`ui.js:386`).
- **Beleg (eigene Simulation mit Originalzeile und Engine, beide Kern-Stände gleich, weil `force: true` schon gesetzt ist):**
  ```
  λ=550: N(1650 nm)=6,000 → Soll 6 | langsam 0→1650: 6 | Sprung 1650→0: 4 (ohne Kappung: 6)
  λ=633: N(1650 nm)=5,213 → Soll 5 | langsam 0→1650: 5 | Sprung 1650→0: 4 (ohne Kappung: 5)
  „Zurück auf 0“ verliert Ticks ab Δx ≥ 1375 nm (550 nm) bzw. ≥ 1585 nm (633 nm)
  ohne Kappung, mit Knopf-Klick im selben Bild: 6 Ticks, 0 durch MAX_VOICES = 6 abgewürgt
  ```
  **Widerlegungsversuch:** Die Kappung ist laut Kommentar Absicht, und bei einem Sprung „wandert“ sichtbar nichts. Das trägt nicht: Derselbe Kommentar legt die Bedeutung „ein Tick = ein Streifen, mitzählbar“ fest. Mehr als 6 Streifen gibt es im Reglerbereich nicht, die Kappung spart also höchstens 2 Ticks (140 ms) und verfälscht dafür die Zahl.
- **Status:** bestätigt (geringe Tragweite: Keine Aufgabe verlangt das Zählen eines Sprungs.)
- **Korrektur-Vorschlag (minimal):** `labor.js:349`: `const k = Math.min(4, Math.abs(f - lastF));` → `const k = Math.abs(f - lastF);`. Kommentar `:347`: „; große Sprünge höchstens 4 Ticks“ → „; auch bei Sprüngen (höchstens 6 im Reglerbereich)“. Eine Warteschlange ist nicht nötig, die 6 Stimmen passen (siehe Beleg).
- **Changelog-Satz:** „Interferometer: Springt der Spiegel um mehrere Streifen (z. B. ‚Zurück auf 0‘), hört man jetzt genau so viele Ticks, wie Streifen durchgewandert sind. Vorher waren es höchstens 4.“

### w12-05 · Streifen-Tick beim Wechsel der Lichtquelle, obwohl kein Streifen wandert
- **Befund:** Beim Wechsel zwischen Lampe und Laser ändert sich `floor(2Δx/λ)` oft, und es ertönt ein Streifen-Tick, obwohl der Spiegel steht.
- **Ort:** `public/js/w1/labor.js:328` (Chip-Handler), zusammen mit `:349`
- **Beleg:** Bei Δx = 275 nm ist N(550) = 1,000 und N(633) = 0,869, `floor` springt von 1 auf 0, das gibt 1 Tick. Im 5-nm-Raster passiert das bei **128/331** Reglerstellungen. **Widerlegungsversuch gescheitert:** Beim Wechsel verschiebt sich das Muster an der Marke um höchstens ΔN = 2·1650·(1/550 − 1/633) = 0,787 Streifen. Es wandert also nie ein ganzer Streifen durch, trotzdem kommt der Tick „ein Streifen ist durch“.
- **Status:** bestätigt
- **Korrektur-Vorschlag:** `labor.js:328`: `b.addEventListener('click', () => { lam = l; …` → `b.addEventListener('click', () => { lam = l; lastF = Math.floor(N()); …`. `lastF` (`:344`) und `N` (`:343`) liegen im selben Funktionsrumpf `partB` und sind beim ersten Klick längst initialisiert, es gibt also kein TDZ-Problem.
- **Changelog-Satz:** „Interferometer: Der Wechsel zwischen Lampe und Laser löst keinen Streifen-Tick mehr aus. Es wandert dabei ja kein Streifen durch.“

### w12-06 · Lichtuhr: Nach dem Zurücksetzen klingt oft noch ein alter Tick nach
- **Befund:** `resetTime()` setzt nur T = 0. Bis zu 0,1 s im Voraus geplante Ticks der alten Zeitachse klingen danach noch.
- **Ort:** `public/js/w2/lightclock.js:91`, Vorausplanung `:199–205`
- **Beleg (eigene Simulation, 600 zufällige Reset-Zeitpunkte, 60 Bilder/s):**
  - Ohne Abbruch: v = 0,6 c **328/600** Resets mit Alt-Tick danach (277 davon > 20 ms, spätester 88 ms); v = 0,3 c 390/600 (326 > 20 ms, spätester 88 ms). Der Erstprüfer nennt 105 ms, Unterschied durch die Bildrate.
  - Mit `Sound.cancel('w2Tick')` (Kern 4a52cab) in `resetTime`: in 300 Läufen bricht `cancel` jede noch nicht begonnene Tick-Stimme vor ihrem Start ab (300/300). Danach ist kein Alt-Tick mehr hörbar.
- **Widerlegt ist der Teil „Größe falsch abgebildet“:**
  - Periode und Verhältnis γ auf der neuen Zeitachse bleiben exakt.
  - Der Alt-Tick liegt höchstens etwa 0,1 s hinter der eigenen Bedienung, also im Klick- bzw. Ziehgeräusch.
  - Auch das Bild markiert im selben Moment beide Uhren: `lightclock.js:209–215` löst einen Tick-Blitz aus, weil der Zähler auf 0 springt, in **600/600** Resets.
  - Ton und Bild zeigen beim Zurücksetzen also dieselbe Art von Artefakt. Eine Physik-Aussage verfälscht der Alt-Tick nicht.
- **Status:** teilweise (Effekt bestätigt, als Physikfehler widerlegt)
- **Korrektur-Vorschlag (Feinschliff, keine Inhaltskorrektur, `Sound.cancel` gibt es seit 4a52cab):** `lightclock.js:91`: `const resetTime = () => { T = 0; };` → `const resetTime = () => { T = 0; Sound.cancel('w2Tick'); };`. Den Ersatz des Erstprüfers (Vorlauf auf 0,7 ns ≈ 35 ms kürzen) **nicht** übernehmen: Bei Rucklern kämen Ticks zu spät, das verschlechtert genau die Raten-Genauigkeit.
- **Changelog-Satz:** kein Eintrag unter Inhaltskorrekturen. Unter Sound: „Lichtuhr: Nach dem Zurücksetzen klingt kein Tick der alten Einstellung mehr nach.“

---

## Zu den Anforderungen an den Lead im Erstbericht
Alle drei sind mit 4a52cab committet:
1. **Drossel nicht für `phys`:** umgesetzt (`core.js:856`) und getestet (`test/sound.test.mjs`, neuer Test „zwei gleichzeitige Ankünfte“). Damit erledigt sich w12-01 ohne Welt-Änderung.
2. **Abbrechbare geplante Klänge:** umgesetzt als `Sound.cancel(name)` (`core.js:919`), Grundlage für w12-06.
3. **`phys` nie tonal, nie Varianten, nie Zufall:** umgesetzt durch Zwang in `register` (`core.js:915`) und getestet. Damit erledigen sich w12-03 und `w3Flash`. Offen bleibt: Ein `phys`-Klang mit `el` bekäme ein automatisches Panorama. Für die Lichtuhr ist das unkritisch, solange `pan` ausdrücklich gesetzt ist (w12-02).

## Hinweis zur Umsetzung (kein Befund)
Sollte der Kern-Stand Z. 856/915 (4a52cab) wieder zurückgenommen werden, gelten für w12-01 und w12-03 die Ersatz-Korrekturen in der Welt.
