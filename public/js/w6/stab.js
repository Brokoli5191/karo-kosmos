'use strict';
/* =====================================================================
   Welt 6 · Modus 3: Stab-Labor
   Quer anfliegender Lampenstab (4 Ls). Regler v und gemessene Entfernung,
   Umschalter sehen / messen / beides, Lichtwege. Die Hyperbel entsteht
   live und exakt: c·τ = √((x + v·τ)² + y²). Dazu die vier Stufen.
   ===================================================================== */
(() => {
  const K = W6Kit, S = KKSeen;
  const XMAX = 14, XMIN_ROD = .3, XSTART = 6;

  registerMode('w6', 'stab', (root, ctx) => {
    const sv = Store.data.parts['w6/stab'] || {};
    const st = { i: sv.i, pos: sv.pos, rec: sv.rec };
    let beta = Number.isFinite(sv.b) ? clamp(sv.b, 0, .95) : .6;
    let x = Number.isFinite(sv.x) ? clamp(sv.x, XMIN_ROD, XSTART) : 2;
    let show = ['see', 'meas', 'both'].includes(sv.show) ? sv.show : 'both';
    let rays = !!sv.rays, playing = false, uiAcc = 0;
    const save = () => { Store.data.parts['w6/stab'] = { i: st.i, pos: st.pos, rec: st.rec, b: beta, x, show, rays }; Store.save(); };

    const stageEl = h('div', { class: 'w6-stage', role: 'img', 'aria-label': 'Draufsicht: Kamera links, Stab gemessen (blau) und gesehen (violett)' });
    const legend = h('div', { class: 'w6-legend' },
      h('span', {}, h('span', { class: 'k' }), 'gemessen (alle Punkte zur selben Zeit)'),
      h('span', {}, h('span', { class: 'k see' }), 'gesehen (Licht kommt jetzt an)'),
      h('span', {}, h('span', { class: 'k beam' }), 'Lichtweg'));
    const vals = h('div', { class: 'sheet stack-s w6-vals' });

    /* ---------- Regler ---------- */
    const slV = slider({ id: 'w6s-v', label: 'Geschwindigkeit $v$', min: 0, max: .95, step: .01, value: beta, show: b => `${fmtFix(b, 2)} c`, oninput: b => { beta = b; changed(); } });
    const slX = slider({ id: 'w6s-x', label: 'gemessene Entfernung $x$ der Stabmitte', min: XMIN_ROD, max: XSTART, step: .05, value: x, show: v => `${fmtFix(v, 2)} Ls`, oninput: v => { x = v; playing = false; playBtn.textContent = 'Anflug abspielen'; changed(); } });
    const playBtn = h('button', { class: 'btn primary small', type: 'button' }, 'Anflug abspielen');
    const resetBtn = h('button', { class: 'btn small', type: 'button' }, `Zurück auf ${XSTART} Ls`);
    playBtn.addEventListener('click', () => {
      Sound.play('click');
      if (playing) { playing = false; playBtn.textContent = 'Anflug abspielen'; save(); return; }
      if (beta === 0) { toast('Bei v = 0 bewegt sich der Stab nicht.'); return; }
      if (x <= XMIN_ROD + 1e-9) { x = XSTART; slX.set(x); }
      playing = true; playBtn.textContent = 'Pause'; STG.redraw();
    });
    resetBtn.addEventListener('click', () => { playing = false; playBtn.textContent = 'Anflug abspielen'; x = XSTART; slX.set(x); Sound.play('click'); changed(); });
    const seg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Anzeige' });
    [['see', 'sehen'], ['meas', 'messen'], ['both', 'beides']].forEach(([k, l]) => {
      const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(show === k) }, l);
      b.addEventListener('click', () => { show = k; $$('.chip', seg).forEach(c => c.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); Sound.play('click'); changed(); });
      seg.append(b);
    });
    const raysBtn = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(rays) }, 'Lichtwege');
    raysBtn.addEventListener('click', () => { rays = !rays; raysBtn.setAttribute('aria-pressed', String(rays)); Sound.play('click'); changed(); });
    const controls = h('div', { class: 'sheet w6-controls' }, h('h3', {}, 'Regler'), slV, slX,
      h('div', { class: 'row' }, playBtn, resetBtn), h('div', { class: 'row' }, seg, raysBtn));

    root.append(
      profSays('Zweisteins Lampenstab (4 Ls lang, quer zur Flugrichtung) fliegt direkt auf Einsteins Kamera zu. **Blau** ist der Stab **gemessen** (alle Punkte zur selben Zeit markiert), **violett** ist das **gesehene** Bild aus dem Licht, das gerade ankommt. Beides ist exakt berechnet.', { scale: 2 }),
      stageEl, legend, h('div', { class: 'w6-cq' }, h('div', { class: 'w6-lab' }, controls, vals)));

    /* ---------- Zeichnen ---------- */
    function view(CV) {
      const W = CV.w, H = CV.h;
      const k = Math.min((W - 14) / (XMAX + 1.1), (H - 42) / 5.4);
      const ox = Math.max(8 + 1.1 * k, (W - (XMAX + 1.1) * k) / 2 + 1.1 * k), oy = H / 2 + 2;
      return { W, H, k, ox, oy, P: (X, y) => [ox + k * X, oy - k * y] };
    }
    function draw(CV, dt) {
      if (playing) {
        x = Math.max(XMIN_ROD, x - beta * dt);
        uiAcc += dt;
        if (uiAcc > .12) { uiAcc = 0; slX.set(x); renderVals(); }
        if (x <= XMIN_ROD) { playing = false; playBtn.textContent = 'Anflug abspielen'; slX.set(x); renderVals(); save(); }
      }
      const c = CV.ctx, col = K.colors();
      const { W, H, k, ox, oy, P } = view(CV);
      c.clearRect(0, 0, W, H);
      c.fillStyle = col.paper; c.fillRect(0, 0, W, H);
      c.strokeStyle = col.grid; c.lineWidth = 1;
      for (let X = 0; X <= XMAX; X++) {
        const [px] = P(X, 0);
        c.beginPath(); c.moveTo(px, 16); c.lineTo(px, H - 20); c.stroke();
        if (X % 2 === 0) K.label(c, String(X), px, H - 6, { font: K.NUM, color: col.pencil, align: 'center' });
      }
      K.label(c, 'Ls', W - 4, H - 6, { font: '12px "Patrick Hand", cursive', color: col.pencil, align: 'right' });
      const cs = k > 40 ? 2 : 1;
      K.sprite(c, 'w6cam', ox - 14 * cs - 2, oy - 6 * cs, cs);
      c.fillStyle = col.ink; c.beginPath(); c.arc(ox, oy, 3, 0, Math.PI * 2); c.fill();
      const seenOn = show !== 'meas', measOn = show !== 'see';
      const pts = S.seenCurve(x, beta, K.HALF, 61);
      const Xc = S.seenCenter(x, beta);
      if (rays && seenOn) {
        c.save(); c.strokeStyle = col.beam; c.lineWidth = 1.6; c.globalAlpha = .85;
        for (const y of K.LAMPS) { const [px, py] = P(Math.min(S.seenX(x, y, beta), XMAX + 3), y); c.beginPath(); c.moveTo(px, py); c.lineTo(ox, oy); c.stroke(); }
        c.restore();
      }
      if (seenOn) {
        c.strokeStyle = col.see; c.lineWidth = 3.2; c.lineCap = 'round';
        c.beginPath(); pts.forEach((p, i) => { const [px, py] = P(p.X, p.y); if (i) c.lineTo(px, py); else c.moveTo(px, py); }); c.stroke();
        c.fillStyle = col.see;
        for (const y of K.LAMPS) { const [px, py] = P(S.seenX(x, y, beta), y); c.beginPath(); c.arc(px, py, 4.2, 0, Math.PI * 2); c.fill(); }
        const [tx, ty] = P(S.seenX(x, K.HALF, beta), K.HALF);
        if (tx < W - 10) K.label(c, 'gesehen', Math.min(tx, W - 30), ty - 8, { font: '13px "Patrick Hand", cursive', color: col.see, align: 'center' });
        else {
          // gesehenes Bild liegt rechts außerhalb: Pfeil mit Entfernung
          const ay = oy;
          c.strokeStyle = col.see; c.fillStyle = col.see; c.lineWidth = 2.4;
          c.beginPath(); c.moveTo(W - 44, ay); c.lineTo(W - 10, ay); c.stroke();
          c.beginPath(); c.moveTo(W - 6, ay); c.lineTo(W - 15, ay - 5); c.lineTo(W - 15, ay + 5); c.closePath(); c.fill();
          K.label(c, `gesehen bei ${fmt(Xc, 1)} Ls`, W - 8, ay - 10, { font: '13px "Patrick Hand", cursive', color: col.see, align: 'right' });
        }
      }
      if (measOn) {
        const [mx, my0] = P(x, K.HALF), [, my1] = P(x, -K.HALF);
        c.strokeStyle = col.ink; c.lineWidth = 3.6; c.lineCap = 'round';
        c.beginPath(); c.moveTo(mx, my0); c.lineTo(mx, my1); c.stroke();
        for (const y of K.LAMPS) { const [px, py] = P(x, y); c.beginPath(); c.arc(px, py, 4, 0, Math.PI * 2); c.fillStyle = col.sheet; c.fill(); c.lineWidth = 1.6; c.stroke(); }
        K.label(c, 'gemessen', mx, my0 - 8, { font: '13px "Patrick Hand", cursive', color: col.ink, align: 'center' });
        if (beta > 0) {
          const ay = my1 + 12;
          c.strokeStyle = col.red; c.fillStyle = col.red; c.lineWidth = 2;
          c.beginPath(); c.moveTo(mx + 30, ay); c.lineTo(mx + 6, ay); c.stroke();
          c.beginPath(); c.moveTo(mx + 2, ay); c.lineTo(mx + 9, ay - 4); c.lineTo(mx + 9, ay + 4); c.closePath(); c.fill();
          K.label(c, 'v', mx + 34, ay + 4, { font: 'italic 14px "STIX Two Text", serif', color: col.red });
        }
      }
      return playing;
    }

    /* ---------- Live-Werte ---------- */
    function renderVals() {
      const g = S.gammaBeta(beta), Xc = S.seenCenter(x, beta), Xe = S.seenX(x, K.HALF, beta);
      const tc = S.lightTime(x, 0, beta), te = S.lightTime(x, K.HALF, beta);
      const rows = [
        ['$v/c$', fmtFix(beta, 2)],
        ['$γ$', fmtFix(g, 3)],
        ['Mitte **gemessen** bei $x$', `${fmtFix(x, 2)} Ls`],
        ['Mitte **gesehen** bei $\\frac{x}{1 − v/c}$', `${fmtFix(Xc, 2)} Ls`],
        ['Verhältnis gesehen : gemessen', fmtFix(Xc / x, 2)],
        ['Enden gesehen bei', `${fmtFix(Xe, 2)} Ls`],
        ['Biegung (Enden hinter der Mitte)', `${fmtFix(Xe - Xc, 2)} Ls`],
        ['Licht der Mitte unterwegs', `${fmtFix(tc, 2)} s`],
        ['Licht der Enden unterwegs', `${fmtFix(te, 2)} s`],
        ['Stablänge gemessen (quer zu $v$)', '4 Ls'],
        ['Bild der Mitte nähert sich mit', `${fmtFix(S.apparentApproach(beta), 2)} c`]
      ];
      vals.innerHTML = `<h3>Live-Werte</h3><div class="tbl-wrap"><table class="vals"><tbody>${rows.map(([k, v]) => `<tr><td>${rich(k)}</td><td class="v">${v}</td></tr>`).join('')}</tbody></table></div><p class="muted">${rich('$c = 1$ Ls pro Sekunde. Gesehen = Orte, an denen das jetzt ankommende Licht losgeschickt wurde.')}</p>`;
      ctx.setHelp({ values: { 'v/c': fmtFix(beta, 2), 'x gemessen': fmtFix(x, 2) + ' Ls', 'Mitte gesehen': fmtFix(Xc, 2) + ' Ls', 'Enden gesehen': fmtFix(Xe, 2) + ' Ls', Anzeige: show === 'both' ? 'sehen und messen' : show === 'see' ? 'sehen' : 'messen' } });
    }
    function changed() { renderVals(); STG.redraw(); save(); }

    const STG = K.stage(stageEl, .46, 360, draw);

    /* ---------- Aufträge ---------- */
    const SETUP = 'Ein Stab (4 Lichtsekunden lang, quer zu seiner Flugrichtung) fliegt mit der Geschwindigkeit v direkt auf eine Kamera zu. Gemessen (im System der Kamera, alle Punkte zur selben Zeit) ist die Stabmitte x entfernt; gesehen wird das Licht, das gerade bei der Kamera ankommt.';
    const Q2 = 'Stell $v$ so ein, dass die Stabmitte **doppelt so weit weg erscheint**, wie sie gemessen ist. Dann „Prüfen“.';
    const defs = [
      { type: 'mcq', label: 'Auftrag', q: 'Stell $v = 0$ ein (Regler ganz nach links): Gesehenes Bild und gemessener Stab liegen dann genau übereinander. Warum ist das gesehene Bild bei $v = 0$ gerade, obwohl das Licht von den Stabenden auch dann länger zur Kamera braucht als das Licht von der Mitte?',
        opts: [
          { t: 'Weil der Stab ruht: Beim Aussenden waren die Enden schon dort, wo sie sind.', ok: true, why: 'Genau. Ein früherer Aussendezeitpunkt verschiebt das Bild nur, wenn sich der Stab inzwischen bewegt hat. In Ruhe ist der Ort beim Aussenden derselbe wie jetzt.' },
          { t: 'Weil das Licht bei $v = 0$ von allen fünf Lampen gleich lang zur Kamera braucht.', why: 'Nein: Die Enden sind weiter weg (schräger Weg), ihr Licht braucht länger. Das ändert aber nichts, weil der Stab in der Zwischenzeit nicht weiterfliegt.' },
          { t: 'Weil die Lampen bei $v = 0$ ihr Licht alle gleichzeitig losschicken.', why: 'Gleichzeitig losgeschicktes Licht käme gerade **nicht** gleichzeitig an, die Wege sind verschieden lang. Auf dem Foto landet Licht aus verschiedenen Zeiten; bei einem ruhenden Stab ist das egal.' }
        ], hint: 'Wo war ein ruhender Stab vor 2 Sekunden?' },
      { type: 'custom', q: Q2,
        done: rec => {
          const card = qcard({ q: Q2, label: 'Auftrag', ctx: { task: SETUP + ' Aufgabe: v so einstellen, dass die Stabmitte doppelt so weit weg erscheint, wie sie gemessen ist.', tries: rec.tries || [], solved: true, feedback: 'Bei v = 0,5 c erscheint die Mitte bei x/(1 − v/c) = 2·x.' } });
          card.add(feedback(true, { title: 'Schon gelöst: $v = 0{,}5\\,c$', body: 'Gesehene Mitte: $\\frac{x}{1 − v/c} = \\frac{x}{0{,}5} = 2·x$.' }));
          return card;
        },
        make: finish => {
          const card = qcard({ q: Q2, label: 'Auftrag', ctx: { task: SETUP + ' Aufgabe: v so einstellen, dass die Stabmitte doppelt so weit weg erscheint, wie sie gemessen ist.' } });
          const fb = h('div', { class: 'stack-s' });
          const btn = h('button', { class: 'btn primary', type: 'button' }, 'Prüfen');
          let m = 0;
          btn.addEventListener('click', () => {
            fb.innerHTML = '';
            const f = 1 / (1 - beta);
            const tryTxt = `v = ${fmtFix(beta, 2)} c (Faktor ${fmtFix(f, 2)})`;
            if (Math.abs(beta - .5) <= .005) {
              btn.disabled = true;
              askCtx(card, { tries: card._ask.tries.concat({ t: tryTxt, ok: true }), solved: true, feedback: 'Bei v = 0,5 c erscheint die Mitte bei x/(1 − v/c) = 2·x.' });
              fb.append(feedback(true, { title: 'Richtig eingestellt: $v = 0{,}5\\,c$', body: 'Die gesehene Mitte liegt bei $\\frac{x}{1 − v/c}$. Doppelt so weit heißt $1 − v/c = \\frac{1}{2}$, also $v = 0{,}5\\,c$ – egal, wie weit der Stab gerade weg ist.' }));
              stamp(card, true); Sound.play('ok');
              finish(m);
              return;
            }
            m++;
            const reason = `Bei $v = ${fmtFix(beta, 2)}\\,c$ erscheint die Mitte ${fmtFix(f, 2)}-mal so weit weg (Live-Werte: „Verhältnis gesehen : gemessen“). ${f < 2 ? 'Das ist zu wenig: schneller einstellen.' : 'Das ist zu viel: langsamer einstellen.'}`;
            askCtx(card, { tries: card._ask.tries.concat({ t: tryTxt, ok: false }), feedback: plain(reason) });
            fb.append(feedback(false, { title: 'Noch nicht – nochmal!', reason, hint: 'Gesucht ist das Verhältnis 2,00 in den Live-Werten.' }));
            stamp(card, false); Sound.play('no');
          });
          card.add(h('div', { class: 'row' }, btn), fb);
          return card;
        } },
      { type: 'mcq', label: 'Auftrag', q: 'Schalte auf **messen**: Wie liegt der quer anfliegende Stab gemessen – im Inertialsystem der Kamera, alle Punkte zur selben Zeit markiert – und wie lang ist er (in Ruhe 4 Ls)?',
        opts: [
          { t: 'Gerade und 4 Ls lang: Quer zur Bewegung gibt es keine Kontraktion.', ok: true, why: 'Genau. Zur selben Zeit markiert liegen alle Punkte beim selben $x$. Kontrahiert wird nur in Bewegungsrichtung (Welt 2), der Stab steht quer dazu.' },
          { t: 'Gerade, aber verkürzt auf $\\frac{4\\,\\text{Ls}}{γ}$, weil er sich bewegt.', why: 'Längenkontraktion gibt es nur in Bewegungsrichtung. Der Stab steht quer dazu, gemessen bleibt er 4 Ls lang.' },
          { t: 'Gebogen wie das gesehene Bild, nur etwas schwächer.', why: 'Die Biegung kommt von den verschiedenen Aussendezeiten. Zur selben Zeit markiert liegen alle Punkte beim selben $x$: gerade.' }
        ], hint: 'Messen = alle Orte zur selben Zeit markieren. Und: In welche Richtung wirkt die Längenkontraktion?' },
      { type: 'numq', label: 'Auftrag', q: 'Der Stab fliegt mit $v = 0{,}8\\,c$ direkt auf die Kamera zu, seine Mitte ist gemessen $x = 3$ Ls entfernt. **Um welchen Faktor** weiter weg erscheint die Mitte, als sie gemessen ist? (Stell es im Labor ein und lies ab, oder rechne.)',
        unit: '', answer: 1 / (1 - .8), rel: .02,
        checks: [
          { test: v => Math.abs(v - 15) < .3, msg: '15 Ls ist die **Entfernung**, in der die Mitte erscheint. Gefragt ist der Faktor: gesehen geteilt durch gemessen.' },
          { test: v => Math.abs(v - 5 / 3) < .04, msg: 'Das ist $γ$. Die gesehene Lage kommt aber von der Laufzeit: Faktor $\\frac{1}{1 − v/c}$.' },
          { test: v => Math.abs(v - 1.8) < .04, msg: '$1 + v/c$ passt nicht. Das Licht der Mitte war $τ$ unterwegs, mit $c·τ = x + v·τ$.' },
          { test: v => Math.abs(v - 1.25) < .03, msg: 'Das ist $\\frac{1}{0{,}8}$. Der Faktor ist $\\frac{1}{1 − v/c}$, also durch $0{,}2$.' }
        ],
        hint: 'Für die Mitte gilt $c·τ = x + v·τ$, also $τ = \\frac{x}{c − v}$. Gesehen bei $x + v·τ$.',
        solution: '$τ = \\frac{x}{c − v} = \\frac{3\\,\\text{Ls}}{0{,}2\\,\\text{Ls/s}} = 15\\,\\text{s}$. Gesehen bei $x + v·τ = 3 + 0{,}8·15 = 15$ Ls. Faktor $\\frac{15}{3} = 5$.',
        explain: 'Allgemein erscheint die Mitte bei $\\frac{x}{1 − v/c}$: bei $0{,}8\\,c$ fünfmal so weit weg wie gemessen.' },
      { type: 'mcq', label: 'Auftrag', q: 'Spiel den Anflug ab oder schau dir die vier Stufen unten an: Der Stab fliegt mit konstantem $v$ immer näher an die Kamera heran. Was passiert dabei mit der Biegung des **gesehenen** Bildes?',
        opts: [
          { t: 'Sie wird stärker: Die Enden bleiben immer weiter zurück.', ok: true, why: 'Genau. Je näher der Stab, desto größer ist der Umweg zu den Enden im Vergleich zum Weg zur Mitte. Ganz nah wird die Hyperbel fast zu einem Knick.' },
          { t: 'Sie wird schwächer, bis der Stab kurz vor der Kamera gerade aussieht.', why: 'Umgekehrt: Ganz nah ist der Unterschied zwischen dem Weg zur Mitte und dem Weg zu den Enden am größten.' },
          { t: 'Sie bleibt gleich, nur das ganze Bild rückt näher.', why: 'Schau auf die Live-Werte („Biegung“) oder die vier Stufen: Die Biegung wächst beim Anflug.' }
        ], hint: 'Vergleich die Biegung in den Live-Werten bei 6 Ls und bei 0,5 Ls.' },
      { type: 'mcq', label: 'Auftrag', q: 'Stell $v = 0{,}6\\,c$ ein und spiel den Anflug ab: Der Stab kommt pro Sekunde $0{,}6$ Ls näher. Wie schnell kommt das **gesehene** Bild der Stabmitte näher (Live-Werte, letzte Zeile)?',
        opts: [
          { t: 'Mit $1{,}5\\,c$, scheinbar schneller als Licht.', ok: true, why: 'Die gesehene Mitte liegt bei $\\frac{x}{1 − v/c}$. Wird $x$ pro Sekunde um $0{,}6$ Ls kleiner, wird sie um $\\frac{0{,}6}{0{,}4} = 1{,}5$ Ls kleiner: scheinbar $1{,}5\\,c$. Mehr dazu im Überlicht-Rätsel.' },
          { t: 'Mit $0{,}6\\,c$, genauso schnell wie der Stab.', why: 'Das gesehene Bild ist bei $\\frac{x}{0{,}4} = 2{,}5·x$. Es schrumpft 2,5-mal so schnell wie $x$: $2{,}5·0{,}6 = 1{,}5$ Ls pro Sekunde.' },
          { t: 'Mit $0{,}375\\,c$, langsamer als der Stab.', why: '$\\frac{0{,}6}{1{,}6} = 0{,}375$ gilt für ein Objekt, das sich **entfernt**. Beim Anflug wird das Bild schneller: $\\frac{0{,}6}{1 − 0{,}6} = 1{,}5$.' }
        ], hint: 'Die Mitte erscheint bei $2{,}5·x$. Wie schnell ändert sich das, wenn $x$ pro Sekunde um 0,6 Ls kleiner wird?' }
    ];

    const series = K.series({
      label: 'Auftrag', defs, st, save,
      onAll: () => {
        const m = K.mistakesOf(st);
        ctx.finish(starsFrom(m, 1, 3), `Stab-Labor geschafft! ${m ? m + ' Fehlversuch(e).' : 'Alles auf Anhieb.'} „Sehen ≠ Messen“ steht jetzt im Formelheft.`);
        Progress.clearPart('w6', 'stab');
      }
    });
    const stages = K.stagesSvg(.6);
    root.append(series.el,
      h('section', { class: 'stack-s' },
        h('h3', {}, 'Vier Stufen beim Anflug'),
        h('div', { class: 'w6-fig w6-narrow', html: stages.svg }),
        h('p', { class: 'muted', html: rich('Exakt berechnet für $v = 0{,}6\\,c$: Gemessen bleibt der Stab gerade (blau), das gesehene Bild (violett) biegt sich von Stufe zu Stufe stärker. Vorbild ist die Skizze der Mitschrift.') })),
      why('**Warum gebogen?** Licht von einem Punkt im seitlichen Abstand $y$ braucht für den Weg zur Kamera die Zeit $τ$ mit $c·τ = \\sqrt{X^2 + y^2}$. Als es losflog, war der Stab um $v·τ$ weiter weg: $X = x + v·τ$. Je größer $|y|$, desto länger der Weg, desto früher der Start, desto weiter weg der Ort. Die Punkte liegen exakt auf einer **Hyperbel**.<br>**Gemessen** ist der Stab gerade und 4 Ls lang (quer zur Bewegung keine Kontraktion). Mitschrift: „hyperbolischer Stab: sehen“ – „Stab: beobachten“ (= messen).', 'Warum? (Stab)'),
      why('Genau entlang der Flugbahn fotografiert, liegt die Biegung in der **Tiefe** (Entfernung), die ein einzelnes Foto nicht zeigt. Fotografiert man etwas schräg von oben, sieht man sie auch im Bild: Die Enden liegen dann näher am Horizont als die Mitte. Die Draufsicht hier zeigt die Orte, aus denen das gleichzeitig ankommende Licht stammt.', 'Warum genau? (Bild und Tiefe)'));
    renderVals();
    return () => { save(); STG.dispose(); };
  });
})();
