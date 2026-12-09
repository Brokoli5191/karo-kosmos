# Gegenprüfung Welt 5 (zu `w5-befunde.md`)

Gegenprüfer: Opus, adversarial · Stand: `release/2.0` (414e0f9). `public/js/w5/` ist seit 6470599 unverändert. `public/js/core.js` (Sound) wurde für 2.0 erweitert und deshalb im **aktuellen** Stand geprüft. Datum: 08.12.2026.

**Methode:** Ich habe jeden Befund unabhängig zu widerlegen versucht:
- Code gelesen,
- eigene Rechnung (`node -e`),
- Messung im Browser (Playwright, `:8792`),
- Test der Korrekturen ohne Änderung im Repo: per `page.route` im Browser und mit `node --test` auf einer gepatchten Kopie.

Geändert habe ich nur diese Datei.

**Ergebnis:** 4 Befunde (3 Inhalt + 1 Nebenbefund). 2 bestätigt (w5-01, w5-N1), 1 teilweise (w5-03), 1 widerlegt (w5-02).

**Alle Korrekturen zusammen:** In einer Kopie angewendet. `node --test test/w4*.test.mjs test/w5*.test.mjs test/ui*.test.mjs test/fehler*.test.mjs` ergibt 62/62 grün.

---

### w5-01 · Licht: „auch aus ihrer Sicht“ ohne Bezugswort
- **Befund:** In der richtigen Option der Frage „Gleiche Relativgeschwindigkeit, andere Sicht“ hat „ihrer“ kein Bezugswort.
- **Ort:** `public/js/w5/licht.js:48`
- **Beleg:**
  - **Der Stamm (`:45`)** nennt nur „System des Raumschiffs“, „Raumschiff“ (beide Neutrum) und „du“.
  - **Mögliche Bezüge:** Weiblich sind nur „Relativgeschwindigkeit“, „Sicht“ und „Frequenz“, und keines davon hat eine Sicht. Einen Plural gibt es nicht, und das höfliche „Ihrer“ wäre großgeschrieben.
  - **Widerlegungsversuch:** Vielleicht bezieht sich „ihrer“ auf „andere Sicht“. Dann hieße es „aus der Sicht der anderen Sicht“, das ergibt keinen Sinn. Gemeint ist das System des Raumschiffs.
  - **Physik:** $k = \sqrt{1{,}5/0{,}5} = \sqrt 3 ≈ 1{,}732$ in beiden Systemen.
- **Status:** bestätigt (Text, kein Physikfehler)
- **Korrektur-Vorschlag:** `'Wieder um den Faktor $\\sqrt{3} ≈ 1{,}73$, auch aus ihrer Sicht.'` → `'Wieder um den Faktor $\\sqrt{3} ≈ 1{,}73$, auch in diesem System.'` Das „Warum“ bleibt.
- **Changelog:** „Welt 5, Licht: In einer Antwort stand ‚auch aus ihrer Sicht‘, ohne dass klar war, wessen Sicht gemeint ist. Jetzt heißt es ‚auch in diesem System‘.“

### w5-02 · Rechen-Trainer, Umkehraufgabe: „du stehst“ fehlt
- **Befund (des Prüfers):** Die Aufgabe „Wie schnell fährt die Rettung?“ sage nicht, dass du stehst. Deshalb sei die Beobachter-Formel nicht ausgeschlossen.
- **Ort:** `public/js/w5/trainer.js:57`
- **Beleg (Widerlegung):**
  - **Der Stamm** sagt: „Die Rettung **fährt** geradlinig auf dich zu … Die Luft ruht.“ Damit bewegt sich die **Quelle** gegenüber der Luft. Genau so definiert der Modus die richtige Wahl: `SND_SIT.srcA` = „fährt die Quelle gegenüber der Luft auf den Beobachter zu“ (`trainer.js:15`).
  - **Die Beobachter-Formel** gilt nur, wenn die Quelle in der Luft **ruht** (`SND_SIT.obsA` = „fährt der Beobachter auf die ruhende Quelle zu“). Das widerspricht „die Rettung fährt“. Sie ist also durch den Text ausgeschlossen, nicht offen.
  - **Der einzige ungenannte Fall**, dass auch du fährst, kommt unter den vier angebotenen Formeln nicht vor, und dafür fehlt jede Angabe zu deiner Geschwindigkeit. Ein unerwähnter Beobachter ruht, das ist die übliche Lesart.
  - **Die Formelwahl hat damit genau eine richtige Antwort.** Rückmeldung (`:61`) und „Warum“-Texte passen zum Stamm.
  - **Die Schwesteraufgaben** (`:32`, `:43`) sind ausführlicher, weil dort der Zug fährt und unklar wäre, wer gegenüber der Luft ruht. Ein Fehler ist die kürzere Fassung hier nicht.
- **Status:** widerlegt. Kein inhaltlicher Fehler, nach „Inhalt bleibt“ keine Änderung. Wer will, kann „du stehst am Straßenrand“ in Phase 5 (Textpolitur) ergänzen, nötig ist es nicht.
- **Korrektur-Vorschlag:** keiner
- **Changelog:** keiner

### w5-03 · Spektrallinien und Spickzettel: 51 Pegasi „wackelt mit einigen m/s“
- **Befund:** Bonus-Text und Spickzettel nennen „einige m/s“ und dazu 51 Pegasi als Beispiel. Bei 51 Pegasi sind es aber rund 56 m/s.
- **Ort:** `public/js/w5/spektrum.js:122`, `public/js/w5/spick.js:53`
- **Beleg:**
  - **Eigene Rechnung** der Kepler-Halbamplitude $K = (2πG/P)^{1/3}·m\sin i/(M_*+m)^{2/3}$:
    ```
    51 Peg b (P = 4,231 d, m sin i = 0,46 M_J, M* = 1,05…1,11 M_☉): K ≈ 54…56 m/s
    Jupiter → Sonne: 12,5 m/s      Erde → Sonne: 0,089 m/s
    Δλ(Hα, 56 m/s) = 1,2·10⁻⁴ nm
    ```
    Das passt zu den Literaturwerten: Mayor & Queloz 1995 K ≈ 59 m/s, heute ≈ 56 m/s. Für 51 Pegasi ist „einige m/s“ also rund 10-mal zu klein.
  - **Widerlegungsversuch, teilweise erfolgreich:**
    - **Spektrallinien:** Als **allgemeine** Aussage („nur mit einigen m/s“ im Gegensatz zu den 40–150 km/s des Doppelsterns in derselben Aufgabe) ist der Satz in `spektrum.js:122` vertretbar. Die Botschaft „m/s statt km/s“ stimmt, und für Jupiter-ähnliche Planeten sind es tatsächlich einige bis gut zehn m/s.
    - **Spickzettel:** Falsch wird es dort, wo der Satz direkt am Beispiel hängt. In `spick.js:53` steht „Der Stern wackelt mit einigen m/s, entdeckt 1995 bei 51 Pegasi“, das liest sich als Wert für 51 Peg.
  - **Die Korrektur des Prüfers** fügt eine neue Zahl hinzu („(51 Pegasi: rund 56 m/s)“). Das ist mehr als nötig. Minimal genügt die Spanne.
- **Status:** teilweise. Sachlich bestätigt, aber nur in Verbindung mit 51 Pegasi falsch. Die Korrektur ist enger gefasst, ohne neue Zahl.
- **Korrektur-Vorschlag:**
  - `spektrum.js:122`: „Der Stern wackelt durch den Planeten nur mit einigen m/s hin und her.“ → „Der Stern wackelt durch den Planeten nur mit einigen bis einigen zehn m/s hin und her.“
  - `spick.js:53`: `'Exoplaneten: Der Stern wackelt mit einigen m/s, entdeckt 1995 bei 51 Pegasi.'` → `'Exoplaneten: Der Stern wackelt mit einigen bis einigen zehn m/s, entdeckt 1995 bei 51 Pegasi.'`
- **Changelog:** „Welt 5, Spektrallinien und Spickzettel: Ein Stern wackelt durch seinen Planeten mit einigen bis einigen zehn m/s. Bei 51 Pegasi sind es rund 56 m/s, vorher stand nur ‚einige m/s‘.“

### w5-N1 · Labor, Vorbeifahrt: Sirene bleibt nach einem Wechsel in eine andere App stumm
- **Befund:** Wird die Seite während der Vorbeifahrt unsichtbar, beendet der Kern den Dauerklang. Nach der Rückkehr läuft die Vorbeifahrt weiter, und der Knopf zeigt „Pause“. `labor.js` setzt aber Werte nur noch auf dem beendeten Klang, deshalb bleibt die Sirene stumm.
- **Ort:**
  - `public/js/w5/labor.js:443–446`
  - Kern, **aktueller** Stand 2.0: `public/js/core.js:950–953` (`visibilitychange` → `stopHolds()`, beim Zurückkommen nur `resume()`) und `:899` (`set` wirkt nur bei `ctl.alive`).
  - Die Zeilenangaben des Prüfers (`887–889`, `855`) beziehen sich auf 6470599. Das Verhalten ist in 2.0 unverändert.
- **Beleg:**
  - **Browser:** `#w5-labor`, Vorbeifahrt, Vorhersagen gelöst, „Abspielen“. Dann wird ein Tab-Wechsel simuliert: `document.hidden` umgeschaltet und `visibilitychange` ausgelöst, 1,2 s danach gemessen. Gemessen wurden die Aufrufe von `Sound.hold` und von `ctl.set`.
    ```
    ORIGINAL      | vor Wechsel: holds 1, alive [true], set live 73 | nach Rückkehr: holds 1, alive [false], set live 0 / dead 72 | Knopf: Pause
    MIT Korrektur | vor Wechsel: holds 1, alive [true], set live 73 | nach Rückkehr: holds 2, alive [false,true], set live 72 / dead 0 | Knopf: Pause
    ```
    Keine Seitenfehler.
  - **Widerlegungsversuch:** Vielleicht startet der erweiterte 2.0-Kern Dauerklänge beim Zurückkommen neu. Das tut er nicht, siehe `core.js:952`. Damit ist der Befund im aktuellen Stand gültig.
  - **Einordnung:** Die Tonhöhe ist nie falsch, der Klang fehlt nur. Das ist ein technischer Fehler und kein Inhaltsfehler.
  - **Bei stummgeschaltetem Ton:** `Sound.hold` liefert dann sofort das Dummy, die Korrektur kostet pro Bild also nur eine Abfrage. Schaltet man den Ton mitten in der Fahrt wieder ein, setzt die Sirene sogar richtig wieder ein.
- **Status:** bestätigt (technisch, P3)
- **Korrektur-Vorschlag** (`labor.js:446`):
  - alt: `function toneUpdate(sm) { if (tone) tone.set(sm ? { f: sm.f, a: sm.a } : { a: 0 }); }`
  - neu: `function toneUpdate(sm) { if (playingB && tone && !tone.alive && !document.hidden) startTone(); if (tone) tone.set(sm ? { f: sm.f, a: sm.a } : { a: 0 }); }`
- **Changelog:** „Welt 5, Labor: Wechselst du während der Vorbeifahrt kurz in eine andere App, ist die Sirene danach wieder zu hören.“

---

## Anforderungen an den Lead
Keine. Alle Korrekturen liegen in `public/js/w5/`. Nur als Anmerkung zu w5-N1: Andere Modi mit `Sound.hold` könnten dasselbe Muster haben. Eine allgemeine Lösung im Kern (Dauerklänge nach `visibilitychange` wieder anmelden) wäre Sache des Leads. Geprüft habe ich das nicht, weil es außerhalb des Auftrags liegt.
