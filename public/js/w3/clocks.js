'use strict';
/* =====================================================================
   Welt 3 · Modus 4: Uhrenkette
   Teil 1: Zuguhren H, M, V per Lichtblitz aus der Mitte synchronisieren.
   Teil 2: „Foto“ vom Bahnsteig – welche Uhr geht vor? (v·L₀/c², Bonus)
   Teil 3: Profi-Check mit 83,3 / 333,3 / 250 / 200 ns.
   ===================================================================== */
(() => {
  const D = W3Draw;
  const L0 = 100, CN = KKSim.C_NS;
  const T_ARR = 50 / CN; // 166,7 ns

  const Q_SYNC = {
    q: 'Warum dürfen die Uhren H und V beim Eintreffen des Lichts auf **denselben Wert** gestellt werden?',
    opts: [
      { t: 'Das Licht läuft von der Mitte nach beiden Seiten gleich weit und hat im Zugsystem in beide Richtungen $c$ – es trifft gleichzeitig ein.', ok: true, why: 'Genau: Einstein-Synchronisation. Gleiche Wege ($50\\,\\text{m}$), gleiche Geschwindigkeit ($c$, Postulat 2) ⇒ gleichzeitiges Eintreffen **im Zugsystem**.' },
      { t: 'Weil H und V gleich gebaut sind.', why: 'Gleiche Bauart sorgt für gleiches Tempo, aber nicht für gleiche Anzeige. Dafür braucht es das Signal aus der Mitte.' },
      { t: 'Weil der Zug fährt und das ausgleicht.', why: 'Im Zugsystem fährt der Zug nicht. Dort ruht er, und das Licht hat in beide Richtungen $c$.' }
    ], hint: 'Gleiche Wege, gleiche Geschwindigkeit.'
  };
  const Q_AGREE = {
    q: 'Der Bahnsteig schaut beim Synchronisieren zu (Zug mit $0{,}6\\,c$). Stimmt er zu, dass H und V **gleichzeitig** gestellt wurden?',
    opts: [
      { t: 'Nein: Für ihn läuft H dem Licht entgegen und wird früher gestellt – H geht für ihn vor.', ok: true, why: 'Genau. Am Bahnsteig erreicht das Licht H nach $83{,}3\\,\\text{ns}$, V erst nach $333{,}3\\,\\text{ns}$. H wurde früher „angeworfen“ und zeigt vom Bahnsteig aus mehr an: **Hintere Uhren gehen vor.**' },
      { t: 'Ja, Licht aus der Mitte kommt immer gleichzeitig an.', why: 'Nur im System, in dem die Mitte und die Uhren **ruhen**. Für den Bahnsteig bewegen sich die Uhren.' },
      { t: 'Nein: Für ihn wird V früher gestellt.', why: 'V flieht vor dem Licht, H kommt ihm entgegen. Also wird H früher erreicht.' }
    ], hint: 'Wer kommt dem Licht vom Bahnsteig aus entgegen?'
  };
  const Q_PRO_END = {
    q: 'Die vordere Uhr startete vom Bahnsteig aus $200\\,\\text{ns}$ **hinter** der hinteren und läuft bis zum Eintreffen $200\\,\\text{ns}$ weiter. Was folgt?',
    opts: [
      { t: 'Beim Eintreffen zeigen beide Zuguhren denselben Wert ⇒ für den Zug gleichzeitig. Beide Beschreibungen passen zusammen.', ok: true, why: 'Genau. Der Bahnsteig sagt „hinten früher“, die Zuguhren sagen „gleichzeitig“ – und die Zahlen sind konsistent: Der Rückstand von $200\\,\\text{ns}$ wird genau aufgeholt.' },
      { t: 'Die vordere Uhr zeigt $200\\,\\text{ns}$ mehr – der Zug irrt sich.', why: 'Sie hat $200\\,\\text{ns}$ Rückstand und läuft $200\\,\\text{ns}$ weiter: Rückstand und Weiterlaufen heben sich auf.' },
      { t: 'Die hintere Uhr zeigt mehr, weil das Licht dort früher war.', why: 'Die hintere Uhr hatte zwar Vorsprung, aber das Licht kam dort auch früher an. Am Ende zeigen beide gleich viel.' }
    ], hint: 'Rückstand $200\\,\\text{ns}$, Weiterlaufen $200\\,\\text{ns}$.'
  };

  registerMode('w3', 'clocks', (root, ctx) => {
    let stage = 0, mistakes = 0, photoBeta = .6;
    const saved = Store.data.parts['w3/clocks'] || {};
    if (Number.isInteger(saved.stage)) { stage = saved.stage; mistakes = saved.mistakes || 0; }
    else if (ctx.done()) stage = 7;

    const head = h('div', { class: 'sheet lined stack-s' });
    const body = h('div', { class: 'stack' });
    root.append(
      profSays('Im Zug hängen drei Uhren: **H** (hinten), **M** (Mitte) und **V** (vorne), je $50\\,\\text{m}$ auseinander. Erst stellen wir sie **im Zugsystem** nach Einstein, dann schauen wir sie vom Bahnsteig aus an. Mitschrift: „**Hintere Uhren gehen vor, vordere gehen nach.**“', { scale: 2 }),
      head, body,
      why('**Warum gehen hintere Uhren vor?** Vom Bahnsteig aus läuft die hintere Uhr dem Synchronisier-Licht entgegen und wird früher „angeworfen“ als die vordere. Ein Foto vom Bahnsteig (alle Bahnsteig-Uhren zeigen dieselbe Zeit) erwischt die hintere darum mit mehr Anzeige.<br>**Bonus-Formel:** Vorsprung $Δt = \\frac{v·L_0}{c^2}$ mit $L_0$ = Abstand der Uhren im Zugsystem. $100\\,\\text{m}$, $0{,}6\\,c$: $\\frac{0{,}6·100\\,\\text{m}}{3·10^8\\,\\text{m/s}} = 200\\,\\text{ns}$.<br>**Falsch gestellt?** Nein. Im Zugsystem sind sie korrekt synchron. Für den Zug gehen umgekehrt die Bahnsteig-Uhren auseinander.', 'Hintere Uhren gehen vor'));

    function persist() { Store.data.parts['w3/clocks'] = { stage, mistakes }; Store.save(); }
    function advance() {
      stage++; persist();
      if (stage >= 7 && !ctx.done()) {
        ctx.finish(starsFrom(mistakes, 1, 3), `Uhrenkette geschafft! ${mistakes ? mistakes + ' Fehlversuch(e).' : 'Alles auf Anhieb.'} Die Bonus-Formel $Δt = v·L_0/c^2$ steht jetzt im Formelheft.`);
        Store.data.parts['w3/clocks'] = {};
        Store.save();
      }
      render();
    }
    let cleanupPart = null;

    function render() {
      if (cleanupPart) { cleanupPart(); cleanupPart = null; }
      head.innerHTML = ''; body.innerHTML = '';
      const part = stage <= 1 ? 1 : stage <= 3 ? 2 : stage <= 6 ? 3 : 4;
      const titles = { 1: 'Im Zug synchronisieren', 2: 'Foto vom Bahnsteig', 3: 'Profi-Check', 4: 'Alles passt zusammen' };
      head.append(h('div', { class: 'row' }, h('span', { class: 'pixel red' }, part <= 3 ? `Teil ${part}/3` : 'Fertig'), h('h3', {}, titles[part])));
      if (part === 1) renderSync();
      else if (part === 2) renderPhoto();
      else if (part === 3) renderPro();
      else renderEnd();
    }

    /* ---------- Teil 1: Synchronisieren (Zugsystem, Canvas) ---------- */
    function renderSync() {
      head.append(h('p', { html: rich('Im **Zugsystem** ruht der Zug. H und V zeigen irgendetwas. Von M geht ein Lichtblitz aus. M zeigt dabei $0$. Beim Eintreffen werden H und V auf $0 + \\frac{50\\,\\text{m}}{c} ≈ 166{,}7\\,\\text{ns}$ gestellt.') }));
      const wrap = h('div', { class: 'w3-stage' });
      const btn = h('button', { class: 'btn primary', type: 'button' }, 'Lichtblitz aus der Mitte');
      const qSlot = h('div', { class: 'stack-s' });
      body.append(wrap, h('div', { class: 'row' }, btn), qSlot);
      const S = makeCanvas(wrap, .42, 320);
      const k = D.colors();
      const off = { H: 73.4, V: -41.9 };
      let T = 0, running = false, synced = stage >= 1, lampImg = Sprites.canvas('lamp');
      if (synced) { T = 260; btn.disabled = true; btn.textContent = 'Synchronisiert'; }
      const read = key => (key === 'M' ? T : (synced || T >= T_ARR ? T : off[key] + (running ? T : 0)));
      function draw() {
        const W = S.w, H = S.h, c = S.ctx, u = Math.max(1, H / 150);
        c.fillStyle = k.paper; c.fillRect(0, 0, W, H);
        const pad = 46, toPx = m => pad + (m + 50) / 100 * (W - 2 * pad);
        const yT = 62 * u, hT = 34 * u, yB = yT + hT * .7;
        D.trainCv(c, k, toPx(-58), yT, toPx(58) - toPx(-58), hT);
        if (lampImg) { c.save(); c.imageSmoothingEnabled = false; c.drawImage(lampImg, toPx(0) - 10, yT + 3, 20, 26); c.restore(); }
        if (running || synced) {
          const r = Math.min(CN * T, 50);
          c.save(); c.strokeStyle = k.beam; c.lineWidth = 4; c.lineCap = 'round';
          c.beginPath(); c.moveTo(toPx(-r), yB); c.lineTo(toPx(r), yB); c.stroke(); c.restore();
        }
        [['H', -50], ['M', 0], ['V', 50]].forEach(([key, x]) => {
          const val = read(key);
          const ok = synced || T >= T_ARR || key === 'M';
          D.clockCv(c, k, toPx(x), 24 * u, D.ns(val), { title: key === 'H' ? 'H (hinten)' : key === 'M' ? 'M (Mitte)' : 'V (vorne)', color: key !== 'M' && !ok ? k.red : null });
          c.save(); c.strokeStyle = k.pencil; c.lineWidth = 1.5; c.beginPath(); c.moveTo(toPx(x), 24 * u + 24); c.lineTo(toPx(x), yT); c.stroke(); c.restore();
        });
        D.label(c, 'Zugsystem: Zug ruht', 8, H - 8, { color: k.pencil });
        D.label(c, synced || T >= T_ARR ? 'H, M, V synchron ✓' : 'H und V noch nicht gestellt', W - 8, H - 8, { color: synced || T >= T_ARR ? k.ok : k.red, align: 'right' });
      }
      const stop = loop(dt => {
        if (running) {
          T += dt * 90;
          if (T >= T_ARR && !synced) { synced = true; Sound.play('stamp'); stamp(wrap, true, 'SYNCHRON'); showQ(); }
          if (T > 260) running = false;
        }
        draw();
      });
      btn.addEventListener('click', () => { if (running || synced) return; running = true; T = 0; btn.disabled = true; Sound.play('click'); if (reduceMotion()) T = T_ARR; });
      function showQ() {
        qSlot.innerHTML = '';
        if (stage === 0) {
          ctx.setHelp({ task: plain(Q_SYNC.q), answer: '', feedback: '' });
          qSlot.append(mcq({ q: Q_SYNC.q, label: 'Warum?', opts: Q_SYNC.opts, hint: Q_SYNC.hint, onDone: (f, m) => { mistakes += m; stage = 1; persist(); showQ(); } }));
        } else {
          qSlot.append(feedback(true, { title: 'Einstein-Synchronisation ✓', body: Q_SYNC.opts[0].why }));
          ctx.setHelp({ task: plain(Q_AGREE.q), answer: '', feedback: '' });
          qSlot.append(mcq({ q: Q_AGREE.q, label: 'Vorhersage', opts: Q_AGREE.opts, hint: Q_AGREE.hint, onDone: (f, m) => { mistakes += m; persist(); qSlot.append(h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: advance }, 'Zum Foto vom Bahnsteig'))); } }));
        }
      }
      ctx.setHelp({ task: 'Uhrenkette Teil 1: Drei Zuguhren H, M, V (je 50 m auseinander) per Lichtblitz aus der Mitte im Zugsystem synchronisieren.', answer: '', feedback: '', values: { 'Abstand H–V': '100 m', 'Laufzeit 50 m': '166,7 ns' } });
      if (synced) showQ();
      cleanupPart = () => { stop(); S.dispose(); };
    }

    /* ---------- Teil 2: Foto vom Bahnsteig ---------- */
    function readings(beta) {
      return { H: KKSim.trainClock(-50, 0, beta) * 1e9, M: 0, V: KKSim.trainClock(50, 0, beta) * 1e9 };
    }
    function photoSvg(beta) {
      const r = readings(beta);
      const plat = [30, 95, 160, 225, 290].map(x => D.clockSvg(x, 166, '0 ns', { w: 46 })).join('');
      return D.wrap(`
        ${D.trackSvg(122)}
        ${D.trainSvg(34, 78, 252, 40)}
        ${D.clockSvg(56, 56, D.signed(r.H), { red: beta > 0, w: 76 })}
        ${D.clockSvg(160, 56, D.ns(r.M), { w: 60 })}
        ${D.clockSvg(264, 56, D.signed(r.V), { w: 76 })}
        ${D.txt(56, 36, 'H', 'svt big ink', 'text-anchor="middle"')}
        ${D.txt(160, 36, 'M', 'svt big ink', 'text-anchor="middle"')}
        ${D.txt(264, 36, 'V', 'svt big ink', 'text-anchor="middle"')}
        ${beta > 0 ? D.arrow(270, 136, 306, 136, 'st-red') : ''}
        <rect x="0" y="140" width="320" height="50" class="fl-paper-veil"/><line x1="0" y1="140" x2="320" y2="140" class="st-text" stroke-width="2"/>
        ${plat}
        ${D.txt(8, 18, `Foto vom Bahnsteig · v = ${fmt(beta, 2)} c`, 'svt tiny')}
        ${D.txt(8, 196, 'Bahnsteig-Uhren (synchron im Bahnsteigsystem)', 'svt tiny')}
      `, '0 0 320 202');
    }
    function renderPhoto() {
      head.append(h('p', { html: rich('Ein **Foto vom Bahnsteig**: In diesem Moment zeigen alle Bahnsteig-Uhren $0$. Was zeigen die Zuguhren auf dem Foto? Mit dem Regler kannst du $v$ ändern.') }));
      const scene = h('div', { class: 'scene-card' });
      const vS = slider({ id: 'w3-clk-v', label: 'Zuggeschwindigkeit $v$', min: 0, max: .9, step: .05, value: photoBeta, show: b => `${fmt(b, 2)} c`, oninput: b => { photoBeta = Math.round(b * 100) / 100; draw(); } });
      const lead = h('p', { class: 'muted' });
      const qSlot = h('div', { class: 'stack-s' });
      body.append(scene, h('div', { class: 'sheet stack-s' }, vS, lead), qSlot);
      function draw() {
        scene.innerHTML = photoSvg(photoBeta);
        const r = readings(photoBeta);
        lead.innerHTML = rich(`Vorsprung H vor V: $${fmt(r.H - r.V, 1)}\\,\\text{ns}$ ${stage >= 3 ? `$= \\frac{v·L_0}{c^2}$` : ''}`);
        ctx.setHelp({ values: { 'v/c': fmt(photoBeta, 2), 'Uhr H': D.signed(r.H), 'Uhr M': D.ns(r.M), 'Uhr V': D.signed(r.V), 'Bahnsteig-Uhren': '0 ns' } });
      }
      draw();
      if (stage === 2) {
        ctx.setHelp({ task: 'Uhrenkette Teil 2: Foto vom Bahnsteig bei v = 0,6 c, alle Bahnsteig-Uhren zeigen 0. Welche Zuguhr geht vor?', answer: '', feedback: '' });
        qSlot.append(mcq({
          q: 'Stell $v = 0{,}6\\,c$ ein. Welche Zuguhr **geht vor** (zeigt auf dem Foto am meisten an)?', label: 'Antippen', mix: false,
          opts: [
            { t: 'Uhr H (hinten)', ok: true, why: 'Genau: **Hintere Uhren gehen vor, vordere gehen nach** (Mitschrift). H zeigt $+100\\,\\text{ns}$, V zeigt $−100\\,\\text{ns}$.' },
            { t: 'Uhr M (Mitte)', why: 'M zeigt auf dem Foto $0$, genau wie die Bahnsteig-Uhren. Schau auf die Enden des Zuges.' },
            { t: 'Uhr V (vorne)', why: 'Umgekehrt: Die **vordere** Uhr geht nach. Vom Bahnsteig aus wurde sie später „angeworfen“, weil sie vor dem Synchronisier-Licht flieht.' }
          ],
          hint: 'Welche Uhr kam dem Synchronisier-Licht vom Bahnsteig aus entgegen?',
          onDone: (f, m) => { mistakes += m; persist(); qSlot.append(h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: advance }, 'Weiter: Wie viel?'))); }
        }));
      } else {
        qSlot.append(feedback(true, { title: 'Uhr H geht vor ✓', body: 'Hintere Uhren gehen vor, vordere gehen nach.' }));
        ctx.setHelp({ task: 'Uhrenkette Teil 2: Um wie viel geht die hintere Uhr (H) vor der vorderen (V) vor? L₀ = 100 m, v = 0,6 c.', answer: '', feedback: '' });
        qSlot.append(numq({
          q: 'Um wie viele Nanosekunden geht H vor V vor? ($L_0 = 100\\,\\text{m}$ zwischen H und V, $v = 0{,}6\\,c$)', label: 'Bonus-Formel', unit: 'ns', answer: 200, tol: 1,
          checks: [
            { test: v => Math.abs(v - 250) < 2, msg: '$250\\,\\text{ns}$ ist die Bahnsteig-Differenz bei der Lampe ($γ·v·L_0/c^2$). Der Uhrenvorsprung ist $v·L_0/c^2$ – ohne $γ$.' },
            { test: v => Math.abs(v - 100) < 1, msg: 'Das ist der Vorsprung von H vor **M** ($50\\,\\text{m}$). Gefragt ist H vor V: $100\\,\\text{m}$.' },
            { test: v => Math.abs(v - 160) < 2, msg: 'Nicht durch $γ$ teilen: $L_0$ ist der Abstand **im Zugsystem**, die Formel ist einfach $v·L_0/c^2$.' }
          ],
          hint: '$Δt = \\frac{v·L_0}{c^2}$ mit $v = 0{,}6·3·10^8\\,\\text{m/s}$.',
          solution: '$Δt = \\frac{v·L_0}{c^2} = \\frac{0{,}6·100\\,\\text{m}}{3·10^8\\,\\text{m/s}} = 2·10^{−7}\\,\\text{s} = 200\\,\\text{ns}$.',
          explain: '$Δt = \\frac{v·L_0}{c^2} = \\frac{0{,}6·100\\,\\text{m}}{3·10^8\\,\\text{m/s}} = 200\\,\\text{ns}$. Das ist die **Bonus-Formel** „hintere Uhr geht vor um“.',
          onDone: (f, m) => { mistakes += m; persist(); draw(); qSlot.append(h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: advance }, 'Zum Profi-Check'))); }
        }));
      }
    }

    /* ---------- Teil 3: Profi-Check ---------- */
    function renderPro() {
      const p = KKSim.proCheck(L0, .6);
      head.append(h('p', { html: rich('Passt das zur Lampe in der Zugmitte? Vom Bahnsteig aus trifft das Licht **hinten bei $83{,}3\\,\\text{ns}$** und **vorne bei $333{,}3\\,\\text{ns}$** ein (Blitz bei $t = 0$, $v = 0{,}6\\,c$, $γ = 1{,}25$). Im Zug soll es gleichzeitig sein. Prüf das mit den Zuguhren.') }));
      const tl = h('div', { class: 'scene-card', html: proSvg() });
      const qSlot = h('div', { class: 'stack' });
      body.append(tl, qSlot);
      const done = (title, b) => qSlot.append(feedback(true, { title, body: b }));
      if (stage > 4) done('Bahnsteigzeit dazwischen: 250 ns ✓', '$333{,}3 − 83{,}3 = 250\\,\\text{ns}$');
      if (stage > 5) done('Vordere Uhr läuft 200 ns weiter ✓', '$250/1{,}25 = 200\\,\\text{ns}$ – bewegte Uhren gehen langsamer.');
      const next = () => { qSlot.append(h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: advance }, stage === 6 ? 'Uhrenkette abschließen' : 'Weiter'))); };
      if (stage === 4) {
        ctx.setHelp({ task: 'Profi-Check: Vom Bahnsteig trifft das Licht hinten bei 83,3 ns, vorne bei 333,3 ns ein. Wie viel Bahnsteigzeit liegt dazwischen?', answer: '', feedback: '' });
        qSlot.append(numq({ q: 'Wie viel **Bahnsteigzeit** liegt zwischen den beiden Treffern?', label: 'Schritt 1', unit: 'ns', answer: p.platformGap * 1e9, tol: 1,
          checks: [{ test: v => Math.abs(v - 200) < 1.5, msg: '$200\\,\\text{ns}$ ist der Uhrenvorsprung. Hier ist die Bahnsteig-Differenz gefragt: $333{,}3 − 83{,}3$.' }],
          hint: '$333{,}3\\,\\text{ns} − 83{,}3\\,\\text{ns}$', solution: '$333{,}3 − 83{,}3 = 250\\,\\text{ns}$', explain: '$250\\,\\text{ns}$ Bahnsteigzeit.',
          onDone: (f, m) => { mistakes += m; persist(); next(); } }));
      } else if (stage === 5) {
        ctx.setHelp({ task: 'Profi-Check: Die vordere Zuguhr ist bewegt (γ = 1,25). Wie viel läuft sie in 250 ns Bahnsteigzeit weiter?', answer: '', feedback: '' });
        qSlot.append(numq({ q: 'Die vordere Zuguhr ist **bewegt** ($γ = 1{,}25$). Wie viel läuft sie in diesen $250\\,\\text{ns}$ Bahnsteigzeit weiter?', label: 'Schritt 2', unit: 'ns', answer: p.frontRuns * 1e9, tol: 1,
          checks: [
            { test: v => Math.abs(v - 312.5) < 2, msg: 'Mal $γ$ wäre die falsche Richtung. Die **bewegte** Uhr geht langsamer: $250/1{,}25$.' },
            { test: v => Math.abs(v - 250) < 1, msg: 'Die Uhr fährt mit – für den Bahnsteig geht sie langsamer (Zeitdilatation, Welt 2).' }
          ],
          hint: 'Bewegte Uhren gehen langsamer: durch $γ$ teilen.', solution: '$\\frac{250\\,\\text{ns}}{1{,}25} = 200\\,\\text{ns}$', explain: '$250/1{,}25 = 200\\,\\text{ns}$.',
          onDone: (f, m) => { mistakes += m; persist(); next(); } }));
      } else {
        ctx.setHelp({ task: plain(Q_PRO_END.q), answer: '', feedback: '' });
        qSlot.append(mcq({ q: Q_PRO_END.q, label: 'Schritt 3', opts: Q_PRO_END.opts, hint: Q_PRO_END.hint, onDone: (f, m) => { mistakes += m; persist(); next(); } }));
      }
    }
    function proSvg() {
      const X = t => 30 + t / 400 * 270;
      return D.wrap(`
        <line x1="20" y1="100" x2="306" y2="100" class="st-text"/>
        ${D.arrow(296, 100, 310, 100, 'st-text')}
        ${D.txt(250, 122, 'Bahnsteigzeit t', 'svt tiny')}
        ${[0, 83.3, 333.3].map(t => `<line x1="${X(t)}" y1="92" x2="${X(t)}" y2="108" class="st-ink"/>`).join('')}
        ${D.txt(X(0), 124, '0', 'svm', 'text-anchor="middle"')}
        ${D.txt(X(83.3), 124, '83,3', 'svm', 'text-anchor="middle"')}
        ${D.txt(X(333.3), 124, '333,3 ns', 'svm', 'text-anchor="middle"')}
        ${D.txt(X(0), 84, 'Blitz', 'svt tiny', 'text-anchor="middle"')}
        ${D.txt(X(83.3), 84, 'Licht hinten', 'svt tiny red', 'text-anchor="middle"')}
        ${D.txt(X(333.3), 84, 'Licht vorne', 'svt tiny red', 'text-anchor="middle"')}
        <line x1="${X(83.3)}" y1="140" x2="${X(333.3)}" y2="140" class="st-red"/>
        ${D.txt((X(83.3) + X(333.3)) / 2, 158, stage > 4 ? '250 ns' : '? ns', 'svm red', 'text-anchor="middle"')}
        ${D.clockSvg(70, 34, 'H: +100 ns', { red: true, w: 92 })}
        ${D.clockSvg(250, 34, 'V: −100 ns', { w: 92 })}
        ${D.txt(160, 18, 'Zuguhren beim Blitz', 'svt tiny', 'text-anchor="middle"')}
      `, '0 0 320 170');
    }
    function renderEnd() {
      head.append(h('p', { html: rich('Die Zuguhren und die Bahnsteig-Rechnung passen zusammen. Hier alle Zahlen auf einen Blick ($L_0 = 100\\,\\text{m}$, $v = 0{,}6\\,c$):') }));
      const l = KKSim.lamp(L0, .6);
      const cl = (x, t) => D.signed(KKSim.trainClock(x, t, .6) * 1e9).replace(' ns', '');
      const tt = t => D.ns(t * 1e9).replace(' ns', '');
      body.append(h('div', { class: 'sheet stack-s' }, h('div', { class: 'tbl-wrap' }, h('table', { class: 'vals', html: `<thead><tr><th>Ereignis</th><th>Bahnsteig</th><th>Uhr H</th><th>Uhr V</th></tr></thead><tbody>
          <tr><td>Blitz</td><td class="v">0</td><td class="v">${cl(-50, 0)}</td><td class="v">${cl(50, 0)}</td></tr>
          <tr><td>Licht hinten</td><td class="v">${tt(l.back)}</td><td class="v"><b>${cl(-50, l.back)}</b></td><td class="v">${cl(50, l.back)}</td></tr>
          <tr><td>Licht vorne</td><td class="v">${tt(l.front)}</td><td class="v">${cl(-50, l.front)}</td><td class="v"><b>${cl(50, l.front)}</b></td></tr></tbody>` })),
        h('p', { class: 'muted' }, 'Alle Zeiten in ns.'),
        h('p', { class: 'muted', html: rich('Fett: die Anzeige der Uhr, **bei der** das Licht gerade ankommt. Beide $166{,}7\\,\\text{ns}$ ⇒ im Zug gleichzeitig. Am Bahnsteig liegen $250\\,\\text{ns}$ dazwischen. Keiner hat falsch synchronisiert.') }),
        h('div', { class: 'row' }, h('button', { class: 'btn small', onclick: () => { stage = 0; mistakes = 0; persist(); render(); } }, 'Nochmal von vorne'))));
      ctx.setHelp({ task: 'Uhrenkette geschafft: Profi-Check mit 83,3 / 333,3 / 250 / 200 ns.', answer: '', feedback: '' });
    }

    render();
    return () => { if (cleanupPart) cleanupPart(); };
  });
})();
