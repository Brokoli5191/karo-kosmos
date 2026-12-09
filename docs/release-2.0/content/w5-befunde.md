# Welt 5 – Inhaltsprüfung (Phase 1)

Prüfer: Opus-Inhaltsprüfer Welt 5 · Stand: `6470599` (Checkout `/home/user/kk-base`, nur gelesen) · Datum: 08.12.2026

Geprüft wurden Physik, Lehrtexte, Antwortschlüssel, Zahlen, Lösungswege, Zufallsaufgaben, Formelheft, Schularbeit und Physik-Klänge des Dopplereffekts (Schall, Licht, Rot- und Blauverschiebung). Gemeldet werden nur echte Fehler. Grenzfälle sind als „unsicher“ markiert.

## Übersicht

| ID | Art | Ort | Kurz | Status |
|---|---|---|---|---|
| w5-01 | Text (Grammatik) | `public/js/w5/licht.js:48` | „auch aus ihrer Sicht“: „ihrer“ hat keinen Bezug | offen |
| w5-02 | Text (Aufgabenstellung) | `public/js/w5/trainer.js:57` | Umkehraufgabe sagt nicht, dass du stehst, obwohl genau davon die Formelwahl abhängt | offen |
| w5-03 | Text (Sachangabe), **unsicher** | `public/js/w5/spektrum.js:122`, `public/js/w5/spick.js:53` | 51 Pegasi: „einige m/s“, tatsächlich rund 56 m/s | offen |
| w5-N1 | Nebenbefund Klang-Technik (kein Inhaltsfehler, P3) | `public/js/w5/labor.js:443–446` | Sirene bleibt nach Tab-Wechsel während der Vorbeifahrt stumm | offen |

Zahl der Befunde je Art: Physikfehler 0 · falscher Schlüssel 0 · Rechenfehler 0 · Sprachregel 0 · Text 3 (davon 1 unsicher). Dazu ein technischer Nebenbefund.

---

## Befunde

### w5-01 · Text (Grammatik) · „ihrer“ ohne Bezug
- **Befund:** Die richtige Option der Lichtfrage „Gleiche Relativgeschwindigkeit, andere Sicht“ sagt „auch aus ihrer Sicht“. Im Fragestamm gibt es keine Person und kein weibliches Nomen, auf das sich „ihrer“ sinnvoll beziehen kann.
- **Ort:** `public/js/w5/licht.js:48`
- **Zitat:** „Wieder um den Faktor $\\sqrt{3} ≈ 1{,}73$, auch aus ihrer Sicht.“
- **Warum falsch:** Der Stamm (Zeile 45) spricht vom „System des Raumschiffs“ und vom Raumschiff, beides Neutrum. Die einzigen weiblichen Nomen sind „Relativgeschwindigkeit“, „Sicht“ und „Frequenz“, und keines davon hat eine Sicht. Gemeint ist das System des Raumschiffs. Die Physik stimmt: k = √(1,5/0,5) = √3 ≈ 1,732 in beiden Systemen.
- **Beleg:** `sed -n 44,50p public/js/w5/licht.js`. Stamm: „Im System des Raumschiffs ruht das Raumschiff, und du fliegst mit $0{,}5·c$ auf es zu.“
- **Korrekturvorschlag (wörtlich):** `{ t: 'Wieder um den Faktor $\\sqrt{3} ≈ 1{,}73$, auch in diesem System.', ok: true, … }`. Das Warum bleibt unverändert.
- **Status:** offen

### w5-02 · Text (Aufgabenstellung) · Umkehraufgabe lässt offen, ob du stehst
- **Befund:** In der Rechen-Trainer-Aufgabe „Wie schnell fährt die Rettung?“ steht nicht, dass du gegenüber der Luft ruhst. Die erste Karte fragt aber genau danach: „Welche Formel stellst du nach $v$ um?“. Ihr Tipp lautet: „Wer bewegt sich gegenüber der Luft, Quelle oder Beobachter?“.
- **Ort:** `public/js/w5/trainer.js:57` (`t.type === 'soundInv'`, Kontext beider Karten)
- **Zitat:** „Die Sirene einer Rettung hat im Stand die Frequenz $f = …$ Hz. Die Rettung fährt geradlinig auf dich zu, und du hörst $f' = …$ Hz. Die Luft ruht, Schallgeschwindigkeit $c = 343$ m/s.“
- **Warum falsch:** Beim Schall hängt die Formel davon ab, wer sich gegenüber der Luft bewegt. „Fährt auf dich zu“ beschreibt nur die Relativbewegung. Ohne die Angabe, dass du stehst, ist die Beobachter-Formel nicht ausgeschlossen, und die gilt hier als falsch: Rückmeldung in Zeile 61, „Das wäre richtig, wenn du auf die stehende Rettung zufährst“. Die beiden anderen Schall-Aufgaben desselben Modus legen das ausdrücklich fest, nämlich `trainer.js:32` „Du stehst neben den Gleisen …“ und `trainer.js:43` „Die Sirene steht neben den Gleisen …“. Ebenso die Schularbeit, `boss.js:18`: „du stehst direkt am Straßenrand“.
- **Beleg:** `sed -n 30,60p public/js/w5/trainer.js`. Die Musterlösung rechnet mit der Quellformel, v = c·(1 − f/f′).
- **Korrekturvorschlag (wörtlich):** ``const ctxText = `Die Sirene einer Rettung hat im Stand die Frequenz $f = ${t.f}$ Hz. Die Rettung fährt geradlinig auf dich zu, du stehst am Straßenrand und hörst $f' = ${n1(t.fHeard)}$ Hz. Die Luft ruht, Schallgeschwindigkeit $c = 343$ m/s.`;``
- **Status:** offen

### w5-03 · Text (Sachangabe) · **unsicher** · 51 Pegasi wackelt mit einigen zehn m/s
- **Befund:** Bonus-Text und Spickzettel sagen, der Stern wackle durch den Planeten „mit einigen m/s“, und nennen 51 Pegasi als Beispiel. Bei 51 Pegasi sind es rund 56 m/s, also einige zehn m/s.
- **Ort:** `public/js/w5/spektrum.js:122` und `public/js/w5/spick.js:53`
- **Zitat:** „Der Stern wackelt durch den Planeten nur mit einigen m/s hin und her. So wurde 1995 der erste Planet bei einem sonnenähnlichen Stern entdeckt (51 Pegasi b, …)“ bzw. „Exoplaneten: Der Stern wackelt mit einigen m/s, entdeckt 1995 bei 51 Pegasi.“
- **Warum falsch:** Die Radialgeschwindigkeits-Amplitude von 51 Peg beträgt K ≈ 56 m/s (Mayor & Queloz 1995: rund 59 m/s). Das ist eine Größenordnung mehr als „einige m/s“. Zum Vergleich: Jupiter bewegt die Sonne mit ≈ 12,5 m/s, die Erde mit ≈ 0,09 m/s. Unsicher, weil „einige m/s“ für Planeten allgemein vertretbar ist. Falsch wird der Satz erst durch die Verbindung mit dem genannten Beispiel.
- **Beleg:** Literaturwert K(51 Peg b) ≈ 55,9 m/s. Mit Δλ = λ·v/c ergibt sich bei Hα (656,3 nm) und 56 m/s eine Verschiebung von Δλ ≈ 1,2·10⁻⁴ nm.
- **Korrekturvorschlag (wörtlich):** `spektrum.js:122`: „Der Stern wackelt durch den Planeten nur mit einigen bis einigen zehn m/s hin und her (51 Pegasi: rund 56 m/s). So wurde 1995 …“. `spick.js:53`: „Exoplaneten: Der Stern wackelt mit einigen bis einigen zehn m/s, entdeckt 1995 bei 51 Pegasi (rund 56 m/s).“
- **Status:** offen

### w5-N1 · Nebenbefund Klang-Technik (kein Inhaltsfehler, P3) · Sirene bleibt nach Tab-Wechsel stumm
- **Befund:** Geht der Tab während der Vorbeifahrt in den Hintergrund, beendet `Sound.stopHolds()` den Dauerklang. Bei der Rückkehr läuft die Vorbeifahrt weiter, denn `playingB` bleibt `true`, und die Schaltfläche zeigt weiter „Pause“. `tone` zeigt aber noch auf das beendete Objekt mit `alive: false`, darum bleibt `tone.set(…)` wirkungslos. Der Rest der Vorbeifahrt ist stumm, bis man „Pause“/„Abspielen“ oder „Nochmal“ drückt.
- **Ort:** `public/js/w5/labor.js:443–446` (`tone`, `startTone`, `toneUpdate`), zusammen mit `public/js/core.js:887–889` (visibilitychange → `stopHolds()`) und `core.js:855` (`set` prüft `ctl.alive`)
- **Zitat:** `function toneUpdate(sm) { if (tone) tone.set(sm ? { f: sm.f, a: sm.a } : { a: 0 }); }`
- **Warum falsch:** Die Tonhöhe ist nie falsch, der Ton fehlt nur. Wer die Vorbeifahrt gerade anhört, bekommt nach dem Zurückwechseln Bild ohne Ton und hält das womöglich für einen Teil des Versuchs.
- **Beleg:** Aus dem Quelltext abgeleitet, nicht im Browser nachgestellt. `hold()` liefert `ctl` mit `alive: true`. `stop()` setzt `alive = false` und entfernt das Objekt aus `holds`. `set()` tut nur bei `ctl.alive` etwas. `labor.js` erzeugt den Klang nur in `startTone()` neu, also bei „Abspielen“ und „Nochmal“.
- **Korrekturvorschlag (wörtlich, nur in `labor.js`):** `function toneUpdate(sm) { if (playingB && tone && !tone.alive && !document.hidden) startTone(); if (tone) tone.set(sm ? { f: sm.f, a: sm.a } : { a: 0 }); }`
- **Status:** offen

---

## Geprüft

### Dateien (alle vollständig gelesen)
`public/js/w5/`: `w5.js`, `physics.js`, `kit.js`, `sprites.js`, `comic.js`, `labor.js`, `herleitung.js`, `licht.js`, `trainer.js`, `spektrum.js`, `gruss.js`, `errors.js`, `boss.js`, `spick.js` (14 Dateien, 3251 Zeilen). Dazu `test/w5.test.mjs`: `node --test test/w5*.test.mjs` ergibt 23 Tests, 23 bestanden, 0 fehlgeschlagen.

### Physik-Kern (`physics.js`)
- Schall bei ruhender Luft, c = 343 m/s. Quelle nähert sich: f·c/(c−v). Quelle entfernt sich: f·c/(c+v). Beobachter nähert sich: f·(c+v)/c. Beobachter entfernt sich: f·(c−v)/c. Alle Vorzeichen stimmen. Wellenlänge vor der Quelle (c−v)/f, dahinter (c+v)/f.
- Vorbeifahrt (`passAt`): f′ = f/(1 − (v/c)·cos θ), θ zum Zeitpunkt des Aussendens, mit Empfangszeit aus der Laufzeit. Weit weg ergeben sich die Formeln, beim Vorbeifahren der Originalton, mit seitlichem Abstand kein Sprung.
- Licht: k = √((1+β)/(1−β)). Herleitung im Beobachtersystem f/(γ(1+β)) und im Quellsystem γf(1−β) liefern dasselbe Ergebnis. Transversal f/γ.
- Rotverschiebung: z = Δλ/λ ≈ v/c für kleine v, exakt 1+z = k, Umkehrung β = (k²−1)/(k²+1). Radar: Δf ≈ 2vf/c, exakt Faktor k² = (c+v)/(c−v).
- Geburtstagsgrüße bei L = 8 Lj und β = 0,8, also k = 3: Zweistein empfängt 2 + 18 = 20 Grüße, Einstein 6 + 6 = 12. Einstein sieht die Umkehr bei 18 Jahren. Alle 6 `TWIN_TRIPS` ergeben ganzzahlige Grußzahlen.

### Zufallsaufgaben (Wertebereiche, Seeds 0–2999 für Rechen-Trainer und Spektrallinien)
- Schall-Quelle: f = 300–700 Hz in 20er-Schritten, 216–324 km/h. Beobachter: f in 50er-Schritten. Umkehraufgabe: f = 400–600 Hz, v = 20–40 m/s, rel = 1,5 %. Licht: β = 0,3–0,8, λ ∈ {405, 450, 532, 633} nm. Rotverschiebung: Stern ±60–400 km/s, Galaxie 900–9000 km/s, rel = 2 %. Radar: 24 bzw. 34 GHz bei 50–160 km/h.
- Spektrallinien: Galaxie z = 0,004–0,03, Doppelstern v = 40–150 km/s mit P = 2–20 d, Andromeda bei 655,64 nm (→ ≈ 300 km/s auf uns zu), Raumschiff k ∈ {1,5; 2; 3; 4}.
- Für jede Rechenfrage wurde die Lösung neu gerechnet und gegen Antwort, Toleranz, `checks` (keine Prüfung trifft die richtige Antwort) und Lösungsweg verglichen. Quell- und Beobachterformel liegen immer ≥ 3 % auseinander. Ein Fehler wurde nicht gefunden.

### Antwortschlüssel
Jede Multiple-Choice-Frage in Comic, Labor, Herleitung, Licht, Rechen-Trainer, Spektrallinien, Grußkarten, Fehlerjagd und Schularbeit wurde gelesen, jeweils mit jeder Option und jedem Warum. Jede Frage hat genau eine richtige Antwort, die Ablenker sind tatsächlich falsch, und die Warum-Texte stimmen. Die Fehlerjagd hat je Karte genau eine falsche Zeile.

### Zahlen in festen Texten
- Comic (14 Bilder): 467,24 / 415,76 Hz (440 Hz, 20 m/s), 686 / 514,5 Hz, z = 0,2/656,3 ≈ 3·10⁻⁴ ↔ v ≈ 91 km/s, k = 3. Alles stimmt.
- Labor-Aufträge: 171,5 m/s → 686 Hz (der Regler ±1 % erlaubt 169,8–173,2 m/s), λ = 0,5 m, 228,67 Hz, 514,5 Hz, v für 467 Hz = 19,83 m/s (akzeptiert 18,5–21). Die Bonus-Texte zu Wind und Überschall stimmen.
- Formelheft (`w5.js`, 7 Formeln, mit Playwright auf Port 8800 angesehen): Beispiel 0,28·c ⇒ k = √(1,28/0,72) = 4/3, also λ′ = 4/3·λ bzw. 3/4·λ, und z = 1/3. Die Beispiele verraten keine Aufgabe.
- Lösungswege haben die Form „Größe = Ansatz = Ergebnis“. „So fängt die Rechnung an“ zeigt nie das Ergebnis (Test über alle Modi und die Schularbeit, dazu Stichproben mit `firstStep`). Zahlen werden über `fmtQty`/`fmtSig`/`fmt` ausgegeben.

### Schularbeit (`boss.js`)
- 37 Punkte = Teil A 8 + Teil B 14 + Teil C 6 + Teil D 9. Wiederholung 7 P = 18,9 % (Welt 1, 3 und 4 als Multiple Choice, Welt 2 und 4 als Rechnung).
- Lösungen: B1 521,67 Hz · B2 602,04 Hz · B3 900 nm · B4 100,56 km/s · B5 4000 Hz · B6 10 J · B7 4 J. Alle stimmen. Die Typfehler-Prüfungen treffen die Antwort nicht.
- Notenschlüssel 87,5 / 75 / 62,5 / 50 %, Sterne (≥ 90 → 3, ≥ 70 → 2), derivPts 6/4/2/1, Erklär-Punkte round(k/n·3·10)/10 und der Hinweistext sind identisch mit Welt 1 und Welt 2. Teil C hat dieselbe freie Gruppe wie der Herleitungs-Modus.

### Sprachregeln
- „sehen“ kommt nur beim Doppler bzw. beim Empfangen von Licht vor. Das ist erlaubt.
- Kein „um γ“, überall „um den Faktor …“. Keine Emojis. „Rettung“ statt „Krankenwagen“, wie im Test verlangt.
- „bewegter Beobachter“ beim Schall ist laut `test/w5.test.mjs:204` absichtlich erlaubt (Fachsprache: gegenüber der Luft). Deshalb kein Befund.

### Physik-Klänge
- Einziger Physik-Klang ist `w5Siren` (`w5.js:63`, `cls: 'phys'`, `vary: false`, `hold: true`). Die Tonhöhe ist exakt f′ aus `passAt` zum Empfangszeitpunkt. Die Lautstärke wird getrennt davon berechnet, a = min(1, r_ref/max(0,5; r)), also ∝ 1/r. Lauter heißt hier nicht höher.
- Mit Playwright auf Port 8800 gemessen (d = 0, v = 20 m/s): Es kommen nur 467,24 Hz und 415,76 Hz vor, der Sprung liegt beim Vorbeifahren. Das stimmt mit 440·343/323 und 440·343/363 überein.
- Reine Stimmungsklänge gibt es in Welt 5 nicht, sonst nur das UI-Geräusch `click`.

### Verworfen
- `errors.js:75` „Den Äther gibt es, er ist nur zu dünn, um ihn zu messen.“ mit dem Warum „Das war einer der Rettungsversuche.“: verworfen, denn Ätherhypothesen mit unbeobachtbarem Äther (Lorentz) waren tatsächlich Rettungsversuche.
- „bewegter Beobachter“: verworfen, siehe Sprachregeln.

### Anforderungen an den Lead
Keine. Alle Korrekturen liegen in `public/js/w5/` (Welt-Agent w5). Die Korrektur zu w5-N1 braucht keine Änderung an `core.js`.
