# Phase 1 · Freigegebene Inhaltskorrekturen

Grundlage: Erstbericht `wN-befunde.md` und Gegenprüfung `wN-gegenpruefung.md` (zweiter Opus, Widerlegungsversuch).
Umgesetzt wird nur, was hier steht. Jede Umsetzung bekommt einen Changelog-Eintrag mit Grund (eine Zeile, Schülersprache).
Die genaue Korrektur steht in der Gegenprüfung; wo sie eine eigene, engere Fassung vorschlägt, gilt diese.

| Welt | umsetzen | nicht umsetzen |
|---|---|---|
| W1 | w12-02 (Panorama Sicht RS1), w12-04 (Ticks bei Sprung > 4 Streifen), w12-05 (kein Tick beim Quellenwechsel), w4-02-Ablenker in `w1/boss.js:43` | w12-01 (Kern behoben), w12-03 (Kern erzwingt `vary:false`), w12-06 optional als Feinschliff mit `Sound.cancel` |
| W2 | w4-02-Ablenker in `w2/boss.js:14` | – |
| W3 | w3-01, w3-02, w3-03, w3-05; w3-04 nur Formangleichung | w3-06 (widerlegt) |
| W4 | w4-01 … w4-06 (alle bestätigt), w4-03 mit Fehlversuchs-Zählung wie `liveMiss` | – |
| W5 | w5-01, w5-03 (enge Fassung, ohne neue Zahl), w5-N1 (Sirene nach App-Wechsel) | w5-02 (widerlegt, höchstens Textpolitur) |
| W6 | w6-01, w6-02, w6-03 (nur Beschriftung „Klang = Stimmung“ unter der Bühne) | w6-04 (widerlegt) |
| W7 | w7-01, w7-02, w7-03 (inkl. Testzeile), w7-04, w7-05 nur Teil (a), w7-07, w7-09, w7-11 | w7-06, w7-08, w7-10 (widerlegt) |
| W8 | w8-01 … w8-07 (w8-01/w8-03 in der kürzeren Fassung der Gegenprüfung) | w8-08 (widerlegt; „optional“ bleibt, `test/w8.test.mjs:260`) |
| W9 | w9-01 (nur `r`), w9-02 (ein Wort), w9-03; w9-04 teilweise, niedrige Priorität | w9-05 (widerlegt) |

Klassenfrage `w6Shutter`, `w7Crackle`, Wind (W8), Kratzen (W9): bleibt `phys`, Regel in `API.md` §8. Beschriftung im Modus regelt die Welt.

Fehlerheft: Es speichert Kopien der Aufgaben. Jede Textkorrektur an einer Aufgabe wird zusätzlich mit
`Fehlerheft.correct('wN', [[alt, neu]])` angemeldet (API.md §12), damit sie auch bereits gespeicherte Einträge erreicht.
