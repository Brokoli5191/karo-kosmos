# Bericht Pixel-Art: Gruppe w10 (Release 2.1, Welt 10 „Generalprobe“)

Branch `art-w10`. Datei `public/js/sprites/w10.js` (13 statische Sprites, 2 Animationen), eingebunden mit einer Zeile in `public/index.html` (direkt nach `js/sprites/orden.js`).
Nur Farben aus `PAL`, harte Pixel, eigene `k`-Kontur wie bei iW1–iW9, Modus-Icons und Orden. Ausnahme: der Stempelabdruck hat nur Stempelfarbe (wie `orGrade*`). Keine Nacht-Varianten, das Nachtpapier macht der Renderer.

## Sprites
| Name | Größe | Inhalt |
|---|---|---|
| `iW10` | 14×14 | Gipfel mit roter Fahne (Knauf `y`), Schneekappe `w`/`W`, Fels `g`/`G`, kleiner Nebengipfel rechts, Almwiese `e`/`E` |
| `w10Room` | 28×20 | Prüfungsraum: Wand `p`, Boden `L`, grüne Tafel `E` mit Kreideschrift und Skizze, Kreideablage mit Kreide, Wanduhr, zwei Bankreihen mit Prüfungsbögen, Rahmen `k` |
| `w10Blitz` | 14×12 | Stoppuhr mit gelbem Blitz (Blitzrunde) |
| `w10Memory` | 14×12 | verdeckte Karte (blaues Karomuster), davor aufgedeckte Karte mit Δ |
| `w10Stimmts` | 14×12 | grüner Haken und rotes Kreuz |
| `w10Rechen` | 14×12 | Taschenrechner (Anzeige `t`, Tasten `w`, „=“-Tasten `o`) vor einem Rechenblatt |
| `w10Spick` | 14×12 | Stapel aus drei Zetteln (`c`, `t`, vorne gelb mit Zeilen wie `iSpick`) |
| `w10Seal` | 16×16 | Zeugnis-Stempel-Abdruck: Ring und Stern in `r`, rechts unten kräftiger (`R`), drei Fehlstellen, innen durchsichtig |
| `w10Stamp` | 12×14 | Stempel: Holzknauf, Griff, Metallplatte, rotes Gummi |
| `e_blitzmerker` | 16×16 | Plakette: oranger Blitz und weiße „10“ |
| `e_formelfuchs` | 16×16 | Plakette: Fuchskopf und π |
| `e_generalprobeSehrGut` | 16×16 | Plakette: Zeugnis mit roter 1 |
| `e_allesGruen` | 16×16 | Plakette: Ampel mit drei grünen Lichtern |

## Animationen
| Name | Frames | fps | Dauer | Beschreibung |
|---|---|---|---|---|
| `iW10.loop` | 4 verschiedene, je 2× gehalten (8) | 8 | 1 s | Fahne flattert ruhig: glatt, Falte läuft zur Spitze, Spitze hängt 1 px, fängt sich |
| `w10Room.loop` | 4 verschiedene, je 6× gehalten (24) | 8 | 3 s | Kreide schreibt die unterste Tafelzeile, der Minutenzeiger springt je eine Viertelrunde |

Beide `loop: true`, alle Frames in Basisgröße. Haltezeiten über Frame-Wiederholung (wie `iW3`), daher 28 Hinweise „gleich wie Frame“ in `sprite-check`. Das ist gewollt.

## Befunde und Änderungen
| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| Neue Gruppe w10 mit Knoten, Weltmotiv, 5 Modus-Icons, Stempel und 4 Orden angelegt | `public/js/sprites/w10.js:8` | `/tmp/art-w10/sheet-light.png`, `/tmp/art-w10/sheet-dark.png` (Skala 4, Bestand zum Vergleich, Animations-Frames) | behoben |
| `iW10.loop`: Fahne in 4 Zuständen | `public/js/sprites/w10.js:246` | `/tmp/art-w10/frames-iW10-light.png`; Karte mit Knoten: `/tmp/art-w10/map-light.png`, `/tmp/art-w10/map-dark.png` | behoben |
| `w10Room.loop`: Kreide und Uhrzeiger in 4 Zuständen | `public/js/sprites/w10.js:262` | `/tmp/art-w10/frames-w10Room-light.png`; Weltkopf (Motiv im Browser eingesetzt): `/tmp/art-w10/head-light-1280.png`, `/tmp/art-w10/head-dark-1280.png`, `/tmp/art-w10/head-light-390.png` | behoben |
| Einbindung: eine Zeile `<script src="js/sprites/w10.js" defer>` nach orden.js | `public/index.html:220` | `git diff` | behoben |
| `scripts/sprite-check.cjs` liest alle `sprites/*.js`, es sind keine Gruppen fest verdrahtet, daher keine Änderung | `scripts/sprite-check.cjs:23` | Ausgabe: `iW10 1 Anim. · vollständig`, `w10Room 1 Anim. · vollständig`, `164 Animationen, 988 Frames.`, `ok` | bestätigt |
| Prüfungen: `node scripts/sprite-check.cjs --strict` ok · `node --test` 344/344 grün · `KK_URL=http://localhost:8780/ node scripts/sharp-check.cjs` grün (auch mit `KK_STEP=1`: 189 Sprites, max. 1,11 % Mischpixel bei DPR 1,5) | – | Konsolenausgabe | bestätigt |
| Anforderung an den Lead: Die Weltseite zeigt als Motiv noch `wi.icon`. Für `w10Room` bitte `wi.motif \|\| wi.icon` in `Sprites.img(…, 4)` und in `Anim.has(…+'.loop')`/`Anim.play` verwenden | `public/js/screens.js:310` | `core.js:638` setzt `motif: 'w10Room'` | offen |
| Hinweis: Auf der Karte ist der Knoten w10 bis zur Freischaltung der Welt grau („in Arbeit“). Der Loop läuft trotzdem (`kk-frames-r`) | `public/js/screens.js:74` | `/tmp/art-w10/map-light.png` (für das Bild `locked` im Browser entfernt) | bestätigt |
| Hinweis: `w10Seal` ist innen durchsichtig (Stempelfarbe auf Papier), `w10Stamp` ist statisch. Die Feier bewegt den Stempel per CSS/Fx | `public/js/sprites/w10.js:126` | `/tmp/art-w10/zoom-seal-light.png`, `/tmp/art-w10/zoom-seal-dark.png` | bestätigt |

Detailbilder (Skala 10): `/tmp/art-w10/zoom-{knoten,room,modes,seal,orden}-{light,dark}.png`.
