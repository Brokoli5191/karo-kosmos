'use strict';
/* =====================================================================
   Welt 3 · Modus 6: Zuglänge – Die Auflösung
   Das Rätsel aus Welt 2 (Mitschrift IMG_45848/49), beide Versionen
   aus beiden Systemen: L₀ = 100 m, v = 0,6 c, γ = 1,25.
   Version 1: Bahnhof markiert gleichzeitig ⇒ 80 m (Zug: 64 m).
   Version 2: Zug spritzt gleichzeitig ⇒ 100 m (Bahnhof: 125 m).
   Alle Marken landen am Bahnsteig und bleiben dort.
   ===================================================================== */
(() => {
  const D = W3Draw;
  const L0 = 100, BETA = .6, CN = KKSim.C_NS;
  const G = KKSim.gammaBeta(BETA), L = L0 / G;
  const V1 = KKSim.lengthV1(L0, BETA), V2 = KKSim.lengthV2(L0, BETA);
  const front2 = KKSim.toPlatform({ t: 0, x: L0 }, BETA); // Zug feuert vorne bei t′ = 0
  const VERS = {
    1: { events: [{ w: 'back', t: 0, x: 0 }, { w: 'front', t: 0, x: L }], by: 'station', range: { station: [-150, 150], train: [-300, 100] } },
    2: { events: [{ w: 'back', t: 0, x: 0 }, { w: 'front', t: front2.t * 1e9, x: front2.x }], by: 'train', range: { station: [-100, 350], train: [-150, 200] } }
  };
  const appear = (e, frame) => (frame === 'station' ? e.t : KKSim.toTrain({ t: e.t * 1e-9, x: e.x }, BETA).t * 1e9);
  const posAt = (xPlat, frame, tau) => (frame === 'station' ? xPlat : xPlat / G - BETA * CN * tau);

  const Q = {
    1: [
      { q: '**Bahnhof:** Wie weit liegen die beiden Markierungen auseinander?', unit: 'm', answer: V1.station, tol: .5,
        checks: [{ test: v => Math.abs(v - 100) < .5, msg: '$100\\,\\text{m}$ ist die Eigenlänge im Zug. Der Bahnhof markiert den **bewegten** Zug: $L = L_0/γ$.' }, { test: v => Math.abs(v - 125) < .5, msg: 'Mal $γ$ ist die falsche Richtung. Bewegte Längen sind kürzer.' }],
        hint: '$L = L_0/γ = 100\\,\\text{m}/1{,}25$', solution: '$L = \\frac{100\\,\\text{m}}{1{,}25} = 80\\,\\text{m}$', explain: '$80\\,\\text{m} = L_0/γ$. So misst der Bahnhof den Zug.' },
      { q: '**Zug:** Für den Zug wurde vorne **früher** markiert als hinten (Mitschrift ✓). Um wie viele Nanosekunden?', unit: 'ns', answer: V1.dtTrain * 1e9, tol: 1,
        checks: [
          { test: v => Math.abs(v - 250) < 1.5, msg: '$250\\,\\text{ns}$ gehört zu Version 2 (im Zug $100\\,\\text{m}$ auseinander und gleichzeitig). Hier: $γ·\\frac{v·80\\,\\text{m}}{c^2} = \\frac{v·L_0}{c^2}$.' },
          { test: v => Math.abs(v - 160) < 1.5, msg: 'Fast: Mit $80\\,\\text{m}$ kommt noch $γ$ dazu: $γ·v·80\\,\\text{m}/c^2 = v·L_0/c^2$.' }
        ],
        hint: 'Derselbe Wert wie der Vorsprung der hinteren Uhr: $v·L_0/c^2$.', solution: '$Δt\' = \\frac{v·L_0}{c^2} = \\frac{0{,}6·100\\,\\text{m}}{3·10^8\\,\\text{m/s}} = 200\\,\\text{ns}$', explain: '$200\\,\\text{ns} = v·L_0/c^2$ – derselbe Wert wie „hintere Uhr geht vor“.' },
      { q: 'In diesen $200\\,\\text{ns}$ fährt der Bahnsteig für den Zug mit $0{,}6\\,c$ nach hinten. Wie weit **wandert die vordere Markierung** zurück?', unit: 'm', answer: V1.drift, tol: .3,
        checks: [{ test: v => Math.abs(v - 60) < .5, msg: 'Mit $c$ gerechnet. Der Bahnsteig fährt aber nur mit $0{,}6\\,c = 0{,}18\\,\\text{m/ns}$.' }, { test: v => Math.abs(v - 45) < .5, msg: '$45\\,\\text{m}$ gehört zu Version 2 ($250\\,\\text{ns}$). Hier sind es $200\\,\\text{ns}$.' }],
        hint: '$s = v·Δt\' = 0{,}18\\,\\text{m/ns}·200\\,\\text{ns}$', solution: '$s = 0{,}6·0{,}3\\,\\text{m/ns}·200\\,\\text{ns} = 36\\,\\text{m}$', explain: '$36\\,\\text{m}$ wandert die vordere Marke nach hinten, bevor hinten markiert wird.' },
      { q: 'Wie weit liegen die Markierungen **im Zugsystem** auseinander?', unit: 'm', answer: V1.sepTrain, tol: .3,
        checks: [{ test: v => Math.abs(v - 136) < .5, msg: 'Die vordere Marke wandert nach **hinten**, Richtung hintere Marke: abziehen.' }, { test: v => Math.abs(v - 80) < .5, msg: '$80\\,\\text{m}$ ist der Abstand im Bahnhof. Im Zug: $100\\,\\text{m} − 36\\,\\text{m}$.' }],
        hint: '$100\\,\\text{m} − 36\\,\\text{m}$', solution: '$100\\,\\text{m} − 36\\,\\text{m} = 64\\,\\text{m} = \\frac{80\\,\\text{m}}{γ}$', explain: '$64\\,\\text{m} = 80\\,\\text{m}/γ$. Für den Zug ist die Bahnhofs-Strecke zwischen den Marken verkürzt.' }
    ],
    2: [
      { q: '**Bahnhof:** Für den Bahnhof wurde vorne **später** gefeuert („Zuganfang zu spät, Zugende zu früh“, Mitschrift ✓). Um wie viele Nanosekunden?', unit: 'ns', answer: V2.dtStation * 1e9, tol: 1,
        checks: [{ test: v => Math.abs(v - 200) < 1.5, msg: '$200\\,\\text{ns}$ wäre Version 1. Hier sind die Schüsse **im Zug** $100\\,\\text{m}$ auseinander gleichzeitig: $γ·v·L_0/c^2$.' }],
        hint: '$γ·\\frac{v·L_0}{c^2}$ – wie bei der Lampe.', solution: '$Δt = γ·\\frac{v·L_0}{c^2} = 1{,}25·200\\,\\text{ns} = 250\\,\\text{ns}$', explain: '$250\\,\\text{ns} = γ·v·L_0/c^2$ – dieselbe Zahl wie bei der Lampe.' },
      { q: 'Wie weit **fährt der Zug** in diesen $250\\,\\text{ns}$?', unit: 'm', answer: V2.drift, tol: .3,
        checks: [{ test: v => Math.abs(v - 75) < .5, msg: 'Mit $c$ gerechnet. Der Zug fährt mit $0{,}6\\,c = 0{,}18\\,\\text{m/ns}$.' }, { test: v => Math.abs(v - 36) < .5, msg: '$36\\,\\text{m}$ gehört zu Version 1 ($200\\,\\text{ns}$).' }],
        hint: '$0{,}18\\,\\text{m/ns}·250\\,\\text{ns}$', solution: '$s = 0{,}18\\,\\text{m/ns}·250\\,\\text{ns} = 45\\,\\text{m}$', explain: '$45\\,\\text{m}$ weiter vorne trifft der vordere Schuss den Bahnsteig.' },
      { q: 'Wie weit liegen die Farbflecken **im Bahnhofssystem** auseinander?', unit: 'm', answer: V2.sepStation, tol: .3,
        checks: [
          { test: v => Math.abs(v - 145) < .5, msg: 'Der Zug ist im Bahnhof nur $80\\,\\text{m}$ lang, nicht $100\\,\\text{m}$.' },
          { test: v => Math.abs(v - 35) < .5, msg: 'Der Zug fährt nach **vorne**: Der vordere Fleck landet $45\\,\\text{m}$ weiter vorne – addieren.' },
          { test: v => Math.abs(v - 100) < .5, msg: '$100\\,\\text{m}$ ist der Abstand im **Zug**. Im Bahnhof: $80\\,\\text{m} + 45\\,\\text{m}$.' }
        ],
        hint: '$80\\,\\text{m} + 45\\,\\text{m}$', solution: '$80\\,\\text{m} + 45\\,\\text{m} = 125\\,\\text{m} = γ·L_0$', explain: '$125\\,\\text{m} = γ·L_0$. Im Zug liegen die Flecken $100\\,\\text{m}$ auseinander – für den Zug ist die Bahnsteig-Strecke von $125\\,\\text{m}$ auf $100\\,\\text{m}$ verkürzt.' }
    ]
  };
  const FINAL = {
    q: 'Fazit: Bahnhof und Zug messen jeweils die Länge des **anderen** kürzer. Wer hat recht?',
    opts: [
      { t: 'Beide – ohne Widerspruch, weil sie „gleichzeitig markiert“ verschieden verstehen.', ok: true, why: 'Genau. Version 1: Bahnhof markiert gleichzeitig ⇒ Zug $80\\,\\text{m}$, für den Zug liegen die Marken nur $64\\,\\text{m}$ auseinander. Version 2: Zug markiert gleichzeitig ⇒ $100\\,\\text{m}$, für den Bahnhof liegen die Flecken $125\\,\\text{m}$ auseinander. Jeder hält die Markierungen des anderen für nicht gleichzeitig. **Rätsel aus Welt 2 gelöst.**' },
      { t: 'Nur der Bahnhof, weil er ruht.', why: '„Ruhen“ ist relativ. Postulat 1: Kein IS ist ausgezeichnet.' },
      { t: 'Keiner – die Längen ändern sich in Wahrheit nicht.', why: 'Die Messungen sind echt und reproduzierbar. Es gibt nur keine „wahre“ Gleichzeitigkeit, also auch keine absolute Länge eines bewegten Objekts.' }
    ],
    hint: 'Was braucht man, um eine bewegte Länge zu messen?'
  };

  registerMode('w3', 'length', (root, ctx) => {
    let ver = 1, frame = 'station', tau = -150, playing = true, mistakes = 0, prog = { 1: 0, 2: 0, fin: false };
    const saved = Store.data.parts['w3/length'] || {};
    if (saved.prog) { prog = Object.assign(prog, saved.prog); mistakes = saved.mistakes || 0; }
    else if (ctx.done()) prog = { 1: 4, 2: 3, fin: true };
    if (prog[1] >= 4 && prog[2] < 3) ver = 2;

    const tabBar = tabs([{ label: 'Version 1 · Bahnhof', done: prog[1] >= 4 }, { label: 'Version 2 · Zug', done: prog[2] >= 3 }], i => { ver = i + 1; frame = VERS[ver].by; syncSeg(); restart(); renderQ(); renderIntro(); }, ver - 1);
    const intro = h('div', { class: 'sheet lined stack-s' });
    const stageWrap = h('div', { class: 'w3-stage' });
    const frameSeg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Bezugssystem' });
    [['station', 'Bahnhofssystem'], ['train', 'Zugsystem']].forEach(([k, l]) => {
      const b = h('button', { class: 'chip', type: 'button', 'data-f': k, 'aria-pressed': String(frame === k) }, l);
      b.addEventListener('click', () => { frame = k; syncSeg(); restart(); Sound.play('click'); });
      frameSeg.append(b);
    });
    const syncSeg = () => $$('.chip', frameSeg).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.f === frame)));
    const playBtn = h('button', { class: 'btn small', type: 'button' }, 'Pause');
    playBtn.addEventListener('click', () => { playing = !playing; if (playing && tau >= range()[1]) tau = range()[0]; playBtn.textContent = playing ? 'Pause' : 'Abspielen'; Sound.play('click'); });
    const tSlider = h('input', { type: 'range', min: 0, max: 1000, step: 1, value: 0, 'aria-label': 'Zeit' });
    tSlider.addEventListener('input', () => { playing = false; playBtn.textContent = 'Abspielen'; const [a, b] = range(); tau = a + (b - a) * tSlider.value / 1000; });
    const tLabel = h('span', { class: 'val' });
    const controls = h('div', { class: 'sheet stack-s' }, frameSeg,
      h('div', { class: 'slider' }, h('label', { class: 'lab' }, h('span', {}, 'Zeit im gewählten System'), tLabel), tSlider),
      h('div', { class: 'row' }, playBtn));
    const qSlot = h('div', { class: 'stack' });
    const endSlot = h('div');
    root.append(tabBar, intro, stageWrap, controls, qSlot, endSlot,
      why('**Warum zwei verschiedene Längen?** Eine bewegte Länge misst man, indem man Anfang und Ende **gleichzeitig** markiert. „Gleichzeitig“ hängt aber vom IS ab.<br>**Version 1:** Der Bahnhof markiert gleichzeitig (Bahnhofs-IS) ⇒ $80\\,\\text{m}$. Für den Zug wurde vorne $200\\,\\text{ns}$ früher markiert; in der Zeit wandert die vordere Marke $36\\,\\text{m}$ zurück ⇒ $64\\,\\text{m} = 80\\,\\text{m}/γ$.<br>**Version 2:** Der Zug spritzt gleichzeitig (Zug-IS) ⇒ $100\\,\\text{m}$. Für den Bahnhof wurde vorne $250\\,\\text{ns}$ später gespritzt; in der Zeit fährt der Zug $45\\,\\text{m}$ ⇒ $125\\,\\text{m} = γ·L_0$.', 'Die Auflösung in Kurzform'));

    function persist() { Store.data.parts['w3/length'] = { prog, mistakes }; Store.save(); }
    const range = () => VERS[ver].range[frame];
    function restart() { tau = range()[0]; playing = true; playBtn.textContent = 'Pause'; }

    function renderIntro() {
      intro.innerHTML = '';
      intro.append(ver === 1
        ? h('div', { class: 'stack-s' }, h('h3', {}, 'Version 1: Der Bahnhof markiert gleichzeitig'), h('p', { html: rich('Männchen am Bahnsteig mit synchronisierten **Bahnhofs**-Uhren spritzen Farbe auf den Bahnsteig, genau dort, wo Zuganfang und Zugende gerade sind – **gleichzeitig im Bahnhofs-IS**. Schau es dir aus beiden Systemen an.') }))
        : h('div', { class: 'stack-s' }, h('h3', {}, 'Version 2: Der Zug spritzt gleichzeitig'), h('p', { html: rich('Jetzt feuern Farbspritzpistolen an Zuganfang und Zugende nach unten auf den Bahnsteig – **gleichzeitig im Zug-IS** (synchronisierte Zuguhren). Die Flecken bleiben am Bahnsteig.') })));
      ctx.setHelp({ task: `Zuglänge, Version ${ver}: ${ver === 1 ? 'Bahnhof markiert Anfang und Ende gleichzeitig (Bahnhofs-IS)' : 'Zug feuert die Farbspritzpistolen vorne und hinten gleichzeitig (Zug-IS)'}. L₀ = 100 m, v = 0,6 c, γ = 1,25.`, answer: '', feedback: '', values: { 'L₀': '100 m', v: '0,6 c', γ: '1,25', 'L am Bahnsteig': '80 m' } });
    }

    /* ---------- Canvas ---------- */
    const S = makeCanvas(stageWrap, .62, 380);
    const k = D.colors();
    function draw() {
      const W = S.w, H = S.h, c = S.ctx, u = Math.max(1, H / 240);
      const V = VERS[ver];
      c.fillStyle = k.paper; c.fillRect(0, 0, W, H);
      const x0 = -60, x1 = 170, pad = 10;
      const toPx = m => pad + (m - x0) / (x1 - x0) * (W - 2 * pad);
      const yT = 74 * u, hT = 34 * u, yP = yT + hT + 12;
      // Bahnsteig
      const mapM = m => toPx(posAt(m, frame, tau));
      D.platformCv(c, k, W, yP, mapM, { from: -300, to: 400, step: 10, labelEvery: 50 });
      // Zug
      const tb = frame === 'station' ? BETA * CN * tau : 0, tf = tb + (frame === 'station' ? L : L0);
      D.trainCv(c, k, toPx(tb), yT, toPx(tf) - toPx(tb), hT);
      // Zuglänge im System
      c.save(); c.strokeStyle = k.ink; c.lineWidth = 1.5;
      const yb = yT - 12;
      c.beginPath(); c.moveTo(toPx(tb), yb); c.lineTo(toPx(tf), yb); c.moveTo(toPx(tb), yb - 4); c.lineTo(toPx(tb), yb + 4); c.moveTo(toPx(tf), yb - 4); c.lineTo(toPx(tf), yb + 4); c.stroke(); c.restore();
      D.label(c, `Zug: ${fmt(frame === 'station' ? L : L0, 0)} m`, (toPx(tb) + toPx(tf)) / 2, yb - 5, { font: D.NUM_S, color: k.ink, align: 'center' });
      // Wer markiert?
      if (ver === 1) {
        V.events.forEach(e => { const px = mapM(e.x), on = tau >= appear(e, frame); manCv(c, px, yP + 30 * u, on); });
      } else {
        V.events.forEach(e => {
          const px = toPx(e.w === 'back' ? tb : tf), on = tau >= appear(e, frame) && tau < appear(e, frame) + 30;
          c.save(); c.fillStyle = k.red; c.fillRect(px - 4, yT + hT - 2, 8, 8); c.restore();
          if (on) { c.save(); c.strokeStyle = k.red; c.lineWidth = 3; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(px, yT + hT + 6); c.lineTo(px, yP); c.stroke(); c.restore(); }
        });
      }
      // Marken + Zeitstempel
      const marks = [];
      V.events.forEach(e => {
        const ta = appear(e, frame);
        if (tau < ta) return;
        const px = mapM(e.x);
        marks.push({ e, px, ta });
        D.splat(c, px, yP + 3, 5, k.red);
        const txt = `${frame === 'station' ? 't' : 't′'} = ${D.ns(ta, 0)}`;
        c.save(); c.font = D.NUM; const tw = c.measureText(txt).width; c.restore();
        D.label(c, txt, clamp(px - tw / 2, 3, W - tw - 3), yP + 54 * u, { font: D.NUM, color: k.red });
      });
      // Abstand der Marken
      if (marks.length === 2) {
        const [a, b] = marks.map(m => m.px).sort((p, q) => p - q);
        const dist = Math.abs(posAt(V.events[1].x, frame, tau) - posAt(V.events[0].x, frame, tau));
        const y = yP + 68 * u;
        c.save(); c.strokeStyle = k.red; c.lineWidth = 2;
        c.beginPath(); c.moveTo(a, y); c.lineTo(b, y); c.moveTo(a, y - 5); c.lineTo(a, y + 5); c.moveTo(b, y - 5); c.lineTo(b, y + 5); c.stroke(); c.restore();
        D.label(c, `Marken: ${fmt(dist, 0)} m`, (a + b) / 2, y + 16, { font: D.NUM, color: k.red, align: 'center' });
      }
      // Kopf
      D.label(c, frame === 'station' ? 'Bahnhofssystem' : 'Zugsystem', 10, 18, { font: '600 14px "Pixelify Sans", monospace', color: k.ink });
      D.label(c, frame === 'station' ? 'Zug fährt mit 0,6 c nach rechts' : 'Bahnsteig fährt mit 0,6 c nach links', 10, 35, { color: k.pencil });
      D.label(c, `${frame === 'station' ? 't' : 't′'} = ${D.ns(tau, 0)}`, W - 10, 18, { font: D.NUM, color: k.text, align: 'right' });
      tLabel.textContent = `${frame === 'station' ? 't' : 't′'} = ${D.ns(tau, 0)}`;
    }
    function manCv(c, x, y, on) {
      c.save(); c.strokeStyle = on ? k.red : k.text; c.fillStyle = on ? k.red : k.text; c.lineWidth = 2;
      c.beginPath(); c.arc(x, y - 16, 3.5, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x, y); c.moveTo(x, y); c.lineTo(x - 4, y + 7); c.moveTo(x, y); c.lineTo(x + 4, y + 7);
      if (on) { c.moveTo(x, y - 9); c.lineTo(x - 6, y - 20); } else { c.moveTo(x, y - 9); c.lineTo(x - 6, y - 3); }
      c.moveTo(x, y - 9); c.lineTo(x + 6, y - 3); c.stroke(); c.restore();
    }

    const stop = loop(dt => {
      const [a, b] = range();
      if (playing) {
        tau += dt * (b - a) / 6;
        if (tau >= b) { tau = b; playing = false; playBtn.textContent = 'Nochmal'; }
      }
      tSlider.value = String(Math.round((tau - a) / (b - a) * 1000));
      draw();
    });

    /* ---------- Fragen ---------- */
    function renderQ() {
      qSlot.innerHTML = ''; endSlot.innerHTML = '';
      const list = Q[ver], n = prog[ver];
      list.slice(0, n).forEach((q, i) => qSlot.append(feedback(true, { title: `Version ${ver} · Schritt ${i + 1} ✓`, body: q.explain })));
      if (n < list.length) {
        const q = list[n];
        ctx.setHelp({ task: `Zuglänge Version ${ver}: ${plain(q.q)}`, answer: '', feedback: '' });
        qSlot.append(numq({ q: q.q, label: `Version ${ver} · Schritt ${n + 1}/${list.length}`, unit: q.unit, answer: q.answer, tol: q.tol, checks: q.checks, hint: q.hint, solution: q.solution, explain: q.explain,
          onDone: (f, m) => {
            mistakes += m; prog[ver]++; persist();
            if (prog[ver] >= list.length) tabBar.markDone(ver - 1);
            qSlot.append(h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => {
              if (prog[ver] >= list.length && ver === 1 && prog[2] < Q[2].length) { ver = 2; tabBar.select(1); frame = VERS[2].by; syncSeg(); restart(); renderIntro(); }
              renderQ();
            } }, prog[ver] >= list.length ? (ver === 1 && prog[2] < Q[2].length ? 'Weiter zu Version 2' : 'Weiter') : 'Nächster Schritt')));
          } }));
        return;
      }
      if (prog[1] < Q[1].length || prog[2] < Q[2].length) {
        const other = prog[1] < Q[1].length ? 1 : 2;
        qSlot.append(h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => { ver = other; tabBar.select(other - 1); frame = VERS[other].by; syncSeg(); restart(); renderIntro(); renderQ(); } }, `Jetzt Version ${other}`)));
        return;
      }
      if (!prog.fin) {
        ctx.setHelp({ task: plain(FINAL.q), answer: '', feedback: '' });
        qSlot.append(summaryEl(), mcq({ q: FINAL.q, label: 'Fazit', opts: FINAL.opts, hint: FINAL.hint, onDone: (f, m) => {
          mistakes += m; prog.fin = true; persist();
          if (!ctx.done()) {
            ctx.finish(starsFrom(mistakes, 1, 4), `Zuglänge aufgelöst! ${mistakes ? mistakes + ' Fehlversuch(e).' : 'Alles auf Anhieb.'} Das Rätsel aus Welt 2 ist geknackt.`);
            Store.data.parts['w3/length'] = {};
            Store.save();
          }
          showSolved();
        } }));
        return;
      }
      qSlot.append(summaryEl());
      showSolved();
    }
    function summaryEl() {
      return h('div', { class: 'sheet stack-s' }, h('h3', {}, 'Beide Versionen'), h('div', { class: 'tbl-wrap' }, h('table', { class: 'vals', html: `<thead><tr><th>Abstand der Marken</th><th>Bahnhof</th><th>Zug</th></tr></thead><tbody>
        <tr><td>V1: Bahnhof markiert</td><td class="v"><b>${fmt(V1.station, 0)} m</b></td><td class="v">${fmt(V1.sepTrain, 0)} m</td></tr>
        <tr><td>V2: Zug spritzt</td><td class="v">${fmt(V2.sepStation, 0)} m</td><td class="v"><b>${fmt(V2.train, 0)} m</b></td></tr></tbody>` })),
        h('p', { class: 'muted', html: rich(`Fett: das System, das gleichzeitig markiert hat. Zeitversatz im jeweils anderen System: V1 im Zug vorne $${fmt(V1.dtTrain * 1e9, 0)}\\,\\text{ns}$ **früher**, V2 im Bahnhof vorne $${fmt(V2.dtStation * 1e9, 0)}\\,\\text{ns}$ **später**.`) }),
        h('p', { class: 'muted', html: rich('Version 1: $64 = 80/γ$. Version 2: $125 = γ·100$. Wer gleichzeitig markiert, misst den bewegten Zug kürzer – und der andere hält diese Markierung für nicht gleichzeitig.') }));
    }
    function showSolved() {
      endSlot.innerHTML = '';
      const note = h('div', { class: 'note tape solved-note stack-s' },
        h('div', { class: 'pixel ink' }, 'Rätsel aus Welt 2 gelöst'),
        h('p', { html: rich('In Welt 2 hielt der Zug die Farbmarkierungen des Bahnhofs nicht für gleichzeitig. Jetzt ist klar, warum: **Gleichzeitigkeit ist relativ.** Beide messen die Länge des anderen kürzer, ohne Widerspruch.') }),
        h('div', { class: 'row' }, h('button', { class: 'btn small', onclick: () => Router.go('w2-train') }, 'Zurück zum Rätsel in Welt 2')));
      note.append(h('div', { class: 'stamp stay' }, 'GELÖST'));
      endSlot.append(note);
    }

    renderIntro();
    frame = VERS[ver].by; syncSeg(); restart();
    renderQ();
    return () => { stop(); S.dispose(); };
  });
})();
