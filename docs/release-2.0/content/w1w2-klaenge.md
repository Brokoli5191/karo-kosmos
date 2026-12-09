# Physik zum Hören: Klänge in Welt 1 und 2

Prüfung nach Auftrag Abschnitt 4 („Physik zum Hören“). Stand 6470599, gelesen in `public/js/w1/*.js`, `public/js/w2/*.js` und im Sound-Teil von `public/js/core.js` (Z. 718–970). Es wurde nichts geändert.

**Methode:** Alle Zahlen wurden mit `node -e` nachgerechnet. Das Verhalten der Klänge wurde mit der echten Sound-Engine geprüft: core.js Z. 725–970 und die `Sound.register`-Blöcke aus `w1.js` und `w2.js` liefen in Node gegen eine Web-Audio-Attrappe, die Startzeit und Frequenz jedes Oszillators und jedes Filters mitschreibt. Die Kopplung an die Simulation (Boot-Rennen, Lichtuhr, Streifenzähler) lief mit den Original-Codezeilen aus den Modi, nachgebaut bei 60 Bildern/s.

## Befunde

### w12-01 · Ankunftsglocke des Längs-Boots fehlt bei v = 0 und kleinem v
- **Befund:** Kommen die Boote weniger als 60 ms nacheinander an, verwirft die Drossel der Engine die zweite `w1Arrive`-Glocke. Bei Gleichstand (Mission 1, v = 0) hört man deshalb nur die Glocke des Quer-Boots von links.
- **Ort:** `public/js/w1/boot.js:393` (Ursache in `public/js/core.js:826`)
- **Zitat:** `Sound.play('w1Arrive', { pan, pitch: id === 'q' ? 1 : 1.122 })` ohne `force`. In core.js: `if (lastAt[name] != null && Math.abs(t0 - lastAt[name]) < GAP && !o.force) return false;` mit `GAP = .06`.
- **Warum falsch:** Die Glocken bilden die Ankunftszeiten ab (Kommentar Z. 391: „genau im Moment der Simulation“). Bei v = 0 kommen beide Boote gleichzeitig an, zu hören ist aber nur die linke Glocke (Quer, Grundton). Das klingt nach „nur das Quer-Boot ist angekommen“. Mission 1 fragt aber genau nach „Gleichzeitig“. Für kleine v fehlt die zweite Glocke ebenso, also das Signal, dass das Längs-Boot später ankommt.
- **Beleg:**
  ```
  node -e 'const c=5; for (const [v,s] of [[0,1],[.5,1],[.9,1],[1.5,4],[3,1]]) { const tq=200/Math.sqrt(c*c-v*v), tl=100/(c+v)+100/(c-v), k=3.6/tq; console.log(v, s, ((tl-tq)*k/s*1000).toFixed(0)+" ms") } …'
  v=0 ×1: Abstand 0 ms · v=0,5 ×1: 18 ms · v=0,9 ×1: 60 ms · v=1,5 ×4: 43 ms · v=3 ×1: 900 ms
  ×1: Abstand < 60 ms für γ < 1,0167 ⇔ v/c < 0,180;  ×4 (Vorspulen): γ < 1,0667 ⇔ v/c < 0,348
  ```
  Mit der echten Engine und der Rennschleife aus Z. 387–394: `c=5 v=0 → gehört: q` · `v=0,5 → q` · `v=1,5 ×4 → q` · `v=3 → q+l` · `v=4,5 → q+l`. Zwei Aufrufe im selben Bild ergeben `quer gespielt = true | längs gespielt = false`, mit `force: true` werden beide gespielt.
- **Korrektur:** In `boot.js:393` `force: true` ergänzen, wie es `w1Fringe`, `w2Tick` und `w2Geiger` schon haben. Hinweis zum Klang: Danach erklingen bei v = 0 beide Glocken gleichzeitig, G5 und ≈ A5 (Faktor 1,122 = Ganzton). Soll der Gleichstand nicht als Sekunde reiben, für das Längs-Boot einen konsonanten Faktor nehmen, z. B. 1,26 (große Terz) oder 1,5 (Quint). Das ist reine Klanggestaltung, die Physik ändert sich dadurch nicht. Grundsätzlicher wäre es, wenn die Klasse `phys` in core.js gar nicht gedrosselt würde (siehe Anforderungen an den Lead).
- **Status:** offen

### w12-02 · Lichtuhr, Sicht RS1: Die langsamen Ticks kommen von der Seite der ruhenden Uhr
- **Befund:** Das Stereobild der Ticks hängt an „bewegt/ruhend“ und nicht an der Seite, auf der die Uhr gezeichnet ist. In der Sicht RS1 hört man die langsam tickende Uhr A rechts, obwohl sie links steht. Rechts steht die ruhende Uhr B.
- **Ort:** `public/js/w2/lightclock.js:203` (Zeichnung: `:228`, `:229`)
- **Zitat:** `Sound.play('w2Tick', { …, pan: moving ? .7 : -.7, … })` dagegen `drawClockPanel(L.x, …, 'Uhr A · RS2', moving === 'A', …)` und `drawClockPanel(R.x, …, 'Uhr B · RS1', moving === 'B', …)`. Uhr A steht immer links, Uhr B immer rechts.
- **Warum falsch:** Man ordnet einen Klang der Uhr zu, die auf seiner Seite steht. In der Sicht RS1 sagt das Gehör deshalb „die ruhende Uhr B tickt langsamer“, also genau das Gegenteil der Aussage dieser Sicht (die **jeweils bewegte** Uhr tickt langsamer). Auftrag Abschnitt 4 verlangt außerdem: „Das Panorama folgt der Bildschirmposition“.
- **Beleg:** Echter Code Z. 194–207 mit Engine-Attrappe, 40 s bei v = 0,6 c:
  `Sicht rs2: links 160 Ticks, Periode 0,2500 s | rechts 128 Ticks, Periode 0,3125 s` passt (A ruht, links).
  `Sicht rs1: links 160 Ticks, Periode 0,2500 s | rechts 128 Ticks, Periode 0,3125 s` passt nicht: Links tickt schnell, gezeichnet ist dort aber die bewegte Uhr A.
- **Korrektur:** `pan: c === 'A' ? -.7 : .7`. Den Kommentar in Z. 192 („ruhende Uhr links, bewegte rechts“) entsprechend anpassen. Mit dem 2.0-Parameter `el` lässt sich das nicht lösen: Beide Uhren liegen auf derselben Canvas und kämen dann aus der Mitte. Das `pan` muss also ausdrücklich gesetzt bleiben.
- **Status:** offen

### w12-03 · `w1Splash` ist ein Physik-Klang, hat aber Zufallsvariation
- **Befund:** Das Startsignal des Boot-Rennens ist mit `cls: 'phys'` registriert, aber ohne `vary: false`. Die Engine verstimmt es deshalb bei jedem Start zufällig um bis zu ±3 %.
- **Ort:** `public/js/w1/w1.js:100`
- **Zitat:** `Sound.register('w1Splash', K => { … }, { cls: 'phys' });`
- **Warum falsch:** core.js Z. 723 (ebenso API.md §8) legt fest: „phys (… Tonhöhe und Zeitpunkt exakt, keine Zufallsvariation)“. Der Klang markiert den gemeinsamen Start t = 0, auf den sich die Ankunftsglocken beziehen (Verhältnis der Ankunftszeiten = γ), er zeigt also Physik. Als reiner Stimmungsklang ist er im Modus auch nirgends beschriftet. Eine Suche nach „Stimmung/Plätschern/Klang“ in `w1/boot.js` findet nichts. Damit verletzt er die Regel in beiden Lesarten.
- **Beleg:** Echte Engine, sechsmal `Sound.play('w1Splash')`, Startfrequenz des ersten Tiefpasses (Soll fest 1400 Hz): `1433,8 · 1370,8 · 1440,8 · 1394,3 · 1426,7 · 1428,8 Hz`. `test/sound.test.mjs:70` prüft `vary === false` nur für andere Namen, `w1Splash` fehlt dort.
- **Korrektur:** `{ cls: 'phys', vary: false }`. Bonus: Test in `test/w1*.test.mjs`, der `REG.w1Splash.vary === false` prüft.
- **Status:** offen

### w12-04 · Streifen-Ticks: Bei Sprüngen über 4 Streifen stimmt die Zahl nicht
- **Befund:** Springt die Spiegelstellung um mehr als 4 Streifen, etwa mit „Zurück auf 0“ oder per Tipp auf die Reglerschiene, hört man nur 4 Ticks.
- **Ort:** `public/js/w1/labor.js:349` (Auslöser z. B. `:335` „Zurück auf 0“)
- **Zitat:** `const k = Math.min(4, Math.abs(f - lastF)); for (let i = 0; i < k; i++) Sound.play('w1Fringe', …)`
- **Warum falsch:** Laut Kommentar Z. 347 ist jeder Tick ein durchgewanderter Streifen („mitzählbar“). Wer die Ticks mitzählt, kommt auf eine falsche Streifenzahl. Bei langsamem Verschieben stimmt alles. Ein Tick bei jedem ganzzahligen N = 2Δx/λ ist richtig (Δx = λ/2 je Streifen), siehe Tabelle unten.
- **Beleg:**
  ```
  λ=550 nm: Streifen bei 1650 nm: 6,000 → Soll 6 Ticks, Sprung auf 0 liefert min(4, 6) = 4
  λ=633 nm: Streifen bei 1650 nm: 5,213 → Soll 5 Ticks, Sprung auf 0 liefert min(4, 5) = 4
  ```
  Mit Original-Zeile 349 und Engine: `550 nm: 0 → 1650 nm langsam: 6 Ticks (Soll 6); Sprung „Zurück auf 0“: 4 Ticks (Soll 6)` · `633 nm: langsam 5, Sprung zurück 4 (Soll 5)`.
- **Korrektur:** Die Kappung weglassen. Mehr als 6 Streifen pro Sprung gibt es wegen des Reglerbereichs ohnehin nicht. Am robustesten ist eine Warteschlange statt sechs gleichzeitig eingeplanter Stimmen (`MAX_VOICES = 6` in core.js): `pend += Math.abs(f - lastF)`, und im Loop alle 70 ms einen `w1Fringe` spielen, solange `pend > 0` ist.
- **Status:** offen

### w12-05 · Streifen-Tick beim Wechsel der Lichtquelle, obwohl kein Streifen wandert
- **Befund:** Der Wechsel Lampe ↔ Laser ändert N = 2Δx/λ sprunghaft. Ändert sich dabei `floor(N)`, ertönt ein Streifen-Tick, obwohl sich der Spiegel nicht bewegt hat.
- **Ort:** `public/js/w1/labor.js:328` (Chip-Handler), zusammen mit `:349`
- **Zitat:** `b.addEventListener('click', () => { lam = l; … upd(); });` Danach löst `if (f !== lastF) { … Sound.play('w1Fringe', …) }` aus.
- **Warum falsch:** Der Tick bedeutet „ein Streifen ist an der Marke vorbeigewandert“. Beim Quellenwechsel wird aber kein Streifen verschoben, das Muster wird nur ausgetauscht. Der Zähler in der Tabelle geht dabei sogar zurück (1,00 → 0,87).
- **Beleg:** `Δx=275 nm: N(550)=1,000, N(633)=0,869 → floor 1 → 0: 1 Tick ohne Spiegelbewegung`. Original-Zeile 349 mit Engine: `Wechsel 550 → 633 nm bei 275 nm: 1 Tick (Soll 0)`. Im 5-nm-Raster von 0 bis 1650 nm löst der Wechsel bei 128 von 331 Spiegelstellungen einen Tick aus.
- **Korrektur:** Im Chip-Handler ohne Ton neu ansetzen: `lam = l; lastF = Math.floor(N()); …`. `lastF` liegt im selben Funktionsrumpf `partB` und ist beim Klick schon initialisiert.
- **Status:** offen

### w12-06 · Lichtuhr: Nach dem Zurücksetzen klingt oft noch ein alter Tick nach
- **Befund:** Die Ticks werden bis zu 0,1 s im Voraus in die Audio-Zeitleiste gelegt. `resetTime()` (Regler, ±0,001 c, „Auf 0“, Sichtwechsel) setzt nur T = 0 und lässt die schon geplanten Ticks der alten Zeitachse stehen. Bei Zähler 0 ertönt dann bis zu 105 ms später noch ein Tick.
- **Ort:** `public/js/w2/lightclock.js:91` (`resetTime`) und `:199–205` (Vorausplanung mit `n * per <= T + 2`)
- **Zitat:** `const resetTime = () => { T = 0; };` bzw. `for (let n = sched[c] + 1; n * per <= T + 2; n++) { … Sound.play('w2Tick', { when: Math.max(0, (n * per - T) / 20), … }) }`
- **Warum falsch:** Jeder hörbare Tick soll einem Tick der Simulation entsprechen. Nach dem Zurücksetzen kommt der erste echte Tick der ruhenden Uhr erst nach 0,25 s (5 ns / 20 ns pro s). Ein Tick davor gehört zur alten Geschwindigkeit und zu keinem gezählten Tick. Das passiert gerade in den Missionen, wo man mit ±0,001 c fein einstellt. Die Rate γ selbst stimmt (siehe Tabelle).
- **Beleg:** Original-Code Z. 194–207 mit Engine-Attrappe, 600 zufällige Zeitpunkte zum Zurücksetzen: `v=0,6c: 327/600 mit Alt-Tick danach, davon 282 mehr als 20 ms danach; spätester 105 ms` · `v=0,3c: 498/600, davon 398 > 20 ms`.
- **Korrektur:** Sauber geht das nur über die Engine: `Sound.play` gibt einen Griff mit `stop()` zurück, oder es gibt `Sound.cancel(name)`. `resetTime()` bricht damit die geplanten `w2Tick` ab (siehe Anforderungen an den Lead). Ersatz nur in der Welt: die Vorausplanung auf etwa ein Bild verkürzen (`n * per <= T + .7`, das sind ≈ 35 ms). Der Rest fällt dann mit dem Klick zusammen, bei Ruckeln kann ein Tick dafür bis zu einem Bild zu spät kommen.
- **Status:** offen

## Geprüft

Soll/Ist mit `node -e` bzw. der Engine-Attrappe (Zahlen oben und hier). „ok“ heißt: Zeitpunkt, Rate und Frequenzverhältnis stimmen mit der Simulation überein, `vary`/`exact` sind korrekt gesetzt.

| Name (Ort) | was er abbildet | Soll | Ist | ok? |
|---|---|---|---|---|
| `w1Fringe` (w1.js:99, labor.js:349) | einen Interferenzstreifen, der an der Marke vorbeiwandert | ein Tick bei jedem ganzzahligen N = 2Δx/λ, also alle λ/2 = 275 nm (550 nm) bzw. 316,5 nm (633 nm); hell an der Marke ⇔ N ganzzahlig (`cos²(πN)`); Ton fest | Tick genau beim Wechsel von `floor(N)` in beide Richtungen, gleichzeitig mit „hell“ an der Marke; 0 → 1650 nm langsam: 6 bzw. 5 Ticks; 1760 Hz `exact`, `vary: false`, `force` | ok bei Reglerbewegung; Sprung > 4 Streifen siehe **w12-04**, Quellenwechsel siehe **w12-05** |
| `w1Splash` (w1.js:100, boot.js:307) | gemeinsamer Start beider Boote, t = 0 | genau beim Start, ohne Variation | Zeitpunkt stimmt (in `startRace`, `race.t = 0`); `vary` fehlt, ±3 % Zufall | **nein**, siehe **w12-03** |
| `w1Arrive` (w1.js:101, boot.js:393) | Ankunft von Quer- und Längs-Boot | reale Ankunft = Δt·k mit k = 3,6 s/Δt_quer: quer immer 3,6 s, längs 3,6·γ s; Verhältnis längs/quer = γ (v = 3: 4,5/3,6 = 1,25; v = 4,5: 8,259/3,6 = 2,294); bei v ≥ c keine Glocke | Zeitpunkte bildgenau (≤ 1 Bild + 5 ms), Verhältnis = γ; bei v ≥ c still (`v < c`-Bedingung); 784 Hz bzw. ×1,122 nur zur Unterscheidung, `vary: false` | **nein** für Abstand < 60 ms (v = 0, v/c < 0,18, ×4: < 0,35), siehe **w12-01**; sonst ok |
| `w2Tick` (w2.js:82, lightclock.js:203) | ein Tick der Lichtuhr (Photon einmal über d) | ruhend: Δt′/20 ns·s⁻¹ = 0,25 s; bewegt: γ·0,25 s; Verhältnis γ in beiden Sichten | Perioden gemessen: v = 0,6 c: 0,2500 / 0,3125 s (1,2500); 0,866 c: 0,2500 / 0,5000 s (2,0000); 0,999 c: 0,2500 / 5,5916 s (22,3663 = γ); Zeitpunkte exakt per `when` | ok bei Rate und Zeitpunkt; Seite in Sicht RS1 siehe **w12-02**, Alt-Tick nach dem Zurücksetzen siehe **w12-06**. `pitch: .84` wirkt wegen `exact` nicht auf den Ton (2093 Hz bleibt), nur auf das Rauschfilter (6000 → 5040 Hz), keine Physik-Aussage |
| `w2Geiger` (w2.js:83, myon.js:167) | Zerfall eines Myons (Knacks, wenn es verschwindet) | ein Knacks pro Zerfall; Zerfallszeiten exponentiell mit τ_real = τ/t_Flug·5,5 s: klassisch 0,3626 s, Erdsystem 8,111 s, Verhältnis γ = 22,366; Anfangsrate bei 42 Myonen 116/s bzw. 5,18/s | 42 Knackse klassisch (0,12–1,78 s), 19 im Erdsystem (0,36–5,19 s), 23 von 42 kommen an (erwartet 50,8 % = 21,3); Pseudozufall u gleichverteilt (KS-Abstand 0,054 < 0,210); keine Stimme geht verloren (Simulation mit `MAX_VOICES = 6` bei 60/30/20 Bildern/s: 0 Verluste); Pan folgt der x-Position; `vary: false`, `force` | ok. Der Versatz `when: Math.random()·.015` liegt unter einem Bild und ändert keine Rate. Der feste Versatz „+.02“ (0,11 s) gilt für alle Myonen gleich |
| `stamp` (core.js:928, train.js:261) | Knopf „Gleichzeitig markieren“ | Rückmeldung zum Knopf, keine Physik | `cls: 'fb'`, ein Stempel beim Klick; die Zeichnung ist statisch, es gibt keine zeitliche Abfolge, der er widersprechen könnte | ok (kein Physik-Klang) |
| Kern-Katalog (core.js:912–969) | UI, Rückmeldung, Fanfaren | keine Physik | keiner der Klänge bildet eine Größe ab; `tick` (Regler-Raster, fx.js:77) zeigt nur die Reglerstellung (`cls: 'ui'`, 18 dB leiser) | ok (kein Physik-Klang) |
| Engine (core.js:826–831) | Zeitpunkt und Tonhöhe der Physik-Klänge | `phys`: exakt, ohne Variation | `vary: false` → `pitch = o.pitch` exakt; `exact` im Ton ignoriert `pitch`; feste Latenz 5 ms; Drossel 60 ms gilt auch für `phys`, wenn `force` fehlt (Ursache von w12-01) | ok bis auf die Drossel |

Nicht betroffen (nur `click`): `w1/comic.js`, `w1/boss.js`, `w1/puzzle.js`, `w1/sorter.js`, `w1/spick.js`, `w2/comic.js`, `w2/boss.js`, `w2/gamma.js`, `w2/eigenzeit.js`, `w2/derive.js`, `w2/errors.js`, `w2/spick.js`. `Sound.hold` kommt in Welt 1/2 nicht vor. Stimmungsklänge ohne Physik gibt es in Welt 1/2 nicht. Der einzige Kandidat, `w1Splash`, ist ein Startsignal (w12-03).

## Anforderungen an den Lead
1. **core.js:826:** Die Drossel `GAP` für `cls: 'phys'` nicht anwenden (oder dort immer `force`). Dann kann w12-01 in keiner Welt wieder auftreten.
2. **Abbrechbare geplante Klänge:** `Sound.play` gibt `{ stop() }` zurück oder `Sound.cancel(name)`. Nötig für w12-06, das gilt allgemein für jeden mit `when` vorausgeplanten Physik-Klang.
3. **Für Phase 4 (2.0-API):** `phys`-Klänge nie mit `tonal: true` (das Raster verschiebt um bis zu 60 ms und legt die Tonhöhe auf die Tonart), nie mit `variants` und nicht mit automatischem Panorama über `el`, wenn mehrere Objekte auf einer Canvas liegen (Lichtuhr, Boot-Rennen). Am besten prüft das ein Test in `test/sound.test.mjs`, der jeden `phys`-Eintrag auf `vary === false` testet, `w1Splash` eingeschlossen.
