# Welt 6 · Gegenprüfung der Inhaltsbefunde (Phase 1)

Gegenprüfer: Opus · Grundlage: `docs/release-2.0/content/w6-befunde.md`
Stand: Branch `release/2.0`. `git diff --quiet 6470599 HEAD -- public/js/w6 test/w6.test.mjs` ergibt keinen Unterschied, Welt 6 ist also identisch mit dem geprüften Stand.
Auftrag: Jeden Befund zu widerlegen versuchen. Nur was diesem Versuch standhält, gilt als bestätigt. Geändert wurde nichts außer diesem Bericht.

**Ergebnis:** 2 bestätigt (w6-01, w6-02) · 1 teilweise (w6-03) · 1 widerlegt (w6-04).

| ID | Kurz | Status |
|---|---|---|
| w6-01 | γ·(1 − v/c) heißt „Dopplerfaktor“, ist aber dessen Kehrwert | bestätigt |
| w6-02 | „Ein Teleskop beobachtet“ in einem Fall, dessen Antwort „gesehen“ ist | bestätigt |
| w6-03 | Auslöser-Klang ist reine Stimmung und im Modus nicht so beschriftet | teilweise (Beschriftung ja, `cls` ist keine Inhaltsfrage) |
| w6-04 | „Auf dem Foto gebogen“ gegen „ein einzelnes Foto zeigt die Biegung nicht“ | widerlegt |

**Gegenprobe aller Vorschläge:** Alle Korrekturen aus diesem Bericht und aus `w7-gegenpruefung.md` wurden in einer Kopie des Repos eingespielt (`/tmp/claude-0/s/706417623689/scratchpad/gp/full`, Skript `…/gp/patch.py`, Diff `…/gp/final.diff`). Ergebnis: `node --test` mit 227/227 Tests grün. Die neuen TeX-Stellen rendert `rich()` ohne übrig gebliebene Befehle. Der neue Hinweis in der Laufzeit-Kamera erscheint im Browser (Playwright, 1440×900) unter der Bühne. Es gibt dabei keine neuen Konsolenfehler, nur die schon bekannten 404 für `motion.js` (nicht im Git) und `/api/progress`.

---

## w6-01 · γ·(1 − v/c) ist der Kehrwert des Dopplerfaktors, nicht „der Dopplerfaktor“

| Feld | Inhalt |
|---|---|
| **Befund** | Zwei Texte nennen $γ·(1 − v/c) = \sqrt{(1 − v/c)/(1 + v/c)}$ „den (relativistischen) Dopplerfaktor (Welt 5)“. Welt 4, Welt 5 und das Bullauge in Welt 6 nennen aber $k = \sqrt{(1 + v/c)/(1 − v/c)}$ so, also den Kehrwert. |
| **Ort** | `public/js/w6/ueberlicht.js:163` (explain „Uhr im Anflug“), `public/js/w6/spick.js:39` |
| **Beleg** | Mit `KKSeen` nachgerechnet: β = 0,8 → `gamma*(1-b) = 0,3333`, `k = sqrt((1+b)/(1-b)) = 3,0000`, `dopplerStar(1, b) = 3,0000`. Bei β = 0,5/0,6/0,75/0,9 gilt jedes Mal `γ(1−β) = 1/k`, und `seenTick(60) = 60/k`. Algebraisch: $γ(1−β) = \frac{1−β}{\sqrt{(1−β)(1+β)}} = \sqrt{\frac{1−β}{1+β}}$. Das Spiel definiert den Dopplerfaktor überall als $k ≥ 1$: `w5/comic.js:175` („v = 0,8 c ⇒ Dopplerfaktor k = 3“), `w5/comic.js:293`/`:295`, `w5/gruss.js:26` und `:148` („nähern sie sich, mit k·f“), `w4/physics.js:102`, `w4/spick.js:44`, `w6/bullauge.js:201`/`:221`. Der Fehler zeigt sich auch im Satz selbst: Die „3 Geburtstagsgrüße pro Jahr“ gehören zu k = 3, der Faktor ist aber 1/3. |
| **Widerlegungsversuch** | Man könnte einwenden, „Dopplerfaktor“ bezeichne in der Literatur je nach Quelle auch das Verhältnis der Perioden, und Welt 5 nutze $\sqrt{(1−v/c)/(1+v/c)}$ selbst, etwa für λ′ beim Nähern (`w5/w5.js:53`, `w5/spick.js:30`). Das trägt nicht. Welt 5 nennt diesen Faktor nie „Dopplerfaktor“, und der Text verweist ausdrücklich auf „(Welt 5)“. Wer in der Schularbeit von Welt 5 (`gruss.js:26`: „Wie groß ist der Dopplerfaktor k …?“) nach dem Spickzettel von Welt 6 rechnet, gibt 1/3 statt 3 an. |
| **Status** | **bestätigt** |
| **Korrektur** | siehe unten |
| **Changelog** | Welt 6: Der Faktor γ·(1 − v/c) heißt jetzt richtig „Kehrwert des Dopplerfaktors“. In Welt 5 ist der Dopplerfaktor k = √((1 + v/c)/(1 − v/c)), bei 0,8 c also 3 und nicht 1/3. |

`public/js/w6/ueberlicht.js:163` (im explain-String)
```
alt: Der Faktor $γ·(1 − v/c)$ ist genau der Dopplerfaktor (Welt 5), wie bei den 3 Geburtstagsgrüßen pro Jahr im Anflug bei $0{,}8\\,c$ (Welt 4).
neu: Der Faktor $γ·(1 − v/c)$ ist genau der Kehrwert $\\frac{1}{k}$ des Dopplerfaktors $k$ (Welt 5). Bei $0{,}8\\,c$ ist $k = 3$, wie bei den 3 Geburtstagsgrüßen pro Jahr im Anflug (Welt 4).
```
`public/js/w6/spick.js:39`
```
alt: 'Der Faktor $γ·(1 − v/c) = \\sqrt{\\frac{1 − v/c}{1 + v/c}}$ ist der relativistische Dopplerfaktor (Welt 5).'
neu: 'Der Faktor $γ·(1 − v/c) = \\sqrt{\\frac{1 − v/c}{1 + v/c}} = \\frac{1}{k}$ ist der Kehrwert des relativistischen Dopplerfaktors $k$ (Welt 5).'
```
Im Spiel nicht sichtbar, optional: Testname `test/w6.test.mjs:85` von `… = Dopplerfaktor'` auf `… = 1/Dopplerfaktor'` ändern. Die Nebenbemerkung des Erstprüfers stimmt für `physics.js:84` nicht: Der Kommentar dort enthält kein „Dopplerfaktor“, nur `= √((1 − β)/(1 + β))·Δt₀`, und das ist richtig. Er bleibt, wie er ist.

---

## w6-02 · „Ein Teleskop beobachtet …“ im Fall „gesehen oder gemessen?“

| Feld | Inhalt |
|---|---|
| **Befund** | Im Detektiv-Fall „Überlicht im Teleskop“ steht „beobachtet“ für das Anschauen. Welt 6 lehrt aber ausdrücklich, dass „beobachten“ hier „messen“ heißt, und die richtige Antwort in diesem Fall ist „Gesehen“. |
| **Ort** | `public/js/w6/detektiv.js:54` (der Text geht in die MCQ, die Rechenfrage und den Fehlerheft-Eintrag ein) |
| **Beleg** | Die Welt sagt selbst: `w6.js:11` (Warnung „Achtung: ‚beobachten‘ heißt hier ‚messen‘“), `comic.js:199` („**Beobachten** heißt hier **messen**“), `spick.js:56` („‚Beobachten‘ = anschauen ✗ → in der Physik: messen ✓“), `errors.js:76`/`:80`: Die Zeile „‚Beobachten‘ heißt anschauen …“ ist dort die **falsche**. Ein `grep -n beobacht public/js/w6/*.js` findet im Spieltext das Verb „beobachten“ für Anschauen nur in `detektiv.js:54`. Die übrigen Teleskop-Fälle der Datei sagen „Durch ein Teleskop siehst du“ (`:94`) bzw. „schaut mit einem Teleskop zu“ (`:113`). |
| **Widerlegungsversuch** | Umgangssprachlich ist „ein Teleskop beobachtet“ unauffällig, und „Aus den Bildern ergibt sich“ macht klar, dass es um Licht geht. Die Welt hat aber eine eigene, ausdrücklich gelehrte Begriffsregel. In der Fehlerjagd wird genau diese Lesart als Fehler gewertet. In einer Zuordnungsaufgabe zu genau dieser Unterscheidung widerspricht sich die Welt damit selbst. Der Einwand hält nicht. |
| **Status** | **bestätigt** |
| **Korrektur** | Ein Wort, siehe unten. Der Vorschlag des Erstprüfers („nimmt Bilder … auf“) wäre gleichwertig. |
| **Changelog** | Welt 6, Sehen-oder-Messen-Detektiv: Im Fall „Überlicht im Teleskop“ **fotografiert** das Teleskop jetzt. Vorher hieß es „beobachtet“, und das heißt in dieser Welt „messen“. |

`public/js/w6/detektiv.js:54`
```
alt: Ein Teleskop beobachtet ein Raumschiff, das direkt auf die Erde zufliegt.
neu: Ein Teleskop fotografiert ein Raumschiff, das direkt auf die Erde zufliegt.
```

---

## w6-03 · Der Auslöser-Klang `w6Shutter` macht nur Stimmung, steht aber nicht so im Modus

| Feld | Inhalt |
|---|---|
| **Befund** | `w6Shutter` bildet keine Größe ab. Laut README muss ein solcher Klang im Modus als Stimmung beschriftet sein, und das fehlt. (Dass er als `cls: 'phys'` angemeldet ist, ist dagegen keine Inhaltsfrage, siehe unten.) |
| **Ort** | Aufruf `public/js/w6/kamera.js:149`, Anmeldung `public/js/w6/w6.js:50`, Vorschlag zur Beschriftung `public/js/w6/kamera.js:39` |
| **Beleg** | `kamera.js:140–149`: Der Klang spielt nur, wenn ein Klick auf „Lichtpunkt festhalten“ richtig war, direkt vor `stamp(card, true)`. Sein Zeitpunkt hängt also an der Eingabe und an keinem Ereignis der Simulation. Er hat keine Tonhöhe, die etwas abbildet (Rauschen 2500/1800 Hz, Ton 120 Hz fest), und keine Rate. Der eigene Kommentar in `w6.js:48` nennt ihn „(Atmosphäre)“. Eine Suche in `public/js/w6/*.js` nach „Stimmung“, „Auslöser“, „Klicken“, „Ton:“ und „zum Hören“ findet nur diesen Kommentar. Zum Vergleich ist Welt 7 richtig beschriftet: `w7/labor.js:97` „Ton-Spielerei: … nur zum Hören gedacht“. Die Regel: README „Ein Klang, der nur Stimmung macht und keine Physik zeigt, wird im Modus so beschriftet.“ und Changelog 1.8.2 (`core.js:30`). |
| **Widerlegungsversuch** | (a) Man könnte den Auslöser für eine reine Bedien-Rückmeldung wie `click` halten, für die die Regel nicht gilt. Er ist aber ein eigener Welt-Klang, der am Experiment hängt: Der Kommentar in `kamera.js:149` lautet „Bildpunkt aus ankommendem Licht entsteht“. Er kann deshalb als „jetzt kommt das Licht an“ missverstanden werden, und genau dafür ist die Regel da. Der Einwand hält nicht. (b) Die Klasse `phys` widerspricht zwar `core.js:730–731` und `API.md` §8 („exakt, keine Variation“), ohne `vary: false` wird der Klang sogar um ±3 % verstimmt. Für Lernende hat das aber keine Folge: `cls` bestimmt nur Bus-Pegel, Dauergrenze und Ducking (`core.js:739–740`, `:878`). Ein Wechsel auf `ui` würde ihn um etwa 16 dB leiser machen (0,126 statt 0,8). Das ist eine Entscheidung über den Klang, keine Korrektur unter „Inhalt bleibt“, und gehört deshalb zu den Anforderungen an den Lead. |
| **Status** | **teilweise**: Die fehlende Beschriftung ist bestätigt. Der `cls`-Teil ist keine Inhaltskorrektur. |
| **Korrektur** | Ein Hinweis direkt unter der Bühne, siehe unten. Er ist in beiden Festhalte-Aufträgen sichtbar, auch nach dem Neuladen. Der Ort des Erstprüfers (`kamera.js:191`) erscheint nur in Auftrag 1. In Auftrag 2 klingt der Auslöser aber viermal. |
| **Changelog** | Welt 6, Laufzeit-Kamera: Beim Auslöser-Klicken steht jetzt dabei, dass es nur Stimmung macht und keine Physik zeigt. |

`public/js/w6/kamera.js:39`
```
alt: const split = labSplit([polaroid, legend, readout], [qBox]);
neu: const split = labSplit([polaroid, legend, readout, K.hintLine('Ton: Das Auslöser-Klicken beim Festhalten ist nur Stimmung, es zeigt keine Physik.')], [qBox]);
```

---

## w6-04 · „Auf dem Foto gebogen“ gegen „Bild und Tiefe“ (vom Erstprüfer als unsicher markiert)

| Feld | Inhalt |
|---|---|
| **Befund (Erstprüfer)** | Mehrere Texte sagen, das **Foto** zeige den Stab gebogen. `stab.js:259` sagt aber, ein einzelnes Foto genau entlang der Flugbahn zeige die Biegung nicht. „Foto“ sei also in Wahrheit die Draufsicht auf die Aussendeorte, und das werde nirgends gesagt. |
| **Ort** | `public/js/w6/detektiv.js:15`, `public/js/w6/herleitung.js:37`, `public/js/w6/comic.js:193`; Gegenstelle `public/js/w6/stab.js:259` |
| **Beleg** | Die Geometrie stimmt, ich habe sie mit `KKSeen.seenX` nachgerechnet (x = 2 Ls, β = 0,6). Bei einer Lochkamera auf der Bahn liegt jeder Bildpunkt (u, v) = (y/X, 0) auf einer Geraden. Steht die Kamera 0,5 Ls höher, gilt v = −0,5/X: Enden −0,0905, Mitte −0,1000. Die Enden liegen dann näher am Horizont, genau wie es `stab.js:259` schreibt. Das Spiel sagt das aber **selbst schon**: `stab.js:259` „liegt die Biegung in der **Tiefe** …, die ein einzelnes Foto nicht zeigt … Die Draufsicht hier zeigt die Orte, aus denen das gleichzeitig ankommende Licht stammt.“ Die Laufzeit-Kamera zeigt das „Foto“ ausdrücklich als Polaroid mit der Beschriftung „Draufsicht · 1 Kästchen = 1 Lichtsekunde“ (`kamera.js:35`) und der Legende „gesehen (Foto)“ (`:37`). `kamera.js:248–249` erklärt das Foto als Satz von Aussendeorten („Foto aus **vielen** Vergangenheiten“). Das ist das Modell der Mitschrift („hyperbolischer Stab: sehen“). Auch die Rechenfrage in `detektiv.js:23` („In welcher Entfernung erscheint die Stabmitte auf dem Foto?“) setzt ein Bild mit Tiefe voraus. „Foto“ ist hier durchgehend das Lichtlaufzeit-Bild. |
| **Widerlegungsversuch** | Gelingt. Es gibt keine falsche Aussage, nach der Lernende rechnen oder antworten würden. Das Spiel verwendet ein bewusst gewähltes Modell aus der Mitschrift, und die Einschränkung (Tiefe, flaches Bild) steht samt richtiger Begründung schon im Spiel. Der Korrekturvorschlag zu `detektiv.js:15` („Die Lichtpunkte auf dem Foto stammen von einem nach hinten gebogenen Stab.“) wäre sogar **selbst falsch**: Er sagt, der Stab sei gebogen, und widerspricht damit dem roten Faden „gemessen gerade“. Der Zusatzsatz zu `stab.js:259` wäre nur Feinschliff, keine Fehlerkorrektur. |
| **Status** | **widerlegt** |
| **Korrektur** | keine |
| **Changelog** | entfällt |

---

## Anforderungen an den Lead

- **Klasse für Stimmungsklänge** (betrifft w6-03 und w7-10): `w6Shutter` (`w6.js:50`) und `w7Crackle` (`w7.js:44`) sind als `cls: 'phys'` angemeldet. Sie haben aber Zufallsvariation (`vary` ist Standard, bei `w7Crackle` kommt noch `Math.random()` dazu) und bilden keine Größe ab. Das widerspricht der Definition von `phys` in `core.js:730–731` und `API.md` §8. Vorschlag: `phys` ausdrücklich nur für Klänge, die eine Größe abbilden, mit `vary: false`. Für Stimmungsklänge der Welten eine eigene Regel festlegen, z. B. `fb` ohne Ducking oder eine neue Klasse. Achtung: Mit `ui` würden beide um etwa 16 dB leiser (`LEVEL.ui = 0,126` statt `phys = 0,8`). Das ist keine Inhaltskorrektur und braucht keinen Changelog-Eintrag.

## Prüfweg

- Code gelesen: `ueberlicht.js:140–175`, `spick.js:30–45`, `detektiv.js` (vollständig), `kamera.js` (vollständig), `stab.js:250–262`, `comic.js:185–200`, `herleitung.js:30–42`, `w6.js`, `physics.js:78–101`, `test/w6.test.mjs:85–113`. Vergleichsstellen in `w4/`, `w5/`, Sound-Kern `core.js:725–1025`, `test/sound.test.mjs`.
- Rechnungen mit `node -e` direkt auf `public/js/w6/physics.js` (Dopplerfaktor, Bildgeometrie).
- Simulation aller Vorschläge: siehe „Gegenprobe“ oben.
