# Bericht Musik (Release 2.0)

Branch `worktree-agent-ad3a9260224e8f69a`, Commit siehe Abschlussantwort (Basis `a41728c`).
Dateien: `public/js/music.js` (Engine, Musik-Box `#musik`), `test/music.test.mjs` (21 Tests), `scripts/music-check.cjs` (Render-Prüfung im Browser).

## Zusammenfassung
Generative Hintergrundmusik ohne Samples: 10 Themen (Weltkarte + 9 Welten), 60–78 BPM, Lo-fi/Ambient mit etwas Chiptune.
Jeder Takt wird aus Bausteinen (Akkordfolge, Fläche, Bass/Bordun, Arpeggio, Motiv, Textur) mit eigenem Seed neu gebaut; Ebenen blenden über 8/12/16 Takte ein und aus.
Klang: warme Fläche (eigene PeriodicWave, verstimmt, Stereo), Bandschwanken (LFO auf eine Verzögerung, ≈ ±5 Cent), Hall mit erzeugter Impulsantwort (1,8 s), leises Papierknistern.
Lookahead-Scheduler (25 ms Takt, 150 ms voraus), höchstens 8 Stimmen, jede Blende als Gain-Rampe, alle Einzelstimmen trennen sich am Ende selbst.
Kern-Anbindung in `music.js`: `Sound.setKeepAlive`, `Sound.onDuck` (−8 dB, 30 ms / 400 ms), eigene Pause bei `visibilitychange`.

## Öffentliche API (endgültig)
| Signatur | Verhalten |
|---|---|
| `Music.start() → boolean` | nach einer Geste: spielt, wenn `settings.music`; 3 s Einblenden. `false`, wenn Musik aus. |
| `Music.stop() → true` | 1,5 s Ausblenden, danach Abbau aller Knoten. |
| `Music.setEnabled(on) → boolean` | speichert `settings.music` und `settings.musicAsked`, startet/stoppt, feuert `kk-music` auf `document`. |
| `Music.setVolume(v) → number` | `v` ∈ 0…1, speichert `settings.musicVol`, weiche Rampe (Kurve v^1,7). |
| `Music.theme(id?) → id \| false` | `'karte'`, `'w1'…'w9'` (auch `'w3-comic'` → `'w3'`); 2 s Überblendung. Ohne Argument: aktuelles Thema. Unbekannt → `false`. |
| `Music.mood(m?) → m \| false` | `'calm' \| 'normal' \| 'lively' \| 'exam'`; Dichte gleitet über 2 Takte. `exam`: mit `settings.examQuiet` (Standard) ausblenden, sonst ruhig. Ohne Argument: aktuelle Stimmung. |
| `Music.reward() → boolean` | ab dem nächsten Takt 8 Takte Zusatzstimme + hellerer Tiefpass (5,2 → 8,5 kHz). `false`, wenn keine Musik läuft. |
| `Music.signature(wid) → boolean` | Jingle ≤ 2 s aus dem Motiv des Welt-Themas; spielt auch bei Musik aus, aber nur mit `Sound.on`; eigener Bus ohne Ducking, bei laufender Musik aufs Sechzehntel gelegt. |
| `Music.key() → { tonic, scale, bpm, mode, name, theme, title }` | `tonic` 0…11 (C = 0), `scale` = Halbtonstufen. |
| `Music.qn(midi) → midi` | C-Dur-Eingabe → gleiche Stufe in der Tonart des Themas, Abstand ≤ 6 Halbtöne. |
| `Music.alignDelay(t0, max = .06) → s` | Sekunden bis zum nächsten Sechzehntel ab `t0`, 0 wenn > `max` oder keine Musik. |
| `Music.score(themeId, seed = 1, bars = 16, opts?) → [{ bar, step, t, inst, midi, … }]` | rein (deterministisch), für Tests. `opts: { mood, reward: [ab, bis), loop }`. |
| `Music.playing` (Getter) | `true`, solange Musik hörbar läuft: eingeschaltet + gestartet, nicht Prüfungsruhe, AudioContext `running`, Seite sichtbar, Musik-Lautstärke > 0. |
| `Music.enabled` (Getter) | Einstellung `settings.music`. |
| `Music.current` (Getter) | gewähltes Thema. |
| `Music.THEMES`, `Music.IDS` | Thema-Tabelle, `['karte','w1',…,'w9']`. |
| `Music._render(ctx, out, opts)`, `Music._test` | nur für Prüfskript und Tests. |

Ereignis: `kk-music` (ohne `detail`) bei `setEnabled`. Der Kern nutzt `Music.playing`, `Music.qn`, `Music.alignDelay(t0, .06)` für tonale Klänge (`core.js:846`, `core.js:868–871`).

## Änderungen
| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| Platzhalter durch die Musik-Engine ersetzt (globales `Music`, klassisches Skript, ohne Build). | `public/js/music.js:1` | `node --test`: 246/246 grün | behoben |
| 10 Themen mit Färbung: Karte F-Dur 70 (Klavier-Motiv, Chip-Arpeggio) · W1 D-lydisch 76 (Glocke, Schimmer) · W2 G-Dur 72 (Uhrwerk-Ticken) · W3 E-mixolydisch 66 (Bahnfahrt, Blitz-Glitzer) · W4 C-Dur 78 (Spieluhr) · W5 B-Dur 68 (Gleit-Motiv, Wellen-LFO auf der Fläche) · W6 A-mixolydisch 64 (dunkler Filter, Verschluss-Klick) · W7 Es-lydisch 60 (Bordun, Sterne) · W8 As-Dur 74 (Kreis-Arpeggio, Dreieck-Chip) · W9 D-Dur 72 (Harfe, barocke Folge). | `public/js/music.js:77` | Test 1 „10 Themen … eigene Färbung“ | behoben |
| Generativer Takt aus Bausteinen mit Seed je Takt; Ebenen-Präsenz in Abschnitten von 8/12/16 Takten mit weicher Kurve. | `public/js/music.js:186`, `:228` | Tests 6, 7: keine identischen 16-Takt-Fenster in 30 min (je Thema, ruhig + normal); Präsenz ändert sich ≤ 1,5/8 je Takt | behoben |
| Stimmungen calm < normal < lively (Dichte, Arpeggio, Textur), Wechsel gleitet über 2 Takte; `exam` mit Prüfungsruhe. | `public/js/music.js:850` | Tests 5, 14 | behoben |
| Lookahead-Scheduler 25 ms / 150 ms, Stimmen-Limit 8 (Dauer-Lanes zählen mit; Vorrang: Motiv/Belohnung vor Begleitung vor Textur, bei vollem Limit ersetzt ein Ereignis die am frühesten endende Stimme mit geringerem Vorrang, sonst entfällt es), Pause/Weiter mit verschobener Zeitachse. | `public/js/music.js:677`, `:708`, `:731`, `:909` | Test 10 (Fake-Uhr: lückenlos, jedes Ereignis genau einmal, nie verspätet), Test 19 (≤ 8 in 180 s lebendig + Belohnung, je Thema) | behoben |
| Ducking über `Sound.onDuck` mit Anker auf dem aktuellen Wert (30 ms auf −8 dB, halten, 400 ms zurück), weil die Rampe ohne Anker schon bei t = 0 begann (−7,3 dB vor dem Fenster). | `public/js/music.js:738` | Test 11; Render: trocken −8,00 dB im Fenster, 0,00 dB davor | behoben |
| Signalkette Instanz-Busse → Mischung → Duck → Blende → Lautstärke → Hochpass 38 Hz → Tiefpass 5,2 kHz → Bandschwanken → trocken 0,82 + Hall 0,3 → `Sound.musicIn()` → Kompressor des Kerns, Gesamtpegel `MIX` 1,25. | `public/js/music.js:394`, `:460` | Messwerte unten | behoben |
| Keine Knoten-Lecks: Einzelstimmen und ausgeblendete Instanzen trennen sich über `onended`; `stop()` baut alles ab. | `public/js/music.js:575`, `:671`, `:498` | Test 18 (alle Knoten getrennt außer `musicIn` des Kerns) | behoben |
| Getter `Music.playing` (hörbar: aktiv, Kontext läuft, Seite sichtbar, Lautstärke > 0) und `Music.enabled` (Einstellung) nach dem Nachtrag des Leads für den Erfolg „Ohrwurm“; das Keep-Alive hängt weiter an `active()`. | `public/js/music.js:883`, `:1035` | Test 20 | behoben |
| Rückfall-Start: hat niemand `Music.start()` gerufen, startet die erste Geste (pointerdown/keydown) die Musik, wenn `music` und `musicAsked` gesetzt sind. | `public/js/music.js:922` | Test 21 | behoben |
| Musik-Box `#musik`: Ein/Aus, 10 Themen, Stimmung, Prüfungsruhe, Belohnung, Signatur, Duck-Probe, Lautstärke, Status (Tonart, BPM, Takt, Stimmen; bricht nur zwischen den Teilen um) und Ebenen-Balken. | `public/js/music.js:944` | `/tmp/musik/musik-box-360.png`, `/tmp/musik/musik-box-1440.png`; keine Konsolenfehler, Tippflächen ≥ 44 px, keine Überbreite | behoben |
| Prüfskript rendert jedes Thema offline durch dieselbe Kette inkl. Kompressor und misst Pegel, Clipping, Lücken, Wiederholung (Einsatz-Merkmale ohne mittleres Taktprofil, Kontrolle je Thema mit echter 4-Takt-Schleife), Stimmen und Ducking. | `scripts/music-check.cjs:35`, `:97`, `:108`, `:169` | Kalibrierung: mit gestauchter Energie erreichte eine echte Schleife nur r = 0,81; mit Bandbetrag fiel W2 (gleichmäßiges Uhr-Ticken) mit 0,86 auf; jetzt generativ 0,33–0,73, Schleifen 0,77–0,97 | behoben |
| Leck-Test war von Zufalls-Seeds abhängig (Schwelle „> 500 gespielte Stimmen“, real 450–650). | `test/music.test.mjs:472` | vorher 2 von 6 Läufen rot (477, 495); Schwelle 250, danach 12 Läufe in Folge grün | behoben |
| `docs/release-2.0/API.md` §9 nennt `Music.alignDelay(max)`, der Kern ruft `alignDelay(t0, .06)`. | `docs/release-2.0/API.md:76`, `public/js/core.js:870` | Code vs. Doku | offen (Lead, s. u.) |

## Messwerte `node scripts/music-check.cjs /tmp/musik`
Alle Werte hinter dem Kompressor des Kerns, 44,1 kHz, Seed 20261208. Ergebnis: **Alle Musik-Prüfungen bestanden** (Exit 0, ≈ 7 min).

| Thema | Tonart | BPM | RMS A | Peak A | RMS B | Lücke B | Peak C | Clip | r16 | r16 L | r4 | Stimmen | verworfen |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| karte | F-Dur | 70 | −29,6 | −18,4 | −31,0 | 0,05 | −5,0 | 0 | 0,494 | 0,917 | 0,703 | 8 | 0/702 |
| w1 | D-Lydisch | 76 | −29,6 | −18,9 | −35,3 | 0,05 | −4,7 | 0 | 0,658 | 0,960 | 0,790 | 8 | 14/854 |
| w2 | G-Dur | 72 | −29,0 | −18,6 | −30,3 | 0,05 | −4,5 | 0 | 0,734 | 0,949 | 0,853 | 8 | 18/1396 |
| w3 | E-Mixolydisch | 66 | −29,4 | −18,5 | −31,4 | 0,05 | −5,1 | 0 | 0,595 | 0,970 | 0,750 | 8 | 4/763 |
| w4 | C-Dur | 78 | −29,2 | −18,0 | −30,8 | 0,05 | −5,0 | 0 | 0,591 | 0,954 | 0,856 | 8 | 5/944 |
| w5 | B-Dur | 68 | −29,4 | −18,7 | −31,2 | 0,05 | −4,8 | 0 | 0,512 | 0,912 | 0,647 | 8 | 2/631 |
| w6 | A-Mixolydisch | 64 | −29,4 | −17,8 | −31,2 | 0,05 | −4,9 | 0 | 0,539 | 0,911 | 0,733 | 8 | 0/643 |
| w7 | Es-Lydisch | 60 | −33,2 | −21,0 | −34,2 | 0,10 | −6,6 | 0 | 0,328 | 0,765 | 0,679 | 8 | 0/445 |
| w8 | As-Dur | 74 | −29,8 | −18,6 | −31,4 | 0,05 | −4,9 | 0 | 0,570 | 0,940 | 0,786 | 8 | 0/899 |
| w9 | D-Dur | 72 | −29,1 | −19,3 | −30,2 | 0,05 | −4,9 | 0 | 0,666 | 0,946 | 0,905 | 8 | 20/1113 |

A = normal, Musik-Lautstärke 35 % (Standard), mit Knistern, Pegel über 60 s, Wiederholung über 36 Takte · B = ruhig, 35 %, ohne Knistern (Lücke = längster Abschnitt unter −60 dBFS, s) · C = lebendig + Belohnung, 100 % (schlimmster Fall).
r16/r4 = höchste Pearson-Korrelation zweier 16- bzw. 4-Takt-Fenster (Einsatz-Merkmale ohne mittleres Taktprofil); r16 L = dasselbe Thema als echte 4-Takt-Schleife (Kontrollprobe). Grenzen: Peak < −1 dBFS, 0 Clips, Lücke ≤ 2 s, r16 < 0,85 und r16 ≤ r16 L − 0,1, Stimmen ≤ 8, 0 verspätete Ereignisse.
Spannen: RMS A −33,2 … −29,0 dBFS · Peak A −21,0 … −17,8 · Peak C (100 %) −6,6 … −4,5 · r16 0,33 … 0,73 gegen Schleife 0,77 … 0,97.
Ducking-Nachweis (Karte, gleiche Musik mit/ohne Duck ab 10,00 s für 0,4 s, Fenster 10,05–10,40 s): trocken **−8,00 dB**, mit Hall −6,41 dB; davor 0,00 / 0,00 dB.
Musik-Box: 360 px und 1440 px ohne Konsolenfehler, 10 Themen-Knöpfe, Thema w4 nach Tipp, keine Tippfläche < 44 px, keine Überbreite → `/tmp/musik/musik-box-360.png`, `/tmp/musik/musik-box-1440.png`.

## Tests
`node --test test/music.test.mjs`: 22/22 grün (Stand Release; neu: Stimmenlimit beim Überblenden mit festen Seeds, siehe unten) (Determinismus, Tonart, Tonumfang, BPM, Dichte, 30-min-Einmaligkeit, Ebenen-Blenden, qn, Signatur, Scheduler mit Fake-Uhr inkl. Pause/Weiter, Ducking-Kurve, alignDelay, Überblendung, Prüfungsruhe, Belohnung, Lautstärke/Speichern, Lecks, Stimmen-Limit, API/Route, Rückfall-Start).
`node --test` gesamt: 246/246 grün.
`KK_URL=http://localhost:8780/ node scripts/ui-check.cjs /tmp/musik/ui`: „Alles in Ordnung“ (Exit 0; u. a. 98 Seiten je Breite ohne Konsolenfehler, 0 rAF-Rückrufe nach 20 Wechseln, Konfetti 61/58 fps).

## Anforderungen an den Lead
| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| Musik-Knopf in der Kopfzeile neben dem Ton-Knopf: `musicBtn()` analog `soundBtn()`, Sprite `note`/`noteOff`, Klick `Music.setEnabled(!Music.enabled)`, neu zeichnen bei `kk-music`. Einbauen in `topbar` und in die Werkzeugzeile der Karte. | `public/js/fx.js:112`, `public/js/ui.js:14`, `public/js/screens.js:45` | Sprites `note`/`noteOff` vorhanden (`public/js/sprites.js:488`, `:500`) | erledigt: `musicBtn()` `public/js/fx.js:144`, in `ui.js:14` und Karte `screens.js:44` |
| Erststart-Zettel fragt auch nach Musik: in `askSoundOnce()` zweite Zeile „Musik?“ An/Aus → `Music.setEnabled(on)` (setzt `musicAsked`); Zettel erst entfernen, wenn `Sound.asked && settings.musicAsked`; bei „An“ danach `Music.start()` (Geste liegt vor). | `public/js/fx.js:128` | Standard `music: false, musicAsked: false` (`public/js/core.js:470`) | erledigt: zweite Zeile „Musik dazu?“ `public/js/fx.js:177` |
| Info-Seite: Musik an/aus (`Music.setEnabled`, Sync über `kk-music`), Schieber Musik-Lautstärke `Music.setVolume(v/100)` (Startwert `settings.musicVol`), Prüfungsruhe an/aus → `settings.examQuiet = k; Store.save(); Music.mood(Music.mood())`, Link „Musik-Box“ → `Router.go('musik')` (die Box hat Zurück = `info`). | `public/js/screens.js:445` ff. | Route `musik` registriert sich selbst (`public/js/music.js:944`) | erledigt: `public/js/screens.js:690` ff. (Lautstärke, Prüfungsruhe, Musik-Box) |
| Thema und Stimmung je Bildschirm, z. B. `Router.after.push(raw => { if (typeof Music === 'undefined' \|\| raw === 'musik') return; const m = /^(w\d)(?:-([a-z]+))?$/.exec(raw); Music.theme(m ? m[1] : 'karte'); const card = m && m[2] && WORLDS[m[1]] ? WORLDS[m[1]].modes.find(x => x.id === m[2]) : null; Music.mood(card && card.music ? card.music : !m \|\| !m[2] ? 'normal' : /^(comic\|spick)$/.test(m[2]) ? 'calm' : m[2] === 'boss' ? 'exam' : 'normal'); })`. | `public/js/main.js` (oder `screens.js` am Ende) | Hook-Liste `Router.after` (`public/js/core.js:1113`, Aufruf `:1159`) | erledigt: Router-Hook `public/js/screens.js:413` ff. |
| Belohnung: `document.addEventListener('kk-mode-done', () => Music.reward())`. | `public/js/screens.js` (Modus-Abschluss) oder `main.js` | `reward()` ist idempotent während der 8 Takte | erledigt: `public/js/ui.js:776` (nach der Feier, nicht bei Note 5) |
| Welt-Signatur beim Öffnen einer Welt: `Music.signature(w.id)` im Welt-Bildschirm (nur bei Ankunft von der Karte, nicht bei Rückkehr aus einem Modus). | `public/js/screens.js:179` | Signatur ≤ 2 s, ohne Ducking, auch bei Musik aus (nur mit Ton) | erledigt: `public/js/screens.js:422` (nur von der Karte aus) |
| Titel-Tipp startet die Musik: `Music.start()` im Klick-Handler des Titelbilds (Geste). Ohne das greift der Rückfall in `music.js` beim ersten Tipp. | Titel-Datei (`title.js`, laut Ladereihenfolge) | `public/js/music.js:922` | erledigt: `public/js/title.js:63` |
| Erfolg „Ohrwurm“: Musikminuten mit `Music.playing` zählen (z. B. alle 15 s prüfen, Minuten in `Store`); `kk-music` zum sofortigen Neuzeichnen. | `public/js/erfolge.js` | Getter `public/js/music.js:1035` | erledigt: `public/js/erfolge.js:156` |
| API.md §9 an den Code angleichen: `alignDelay(t0, max)`, dazu `stop()`, `playing`, `enabled`, `current`, `score(themeId, seed, bars)`. | `docs/release-2.0/API.md:75–77` | API-Tabelle oben | erledigt: `docs/release-2.0/API.md` §9 |

## Nachtrag Lead (Release)
| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| Stimmenlimit beim Überblenden kurz überschritten (9–10 statt ≤ 8): `admit()` stahl nur eine Stimme, während die Lanes der neuen Instanz dazukamen. Jetzt wird gestohlen, bis Platz ist. | `public/js/music.js` `admit()` | alter Code: 4 von 400 Seeds über 8 (u. a. Seed 16 → 10), neuer Code: 0 von 400; Test „Stimmenlimit hält auch beim Überblenden“ mit festen Seeds ist rot gegen den alten und grün gegen den neuen Code | erledigt |
| Messung auf dem Endstand wiederholt (`KK_URL=http://localhost:8765/ node scripts/music-check.cjs`): Tabelle oben unverändert, Musik-Box 360/1440 px ohne Fehler. | `scripts/music-check.cjs` | „Alle Musik-Prüfungen bestanden.“ | erledigt |

## Hinweise
- Lokal liefert `/api/progress` 404 (kein Worker); `music-check.cjs` filtert das wie `ui-check.cjs`.
- Laufzeit `music-check.cjs`: etwa 7 min für alle Themen (4 Renders je Thema; der Hall kostet ≈ 60 % der Renderzeit). `KK_ONLY=karte,w3` prüft nur einzelne Themen.
- Der Hall liegt hinter dem Duck: im Duck-Fenster wirkt die Fahne der Takte davor weiter, deshalb mit Hall ≈ −6,4 dB statt −8 dB (gewollt weich).
