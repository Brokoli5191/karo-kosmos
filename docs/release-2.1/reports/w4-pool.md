# Welt 4 · Aufgaben-Pool für Welt 10 (Release 2.1)

Branch `pool-w4`, Commit `63e0fea` („Add review pool for world 4“). Bericht im Folge-Commit.

## Mengen (review-check, `KK_WORLD=w4`)

```
Welt  mcq    num    order  gap    state  wahr   falsch expl   Herl
w4    10     9      0      0      14     9      5      3      0
Memory: 3 Formeln

Alles in Ordnung.
```

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| Pool-Prüfung Welt 4 ohne Befund | `scripts/review-check.cjs` | `KK_URL=http://localhost:8774/ KK_WORLD=w4` → „Alles in Ordnung.“ | bestätigt |
| Alle Tests grün, neue Pool-Tests (Mengen, Format, Generatoren 30×, Verweis statt Kopie, ein Satz je why, keine Doppelten) | `test/w4-review.test.mjs` | `node --test` → 350 pass, 0 fail | behoben |
| Bestehende Tests an verschobene Daten angepasst, gleich streng (Comic-Kontext heißt `task`; Hinweis-Leck-Prüfung zählt die zwei herausgezogenen Rechenfragen weiter mit, weiterhin ≥ 8) | `test/w4.test.mjs:216`, `test/w4.test.mjs:386` | Diff im Commit | behoben |
| Umgebaute Modi durchgespielt: Comic Bild 1–3, Raumschiff Frage 3–4, Garage Frage 9 (erst falsch, dann 0,6; Regler wird frei), Gericht Fall 4–5, Rezept Schritt 1–2, Fehlerjagd und Boss geöffnet. Je Rezept-Generator eine Karte mit `numq(KKReview.data(gen()))` gebaut | Playwright, Port 8774 | Konsole sauber (nur `/api/progress` 404, kein Worker am statischen Server); Screenshots `/tmp/claude-0/s/706417623689/scratchpad/shots/` | bestätigt |
| Layout auf den umgebauten Modi | `scripts/layout-check.cjs` | `KK_ROUTES=w4-comic,w4-rezept,w4-garage,w4-raumschiff,w4-gericht,w4-errors,w4-boss` → 4 Varianten, 0 Befunde | bestätigt |

## Herausgezogene Arrays und Meldungen

Reines Umbauen: Texte, Schlüssel, Zahlen, Toleranzen, Reihenfolge und `parts`-Schlüssel unverändert.

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| Rezept: Kartentext (Situation + Bekanntes + Frage) als `cardText(task, i)` herausgezogen; der Modus und die Generatoren benutzen ihn | `public/js/w4/rezept.js:237` | `make()` beginnt mit `cardText(task, i)` | behoben |
| Rezept: vier Generatoren `{ m: 'rezept', key, gen }` (trip, station, twins, garage), je Aufruf neue Zahlen aus derselben Vorlage, gezogen wird ein Rechenschritt aus `DRILL` (trip τ / s_Schiff, station L / Δt₀, twins τ / Altersunterschied, garage Autolänge / Δt) | `public/js/w4/rezept.js:248`, `:260`, Meldung `:378` | Test: 200 Saaten je Vorlage, Schritt ist immer `num`; ≥ 10 Varianten in 40 Zügen | behoben |
| Garage: Mindestgeschwindigkeit als `QD.vmin` (Etikett und Regler-Satz bleiben beim Aufruf) | `public/js/w4/garage.js:22`, Meldung `:482` | `W4.data.garage.vmin` | behoben |
| Raumschiff: „Ist das ein Widerspruch?“ als `QD.clash`, Vorlauf 6,4 J als `QD.lead` | `public/js/w4/raumschiff.js:34`, Meldung `:369` | `W4.data.raumschiff` | behoben |
| Comic: Feld `ctx` der Vorhersage-Fragen heißt jetzt `task` (wie bei `mcq()`); Eigenlänge und Eigenzeit tragen `m: 'comic'` | `public/js/w4/comic.js:234`, `:245`, `:253`, Meldung `:449` | Modus: `task: askCap(P.q.task …)` | behoben |
| Gericht: Effekt-Fragen als `EFFECT_QS` (eine je Fall, mit Optionen und Hinweis); `alone: true` an den Fällen, deren Frage ohne Klage trägt | `public/js/w4/gericht.js:150`, `:61`, `:75`, Meldung `:250` | `effectCard` liest `EFFECT_QS[k]` | behoben |
| Fehlerjagd: `alone` = Zeilen ohne Szenenbezug; daraus `STATEMENTS` (falsche Zeile ⇒ `ok: false`, why = richtige Begründung; richtige Zeile ⇒ `ok: true`, why = ihr ok-Text) | `public/js/w4/errors.js:13`, `:125`, Meldung `:240` | Test prüft jede Aussage gegen ihre Karte | behoben |
| Boss: Meldung von MC, CALC und EXPLAIN mit `world: 'w4'` (Quellmodus über `mode`) | `public/js/w4/boss.js:10`, `:61`, `:106`, Meldung `:271` | 5 MC, 3 Rechnen, 3 Erklären | behoben |

## Pool-Inhalt

- **mcq (10):**
  - Comic: Eigenlänge, Eigenzeit (`comic.js:245`, `:253`);
  - Raumschiff: Widerspruch (`raumschiff.js:35`);
  - Gericht: Myonen im Myonsystem, zwei langsame Uhren (`gericht.js:61`, `:75`);
  - Boss: MC zu Zwillingen, Garage, Raumschiff, Comic und Fehlerjagd (`boss.js:29`–`53`).
- **num (9):**
  - 4 Rezept-Generatoren;
  - Garage `v_min` (`garage.js:23`);
  - Raumschiff Vorlauf (`raumschiff.js:42`);
  - Boss-Rechnen (`boss.js:69`, `:75`, `:78`).
- **statements (14, 9 wahr / 5 falsch):**
  - 10 aus der Fehlerjagd;
  - 2 aus dem Gericht;
  - 1 aus dem Comic;
  - 1 aus der Raumschiff-Tabelle.
- **explain (3):** Boss Garage, Zwillinge, Raumschiff (`boss.js:107`–`111`).

## Aussagen mit `origin` (keine `neu`, vier `abgeleitet`)

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| „Beschleunigung ist immer absolut und nicht relativ.“ (wahr); why = erster Satz der Begründung zu „Nur Zweistein …“ | Quelle `public/js/w4/comic.js:281` (Mitschrift-Satz), gemeldet `:452` | wörtlich aus der Mitschrift; why gekürzt | behoben |
| „Die Atmosphäre ist auch im Myonsystem 10 km dick.“ (falsch); why = Kernsatz der Begründung ohne „Genau.“ und „Das schafft das Myon.“ | Quelle `public/js/w4/gericht.js:69`, gemeldet `:253` | Aussage wörtlich (`CASES[3].assume[0].t`) | behoben |
| „Erd- und Sternuhr sind auch für die Besatzung synchron.“ (falsch); why = „Synchron sind sie nur im Erdsystem.“ (zweiter Satz der Begründung) | Quelle `public/js/w4/gericht.js:111`, gemeldet `:255` | Aussage wörtlich (`CASES[6].assume[0].t`) | behoben |
| „Was eine Uhr **bei** einem Ereignis anzeigt, ist in jedem System gleich.“ (wahr); why = Begründung der Boss-Option „Die Anzeige der Borduhr …“ (Verweis, keine Kopie) | Quelle `public/js/w4/raumschiff.js:230` (Tipp der Tabelle) und `public/js/w4/boss.js:44`, gemeldet `boss.js:276` | Satz wörtlich aus dem Tipp herausgelöst | behoben |

Die 10 Fehlerjagd-Aussagen sind Zeilen der Karten, unverändert (kein `origin`):

| Karte | Zeilen |
|---|---|
| [0] | 1 |
| [1] | 0, 1, 2 |
| [2] | 0 |
| [3] | 0, 1, 2 |
| [4] | 2 |
| [9] | 2 |

## Formel-Memory (`memo`-Texte: keine)

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| Keine `memo`-Texte: Die drei Titel tragen als Bedeutung (≤ 70 Zeichen) | `public/js/w4/w4.js:117`, `:120`, `:123` | review-check: „Memory: 3 Formeln“, keine Befunde | bestätigt |
| `w4-reise` ist eine Dreifach-Formel (Regel: `memo: false`) und bleibt trotzdem im Memory, sonst hätte Welt 4 nur 2 Formeln (Minimum 3). Abweichung, Entscheidung beim Lead | `public/js/w4/w4.js:117` | Paar: „Reise: Erdzeit, Bordzeit, Schiffsstrecke ⇔ t_Erde = s/v · τ = t_Erde/γ · s_Schiff = s/γ“ | offen |
| Keine `memoGroup` gesetzt. Keine W4-Formel ist für sich dieselbe Formel wie eine aus Welt 2. `w4-reise` enthält Zeitdilatation und Längenkontraktion, bräuchte also zwei Gruppen. Die Bedeutungen unterscheiden sich klar | `public/js/w4/w4.js:116` | review-check: keine Doppelten mit W4 | verworfen (keine gleiche Formel) |
| `w4-sprung` (2·v·L/c²) ist das Doppelte von `w3-lead` (v·L₀/c²): gleiche Idee, andere Formel. Keine Gruppe gesetzt | `public/js/w4/w4.js:123` | Formeln verschieden, Bedeutungen verschieden | offen (Lead) |
| Memory-Befunde anderer Welten (nur dort lösbar): w1-add/w8-gal, w1-gamma/w2-gamma, w1-lf/w2-lc, Bedeutung „Gamma-Faktor“ in w1/w2 | – | review-check ohne `KK_WORLD`, 4 Befunde, keiner mit w4 | offen (Welt 1, 2, 8) |

## Ausgelassene Aufgaben

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| Garage: alle anderen Fragen. Grund: Animation, Szene, E1/E2-Protokoll oder Frage davor; Urteil und Regler sind keine Prüffragen | `public/js/w4/garage.js` Q[0]–Q[7], Q[9] | „Spiel die Animation …“, „Schalte auf Autosystem …“ | verworfen (Modus nötig) |
| Raumschiff: Grund: Simulation (Q[0]), Tabelle (Q[1]), „Also: …“ (Q[4]) | `public/js/w4/raumschiff.js` | Text verweist auf Bilder bzw. Frage davor | verworfen (Modus nötig) |
| Zwillinge: alle Fragen. Grund: Simulation, rote Markierung, Regler, Bonus | `public/js/w4/zwillinge.js` | – | verworfen (Modus nötig) |
| Comic: Bild 1, 4–10 und Bonus-Bilder. Grund: Frage braucht die Bildunterschrift (Zahlen, „Also“, Vorhersage zum Bild) | `public/js/w4/comic.js:235`–`328` | z. B. „Wie lang ist die Strecke … in Zweisteins System?“ ohne v und Strecke | verworfen (Bild nötig) |
| Rezept: MC-Schritte. Grund: brauchen die Aufgabe, und `mcq` hat keinen Generator | `public/js/w4/rezept.js` | – | verworfen (Format) |
| Gericht: Annahme-Fragen und die übrigen Effekt-Fragen. Grund: brauchen die Klage | `public/js/w4/gericht.js` | „Welche Annahme des Klägers ist falsch?“ | verworfen (Kontext) |
| Boss: Grund: MC[0–2] und CALC[0–1] gehören zu Welt 1–3; Teil C ist eine Szene über fünf Schritte; CALC[3] („Gleiche Reise …“) braucht die Aufgabe davor | `public/js/w4/boss.js:11`–`23`, `:62`–`65`, `:72`, `:85` | `world ≠ 'w4'` bzw. Rückbezug | verworfen (andere Welt / Kontext) |
| Fehlerjagd, Zeilen mit Kontextzahlen, „Beide“, „Darum“, „Also“. Beispiele: Altersunterschied „≈ 13,3 J“, die 4,8-Lj-Zeilen, `v_min`-Kette | `public/js/w4/errors.js` | „Altersunterschied = t_Erde·(γ − 1) ≈ 13,3 J“ ohne t_Erde | verworfen (Kontext) |
| Doppelte Aussagen weggelassen: Gericht „Bremser“ entspricht Fehlerjagd [1] Z. 2, Gericht „Zweistein-IS“ entspricht Fehlerjagd [0] Z. 1 | `public/js/w4/gericht.js` | gleicher Inhalt | verworfen (doppelt) |

## Anforderungen an den Lead

| Befund/Änderung | Ort | Beleg | Status |
|---|---|---|---|
| Erklär-Aufgaben tragen die kurzen Boss-IDs `g`, `z`, `r`. Der Boss nutzt `'w4-boss-' + id` für Entwurf und DOM-ID. Welt 10 sollte `explainq` eine eigene ID je Welt geben (z. B. `w10-${w}-${id}`), sonst kollidieren Entwürfe und IDs über Welten hinweg | `public/js/review.js` (Welt 10), `public/js/w4/boss.js:228` | `explainq` speichert `Progress.draft(id)` | offen |
| Entscheidung zu `w4-reise` im Memory (Dreifach-Formel). Möglichkeiten: so lassen; ein Feld `memoTex` für eine Teilformel; oder Minimum 2 für Welt 4 | `public/js/w4/w4.js:117` | siehe Formel-Memory | offen |
| Generator-Fragen enthalten HTML (`<br>`, `**Bekannt:**`) und ein eigenes `label` („Sternreise · Standardbeispiel“). Welt 10 muss `q` mit `rich()` zeigen wie `numq`; das Etikett darf es überschreiben | `public/js/w4/rezept.js:255` | Screenshot `pool-trip.png`: Karte korrekt | offen |
| Wahre Fehlerjagd-Aussagen begründen mit „Stimmt: …“ (Originaltext). Falls „Stimmt's?“ selbst „Stimmt!“ voranstellt, doppelt sich das; Text bleibt laut Briefing unverändert | `public/js/w4/errors.js:125` | review-check `KK_LIST=1` | offen |
| Falls Welt 3 an `w3-lead` eine Gruppe setzt: entscheiden, ob `w4-sprung` sie mitbenutzt | `public/js/w4/w4.js:123` | – | offen |
