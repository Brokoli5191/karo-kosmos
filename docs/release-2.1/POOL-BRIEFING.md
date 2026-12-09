# Briefing Welt-Agent wN: Aufgaben-Pool für Welt 10

Lies zuerst: `docs/release-2.1/AUFTRAG.md`, `README.md` (Regeln für neue Welten), `public/js/review.js` (Kopfkommentar = Vertrag).
Allgemeine Regeln aus `docs/release-2.0/AGENTS.md` gelten (Dateieigentum, Bericht, kein Push), mit diesen Anpassungen.

## Ziel
Deine Welt meldet einen Aufgaben-Pool an: `registerReview('wN', { mcq, num, order, gap, statements, explain })`.
Welt 10 baut daraus Blitzrunde, Rechen-Mix, Stimmt's?, Formel-Memory und Generalprobe.

## Dateien
Nur `public/js/wN/*`, `test/wN-review.test.mjs` (neu, optional) und dein Bericht `docs/release-2.1/reports/wN-pool.md`.
Alles andere (Kern, `index.html`, `review.js`) gehört dem Lead. Brauchst du dort etwas: „Anforderungen“ im Bericht.

## Regeln
1. **Keine Kopie.** Der Pool verweist auf dieselben Datenarrays (dieselben Objekte), die deine Modi benutzen.
   - Stecken Aufgaben heute in einer Render-Funktion (Objektliterale im `registerMode`-Callback, in Schleifen, in `qFlow`-`make`),
     ziehst du sie in ein Datenarray auf Datei- bzw. IIFE-Ebene. Modus und Pool benutzen dann dieses Array.
   - Das ist ein reines Refactoring: Verhalten, Texte, Reihenfolge, Zwischenstände (`parts`-Schlüssel) bleiben gleich.
   - Filtern (`.filter(...)`) ist erlaubt, Abschreiben nicht.
2. **Inhalt bleibt.** Texte, Antwortschlüssel, Zahlen, Toleranzen und Einheiten bestehender Aufgaben änderst du nicht.
   - Eine Aufgabe, die ohne ihren Modus nicht verständlich ist, kommt nicht in den Pool. Sie wird nicht umgeschrieben.
   - Nicht verständlich heißt hier: Sie verweist auf Simulation, Regler, Bühne, Comic-Bild, „oben“, „hier“, „die Uhr links“ oder eine vorige Frage.
3. **Quellmodus.** Jede Pool-Aufgabe trägt `m` (oder das schon vorhandene Feld `mode`): den Modus deiner Welt, in dem man sie übt.
   - Daran hängen der Knopf „Hier üben“ und das Fehlerheft.
   - Aufgaben aus der Schularbeit, die schon `world`/`mode` tragen, behalten diese Felder.
   - Aufgaben mit `world` ≠ deiner Welt (Wiederholungsteil) kommen **nicht** in deinen Pool. Die andere Welt meldet ihren Stoff selbst.
4. **Arten** (Format siehe `review.js`):
   - `mcq`: Optionen wie für `mcq()`, genau eine richtige Antwort, jede Option mit `why`, `task` für Frag Claude, falls vorhanden.
   - `num`: Optionen wie für `numq()` mit `unit` aus `UNITS`, `tol`/`rel` und `solution`.
     - Zufallsaufgaben als Generator `{ m, key, gen: () => ({ …numq-Optionen… }) }`.
     - Der Generator ist dieselbe Funktion bzw. dieselben Daten, die dein Modus zum Ziehen benutzt. Jeder Aufruf liefert neue Zahlen und den passenden `solution`.
     - `checks` (Funktionen) sind erlaubt.
   - `order`: Herleitungen wie für `orderq()`.
     - Nur Welt 1 und 2: die Herleitungen der Schularbeit bzw. des Herleitungs-Modus mit `derivation: true` (Teil C der Generalprobe).
   - `gap`: Lückentexte wie für `gapq()`, nur eigenständig verständliche.
   - `statements`: `{ m, t, ok, why }` für „Stimmt's?“.
     - `t` ist eine Aussage, die man allein beurteilen kann. `ok` ist `true` oder `false`. `why` ist **ein** Satz Begründung (bei falschen Aussagen: was stattdessen stimmt).
     - Quellen, in dieser Reihenfolge:
       - bestehende Aussagen deiner Welt, wörtlich: Fehlerjagd (`errors.js`), Sortierer, Merksätze, Spickzettel, Comic-Merksätze, Warum-Texte;
       - Fehlerjagd: Die fehlerhafte Aussage wird `ok: false`. Ihre Korrektur liefert das `why`.
     - Neue Texte nur, wo es nicht anders geht: die wahre Fassung einer Fehlerjagd-Aussage, abgeleitet aus Merksatz bzw. Spickzettel.
       - Markiere sie mit `origin: 'neu'`. Gekürzte oder zusammengezogene Fassungen markierst du mit `origin: 'abgeleitet'`.
       - Sie werden vom Physik-Agenten geprüft. Sprachregeln der README beachten („gemessen“, nicht „gesehen“, „um den Faktor γ“).
   - `explain`: die Erklär-Fragen deiner Schularbeit (`EXPLAIN`), Format wie für `explainq()` (`id`, `q`, `keys`).
5. **Mengen je Welt** (prüft `scripts/review-check.cjs`):
   - `mcq` ≥ 8, besser alle eigenständigen;
   - `num` ≥ 2, davon mindestens ein Generator, wenn deine Welt Zufallsaufgaben hat;
   - `statements` ≥ 8 (je ≥ 3 wahr und falsch, Ziel 10–16);
   - `explain` ≥ 1;
   - mindestens 3 Formeln fürs Memory.
6. **Formel-Memory** (in `wN.js`, Feld der Formel):
   - Standard ist der Titel als Bedeutung.
   - `memo: false` setzt du für Formeln, die als Paar nichts taugen: mehrere Formeln in einer, reine Zahlen, Texte ohne `tex`, Titel, der ohne Kontext nichts sagt.
   - `memo: 'kurze Bedeutung oder typische Situation'` (≤ 60 Zeichen, `origin` im Bericht) nur, wenn der Titel nicht trägt.
   - `memoGroup` setzt du, wenn dieselbe Physik in einer anderen Welt auch als Formel steht. Dann gilt höchstens eine pro Runde.
     - Gemeinsame Namen: `gamma`, `zeitdilatation`, `laengenkontraktion`, `doppler-klassisch`, `doppler-rel`, `rotverschiebung`, `wien`, `stefan-boltzmann`, `kepler3`, `zentripetal`, `coriolis`, `relgeschw`, `galilei` (klassische Geschwindigkeitsaddition).
     - Andere Namen mit Präfix `wN-`.
7. **Einbindung.** `if (typeof registerReview === 'function') registerReview('wN', { … });`
   - Steht am Ende der Datei bzw. IIFE, in der die Daten liegen. Mehrere Aufrufe je Welt sind erlaubt, sie werden angehängt.
   - `registerReview` verändert keine Objekte.
8. **Tests:** `node --test` bleibt grün. Bestehende Tests, die Daten per Regex aus dem Quelltext lesen, passt du an, wenn du Arrays verschiebst. Die Prüfung muss gleich streng bleiben.

## Prüfen
- Eigener Server: `python3 -m http.server 87N --directory public` (N = Weltnummer, Welt 1 = 8771 …).
- Pool-Prüfung: `KK_URL=http://localhost:87N/ KK_WORLD=wN node scripts/review-check.cjs`. Mit `KK_LIST=1` siehst du alle Aussagen und Memory-Paare. Muss „Alles in Ordnung“ melden.
- Modi, die du umgebaut hast, im Browser kurz durchspielen (Playwright): Konsole sauber, Fragen gleich wie vorher.
- `node scripts/layout-check.cjs` mit `KK_URL` und `KK_ROUTES` auf deine umgebauten Modi.

## Ende
- Committen im Worktree: Message Englisch, Imperativ, kurz, zum Beispiel `Add review pool for world N`.
- Bericht `docs/release-2.1/reports/wN-pool.md`:
  - Tabelle der Mengen (Ausgabe von review-check);
  - welche Arrays du herausgezogen hast (Datei:Zeile);
  - Liste **aller** Aussagen mit `origin` `neu` oder `abgeleitet` und ihrer Quelle (Datei:Zeile des Merksatzes bzw. Spickzettels);
  - alle `memo`-Texte;
  - ausgelassene Aufgaben mit Grund (in Gruppen);
  - Anforderungen an den Lead.
- Kurze Antwort (≤ 250 Wörter) mit Commit-Hash.
