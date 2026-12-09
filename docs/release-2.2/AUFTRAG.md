# Update 2.2: Zusammenfassungszettel in Welt 10

Repo: Brokoli5191/karo-kosmos. Ausgangsstand ist main nach Update 2.1 (Welt 10 "Generalprobe"). Ist Welt 10 noch nicht fertig, beides zusammen umsetzen.
Gearbeitet wird direkt auf main, sonst nichts. Vor dem Commit `node --test` und die Release-Checks aus der README.

## Was gebaut wird

Ein kompakter Zusammenfassungszettel in Welt 10. Er ist eine eigene Seite "Zusammenfassung", erreichbar aus Welt 10 und über einen Knopf auf der Weltkarte neben "Schnell wiederholen".

### Aufbau des Zettels: klein zuerst, Tiefe auf Abruf
1. **Ganz oben: "Die 12 Sätze, die sitzen müssen".** Immer sichtbar.
2. **Darunter je Welt eine Karte** mit 3 bis 5 Kernpunkten. Sie ist standardmäßig sichtbar.
3. **In jeder Welt-Karte drei aufklappbare Bereiche** (Warum-Klappe-Stil), standardmäßig zu:
   - **"Warum?":** typische Erklär-Fragen der Schularbeit mit Kurzantwort.
   - **"Wie kommt die Formel zustande?":** Herleitung in wenigen Schritten.
   - **"Fallen":** 2 bis 4 typische Fehler.
4. **Am Ende: "Formeln umstellen".** Eine Tabelle: Formel → nach jeder Größe aufgelöst, mit Einheiten-Tipps.

### Funktionen
- **Karteikarten:** Ein Knopf "Als Karteikarten üben" zeigt alle Warum-Fragen als Karten. Vorne steht die Frage, hinten die Antwort, darunter zwei Knöpfe "gewusst" und "nicht gewusst". Nicht gewusste Karten kommen bei der nächsten Runde zuerst. Kein Wischen, nur Knöpfe. Etwa 3 Minuten pro Runde. Der Stand wird lokal gespeichert und löst keinen eigenen Upload aus (KV-Regeln aus dem Hotfix).
- **Druckansicht:** Print-CSS für A4, schwarzweißtauglich, mit allen Bereichen aufgeklappt, höchstens 4 Seiten.
- **Frag Claude:** Jede Warum-Karte hat einen eigenen, vollständigen Kontext (Frage und Kurzantwort), wie sonst `explainq`.

### Style
- Wie ein echter Spickzettel: Karopapier, Textmarker-Hervorhebungen für Schlüsselwörter, kleine Pixel-Icons pro Welt.
- Kompakte Schrift, gut lesbar bei 360 px.
- Formeln in derselben Darstellung wie im Formelheft. Nichts wird abgeschnitten.
- Effekte sind dezent: Aufklappen wie Papier, Karteikarten drehen sich um. Effekt-Stufen und Sprachregeln gelten.

### Inhaltliche Regeln
- **Der Inhalt unten ist verbindlich und geprüft.** Nichts erfinden, physikalische Aussagen nicht abschwächen.
- **Notation und Zahlenbeispiele müssen zu den Welten passen.**
  - Nutzt eine Welt andere Zahlen, z. B. Buchzahlen bei Garage oder Raumschiff, gilt das Beispiel der Welt.
  - Gibt es einen inhaltlichen Widerspruch zwischen diesem Dokument und einer Welt, nicht still anpassen, sondern mir melden.
- Bonus bleibt als "Bonus" markiert.
- **Prüfung vor dem Commit:** Ein Physik-Agent (Opus) gleicht den Zettel gegen die Welten ab: Zahlen, Notation, Formeln, keine Widersprüche.

Version 2.2.0, Changelog. An mich: Commit-Hash, Changelog und gemeldete Widersprüche.

---

# Inhalt des Zettels

## Die 12 Sätze, die sitzen müssen
1. **Postulat 1 (Relativitätsprinzip):** Die Naturgesetze sind in allen Inertialsystemen gleich. Kein Experiment kann eine absolute Bewegung feststellen.
2. **Postulat 2:** Die Lichtgeschwindigkeit c im Vakuum ist in allen Inertialsystemen gleich, unabhängig von der Bewegung von Quelle und Beobachter.
3. **Zeitdilatation:** Für wen sich die Uhr bewegt, der misst die längere Zeit. Es gilt Δt = γ·Δt₀.
4. **Längenkontraktion:** Bewegte Gegenstände sind in Bewegungsrichtung verkürzt, L = L₀/γ. Quer zur Bewegung ändert sich nichts.
5. **Gleichzeitigkeit:** Zwei Ereignisse an verschiedenen Orten längs der Bewegungsrichtung, die in einem Inertialsystem gleichzeitig sind, sind in einem dagegen bewegten nicht gleichzeitig.
6. **Kausalität:** Die Ursache kommt in jedem Inertialsystem vor der Wirkung.
7. **Lichtgeschwindigkeit als Grenze:** Nichts mit Masse erreicht c, γ würde unendlich.
8. **Gesehen ≠ gemessen:** Was man sieht, ist Licht, das gleichzeitig ankommt, aber zu verschiedenen Zeiten losgeschickt wurde.
9. **Doppler:** Bei Annäherung ist die Frequenz höher bzw. das Licht blauverschoben, bei Entfernung ist sie tiefer bzw. das Licht rotverschoben.
10. **Sterne:** Je heißer ein Körper, desto kürzer λ_max (Wien). Die Masse eines Sterns bestimmt seinen Lebensweg.
11. **Scheinkräfte:** Sie braucht man nur in beschleunigten (z. B. rotierenden) Bezugssystemen.
12. **Kepler:** Planeten laufen auf Ellipsen. Der Fahrstrahl überstreicht in gleichen Zeiten gleiche Flächen. T²/a³ ist für alle Planeten um dieselbe Sonne gleich.

---

## Welt 1: Michelson-Morley und Postulate
**Kern**
- Die Annahme vor 1887: Licht braucht ein Medium, den Äther. Die Erde fliegt mit etwa 30 km/s hindurch. Dadurch müsste es einen Ätherwind geben und c relativ zur Erde von der Richtung abhängen.
- Das Interferometer:
  - Ein Strahlteiler schickt Licht in zwei senkrechte Arme.
  - Spiegel werfen es zurück, die Strahlen werden überlagert, es entstehen Interferenzstreifen.
  - Ein Laufzeitunterschied ergibt einen Gangunterschied und damit eine Verschiebung der Streifen.
- Die Erwartung: Nach dem Drehen um 90° hätten sich die Streifen um etwa 0,4 verschieben müssen. Beobachtet wurden höchstens etwa 0,02, also ein Nullresultat.
- Einstein 1905: Es gibt keinen Äther und kein ausgezeichnetes Ruhesystem. Daraus folgen die beiden Postulate.

**Warum?**
- *Warum dreht man den Apparat?* Die Arme sind nie exakt gleich lang. Der Vergleich vor und nach der Drehung hebt diesen Fehler auf und verdoppelt den erwarteten Effekt.
- *Warum ist das "Boot quer" schneller als "längs"?* Längs kostet der Rückweg gegen die Strömung mehr Zeit, als der Hinweg gegenüber stillem Wasser spart.
- *Was folgt aus dem Nullresultat?* Kein messbarer Ätherwind. Für Einstein heißt das: c ist in allen Inertialsystemen gleich (Postulat 2).
- *Was sagt Postulat 1 genau?* Die Naturgesetze sind überall gleich, nicht die Messwerte. Zeiten und Längen dürfen sich zwischen Systemen unterscheiden.

**Wie kommt die Formel zustande?** (Boot-Analogie: Strömung v, Boot c, Strecke d)
1. Quer: Das Boot muss schräg gegen die Strömung halten. Nach Pythagoras ist c² = v² + c_eff², also c_eff = √(c² − v²).
2. Daraus folgt Δt_quer = 2d/√(c² − v²) = (2d/c)·γ.
3. Längs: Δt_längs = d/(c + v) + d/(c − v) = 2dc/(c² − v²) = (2d/c)·γ².
4. Verhältnis: Δt_quer/Δt_längs = √(1 − v²/c²) < 1.

**Fallen**
- "Postulat 1 heißt: alles ist relativ." Falsch: Die Gesetze sind gleich, nicht die Messwerte.
- Michelson hatte keinen Laser, sondern eine Lampe. Laser gibt es erst seit 1960.
- Die klassische Geschwindigkeitsaddition u' = u − v gilt für Licht nicht.

---

## Welt 2: γ, Zeitdilatation, Längenkontraktion
**Kern**
- γ = 1/√(1 − v²/c²), und es gilt immer γ ≥ 1.
  - v ≪ c ergibt γ ≈ 1 (Alltag).
  - v → c ergibt γ → ∞.
  - v = c ist für Körper mit Masse unmöglich, v > c ist nicht reell.
- **Zeitdilatation:** Δt = γ·Δt₀ (Mitschrift: Δt'' = Δt'·γ). Δt₀ ist die Eigenzeit: die Zeit der Uhr, die bei beiden Ereignissen am selben Ort ist. Sie ist immer die kürzeste gemessene Zeit.
- **Längenkontraktion:** L = L₀/γ, nur in Bewegungsrichtung. L₀ ist die Eigenlänge im Ruhesystem des Objekts und immer die größte gemessene Länge.
- **Symmetrie:** Jeder misst die Uhr des anderen als langsamer. Das ist kein Widerspruch, siehe Welt 3.
- **Beleg Myonen** (10 km Höhe, τ₀ = 2,2 µs, v = 0,999c, γ ≈ 22,4):
  - klassisch: Reichweite nur 659 m
  - im Erdsystem: τ ≈ 49 µs, Reichweite 14,7 km
  - im Myonsystem: Die Atmosphäre ist nur 447 m dick
  - Beide Systeme liefern dasselbe Ergebnis: Die Myonen kommen an.

**Warum?**
- *Warum gilt die Zeitdilatation für jede Uhr, nicht nur für die Lichtuhr?* Sonst könnte man durch den Vergleich zweier Uhrentypen die eigene Bewegung messen. Das verbietet Postulat 1.
- *Warum darf man im Lichtuhr-Dreieck in beiden Systemen dasselbe d verwenden?* Quer zur Bewegungsrichtung gibt es keine Kontraktion.
- *Warum kontrahiert quer nichts?* Sonst könnte man ablesen, wer sich "wirklich" bewegt, und das verbietet Postulat 1. Eine bewegte Kugel ist deshalb gemessen ein abgeplattetes Ellipsoid.
- *Warum kann ein Raumschiff nie c erreichen?* γ würde unendlich, die Formel verliert ihren Sinn.

**Wie kommt die Formel zustande?**
- *Zeitdilatation* (Lichtuhr, Mitschrift):
  1. RS1: Δt' = d/c, also d = c·Δt'.
  2. RS2: s = v·Δt'' und e = c·Δt''.
  3. Pythagoras: s² + d² = e².
  4. Eingesetzt: (c·Δt')² = (c·Δt'')² − (v·Δt'')².
  5. Durch c² geteilt: Δt'² = Δt''²·(1 − v²/c²).
  6. Wurzel gezogen: Δt'' = Δt'·γ.
- *Längenkontraktion* (Zug am Bahnsteig):
  1. Ein Zug mit Eigenlänge L₀ fährt mit v an der Beobachterin B vorbei.
  2. Im Zugsystem dauert das Vorbeifahren Δt = L₀/v. Diese Zeit messen zwei Zuguhren, sie ist also keine Eigenzeit.
  3. B erlebt Anfang und Ende am selben Ort, ihre Uhr misst die Eigenzeit Δt₀ = Δt/γ.
  4. Damit ist L = v·Δt₀ = L₀/γ.

**Fallen**
- γ auf der falschen Seite. Die Kontrolle: Relativ zu wem bewegt sich die Uhr? Der misst die längere Zeit.
- Die Eigenzeit dem falschen Beobachter zuordnen.
- Die Striche ' und '' bedeuten je nach Kapitel Verschiedenes. Deshalb über die Rolle merken, nicht über die Striche.
- In der Mitschrift steht "d = e² − s²". Richtig ist d² = e² − s².
- "Schwarze Löcher" gehören zur allgemeinen RT, nicht hierher.

---

## Welt 3: Relativität der Gleichzeitigkeit
**Kern**
- "Gleichzeitig" heißt: Synchronisierte Uhren eines Inertialsystems zeigen dieselbe Zeit. Synchronisiert wird mit einem Lichtsignal aus der Mitte.
- **Lampe in der Zugmitte:**
  - Im Zugsystem trifft das Licht vorne und hinten gleichzeitig ein.
  - Im Bahnsteigsystem trifft es hinten zuerst ein, weil die hintere Wand dem Licht entgegenläuft.
  - Das ist **kein** Laufzeit-Effekt. Der Unterschied bleibt, auch wenn man die Laufzeit herausrechnet.
- Nur Ereignisse an verschiedenen Orten **längs** der Bewegung sind betroffen. Liegen sie am selben Ort oder nur quer versetzt, bleiben sie gleichzeitig.
- **"Hintere Uhren gehen vor, vordere nach":** Vom Bahnsteig aus gemessen zeigt die hintere Zuguhr um v·L₀/c² mehr an (Bonus).
- **Auflösung des Zuglängen-Rätsels** (100 m, 0,6c): Markiert der Bahnhof gleichzeitig, misst er 80 m. Markiert der Zug gleichzeitig, liegen die Flecken 125 m auseinander. Beide messen den anderen kürzer, weil "gleichzeitig markieren" für beide etwas anderes bedeutet.

**Warum?**
- *Warum können Ursache und Wirkung nie vertauscht werden, warum laufen Ereignisse nicht "rückwärts"?*
  - Damit A das Ereignis B verursachen kann, muss ein Signal mit höchstens c von A nach B kommen, also Δx ≤ c·Δt.
  - Für solche Ereignisse ist die Reihenfolge in **allen** Inertialsystemen gleich.
  - Nur Ereignisse, die sich gar nicht beeinflussen können (Δx > c·Δt), können je nach System in anderer Reihenfolge erscheinen. Bei ihnen gibt es keine Ursache und keine Wirkung, die man vertauschen könnte.
  - Bonus: Δt' = γ·(Δt − v·Δx/c²). Die Reihenfolge kippt nur, wenn v·Δx/c² > Δt. Mit v < c geht das nur bei Δx > c·Δt.
- *Warum sind die Zuguhren nicht "falsch gestellt"?* Jedes System synchronisiert mit seinem eigenen Licht korrekt. Die Ergebnisse unterscheiden sich trotzdem, weil c für beide gleich ist.
- *Warum ist es kein Widerspruch, dass beide die Uhr des anderen als langsamer messen?* Jeder vergleicht die eine Uhr des anderen mit zwei eigenen, synchronisierten Uhren. Was gleichzeitig ist, hängt vom System ab.

**Fallen**
- "Das ist nur die Laufzeit des Lichts."
- "Mit genug Geschwindigkeit kann man Ursache und Wirkung tauschen."
- "Quer zur Bewegung ist Gleichzeitigkeit auch relativ."

---

## Welt 4: Verknüpfung (Garage, Raumschiff, Zwillinge)
**Rezept für jede Aufgabe**
1. Systeme festlegen.
2. Eigenzeit und Eigenlänge finden.
3. γ berechnen.
4. In **einem** System durchrechnen.
5. Gegenprobe im anderen System.
6. Gibt es einen Widerspruch: nach der Gleichzeitigkeit suchen.

**Kern** (Standardzahlen; nutzt Welt 4 Buchzahlen, gelten diese)
- **Garage** (4 m, Auto 5 m, 0,8c, γ = 5/3):
  - Im Garagensystem ist das Auto 3 m lang und passt.
  - Im Autosystem ist die Garage 2,4 m lang, das Auto passt nicht.
  - "Beide Tore gleichzeitig zu" gilt nur im Garagensystem. Im Autosystem ist die Front schon draußen, bevor das Heck drin ist.
  - Beide haben recht.
- **Raumschiff** (Stern in 8 Lj, 0,8c):
  - Auf der Erde vergehen 10 Jahre, an Bord 6 Jahre.
  - Für die Besatzung ist die Strecke nur 4,8 Lj lang, bei 0,8c dauert das ebenfalls 6 Jahre.
- **Zwillinge** (8 Lj hin und zurück, 0,8c):
  - Einstein altert 20 Jahre, Zweistein 12.
  - Zweistein ist bei der Rückkehr also 8 Jahre jünger.

**Warum?**
- *Warum ist Zweistein jünger und nicht Einstein, obwohl doch "alles relativ" ist?*
  - Die Lage ist nicht symmetrisch: Einstein bleibt in einem Inertialsystem, Zweistein wechselt bei der Umkehr das System.
  - Die Umkehr ist spürbar, denn Beschleunigung ist absolut.
  - Aus Zweisteins Sicht springt bei der Umkehr das "Jetzt auf der Erde" um 2·v·L/c² = 12,8 Jahre nach vorne (Bonus).
- *Lässt die Beschleunigung die Uhr langsamer gehen?* Nein. Uhren hängen nur von v ab. Die Beschleunigung markiert nur den Systemwechsel.
- *Warum ist das Garagen-Paradoxon kein Widerspruch?* "Gleichzeitig" bedeutet in beiden Systemen etwas anderes. Messbare Ergebnisse, etwa ob ein Tor das Auto trifft, sind in beiden Systemen gleich.

**Wie kommt die Formel zustande?**
- t_Erde = s/v.
- τ = t_Erde/γ (die Bordzeit ist Eigenzeit).
- s_Schiff = s/γ, also τ = s_Schiff/v.

**Fallen**
- "Symmetrisch, also altern beide gleich."
- Für die Besatzung die Strecke nicht kontrahieren.
- "Längenkontraktion ist eine optische Täuschung." Sie ist eine Messung, das Aussehen ist ein eigenes Thema (Welt 6).

---

## Welt 5: Dopplereffekt
**Kern**
- Bei Annäherung ist f höher bzw. λ kürzer (Blauverschiebung). Bei Entfernung ist f tiefer bzw. λ länger (Rotverschiebung).
- **Schall:** Es gibt ein Medium (die Luft). Deshalb macht es einen Unterschied, ob sich die Quelle oder der Beobachter bewegt, und es gibt zwei Formelpaare. c ist hier die Schallgeschwindigkeit, etwa 343 m/s.
- **Licht:** Es gibt kein Medium. Es zählt nur die Relativgeschwindigkeit, die Formel ist symmetrisch und enthält die Zeitdilatation.
- Für v ≪ c gilt z = Δλ/λ ≈ v/c.
- Anwendungen: Spektrallinien von Sternen und Galaxien, Doppelsterne, Radar-Geschwindigkeitsmessung.

**Warum?**
- *Warum klingt die Sirene beim Vorbeifahren plötzlich tiefer?* Bei konstantem v ist der Ton beim Kommen gleichbleibend höher und beim Wegfahren gleichbleibend tiefer. Beim Vorbeifahren springt er.
- *Warum gibt es beim Schall zwei verschiedene Formeln, beim Licht nur eine symmetrische?* Beim Schall ruht die Luft in einem bestimmten System. Beim Licht gibt es kein solches System (Postulat 1).
- *Wird der Ton beim Annähern immer höher?* Nein, nur lauter. Lauter ist nicht höher.

**Wie kommt die Formel zustande?**
- **Quelle bewegt sich auf mich zu:** Sie läuft ihren Wellenbergen hinterher. Der Abstand der Berge schrumpft auf λ' = (c − v)/f, also f' = c/λ' = f·c/(c − v).
- **Ich bewege mich auf die Quelle zu:** Ich treffe die Wellenberge mit c + v, also f' = (c + v)/λ = f·(c + v)/c.
- **Licht, Quelle entfernt sich (Bonus):**
  - Die Quelle sendet für mich nur alle γ·T einen Wellenberg (Zeitdilatation) und entfernt sich dazwischen um v·γ·T.
  - Damit ist λ' = (c + v)·γ·T = λ·(1 + v/c)·γ = λ·√((1 + v/c)/(1 − v/c)).
- Auflösen nach v: v ≈ z·c (für v ≪ c).

**Fallen**
- In die Schallformel die Lichtgeschwindigkeit einsetzen.
- Licht mit der Schallformel rechnen.
- Die falsche Variante wählen. Prüfe: Annäherung muss eine höhere Frequenz ergeben.

---

## Welt 6: Optische Verzerrung
**Kern**
- Sehen heißt: Licht, das **gleichzeitig ankommt**, aber zu verschiedenen Zeiten losgeschickt wurde. "Alles, was man sieht, ist Vergangenheit."
- **Hyperbolischer Stab:** Ein gerader Stab, der auf einen zufliegt, wird gekrümmt gesehen. Licht von den Enden ist früher gestartet, als der Stab noch weiter weg war. Gemessen ist der Stab gerade.
- **Scheinbare Überlichtgeschwindigkeit:** Fliegt ein Objekt direkt auf uns zu, scheint es mit v_schein = v/(1 − v/c) unterwegs. Bei 0,8c sind das scheinbar 4c. Es ist ein reiner Laufzeiteffekt.
- Längenkontraktion ist eine Messung. Das Aussehen ist ein zusätzlicher Effekt.
- Bonus: Eine bewegte Kugel wirkt trotz Kontraktion rund (Terrell). Für einen schnellen Beobachter drängen sich die Sterne nach vorne (Aberration).

**Warum?**
- *Warum sehen wir die Längenkontraktion nicht direkt?* Das Bild setzt sich aus Licht verschiedener Aussendezeitpunkte zusammen.
- *Warum ist die scheinbare Überlichtgeschwindigkeit kein Widerspruch?*
  - Ein Objekt fliegt 1 Lj mit 0,8c und braucht dafür 1,25 Jahre.
  - Das Licht vom Start ist schon 1 Jahr unterwegs, bevor wir den Start sehen.
  - Wir sehen die ganze Strecke also in 0,25 Jahren, das wirkt wie 4c.
  - Nichts ist wirklich schneller als Licht.

**Wie kommt die Formel zustande?**
1. Die Strecke D dauert D/v.
2. Den Start sehen wir nach D/c.
3. Gesehene Dauer: D/v − D/c.
4. Daraus folgt v_schein = D/(D/v − D/c) = v/(1 − v/c).

**Fallen**
- "Wir sehen die Längenkontraktion."
- "Was ich sehe, passiert jetzt."
- "Scheinbare Überlichtgeschwindigkeit widerlegt die Relativitätstheorie."

---

## Welt 7: Wien, HRD, Sternleben
**Kern**
- **Wien:** λ_max·T = 2,9·10⁻³ m·K. Heißer bedeutet: Das Maximum liegt bei kürzerer Wellenlänge, der Stern ist bläulicher. Die Sonne hat etwa 5800 K, ihr Maximum liegt bei etwa 500 nm.
- **HRD:**
  - Die Temperatur nimmt nach rechts **ab** (O B A F G K M).
  - Die Leuchtkraft steht logarithmisch auf der y-Achse.
  - Die Hauptreihe ist die Phase der Wasserstofffusion.
  - Riesen stehen oben rechts, Weiße Zwerge unten links.
- **Sternleben:**
  - Gaswolke → Protostern → Hauptreihe.
  - Sonnenähnliche Sterne: Roter Riese → planetarischer Nebel → Weißer Zwerg.
  - Massereiche Sterne: Überriese → Supernova → Neutronenstern oder Schwarzes Loch.
- Massereichere Sterne leben **kürzer**.

**Warum?**
- *Warum sind Riesen hell, obwohl sie kühl sind?* Sie haben eine riesige Oberfläche.
- *Warum sind Weiße Zwerge lichtschwach, obwohl sie heiß sind?* Sie sind winzig.
- *Warum lebt ein massereicher Stern kürzer?* Seine Leuchtkraft steigt viel stärker als seine Masse. Er verbraucht seinen Brennstoff deshalb weit schneller.
- *Wird die Sonne eine Supernova?* Nein, dafür ist sie zu leicht. Sie endet als Weißer Zwerg.

**Wie kommt die Formel zustande?**
- λ_max = 2,9·10⁻³ m·K / T und T = 2,9·10⁻³ m·K / λ_max.
- Einheiten: nm in m umrechnen (·10⁻⁹), °C in K (+273).

**Fallen**
- "Rote Sterne sind heißer."
- Die Temperaturachse des HRD verkehrt herum lesen.
- "Größere Masse heißt längeres Leben."
- Mit °C statt K rechnen.

---

## Welt 8: Bezugssysteme, Scheinkräfte, Coriolis
**Kern**
- Bewegung ist nur relativ zu einem Bezugssystem beschreibbar. Ein **Inertialsystem** ist unbeschleunigt, dort gilt Newtons erstes Gesetz.
- In beschleunigten bzw. rotierenden Systemen braucht man **Scheinkräfte**, um Bewegungen zu erklären. Sie haben keine Wechselwirkung als Ursache.
- **Zentripetalkraft:** real, im Inertialsystem, zeigt zur Mitte. **Zentrifugalkraft:** Scheinkraft im mitrotierenden System, zeigt nach außen.
- **Corioliskraft:** Bewegte Körper werden im rotierenden System abgelenkt, auf der Nordhalbkugel nach rechts. Folge: Tiefdruckgebiete drehen dort gegen den Uhrzeigersinn.
- **Foucault-Pendel:** Seine Schwingungsebene dreht sich relativ zur Erde. Das beweist die Erdrotation.

**Warum?**
- *Warum "fliegt" die Kugel von der Drehscheibe nach außen?*
  - Im Inertialsystem fliegt sie nach dem Loslassen geradeaus tangential weiter, es wirkt keine Kraft mehr.
  - Im mitrotierenden System sieht das wie ein Wegfliegen nach außen aus. Dafür braucht man die Zentrifugalkraft als Scheinkraft.
- *Warum drehen Tiefs auf der Nordhalbkugel gegen den Uhrzeigersinn?* Die Luft strömt ins Tief und wird dabei nach rechts abgelenkt. So entsteht ein Wirbel gegen den Uhrzeigersinn.
- *Dreht der Badewannenstrudel wegen Coriolis?* Nein, der Effekt ist dafür viel zu schwach.

**Wie kommt die Formel zustande?**
- ω = 2π/T, v = ω·r.
- F = m·v²/r = m·ω²·r, weil v = ω·r eingesetzt wird.
- F_C = 2·m·v·ω (Schulform, gilt für v ⟂ ω).
- u' = u − v (Galilei).

**Fallen**
- Zentrifugalkraft im Inertialsystem einzeichnen.
- Die Ablenkrichtung auf Nord- und Südhalbkugel verwechseln.
- Die Coriolisformel blind anwenden.

---

## Welt 9: Weltbilder und Kepler
**Kern**
- **Die Erde ist eine Kugel:**
  - Der Erdschatten bei der Mondfinsternis ist rund.
  - Schiffe verschwinden mit dem Rumpf zuerst hinter dem Horizont.
  - Die Höhe des Polarsterns ändert sich mit der geografischen Breite.
- **Eratosthenes:** Der Schattenwinkel von 7,2° ist 1/50 des Vollkreises. Damit ist U = 50·s, mit s ≈ 5000 Stadien bzw. rund 800 km. Ergebnis: U ≈ 40 000 km. Die genaue Länge eines Stadions ist unsicher.
- **Geozentrisch:** Aristoteles, Ptolemäus. Epizyklen erklären die Schleifenbahnen der Planeten.
- **Heliozentrisch:** Aristarch, Kopernikus (noch mit Kreisbahnen). Galilei: Jupitermonde, Venusphasen. Tycho Brahe liefert genaue Messdaten, aus denen Kepler die Ellipsen findet.
- **Kepler:**
  1. Ellipsenbahn, die Sonne steht in einem Brennpunkt.
  2. Gleiche Flächen in gleichen Zeiten.
  3. T²/a³ ist gleich für alle Planeten um dieselbe Sonne.

**Warum?**
- *Warum machen Planeten wie Mars Schleifen am Himmel?* Die Erde überholt den Mars auf der Innenbahn. Er scheint dann rückwärts zu laufen. Im geozentrischen Modell brauchte man dafür Epizyklen.
- *Warum ist ein Planet in Sonnennähe schneller?* Nach Kepler 2 überstreicht der Fahrstrahl in gleicher Zeit gleiche Flächen. Ist der Fahrstrahl kürzer, muss der Bogen länger sein.
- *Warum wurde das heliozentrische Weltbild so lange abgelehnt?* Man sah keine Fixsternparallaxe. Die Sterne sind dafür zu weit weg, nachgewiesen wurde sie erst 1838 (Bonus).

**Wie kommt die Formel zustande?**
- Kepler 3 zum Rechnen: T₁²/T₂² = a₁³/a₂³. Daraus folgt a₂ = a₁·(T₂/T₁)^(2/3) und T₂ = T₁·(a₂/a₁)^(3/2).
- Eratosthenes: U/s = 360°/α, also U = (360°/α)·s.

**Fallen**
- Die Sonne in die Mitte der Ellipse setzen.
- Kepler 3 auf Körper mit verschiedenen Zentralkörpern anwenden.
- "Im Mittelalter hielt man die Erde für flach" (Mythos).
- "Kopernikus hatte schon Ellipsen."

---

## Formeln umstellen (Tabelle)
| Formel | aufgelöst | Tipp |
|---|---|---|
| γ = 1/√(1 − v²/c²) | v = c·√(1 − 1/γ²) | γ = 2 ⇒ v ≈ 0,866c |
| Δt = γ·Δt₀ | Δt₀ = Δt/γ, γ = Δt/Δt₀ | Eigenzeit ist immer die kleinere |
| L = L₀/γ | L₀ = γ·L, γ = L₀/L | Eigenlänge ist immer die größere |
| t_Erde = s/v | s = v·t, v = s/t | Lj und Jahre: v in Bruchteilen von c |
| τ = t_Erde/γ | t_Erde = γ·τ | τ ist die Bordzeit |
| f' = f·c/(c ∓ v) | v = c·(1 − f/f') (Annäherung) | Schall: c ≈ 343 m/s |
| z = Δλ/λ ≈ v/c | v ≈ z·c | nur für v ≪ c |
| λ_max·T = 2,9·10⁻³ m·K | T = 2,9·10⁻³/λ_max | λ in m, T in K |
| F = m·ω²·r | ω = √(F/(m·r)) | ω = 2π/T |
| T₁²/T₂² = a₁³/a₂³ | a₂ = a₁·(T₂/T₁)^(2/3) | gleiche Einheiten auf beiden Seiten |
| U = (360°/α)·s | s = U·α/360° | α in Grad |
| v_schein = v/(1 − v/c) | v = v_schein/(1 + v_schein/c) | nur bei direkter Annäherung |
