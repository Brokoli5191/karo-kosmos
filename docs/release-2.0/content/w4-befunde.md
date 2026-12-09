# Inhaltsprüfung Welt 4 (Garage, Raumschiff, Zwillinge)

Stand 6470599, nur gelesen: `public/js/w4/*.js` und `test/w4*.test.mjs`. Es wurde nichts geändert.

**Methode:** Alle Zahlen wurden mit `node` nachgerechnet. Die Physik-Funktionen (`KKLink` aus `physics.js`) und die Welt-Dateien liefen dafür in Node (vm-Kontext wie in `test/w4.test.mjs`). Die Lösungshinweise kommen aus dem echten `firstStep` in `ui.js`. Die Zufallsaufgaben im Rezept wurden über ihren ganzen Wertebereich durchgerechnet. Die Grüße-Klänge wurden auf zwei Wegen geprüft: mit den Original-Zeilen aus `zwillinge.js` bei 60 Bildern/s und live mit Playwright auf dem laufenden Server `:8800`, nur lesend.

## Befunde

### w4-01 · Zwillinge, Bonus Grüße: Den letzten Gruß an Einstein hört man nie
- **Art:** Rechenfehler (Physik-Klang)
- **Befund:** Der Ding für Einsteins letzten Gruß fehlt. Grund ist Gleitkomma-Rauschen: Die Empfangszeit liegt ein paar 10⁻¹⁵ J über `tEarth`, `T` wird aber auf `tEarth` begrenzt. Beim Standardfall 8 Lj, 0,8 c hört man deshalb 11 Dings, die Anzeige und die Bonus-Frage sagen 12.
- **Ort:** `public/js/w4/zwillinge.js:107` (Begrenzung von `T`: `:98`, Anzeige: `:216`, Bonus-Frage: `:335`)
- **Zitat:** `for (const g of arr) if (g.recvEarthTime > prevT && g.recvEarthTime <= T) Sound.play('w4Greet', { pan, pitch, force: true, when: … });` mit `else T = Math.min(tw.tEarth, nt);`
- **Warum falsch:** Die Dings sollen laut Kommentar Z. 102 „ein Ding pro empfangenem Gruß, genau zur Empfangszeit“ erklingen. `greetings()` liefert ungerundete Zeiten, bei L = 8, β = 0,8 ist das für n = 12 `recvEarthTime = 20.000000000000004`. `T` erreicht aber höchstens `tEarth = 20`, damit ist `recv <= T` nie wahr. Der Zähler in `physics.js:103` rechnet dagegen mit `eps = 1e-9` und zeigt „Einstein hat **12** von 12 erhalten“. Was man hört, widerspricht also der Anzeige und der richtigen Antwort der Bonus-Frage (12). Dasselbe Rauschen trifft Zweisteins Gruß genau am Umkehrpunkt (`10.000000000000002` gegen `halfEarth = 10`): Er erklingt erst nach den 2,6 s Sprung-Animation statt vor dem Sprung.
- **Beleg:** Simulation der Original-Schleife (Z. 95–109), 60 Bilder/s:
  ```
  L=8 v=0.8c: Einstein hört 11 Dings (Soll 12, Zähler 12), Zweistein 20 (Soll 20)
     fehlt an Einstein: n=12 recv=20.000000000000004  tEarth = 20
  L=6 v=0.8c: Einstein hört 8 Dings (Soll 9, Zähler 9)
     fehlt an Einstein: n=9 recv=15.000000000000004  tEarth = 15
  Zweistein Abstände (s), L=8: 5.617 0.317 0.333 …   (mit Korrektur: 3 2.95 0.333 …)
  ```
  Playwright auf `:8800/#w4`, Zwillinge mit Bonus an, 8 Lj, 0,8 c, abgespielt: `Dings an Einstein: 11 | an Zweistein: 20`. Gleichzeitig zeigt die Seite „Einstein hat 12 von 12 erhalten“. Raster aller Reglerwerte (L 1–20 in 0,5er-Schritten, v 0,1–0,99 c in 0,005er-Schritten, 6981 Kombinationen): bei 15 fehlt der letzte Ding an Einstein, darunter 2/4/6/**8**/10/12/14/16/18/20 Lj bei 0,8 c und 3,5/7/10,5/14/17,5 Lj bei 0,28 c. Bei 25 kommt ein Gruß an Zweistein erst nach dem Sprung. Mit der Korrektur unten bekommt jede Kombination alle Dings (geprüft: 12/12 und 20/20, 9/9, 40/40, 21/21).
- **Korrektur:** In Z. 107 dieselbe Toleranz wie im Zähler verwenden:
  `for (const g of arr) if (g.recvEarthTime > prevT + 1e-9 && g.recvEarthTime <= T + 1e-9) Sound.play('w4Greet', { pan, pitch, force: true, when: Math.max(0, (g.recvEarthTime - prevT) / spd - dt) });`
- **Status:** offen

### w4-02 · Schularbeit A1: Ein falscher Satz über Licht wird im „Warum“ bestätigt
- **Art:** Physikfehler (Ablenker und „Warum“)
- **Befund:** Der Ablenker sagt, kein Signal könne „genau so schnell wie das Licht“ sein. Das „Warum“ bestätigt das als Folgerung der Theorie.
- **Ort:** `public/js/w4/boss.js:15`
- **Zitat:** `{ t: 'Kein Körper und kein Signal kann schneller als das Licht sein, auch nicht genau so schnell wie das Licht.', why: 'Das folgt erst aus der Theorie, ist aber kein Postulat.' }`
- **Warum falsch:** Ein Lichtsignal läuft genau mit c, also folgt der Satz gerade nicht aus der Theorie. Nur Körper mit Masse erreichen c nie. Das „Warum“ erklärt den Ablenker aber nur damit, dass er kein Postulat sei. Damit lernt man den falschen Teil als Ergebnis der Relativitätstheorie mit. Die Welt selbst arbeitet ständig mit Lichtsignalen, die genau mit c laufen (Grüße, Gericht, Comic).
- **Beleg:** Postulat 2 (Option 1 derselben Frage): Licht hat in jedem Inertialsystem die Geschwindigkeit c. Ein Lichtsignal ist also genau so schnell wie das Licht, und die Aussage „kein Signal … auch nicht genau so schnell“ ist falsch.
- **Korrektur:** `{ t: 'Kein Signal kann schneller als das Licht sein, und kein Körper mit Masse erreicht je die Lichtgeschwindigkeit.', why: 'Das folgt erst aus der Theorie, ist aber kein Postulat.' }`
- **Status:** offen

### w4-03 · Schularbeit: Nach dem Neuladen gibt es wieder volle Punkte
- **Art:** Rechenfehler (Punktevergabe)
- **Befund:** Die Schularbeit von Welt 4 zählt die Fehlversuche nur in der offenen Karte. Lädt man nach einer falschen Antwort neu, gilt der nächste Versuch wieder als 1. Versuch und bringt volle Punkte. Alle anderen Schularbeiten (W1–W3, W5–W9) speichern die Fehlversuche.
- **Ort:** `public/js/w4/boss.js:191` (A), `:197–198` (B), `:207–211` (C), Speicher `:154`
- **Zitat:** `onDone: (first, mis) => t.setPts(mis === 0 ? 1 : mis === 1 ? .5 : 0)` · `onDone: (first, mis, revealed) => t.setPts(revealed ? 0 : mis === 0 ? 2 : mis === 1 ? 1 : .5)` · `Store.data.parts[KEY] = { pts: Object.assign({}, pts), ek: Object.assign({}, ek), at: Math.max(0, st.index) };`
- **Warum falsch:** Der Kopf der Schularbeit (Z. 144) verspricht: „Beim 1. Versuch gibt es volle Punkte, danach weniger.“ Laut Changelog 1.4.1/1.4.2 gilt außerdem: „Falsche Versuche zählen auch nach dem Neuladen“. In W4 greift das nicht, deshalb sind Punkte und Note hier schlechter abgesichert als in jeder anderen Welt.
- **Beleg:** `grep -c "liveMiss\|missOf"` gibt in `public/js/w{1,2,3,5,6,7,8,9}/boss.js` je ≥ 8 Treffer, in `public/js/w4/boss.js` 0. In w2 dagegen: `w2/boss.js:115–117` (`miss`, `missOf`, `addMiss`), `:138` (`miss` im Speicher), `:175–177` und `:184–186` (`liveMiss(card, addMiss(key))`, Punkte über `missOf(key)`).
- **Korrektur:** So wie in `w2/boss.js`:
  - Nach Z. 133 einfügen: `const miss = Object.assign({}, sv.miss || {}); const missOf = key => miss[key] || 0; const addMiss = key => d => { miss[key] = missOf(key) + d; persist(); };`
  - Z. 154: `Store.data.parts[KEY] = { pts: Object.assign({}, pts), ek: Object.assign({}, ek), miss: Object.assign({}, miss), at: Math.max(0, st.index) };`
  - In A, B und C nach dem Bau der Karte `if (!was(key)) liveMiss(card, addMiss(key));` einfügen (Schlüssel `'mc' + i`, `'r' + i`, `'c' + i`) und in den `onDone`-Zeilen `mis` durch `missOf(key)` ersetzen.
- **Status:** offen

### w4-04 · Schularbeit B5: Der Lösungsweg hat keinen Ansatz
- **Art:** Text (Lösungsweg)
- **Befund:** Der Lösungsweg nennt nur Zwischenergebnisse und das Ergebnis, ohne eine einzige Rechnung. Deshalb zeigt auch „So fängt die Rechnung an“ statt des Ansatzes ein Zwischenergebnis.
- **Ort:** `public/js/w4/boss.js:77`
- **Zitat:** `solution: '$t_{Erde} = 15$ J, $τ = 9$ J, Unterschied $6$ J'`
- **Warum falsch:** README, Aufgaben: „Lösungswege als ‚Größe = Ansatz = Ergebnis‘ schreiben: Der Hinweis ‚So fängt die Rechnung an‘ zeigt ‚Größe = Ansatz‘“. Hier fehlt der Ansatz in allen drei Schritten. Nach dem Aufdecken sieht man nicht, wie man auf 6 J kommt.
- **Beleg:** Echtes `firstStep` → `So fängt die Rechnung an: t_Erde = 15`. Rechnung: t_Erde = 2·6/0,8 = 15 J, τ = 15·3/5 = 9 J, 15 − 9 = 6 J (Antwort 6 ± 0,1 stimmt).
- **Korrektur:** `solution: '$t_{Erde} = 2·6/0,8 = 15$ J, $τ = 15·\\frac{3}{5} = 9$ J, $t_{Erde} − τ = 15 − 9 = 6$ J'`. Geprüft mit dem echten `firstStep`: Hinweis `t_Erde = 2·6/0,8`, verrät das Ergebnis nicht.
- **Status:** offen

### w4-05 · Schularbeit B3: Der erste Schritt des Lösungswegs hat keinen Ansatz
- **Art:** Text (Lösungsweg)
- **Befund:** Der erste Schritt nennt nur das Zwischenergebnis. Deshalb zeigt „So fängt die Rechnung an“ `t_Erde = 20` statt des Ansatzes.
- **Ort:** `public/js/w4/boss.js:71`
- **Zitat:** `solution: '$t_{Erde} = 20$ J, $τ = 20/1,25 = 16$ J'`
- **Warum falsch:** Es gilt dieselbe Regel wie bei w4-04. Der Ansatz 12/0,6 steht nur im Tipp, nicht im Lösungsweg.
- **Beleg:** Echtes `firstStep` → `So fängt die Rechnung an: t_Erde = 20`. Rechnung: 12/0,6 = 20 J, 20/1,25 = 16 J (Antwort 16 ± 0,2 stimmt).
- **Korrektur:** `solution: '$t_{Erde} = 12/0,6 = 20$ J, $τ = 20/1,25 = 16$ J'`. Geprüft mit dem echten `firstStep`: Hinweis `t_Erde = 12/0,6`.
- **Status:** offen

### w4-06 · Rezept: Die Sternreise trägt kein Etikett „Standardbeispiel“ (unsicher)
- **Art:** Text
- **Befund:** Die Rezept-Vorlage „Sternreise“ hat `std: false` und bekommt deshalb kein Etikett „Standardbeispiel“. Die Vorlagen „Station“ und „Garage“ haben eines.
- **Ort:** `public/js/w4/rezept.js:41`
- **Zitat:** `key: 'trip', title: 'Sternreise', std: false,`
- **Warum falsch (unsicher):** Die README sagt: „Standardbeispiel … im Spiel als ‚Standardbeispiel‘ gekennzeichnet (Welt 4: Garage, Sternreise, Station)“. Auch `raumschiff.js:3`/`:68` und `spick.js:22`/`:70` nennen die Sternreise ein Standardbeispiel. Unsicher ist der Befund, weil die Rezept-Sternreise Zufallszahlen hat. Das gilt aber genauso für die Station (`std: true`). Ist die Sternreise hier mit Absicht ohne Etikett, sollte die Station es auch nicht tragen.
- **Beleg:** `rezept.js:41` hat `std: false`, `:91` (Station) und `:187` (Garage) haben `std: true`. Nur bei `task.std` zeigt `:284` das Etikett an.
- **Korrektur:** `key: 'trip', title: 'Sternreise', std: true,`
- **Status:** offen

## Geprüft

**Dateien:** `w4.js`, `physics.js`, `comic.js`, `garage.js`, `raumschiff.js`, `zwillinge.js`, `rezept.js`, `gericht.js`, `errors.js`, `boss.js`, `spick.js` (alle in `public/js/w4/`) sowie `test/w4.test.mjs`. Alle 21 Tests sind grün.

**Aufgaben und Inhalte:**
- **physics.js:** Lorentz-Transformation, `garage` (Uhren an den Toren, im Auto), `trip` (Vorlauf βL₀), `twins`/`twinState` (t_Erde jetzt = t ∓ βx), `greetings` (Dopplerfaktor k = √((1+β)/(1−β)), Umkehr für Einstein sichtbar bei t = L₀/β + L₀), `station`. Alles nachgerechnet und richtig.
- **Formelheft (w4.js):** Formeln w4-reise (10 J / 6 J / 4,8 Lj), w4-zwillinge (20 − 12 = 20·(1 − 3/5) = 8) und w4-sprung (2·0,8·8 = 12,8; 3,6 + 12,8 + 3,6 = 20). Alle richtig.
- **Comic:** alle 13 Bilder und ihre Fragen sind richtig. Dazu gehören der Myonen-Ring (γ ≈ 29,3, β ≈ 0,9994, 64 µs, 10¹⁸ g als Eigenbeschleunigung), Hafele–Keating (−59 / +273 ns) und die Grüße (2 + 18 bzw. 6 + 6, Umkehr sichtbar bei 18 J).
- **Garage:** Antworten 3 · 2,4 · 4,17 ± 0,13 · 10,83 ± 0,3 · 0,6 ± 0,006, Zeitstempel 12,5/16,7 ns und 10,0/20,8 ns, Uhren an den Toren, Bonus „hintere Uhr“ 10,7 ns. Alles richtig.
- **Raumschiff:** Tabelle ROWS, Fehlermeldungen der Prüfung, Q4 6,4 ± 0,1, alle MC-Fragen und die Formeln auf der Canvas. Alles richtig.
- **Zwillinge:** Q1 8 ± 0,1, Q2 12,8 ± 0,13, Q3 (MC), Regler-Aufgabe γ = 2 (0,86–0,87 c), L = 15 Lj für 10 J Unterschied, LOCKS, Bonus-Frage (12 Grüße, Umkehr bei 18 J). Alles richtig bis auf den Klang (w4-01).
- **Rezept:** alle 4 Vorlagen mit dem ganzen Wertebereich:
  - Sternreise: L ∈ {4, 6, 8, 10, 12, 15} × β ∈ {0,6; 0,8}
  - Station: L₀ ∈ {120, 150, 180, 240, 300} × β
  - Zwillinge: L ∈ {3, 4, 5, 6, 8, 10, 12} × β
  - Garage: 8 Tripel

  Dazu jeweils Antwort, Toleranz, Rundung, Prüfungen und Lösungshinweise. Kein Hinweis verrät das Ergebnis.
- **Gericht:** alle 9 Fälle sind richtig, darunter Myon 660 m / γ ≈ 22,4 / 447 m und die Zeitanalyse im Tunnel.
- **Fehlerjagd (errors.js):** alle 11 Einträge sind richtig.
- **Schularbeit (boss.js):**
  - Teil A–D, Gesamt 8 + 12 + 8 + 9 = 37 P, Wiederholung 7 von 37 P = 18,9 % (≈ 20 %).
  - Notenschlüssel 87,5 / 75 / 62,5 / 50 % wie in W1/W2, Sterne ab 90 / 70 %.
  - Alle MC-Schlüssel und „Warum“-Texte richtig, außer A1 (w4-02).
  - Rechenwerte B/C richtig: 60, 600, 16, 9,6, 6, 0,8, 10, 8, 4,8, 3,6.
  - Erklär-Schlüssel richtig.
- **Spickzettel:** alle Zahlen und Formeln sind richtig.

**Sprachregeln:** Durchsucht nach „gesehen/sieht/sehen“, „um γ“ und „bewegte(r) Beobachter“. „sehen“ kommt nur bei Licht, Doppler und Grüßen vor. Jedes „um“ meint einen Unterschied in Jahren oder Metern, nie „um γ“. Kein Verstoß.

**Klänge:**
- `w4Gate` (Garage): E1 links mit Tonhöhe 1, E2 rechts mit 1,5. Die Reihenfolge stimmt im jeweils gewählten System, der Zeitpunkt folgt dem Überschreiten von t_E1/t_E2. Richtig.
- `w4Greet`: Die Raten stimmen (1/k bzw. k pro Jahr, bei 0,8 c 1/3 bzw. 3). Fehler nur beim letzten bzw. beim Umkehr-Gruß (w4-01).
- Beide Klänge haben `cls: 'phys'` und `vary: false`. Ein reiner Stimmungsklang, der beschriftet werden müsste, kommt in W4 nicht vor.

**Beobachtungen ohne Befund:**
- Der Ausdruck `when: Math.max(0, (g.recvEarthTime - prevT) / spd - dt)` in `zwillinge.js:107` ist immer 0, die Verzögerung beträgt also höchstens ein Bild.
- In `boss.js:80` (B6) zeigt „So fängt die Rechnung an“ `γ_min = 5/3`. Das ist ein Zwischenschritt, der auch im Tipp steht, nicht das Ergebnis 0,8.
- `W4.num/ns/yr` in `w4.js` geben über `fmt`/`fmtFix` aus statt über `fmtQty`/`fmtSig`. Einen sichtbaren Fehler (z. B. „0 µs“) habe ich nicht gefunden.
- `rezept.js:71` enthält eine doppelte Prüfung (`near(v, T.tau * g)` = t_Erde). Sie schadet nicht.
