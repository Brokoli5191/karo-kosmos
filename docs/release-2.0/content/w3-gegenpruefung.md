# Gegenprüfung: Welt 3 (Inhaltsbefunde)

Gegenprüfer (Opus) zu `docs/release-2.0/content/w3-befunde.md` · 08.12.2026 · Es wurde nichts geändert, nichts committet.

## Geprüfter Stand und Methode

- `public/js/w3/` ist identisch mit 6470599 (`git diff --stat 6470599 HEAD -- public/js/w3` leer). Für `firstStep` und den Hinweistext wurden `ui.js` und `core.js` von HEAD 5135567 verwendet. `firstStep` ist seit 6470599 unverändert.
- Physik mit `KKSim` aus `public/js/w3/physics.js` in Node nachgerechnet (`lamp`, `trainClock`, `proCheck`).
- Die Lösungswege liefen durch das echte `firstStep(solution, ok)` aus `ui.js:345`. `ok` ist dabei wie in `numq` (`ui.js:267`) gebildet, also mit Toleranz.
- **Gegenprobe der Korrekturen:** Alle unten vorgeschlagenen Texte (und die Korrekturen aus der W1/W2-Gegenprüfung) wurden in einer Kopie außerhalb des Repos eingesetzt. `node --test test/w1.test.mjs test/w2.test.mjs test/w3.test.mjs test/sound.test.mjs test/ui.test.mjs test/fehlerheft.test.mjs` lief dort mit **72/72 grün**. Im Repo selbst (HEAD 5135567): `node --test` 227/227 grün.

## Übersicht

| ID | Kurz | Status |
|---|---|---|
| w3-01 | Boss-Stamm: Licht aus der Mitte „in jedem IS“ gleichzeitig | **bestätigt** |
| w3-02 | Warum-Text: vordere Uhr „bis zum Eintreffen 200 ns“ | **bestätigt** |
| w3-03 | Zuglänge Frage 5: Hinweis ist ein Satzrest | **bestätigt** |
| w3-04 | Boss-Rechnungen 2 und 4 ohne „Größe = Ansatz = Ergebnis“ | **teilweise** |
| w3-05 | „Reihenfolge kann kippen nur wenn“ | **bestätigt** |
| w3-06 | „Bahnsteig-Sicht“ als Sprachregel-Verstoß | **widerlegt** |

Ergebnis: 4 bestätigt · 1 widerlegt · 1 teilweise.

---

### w3-01 · Fragestamm widerspricht dem Kern der Welt
- **Befund:** Der Stamm der Wiederholungsfrage behauptet, derselbe Lichtblitz aus der Mitte erreiche in jedem IS beide Uhren gleichzeitig. Genau diese Aussage markiert Welt 3 an anderer Stelle als falsch.
- **Ort:** `public/js/w3/boss.js:41` (Teil A, `world: 'w1', mode: 'sorter'`)
- **Beleg:**
  - `KKSim.lamp(100, .6)`: Im Bahnsteigsystem trifft das Licht aus der Zugmitte hinten nach **83,333 ns** und vorne nach **333,333 ns** ein. Im Zugsystem trifft es beide Enden nach **166,667 ns**. Dasselbe Licht kommt also nur im Ruhesystem der Uhren gleichzeitig an.
  - `clocks.js:33` führt „Licht aus der Mitte kommt immer gleichzeitig bei beiden an, egal in welchem System man es betrachtet“ als **falsche** Option, mit dem Warum „Nur in dem System, in dem die Mitte und die Uhren **ruhen**“.
  - Das Formelheft `w3.js:35` sagt: „Gilt in jedem IS mit **dessen eigenem** Licht und **dessen eigenen** Uhren.“
- **Widerlegungsversuch gescheitert:** Die wohlwollende Lesart wäre „in jedem IS, das man als Ruhesystem der Uhren wählt“. Der Stamm spricht aber mit bestimmtem Artikel von *dem* Lichtblitz und *beiden* Uhren. Das sind ein Ereignis und dieselben zwei Uhren in jedem IS, also wörtlich die Aussage aus `clocks.js:33`. Die Einschränkung, die Welt 3 selbst verlangt, fehlt. Antwortschlüssel und Warum-Texte bleiben richtig, falsch ist nur der Stamm.
- **Status:** bestätigt
- **Korrektur-Vorschlag:** `boss.js:41`
  alt: `q: 'Welche Aussage sorgt dafür, dass der Lichtblitz aus der Mitte in **jedem** IS beide Uhren gleichzeitig erreicht?'`
  neu: `q: 'Welche Aussage sorgt dafür, dass in **jedem** IS ein Lichtblitz aus der Mitte zwei Uhren, die in diesem IS ruhen, gleichzeitig erreicht?'`
  Das ist gleichwertig zum Vorschlag des Erstprüfers, aber ohne die Dopplung „zwischen zwei Uhren … beide Uhren“.
- **Changelog-Satz:** „Schularbeit Welt 3: Eine Frage behauptete, Licht aus der Mitte komme in jedem Inertialsystem gleichzeitig bei beiden Uhren an. Das gilt nur für Uhren, die im jeweiligen System ruhen, und so steht es jetzt da.“

### w3-02 · Warum-Text eines Ablenkers nennt eine falsche Laufzeit der vorderen Zuguhr
- **Befund:** Das Warum sagt, die vordere Uhr laufe „bis zum Eintreffen genau 200 ns weiter“. Vom Blitz bis zu ihrem Eintreffen sind es 266,7 ns, die 200 ns gelten nur zwischen den beiden Treffern.
- **Ort:** `public/js/w3/lamp.js:60` (Warum zur Option „Die vordere zeigt 250 ns mehr …“)
- **Beleg (`KKSim.trainClock(x′, t, 0,6)`):**
  - Vordere Uhr: beim Blitz **−100 ns**, beim hinteren Treffer (83,3 ns) **−33,3 ns**, beim vorderen Treffer (333,3 ns) **166,7 ns**.
  - Hintere Uhr: beim Blitz +100 ns, beim hinteren Treffer 166,7 ns.
  - Die vordere Uhr läuft vom Blitz bis zum eigenen Treffer **266,67 ns**, zwischen den Treffern **200 ns** (`proCheck.frontRuns`).
  - Wörtliche Lesart des Textes: Start beim Blitz −100 ns, plus 200 ns, ergibt **+100 ns ≠ 166,7 ns**.
- **Widerlegungsversuch gescheitert:** Richtig wäre der Text nur, wenn „startete … im Rückstand“ den Moment des hinteren Treffers meinte. „Startete“ verweist aber auf den Anfang, also den Blitz. Für genau diesen Moment nennt die Aufgabe die Werte +100/−100 ns (`task` Z. 56). Wer nachrechnet, kommt auf einen Widerspruch. Die richtige Option (Z. 58) formuliert es korrekt.
- **Status:** bestätigt
- **Korrektur-Vorschlag:** `lamp.js:60`
  alt: `why: 'Die vordere Uhr startete im Bahnsteigsystem $200\\,\\text{ns}$ im Rückstand und läuft bis zum Eintreffen genau $200\\,\\text{ns}$ weiter. Beim Eintreffen zeigen beide gleich viel.'`
  neu: `why: 'Die vordere Uhr liegt im Bahnsteigsystem $200\\,\\text{ns}$ hinter der hinteren und läuft in den $250\\,\\text{ns}$ zwischen den beiden Treffern genau $250/1{,}25 = 200\\,\\text{ns}$ weiter. Beim Eintreffen zeigen beide gleich viel.'`
  Der neue Text ändert weniger als der Vorschlag des Erstprüfers und behält Aufbau und Schlusssatz. Der W3-Test „Begründungen nicht doppelt“ bleibt grün.
- **Changelog-Satz:** „Lampen-Labor: Eine Begründung nannte die falsche Laufzeit der vorderen Zuguhr. Richtig ist: In den 250 ns zwischen den beiden Treffern läuft sie 200 ns weiter.“

### w3-03 · Zuglänge, Frage 5: Der Hinweis „So fängt die Rechnung an“ ist ein Satzrest
- **Befund:** Der Lösungsweg beginnt mit Fließtext. Nach einem Fehlversuch zeigt der Hinweis deshalb „Die vordere Uhr muss noch 200 ns“, einen abgebrochenen Satz ohne Ansatz.
- **Ort:** `public/js/w3/length.js:52`
- **Beleg:** `firstStep(solution, ok)` ergibt „So fängt die Rechnung an: Die vordere Uhr muss noch 200 ns“, mit und ohne Schutz gleich. Der Hinweis erscheint, sobald kein Check greift (`ui.js:295–298`), etwa bei der Eingabe 300. Welt 1/2 schreiben **19/19** Lösungswege mit einer Formel am Anfang. In Welt 3 beginnen 6 mit Text. 3 davon nennen im ersten `$…$` trotzdem eine Größe (`clocks.js:62`, `length.js:48`, `:64`), nur diese Stelle liefert einen Satzrest.
- **Widerlegungsversuch gescheitert:** Das Ergebnis wird nicht verraten, das stimmt. Aber der sichtbare Text ist grammatisch abgebrochen und enthält keinen Ansatz. Das verstößt gegen die README-Regel „Der Hinweis … zeigt ‚Größe = Ansatz‘“.
- **Status:** bestätigt
- **Korrektur-Vorschlag (minimal, Inhalt bleibt, nur umgestellt):** `length.js:52`
  alt: `solution: 'Die vordere Uhr muss noch $200\\,\\text{ns}$ (Zugzeit) laufen. Im Bahnhofssystem dauert das $γ·200\\,\\text{ns} = 1{,}25·200\\,\\text{ns} = 250\\,\\text{ns}$.'`
  neu: `solution: '$Δt = γ·200\\,\\text{ns} = 1{,}25·200\\,\\text{ns} = 250\\,\\text{ns}$. Die vordere Uhr muss noch $200\\,\\text{ns}$ (Zugzeit) laufen, im Bahnhofssystem dauert das um den Faktor $γ$ länger.'`
  Geprüft: Der Hinweis lautet dann „Δt = γ·200 ns“, ohne 250, mit und ohne Schutz gleich. Er wiederholt den `hint`, wie es auch `length.js:44` tut. Der Vorschlag des Erstprüfers funktioniert ebenfalls. Er führt aber die neue Bezeichnung $Δt_{Zug}$ ein, und „bis zum vorderen Schuss“ ist unscharf, denn gemeint ist die Zeit zwischen den beiden Schüssen.
- **Changelog-Satz:** „Zuglänge: Der Rechenhinweis nach einem Fehlversuch war ein abgebrochener Satz. Jetzt zeigt er den Ansatz Δt = γ·200 ns.“

### w3-04 · Boss-Rechnungen 2 und 4 ohne „Größe = Ansatz = Ergebnis“
- **Befund (Erstprüfer):** Die beiden Lösungswege beginnen mit einer Beschriftung statt mit einer Größe. Der Hinweis zeige deshalb ein Zwischenergebnis und keinen Ansatz, und das Zwischenergebnis sei jeweils der Wert eines typischen Fehlers.
- **Ort:** `public/js/w3/boss.js:76`, `:86`
- **Beleg:** `firstStep` liefert „Laufzeit: (240 m)/(0,3 m/ns) = 800 ns“ bzw. „Bahnhof: 200/1,25 = 160 m“. Das Endergebnis (200 ns bzw. 128 m) ist nicht enthalten, mit und ohne Schutz gleich. Es sind die einzigen zwei Lösungswege in Welt 1–3, deren erste Formel gar keine Größe nennt (Zählung siehe w3-03).
- **Bestätigt:** Die Form weicht von der README-Regel und von den Referenzwelten ab. Der Hinweis beginnt mit einem Wort-Etikett statt mit „Größe =“.
- **Widerlegt:**
  1. „Keinen Ansatz“: Der Hinweis enthält den Ansatz (240 m / 0,3 m/ns bzw. 200/1,25), nur ohne Symbol und mit angehängtem Zwischenwert.
  2. „Zwischenergebnis = typischer Fehlerwert“ ist kein Mangel. Der Hinweis erscheint nur, wenn **kein** Check gegriffen hat (`ui.js:296–298`: `c ? c.msg : step`). Wer 800 bzw. 160 eintippt, bekommt die Check-Meldung und nicht diesen Hinweis. Zwischenergebnisse im ersten Schritt sind ausdrücklich erlaubt (`test/ui.test.mjs:29` „Zwischenergebnisse bleiben“, Z. 43 `$γ = 1{,}25$`).
  Physik, Zahlen und Punkte sind nicht betroffen.
- **Status:** teilweise (reine Formangleichung, keine Inhaltskorrektur)
- **Korrektur-Vorschlag (minimal, nur Symbole ergänzt, Reihenfolge und Text bleiben):**
  - `boss.js:76`
    alt: `solution: 'Laufzeit: $\\frac{240\\,\\text{m}}{0{,}3\\,\\text{m/ns}} = 800\\,\\text{ns}$. Einschlag: $1000\\,\\text{ns} − 800\\,\\text{ns} = 200\\,\\text{ns}$.'`
    neu: `solution: '$t_L = \\frac{240\\,\\text{m}}{0{,}3\\,\\text{m/ns}} = 800\\,\\text{ns}$ (Laufzeit). Einschlag: $t_E = 1000\\,\\text{ns} − 800\\,\\text{ns} = 200\\,\\text{ns}$.'`
    Der Hinweis lautet dann „t_L = (240 m)/(0,3 m/ns)“.
  - `boss.js:86`
    alt: `solution: 'Bahnhof: $200/1{,}25 = 160\\,\\text{m}$. Zug: $160/1{,}25 = 128\\,\\text{m}$ (vorne …'`
    neu: `solution: '$L = 200/1{,}25 = 160\\,\\text{m}$ (Bahnhof). Zug: $d = 160/1{,}25 = 128\\,\\text{m}$ (vorne …'` (der Rest bleibt)
    Der Hinweis lautet dann „L = 200/1,25“.
  Beide im echten `firstStep` geprüft. Die Umstellungen des Erstprüfers (neue Rechenkette, Lösung rückwärts aufgerollt) gehen weiter als nötig.
- **Changelog-Satz:** „Schularbeit Welt 3: Zwei Lösungswege beginnen jetzt mit der gesuchten Größe, damit der Hinweis ‚So fängt die Rechnung an‘ den Ansatz zeigt.“

### w3-05 · Formel-Titel mit falscher Wortstellung und fehlendem Komma
- **Befund:** Der Titel lautet „Reihenfolge kann kippen nur wenn“. Richtig ist „nur“ vor dem Infinitiv und ein Komma vor dem Nebensatz.
- **Ort:** `public/js/w3/w3.js:39` (`w3-order.title`), `public/js/w3/spick.js:59`
- **Beleg:** Quelltext. Ein mit „wenn“ eingeleiteter Nebensatz wird durch Komma abgetrennt (amtliche Regelung, Kommasetzung bei Nebensätzen). Die Fokuspartikel „nur“ gehört zur Bedingung und steht im Mittelfeld: „kann nur kippen, wenn“. Die jetzige Stellung ist eine Lehnübersetzung von „can flip only if“. `grep -rn kippen test/` findet nichts, kein Test hängt am Titel.
- **Widerlegungsversuch gescheitert:** Formelheft-Titel sind Stichworte und dürfen verkürzt sein (vgl. „Hintere Uhr geht vor um (Bonus)“). Das fehlende Komma vor dem Nebensatz bleibt aber auch im Stichwort ein Rechtschreibfehler. Die Titel in Welt 1/2 sind durchwegs saubere Nominalphrasen.
- **Status:** bestätigt
- **Korrektur-Vorschlag:** `w3.js:39`: `title: 'Reihenfolge kann kippen nur wenn'` → `title: 'Reihenfolge kann nur kippen, wenn'`. `spick.js:59`: `'Reihenfolge kann kippen nur wenn: $$Δx > c·Δt$$'` → `'Reihenfolge kann nur kippen, wenn: $$Δx > c·Δt$$'`.
- **Changelog-Satz:** „Formelheft und Spickzettel Welt 3: Titel sprachlich korrigiert (‚Reihenfolge kann nur kippen, wenn‘).“

### w3-06 · „Bahnsteig-Sicht“ als Verstoß gegen „gemessen statt gesehen“
- **Befund (Erstprüfer):** „Das ist die Bahnsteig-Sicht.“ beschreibe einen Befund mit einem Wort des Sehens. Unsicher auch `comic.js:227` „Zuerst schauen wir aus dem **Zugsystem**“.
- **Ort:** `public/js/w3/boss.js:26`, `public/js/w3/comic.js:227`
- **Beleg (Widerlegung):** „Sicht“ ist in der Referenzwelt 2 der eingeführte Begriff für die Beschreibung in einem IS:
  - `w2/train.js:35`: Umschalter „Sicht Bahnhof“ / „Sicht Zug“
  - `w2/lightclock.js:55`, `:81`: „Sicht RS1/RS2“, „In beiden Sichten tickt die jeweils bewegte Uhr langsamer“
  - `w2/w2.js:21`: „beide relativistischen Sichten“
  - `w2/spick.js:35`: Merksatz „Aus der Sicht eines ruhenden Beobachters …“

  Die README-Regel betrifft Verben des Sehens für relativistische Effekte („gesehen“, „sieht“). Der W3-Test sperrt genau diese Formen (`test/w3.test.mjs:408`: „vom Bahnsteig aus gesehen“, „vom Bahnsteig ansehen“, „Foto vom Bahnsteig“), das Substantiv „Sicht“ im Sinn von Bezugssystem nicht. „Das ist die Bahnsteig-Sicht“ benennt das System, in dem die Aussage gilt, und schreibt keinen Effekt einer Wahrnehmung zu. `comic.js:227` ist eine Erzählformel zur Wahl des Systems, auch dort wird kein Effekt „gesehen“.
- **Status:** widerlegt
- **Korrektur-Vorschlag:** keiner. Eine Änderung würde Welt 3 von der Begriffswahl der Referenzwelt 2 entfernen.
- **Changelog-Satz:** entfällt.

---

## Hinweis zur Umsetzung (kein Befund)
Das Fehlerheft speichert von jeder falsch beantworteten Aufgabe eine **Kopie** der Aufgabendaten (`fehlerheft.js:34–45` `recipe`, Wiederholung aus `e.d`, Z. 116–122). Daraus folgt:
- **w3-01:** Die Korrektur ändert den Stamm und damit die Eintrags-ID (`idOf` hasht `q`). Schon gespeicherte Einträge zeigen beim Wiederholen weiter den alten Stamm.
- **w3-02 bis w3-04:** Warum-Texte und Lösungswege gehen nicht in die ID ein. Bestehende Einträge behalten trotzdem den alten Text.

Ob alte Einträge beim Laden aus den aktuellen Modusdaten aufgefrischt werden sollen, entscheidet der Lead (Lead-Datei).

Zum Klang-Hinweis des Erstprüfers (`w3Flash` mit `vary` = Standard): Seit Kern 4a52cab erzwingt `core.js:915` `vary: false` für alle `phys`-Klänge, damit erledigt. Siehe `w1w2-klaenge-gegenpruefung.md`, w12-03.
