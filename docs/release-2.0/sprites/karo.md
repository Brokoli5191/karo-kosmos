# Sprites: Gruppe karo

Basis-Sprite `karo` neu gesetzt: **14×18** (Platzhalter war 12×16). Schülerfigur, rot-weiß kariertes Hemd, brauner Wuschelkopf, Bleistift hinterm Ohr, orange Rucksack (seitlich sichtbar), blaue Hose, weiße Turnschuhe. Kontur automatisch. Datei: `public/js/sprites/karo.js`.

| Animation | Frames | fps | motion/land | Beschreibung | Screenshot |
|---|---|---|---|---|---|
| idle | 2 | 3 | – | Atmen: Kopf 1 px tiefer | /tmp/pixel-karo/a.png |
| blink | 3 | 10 | – | halb, zu, halb | a.png |
| talk | 8 | 10 | – | Mundstellungen, Kopf nickt 1 px | a.png |
| jump | 6 | 10 | jump / 4 | geduckt, gestreckt (Arme hoch), Beine angezogen, Landung gestaucht | b.png |
| ponder | 6 | 8 | – | Hand ans Kinn, Blick nach oben/seitlich | b.png |
| amazed | 5 | 8 | – | große Augen, Mund „O“, Haare stehen auf, Arme seitlich | b.png |
| trip | 8 | 10 | trip | Fuß hängt, Arme rudern, Lehnen, Fangen, Grinsen | b.png |
| wave | 6 | 9 | – | rechter Arm hoch, 2× winken | b.png |
| walk | 6 | 9 | – | = walkS | a.png |
| walkS / walkN / walkE | 6 / 6 / 6 | 9 | – | Kontakt (1 px tiefer), Fuß hoch, Stand; Arme gegengleich | a.png |
| idleN / idleE | 2 / 2 | 3 | – | Stehen Rück- / Seitenansicht, Atmen | a.png |
| cheer | 9 | 10 | jump / 4 | Sprung mit Armen hoch, danach V-Arme-Pumpen | b.png |

Gesamt: 15 Animationen, 81 Frames. Haltezeiten über fps, keine wiederholten Frames.

## Prüfung
`node scripts/sprite-check.cjs --fig karo`: keine Fehler, vollständig, keine Hinweise.

## Offene Punkte
- Erhobene Arme sind bei 1 px Armbreite dünn (Skala 2 knapp lesbar, ab Skala 3 gut).
- Seitenansicht: Beinwechsel vorn/hinten nur über Schuhfarbe (`W` hinten, `w` vorn) angedeutet.
- Kein `karo_blink` u. ä. Mienen-Sprites (nicht in `FIG_MOODS`); Blinzeln läuft über die Animation.

## Anforderungen an den Lead
- Falls die App Mienen-Sprites für karo braucht: Eintrag in `FIG_MOODS` (Augen x 4/9, Zeilen 5–6; Mund Zeile 8, x 6–7).
- Karo-Hintergrundmuster der Karte: Hemd ist rot/weiß, damit es sich vom blauen Karopapier abhebt.
