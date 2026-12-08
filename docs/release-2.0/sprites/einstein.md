# Bericht: Sprite-Gruppe einstein

Datei: `public/js/sprites/einstein.js` (Figur `einstein`, 12×15, automatische Kontur). Alle Frames aus dem Basis-Sprite abgeleitet,
Augen (x 3/8, Zeile 4) und Mund (Zeile 7) an den Positionen der Mienen-Sprites. Keine neuen Farben.

| Animation | Frames | fps | motion/land | Beschreibung | Screenshot |
|---|---|---|---|---|---|
| idle | 7 | 4 (loop) | – | Haar wippt, Schalk-Grinsen mit Augenzwinkern, Atmen 1 px | /tmp/pixel-einstein/sheet.png |
| blink | 4 | 10 | – | halb – zu – zu – halb, Pose wie idle 0 | sheet.png |
| talk | 6 | 10 (loop) | – | Mundstellungen klein/weit/lächelnd, Nicken 1 px | sheet.png |
| jump | 8 | 10 | jump / 5 | Ausholen tief, Abheben, Arme hoch, Haare fliegen, Landung gestaucht, Nachfedern | s3.png |
| ponder | 6 | 8 | – | Hand ans Kinn, Blick nach oben, Augenbraue, Mund seitlich | s2.png |
| amazed | 5 | 10 | – | große Augen, O-Mund, Haare stehen ab, Arme seitlich | sheet.png |
| trip | 8 | 10 | trip | kippt vor, rudert, tiefster Punkt, fängt sich, federt, Grinsen | s3.png |
| wave | 8 | 8 | – | rechter Arm hoch, Hand kippt hin und her, Augenzwinkern | s3.png |
| walk | 4 | 8 (loop) | – | Schritt auf der Stelle: Füße (Saum) wechseln, Arme gegengleich, Körper 1 px auf/ab | s2.png |
| cheer | 8 | 10 | – | beide Arme hoch, Haare fliegen, Freude (zusätzlich) | s3.png |

Gesamt: 10 Animationen, 64 Frames. Galerie-Screenshot: /tmp/pixel-einstein/gallery.png (Skala 4, alle Animationen laufen, keine Konsolenfehler außer einem 404 ohne Bezug).

## Prüfung
`node scripts/sprite-check.cjs --fig einstein`: vollständig, ok. Hinweise: idle[6] = idle[5] und blink[2] = blink[1] (gewollte Haltezeit).
`node --test`: 225 Tests grün.

## Offen / Anforderungen an den Lead
- Hände sind bei 12 px Breite nur 1–2 px groß und stehen am Bildrand; bei Skala 2 wirken Winken/Jubeln eher als „Arm hoch“. Mehr Breite im Basis-Sprite (z. B. 14 px) würde Gesten klarer machen – nur falls gewünscht.
- Ärmel haben dieselbe Farbe (G) wie der Mantel; ein zweiter Mantelton wäre für Arme nützlich (nicht nötig).
- Mienen-Sprites unverändert.
