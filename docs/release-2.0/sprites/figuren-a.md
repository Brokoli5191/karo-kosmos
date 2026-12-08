# Bericht figuren-a (Release 2.0)

Datei: `public/js/sprites/figuren-a.js`. Figuren: `michelson`, `morley` (W1), `w5sani` (W5), `w7resi` (W7), `w8foucault` (W8).
Je 9 Pflicht-Animationen = 45 Animationen, 281 Frames. Basis-Sprites unverändert. Gebaut mit einem gemeinsamen Baukasten (Gesicht, Arme, Körperform aus dem Basis-Sprite abgeleitet), jede Figur mit eigener Geste in `ponder`.
Kontaktbögen: `/tmp/pixel-figuren-a/<figur>.png` (Skala 5, alle Animationen als Filmstreifen).

## Animationen (gleich bei allen fünf)

| Name | Frames | fps | motion / land | Beschreibung |
|---|---|---|---|---|
| idle | 4 | 3 | loop | Atmen (1 px sinken), Blick wandert links/rechts |
| blink | 4 | 10 | | halb, zu, halb, Pose wie idle-Frame 0 |
| talk | 6 | 9 | loop | Mund klein/groß/zu, Kopf nickt 1 px |
| jump | 8 | 10 | jump / land 5 | Ausholen gestaucht, gestreckt mit Armen hoch, Landung gestaucht, zurück |
| ponder | 6–7 | 8 | | Blick hoch, Hand ans Kinn, dann figurtypische Geste |
| amazed | 6 | 8 | | Augen groß, Mund O, Haare/Kopftuch stehen auf, Arme hoch |
| trip | 8 | 10 | trip | Kippen nach vorn, Arme rudern, fangen, Grinsen |
| wave | 8 | 9 | | Arm hoch, 3 Winker, Arm runter |
| walk | 6 | 9 | loop | Füße und Hände gegengleich, Körper 1 px auf/ab |

## Gesten (ponder)
- michelson: hebt einen Spiegel (hellblau) und dreht am gelben Justierknopf.
- morley: streicht sich den Bart.
- w5sani: Funkgerät mit blinkender Lampe, spricht hinein.
- w7resi: hebt den Hammer und tippt (Schlag) an.
- w8foucault: stupst die Pendelkugel an der Schnur an (Kugel hüpft 1 px).

## Prüfung
`node scripts/sprite-check.cjs --fig <name>`: für alle fünf "vollständig", keine Fehler, keine Hinweise. `node --test`: 225 grün.

## Offene Punkte / Anforderungen an den Lead
- Basis-Sprites füllen die Frame-Höhe komplett (Haar in Zeile 0, Saum in der letzten Zeile). Strecken im Sprung geht darum nur durch Wegfall einer Haarzeile plus Rumpfzeile; die Höhe der Luftphase kommt aus `motion: 'jump'`.
- Die Arme sind bei 12 px Breite nur als dünne Ärmel/Hände angedeutet (Wave ist bei Skala 2 knapp lesbar). Falls gewünscht: Basis-Sprites mit 14 px Breite, dann bekommen Arme mehr Platz.
- Keine neuen Farben nötig. Keine Zusatz-Animationen.
