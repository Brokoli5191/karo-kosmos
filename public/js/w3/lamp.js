'use strict';
/* =====================================================================
   Welt 3 · Modus 2: Lampen-Labor
   Zug (L₀ = 100 m) mit Lampe in der Mitte. Regler v, Umschalter
   Zugsystem / Bahnsteigsystem. Eintreffen hinten und vorne mit
   Zeitstempel, Stempel GLEICHZEITIG / NICHT GLEICHZEITIG, Zuguhren
   an beiden Enden.
   ===================================================================== */
(() => {
  const D = W3Draw;
  const L0 = 100;           // m
  const CN = KKSim.C_NS;    // 0,3 m/ns

  /* Eintreffen in ns, im gewählten System */
  function arrivals(beta, view) {
    const l = KKSim.lamp(L0, beta);
    if (view === 'train') return { back: l.trainBack * 1e9, front: l.trainFront * 1e9, l };
    return { back: l.back * 1e9, front: l.front * 1e9, l };
  }
  /** Zuguhr am Zug-Ort x′ (m) in ns – im Zugsystem einfach die Zugzeit */
  const clockAt = (xTrain, T, beta, view) => (view === 'train' ? T : KKSim.trainClock(xTrain, T * 1e-9, beta) * 1e9);

  const SETUP = 'Ein Zug hat die Eigenlänge L0 = 100 m; genau in seiner Mitte hängt eine Lampe, an beiden Zugenden je eine Uhr (im Zugsystem synchronisiert). Der Zug fährt mit der Geschwindigkeit v an einem Bahnsteig vorbei. Die Lampe blitzt einmal.';
  /* Aufträge: Labor-Aufträge (erledigt durch Ausprobieren) und Fragen dazu, eine pro Screen */
  const STEPS = [
    { kind: 'run', need: { view: 'train', beta: .6 },
      q: 'Stell bei den Reglern das **Zugsystem** und $v = 0{,}6\\,c$ ein und drück **Blitz!**',
      task: SETUP + ' Im Simulator soll das Zugsystem (der Zug ruht) mit v = 0,6c eingestellt und der Blitz ausgelöst werden; abzulesen ist, wann das Licht die beiden Zugwände trifft.' },
    { kind: 'num', q: 'Wie viele Nanosekunden nach dem Blitz trifft das Licht **im Zugsystem** die **vordere** Wand? (Licht legt $0{,}3\\,\\text{m}$ pro ns zurück.)',
      task: 'Ein Zug hat die Eigenlänge L0 = 100 m; genau in seiner Mitte blitzt eine Lampe einmal. Betrachtet im Zugsystem (der Zug ruht; Licht legt 0,3 m pro Nanosekunde zurück): Wie viele Nanosekunden nach dem Blitz trifft das Licht die vordere Zugwand?',
      unit: 'ns', answer: 500 / 3,
      checks: [
        { test: v => Math.abs(v - 1000 / 3) < 4, msg: '$333{,}3\\,\\text{ns}$ wäre der ganze Zug ($100\\,\\text{m}$). Das Licht startet aber in der Mitte: bis zur Wand sind es nur $50\\,\\text{m}$.' },
        { test: v => Math.abs(v - 250 / 3) < 2, msg: 'Das ist der Bahnsteig-Zeitstempel für **hinten**. Im Zugsystem ruht der Zug: $50\\,\\text{m}/c$.' },
        { test: v => Math.abs(v) < 1, msg: 'Licht braucht Zeit: $c = 0{,}3\\,\\text{m}$ pro Nanosekunde, und bis zur Wand sind es $50\\,\\text{m}$.' }
      ],
      hint: '$50\\,\\text{m} / (0{,}3\\,\\text{m/ns})$',
      solution: '$Δt = \\frac{L_0/2}{c} = \\frac{50\\,\\text{m}}{0{,}3\\,\\text{m/ns}} ≈ 166{,}7\\,\\text{ns}$. Im Zugsystem ruht der Zug: Das Licht läuft nach vorne und nach hinten je $50\\,\\text{m}$, vorne und hinten braucht es gleich lang.',
      explain: 'Im Zugsystem: $50\\,\\text{m}/c ≈ 166{,}7\\,\\text{ns}$ für **beide** Wände. Gleiche Anzeige der Zuguhren ⇒ im Zug **gleichzeitig**.' },
    { kind: 'run', need: { view: 'platform', beta: .6 },
      q: 'Wechsle ins **Bahnsteigsystem** (weiter $v = 0{,}6\\,c$) und drück **Blitz!** Schau auf die Zeitstempel und auf die Zuguhren.',
      task: SETUP + ' Im Simulator soll das Bahnsteigsystem (der Zug fährt mit v = 0,6c) eingestellt und der Blitz ausgelöst werden; abzulesen sind die Zeitstempel der Treffer an beiden Wänden und die Anzeigen der Zuguhren.' },
    { kind: 'num', q: 'Im **Bahnsteigsystem** ($v = 0{,}6\\,c$): Um wie viele Nanosekunden trifft das Licht die vordere Wand **später** als die hintere? Lies die beiden Zeitstempel ab.',
      task: 'Ein Zug (Eigenlänge 100 m) fährt mit v = 0,6c (γ = 1,25) an einem Bahnsteig vorbei; in der Zugmitte blitzt eine Lampe. Im Bahnsteigsystem ist der Zug 80 m lang. Bahnsteig-Uhren direkt an den Treffpunkten notieren: Das Licht trifft die hintere Wand 83,3 ns nach dem Blitz, die vordere 333,3 ns nach dem Blitz. Um wie viele Nanosekunden trifft das Licht die vordere Wand später als die hintere?',
      unit: 'ns', answer: 250,
      checks: [
        { test: v => Math.abs(v - 200) < 3, msg: '$200\\,\\text{ns}$ ist der Vorsprung der hinteren Zuguhr. Gefragt ist der Unterschied der Bahnsteig-Zeitstempel: vorne minus hinten.' },
        { test: v => Math.abs(v) < 1, msg: 'Das gilt im Zugsystem. Im Bahnsteigsystem kommt die hintere Wand dem Licht entgegen.' },
        { test: v => Math.abs(v - 1000 / 3) < 4 || Math.abs(v - 250 / 3) < 2, msg: 'Das ist nur **ein** Zeitstempel. Gefragt ist die Differenz: vorne minus hinten.' },
        { test: v => Math.abs(v - 1250 / 3) < 5, msg: 'Das ist die Summe der beiden Zeitstempel. Gefragt ist die Differenz.' }
      ],
      hint: 'Zeitstempel vorne minus Zeitstempel hinten.',
      solution: '$Δt = t_{vorne} − t_{hinten} = 333{,}3\\,\\text{ns} − 83{,}3\\,\\text{ns} = 250\\,\\text{ns}$. Allgemein (Bonus-Formel): $Δt = γ·\\frac{v·L_0}{c^2} = 1{,}25·200\\,\\text{ns} = 250\\,\\text{ns}$.',
      explain: '$333{,}3\\,\\text{ns} − 83{,}3\\,\\text{ns} = 250\\,\\text{ns}$. Im Bahnsteigsystem **nicht gleichzeitig** – und das ist kein Laufzeit-Effekt: Die Zeitstempel stammen von Uhren direkt an den Wänden.' },
    { kind: 'mcq', q: 'Im **Bahnsteigsystem** ($v = 0{,}6\\,c$): Was zeigen die beiden **Zuguhren** jeweils in dem Moment, in dem das Licht bei ihnen eintrifft?',
      task: 'Ein Zug (Eigenlänge 100 m) fährt mit v = 0,6c (γ = 1,25) an einem Bahnsteig vorbei. An beiden Zugenden hängt je eine Uhr, im Zugsystem synchronisiert; im Bahnsteigsystem zeigt beim Blitz die hintere +100 ns, die vordere −100 ns. In der Zugmitte blitzt eine Lampe; im Bahnsteigsystem trifft das Licht die hintere Wand nach 83,3 ns und die vordere nach 333,3 ns. Was zeigen die beiden Zuguhren jeweils in dem Moment, in dem das Licht bei ihnen eintrifft?',
      opts: [
        { t: 'Beide denselben Wert, $166{,}7\\,\\text{ns}$ – für den Zug trifft das Licht also gleichzeitig ein.', ok: true, why: 'Im Bahnsteigsystem geht die hintere Uhr vor (beim Blitz $+100\\,\\text{ns}$), die vordere nach ($−100\\,\\text{ns}$). In den $250\\,\\text{ns}$ Bahnsteigzeit zwischen den Treffern läuft die bewegte vordere Uhr $250/1{,}25 = 200\\,\\text{ns}$ weiter und holt genau auf. Beide Beschreibungen passen zusammen.' },
        { t: 'Die hintere $83{,}3\\,\\text{ns}$ und die vordere $333{,}3\\,\\text{ns}$, genau wie die Bahnsteig-Zeitstempel.', why: 'Das sind die **Bahnsteig**-Zeitstempel. Die Zuguhren gehen im Bahnsteigsystem langsamer und sind gegeneinander versetzt.' },
        { t: 'Die vordere zeigt $250\\,\\text{ns}$ mehr als die hintere, weil das Licht vorne später eintrifft.', why: 'Die vordere Uhr liegt im Bahnsteigsystem $200\\,\\text{ns}$ hinter der hinteren und läuft in den $250\\,\\text{ns}$ zwischen den beiden Treffern genau $250/1{,}25 = 200\\,\\text{ns}$ weiter. Beim Eintreffen zeigen beide gleich viel.' }
      ],
      hint: 'Vergleiche, was die Zuguhr am jeweiligen Treffpunkt zeigt.' },
    { kind: 'run', need: { view: 'any', beta: 0 },
      q: 'Stell jetzt $v = 0$ ein (System egal) und drück **Blitz!**',
      task: SETUP + ' Im Simulator soll v = 0 eingestellt werden (der Zug steht still) und der Blitz ausgelöst werden.' },
    { kind: 'mcq', q: 'Bei $v = 0$: Trifft das Licht die beiden Wände gleichzeitig – und in welchem System?',
      task: 'Ein Zug (Länge 100 m) steht still am Bahnsteig (v = 0). Genau in der Zugmitte blitzt eine Lampe. Trifft das Licht die beiden Zugwände gleichzeitig, und gilt das im Zugsystem, im Bahnsteigsystem oder in beiden?',
      opts: [
        { t: 'Ja, in beiden Systemen: Ohne Relativbewegung sind Zug und Bahnsteig dasselbe IS.', ok: true, why: 'Ohne Relativbewegung gibt es nur ein IS, und keine Wand läuft dem Licht entgegen oder davon. Gleichzeitigkeit wird erst durch die Bewegung relativ.' },
        { t: 'Nur im Zug: Im Bahnsteigsystem trifft es hinten immer noch etwas früher als vorne.', why: 'Bei $v = 0$ läuft keine Wand dem Licht entgegen. Beide Wege sind $50\\,\\text{m}$ lang, also braucht das Licht nach hinten und vorne gleich lang.' },
        { t: 'Nein, vorne früher, weil das Licht nach vorne einen kürzeren Weg hat.', why: 'Die Lampe hängt genau in der Mitte, beide Wege sind gleich lang. Bei ruhendem Zug gibt es keinen Grund für einen Unterschied.' }
      ],
      hint: 'Läuft bei $v = 0$ eine der beiden Wände dem Licht entgegen?' }
  ];
  (globalThis.W3Q = globalThis.W3Q || {}).lamp = STEPS;

  registerMode('w3', 'lamp', (root, ctx) => {
    let beta = .6, view = 'train';
    let T = 0, phase = 'idle', tEnd = 1, hit = { back: null, front: null }, pending = null;
    const sv = Store.data.parts['w3/lamp'] || {};
    if (Number.isFinite(sv.beta)) beta = clamp(sv.beta, 0, .9);
    if (sv.view === 'train' || sv.view === 'platform') view = sv.view;

    const stageWrap = h('div', { class: 'w3-stage' });
    const hitBar = h('div', { class: 'w3-hits', 'aria-live': 'polite' });
    const valBox = h('div', { class: 'stack-s' });

    const viewSeg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Bezugssystem' });
    [['train', 'Zugsystem'], ['platform', 'Bahnsteigsystem']].forEach(([k, l]) => {
      const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(view === k), 'data-view': k }, l);
      b.addEventListener('click', () => { view = k; $$('.chip', viewSeg).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.view === k))); reset(); F.persist(); });
      viewSeg.append(b);
    });
    const vSlider = slider({ id: 'w3-lamp-v', label: 'Zuggeschwindigkeit $v$', min: 0, max: .9, step: .05, value: beta, show: b => `${fmt(b, 2)} c`, oninput: b => { beta = Math.round(b * 100) / 100; reset(); F.persist(); } });
    const fireBtn = h('button', { class: 'btn primary', type: 'button' }, 'Blitz!');
    const resetBtn = h('button', { class: 'btn small', type: 'button' }, 'Zurücksetzen');
    fireBtn.addEventListener('click', fire);
    resetBtn.addEventListener('click', reset);
    const controls = h('div', { class: 'sheet stack-s w3-controls' },
      h('h3', {}, 'Steuerung'), viewSeg, vSlider,
      h('div', { class: 'row' }, fireBtn, resetBtn),
      h('p', { class: 'muted', html: rich('Zug: $L_0 = 100\\,\\text{m}$, Lampe genau in der Mitte. Licht: $c = 0{,}3\\,\\text{m}$ pro Nanosekunde.') }));

    /* Ergebnis eines Blitzes in System v bei b = v/c: Antwort, Rückmeldung und Werte (auch für schon erledigte Aufträge) */
    function flashResult(v, b) {
      const res = arrivals(b, v), same = Math.abs(res.front - res.back) < .05;
      const cb = clockAt(-L0 / 2, res.back, b, v), cf = clockAt(L0 / 2, res.front, b, v);
      const sys = v === 'train' ? 'Zugsystem' : 'Bahnsteigsystem';
      const clocks = `hinten ${D.ns(cb)}, vorne ${D.ns(cf)}`;
      return {
        said: `${b ? `${sys}, v = ${fmt(b, 2)}c` : 'v = 0 (Zug und Bahnsteig ruhen zueinander)'}: Licht trifft hinten nach ${D.ns(res.back)}, vorne nach ${D.ns(res.front)} (${same ? 'gleichzeitig' : 'nicht gleichzeitig'}); Zuguhren beim Eintreffen: ${clocks}`,
        body: `${b ? `Blitz im ${sys} bei $v = ${fmt(b, 2)}\\,c$` : 'Blitz bei $v = 0$'}: hinten nach **${D.ns(res.back)}**, vorne nach **${D.ns(res.front)}**. ${same ? 'Gleichzeitig.' : 'Nicht gleichzeitig.'}`,
        values: Object.assign(labValues(v, b), { 'Zuguhren beim Eintreffen': clocks })
      };
    }

    /* Aufträge: Labor-Aufträge werden durch einen passenden Blitz erledigt */
    const F = D.flow({
      ctx, mode: 'lamp', total: STEPS.length, label: 'Auftrag', stars: [1, 3],
      extra: () => ({ beta, view }),
      msg: m => `Lampen-Labor geschafft! ${missText(m)} Die Definition der Gleichzeitigkeit steht jetzt im Formelheft.`,
      make: (j, done, next, F) => {
        const S = STEPS[j];
        if (S.kind === 'run') {
          const r = done ? flashResult(S.need.view === 'platform' ? 'platform' : 'train', S.need.beta) : {};
          const card = D.taskCard({ q: S.q, task: S.task, done, doneTry: r.said, doneFb: r.body, doneValues: r.values });
          if (!done) pending = { card, need: S.need, next };
          return card;
        }
        const onDone = () => next();
        const card = S.kind === 'num'
          ? numq({ q: S.q, label: 'Ablesen und rechnen', unit: S.unit, answer: S.answer, checks: S.checks, hint: S.hint, solution: S.solution, explain: S.explain, task: S.task, done, doneValue: fmtSig(S.answer, 4), onDone })
          : mcq({ q: S.q, label: 'Beobachten', opts: S.opts, hint: S.hint, task: S.task, done, onDone });
        return D.own(card);
      }
    });

    root.append(
      h('div', { class: 'w3-rail', 'aria-hidden': 'true' }),
      profSays('Die **Lampe in der Zugmitte** blitzt. Schalte zwischen **Zugsystem** und **Bahnsteigsystem** um und vergleiche: Wann trifft das Licht die hintere, wann die vordere Wand? Die Aufträge führen dich durch.', { scale: 2 }),
      // Laptop: Bühne und Zeitstempel links, Steuerung und Aufträge rechts (Handy: untereinander wie bisher)
      labSplit([stageWrap, hitBar], [controls, F.tally, F.el]),
      h('details', { class: 'sheet w3-more', open: window.matchMedia && window.matchMedia('(min-width: 760px)').matches }, h('summary', { class: 'pixel' }, 'Alle Werte zum Blitz'), valBox),
      why('**Zugsystem:** Der Zug ruht. Das Licht läuft nach vorne und hinten je $50\\,\\text{m}$ mit $c$ ⇒ es trifft beide Enden gleichzeitig.<br>**Bahnsteigsystem:** Auch hier hat das Licht in beide Richtungen $c$ (Postulat 2). Aber die hintere Wand läuft ihm entgegen, die vordere flieht ⇒ hinten trifft es früher. Bei $0{,}6\\,c$ sind das $250\\,\\text{ns}$ (Bonus-Formel: $Δt = γ·\\frac{v·L_0}{c^2}$).<br>**Kein Laufzeit-Effekt:** Die Zeitstempel stammen von Uhren direkt an den Wänden. Es gibt nichts mehr herauszurechnen.', 'Warum? (Lampe)'),
      why('Die Zuguhren sind **im Zugsystem** synchronisiert. Im Bahnsteigsystem geht die hintere vor, bei $0{,}6\\,c$ um $200\\,\\text{ns}$ (Bonus-Formel: $v·L_0/c^2$). In den $250\\,\\text{ns}$ Bahnsteigzeit zwischen den beiden Treffern läuft die bewegte vordere Uhr nur $250/1{,}25 = 200\\,\\text{ns}$ weiter – sie holt den Rückstand genau auf. Darum zeigen beide Zuguhren beim Eintreffen denselben Wert.', 'Warum zeigen die Zuguhren dasselbe?'));

    /* ---------- Canvas ---------- */
    const S = makeCanvas(stageWrap, .66, 250); // höchstens 250 px: flacher in der breiten Laptop-Spalte, am Handy (360 px) unverändert
    let k = D.palette();
    let stampEl = null;
    const lampImg = Sprites.canvas('lamp');

    function frameWindow(res) {
      const L = L0 / res.l.gamma;
      if (view === 'train') return [-72, 72];
      const disp = beta * CN * res.front;
      return [-L / 2 - 20, L / 2 + disp + 20];
    }

    function draw() {
      const W = S.w, H = S.h, c = S.ctx, u = Math.max(1, H / 250);
      k = D.palette();
      const res = arrivals(beta, view), g = res.l.gamma, L = L0 / g;
      const [x0, x1] = frameWindow(res);
      const pad = 12;
      const toPx = m => pad + (m - x0) / (x1 - x0) * (W - 2 * pad);
      c.clearRect(0, 0, W, H);
      c.fillStyle = k.paper; c.fillRect(0, 0, W, H);

      const yClock = 58 * u, yTrain = 96 * u, hTrain = 40 * u, yBeam = yTrain + hTrain * .7, yPlat = yTrain + hTrain + 14;
      // Zugposition
      const xc = view === 'train' ? 0 : beta * CN * T;
      const len = view === 'train' ? L0 : L;
      const xb = xc - len / 2, xf = xc + len / 2;

      // Bahnsteig + Lineal (Blitzort = 0 m)
      const mapM = view === 'train' ? m => toPx(m / g - beta * CN * T) : m => toPx(m);
      D.platformCv(c, k, W, yPlat, mapM, { step: 10, labelEvery: view === 'platform' && x1 - x0 > 200 ? 50 : 20 });
      const blitzPx = mapM(0);
      c.save(); c.fillStyle = k.red;
      c.beginPath(); c.moveTo(blitzPx, yPlat - 1); c.lineTo(blitzPx - 6, yPlat - 10); c.lineTo(blitzPx + 6, yPlat - 10); c.closePath(); c.fill();
      c.restore();
      D.label(c, 'Blitzort', clamp(blitzPx, 26, W - 26), yPlat + 32, { font: '11px "Pixelify Sans", monospace', color: k.red, align: 'center' });

      // Zug
      D.trainCv(c, k, toPx(xb), yTrain, toPx(xf) - toPx(xb), hTrain);
      if (phase === 'run' && view === 'platform') D.motionLinesCv(c, k, toPx(xb), yTrain, hTrain, beta, performance.now());
      // Lampe
      const lx = toPx(xc);
      if (lampImg) { c.save(); c.imageSmoothingEnabled = false; const s = Math.max(2, Math.round(2 * u)); c.drawImage(lampImg, lx - lampImg.width * s / 2, yTrain + 4, lampImg.width * s, lampImg.height * s); c.restore(); }

      // Licht
      const xe = 0; // Blitzort im jeweiligen System (Zugsystem: Zugmitte, Bahnsteig: 0 m)
      if (phase !== 'idle') {
        const bEnd = Math.min(T, res.back), fEnd = Math.min(T, res.front);
        const pb = xe - CN * bEnd, pf = xe + CN * fEnd;
        c.save();
        c.strokeStyle = k.beam; c.lineWidth = 4; c.lineCap = 'round';
        c.beginPath(); c.moveTo(toPx(xe), yBeam); c.lineTo(toPx(pb), yBeam); c.stroke();
        c.beginPath(); c.moveTo(toPx(xe), yBeam); c.lineTo(toPx(pf), yBeam); c.stroke();
        c.fillStyle = k.beam; c.strokeStyle = k.text; c.lineWidth = 1.2;
        if (T < 25) { c.globalAlpha = 1 - T / 25; c.beginPath(); c.arc(toPx(xe), yBeam, 14, 0, Math.PI * 2); c.fill(); }
        c.restore();
        // Deko: Photonen als leuchtende Pixel mit Schweif (nur auf die berechneten Orte gesetzt)
        if (T < res.back) D.photonCv(c, k, toPx(pb), yBeam, -1, u);
        if (T < res.front) D.photonCv(c, k, toPx(pf), yBeam, 1, u);
      }

      // Treffer markieren: Ort des Eintreffens (fest im gewählten System) + kurzer Zeitstempel
      const stampHit = (which, xHit) => {
        const px = toPx(xHit);
        c.save(); c.strokeStyle = k.red; c.fillStyle = k.red; c.lineWidth = 2; c.setLineDash([4, 4]);
        c.beginPath(); c.moveTo(px, yTrain - 6); c.lineTo(px, yPlat); c.stroke(); c.setLineDash([]);
        c.beginPath(); c.arc(px, yBeam, 5, 0, Math.PI * 2); c.fill();
        c.font = D.NUM;
        const t = D.ns(hit[which].t), tw = c.measureText(t).width;
        c.textAlign = 'left'; c.fillText(t, clamp(px - tw / 2, 3, W - tw - 3), yPlat + 34 * u + 14);
        c.restore();
      };
      if (hit.back) stampHit('back', xe - CN * res.back);
      if (hit.front) stampHit('front', xe + CN * res.front);

      // Zuguhren an beiden Enden
      const cb = clockAt(-L0 / 2, T, beta, view), cf = clockAt(L0 / 2, T, beta, view);
      D.clockCv(c, k, toPx(xb), yClock, D.ns(cb), { title: 'Zuguhr hinten', align: 'right', color: hit.back ? k.red : null });
      D.clockCv(c, k, toPx(xf), yClock, D.ns(cf), { title: 'Zuguhr vorne', align: 'left', color: hit.front ? k.red : null });

      // Kopf
      D.label(c, view === 'train' ? 'Zugsystem' : 'Bahnsteigsystem', 12, 20, { font: '600 14px "Pixelify Sans", monospace', color: k.ink });
      D.label(c, beta === 0 ? 'Zug und Bahnsteig ruhen zueinander' : view === 'train' ? `Zug ruht, Bahnsteig fährt mit ${fmt(beta, 2)} c nach links` : `Zug fährt mit ${fmt(beta, 2)} c nach rechts`, 12, 37, { color: k.pencil });
      D.label(c, `${view === 'train' ? 'Zugzeit t′' : 'Bahnsteigzeit t'} = ${D.ns(T)}`, W - 12, 20, { font: D.NUM, color: k.text, align: 'right' });
      if (beta > 0) {
        if (view === 'platform') { const ax = Math.min(toPx(xf) + 8, W - 40); D.arrowCv(c, ax, yTrain + hTrain * .45, ax + 30, yTrain + hTrain * .45, k.red, 2.5); }
        else D.arrowCv(c, W - 16, yPlat + 27, W - 56, yPlat + 27, k.red, 2.5);
      }
      if (phase === 'idle') D.label(c, '„Blitz!“ drücken', W / 2, H - 8, { color: k.pencil, align: 'center' });
    }

    /* ---------- Ablauf ---------- */
    function reset() {
      T = 0; phase = 'idle'; hit = { back: null, front: null };
      Sound.cancel('w3Ping'); // vorgeplante Pings eines abgebrochenen Blitzes sind falsch
      if (stampEl) { stampEl.remove(); stampEl = null; }
      fireBtn.disabled = false;
      renderHits();
      renderValues();
    }
    function fire() {
      reset();
      const res = arrivals(beta, view);
      tEnd = Math.max(res.back, res.front) * 1.06 + 8;
      phase = 'run';
      fireBtn.disabled = true;
      Sound.play('w3Flash');
      if (reduceMotion()) { T = tEnd; step(0); }
    }
    function step(dt) {
      if (phase !== 'run') return;
      const res = arrivals(beta, view);
      T = Math.min(tEnd, T + dt * tEnd / 2.6);
      const now = [];
      for (const w of ['back', 'front']) {
        if (!hit[w] && T >= res[w]) {
          hit[w] = { t: res[w], clock: clockAt(w === 'back' ? -L0 / 2 : L0 / 2, res[w], beta, view) };
          renderHits();
          now.push(w);
        }
      }
      // Licht erreicht hinten bzw. vorne = Ping (hinten links, vorne rechts). Gleichzeitig = EIN Ping in der Mitte:
      // Im Zugsystem hört man einen, im Bahnsteigsystem zwei nacheinander, im echten Zeitabstand der Animation.
      if (now.length === 2 && Math.abs(res.front - res.back) < .05) Sound.play('w3Ping', { pan: 0 });
      else for (const w of now) Sound.play('w3Ping', { pan: w === 'back' ? -.6 : .6, pitch: w === 'back' ? 1 : 1.26, force: true,
        when: now.length === 2 ? Math.max(0, (res[w] - Math.min(res.back, res.front)) * 2.6 / tEnd) : 0 });
      if (T >= tEnd) done(res);
    }
    function done(res) {
      phase = 'done';
      fireBtn.disabled = false;
      const same = Math.abs(res.front - res.back) < .05;
      stampEl = h('div', { class: 'stamp stay' + (same ? '' : ' no') }, h('span', { class: 'stamp-ink' }, same ? 'GLEICHZEITIG' : 'NICHT GLEICHZEITIG'));
      hitBar.append(stampEl);
      Sound.play('stamp');
      if (stampEl && D.decoOn() && typeof Particles !== 'undefined') { Particles.at(stampEl, same ? 'stars' : 'spark', 8); if (same) Fx.hitStop(60); }
      renderValues();
      const r = flashResult(view, beta);
      ctx.setHelp({ values: Object.assign(labValues(), { 'letzter Blitz': r.said }) });
      // Labor-Auftrag erledigt? Dann gehören die Werte dieses Blitzes zur Karte.
      if (pending && (pending.need.view === 'any' || pending.need.view === view) && Math.abs(pending.need.beta - beta) < 1e-6) {
        const p = pending; pending = null;
        if (p.card.solve(r.said, r.body, true, r.values)) p.next();
      }
    }

    /* ---------- Zeitstempel unter der Bühne ---------- */
    /* Zeitstempel zählt beim ersten Erscheinen kurz hoch (Deko; der Wert selbst steht im Zustand) */
    function valueEl(w, tl) {
      const el = h('span', { html: rich(`${tl} = **${D.ns(hit[w].t)}**`) });
      if (!hit[w].shown) { hit[w].shown = true; D.countTo($('b, strong', el), hit[w].t); }
      return el;
    }
    function renderHits() {
      hitBar.innerHTML = '';
      const tl = view === 'train' ? 't′' : 't';
      const cell = (name, w) => h('div', { class: 'w3-hit' + (hit[w] ? ' on' : '') },
        h('span', { class: 'pixel' }, name),
        hit[w] ? valueEl(w, tl) : h('span', { class: 'muted' }, phase === 'run' ? 'Licht unterwegs …' : 'noch kein Licht'),
        hit[w] ? h('small', { class: 'muted' }, `Zuguhr dort: ${D.ns(hit[w].clock)}`) : null);
      hitBar.append(cell('Eintreffen hinten', 'back'), cell('Eintreffen vorne', 'front'));
      if (stampEl) hitBar.append(stampEl);
    }

    /* ---------- Werte ---------- */
    function labValues(v = view, b = beta) {
      const res = arrivals(b, v), l = res.l;
      return { System: b === 0 ? 'Zug und Bahnsteig ruhen zueinander' : v === 'train' ? 'Zugsystem (Zug ruht)' : 'Bahnsteigsystem (Zug fährt)', 'v': fmt(b, 2) + 'c', γ: fmt(l.gamma, 3), 'L0': '100 m', 'Eintreffen hinten': D.ns(res.back), 'Eintreffen vorne': D.ns(res.front) };
    }
    function renderValues() {
      const res = arrivals(beta, view), l = res.l;
      const rows = [
        ['$v/c$ · $γ$', `${fmt(beta, 2)} · ${fmt(l.gamma, 3)}`, ''],
        ['Zuglänge im gewählten System', view === 'train' ? '100 m' : `${fmt(l.L, 1)} m`, view === 'train' ? 'Eigenlänge $L_0$' : '$L = L_0/γ$'],
        ['Eintreffen hinten', D.ns(res.back), view === 'train' ? '$50\\,\\text{m}/c$' : '$\\frac{L/2}{c + v}$'],
        ['Eintreffen vorne', D.ns(res.front), view === 'train' ? '$50\\,\\text{m}/c$' : '$\\frac{L/2}{c − v}$'],
        ['Unterschied vorne − hinten', D.ns(res.front - res.back), view === 'train' ? 'gleichzeitig' : '$= γ·v·L_0/c^2$ (Bonus)'],
        ['Vorsprung hintere Zuguhr (Bahnsteigsystem)', D.ns(KKSim.clockLead(L0, beta) * 1e9), '$v·L_0/c^2$ (Bonus)'],
        ['Zuguhren beim Eintreffen', D.ns(l.clockBackAtArrival * 1e9) + ' / ' + D.ns(l.clockFrontAtArrival * 1e9), 'hinten / vorne']
      ];
      valBox.innerHTML = `<div class="tbl-wrap"><table class="vals w3-vals"><tbody>${rows.map(([a, b, n]) => `<tr><td>${rich(a)}${n ? `<br><small class="muted">${rich(n)}</small>` : ''}</td><td class="v">${b}</td></tr>`).join('')}</tbody></table></div>`;
      ctx.setHelp({ task: 'Simulator: Ein Zug (Eigenlänge 100 m) mit einer Lampe genau in der Mitte fährt mit v an einem Bahnsteig vorbei. Die Lampe blitzt; verglichen wird im Zugsystem und im Bahnsteigsystem, wann das Licht die hintere und die vordere Zugwand trifft.', values: labValues() });
    }

    const stopLoop = loop(dt => { step(dt); draw(); });
    renderHits();
    renderValues();
    return () => { stopLoop(); S.dispose(); };
  });
})();
