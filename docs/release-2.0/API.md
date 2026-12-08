# Kern-API 2.0 (Vertrag zwischen Lead und Agenten)

Alles global (klassische Skripte, kein Modul-System). Ladereihenfolge in `index.html`:
`merge → core → sync → sprites → ui → fx → motion → fehlerheft → screens → wN/* → music → erfolge → title → sprites/*.js → main`.
Stufen: `Fx.level()` = `'voll' | 'dezent' | 'aus'` (auto: `prefers-reduced-motion` → dezent). `<html data-fx="…">` spiegelt sie für CSS.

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
- Nicht-Figuren (Icons, Knoten-Loops, Orden): gleiches Format, Name frei (`SpriteAnim.define('iW2', () => ({ loop: {...} }))`).
- Neue statische Sprites: `Object.assign(SPR, { name: [...] })` in derselben Datei.

### Abspielen
- `Sprites.img(name, scale, opts)` wie bisher. Figuren mit `idle` atmen von selbst (reines CSS, kein JS). `<img>` trägt `data-spr`, Figuren zusätzlich `data-fig`.
- `Anim.play(el, 'prof.jump', { onEnd }) → stop()` – `el` ist so ein `<img>` (auch mit Palette, `data-over`). Fehlt die Animation, passiert nichts.
- `Anim.has('w7resi.wave')`, `Anim.stop(el)` (zurück zu idle), `Anim.list()` (alle Definitionen).
- SVG-Szenen: `Sprites.svgAnim(name, anim, x, y, scale, over?)` → `<svg>`-Schnipsel mit laufender Frame-Animation.
- Antippen von Figuren: zufällige Animation + kurzer Spruch kommt zentral (`Figures.poke`). Eigene Sprüche: `Figures.lines['w7resi'] = ['…', …]`.

## 4. Partikel (Canvas-Ebene `#px-layer`, ohne Zeiger, ohne Glättung)
- `Particles.burst(x, y, type, n, opts)` – x, y in **Viewport-Pixeln** (`getBoundingClientRect`). Typen: `dust, spark, ink, stars, smoke, confetti, chain`.
- `Particles.at(el, type, n)` – Mitte eines Elements.
- `Particles.define(type, { spawn(p, opts), step(p, dt) → bool lebt, draw(ctx, p, k) })` – eigene Typen (Welt-Ambient, Feiern). Zeichnen nur ganzzahlig (`Math.round`), Farben aus der Weltpalette.
- `Particles.ambient(type | null, { rate })` – Ambient der Welt; ruhiger auf Lesebildschirmen (`Particles.calm(true)`).
- Stufen: dezent = halbe Menge, aus = keine Partikel.

## 5. Übergänge
`Transition.run(kind, fn, { x, y })` – `kind` ∈ `iris, mosaic, checker, wipe, fade`; `fn` läuft bei voller Deckung; gesamt ≤ 350 ms; dezent → fade, aus → sofort.
Router macht es automatisch: Karte → Welt = iris (auf die Spielfigur), Welt → Modus = mosaic, zurück = checker.

## 6. Fx (Erweiterung)
`Fx.shake(px = 2, ms = 150)` (nur voll) · `Fx.hitStop(ms = 60) → Promise` (nur voll; friert Sprites und Partikel ein, nie Eingaben) ·
`Fx.countUp(el, from, to, { ms, fmt })` (Zahlen zählen mit Tick hoch) · `Fx.celebrate(worldId, x, y)` (Themen-Feier, je Welt registriert über `Fx.celebrations.wN = (x, y) => …`).
Bestehend: `Fx.check, Fx.miss, Fx.streak, Fx.splat, Fx.flyStar, Fx.confetti, Fx.writeIn, Fx.graphite, Fx.run, Fx.level/full/on`.
Regel: Deko verfälscht nie Simulationswerte (eigene Ebene, nur Lesen aus dem Sim-Zustand).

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

## 9. Musik
`Music.start() · Music.setEnabled(on) · Music.setVolume(v) · Music.theme(id) · Music.mood('calm'|'normal'|'lively'|'exam') · Music.reward()`
`Music.key() → { tonic, scale, bpm }` · `Music.qn(midi)` · `Music.alignDelay(max)` · `Music.signature(wid)`.
Moduskarte darf `music: 'calm' | 'lively'` tragen (sonst: comic/spick ruhig, boss Prüfungsruhe, Rest normal).

## 10. Ereignisse (document)
`kk-answer {ok, container, el, streak}` · `kk-mode-done {world, mode, stars, firstTime, grade, mistakes, bestStreak, ms}` ·
`kk-world-done {world}` · `kk-fehler {count}` · `kk-sound` · `kk-music` · `kk-erfolg {id}`.

## 11. Erfolge
`Erfolge.LIST`, `Erfolge.has(id)`, `Erfolge.unlock(id)`. Speicher `Store.data.erfolge = { id: t }`, Sync monoton (Vereinigung, kleinster Zeitstempel).
Freischalten: Toast mit Orden-Icon und `erfolg`-Klang, nie während einer Prüfung (wird bis zum Ende aufgehoben). Seite `#erfolge` (von der Karte verlinkt).
Icons: `SPR['e_' + id]`, 16×16, Gruppe `orden`. Noch nicht erreichte Erfolge zeigen `orLocked` mit Titel, Bedingung bleibt lesbar.

| id | Titel | Bedingung |
|---|---|---|
| `ersterModus` | Erster Schritt | ersten Modus abgeschlossen |
| `ersteWelt` | Weltenbummler | erste Welt vollständig (alle Modi mit Sternen + Boss) |
| `alleWelten` | Kosmos-Kenner | alle 9 Welten vollständig |
| `serie10` | Lauf | 10 richtige Antworten in Folge |
| `serie25` | Unaufhaltsam | 25 richtige Antworten in Folge |
| `fehlerfrei` | Sauber gearbeitet | einen Modus ohne Fehler abgeschlossen |
| `sehrGut` | Sehr gut | eine Schularbeit (Boss) mit Note 1 |
| `auszeichnung` | Mit ausgezeichnetem Erfolg | alle 9 Schularbeiten mit Note 1 |
| `zweiterAnlauf` | Zweiter Anlauf | eine Schularbeit bestanden, die vorher „Nicht genügend“ war |
| `aufgeraeumt` | Aufgeräumt | 5 Einträge im Fehlerheft erledigt |
| `sternsammler` | Sternsammler | die Hälfte aller Sterne |
| `sternenhimmel` | Sternenhimmel | alle Sterne |
| `leseratte` | Leseratte | alle Comics fertig gelesen |
| `spickzettel` | Spickzettel-Sammlung | alle Spickzettel freigeschaltet |
| `kitzlig` | Kitzlig | Prof. Gamma 10-mal angetippt |
| `nachtschicht` | Nachtschicht | nach 22 Uhr einen Modus abgeschlossen |
| `ohrwurm` | Ohrwurm | 10 Minuten mit Musik gespielt |

## 12. Fehlerheft: Textkorrekturen
Das Heft speichert Kopien der Aufgaben. Wer einen Aufgabentext korrigiert, meldet die Korrektur in seiner Welt-Datei an:
`Fehlerheft.correct('wN', [['alter Wortlaut', 'neuer Wortlaut'], …])` – wirkt beim Anzeigen und Wiederholen auf alle Textfelder
gespeicherter Einträge dieser Welt (auch Optionen, Warum-Texte, Schritte). ID und Speicher bleiben unverändert. Zahlen-Antworten
(`answer`) werden nicht umgeschrieben; ändert sich eine, meldet die Welt das dem Lead.
