# Bericht Zusammenfassungszettel (Update 2.2)

Branch `zettel-22` (Worktree, Basis: lokaler WIP-Stand von Welt 10). Neu: `public/js/w10/zettel-data.js`, `public/js/w10/zettel.js`, `public/css/w10-zettel.css`, `test/zettel.test.mjs`, dieser Bericht. Verdrahtung im zweiten Commit: `public/js/w10/w10.js`, `public/index.html`, `public/js/screens.js`.

## Was gebaut ist

| Teil | Umsetzung |
|---|---|
| Seite | Modus `zettel` in Welt 10, Route `#w10-zettel`, `stars: false`, `music: 'calm'`, Icon `w10Zettel` (16×16, Karoblatt mit Textmarker, steht in `zettel.js`, weil Commit 1 nur neue Dateien hat) |
| 12 Sätze | immer sichtbar, nummeriert, ab 700 px zweispaltig |
| Welt-Karten | Welt 1–9, Pixel-Icon (`Sprites.img(WORLD_INDEX[i].icon, 2)`), Kernpunkte sichtbar, Knopf „Zur Welt“. Klappen im Stil der Warum-Klappe (`why`-Klassen, Klänge wie dort): „Warum?“, „Wie kommt die Formel zustande?“, „Fallen“ |
| Welt 4 | „Rezept für jede Aufgabe“ **sichtbar** über den Kernpunkten: Es ist das Werkzeug für jede Aufgabe der Welt, nur 6 kurze Zeilen, und steht im Auftrag vor dem Kern. Garage und Raumschiff tragen das Schild „Standardbeispiel“ (README, Welt 4) |
| Aufklappen | voll: Papier klappt nach unten auf (`rotateX`, `--dur-m`, `--ease-paper`); dezent: wie die Warum-Klappe; aus und `prefers-reduced-motion`: ohne Animation |
| Formeln umstellen | Tabelle mit 12 Zeilen; bis 620 px gestapelt (Beschriftung „Formel / Aufgelöst / Tipp“ je Zeile), nichts abgeschnitten |
| Karteikarten | 29 Warum-Fragen, Runde = 10 Karten. „Umdrehen“ dreht die Karte (voll: Flip `rotateY`, dezent: Überblenden, aus/reduziert: sofort, Timer in `Fx.stops`). Hinten Antwort, „gewusst“ / „nicht gewusst“ (≥ 44 px), „Frag Claude“. Ende: „x von 10 gewusst“, Liste der nicht gewussten, „Neue Runde“ |
| Reihenfolge | `KKZettel.order`: zuletzt nicht gewusst (älteste zuerst, damit keine dauerhaft hinten bleibt) → nie gesehen (Zettel-Reihenfolge) → gewusst, am längsten nicht gesehen zuerst |
| Speicher | nur `localStorage['kk.zettel']` (`{ v, seen: { id: { t, k } }, run }`), jeder Zugriff in try/catch, Fallback im Speicher. Kein `Store.data`, kein `Store.save()`, kein `stamp()` (daran hängen Fehlerheft und Orden), deshalb auch keine Änderung an `fehlerheft.js` nötig |
| Frag Claude | jede Warum-Frage auf dem Zettel und auf jeder Kartenrückseite: `askCtx(card, { world, task: q, about: q, feedback: 'Kurzantwort: ' + a, solved: true, lab: false }, false)` + `withFoot`. Auf der Vorderseite nicht, weil der Kontext die Antwort enthält |
| Drucken | Knopf → `window.print()`. Keine `<details>`: Die Klappen werden im Druck per CSS eingeblendet (`.why-body[hidden]` → `display: block !important`), der Zustand am Schirm bleibt unverändert. `@page zettel` A4, Rand 9/9/10 mm, 8,6 pt, Welt-Karten zweispaltig, Textmarker → fett mit grauer Unterstreichung, Bonus als umrandetes Schild, Topbar/Prof/Knöpfe/Karteikarten/Partikel/Dock ausgeblendet, auch aus Nachtpapier heraus schwarz auf weiß |
| Weltkarte | Knopf „Zusammenfassung“ in `map-quick` neben „Schnell wiederholen“ |

## Prüfung

| Prüfung | Ergebnis |
|---|---|
| `node --test` | 378 von 379 grün. Rot ist nur `test/erfolge.test.mjs` „21 Orden“: Die WIP-Basis hat 25 Orden (vorher schon rot, nicht von diesem Zettel) |
| `test/zettel.test.mjs` | 12 Sätze, Welt 1–9, Kernpunkte [4,5,5,3,5,5,4,5,5], Warum [4,4,3,3,3,2,4,3,3] = 29, Herleitung außer Welt 3, Fallen 2–4 (Welt 2: 5 laut Auftrag), Rezept nur Welt 4 mit 6 Schritten, 12 Tabellenzeilen, alle `$`, `==`, `**` und TeX-Klammern paarig, Reihenfolge als reine Funktion, kein Schreiben in `Store.data` |
| Wortlaut | Wortvergleich mit „Inhalt des Zettels“: kein Wort auf dem Zettel, das im Auftrag fehlt; alle mehrstelligen Zahlen gleich oft. Es fehlen nur die Überschriften (die setzt die Seite) |
| Playwright 360×800 und 1440×900, hell/dunkel, fx voll/aus | kein horizontales Scrollen, keine Elemente mit `scrollWidth > clientWidth`, zu und mit allen Klappen offen. Konsole: nur 404 auf `/api/progress` (lokal kein Worker) |
| `layout-check.cjs` (`KK_ROUTES=w10-zettel`) | keine Befunde |
| `sharp-check.cjs` | alle Sprites scharf |
| Karteikarten | zwei Runden durchgespielt (Karten 1, 4, 7, 10 nicht gewusst): Bilanz „6 von 10 gewusst“, nächste Runde beginnt mit genau diesen 4, danach 6 nie gesehene; Runde 3 beginnt mit der ältesten nicht gewussten. `localStorage['kk.zettel']` gefüllt, `Store.data` vorher/nachher identisch (JSON), 0 Aufrufe von `Store.save`, kein `fetch` |
| Effektstufen | voll: Klappe `ztFold`, Karte `ztFlipOut`; `prefers-reduced-motion`: `Fx.level() = aus`, keine Animation, Rückseite sofort |
| Druck | **4 Seiten A4** (Chromium `page.pdf`, hell und aus Nachtpapier gleich). Alle 26 Klappen offen; Klappenzustand am Schirm nach dem Druck unverändert. Seiten 1–3 Welt-Karten, Seite 4 die Tabelle (gut eine halbe Seite Reserve) |

## Zahlen der Welten

Keine Anpassung nötig: Jede Zahl der Kernpunkte stimmt mit den Welten überein. Welt 4 benutzt dieselben Standardzahlen und kennzeichnet sie als Standardbeispiel:
- Garage 4 m, Auto 5 m, 0,8 c, γ = 5/3: `public/js/w4/spick.js:14-17`, Schild `public/js/w4/garage.js:68`
- Stern in 8 Lj, 0,8 c, 10 J / 6 J / 4,8 Lj: `public/js/w4/spick.js:22-25`, Schild `public/js/w4/raumschiff.js:68`
- Sprung 12,8 J (Bonus): `public/js/w4/comic.js:298`, `public/js/w4/boss.js:110`

## Widersprüche Auftrag ↔ Welt (Auftragstext übernommen, nicht angepasst)

1. **Welt 8, Kugel auf der Drehscheibe:** `AUFTRAG.md:302` „Im mitrotierenden System sieht das wie ein Wegfliegen nach außen aus. Dafür braucht man die Zentrifugalkraft als Scheinkraft.“ ↔ `public/js/w8/spick.js:34` „Die Kugel driftet nach außen und bleibt hinter der Drehung zurück (Zentrifugal- und Corioliskraft).“, ebenso `public/js/w8/physics.js:769-770` (Zentrifugal- **und** Corioliskraft als Scheinkräfte auf die bewegte Kugel). Der Auftrag nennt nur die Zentrifugalkraft.
2. **Welt 5, Sirene:** `AUFTRAG.md:211` „Beim Vorbeifahren springt er.“ ↔ `public/js/w5/spick.js:26` „Mit seitlichem Abstand zählt nur v·cos θ (zum Ohr hin): Der Ton fällt rasch, aber ohne Sprung.“ und `public/js/w5/labor.js:100-102` (richtige Antwort „rasch ab, aber ohne Sprung“). Der Sprung gilt nur für das Ohr direkt am Straßenrand.
3. **Welt 6, Bedeutung von D:** `AUFTRAG.md:247-250` „Die Strecke D dauert D/v. … v_schein = D/(D/v − D/c)“ ↔ Welt 6 nennt die Strecke `s` (`public/js/w6/ueberlicht.js:219` „die Strecke s = v·Δt“, `public/js/w6/errors.js:58`) und benutzt `D` für den Dopplerfaktor (`public/js/w6/bullauge.js:218` „Dopplerfaktor D = √((1 + v/c)/(1 − v/c))“, `:238`).
4. **Welt 8, Formelzeichen:** `AUFTRAG.md:309` „F_C = 2·m·v·ω“ ↔ `public/js/w8/spick.js:38` „F = 2·m·v·ω“ und `public/js/w8/w8.js:47` (Formelheft `F = 2·m·v·ω`). In `public/js/w8/physics.js:769` heißt sie `F_C`; die Welt ist selbst uneinheitlich.
5. **Sprachregel, Welt 6:** `AUFTRAG.md:236` „Für einen schnellen Beobachter drängen sich die Sterne nach vorne (Aberration).“ ↔ `README.md:67` „Statt „bewegter Beobachter“: „der Beobachter, relativ zu dem sich X bewegt“.“ Welt 6 sagt „bei hoher Geschwindigkeit des Raumschiffs“ (`public/js/w6/bullauge.js:209`).
6. **Sprachregel, Welt 3:** `AUFTRAG.md:148` „… können je nach System in anderer Reihenfolge erscheinen.“ ↔ `README.md:67` „Relativistische Effekte werden gemessen, nicht „gesehen“.“ Welt 3 sagt „Die Reihenfolge hängt vom IS ab“ (`public/js/w3/boss.js:77`).

Im Auftrag selbst:
- `AUFTRAG.md:16` „Fallen: 2 bis 4 typische Fehler“ ↔ Welt 2 hat 5 Fallen (`AUFTRAG.md:125-129`). Alle 5 übernommen.
- `AUFTRAG.md:13` „In jeder Welt-Karte drei aufklappbare Bereiche“ ↔ Welt 3 hat keinen Abschnitt „Wie kommt die Formel zustande?“ (`AUFTRAG.md:133-157`). Die Karte hat dort nur „Warum?“ und „Fallen“; nichts erfunden.

## Offene Punkte

- Die sechs Widersprüche oben entscheiden (der Zettel zeigt den Auftragstext).
- Welt 3 ohne Herleitung, Welt 2 mit 5 Fallen: so lassen oder den Auftrag ergänzen.
- WIP-Basis: Das Sprite `w10Blitz` fehlt, deshalb hat „Schnell wiederholen“ auf der Weltkarte kein Icon, „Zusammenfassung“ schon. `test/erfolge.test.mjs` erwartet 21 Orden, die Basis hat 25.
- Druck geprüft in Chromium. Andere Browser brechen anders um; Reserve auf Seite 4 gut eine halbe Seite.
- Version, Changelog (`core.js`) und der Physik-Abgleich laut Auftrag gehören zum Lead.

## Korrekturen 2.2.1 (vom Auftraggeber freigegeben)

Nach der Physik-Prüfung (docs/release-2.1/reports/physik-w10.md) weicht der Zettel an diesen Stellen bewusst vom Auftragstext ab:

- Satz 1: „absolute Geschwindigkeit“ statt „absolute Bewegung“ (wie Welt 1; Beschleunigung ist messbar).
- Welt 2: „für v > c ist γ nicht reell“ statt „v > c ist nicht reell“.
- Welt 3: Reihenfolge „gemessen werden“ statt „erscheinen“.
- Welt 5: Sirene fällt mit seitlichem Abstand rasch, aber ohne Sprung (wie w5/spick.js und w5/labor.js); Sprung nur direkt an der Fahrbahn.
- Welt 6: hyperbolischer Stab „quer zu seiner Flugrichtung“; Herleitung mit s statt D (D ist in Welt 6 der Dopplerfaktor); Aberration aus Sicht des Raumschiffs (Sprachregel).
- Welt 8: Drehscheibe mit Zentrifugal- und Corioliskraft; Corioliskraft als F = 2·m·v·ω wie im Formelheft.
