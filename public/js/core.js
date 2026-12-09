'use strict';
/* =====================================================================
   Karo & Kosmos – Kern: Version, Speicher, Welten-Registry, Router,
   Formel-Renderer, Sound. Welten hängen sich über registerWorld()/
   registerMode() ein und dürfen sich gegenseitig nicht berühren.
   ===================================================================== */

const APP = {
  name: 'Karo & Kosmos',
  version: '2.2.1',
  date: '09.12.2026'
};

const CHANGELOG = [
  {
    v: '2.2.1', date: '09.12.2026', items: [
      '**Zusammenfassung korrigiert:** Sechs Stellen widersprachen den Welten und sind jetzt richtig. Die Sirene springt beim Vorbeifahren nicht, mit seitlichem Abstand fällt der Ton rasch, aber stetig. Kein Experiment stellt eine absolute Geschwindigkeit fest (Beschleunigung schon). Bei Ereignissen ohne mögliche Verbindung ist die Reihenfolge je nach System verschieden gemessen. Auf der Drehscheibe braucht man Zentrifugal- und Corioliskraft. Der hyperbolische Stab fliegt quer zu seiner Flugrichtung. Für v > c ist γ nicht reell.',
      '**Gleiche Schreibweise wie in den Welten:** Strecke s statt D bei der scheinbaren Überlichtgeschwindigkeit, F = 2·m·v·ω für die Corioliskraft, Aberration aus Sicht des Raumschiffs.'
    ]
  },
  {
    v: '2.2.0', date: '09.12.2026', items: [
      '**Zusammenfassung:** Welt 10 hat jetzt einen Spickzettel über alles. Oben stehen die 12 Sätze, die sitzen müssen, darunter für jede Welt die Kernpunkte. Aufklappen kannst du „Warum?“ mit typischen Erklär-Fragen, „Wie kommt die Formel zustande?“ und „Fallen“. Am Ende steht eine Tabelle, wie man jede Formel umstellt. Du erreichst den Zettel aus Welt 10 und über den Knopf „Zusammenfassung“ auf der Weltkarte.',
      '**Karteikarten:** „Als Karteikarten üben“ zeigt alle Warum-Fragen als Karten. Vorne steht die Frage, „Umdrehen“ zeigt die Antwort, dann wählst du „gewusst“ oder „nicht gewusst“. Was du nicht gewusst hast, kommt in der nächsten Runde zuerst. Der Stand bleibt auf deinem Gerät.',
      '**Zum Ausdrucken:** Der Zettel druckt sich auf höchstens vier A4-Seiten, schwarzweiß und mit allen Klappen offen. Zu jeder Warum-Frage gibt es „Frag Claude“.'
    ]
  },
  {
    v: '2.1.0', date: '09.12.2026', items: [
      '**Welt 10 „Generalprobe“:** Der letzte Gipfel auf der Weltkarte. Hier kommt kein neuer Stoff, nur Wiederholung aus den Welten 1 bis 9. Alle Fragen stammen aus den Welten selbst, mit ihren Lösungswegen. Prof Gamma ist hier Prüfer.',
      '**Fünf kurze Modi:** Blitzrunde (10 gemischte Fragen, ein Versuch, ca. 5 min), Formel-Memory (8 Paare Formel und Bedeutung, Zeit und Züge zählen, ca. 3 min), Stimmt’s? (12 Aussagen, „Stimmt.“ oder „Stimmt nicht.“, ca. 3 min), Rechen-Mix (5 Rechnungen aus 5 Welten mit neuen Zahlen, ca. 7 min) und die Generalprobe (kompakte Schularbeit über alle Welten, ca. 20 min). Jede Moduskarte zeigt jetzt, wie lange sie ungefähr dauert.',
      '**Gezielt üben:** Standardmäßig kommen nur Welten dran, in denen du schon einen Modus geschafft hast, mit „Alle Welten“ alle neun. Was im Fehlerheft steht, was wenige Sterne hat und was du länger nicht geübt hast, kommt öfter. Jede ausgewählte Welt ist in jeder Runde dabei, und was in den letzten zwei Runden dran war, kommt nicht gleich wieder.',
      '**Schwachstellen-Karte:** Nach der Generalprobe zeigt eine Ampel pro Welt, wo es noch hakt, mit dem Knopf „Hier üben“ direkt zum passenden Modus. Benotet wird wie in jeder Schularbeit, die Musik schweigt.',
      '**Schnell wiederholen:** Ein Knopf auf der Weltkarte startet sofort eine Blitzrunde, für die fünf Minuten zwischendurch. „Alle Spickzettel“ in Welt 10 führt zu den Spickzetteln der Welten 1 bis 9.',
      '**Neue Orden:** Blitzmerker (Blitzrunde 10 von 10), Formelfuchs (Memory ohne Fehlzug), Generalprobe Sehr gut und Alles grün (Schwachstellen-Karte komplett grün). Welt 10 hat ein eigenes ruhiges Musikthema und feiert mit Zeugnis-Stempel und Kreidestaub.',
      '**Kleinigkeiten:** Eine Runde in Welt 10 unter der Sternschwelle zählt als „Noch nicht geschafft“, du kannst gleich nochmal. Ein Modus, den du ohne Verbesserung wiederholst, schickt keinen eigenen Upload mehr an den Server.'
    ]
  },
  {
    v: '2.0.1', date: '09.12.2026', items: [
      '**Sync spart:** Dein Fortschritt geht jetzt gesammelt zum Server statt nach jeder Antwort. Geschaffte Modi, Sterne, Orden, ein Zurücksetzen und was du im Fehlerheft erledigst, kommen nach etwa 10 Sekunden an. Zwischenstände, Entwürfe und Reglerwerte reisen mit, wenn du einen Modus verlässt, die Seite schließt oder das Handy weglegst, sonst spätestens nach 5 Minuten. Auf deinem Gerät wird weiterhin alles sofort gespeichert.',
      '**Sync pausiert:** Ist das Tageslimit des Servers erreicht, steht auf der Weltkarte „Sync pausiert bis …“ mit der Uhrzeit, ab der es weitergeht. Dein Fortschritt bleibt auf dem Gerät und wird danach in einem Rutsch hochgeladen. Bisher stand in dem Fall fälschlich „Offline“ da.'
    ]
  },
  {
    v: '2.0.0', date: '09.12.2026', items: [
      '**Hintergrundmusik:** Jede Welt hat ihr eigenes Musikthema, live im Browser erzeugt. Beim Lesen wird sie ruhiger, im Labor lebendiger, in der Schularbeit blendet sie aus (Prüfungsruhe, abschaltbar). Betrittst du eine Welt, spielt ihr kurzes Erkennungsmotiv. In der Musik-Box hörst du alle Themen an. Ein- und ausschalten kannst du sie oben mit dem Notenknopf, die Lautstärke stellst du unter „Einstellungen“ ein.',
      '**Alles bewegt sich:** Prof Gamma, Einstein, Zweistein und Karo haben echte Pixel-Animationen. Auf der Weltkarte läuft Karo von Welt zu Welt, Comics zeichnen sich Strich für Strich, Sprechblasen tippen ihren Text (ein Tipp zeigt alles sofort, unter „Einstellungen“ gibt es auch „Text sofort“). Jede Welt hat einen eigenen Hintergrund: Lichtwellen, Zahnräder, Regen, Konfetti, Schallringe, Linsenreflexe, funkelnde Sterne, Blätter und Sternenhimmel.',
      '**Feiern:** Jede Welt feiert anders, wenn du einen Modus schaffst: Interferenzringe, tickende Uhren, Blitze, ein Geburtstagskuchen, Schallwellen, ein Kamerablitz, eine Sternexplosion, ein Wirbel und eine Planetenbahn. Für eine Eins in der Schularbeit gibt es Feuerwerk, und vor jeder Schularbeit stehen sich Prof und Karo gegenüber. Hast du alle neun Welten geschafft, zeichnet sich deine Urkunde „Schularbeit-bereit“.',
      '**Mehr Klang:** Jeder Knopf, jeder Regler (auch mit den Pfeiltasten) und jede Antwort klingt. Richtig-, Stern- und Fanfarenklänge passen sich der Tonart der laufenden Musik an. Häufige Klänge wechseln leicht, und der Klang kommt von der Stelle, an der du getippt hast. Fehlerheft, Formelheft, Musik-Box und Urkunde klingen jeweils eigen.',
      '**Neu beim Start:** Zuerst kommt ein Titelbild. Beim allerersten Mal erklären drei Zettel die Weltkarte, das Formelheft und das Fehlerheft mit „Frag Claude“. Danach fragt das Spiel nach Ton und Musik.',
      '**Fortschritt:** Pixel-Leisten zeigen, wie viele Fragen gelöst und wie viele Sterne gesammelt sind. Ein gesperrter Modus rüttelt am Schloss, ein frei gewordener schließt sich auf. Beim Abschluss hält Karo die neue Formel hoch, bevor sie ins Formelheft fliegt, dazu siehst du Fehlversuche und deine beste Serie. Es gibt vier neue Orden: Volle Welt, Lichtgeschwindigkeit, Heft sauber und Formelsammler.',
      '**Feinschliff:** Am Laptop sind die Zeilen kürzer (höchstens etwa 70 Zeichen). Lange Formeln brechen am Handy nach dem Gleichheitszeichen um, statt seitlich zu scrollen. Kästchen sind gezeichnet, Hinweise kleben als Zettel, am Laptop gibt es einen Pixel-Mauszeiger, und die Warum-Klappe faltet sich wie Papier auf. Bist du offline, sagt dir ein Zettel, dass dein Fortschritt gespeichert bleibt. Die Schriften kommen jetzt direkt vom Spiel, deshalb springt beim Laden nichts mehr. Alles Bewegte richtet sich nach „Effekte: voll, dezent, aus“. Wünscht dein Gerät weniger Bewegung, sind die Effekte jetzt von selbst aus (bisher dezent), „dezent“ kannst du trotzdem wählen.',
      '**Schularbeit:** Bei Note 5 stand „Geschafft!“. Jetzt steht „Abgegeben“ da, und du kannst gleich nochmal antreten.',
      '**Korrektur Welt 1, 2 und 4:** In der Schularbeit behauptete ein falscher Satz, kein Signal könne genau so schnell wie Licht sein. Ein Lichtsignal ist aber genau so schnell. Jetzt steht da: Kein Signal ist schneller als Licht, und kein Körper mit Masse erreicht die Lichtgeschwindigkeit.',
      '**Korrektur Welt 1:** Springt der Spiegel im Interferometer um mehrere Streifen, hörst du jetzt so viele Ticks, wie Streifen durchwandern. Vorher waren es höchstens vier. Beim Wechsel zwischen Lampe und Laser tickt nichts mehr, weil dabei kein Streifen wandert.',
      '**Korrektur Welt 2:** Die Ticks der Lichtuhr kommen jetzt von der Seite, auf der die Uhr am Bildschirm steht (A links, B rechts). In der Sicht von RS1 kamen sie vorher von der falschen Seite, und es klang, als würde die ruhende Uhr langsamer ticken. Wer zurücksetzt, hört keine Ticks mehr, die noch für die alte Messung geplant waren.',
      '**Korrektur Welt 3:** Licht aus der Mitte kommt nur bei Uhren gleichzeitig an, die im jeweiligen System ruhen. Die Frage behauptete das vorher für jedes Inertialsystem. Eine Begründung im Lampen-Labor nannte die falsche Laufzeit der vorderen Zuguhr (richtig: 200 ns in den 250 ns zwischen den Treffern). Der Rechenhinweis zur Zuglänge war ein abgebrochener Satz und zeigt jetzt den Ansatz Δt = γ·200 ns. Zwei Lösungswege beginnen jetzt mit der gesuchten Größe, und ein Titel im Formelheft ist sprachlich berichtigt.',
      '**Korrektur Welt 4:** Bei den Grüßen der Zwillinge fehlte wegen eines Rundungsfehlers der letzte hörbare Gruß an Einstein. Falsche Versuche in der Schularbeit zählen jetzt auch nach dem Neuladen, wie in den anderen Welten. Die Lösungswege zu B3 und B5 zeigen jetzt die Rechnung statt nur Zwischenergebnisse, und die Sternreise im Rezept-Trainer ist wie Garage und Station als Standardbeispiel gekennzeichnet.',
      '**Korrektur Welt 5:** In einer Antwort stand „auch aus ihrer Sicht“, ohne dass klar war, wessen Sicht gemeint ist. Jetzt heißt es „auch in diesem System“. Ein Stern wackelt durch seinen Planeten um einige bis einige zehn m/s, vorher stand nur „einige m/s“ (51 Pegasi: rund 56 m/s). Die Sirene im Labor ist nach einem kurzen App-Wechsel wieder zu hören.',
      '**Korrektur Welt 6:** γ·(1 − v/c) heißt jetzt richtig „Kehrwert des Dopplerfaktors“, bei 0,8 c ist der Dopplerfaktor 3 und nicht 1/3. Im Fall „Überlicht im Teleskop“ fotografiert das Teleskop, denn „beobachten“ heißt in dieser Welt „messen“. Bei der Laufzeit-Kamera steht jetzt, dass der Auslöseklang nur Stimmung ist. Die langen Formeln im Herleitungs-Puzzle sind am Handy nicht mehr abgeschnitten.',
      '**Korrektur Welt 7:** Bei Weißglut kommen Gelb, Grün und etwas Blau dazu, weiß wirkt das Eisen vor allem wegen der Helligkeit. Überriesen stehen im Spickzettel ganz oben, kühl wie Beteigeuze oder heiß wie Rigel. Der Wien-Rechner rechnet °C-Aufgaben durchgehend mit T = ϑ + 273. Ein Stern mit 10 Sonnenmassen strahlt einige tausend Mal so hell, nicht nur tausendmal. Im Stern-Detektiv kommt „Roter Riese, dann Weißer Zwerg“ bei Roten Zwergen nicht mehr als falsche Antwort vor, „Nano heißt 10⁻⁹“ nennt die echte Wellenlänge in Meter, und bei der Temperatur steht „Temperaturbereich der Spektralklasse“, weil Weiße Zwerge eigene Klassen haben. Der Michelson-Morley-Versuch zeigt „keinen Ätherwind“. Dass es keinen Äther gibt, folgt erst aus Einstein.',
      '**Korrektur Welt 8:** Nur am Pol bleibt die Schwingungsebene des Foucault-Pendels gegenüber den Sternen fest, anderswo dreht sich der Boden langsamer darunter weg. Die Corioliskraft lenkt nicht jeden bewegten Körper ab, bei Bewegung parallel zur Drehachse ist sie null. Unter der Wetterkarte steht, dass das Windrauschen nur Stimmung ist. Zahlen stehen wie im restlichen Spiel (echtes Minus, 1200 kg). In der Fehlerjagd zum Kettenkarussell steht 504 N, damit die Zeile nur noch den gesuchten Fehler enthält. Der Lösungsweg zum Pendel am Nordpol nennt die gesuchte Größe, und die Uhr der Wetterkarte springt nach 23 h richtig auf den nächsten Tag.',
      '**Korrektur Welt 9:** Die Mars-Bahn in Tychos Modell schließt jetzt die Erde ein, vorher hätte Mars nie gegenüber der Sonne stehen können. Aristarchs Lehre kennen wir vor allem, aber nicht nur aus Archimedes. Beim Abschluss steht „Ein Fehlversuch“ wie überall. Der Lösungsweg bei Eratosthenes rundet auf drei Ziffern, denn genauer als die Messung ist die Rechnung nicht.',
      '**Weltkarte:** Die gepunkteten Wege liefen auf der zweiten Seite durch die Weltnamen und über den Rand, weil sie während des Umblätterns vermessen wurden. Jetzt sitzen sie richtig.',
      'Bei den °C-Aufgaben im Wien-Rechner verschiebt sich die Lösung um höchstens 0,05 %, Antworten mit 273,15 gelten weiter als richtig. Sonst hat sich keine Zahlen-Antwort geändert. Einträge im Fehlerheft zeigen den berichtigten Text.'
    ]
  },
  {
    v: '1.9.0', date: '08.12.2026', items: [
      '**Formelheft komplett:** Im Formelheft stehen jetzt von Anfang an alle Formeln, so wie in deinem Schulheft und bei der Schularbeit. Unter jeder Formel steht, in welchem Modus du sie übst.',
      '**Mein Fehlerheft:** Jede Aufgabe, die du falsch beantwortest, landet von selbst im Fehlerheft. Du findest es auf der Weltkarte neben dem Formelheft. Unter „Wiederholen“ bekommst du bis zu zehn davon gemischt. Beantwortest du eine Aufgabe zweimal hintereinander auf Anhieb richtig, wird sie gestrichen. Mit Login ist das Heft auf allen Geräten gleich.',
      '**Mehr Gefühl beim Antworten:** Der RICHTIG-Stempel knallt mit Tintenspritzern aufs Blatt, ein blauer Haken zeichnet sich ein. Bei einem Fehler kringelt ein roter Kuli die Antwort ein. Nach 3, 5 und 10 richtigen Antworten in Folge klebt ein Zettel am Rand.',
      '**Abschluss:** Die Sterne fliegen einzeln in die Anzeige, dazu Konfetti aus Papierschnipseln. Beim ersten Abschluss schreiben sich die Formeln des Modus ins Heft. Schaffst du eine Welt, zeichnet sich auf der Karte der Weg zur nächsten, eine kleine Figur läuft mit, und es gibt den Stempel „WELT GESCHAFFT“.',
      '**Prof Gamma, Einstein und Zweistein** blinzeln jetzt und reagieren auf deine Antworten: Sie freuen sich, grübeln mit oder zeigen den Daumen hoch.',
      '**Kleinigkeiten:** Die Seiten blättern beim Wechseln um, Knöpfe sinken beim Drücken ein, Regler haben einen Bleistiftstummel als Griff, und auf der Karte zeigt ein Pin, wo du gerade stehst.',
      '**Einstellungen:** Unter „Effekte“ wählst du voll, dezent oder aus. Wünscht dein Gerät weniger Bewegung, sind die Effekte von selbst dezent.'
    ]
  },
  {
    v: '1.8.2', date: '08.12.2026', items: [
      '**Sprechblasen:** Der Zipfel sitzt jetzt sauber auf der Kante und zeigt auf den Mund. Kein Loch, keine doppelte Linie, auch der Schatten läuft ohne Lücke mit.',
      '**Ton „Papier & Pixel“:** Rascheln, Stift, Stempel und kleine Pixel-Fanfaren, alles live erzeugt. Beim ersten Start fragt dich das Spiel, ob du mit Ton spielen willst. Den Lautsprecher zum Stummschalten findest du oben auf jedem Bildschirm, die Lautstärke in den Einstellungen.',
      '**Physik zum Hören:** In jeder Welt klingt das Experiment mit, zum Beispiel die tickenden Lichtuhren in Welt 2, die Blitze in Welt 3 oder die Sirene in Welt 5. Wo ein Klang nur Stimmung macht und keine Physik zeigt, steht das dabei.',
      '**Vibration:** Auf Android-Handys spürst du richtige und falsche Antworten, jeden Stern und den Abschluss. Abschalten kannst du das in den Einstellungen.'
    ]
  },
  {
    v: '1.8.1', date: '04.12.2026', items: [
      '**Schularbeit:** Deine Prozente werden nie mehr über eine Notengrenze aufgerundet. 89,7 % steht jetzt als 89,7 % da und nicht als 90 %, und die Sterne passen zur Zahl.',
      '**Fehlerjagd:** Die Liste der typischen Fehler verrät dir nichts mehr im Voraus. Sie erscheint erst, wenn du alle Fehler gefunden hast.',
      '**Welt 5:** Die richtige Antwort ist nicht mehr auffällig oft die kürzeste.',
      '**Kleinigkeiten:** Beim Abschluss steht jetzt „Ein Fehlversuch“ oder „2 Fehlversuche“. Negative Zahlen haben ein echtes Minuszeichen (−1,2 ns). Frag Claude bekommt im Comic von Welt 4 die Bildtexte ohne die Rezept-Nummern.'
    ]
  },
  {
    v: '1.8.0', date: '04.12.2026', items: [
      '**Welt 9 komplett:** Weltbilder und die Kepler’schen Gesetze, von der runden Erde bis zur Ellipsenbahn. Comic, Beweis-Sammler, Eratosthenes-Experiment, Planetarium, Kepler-Labor, Zeitstrahl-Sortierer, Rechen-Trainer, Fehlerjagd, Schularbeit und Spickzettel.',
      'Im Eratosthenes-Experiment stellst du den Schattenwinkel selbst ein und rechnest wie vor über 2000 Jahren den Erdumfang aus, auch mit der unsicheren Länge eines Stadions.',
      'Im Planetarium läuft die Mars-Schleife einmal mit der Sonne und einmal mit der Erde in der Mitte. Du findest heraus, warum die Schleife allein noch nicht zwischen den Weltbildern entscheidet.',
      'Im Kepler-Labor zeichnest du Ellipsen mit Faden und Nadeln, vergleichst gleiche Flächen und prüfst $T^2/a^3$ für die Planeten. Dazu kommt die Falle mit dem Mond.',
      'Die Schularbeit wiederholt auch Stoff aus Welt 1 und 2, danach ist der Spickzettel frei.'
    ]
  },
  {
    v: '1.7.0', date: '03.12.2026', items: [
      '**Welt 7 komplett:** Wien’sches Verschiebungsgesetz, Hertzsprung-Russell-Diagramm und das Leben der Sterne. Comic, Schwarzer-Strahler-Labor, Wien-Rechner, HRD-Sortierspiel, Sternleben-Zeitreise, Zukunft der Sonne, Stern-Detektiv, Fehlerjagd, Schularbeit und Spickzettel.',
      'Im Comic findest du heraus, warum glühendes Eisen erst rot und dann weiß leuchtet und wo es dabei am stärksten strahlt.',
      'Im Labor drehst du an der Temperatur und siehst, wie das Maximum nach $λ_{max}·T = 2{,}9·10^{−3}\\,\\text{m·K}$ wandert. Der Wien-Rechner bringt jede Runde neue Zahlen und merkt, wenn du °C statt K einsetzt oder Nanometer falsch umrechnest.',
      'Im HRD-Sortierspiel setzt du Sterne selbst ins Diagramm. In der Zeitreise verfolgst du, wie ein Stern je nach Masse als Weißer Zwerg, Neutronenstern oder Schwarzes Loch endet.',
      'Die Schularbeit wiederholt auch Stoff aus Welt 1, 2 und 4, danach ist der Spickzettel frei.'
    ]
  },
  {
    v: '1.6.0', date: '03.12.2026', items: [
      '**Welt 5 komplett:** Der Dopplereffekt bei Schall und Licht. Comic, Wellenfronten-Labor, Herleitung, Schall gegen Licht, Rechen-Trainer, Spektrallinien-Detektiv, Grußkarten-Zähler, Fehlerjagd, Schularbeit und Spickzettel.',
      'Im Labor siehst du einen Wert erst, wenn du ihn selbst gerechnet hast, und den Film spielst du erst nach deiner Vorhersage ab.',
      'Bei Schallaufgaben merkt das Spiel, wenn du die Formel für die bewegte Quelle mit der für den bewegten Beobachter verwechselst, und sagt dir, welche passt.',
      'Im Grußkarten-Zähler zählst du die Geburtstagsgrüße aus Welt 4 nach und siehst, warum Zweistein jünger zurückkommt.',
      '**Eingaben mit Malpunkt:** „0,385·c“ oder „2·m/s“ werden jetzt erkannt, so wie die Werte in den Aufgaben stehen.'
    ]
  },
  {
    v: '1.5.0', date: '03.12.2026', items: [
      '**Welt 6 komplett:** Wie schnelle Dinge aussehen, mit dem roten Faden „Sehen ist nicht Messen“. Comic, Laufzeit-Kamera, Stab-Labor, Überlicht-Rätsel, Herleitungs-Puzzle, Detektiv, Fehlerjagd, Schularbeit und Spickzettel.',
      'In der Laufzeit-Kamera setzt du ein Foto aus Lichtpunkten zusammen, im Stab-Labor entsteht die Hyperbel live. Im Überlicht-Rätsel rechnest du am Zeitstrahl nach, warum $0{,}8\\,c$ wie $4\\,c$ aussieht.',
      'Bonus „Blick durchs Bullauge“: Aberration, Doppler-Farben und Terrell-Drehung, freiwillig und ohne Sterne.',
      '**Welt 8 komplett:** Bezugssysteme und Coriolis, vom Ringelspiel im Prater bis zum Foucault-Pendel im Panthéon.',
      'Im Drehscheiben-Labor schneidest du den Faden durch und vergleichst dieselbe Bewegung von außen und mitrotierend. Im Kräfte-Zeichner setzt du Kraftpfeile aus beiden Sichten, IS-Detektiv und Rechen-Trainer bringen jede Runde neue Fälle und Zahlen.',
      'Auf der Coriolis-Wetterkarte siehst du, warum Tiefs im Norden gegen den Uhrzeigersinn drehen und warum der Badewannen-Wirbel ein Mythos ist. Im Kreis-Puzzle leitest du $v = \\omega \\cdot r$ und $F = m \\cdot \\omega^2 \\cdot r$ her.',
      'Beide Schularbeiten wiederholen auch Stoff aus früheren Welten, danach ist der Spickzettel frei.',
      '**Sortieren mit der Tastatur:** Mit Tab zur Zeile, Enter oder Leertaste nimmt sie und setzt sie wieder ab.',
      '**Kleinigkeiten:** Bonus-Modi ohne Sterne zeigen beim Abschluss keine Sterne mehr. Vierstellige Zahlen stehen ohne Abstand (2911), erst ab 10 000 mit. Bei falscher Einheit heißt es jetzt „gefragt ist ein Winkel“.'
    ]
  },
  {
    v: '1.4.3', date: '03.12.2026', items: [
      '**Am Handy:** Reiterleisten brechen in eine zweite Zeile um, statt Reiter seitlich zu verstecken, z. B. „Lückentext“ im Herleitungs-Puzzle von Welt 1 und 2 oder „Alltag (Bonus)“ bei Gamma.'
    ]
  },
  {
    v: '1.4.2', date: '03.12.2026', items: [
      '**Welt 2:** Falsche Antworten zählen sofort, auch wenn du zwischendurch neu lädst. In der Schularbeit gibt es nach dem Neuladen keine vollen Punkte mehr für eine schon falsch beantwortete Aufgabe, und die Prozentangabe wird abgerundet.',
      '**Welt 2:** Fertige Modi kannst du mit „Nochmal von vorne“ wiederholen und dabei mehr Sterne holen, auch das Zuglängen-Rätsel und das Herleitungs-Puzzle.',
      '**Welt 2, Lichtuhr:** Der Tipp kommt erst nach einem Versuch, der Regler startet bei keinem Zielwert, und mit ±0,001 c triffst du das Ziel auch am Handy.',
      '**Welt 2:** Ausgewogenere Antwortmöglichkeiten in Comic, Myon-Mission, Eigenzeit-Detektiv und Fehlerjagd. Der Zug ist am Handy lesbar beschriftet, und die Bilder wechseln mit dem hellen oder dunklen Design mit.',
      '**Welt 1, Schularbeit:** Die Frage zum Licht quer zum Ätherwind hat eine Antwortmöglichkeit mehr, die richtige erkennt man nicht mehr an der Länge.',
      '**Mehrere Geräte:** Ein Zwischenstand, der unverändert neu gespeichert wird (z. B. beim Reiterwechsel), behält sein Datum und verliert beim Abgleich nicht mehr gegen einen älteren Stand.'
    ]
  },
  {
    v: '1.4.1', date: '03.12.2026', items: [
      '**Welt 1, Schularbeit:** Neu ist **Teil C · Herleitung** (Laufzeit längs, 6 Punkte), insgesamt jetzt 34 Punkte. Falsche Versuche zählen auch nach dem Neuladen.',
      '**Welt 1:** Labor und Herleitungs-Puzzle kannst du nach dem Abschluss wirklich nochmal spielen und deine Sterne verbessern. Falsche Antworten zählen sofort.',
      '**Welt 1, Boot-Rennen:** Die Laufzeiten siehst du erst nach deiner Vorhersage. Wechselst du mitten im Rennen den Reiter, geht die Mission trotzdem weiter.',
      '**Schularbeiten:** Teilpunkte stehen wieder in einem kleinen Kästchen. In Welt 1, 3 und 4 wird die Prozentangabe abgerundet, damit sie zu Note und Sternen passt (89,7 % statt 90 %).',
      'Im Comic von Welt 1 blättern die Pfeiltasten nicht mehr hinter einem offenen Fenster (Frag Claude, Formelheft).'
    ]
  },
  {
    v: '1.4.0', date: '03.12.2026', items: [
      '**Welt 4 komplett:** Verknüpfung relativistischer Effekte – Garagen-Paradoxon, Sternreise und Zwillingsparadoxon. Einstein bleibt auf der Erde, Zweistein reist.',
      'Neun Modi: Comic „Zweistein reist, Einstein wartet“, Rezept-Trainer, Garagen-Paradoxon, Raumschiff-Reise, Zwillings-Reise, Paradox-Gericht, Fehlerjagd, Boss „Generalprobe Relativität“ (Welt 1–4) und Spickzettel.',
      'Das **Rezept** für Verknüpfungsaufgaben zieht sich durch alle Modi; der Rezept-Trainer prüft jeden Schritt einzeln, mit Zufallszahlen.',
      'Garage mit Umschalter Garagen- / Autosystem, Tor-Uhren, E1/E2 mit Zeitstempeln und Aufgabe $v_{min}$. Sternreise mit beiden Sichten nebeneinander und der Auflösung $3{,}6 + 6{,}4 = 10$.',
      'Zwillings-Reise mit Altersanzeigen, animiertem Gleichzeitigkeitssprung, Reglern für Entfernung und $v$ sowie Geburtstagsgrüße-Zähler (Teaser für Welt 5).',
      'Garage und Raumschiff sind als **Standardbeispiel** gekennzeichnet.',
      'Drei neue Formelheft-Einträge: Reise, Altersunterschied der Zwillinge, Gleichzeitigkeitssprung (Bonus).',
      '**Labore am Laptop:** Simulation links, Regler und Frage rechts daneben – auch mit aufgeklapptem Formelheft musst du nicht mehr zwischen Bild und Aufgabe scrollen. Am Handy bleibt alles untereinander.',
      '**Rechenhinweise verraten nichts:** Der Hinweis nach einer falschen Rechnung zeigt den Ansatz, nie das Ergebnis.',
      '**Frag Claude:** Formeln kommen als lesbarer Text an statt als Formel-Code, Ungleichungen bleiben vollständig, Punktestände bleiben draußen.',
      '**Ziehen und Ordnen:** Zeilen lassen sich am Handy und mit der Maus über mehrere Plätze auf einmal ziehen.',
      '**Kleinigkeiten:** „Jahre“ und „Tage“ statt „a“ und „d“ in Hinweisen, „Jahren“ und „Lichtjahren“ gelten als Einheit, der Pfad auf der Weltkarte läuft nicht mehr durch die Beschriftungen, die Seite wackelt am Handy nicht mehr seitwärts, eine wiederholte Schularbeit startet mit leeren Erklärfeldern, gesperrte Regler sehen gesperrt aus, der Tastatur-Fokus ist gut sichtbar.',
      'Welt 2, Herleitungs-Puzzle: Lorentz-FitzGerald ist ein freiwilliger Bonus, der Modus ist auch ohne ihn fertig.'
    ]
  },
  {
    v: '1.3.0', date: '03.12.2026', items: [
      '**Welt 3 komplett:** Relativität der Gleichzeitigkeit – mit Einstein am Bahnsteig und Zweistein im Zug.',
      'Neun Modi: Comic „Zwei Blitze, ein Zug“, Lampen-Labor, Sehen oder Passieren?, Uhrenkette, Reihenfolge-Richter, Zuglänge: Die Auflösung, Fehlerjagd, Boss und Spickzettel.',
      'Lampen-Labor mit Regler $v$, Umschalter Zug/Bahnsteig, Zeitstempeln, Zuguhren an beiden Enden und Stempel GLEICHZEITIG / NICHT GLEICHZEITIG.',
      'Das Zuglängen-Rätsel aus Welt 2 ist aufgelöst: beide Markier-Versionen aus beiden Systemen (80/64 m und 100/125 m).',
      'Beide Merksätze der Mitschrift zur Gleichzeitigkeit werden in korrigierter Form gelehrt; die Originalform steckt in der Fehlerjagd.',
      'Drei neue Formelheft-Einträge: Gleichzeitigkeit, Vorsprung der hinteren Uhr (Bonus), Bedingung für kippende Reihenfolge.',
      'Abschluss-Dialog zeigt jetzt auch Formelheft-Einträge ohne Formel (z. B. Postulate, Gleichzeitigkeit).'
    ]
  },
  {
    v: '1.2.5', date: '02.12.2026', items: [
      '**Eine Frage pro Screen:** In allen Modi von Welt 1 und 2 steht immer nur eine Frage am Bildschirm, mit „Zurück“ und „Weiter“ (der Knopf leuchtet, sobald die Frage gelöst ist). Das gilt für Labor-Aufträge, Missionen, Sortierkarten, Lückentexte (jetzt Satz für Satz), Detektiv-Fälle, Fehlerjagd und die Schularbeit („Aufgabe 3 von 16“, frei blätterbar). Simulationen bleiben über den Fragen sichtbar.',
      '**Frag Claude kennt die Frage:** Jede Frage – auch Ziehen und Ordnen, Lückensätze, Sortierkarten und Erklär-Aufgaben – schickt ihre eigene, vollständige Aufgabe samt deinen Antworten mit. Der Knopf oben nimmt die Frage am Schirm, auch nach „Zurück“. Keine Spielangaben wie Welt oder Level im Text für Claude; bei Erklär-Aufgaben bekommt Claude deinen Text zum Rückmelden.',
      'Im Frag-Claude-Fenster steht der ganze Kontext. „Nur kopieren“ nimmt ihn ungekürzt, der Link bekommt bei Bedarf eine gekürzte Fassung.',
      '**Klarere Fragen:** Gegebene Werte, Größen und Beobachter stehen jetzt in jeder Frage selbst (z. B. was $u$, $u\'$ und $v$ bedeuten, wer welche Länge misst, in welcher Einheit die Antwort gefragt ist). Comic-Texte verraten die Antwort nicht mehr vorab, zu kurze Ablenker sind ausgeglichen.',
      '**Nichts geht verloren:** Nach dem Neuladen (Android-Zurück) bist du wieder bei derselben Frage, gelöste Fragen bleiben gelöst – auch mitten im Labor, im Lückentext oder in der Schularbeit (samt abgehakter Kernpunkte).',
      'Myon-Mission: Das Umschalten des Bezugssystems setzt die offene Frage nicht mehr zurück. Am Laptop lassen sich die Bauteile im Labor jetzt auch mit der Maus ziehen.'
    ]
  },
  {
    v: '1.2.4', date: '02.12.2026', items: [
      '**Formelheft daneben (Laptop):** Ab Laptop-Breite klappt der Heft-Knopf das Formelheft als Spalte rechts neben die Aufgaben – du siehst Schularbeit und Formeln gleichzeitig. Die Spalte bleibt offen, auch wenn du zwischen Aufgaben und Modi wechselst, bis du sie schließt.',
      'Am Handy öffnet derselbe Knopf das Formelheft weiterhin als Fenster über der Seite.'
    ]
  },
  {
    v: '1.2.3', date: '02.12.2026', items: [
      '**Formelheft überall:** Oben auf jeder Welt- und Modus-Seite öffnet ein Knopf dein Formelheft als Fenster über der Seite – ohne den Modus zu verlassen, deine Eingaben bleiben.',
      '**Schularbeit mit Formelheft:** Wie in echt ist das Formelheft bei der Schularbeit erlaubt. Dort stehen alle Formeln, auch die noch nicht freigeschalteten.'
    ]
  },
  {
    v: '1.2.2', date: '02.12.2026', items: [
      '**Frag Claude:** Jede Frage hat jetzt ihren eigenen Knopf. Der Knopf oben nimmt die Frage, die gerade am Bildschirm steht – auch eine, die du schon beantwortet hast.',
      'Claude bekommt nur noch, was es braucht: Thema, Aufgabe, Antwortmöglichkeiten, deine Antworten und die Rückmeldung. Keine Welt-, Level- oder Versionsangaben mehr, und Claude soll einfach verständlich erklären.',
      'Im Frag-Claude-Fenster steht, zu welcher Frage der Kontext gehört.'
    ]
  },
  {
    v: '1.2.1', date: '02.12.2026', items: [
      '**Physik korrigiert:** Fehlerjagd-Karte zu IMG_45849 (die bewegte Uhr misst nicht die längere Zeit), eine bewegte Kugel ist gemessen ein abgeplattetes Ellipsoid, Gleichzeitigkeit nur für Ereignisse an verschiedenen Orten längs der Bewegung, keine Beschleunigung als Ursache beim Zwilling.',
      '**Messen statt Sehen:** Neuer Merksatz „Für wen sich die Uhr bewegt, der misst die längere Zeit.“ „Sehen“ bleibt für Doppler und optische Verzerrung.',
      '**Achtung Striche:** Δt′ und Δt″ bedeuten in Welt 1 (quer/längs) und Welt 2 (Lichtuhr) Verschiedenes – Warnung und Hinweise eingebaut. RS1, RS2 und Inertialsystem werden vor dem ersten Gebrauch erklärt.',
      'Myon-Mission zeigt wieder echte Zeiten (49,2 µs statt 0 µs), Zug-Modus mit richtiger Fahrtrichtung, Idee 1 und Idee 2 der Mitschrift getrennt, γ-Skizze im Comic maßstäblich.',
      '**Eingaben:** Brüche (5/3), Hochzahlen (1,1·10⁻⁷) und Einheiten (µm, ns, km …) werden verstanden und umgerechnet. Übliche Rundungen wie 0,87 oder 3200 nm zählen.',
      '**Bewertung:** Eine gezeigte Lösung kostet einen Stern, Erklär-Fragen zeigen die Musterlösung erst nach eigenem Text, überall derselbe „Warum?“-Knopf, Fehlerjagd-Zeilen gemischt und einzeln begründet, Antwortlängen angeglichen.',
      '**Sync:** Zwischenstände gelten „neuester gewinnt“, die Schularbeit ist angemeldet wiederholbar, Reset über einen Zähler statt über die Uhrzeit – ein Offline-Reset verliert nichts mehr.',
      '**Handy:** Lange Formeln scrollen in ihrer Karte, größere Tipp-Flächen, Zurück ohne Schleife, Frag Claude mit kürzeren Links.'
    ]
  },
  {
    v: '1.2.0', date: '02.12.2026', items: [
      '**Welt 2 komplett:** γ-Faktor, Zeitdilatation und Längenkontraktion – mit beiden Schreibweisen aus der Mitschrift und der Brücke über die Eigenzeit.',
      'Zehn Modi: Comic „Zweistein hat’s eilig“, Lichtuhr-Simulator, γ-Werkstatt, Herleitungs-Puzzle, Myon-Mission, Eigenzeit-Detektiv, Zuglänge messen, Fehlerjagd, Boss und Spickzettel.',
      'Lichtuhr mit Regler bis 0,999 c, Tick-Zählern, Dreieck d/s/e und Umschalter Sicht RS1 / RS2.',
      'Myonen aus 10 km: klassisch, Erdsystem und Myonsystem im direkten Vergleich.',
      'Vier neue Formelheft-Einträge: γ, v aus γ, Zeitdilatation, Längenkontraktion.',
      'Fehlerjagd mit den Stolperfallen der Mitschrift (d = e² − s², IMG_45849) und saubere Trennung von gravitativer Zeitdilatation.'
    ]
  },
  {
    v: '1.1.1', date: '02.12.2026', items: [
      'Sync-Zettel zeigt kein überflüssiges „null“ mehr an.'
    ]
  },
  {
    v: '1.1.0', date: '02.12.2026', items: [
      'Umzug auf eigene Seite (Cloudflare) mit Login nur für den Sync: PC und Handy haben denselben Stand. Spielen geht weiter ohne Login.',
      'Sync führt Fortschritt zusammen statt zu überschreiben (Sterne, geschaffte Modi, Teilschritte, Entwürfe).',
      '„Frag Claude“: in jedem Modus und nach jeder falschen Antwort, mit fertigem Kontext zur Aufgabe.',
      'Kein Wischen mehr zum Blättern (nur Knöpfe und Pfeiltasten). Sortierer und Schularbeit merken sich den Zwischenstand.',
      'App-Symbol zum Ablegen auf dem Startbildschirm.'
    ]
  },
  {
    v: '1.0.0', date: '01.12.2026', items: [
      'Hauptmenü als Schulheft-Weltkarte mit 9 Welten (Welt 1 spielbar, 2–9 „in Arbeit“).',
      'Welt 1 komplett: Comic, Boot-Rennen, Interferometer-Labor (Aufbau, Spiegel, Drehung), Herleitungs-Puzzle, Postulate-Sortierer, Schularbeit (Boss) und Spickzettel.',
      '„Mein Formelheft“: Formeln werden mit den Modi freigeschaltet.',
      'Fortschritt (Sterne, Modi) wird lokal gespeichert; das Spiel läuft auch ohne Speicher.',
      'Tag- und Nachtpapier, Ton (standardmäßig aus).'
    ]
  }
];

/* ---------------- Kleine Helfer ---------------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** DOM-Baustein: h('div', {class:'x', onclick:fn}, kind1, 'text', ...) */
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    }
  }
  for (const kid of kids.flat()) {
    if (kid == null || kid === false) continue;
    el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return el;
}
/** HTML-String → Element (erstes Element) */
function frag(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Zahl deutsch formatieren: 0,4 · 2911 · 12 345,5 (Tausender-Abstand erst ab fünf Stellen, wie in den Texten: 2900 K, 10 000 K) */
function fmt(x, digits = 2) {
  if (x === Infinity) return '∞';
  if (!Number.isFinite(x)) return '–';
  return realMinus(x.toLocaleString('de-AT', { maximumFractionDigits: digits, minimumFractionDigits: 0, useGrouping: 'min2' }));
}
function fmtFix(x, digits = 2) {
  if (!Number.isFinite(x)) return x === Infinity ? '∞' : '–';
  return realMinus(x.toLocaleString('de-AT', { maximumFractionDigits: digits, minimumFractionDigits: digits, useGrouping: 'min2' }));
}
/** Echtes Minuszeichen (U+2212) statt Bindestrich; „−0“ (Rundung kleiner Negativzahlen, −0) wird zu „0“. */
function realMinus(s) {
  s = s.replace(/-/g, '−');
  return /^−0(,0*)?$/.test(s) ? s.slice(1) : s;
}

/* ---------------- Zahlen und Einheiten aus Eingaben lesen ----------------
   „0,4“, „62.5“, „1,1·10^-7“, „1,1·10⁻⁷“, „1.5e8“, „5/3“, „3165 nm“, „3,2 µm“, „1.234,5“,
   „343 m/s“, „7,27·10^-5 1/s“, „5800 K“, „7,2°“, „4,6·10^14 Hz“, „1,5 AE“. */
/* Einheit → [Faktor zur Basiseinheit, Dimension]. Gleiche Dimension wird umgerechnet,
   sonst meldet toUnit gezielt, was nicht passt. °C ist nur eine Verschiebung und wird nie still umgerechnet. */
const UNITS = {
  pm: [1e-12, 'L'], nm: [1e-9, 'L'], 'µm': [1e-6, 'L'], mm: [1e-3, 'L'], cm: [1e-2, 'L'], dm: [1e-1, 'L'], m: [1, 'L'], km: [1e3, 'L'],
  AE: [1.495978707e11, 'L'], Lj: [9.4607304725808e15, 'L'],
  ns: [1e-9, 'T'], 'µs': [1e-6, 'T'], ms: [1e-3, 'T'], s: [1, 'T'], min: [60, 'T'], h: [3600, 'T'], d: [86400, 'T'], a: [31557600, 'T'],
  Hz: [1, 'F'], kHz: [1e3, 'F'], MHz: [1e6, 'F'], GHz: [1e9, 'F'], THz: [1e12, 'F'],
  K: [1, 'Θ'], '°C': [0, 'Θc'],
  'm/s': [1, 'V'], 'km/s': [1e3, 'V'], 'km/h': [1 / 3.6, 'V'],
  'm/s²': [1, 'Acc'],
  '1/s': [1, 'W'], 'rad/s': [1, 'W'],
  '°': [Math.PI / 180, 'A'], rad: [1, 'A'],
  mN: [1e-3, 'N'], N: [1, 'N'], kN: [1e3, 'N'],
  g: [1e-3, 'M'], kg: [1, 'M'], t: [1e3, 'M']
};
/* Schreibweisen, die dieselbe Einheit meinen (klein geschrieben). „J“ steht im Spiel für Jahre. */
const UNIT_ALIAS = {
  a: ['jahre', 'jahren', 'jahr', 'j', 'a', 'y', 'yr'], d: ['tage', 'tagen', 'tag'], h: ['stunden', 'stunde', 'std'], min: ['minuten', 'minute'], s: ['sekunden', 'sekunde', 'sek'],
  K: ['kelvin'], '°': ['grad', 'deg'], Hz: ['hertz'], MHz: ['mhz'],
  AE: ['au'], Lj: ['ly', 'lichtjahre', 'lichtjahren', 'lichtjahr'], '1/s': ['s^-1', 's⁻¹'], 'm/s²': ['m/s^2'],
  streifen: ['streifen', 'str']
};
/* Einheiten mit Sonderzeichen, die am Ende einer Eingabe stehen dürfen (längere zuerst prüfen) */
const UNIT_TAILS = ['m/s²', 'm/s^2', 'km/h', 'km/s', 'rad/s', 'm/s', '1/s', 's^-1', 's⁻¹', '°C', '°'];
const DIM_NAME = { L: 'eine Länge', T: 'eine Zeit', F: 'eine Frequenz', 'Θ': 'eine Temperatur', 'Θc': 'eine Temperatur', V: 'eine Geschwindigkeit', Acc: 'eine Beschleunigung', W: 'eine Winkelgeschwindigkeit', A: 'einen Winkel', N: 'eine Kraft', M: 'eine Masse' };
/** Dasselbe im Nominativ, für „gefragt ist …“ (nur der Winkel unterscheidet sich). */
const DIM_NOM = Object.assign({}, DIM_NAME, { A: 'ein Winkel' });
/* Anzeige-Namen für Rückmeldungen („Jahre“ statt „a“) und die Form nach „in“ („Antwort in Jahren“) */
const UNIT_SHOW = { a: 'Jahre', d: 'Tage', streifen: 'Streifen' };
const UNIT_DAT = { a: 'Jahren', d: 'Tagen', streifen: 'Streifen', Lj: 'Lichtjahren' };
const unitName = u => { const c = canonUnit(u); return UNIT_SHOW[c] || c; };
const unitDat = u => { const c = canonUnit(u); return UNIT_DAT[c] || c; };
const normUnit = u => String(u || '').trim().replace(/μ/g, 'µ').replace(/^u(?=[ms]$)/, 'µ');
/** Einheit in die Schreibweise der Tabelle bringen: „$c$“ → c, „\text{m/s}“ → m/s, „khz“ → kHz, „Jahre“ → a. */
function canonUnit(u) {
  u = normUnit(String(u || '').replace(/\\text\{([^}]*)\}/g, '$1').replace(/\\[,;]|[${}]/g, ''));
  if (!u || UNITS[u]) return u;
  const l = u.toLowerCase();
  for (const [k, list] of Object.entries(UNIT_ALIAS)) if (list.includes(l)) return k;
  const ci = Object.keys(UNITS).filter(k => k.toLowerCase() === l);
  return ci.length === 1 ? ci[0] : u;
}
const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '+' };

function parseBare(s) {
  s = s.toLowerCase().replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]+/g, m => '^' + [...m].map(c => SUP[c]).join(''));
  if (/^[-+]?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s) && (s.includes(',') || (s.match(/\./g) || []).length > 1)) s = s.replace(/\./g, ''); // 1.234,5 / 1.000.000
  s = s.replace(/(\d),(\d)/g, '$1.$2').replace(/,/g, '.');
  s = s.replace(/[·x*×⋅]10\^?\(?([-+]?\d+)\)?$/, 'e$1');
  s = s.replace(/^10\^\(?([-+]?\d+)\)?$/, '1e$1');
  const NUM = '[-+]?(?:\\d+\\.?\\d*|\\.\\d+)(?:e[-+]?\\d+)?';
  const frac = new RegExp(`^(${NUM})/(${NUM})$`).exec(s);
  if (frac) { const q = parseFloat(frac[1]) / parseFloat(frac[2]); return Number.isFinite(q) ? q : NaN; }
  if (!new RegExp(`^${NUM}$`).test(s)) return NaN;
  return parseFloat(s);
}

/** Liest Zahl und (optional) Einheit: { value, unit } – unit ist '' wenn keine dasteht. */
function parseQty(str) {
  if (str == null) return { value: NaN, unit: '' };
  let s = String(str).trim().replace(/[−–]/g, '-');
  let unit = '';
  // Einheiten mit / ° ^ zuerst, solange die Leerzeichen noch trennen („7,27·10^-5 1/s“)
  const low = s.toLowerCase();
  for (const u of UNIT_TAILS) {
    if (!low.endsWith(u.toLowerCase())) continue;
    const rest = s.slice(0, s.length - u.length);
    if (rest.trim() === '') continue;
    s = rest; unit = u;
    break;
  }
  s = s.replace(/[\s  ]/g, '');
  if (!unit) {
    const m = /^(.*?)([a-zäöüßµμ]+)$/i.exec(s);
    if (m && m[1] !== '') { s = m[1]; unit = m[2]; }
  }
  // Malpunkt vor der Einheit, wie in den Aufgabentexten: „0,385·c“, „2·m/s“
  if (unit) s = s.replace(/[·⋅*×]$/, '');
  return { value: parseBare(s), unit: normUnit(unit) };
}

/** Nur die Zahl (Einheit wird ignoriert). */
function parseNum(str) { return parseQty(str).value; }

/**
 * Eingabe in die Einheit der Frage umrechnen.
 * → { value } oder { error: 'Einheit passt nicht, gefragt ist eine Angabe in nm. …' }
 */
function toUnit(qty, want) {
  const w = canonUnit(want), u = canonUnit(qty.unit);
  if (!qty.unit) return { value: qty.value };
  if (!w) return u.toLowerCase() === 'c' ? { value: qty.value } : { error: 'Hier ist keine Einheit gefragt – gib nur die Zahl ein.' };
  const U = UNITS[u], W = UNITS[w];
  if (W && W[1] === 'Θ' && (u === '°C' || u.toLowerCase() === 'c')) return { error: `Gefragt ist ${w} (Kelvin). Umrechnen: T in K = Temperatur in °C + 273,15.` };
  if (w === '°C' && U && U[1] === 'Θ') return { error: 'Gefragt ist °C. Umrechnen: Temperatur in °C = T in K − 273,15.' };
  if (W && U && W[1] === U[1] && W[0] && U[0]) return { value: qty.value * U[0] / W[0] };
  if (u === w || u.toLowerCase() === w.toLowerCase()) return { value: qty.value };
  const what = U && W && DIM_NAME[U[1]] && DIM_NAME[W[1]] ? ` Du hast ${DIM_NAME[U[1]]} eingegeben, gefragt ist ${DIM_NOM[W[1]]}.` : '';
  return { error: `Einheit passt nicht, gefragt ist eine Angabe in ${unitDat(w)}.${what}` };
}

/** Tipp, welche Einheiten zur gefragten passen (für die Rückmeldung). */
function unitHint(want) {
  const w = canonUnit(want), W = UNITS[w];
  if (!w) return 'Lass die Einheit weg und gib nur die Zahl ein.';
  if (!W || !W[0]) return `Lass die Einheit weg oder schreib ${unitName(w)} dazu.`;
  const near = Object.keys(UNITS).filter(k => k !== w && UNITS[k][1] === W[1] && UNITS[k][0])
    .sort((a, b) => Math.abs(Math.log(UNITS[a][0] / W[0])) - Math.abs(Math.log(UNITS[b][0] / W[0]))).slice(0, 3);
  return near.length ? `Lass die Einheit weg oder nimm eine passende: ${unitName(w)} oder z. B. ${near.map(unitName).join(', ')}.` : `Lass die Einheit weg oder schreib ${unitName(w)} dazu.`;
}

/* ---------------- Zahlen ausgeben ----------------
   Nie „0 µs“, nur weil intern in Sekunden gerechnet wird: fmtQty wählt die passende Vorsilbe. */
const SUP_DIGITS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
/** Hochzahl als Unicode: -7 → ⁻⁷ */
function supNum(n) { return String(n).replace(/-/g, '⁻').replace(/\+/g, '').replace(/\d/g, d => SUP_DIGITS[d]); }
/** Wissenschaftliche Schreibweise mit sig gültigen Stellen: 4,6·10¹⁴ (Exponent 0 ohne Zehnerpotenz) */
function fmtSci(x, sig = 3) {
  if (!Number.isFinite(x)) return x === Infinity ? '∞' : x === -Infinity ? '−∞' : '–';
  if (x === 0) return '0';
  let e = Math.floor(Math.log10(Math.abs(x)));
  let m = +(x / Math.pow(10, e)).toPrecision(sig);
  if (Math.abs(m) >= 10) { m = +(m / 10).toPrecision(sig); e++; }
  const ms = fmt(m, Math.max(0, sig - 1));
  return e === 0 ? ms : `${ms}·10${supNum(e)}`;
}
/** Auf sig gültige Stellen gerundet; ab 10⁶ und unter 10⁻³ wissenschaftlich. */
function fmtSig(x, sig = 3) {
  if (!Number.isFinite(x)) return x === Infinity ? '∞' : x === -Infinity ? '−∞' : '–';
  if (x === 0) return '0';
  const r = +x.toPrecision(sig), a = Math.abs(r);
  if (a >= 1e6 || a < 1e-3) return fmtSci(x, sig);
  return fmt(r, Math.max(0, sig - 1 - Math.floor(Math.log10(a))));
}
/* Leitern für fmtQty (nach Dimension): aufsteigend, die größte Einheit mit Betrag ≥ 1 gewinnt */
const QTY_LADDER = {
  T: ['ns', 'µs', 'ms', 's'], L: ['nm', 'µm', 'mm', 'm', 'km'], F: ['Hz', 'kHz', 'MHz', 'GHz', 'THz']
};
/**
 * Größe mit passender Vorsilbe: fmtQty(4.92e-5, 's') → „49,2 µs“, fmtQty(5.2e-7, 'm') → „520 nm“.
 * x ist in `unit` angegeben; ladder (optional) = erlaubte Einheiten, aufsteigend.
 */
function fmtQty(x, unit, sig = 3, ladder = null) {
  const u0 = canonUnit(unit), dl = UNITS[u0] && QTY_LADDER[UNITS[u0][1]];
  const lad = ladder || (dl && dl.includes(u0) ? dl : [u0]);
  const f0 = UNITS[u0] ? UNITS[u0][0] : 1;
  if (!Number.isFinite(x) || lad.some(u => !UNITS[u] || !UNITS[u][0])) return `${fmtSig(x, sig)} ${u0}`;
  const a = +(Math.abs(x) * f0).toPrecision(sig);
  let pick = lad[0];
  for (const u of lad) if (a >= UNITS[u][0] * (1 - 1e-9)) pick = u;
  return `${fmtSig(x * f0 / UNITS[pick][0], sig)} ${pick}`;
}

/* ---------------- Speicher (localStorage, immer in try/catch) ---------------- */
const Store = (() => {
  const KEY = 'karoKosmos.v1';
  let data = null;
  let available = true;

  const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const fpOf = d => JSON.stringify([d.modes, d.parts, d.drafts, d.fehler, d.erfolge, d.epoch]);
  let lastFp = '';
  /* Zwischenstände (parts) tragen einen Zeitstempel t: Beim Sync gewinnt der neuere.
     t wird hier zentral gesetzt, sobald sich der Inhalt eines Eintrags ändert.
     Falle: t gehört dem Store. Ein Modus darf in seinem Zwischenstand keinen eigenen Schlüssel t
     verwenden (z. B. für eine Zeit oder einen Tab) – save() überschreibt ihn bei jeder Änderung. */
  const partSnap = {}, partT = {}; // je Eintrag: Inhalt ohne t und zuletzt bekannter Zeitstempel
  const canon = v => (Array.isArray(v) ? v.map(canon) : isObj(v) ? Object.keys(v).sort().reduce((o, k) => (o[k] = canon(v[k]), o), {}) : v);
  const partKey = v => { if (!isObj(v)) return JSON.stringify(v); const o = Object.assign({}, v); delete o.t; return JSON.stringify(canon(o)); };
  function stampParts(fromSync) {
    const now = Date.now();
    for (const k of Object.keys(partSnap)) if (!(k in data.parts)) { delete partSnap[k]; delete partT[k]; }
    for (const k of Object.keys(data.parts)) {
      let v = data.parts[k];
      if (!isObj(v)) v = data.parts[k] = {};
      const s = partKey(v);
      if (partSnap[k] === s) {
        // Gleicher Inhalt als neues Objekt (Modus schreibt seinen Stand unverändert zurück): Zeitstempel behalten,
        // sonst zählt der Eintrag beim nächsten Sync als uralt und ein älterer Server-Stand gewinnt
        if (Number.isFinite(+v.t)) partT[k] = +v.t;
        else if (partT[k] != null) v.t = partT[k];
        continue;
      }
      partSnap[k] = s;
      if (!fromSync) v.t = now;
      partT[k] = v.t;
    }
  }

  function fresh() {
    return {
      modes: {}, parts: {}, drafts: {}, fehler: {}, erfolge: {}, epoch: 0, updatedAt: 0,
      // Einstellungen gelten pro Gerät und werden nie synchronisiert
      settings: { sound: false, soundAsked: false, volume: .8, vibrate: true, fx: 'auto', theme: 'auto',
        music: false, musicAsked: false, musicVol: .35, examQuiet: true, textInstant: false, onboarded: false, certSeen: false, certAt: '' },
      sync: { email: null, knownEpoch: 0 }
    };
  }

  function load() {
    let raw = null;
    try { raw = window.localStorage.getItem(KEY); } catch (e) { available = false; }
    try { data = raw ? JSON.parse(raw) : fresh(); } catch (e) { data = fresh(); }
    if (!isObj(data)) data = fresh();
    const f = fresh();
    for (const k of ['modes', 'parts', 'drafts', 'fehler', 'erfolge', 'settings', 'sync']) if (!isObj(data[k])) data[k] = f[k];
    data.settings = Object.assign(f.settings, data.settings);
    data.sync = Object.assign(f.sync, data.sync);
    data.updatedAt = +data.updatedAt || 0;
    data.epoch = Math.max(0, Math.floor(+data.epoch || 0));
    data.sync.knownEpoch = Math.max(0, Math.floor(+data.sync.knownEpoch || 0));
    delete data.resetAt; // bis 1.2.0: Reset über Zeitstempel
    if (data.sync.pendingReset) { // bis 1.2.0: offline gelöscht, Server noch nicht – jetzt über die Epoch
      data.epoch = Math.max(data.epoch, data.sync.knownEpoch + 1);
      delete data.sync.pendingReset;
    }
    for (const k of Object.keys(data.parts)) {
      const v = data.parts[k];
      if (!isObj(v)) data.parts[k] = {};
      else if (!Number.isFinite(+v.t)) v.t = data.updatedAt; // Altstände ohne Zeitstempel
    }
    for (const k of Object.keys(partSnap)) delete partSnap[k];
    stampParts(true);
    lastFp = fpOf(data);
    return data;
  }
  /** Speichert lokal. Echte Fortschritts-Änderungen setzen updatedAt und stoßen den Sync an. */
  function save(fromSync) {
    stampParts(fromSync);
    const f = fpOf(data), changed = f !== lastFp;
    if (changed) { lastFp = f; if (!fromSync) data.updatedAt = Date.now(); }
    let ok = true;
    try { window.localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { available = false; ok = false; }
    if (changed && !fromSync && typeof Sync !== 'undefined') Sync.changed();
    return ok;
  }
  /**
   * Fortschritt löschen; Einstellungen und Login-Info bleiben (gelten pro Gerät).
   * Mit Konto zählt die Reset-Epoch hoch (auch offline) – der Reset erreicht so alle Geräte.
   */
  function reset(linked) {
    const keep = { settings: data.settings, sync: data.sync };
    data = Object.assign(fresh(), KKMerge.resetState(data, data.sync.knownEpoch, linked), keep);
    data.updatedAt = Date.now();
    for (const k of Object.keys(partSnap)) delete partSnap[k];
    save();
  }
  /** Server-Stand übernehmen (nach dem Merge). Einstellungen und Login-Info bleiben lokal. */
  function adopt(merged) {
    const keep = { settings: data.settings, sync: data.sync };
    data = Object.assign(fresh(), KKMerge.clean(merged), keep);
    save(true);
  }
  return {
    get data() { return data || load(); },
    load, save, reset, adopt,
    get available() { return available; }
  };
})();

const Progress = {
  key: (w, m) => `${w}/${m}`,
  mode(w, m) { return Store.data.modes[this.key(w, m)] || { done: false, stars: 0 }; },
  isDone(w, m) { return !!this.mode(w, m).done; },
  /** Modus abschließen. Gibt zurück, ob neu und welche Formeln zu diesem Modus gehören (nur beim ersten Abschluss). */
  complete(w, m, stars) {
    const k = this.key(w, m);
    const before = Store.data.modes[k] || { done: false, stars: 0 };
    const rec = { done: true, stars: Math.max(before.stars || 0, stars || 0), last: Date.now() };
    Store.data.modes[k] = rec;
    Store.save();
    const fresh = before.done ? [] : allFormulas().filter(f => f.world === w && f.unlock === m).map(f => f.id);
    return { firstTime: !before.done, improved: rec.stars > (before.stars || 0), stars: rec.stars, newFormulas: fresh };
  },
  part(w, m, p) { return !!(Store.data.parts[this.key(w, m)] || {})[p]; },
  /* Gezeigte Lösungswege zählen pro Modus mit (eigener parts-Schlüssel, damit Modi ihren Zwischenstand frei überschreiben können) */
  revealKey(w, m) { return this.key(w, m) + '#lösung'; },
  addReveal(w, m) {
    const k = this.revealKey(w, m);
    Store.data.parts[k] = { n: ((Store.data.parts[k] || {}).n || 0) + 1 };
    Store.save();
  },
  reveals(w, m) { return (Store.data.parts[this.revealKey(w, m)] || {}).n || 0; },
  /** Zwischenstand nach dem Abschluss leeren. { t } setzt sich beim Sync auf allen Geräten durch. */
  clearPart(w, m) {
    const now = Date.now();
    Store.data.parts[this.key(w, m)] = { t: now };
    if (Store.data.parts[this.revealKey(w, m)]) Store.data.parts[this.revealKey(w, m)] = { t: now };
    // Entwürfe der Erklär-Fragen dieses Modus (ids „w4-boss-…“) leeren: Eine Wiederholung beginnt mit leerem Blatt.
    // Leer mit neuem t statt löschen, damit sich das Leeren beim Sync auf allen Geräten durchsetzt.
    for (const id of Object.keys(Store.data.drafts)) {
      const d = Store.data.drafts[id];
      if (id.startsWith(`${w}-${m}-`) && (d && typeof d === 'object' ? d.v : d)) Store.data.drafts[id] = { v: '', t: now };
    }
    Store.save();
  },
  setPart(w, m, p, val = true) {
    const k = this.key(w, m);
    Store.data.parts[k] = Object.assign({}, Store.data.parts[k], { [p]: val });
    Store.save();
  },
  worldStars(wid) {
    const w = WORLDS[wid];
    if (!w || !w.modes) return { got: 0, max: 0 };
    let got = 0, max = 0;
    for (const m of w.modes) {
      if (!m.stars) continue;
      max += 3;
      got += this.mode(wid, m.id).stars || 0;
    }
    return { got, max };
  },
  draft(id, val) {
    const d = Store.data.drafts[id];
    if (val === undefined) return d && typeof d === 'object' ? (d.v || '') : (d || '');
    Store.data.drafts[id] = { v: val, t: Date.now() };
    Store.save();
  }
};

/* ---------------- Welten-Registry ---------------- */
const WORLD_INDEX = [
  { id: 'w1', num: 1, title: 'Michelson-Morley & Postulate', full: 'Michelson-Morley-Experiment & Postulate der sRT', icon: 'iW1' },
  { id: 'w2', num: 2, title: 'γ, Zeitdilatation & Längenkontraktion', full: 'Gamma-Faktor, Zeitdilatation, Längenkontraktion (mit Herleitungen)', icon: 'iW2' },
  { id: 'w3', num: 3, title: 'Relativität der Gleichzeitigkeit', full: 'Relativität der Gleichzeitigkeit', icon: 'iW3' },
  { id: 'w4', num: 4, title: 'Garage, Raumschiff & Zwillinge', full: 'Verknüpfung relativistischer Effekte: Garage, Raumschiff, Zwillingsparadoxon', icon: 'iW4' },
  { id: 'w5', num: 5, title: 'Dopplereffekt', full: 'Dopplereffekt klassisch & relativistisch, Rot- und Blauverschiebung', icon: 'iW5' },
  { id: 'w6', num: 6, title: 'Optische Verzerrung', full: 'Optische Verzerrung bei hohen Geschwindigkeiten', icon: 'iW6' },
  { id: 'w7', num: 7, title: 'Wien, HRD & Sternleben', full: 'Wien’sches Verschiebungsgesetz, Hertzsprung-Russell-Diagramm, Lebenszyklen der Sterne', icon: 'iW7' },
  { id: 'w8', num: 8, title: 'Bezugssysteme & Coriolis', full: 'Bezugssysteme, Inertialsysteme, Scheinkräfte, Corioliskraft', icon: 'iW8' },
  { id: 'w9', num: 9, title: 'Weltbilder & Kepler', full: 'Weltbilder & Kepler’sche Gesetze', icon: 'iW9' },
  // Wiederholungswelt: kein neuer Stoff, zählt nicht für Urkunde und Sammel-Orden (review: true)
  { id: 'w10', num: 10, title: 'Generalprobe', full: 'Generalprobe: alles aus Welt 1 bis 9 wiederholen', icon: 'iW10', motif: 'w10Room', review: true }
];
/** Welten mit eigenem Stoff (1–9), ohne die Wiederholungswelt */
function contentWorlds() { return WORLD_INDEX.filter(w => !w.review).map(w => w.id); }

/** id → { id, title, intro, modes:[{id,title,desc,icon,stars,render,locked?}], formulas:[...] } */
const WORLDS = {};

function registerWorld(def) {
  const base = WORLD_INDEX.find(w => w.id === def.id) || {};
  WORLDS[def.id] = Object.assign({}, base, WORLDS[def.id] || {}, def);
  WORLDS[def.id].modes = def.modes || WORLDS[def.id].modes || [];
}
function registerMode(worldId, modeId, render) {
  const w = WORLDS[worldId];
  if (!w) { console.warn('Welt fehlt für Modus', worldId, modeId); return; }
  const m = w.modes.find(x => x.id === modeId);
  if (!m) { console.warn('Modus nicht deklariert', worldId, modeId); return; }
  m.render = render;
}
function isWorldPlayable(id) { return !!(WORLDS[id] && WORLDS[id].modes && WORLDS[id].modes.some(m => m.render)); }

function allFormulas() {
  const out = [];
  for (const wi of WORLD_INDEX) {
    const w = WORLDS[wi.id];
    if (w && w.formulas) for (const f of w.formulas) out.push(Object.assign({ world: wi.id }, f));
  }
  return out;
}
/** Alle Formeln stehen von Anfang an im Heft – wie im echten Schulheft und in der Schularbeit. */
function unlockedFormulaIds() { return new Set(allFormulas().map(f => f.id)); }

/* ---------------- Formel-Renderer (Mini-TeX → HTML) ----------------
   Unterstützt: \frac{a}{b}, \sqrt{x}, ^{..} ^x, _{..} _x, \text{..}, \, (schmal), \; (Abstand)
   Einzelne lateinische Buchstaben werden kursiv (Variablen), Wörter bleiben aufrecht. */
const TeX = (() => {
  const LETTER = /[A-Za-zÄÖÜäöüß]/;
  function italic(text) {
    return esc(text).replace(/(?<![A-Za-zÄÖÜäöüß&#;])([A-Za-z])(?![A-Za-zÄÖÜäöüß;])/g, '<i>$1</i>');
  }
  function parse(src) {
    let i = 0;
    function group() {
      // liest {…} oder ein einzelnes Zeichen
      if (src[i] === '{') {
        i++;
        const out = seq('}');
        i++;
        return out;
      }
      if (src[i] === '\\') return command();
      const ch = src[i++] || '';
      return LETTER.test(ch) ? italic(ch) : esc(ch);
    }
    function rawGroup() {
      if (src[i] !== '{') return '';
      let depth = 0, start = i + 1;
      for (; i < src.length; i++) {
        if (src[i] === '{') depth++;
        else if (src[i] === '}') { depth--; if (depth === 0) break; }
      }
      const s = src.slice(start, i);
      i++;
      return esc(s);
    }
    function command() {
      const m = /^\\([a-zA-Z]+|.)/.exec(src.slice(i));
      const name = m[1];
      i += m[0].length;
      if (name === 'frac') {
        const a = group(), b = group();
        return `<span class="fr"><span class="n">${a}</span><span class="d">${b}</span></span>`;
      }
      if (name === 'sqrt') {
        const a = group();
        return `<span class="sq"><svg viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12.5 L2.6 11 L5.6 19.5 L10 .4"/></svg><span class="ra">${a}</span></span>`;
      }
      if (name === 'text') return `<span class="tx">${rawGroup()}</span>`;
      if (name === ',') return '<span style="margin-left:.17em"></span>';
      if (name === ';') return '<span style="margin-left:.4em"></span>';
      if (name === '\\') return '<br>';
      return esc(name);
    }
    function seq(stop) {
      let out = '', buf = '';
      const flush = () => { if (buf) { out += italic(buf); buf = ''; } };
      while (i < src.length && src[i] !== stop) {
        const ch = src[i];
        if (ch === '\\') { flush(); out += command(); }
        else if (ch === '^') { flush(); i++; out += `<sup>${group()}</sup>`; }
        else if (ch === '_') { flush(); i++; out += `<sub>${group()}</sub>`; }
        else if (ch === '{') { flush(); out += group(); }
        else { buf += ch; i++; }
      }
      flush();
      return out;
    }
    return seq(null);
  }
  /** Umbruchstellen einer langen Formel: nach =, ≈, ⇒ auf oberster Ebene (nicht in {…}, (…), […]), nur mit Leerzeichen davor.
      Das Zeichen bleibt am Ende der Zeile (wie im Heft). Passt die Formel in die Zeile, bricht nichts um. */
  function splitRel(s) {
    const out = []; let d = 0, last = 0;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === '\\') { i++; continue; }
      if (c === '{' || c === '(' || c === '[') d++;
      else if (c === '}' || c === ')' || c === ']') d = Math.max(0, d - 1);
      else if (d === 0 && i > 0 && s[i - 1] === ' ' && (c === '=' || c === '≈' || c === '⇒')) { out.push(s.slice(last, i + 1)); last = i + 1; }
    }
    out.push(s.slice(last));
    return out.map(x => x.trim()).filter(Boolean);
  }
  return {
    html: src => parse(String(src)),
    splitRel,
    // trail: Satzzeichen direkt nach der Formel; bei langen Formeln steht es im Rahmen, sonst rutscht es allein in die nächste Zeile
    inline: (src, trail = '') => {
      const s = String(src);
      // Lange Formeln dürfen am Handy nicht abgeschnitten werden: eigener Rahmen, Umbruch nach =/≈/⇒, notfalls seitlich scrollbar
      const visible = s.replace(/\\[a-zA-Z]+/g, '').replace(/[{}^_\\]/g, '').length;
      if (visible <= 22) return `<span class="m">${parse(s)}</span>${esc(trail)}`;
      return `<span class="m-long">${splitRel(s).map(p => `<span class="m">${parse(p)}</span>`).join(' ')}${esc(trail)}</span>`;
    },
    block: src => `<div class="fx">${parse(String(src))}</div>`
  };
})();

/** Fließtext mit $Formel$, **fett**, ==Textmarker== → HTML. Inhalte stammen aus dem Spiel selbst. */
function rich(s) {
  if (s == null) return '';
  return String(s)
    .replace(/\$\$([^$]+)\$\$/g, (_, f) => TeX.block(f))
    .replace(/\$([^$]+)\$([.,;:!?](?!\d))?/g, (_, f, p) => TeX.inline(f, p || ''))
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/==([^=]+)==/g, '<mark>$1</mark>');
}

/* ---------------- Ton: „Papier & Pixel“ ----------------
   Alles live mit Web Audio synthetisiert (keine Dateien). Zwei Klangfamilien:
   Papier-Foley aus gefiltertem Rauschen und Chiptune aus Oszillatoren.
   Signalweg: Stimme → Klassen-Pegel → Master (Lautstärke) → Kompressor → Ausgang.
   Klassen: ui (≤ 120 ms, 18 dB unter Feedback), fb (Feedback ≤ 400 ms), fan (Fanfaren ≤ 1,5 s, am lautesten),
   phys (Physik-Klänge der Welten; Tonhöhe und Zeitpunkt exakt, keine Zufallsvariation).
   Sound.play(name, { pitch, pan, vol, when, el }) · Sound.register(name, fn, { cls, vary, tonal, variants }) · Sound.hold(name, opts).
   2.0: el → Panorama aus der Bildschirmposition; variants → o.variant (nie zweimal dieselbe hintereinander);
   tonal → K.note(midi) legt Noten in die Tonart der laufenden Musik und schiebt den Einsatz aufs nächste Sechzehntel (≤ 60 ms);
   Feedback und Fanfaren ducken die Musik (onDuck). Die Musik hängt am selben Kontext (musicIn) und hält ihn wach (keepAlive). */
const Sound = (() => {
  let ctx = null, master = null, comp = null, noiseBuf = null;
  const buses = {};
  const LEVEL = { ui: Math.pow(10, -18 / 20), fb: 1, phys: .8, fan: Math.pow(10, 3 / 20) };
  const LIMIT = { ui: .12, fb: .4, fan: 1.5, phys: 1.5 };
  const REG = {};
  const ALIAS = { click: 'tap', ok: null, no: null, win: 'modeDone' }; // ok/no: Rückmeldung kommt über stamp() → Juice
  const lastAt = {};       // Drossel: Name → geplanter Zeitpunkt (s, Kontextzeit)
  const voices = [];       // laufende Stimmen { g, end }
  const holds = new Set(); // Dauerklänge (Sirene, Wind …), enden beim Bildschirmwechsel
  const MAX_VOICES = 6, GAP = .06;
  const S = () => (typeof Store !== 'undefined' ? Store.data.settings : {});
  const enabled = () => !!(S().sound && S().soundAsked);
  let keep = () => false;  // Musik: hält den Kontext wach, auch wenn die Klänge aus sind
  let duck = null;         // Musik: (t0, dauer) → leiser bei Feedback und Fanfaren
  let musicNode = null;    // Eingang der Musik vor dem gemeinsamen Kompressor
  const lastVar = {};      // Name → zuletzt gespielte Variante
  const live = () => enabled() || keep();
  const vol = () => { const v = S().volume; return Number.isFinite(+v) ? clamp(+v, 0, 1) : .8; };

  function ac(create = true) {
    if (!ctx && create) {
      const AC = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
      if (!AC) return null;
      try { ctx = new AC({ latencyHint: 'interactive' }); } catch (e) { ctx = null; return null; }
      comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14; comp.knee.value = 8; comp.ratio.value = 6; comp.attack.value = .003; comp.release.value = .12;
      master = ctx.createGain();
      master.gain.value = Math.pow(vol(), 1.7);
      master.connect(comp).connect(ctx.destination);
      for (const k of Object.keys(LEVEL)) { buses[k] = ctx.createGain(); buses[k].gain.value = .32 * LEVEL[k]; buses[k].connect(master); }
      const n = Math.floor(ctx.sampleRate * 1.2);
      noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      let seed = 12345;
      for (let i = 0; i < n; i++) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; d[i] = seed / 0x3fffffff - 1; }
    }
    return ctx;
  }
  function resume() { if (ctx && ctx.state === 'suspended' && live() && !document.hidden) ctx.resume().catch(() => {}); }
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);

  /* ---- Bausteine (alle Zeiten in Sekunden ab t0) ---- */
  function kit(out, t0, pitch, noteFn = null) {
    const c = ctx;
    const env = (g, t, a, peak, d, curve = 'exp') => {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + a);
      if (curve === 'exp') g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
      else g.gain.linearRampToValueAtTime(0.0001, t + a + d);
      return t + a + d;
    };
    let end = t0, envEnd = t0;
    const K = {
      c, t0, out, pitch,
      /** MIDI-Note → Hz; bei tonalen Klängen in der Tonart der laufenden Musik */
      note: n => (noteFn ? noteFn(n) : hz(n)),
      get end() { return end; },
      get envEnd() { return envEnd; },
      /** Oszillator: f (Hz, mit pitch multipliziert), f2 = Zielfrequenz (Glide), a/d Hüllkurve */
      tone(f, at, d, { type = 'square', v = .5, a = .004, f2 = null, glide = null, to = out, exact = false } = {}) {
        const t = t0 + at, m = exact ? 1 : pitch;
        const o = c.createOscillator(), g = c.createGain();
        o.type = type; o.frequency.setValueAtTime(f * m, t);
        if (f2) o.frequency.exponentialRampToValueAtTime(f2 * m, t + (glide || a + d));
        o.connect(g).connect(to);
        const e = env(g, t, a, v, d);
        o.start(t); o.stop(e + .01); end = Math.max(end, e + .01); envEnd = Math.max(envEnd, e);
        return o;
      },
      /** Gefiltertes Rauschen: type lowpass/highpass/bandpass, f → f2 Filterfahrt, q Güte */
      noise(at, d, { f = 2000, f2 = null, q = 1, type = 'bandpass', v = .5, a = .002, to = out, curve = 'exp' } = {}) {
        const t = t0 + at;
        const src = c.createBufferSource(); src.buffer = noiseBuf;
        const fl = c.createBiquadFilter(); fl.type = type; fl.Q.value = q; fl.frequency.setValueAtTime(f * pitch, t);
        if (f2) fl.frequency.exponentialRampToValueAtTime(f2 * pitch, t + a + d);
        const g = c.createGain();
        src.connect(fl).connect(g).connect(to);
        const e = env(g, t, a, v, d, curve);
        src.start(t, Math.random() * .8); src.stop(e + .01); end = Math.max(end, e + .01); envEnd = Math.max(envEnd, e);
        return src;
      }
    };
    return K;
  }

  function voice(cls, pan, gainMul, when) {
    const c = ctx;
    const g = c.createGain(); g.gain.value = gainMul;
    let node = g;
    if (pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); g.connect(p); node = p; }
    node.connect(buses[cls] || buses.fb);
    return g;
  }
  function cull(now) {
    for (let i = voices.length - 1; i >= 0; i--) if (voices[i].end < now) { try { voices[i].g.disconnect(); } catch (e) { /* schon weg */ } voices.splice(i, 1); }
    while (voices.length >= MAX_VOICES) {
      const v = voices.shift();
      try { v.g.gain.setTargetAtTime(0, now, .008); setTimeout(() => { try { v.g.disconnect(); } catch (e) { /* weg */ } }, 80); } catch (e) { /* weg */ }
    }
  }

  /** Panorama aus der Bildschirmposition eines Elements: −0,6 (links) … 0,6 (rechts) */
  function panOf(el) {
    if (!el || !el.getBoundingClientRect || typeof innerWidth === 'undefined' || !innerWidth) return 0;
    const r = el.getBoundingClientRect();
    if (!r.width && !r.height) return 0;
    return Math.round(clamp(((r.left + r.width / 2) / innerWidth) * 2 - 1, -1, 1) * .6 * 100) / 100;
  }
  /** Laufende Musik (für tonale Klänge), sonst null */
  const music = () => (typeof Music !== 'undefined' && Music && Music.playing ? Music : null);

  function play(name, o = {}) {
    if (name in ALIAS) { name = ALIAS[name]; if (!name) return false; }
    const def = REG[name];
    if (!def || !enabled()) return false;
    const c = ac(); if (!c) return false;
    resume();
    let t0 = c.currentTime + .005 + Math.max(0, +o.when || 0);
    // Drossel gegen Doppel-Auslösung; Physik-Klänge nie (Zeitpunkt und Anzahl tragen die Größe)
    if (def.cls !== 'phys' && lastAt[name] != null && Math.abs(t0 - lastAt[name]) < GAP && !o.force) return false;
    lastAt[name] = t0;
    cull(c.currentTime);
    const vary = def.vary !== false && o.exact !== true;
    const pitch = (+o.pitch || 1) * (vary ? 1 + (Math.random() * 2 - 1) * .03 : 1);
    if (def.variants > 1 && o.variant == null) {
      let v = Math.floor(Math.random() * def.variants);
      if (v === lastVar[name]) v = (v + 1 + Math.floor(Math.random() * (def.variants - 1))) % def.variants;
      lastVar[name] = v;
      o = Object.assign({}, o, { variant: v });
    }
    const pan = o.pan != null ? +o.pan || 0 : panOf(o.el);
    let noteFn = null;
    const M = def.tonal ? music() : null;
    if (M) {
      try { t0 += M.alignDelay(t0, .06) || 0; } catch (e) { /* ohne Raster */ }
      noteFn = n => hz(M.qn(n));
    }
    try {
      const g = voice(def.cls, pan, o.vol == null ? 1 : clamp(+o.vol, 0, 2), o.when);
      const K = kit(g, t0, pitch, noteFn);
      def.fn(K, o);
      voices.push({ g, end: K.end + .05, name, t0 });
      if (duck && (def.cls === 'fb' || def.cls === 'fan')) { try { duck(t0, Math.max(.05, K.envEnd - t0)); } catch (e) { /* egal */ } }
      return true;
    } catch (e) { return false; }
  }
  /**
   * Dauerklang (Sirene, Wind, Rollen). fn(K) baut den Graph und gibt { set(params), stop(t) } zurück.
   * Endet von selbst beim Bildschirmwechsel und beim Stummschalten; im Hintergrund pausiert er mit dem Kontext und läuft danach weiter.
   */
  function hold(name, o = {}) {
    const def = REG[name];
    const dummy = { set() {}, stop() {}, alive: false };
    if (!def || !def.hold || !enabled()) return dummy;
    const c = ac(); if (!c) return dummy;
    resume();
    try {
      const g = voice(def.cls, +o.pan || 0, o.vol == null ? 1 : +o.vol, 0);
      const K = kit(g, c.currentTime + .01, 1);
      const h = def.fn(K, o) || {};
      const ctl = {
        alive: true,
        set(p) { if (ctl.alive && h.set) try { h.set(p, c.currentTime); } catch (e) { /* egal */ } },
        stop() {
          if (!ctl.alive) return;
          ctl.alive = false; holds.delete(ctl);
          const t = c.currentTime;
          try { g.gain.setTargetAtTime(0, t, .03); } catch (e) { /* weg */ }
          setTimeout(() => { try { if (h.stop) h.stop(); g.disconnect(); } catch (e) { /* weg */ } }, 250);
        }
      };
      holds.add(ctl);
      return ctl;
    } catch (e) { return dummy; }
  }
  function stopHolds() { for (const h of [...holds]) h.stop(); }
  function register(name, fn, { cls = 'fb', vary = true, hold: isHold = false, tonal = false, variants = 0 } = {}) {
    // Physik-Klänge bilden Größen ab: nie Tonart-Quantisierung, nie Varianten, nie Zufalls-Tonhöhe
    if (cls === 'phys') { tonal = false; variants = 0; vary = false; }
    REG[name] = { fn, cls, vary, hold: isHold, tonal, variants };
  }
  /** Vorgeplante (noch klingende oder noch nicht begonnene) Stimmen eines Klangs abbrechen, z. B. beim Zurücksetzen einer Simulation */
  function cancel(name) {
    if (!ctx) return 0;
    const now = ctx.currentTime;
    let n = 0;
    for (let i = voices.length - 1; i >= 0; i--) {
      const v = voices[i];
      if (v.name !== name || v.end < now) continue;
      try { v.g.gain.cancelScheduledValues(now); v.g.gain.setTargetAtTime(0, now, .006); } catch (e) { /* weg */ }
      const g = v.g; setTimeout(() => { try { g.disconnect(); } catch (e) { /* weg */ } }, 60);
      voices.splice(i, 1); n++;
    }
    if (lastAt[name] != null && lastAt[name] > now) delete lastAt[name];
    return n;
  }

  function setVolume(v) {
    S().volume = clamp(+v, 0, 1);
    if (master && ctx) master.gain.setTargetAtTime(Math.pow(vol(), 1.7), ctx.currentTime, .02);
  }
  function setEnabled(on) {
    const s = S();
    s.sound = !!on; s.soundAsked = true;
    if (typeof Store !== 'undefined') Store.save();
    if (on) { ac(); resume(); } else { stopHolds(); if (ctx && ctx.state === 'running' && !keep()) ctx.suspend().catch(() => {}); }
    if (typeof document !== 'undefined') document.dispatchEvent(new CustomEvent('kk-sound'));
  }
  // Erster Gesture startet den Kontext (Autoplay-Regeln), Tab im Hintergrund pausiert ihn.
  if (typeof document !== 'undefined' && document.addEventListener) {
    const first = () => { if (live()) { ac(); resume(); } };
    document.addEventListener('pointerdown', first, { capture: true, passive: true });
    document.addEventListener('keydown', first, { capture: true });
    document.addEventListener('visibilitychange', () => {
      if (!ctx) return;
      // Dauerklänge bleiben stehen und laufen nach der Rückkehr weiter (Kontext pausiert nur), statt dass jede Welt sie neu anmelden muss
      if (document.hidden) { if (ctx.state === 'running') ctx.suspend().catch(() => {}); }
      else resume();
    });
  }
  /** Wurde name in den letzten sec Sekunden gespielt? (z. B. kein Umblättern direkt nach „Heft aufschlagen“) */
  function recent(name, sec = .3) { return !!(ctx && lastAt[name] != null && ctx.currentTime - lastAt[name] < sec); }

  /** Eingang für die Musik: eigener Pegel, danach derselbe Kompressor wie die Klänge */
  function musicIn() {
    const c = ac(); if (!c) return null;
    if (!musicNode) { musicNode = c.createGain(); musicNode.gain.value = 1; musicNode.connect(comp); }
    return musicNode;
  }

  return {
    play, hold, register, cancel, stopHolds, setVolume, setEnabled, recent, panOf, musicIn,
    /** AudioContext (wird bei Bedarf angelegt; erst nach einer Geste hörbar) */
    context: (create = true) => ac(create),
    setKeepAlive(fn) { keep = typeof fn === 'function' ? fn : () => false; },
    set onDuck(fn) { duck = typeof fn === 'function' ? fn : null; },
    hz,
    get on() { return enabled(); },
    get asked() { return !!S().soundAsked; },
    get volume() { return vol(); },
    unlock() { ac(); resume(); },
    // für Tests: eigenen Kontext einsetzen (Attrappe), Registry und Grenzen lesen
    _test: { REG, LIMIT, LEVEL, voices: () => voices.length, use(c) { ctx = null; musicNode = null; const save = window.AudioContext; window.AudioContext = function () { return c; }; ac(); window.AudioContext = save; }, kit: (out, t0, p, nf) => kit(out, t0, p, nf) }
  };
})();

/* Katalog: Aktion → Klang. Rauschen = Papier, Oszillatoren = Chiptune. Zeiten in s.
   Häufige Klänge haben 3 Varianten (o.variant), tonale Klänge (tonal: true) schreiben ihre Noten in C-Dur
   über K.note(midi) – läuft Musik, landen sie in deren Tonart. */
(() => {
  const R = Sound.register;
  const note = n => 440 * Math.pow(2, (n - 69) / 12); // MIDI → Hz (nur für Klänge ohne Tonart)
  const V = (o, list) => list[(o && o.variant) || 0] != null ? list[(o && o.variant) || 0] : list[0];
  // --- UI (≤ 120 ms) ---
  R('tap', (K, o) => { const [a, b] = V(o, [[3800, 6500], [4400, 7300], [3300, 5800]]); K.noise(0, .018, { type: 'highpass', f: a, v: .9 }); K.noise(.004, .02, { f: b, q: 4, v: .35 }); }, { cls: 'ui', variants: 3 });            // Bleistift-Tick
  R('pen', (K, o) => { const [a, b, c] = V(o, [[2600, 1900, 3400], [2900, 2100, 3700], [2350, 1750, 3100]]); K.noise(0, .012, { f: a, q: 6, v: 1 }); K.tone(b, .002, .015, { type: 'triangle', v: .25 }); K.noise(.035, .012, { f: c, q: 6, v: .8 }); }, { cls: 'ui', variants: 3 }); // Kuli-Klick
  R('rustleOpen', (K, o) => { const [a, b] = V(o, [[1400, 4200], [1200, 3800], [1600, 4600]]); K.noise(0, .095, { f: a, f2: b, q: .8, v: .9, a: .015 }); K.noise(.03, .06, { type: 'highpass', f: 5000, v: .4 }); }, { cls: 'ui', variants: 3 });
  R('rustleClose', (K, o) => { const [a, b] = V(o, [[3800, 1200], [4200, 1400], [3400, 1050]]); K.noise(0, .09, { f: a, f2: b, q: .8, v: .9, a: .01 }); K.noise(.07, .02, { type: 'lowpass', f: 700, v: .6 }); }, { cls: 'ui', variants: 3 });
  R('page', (K, o) => { const [a, b] = V(o, [[900, 3500], [800, 3100], [1050, 3900]]); K.noise(0, .08, { type: 'bandpass', f: a, f2: b, q: .6, v: 1, a: .025, curve: 'lin' }); K.noise(.08, .025, { type: 'highpass', f: 2500, v: .5 }); }, { cls: 'ui', variants: 3 });     // vorblättern
  R('pageBack', (K, o) => { const [a, b] = V(o, [[3200, 800], [3600, 900], [2900, 700]]); K.noise(0, .08, { type: 'bandpass', f: a, f2: b, q: .6, v: 1, a: .025, curve: 'lin' }); K.noise(.08, .025, { type: 'lowpass', f: 900, v: .5 }); }, { cls: 'ui', variants: 3 });
  R('book', K => { K.noise(0, .05, { type: 'lowpass', f: 380, v: 1.4 }); K.tone(110, 0, .07, { type: 'sine', v: .7, f2: 70 }); K.noise(.02, .075, { f: 1200, f2: 3800, q: .7, v: .8, a: .02 }); }, { cls: 'ui' });
  R('locked', K => { K.tone(190, 0, .08, { type: 'sine', v: 1, f2: 150 }); K.noise(0, .02, { type: 'lowpass', f: 600, v: .8 }); }, { cls: 'ui' });             // dumpfes Tock
  R('lift', (K, o) => { const [a, b] = V(o, [[700, 2400], [800, 2700], [620, 2150]]); K.noise(0, .07, { f: a, f2: b, q: 1.2, v: .8, a: .02 }); }, { cls: 'ui', variants: 3 });          // Papier anheben
  R('snap', (K, o) => { const a = V(o, [620, 700, 560]); K.tone(a, 0, .07, { type: 'sine', v: .9, f2: 260 }); K.noise(0, .015, { type: 'lowpass', f: 1500, v: .5 }); }, { cls: 'ui', variants: 3 }); // Plopp
  R('flick', K => { K.tone(260, 0, .09, { type: 'sine', v: .6, f2: 420, glide: .05 }); K.noise(0, .06, { f: 1800, f2: 900, q: 2, v: .4 }); }, { cls: 'ui' }); // weich zurück
  R('tick', K => { K.tone(1500, 0, .012, { type: 'square', v: .35 }); K.noise(0, .01, { type: 'highpass', f: 4000, v: .5 }); }, { cls: 'ui' });               // Rasterklick (pitch = Wert)
  R('scratch', (K, o) => { const [a, b] = V(o, [[4500, 6500], [4100, 6000], [5000, 7000]]); K.noise(0, .045, { type: 'highpass', f: a, f2: b, v: .35, a: .006 }); }, { cls: 'ui', variants: 3 }); // Bleistiftkratzen
  R('envelope', K => { K.noise(0, .08, { f: 900, f2: 2600, q: .9, v: .8, a: .02 }); K.noise(.085, .02, { type: 'lowpass', f: 800, v: .9 }); }, { cls: 'ui' });
  // Schreibmaschine: ein leises Blip je Zeichen; pitch = Stimme der Figur
  R('blip', (K, o) => { const f = V(o, [620, 660, 590]); K.tone(f, 0, .028, { type: 'square', v: .22, a: .002 }); }, { cls: 'ui', variants: 3 });
  // Karte: Schritt auf Papier, Kette rüttelt, Hüpfer, Figur antippen
  R('step', (K, o) => { const f = V(o, [520, 600, 460]); K.noise(0, .03, { type: 'lowpass', f, v: 1.1 }); K.noise(.004, .012, { type: 'highpass', f: 3600, v: .25 }); }, { cls: 'ui', variants: 3 });
  R('chain', K => { [0, .028, .061, .09].forEach((t, i) => { K.noise(t, .022, { type: 'bandpass', f: 5200 + i * 700, q: 9, v: .8 }); K.tone(2600 + i * 410, t, .02, { type: 'triangle', v: .12 }); }); }, { cls: 'ui' });
  R('jump', K => { K.tone(300, 0, .08, { type: 'square', v: .18, f2: 720, glide: .07 }); }, { cls: 'ui' });
  R('land', K => { K.noise(0, .04, { type: 'lowpass', f: 420, v: 1 }); }, { cls: 'ui' });
  R('poke', (K, o) => { const f = V(o, [880, 990, 784]); K.tone(f, 0, .05, { type: 'triangle', v: .35, f2: f * 1.5, glide: .04 }); K.tone(f * 1.5, .055, .04, { type: 'triangle', v: .2 }); }, { cls: 'ui', variants: 3 });
  // Übergänge: Iris, Mosaik, Schachbrett, Wischen
  R('swoosh', (K, o) => {
    const k = o.kind || 'wipe';
    if (k === 'iris') K.noise(0, .11, { type: 'bandpass', f: 600, f2: 2600, q: 1.4, v: .7, a: .02 });
    else if (k === 'mosaic') for (let i = 0; i < 5; i++) K.tone(1800 - i * 220, i * .018, .012, { type: 'square', v: .12 });
    else if (k === 'checker') { K.noise(0, .03, { type: 'highpass', f: 3000, v: .5 }); K.noise(.05, .03, { type: 'highpass', f: 2400, v: .45 }); }
    else K.noise(0, .1, { type: 'bandpass', f: 2600, f2: 900, q: 1, v: .6, a: .02 });
  }, { cls: 'ui' });
  R('countTick', K => { K.tone(2100, 0, .008, { type: 'square', v: .2 }); }, { cls: 'ui' });   // Zahlen zählen hoch
  R('pop', (K, o) => { const f = V(o, [1200, 1350, 1080]); K.tone(f, 0, .04, { type: 'sine', v: .5, f2: f * 1.6, glide: .03 }); }, { cls: 'ui', variants: 3 }); // Sprechblase, Glitzer
  // Eigene Klangwelten: Formelheft (dickes Heft, Gummiband), Fehlerheft (Rotstift), Musik-Box (Spieluhr-Mechanik)
  R('fbook', K => { K.tone(150, 0, .03, { type: 'sine', v: .6, f2: 95 }); K.noise(.012, .03, { type: 'bandpass', f: 1300, q: 6, v: .5 }); K.noise(.03, .07, { f: 700, f2: 2900, q: .7, v: .8, a: .015 }); }, { cls: 'ui' });
  R('redPen', K => { for (let i = 0; i < 4; i++) K.noise(i * .024, .018, { type: 'bandpass', f: 2200 + (i % 2) * 900, q: 3, v: .6 }); }, { cls: 'ui' });
  R('boxClick', (K, o) => { const f = V(o, [3200, 3500, 2900]); K.noise(0, .006, { type: 'highpass', f, v: .9 }); K.tone(f / 2, 0, .02, { type: 'triangle', v: .15 }); K.noise(.04, .006, { type: 'highpass', f: f * .9, v: .6 }); }, { cls: 'ui', variants: 3 });
  R('syncOk', K => { K.tone(K.note(91), 0, .3, { type: 'sine', v: .12 }); }, { cls: 'fb', tonal: true });
  // --- Feedback (≤ 400 ms) ---
  R('stamp', K => { K.noise(0, .05, { type: 'lowpass', f: 420, v: 1.2 }); K.tone(140, 0, .09, { type: 'sine', v: .9, f2: 80 }); }, { cls: 'fb' });
  R('right', (K, o) => {
    const [arp, top] = V(o, [[[72, 76, 79], 84], [[67, 72, 76], 84], [[72, 76, 79], 88]]);
    arp.forEach((n, i) => K.tone(K.note(n), i * .055, .06, { type: 'square', v: .32 }));
    K.tone(K.note(top), .165, .1, { type: 'square', v: .28 });
    K.noise(.26, .05, { type: 'lowpass', f: 420, v: 1 }); K.tone(150, .26, .09, { type: 'sine', v: .8, f2: 85 }); // Stempel-Plopp
  }, { cls: 'fb', tonal: true, variants: 3 });
  R('wrong', (K, o) => {
    const [f, n] = V(o, [[230, 3], [215, 2], [245, 3]]);
    K.tone(f, 0, .16, { type: 'sine', v: .9, f2: f * .72, a: .008 }); K.tone(f * 2, 0, .06, { type: 'triangle', v: .15, f2: f * 1.43 }); // weiches Bonk
    for (let i = 0; i < n; i++) K.noise(.17 + i * .06, .05, { f: 1300 + i * 150, q: 1.5, v: .45, a: .01 });                     // Radiergummi
  }, { cls: 'fb', variants: 3 });
  R('bell', K => { K.tone(K.note(91), 0, .34, { type: 'sine', v: .45 }); K.tone(K.note(91) * 2.76, 0, .14, { type: 'sine', v: .12 }); K.tone(K.note(103), .002, .08, { type: 'sine', v: .08 }); }, { cls: 'fb', tonal: true });
  R('streak', (K, o) => {
    const up = o.level >= 10 ? 7 : o.level >= 5 ? 4 : 0;
    [72, 76, 79, 84, 88].slice(0, o.level >= 10 ? 5 : 4).forEach((n, i) => K.tone(K.note(n + up), i * .05, .07, { type: 'square', v: .28 }));
  }, { cls: 'fb', tonal: true });
  R('star', (K, o) => { const k = clamp(o.n || 1, 1, 3) - 1; const f = K.note([84, 88, 91][k]); K.tone(f, 0, .22, { type: 'square', v: .22 }); K.tone(f * 2, .02, .16, { type: 'sine', v: .2 }); }, { cls: 'fb', vary: false, tonal: true });
  R('keyTurn', K => { [0, .05, .1].forEach((t, i) => K.noise(t, .015, { type: 'bandpass', f: 3000 + i * 400, q: 8, v: .8 })); K.tone(320, .16, .08, { type: 'sine', v: .8, f2: 200 }); K.noise(.16, .03, { type: 'lowpass', f: 700, v: .9 }); }, { cls: 'fb' });
  R('firework', (K, o) => { const d = V(o, [0, .02, .04]); K.noise(d, .05, { type: 'lowpass', f: 900, v: 1 }); for (let i = 0; i < 6; i++) K.noise(d + .08 + i * .04 + Math.random() * .02, .02, { type: 'highpass', f: 4000 + Math.random() * 3000, v: .35 }); }, { cls: 'fb', variants: 3 });
  // --- Fanfaren und Jingles (≤ 1,5 s) ---
  R('modeDone', K => {
    const seq = [[67, 0, .09], [72, .1, .09], [76, .2, .09], [79, .3, .14], [76, .48, .08], [84, .58, .42]];
    for (const [n, t, d] of seq) { K.tone(K.note(n), t, d, { type: 'square', v: .26 }); K.tone(K.note(n - 12), t, d, { type: 'triangle', v: .22 }); }
  }, { cls: 'fan', tonal: true });
  R('worldDone', K => {
    const seq = [[60, 0, .1], [64, .12, .1], [67, .24, .1], [72, .36, .16], [67, .56, .08], [72, .66, .08], [76, .76, .1], [79, .9, .5]];
    for (const [n, t, d] of seq) { K.tone(K.note(n), t, d, { type: 'square', v: .24 }); K.tone(K.note(n - 12), t, d, { type: 'triangle', v: .24 }); }
    [84, 88, 91].forEach((n, i) => K.tone(K.note(n), .9 + i * .05, .45 - i * .05, { type: 'sine', v: .1 }));
  }, { cls: 'fan', tonal: true });
  // Item-Fund: die Formelkarte über dem Kopf (vier Töne aufwärts, Schimmer)
  R('itemGet', K => {
    [[67, 0], [71, .09], [74, .18], [79, .27]].forEach(([n, t]) => { K.tone(K.note(n), t, .08, { type: 'square', v: .24 }); K.tone(K.note(n - 12), t, .08, { type: 'triangle', v: .18 }); });
    K.tone(K.note(84), .38, .55, { type: 'square', v: .2 }); K.tone(K.note(79), .38, .55, { type: 'triangle', v: .2 });
    [96, 100, 103].forEach((n, i) => K.tone(K.note(n), .45 + i * .07, .2, { type: 'sine', v: .08 }));
  }, { cls: 'fan', tonal: true });
  // Freischalten: Kette zerspringt (Klirren), dann ein kurzer Aufgang
  R('unlock', K => {
    for (let i = 0; i < 5; i++) K.noise(i * .03, .04, { type: 'bandpass', f: 4200 + i * 600, q: 7, v: .6 });
    [[72, .18], [76, .26], [79, .34], [84, .42]].forEach(([n, t]) => K.tone(K.note(n), t, .12, { type: 'square', v: .22 }));
  }, { cls: 'fan', tonal: true });
  // Erfolg: Orden-Jingle (Glocke + Terz)
  R('erfolg', K => {
    [[76, 0, .1], [79, .1, .1], [84, .2, .5]].forEach(([n, t, d]) => { K.tone(K.note(n), t, d, { type: 'square', v: .22 }); K.tone(K.note(n + 12), t + .01, d * .8, { type: 'sine', v: .1 }); });
    K.tone(K.note(88), .22, .6, { type: 'sine', v: .12 });
  }, { cls: 'fan', tonal: true });
  // Trommelwirbel (Schularbeit): Schläge werden dichter, am Ende ein Akzent
  R('drumroll', (K, o) => {
    const dur = clamp(+o.dur || 1.1, .4, 1.3);
    let t = 0, gap = .07;
    while (t < dur - .1) { K.noise(t, .045, { type: 'bandpass', f: 1800, q: .9, v: .35 + .4 * t / dur, a: .002 }); t += gap; gap = Math.max(.028, gap * .93); }
    K.noise(dur - .05, .2, { type: 'bandpass', f: 1500, q: .7, v: .9 }); K.tone(110, dur - .05, .2, { type: 'sine', v: .8, f2: 70 });
  }, { cls: 'fan' });
  // Urkunde: eigene, längere Fanfare
  R('certificate', K => {
    const seq = [[60, 0, .12], [64, .13, .12], [67, .26, .12], [72, .39, .22], [71, .63, .1], [72, .74, .1], [76, .86, .12], [79, 1.0, .45]];
    for (const [n, t, d] of seq) { K.tone(K.note(n), t, d, { type: 'square', v: .22 }); K.tone(K.note(n - 12), t, d, { type: 'triangle', v: .22 }); K.tone(K.note(n + 7), t, d, { type: 'triangle', v: .08 }); }
  }, { cls: 'fan', tonal: true });
  // Noten-Jingles (Österreich: 1 = Sehr gut … 5 = Nicht genügend). Die 5 ist ermutigend: aufsteigend, Dur, ruhig.
  const JINGLE = {
    1: [[72, 0, .1], [76, .1, .1], [79, .2, .1], [84, .3, .16], [88, .5, .12], [91, .64, .5]],
    2: [[72, 0, .1], [76, .12, .1], [79, .24, .12], [84, .4, .5]],
    3: [[67, 0, .12], [72, .14, .12], [76, .3, .45]],
    4: [[65, 0, .14], [69, .16, .14], [72, .34, .45]],
    5: [[60, 0, .16], [62, .2, .16], [64, .4, .16], [67, .62, .5]]
  };
  R('grade', (K, o) => {
    const seq = JINGLE[clamp(o.grade || 3, 1, 5)];
    for (const [n, t, d] of seq) { K.tone(K.note(n), t, d, { type: o.grade === 5 ? 'triangle' : 'square', v: o.grade === 5 ? .4 : .24 }); K.tone(K.note(n - 12), t, d, { type: 'triangle', v: .18 }); }
  }, { cls: 'fan', tonal: true });
})();

/* ---------------- Theme ---------------- */
const Theme = {
  hostValue: null,
  init() {
    this.hostValue = document.documentElement.getAttribute('data-theme');
    this.apply();
    // „wie System“: Umschalten des Systems wirkt sofort (Sprites tauschen ihre Konturen)
    try { window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => this.apply()); } catch (e) { /* alte Browser */ }
  },
  apply() {
    const t = Store.data.settings.theme;
    const root = document.documentElement;
    if (t === 'light' || t === 'dark') root.setAttribute('data-theme', t);
    else if (this.hostValue) root.setAttribute('data-theme', this.hostValue);
    else root.removeAttribute('data-theme');
    const d = this.isDark();
    // Browserleiste in Papierfarbe; eine feste Wahl (Nachtpapier/Tagpapier) gilt für beide System-Varianten
    const fixed = t === 'light' || t === 'dark' || !!this.hostValue;
    document.querySelectorAll('meta[name="theme-color"]').forEach(m => {
      const sysDark = /dark/.test(m.getAttribute('media') || '');
      m.setAttribute('content', (fixed ? d : sysDark) ? '#182031' : '#fbfcfa');
    });
    if (this._dark != null && d !== this._dark && typeof Sprites !== 'undefined' && Sprites.retheme) Sprites.retheme();
    this._dark = d;
  },
  set(t) { Store.data.settings.theme = t; Store.save(); this.apply(); },
  isDark() {
    const a = document.documentElement.getAttribute('data-theme');
    if (a) return a === 'dark';
    // eine MediaQueryList für alle Aufrufe (Sprites fragen das je Bild ab; matchMedia neu anlegen kostet beim Bildschirmaufbau spürbar)
    if (this._mq === undefined) this._mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    return !!(this._mq && this._mq.matches);
  }
};

/* ---------------- Router ---------------- */
const Router = {
  screens: {},
  cleanup: null,
  current: '',
  stack: [],          // besuchte Routen in History-Reihenfolge (für den Zurück-Knopf)
  replacing: false,
  after: [],          // Hooks nach jedem Bildschirm (z. B. Formelheft-Spalte am Laptop)
  add(name, fn) { this.screens[name] = fn; },
  go(hash) {
    if (('#' + hash) === location.hash) this.render();
    else location.hash = hash;
  },
  /** Zurück zu target, ohne neuen History-Eintrag – sonst führt Android-Zurück wieder in den Modus. */
  back(target) {
    const st = this.stack;
    if (st.length >= 2 && st[st.length - 2] === target) history.back();
    else if (this.current === target) this.render();
    else { this.replacing = true; location.replace('#' + target); }
  },
  render() {
    const raw = (location.hash || '').slice(1) || 'karte';
    if (this.cleanup) { try { this.cleanup(); } catch (e) { console.error(e); } this.cleanup = null; }
    Sound.stopHolds(); // Dauerklänge (Sirene, Wind …) enden mit dem Bildschirm
    Overlay.closeAll();
    if (typeof Help !== 'undefined') Help.reset();
    const app = document.getElementById('app');
    app.className = '';
    app.innerHTML = '';
    // Farbakzent pro Welt: CSS liest #app[data-world="wN"] { --w-accent … }
    const wm = /^(w\d+)(?:-|$)/.exec(raw);
    if (wm) app.dataset.world = wm[1]; else delete app.dataset.world;
    const st = this.stack;
    if (typeof Fx !== 'undefined') Fx.stopAll(); // laufende Effekt-Schleifen enden mit der Seite
    if (typeof Particles !== 'undefined') Particles.reset(); // Ambient gehört zum Bildschirm
    app.dataset.turn = st.length >= 2 && st[st.length - 2] === raw ? 'back' : 'fwd'; // Umblättern vor/zurück
    if (st.length >= 2 && st[st.length - 2] === raw) st.pop();
    else if (st[st.length - 1] !== raw) { if (this.replacing && st.length) st[st.length - 1] = raw; else st.push(raw); }
    this.replacing = false;
    this.current = raw;
    let fn = this.screens[raw], param = null;
    const m = /^(w\d+)(?:-([a-z]+))?$/.exec(raw);
    if (!fn && m) { fn = m[2] ? this.screens.mode : this.screens.world; param = { world: m[1], mode: m[2] }; }
    if (!fn) fn = this.screens.karte;
    const root = h('div', { class: 'screen-in' });
    app.append(root);
    try {
      const c = fn(root, param);
      if (typeof c === 'function') this.cleanup = c;
    } catch (e) {
      console.error(e);
      root.append(h('div', { class: 'sheet stack' }, h('h2', { text: 'Hoppla.' }), h('p', { text: 'Diese Seite konnte nicht geladen werden. Zurück zur Karte?' }), h('button', { class: 'btn', onclick: () => Router.go('karte') }, 'Zur Weltkarte')));
    }
    window.scrollTo(0, 0);
    for (const f of this.after) { try { f(raw); } catch (e) { console.error(e); } }
  }
};

/* ---------------- Overlay-Verwaltung (Modals) ---------------- */
const Overlay = {
  stack: [],
  open(el, { onClose } = {}) {
    const back = h('div', { class: 'modal-back', role: 'dialog', 'aria-modal': 'true' }, el);
    const close = () => {
      back.remove();
      this.stack = this.stack.filter(x => x.back !== back);
      document.removeEventListener('keydown', onKey);
      if (onClose) onClose();
    };
    const onKey = e => { if (e.key === 'Escape') close(); };
    back.addEventListener('click', e => { if (e.target === back) close(); });
    document.addEventListener('keydown', onKey);
    document.getElementById('overlay-root').append(back);
    this.stack.push({ back, close });
    const f = el.querySelector('button, [tabindex]');
    if (f) setTimeout(() => f.focus({ preventScroll: true }), 30);
    return close;
  },
  closeAll() { [...this.stack].forEach(x => x.close()); }
};

/* ---------------- Ticker: ein einziges requestAnimationFrame für alles ----------------
   Ticker.add(fn) → remove() · fn(dt in s (≤ 0,05), now in ms); return false meldet sich ab.
   Läuft nur, solange jemand angemeldet ist und der Tab sichtbar ist. freeze(ms) = Hit-Stop für Deko
   (Partikel und Sprites lesen Ticker.frozen; Simulationen und Eingaben laufen weiter). */
const Ticker = (() => {
  const subs = new Set();
  let id = 0, frozenUntil = 0;
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  const hidden = () => typeof document !== 'undefined' && !!document.hidden;
  function frame(t) {
    id = 0;
    for (const s of [...subs]) {
      if (!subs.has(s)) continue;
      const dt = Math.min(.05, Math.max(0, (t - s.last) / 1000));
      s.last = t;
      let r;
      try { r = s.fn(dt, t); } catch (e) { console.error(e); r = false; }
      if (r === false) subs.delete(s);
    }
    kick();
  }
  function kick() {
    if (id || !subs.size || hidden() || typeof requestAnimationFrame !== 'function') return;
    id = requestAnimationFrame(frame);
  }
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('visibilitychange', () => {
      if (hidden()) return;
      const t = now();
      for (const s of subs) s.last = t;   // kein Sprung nach dem Zurückkommen
      kick();
    });
  }
  return {
    add(fn) { const s = { fn, last: now() }; subs.add(s); kick(); return () => { subs.delete(s); }; },
    freeze(ms) { frozenUntil = Math.max(frozenUntil, now() + ms); },
    get frozen() { return now() < frozenUntil; },
    get size() { return subs.size; }
  };
})();

/* rAF-Schleifen (Simulationen, Effekte), die beim Bildschirmwechsel sauber enden – laufen über den Ticker */
function loop(fn) {
  return Ticker.add((dt, now) => { fn(dt, now); });
}
