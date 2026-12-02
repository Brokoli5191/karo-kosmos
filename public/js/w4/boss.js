'use strict';
/* =====================================================================
   Welt 4 · Modus 8: Boss „Generalprobe Relativität“
   Große gemischte Schularbeit über Welt 1–4.
   Teil A Multiple Choice (je 1 P), Teil B Rechnen (je 2 P),
   Teil C Verknüpfungsaufgabe nach Rezept (8 P), Teil D Erklären (je 3 P).
   Welt 3 ist im Repo evtl. noch nicht spielbar: Wiederholungs-Links
   fallen dann auf passende Welt-4-Modi zurück.
   ===================================================================== */
(() => {
  const MC = [
    { world: 'w1', mode: 'comic', q: 'Wie lautet das **2. Postulat** der speziellen Relativitätstheorie?',
      opts: [
        { t: 'Die Lichtgeschwindigkeit im Vakuum ist in allen Inertialsystemen gleich, unabhängig von der Bewegung von Quelle und Beobachter.', ok: true, why: 'Genau: die Konstanz von $c$.' },
        { t: 'Die Naturgesetze sind in allen Inertialsystemen gleich.', why: 'Das ist **Postulat 1**, das Relativitätsprinzip.' },
        { t: 'Nichts kann schneller als das Licht sein.', why: 'Das folgt erst aus der Theorie, ist aber kein Postulat.' }
      ], hint: 'Postulat 2 handelt von $c$.' },
    { world: 'w1', mode: 'labor', q: 'Was folgt aus dem Nullresultat von Michelson und Morley?',
      opts: [
        { t: 'Es gibt keinen messbaren Ätherwind – und damit kein ausgezeichnetes Ruhesystem.', ok: true, why: 'Richtig. Genau daraus wurden die beiden Postulate.' },
        { t: 'Die Erde ruht im Äther.', why: 'Wiederholungen zu allen Jahreszeiten zeigten immer null. Ein Zufall scheidet aus.' },
        { t: 'Licht breitet sich langsamer aus als gedacht.', why: 'Das Experiment misst Laufzeit**unterschiede**, nicht $c$ selbst. Es fand keinen Unterschied.' }
      ], hint: 'Kein Ätherwind, kein absolutes Ruhesystem.' },
    { world: 'w2', mode: 'eigenzeit', q: 'Welche Zeit ist die **Eigenzeit** $Δt_0$?',
      opts: [
        { t: 'Die Zeit der Uhr, die bei beiden Ereignissen am selben Ort ist – sie ist die kleinste gemessene Zeit.', ok: true, why: 'Genau. Wer die Uhr fliegen sieht, misst die längere Zeit $γ·Δt_0$.' },
        { t: 'Die Zeit, die der ruhende Beobachter misst.', why: '„Ruhend“ ist relativ. Entscheidend: eine Uhr, beide Ereignisse am selben Ort.' },
        { t: 'Immer die längste gemessene Zeit.', why: 'Umgekehrt: die kürzeste.' }
      ], hint: 'Eine Uhr, ein Ort.' },
    { world: 'w2', mode: 'myon', q: 'Wie erklärt das **Myon selbst**, dass es den Boden erreicht?',
      opts: [
        { t: 'In seinem System ist die Atmosphäre auf $10\\,\\text{km}/γ$ kontrahiert.', ok: true, why: 'Genau. Das Erdsystem erklärt es mit Zeitdilatation, das Myonsystem mit Längenkontraktion – gleiches Ergebnis.' },
        { t: 'Seine eigene Uhr läuft in seinem System langsamer.', why: 'Im eigenen Ruhesystem ist die Myon-Uhr nicht gedehnt: $τ_0 = 2{,}2\\,\\text{µs}$.' },
        { t: 'Es fliegt schneller als das Licht.', why: '$0{,}999\\,c < c$.' }
      ], hint: 'Im Myonsystem ruht das Myon. Was bewegt sich?' },
    { world: 'w2', mode: 'train', q: 'In welche Richtung ist ein bewegter Körper kontrahiert?',
      opts: [
        { t: 'Nur in Bewegungsrichtung.', ok: true, why: 'Quer zur Bewegung bleibt alles gleich – darum ist $d$ in der Lichtuhr in beiden Systemen gleich.' },
        { t: 'In alle Richtungen gleich.', why: 'Quer passiert nichts.' },
        { t: 'Nur quer zur Bewegung.', why: 'Umgekehrt.' }
      ], hint: 'Denk an den Spiegelabstand der Lichtuhr.' },
    { world: 'w3', mode: null, alt: ['w4', 'gericht'], q: 'Zwei Blitze schlagen im Bahnhofssystem **gleichzeitig** vorne und hinten am vorbeifahrenden Zug ein. Was gilt im Zugsystem?',
      opts: [
        { t: 'Sie sind nicht gleichzeitig: Der vordere Blitz kommt zuerst.', ok: true, why: 'Genau – Relativität der Gleichzeitigkeit. Im Zugsystem ist das Ereignis vorne (in Fahrtrichtung) früher.' },
        { t: 'Sie sind ebenfalls gleichzeitig.', why: 'Gleichzeitigkeit an verschiedenen Orten ist relativ – im Zugsystem nicht.' },
        { t: 'Der hintere Blitz kommt zuerst.', why: 'Umgekehrt: Der Zug fährt dem vorderen Ereignis entgegen; im Zugsystem liegt es früher.' }
      ], hint: 'Welt 3: Gleichzeitigkeit hängt vom System ab.' },
    { world: 'w3', mode: null, alt: ['w4', 'raumschiff'], q: 'Zwei Uhren ruhen im Abstand $L_0$ und sind in **ihrem** System synchron. Was sieht ein Beobachter, an dem sie mit $v$ vorbeifliegen?',
      opts: [
        { t: 'Die „hintere“ Uhr (hinten in Bewegungsrichtung) geht um $\\frac{v·L_0}{c^2}$ vor.', ok: true, why: 'Genau. Bei der Sternreise: Die Sternuhr geht für die Besatzung um $0{,}8·8 = 6{,}4$ J vor.' },
        { t: 'Beide gehen synchron, nur langsamer.', why: 'Langsamer: ja. Synchron: nein – das ist der Gleichzeitigkeits-Effekt.' },
        { t: 'Die vordere Uhr geht um $\\frac{v·L_0}{c^2}$ vor.', why: 'Umgekehrt: Die hintere geht vor, die vordere nach.' }
      ], hint: 'Merksatz: „Hintere Uhr geht vor.“' },
    { world: 'w3', mode: null, alt: ['w4', 'garage'], q: 'Wann kann die zeitliche Reihenfolge zweier Ereignisse je nach System verschieden sein?',
      opts: [
        { t: 'Nur wenn $Δx > c·Δt$ – also kein Signal das eine mit dem anderen verbinden kann.', ok: true, why: 'Genau. Ursache und Wirkung behalten ihre Reihenfolge in allen Systemen.' },
        { t: 'Immer.', why: 'Dann könnte die Wirkung vor der Ursache kommen. Das passiert nie.' },
        { t: 'Nie.', why: 'Beim Garagen-Paradoxon kippt die Reihenfolge von E1 und E2.' }
      ], hint: 'Garage: $Δx = 4$ m, $c·Δt = 1{,}25$ m.' },
    { world: 'w4', mode: 'zwillinge', q: 'Warum ist Zweistein beim Wiedersehen jünger und nicht Einstein?',
      opts: [
        { t: 'Weil Zweistein bei der Umkehr das Inertialsystem wechselt, Einstein nicht.', ok: true, why: 'Genau: Die Lage ist nicht symmetrisch. Beschleunigung ist absolut.' },
        { t: 'Weil die Beschleunigung seine Uhr bremst.', why: 'Uhren hängen nur von $v$ ab (Myonen im Speicherring).' },
        { t: 'Weil er sich „wirklich“ bewegt.', why: 'Gleichförmige Bewegung ist relativ. Absolut ist der Wechsel des Inertialsystems.' }
      ], hint: 'Wer spürt die Umkehr?' },
    { world: 'w4', mode: 'garage', q: 'Garagen-Paradoxon: Garage 4 m, Auto 5 m, $0{,}8\\,c$. Wer hat recht?',
      opts: [
        { t: 'Beide – „beide Tore gleichzeitig zu“ gilt nur im Garagensystem.', ok: true, why: 'Genau. Messbar für alle: kein Unfall.' },
        { t: 'Nur die Garage.', why: 'Kein System ist ausgezeichnet.' },
        { t: 'Nur der Fahrer.', why: 'Die Garage rechnet genauso richtig.' }
      ], hint: 'Rezept, Schritt 6.' },
    { world: 'w4', mode: 'comic', q: 'Was hat das Experiment von Hafele und Keating (1971) gezeigt?',
      opts: [
        { t: 'Atomuhren in Flugzeugen gehen gegenüber der Bodenuhr um Nanosekunden anders – wie vorhergesagt, inklusive Gravitationseffekt.', ok: true, why: 'Genau. Ostwärts etwa −59 ns, westwärts etwa +273 ns.' },
        { t: 'Uhren gehen im Flugzeug Sekunden falsch.', why: 'Nur Nanosekunden.' },
        { t: 'Bewegung hat keinen Einfluss auf Uhren.', why: 'Doch – genau das wurde bestätigt.' }
      ], hint: 'Größenordnung: Nanosekunden.' },
    { world: 'w4', mode: 'raumschiff', q: 'Sternreise (8 Lj, $0{,}8\\,c$): Welche Größe ist für die Besatzung **anders** als im Erdsystem?',
      opts: [
        { t: 'Die Strecke Erde–Stern: 4,8 Lj statt 8 Lj.', ok: true, why: 'Genau. Was die Borduhr bei der Ankunft zeigt (6 J), ist dagegen in beiden Systemen gleich.' },
        { t: 'Was die Borduhr bei der Ankunft zeigt.', why: 'Ein Uhrenstand bei einem Ereignis ist ein Messwert – gleich in allen Systemen.' },
        { t: 'Die Relativgeschwindigkeit.', why: 'Die ist in beiden Systemen $0{,}8\\,c$.' }
      ], hint: 'Messwerte bei Ereignissen sind absolut.' }
  ];

  const CALC = [
    { world: 'w1', mode: 'labor', q: 'Michelson-Morley: $d = 11$ m, $v = 3·10^4$ m/s, $c = 3·10^8$ m/s, $λ = 550$ nm. Berechne $N = \\frac{2d·v^2}{c^2·λ}$.', unit: 'Streifen', answer: .4, tol: .02,
      checks: [{ test: v => Math.abs(v - .2) < .02, msg: 'Der Faktor 2 fehlt.' }, { test: v => v > 0 && v < 1e-6, msg: 'Einheiten: $λ = 5{,}5·10^{−7}$ m.' }],
      hint: '$(v/c)^2 = 10^{−8}$.', solution: '$N = \\frac{2·11·10^{−8}}{5{,}5·10^{−7}} = 0{,}4$' },
    { world: 'w2', mode: 'gamma', q: 'Berechne $γ$ für $v = 0{,}6\\,c$.', unit: '', answer: 1.25, tol: .005,
      checks: [{ test: v => Math.abs(v - .8) < .005, msg: '0,8 ist $1/γ$. Kehrwert!' }, { test: v => Math.abs(v - 1.5625) < .005, msg: 'Das ist $γ^2$.' }],
      hint: '$1 − 0{,}36 = 0{,}64$.', solution: '$γ = 1/\\sqrt{0{,}64} = 1{,}25$' },
    { world: 'w2', mode: 'eigenzeit', q: 'Ein Stab hat die Eigenlänge 100 m und fliegt mit $0{,}8\\,c$ vorbei. Wie lang ist er für den Beobachter?', unit: 'm', answer: 60, tol: .5,
      checks: [{ test: v => Math.abs(v - 100) < .5, msg: 'Das ist die Eigenlänge.' }, { test: v => Math.abs(v - 166.7) < 1, msg: 'Durch $γ$, nicht mal $γ$.' }],
      hint: '$L = L_0/γ$, $γ = 5/3$.', solution: '$L = 100·\\frac{3}{5} = 60$ m' },
    { world: 'w3', mode: null, alt: ['w4', 'raumschiff'], q: 'Ein Zug hat die Eigenlänge 300 m und fährt mit $0{,}6\\,c$. Um wie viel geht für den Bahnsteig die Uhr am Zugende gegenüber der Uhr an der Spitze vor? $\\frac{v·L_0}{c^2}$ in ns.', unit: 'ns', answer: 600, tol: 6,
      checks: [{ test: v => Math.abs(v - 480) < 6, msg: 'Mit der Eigenlänge $L_0$ rechnen, nicht mit der kontrahierten Länge.' }, { test: v => Math.abs(v - 6e-7) < 1e-8, msg: 'In ns angeben: mal $10^9$.' }],
      hint: '$\\frac{0{,}6·3·10^8·300}{(3·10^8)^2}$ s.', solution: '$\\frac{0{,}6·300}{3·10^8}\\,\\text{s} = 6·10^{−7}$ s $= 600$ ns' },
    { world: 'w4', mode: 'raumschiff', q: 'Ein Stern ist im Erdsystem 12 Lj entfernt, das Schiff fliegt mit $0{,}6\\,c$. Wie lange dauert der Flug für die **Besatzung**?', unit: 'Jahre', answer: 16, tol: .1,
      checks: [{ test: v => Math.abs(v - 20) < .1, msg: 'Das ist die Erdzeit. Die Bordzeit ist um $γ = 1{,}25$ kürzer.' }, { test: v => Math.abs(v - 25) < .1, msg: 'Mal $γ$ ist die falsche Richtung.' }],
      hint: '$t_{Erde} = 12/0{,}6$, dann durch $γ$.', solution: '$t_{Erde} = 20$ J, $τ = 20/1{,}25 = 16$ J' },
    { world: 'w4', mode: 'raumschiff', q: 'Gleiche Reise (12 Lj, $0{,}6\\,c$): Wie lang ist die Strecke für die **Besatzung**?', unit: 'Lj', answer: 9.6, tol: .05,
      checks: [{ test: v => Math.abs(v - 12) < .05, msg: 'Strecke für die Besatzung nicht kontrahiert!' }, { test: v => Math.abs(v - 15) < .05, msg: 'Durch $γ$, nicht mal $γ$.' }],
      hint: '$s_{Schiff} = s/γ$.', solution: '$12/1{,}25 = 9{,}6$ Lj; Gegenprobe $9{,}6/0{,}6 = 16$ J ✓' },
    { world: 'w4', mode: 'zwillinge', q: 'Zweistein fliegt mit $0{,}8\\,c$ zu einem 6 Lj entfernten Stern und zurück. Um wie viele Jahre ist er beim Wiedersehen jünger?', unit: 'Jahre', answer: 6, tol: .05,
      checks: [{ test: v => Math.abs(v - 9) < .05, msg: '9 J ist Zweisteins Bordzeit. Gefragt ist der Unterschied.' }, { test: v => Math.abs(v - 10) < .05, msg: 'Das wäre $t_{Erde}·(γ − 1)$. Richtig: $t_{Erde}·(1 − 1/γ)$.' }],
      hint: '$t_{Erde} = 2·6/0{,}8$.', solution: '$t_{Erde} = 15$ J, $τ = 9$ J, Unterschied $6$ J' },
    { world: 'w4', mode: 'garage', q: 'Eine Garage ist 3 m lang, ein Auto 5 m. Wie schnell muss das Auto mindestens sein, damit es im Garagensystem hineinpasst? ($v/c$)', unit: '', answer: .8, tol: .005,
      checks: [{ test: v => Math.abs(v - 5 / 3) < .01, msg: 'Das ist $γ_{min}$. Jetzt $v = c·\\sqrt{1 − 1/γ^2}$.' }, { test: v => Math.abs(v - .6) < .005, msg: '0,6 c reicht für eine 4-m-Garage. Hier ist sie nur 3 m lang.' }],
      hint: '$γ_{min} = \\frac{5}{3}$.', solution: '$γ_{min} = 5/3$ ⇒ $v = c·\\sqrt{1 − 9/25} = 0{,}8\\,c$' },
    { world: 'w4', mode: 'zwillinge', q: 'Bonus-Formel: Zweistein kehrt bei $L = 10$ Lj mit $v = 0{,}6\\,c$ um. Wie groß ist sein Gleichzeitigkeitssprung $\\frac{2·v·L}{c^2}$?', unit: 'Jahre', answer: 12, tol: .05,
      checks: [{ test: v => Math.abs(v - 6) < .05, msg: 'Bei der Umkehr doppelt: $2·v·L/c^2$.' }],
      hint: 'Mit $c = 1$: $2·0{,}6·10$.', solution: '$2·0{,}6·10 = 12$ J' }
  ];

  /* Teil C: Verknüpfungsaufgabe nach Rezept, 8 Punkte */
  const RECIPE = {
    intro: 'Ein Raumschiff fliegt mit $v = 0{,}6\\,c$ ($γ = 1{,}25$) zu einem Stern, der im Erdsystem $6$ Lj entfernt ist. Erd- und Sternuhr sind im Erdsystem synchronisiert. Arbeite nach dem Rezept.',
    items: [
      { type: 'mc', pts: 1, q: '**Schritt 1–2:** Welche Uhr misst die Eigenzeit der Reise, und wo ist die Eigenlänge?',
        opts: [
          { t: 'Borduhr (bei Start und Ankunft dabei); Eigenlänge 6 Lj im Erdsystem.', ok: true, why: 'Genau.' },
          { t: 'Erduhr; Eigenlänge im Schiffssystem.', why: 'Die Erduhr ist bei der Ankunft nicht dabei, und im Schiffssystem ist die Strecke kontrahiert.' },
          { t: 'Sternuhr; Eigenlänge 6 Lj im Erdsystem.', why: 'Die Sternuhr ist beim Start nicht dabei.' }
        ], hint: 'Eine Uhr, beide Ereignisse am selben Ort.' },
      { type: 'num', pts: 1, q: '**Schritt 4 (Erdsystem):** Flugzeit $t_{Erde}$?', unit: 'J', answer: 10, tol: .05,
        checks: [{ test: v => Math.abs(v - 3.6) < .05, msg: 'Zeit ist Weg **durch** Geschwindigkeit.' }], hint: '$6/0{,}6$', solution: '$t_{Erde} = 6/0{,}6 = 10$ J' },
      { type: 'num', pts: 2, q: '**Schritt 4 (Erdsystem):** Bordzeit $τ$?', unit: 'J', answer: 8, tol: .05,
        checks: [{ test: v => Math.abs(v - 12.5) < .05, msg: 'Durch $γ$, nicht mal $γ$.' }], hint: '$τ = t_{Erde}/γ$', solution: '$τ = 10/1{,}25 = 8$ J' },
      { type: 'num', pts: 2, q: '**Schritt 5 (Gegenprobe, Schiffssystem):** Wie lang ist die Strecke für die Besatzung? (Danach selbst prüfen: Strecke $/ 0{,}6$ = Bordzeit?)', unit: 'Lj', answer: 4.8, tol: .05,
        checks: [{ test: v => Math.abs(v - 6) < .05, msg: 'Strecke für die Besatzung nicht kontrahiert!' }, { test: v => Math.abs(v - 7.5) < .05, msg: 'Durch $γ$, nicht mal $γ$.' }], hint: '$s/γ$', solution: '$6/1{,}25 = 4{,}8$ Lj; $4{,}8/0{,}6 = 8$ J ✓' },
      { type: 'num', pts: 2, q: '**Schritt 6:** Für die Besatzung zeigt die Erduhr bei der Ankunft „jetzt“ $8/γ = 6{,}4$ J, die Sternuhr aber 10 J. Um wie viel geht die Sternuhr vom Schiff aus vor ($\\frac{v·L_0}{c^2}$)?', unit: 'J', answer: 3.6, tol: .05,
        checks: [{ test: v => Math.abs(v - 7.2) < .05, msg: 'Ohne Umkehr nur einmal $v·L_0/c^2$.' }, { test: v => Math.abs(v - 2.88) < .05, msg: 'Mit der Eigenlänge 6 Lj rechnen.' }], hint: '$0{,}6·6$', solution: '$0{,}6·6 = 3{,}6$ J; $6{,}4 + 3{,}6 = 10$ ✓' }
    ]
  };

  const EXPLAIN = [
    { world: 'w4', mode: 'garage', id: 'g', q: 'Löse das Garagen-Paradoxon auf (Garage 4 m, Auto 5 m, $0{,}8\\,c$).',
      keys: ['Garagensystem: Auto $5/γ = 3$ m ⇒ passt, beide Tore können kurz zu sein (E1 4,2 ns vor E2).', 'Autosystem: Garage $4/γ = 2{,}4$ m ⇒ passt nie; E2 kommt 10,8 ns vor E1.', '„Beide Tore gleichzeitig zu“ ist eine Gleichzeitigkeitsaussage – sie gilt nur im Garagensystem.', 'Die Reihenfolge darf kippen, weil $Δx = 4$ m $> c·Δt = 1{,}25$ m (kein Signal verbindet E1 und E2).', 'Messbar und in beiden Systemen gleich: kein Unfall. Beide haben recht.'] },
    { world: 'w4', mode: 'zwillinge', id: 'z', q: 'Erkläre, warum Zweistein (8 Lj, $0{,}8\\,c$) bei der Rückkehr jünger ist, obwohl sich aus seiner Sicht die Erde bewegt.',
      keys: ['Erdsystem: $t_{Erde} = 20$ J, Borduhr bewegt ⇒ $τ = 20/γ = 12$ J, also 8 J jünger.', 'Die Lage ist nicht symmetrisch: Zweistein wechselt bei der Umkehr das Inertialsystem (Beschleunigung ist absolut), Einstein nicht.', 'Aus Zweisteins Sicht: Erduhr langsam ⇒ $3{,}6 + 3{,}6$ J auf den Flügen.', 'Bei der Umkehr springt sein „jetzt auf der Erde“ um $2·v·L/c^2 = 12{,}8$ J ⇒ Summe 20 J ✓.', 'Nicht die Beschleunigung bremst die Uhr; Uhren hängen nur von $v$ ab (Myonen im Speicherring).'] },
    { world: 'w4', mode: 'raumschiff', id: 'r', q: 'Erkläre an der Sternreise (8 Lj, $0{,}8\\,c$), warum Zeitdilatation und Längenkontraktion dasselbe liefern.',
      keys: ['Systeme: Erdsystem (Erde, Stern ruhen) und Schiffssystem (Schiff ruht).', 'Erdsystem: $t_{Erde} = 10$ J, Borduhr bewegt ⇒ $τ = 10/γ = 6$ J (Zeitdilatation).', 'Schiffssystem: Strecke kontrahiert auf $8/γ = 4{,}8$ Lj ⇒ $4{,}8/0{,}8 = 6$ J (Längenkontraktion).', 'Eigenzeit = Borduhr (bei Start und Ankunft dabei), Eigenlänge = 8 Lj im Erdsystem.', 'Das messbare Ergebnis (Borduhr zeigt bei der Ankunft 6 J) ist in beiden Systemen gleich.'] }
  ];

  const GRADES = [[87.5, 'Sehr gut (1)'], [75, 'Gut (2)'], [62.5, 'Befriedigend (3)'], [50, 'Genügend (4)'], [0, 'Nicht genügend (5)']];
  const TOTAL = MC.length * 1 + CALC.length * 2 + 8 + EXPLAIN.length * 3;

  /** Wiederholungs-Ziel: Welt 3 kann fehlen, dann der Ersatzmodus in Welt 4 */
  function target(world, mode, alt) {
    const w = WORLDS[world];
    if (w && isWorldPlayable(world)) {
      if (!mode) return { go: world, label: `Welt ${w.num}: Übersicht` };
      const m = w.modes.find(x => x.id === mode && x.render);
      if (m) return { go: `${world}-${mode}`, label: `Welt ${w.num}: ${m.title}` };
    }
    if (alt) { const [aw, am] = alt; const m = WORLDS[aw] && WORLDS[aw].modes.find(x => x.id === am); if (m) return { go: `${aw}-${am}`, label: `Welt ${WORLDS[aw].num}: ${m.title}` }; }
    return null;
  }

  registerMode('w4', 'boss', (root, ctx) => {
    const pts = {};
    /* Zwischenstand je Durchgang („run“): Nach dem Abgeben beginnt ein neuer, der Sync holt den alten nicht zurück */
    const P0 = Store.data.parts['w4/boss'] || {};
    const run = Number.isInteger(P0.run) ? P0.run : 0;
    const savedAll = P0['r' + run] || {};
    const saved = savedAll.pts || {};
    let cState = savedAll.c && Number.isInteger(savedAll.c.k) ? savedAll.c : { k: 0, got: 0 };
    const saveBoss = () => { Store.data.parts['w4/boss'] = { run, ['r' + run]: { pts: Object.assign({}, pts), c: cState } }; Store.save(); };
    ctx.setHelp({ task: 'Generalprobe Relativität: große gemischte Schularbeit über Welt 1–4 (Postulate, Michelson-Morley, γ, Zeitdilatation, Längenkontraktion, Gleichzeitigkeit, Garage, Sternreise, Zwillinge).' });
    const max = {}, meta = {};
    let n = 0;
    const paper = h('div', { class: 'test-paper sheet' });
    paper.append(
      h('div', { class: 'test-head' },
        h('div', { class: 'pixel red' }, 'Schularbeit · Physik · Generalprobe'),
        h('h2', {}, 'Relativität: Welt 1 bis 4'),
        h('div', { class: 'test-meta' }, h('span', {}, 'Name: ', h('span', { class: 'hand-line' }, 'ich')), h('span', {}, 'Punkte: ', h('b', { class: 'pts-total' }, '0'), ' / ' + TOTAL))),
      h('p', { class: 'muted', html: rich('Gemischt über alle vier Welten. Falsche Antworten werden erklärt, du darfst nochmal – beim 1. Versuch volle Punkte, danach weniger. Der Zwischenstand wird gespeichert. Für Verknüpfungsaufgaben gilt das **Rezept**.') })
    );
    const submit = h('button', { class: 'btn primary block', disabled: true }, 'Schularbeit abgeben');
    const status = h('p', { class: 'muted center' });
    const result = h('div');

    function update() {
      const got = Object.values(pts).reduce((a, b) => a + (b || 0), 0);
      $('.pts-total', paper).textContent = fmt(got, 2);
      const open = Object.keys(max).filter(k => pts[k] === undefined).length;
      submit.disabled = open > 0;
      status.textContent = open ? `Noch ${open} Aufgabe${open === 1 ? '' : 'n'} offen.` : 'Alles bearbeitet. Du kannst abgeben.';
    }
    function task(key, points, el, label, info) {
      n++;
      max[key] = points; meta[key] = info;
      const badge = h('span', { class: 'pbox' }, `__ / ${fmt(points)} P`);
      const wrap = h('section', { class: 'task' }, h('div', { class: 'task-h' }, h('span', { class: 'tnum pixel' }, n + '.'), h('span', { class: 'tlabel' }, label), badge), el);
      wrap.setPts = p => { pts[key] = p; saveBoss(); badge.textContent = `${fmt(p, 2)} / ${fmt(points)} P`; badge.classList.remove('full', 'part', 'zero'); badge.classList.add(p >= points ? 'full' : p > 0 ? 'part' : 'zero'); update(); };
      if (saved[key] !== undefined) { el.replaceWith(h('p', { class: 'muted' }, 'Schon bearbeitet (Zwischenstand gespeichert).')); wrap.setPts(saved[key]); }
      return wrap;
    }
    const tag = w => `Welt ${w.slice(1)}`;

    paper.append(h('h3', { class: 'part-h' }, 'Teil A · Multiple Choice'));
    MC.forEach((m, i) => {
      let t;
      const el = mcq({ q: m.q, opts: m.opts, hint: m.hint, onDone: (f, mis) => t.setPts(mis === 0 ? 1 : mis === 1 ? .5 : 0) });
      t = task('mc' + i, 1, el, `Multiple Choice · ${tag(m.world)}`, m);
      paper.append(t);
    });

    paper.append(h('h3', { class: 'part-h' }, 'Teil B · Rechnen'));
    CALC.forEach((c, i) => {
      let t;
      const el = numq(Object.assign({}, c, { onDone: (f, mis, revealed) => t.setPts(revealed ? 0 : mis === 0 ? 2 : mis === 1 ? 1 : .5) }));
      t = task('r' + i, 2, el, `Rechenaufgabe · ${tag(c.world)}`, c);
      paper.append(t);
    });

    paper.append(h('h3', { class: 'part-h' }, 'Teil C · Verknüpfungsaufgabe nach Rezept'));
    {
      let t, got = cState.got || 0, k = Math.min(cState.k || 0, RECIPE.items.length);
      const box = h('div', { class: 'q-card' }, h('div', { class: 'q-text', html: rich(RECIPE.intro) }));
      const slot = h('div', { class: 'stack' });
      box.append(slot);
      const nextItem = () => {
        if (k >= RECIPE.items.length) { t.setPts(Math.round(got * 10) / 10); slot.append(feedback(true, { title: 'Verknüpfungsaufgabe fertig', body: `${fmt(got, 1)} von 8 Punkten. Die Gegenprobe ($4{,}8/0{,}6 = 8$ J) und die Gleichzeitigkeit ($6{,}4 + 3{,}6 = 10$) bestätigen alles.` })); return; }
        const it = RECIPE.items[k];
        const done = (f, mis, revealed) => { got += revealed ? 0 : mis === 0 ? it.pts : mis === 1 ? it.pts / 2 : 0; k++; cState = { k, got }; saveBoss(); nextItem(); };
        slot.append(it.type === 'mc'
          ? mcq({ q: it.q, opts: it.opts, hint: it.hint, onDone: done })
          : numq({ q: it.q, unit: it.unit, answer: it.answer, tol: it.tol, checks: it.checks, hint: it.hint, solution: it.solution, onDone: done }));
      };
      t = task('c0', 8, box, 'Verknüpfung · Welt 4', { world: 'w4', mode: 'rezept' });
      paper.append(t);
      if (saved['c0'] === undefined) {
        if (k > 0) slot.append(h('p', { class: 'muted' }, `Zwischenstand: ${k} von ${RECIPE.items.length} Schritten erledigt, ${fmt(got, 1)} Punkte.`));
        nextItem();
      }
    }

    paper.append(h('h3', { class: 'part-h' }, 'Teil D · Erklären'));
    EXPLAIN.forEach((e, i) => {
      let t;
      const ta = h('textarea', { class: 'answer', id: 'boss4-' + e.id, placeholder: 'Schreib hier deine Erklärung (wie bei der Schularbeit) …' });
      ta.value = Progress.draft('w4-boss-' + e.id);
      ta.addEventListener('input', () => Progress.draft('w4-boss-' + e.id, ta.value));
      const reveal = h('button', { class: 'btn small' }, 'Musterlösung zeigen');
      const sol = h('div', { class: 'stack-s', hidden: true });
      const checks = e.keys.map((kk, j) => {
        const id = `boss4-${e.id}-k${j}`;
        const cb = h('input', { type: 'checkbox', id });
        return { cb, row: h('label', { class: 'key-row', for: id }, cb, h('span', { html: rich(kk) })) };
      });
      const rate = h('button', { class: 'btn small primary' }, 'Punkte übernehmen');
      sol.append(h('div', { class: 'pixel ink' }, 'Musterlösung: Diese Punkte sollten vorkommen'), ...checks.map(c => c.row),
        h('p', { class: 'muted' }, 'Hak ehrlich ab, was in deiner Erklärung steckt (sinngemäß reicht).'), rate);
      reveal.addEventListener('click', () => { sol.hidden = false; reveal.hidden = true; Sound.play('click'); });
      rate.addEventListener('click', () => {
        const kk = checks.filter(c => c.cb.checked).length;
        const p = Math.round(kk / e.keys.length * 3 * 10) / 10;
        checks.forEach(c => c.cb.disabled = true);
        rate.disabled = true;
        t.setPts(p);
        const missing = checks.filter(c => !c.cb.checked);
        sol.append(feedback(kk === e.keys.length, {
          title: kk === e.keys.length ? 'Vollständig!' : `${kk} von ${e.keys.length} Punkten drin.`,
          body: missing.length ? 'Das fehlte noch: ' + missing.map(c => c.row.textContent).join(' · ') : 'Alle Kernpunkte erklärt.',
          hint: missing.length ? 'Lies die fehlenden Punkte nochmal und formuliere sie in eigenen Worten.' : ''
        }));
      });
      const el = h('div', { class: 'q-card' }, h('div', { class: 'q-text', html: rich(e.q) }), ta, h('div', { class: 'row' }, reveal), sol);
      t = task('e' + i, 3, el, 'Erklären · Welt 4', e);
      paper.append(t);
    });

    submit.addEventListener('click', () => {
      const got = Object.values(pts).reduce((a, b) => a + b, 0);
      const pct = 100 * got / TOTAL;
      const grade = GRADES.find(g => pct >= g[0])[1];
      const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : 1;
      const weak = new Map();
      for (const key of Object.keys(max)) {
        if (pts[key] >= max[key]) continue;
        const info = meta[key] || {};
        const tg = target(info.world, info.mode, info.alt);
        if (tg) weak.set(tg.go, tg.label);
      }
      result.innerHTML = '';
      result.append(h('div', { class: 'sheet stack grade-card', style: { position: 'relative' } },
        h('h2', {}, 'Ergebnis'),
        h('div', { class: 'big-num' }, `${fmt(got, 2)} / ${TOTAL} Punkte · ${fmt(pct, 0)} %`),
        h('div', { class: 'grade pixel' }, grade),
        h('p', { class: 'muted' }, 'Notenschlüssel nur als Beispiel (87,5 / 75 / 62,5 / 50 %). Deine Lehrkraft legt ihren eigenen fest.'),
        weak.size ? h('div', { class: 'stack-s' }, h('span', { class: 'pixel' }, 'Zum Wiederholen:'),
          h('div', { class: 'row' }, ...[...weak].map(([go, label]) => h('button', { class: 'btn small', onclick: () => Router.go(go) }, label)))) : h('p', {}, 'Keine Schwachstellen. Stark!')));
      const st = h('div', { class: 'stamp stay' + (pct >= 50 ? '' : ' no') }, pct >= 50 ? grade.split(' (')[0].toUpperCase() : 'NOCHMAL!');
      $('.grade-card', result).append(st);
      submit.disabled = true;
      Store.data.parts['w4/boss'] = { run: run + 1 };
      Store.save();
      ctx.finish(stars, `Generalprobe abgegeben: ${fmt(got, 2)} von ${TOTAL} Punkten (${grade}). Der Spickzettel ist jetzt freigeschaltet.`);
      result.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
    });

    root.append(paper, status, submit, result);
    update();
  });
})();
