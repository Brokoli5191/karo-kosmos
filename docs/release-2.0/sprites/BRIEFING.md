# Briefing Pixel-Art-Agenten (Release 2.0)

Pflichtlektüre in dieser Reihenfolge: `docs/release-2.0/AUFTRAG.md` (vor allem Abschnitt 3), `docs/release-2.0/AGENTS.md`,
`docs/release-2.0/API.md` (Abschnitt 3), `README.md`, `public/js/sprites.js` (PAL, SPR, FIG_MOODS, Pix, SpriteAnim, Sprites.strip).

## Deine Datei
Nur `public/js/sprites/<gruppe>.js` (Platzhalter existiert, wird schon geladen) und dein Bericht `docs/release-2.0/sprites/<gruppe>.md`.
Alles andere ist tabu. Fehlt dir etwas im Kern (Farbe, Werkzeug, Galerie-Funktion): als **Anforderung an den Lead** in den Bericht.

## Format (verbindlich)
```js
'use strict';
/* Frame-Animationen: <Gruppe>. … */
SpriteAnim.define('prof', () => {
  const B = Pix.rows('prof');                 // Basis-Sprite, erst hier lesen (Funktion läuft lazy)
  const blink = Pix.rows('prof_blink');
  return {
    idle:  { fps: 4,  loop: true, frames: [B, Pix.shift(B, 0, 1), …] },
    jump:  { fps: 10, frames: [ … ], motion: 'jump', land: 5 },
    …
  };
});
```
- Ein Frame = Array von Zeilen-Strings. Buchstabe = Farbe aus `PAL` (sprites.js Zeile 6), `.` = durchsichtig.
- **Keine neuen Farb-Buchstaben.** `PAL` hat 31 Farben; wenn dir eine fehlt: Anforderung an den Lead, bis dahin nächstliegende Farbe.
- **Jeder Frame hat exakt die Größe des Basis-Sprites** (`SPR[name]`). Ohne Basis-Sprite: alle Frames einer Animation gleich groß wie der erste.
- Figuren mit automatischer Kontur (`OUTLINE` in sprites.js: prof, einstein, karo, michelson, morley, w5sani, w7resi, w8foucault, w9*):
  **keine eigene Außenkontur zeichnen**, die kommt beim Rendern dazu.
- `fps`: 8–12, `idle*` 3–6. `loop: true` nur bei `idle*`, `talk`, `walk*` (Nicht-Figuren: `loop` frei).
- Wege macht CSS, nicht die Frames: `motion: 'jump' | 'hop' | 'trip' | 'bob'` (ganze Sprite-Pixel, siehe `base.css` `kk-jump` …).
  Bei `motion: 'jump'` gehört `land` (Frame-Index der Landung, dort kommt das Staubwölkchen) dazu.
  In den Frames selbst: **Squash & Stretch** (Ausholen geduckt, in der Luft gestreckt, Landung gestaucht, dann zurück).
- Werkzeuge: `Pix.rows, Pix.set(rows, [[x, y, 'c'], …]), Pix.shift(rows, dx, dy), Pix.flipX, Pix.swap(rows, {a:'b'}), Pix.paste(rows, part, x, y), Pix.blank(w, h), Pix.size`.
  Bewährt: Frames aus dem Basis-Sprite ableiten (Augen, Mund, Arme, Haare per `Pix.set`/`Pix.paste` ändern), ganze Posen bei Bedarf als Zeilen-Strings ausschreiben.
- Neue statische Sprites (Nicht-Figuren): `Object.assign(SPR, { name: [...] })` oben in deiner Datei. Präfix deiner Gruppe verwenden, keine bestehenden Namen überschreiben (Ausnahme: `karo`, siehe dort).

## Wofür die Animationen gebraucht werden (damit sie passen)
| Animation | Einsatz | Hinweise |
|---|---|---|
| `idle` | läuft immer (Sprechblasen-Avatar Skala 3–4, Comic-Szenen Skala 3) | **2–4 Frames** (Auftrag; Haltezeit über fps, nicht über Wiederholung), ruhig: Atmen 1 px, Haare/Mantel 1 px nachschwingen. Darf nie nerven. |
| `blink` | zufällig alle 3–6 s, danach zurück zu idle | 2–3 Frames (halb, zu, halb). Gleiche Pose wie idle-Frame 0. |
| `talk` | läuft, solange die Schreibmaschine tippt | 2–4 Mundstellungen, Kopf darf 1 px nicken. Augen wie idle. |
| `jump` | Freude: richtige Serie, Feiern | Ausholen (gestaucht) → gestreckt → Landung (gestaucht) → Normal, `motion: 'jump'`, `land`. 6–8 Frames. |
| `ponder` | Warten auf Eingabe, Hinweis | Hand ans Kinn, Blick nach oben, 4–6 Frames. Keine Symbole (Fragezeichen o. Ä.), die Frame-Größe bleibt die der Figur. |
| `amazed` | überraschendes Ergebnis | Augen groß, Mund „O“, Haare stehen 1–2 px auf, 4–5 Frames. |
| `trip` | falsche Antwort | **freundlich**: Stolpern, Arme rudern, wieder fangen, Grinsen. Kein Hinfallen mit Schaden, keine Sterne/Blut. `motion: 'trip'`. 6–8 Frames. |
| `wave` | Begrüßung (Intro, Titel) | Arm hoch, 2–3× winken, 4–6 Frames. |
| `walk` | Comic-Auftritt, Karte | 4–8 Frames, Schleife, Gehen auf der Stelle (Weg macht CSS). Beine und Arme gegengleich, Körper 1 px auf/ab. |

Zusätzliche Animationen sind willkommen, wenn sie einen Einsatz haben (`cheer` für Feiern, `sad` für „Nicht genügend → Nochmal!“, `point` zum Zeigen). Im Bericht nennen.
Die Mienen-Sprites (`prof_blink`, `prof_happy`, `prof_ponder`, `prof_amazed`, `prof_thumbs`; gleich für `einstein_*`) existieren schon. Augen- und Mundpositionen **gleich lassen**, sonst springt das Gesicht, wenn die App zwischen Miene und Animation wechselt.

## Qualität
- Silhouette bleibt bei Skala 2 erkennbar. Kein Pixelrauschen, keine Einzelpixel-Wackler ohne Grund, keine verwaisten Pixel.
- Bewegung mit Gewicht: Ausholen, Überschwingen, Nachschwingen (Haare, Mantel, Bart 1 Frame verzögert).
- Einheitlicher Stil mit dem Bestand (dunkle Kontur automatisch, kräftige Flächen, 1–2 Schattentöne).
- Timing über Frame-Wiederholung ist erlaubt (gleicher Frame zweimal = länger halten).

## Prüfen (Pflicht vor dem Commit)
1. `node scripts/sprite-check.cjs --fig <name>` für jede deiner Figuren/Namen: keine Fehler, keine fehlenden Pflicht-Animationen.
2. Sichtprüfung im Browser: Server im Worktree `python3 -m http.server <dein-port> --directory public`, Seite `http://localhost:<port>/#sprites`.
   Dort laufen alle Animationen in Schleife, mit Weg; Skala 2/3/4/6 umschaltbar. Vorher Erststart überspringen (AGENTS.md).
   Screenshots mit Playwright nach `/tmp/pixel-<gruppe>/` (deviceScaleFactor 1, Skala 6), **ansehen** (Read auf die PNG), nachbessern.
   Einzelne Frames kannst du auch als Kontaktbogen rendern: `Sprites.strip(fig, anim)` liefert `{ url, w, h, n }` (Filmstreifen als data-URL).
3. `node --test` grün.
4. Commit im Worktree (nur deine Datei und dein Bericht), Message z. B. `Add prof frame animations`.

## Bericht `docs/release-2.0/sprites/<gruppe>.md`
Tabelle je Animation: Name · Frames · fps · motion/land · Beschreibung in einem Satz · Screenshot-Pfad.
Dazu: Prüfausgabe von `sprite-check`, offene Punkte, Anforderungen an den Lead.
Antwort an den Lead ≤ 300 Wörter: Zahlen, Branch, Commit, Anforderungen.
