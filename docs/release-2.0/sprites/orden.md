# Bericht Pixel-Art: Gruppe orden

Datei: `public/js/sprites/orden.js`. Screenshots: `/tmp/pixel-orden/kontakt-icons.png` (alle 17 Icons, Skala 4, dazu Orden, Urkunde, Noten, Animationsstreifen), `/tmp/pixel-orden/galerie.png`.

## Statische Sprites (30)
- 17 Erfolgs-Icons `e_<id>`, 16x16, runde Plakette (k-Kontur, Goldrand y/Y, blaues Feld b/B), Motiv je Bedingung: Flagge, Globus, Planet mit Ring, Flamme mit 10, Blitz, Haken, 1 mit Lorbeer, Krone, Kreispfeil, Besen, halber Stern, Stern mit Funkeln, Buch, Zettel, Feder, Mond, Note.
- `orLocked` 16x16 (gleiche Form grau, Fragezeichen), `orShine` 16x16 (nur Glanzband in w/W).
- `orMedal` 12x16, `orTrophy` 14x14, `orCert` 16x12, `orGrade1`..`orGrade5` 12x12 (Kreisstempel r/R, Ziffer r, Fläche p).

## Animationen
| Name | Frames | fps | motion | Beschreibung |
|---|---|---|---|---|
| `orShine.sweep` | 6 | 12 | - | Glanzband wandert diagonal über die Plakette |
| `orMedal.shine` | 4 | 8 | - | Glanzband über das Metall (y/Y) |
| `orTrophy.shine` | 4 | 8 | - | Glanzband über den Pokal |
| `orCert.stamp` | 4 | 8 | - | Siegel fehlt, Abdruck, tief gedrückt, fertig |

Alle `loop: false`.

## Prüfung
`node scripts/sprite-check.cjs`: 4 Animationen, 18 Frames, ok. `node --test` grün.

## Hinweise an den Lead
- Die Ziffer in `serie10` ist bei 16x16 nur als "10"-Andeutung lesbar; Titel steht ohnehin daneben.
- `orShine.sweep` verwendet die Plakettenform von `e_ersterModus` als Maske.
- Silber/Bronze: Umfärben per `Pix.swap` von y/Y (Medaille), das Band bleibt r.
