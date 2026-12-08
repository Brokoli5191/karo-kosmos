# Pixel-Review Release 2.0 (Stand 6557943)

Opus-Review der Pixel-Art nach dem Merge aller 8 Gruppen auf `release/2.0`. Die Sprite-Dateien sind seit 5135567 unverändert.
Ich habe nur gelesen und gerendert, keine Sprite-Datei geändert und nichts committet.

**Methode**
- Server: `python3 -m http.server 8795 --directory public`. Playwright mit Init-Script (`karoKosmos.v1` mit onboarded, `kk.title`).
- Galerie `#sprites`, hell und dunkel, Skala 2 und 3: `/tmp/pixel-review/gal-{2,3}x-{prof,karo,michelson,w9tycho,symbole}-{light,dark}.png`.
- Kontaktbögen: jede Animation über `Sprites.strip`, Skala 6.
  - Untergrund hell: `#fbfcfa` / `#ffffff`. Untergrund dunkel: `#182031` / `#1f2840`.
  - Dateien: `/tmp/pixel-review/<gruppe>[-a|-b|-c]-{light,dark}.png`.
- Kontext:
  - Karte mit Karo, Skala 3: `ctx-karte-*.png`, `ctx-karte-low-*.png`.
  - Comic W1/W2, Figuren in Blasen: `ctx-w1comic-*`, `ctx-w2-*`, `ctx-comic-*`.
  - Alle Figuren nebeneinander, Skala 3 und 6: `lineup-s{3,6}-{light,dark}.png`.
- Textdumps je Frame: Bounding-Box, Waisenpixel, Pixel-Diff zum Vorframe, Farben.
- Palettenprüfung über 46 Sprites, 162 Animationen und 931 Frames: **0 Buchstaben außerhalb `PAL`**.

**Was gut ist:** Hauttöne `s`/`S` sind überall gleich, die Konturfarbe ist einheitlich, und keine Gruppe hat eigene Hex-Farben.
Bei allen Orden (Skala 2) und Karo (Skala 3, Karte) ist die Silhouette in beiden Themen klar.

**Format:** Befund (mit Fix-Vorschlag) · Ort · Beleg · Prio · Status.
- Prio `P1` = kaputt oder falsch, `P2` = deutlich sichtbar, `P3` = Kür.
- `fig.anim[i]` ist Frame i der Animation (0-basiert).
- „Lead“ heißt: Lead-Datei, die Pixel-Agenten nicht anfassen.

## Übersicht

| Gruppe | Urteil | P1 | P2 | P3 |
|---|---|---|---|---|
| prof | **nacharbeiten** | 0 | 4 | 5 |
| einstein | **nacharbeiten** | 0 | 4 | 4 |
| karo | **abgenommen** | 0 | 0 | 8 |
| figuren-a | **nacharbeiten** | 1 | 5 | 3 |
| figuren-b | **nacharbeiten** | 0 | 4 | 4 |
| items | **nacharbeiten** | 0 | 3 | 5 |
| knoten | **nacharbeiten** | 0 | 2 | 4 |
| orden | **abgenommen** | 0 | 0 | 5 |
| gruppenübergreifend / Lead | Anforderungen | 0 | 3 | 3 |

**Regel für alle Figuren-Gruppen (Sprung):**
- `motion.js:72` hebt nach **Frame 0** ab und landet auf `land`. Die Hocke gehört daher nur in Frame 0.
- Frame 1 bis `land-1` sind Luft-Frames: gestreckt, Arme hoch, nie gestaucht.
- Einstein und Karo machen das richtig. Prof, figuren-a und figuren-b nicht.

---

## Gruppenübergreifend (Anforderungen an den Lead)

| # | Befund | Ort | Beleg | Prio | Status |
|---|---|---|---|---|---|
| X-1 | Im Dunkelmodus ist `k` (`#1a1c33`) auf `#182031`/`#1f2840` fast unsichtbar, und die Auto-Kontur `#3b4057` ist zu schwach. Folgen: Saum und Füße der Büsten verschwinden beim Gehen, Knoten W5/W8/W9 sind nur noch Farbflecken, `arrowNext`, `note` und `pt.ink` gehen unter. Vorschlag: Im Dunkelthema eine helle 1-u-Außenkontur, entweder als Konturfarbe je Thema im Renderer (z. B. `G #5d6577` oder `#8a93b0`) oder per CSS mit `drop-shadow` in 4 Richtungen à `var(--u)`. Innen-`k` (Augen, Mund) bleibt. | `public/js/sprites.js:730`, `:847`, `:872`; Theme-CSS `public/css/base.css` | `/tmp/pixel-review/michelson-walk-dark-crop.png`, `ctx-karte-dark.png`, `knoten-a-dark.png`, `items-b-dark.png`, `lineup-s3-dark.png` | P2 | offen |
| X-2 | Nur Prof und Einstein haben Mienen-Sprites. `Figures.react/set('happy'\|'amazed'\|…)` sucht `<fig>_<mood>`, bei Karo und allen Nebenfiguren passiert dann nichts. Vorschlag: Fehlt `<fig>_<mood>`, auf die Animation zurückfallen (happy → `cheer`/`jump`, amazed → `amazed`, ponder → `ponder`, blink → `blink`). | `public/js/fx.js:376-389`, `public/js/sprites.js:734-766` | Code: `Sprites.info(fig + '_' + mood)`; `FIG_MOODS` hat nur `prof`, `einstein` | P2 | offen |
| X-3 | Wechsel zwischen Miene und Animation springt. Prof `amazed`-Miene: 2×2-Augen ganz schwarz plus schwarzes Mundquadrat. `prof.amazed`: weiße Augenringe. Einstein `amazed`-Miene: 1 Zeile `k`; Animation: 2×2 `k`. Vorschlag: Mienen aus dem letzten Frame der Animation ableiten, z. B. `prof.amazed[4]`. | `public/js/sprites.js:748`, `:755`; `public/js/sprites/prof.js:26-29` | `/tmp/pixel-review/prof-b-light.png` neben `gal-3x-prof-light.png` | P2 | offen |
| X-4 | Keine Figur hat Kopffreiheit, weil alle Basis-Sprites die volle Höhe füllen. „Strecken“ geht daher nur durch Wegschneiden einer Haarzeile (figuren-a `stretch`) oder gar nicht. Vorschlag: Leinwand je Figur oben um 1 Zeile erweitern (Option `pad` in `Sprites.info`/`strip`). | `public/js/sprites.js:847`, `public/js/sprites/figuren-a.js:56` | Bounding-Box-Dump: alle Basis-Frames `bbox.h == Sprite.h` | P3 | offen |
| X-5 | Die Sprung-Abhebe-Verzögerung ist fest auf 1 Frame. Optional `lift: n` in der Anim-Definition erlauben, dann bräuchten Figuren mit 2 Hockframes keinen Umbau. Die Gruppen sollen trotzdem selbst nachbessern (siehe PR-3, FA-4, FB-3). | `public/js/motion.js:72` | Rechnung: `delay = dur/n`, `md = (land-1)·dur/n/0.86` | P3 | offen |
| X-6 | Zweistein-Override `H:'#dfa000'` liegt außerhalb der `PAL`. Das ist vertretbar, weil es Lead-Code ist und nur an dieser einen Stelle vorkommt. Alternative: `H:'#f29b1d'` (= `Y`), damit alles in der Palette bleibt. | `public/js/screens.js:548` | `/tmp/pixel-review/zweistein-light.png` | P3 | offen |

**Proportionen (nur Hinweis, kein Auftrag):**
- Karo ist ganzkörperig mit 14×18 und Kopf 12 px breit.
- Die Erwachsenen sind Büsten mit 12×15/16 und Kopf 8–10 px, Prof hat 18×22.
- Nebeneinander wirkt Karo bewusst kindlich, mit großem Kopf: passt zur Protagonistin.
- Die Erwachsenen sind untereinander stimmig (gleiche Augenhöhe, gleiche Kopfbreite).
- Beleg: `lineup-s3-light.png`.

---

## prof (`public/js/sprites/prof.js`, 18×22, auch Zweistein)

| # | Befund | Ort | Beleg | Prio | Status |
|---|---|---|---|---|---|
| PR-1 | Im Blinzel-Halbframe `eyesHalf` verschwindet nur der weiße Glanzpunkt (5,7)/(11,7). Das Auge wird dadurch ein voller schwarzer 2×2-Block, wirkt also größer und dunkler statt halb zu. Das Blinzeln „pumpt“. Fix: Halb = Zeile 6 auf `S` (Lid), Zeile 7 auf `kk`; Zu = `eyesShut`. `ponder[6]` nutzt `eyesHalf` ebenfalls. | `prof.js:31`, `:204`, `:113` | `/tmp/pixel-review/prof-a-light.png` (blink), Dump `prof.blink[1]` Zeile 7 `sskks` statt `swks` | P2 | offen |
| PR-2 | Grübeln: Der Arm vor dem weißen Kittel ist aus `g/l/L/w` gemischt und liest sich bei Skala 3 als Rauschen, die Hand ist nicht als Hand erkennbar. Fix: Ärmel als geschlossene Fläche in `L` mit 1 px `g`-Kante nach außen; Hand 2×2 `s` mit `S`-Schatten unter dem Kinn. Keine `w`-Pixel im Arm. | `prof.js:101-104` (`ponderHand`, `ponderRise`) | `/tmp/pixel-review/prof-b-light.png`, `gal-3x-prof-light.png` | P2 | offen |
| PR-3 | Sprung: Frame 1 ist die **tiefste** Hocke (`squash 2`), läuft aber schon während des CSS-Abhebens, sodass Prof gestaucht nach oben fliegt. Fix: `jump = [squash(set(B,mouthOpen),2), set(B,armUpL,armUpR,mouthWide), jump[3], set(idleHair,armDiagL,armDiagR,mouthOpen), set(B,armUpL,armUpR,mouthOpen), squash(set(B,armOutL,armOutR,smile),2), squash(set(B,smile),1), set(B,smile)]`. `land: 5` bleibt. | `prof.js:75-84`, `:206`; `public/js/motion.js:72` | `/tmp/pixel-review/prof-a-light.png` (jump), Rechnung Abheben ab 100 ms = Frame 1 | P2 | offen |
| PR-4 | Gehen: Pro Halbschritt gibt es nur eine Saumkerbe (`stepA`/`stepB`) plus eine 1-px-Hand. Das `nod` ist vorhanden, aber der Schritt selbst ist bei Skala 3 kaum zu sehen und im Dunkelmodus gar nicht, weil der `k`-Saum verschwindet. Fix: Füße als 2×1 `N` unter dem Saum, abwechselnd vorne (1 px tiefer) und hinten. Armschwung mit 2 px Ärmel `L` plus Hand `s` statt 1 px. | `prof.js:67-72`, `:152-159`, `:211` | `/tmp/pixel-review/prof-c-dark.png`, `prof-c-light.png` | P2 | offen |
| PR-5 | Idle: `[B, idleHair, idleLow, idleLowHair]` lässt die Haarsträhne jeden Frame (4 fps) springen, das flackert. Fix: `[B, B, idleLow, idleLow, B, idleHair, idleHair, B]` (fps 4): Atmen mit Pause, Haar nur einmal. | `prof.js:63-66`, `:203` | `/tmp/pixel-review/prof-a-light.png` (idle) | P3 | offen |
| PR-6 | `amazed[2]`: Waisenpixel `h` bei (14,0) ohne Nachbarn, schwebt über dem Kopf. Fix: (13,0) statt (14,0) oder zusätzlich (14,1). | `prof.js:121` | Dump: Waisenpixel `amazed[2](14,0)h` | P3 | offen |
| PR-7 | `point`: die Zeigehand ist 1 px und bei Skala 3 nicht erkennbar. Fix: 2×2 `s` plus 1 px Zeigefinger. | `prof.js:189-200` | `/tmp/pixel-review/prof-c-light.png` (point) | P3 | offen |
| PR-8 | Toter Code `hemStride`/`stride` mit `void`. Löschen. | `prof.js:68-72` | Code | P3 | offen |
| PR-9 | Zweistein: Haar-Override `h`/`H` in Gelb. Im Dunkelmodus gut lesbar, im Hellmodus `H #dfa000` neben `S` recht nah. Keine Aktion für prof, siehe X-6. | `public/js/screens.js:548` | `/tmp/pixel-review/zweistein-light.png` | P3 | offen |

**Urteil prof: nacharbeiten** (PR-1 bis PR-4).

---

## einstein (`public/js/sprites/einstein.js`, 12×15)

| # | Befund | Ort | Beleg | Prio | Status |
|---|---|---|---|---|---|
| EI-1 | Der „O“-Mund `MOUTH.o` ist ein 2×2-`k`-Block **unter** dem Schnurrbart (Zeile 7–8) und liest sich als Kinnbart, nicht als Staunen. Betrifft alle `amazed`- und `trip`-Frames. Fix: Mundinneres in `r` statt `k`, damit es sich vom Bart `q` trennt (Zeile 7 x5–6 `rr`, Zeile 8 x5–6 `S` als Unterlippe), oder das O nur 1 Zeile hoch (Zeile 7 `k`, Zeile 8 wieder `s`). | `einstein.js:27`, `:105-112`, `:115-120` | Dump `einstein.amazed[1]` Zeile 7–8 `sskkss`/`skks`; `/tmp/pixel-review/einstein-a-light.png` | P2 | offen |
| EI-2 | Winken: Die Hand (`rUp`/`rUpB`/`rUpC`) liegt bei x10–11, Zeile 4–6, direkt neben der Wange und verschmilzt mit dem Gesicht (`ssssSsssss`), wirkt wie ein dickes Ohr. Fix: Hand 1 Zeile höher und durch 1 px Luft oder `S`-Kante vom Gesicht trennen; Ärmel `G` bis Zeile 6 hochziehen, damit der Arm als Arm lesbar ist. | `einstein.js:50-52`, `:126-137` | Dump `einstein.wave[1]` Zeile 5–6; `/tmp/pixel-review/einstein-b-light.png` | P2 | offen |
| EI-3 | Jubel/Sprung: Die Hände bei `lUp`/`rUp` (x0/x11, Zeile 4–6) wirken wie Koteletten, weil die Ärmel nur bis Zeile 7 reichen. Fix wie EI-2: Ärmel `G` bis Zeile 5, Hand auf Zeile 3–4 (über der Ohrhöhe). Nach außen geht nicht, x0/x11 sind schon der Leinwandrand. | `einstein.js:49-50`, `:76-92` | `/tmp/pixel-review/einstein-a-light.png` (jump, cheer) | P2 | offen |
| EI-4 | `trip[2]`: `headDx` plus `bodyDx` schieben den rechten Arm aus der Leinwand (x12), er fehlt ganz; `trip[3]` schneidet ihn teilweise ab. Fix: in Frame 2/3 `ARM.rBack` oder `ARM.rOut` nach innen gesetzt verwenden oder nur `headDx` (ohne `bodyDx`). | `einstein.js:118-119` | `/tmp/pixel-review/einstein-b-light.png` (trip) | P2 | offen |
| EI-5 | Gehen: `rBack` setzt `G` auf (11,11)/(11,12), das ist dort schon `G`, also ein No-op. Nur der linke Arm schwingt, der Gang hinkt. Fix: `rBack` auf 1 px nach hinten-innen (10,12) `G` plus (11,11) `.` oder spiegelbildlich zu `lBack` bauen. | `einstein.js:56`, `:140-146` | `/tmp/pixel-review/einstein-b-light.png` (walk) | P3 | offen |
| EI-6 | `air()` entfernt Zeile 13, in der Luft ist Einstein also 1 px **kürzer** (bbox 12×14). Gewünscht ist Strecken in der Luft. Fix: Statt einer Körperzeile die Haarspitzen +1 (siehe X-4) oder `air` nur Beine anziehen lassen, ohne die Höhe zu ändern. | `einstein.js:42` | Dump: bbox `jump[1..4]` = 12×14 | P3 | offen |
| EI-7 | Idle `[B, hairB, sq1, sq1(hairB)]`: Haar wechselt jeden Frame, das flackert. Fix: `[B, B, sq1, sq1, B, hairB, B, B]`. | `einstein.js:65-66` | `/tmp/pixel-review/einstein-a-light.png` (idle) | P3 | offen |
| EI-8 | Dunkelmodus: Saum und Schuhe in `k` verschwinden beim Gehen (X-1). Fix in der Gruppe: Schuhe `N`. | `einstein.js:140-146` | `/tmp/pixel-review/einstein-b-dark.png` | P3 | offen |

**Urteil einstein: nacharbeiten** (EI-1 bis EI-4).

---

## karo (`public/js/sprites/karo.js`, 14×18, 4 Richtungen)

Stark: Sprung-Timing (Hocke Frame 0, Luft 1–3, `land: 4`), vier Blickrichtungen, in der Karte bei Skala 3 klar lesbar (hell wie dunkel). Nur Kür.

| # | Befund | Ort | Beleg | Prio | Status |
|---|---|---|---|---|---|
| KA-1 | Idle hat 2 Frames bei 3 fps, also 1,5 Hz Nicken. Alle anderen Figuren atmen mit 0,75–1 Hz, Karo wirkt nervös. Fix: `fps: 2` oder `[idle0, idle0, idle1, idle1]` bei 3 fps (gilt auch für `idleN`/`idleE`). | `karo.js:259`, `:271-272` | `/tmp/pixel-review/karo-a-light.png` | P3 | offen |
| KA-2 | Pulli Zeile 10–14: Zeile 11–13 haben dieselbe Phase, darum liest sich das Karo vorne als Längsstreifen, seitlich als Schachbrett. Fix: Phase je Zeile um 1 versetzen (echtes Karomuster) oder nur 2 Querstreifen. | `karo.js:6-27` (Basis), Seitenansicht `:177-190` | `/tmp/pixel-review/karo-a-light.png`, `gal-3x-karo-light.png` | P3 | offen |
| KA-3 | Rucksack-Riemen `Y` an x0/x13, Zeile 10–13 wirken wie orange Ärmel. Fix: Riemen 1 px nach innen (x1/x12) und in `N`/`Y` abwechselnd oder nur `N`. | `karo.js:6-27` | `/tmp/pixel-review/karo-a-light.png` | P3 | offen |
| KA-4 | Rückansicht `BK`: Die Ohren `s` bei x3/x10, Zeile 5–6 sehen wie Augen aus. Fix: Ohren 1 Zeile tiefer und nur 1 px, oder `S`. | `karo.js:113-129` | `/tmp/pixel-review/karo-b-light.png` (walkN/idleN) | P3 | offen |
| KA-5 | Winken: Die Hand liegt auf Gesichtshöhe neben Stift und Ohr (x13, Zeile 6–8). Fix: Hand 2 Zeilen höher (Zeile 4–6) mit `r`-Ärmel bis Zeile 7. | `karo.js:94-95`, `:236-243` | `/tmp/pixel-review/karo-c-light.png` (wave) | P3 | offen |
| KA-6 | Gehen vorne: Die Kontaktpose hat beide Beine gespreizt und watschelt. Fix: Kontakt = ein Bein vorne (1 px tiefer, 1 px kürzer), eines hinten; Grätsche nur seitlich. | `karo.js:42`, `:103-110` | `/tmp/pixel-review/karo-b-light.png` (walk) | P3 | offen |
| KA-7 | Sprung-Landung nutzt die schmale Hocke `c2s`, dadurch wirkt der Aufprall zu leicht. Fix: Landeframe breiter (`L.c2s` mit Füßen nach außen, `dy: 1`) als Squash. `trip[2..3]` mit `dx 1` schneidet die rechte Rucksackkante ab (Leinwandrand). | `karo.js:194-201`, `:224-235` | `/tmp/pixel-review/karo-c-light.png` | P3 | offen |
| KA-8 | Toter Code `armsBack` mit `void`. Löschen. | `karo.js:193`, `:202` | Code | P3 | offen |

**Urteil karo: abgenommen.**

---

## figuren-a (`public/js/sprites/figuren-a.js`: michelson, morley, w5sani, w7resi, w8foucault)

| # | Befund | Ort | Beleg | Prio | Status |
|---|---|---|---|---|---|
| FA-1 | **Reihenfolge der Gesichts-Ops falsch.** `eyes`/`mouth`/`grin`/`amz` setzen Pixel an festen Koordinaten, werden aber **nach** `sink`/`stretch`/`lean` angewendet. Darum landet der Mund auf dem Schnurrbart oder dem Hals, Augen erscheinen doppelt, und bei `lean` steht der Mund neben dem Gesicht. Fix: Gesicht immer zuerst, Körperform zuletzt. Betroffene Stellen: `jump[1,2,5,6]` → `sink(grin(B))`, `sink(grin(B),2)`. `amazed[0]` → `sink(mouth(eyes(B,'wide'),'O'))`. `amazed[1,2]` → `stretch(amz(B))` bzw. `arms(stretch(amz(B)),'half')`. `amazed[4]` → `sink(arms(amz(B),'upIn'))`. `trip[1..4]` → `lean(mouth(…,'small'),1)`, `lean(mouth(…,'O'),2)`, `sink(lean(mouth(arms(eyes(B,'wide'),'up','half'),'O'),2))`. `trip[5]` → `sink(grin(B))`. `wave[6]` → `wv('upIn', …)` mit `sink` außen. morley `ponder[5]` → `sink(eyes(chin(B),'right'))`. foucault `ponder[5]` → `pendulum(sink(mouth(eyes(B,'right'),'small')),6,'half')`. Gilt für alle 5 Figuren. | `figuren-a.js:74`, `:80-81`, `:86-88`, `:93`, `:148`, `:207` | `/tmp/pixel-review/zoom-michelson-light.png`; Dump `michelson.amazed[1]` (`....skks....` am Kragen), `michelson.jump[2]` (Grinsen Zeile 7 zwischen Augen und Bart); `michelson-light.png`, `morley-light.png`, `w8foucault-light.png` | P1 | offen |
| FA-2 | `eyes(…,'closed')` färbt die Augen in `s`, sie verschwinden also ganz (`blink[2]`, `jump[3]`), und das Gesicht wirkt leer. Fix wie in figuren-b und einstein: `half` = `G`, `closed` = 2 px `S`-Strich (oder `k` 1 Zeile). | `figuren-a.js:26`, `:69`, `:74` | `/tmp/pixel-review/michelson-light.png` (blink, jump) | P2 | offen |
| FA-3 | Idle `[B, R, sink(R), sink(L)]` lässt die Augen jeden Zyklus hin und her zucken, das wirkt nervös. Fix: `[B, B, sink(B), sink(B), B, R, R, B]` (fps 3–4): Atmen, Blick selten. | `figuren-a.js:68` | `/tmp/pixel-review/michelson-light.png` (idle) | P2 | offen |
| FA-4 | Sprung: Frame 0 hat keine Hocke, Frame 1–2 (`sink`) liegen schon in der Luft (siehe Regel oben). Fix: `frames: [sink(grin(B),2), air(grin(eyes(B,'closed'))), air(grin(B)), air(grin(B)), sink(grin(B)), sink(grin(B),2), sink(grin(B)), grin(B)]`, `land: 5`. Frame 1–4 sind Luftframes, der Rest Landung und Nachfedern. | `figuren-a.js:72-75`; `public/js/motion.js:72` | `/tmp/pixel-review/michelson-light.png` (jump) | P2 | offen |
| FA-5 | Arme `up`/`upIn`: Die Hand (x0–1/x10–11, Zeile 2–3) liegt auf Haar- und Ohrhöhe und verschmilzt mit dem Kopf; bei `upIn` sind Ärmelpixel lose. Fix: Ärmel 2 px durchgehend bis zur Hand, Hand 1 Zeile über der Kopfkante, oder `upIn` streichen und nur `up` mit 1 px Abstand zum Kopf. | `figuren-a.js:12-13`, `:71`, `:91-93` | `/tmp/pixel-review/zoom-michelson-light.png`, `w7resi-light.png` (wave) | P2 | offen |
| FA-6 | Gehen: `walkHands` setzt je Seite nur 1 Hautpixel ohne Ärmel. Links bei x0 schwebt er neben dem Körper, rechts bei x11 liegt er auf dem Mantel. Fix: Ärmel 1 px in Mantelfarbe über der Hand mitpendeln lassen, beide Hände symmetrisch an der Körperkante (x1/x10). | `figuren-a.js:110-113`, `:133`, `:149`, `:167`, `:208` | `/tmp/pixel-review/michelson-walk-dark-crop.png`, `morley-light.png` | P2 | offen |
| FA-7 | `stretch` löscht die oberste Haarzeile (Kopf wird oben flach), siehe X-4. Bis dahin: `stretch` nur den Rumpf um 1 Zeile versetzen und die Haarzeile behalten (Kinn eine Zeile hoch statt Haar weg). | `figuren-a.js:56` | `/tmp/pixel-review/michelson-light.png` (amazed) | P3 | offen |
| FA-8 | `handsCoat` ist definiert, aber nirgends verwendet. Löschen oder statt `walkHands` nutzen. | `figuren-a.js:105-109` | Code | P3 | offen |
| FA-9 | Dunkelmodus: Füße in `k` (`FEET_COAT`) verschwinden beim Gehen (X-1). Fix in der Gruppe: Schuhe `N` oder `q`. | `figuren-a.js:104` | `/tmp/pixel-review/michelson-walk-dark-crop.png` | P3 | offen |

**Urteil figuren-a: nacharbeiten** (FA-1 zwingend, FA-2 bis FA-6).

---

## figuren-b (`public/js/sprites/figuren-b.js`: w9erato, w9tycho, w9galilei, w9kepler)

Die Reihenfolge stimmt hier: `pose()` setzt zuerst das Gesicht und staucht zuletzt. Augen, Blinzeln und Gesprächs-Frames sind sauber.

| # | Befund | Ort | Beleg | Prio | Status |
|---|---|---|---|---|---|
| FB-1 | Idle `[f({}), f({}), f({sq:1}), f({})]`: Die Stauchung dauert nur 1 von 4 Frames, das wirkt wie ein Schluckauf. Fix: `[f({}), f({}), f({sq:1}), f({sq:1}), f({}), f({})]` (fps 3), also gleich lang ein- wie ausatmen. | `figuren-b.js:65` | `/tmp/pixel-review/w9erato-light.png` (idle) | P2 | offen |
| FB-2 | Winken: Die Hand ist 1 px an der Randspalte. Bei Tycho blockiert `under()` das Pixel bei `hx 10`, Zeile 5, wegen des Schnurrbarts. In jedem zweiten Frame (`wave[2,4]`) ist die Hand weg, die Animation „blinkt“. Fix: Hand 2 px (`hx` und `hx-1`, Zeile `up` und `up-1`); Tycho winkt mit `up-1` über dem Bart. | `figuren-b.js:110-113`, `:136` | Dump `w9tycho.wave[2]` Zeile 5 ohne `s`; `/tmp/pixel-review/w9tycho-light.png`, `gal-3x-w9tycho-light.png` | P2 | offen |
| FB-3 | Sprung: Frame 1 ist noch gestaucht (`sq:1`), liegt aber schon in der Luft. Fix: Frame 1 = `f({arms: arms2(up), mouth:'smile', hem:'tuck'})` (gestreckt). Hocke nur in Frame 0. | `figuren-b.js:72-80` | `/tmp/pixel-review/w9kepler-light.png` (jump) | P2 | offen |
| FB-4 | Grübeln bei Erato und Galilei: Die Geste ist 1 Hautpixel auf dem Bart und bei Skala 3 nicht sichtbar. Fix: Hand 2×2 `s` mit `S` unten am Bart, Ärmel (`p` bzw. `N`) 2 px bis zur Hand, wie bei Kepler. | `figuren-b.js:129-131`, `:156-158` | `/tmp/pixel-review/w9erato-light.png`, `w9galilei-light.png` (ponder) | P2 | offen |
| FB-5 | Tycho `split: 6`: `lean` reißt den Schnurrbart zwischen Zeile 5 und 6 auseinander. `sq: 13` entfernt die glatte Mantelzeile, darum berührt der `kk`-Streifen den Saum. Fix: `split: 7` (unter dem Bart), `sq` so wählen, dass zwischen `kk`-Streifen und Saum eine glatte Mantelzeile bleibt. | `figuren-b.js:136` | `/tmp/pixel-review/w9tycho-light.png` (trip, ponder) | P3 | offen |
| FB-6 | Galilei-Fernrohr: Die senkrechte Spalte `n/Y/n/n/Y/y` liest sich als gestreifter Stab, nicht als Fernrohr. Fix: 2 px breit, Tubus `N`, Ringe `Y` nur an 2 Stellen, Linse `c` oben; schräg (x10→11) statt senkrecht. | `figuren-b.js:146-151` | `/tmp/pixel-review/w9galilei-light.png` (amazed) | P3 | offen |
| FB-7 | Kepler: Ärmel `G` auf schwarzem Wams sind im Dunkelmodus schwach (siehe X-1). Fix: Ärmelkante `g`. | `figuren-b.js:166-172` | `/tmp/pixel-review/w9kepler-dark.png` | P3 | offen |
| FB-8 | Dunkelmodus: Saum `k` beim Gehen (`hem: 'step'`) verschwindet (X-1). | `figuren-b.js:117-121` | `/tmp/pixel-review/w9erato-dark.png` (walk) | P3 | offen |

**Urteil figuren-b: nacharbeiten** (FB-1 bis FB-4).

---

## items (`public/js/sprites/items.js`)

| # | Befund | Ort | Beleg | Prio | Status |
|---|---|---|---|---|---|
| IT-1 | `pt.spark` und `pt.stars` haben Kern und Spitzen in `w`, auf dem weißen Blatt im Hellmodus unsichtbar. Übrig bleiben lose gelbe Punkte. Genau diese Partikel nutzt `Fx.celebrate` (`fx.js:349-350`). Fix: Kern `p` oder `y`, Spitzen `Y`; `w` nur als 1 px Mitte mit `y`-Rand. | `items.js:119-124`, `:131-136` | `/tmp/pixel-review/items-a-light.png` (pt) | P2 | offen |
| IT-2 | `lock.open`: Der Bügel hebt sich nicht. Frame 2–3 zeigen nur eine 1-px-Lücke rechts, das Öffnen ist bei Skala 2–3 nicht erkennbar. Fix: Bügel in Frame 1–2 um 1–2 Zeilen hoch (Rumpf `body` bleibt), in Frame 3 nach links gedreht mit sichtbarem offenem Bein; Endframe halten. | `items.js:213-218` | `/tmp/pixel-review/items-b-light.png` (lock) | P2 | offen |
| IT-3 | `arrowNext` (Dialog „weiter“, `ui.js:48`) und `note` bestehen aus `b`/`k` und sind im Dunkelmodus fast unsichtbar. In der Gruppe: Füllung `B` statt `b`, damit wenigstens die Fläche trägt. Kontur siehe X-1. | `items.js:237-240`, `:243-253` | `/tmp/pixel-review/items-b-dark.png` | P2 | offen |
| IT-4 | Sanduhr-Loop springt von leer auf voll ohne Drehen; der Strahl flackert (`itGlass(…,1/0)` wechselt jeden Frame). Fix: 2 Dreh-Frames am Ende (`Pix` 90° / gespiegelt) und Strahl konstant. | `items.js:259-261` | `/tmp/pixel-review/items-b-light.png` (itHourglass) | P3 | offen |
| IT-5 | `itOffline`: 3 Frames bei 8 fps mit Blitz an/aus/weiß, das ist ein Stroboskop. Fix: fps 4 und Pausen-Frames `[B, B, B, itCloud, B, swap]`. | `items.js:264-267` | `/tmp/pixel-review/items-b-light.png` | P3 | offen |
| IT-6 | `itScroll.shine`: Der Glanz (`w` plus `W`) liegt auf Papier `p` (`#fff6d8`) und ist praktisch unsichtbar. Fix: Glanz als `y`-Pixel mit `L`-Begleiter oder als 1-px-Linie `W` über 3 Pixel. | `items.js:180` | `/tmp/pixel-review/items-a-light.png` | P3 | offen |
| IT-7 | `pt.dust`: `W` und `L` auf weißem Blatt nur schwach. Fix: Rand `g`, Kern `L`. | `items.js:112-118` | `/tmp/pixel-review/items-a-light.png` (dust) | P3 | offen |
| IT-8 | `pt.ink`: Spritzer in `k` im Dunkelmodus unsichtbar. Fix: Spritzer `b`, Kern `B`. | `items.js:125-130` | `/tmp/pixel-review/items-a-dark.png` | P3 | offen |

**Urteil items: nacharbeiten** (IT-1 bis IT-3).

---

## knoten (`public/js/sprites/knoten.js`)

| # | Befund | Ort | Beleg | Prio | Status |
|---|---|---|---|---|---|
| KN-1 | `iW3` (Blitz): 2 weiße Frames von 6 bei 8 fps, also alle 750 ms ein weißer Blitz auf der Karte. Das ist ein Stroboskop und zieht neben 8 anderen Knoten zu viel Blick. Fix: Ruhe-Frames ergänzen (`B` ×6 vor dem Laden), damit nur alle ca. 1,5–2 s ein Aufflammen kommt; Blitz `p` statt `w`. | `knoten.js:95-105` | `/tmp/pixel-review/knoten-a-light.png`, `ctx-karte-light.png` | P2 | offen |
| KN-2 | Dunkelmodus: `iW5` (Wellenlinien), `iW8` (Ring mit Pfeil) und `iW9` (Bahnellipse) bestehen fast nur aus `k`-Linien und verschwinden auf der dunklen Karte. In der Gruppe lösbar, weil alle Frames über `KN.fr` laufen: Linien per Tausch `{ k: … }` auf einen Mittelton setzen, der auf beiden Gründen trägt. Vorschlag: `iW5` → `B`, `iW8` → `C`, `iW9` → `B`. Das Basis-Sprite in `sprites.js` gleich mitziehen (Lead), sonst springt die Farbe beim ersten Frame. Kontur siehe X-1. | `knoten.js:121`, `:161`, `:171`; Basis `public/js/sprites.js:315`, `:363`, `:379` (Lead) | `/tmp/pixel-review/ctx-karte-dark.png`, `knoten-a-dark.png` | P2 | offen |
| KN-3 | `iW9` Umlaufbahn: Die Schritte sind ungleich (2–4 px, zuletzt 6 px von (0,3) nach (6,0)), der Planet ruckelt. Fix: 8 Punkte mit gleichem Bogenabstand, z. B. (6,0),(10,1),(13,3),(12,6),(8,7),(4,7),(1,5),(2,1). | `knoten.js:173` | Rechnung Abstand Punkt 8→1 = 6,7 px | P3 | offen |
| KN-4 | `iW1`: Der rote Puls ist 1 px und bei Skala 2 kaum sichtbar. Fix: 2×1 oder mit `y`-Halo. | `knoten.js:80-84` | `/tmp/pixel-review/knoten-a-light.png` | P3 | offen |
| KN-5 | `iW6`: Das Aufblitzen ist zu schwach (ein Frame, ein Pixel). Fix: 2 Frames, 3 px Kreuz `y`/`p`. | `knoten.js:136-147` | `/tmp/pixel-review/knoten-a-light.png` | P3 | offen |
| KN-6 | `mpPad`: Punktrauschen bei 8 fps über 3 Frames, das flimmert. Fix: fps 4 oder Lauflicht (Punkte wandern um 1 px statt neu zu würfeln). Allgemein: Alle Loops dauern ≤ 1 s ohne Ruhe-Frames; jeder Knoten braucht eine Pause, damit die Karte nicht gleichzeitig zappelt. | `knoten.js:271-280` | `/tmp/pixel-review/knoten-b-light.png`, `ctx-karte-light.png` | P3 | offen |

**Urteil knoten: nacharbeiten** (KN-1, KN-2).

---

## orden (`public/js/sprites/orden.js`)

17 Icons. Alle sind bei Skala 2 in beiden Themen lesbar, weil der Goldrand die Form gegen jeden Grund absetzt.

| # | Befund | Ort | Beleg | Prio | Status |
|---|---|---|---|---|---|
| OR-1 | `orMedal.shine` und `orTrophy.shine` enden auf einem Glanzframe, der wegen `1 both` stehen bleibt. Fix: `B` als letzten Frame anhängen. | `orden.js:485-488`, `:490-493` | `/tmp/pixel-review/orden-anim-light.png` | P3 | offen |
| OR-2 | `e_serie10` liest sich als „D“ statt als 10er-Serie. Fix: Flamme plus kleine „10“ oder 3 gestapelte Häkchen. | `orden.js:59` | `/tmp/pixel-review/orden-scale2-3.png` | P3 | offen |
| OR-3 | `e_zweiterAnlauf` liest sich als „C+“. Fix: Kreispfeil (Pfeilspitze deutlich, 2 px). | `orden.js:149` | `/tmp/pixel-review/orden-scale2-3.png` | P3 | offen |
| OR-4 | `e_leseratte` liest sich als Kiste oder Gesicht. Fix: offenes Buch (V-Form, Mittelfalz `k`). | `orden.js:221` | `/tmp/pixel-review/orden-icons-light.png` | P3 | offen |
| OR-5 | `e_sternsammler` und `e_sternenhimmel` sind bei Skala 2 kaum unterscheidbar. Fix: Sammler = 1 großer Stern mit Zahl/Stapel, Himmel = dunkler `b`-Grund mit 3 kleinen Sternen. | `orden.js:185`, `:203` | `/tmp/pixel-review/orden-icons-light.png` | P3 | offen |

Hinweis Lead/Inhalt: `public/js/erfolge.js` (nicht versioniert, anderer Agent) hat 17 Einträge, der Auftrag nennt 20–30 Erfolge. Für jeden neuen Erfolg braucht orden ein Icon.

**Urteil orden: abgenommen.**
