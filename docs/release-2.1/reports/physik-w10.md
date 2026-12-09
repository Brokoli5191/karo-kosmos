# Physik-Prüfung Welt 10 „Generalprobe“ und Zusammenfassungszettel

Geprüft wurden der Arbeitsstand in `/home/user/karo-kosmos` (main, Welt 10 und `zettel*.js` noch nicht eingecheckt) und `docs/release-2.2/AUFTRAG.md`. Alle Pools habe ich per `node vm` aus `index.html` geladen, mit allen Skripten der Welten 1–10. `node --test` lief vorher und nachher mit 419/419 grün.

## 1. Änderungen

| Datei:Zeile | Änderung | Begründung |
|---|---|---|
| `public/js/w10/w10.js:24` | Moduskarte Rechen-Mix: „aus 5 verschiedenen Welten, immer neue Zahlen“ → „aus möglichst verschiedenen Welten, meist mit neuen Zahlen“ | Die alte Fassung stimmt nicht. Welt 1 hat 0 Generatoren (nur 7 feste Rechnungen), w3 1 von 5, w4 4 von 9, w8 9 von 18. Generatoren werden nur 3-fach gewichtet. Bei „Meine Welten“ mit weniger als 5 Welten kommt eine Welt mehrfach dran (`maxPerWorld` > 1). |
| `public/js/w10/rechenmix.js:11` | Intro des Prüfers ebenso: „**5 Rechnungen aus möglichst verschiedenen Welten**, meist mit neuen Zahlen“ | wie oben |

Sonst habe ich nichts geändert. Alle Einträge mit `origin: 'abgeleitet'` (20 Stück, `origin: 'neu'` gibt es nicht) und die neuen Formeln sind physikalisch richtig, nicht abgeschwächt und halten die Sprachregeln ein.

## 2. Befunde ohne Änderung (nach Schwere)

**Mittel**
- **M1 Formel-Memory ist nicht eindeutig: Rotverschiebung.** `w5-z` „Rotverschiebung“ ($z = Δλ/λ ≈ v/c$) und `w5-light-r` „Licht: Quelle entfernt sich“ ($λ' = λ·\sqrt{(1+v/c)/(1−v/c)}$) liegen in verschiedenen Gruppen (`rotverschiebung` / `doppler-rel`) und können darum in derselben Runde kommen. Beide Bedeutungen passen auf beide Formeln, denn beide beschreiben die Rotverschiebung einer Lichtquelle, die sich entfernt. Vorschlag: `w5-z` in die Gruppe `doppler-rel` legen oder `memo: 'Rotverschiebung z (Näherung für v ≪ c)'` setzen (`public/js/w5/w5.js:51, 57`). Nicht geändert, weil das eine Welt-5-Formel ist.

**Niedrig**
- **N1** `public/js/w4/boss.js:276`: abgeleitete Aussage „Was eine Uhr **bei** einem Ereignis anzeigt, ist in jedem System gleich.“ (stimmt). Die Begründung ist eine Referenz auf `boss.js:44` und lautet „Ein Uhrenstand bei einem Ereignis ist ein Messwert – gleich in allen Systemen.“ Das ist unscharf und reibt sich mit dem Merksatz „Gesetze gleich, nicht Messwerte“. Vorschlag für beide Stellen und den Hint `:46`: „Die Anzeige einer Uhr bei einem Ereignis ist selbst ein Ereignis (Ablesung am Ort der Uhr); darüber sind sich alle Systeme einig.“
- **N2** Memory, leicht mehrdeutig: `w1-vl` „Eff. Geschwindigkeit längs“ ($c + v$ bzw. $c − v$) und `w1-add`/`w8-gal` „Klassische Geschwindigkeitsaddition“ ($u' = u − v$) können zusammen kommen. Auch $c ± v$ ist eine klassische Addition.
- **N3** `public/js/w7/errors.js`: „Rote Zwerge leben länger, als das Universum alt ist.“ Die Aussage stimmt. Die Begründung „weit über 100 Mrd. Jahren“ gilt aber nur für die leichten Roten Zwerge; die schwersten (≈ 0,5 M☉) liegen bei einigen 10 Mrd. Jahren. Das ist bestehender Inhalt.
- **N4** Bei den Aussagen aus der Welt-2-Fehlerjagd steht nach dem entfernten Präfix ein Nebensatz für sich, z. B. „Stimmt nicht. Weil unter der Wurzel …“. Das ist nur Stil, die Physik stimmt.
- **N5** Zufallsaufgaben in Runde und Generalprobe werden als JSON gespeichert. Nach dem Neuladen fehlen deshalb die `checks`, also die Hinweise zu typischen Fehlern. Antwort, Toleranz, Einheit und Lösungsweg bleiben erhalten, und `numq` fängt das ab (try/catch). Das Verhalten ist wie beim Fehlerheft und nur ein Hinweis.
- **N6** Nicht Physik: `zettel.js` und `zettel-data.js` stehen in diesem Arbeitsverzeichnis noch nicht in `index.html`, und `w10.js` hat keinen Modus `zettel`. Die Verdrahtung liegt im Branch `zettel-22`.

**Geprüft ohne Befund**
- Die 20 abgeleiteten Aussagen samt Begründungen (w3 ×3, w4 ×4, w5 ×2, w6 ×3, w7 ×2, w8 ×2, w9 ×4). Besonders nachgerechnet: 447 m, 1073 K, $5{,}2^{3/2} ≈ 11{,}9$ a, Radar $2·v/c·f$, Stab nach hinten gebogen, Uhr beim Anflug gesehen schneller (Dopplerfaktor > 1), Corioliskraft am Äquator nach Norden = 0 ($v ∥ ω$).
- Neue Formeln:
  - `w3-vsim` $v = c^2Δt/Δx$: folgt aus $Δt' = γ(Δt − vΔx/c^2) = 0$. Beispiel 300 m / 0,5 µs ⇒ 0,5 c ✓. Die Zeile in `spick.js:60` stimmt.
  - `w6-mitte` $X = x/(1 − v/c)$: aus $cτ = x + vτ$; die Enden liegen exakt auf einer Hyperbel ✓.
  - `w7-kelvin`, `w7-ratio`, `w7-sb` (Notiz: 100-mal so hell ⇒ 10-facher Radius, doppelt so heiß ⇒ 16-fache Strahlung pro Fläche ✓).
  - `w9-flaeche` $r_P v_P = r_A v_A$: Erdwerte 147,1 · 30,3 ≈ 152,1 · 29,3 ✓.
- Die `memo`-Texte von w1-lf, w3-lead, w3-order, w3-vsim, w8-cor, w9-erato und w9-flaeche. Sonst gilt der Titel als Bedeutung. Außer M1 und N2 sind alle Paare je Runde eindeutig.
- Die Texte in `w10/*.js` (Intro, Moduskarten, Prüfer-Texte, Sterne- und Ergebnistexte, Notenschlüssel, Schwachstellen-Karte): keine Physik-Aussagen, die Sprachregeln sind eingehalten.
- Sprachregel-Suche über alle Pool-Texte („um γ“, „bewegter Beobachter“, „sehen“ in Welt 1–4): keine Verstöße.

## 3. Zettel

**Abgleich mit dem Auftrag:**
- Der Wortlaut ist gleich. Laut maschinellem Wortvergleich fehlen nur die Überschriften und der Arbeitshinweis „Standardzahlen; nutzt Welt 4 Buchzahlen …“; der ist durch das Schild „Standardbeispiel“ ersetzt.
- Vollständig sind 12 Sätze, 9 Karten, 29 Warum-Fragen und 12 Tabellenzeilen.
- Bonus ist 6-mal markiert (W3 ×2, W4, W5, W6, W9), über `rx()` in `zettel.js:92`.
- Alle Zahlen sind gegen die Welten nachgerechnet und stimmen: 0,4/0,02 Streifen, 659 m, 49 µs, 14,7 km, 447 m, 80/125 m, 3/2,4 m, 10/6 J, 4,8 Lj, 20/12 J, 12,8 J, 4c, 1,25/0,25 J, 500 nm bei 5800 K, 800 km, 40 000 km, 0,866 c. Die Formeln stimmen mit dem Formelheft überein, die Umstellungen der Tabelle sind richtig.

**Vom Bauer gemeldete Widersprüche:**
1. **W8, Kugel auf der Drehscheibe** (`AUFTRAG.md:302`, `zettel-data.js:288`): Kein direkter Widerspruch, aber der Zettel ist verkürzt. Mitrotierend wirken auf die bewegte Kugel Zentrifugal- **und** Corioliskraft. Die Zentrifugalkraft erklärt das „nach außen“, die Corioliskraft das Zurückbleiben hinter der Drehung. Welt 8 hat physikalisch recht.
2. **W5, Sirene „springt“** (`AUFTRAG.md:211`, `zettel-data.js:193`): Ein **echter inhaltlicher Widerspruch**. Einen Sprung gibt es nur für ein Ohr direkt an der Fahrbahn ($d = 0$). Mit seitlichem Abstand zählt $v·\cos θ$, und der Ton fällt rasch, aber stetig. Welt 5 hat recht und fragt genau das ab (`labor.js:100–102`); der Zettel führt dort zur falschen Antwort. Vorschlag: „Direkt an der Fahrbahn springt er; mit seitlichem Abstand fällt er rasch, aber ohne Sprung.“
3. **W6, Strecke $D$** (`AUFTRAG.md:247`, `zettel-data.js:233`): Nur Notation, die Herleitung stimmt. $D$ kollidiert mit dem Dopplerfaktor $D$ in `bullauge.js`; besser $s$ wie in der Welt.
4. **W8, $F_C$ gegen $F$** (`AUFTRAG.md:309`, `zettel-data.js:297`): Nur Notation. Formel und Bedingung $v ⟂ ω$ stimmen. Formelheft und Spickzettel schreiben $F$.
5. **W6, „schneller Beobachter“** (`AUFTRAG.md:236`, `zettel-data.js:220`): Nur Wortwahl, betrifft die Sprachregel. Die Aberration hängt von der Relativgeschwindigkeit zu den Sternen ab; „schneller Beobachter“ klingt nach absoluter Bewegung. „Sehen“ ist hier erlaubt, weil es ein optischer Effekt ist. Vorschlag: „Bei hoher Geschwindigkeit relativ zu den Sternen drängen sich diese für den Beobachter nach vorne.“
6. **W3, „erscheinen“** (`AUFTRAG.md:148`, `zettel-data.js:124`): Wortwahl mit physikalischem Gewicht. Die Reihenfolge ist **gemessen** verschieden; „erscheinen“ legt nahe, es sei nur Schein oder Laufzeit. Genau das ist die Falle von Welt 3. Welt 3 hat recht: „Die Reihenfolge hängt vom IS ab.“

Der Auftrag ist zusätzlich in sich uneinheitlich: Welt 2 hat 5 Fallen, und Welt 3 hat keine Herleitung. Physikalisch ist das egal.

**Neu gefunden:**
7. **Satz 1** (`AUFTRAG.md:45`, `zettel-data.js:14`): „Kein Experiment kann eine absolute **Bewegung** feststellen.“ Welt 1 schreibt überall „absolute **Geschwindigkeit**“ (`sorter.js:14`, `spick.js:44`). Bewegung schließt Beschleunigung ein, und die ist messbar und absolut; das steht auf demselben Zettel (W4, W8). Welt 1 hat recht.
8. **W6, hyperbolischer Stab** (`AUFTRAG.md:233`, `zettel-data.js:217`): Hier fehlt „**quer** zur Flugrichtung“ (vgl. Welt 6, `spick.js:20`). Ein Stab, der längs fliegt, wirkt gerade und nur gestreckt. Inhaltlich unvollständig.
9. **W2** (`AUFTRAG.md:94`, `zettel-data.js:67`): „$v > c$ ist nicht reell“. Gemeint ist, dass $γ$ nicht reell ist; so schreibt es Welt 2 (`errors.js:93, 97`). Nur Wortwahl, Welt 2 hat recht.
10. **W3, Bonus $Δt' = γ(Δt − vΔx/c^2)$** (`AUFTRAG.md:149`): Diese Formel steht in Welt 3 nicht, die Ergebnisse passen aber zu w3-order und w3-vsim. Der Strich bedeutet hier „anderes IS“, in Welt 2 dagegen „Eigenzeit in RS1“; der Zettel warnt selbst davor (W2, Fallen). Nur zur Kenntnis.
11. **W1, Warum „Boot quer“** (`AUFTRAG.md:72`): Die Antwort erklärt nur, warum das Boot längs langsamer ist als in ruhendem Wasser. Quer verliert es auch Zeit (Faktor $γ$ statt $γ^2$). Welt 1 sagt dasselbe (`boot.js:51`). Kein Widerspruch, nur verkürzt.

## 4. Pool-Treue

- **Referenzen:** Alle Welten 1–9 haben einen Identitätstest „Keine Kopie“ (`test/w1–w9-review.test.mjs`), alle grün. Die Generatoren rufen dieselben Bausteine wie die Modi auf (`calcOf`, `build`, `numOpts`, `numOf`, `taskOf`, `question`, `polarisQ`, `V_GEN`).
- **Umwandlung:**
  - `KKReview.data` entfernt nur die Pool-Felder (`m`, `world`, `mode`, `key`, `gen`, `derivation`, `memo`, `memoGroup`, `weight`, `origin`) und macht eine flache Kopie. `answer`, `tol`/`rel`, `unit`, `solution`, `checks`, `hint`, `explain`, `opts` (`ok`/`why`), `steps` und `gaps` bleiben unverändert.
  - Bei Modi, die `numq` mit einzelnen Feldern aufrufen (w3 lamp/clocks/length, w5 kit, w7 `numOpts` mit rel 0,02, w8 boss/drehscheibe/kraefte/wetter, w9 kepler/planetarium/eratos mit rel 0,02), ist die wirksame Toleranz gleich wie in Welt 10. Abgeglichen habe ich das für alle 128 Rechen-Einträge.
  - `W10.stmtData`: Für alle 138 Aussagen bleibt `ok` unverändert, die Begründung steht nur an der richtigen Option, das Präfix wird sauber entfernt, und keine Begründung widerspricht ihrem Knopf.
- **Stichproben** (node vm, `W10.dataOf`):
  - je 2 Ziehungen von w2 (station, myon, flugzeug), w3 (v-gleichzeitig und 4 feste Aufgaben), w4 (trip, station, twins, garage), w5 (soundSource, soundInverse, radar, galaxyV, umkehr), w6 (flug, uhr, photo, blink), w7 (starT2L, glowC, ratio, temperatur), w8 (zug, liftAn, chain, coriolis) und w9 (kT, moonA, eU, polarstern-abstand), von Hand nachgerechnet
  - Welt 1 hat keine Generatoren; dort habe ich alle 7 festen Aufgaben nachgerechnet
  - zusätzlich 14 Generatoren × 300 Ziehungen automatisch nachgerechnet: 0 Abweichungen. Einheit, Toleranz (rel 1–2 % bzw. absolut, z. B. 0,4 µs) und Lösungsweg „Größe = Ansatz = Ergebnis“ passen.
- `W10.rounds.selfTest` mit je 100 Runden (Blitz, Stimmt’s?, Rechen-Mix, Memory, Generalprobe): alle in Ordnung.

**Urteil:** Die Pools sind treu. Es sind Referenzen; Antwortschlüssel, Toleranzen, Einheiten und Lösungswege kommen unverändert in Welt 10 an.
