# Welt 7 · Gegenprüfung der Inhaltsbefunde (Phase 1)

Gegenprüfer: Opus · Grundlage: `docs/release-2.0/content/w7-befunde.md`
Stand: Branch `release/2.0`. `git diff --quiet 6470599 HEAD -- public/js/w7 test/w7.test.mjs test/w7fix.test.mjs` ergibt keinen Unterschied.
Auftrag: Jeden Befund zu widerlegen versuchen. Nur was diesem Versuch standhält, gilt als bestätigt. Geändert wurde nichts außer diesem Bericht.

**Ergebnis:** 7 bestätigt · 1 teilweise · 3 widerlegt.

| ID | Kurz | Status |
|---|---|---|
| w7-01 | Boss-Musterlösung: Weißglut-Eisen „alle Farben kräftig“ | bestätigt |
| w7-02 | Spickzettel: „Überriesen oben rechts: kühl“ | bestätigt |
| w7-03 | °C-Aufgaben: Lösungsweg mit 273, Ergebnis mit 273,15 | bestätigt |
| w7-04 | 10 M☉ „tausendmal so hell“ | bestätigt |
| w7-05 | Detektiv-Ablenker „Roter Riese → Weißer Zwerg“ bei Roten Zwergen | teilweise (Hauptteil ja, umgekehrter Fall nein) |
| w7-06 | Labor: „Die Hälfte erreicht ein Strahler …“ | widerlegt |
| w7-07 | „Nano heißt 10⁻⁹ … ·10⁻⁷ m“ fest im Text | bestätigt |
| w7-08 | msMassive „einige 10 Millionen Jahre“ (unsicher) | widerlegt |
| w7-09 | Weißer Zwerg „Spektralklasse A/B“ (unsicher) | bestätigt |
| w7-10 | `w7Crackle` als `cls: 'phys'` (unsicher) | widerlegt (keine Inhaltsfrage, an den Lead) |
| w7-11 | „Einen Äther gibt es nicht – das zeigt Michelson-Morley“ (unsicher) | bestätigt |

**Gegenprobe aller Vorschläge:** Alle Korrekturen aus diesem Bericht und aus `w6-gegenpruefung.md` wurden in einer Kopie des Repos eingespielt (`/tmp/claude-0/s/706417623689/scratchpad/gp/full`, Skript `…/gp/patch.py`, Diff `…/gp/final.diff`). Ergebnis: `node --test` mit 227/227 Tests grün, einschließlich der Teständerung zu w7-03. Ladehülle für eigene Zählungen: `…/gp/w7load.cjs` (gleicher VM-Aufbau wie `test/w7.test.mjs`).

---

## w7-01 · Boss e1: Bei Weißglut kommen „alle sichtbaren Farben kräftig“ an

| Feld | Inhalt |
|---|---|
| **Befund** | Laut Musterlösung der Erklär-Aufgabe e1 kommen bei weißglühendem Eisen „alle sichtbaren Farben kräftig“ an. Bei ca. 1600 K fehlt aber fast alles Blau. |
| **Ort** | `public/js/w7/boss.js:122` (4. Kernpunkt von e1, Frage `:121` ausdrücklich zu **Eisen**) |
| **Beleg** | Eigenes Planck-Integral (CODATA-Konstanten, eigener Code): Bei 1600 K ist B(450 nm)/B(650 nm) = **0,0134**, B(550)/B(650) = 0,186, B(580)/B(650) = 0,333. Anteile am sichtbaren Licht bei 1600 K: blau (380–490 nm) **0,4 %**, grün 3,0 %, gelb/orange 6,2 %, rot (620–780 nm) **90,4 %**. Zum Vergleich bei 5800 K: 29 / 22 / 13 / 35 %. Auch bei 1800 K (Eisen schmilzt) ist 450/650 erst 0,027. Das Spiel erklärt es selbst anders und richtig: `comic.js:283` („Fast weiß wirkt das Eisen, weil es so hell ist …“), `comic.js:292` („… wirkt sogar weißglühendes Eisen noch orange – ihm fehlt viel Blau“), `labor.js:100`. `KKStar.colorWord(1600) = 'orange'`. |
| **Widerlegungsversuch** | Absolut gesehen wächst das Blau beim Erhitzen am stärksten: B(450) steigt von 1000 K auf 1600 K um den Faktor 1,6·10⁵, Rot nur um 4·10³. Bei sehr großer Helligkeit wirken die Zapfen gesättigt. Damit ließe sich „kräftig“ als „absolut hell“ lesen. Der Kernpunkt begründet das Weiß aber mit der **Mischung** aller Farben, und die ist bei 1600 K zu 90 % rot. Dieselbe Formulierung („alle sichtbaren Farben kommen kräftig an“) verwendet das Spiel für die Sonne (`boss.js:29`, `comic.js:295`, `errors.js:71`, `spick.js:25`). Dort stimmt sie, beim Eisen ist sie falsch. Der Einwand hält nicht. |
| **Status** | **bestätigt** |
| **Changelog** | Welt 7, Schularbeit: In der Musterlösung zum glühenden Eisen steht jetzt, dass bei Weißglut Gelb, Grün und nur wenig Blau dazukommen und das Eisen vor allem wegen seiner großen Helligkeit fast weiß wirkt, wie im Comic. Bei 1600 K kommt bei 450 nm nur rund 1 % so viel Strahlung an wie bei 650 nm. |

`public/js/w7/boss.js:122`
```
alt: 'Bei höherer Temperatur kommen alle sichtbaren Farben kräftig an ⇒ die Mischung wirkt weiß.'
neu: 'Bei höherer Temperatur kommen auch Gelb, Grün und ein wenig Blau dazu, und das Glühen wird sehr hell ⇒ es wirkt fast weiß.'
```

---

## w7-02 · Spickzettel: „Riesen und Überriesen oben rechts: kühl, aber hell“

| Feld | Inhalt |
|---|---|
| **Befund** | Der Spickzettel ordnet alle Überriesen oben rechts ein und nennt sie kühl. Das Spiel führt aber selbst heiße Überriesen und lehrt im HRD „Überriesen – ganz oben“. |
| **Ort** | `public/js/w7/spick.js:31` |
| **Beleg** | `KKStar.classify`: Rigel (12 100 K, 120 000 L☉, B8 Ia) → `super`, Deneb (8500 K, 100 000 L☉, A2 Ia) → `super` (`physics.js:164`, `:165`; die Zeilenangaben 209/210 im Erstbefund stimmen nicht). Waagrechte Lage im HRD (0 = links, 1 = rechts): Rigel 0,47, also Mitte, Deneb 0,59. `colorWord`: Rigel „blau-weiß“, Deneb „bläulich-weiß“. Rigel ist doppelt so heiß wie die Sonne, „kühl“ ist für ihn falsch. Das HRD lehrt es richtig: `hrd.js:99` („**Überriesen** – ganz oben“), das Gebiet in `kit.js:98–99` reicht über die ganze Breite, und `errors.js:36` sagt „als rote oder als blaue Überriesen“. |
| **Widerlegungsversuch** | „Riesen und Überriesen rechts oben“ ist eine verbreitete Schulvereinfachung, und Deneb liegt knapp rechts der Mitte. Das Spiel lässt aber im HRD-Sortierspiel genau Rigel und Deneb als Überriesen einordnen. Ein Spickzettel, der dort „kühl … rechts“ sagt, führt dabei in die Irre. Der Einwand hält nicht. |
| **Status** | **bestätigt** |
| **Changelog** | Welt 7, Spickzettel: Überriesen stehen im HRD ganz oben und können kühl (Beteigeuze) oder heiß (Rigel) sein, nicht nur rechts oben. |

`public/js/w7/spick.js:31`
```
alt: '**Riesen** und **Überriesen** oben rechts: kühl, aber hell. **Weiße Zwerge** unten links: heiß, aber lichtschwach.',
neu: '**Riesen** rechts über der Hauptreihe: kühl, aber hell. **Überriesen** ganz oben, kühl wie Beteigeuze oder heiß wie Rigel. **Weiße Zwerge** unten links: heiß, aber lichtschwach.',
```
(Der Wortlaut folgt `hrd.js:99`. Der Test `w7.test.mjs:500` sucht im Spickzettel „Weißer Zwerg“, das steht weiter in Z. 35.)

---

## w7-03 · Wien-Rechner, °C-Aufgaben: Lösungsweg mit 273, Ergebnis mit 273,15

| Feld | Inhalt |
|---|---|
| **Befund** | Bei `glowC` und `coolC` rechnet der Lösungsweg mit „+ 273“, Antwort und Erklärung aber mit 273,15. Dadurch passen Zwischen- und Endwert im selben Lösungsweg in der letzten Stelle nicht zusammen. |
| **Ort** | `public/js/w7/wien.js:84` und `:120` (Antwort), `:89`/`:125` (Lösungsweg), `:90`/`:126` (Erklärung); `test/w7.test.mjs:149` |
| **Beleg** | Mit der eigenen Ladehülle (`w7load.cjs`) über 20 000 Seeds ausgewertet, die Zahlen aus dem gerenderten `solution`-Text: widersprüchlich bei `glowC` **736**, bei `coolC` **5706** von je 20 000. Beispiel Haut, 33 °C: „… = 9,48·10⁻⁶ m. In µm: λ_max ≈ 9,47 µm“. Weitere Fälle: 32 °C 9,51/9,5 · 34 °C 9,45/9,44 · 35 °C 9,42/9,41 · 430 °C 4,13/4,12 · 880 °C 2,52/2,51 · 2450 °C 1,07/1,06. Hinweis (`:88`, `:124`), Spickzettel und Boss rechnen alle mit + 273. |
| **Widerlegungsversuch** | Die Toleranz von 2 % nimmt jede Eingabe an, bewertet wird also nichts falsch. Der Lösungsweg soll aber „Größe = Ansatz = Ergebnis“ zeigen, und „9,48·10⁻⁶ m = 9,47 µm“ ist sichtbar falsch gerechnet. Der Einwand hält nicht. |
| **Status** | **bestätigt** |
| **Korrektur** | Durchgehend + 273 wie Hinweis, Spickzettel und Boss. Gegenprobe in der Kopie: danach **0 von 40 000** Lösungswegen widersprüchlich, Eingaben mit + 273,15 werden weiter angenommen (Abweichung ≤ 0,05 %), `node --test` 227/227 grün. Die Alternative (nur `solLam`/`explain` mit 273 füttern) ließe Antwort und Lösungsweg weiter um eine Stelle auseinander und ist darum schlechter. |
| **Changelog** | Welt 7, Wien-Rechner: Aufgaben mit °C rechnen jetzt überall mit T = ϑ + 273, wie Hinweis und Spickzettel. Vorher passten im Lösungsweg Zwischen- und Endwert in der letzten Stelle nicht zusammen. |

`public/js/w7/wien.js:84` und `:120` (beide gleich)
```
alt: const T = C + 273.15, ans = B / T * 1e6;
neu: const T = C + 273, ans = B / T * 1e6;
```
`test/w7.test.mjs:149`
```
alt: if (t.type === 'glowC' || t.type === 'coolC') near(t.answer, B / (t.given.C + 273.15) * 1e6, 1e-9);
neu: if (t.type === 'glowC' || t.type === 'coolC') near(t.answer, B / (t.given.C + 273) * 1e6, 1e-9);
```

---

## w7-04 · „tausendmal so hell“ bei 10 Sonnenmassen

| Feld | Inhalt |
|---|---|
| **Befund** | Ein Hauptreihenstern mit 10 Sonnenmassen strahlt laut Text „tausendmal so hell“ wie die Sonne. Das sind einige tausend Mal so viel, und mit 1000 widerspricht sich der Satz selbst. |
| **Ort** | `public/js/w7/leben.js:264`, `public/js/w7/errors.js:44` |
| **Beleg** | Vorrat/Verbrauch nach dem Modell des Spiels: 10 Mrd. a · 10/1000 = **100 Mio. a**. Im selben Satz (`errors.js:44`) stehen aber „einige 10 Mio. Jahre“, ebenso `spick.js:37`. Aus der Faustformel des Spiels t ∝ M^−2,5 und t ∝ M/L folgt L ∝ M^3,5 und damit 10^3,5 = **3162**. Sternmodelle liefern für 10 M☉ einige 10³ L☉. Das Spiel sagt es an anderen Stellen selbst richtig: `errors.js:41` („tausende Male heller“), `boss.js:126` („tausende Male heller“), `leben.js:51` (12 M☉: „über 10 000-mal so hell“), Lebensweg 12 M☉ mit 12 000 L☉ auf der Hauptreihe (`physics.js:231`). |
| **Widerlegungsversuch** | „Tausendmal“ kann umgangssprachlich nur „sehr oft“ heißen. Hier steht es aber parallel zu „10-mal so viel Wasserstoff“, also als Zahl, und rechnerisch ergibt es dann 100 Mio. statt „einige 10 Mio.“ Jahre. Der Einwand hält nicht. |
| **Status** | **bestätigt** |
| **Changelog** | Welt 7: Ein Stern mit 10 Sonnenmassen strahlt einige tausend Mal so hell wie die Sonne, nicht nur tausendmal. Sonst würde er rund 100 Mio. Jahre leben und nicht einige 10 Mio. Jahre. |

`public/js/w7/leben.js:264`
```
alt: hat 10-mal so viel Wasserstoff, strahlt aber tausendmal so hell.
neu: hat 10-mal so viel Wasserstoff, strahlt aber einige tausend Mal so hell.
```
`public/js/w7/errors.js:44`
```
alt: 'Genau: 10-mal so viel Wasserstoff, aber tausendfache Leuchtkraft. Er lebt nur einige 10 Mio. Jahre, die Sonne rund 10 Mrd. Jahre.'
neu: 'Genau: 10-mal so viel Wasserstoff, aber er strahlt einige tausend Mal so hell. Er lebt nur einige 10 Mio. Jahre, die Sonne rund 10 Mrd. Jahre.'
```

---

## w7-05 · Stern-Detektiv: Ablenker, die nicht sicher falsch sind

| Feld | Inhalt |
|---|---|
| **Befund** | (a) Bei Roten Zwergen kann der Ablenker `msSun` („… wird später ein Roter Riese und am Ende ein Weißer Zwerg“) erscheinen, obwohl er nicht sicher falsch ist. (b, unsicher) Umgekehrt kann bei sonnenähnlichen Sternen der Ablenker `redDwarf` („bleibt länger auf der Hauptreihe, als das Universum alt ist“) erscheinen. |
| **Ort** | `public/js/w7/detektiv.js:35` (`POOL`), Aussagen `:15`, `:17`, Kommentar `:33` („Ablenker, die für den jeweiligen Typ sicher falsch sind“) |
| **Beleg** | Mit `makeCase` über 15 000 Fälle (Seeds 1–3000) gezählt. (a) 2511 Rote Zwerge, T = 2900–3600 K. Davon zeigen **1269 (51 %)** den Ablenker `msSun`, 512 davon bei T ≥ 3400 K (R ≈ 0,3–0,47 R☉, M ≈ 0,3–0,5 M☉). Nach dem **eigenen Lehrsatz** des Spiels ist die Aussage für Rote Zwerge wahr: „Bis etwa 8 Sonnenmassen: **Roter Riese** → planetarischer Nebel → **Weißer Zwerg**“ (`spick.js:35`, ebenso `leben.js:264`). Nach Sternmodellen (Laughlin, Bodenheimer & Adams 1997) gilt das ab etwa 0,25 M☉ auch physikalisch, nur sehr spät. Das Spiel lehrt nirgends das Gegenteil (`leben.js:28`: „Ende noch nicht erreicht“). (b) 2485 sonnenähnliche Fälle, davon zeigen 1229 den Ablenker `redDwarf`. Nur **53** davon (2 % aller sonnenähnlichen Fälle) haben L < 0,64 L☉, und nur dort läge die Hauptreihenzeit nach der Faustformel über 13,8 Mrd. a. |
| **Widerlegungsversuch** | (a) Gelingt nicht. Wer Rote Zwerge nach dem Spickzettel einordnet, hält zwei Optionen für richtig. Gegen die README-Regel „genau eine richtige Antwort“ verstößt das in rund der Hälfte der Rote-Zwerg-Fälle. (b) Gelingt. Das Spiel lehrt „sonnenähnlich ⇒ rund 10 Mrd. Jahre“ (`physics.js:184`, `spick.js:37`) und „Rote Zwerge rechts unten“. Nach diesem Modell ist die Ablenker-Aussage für einen 5500–6500-K-Stern falsch. Die Grenzfälle (≈ 0,85 M☉, Spektraltyp G8–K0) liegen außerhalb dessen, was das Spiel lehrt, und betreffen nur 2 % der Fälle. Ein Tausch würde den Inhalt ohne Not ändern. |
| **Status** | **teilweise**: (a) bestätigt, (b) widerlegt, `POOL.msSun` bleibt. |
| **Changelog** | Welt 7, Stern-Detektiv: Bei Roten Zwergen kommt „wird später ein Roter Riese und am Ende ein Weißer Zwerg“ nicht mehr als falsche Antwort vor. Das kann für Rote Zwerge in ferner Zukunft zutreffen. |

`public/js/w7/detektiv.js:35` (nur der Eintrag `redDwarf`)
```
alt: redDwarf: ['msSun', 'msMassive', 'wd', 'giant']
neu: redDwarf: ['msMassive', 'wd', 'giant', 'super']
```
Alle vier neuen Ablenker sind für einen Roten Zwerg eindeutig falsch: Supernova nach 10⁷ a, keine Fusion mehr, Kern-Wasserstoff verbraucht bzw. „riesig, bald Supernova“. Der Test `w7.test.mjs:177–178` (zwei verschiedene Ablenker, nicht der eigene Typ) bleibt grün.

---

## w7-06 · Labor: „Die Hälfte erreicht ein Strahler erst bei rund 6000 bis 7000 K“

| Feld | Inhalt |
|---|---|
| **Befund (Erstprüfer)** | Der sichtbare Anteil erreicht nie 50 %, sein Höchstwert liegt bei 49,0 %. |
| **Ort** | `public/js/w7/labor.js:28` |
| **Beleg** | Eigenes Planck-Integral (40 000 Schritte, Mittelpunktregel): Maximum **49,04 % bei 6910 K**. 6000 K 47,5 % · 6500 K 48,8 % · 7000 K 49,0 % · 7500 K 48,6 % · 20 000 K 13,3 %. Das Labor zeigt mit `fmtSig(…, 2)` höchstens „49 %“. |
| **Widerlegungsversuch** | Gelingt. Der Satz begründet in derselben MC-Frage, warum die Option „**Rund** 50 %“ für 2900 K falsch ist: Rund die Hälfte gibt es erst bei 6000–7000 K, und dort sind es 47–49 %. Dieselbe Karte nennt 11,2 % als richtige Antwort „Rund 10 %“ (Abweichung 11 %), 49 statt 50 % ist dagegen nur 2 % daneben. Der Temperaturbereich ist richtig angegeben, und dass der Anteil darüber weiter stiege, behauptet der Satz nicht. Wer im Labor nachprüft, sieht 47–49 %, also „die Hälfte“ im selben Sinn wie „rund 10 %“. Ein echter Fehler liegt nicht vor. |
| **Status** | **widerlegt** |
| **Korrektur** | keine (Inhalt bleibt) |
| **Changelog** | entfällt |

---

## w7-07 · „Nano heißt 10⁻⁹ … = … ·10⁻⁷ m“ steht fest im Text

| Feld | Inhalt |
|---|---|
| **Befund** | Die Rückmeldung zum Fehler „nm mit 10⁻⁶ umgerechnet“ schreibt immer „… nm = … ·10⁻⁷ m“. Im Stern-Detektiv kommen aber auch 91–99 nm (·10⁻⁸ m) und 1000 nm (1·10⁻⁶ m) vor. |
| **Ort** | `public/js/w7/wien.js:39` (in `tChecks`; genutzt von `detektiv.js:72`, `wien.js:72`, `boss.js:77`) |
| **Beleg** | Über 15 000 Detektiv-Fälle: λ = 91–1000 nm. **822** Fälle unter 100 nm, **314** bei 1000 nm, zusammen 7,6 %. Beispiel msMassive mit 97 nm: Die Rückmeldung legt „…·10⁻⁷ m“ nahe, richtig sind 9,7·10⁻⁸ m. Im Wien-Rechner (300–950 nm) und im Boss (240 nm) stimmt der Text. In derselben Funktion zeigt die Nachbar-Rückmeldung („Du hast λ_max in nm eingesetzt …“, Z. 39) den konkreten Wert schon mit `${n0(lam * 1e9)}` und `${sciTex(lam)}`. |
| **Widerlegungsversuch** | Mit den Auslassungspunkten ist der Text eine Schablone, und 97 nm = 0,97·10⁻⁷ m ist streng genommen nicht falsch. In der Oberstufe ist aber die normierte Gleitkommaform üblich (1 ≤ Mantisse < 10), und die Rückmeldung richtet sich gerade an Lernende, die sich bei der Zehnerpotenz vertan haben. Wer „9,7·10⁻⁷“ daraus macht, liegt wieder um den Faktor 10 daneben. Der Einwand mildert den Befund, widerlegt ihn aber nicht. |
| **Status** | **bestätigt** |
| **Changelog** | Welt 7, Stern-Detektiv: Der Hinweis „Nano heißt 10⁻⁹“ rechnet jetzt die gegebene Wellenlänge in Meter um, statt immer „…·10⁻⁷ m“ vorzugeben. Bei 97 nm sind es 9,7·10⁻⁸ m. |

`public/js/w7/wien.js:39` (nur der dritte `chk` in der `nm`-Zeile)
```
alt: chk(ans * 1e-3, 'Nano heißt $10^{−9}$, nicht $10^{−6}$: $λ_{max} = … \\,\\text{nm} = … ·10^{−7}\\,\\text{m}$. Mit dem falschen Faktor wird $T$ 1000-mal zu klein.')
neu: chk(ans * 1e-3, `Nano heißt $10^{−9}$, nicht $10^{−6}$: $λ_{max} = ${n0(lam * 1e9)}\\,\\text{nm} = ${sciTex(lam)}\\,\\text{m}$. Mit dem falschen Faktor wird $T$ 1000-mal zu klein.`)
```
Gegenprobe (Kopie): 97 nm → „λ_max = 97 nm = 9,7·10⁻⁸ m“, 1000 nm → „= 1·10⁻⁶ m“.

---

## w7-08 · msMassive „lebt aber nur einige 10 Millionen Jahre“ (vom Erstprüfer als unsicher markiert)

| Feld | Inhalt |
|---|---|
| **Befund (Erstprüfer)** | Am heißen Ende (24 000–32 000 K) seien es eher 5–10 Mio. Jahre. |
| **Ort** | `public/js/w7/detektiv.js:16` |
| **Beleg** | Generator: L = 2500–51 000 L☉ (2502 Fälle). Die Hauptreihenzeit habe ich zwischen den **eigenen Lebenswegen** des Spiels interpoliert (12 M☉: 12 000 L☉ → 18 Mio. a, 40 M☉: 250 000 L☉ → 4,8 Mio. a, `physics.js:227–247`; log t linear in log L). Ergebnis: **9,6 bis 35,6 Mio. a**. Unter 15 Mio. a liegen 32 % der Fälle, unter 12 Mio. a 11 %. Die Faustformel (10 M☉ 31,6 · 15 M☉ 11,5 · 20 M☉ 5,6 Mio. a) unterschätzt bei hohen Massen, das sagt `leben.js:264` selbst. |
| **Widerlegungsversuch** | Gelingt. „Einige 10 Millionen Jahre“ ist eine Größenordnung (10⁷ a) und passt für den Großteil des Bereichs. Auch am heißesten Ende liegt sie höchstens um den Faktor 2–3 daneben, ohne dass die Größenordnung wechselt. Das Spiel verwendet dieselbe Größenordnung auch sonst (`spick.js:37` „10 Sonnenmassen einige 10 Mio. Jahre“). In der MC-Frage trennt die Aussage den Typ eindeutig von den Ablenkern (10¹⁰ a, Roter Riese → Weißer Zwerg, kein Wasserstoff mehr). Lernende werden in keinem Fall zu einer falschen Vorstellung geführt. Eine Änderung wäre Feinschliff, keine Fehlerkorrektur. |
| **Status** | **widerlegt** |
| **Korrektur** | keine (Inhalt bleibt) |
| **Changelog** | entfällt |

---

## w7-09 · Stern-Detektiv: Weißer Zwerg mit „Spektralklasse B/A“ (vom Erstprüfer als unsicher markiert)

| Feld | Inhalt |
|---|---|
| **Befund** | Nach der Temperaturfrage nennt die Erklärung für jeden Fall „Spektralklasse“ aus `specClass(T)`, bei Weißen Zwergen also „B“ oder „A“. Weiße Zwerge haben aber eigene Klassen (D…), und das Spiel lehrt das selbst. |
| **Ort** | `public/js/w7/detektiv.js:75` |
| **Beleg** | Typ `wd`: T = 8000–28 000 K → `specClass` liefert „A“ oder „B“. Das betrifft 2515 von 15 000 Fällen (17 %). Beispiel (Seed 1, Fall 0): `wd`, 126 nm → „T ≈ 23 016 K – Spektralklasse B.“ Das HRD-Sortierspiel lehrt dagegen `hrd.js:48` „‚D‘ steht für Weißer Zwerg“ und zeigt „Vollständige Spektralklasse: **DA2**“ für Sirius B (`physics.js:158`; die Zeile 203 im Erstbefund stimmt nicht). |
| **Widerlegungsversuch** | Die HRD-Achse in derselben Ansicht ist mit „Spektralklasse“ über O B A F G K M beschriftet (`kit.js:125`). „B“ lässt sich also als „steht in der Spalte B“ lesen, und bei Schritt 1 weiß man die Gruppe noch nicht. Als Aussage über den Stern („Spektralklasse B“) ist das bei einem Weißen Zwerg aber falsch und widerspricht der Lehre aus dem HRD-Modus. Die Korrektur macht genau diese Lesart ausdrücklich und ist für alle sechs Typen richtig. Der Einwand mildert, widerlegt aber nicht. |
| **Status** | **bestätigt** |
| **Changelog** | Welt 7, Stern-Detektiv: Nach der Temperatur steht jetzt „Temperaturbereich der Spektralklasse …“, weil Weiße Zwerge eigene Spektralklassen (D…) haben. |

`public/js/w7/detektiv.js:75`
```
alt: explain: `$T ≈ ${fmt(Math.round(c.Tans), 0)}\\,\\text{K}$ – Spektralklasse ${S.specClass(c.Tans)}.`
neu: explain: `$T ≈ ${fmt(Math.round(c.Tans), 0)}\\,\\text{K}$ – das ist der Temperaturbereich der Spektralklasse ${S.specClass(c.Tans)}.`
```

---

## w7-10 · `w7Crackle` ist als `cls: 'phys'` angemeldet (vom Erstprüfer als unsicher markiert)

| Feld | Inhalt |
|---|---|
| **Befund (Erstprüfer)** | Das Knistern ist ein Stimmungsklang mit Zufall, steht aber in der Klasse `phys` („exakt, keine Variation“). |
| **Ort** | `public/js/w7/w7.js:44` |
| **Beleg** | Die Tatsache stimmt: `Math.random()` für Einsatz, Filter und Pegel, dazu das Standard-`vary` (±3 %), und das widerspricht `core.js:730–731` sowie `API.md` §8. Im Modus ist der Klang aber **richtig beschriftet**: `labor.js:97` „Ton-Spielerei: … nur zum Hören gedacht, kein physikalischer Zusammenhang.“ Die README-Regel ist damit erfüllt. Die Klasse wirkt nur auf Bus-Pegel (`LEVEL.phys = 0,8`), Dauergrenze (`LIMIT.phys = 1,5 s`) und Ducking (nur `fb`/`fan`), siehe `core.js:739–740`, `:878`. Der Physik-Teil stimmt, nachgerechnet: hörbar erst ab 800 K (`labor.js:222`), Tonhöhe monoton 0,60 → 1,45. |
| **Widerlegungsversuch** | Gelingt als Inhaltsbefund. Lernende sehen oder hören dadurch nichts Falsches, Text und Beschriftung stimmen. Der Vorschlag `cls: 'ui'` würde den Klang um etwa 16 dB leiser machen (0,126 statt 0,8). Das ist eine Entscheidung über den Klang und keine Korrektur unter „Inhalt bleibt“, und ein Changelog-Satz für Lernende ergäbe keinen Sinn. Die Einordnung gehört zum Lead (siehe Anforderungen). |
| **Status** | **widerlegt** (als Inhaltsbefund). Die technische Beobachtung stimmt und geht an den Lead. |
| **Korrektur** | keine Inhaltskorrektur |
| **Changelog** | entfällt |

---

## w7-11 · Boss (Wiederholung Welt 1): „Einen Äther gibt es nicht – das zeigt der Michelson-Morley-Versuch“ (vom Erstprüfer als unsicher markiert)

| Feld | Inhalt |
|---|---|
| **Befund** | Das Warum eines Ablenkers schreibt dem Michelson-Morley-Versuch einen Beweis zu, den er nicht liefert. Gemessen wurde „kein Ätherwind“. „Kein Äther“ ist erst Einsteins Schluss, und so lehrt es Welt 1 selbst. |
| **Ort** | `public/js/w7/boss.js:49` (Wiederholungsfrage aus `w1/sorter`) |
| **Beleg** | Welt 1 unterscheidet ausdrücklich: `w1/sorter.js:23–24` („Einstein 1905: Es gibt keinen Äther.“ / „Michelson und Morley fanden keinen **Ätherwind**. Einstein braucht keinen Äther.“), `w1/boss.js:115` (Musterlösung: „Die Rettungsversuche waren widerlegt (Äthermitführung) oder **ad hoc (Lorentz-FitzGerald)**“ und erst danach „Einstein: Es gibt keinen Äther“). Wenn das Spiel die Lorentz-FitzGerald-Kontraktion als Rettungsversuch lehrt, der mit dem Nullresultat vereinbar ist, kann es nicht sagen, der Versuch allein „zeige“, dass es keinen Äther gibt. |
| **Widerlegungsversuch** | „MM zeigt: kein Äther“ ist eine häufige Schulvereinfachung. Hier handelt es sich aber um eine **Wiederholungsfrage zu Welt 1**, und Welt 1 lehrt die genauere Fassung. Die Korrektur ist ein einziges Wort, und das Warum widerlegt den Ablenker („Licht hat nur im Ruhesystem des Äthers c“) danach weiterhin: Dann müsste auf der bewegten Erde ein Ätherwind messbar sein. Der Einwand hält nicht. |
| **Status** | **bestätigt** |
| **Changelog** | Welt 7, Schularbeit (Wiederholung Welt 1): Der Michelson-Morley-Versuch zeigt, dass es keinen messbaren Ätherwind gibt. Dass es keinen Äther braucht, folgt erst aus Einsteins Theorie, wie in Welt 1. |

`public/js/w7/boss.js:49`
```
alt: why: 'Einen Äther gibt es nicht – das zeigt der Michelson-Morley-Versuch. Licht hat in jedem Inertialsystem $c$.'
neu: why: 'Einen Ätherwind gibt es nicht – das zeigt der Michelson-Morley-Versuch. Licht hat in jedem Inertialsystem $c$.'
```

---

## Anforderungen an den Lead

- **Klasse für Stimmungsklänge** (w7-10, ebenso w6-03): `w7Crackle` (`w7.js:44`) und `w6Shutter` (`w6/w6.js:50`) tragen `cls: 'phys'`, obwohl sie Zufall enthalten und keine Größe abbilden. Bitte festlegen, dass `phys` nur für Klänge gilt, die eine Größe abbilden (dann mit `vary: false`), und welche Klasse Stimmungsklänge der Welten bekommen. Achtung: `ui` wäre etwa 16 dB leiser als `phys`. Das ist keine Inhaltskorrektur und braucht keinen Changelog-Eintrag.

## Prüfweg

- Code gelesen: `physics.js` (vollständig), `boss.js:1–130`, `comic.js:275–300`, `labor.js:15–35` und `:90–105` und `:196–225`, `wien.js:1–135` und `:186–188`, `leben.js:264`, `errors.js:20–48`, `detektiv.js` (vollständig), `hrd.js:40–100`, `kit.js:90–125`, `spick.js:20–45`, `w7.js:44`, `test/w7.test.mjs:1–180`. Vergleichsstellen in `w1/sorter.js`, `w1/boss.js`, `w8/boss.js` und im Sound-Kern `core.js:725–1025`.
- Planck-Verhältnisse und sichtbarer Anteil mit eigenem Code gerechnet (`h`, `c`, `k_B`, `σ` nach CODATA, eigene Integration). `KKStar.planck`/`visibleFraction` wurden nicht verwendet.
- Zählungen über Seeds mit `…/gp/w7load.cjs` (Wien 20 000 Seeds je Generator, Detektiv 15 000 Fälle).
- Simulation aller Vorschläge: siehe „Gegenprobe“ oben.
