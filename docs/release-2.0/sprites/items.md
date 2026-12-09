# Sprites: Gruppe items

Datei: `public/js/sprites/items.js`. Neue statische Sprites: `itScroll` 12×12, `itChest` 14×12, `itKey` 10×7, `itChain` 16×5, `itHourglass` 9×12, `itOffline` 14×10 (je mit eigener Kontur `k`).
Kontaktbögen (PIL, Skala 6, hell und dunkel): `/tmp/pixel-items/{pt,items,ui}-{light,dark}.png`. Die Galerie `#sprites` wurde nicht im Browser geprüft.

| Sprite.Animation | Frames | fps | Beschreibung |
|---|---|---|---|
| pt.dust (7×5) | 5 | 10 | Staubwölkchen wächst und zerfasert |
| pt.spark (5×5) | 4 | 12 | Funke blitzt auf und verglüht |
| pt.ink (5×5) | 4 | 10 | Tintenklecks spritzt, Tropfen |
| pt.stars (7×7) | 4 | 10 | Funkelstern wächst, dann Glitzern |
| pt.smoke (7×7) | 5 | 8 | Rauch steigt, wächst, löst sich auf |
| pt.confetti (3×3, nur `r`) | 3 | 10 | Schnipsel kippt |
| pt.chain (7×5) | 4 | 12 | Kettenglied dreht sich |
| pt.note (5×7) | 3 | 8 | Note steigt schwankend |
| itScroll.unroll | 5 | 10 | Rolle öffnet sich bis zum Vollbild |
| itScroll.shine (loop) | 5 | 8 | Glanzlicht wandert diagonal |
| itChest.open | 5 | 9 | Deckel springt auf, Licht innen |
| itChest.idle (loop) | 4 | 4 | leises Glitzern |
| itKey.turn | 5 | 10 | Schlüssel dreht sich um die Längsachse (0° bis 180°) |
| lock.open (10×11) | 4 | 10 | Bügel springt hoch und schwingt auf |
| lock.rattle (10×11) | 3 | 12 | Wackeln links/rechts |
| itChain.break | 5 | 10 | mittleres Glied reißt, Hälften fallen, Enden hängen |
| arrowNext.bob (loop) | 2 | 4 | Pfeil rutscht 1 px nach unten (Spitze gestaucht) |
| note.play (loop) | 3 | 8 | Notenköpfe wippen abwechselnd |
| speaker.play (loop) | 3 | 8 | Schallbögen pulsieren: keiner, innerer, beide |
| itHourglass.loop | 6 | 8 | Sand rinnt oben nach unten |
| itOffline.loop | 3 | 8 | Blitz flackert (an, aus, weiß) |

Summe: 11 Sprite-Namen mit Animationen (6 neue statische Sprites), 21 Animationen, 85 Frames.

## Prüfung
`node scripts/sprite-check.cjs`: keine Fehler, 21 Animationen, 85 Frames, keine Hinweise.

## Offene Punkte / Anforderungen an den Lead
- `arrowNext.bob`: fps 4 statt 8–12 (bei 2 Frames sonst zu hektisch); `sprite-check` prüft fps nur bei `idle`/`loop`.
- `arrowNext` füllt alle 4 Zeilen, daher gibt es kein echtes 1-px-Verschieben im Frame; die Spitze wird gestaucht. Alternative: das Sprite um eine leere Zeile erweitern (Kern).
- Der Funke-Partikel braucht in der App ggf. Palette `y/w/Y`, Konfetti nur `r` wie gefordert.
- Tintenklecks `k` ist auf dunklem Grund kaum sichtbar (Absicht, Kontur).
