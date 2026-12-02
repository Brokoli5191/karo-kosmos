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

  const MISSIONS = [
    { need: { view: 'train', beta: .6 }, text: 'Stell das **Zugsystem** und $v = 0{,}6\\,c$ ein. Dann **Blitz!** drücken.',
      kind: 'num', q: 'Nach wie vielen Nanosekunden trifft das Licht **im Zugsystem** auf die hintere und die vordere Wand?', unit: 'ns', answer: 500 / 3, tol: 1,
      checks: [
        { test: v => Math.abs(v - 333.3) < 2, msg: '$333{,}3\\,\\text{ns}$ wäre der ganze Zug ($100\\,\\text{m}$). Das Licht startet aber in der Mitte: nur $50\\,\\text{m}$.' },
        { test: v => Math.abs(v - 83.3) < 2, msg: 'Das ist die Bahnsteigzeit für hinten. Im Zugsystem ruht der Zug: $50\\,\\text{m}/c$.' },
        { test: v => Math.abs(v) < .5, msg: 'Licht braucht Zeit: $c = 0{,}3\\,\\text{m/ns}$.' }
      ],
      hint: '$50\\,\\text{m} / (0{,}3\\,\\text{m/ns})$', solution: 'Im Zugsystem ruht der Zug. Weg $50\\,\\text{m}$ in beide Richtungen: $Δt = \\frac{50\\,\\text{m}}{0{,}3\\,\\text{m/ns}} ≈ 166{,}7\\,\\text{ns}$ – vorne und hinten gleich.',
      explain: 'Im Zugsystem: $50\\,\\text{m}/c ≈ 166{,}7\\,\\text{ns}$ für beide Wände. Gleiche Zuguhren-Anzeige ⇒ **gleichzeitig**.' },
    { need: { view: 'platform', beta: .6 }, text: 'Wechsle ins **Bahnsteigsystem** ($v = 0{,}6\\,c$) und löse den Blitz aus. Lies die Zeitstempel ab.',
      kind: 'num', q: 'Um wie viele Nanosekunden trifft das Licht am Bahnsteig **vorne später** ein als hinten?', unit: 'ns', answer: 250, tol: 1,
      checks: [
        { test: v => Math.abs(v - 200) < 1.5, msg: '$200\\,\\text{ns} = v·L_0/c^2$ ist der Vorsprung der hinteren Zuguhr. Die Bahnsteig-Differenz ist um $γ$ größer.' },
        { test: v => Math.abs(v) < .5, msg: 'Das gilt im Zugsystem. Am Bahnsteig kommt die hintere Wand dem Licht entgegen.' },
        { test: v => Math.abs(v - 333.3) < 2 || Math.abs(v - 83.3) < 2, msg: 'Das ist nur **ein** Zeitstempel. Gefragt ist die Differenz vorne minus hinten.' }
      ],
      hint: 'Zeitstempel vorne minus Zeitstempel hinten.', solution: '$333{,}3\\,\\text{ns} − 83{,}3\\,\\text{ns} = 250\\,\\text{ns} = γ·\\frac{v·L_0}{c^2} = 1{,}25·200\\,\\text{ns}$.',
      explain: '$333{,}3 − 83{,}3 = 250\\,\\text{ns} = γ·v·L_0/c^2$. Am Bahnsteig **nicht gleichzeitig** – und das ist kein Laufzeit-Effekt: Die Zeitstempel gelten direkt an den Wänden.' },
    { need: { view: 'platform', beta: .6 }, text: 'Bleib im **Bahnsteigsystem** bei $0{,}6\\,c$ und schau beim nächsten Blitz auf die **Zuguhren** an den Wänden.',
      kind: 'mcq', q: 'Was zeigen die beiden Zuguhren jeweils in dem Moment, in dem das Licht bei ihnen eintrifft?',
      opts: [
        { t: 'Beide denselben Wert ($166{,}7\\,\\text{ns}$) – für den Zug also gleichzeitig.', ok: true, why: 'Die hintere Uhr ging vom Bahnsteig aus vor (Start $+100\\,\\text{ns}$), die vordere nach ($−100\\,\\text{ns}$). Die vordere läuft $250/1{,}25 = 200\\,\\text{ns}$ weiter und holt genau auf. Beide Beschreibungen passen zusammen.' },
        { t: 'Die hintere $83{,}3\\,\\text{ns}$, die vordere $333{,}3\\,\\text{ns}$.', why: 'Das sind die **Bahnsteig**-Zeitstempel. Die Zuguhren zeigen etwas anderes – schau auf die Kästchen über den Wänden.' },
        { t: 'Die vordere mehr als die hintere, weil das Licht später ankommt.', why: 'Die vordere Uhr startete $200\\,\\text{ns}$ im Rückstand. Beim Eintreffen zeigen beide gleich viel.' }
      ],
      hint: 'Achte auf die eingefrorenen Werte „Zuguhr beim Eintreffen“.' },
    { need: { view: 'platform', beta: 0 }, text: 'Stell $v = 0$ ein (Bahnsteigsystem) und löse den Blitz aus.',
      kind: 'mcq', q: 'Was passiert bei $v = 0$?',
      opts: [
        { t: 'Gleichzeitig: Zug und Bahnsteig sind dann dasselbe IS.', ok: true, why: 'Ohne Relativbewegung gibt es nur ein IS. Der Unterschied $γ·v·L_0/c^2$ ist bei $v = 0$ null.' },
        { t: 'Hinten immer noch früher, nur weniger.', why: 'Bei $v = 0$ läuft keine Wand dem Licht entgegen. Beide Wege sind $50\\,\\text{m}$.' },
        { t: 'Vorne früher.', why: 'Kein Grund dafür: Beide Wände ruhen, beide Wege gleich lang.' }
      ],
      hint: 'Was ist $γ·v·L_0/c^2$ für $v = 0$?' }
  ];

  registerMode('w3', 'lamp', (root, ctx) => {
    let beta = .6, view = 'train', tab = 0, missionIdx = 0, mistakes = 0;
    let T = 0, phase = 'idle', tEnd = 1, lastRun = null, asked = false, hit = { back: null, front: null };
    const sv = Store.data.parts['w3/lamp'] || {};
    if (!ctx.done() && Number.isInteger(sv.m)) { missionIdx = Math.min(sv.m, MISSIONS.length); mistakes = sv.mistakes || 0; }
    if (Number.isFinite(sv.beta)) beta = sv.beta;
    if (sv.view === 'train' || sv.view === 'platform') view = sv.view;
    if (ctx.done()) missionIdx = MISSIONS.length;

    const tabBar = tabs([{ label: 'Missionen', done: ctx.done() }, { label: 'Freies Spiel' }], i => { tab = i; renderMission(); });
    const missionBox = h('div', { class: 'sheet lined mission stack-s' });
    const qSlot = h('div', { class: 'stack-s' });
    const stageWrap = h('div', { class: 'w3-stage' });
    const hitBar = h('div', { class: 'w3-hits', 'aria-live': 'polite' });
    const valBox = h('div', { class: 'sheet stack-s' });

    const viewSeg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Bezugssystem' });
    [['train', 'Zugsystem'], ['platform', 'Bahnsteigsystem']].forEach(([k, l]) => {
      const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(view === k), 'data-view': k }, l);
      b.addEventListener('click', () => { view = k; $$('.chip', viewSeg).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.view === k))); reset(); persist(); Sound.play('click'); });
      viewSeg.append(b);
    });
    const vSlider = slider({ id: 'w3-lamp-v', label: 'Zuggeschwindigkeit $v$', min: 0, max: .9, step: .05, value: beta, show: b => `${fmt(b, 2)} c`, oninput: b => { beta = Math.round(b * 100) / 100; reset(); persist(); } });
    const fireBtn = h('button', { class: 'btn primary', type: 'button' }, 'Blitz!');
    const resetBtn = h('button', { class: 'btn small', type: 'button' }, 'Zurücksetzen');
    fireBtn.addEventListener('click', fire);
    resetBtn.addEventListener('click', () => { reset(); Sound.play('click'); });
    const controls = h('div', { class: 'sheet stack-s' },
      h('h3', {}, 'Steuerung'), viewSeg, vSlider,
      h('div', { class: 'row' }, fireBtn, resetBtn),
      h('p', { class: 'muted', html: rich('Zug: $L_0 = 100\\,\\text{m}$, Lampe genau in der Mitte. Licht: $c = 0{,}3\\,\\text{m}$ pro Nanosekunde.') }));

    root.append(tabBar, missionBox, stageWrap, hitBar, qSlot, controls, valBox,
      why('**Zugsystem:** Der Zug ruht. Das Licht läuft nach vorne und hinten je $50\\,\\text{m}$ mit $c$ ⇒ es trifft beide Enden gleichzeitig.<br>**Bahnsteigsystem:** Auch hier hat das Licht in beide Richtungen $c$ (Postulat 2). Aber die hintere Wand läuft ihm entgegen, die vordere flieht ⇒ hinten trifft es früher. Unterschied: $Δt = γ·\\frac{v·L_0}{c^2}$.<br>**Kein Laufzeit-Effekt:** Die Zeitstempel stammen von Uhren direkt an den Wänden. Es gibt nichts mehr herauszurechnen.', 'Warum? (Lampe)'),
      why('Die Zuguhren sind **im Zugsystem** synchronisiert. Vom Bahnsteig aus geht die hintere um $v·L_0/c^2$ vor (bei $0{,}6\\,c$: $200\\,\\text{ns}$). In den $250\\,\\text{ns}$ Bahnsteigzeit zwischen den beiden Treffern läuft die bewegte vordere Uhr nur $250/1{,}25 = 200\\,\\text{ns}$ weiter – sie holt den Rückstand genau auf. Darum zeigen beide Zuguhren beim Eintreffen denselben Wert.', 'Warum zeigen die Zuguhren dasselbe?'));

    /* ---------- Canvas ---------- */
    const S = makeCanvas(stageWrap, .66, 390);
    let k = D.colors();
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
        if (T < res.back) { c.beginPath(); c.arc(toPx(pb), yBeam, 5, 0, Math.PI * 2); c.fill(); c.stroke(); }
        if (T < res.front) { c.beginPath(); c.arc(toPx(pf), yBeam, 5, 0, Math.PI * 2); c.fill(); c.stroke(); }
        if (T < 25) { c.globalAlpha = 1 - T / 25; c.beginPath(); c.arc(toPx(xe), yBeam, 14, 0, Math.PI * 2); c.fill(); }
        c.restore();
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
      D.label(c, view === 'train' ? `Zug ruht, Bahnsteig fährt mit ${fmt(beta, 2)} c nach hinten` : `Zug fährt mit ${fmt(beta, 2)} c nach rechts`, 12, 37, { color: k.pencil });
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
      Sound.play('click');
      if (reduceMotion()) { T = tEnd; step(0); }
    }
    function step(dt) {
      if (phase !== 'run') return;
      const res = arrivals(beta, view);
      T = Math.min(tEnd, T + dt * tEnd / 2.6);
      for (const w of ['back', 'front']) {
        if (!hit[w] && T >= res[w]) {
          hit[w] = { t: res[w], clock: clockAt(w === 'back' ? -L0 / 2 : L0 / 2, res[w], beta, view) };
          renderHits();
          Sound.play('click');
        }
      }
      if (T >= tEnd) done(res);
    }
    function done(res) {
      phase = 'done';
      fireBtn.disabled = false;
      const same = Math.abs(res.front - res.back) < .05;
      stampEl = h('div', { class: 'stamp stay' + (same ? '' : ' no') }, same ? 'GLEICHZEITIG' : 'NICHT GLEICHZEITIG');
      hitBar.append(stampEl);
      Sound.play('stamp');
      lastRun = { view, beta };
      renderValues();
      ctx.setHelp({ answer: '', feedback: `${view === 'train' ? 'Zugsystem' : 'Bahnsteigsystem'}, v = ${fmt(beta, 2)} c: hinten ${D.ns(res.back)}, vorne ${D.ns(res.front)} ⇒ ${same ? 'gleichzeitig' : 'nicht gleichzeitig'}. Zuguhren beim Eintreffen: hinten ${D.ns(hit.back.clock)}, vorne ${D.ns(hit.front.clock)}.` });
      maybeAsk();
    }

    /* ---------- Zeitstempel unter der Bühne ---------- */
    function renderHits() {
      hitBar.innerHTML = '';
      const tl = view === 'train' ? 't′' : 't';
      const cell = (name, w) => h('div', { class: 'w3-hit' + (hit[w] ? ' on' : '') },
        h('span', { class: 'pixel' }, name),
        hit[w] ? h('span', { html: rich(`${tl} = **${D.ns(hit[w].t)}**`) }) : h('span', { class: 'muted' }, phase === 'run' ? 'Licht unterwegs …' : 'noch kein Licht'),
        hit[w] ? h('small', { class: 'muted' }, `Zuguhr dort: ${D.ns(hit[w].clock)}`) : null);
      hitBar.append(cell('Eintreffen hinten', 'back'), cell('Eintreffen vorne', 'front'));
      if (stampEl) hitBar.append(stampEl);
    }

    /* ---------- Werte ---------- */
    function renderValues() {
      const res = arrivals(beta, view), l = res.l;
      const rows = [
        ['$v/c$ · $γ$', `${fmt(beta, 2)} · ${fmt(l.gamma, 3)}`, ''],
        ['Zuglänge im gewählten System', view === 'train' ? '100 m' : `${fmt(l.L, 1)} m`, view === 'train' ? 'Eigenlänge $L_0$' : '$L = L_0/γ$'],
        ['Eintreffen hinten', D.ns(res.back), view === 'train' ? '$50\\,\\text{m}/c$' : '$\\frac{L/2}{c + v}$'],
        ['Eintreffen vorne', D.ns(res.front), view === 'train' ? '$50\\,\\text{m}/c$' : '$\\frac{L/2}{c − v}$'],
        ['Unterschied vorne − hinten', D.ns(res.front - res.back), view === 'train' ? 'gleichzeitig' : '$= γ·v·L_0/c^2$'],
        ['Vorsprung hintere Zuguhr (Bahnsteig)', D.ns(KKSim.clockLead(L0, beta) * 1e9), '$v·L_0/c^2$ (Bonus)'],
        ['Zuguhren beim Eintreffen', D.ns(l.clockBackAtArrival * 1e9) + ' / ' + D.ns(l.clockFrontAtArrival * 1e9), 'hinten / vorne']
      ];
      valBox.innerHTML = `<h3>Werte</h3><div class="tbl-wrap"><table class="vals"><tbody>${rows.map(([a, b, n]) => `<tr><td>${rich(a)}${n ? `<br><small class="muted">${rich(n)}</small>` : ''}</td><td class="v">${b}</td></tr>`).join('')}</tbody></table></div>`;
      ctx.setHelp({ values: { System: view === 'train' ? 'Zugsystem' : 'Bahnsteigsystem', 'v/c': fmt(beta, 2), γ: fmt(l.gamma, 3), 'L₀': '100 m', 'Eintreffen hinten': D.ns(res.back), 'Eintreffen vorne': D.ns(res.front), 'Zuguhren beim Eintreffen': D.ns(l.clockBackAtArrival * 1e9) } });
    }

    /* ---------- Missionen ---------- */
    const matches = need => lastRun && lastRun.view === need.view && Math.abs(lastRun.beta - need.beta) < 1e-6;
    function renderMission() {
      missionBox.innerHTML = ''; qSlot.innerHTML = ''; asked = false;
      if (tab === 1) {
        missionBox.append(h('h3', {}, 'Freies Spiel'), h('p', { html: rich('Probier alle Geschwindigkeiten aus. Im Zugsystem bleibt es immer gleichzeitig, am Bahnsteig wächst der Unterschied mit $v$. Die Zuguhren zeigen beim Eintreffen aber immer denselben Wert.') }));
        ctx.setHelp({ task: 'Lampen-Labor, freies Spiel: Lampe in der Zugmitte, v und System einstellen, Blitz auslösen.', answer: '', feedback: '' });
        return;
      }
      if (missionIdx >= MISSIONS.length) {
        missionBox.append(h('h3', {}, 'Alle Missionen geschafft!'), h('p', { html: rich('Im freien Spiel kannst du weiter experimentieren. Merke: **Licht aus der Mitte kommt gleichzeitig an ⇔ gleichzeitig – in diesem IS.**') }));
        ctx.setHelp({ task: 'Lampen-Labor: alle Missionen geschafft.', answer: '', feedback: '' });
        return;
      }
      const M = MISSIONS[missionIdx];
      missionBox.append(
        h('div', { class: 'row' }, h('span', { class: 'pixel red' }, `Mission ${missionIdx + 1}/${MISSIONS.length}`), h('h3', {}, 'Ausprobieren')),
        h('div', { class: 'q-text', html: rich(M.text) }));
      ctx.setHelp({ task: `Lampen-Labor, Mission ${missionIdx + 1}: ${plain(M.text)} Danach: ${plain(M.q)}`, answer: '', feedback: '' });
      maybeAsk();
    }
    function maybeAsk() {
      if (tab === 1 || missionIdx >= MISSIONS.length || asked) return;
      const M = MISSIONS[missionIdx];
      if (!matches(M.need)) {
        qSlot.innerHTML = '';
        if (lastRun && phase === 'done') qSlot.append(h('div', { class: 'note', html: rich(`Für diese Mission: **${M.need.view === 'train' ? 'Zugsystem' : 'Bahnsteigsystem'}** und $v = ${fmt(M.need.beta, 1)}\\,c$ einstellen, dann **Blitz!**`) }));
        return;
      }
      qSlot.innerHTML = '';
      asked = true;
      const onDone = (first, m) => {
        mistakes += m; persist();
        const nextBtn = h('button', { class: 'btn primary', type: 'button' }, missionIdx === MISSIONS.length - 1 ? 'Labor abschließen' : 'Nächste Mission');
        nextBtn.addEventListener('click', () => {
          missionIdx++; lastRun = null; persist();
          if (missionIdx >= MISSIONS.length && !ctx.done()) {
            ctx.finish(starsFrom(mistakes, 0, 2), `Lampen-Labor geschafft! ${mistakes ? mistakes + ' Fehlversuch(e).' : 'Alles auf Anhieb.'} Die Definition der Gleichzeitigkeit steht jetzt im Formelheft.`);
            tabBar.markDone(0);
            Store.data.parts['w3/lamp'] = { beta, view };
            Store.save();
          }
          renderMission();
        });
        qSlot.append(h('div', { class: 'row' }, nextBtn));
      };
      if (M.kind === 'num') qSlot.append(numq({ q: M.q, label: 'Ablesen & rechnen', unit: M.unit, answer: M.answer, tol: M.tol, checks: M.checks, hint: M.hint, solution: M.solution, explain: M.explain, onDone }));
      else qSlot.append(mcq({ q: M.q, label: 'Beobachten', opts: M.opts, hint: M.hint, onDone }));
    }
    function persist() {
      Store.data.parts['w3/lamp'] = { m: missionIdx, mistakes, beta, view };
      Store.save();
    }

    const stopLoop = loop(dt => { step(dt); draw(); });
    renderMission();
    renderHits();
    renderValues();
    return () => { stopLoop(); S.dispose(); };
  });
})();
