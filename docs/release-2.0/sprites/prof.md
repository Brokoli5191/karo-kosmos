# Bericht Pixel-Art: prof (Prof. Gamma, Zweistein)

Datei: `public/js/sprites/prof.js`. Alle Frames 18×22, Augen und Mund an den Positionen von `FIG_MOODS`. Zweistein (Palette `h/H`) in der Strip-Ansicht geprüft: Haare, Bart und Arme lesbar.
Gesamtübersicht: `/tmp/pixel-prof/all.png` (Skala 6, alle Animationen plus Zweistein-Zeilen).

| Name | Frames | fps | motion/land | Beschreibung |
|---|---|---|---|---|
| idle | 4 | 4 (loop) | | Atmen (Kopf 1 px), Haartuft schwingt nach |
| blink | 6 | 12 | | halb, zu (prof_blink), halb |
| talk | 8 | 10 (loop) | | Mund zu/klein/weit, Kopf nickt |
| jump | 8 | 10 | jump / 5 | Ausholen gestaucht, Arme hoch, Luft, Landung gestaucht, zurück |
| ponder | 7 | 8 | | Hand hebt sich zum Kinn, Blick nach oben, Nicken |
| amazed | 5 | 8 | | große Augen, Mund O, Haare stehen auf |
| trip | 7 | 9 | trip | Arme rudern, Kopf wankt, gestaucht gefangen, Grinsen |
| wave | 8 | 8 | | Arm hebt sich, winkt 3×, lächelt |
| walk | 6 | 9 (loop) | | Kopf wippt, Saum-Schritte, Arme gegengleich |
| cheer | 8 | 10 | | beide Arme hoch, Grinsen, Wippen (Feiern, Item erhalten) |
| sad | 10 | 8 | | geknickt (Brauen, Frown, gestaucht), dann Daumen hoch |
| point | 5 | 8 | | Arm nach rechts, Mund spricht, Finger wippt |

Prüfausgabe: `prof 12 Anim. · vollständig`, 82 Frames, keine Fehler (Hinweise: absichtliche Haltezeit blink[3], wave[2]). `node --test`: 225 grün.

Offene Punkte: Die Figur hat keine Beine, Gehen läuft über Saum-Lücken, Wippen und Armschwung. Hände sind wegen der Breite 18 klein; Zeigehand ist 1 px breit.

Anforderungen an den Lead: keine zwingenden. Optional: Farbe für Ärmelkontur (aktuell `g`).
