# Bericht figuren-b (w9erato, w9tycho, w9galilei, w9kepler)

Alle vier Figuren teilen dieselbe Bauweise (Funktion `build` in `public/js/sprites/figuren-b.js`), je 9 Pflicht-Animationen, 52 Frames, Frames 12 px breit (Höhe wie Basis-Sprite). Die Basis-Sprites haben keine Arme: Arme werden an den Randspalten 0/11 ergänzt.

| Animation | Frames | fps | motion/land | Beschreibung |
|---|---|---|---|---|
| idle | 4 | 3 | loop | Atmen: Kopf sinkt 1 px |
| blink | 4 | 10 | | halb, zu, zu, halb |
| talk | 6 | 8 | loop | Mund klein/groß, Kopf nickt |
| jump | 8 | 10 | jump / land 5 | Ausholen gestaucht, Arme hoch, Saum eingezogen, Landung gestaucht |
| ponder | 6 | 8 | | Blick nach oben, Geste je Figur |
| amazed | 5 | 8 | | große Augen, Mund O, Haarbüschel, Arme hoch |
| trip | 8 | 10 | trip | Schreck, Kippen, Armrudern, Fangen, Grinsen |
| wave | 7 | 8 | | rechte Hand hoch, 2x winken |
| walk | 4 | 8 | loop | Kontakt gestaucht, Durchgang, Arme gegengleich |

Gesten: Erato streicht den Bart (ponder), Tycho zwirbelt den Schnurrbart (ponder), Galilei hebt das ausziehbare Fernrohr (amazed), Kepler hält einen Zirkel (ponder).

Screenshots (Kontaktbögen, Skala 8): `/tmp/pixel-figuren-b/w9erato.png`, `w9tycho.png`, `w9galilei.png`, `w9kepler.png`.

Prüfung: `sprite-check --fig <name>` je Figur: vollständig, keine Fehler. `node --test`: 225 pass, 0 fail.

Offen: Hände im Ärmel gleicher Farbe (Erato, Toga) sind klein; Zirkel und Schnurrbart-Zwirbeln sind bei Skala 2 dezent. Keine neuen Palettenfarben nötig.
Anforderungen an den Lead: keine.
