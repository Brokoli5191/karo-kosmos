# Welt 8: Gegenprüfung der Inhaltsbefunde (Phase 1)

Prüfgegenstand: `docs/release-2.0/content/w8-befunde.md` (8 Befunde). Code-Stand: `release/2.0` (414e0f9, Kernzeilen nachgeprüft auf 5135567); `public/js/w8/` und `test/w8.test.mjs` sind seit 6470599 unverändert (`git diff --stat 6470599 HEAD -- public/js/w8` ist leer).
Methode: Jeden Befund unabhängig am Code nachgeprüft und zu widerlegen versucht, mit eigener Rechnung (`node`), Simulation der Ausgaben und Physik-Argument. Alle Korrekturvorschläge habe ich in einer Kopie unter `/tmp/claude-0/s/706417623689/scratchpad/gp/kk/` eingespielt (Skript `/tmp/claude-0/s/706417623689/scratchpad/gp/patch.py`, jede „alt“-Stelle kommt genau einmal vor). Danach liefen `node --test test/w8.test.mjs test/w9.test.mjs test/ui.test.mjs test/sound.test.mjs` grün, 59 von 59.

## Ergebnis

| ID | Kurz | Status |
|---|---|---|
| w8-01 | Foucault: „hält seine Schwingungsebene (gegenüber den Sternen)“ gilt nur am Pol | **bestätigt** (eigene, kürzere Korrektur) |
| w8-02 | Wind-Klang ist nur Stimmung und nicht beschriftet | **bestätigt** |
| w8-03 | „jeder bewegte Körper“ wird abgelenkt, das stimmt nicht für $v ∥ ω$ | **bestätigt** (eigene, kürzere Korrektur) |
| w8-04 | eigener Zahlformatierer: Bindestrich statt „−“, „1 200“ statt „1200“ | **bestätigt** |
| w8-05 | 80·1,26·5 = 504, nicht 503 | **bestätigt** |
| w8-06 | Foucault am Pol: Lösungsweg nicht als „Größe = Ansatz = Ergebnis“ | **bestätigt** (Formregel, gering) |
| w8-07 | Uhr der Wetterkarte zeigt „2 d 24 h“ | **bestätigt** |
| w8-08 | Corioliskraft „(optional)“, zählt aber in der Schularbeit | **widerlegt** (Empfehlung: nichts ändern) |

7 bestätigt · 0 teilweise · 1 widerlegt.

---

### w8-01 · Foucault-Pendel: Ebene „gegenüber den Sternen“ fest

| Feld | Inhalt |
|---|---|
| **Befund** | Der Lehrtext behauptet allgemein, das Pendel halte seine Schwingungsebene gegenüber den Sternen. Das gilt nur am Pol. |
| **Ort** | `public/js/w8/wetter.js:373` (Warum-Klappe „Foucault“) |
| **Beleg** | Physik: Die Schwingungsebene enthält immer die örtliche Lotrichtung. Abseits des Pols läuft dieses Lot einmal pro Sterntag auf einem Kegel um die Erdachse. Eine Ebene, die es enthält, kann gegenüber den Sternen nicht fest bleiben. Einfacher Gegencheck: Nach genau einem Sterntag steht der Boden wieder gleich zu den Sternen wie vorher. In Paris (48,85°) hat sich die Ebene relativ zum Boden aber um 360°·sin 48,85° = 271° gedreht, steht also gegenüber den Sternen um 89° verdreht. `node`: `KKRot.foucaultRate(48.85)` = 11,33 °/h, `foucaultPeriodH(48.85)` = 31,79 h, `foucaultPeriodH(90)` = 23,93 h. Derselbe Absatz nennt zwei Sätze später $T ≈ 24\,\text{h}/\sin φ$, und die Simulation rechnet so. Der erste Satz widerspricht also dem Rest. Widerlegungsversuch: Es ist eine verbreitete Schulvereinfachung, und „Am Pol …“ im nächsten Satz schränkt nur den zweiten Satz ein, nicht den ersten. Ohne den Zusatz „(gegenüber den Sternen)“ wäre der Satz die übliche, vertretbare Kurzform (wie in `wetter.js:87`, `comic.js:304`, `physics.js:673`; dort keine Änderung nötig). Mit dem Zusatz ist er eine falsche Aussage. **Entscheidung zum „unsicher“: bestätigt.** |
| **Status** | bestätigt |
| **Korrektur** | `wetter.js:373`, nur der Anfang des Absatzes.<br>**alt:** „Ein langes, frei aufgehängtes Pendel hält seine Schwingungsebene (gegenüber den Sternen). Am Pol dreht sich der Boden einmal pro Sterntag (Bonus: 23 h 56 min) darunter weg.“<br>**neu:** „Ein langes, frei aufgehängtes Pendel hält seine Schwingungsebene, der Boden dreht sich darunter weg. Am Pol bleibt die Ebene dabei gegenüber den Sternen fest, und der Boden dreht sich einmal pro Sterntag (Bonus: 23 h 56 min) ganz darunter weg. Abseits des Pols dreht sich der Boden langsamer unter dem Pendel weg, eine volle Drehung dauert länger.“<br>Der Rest bleibt unverändert: Drehsinn N/S/Äquator, **Bonus**-Formel, Welt 9. Abweichung vom Vorschlag des Prüfers: Sein Text bringt $ω·\sin φ$ in den Pflichtteil, vor die Bonus-Markierung, und wiederholt den Satz zum Drehsinn, der schon dasteht. Meine Fassung lässt $\sin φ$ im Bonus. |
| **Changelog** | Foucault-Pendel: Nur am Pol bleibt die Schwingungsebene gegenüber den Sternen fest. Anderswo dreht sich der Boden langsamer unter dem Pendel weg. Der Text hatte das vorher für jeden Ort behauptet. |

### w8-02 · Wind-Klang ist nur Stimmung, ohne Beschriftung

| Feld | Inhalt |
|---|---|
| **Befund** | Der Dauerklang `w8Wind` der Wetterkarte zeigt keine Größe, steht im Modus aber nirgends als Stimmung. |
| **Ort** | `public/js/w8/wetter.js:334–341` (Start und Stopp), Klang `public/js/w8/w8.js:70–80`, Ort für den Text `public/js/w8/wetter.js:234` |
| **Beleg** | `w8.js:70–80`: Bandpass bei 500 Hz, fester LFO von 0,23 Hz, fester Pegel 0,22. Es gibt kein `set()`, also keinen Parameter. `wetter.js:337–341`: Der Klang läuft, solange `running` gilt. Er hängt nicht von der Windgeschwindigkeit der Luftpakete ab, die im Modell nach dem Start erst von 0 aus wächst. Bildschirmtexte mit „Wind“ in `wetter.js` gibt es nur bei den MC-Optionen, keinen Hinweis auf den Klang. Widerlegungsversuch: Ein/Aus könnte man als „Luft strömt“ lesen. Der Klang setzt aber schon beim Start mit vollem Pegel ein, wenn die Pakete noch ruhen, ist also auch als Ein/Aus-Anzeige falsch. Er ist sogar als `cls: 'phys'` registriert (`w8.js:80`) und wird damit als Physik-Klang geführt. Welt 7 hat für denselben Fall eine Beschriftung (`w7/labor.js:97`). README: „Ein Klang, der nur Stimmung macht …, wird im Modus so beschriftet.“ |
| **Status** | bestätigt |
| **Korrektur** | `wetter.js:234`<br>**alt:** `'Modell: Druckkraft zum tiefen Druck, Corioliskraft, Bodenreibung. Zeitraffer: 1 s = 3 h.'`<br>**neu:** `'Modell: Druckkraft zum tiefen Druck, Corioliskraft, Bodenreibung. Zeitraffer: 1 s = 3 h. Das Windrauschen ist nur Stimmung: Es zeigt nicht, wie stark der Wind weht.'`<br>Hinweis an den Welt-Agenten, ohne Inhaltsänderung: `cls: 'phys'` in `w8.js:80` passt nicht zu einem Stimmungsklang. Eine andere Klasse ändert aber Pegel und Bus, darum entscheidet das der Klang-Feinschliff, nicht diese Korrektur. |
| **Changelog** | Coriolis-Wetterkarte: Unter der Karte steht jetzt, dass das Windrauschen nur Stimmung ist und nicht zeigt, wie stark der Wind weht. |

### w8-03 · „jeder bewegte Körper“ wird abgelenkt

| Feld | Inhalt |
|---|---|
| **Befund** | Die Comic-Unterschrift sagt, im rotierenden System werde jeder bewegte Körper abgelenkt. Für $\vec v ∥ \vec ω$ ist die Corioliskraft aber null. |
| **Ort** | `public/js/w8/comic.js:279` (Panel `coriolis`, `cap`) |
| **Beleg** | $\vec F = −2m\,\vec ω × \vec v′$, also $|\vec F| = 2mωv\sin∠(\vec ω,\vec v′)$, und das ist 0 bei Parallelität. Die Welt lehrt das selbst und prüft es ab: In der Fehlerjagd ist die richtige Begründung „Nach Norden am Äquator heißt $v ∥ ω$: Die Corioliskraft ist null.“ (`errors.js:82`), dazu `spick.js:64`, Falle „am Äquator nach Norden: null“. Ein Lernender, der sich „jeder bewegte Körper“ merkt, wählt dort falsch. Widerlegungsversuch: Im Comic geht es nur um Bewegungen über den Boden des Ringelspiels ($v ⟂ ω$), und der Folgesatz schränkt die Formel auf $v ⟂ ω$ ein. Der Satz selbst ist aber eine allgemeine Aussage über „das rotierende System“, und die Einschränkung betrifft nur den Betrag, nicht ob es überhaupt eine Ablenkung gibt. Der Spickzettel formuliert es richtig als notwendige Bedingung: „wirkt nur auf Körper, die sich … bewegen“ (`spick.js:31`). |
| **Status** | bestätigt |
| **Korrektur** | `comic.js:279`<br>**alt:** „Im rotierenden System wird jeder **bewegte** Körper seitlich abgelenkt: die **Corioliskraft**, ebenfalls eine Scheinkraft.“<br>**neu:** „Im rotierenden System wird ein **bewegter** Körper seitlich abgelenkt (außer er bewegt sich parallel zur Drehachse): die **Corioliskraft**, ebenfalls eine Scheinkraft.“<br>Abweichung vom Vorschlag des Prüfers: „quer zur Drehachse“ ließe sich als „genau senkrecht“ lesen. Abgelenkt wird aber jede Bewegung mit einem Anteil senkrecht zur Achse. |
| **Changelog** | Comic Welt 8: Die Corioliskraft lenkt nicht jeden bewegten Körper ab. Bei einer Bewegung parallel zur Drehachse ist sie null, so wie es auch die Fehlerjagd zeigt. |

### w8-04 · Eigener Zahlformatierer: Bindestrich und „1 200“

| Feld | Inhalt |
|---|---|
| **Befund** | `KKRot.de` (und damit `sig`, `sciTex`) schreibt einen Bindestrich statt „−“ und gruppiert schon ab vier Stellen („1 200“). Das weicht von `fmt`/`fmtSig` im Kern ab. |
| **Ort** | `public/js/w8/physics.js:118`, sichtbar über `wetter.js:266–267` und in den Zufallsaufgaben (`calcTask`) |
| **Beleg** | `node`: `KKRot.sciTex(KKRot.coriolisParam(-45), 3)` → `-1,03·10^{−4}` (vorne Bindestrich, im Exponenten „−“), ebenso −70° → `-1,37·10^{−4}` und −5° → `-1,27·10^{−5}`. Über 3000 Seeds aller Rechen- und IS-Aufgaben: kein Bindestrich in Aufgaben, aber 303 Texte mit vierstelliger Gruppierung, z. B. „$m = 1 200\,\text{kg}$“, „≈ 6 400 N“, „≈ 2 180 N“ (Skript `/tmp/claude-0/s/706417623689/scratchpad/gp/w8fmt.cjs`). Der Kern legt fest: „Tausender-Abstand erst ab fünf Stellen“ (`core.js:257`, `useGrouping: 'min2'`) und echtes Minus (`realMinus`, `core.js:268`). Schularbeit und Spickzettel derselben Welt schreiben „1200 kg“, „1160 N“. Widerlegungsversuch: `physics.js` muss ohne `core.js` in Node laufen, ein eigener Formatierer ist also nötig. Er muss aber nicht anders formatieren. |
| **Status** | bestätigt |
| **Korrektur** | `physics.js:118`<br>**alt:** ``const de = (x, d = 2) => (Number.isFinite(x) ? x.toLocaleString('de-AT', { maximumFractionDigits: d, minimumFractionDigits: 0 }) : '–');``<br>**neu:** ``const de = (x, d = 2) => (Number.isFinite(x) ? x.toLocaleString('de-AT', { maximumFractionDigits: d, minimumFractionDigits: 0, useGrouping: 'min2' }).replace(/-/g, '−') : '–');``<br>Nachgeprüft: `sciTex(f(−45°))` → `−1,03·10^{−4}`, `de(1200, 0)` → `1200`, `de(12000, 0)` → `12 000`, `test/w8.test.mjs` 20/20 grün. Der Parser im Test liest beides. |
| **Changelog** | Welt 8 schreibt Zahlen jetzt wie das restliche Spiel: echtes Minuszeichen (−1,03·10⁻⁴) und 1200 kg statt 1 200 kg. |

### w8-05 · Fehlerjagd „Kettenkarussell gerechnet“: 503 statt 504

| Feld | Inhalt |
|---|---|
| **Befund** | Die absichtlich falsche Zeile soll nur einen Fehler haben, das fehlende Quadrat. Ihre Arithmetik stimmt mit den angezeigten Zahlen aber auch nicht. |
| **Ort** | `public/js/w8/errors.js:90` |
| **Beleg** | `node`: 80·1,26·5 = **504**. Nur mit dem ungerundeten ω = 2π/5 kommt 502,65 ≈ 503 heraus. Die Zeile davor zeigt aber „≈ 1,26 1/s“, und die Zeile rechnet sichtbar mit 1,26. Widerlegungsversuch: Das „≈“ könnte „mit ungerundetem ω“ meinen. In einer Karte, in der man genau einen Fehler finden soll, ist eine zweite Abweichung in der sichtbaren Rechnung aber eine falsche Spur. Der Schlüssel (Zeile 3, „Das Quadrat fehlt … ≈ 632 N“) bleibt richtig. |
| **Status** | bestätigt |
| **Korrektur** | `errors.js:90`<br>**alt:** `$F = 80\\,\\text{kg}·1{,}26\\,\\text{1/s}·5\\,\\text{m} ≈ 503\\,\\text{N}$`<br>**neu:** `$F = 80\\,\\text{kg}·1{,}26\\,\\text{1/s}·5\\,\\text{m} ≈ 504\\,\\text{N}$` |
| **Changelog** | Fehlerjagd Welt 8, Kettenkarussell: In der falschen Zeile steht jetzt 504 N statt 503 N. So enthält sie nur noch den einen gesuchten Fehler, das fehlende Quadrat. |

### w8-06 · Foucault am Pol: Lösungsweg ohne Größe

| Feld | Inhalt |
|---|---|
| **Befund** | Der Lösungsweg der Zahlenfrage „Foucault am Nordpol“ besteht im Formelteil nur aus „≈ 24 h“ und hat keine Größe. |
| **Ort** | `public/js/w8/wetter.js:106` |
| **Beleg** | Einziger Lösungsweg im ganzen Spiel, der so beginnt (`grep` über `public/js/w*/`: kein weiterer Treffer für `solution: '…: $≈` bzw. `$=`). Alle anderen W8-Lösungen beginnen mit Größe =, auch der Bonus daneben (`wetter.js:119`). `firstStep` liefert vor und nach der Korrektur `""` (nachgeprüft mit `core.js` + `ui.js` in `vm`), der Hinweis verrät also nichts. Widerlegungsversuch: Es gibt keine Rechnung, und der Hinweis „So fängt die Rechnung an“ ist leer. Die README schreibt das Format für Lösungswege aber ohne Ausnahme vor, und die Welt hält es sonst überall ein. Das ist ein Formfehler, kein Physikfehler, also niedrige Priorität. |
| **Status** | bestätigt (gering) |
| **Korrektur** | `wetter.js:106`<br>**alt:** `… unter dem Pendel weg: $≈ 24\\,\\text{h}$ (Bonus: …`<br>**neu:** `… unter dem Pendel weg: $T = T_{Erde} ≈ 24\\,\\text{h}$ (Bonus: …` |
| **Changelog** | Foucault-Pendel am Nordpol: Der Lösungsweg nennt jetzt die gesuchte Größe ($T = T_{Erde} ≈ 24$ h), wie alle anderen Lösungswege. |

### w8-07 · Uhr der Wetterkarte zeigt „2 d 24 h“

| Feld | Inhalt |
|---|---|
| **Befund** | `W8.hours` rundet nur die Reststunden. Ab 23,5 h Rest erscheint „24 h“ statt des nächsten Tages. |
| **Ort** | `public/js/w8/draw.js:252`, angezeigt in `wetter.js:329` |
| **Beleg** | Die Simulationszeit läuft in Schritten von 600 s (`wetter.js:15`, `:339`) und ohne Ende weiter. Respawns erneuern nur die Pakete, nicht `simT`. `node` mit `fmt` aus dem Kern: 71,5 / 71,67 / 71,83 h → „2 d 24 h“, 95,5 / 95,83 h → „3 d 24 h“. Das passiert in jedem Tag (8 s Echtzeit) für 0,5 h Simulationszeit, also etwa 0,17 s lang. Kurz, aber falsch. Neue Fassung: 71,5 → „3 d 0 h“, 71,33 → „2 d 23 h“, 48 → „2 d 0 h“, unter 48 h unverändert. |
| **Status** | bestätigt |
| **Korrektur** | `draw.js:252`<br>**alt:** ``const hours = h => (h < 48 ? `${fmt(h, 1)} h` : `${Math.floor(h / 24)} d ${fmt(h % 24, 0)} h`);``<br>**neu:** ``const hours = h => { if (h < 48) return `${fmt(h, 1)} h`; const H = Math.round(h); return `${Math.floor(H / 24)} d ${H % 24} h`; };`` |
| **Changelog** | Coriolis-Wetterkarte: Die Uhr springt nach 23 h richtig auf den nächsten Tag und zeigt nicht mehr kurz „2 d 24 h“. |

### w8-08 · Corioliskraft „(optional)“, zählt aber in der Schularbeit

| Feld | Inhalt |
|---|---|
| **Befund** | Formelheft und Spickzettel nennen die Coriolis-Formel „optional“, Rechen-Trainer und Schularbeit (Teil B, 2 von 35 P) verlangen sie aber. |
| **Ort** | `public/js/w8/w8.js:46`, `public/js/w8/spick.js:39`, `public/js/w8/boss.js:78–83`, `public/js/w8/physics.js:152` |
| **Beleg** | Die Fakten stimmen, ein Fehler ist es nicht. (1) Das „optional“ ist **gewollt und durch einen Test abgesichert**: `test/w8.test.mjs:260` `assert.match(… 'w8-cor').title, /optional/)`. Variante (a) des Prüfers, „(optional)“ streichen, macht diesen Test rot. (2) Welt 9 folgt **demselben Muster**, ebenfalls mit Test: „Erdumfang nach Eratosthenes (optional)“ (`w9.js:38`, `test/w9.test.mjs:165`: „Eratosthenes-Formel muss „(optional)“ heißen“), und die W9-Schularbeit fragt genau diesen Stoff mit 11 von 37 P (Teil B 2 P, Teil C Herleitung 6 P, Teil D Erklären 3 P). „(optional)“ heißt in diesem Projekt also „im Schulheft als Zusatz notiert“ (so wörtlich in `spick.js:39`: „im Heft optional“), nicht „im Spiel freiwillig“. (3) Die README-Regel „Bonus ist sichtbar markiert und nie Pflicht“ gilt für „Bonus“. Den markiert Welt 8 eigens („Bonus (freiwillig)“ bei Foucault, Bonus $\sin φ$ in `spick.js:41`). Die Coriolis-Formel ist nirgends als Bonus markiert. Im Spiel ist sie durchgehend Kernstoff: Comic „Schulform“ (`comic.js:279`), Fehlerjagd (`errors.js:75–86`), Rechen-Trainer, Spickzettel-Fallen. **Entscheidung zum „unsicher“: widerlegt.** |
| **Status** | widerlegt |
| **Empfehlung (kleinste Änderung)** | **Keine Änderung**, weder am Titel noch an Punkten oder Sternen. Variante (a) widerspricht einer getesteten Vorgabe und müsste für Welt 9 genauso gelten. Variante (b), Coriolis als Bonus ohne Abzug, braucht eine neue Bonus-Wertung in `boss.js` (keine Schularbeit in W1–W9 hat eine) und neue Sternregeln im Rechen-Trainer. Das wäre keine Fehlerkorrektur, sondern eine Änderung des Prüfungsumfangs. Ob „optional“ im echten Unterricht „nicht prüfungsrelevant“ heißt, kann nur der Auftraggeber sagen. Falls ja, dann für W8 (2 P) und W9 (11 P) gemeinsam, nicht als Korrektur in 2.0. |
| **Changelog** | entfällt |

## Anforderungen an den Lead

Keine. Alle Korrekturen liegen in `public/js/w8/` (Welt-Agent W8). Wird w8-04 umgesetzt, bleibt `test/w8.test.mjs` grün (nachgeprüft).
