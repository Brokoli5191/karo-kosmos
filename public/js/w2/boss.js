'use strict';
/* =====================================================================
   Welt 2 · Modus 9: Boss – Schularbeit
   Teil A Multiple Choice (je 1 P), Teil B Rechnen (je 2 P),
   Teil C Herleitung (6 P), Teil D Erklären (je 3 P).
   Ca. 20 % Wiederholung aus Welt 1. Eine Aufgabe pro Screen, freies Blättern.
   ===================================================================== */
(() => {
  /* w4-02: der Ablenker nannte ein Lichtsignal unmöglich; Fehlerheft-Kopien mitkorrigieren */
  if (typeof Fehlerheft !== 'undefined') Fehlerheft.correct('w2', [['Nichts kann schneller als das Licht sein: Kein Körper und kein Signal erreicht oder überschreitet die Geschwindigkeit $c$.', 'Nichts kann schneller als das Licht sein: Kein Signal ist schneller als $c$, und kein Körper mit Masse erreicht $c$.']]);
  const MC = [
    { world: 'w1', mode: 'comic', q: 'Wie lautet das **2. Postulat** der speziellen Relativitätstheorie?',
      opts: [
        { t: 'Die Lichtgeschwindigkeit $c$ im Vakuum ist in allen Inertialsystemen gleich, unabhängig von Quelle und Beobachter.', ok: true, why: 'Genau: die Konstanz von $c$.' },
        { t: 'Die Naturgesetze sind in allen Inertialsystemen gleich, kein Inertialsystem ist vor einem anderen ausgezeichnet.', why: 'Das ist **Postulat 1**, das Relativitätsprinzip.' },
        { t: 'Nichts kann schneller als das Licht sein: Kein Signal ist schneller als $c$, und kein Körper mit Masse erreicht $c$.', why: 'Das folgt erst aus der Theorie, ist aber kein Postulat.' }
      ], hint: 'Postulat 2 handelt von $c$.' },
    { world: 'w1', mode: 'labor', q: 'Mit Äther erwarteten Michelson und Morley 1887 beim Drehen ihres Interferometers eine Verschiebung um etwa 0,4 Streifen. Was haben sie gemessen?',
      opts: [
        { t: 'Höchstens ca. 0,02 Streifen: ein Nullresultat.', ok: true, why: 'Richtig: max. ca. 0,02, im Mittel deutlich unter 0,01.' },
        { t: 'Genau die erwarteten 0,4 Streifen – der Ätherwind war messbar.', why: '0,4 war die **Erwartung** mit Äther. Gemessen wurde fast nichts.' },
        { t: 'Etwa 4 Streifen, zehnmal mehr als erwartet.', why: 'Nein, die Verschiebung war viel **kleiner**.' }
      ], hint: 'Das Experiment ist berühmt, weil die Erwartung nicht eintraf.' },
    { world: 'w1', mode: 'comic', q: 'Welcher Rettungsversuch für den Äther kehrt später in Einsteins Relativitätstheorie als echter Effekt wieder?',
      opts: [
        { t: 'Die Lorentz-FitzGerald-Kontraktion des Arms in Bewegungsrichtung.', ok: true, why: 'Richtig. Damals ad hoc angenommen, bei Einstein als Längenkontraktion $L = L_0/γ$ begründet.' },
        { t: 'Die Äthermitführung: Die Erde zieht den Äther in ihrer Umgebung vollständig mit.', why: 'Die wurde **widerlegt**.' },
        { t: 'Messungen zu anderen Jahreszeiten, wenn die Erde anders durch den Äther fliegt.', why: 'Das war eine Wiederholung, kein Rettungsversuch. Auch sie ergab null.' }
      ], hint: 'Einer der Rettungsversuche hat mit einer Verkürzung zu tun.' },
    { world: 'w1', mode: 'sorter', q: 'Was folgt aus dem Nullresultat von Michelson und Morley?',
      opts: [
        { t: 'Es gibt keinen messbaren Ätherwind – und damit kein ausgezeichnetes Ruhesystem.', ok: true, why: 'Richtig. Genau daraus wurden die beiden Postulate.' },
        { t: 'Die Erde ruht zufällig im Äther, deshalb weht auf ihr kein Ätherwind.', why: 'Das wäre nur ein Zufall zu einer Jahreszeit. Wiederholungen zeigten immer null.' },
        { t: 'Licht ist doch ein Teilchenstrom und braucht deshalb gar kein Medium wie den Äther.', why: 'Die Interferenz zeigt die Wellennatur. Das Nullresultat sagt etwas über den Äther, nicht über den Wellencharakter.' }
      ], hint: 'Kein Ätherwind, kein absolutes Ruhesystem.' },
    { world: 'w2', mode: 'lightclock', q: 'Eine Uhr fliegt an einer Beobachterin vorbei. Wer misst die **Eigenzeit** dieser Uhr?',
      opts: [
        { t: 'Die Uhr selbst, in ihrem eigenen Ruhesystem.', ok: true, why: 'Beide Ticks passieren bei der Uhr, also am selben Ort. Das ist die Eigenzeit, immer die kleinste gemessene Zeit.' },
        { t: 'Die Beobachterin, relativ zu der sich die Uhr bewegt.', why: 'Sie misst $Δt = γ·Δt_0$ – die längere Zeit.' },
        { t: 'Beide messen dieselbe Zeit, denn Zeit ist absolut.', why: 'Nein: $Δt = γ·Δt_0$ mit $γ > 1$, sobald sich die Uhr bewegt.' }
      ], hint: 'Relativ zu wem bewegt sich die Uhr?' },
    { world: 'w2', mode: 'train', q: 'Ein Zug fährt an einer Beobachterin vorbei. In welcher Richtung misst sie ihn verkürzt?',
      opts: [
        { t: 'Nur in Bewegungsrichtung, also nur seine Länge.', ok: true, why: 'Quer zur Bewegung bleibt die Länge gleich – darum ist $d$ in der Lichtuhr in beiden Systemen gleich.' },
        { t: 'In Bewegungsrichtung und quer dazu, also auch in der Höhe.', why: 'Quer passiert nichts: Höhe und Breite bleiben gleich.' },
        { t: 'Gar nicht, eine Länge ist für alle Beobachter gleich.', why: 'Doch: $L = L_0/γ$ in Bewegungsrichtung.' }
      ], hint: 'Denk an den Spiegelabstand $d$ quer zur Bewegung.' },
    { world: 'w2', mode: 'gamma', q: 'Was passiert mit $γ = \\frac{1}{\\sqrt{1 − v^2/c^2}}$, wenn $v$ immer näher an $c$ kommt?',
      opts: [
        { t: '$γ → ∞$, die bewegte Uhr steht fast still.', ok: true, why: '$1 − v^2/c^2 → 0$, also $γ → ∞$.' },
        { t: '$γ → 0$, die bewegte Uhr läuft immer schneller.', why: 'Umgekehrt: $γ$ wächst.' },
        { t: '$γ$ bleibt endlich und nähert sich dem Wert 2.', why: 'Nein: Für $v → c$ geht $1 − v^2/c^2 → 0$, also wächst $γ$ über alle Grenzen.' }
      ], hint: 'Schau auf den Nenner $\\sqrt{1 − v^2/c^2}$.' }
  ];

  const CALC = [
    { world: 'w1', mode: 'labor', q: 'Michelson-Morley 1887 (Äther-Theorie): erwartete Streifenverschiebung beim Drehen um 90°. $d = 11$ m, $v = 3·10^4$ m/s, $c = 3·10^8$ m/s, $λ = 550$ nm. Berechne $N = \\frac{2d·v^2}{c^2·λ}$.', unit: 'Streifen', answer: .4, tol: .02,
      checks: [
        { test: v => Math.abs(v - .2) < .02, msg: 'Der Faktor 2 fehlt. Die Drehung um 90° vertauscht die Arme.' },
        { test: v => v > 0 && v < 1e-6, msg: 'Einheiten: $λ$ muss in Metern stehen: $550\\,\\text{nm} = 5{,}5·10^{−7}$ m.' }
      ], hint: '$(v/c)^2 = 10^{−8}$, $λ = 5{,}5·10^{−7}$ m.', solution: '$N = \\frac{2·11·10^{−8}}{5{,}5·10^{−7}} = 0{,}4$' },
    { world: 'w2', mode: 'gamma', q: 'Berechne den Faktor $γ = \\frac{1}{\\sqrt{1 − v^2/c^2}}$ für $v = 0{,}6\\,c$.', unit: '', answer: 1.25, tol: .005,
      checks: [
        { test: v => Math.abs(v - .8) < .005, msg: '0,8 ist $\\sqrt{1 − v^2/c^2} = 1/γ$. Kehrwert nehmen.' },
        { test: v => Math.abs(v - 1.5625) < .005, msg: 'Das ist $γ^2$.' }
      ], hint: '$1 − 0{,}36 = 0{,}64$.', solution: '$γ = 1/\\sqrt{0{,}64} = 1{,}25$' },
    { world: 'w2', mode: 'lightclock', q: 'Ein Myon lebt in seinem eigenen Ruhesystem im Mittel $2\\,\\text{µs}$. Es fliegt mit $v = 0{,}6\\,c$ ($γ = 1{,}25$) durch die Atmosphäre. Wie lange lebt es im Mittel, gemessen im Erdsystem?', unit: 'µs', answer: 2.5, tol: .02,
      checks: [
        { test: v => Math.abs(v - 2) < .02, msg: 'Das ist die Eigenzeit $τ_0$. Im Erdsystem lebt das bewegte Myon länger: $τ = γ·τ_0$.' },
        { test: v => Math.abs(v - 1.6) < .02, msg: 'Durch $γ$ teilen wäre die falsche Richtung. Die bewegte Uhr lebt länger.' }
      ], hint: '$τ = γ·τ_0 = 1{,}25·2\\,\\text{µs}$.', solution: '$τ = 1{,}25·2\\,\\text{µs} = 2{,}5\\,\\text{µs}$' },
    { world: 'w2', mode: 'eigenzeit', q: 'Ein Stab hat die Eigenlänge $L_0 = 100$ m und fliegt in Längsrichtung mit $v = 0{,}6\\,c$ ($γ = 1{,}25$) an einem Beobachter vorbei. Welche Länge misst der Beobachter?', unit: 'm', answer: 80, tol: .5,
      checks: [
        { test: v => Math.abs(v - 100) < .5, msg: 'Das ist die Eigenlänge $L_0$. Für einen Beobachter, relativ zu dem sich der Stab bewegt, ist er kürzer.' },
        { test: v => Math.abs(v - 125) < .5, msg: 'Mit $γ$ multiplizieren ist falsch. Bewegte Längen sind kürzer: $L = L_0/γ$.' }
      ], hint: '$L = L_0/γ$.', solution: '$L = 100/1{,}25 = 80$ m' },
    { world: 'w2', mode: 'eigenzeit', q: 'Ein Raumschiff fliegt mit $v = 0{,}8\\,c$ ($γ = 5/3$) zu einem Stern. Für die Crew dauert die Reise 3 Jahre, gemessen mit der Uhr an Bord. Wie lange dauert sie, gemessen im Erdsystem?', unit: 'Jahre', answer: 5, tol: .05,
      checks: [
        { test: v => Math.abs(v - 3) < .05, msg: 'Das ist die Eigenzeit der Crew. Im Erdsystem ist die Zeit länger: $Δt = γ·Δt_0$.' },
        { test: v => Math.abs(v - 1.8) < .05, msg: 'Durch $γ$ teilen ist die falsche Richtung. Die bewegte Uhr geht langsamer, also misst die Erde **mehr** Zeit.' }
      ], hint: '$Δt = γ·Δt_0 = \\frac{5}{3}·3$ Jahre.', solution: '$Δt = \\frac{5}{3}·3 = 5$ Jahre' },
    { world: 'w2', mode: 'gamma', q: 'Ein Raumschiff fliegt so schnell, dass $γ = 2$ ist. Mit welchem Bruchteil der Lichtgeschwindigkeit fliegt es? Gib $v/c$ an.', unit: '', answer: Math.sqrt(3) / 2, tol: .005,
      checks: [
        { test: v => Math.abs(v - .5) < .01, msg: 'Setz in $v = c·\\sqrt{1 − 1/γ^2}$ ein: $1 − 1/4 = 0{,}75$.' },
        { test: v => Math.abs(v - 2) < .01, msg: '2 ist $γ$, gefragt ist $v/c$.' }
      ], hint: '$v/c = \\sqrt{1 − 1/γ^2}$.', solution: '$v/c = \\sqrt{1 − 1/4} = \\sqrt{0{,}75} ≈ 0{,}866$' }
  ];

  const DERIVATION = [
    'In RS1 ruht die Lichtuhr: $Δt\' = d/c$ ⇒ $d = c·Δt\'$. Das ist die Eigenzeit.',
    'In RS2 bewegt sich die Uhr: $s = v·Δt\'\'$, das Photon läuft $e = c·Δt\'\'$.',
    'Pythagoras: $s^2 + d^2 = e^2$ ⇒ $d^2 = e^2 − s^2$. ($d$ ist quer zur Bewegung und bleibt gleich.)',
    'Einsetzen: $(c·Δt\')^2 = (c·Δt\'\')^2 − (v·Δt\'\')^2$.',
    'Herausheben: $c^2·Δt\'^2 = Δt\'\'^2·(c^2 − v^2)$, dann **| : c²**.',
    'Teilen: $Δt\'^2 = Δt\'\'^2·(1 − v^2/c^2)$, dann **| √**.',
    '$Δt\' = Δt\'\'·\\sqrt{1 − v^2/c^2}$ ⇒ $Δt\'\' = Δt\'·γ$.'
  ];
  const DER_TASK = 'Herleitung der Zeitdilatation mit der Lichtuhr: Eine Lichtuhr (Spiegelabstand d; ein Tick = das Photon läuft einmal von Spiegel zu Spiegel) ruht in Raumschiff RS1 und fliegt mit v an Raumschiff RS2 vorbei. Δt′ ist die Tickdauer in RS1, Δt″ die Tickdauer in RS2. Bringe die 7 Schritte der Herleitung von Δt″ = Δt′·γ in die richtige Reihenfolge (die beiden Ausgangsschritte für RS1 und RS2 dürfen vertauscht sein).';
  const derPts = m => (m === 0 ? 6 : m === 1 ? 4 : m === 2 ? 2 : 1);

  const EXPLAIN = [
    { world: 'w2', mode: 'lightclock', id: 'e1', q: 'Erkläre mit der Lichtuhr, warum eine Uhr, die sich relativ zu einem Beobachter bewegt, für diesen Beobachter langsamer geht.',
      keys: ['Im ruhenden System: $Δt\' = d/c$, das Photon läuft senkrecht.', 'Im bewegten System läuft das Photon schräg: $e = c·Δt\'\'$ ist länger als $d$.', 'Die Uhr bewegt sich in $Δt\'\'$ um $s = v·Δt\'\'$ weiter.', 'Pythagoras: $d^2 = e^2 − s^2$ ⇒ $Δt\'\' = γ·Δt\'$.', 'Die Eigenzeit $Δt\'$ ist die kleinste Zeit; für wen sich die Uhr bewegt, der misst länger.'] },
    { world: 'w2', mode: 'train', id: 'e2', q: 'Eine Beobachterin am Bahnsteig misst einen vorbeifahrenden Zug kürzer als seine Eigenlänge $L_0$, obwohl sich im Zug selbst nichts ändert. Erkläre, wie das zustande kommt.',
      keys: ['Im Zugsystem braucht der Bahnsteig die Zeit $Δt = L_0/v$; das messen zwei Uhren im Zug, also keine Eigenzeit.', 'Die Beobachterin am Bahnsteig erlebt Anfang und Ende am selben Ort: Ihre Uhr misst die Eigenzeit $Δt_0 = Δt/γ$.', 'Für sie ist der Zug $L = v·Δt_0 = L_0/γ$ lang.', 'Grund ist die Relativität der Gleichzeitigkeit: Zwei Ereignisse an verschiedenen Orten längs der Fahrtrichtung, die im Bahnhof gleichzeitig sind, sind im Zug nicht gleichzeitig.', '$L_0$ ist die Eigenlänge im Ruhesystem des Zuges und immer die größte Länge.'] }
  ];

  const GRADES = [[87.5, 'Sehr gut (1)'], [75, 'Gut (2)'], [62.5, 'Befriedigend (3)'], [50, 'Genügend (4)'], [0, 'Nicht genügend (5)']];
  const TOTAL = 31;

  registerMode('w2', 'boss', (root, ctx) => {
    const pts = {};
    const sv = Store.data.parts['w2/boss'] || {};
    const saved = sv.pts || {};
    const ek = Object.assign({}, sv.ek || {});
    // Fehlversuche je Aufgabe, sofort gespeichert: Nach dem Neuladen gibt es dafür nicht wieder volle Punkte
    const miss = Object.assign({}, sv.miss || {});
    const missOf = key => miss[key] || 0;
    const addMiss = key => d => { miss[key] = missOf(key) + d; persist(); };
    let ready = false, submitted = false;
    ctx.setHelp({ task: 'Schularbeit-Simulation: Gamma-Faktor, Zeitdilatation und Längenkontraktion, dazu Michelson-Morley und die Postulate.', values: {} });
    const TASKS = [];
    const st = qSteps({ label: 'Aufgabe', total: MC.length + CALC.length + 1 + EXPLAIN.length, onShow: () => { if (ready) persist(); update(); } });
    const paper = h('div', { class: 'test-paper sheet' });
    paper.append(
      h('div', { class: 'test-head' },
        h('div', { class: 'pixel red' }, 'Schularbeit · Physik'),
        h('h2', {}, 'γ, Zeitdilatation & Längenkontraktion'),
        h('div', { class: 'test-meta' }, h('span', {}, 'Name: ', h('span', { class: 'hand-line' }, 'ich')), h('span', {}, 'Punkte: ', h('b', { class: 'pts-total' }, '0'), ' / ' + TOTAL))),
      h('p', { class: 'muted', html: rich('Eine Aufgabe pro Seite, blättern mit „Zurück“ und „Weiter“. Falsche Antworten werden erklärt, du darfst nochmal: Beim 1. Versuch gibt es volle Punkte, danach weniger. Am Ende abgeben. Kontrollfrage bei jeder Aufgabe: **Relativ zu wem bewegt sich die Uhr? Der misst die längere Zeit.**') }),
      st.el
    );
    const submit = h('button', { class: 'btn primary block', disabled: true }, 'Schularbeit abgeben');
    const status = h('p', { class: 'muted center' });
    const toOpen = h('button', { class: 'btn small', type: 'button', hidden: true }, 'Zur nächsten offenen Aufgabe');
    const result = h('div');

    function persist() {
      if (submitted) return; // nach der Abgabe ist der Zwischenstand leer (Wiederholung startet frisch)
      Store.data.parts['w2/boss'] = { pts: Object.assign({}, pts), ek: Object.assign({}, ek), miss: Object.assign({}, miss), at: Math.max(0, st.index) };
      Store.save();
    }
    function update() {
      const got = Object.values(pts).reduce((a, b) => a + (b || 0), 0);
      $('.pts-total', paper).textContent = fmt(got, 2);
      const open = TASKS.filter(t => pts[t.key] === undefined);
      submit.disabled = open.length > 0 || submitted;
      status.textContent = open.length
        ? `Noch ${open.length} Aufgabe${open.length === 1 ? '' : 'n'} offen${open.length <= 6 ? ': ' + open.map(t => t.n).join(', ') : ''}.`
        : 'Alles bearbeitet. Du kannst abgeben.';
      toOpen.hidden = !open.length || (open.length === 1 && open[0].n - 1 === st.index);
    }
    toOpen.addEventListener('click', () => {
      for (let k = 1; k <= TASKS.length; k++) { const j = (st.index + k) % TASKS.length; if (pts[TASKS[j].key] === undefined) { Sound.play('click'); st.show(j); return; } }
    });
    function task(key, points, partLabel, card, mode, world = 'w2') {
      const badge = h('span', { class: 'pbox' }, `__ / ${fmt(points)} P`);
      const wrap = h('section', { class: 'task' }, h('div', { class: 'task-h' }, h('span', { class: 'tlabel' }, partLabel), badge), card);
      TASKS.push({ key, points, n: TASKS.length + 1, mode, world, wrap });
      wrap.setPts = (p, fresh = true) => {
        pts[key] = p;
        badge.textContent = `${fmt(p, 2)} / ${fmt(points)} P`;
        badge.classList.remove('full', 'part', 'zero');
        badge.classList.add(p >= points ? 'full' : p > 0 ? 'part' : 'zero');
        if (fresh) { persist(); st.refresh(); }
        update();
      };
      st.add(wrap);
      if (saved[key] !== undefined) wrap.setPts(saved[key], false);
      return wrap;
    }
    const was = key => saved[key] !== undefined;

    MC.forEach((m, i) => {
      let t;
      const key = 'mc' + i;
      const card = mcq({ q: m.q, opts: m.opts, hint: m.hint, done: was(key), onDone: () => t.setPts(missOf(key) === 0 ? 1 : missOf(key) === 1 ? .5 : 0) });
      askCtx(card, { lab: false }, false);
      if (!was(key)) liveMiss(card, addMiss(key));
      t = task(key, 1, 'Teil A · Multiple Choice', card, m.mode, m.world);
    });
    CALC.forEach((c, i) => {
      let t;
      const key = 'r' + i;
      const card = numq(Object.assign({}, c, { countReveal: false, done: was(key) ? (saved[key] === 0 ? 'shown' : true) : false,
        onDone: (first, mis, revealed) => t.setPts(revealed ? 0 : missOf(key) === 0 ? 2 : missOf(key) === 1 ? 1 : .5) }));
      askCtx(card, { lab: false }, false);
      if (!was(key)) liveMiss(card, addMiss(key));
      t = task(key, 2, 'Teil B · Rechnen', card, c.mode, c.world);
    });
    {
      let t;
      const card = orderq({
        q: 'Bring die **7 Schritte** der Herleitung der Zeitdilatation mit der Lichtuhr ($Δt\'\' = Δt\'·γ$) in die richtige Reihenfolge.',
        steps: DERIVATION.map(x => ({ t: x, need: '' })), free: [[0, 1]], task: DER_TASK, done: was('d0'),
        okTitle: 'Herleitung vollständig!', okText: () => `Richtig geordnet. ${derPts(missOf('d0'))} von 6 Punkten.`,
        needDefault: 'Jeder Schritt darf nur verwenden, was vorher schon dasteht. Fang mit der ruhenden Uhr an und hör mit $γ$ auf.',
        onMiss: () => addMiss('d0')(1),
        onSolved: () => t.setPts(derPts(missOf('d0')))
      });
      askCtx(card, { lab: false }, false);
      t = task('d0', 6, 'Teil C · Herleitung', card, 'derive', 'w2');
    }
    EXPLAIN.forEach((e, i) => {
      let t;
      const key = 'e' + i;
      const card = explainq({ q: e.q, keys: e.keys, id: 'w2-boss-' + e.id, score: (k, n) => Math.round(k / n * 3 * 10) / 10,
        done: was(key) ? { checked: ek[key] } : null,
        onRated: (p, sel) => { ek[key] = sel; t.setPts(p); } });
      askCtx(card, { lab: false }, false);
      t = task(key, 3, 'Teil D · Erklären', card, e.mode, e.world);
    });
    if (Number.isInteger(sv.at)) st.show(clamp(sv.at, 0, TASKS.length - 1), false);
    else { const firstOpen = TASKS.findIndex(t => pts[t.key] === undefined); st.show(firstOpen >= 0 ? firstOpen : 0, false); }
    ready = true;

    submit.addEventListener('click', () => {
      if (submitted) return;
      const got = Object.values(pts).reduce((a, b) => a + b, 0);
      const pct = bossPct(got, TOTAL);
      const grade = GRADES.find(g => pct >= g[0])[1];
      const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : 1;
      const weak = {};
      TASKS.forEach(T => { if (pts[T.key] < T.points) weak[T.world + '/' + T.mode] = (weak[T.world + '/' + T.mode] || 0) + 1; });
      result.innerHTML = '';
      result.append(h('div', { class: 'sheet stack grade-card', style: { position: 'relative' } },
        h('h2', {}, 'Ergebnis'),
        h('div', { class: 'big-num' }, `${fmt(got, 2)} / ${TOTAL} Punkte · ${bossPctText(pct)} %`),
        h('div', { class: 'grade pixel' }, grade),
        h('p', { class: 'muted' }, 'Notenschlüssel nur als Beispiel (87,5 / 75 / 62,5 / 50 %). Deine Lehrkraft legt ihren eigenen fest.'),
        Object.keys(weak).length ? h('div', { class: 'stack-s' }, h('span', { class: 'pixel' }, 'Zum Wiederholen:'),
          h('div', { class: 'row' }, ...Object.keys(weak).map(k => {
            const [w, m] = k.split('/');
            const mode = WORLDS[w].modes.find(x => x.id === m);
            return h('button', { class: 'btn small', onclick: () => Router.go(w + '-' + m) }, `Welt ${WORLDS[w].num}: ${mode ? mode.title : m}`);
          }))) : h('p', {}, 'Keine Schwachstellen. Stark!')));
      const stp = h('div', { class: 'stamp stay' + (pct >= 50 ? '' : ' no') }, h('span', { class: 'stamp-ink' }, pct >= 50 ? grade.split(' (')[0].toUpperCase() : 'NOCHMAL!'));
      $('.grade-card', result).append(stp);
      submitted = true;
      submit.disabled = true;
      toOpen.hidden = true;
      Progress.clearPart('w2', 'boss');
      ctx.finish(stars, `Schularbeit abgegeben: ${fmt(got, 2)} von ${TOTAL} Punkten (${grade}). Der Spickzettel ist jetzt freigeschaltet.`);
      result.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
    });

    root.append(paper, status, h('div', { class: 'row', style: { justifyContent: 'center' } }, toOpen), submit, result);
    update();
  });

  /* Wiederholung (Welt 10): dieselben Aufgaben-Objekte wie in der Schularbeit, Quellmodus steht schon in mode.
     Nicht dabei: die Wiederholung aus Welt 1 (world: 'w1', meldet Welt 1 selbst), Teil C (dieselbe Herleitung
     meldet der Herleitungs-Modus) und Aufgaben, die ein Modus dieser Welt inhaltsgleich stellt. */
  const TWIN = new Set([
    MC[5],   // Zug verkürzt: Comic, letztes Bild (gleiche Frage, fast gleiche Antworten)
    MC[6],   // γ für v → c: Comic, Grenzfall-Bild
    CALC[1], // γ bei 0,6 c: γ-Werkstatt
    CALC[5]  // v/c aus γ = 2: γ-Werkstatt
  ]);
  const own = x => x.world === 'w2' && !TWIN.has(x);
  (globalThis.W2Q = globalThis.W2Q || {}).boss = { MC, CALC, EXPLAIN }; // für die Tests
  if (typeof registerReview === 'function') registerReview('w2', { mcq: MC.filter(own), num: CALC.filter(own), explain: EXPLAIN.filter(own) });
})();
