# Gegenprüfung Welt 4 (zu `w4-befunde.md`)

Gegenprüfer: Opus, adversarial · Stand: `release/2.0` (414e0f9). `public/js/w4/` ist seit 6470599 unverändert (`git diff 6470599 HEAD -- public/js/w4` ist leer). Datum: 08.12.2026.

**Methode:** Ich habe jeden Befund unabhängig zu widerlegen versucht:
- eigene Simulation der Original-Schleife in Node mit `physics.js`,
- Messung im Browser (Playwright, `:8792`),
- Test jeder Korrektur, ohne das Repo zu ändern: Die geänderte Datei wurde nur im Browser per `page.route` ausgeliefert, außerdem lief eine gepatchte Kopie unter `node --test`.

Geändert habe ich nur diese Datei.

**Ergebnis:** 6 Befunde. 6 bestätigt, 0 widerlegt, 0 teilweise. Dazu ein Hinweis außerhalb des Auftrags (nicht gezählt).

**Alle Korrekturen zusammen:** In einer Kopie von `public/` und `test/` angewendet. `node --test test/w4*.test.mjs test/w5*.test.mjs test/ui*.test.mjs test/fehler*.test.mjs` ergibt 62/62 grün. Das Repo selbst ergibt 227/227 grün.

---

### w4-01 · Zwillinge, Bonus Grüße: Der letzte Gruß an Einstein erklingt nie
- **Befund:** Wegen Gleitkomma-Rauschens liegt `recvEarthTime` des letzten Grußes an Einstein knapp über `tEarth`. `T` wird auf `tEarth` begrenzt, deshalb fehlt dieser Ding, während Anzeige und Bonus-Frage alle Grüße zählen.
- **Ort:** `public/js/w4/zwillinge.js:107` (Begrenzung `:98`, Anzeige `:216`, Zähler mit `eps` in `public/js/w4/physics.js:117`)
- **Beleg:**
  - **Eigene Simulation** der Zeilen 95–109 bei 60 Bildern/s:
    ```
    L=8 b=0.8:   Original E 11/12 (Anzeige 12), Z 20/20 | Korrektur E 12, Z 20
                 fehlt E: n=12 recv=20.000000000000004 (tEarth = 20)
    L=6 b=0.8:   Original E 8/9 (Anzeige 9)            | Korrektur E 9
    L=3.5 b=0.28: Original E 23/24                      | Korrektur E 24
    Raster aller Reglerwerte (6981 Kombinationen): Einstein fehlt ein Ding in 15, Zweistein in 0;
    mit Korrektur stimmt jede Kombination exakt (keine doppelten, keine fehlenden Dings).
    ```
  - **Browser** (`#w4-zwillinge`, Bonus an, „Von vorn“, `Sound.play` mitgezählt): `E: 11, Z: 20`. Die Seite zeigt gleichzeitig „Einstein hat 12 von 12 erhalten“.
  - **Mit der Korrektur** (nur im Browser per `page.route` eingesetzt): 8 Lj ergibt `E: 12, Z: 20`, 6 Lj ergibt `E: 9, Z: 15`.
  - **Widerlegungsversuch:** Gehört der letzte Gruß vielleicht nicht mehr dazu, weil er „beim Wiedersehen“ ankommt? Nein. `physics.js` zählt ihn (`count` mit `eps`), die Bonus-Frage (`zwillinge.js:338`) verlangt 12, und das Formelheft rechnet 6 + 6. Der Klang widerspricht also der eigenen richtigen Antwort.
  - **Nebenaspekt des Prüfers** (Zweisteins Gruß am Umkehrpunkt erklingt erst nach den 2,6 s Sprung-Animation): Den habe ich reproduziert, in 25 Kombinationen. Physikalisch ist das kein Fehler, denn Empfang und Umkehr sind dasselbe Ereignis, und die Erdzeit steht während der Animation still. Es passt aber nicht zum Zähler, der den Gruß schon während des Sprungs zählt. Die Korrektur behebt das mit, ohne Nebenwirkung.
- **Status:** bestätigt
- **Korrektur-Vorschlag** (`zwillinge.js:107`, eine Zeile):
  - alt: `for (const g of arr) if (g.recvEarthTime > prevT && g.recvEarthTime <= T) Sound.play('w4Greet', …`
  - neu: `for (const g of arr) if (g.recvEarthTime > prevT + 1e-9 && g.recvEarthTime <= T + 1e-9) Sound.play('w4Greet', …`
  - Der Rest der Zeile bleibt. Die Toleranz ist dieselbe wie `eps` im Zähler in `physics.js`.
- **Changelog:** „Welt 4, Zwillinge (Bonus Grüße): Der letzte Gruß an Einstein ist jetzt auch zu hören. Wegen eines Rundungsfehlers fehlte ein ‚Ding‘, obwohl die Anzeige alle Grüße zählte.“

### w4-02 · Schularbeit A1: Ablenker samt „Warum“ behauptet, kein Signal könne genau so schnell wie Licht sein
- **Befund:** Der Ablenker sagt „kein Signal … auch nicht genau so schnell wie das Licht“. Das „Warum“ nennt das eine Folgerung der Theorie, obwohl ein Lichtsignal genau mit $c$ läuft.
- **Ort:** `public/js/w4/boss.js:15`
- **Beleg:**
  - **Physik:** Ein Lichtsignal ist ein Signal und läuft nach Postulat 2 (Option 1 derselben Frage) genau mit $c$. Die Aussage ist also falsch. Aus der Theorie folgt nur: kein Signal schneller als $c$, und kein Körper mit Masse erreicht $c$.
  - **Wirkung:** Das „Warum“ lautet „Das folgt erst aus der Theorie, ist aber kein Postulat.“ Es bestätigt damit den Inhalt und kritisiert nur die Einordnung.
  - **Widerlegungsversuch:** Ein Ablenker darf falsch sein. Hier wird der falsche Teil aber im „Warum“ als Ergebnis der Theorie verkauft. Wer das liest, lernt den Fehler mit.
  - **Längen der Optionen:** 114 / 120 / alt 105 / neu 110 Zeichen, bleibt also ausgewogen.
- **Status:** bestätigt
- **Korrektur-Vorschlag** (nur `t`, das `why` bleibt):
  - alt: `'Kein Körper und kein Signal kann schneller als das Licht sein, auch nicht genau so schnell wie das Licht.'`
  - neu: `'Kein Signal kann schneller als das Licht sein, und kein Körper mit Masse erreicht je die Lichtgeschwindigkeit.'`
- **Changelog:** „Welt 4, Schularbeit A1: Ein Ablenker behauptete, kein Signal könne genau so schnell wie Licht sein. Ein Lichtsignal ist aber genau so schnell. Jetzt heißt es: Kein Signal ist schneller als Licht, und kein Körper mit Masse erreicht die Lichtgeschwindigkeit.“
- **Hinweis an den Lead (außerhalb des Auftrags, nicht gezählt):** Derselbe Fehler steht sinngleich in `public/js/w1/boss.js:43` und `public/js/w2/boss.js:14` („Kein Körper und kein Signal **erreicht** oder überschreitet die Geschwindigkeit $c$“, mit demselben „Warum“). Phase 1 prüft W1/W2 nicht. Korrigiert man nur W4, bleibt die falsche Aussage in zwei Schularbeiten stehen. Vorschlag dort: „… Kein Signal ist schneller als $c$, und kein Körper mit Masse erreicht $c$.“

### w4-03 · Schularbeit: Fehlversuche zählen nach dem Neuladen nicht mehr
- **Befund:** Die W4-Schularbeit zählt Fehlversuche nur in der offenen Karte (`mcq`/`numq` intern). Nach dem Neuladen bringt der nächste richtige Versuch wieder volle Punkte. Alle anderen Schularbeiten sichern das über `liveMiss` ab.
- **Ort:** `public/js/w4/boss.js:191`, `:197–198`, `:207`, Speicher `:154`
- **Beleg:**
  - **Code:**
    - `mcq` (`public/js/ui.js:197 ff.`) hält `mistakes` nur lokal.
    - `grep -c "liveMiss\|missOf"` zählt in w1/2/3/5/6/7/8/9 `boss.js` je 8 Treffer, in w4 0.
    - Der Kopf der Arbeit (`:144`) verspricht: „Beim 1. Versuch gibt es volle Punkte, danach weniger.“
  - **Browser:** falsche Option bei Aufgabe 1, neu laden, richtige Option:
    ```
    w4 | Zwischenstand nach Fehlversuch: null                              | nach Neuladen + richtig: 1 / 1 P
    w2 | Zwischenstand nach Fehlversuch: {"miss":{"mc0":1},…}              | nach Neuladen + richtig: 0,5 / 1 P
    ```
  - **Mit der Korrektur** (nur im Browser per `page.route` eingesetzt):
    ```
    A1 (mc0) | miss {"mc0":1} | nach Neuladen + richtig: 0,5 / 1 P
    B1 (r0)  | miss {"r0":1}  | nach Neuladen + richtig: 1 / 2 P
    C2 (c1)  | miss {"c1":1}  | nach Neuladen + richtig: 0,5 / 1 P
    ```
    Keine Seitenfehler.
- **Status:** bestätigt
- **Korrektur-Vorschlag** (`public/js/w4/boss.js`, Muster wie `w2/boss.js:114–117/138/175–186`, sechs Stellen, jede passt genau einmal):
  1. Nach `const ek = Object.assign({}, sv.ek || {});` einfügen:
     ```js
     // Fehlversuche je Aufgabe, sofort gespeichert: Nach dem Neuladen gibt es dafür nicht wieder volle Punkte
     const miss = Object.assign({}, sv.miss || {});
     const missOf = key => miss[key] || 0;
     const addMiss = key => d => { miss[key] = missOf(key) + d; persist(); };
     ```
  2. `:154`: `ek: Object.assign({}, ek), at: …` → `ek: Object.assign({}, ek), miss: Object.assign({}, miss), at: …`
  3. Teil A (`:191–192`):
     ```js
     const key = 'mc' + i;
     const card = mcq({ q: m.q, opts: m.opts, hint: m.hint, done: was(key), onDone: () => t.setPts(missOf(key) === 0 ? 1 : missOf(key) === 1 ? .5 : 0) });
     askCtx(card, { lab: false }, false);
     if (!was(key)) liveMiss(card, addMiss(key));
     ```
     `t = task('mc' + i, …)` darf bleiben.
  4. Teil B (`:198`):
     - `mis === 0 ? 2 : mis === 1 ? 1 : .5` → `missOf('r' + i) === 0 ? 2 : missOf('r' + i) === 1 ? 1 : .5`
     - nach dem folgenden `askCtx(card, { lab: false }, false);` einfügen: `if (!was('r' + i)) liveMiss(card, addMiss('r' + i));`
  5. Teil C (`:207`): `r.pts * (mis === 0 ? 1 : mis === 1 ? .5 : …)` → `r.pts * (missOf(key) === 0 ? 1 : missOf(key) === 1 ? .5 : r.type === 'mc' ? 0 : .25)`
  6. Teil C (nach `:213`, `askCtx` nach `W4.scene(…)`): einfügen `if (!was(key)) liveMiss(card, addMiss(key));`

  Teil D (Erklären) braucht nichts, dort gibt es keine Fehlversuche.
- **Changelog:** „Welt 4, Schularbeit: Falsche Versuche zählen jetzt auch nach dem Neuladen, wie in allen anderen Schularbeiten. Vorher gab es nach dem Neuladen für eine schon falsch beantwortete Aufgabe wieder volle Punkte.“

### w4-04 · Schularbeit B5: Lösungsweg ohne Ansatz
- **Befund:** Der Lösungsweg nennt nur Zwischenergebnisse und das Ergebnis, ohne Rechnung. „So fängt die Rechnung an“ zeigt deshalb `t_Erde = 15` statt eines Ansatzes.
- **Ort:** `public/js/w4/boss.js:77`
- **Beleg:**
  - **Echtes `firstStep`** (`ui.js:345`, in Node per vm wie `test/ui.test.mjs`):
    - alt `"$t_{Erde} = 15$"`
    - neu `"$t_{Erde} = 2·6/0,8$"`
  - **Rechnung:** 2·6/0,8 = 15 J, 15·3/5 = 9 J, 15 − 9 = 6 J. Die Antwort 6 ± 0,1 stimmt.
  - **Widerlegungsversuch:** Der harte Teil der Regel („nie das Ergebnis“) ist nicht verletzt, 15 ist nicht die gesuchte 6. Verletzt ist aber die Form „Größe = Ansatz = Ergebnis“ (README, Aufgaben). Ein Scan aller statischen `solution`-Texte in `public/js/w1–w9` nach „erste Formel = nur Größe = Zahl“ findet **genau 2 Stellen im ganzen Spiel**: diese und B3 (w4-05). Es handelt sich also um Ausreißer und nicht um geduldeten Stil.
- **Status:** bestätigt (Regelverstoß beim Lösungsweg, kein Physikfehler)
- **Korrektur-Vorschlag:**
  - alt: `solution: '$t_{Erde} = 15$ J, $τ = 9$ J, Unterschied $6$ J'`
  - neu: `solution: '$t_{Erde} = 2·6/0,8 = 15$ J, $τ = 15·\\frac{3}{5} = 9$ J, $t_{Erde} − τ = 15 − 9 = 6$ J'`
- **Changelog:** „Welt 4, Schularbeit B5: Der Lösungsweg zeigt jetzt die Rechnung ($t_{Erde} = 2·6/0,8 = 15$ J …), nicht nur die Zwischenergebnisse.“

### w4-05 · Schularbeit B3: Erster Schritt des Lösungswegs ohne Ansatz
- **Befund:** Der erste Schritt nennt nur `t_Erde = 20`. „So fängt die Rechnung an“ zeigt deshalb ein Zwischenergebnis statt `12/0,6`.
- **Ort:** `public/js/w4/boss.js:71`
- **Beleg:**
  - **Echtes `firstStep`:** alt `"$t_{Erde} = 20$"`, neu `"$t_{Erde} = 12/0,6$"`.
  - **Rechnung:** 12/0,6 = 20 J, 20/1,25 = 16 J. Die Antwort 16 ± 0,2 stimmt.
  - **Widerlegungsversuch:** wie bei w4-04, das ist die zweite der zwei Ausreißer-Stellen.
- **Status:** bestätigt (Regelverstoß beim Lösungsweg, kein Physikfehler)
- **Korrektur-Vorschlag:**
  - alt: `solution: '$t_{Erde} = 20$ J, $τ = 20/1,25 = 16$ J'`
  - neu: `solution: '$t_{Erde} = 12/0,6 = 20$ J, $τ = 20/1,25 = 16$ J'`
- **Changelog:** „Welt 4, Schularbeit B3: Der Lösungsweg beginnt jetzt mit der Rechnung $t_{Erde} = 12/0,6$ statt gleich mit dem Zwischenergebnis.“

### w4-06 · Rezept-Trainer: Sternreise ohne Etikett „Standardbeispiel“
- **Befund:** Die Rezept-Vorlage „Sternreise“ hat `std: false`. Station und Garage tragen das Etikett, obwohl die README die Sternreise ausdrücklich unter den Standardbeispielen nennt.
- **Ort:** `public/js/w4/rezept.js:41` (Vergleich `:91`, `:187`, Anzeige `:284`)
- **Beleg:**
  - **Widerlegungsversuch 1: Zufallszahlen.** Vielleicht fehlt das Etikett, weil die Rezept-Sternreise Zufallszahlen hat und kein festes Beispiel ist. Das trägt nicht: Station (`L₀ ∈ {120 … 300}`) und Garage (8 Tripel) sind ebenso zufällig und haben `std: true`.
  - **Widerlegungsversuch 2: Die README meint nur den Raumschiff-Modus.** Auch das trägt nicht:
    - Die Station gibt es **nur** im Rezept (`grep -i station public/js/w4/*.js` außerhalb von `rezept.js`: nur `physics.js`). Die README-Aufzählung „Garage, Sternreise, Station“ meint also gerade auch die Rezept-Karten.
    - Die Garage ist im Modus und im Rezept gekennzeichnet.
    - Die Sternreise ist im Modus `raumschiff.js:68` und im Spickzettel `spick.js:22` gekennzeichnet, nur im Rezept nicht.
  - **Herkunft:** Die Git-Geschichte zeigt keine Absicht. `std` kommt mit dem Erstimport acd95e5, ohne Kommentar.
- **Status:** bestätigt (Kennzeichnung, Inhalt unverändert)
- **Korrektur-Vorschlag:** `key: 'trip', title: 'Sternreise', std: false,` → `key: 'trip', title: 'Sternreise', std: true,`
- **Changelog:** „Welt 4, Rezept-Trainer: Auch die Sternreise ist jetzt als ‚Standardbeispiel‘ gekennzeichnet, wie Garage und Station. Im Schulbuch können die Zahlen anders sein.“

---

## Anforderungen an den Lead
Keine Änderung an Lead-Dateien nötig. Alle Korrekturen liegen in `public/js/w4/`. Den Hinweis zu W1/W2 (gleicher Ablenker wie w4-02) bitte selbst entscheiden: Diese Welten liegen außerhalb der Phase-1-Prüfung.
