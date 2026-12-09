# Inhaltsprüfung Welt 7: Wien, HRD, Sternleben

Phase 1, Release 2.0. Geprüft wurde der Stand 6470599 in `/home/user/kk-base`: `public/js/w7/*.js`, `test/w7.test.mjs` und `test/w7fix.test.mjs`. Es wurde nichts geändert.

**Methode:** Alle Welt-7-Dateien liefen in Node im selben VM-Aufbau wie `test/w7.test.mjs` (core.js, sprites.js, ui.js, dann w7/* in Ladereihenfolge). Geprüft wurde Folgendes:
- jede MCQ (37 Listen) auf genau eine richtige Antwort und ein „Warum“ zu jeder Option,
- jede Zufallsaufgabe über 20 000 Seeds: Wertebereiche, Lösung, Lösungsweg und `firstStep` („So fängt die Rechnung an“),
- im Stern-Detektiv 15 000 Fälle: Gruppe nach `classify`, Ablenker,
- Boss: Punkte, Notenschlüssel und Anteil der Wiederholung.

Planck-Integrale wurden unabhängig nachgerechnet. Sichtprüfung: Screenshots von `http://localhost:8800/#w7-hrd` und `#w7-leben` (1440×900) ohne Konsolenfehler. `node --test test/w7.test.mjs test/w7fix.test.mjs`: 26/26 grün.

Skripte und Screenshots liegen in `/tmp/claude-0/s/706417623689/scratchpad/w7/` (nicht im Repo).

## Befunde

### w7-01 · Boss-Erklärung: „alle Farben kräftig“ bei weißglühendem Eisen ist falsch und widerspricht dem Comic
- **Art:** Physikfehler
- **Befund:** Laut Lösungsschlüssel der Erklär-Aufgabe e1 kommen bei Weißglut „alle sichtbaren Farben kräftig“ an. Bei Eisen (höchstens ca. 1600–1800 K) fehlt aber fast alles Blau.
- **Ort:** `public/js/w7/boss.js:122`
- **Zitat:** `'Bei höherer Temperatur kommen alle sichtbaren Farben kräftig an ⇒ die Mischung wirkt weiß.'`
- **Warum falsch:** Bei 1600 K ist die Strahlung bei 450 nm nur rund 1 % derjenigen bei 650 nm. Eisen schmilzt bei ca. 1800 K, ein „kräftiges“ Blau erreicht es also nie. Der eigene Comic erklärt es richtig und anders: `comic.js:283` „Fast weiß wirkt das Eisen, weil es so hell ist: In der dunklen Schmiede gewöhnt sich das Auge an das grelle Glühen.“ und `comic.js:292` „Neben der Sonne wirkt sogar weißglühendes Eisen noch orange – ihm fehlt viel Blau.“ Auch `labor.js:100` sagt das. Auch das Labor zeigt bei 1600 K „orange“. Wer den Comic gelernt hat, hakt diesen Schlüsselpunkt zu Recht nicht an und verliert Punkte.
- **Beleg:** Planck, unabhängig gerechnet: `B(450 nm)/B(650 nm) @1600 K = 0,0134`, zum Vergleich `@5800 K = 1,13`. `KKStar.color(1600) = #ff7700`, `colorWord(1600) = 'orange'`.
- **Korrektur (wörtlich):** `'Bei höherer Temperatur kommen auch Gelb, Grün und etwas Blau dazu; das sehr helle Glühen wirkt fast weiß.'`
- **Status:** offen

### w7-02 · Spickzettel: „Überriesen oben rechts: kühl“
- **Art:** Physikfehler
- **Befund:** Der Spickzettel stellt Überriesen nur rechts oben dar, also als kühl. Überriesen gibt es aber über die ganze Breite des HRD, auch heiße (blaue und weiße).
- **Ort:** `public/js/w7/spick.js:31`
- **Zitat:** `'**Riesen** und **Überriesen** oben rechts: kühl, aber hell. **Weiße Zwerge** unten links: heiß, aber lichtschwach.'`
- **Warum falsch:** Das Spiel führt selbst heiße Überriesen: Rigel mit 12 100 K (`physics.js:209`) und Deneb mit 8500 K (`physics.js:210`). Das Comic-HRD zeigt Rigel links oben. `hrd.js:99` sagt richtig „**Überriesen** – ganz oben“, und `errors.js:36` sagt „als rote oder als blaue Überriesen“. Das Überriesen-Gebiet im Diagramm (`kit.js:99`) reicht über die ganze Breite oben.
- **Beleg:** `KKStar.classify(12100, 120000) = 'super'`, `classify(8500, 100000) = 'super'`. Laut `kit.js:99` gilt das Gebiet für `log L ≥ max(3,95; Hauptreihe + 0,7)` von 50 000 K bis 2500 K.
- **Korrektur (wörtlich):** `'**Riesen** rechts über der Hauptreihe: kühl, aber hell. **Überriesen** ganz oben, rot bis bläulich-weiß. **Weiße Zwerge** unten links: heiß, aber lichtschwach.'`
- **Status:** offen

### w7-03 · Wien-Rechner (°C-Aufgaben): Lösungsweg mit 273, Ergebnis mit 273,15, die Zahlen widersprechen sich
- **Art:** Rechenfehler
- **Befund:** Bei `glowC` und `coolC` rechnet der Lösungsweg mit „+ 273“, Ergebnis, Erklärung und Anzeige nach dem Lösen aber mit 273,15. Dadurch stehen im selben Lösungsweg zwei verschiedene Werte.
- **Ort:** `public/js/w7/wien.js:84` und `:120` (Antwort), `:89` und `:125` (Lösungsweg), `:90` und `:126` (Erklärung)
- **Zitat:** `const T = C + 273.15, ans = B / T * 1e6;` und dazu `solution: \`In Kelvin: $T = ${n0(C)} + 273 = ${n0(C + 273)}\\,\\text{K}$. \` + solLam(C + 273, ans, 'µm') …`
- **Warum falsch:** `solLam` zeigt den Zwischenwert in m mit 273, den Endwert in µm aber aus `ans` (273,15). Beispiel Haut, 33 °C: „λ_max = (2,9·10⁻³ m·K)/(306 K) = 9,48·10⁻⁶ m. In µm: λ_max ≈ 9,47 µm.“ Die Erklärung sagt ebenfalls 9,47 µm. Hinweis, Rezept und Boss-Aufgabe (306 K) rechnen dagegen alle mit + 273.
- **Beleg:** 20 000 Seeds: Bei `coolC` ist der Lösungsweg in 5706 Fällen (28,5 %) widersprüchlich, bei `glowC` in 736 Fällen (3,7 %). Betroffen sind alle Haut-Werte 32–35 °C (9,51/9,5 · 9,45/9,44 · 9,48/9,47 · 9,42/9,41), außerdem 430 °C (4,13/4,12), 880 °C (2,52/2,51) und 2450 °C (1,07/1,06).
- **Korrektur (wörtlich):** In `wien.js:84` und `:120` `const T = C + 273, ans = B / T * 1e6;`, damit alles wie Hinweis und Boss mit + 273 rechnet. Dazu `test/w7.test.mjs:149` auf `near(t.answer, B / (t.given.C + 273) * 1e6, 1e-9)` ändern. Eingaben mit 273,15 bleiben innerhalb der 2 % richtig. Ohne Teständerung ginge auch, `B / (C + 273) * 1e6` an `solLam` und `explain` zu übergeben.
- **Status:** offen

### w7-04 · „tausendmal so hell“ bei 10 Sonnenmassen: zu klein und im eigenen Satz widersprüchlich
- **Art:** Physikfehler (Zahlenangabe)
- **Befund:** Laut Text strahlt ein Hauptreihenstern mit 10 Sonnenmassen tausendmal so hell wie die Sonne. Es sind aber einige tausend Mal so viel.
- **Ort:** `public/js/w7/leben.js:264`, `public/js/w7/errors.js:44`
- **Zitat:** leben.js: `Ein Stern mit 10-facher Masse hat 10-mal so viel Wasserstoff, strahlt aber tausendmal so hell.` · errors.js: `'Genau: 10-mal so viel Wasserstoff, aber tausendfache Leuchtkraft. Er lebt nur einige 10 Mio. Jahre, die Sonne rund 10 Mrd. Jahre.'`
- **Warum falsch:** Mit 10-mal Vorrat und 1000-fachem Verbrauch käme man auf 10 Mrd. a · 10/1000 = 100 Mio. Jahre. Das widerspricht „einige 10 Mio. Jahre“ im selben Satz und der Bonus-Faustformel direkt daneben (`leben.js:264`, t ∝ M^−2,5 ⇒ L ∝ M^3,5). Die Karte selbst sagt in Z. 41 „tausende Male heller“, ebenso `boss.js:126`. Literatur: ZAMS-Leuchtkraft bei 10 M☉ ca. 4000–6000 L☉ (Schaller et al. 1992).
- **Beleg:** `node -e "console.log(10**3.5, 1e10*10**-2.5, 1e10*10/1000)"` gibt `3162 · 31 622 776 · 100 000 000`.
- **Korrektur (wörtlich):**
  - leben.js: `Ein Stern mit 10-facher Masse hat 10-mal so viel Wasserstoff, strahlt aber einige tausend Mal so hell.`
  - errors.js: `'Genau: 10-mal so viel Wasserstoff, aber er strahlt einige tausend Mal so hell. Er lebt nur einige 10 Mio. Jahre, die Sonne rund 10 Mrd. Jahre.'`
- **Status:** offen

### w7-05 · Stern-Detektiv: Ablenker „Roter Riese, dann Weißer Zwerg“ ist für Rote Zwerge nicht sicher falsch
- **Art:** falscher Schlüssel (Ablenker)
- **Befund:** Der Kommentar verlangt Ablenker, „die für den jeweiligen Typ sicher falsch sind“. Für Rote Zwerge ist `msSun` aber im Pool, und dessen Aussage stimmt für sie langfristig.
- **Ort:** `public/js/w7/detektiv.js:35` (Pool), Aussage `:15`
- **Zitat:** `redDwarf: ['msSun', 'msMassive', 'wd', 'giant']` mit `msSun: 'Er verschmilzt im Kern Wasserstoff, wird später ein Roter Riese und am Ende ein Weißer Zwerg.'`
- **Warum falsch:** Jeder Rote Zwerg endet nach heutiger Theorie als (Helium-)Weißer Zwerg. Ab etwa 0,25 M☉ durchläuft er vorher eine Riesenphase (Laughlin, Bodenheimer & Adams 1997). Im Generator gehen Rote Zwerge bis 3600 K (M1 V, ≈ 0,5 M☉). Die Aussage nennt keine Zeitangabe und ist für diese Sterne darum wahr, sie dauert nur länger als 10¹¹ Jahre. Das Spiel lehrt nirgends das Gegenteil (`leben.js:28`: „Ende noch nicht erreicht“). Ein Ablenker, den man begründet für richtig halten kann, kostet Punkte.
  *Unsicher, umgekehrter Fall:* `POOL.msSun` enthält `redDwarf` („bleibt länger auf der Hauptreihe, als das Universum alt ist“). Der Generator liefert bis zu 5500 K und 0,49 L☉ (Seed-Fall vorhanden). Das entspricht ≈ 0,8–0,9 M☉ mit 13–16 Mrd. Jahren Hauptreihe, also etwa dem Alter des Universums.
- **Beleg:** `makeCase` über 15 000 Fälle: redDwarf T = 2900–3600 K, L = 0,00084–0,033 L☉. msSun, kleinster Fall: `{ T: 5500, L: 0.49 }`. Faustformel: `1e10 * 0.85**-2.5 = 1,50·10¹⁰ a`.
- **Korrektur (wörtlich):** `redDwarf: ['msMassive', 'wd', 'giant', 'super']`. Für den unsicheren Teil zusätzlich `msSun: ['giant', 'wd', 'super', 'msMassive']`. Beide Ersatz-Aussagen sind für den jeweiligen Typ eindeutig falsch, weil sie Supernova bzw. verbrauchten Kern-Wasserstoff nennen.
- **Status:** offen

### w7-06 · Labor: „Die Hälfte erreicht ein Strahler …“: Der Anteil erreicht nie 50 %
- **Art:** Text (geringfügig)
- **Befund:** Laut Text erreicht ein Strahler bei 6000–7000 K die Hälfte. Der sichtbare Anteil eines Schwarzen Strahlers liegt aber höchstens bei 49,0 % (bei ca. 6900 K) und fällt danach wieder.
- **Ort:** `public/js/w7/labor.js:28`
- **Zitat:** `'Bei 2900 K sind es nur etwa 11 %. Die Hälfte erreicht ein Strahler erst bei rund 6000 bis 7000 K.'`
- **Warum falsch:** „erst“ und „erreicht“ legen nahe, dass der Anteil darüber noch steigt. Er erreicht aber nie 50 %, und das Labor zeigt höchstens „49 %“, bei 20 000 K nur noch 13 %. Wer das nachprüft, findet den Text widerlegt.
- **Beleg:** `KKStar.visibleFraction`: 2900 K 11,2 % · 6000 K 47,5 % · 6900 K **49,0 % (Maximum)** · 7500 K 48,6 % · 20 000 K 13,3 %. Unabhängiges Planck-Integral (20 000 Schritte): 7000 K 49,03 %.
- **Korrektur (wörtlich):** `'Bei 2900 K sind es nur etwa 11 %. Am meisten, knapp die Hälfte (rund 49 %), sind es bei rund 6000 bis 7000 K.'`
- **Status:** offen

### w7-07 · Hinweis „Nano heißt 10⁻⁹“ nennt im Stern-Detektiv eine falsche Zehnerpotenz
- **Art:** Text
- **Befund:** Die Rückmeldung für den Fehler „nm mit 10⁻⁶ umgerechnet“ schreibt immer `… ·10⁻⁷ m` fest. Im Stern-Detektiv reicht λ_max aber von 91 bis 1000 nm.
- **Ort:** `public/js/w7/wien.js:39` (genutzt von `detektiv.js:72`)
- **Zitat:** `chk(ans * 1e-3, 'Nano heißt $10^{−9}$, nicht $10^{−6}$: $λ_{max} = … \\,\\text{nm} = … ·10^{−7}\\,\\text{m}$. Mit dem falschen Faktor wird $T$ 1000-mal zu klein.')`
- **Warum falsch:** Bei 91–99 nm ist der Wert ·10⁻⁸ m (z. B. 97 nm = 9,7·10⁻⁸ m), bei 1000 nm 1·10⁻⁶ m. Gerade wer sich bei der Umrechnung vertan hat, bekommt dann eine falsche Zehnerpotenz vorgesagt. Im Wien-Rechner (300–950 nm) stimmt der Text.
- **Beleg:** 15 000 Detektiv-Fälle, davon 1136 (7,6 %) mit nm < 100 oder nm ≥ 1000. Beispiel: `{ type: 'msMassive', nm: 97 }`.
- **Korrektur (wörtlich):** `chk(ans * 1e-3, \`Nano heißt $10^{−9}$, nicht $10^{−6}$: $λ_{max} = ${n0(lam * 1e9)}\\,\\text{nm} = ${sciTex(lam)}\\,\\text{m}$. Mit dem falschen Faktor wird $T$ 1000-mal zu klein.\`)`
- **Status:** offen

### w7-08 · Stern-Detektiv: „einige 10 Millionen Jahre“ für die heißesten Hauptreihensterne zu lang (unsicher)
- **Art:** Text (Zeitskala), **unsicher**
- **Befund:** Für den Typ `msMassive` (24 000–32 000 K) heißt es „einige 10 Millionen Jahre“. Am heißen Ende sind es rund 5–10 Mio. Jahre.
- **Ort:** `public/js/w7/detektiv.js:16`
- **Zitat:** `msMassive: 'Er verschmilzt im Kern Wasserstoff, lebt aber nur einige 10 Millionen Jahre und endet als Supernova.'`
- **Warum (vermutlich) falsch:** 24 000–32 000 K entspricht B1 V bis O9 V, also ca. 10–20 M☉. Die Faustformel des Spiels gibt für 10 M☉ 32 Mio. a und für 20 M☉ 5,6 Mio. a. Die Zeitreise selbst setzt 12 M☉ (27 000 K) auf „rund 20 Mio. Jahre“ und 40 M☉ auf „nur einige Mio. Jahre“. Unsicher, weil „einige 10 Mio.“ für den kühleren Teil des Bereichs stimmt.
- **Beleg:** `1e10*10**-2.5 = 3,2·10⁷`, `1e10*15**-2.5 = 1,1·10⁷`, `1e10*20**-2.5 = 5,6·10⁶`. Generator: L = 2500–51 000 L☉.
- **Korrektur (wörtlich):** `msMassive: 'Er verschmilzt im Kern Wasserstoff, lebt aber nur rund 10 bis 30 Millionen Jahre und endet als Supernova.'`
- **Status:** offen

### w7-09 · Stern-Detektiv: Weißer Zwerg mit „Spektralklasse A/B“ (unsicher)
- **Art:** Text, **unsicher**
- **Befund:** Die Erklärung nach der Temperaturfrage nennt für jeden Fall die Spektralklasse aus `specClass`, bei Weißen Zwergen also „B“ oder „A“.
- **Ort:** `public/js/w7/detektiv.js:75`
- **Zitat:** `` explain: `$T ≈ ${fmt(Math.round(c.Tans), 0)}\\,\\text{K}$ – Spektralklasse ${S.specClass(c.Tans)}.` ``
- **Warum (vermutlich) falsch:** Weiße Zwerge haben eigene Klassen mit D. Das HRD-Sortierspiel lehrt genau das (`hrd.js:48` „„D“ steht für Weißer Zwerg“, Sirius B: DA2). Unsicher, weil der Buchstabe auch als Temperaturbereich auf der HRD-Achse gelesen werden kann.
- **Beleg:** Fall `wd` mit T = 25 000 K ergibt „Spektralklasse B“. `physics.js:203` führt Sirius B dagegen als `DA2`.
- **Korrektur (wörtlich):** `` explain: `$T ≈ ${fmt(Math.round(c.Tans), 0)}\\,\\text{K}$ – das ist der Temperaturbereich der Spektralklasse ${S.specClass(c.Tans)}.` ``
- **Status:** offen

### w7-10 · Knistern im Labor ist als Physik-Klang (`phys`) angemeldet, ist aber ein Stimmungsklang mit Zufall
- **Art:** Text (Klang-Einordnung). Die Beschriftung im Modus ist in Ordnung.
- **Befund:** `w7Crackle` hat `cls: 'phys'`. Laut Kern-API bedeutet `phys` „exakt, keine Variation“. Der Klang nutzt aber `Math.random()` für Zeitpunkte, Filterfrequenz und Lautstärke und hat das Standard-`vary` (±3 % Tonhöhe).
- **Ort:** `public/js/w7/w7.js:44`
- **Zitat:** `Sound.register('w7Crackle', K => { for (let i = 0; i < 4; i++) K.noise(Math.random() * .1, .008, { type: 'highpass', f: 2200 + Math.random() * 2500, … }); }, { cls: 'phys' });`
- **Warum falsch:** Der Klang bildet keine Größe ab. Die Zuordnung Temperatur → Tonhöhe (`labor.js:222`) ist im Modus richtig als Spielerei beschriftet (`labor.js:97`: „Das ist nur zum Hören gedacht, kein physikalischer Zusammenhang.“). Die Klasse `phys` widerspricht dem aber (`core.js:722–723`, `docs/release-2.0/API.md` §8). Zählungen der Physik-Klänge in Phase 0 und 6 würden ihn falsch einordnen. Die Physik selbst stimmt: Er klingt erst ab 800 K (Draper-Punkt), und die Tonhöhe steigt monoton mit T (0,6 bei 800 K bis 1,45 bei 40 000 K).
- **Beleg:** `node -e "for (const T of [800,1600,5800,40000]) console.log(T, Math.min(1.6, Math.max(.6, .6+.5*Math.log10(T/800))).toFixed(2))"` gibt `0.60 · 0.75 · 1.03 · 1.45`. Längste Dauer ≈ 0,1 + 0,001 + 0,008 s = 0,11 s.
- **Korrektur (wörtlich):** `}, { cls: 'ui' });` (Stimmungsklang ≤ 120 ms, passt in die `ui`-Grenze). Alternativ legt der Lead eine eigene Klasse für Stimmungsklänge fest. **Unsicher**, ob das noch in die Inhaltsprüfung gehört oder schon Kern-Einordnung ist.
- **Status:** offen

### w7-11 · Boss (Wiederholung Welt 1): „Einen Äther gibt es nicht – das zeigt der Michelson-Morley-Versuch“ (unsicher)
- **Art:** Text, **unsicher**
- **Befund:** Die Begründung zu einem Ablenker schreibt dem Michelson-Morley-Versuch einen Beweis zu, den er nicht liefert.
- **Ort:** `public/js/w7/boss.js:49`
- **Zitat:** `why: 'Einen Äther gibt es nicht – das zeigt der Michelson-Morley-Versuch. Licht hat in jedem Inertialsystem $c$.'`
- **Warum (vermutlich) falsch:** Der Versuch fand keinen Ätherwind (so formuliert es Welt 1 selbst: „wollten … den Ätherwind messen und fanden: nichts“). Dass es keinen Äther gibt, folgt erst daraus, dass die SRT ihn überflüssig macht. Ein Lorentz-Äther wäre mit dem Nullresultat vereinbar. Unsicher, weil die Vereinfachung im Schulunterricht üblich ist.
- **Beleg:** `w1/w1.js:9` (Intro), `w1/boss.js:33–36` („Gemessen wurde fast nichts.“)
- **Korrektur (wörtlich):** `why: 'Einen Ätherwind gibt es nicht – das zeigt der Michelson-Morley-Versuch. Licht hat in jedem Inertialsystem $c$.'`
- **Status:** offen

## Zusammenfassung

| Art | Anzahl | IDs |
|---|---|---|
| Physikfehler | 3 | w7-01, w7-02, w7-04 |
| falscher Schlüssel | 1 | w7-05 |
| Rechenfehler | 1 | w7-03 |
| Sprachregel | 0 | – |
| Text | 6 (davon 4 unsicher) | w7-06, w7-07, w7-08 (u), w7-09 (u), w7-10 (u), w7-11 (u) |

## Anforderungen an den Lead
- Zu w7-10: Welche Klasse sollen reine Stimmungsklänge einer Welt bekommen? Soll `phys` ausdrücklich nur Klänge meinen, die eine Größe abbilden? Gilt auch für andere Welten.

## Geprüft

**Dateien (vollständig gelesen):** `w7.js` (Welt, Formel, Klang), `physics.js` (Konstanten, Planck, Wien, CIE-Farbe, HRD-Hauptreihe, `classify`, 13 Sterne, 5 Lebenswege, `phases`), `kit.js` (Formatierer, HRD-Geometrie und -Gebiete, `flow`), `comic.js` (12 Panels, 9 Vorhersage-MCQs, Szenen-Beschriftungen), `labor.js` (5 Aufträge, Presets, Anzeigen, Bonus-Texte, Knistern), `wien.js` (8 Generatoren, `lamChecks`/`tChecks`, Lösungswege), `hrd.js` (Sternauswahl, `groupWhy` für alle Stern×Gruppe-Kombinationen, 2 Größen-MCQs, Achsentexte), `leben.js` (6 Aufträge, Abschnitts- und Schicksalstexte, Zeitleiste), `sonne.js` (2 Ordnungen, 2 MCQs, 10 Lücken, maßstäbliche Skizze), `detektiv.js` (6 Sterntypen, Pools, 3 Fragen je Fall), `errors.js` (9 Karten mit je 3 Zeilen und Begründungs-MCQ), `boss.js` (8 MC, 6 Rechnungen, Kette mit 6 Schritten, 3 Erklärungen), `spick.js` (10 Abschnitte), `sprites.js` (nur Pixeldaten, kein Text), `test/w7.test.mjs`, `test/w7fix.test.mjs`.

**Nachgerechnet, ohne Befund:**
- **Wien:** 2,9·10⁻³ bzw. 2,898·10⁻³ m·K. Sonne 5800 K → 500 nm. 800 K → 3,6 µm. 1000/2000 K → 2,9/1,45 µm. 1600 K → 1,8 µm. 580 nm → 5000 K. 450 nm → 6444 K. 380 nm → 7632 K (Anzeige ≈ 7600 K). 780 nm → 3718 K. 1 µm → 2900 K. 20 000 K → 145 nm. 25 000 K → 116 nm. Sirius A 9900 K → 293 nm (UV). Haut 306 K → 9,48 µm. Rigel 240 nm → 12 083 K. 1073 K → 2,70 µm. 1227 °C → 1500 K, 1227 K liegt 22 % daneben („gut 20 %“).
- **Spickzettel-Beispiele:** 1123 K → 2,58 µm. 2773 K → 1,05 µm. 20 000–30 000 K → 145–97 nm.
- **Sichtbarer Anteil bei 2900 K:** 11,2 % („etwa 11 %“).
- **Größen-Fragen im HRD:** Beteigeuze/Proxima 6,25·10⁷ („60 Millionen“), Radius ≈ 5490 („rund 5000“). Sirius B: 345-mal so viel pro m² („rund 350“), Radius 1/118 („etwa 1/120“). Planck-Kurven schneiden sich nicht. Glühbeginn 800 K ≈ 525 °C (Draper-Punkt). Eisen schmilzt bei ca. 1800 K.
- **Zufallsaufgaben (20 000 Seeds je Generator):** Wertebereiche plausibel und Einheit richtig:
  - `starT2L` 392–1036 nm, Spektralklassen passen zu den Grenzen in `physics.js`,
  - `starL2T` 3053–9667 K,
  - `glowC` 1,01–2,70 µm, alle im IR,
  - `band`: IR 879–1036 nm, sichtbar 446–644 nm, UV 97–290 nm, jeweils genau ein richtiger Bereich,
  - `camL2T` 266–363 K,
  - `coolC` 4,0–10,1 µm, alle unter dem Glühbeginn,
  - `ratio` immer ganzzahlig (k = 2, 3, 4),
  - `color` 510–540 nm → 5370–5686 K.

  `firstStep` ist nie leer und zeigt nie das Ergebnis, das gilt für Wien-Rechner, Detektiv und Boss Teil B. Der °C-Fehlercheck und die Prüfung „+ 273 statt + 273,15 wird akzeptiert“ stimmen.
- **Antwortschlüssel:** 37 MCQ-Listen mit je genau 1 richtigen Antwort und einem „Warum“ zu jeder Option, kein Längen-Ausreißer > 1,8×. 9 Fehlerjagd-Karten mit je genau 1 falschen Zeile, jede richtige Zeile mit eigener Begründung. Alle 10 Lücken eindeutig. Ordnungsaufgaben (Sonne, 15 M☉, Boss-Kette) fachlich richtig.
- **Stern-Detektiv:** 15 000 Fälle, alle Gruppen stimmen mit `classify` überein (auch mit gerundetem T).
- **Sterndaten** (T, L, Spektralklasse, Entfernungen) innerhalb der angegebenen Literaturstreuung. Sirius B 0,025 L☉ passt zu R = 0,0084 R☉ und T = 25 000 K.
- **HRD:** Achsen (T nach rechts abnehmend, 50 000–2500 K, Striche im Faktor 2; L logarithmisch 10⁻⁴–10⁶, beschriftete Striche im Faktor 100), Spektralklassen-Grenzen und Gebiete stimmen.
- **Massengrenzen:** ≈ 8 M☉ für die Supernova, Schwarzes Loch „grob ab 20 bis 25 M☉, unsicher“, Braune Zwerge < 0,08 M☉.
- **Zukunft der Sonne:** 4,6 Mrd. a alt, noch ≈ 5 Mrd. a Hauptreihe, ≈ +10 %/Mrd. a heller, Ozeane in ≈ 1 Mrd. a weg. Roter Riese bis ≈ 250 R☉ = 1,16 AE. Merkur und Venus werden verschluckt, die Erde ist unsicher. Die Mondbahn (0,55 R☉) ist kleiner als die Sonne. Weißer Zwerg etwa erdgroß, Neutronenstern ≈ 20 km.
- **Zeitskalen der Lebenswege:**
  - Sonne: 81 % der Zeit auf der Hauptreihe, Riesenphase 2,2 Mrd. a, Heliumbrennen 100 Mio. a,
  - 3 M☉: 350 Mio. a,
  - 12 M☉: 18 Mio. a (Faustformel 20 Mio. a),
  - 15 M☉: Faustformel 11,5 Mio. a („rund 10 Mio.“),
  - 40 M☉: 4,75 Mio. a,
  - 0,3 M☉: 2·10¹¹ a.
- **Boss:** 8 + 12 + 6 + 9 = 35 P. Wiederholung aus Welt 1, 2 und 4: 3 MC + 2 Rechnungen = 7 P = 20,0 %. Notenschlüssel 87,5/75/62,5/50 %, Sterne (≥ 90/70 %) und Teilpunkte (1/0,5/0 · 2/1/0,5 · Kette 6/4/2/1 · Erklärung k/n·3) wie in Welt 1/2 bzw. 3. Teil A–D vorhanden. Wiederholungsrechnungen richtig: 4,2/0,8 = 5,25 a, 5,25·3/5 = 3,15 a, Fehler-Checks 3,36/3,15/4,2/8,75. Alle Modus-Links (`w1/sorter`, `w2/eigenzeit`, `w4/raumschiff`, `w4/zwillinge`) existieren.
- **Formelheft-Eintrag** und Spickzettel-Formel richtig. Fehlversuche werden ohne „(e)“ ausgegeben. Bonus ist überall gekennzeichnet. Sprachregel „gemessen“ ist in den Wiederholungsaufgaben eingehalten, sonst ohne Belang (keine relativistischen Effekte).
- **Klänge:** Welt 7 hat nur `w7Crackle` (siehe w7-10), sonst nur `click`. Kein weiterer Klang bildet eine Größe ab.
