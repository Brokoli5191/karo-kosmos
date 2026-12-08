# Release 2.0: Animationen, Sound, Hintergrundmusik, Feinschliff

(Auftrag wörtlich, Stand 08.12.2026. Ergänzungen des Leads stehen in `API.md` und `AGENTS.md`.)

Repo: Brokoli5191/karo-kosmos, Ausgangsstand main 6470599 (Version 1.9.0 plus "Formelheft: all formulas visible").
Ziel: Version 2.0.0. Das Spiel soll sich rund, lebendig und hochwertig anfühlen, ohne dass das Lernen darunter leidet.

## Leitlinien
- **Inhalt bleibt.** Lehrtexte, Physik und Antwortschlüssel ändern sich nur dort, wo ein Fehler korrigiert wird. Jede solche Korrektur steht mit Begründung im Changelog.
- **Lernen vor Show.** Effekte und Musik unterstützen, sie bremsen nie: keine blockierten Eingaben, keine Wartezeiten, alles abschaltbar.
- **Alles wird synthetisiert.** Klänge und Musik entstehen mit Web Audio, Grafik mit CSS, SVG und Canvas. Es gibt keine fremden Audio- oder Bilddateien (die Sandbox hat ohnehin kein Netz).
- **Die README-Konventionen gelten weiter** (Aufgabenformat, fmtQty/fmtSig, Bonus-Kennzeichnung, Sprachregeln "gemessen statt gesehen" usw.).
- **Bestehende Bausteine erweitern, nicht ersetzen:** Sound (register/hold), Fx, Figures, Haptics, Fehlerheft, scripts/ui-check.cjs, test/.

---

## 1. Orchestrierung mit Agenten

### Rollen und Modelle
- **Lead (du, Opus):** planst, verteilst und integrierst. Du entscheidest bei Konflikten. Die **gemeinsamen Dateien gehören nur dir:**
  - js: core.js, ui.js, fx.js, sprites.js, screens.js, main.js, merge.js, sync.js, fehlerheft.js
  - css: base.css, ui.css, screens.css
  - außerdem src/worker.js und index.html
- **Opus-Agenten** (`model: "opus"`):
  - Kern-Engines: Musik, Motion-System, Sound-Erweiterungen
  - Physik- und Inhaltsprüfung
  - schwierige Bugs, Integration, finale Abnahme
- **Sonnet-Agenten** (`model: "sonnet"`):
  - Umsetzung pro Welt (Animationen, Klänge, Feinschliff)
  - Design-Review pro Welt
  - Textpolitur
- **Pixel-Art-Agenten** (`model: "sonnet"`):
  - Bauen die Sprite-Frames, je ein Agent pro Figurengruppe (Prof, Einstein/Zweistein, Spielfigur, Nebenfiguren pro Welt, Orden/Items/Partikel).
  - Ein Opus-Agent prüft danach Palette, Proportionen und Einheitlichkeit anhand großer Screenshots.
  - Neue Sprite-Daten kommen in eigene Dateien `js/sprites/<gruppe>.js` und werden über die Kern-API registriert. sprites.js selbst bleibt Lead-Datei.
- **Haiku-Agenten** (`model: "haiku"`): nur mechanische Prüfungen per Skript:
  - Screenshots, Konsolenfehler, Tap-Ziele, Überbreite
  - Abdeckung von Sound/Fx/Haptik zählen
  - Version und Changelog auf Konsistenz prüfen

  Keine Physikurteile, keine Architekturentscheidungen.

### Regeln
- **Branches:** Während der Arbeit wird auf `release/2.0` und in den Worktrees gearbeitet, weil main sofort live geht.
- **Am Ende kommt alles auf main.** Merge nach main, Push, danach Arbeits-Branches und Worktrees löschen. Sonst nichts: kein Tag, kein Pull Request, kein GitHub-Release, keine weiteren Branches.
- **Welt-Agenten:** Jeder arbeitet in einem eigenen Worktree (`isolation: "worktree"`) und ändert nur seine eigenen Dateien: `js/wN/`, `css/wN.css`, `test/wN*.test.mjs`. Braucht er etwas im Kern, meldet er das als Anforderung an den Lead und ändert es nicht selbst.
- **Briefing:** Jeder Agent bekommt dieses Dokument, die README, die Liste seiner Dateien und ein festes Ausgabeformat (Befund/Änderung, Ort Datei:Zeile, Beleg, Status).
- **Belege:** Jeder Befund und jede Änderung ist belegt, durch Screenshot, Messwert, Testausgabe oder Diff.
- **Arbeitsdokumente** liegen unter `docs/release-2.0/` (Inventar, Backlog, Berichte), nicht in `public/`.
- **Tests:** Vor jedem Merge in `release/2.0` laufen `node --test` und `node scripts/ui-check.cjs`.

### Phasen
0. **Bestandsaufnahme** (Lead plus 3 Haiku-Agenten)
   - Inventar aller Bildschirme, Modi und Interaktionen.
   - Abdeckungsmatrix "Interaktion × Klang × Effekt × Haptik".
   - Vorher-Screenshots aller Modi (360×780 und 1440×900, hell und dunkel).
   - Performance-Basis messen.
1. **Inhaltsprüfung Welt 3–9** (ein Opus-Agent pro Welt, parallel)
   - Physik, Zahlen, Antwortschlüssel und Formulierungen nach den README-Regeln prüfen.
   - Jeder Befund geht an einen zweiten Opus-Agenten, der ihn zu widerlegen versucht.
   - Nur Bestätigtes wird korrigiert.
2. **Design-Review** (ein Sonnet-Agent pro Welt)
   - Abweichungen von der Referenz Welt 1/2, fehlende Animationen und Klänge, Textlängen, Layout.
   - Ergebnis ist ein priorisiertes Backlog pro Welt.
3. **Kern** (Opus, nacheinander, nur Lead-Dateien)
   - Motion-System, Pixel-Animations-Engine (Ticker, Sprite-Animation, Partikel, Übergänge, Shake/Hit-Stop), Musik-Engine, Sound-Erweiterungen, neue Fx-Bausteine, Titelbildschirm, Erfolge-System, jeweils mit Tests.
   - Danach friert die Kern-API ein.
4. **Pixel-Art und Welten** (Sonnet, parallel)
   - Die Pixel-Art-Agenten bauen alle Figuren-Animationen.
   - Die Welt-Agenten setzen pro Welt das Backlog aus Phase 2 und die Vorgaben aus Abschnitt 3 und 4 mit der Kern-API um.
5. **Integration** (Opus)
   - Mergen, Konflikte lösen, Einheitlichkeit über alle Welten herstellen.
6. **Verifikation** (Haiku mechanisch, Sonnet UX, Opus Physik-Regression)
   - Opus behebt die bestätigten Befunde.
   - Das läuft in Runden, bis die Abnahmekriterien (Abschnitt 6) erfüllt sind, höchstens 3 Runden. Was dann noch offen ist, wird dokumentiert.
7. **Release**
   - Version 2.0.0, Changelog, README.
   - Alles nach main mergen und pushen, Arbeits-Branches und Worktrees löschen. Sonst nichts.
   - Bericht an mich (Abschnitt 7).

---

## 2. Hintergrundmusik

### Ziel
Entspannte, gleichmäßige Musik, die zum Weiterlernen motiviert, ohne Aufmerksamkeit zu ziehen. Sie läuft im Hintergrund wie Lo-fi zum Lernen.

### Stil
- Lo-fi und Ambient mit einer Prise Chiptune, passend zu Papier und Pixel.
- 60 bis 80 BPM, konsonant (Dur, Pentatonik, modal), weiche Hüllkurven.
- Leichter Hall über einen Convolver mit generierter Impulsantwort.
- Sanftes Bandschwanken (Detune-LFO) und ganz leises Papierknistern.
- Keine Stimmen, keine aufdringliche Melodie. Motive sind kurz und sparsam, mit viel Luft.
- Die Energie bleibt gleichmäßig, es gibt keine abrupten Wechsel und keine Drops.

### Generativ statt Schleife
- Die Musik wird aus Bausteinen erzeugt: Akkordfolgen-Pool, Bassfiguren, Pads, Arpeggien, sparsame Motive.
- Pro Takt wird mit einem Seed variiert. Instrumente blenden über 8 bis 16 Takte ein und aus.
- Es darf sich auch nach 30 Minuten nicht nach Schleife anhören.

### Ein Thema pro Welt
Gleiche Klangfamilie, eigene Färbung. Beim Weltwechsel wird über 2 s übergeblendet.

| Welt | Thema |
|---|---|
| Karte/Menü | warmes Pad, ruhiges Klavier-artiges Motiv (Grundthema) |
| 1 | hell und luftig, glasige Glöckchen ("Lichtwellen") |
| 2 | tickende Hi-Hats wie Uhren, gleichmäßiger Puls |
| 3 | weite Pads, entfernte "Blitz"-Glitzer, Bahnfahrt-Rhythmus sehr leise |
| 4 | leicht verspielt, Spieluhr-Farbe (Zwillinge, Geburtstag) |
| 5 | wellenförmige Filterbewegung, sanfte Tonhöhen-Glides |
| 6 | Kamera-/Foto-Atmosphäre, gedämpfte Synth-Flächen |
| 7 | sphärisch, Sternenfunkeln, tiefe warme Drones |
| 8 | kreisende Arpeggien wie ein Karussell, sehr sanft |
| 9 | cembaloartige Pizzicati, barocke Kadenzen in lo-fi (Kepler) |

### Adaptiv
- In Comics, Lese- und Erklärtexten sehr ruhig (weniger Stimmen). In Simulatoren und Laboren etwas lebendiger.
- **Belohnung:** Nach "Modus geschafft" kommt für 8 Takte eine zusätzliche Stimme oder eine sanfte Aufhellung dazu. Das soll motivieren, nicht ablenken.
- **Prüfungsruhe:** In der Schularbeit (Boss) blendet die Musik standardmäßig aus, wie in einer echten Prüfung. Das lässt sich in den Einstellungen umschalten.

### Mix und Steuerung
- Eigener Musik-Kanal mit eigener Lautstärke (Standard 35 %), getrennt vom Lautstärke-Regler für die Klänge.
- **Ducking:** Bei Feedback-Klängen und Fanfaren wird die Musik um −8 dB abgesenkt (Attack 30 ms, Release 400 ms).
- **Ein- und Ausblenden:** Start mit 3 s Fade-in. Ausblenden immer über Gain-Rampen, nie hart, damit es nicht knackt.
- **Bedienung:**
  - Musik an/aus in der Topbar (Noten-Sprite) neben dem Lautsprecher.
  - In den Einstellungen: Musik-Lautstärke und "Prüfungsruhe in der Schularbeit".
  - Die Erststart-Frage wird erweitert auf "Ton? Musik?".
- **Musik-Box:** Eine Seite `#musik` (verlinkt aus Info), auf der ich alle Welt-Themen durchschalten und probehören kann. Damit nehme ich die Musik ab.

### Technik
- **Scheduler:** Lookahead (setInterval etwa 25 ms, etwa 150 ms vorausplanen), nicht requestAnimationFrame.
- **Ressourcen:** höchstens etwa 8 gleichzeitige Stimmen. Wiederkehrende Klangbausteine dürfen per OfflineAudioContext vorgerendert werden, um CPU zu sparen.
- **Pausen:** Bei `visibilitychange: hidden` pausiert die Musik und läuft danach weiter. Gestartet wird erst nach einer Nutzergeste.
- **Grenzwerte:** Am Galaxy S23 unauffällig bei CPU und Akku. Keine Übersteuerung (Peak < −1 dBFS hinter dem Kompressor).
- **Automatisch prüfbar** (Agenten hören nicht):
  - 60 s pro Thema offline rendern.
  - Messen: Pegel (RMS), Peaks, Clipping, Stillelücken.
  - Wiederholungen per Autokorrelation erkennen: keine identischen Abschnitte über 16 Takte.
  - Werte im Bericht ausweisen.

---

## 3. Animationen wie in einem echten Pixel-Game

Ziel: Das Spiel fühlt sich an wie ein richtiges Pixel-Game. Alles bewegt sich, reagiert und hat Gewicht, ohne das Lernen zu bremsen.

### Pixel-Regeln (Kern)
- **Zwei Bewegungsarten, sauber getrennt:**
  - Sprites laufen als Frame-Animationen mit 8 bis 12 fps über `steps()`, wie in klassischen Pixel-Games.
  - UI-Bewegungen (Karten, Panels, Zettel) laufen weich mit 60 fps.
- **Pixelgenau:**
  - ganzzahlige Skalierung, `image-rendering: pixelated`
  - Positionen auf das Pixelraster der jeweiligen Skalierung gerundet, nichts verschmiert über Subpixel
  - begrenzte Farbpalette pro Welt
- **Ein zentraler Ticker:** ein einziges requestAnimationFrame für Sprites, Partikel und Übergänge. Er pausiert, wenn der Tab im Hintergrund ist.
- **Partikel:** laufen auf einer eigenen Canvas-Ebene mit `imageSmoothingEnabled = false`.
- **Kern-API:**
  - `Anim.play(el, 'prof.jump')` für Sprite-Animationen
  - `Particles.burst(x, y, typ, n)` mit den Typen dust, spark, ink, stars, smoke, confetti, chain
  - `Transition.run('iris' | 'mosaic' | 'checker' | 'wipe', fn)` für Übergänge
  - `Fx.shake(px, ms)` und `Fx.hitStop(ms)`
- **Sprite-Galerie `#sprites`:** zeigt jede Animation jeder Figur in Bewegung. Daran wird abgenommen.

### Effekt-Stufen
| Stufe | Wirkung |
|---|---|
| voll | alles |
| dezent | kein Shake, kein Hit-Stop, halb so viele Partikel, Übergänge nur als Überblendung, Schreibmaschine doppelt so schnell |
| aus | keine Bewegungseffekte, keine Ambient-Partikel, kein Schreibmaschinentext |

`prefers-reduced-motion` schaltet automatisch auf "dezent".

### Figuren
- **Pflicht-Animationen für jede Figur:** Prof, Einstein, Zweistein, die Spielfigur auf der Karte und alle Nebenfiguren der Welten.

  | Animation | Frames / Hinweis |
  |---|---|
  | Idle/Atmen | 2 bis 4 Frames |
  | Blinzeln | |
  | Sprechen | Mund synchron zum Text |
  | Freuen/Springen | |
  | Grübeln | |
  | Staunen | |
  | Stolpern | bei falscher Antwort; freundlich, ohne Schaden oder Leben |
  | Winken | |
  | Gehen | 4 bis 8 Frames, auf der Karte in 4 Richtungen |
- **Squash & Stretch** bei Sprüngen und Landungen, beim Landen ein Staubwölkchen.
- **Antippen:** Tippt man eine Figur an, reagiert sie mit einer zufälligen Animation und einem kurzen Spruch. Einzelne Sprüche sind Easter Eggs.

### Dialoge wie im RPG
- Text in Sprechblasen erscheint als Schreibmaschinentext mit 40 bis 60 Zeichen/s.
- Pro Zeichen ein leises "Blip", jede Figur hat ihre eigene Tonhöhe. Die Mund-Animation läuft mit.
- Ein Tipp zeigt sofort den ganzen Text. Die Einstellung "Text sofort" schaltet den Effekt ganz ab. Lernen geht vor, Wartezeit wird nie erzwungen.
- Unten rechts in der Blase blinkt ein Pixel-Pfeil "weiter".

### Titelbildschirm
- Das Logo "KARO & KOSMOS" springt Buchstabe für Buchstabe ein, Sterne funkeln, der Prof winkt.
- "Tippe zum Starten" blinkt. Dieser Tipp startet zugleich das Audio und löst so die Gesten-Pflicht von Web Audio sauber.
- Einmal pro Sitzung, jederzeit überspringbar.

### Weltkarte als Oberwelt
- Die Spielfigur läuft auf einem Pixel-Pfad von Welt zu Welt, mit Gehanimation, Staub und Schritt-Sound.
- **Welt-Knoten:**
  - Sie wippen, neue glitzern.
  - Gesperrte Knoten haben Kette und Schloss, die beim Antippen rütteln.
  - Beim Freischalten dreht sich ein Schlüssel, die Kette zerspringt in Partikel, dazu ein Jingle.
- **Ambient-Loop pro Knoten:**

  | Welt | Loop |
  |---|---|
  | 1 | Licht flackert |
  | 2 | Uhr tickt |
  | 3 | Blitz |
  | 4 | Raumschiff hebt ab |
  | 5 | Sirene blinkt |
  | 6 | Kamerablitz |
  | 7 | Stern pulsiert |
  | 8 | Karussell dreht sich |
  | 9 | Planet kreist |
- Am Desktop und mit Tastatur wippt ein Pixel-Zeiger neben dem gewählten Eintrag.

### Übergänge
- **Welt betreten:** Iris-Blende, ein Kreis schließt sich auf die Spielfigur.
- **Modus öffnen:** Mosaik bzw. Pixel-Auflösung.
- **Zurück:** Schachbrett-Wipe.
- Höchstens 350 ms. In der Stufe "dezent" nur Überblendung.

### Game Feel
- **Richtig:**
  - Hit-Stop 60 ms, dann knallt der Stempel.
  - Funken-Partikel, die Figur springt.
  - Der Serienzähler zählt hoch.
- **Serie:**
  - Der Zähler in Pixelzahlen wird mit jeder Stufe größer und wackelt.
  - Ab 5 kommt ein Funkenrand dazu, ab 10 Regenbogen-Glitzer.
- **Falsch:**
  - Kleiner Screen-Shake (2 bis 3 px, 150 ms) und ein Rauchwölkchen.
  - Die Figur stolpert, um die Antwort kommt der rote Kringel.
- **Zahlen:** Werte zählen mit Tick-Sound hoch, Sterne poppen mit Glitzer.
- **Level-Clear:**
  - Das Banner "MODUS GESCHAFFT!" fährt ein wie in einem Pixel-Game.
  - Die Sterne fliegen einzeln ein.
  - Danach kommt ein Ergebnisbildschirm mit Sternen, Fehlern und bester Serie.

### Formeln als Items
- Eine Freischaltung ist ein Item-Fund:
  - Die Figur hält die Formelkarte über den Kopf, dazu Glanzstrahlen und ein Jingle.
  - Text: "Du hast die Formel … erhalten!"
  - Danach fliegt die Karte ins Formelheft.

### Erfolge
- 20 bis 30 Abzeichen als Pixel-Orden für Meilensteine, zum Beispiel:
  - erste Welt geschafft
  - 10er-Serie
  - Fehlerheft geleert
  - alle Sterne einer Welt
  - Schularbeit mit Sehr gut
  - "Lichtgeschwindigkeit": ein Modus ohne Fehler und schnell
- Eigene Seite "Erfolge".
- Beim Freischalten ein Pop-up mit Orden-Animation und Jingle.
- Sync wie bei modes, also monoton (einmal freigeschaltet bleibt freigeschaltet). Dazu Merge-Tests.

### Schularbeit als Boss-Kampf (nur Inszenierung)
- Intro-Karte "SCHULARBEIT" im Versus-Stil, Prof gegen Spielfigur, kurzer Trommelwirbel.
- Während der Arbeit bleibt es ruhig (Prüfungsruhe), nur dezente Animationen.
- **Notenvergabe:** Trommelwirbel, dann die Note als großer Pixel-Stempel.
  - Bei Sehr gut gibt es Feuerwerk.
  - Bei Nicht genügend kommt eine aufmunternde Animation mit einem Knopf "Nochmal!".

### Welt-Atmosphäre
- Pro Welt eine dezente Ambient-Ebene aus Pixel-Partikeln. Auf Lesebildschirmen ist sie fast still.

  | Welt | Partikel |
  |---|---|
  | 1 | Lichtwellen-Schimmer |
  | 2 | schwebende Zahnräder |
  | 3 | ferne Blitze und Regen |
  | 4 | Konfetti-Flocken |
  | 5 | Schallringe |
  | 6 | Linsenreflexe |
  | 7 | funkelnde Sterne |
  | 8 | kreisende Blätter |
  | 9 | langsam drehender Sternenhimmel |
- Comics und Welt-Intros bekommen Parallaxe-Ebenen: Kritzeleien im Hintergrund bewegen sich langsamer als der Vordergrund.

### Comics und Bildschirme
- Panels werden "gezeichnet", erst der Umriss, dann die Füllung. Sprechblasen poppen auf.
- Schnelle Objekte bekommen Speedlines.
- Welt öffnen: Eine Titelkarte schreibt sich Strich für Strich, die Kritzeleien des Weltmotivs erscheinen.

### Simulationen
- Photonen sind leuchtende Pixel mit Schweif. Relativistisch schnelle Objekte bekommen Bewegungslinien.
- Zahlen zählen kurz hoch statt zu springen. Regler federn beim Loslassen weich aus.
- **Wichtig:** Pixel-Effekte verfälschen nie Positionen, Zeitpunkte oder Raten der Simulation. Partikel und Schweife sind reine Dekoration auf einer eigenen Ebene.

### Mikro-Interaktionen und Kleinigkeiten
- Häkchen und Schalter zeichnen sich, die Fokus-Unterstreichung wird gezogen.
- Die Warum-Klappe faltet sich wie Papier auf. Tooltips sind Klebezettel.
- Fortschrittsbalken sind segmentierte Pixel-Leisten, die sich mit Tick-Sound füllen.
- Ladeanzeige: ein kreiselnder Pixel-Planet.
- Am Desktop ein eigener Pixel-Mauszeiger.
- **Themen-Feiern beim Modus-Abschluss**, zusätzlich zum Konfetti:

  | Welt | Feier |
  |---|---|
  | 1 | Interferenzringe |
  | 2 | tickende Uhren |
  | 3 | Blitze |
  | 4 | Geburtstagskuchen |
  | 5 | Schallwellenringe |
  | 6 | Kamerablitz |
  | 7 | Sternexplosion |
  | 8 | Wirbel |
  | 9 | Planetenbahn |
- **Abschluss-Urkunde:** Sind alle 9 Welten geschafft, erscheint die Urkunde "Schularbeit-bereit". Sie zeichnet sich Strich für Strich, dazu Feuerwerk und eine eigene Fanfare.

---

## 4. Mehr Sound (über 1.9 hinaus)
- **Volle Abdeckung:** Jede Interaktion aus der Matrix in Phase 0 hat einen Klang. Lücken werden geschlossen.
- **Harmonisch zur Musik:**
  - Tonale Klänge (richtig, Sterne, Serien, Fanfaren, Jingles) werden auf die Tonart des aktuellen Welt-Themas quantisiert und im Takt leicht eingepasst (höchstens 60 ms Verzögerung).
  - Nichts beißt sich mit der Musik.
- **Welt-Signatur:** ein kurzer Jingle beim Öffnen einer Welt, aus dem Motiv ihres Musikthemas.
- **Variationen:** Häufige Klänge bekommen mindestens 3 Varianten.
- **Stereo:** Das Panorama folgt der Bildschirmposition des auslösenden Elements.
- **Eigene Klangwelt** für Fehlerheft, Formelheft, Musik-Box und Urkunde.
- **Physik zum Hören:** Die bestehenden Welt-Klänge auf Korrektheit prüfen. Wo ein Klang eine Größe abbildet, müssen Zeitpunkte, Raten und Frequenzverhältnisse stimmen.

---

## 5. Feinschliff

### Einheitlichkeit
- Welt 3 bis 9 an die Referenz Welt 1/2 angleichen: Komponenten, Abstände, Schriftgrößen-Skala, Kartenstile, Knopfvarianten.
- Gleiche Dinge sehen überall gleich aus und klingen überall gleich.

### Text
- Tippfehler, Ton und österreichisches Deutsch prüfen, Sprachregeln aus der README einhalten.
- Zeilenlänge am Desktop höchstens etwa 70 Zeichen.
- `hyphens: auto` mit `lang="de"` für schmale Spalten.

### Zustände
- **Erster Start:** kurzes Onboarding mit 3 Zetteln (Weltkarte, Formelheft, Fehlerheft und Frag Claude), dann die Frage nach Ton und Musik.
- **Leer** (z. B. leeres Fehlerheft), **Laden**, **offline** und **Fehler** bekommen ordentliche Darstellungen mit Kritzel.
- **Ende:** die Urkunde.

### Zugänglichkeit
- Sichtbarer Fokus, sinnvolle Tab-Reihenfolge, Escape schließt Dialoge.
- aria-labels überall.
- Kontrast mindestens WCAG AA, hell und dunkel.

### PWA
- Maskable Icon, theme-color passend zu hell und dunkel.
- Splash-Look, Offline-Hinweis.

### Performance
- Fonts per preload laden, kein Layout-Shift beim Laden.
- Ruhiger Start ohne Flackern.

### Code
- Tote Pfade, Debug-Logs und doppelte Hilfsfunktionen raus.
- README auf 2.0 aktualisieren: neue APIs, Musik, Motion-Tokens.

---

## 6. Abnahmekriterien für 2.0
1. `node --test` grün, `scripts/ui-check.cjs` grün. Neue Tests für Musik-Scheduler, Ducking, Tonart-Quantisierung und die Motion-Tokens.
2. Die Abdeckungsmatrix zeigt 0 Interaktionen ohne Klang und 0 Interaktionen ohne visuelles Feedback.
3. In allen Modi bei 360×780 und 1440×900, hell und dunkel:
   - keine Konsolenfehler
   - keine Überbreite
   - keine abgeschnittenen Formeln
   - Tap-Ziele ≥ 44 px
   - Sprechblasen in allen Varianten sauber
4. Performance bei 360×780 mit 4× CPU-Throttle (Playwright/CDP):
   - Während Effekten und laufender Musik keine Long Tasks über 50 ms.
   - Konfetti und Feiern mindestens 50 fps.
   - Nach 20-mal Modus rein und raus laufen keine rAF-Schleifen, Audio-Nodes oder Timer mehr.
5. Musik:
   - 60 s pro Thema sind sauber gerendert, mit Peak < −1 dBFS.
   - Keine identischen Abschnitte über 16 Takte.
   - Ducking, Prüfungsruhe, Pausieren im Hintergrund und Crossfade funktionieren nachweislich.
6. Inhalt:
   - Die Physik-Regression in allen Welten ist bestanden.
   - Alle inhaltlichen Änderungen gegenüber 6470599 stehen begründet im Changelog.
7. Fx-Stufe "aus" und prefers-reduced-motion: Das Spiel ist vollständig bedienbar und ohne Bewegungseffekte.
8. Pixel-Game:
   - Jede Figur hat alle Pflicht-Animationen, sichtbar in `#sprites`.
   - Sprites sind bei 360 und 1440 px und bei DPR 1 bis 3 scharf, ohne Unschärfe und ohne Subpixel-Zittern.
   - Titelbildschirm, Übergänge, Item-Fund, Erfolge, Level-Clear und Boss-Inszenierung funktionieren.
   - Ein Tipp zeigt den Schreibmaschinentext sofort komplett.
9. Performance mit allem gleichzeitig (Ambient-Partikel, Musik, Konfetti) bei 360×780 und 4× CPU-Throttle:
   - mindestens 50 fps
   - keine Long Tasks über 50 ms

## 7. Bericht an mich
- Version und Merge-Commit auf main.
- Pro Bereich (Musik, Pixel-Animationen, Sound, Erfolge, Feinschliff, Inhaltskorrekturen) in wenigen Sätzen, was neu ist.
- Messwerte zu den Abnahmekriterien.
- Was offen bleibt und warum.
- Wie ich die Musik abnehme: Link zur Musik-Box und was ich dort einstellen kann.
