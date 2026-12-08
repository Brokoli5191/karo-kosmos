# Bericht: Gruppe knoten

Datei: `public/js/sprites/knoten.js`. 19 Animationen, 115 Frames, 5 neue Sprites (`mp*`). Alle Animationen heißen `loop` (Deko: `twinkle`, `wave`, `glow`), `loop: true`, fps 8, Frames exakt in Basisgröße.
Kontaktbogen (Hell/Dunkel, Skala 5): `/tmp/pixel-knoten/sheet.png` (liegt außerhalb des Repos).

| Sprite.Animation | Frames | Beschreibung |
|---|---|---|
| iW1.loop | 8 | Roter Lichtpuls wandert durch das Interferometer, am Ende leuchtet der Detektor. |
| iW2.loop | 8 | Roter Sekundenpunkt tickt um das Zifferblatt. |
| iW3.loop | 6 | Blitz lädt orange, flammt weiß auf, Funken verglühen. |
| iW4.loop | 8 | Flamme flackert, Rumpf hebt sich 1 px und sackt zurück. |
| iW5.loop | 6 | Rot-/Blaulicht wechselt die Seite (mit Übergangsframes). |
| iW6.loop | 8 | Glanzpunkt wächst, Blitz im Objektiv. |
| iW7.loop | 8 | Sternkern pulsiert (wächst, funkelt, schrumpft). |
| iW8.loop | 8 | Rotes Pferdchen und gelbe Gondel kreisen im Ring. |
| iW9.loop | 8 | Mond kreist auf der Planetenbahn. |
| iComic.loop | 5 | Text in der Sprechblase wird getippt, Cursor am Ende. |
| iPuzzle.loop | 6 | Teil wackelt (Kopf/Fuß scheren gegenläufig, Haltezeit absichtlich). |
| iSort.loop | 6 | Karten tauschen reihum die Farbe, Punkt hüpft darüber. |
| iBoss.loop | 6 | Roter Kringel wird gezogen und blinkt. |
| iSpick.loop | 5 | Zeilen werden Pixel für Pixel geschrieben. |
| mpStar (5×5).twinkle | 4 | Stern schrumpft, Kreuzfunkeln. |
| mpComet (13×7).loop | 4 | Schweif flackert (Länge und Funken wechseln). |
| mpFlag (8×11).wave | 4 | Tuch (r/R) wellt, Mast `G` (auf dunklem Grund sichtbar). |
| mpPad (20×8).glow | 3 | Papier-Sockel mit Karoraster, Fläche cremefarben, gelbe Lichtpunkte wandern. |
| mpSpark (7×7).loop | 4 | Funkeln: Raute, klein, Pünktchen, Kreuzstern. |

## Prüfung
`node scripts/sprite-check.cjs`: ok, 19 Animationen, 115 Frames. Zwei Hinweise (iPuzzle Frame 2/5 doppelt) sind gewollte Haltezeiten. `node --test`: 225 grün.

## Hinweise für den Lead
- Der Mast von `mpFlag` ist `G`, die Kontur `k` verschwindet im Dunkelmodus (Karte dunkelblau); alle Sprites sind dort lesbar, Konturen aber kaum sichtbar.
- `mpPad` nutzt nur Palettenfarben (`w`, `c`, `L`, `G`, `k`; Glow `p`, `y`); im Hellmodus hebt sich die weiße Fläche nur durch `k`-Kontur ab.
- iW9 hat ungleich lange Zeilen (15 breit) und iSort ebenfalls; die Frames sind auf 15 Spalten aufgefüllt (gleich dem `Pix.size` des Basis-Sprites).
- Die App muss `mpFlag` für abgeschlossene Welten ggf. per Palette umfärben (`r`, `R`).
- Eine eigene Galerie-Ansicht wurde nicht benötigt; Sichtprüfung über einen Kontaktbogen mit `Sprites.strip`.
