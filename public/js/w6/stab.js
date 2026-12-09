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
  const SETUP = 'Ein Stab (4 Lichtsekunden lang, quer zu seiner Flugrichtung, fünf Lampen) fliegt mit der Geschwindigkeit v direkt auf eine Kamera zu. Gemessen (im Inertialsystem der Kamera, alle Punkte zur selben Zeit markiert) ist die Stabmitte x entfernt. Gesehen wird das Bild aus dem Licht, das gerade bei der Kamera ankommt. c = 1 Ls pro Sekunde.';

  registerMode('w6', 'stab', (root, ctx) => {
    let beta = .6, x = 2, show = 'both', rays = false, playing = false, uiAcc = 0;
    const P = K.part('stab', ctx, { extra: () => ({ b: beta, x, show, rays }) });
    const st = P.st, sv = P.sv;
    if (Number.isFinite(sv.b)) beta = clamp(Math.round(sv.b * 100) / 100, 0, .95);
    if (Number.isFinite(sv.x)) x = clamp(sv.x, XMIN_ROD, XSTART);
    if (['see', 'meas', 'both'].includes(sv.show)) show = sv.show;
    rays = !!sv.rays;
    const LAST = 5; // Index der letzten Frage (scheinbare Annäherung): ihre Zeile in den Werten erst danach
    ctx.setHelp({ task: SETUP + ' Untersucht wird, wo der Stab gemessen liegt und wo er gesehen wird.' });

    const stageEl = h('div', { class: 'w6-stage', role: 'img', 'aria-label': 'Draufsicht: Kamera links, Stab gemessen (blau) und gesehen (violett)' });
    const legend = h('div', { class: 'w6-legend' },
      h('span', {}, h('span', { class: 'k' }), 'gemessen (alle Punkte zur selben Zeit)'),
      h('span', {}, h('span', { class: 'k see' }), 'gesehen (Licht kommt jetzt an)'),
      h('span', {}, h('span', { class: 'k beam' }), 'Lichtweg'));
    const vals = h('div', { class: 'sheet stack-s w6-vals' });
    const readout = h('p', { class: 'w6-readout', 'aria-live': 'polite' });

    /* ---------- Regler ---------- */
    const stopPlay = () => { const was = playing; playing = false; playBtn.textContent = 'Anflug abspielen'; if (was) { readout.setAttribute('aria-live', 'polite'); renderVals(); } };
    const slV = slider({ id: 'w6s-v', label: 'Geschwindigkeit $v$', min: 0, max: .95, step: .01, value: beta, show: b => `${fmtFix(b, 2)} c`, oninput: b => { beta = b; changed(); } });
    const fineV = K.fine(() => beta, b => { beta = b; slV.set(b); changed(); }, .01, { min: 0, max: .95, fmtStep: '0,01 c' });
    const slX = slider({ id: 'w6s-x', label: 'gemessene Entfernung $x$ der Stabmitte', min: XMIN_ROD, max: XSTART, step: .05, value: x, show: v => `${fmtFix(v, 2)} Ls`, oninput: v => { x = v; stopPlay(); changed(); } });
    const playBtn = h('button', { class: 'btn primary small', type: 'button' }, 'Anflug abspielen');
    const resetBtn = h('button', { class: 'btn small', type: 'button' }, `Zurück auf ${XSTART} Ls`);
    playBtn.addEventListener('click', () => {
      Sound.play('click');
      if (playing) { stopPlay(); P.save(); return; }
      if (beta === 0) { toast('Bei v = 0 bewegt sich der Stab nicht.'); return; }
      if (x <= XMIN_ROD + 1e-9) { x = XSTART; slX.set(x); }
      playing = true; readout.setAttribute('aria-live', 'off'); playBtn.textContent = 'Pause'; redrawNow();
    });
    resetBtn.addEventListener('click', () => { stopPlay(); x = XSTART; slX.set(x); Sound.play('click'); changed(); });
    const seg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Anzeige' });
    [['see', 'sehen'], ['meas', 'messen'], ['both', 'beides']].forEach(([k, l]) => {
      const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(show === k) }, l);
      b.addEventListener('click', () => { show = k; $$('.chip', seg).forEach(c => c.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); Sound.play('click'); changed(); });
      seg.append(b);
    });
    const raysBtn = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(rays) }, 'Lichtwege');
    raysBtn.addEventListener('click', () => { rays = !rays; raysBtn.setAttribute('aria-pressed', String(rays)); Sound.play('click'); changed(); });
    const controls = h('div', { class: 'sheet w6-controls' }, h('h3', {}, 'Regler'), slV, fineV, slX,
      h('div', { class: 'row' }, playBtn, resetBtn), h('div', { class: 'row' }, seg, raysBtn), readout);

    const qBox = h('div', { class: 'stack' });
    const split = labSplit([stageEl, legend], [controls, qBox, vals], [stageEl, legend, controls, qBox, vals]);
    root.append(
      profSays('Zweisteins Lampenstab (4 Ls lang, quer zur Flugrichtung) fliegt direkt auf Einsteins Kamera zu. **Blau** ist der Stab **gemessen** (alle Punkte zur selben Zeit markiert), **violett** ist das **gesehene** Bild aus dem Licht, das gerade ankommt. Beides ist exakt berechnet.', { scale: 2 }),
      split);

    /* ---------- Zeichnen ---------- */
    function view(CV) {
      const W = CV.w, H = CV.h;
      const k = Math.min((W - 14) / (XMAX + 1.1), (H - 42) / 5.4);
      const ox = Math.max(8 + 1.1 * k, (W - (XMAX + 1.1) * k) / 2 + 1.1 * k), oy = H / 2 + 2;
      return { W, H, k, ox, oy, at: (X, y) => [ox + k * X, oy - k * y] };
    }
    const cuMemo = [];
    let forced = true, lastD = -1e9;
    const redrawNow = () => { forced = true; STG.redraw(); };
    function draw(CV, dt, now = 0) {
      // Deko läuft mit ca. 12 Bildern/s; Eingaben und Abspielen zeichnen sofort
      if (!forced && !playing && now - lastD < 80) return true;
      forced = false; lastD = now;
      if (playing) {
        const x0 = x;
        x = Math.max(XMIN_ROD, x - beta * dt);
        // Klang aus x abgeleitet: Tick je Lichtsekunde Weg (Takt = 1 Ls / v), Ankunftsklang an der Kamera
        if (Math.floor(x + 1e-9) < Math.floor(x0 + 1e-9) && x > XMIN_ROD) Sound.play('w6Tick');
        if (x <= XMIN_ROD && x0 > XMIN_ROD) Sound.play('w6Arrive');
        uiAcc += dt;
        if (uiAcc > .12) { uiAcc = 0; slX.set(x); renderVals(); }
        if (x <= XMIN_ROD) { stopPlay(); slX.set(x); renderVals(); P.save(); }
      }
      const c = CV.ctx, col = K.colors();
      const { W, H, k, ox, oy, at } = view(CV);
      c.clearRect(0, 0, W, H);
      c.fillStyle = col.paper; c.fillRect(0, 0, W, H);
      c.strokeStyle = col.grid; c.lineWidth = 1;
      // Zahlen nur, solange sie nicht in die Einheit „Ls“ am rechten Rand laufen
      c.save(); c.font = '12px "Patrick Hand", cursive';
      const unitL = W - 4 - c.measureText('Ls').width - 6;
      c.font = K.NUM;
      for (let X = 0; X <= XMAX; X++) {
        const [px] = at(X, 0);
        c.beginPath(); c.moveTo(px, 16); c.lineTo(px, H - 20); c.stroke();
        if (X % 2 === 0 && px + c.measureText(String(X)).width / 2 < unitL) K.label(c, String(X), px, H - 6, { font: K.NUM, color: col.pencil, align: 'center' });
      }
      c.restore();
      K.label(c, 'Ls', W - 4, H - 6, { font: '12px "Patrick Hand", cursive', color: col.pencil, align: 'right' });
      const cs = k > 40 ? 2 : 1;
      K.sprite(c, 'w6cam', ox - 14 * cs - 2, oy - 6 * cs, cs);
      c.fillStyle = col.ink; c.beginPath(); c.arc(ox, oy, 3, 0, Math.PI * 2); c.fill();
      const seenOn = show !== 'meas', measOn = show !== 'see';
      const pts = S.seenCurve(x, beta, K.HALF, 61);
      const Xc = S.seenCenter(x, beta);
      const [mx, my0] = at(x, K.HALF), [, my1] = at(x, -K.HALF);
      if (rays && seenOn) {
        c.save(); c.strokeStyle = col.beam; c.lineWidth = 1.6; c.globalAlpha = .85;
        for (const y of K.LAMPS) { const [px, py] = at(Math.min(S.seenX(x, y, beta), XMAX + 3), y); c.beginPath(); c.moveTo(px, py); c.lineTo(ox, oy); c.stroke(); }
        c.restore();
      }
      if (seenOn) {
        c.strokeStyle = col.see; c.lineWidth = 3.2; c.lineCap = 'round';
        c.beginPath(); pts.forEach((p, i) => { const [px, py] = at(p.X, p.y); if (i) c.lineTo(px, py); else c.moveTo(px, py); }); c.stroke();
        c.fillStyle = col.see;
        for (const y of K.LAMPS) { const [px, py] = at(S.seenX(x, y, beta), y); c.beginPath(); c.arc(px, py, 4.2, 0, Math.PI * 2); c.fill(); }
        const [tx, ty] = at(S.seenX(x, K.HALF, beta), K.HALF);
        if (tx < W - 10) {
          // liegen gesehenes und gemessenes Ende nah beieinander, steht „gesehen“ eine Zeile höher
          const up = measOn && Math.abs(tx - mx) < 70 ? 22 : 8;
          K.label(c, 'gesehen', Math.min(tx, W - 30), ty - up, { font: '13px "Patrick Hand", cursive', color: col.see, align: 'center' });
        } else {
          // gesehenes Bild liegt rechts außerhalb: Pfeil mit Entfernung
          const ay = oy;
          c.strokeStyle = col.see; c.fillStyle = col.see; c.lineWidth = 2.4;
          c.beginPath(); c.moveTo(W - 44, ay); c.lineTo(W - 10, ay); c.stroke();
          c.beginPath(); c.moveTo(W - 6, ay); c.lineTo(W - 15, ay - 5); c.lineTo(W - 15, ay + 5); c.closePath(); c.fill();
          K.label(c, `gesehen bei ${fmt(Xc, 1)} Ls`, W - 8, ay - 10, { font: '13px "Patrick Hand", cursive', color: col.see, align: 'right' });
        }
      }
      if (measOn) {
        c.strokeStyle = col.ink; c.lineWidth = 3.6; c.lineCap = 'round';
        c.beginPath(); c.moveTo(mx, my0); c.lineTo(mx, my1); c.stroke();
        for (const y of K.LAMPS) { const [px, py] = at(x, y); c.beginPath(); c.arc(px, py, 4, 0, Math.PI * 2); c.fillStyle = col.sheet; c.fill(); c.lineWidth = 1.6; c.stroke(); }
        K.label(c, 'gemessen', mx, my0 - 8, { font: '13px "Patrick Hand", cursive', color: col.ink, align: 'center' });
        if (beta > 0) {
          const ay = my1 + 10;
          c.strokeStyle = col.red; c.fillStyle = col.red; c.lineWidth = 2;
          c.beginPath(); c.moveTo(mx + 30, ay); c.lineTo(mx + 6, ay); c.stroke();
          c.beginPath(); c.moveTo(mx + 2, ay); c.lineTo(mx + 9, ay - 4); c.lineTo(mx + 9, ay + 4); c.closePath(); c.fill();
          K.label(c, 'v', mx + 34, ay + 4, { font: 'italic 14px "STIX Two Text", serif', color: col.red });
        }
      }
      /* Deko-Ebene (liest nur x, beta, Lage der Lichtlinien, verändert nichts): Bewegungslinien ab 0,5 c, Photonen auf den Lichtwegen */
      const full = Fx.level() === 'voll';
      const px2 = v => Math.round(v);
      if (full && measOn && beta >= .5) {
        c.save(); c.strokeStyle = col.ink; c.lineWidth = 2; c.globalAlpha = .5;
        const n = Math.round(10 + 30 * (beta - .5) / .45);
        K.LAMPS.forEach((y, i) => {
          const [px, py] = at(x, y), off = ((now / 70 + i * 3) % 3) * 2;
          c.beginPath(); c.moveTo(px2(px + 8 + off), px2(py)); c.lineTo(px2(px + 8 + off + n), px2(py)); c.stroke();
        });
        c.restore();
      }
      if (full && rays && seenOn) {
        K.LAMPS.forEach((y, i) => {
          const [sx, sy] = at(Math.min(S.seenX(x, y, beta), XMAX + 3), y);
          const f = ((now / 1400) + i * .21) % 1;
          for (let t = 0; t < 4; t++) {
            const g = f - t * .018; if (g < 0) continue;
            c.globalAlpha = t === 0 ? 1 : .55 - t * .12; c.fillStyle = t === 0 ? '#ffffff' : col.see;
            c.fillRect(px2(sx + (ox - sx) * g) - 2, px2(sy + (oy - sy) * g) - 2, t === 0 ? 4 : 3, t === 0 ? 4 : 3);
          }
        });
        c.globalAlpha = 1;
      }
      return playing || (full && ((rays && seenOn) || (measOn && beta >= .5)));
    }

    /* ---------- Werte ---------- */
    function renderVals() {
      const g = S.gammaBeta(beta), Xc = S.seenCenter(x, beta), Xe = S.seenX(x, K.HALF, beta);
      const tc = S.lightTime(x, 0, beta), te = S.lightTime(x, K.HALF, beta);
      const rows = [
        ['$v$', `${fmtFix(beta, 2)} c ($γ = ${fmtFix(g, 3)}$)`],
        ['Mitte **gemessen**', `${fmtFix(x, 2)} Ls`],
        ['Mitte **gesehen**', `${fmtFix(Xc, 2)} Ls`],
        ['Enden **gesehen**', `${fmtFix(Xe, 2)} Ls`],
        ['Biegung (Enden hinter der Mitte)', `${fmtFix(Xe - Xc, 2)} Ls`],
        ['Licht der Mitte unterwegs', `${fmtFix(tc, 2)} s`],
        ['Licht der Enden unterwegs', `${fmtFix(te, 2)} s`]
      ];
      if (P.readOnly || st.i > LAST) rows.push(['Bild der Mitte nähert sich mit', `${fmtFix(S.apparentApproach(beta), 2)} c`]);
      vals.innerHTML = `<h3>Werte</h3><div class="tbl-wrap"><table class="vals"><tbody>${rows.map(([k, v]) => `<tr><td>${rich(k)}</td><td class="v">${rich(v)}</td></tr>`).join('')}</tbody></table></div><p class="muted">${rich('$c = 1$ Ls pro Sekunde. Gesehen = Orte, an denen das jetzt ankommende Licht losgeschickt wurde.')}</p>`;
      K.countCells(vals, cuMemo);
      readout.innerHTML = rich(`Mitte: gemessen **${fmtFix(x, 2)} Ls**, gesehen **${fmtFix(Xc, 2)} Ls**`);
      ctx.setHelp({ values: { v: fmtFix(beta, 2) + ' c', 'Mitte gemessen': fmtFix(x, 2) + ' Ls', 'Mitte gesehen': fmtFix(Xc, 2) + ' Ls', 'Enden gesehen': fmtFix(Xe, 2) + ' Ls' } });
    }
    function changed() { renderVals(); redrawNow(); P.save(); }

    const STG = K.stage(stageEl, innerWidth < 560 ? .62 : .46, K.labH(split, vh => clamp(vh - 420, 220, 360), 360), draw);

    /* ---------- Aufträge ---------- */
    const Q2 = 'Stell $v$ so ein, dass die Stabmitte **doppelt so weit weg erscheint**, wie sie gemessen ist. Dann „Prüfen“.';
    const T2 = SETUP + ' Aufgabe: v so wählen, dass die Stabmitte doppelt so weit weg erscheint, wie sie gemessen ist.';
    const defs = [
      { type: 'mcq', label: 'Auftrag', q: 'Stell $v = 0$ ein: Gesehenes Bild und gemessener Stab liegen dann genau übereinander. Warum ist das gesehene Bild bei $v = 0$ gerade, obwohl das Licht von den Stabenden auch dann länger zur Kamera braucht als das Licht von der Mitte?',
        task: SETUP + ' Bei v = 0 liegen gesehenes Bild und gemessene Lage genau übereinander. Warum ist das gesehene Bild bei v = 0 gerade, obwohl das Licht von den Stabenden länger zur Kamera braucht als das Licht von der Mitte?',
        opts: [
          { t: 'Der Stab ruht: Als die Enden ihr Licht losschickten, waren sie schon genau dort, wo sie jetzt sind.', ok: true, why: 'Genau. Ein früherer Aussendezeitpunkt verschiebt das Bild nur, wenn sich der Stab inzwischen bewegt hat. In Ruhe ist der Ort beim Aussenden derselbe wie jetzt.' },
          { t: 'Bei $v = 0$ ist der Umweg zu den Enden so klein, dass er im Bild nichts sichtbar verschiebt.', why: 'Der Umweg ist gar nicht klein: Bei 2 Ls Entfernung braucht das Licht der Enden $\\sqrt{2^2 + 2^2} ≈ 2{,}8$ s statt 2 s. Er verschiebt aber nichts, weil der Stab in der Zwischenzeit nicht weiterfliegt.' },
          { t: 'Bei $v = 0$ schicken alle Lampen ihr Licht im selben Moment los, darum landet es gemeinsam im Bild.', why: 'Gleichzeitig losgeschicktes Licht käme gerade **nicht** gleichzeitig an, die Wege sind verschieden lang. Im Bild landet Licht aus verschiedenen Zeiten. Bei einem ruhenden Stab ist das egal.' }
        ], hint: 'Wo war ein ruhender Stab vor 2 Sekunden?' },
      { type: 'custom', q: Q2,
        done: rec => {
          const card = qcard({ q: Q2, label: 'Auftrag', ctx: { task: T2, tries: rec.tries || [], solved: true, feedback: 'Bei v = 0,5 c erscheint die Mitte bei x/(1 − v/c) = 2·x.' } });
          card.add(feedback(true, { title: 'Schon gelöst: v = 0,5 c', body: 'Gesehene Mitte: $\\frac{x}{1 − v/c} = \\frac{x}{0{,}5} = 2·x$.' }));
          return card;
        },
        make: finish => {
          const card = qcard({ q: Q2, label: 'Auftrag', ctx: { task: T2 } });
          const fb = h('div', { class: 'stack-s' });
          const btn = h('button', { class: 'btn primary', type: 'button' }, 'Prüfen');
          let m = 0;
          btn.addEventListener('click', () => {
            fb.innerHTML = '';
            const f = 1 / (1 - beta);
            const tryTxt = `v = ${fmtFix(beta, 2)} c`;
            // ±0,01 c: am Handy mit den Feintastern sicher erreichbar
            if (Math.abs(beta - .5) <= .0101) {
              btn.disabled = true;
              askTry(card, tryTxt, true);
              askCtx(card, { solved: true, feedback: 'Bei v = 0,5 c erscheint die Mitte bei x/(1 − v/c) = 2·x.' });
              fb.append(feedback(true, { title: `Richtig eingestellt: v = ${fmtFix(beta, 2)} c`, body: 'Die gesehene Mitte liegt bei $\\frac{x}{1 − v/c}$. Doppelt so weit heißt $1 − v/c = \\frac{1}{2}$, also $v = 0{,}5\\,c$, egal wie weit der Stab gerade weg ist.' }));
              stamp(card, true);
              finish(m);
              return;
            }
            m++;
            const reason = `Bei $v = ${fmtFix(beta, 2)}\\,c$ erscheint die Mitte ${fmtFix(f, 2)}-mal so weit weg, wie sie gemessen ist. ${f < 2 ? 'Das ist zu wenig, $v$ muss größer sein.' : 'Das ist zu viel, $v$ muss kleiner sein.'}`;
            askTry(card, tryTxt, false, { feedback: plain(reason) });
            fb.append(feedback(false, { title: 'Noch nicht – nochmal!', reason, hint: 'Vergleich „Mitte gemessen“ und „Mitte gesehen“: Gesucht ist genau das Doppelte.' }));
            stamp(card, false);
          });
          card.add(h('div', { class: 'row' }, btn), fb);
          return card;
        } },
      { type: 'mcq', label: 'Auftrag', q: 'Schalte auf **messen**: Gemessen liegt der Stab gerade und ist 4 Ls lang wie in Ruhe. Warum ist er gemessen nicht auf $\\frac{4\\,\\text{Ls}}{γ}$ verkürzt, obwohl er schnell fliegt?',
        task: SETUP + ' Gemessen liegt der Stab gerade und ist 4 Ls lang wie in Ruhe. Warum ist er gemessen nicht auf 4 Ls/γ verkürzt, obwohl er schnell fliegt?',
        opts: [
          { t: 'Kontrahiert wird nur in Bewegungsrichtung, und der Stab steht quer dazu.', ok: true, why: 'Genau. Längenkontraktion gibt es nur in Bewegungsrichtung. Der Stab steht quer dazu: Zur selben Zeit markiert liegen alle Punkte beim selben $x$, 4 Ls auseinander.' },
          { t: 'Kontrahiert wird nur, solange der Stab beschleunigt, und er fliegt gleichförmig.', why: 'Die Kontraktion hängt nur von $v$ ab, nicht von einer Beschleunigung. Ein gleichförmig fliegender Stab ist in Bewegungsrichtung verkürzt, dieser hier steht aber quer dazu.' },
          { t: 'Kontrahiert ist nur das gesehene Bild, gemessen bleibt jeder Stab gleich lang.', why: 'Umgekehrt: Die Längenkontraktion ist ein Messergebnis (alle Punkte zur selben Zeit markiert). Sie wirkt nur in Bewegungsrichtung, und der Stab steht quer dazu.' }
        ], hint: 'In welche Richtung wirkt die Längenkontraktion?' },
      { type: 'numq', label: 'Rechnen', q: 'Der Stab fliegt mit $v = 0{,}8\\,c$ direkt auf die Kamera zu, seine Mitte ist gemessen $x = 3$ Ls entfernt. **Um welchen Faktor** weiter weg erscheint die Mitte, als sie gemessen ist? Rechne es aus, danach kannst du es im Labor nachprüfen.',
        task: 'Ein Stab fliegt mit v = 0,8 c direkt auf eine Kamera zu, seine Mitte ist gemessen x = 3 Ls entfernt (c = 1 Ls pro Sekunde). Um welchen Faktor weiter weg erscheint die Mitte im Bild der Kamera, als sie gemessen ist?',
        unit: '', answer: 1 / (1 - .8), rel: .02,
        checks: [
          { test: v => Math.abs(v - 15) < .3, msg: '15 Ls ist die **Entfernung**, in der die Mitte erscheint. Gefragt ist der Faktor: gesehen geteilt durch gemessen.' },
          { test: v => Math.abs(v - 5 / 3) < .04, msg: 'Das ist $γ$. Die gesehene Lage kommt aber von der Laufzeit des Lichts: $c·τ = x + v·τ$.' },
          { test: v => Math.abs(v - 1.8) < .04, msg: '$1 + v/c$ passt nicht. Das Licht der Mitte war $τ$ unterwegs, mit $c·τ = x + v·τ$.' },
          { test: v => Math.abs(v - 1.25) < .03, msg: 'Das ist $\\frac{1}{0{,}8}$. Das Licht der Mitte war $τ$ unterwegs, mit $c·τ = x + v·τ$.' }
        ],
        hint: 'Für die Mitte gilt $c·τ = x + v·τ$, also $τ = \\frac{x}{c − v}$. Gesehen wird sie dort, wo sie beim Aussenden war: bei $x + v·τ$.',
        solution: '$τ = \\frac{x}{c − v} = \\frac{3\\,\\text{Ls}}{0{,}2\\,\\text{Ls/s}} = 15\\,\\text{s}$. Gesehen bei $x + v·τ = 3 + 0{,}8·15 = 15$ Ls. Faktor $= \\frac{15\\,\\text{Ls}}{3\\,\\text{Ls}} = 5$.',
        explain: 'Allgemein erscheint die Mitte bei $\\frac{x}{1 − v/c}$: bei $0{,}8\\,c$ fünfmal so weit weg wie gemessen.' },
      { type: 'mcq', label: 'Auftrag', q: 'Spiel den Anflug ab: Bei gleichbleibendem $v$ wird das gesehene Bild immer stärker gebogen, je näher der Stab kommt. Woran liegt das?',
        task: SETUP + ' Bei gleichbleibendem v wird das gesehene Bild immer stärker gebogen, je näher der Stab der Kamera kommt. Woran liegt das?',
        opts: [
          { t: 'Der Weg zu den Enden wird im Vergleich zum Weg zur Mitte immer länger, ihr Licht flog immer früher los.', ok: true, why: 'Genau. Zum Beispiel bei $v = 0{,}6\\,c$ (Enden $y = 2$ Ls neben der Mitte): Bei 6 Ls Entfernung ist das Licht der Enden kaum länger unterwegs als das der Mitte (15,3 s gegen 15 s), bei 0,5 Ls mehr als doppelt so lang (3,1 s gegen 1,25 s). Bei anderem $v$ ändern sich die Zahlen, der Trend bleibt. Je früher das Licht losflog, desto weiter weg war der Stab da.' },
          { t: 'Je näher der Stab kommt, desto stärker werden seine Enden durch die Längenkontraktion verkürzt.', why: 'Der Stab steht quer zur Flugrichtung, da gibt es keine Längenkontraktion. Gemessen bleibt er gerade und 4 Ls lang, egal wie nah er ist.' },
          { t: 'Das Licht der Enden läuft schräg zur Kamera und ist darum langsamer unterwegs als das Licht der Mitte.', why: 'Licht ist in jede Richtung gleich schnell, $c$. Das Licht der Enden braucht länger, weil sein Weg länger ist.' }
        ], hint: 'Vergleich, wie lange das Licht der Mitte und das der Enden unterwegs ist: bei 6 Ls und bei 0,5 Ls Entfernung.' },
      { type: 'mcq', label: 'Auftrag', q: 'Stell $v = 0{,}6\\,c$ ein und spiel den Anflug ab: Der Stab kommt pro Sekunde $0{,}6$ Ls näher. Wie schnell kommt das **gesehene** Bild der Stabmitte näher?',
        task: SETUP + ' Bei v = 0,6 c kommt der Stab pro Sekunde 0,6 Ls näher. Wie schnell kommt das gesehene Bild der Stabmitte näher?',
        opts: [
          { t: 'Mit $1{,}5\\,c$, scheinbar schneller als Licht.', ok: true, why: 'Die gesehene Mitte liegt bei $\\frac{x}{1 − v/c} = 2{,}5·x$. Wird $x$ pro Sekunde um $0{,}6$ Ls kleiner, wird sie um $2{,}5·0{,}6 = 1{,}5$ Ls kleiner: scheinbar $1{,}5\\,c$, obwohl nichts schneller als Licht fliegt.' },
          { t: 'Mit $0{,}6\\,c$, genauso schnell wie der Stab.', why: 'Das gesehene Bild liegt bei $\\frac{x}{0{,}4} = 2{,}5·x$. Es schrumpft 2,5-mal so schnell wie $x$: $2{,}5·0{,}6 = 1{,}5$ Ls pro Sekunde.' },
          { t: 'Mit $0{,}375\\,c$, langsamer als der Stab.', why: '$\\frac{0{,}6}{1{,}6} = 0{,}375$ gilt für ein Objekt, das sich **entfernt**. Beim Anflug wird das Bild schneller: $\\frac{0{,}6}{1 − 0{,}6} = 1{,}5$.' }
        ], hint: 'Die Mitte erscheint bei $\\frac{x}{1 − 0{,}6} = 2{,}5·x$. Wie schnell ändert sich das, wenn $x$ pro Sekunde um 0,6 Ls kleiner wird?' }
    ];

    qBox.append(K.series({
      label: 'Auftrag', defs, P,
      onSolved: k => { if (k === LAST) renderVals(); },
      onAll: () => {
        const m = K.mistakesOf(st);
        ctx.finish(starsFrom(m, 1, 3), `Stab-Labor geschafft! ${missText(m)} „Sehen ≠ Messen“ und „Gesehene Lage der Stabmitte“ stehen jetzt im Formelheft.`);
        P.end();
      }
    }).el);
    const stages = K.stagesSvg(.6);
    root.append(
      h('section', { class: 'stack-s' },
        h('h3', {}, 'Vier Stufen beim Anflug'),
        h('div', { class: 'w6-fig w6-narrow', html: stages.svg }),
        h('p', { class: 'muted', html: rich('Exakt berechnet für $v = 0{,}6\\,c$: Gemessen bleibt der Stab gerade (blau), das gesehene Bild (violett) biegt sich von Stufe zu Stufe stärker. Vorbild ist die Skizze der Mitschrift.') })),
      why('**Warum gebogen?** Licht von einem Punkt im seitlichen Abstand $y$ braucht für den Weg zur Kamera die Zeit $τ$ mit $c·τ = \\sqrt{X^2 + y^2}$. Als es losflog, war der Stab um $v·τ$ weiter weg: $X = x + v·τ$. Je größer $|y|$, desto länger der Weg, desto früher der Start, desto weiter weg der Ort. Die Punkte liegen exakt auf einer **Hyperbel**.<br>**Gemessen** ist der Stab gerade und 4 Ls lang (quer zur Bewegung keine Kontraktion). Mitschrift: „hyperbolischer Stab: sehen“ – „Stab: beobachten“ (= messen).', 'Warum? (Stab)'),
      why('Genau entlang der Flugbahn fotografiert, liegt die Biegung in der **Tiefe** (Entfernung), die ein einzelnes Foto nicht zeigt. Fotografiert man etwas schräg von oben, sieht man sie auch im Bild: Die Enden liegen dann näher am Horizont als die Mitte. Die Draufsicht hier zeigt die Orte, aus denen das gleichzeitig ankommende Licht stammt.', 'Warum genau? (Bild und Tiefe)'));
    renderVals();
    return () => { P.save(); STG.dispose(); };
  });
})();
