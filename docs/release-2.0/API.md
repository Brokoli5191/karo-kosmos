# Kern-API 2.0 (Vertrag zwischen Lead und Agenten)

**Eingefroren** zu Beginn von Phase 4. Ab hier ändert der Lead die API nur noch additiv; braucht eine Welt mehr, meldet sie es als Anforderung (Format: Befund/Änderung · Ort · Beleg · Status).

Alles global (klassische Skripte, kein Modul-System). Ladereihenfolge in `index.html`:
`merge → core → sync → sprites → ui → fx → motion → fehlerheft → screens → wN/* → music → sprites/*.js → erfolge → title → urkunde → main`.
Stufen: `Fx.level()` = `'voll' | 'dezent' | 'aus'` (auto: `prefers-reduced-motion` → aus, also ohne Bewegungseffekte; „dezent“ nur auf Wunsch). `<html data-fx="…">` spiegelt sie für CSS.
`Fx.pulse(el, cls, ms)` setzt eine Animationsklasse ohne erzwungenes Layout (kein `void offsetWidth`); läuft sie noch, startet sie zwei Frames später neu. Eigene Neustarts bitte genauso bauen.

## 1. Motion-Tokens
CSS (`base.css`, `:root`): `--dur-xs 90ms · --dur-s 160ms · --dur-m 260ms · --dur-l 400ms · --dur-xl 600ms`,
`--ease-out · --ease-in · --ease-spring · --ease-paper`, `--spr-fps 10`.
JS: `Motion.T = { xs: 90, s: 160, m: 260, l: 400, xl: 600 }` (gleich wie CSS, per Test geprüft), `Motion.dur(token)` → ms (0 bei „aus“).
Regeln: UI-Bewegung weich (60 fps, nur `transform`/`opacity`, ≤ 600 ms). Sprites ruckeln absichtlich: Frames über `steps()`, 8–12 fps, Wege in ganzen Sprite-Pixeln.

## 2. Ticker (ein rAF für alles)
`Ticker.add(fn) → remove()` · `fn(dt /* s, ≤ 0,05 */, now /* ms */)`; `return false` meldet sich ab.
Läuft nur, solange jemand angemeldet ist und der Tab sichtbar ist. Keine eigenen rAF-Schleifen für Deko bauen.

## 3. Sprites und Frame-Animationen
### Daten (Pixel-Art-Agenten, Datei `public/js/sprites/<gruppe>.js`)
```js
SpriteAnim.define('prof', () => ({          // Funktion: wird erst beim ersten Gebrauch ausgewertet (Basis-Sprites sind dann geladen)
  idle:   { fps: 4,  loop: true,  frames: [F0, F1, F2] },
  talk:   { fps: 10, loop: true,  frames: [...] },
  jump:   { fps: 10, frames: [...], motion: 'jump', land: 5 },  // land: Frame-Index der Landung (Staubwölkchen)
  trip:   { fps: 10, frames: [...], motion: 'trip' },
  ...
}));
```
- Ein Frame = Array von Zeilen-Strings wie in `SPR` (Buchstabe = Farbe aus `PAL`, `.` = durchsichtig).
- **Alle Frames einer Figur haben exakt die Größe des Basis-Sprites** (`SPR.prof` = 18×22). Größer gezeichnete Bewegung (Sprung) macht `motion`.
- Pflicht-Animationen je Figur: `idle, blink, talk, jump, ponder, amazed, trip, wave, walk` (Spielfigur `karo` zusätzlich `walkN, walkS, walkE`; Westen = gespiegelt).
- `fps` 8–12 (Ausnahme `idle` 3–6). `loop: true` nur bei idle, talk, walk*.
- `motion` (CSS, in ganzen Sprite-Pixeln): `'jump'` (Sprung mit Landung), `'hop'` (kleiner Hüpfer), `'trip'` (Stolpern seitlich), `'bob'` (1 px auf/ab).
- Paletten-Varianten (Zweistein = Prof mit `{ h: '#ffd43b', H: '#dfa000' }`) brauchen keine eigenen Frames.
- Werkzeuge zum Ableiten von Frames aus dem Basis-Sprite: `Pix.rows(name)`, `Pix.set(rows, [[x, y, 'c'], …])`, `Pix.shift(rows, dx, dy)`, `Pix.flipX(rows)`, `Pix.swap(rows, {a: 'b'})`, `Pix.blank(w, h)`, `Pix.paste(rows, part, x, y)`, `Pix.size(rows) → [w, h]`.
- Sprung: Hocke nur in den ersten `lift` Frames (Standard 1), danach Luft-Frames bis `land`. Optional `lift: n` in der Definition.
- Nachtpapier: Der Renderer zeichnet dunkle Randpixel und die Auto-Kontur automatisch hell (`Sprites.DARK_EDGE`). Keine eigenen Nacht-Varianten zeichnen.
- Nicht-Figuren (Icons, Knoten-Loops, Orden): gleiches Format, Name frei (`SpriteAnim.define('iW2', () => ({ loop: {...} }))`).
- Neue statische Sprites: `Object.assign(SPR, { name: [...] })` in derselben Datei.

### Abspielen
- `Sprites.img(name, scale, opts)` wie bisher. Figuren mit `idle` atmen von selbst (reines CSS, kein JS). `<img>` trägt `data-spr`, Figuren zusätzlich `data-fig`.
- `Anim.play(el, 'prof.jump', { onEnd }) → stop()` – `el` ist so ein `<img>` (auch mit Palette, `data-over`). Fehlt die Animation, passiert nichts. Neustart ohne Reflow: `Anim` wechselt zwischen `kk-frames` und dem gleichen `kk-frames-r` (ebenso `kk-jump/-r` usw.); eigene Inline-Animationen auf Sprites nicht mit `void el.offsetWidth` neu starten.
- `Anim.has('w7resi.wave')`, `Anim.stop(el)` (zurück zu idle), `Anim.list()` (alle Definitionen).
- SVG-Szenen: `Sprites.svgAnim(name, anim, x, y, scale, over?)` → `<svg>`-Schnipsel mit laufender Frame-Animation.
- Antippen von Figuren: zufällige Animation + kurzer Spruch kommt zentral (`Figures.poke`). Eigene Sprüche: `Figures.lines['w7resi'] = ['…', …]`.
- Mienen: `Figures.set(img, 'happy'|'ponder'|'amazed'|'thumbs', ms)`, `Figures.react(mood)` (alle sichtbaren), `Figures.cheer()`. Figuren ohne Mienen-Sprites spielen die passende Animation (`Figures.MOOD_ANIM`). Antworten (`kk-answer`) reagieren zentral, nichts selbst nachbauen.
- Themenwechsel tauscht Bildquellen an Ort und Stelle (`Sprites.retheme`); Welt-Code muss nichts neu zeichnen, außer er malt Sprites selbst auf ein Canvas (dann beim nächsten Frame neu über `Sprites.canvas`).

## 4. Partikel (Canvas-Ebene `#px-layer`, ohne Zeiger, ohne Glättung)
- `Particles.burst(x, y, type, n, opts)` – x, y in **Viewport-Pixeln** (`getBoundingClientRect`). Typen: `dust, spark, ink, stars, smoke, confetti, chain`.
- `Particles.at(el, type, n)` – Mitte eines Elements.
- `Particles.define(type, { spawn(p, opts), step(p, dt) → bool lebt, draw(ctx, p, k) })` – eigene Typen (Welt-Ambient, Feiern). Zeichnen nur ganzzahlig (`Math.round`), Farben aus der Weltpalette.
- `Particles.ambient(type | null, { rate })` – Ambient der Welt; ruhiger auf Lesebildschirmen (`Particles.calm(true)`).
- **Welt-Ambient anmelden, nicht selbst schalten:** `Particles.worlds.wN = { type, rate }` (in `wN.js`, Typ vorher per `define` registrieren). Der Kern startet ihn nach jedem Bildschirm der Welt, ruhig auf Welt-Übersicht/Comic/Spickzettel, aus in der Schularbeit, und `Router` beendet ihn beim Verlassen. Ein Modus darf ihn mit `Particles.ambient(null)` für sich abschalten.
- Stufen: dezent = halbe Menge, aus = keine Partikel.
- Die Ebene rechnet in CSS-Pixeln (1 Canvas-Pixel = 1 CSS-Pixel, `pixelated`), 1 Sprite-Pixel = `Particles.U` = 2 CSS-Pixel. Frames werden beim Laden vorgewärmt.

## 5. Übergänge
`Transition.run(kind, fn, { x, y })` – `kind` ∈ `iris, mosaic, checker, wipe, fade`; `fn` läuft bei voller Deckung; gesamt ≤ 350 ms; dezent → fade, aus → sofort.
Router macht es automatisch: Karte → Welt = iris (auf die Spielfigur), Welt → Modus = mosaic, zurück = checker.

## 6. Fx (Erweiterung)
`Fx.shake(px = 2, ms = 150)` (nur voll) · `Fx.hitStop(ms = 60) → Promise` (nur voll; friert Sprites und Partikel ein, nie Eingaben) ·
`Fx.countUp(el, from, to, { ms, fmt })` (Zahlen zählen mit Tick hoch) · `Fx.celebrate(worldId, x, y)` (Themen-Feier, je Welt registriert über `Fx.celebrations.wN = (x, y) => …`).
Bestehend: `Fx.check, Fx.miss, Fx.streak, Fx.splat, Fx.flyStar, Fx.confetti, Fx.writeIn, Fx.graphite, Fx.run, Fx.level/full/on`.
Regel: Deko verfälscht nie Simulationswerte (eigene Ebene, nur Lesen aus dem Sim-Zustand).

### 6a. CSS-Bausteine (ui.css)
- `.kk-draw` auf SVG-Strichen mit `pathLength="1"`: Linie zeichnet sich (`--d` = Verzögerung). `.kk-fill`: Füllung folgt dem Umriss. `.kk-pop`: Blase/Zettel poppt mit Feder auf (`--pop-origin`, Standard `15% 100%` = Zipfel unten links). Stufen sind eingebaut (dezent: nur Einblenden, aus: sofort).
- Regler federn automatisch: jeder `input[type=range]` bekommt beim Anfassen `--th: 1.2` (Griff wächst) und federt beim Loslassen zurück. Nichts zu tun; eigene Griff-Transforms nicht überschreiben.
- Regler ticken beim Ziehen (20 Rasterstufen), mit der Tastatur bei jedem Schritt (sonst bliebe ein feiner Regler stumm). Ein Regler, dessen Simulation selbst einen Messklang spielt, setzt `input.dataset.tick = 'off'` (z. B. Lichtuhr), damit sich die Ticks nicht überlagern.

## 7. Sprechblasen (Schreibmaschine)
`profSays(html, { scale, who, sprite, over, side, type = true, onNext })` – tippt mit 50 Zeichen/s (dezent 100, „aus“ oder Einstellung „Text sofort“: sofort).
Ein Tipp auf Blase oder Figur zeigt alles. Mund-Animation (`talk`) und Blips laufen mit, Tonhöhe je Figur (`Typewriter.voice[fig]`).
Eigene Blasen in Welten: `Typewriter.run(bubbleEl, { fig: imgEl })`.

## 8. Ton
`Sound.play(name, { pitch, pan, vol, when, el, force })` – `el`: Panorama folgt der Bildschirmposition.
`Sound.register(name, fn, { cls, vary, hold, tonal, variants })`:
- `tonal: true` → im Klang `K.note(midi)` statt `440·2^…`: Noten werden auf die Tonart des laufenden Welt-Themas gelegt (Eingabe in C-Dur gedacht) und auf das nächste Sechzehntel geschoben (≤ 60 ms).
- `variants: 3` → `o.variant` ∈ 0…2, nie zweimal dieselbe hintereinander.
Klassen: `ui` (≤ 120 ms), `fb` (≤ 400 ms), `fan` (≤ 1,5 s), `phys` (exakt, keine Variation), Feedback und Fanfaren ducken die Musik.
Regel für Klänge in Simulationen: Die Klasse beschreibt das Timing, nicht den Erkenntniswert. Jeder Klang, den ein Ereignis der Simulation auslöst
(Ankunft eines Lichtsignals, Uhrtick, Pixel entsteht, Temperaturschwelle), ist `phys` – auch ein reiner Stimmungsklang, weil Drossel, Variation und
Quantisierung ihn gegen das Bild verschieben würden. Ob ein Klang misst (Takt = Periode, Tonhöhe = Frequenz) oder nur begleitet, steht als
Beschriftung im Modus („Klang = Messung“ / „Klang = Stimmung“), nicht in der Klasse. Lautstärke regelt `vol` beim Abspielen.
Rauschen in einem `phys`-Klang ist keine Variation im Sinne der Regel (Tonhöhe und Zeitpunkt bleiben fest).
`Sound.hold(name, o)`: Dauerklang; endet beim Bildschirmwechsel und Stummschalten, pausiert bei App-Wechsel mit dem Kontext und läuft danach weiter (nicht neu anmelden).

## 9. Musik
`Music.start() · Music.setEnabled(on) · Music.setVolume(v) · Music.theme(id) · Music.mood('calm'|'normal'|'lively'|'exam') · Music.reward()`
`Music.key() → { tonic, scale, bpm, mode, name, theme, title }` · `Music.qn(midi)` · `Music.alignDelay(t0, max = .06)` · `Music.signature(wid)` · `Music.stop()` · `Music.score(themeId, seed, bars)` · Getter `Music.playing`, `Music.enabled`, `Music.current`.
Der Kern setzt Thema und Stimmung je Bildschirm selbst (Router-Hook), spielt die Welt-Signatur beim Betreten einer Welt und die Belohnung nach jedem geschafften Modus. Welten rufen `Music` nicht direkt auf.
Moduskarte darf `music: 'calm' | 'normal' | 'lively'` tragen (sonst: comic/spick ruhig, boss Prüfungsruhe, Titel mit Labor/Simulator/Werkstatt lebendig, Rest normal).

## 10. Ereignisse (document)
`kk-answer {ok, container, el, streak}` · `kk-mode-done {world, mode, stars, firstTime, grade, mistakes, bestStreak, ms}` ·
`kk-world-done {world}` · `kk-fehler {count}` · `kk-fehler-weg {id}` · `kk-sound` · `kk-music` · `kk-erfolg {id, silent}`.

## 10a. Abschluss eines Modus
`ctx.finish(stars, msg)` wie bisher (ruft `finishMode`). Der Kern inszeniert: Sterne fliegen ein, neue Formeln kommen als Item-Get (Schriftrolle),
Welt neu geschafft = Fanfare + `Fx.celebrate(wN)` + Musik-Belohnung. Schularbeit: Trommelwirbel, Punkte zählen hoch, Note als Pixel-Stempel.
Dafür muss die Boss-Meldung das Format `… X von N Punkten (Note (n)) …` behalten (alle Welten tun das). Meldung und Knöpfe sind sofort da.
Welten bauen keinen eigenen Abschluss-Dialog und kein eigenes Konfetti.
Oben steht ein Banner je Ausgang (`Modus geschafft!`, `Welt geschafft!`, `Schularbeit geschafft!`, bei Note 5 `Abgegeben`), darunter Fehlversuche und
beste Serie (aus `kk-mode-done`; nur wenn eins davon ≠ 0, nicht bei der Schularbeit). Neue Formeln: Karo hält die Rolle hoch, nach 1,5 s fliegt sie
ins Formelheft oben rechts (`.fbook-top` pulsiert).
Die Themen-Feier (`Fx.celebrations.wN`) zündet der Kern bei **jedem** Abschluss mit Sternen (wenn der letzte Stern landet) und bei Welt geschafft;
Schularbeit: Note 1–2 Themen-Feier, Note 1 zusätzlich `Fx.fireworks()`, Note 5 Aufmunterung (Prof winkt) und Knopf „Nochmal!“.
Die Schularbeit bekommt oben automatisch das Versus-Intro (Prof gegen Spielfigur, `.boss-vs`); die Welt baut keins.
Kopfzeile am Handy (≤ 560 px): Knöpfe oben, Titel in eigener Zeile darunter (Silbentrennung, max. 2 Zeilen).

## 11. Erfolge
`Erfolge.LIST`, `Erfolge.has(id)`, `Erfolge.unlock(id)`. Speicher `Store.data.erfolge = { id: t }`, Sync monoton (Vereinigung, kleinster Zeitstempel).
Freischalten: Toast mit Orden-Icon und `erfolg`-Klang, nie während einer Prüfung (wird bis zum Ende aufgehoben). Seite `#erfolge` (von der Karte verlinkt).
Icons: `SPR['e_' + id]`, 16×16, Gruppe `orden`. Noch nicht erreichte Erfolge zeigen `orLocked` mit Titel, Bedingung bleibt lesbar.

| id | Titel | Bedingung |
|---|---|---|
| `ersterModus` | Erster Schritt | ersten Modus abgeschlossen |
| `ersteWelt` | Weltenbummler | erste Welt vollständig (alle Modi mit Sternen + Boss) |
| `weltSterne` | Volle Welt | alle Sterne einer Welt |
| `alleWelten` | Kosmos-Kenner | alle 9 Welten vollständig |
| `serie10` | Lauf | 10 richtige Antworten in Folge |
| `serie25` | Unaufhaltsam | 25 richtige Antworten in Folge |
| `fehlerfrei` | Sauber gearbeitet | einen Modus ohne Fehler abgeschlossen |
| `lichtgeschwindigkeit` | Lichtgeschwindigkeit | Labor/Übung < 2 min, ohne Fehler, 3 Sterne |
| `sehrGut` | Sehr gut | eine Schularbeit (Boss) mit Note 1 |
| `auszeichnung` | Mit ausgezeichnetem Erfolg | alle 9 Schularbeiten mit Note 1 |
| `zweiterAnlauf` | Zweiter Anlauf | eine Schularbeit bestanden, die vorher „Nicht genügend“ war |
| `aufgeraeumt` | Aufgeräumt | 5 Einträge im Fehlerheft erledigt |
| `heftSauber` | Heft sauber | Fehlerheft ganz geleert |
| `sternsammler` | Sternsammler | die Hälfte aller Sterne |
| `sternenhimmel` | Sternenhimmel | alle Sterne |
| `leseratte` | Leseratte | alle Comics fertig gelesen |
| `spickzettel` | Spickzettel-Sammlung | alle Spickzettel freigeschaltet |
| `formelsammler` | Formelsammler | jede Formel geübt (ihr Modus geschafft) |
| `kitzlig` | Kitzlig | Prof. Gamma 10-mal angetippt |
| `nachtschicht` | Nachtschicht | nach 22 Uhr einen Modus abgeschlossen |
| `ohrwurm` | Ohrwurm | 10 Minuten mit Musik gespielt |

## 12. Fehlerheft: Textkorrekturen
Das Heft speichert Kopien der Aufgaben. Wer einen Aufgabentext korrigiert, meldet die Korrektur in seiner Welt-Datei an:
`Fehlerheft.correct('wN', [['alter Wortlaut', 'neuer Wortlaut'], …])` – wirkt beim Anzeigen und Wiederholen auf alle Textfelder
gespeicherter Einträge dieser Welt (auch Optionen, Warum-Texte, Schritte). ID und Speicher bleiben unverändert. Zahlen-Antworten
(`answer`) werden nicht umgeschrieben; ändert sich eine, meldet die Welt das dem Lead.

## 13. Titel und Welt-Titelkarte
`Title.show(onDone)` – Titelbild einmal pro Sitzung (`sessionStorage 'kk.title'`), danach `onDone` sofort. Jeder Tipp oder jede Taste startet,
schaltet Ton und Musik frei (Gesten-Regel) und blendet aus; nichts blockiert länger als dieser eine Tipp. `main.js` ruft es vor der Ton-Frage.
Weltseite: Kommt man von der Karte, poppt das Weltmotiv auf und der Titel unterstreicht sich (`.wh-card`, `.wh-line`); bei Zurück oder
Direktaufruf steht alles sofort da. Welten bauen keinen eigenen Kopf.
Erster Start: `Onboard.show(onDone)` – drei Zettel (Weltkarte, Formelheft, Fehlerheft und Frag Claude), überspringbar, Escape schließt;
merkt sich `settings.onboarded` (pro Gerät). Reihenfolge in `main.js`: Titel → Zettel → Frage nach Ton und Musik.

## 14. Fortschritt, Schlösser, Urkunde
- `pxBar(wert, max, { label, from, segs })` → segmentierte Pixel-Leiste (`role=progressbar`); ist `from < wert`, füllen sich die neuen Segmente
  nacheinander mit `countTick`. `el.set(v, { tick, cur })` stellt nach. `qSteps` zeigt sie automatisch (ein Segment je Frage, gelöste gefüllt),
  die Weltseite zeigt die Sterne (neue seit dem letzten Besuch füllen sich). Welten bauen keine eigenen Balken.
- Gesperrte Moduskarte rüttelt beim Antippen (`lock.rattle`, `locked`); ist ein Modus seit dem letzten Besuch frei, schließt sich das Schloss
  einmal auf (`keyTurn`, `lock.open`, `unlock`). Nichts zu tun in den Welten (`requires` genügt).
- `Urkunde.show({ fresh })` – „Schularbeit-bereit“ nach allen 9 Welten; erscheint einmal auf der Karte, danach als Zettel „Meine Urkunde“.

## 15. Zustände, Zeiger, Klebezettel, Zeilenlänge
- Laden: `.px-planet` (reines CSS, auch `.px-planet.small` inline), steht vor dem ersten Bildschirm in `#app`.
- Offline: Zettel `#net-off` erscheint bei `offline` und verschwindet bei `online`; Fortschritt bleibt lokal und wird später abgeglichen.
- Zeiger (nur Maus/Trackpad): `cursor: var(--cursor-pointer, pointer)` für Antippbares, `--cursor-default` am `body`. Eigene CSS-Regeln
  schreiben `cursor: var(--cursor-pointer, pointer)` statt `cursor: pointer`.
- Klebezettel-Tooltip: `data-zettel="…"` an Knöpfen ohne sichtbare Beschriftung (statt `title`).
- Kästchen (`input[type=checkbox]`) sind überall gezeichnet; der Haken zieht sich beim Abhaken.
- Zeilenlänge: Lesetexte haben `max-width: var(--measure)` (28 em ≈ 68 Zeichen in Patrick Hand). Eigene lange Absätze ebenso begrenzen.

- Formeln: Inline-Formeln mit mehr als 22 Zeichen stehen in `.m-long` und brechen bei Platzmangel nach `=`, `≈` oder `⇒` auf oberster Ebene um (nicht in `{…}`, `(…)`, `[…]`); ein Satzzeichen direkt nach `$…$` bleibt im Rahmen. Seitlich scrollen nur noch einzelne Stücke, die allein zu breit sind (`scripts/layout-check.cjs` meldet das).
