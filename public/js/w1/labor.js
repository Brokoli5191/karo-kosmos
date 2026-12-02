'use strict';
/* =====================================================================
   Welt 1 · Modus 3: Interferometer-Labor
   a) Bauteile platzieren   b) Spiegel verschieben   c) Apparat drehen
   ===================================================================== */
(() => {
  const LAM = { 550: { nm: 550, name: 'Lampe, grün (1887: λ ≈ 550 nm)', rgb: [150, 232, 40] }, 633: { nm: 633, name: 'HeNe-Laser, rot (heute, λ = 633 nm)', rgb: [255, 60, 40] } };

  /* ---------- Gemeinsame Zeichnung: Interferometer von oben ---------- */
  function drawApparatus(S, o) {
    const x = S.ctx, W = S.w, H = S.h;
    const cx = W / 2, cy = H * .5, A = Math.min(W, H) * (o.slab ? .29 : .36);
    const col = { text: cssVar('--text'), ink: cssVar('--ink'), beam: cssVar('--beam'), paper: cssVar('--paper'), sheet: cssVar('--sheet'), pencil: cssVar('--pencil'), red: cssVar('--red') };
    x.clearRect(0, 0, W, H);
    // Quecksilberwanne + Steinplatte (nur Teil c)
    if (o.slab) {
      x.fillStyle = '#c9d1dc'; x.beginPath(); x.arc(cx, cy, A * 1.66, 0, 7); x.fill();
      x.strokeStyle = col.text; x.lineWidth = 2; x.stroke();
      x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.arc(cx - A * .5, cy - A * .7, A * .25, 0, 7); x.fill();
    }
    // Ätherwind (fest im Raum, dreht nicht mit)
    if (o.wind) {
      x.strokeStyle = 'rgba(120,140,255,.55)'; x.fillStyle = 'rgba(120,140,255,.55)'; x.lineWidth = 2;
      const off = (o.time * 40) % 60;
      for (let r = 0; r < 4; r++) for (let k = -1; k < W / 60 + 1; k++) {
        const yy = 18 + r * (H - 36) / 3, xx = W - (k * 60 + off) - (r % 2) * 30; // weht relativ zur Erde nach links
        x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx - 18, yy); x.stroke();
        x.beginPath(); x.moveTo(xx - 22, yy); x.lineTo(xx - 15, yy - 4); x.lineTo(xx - 15, yy + 4); x.fill();
      }
    }
    x.save();
    x.translate(cx, cy);
    x.rotate((o.angle || 0) * Math.PI / 180);
    if (o.slab) {
      x.fillStyle = '#b9b2a6'; x.strokeStyle = col.text; x.lineWidth = 2;
      x.fillRect(-A * 1.14, -A * 1.14, A * 2.28, A * 2.28); x.strokeRect(-A * 1.14, -A * 1.14, A * 2.28, A * 2.28);
    }
    const m1 = A + (o.mirrorShift || 0);
    const P = { lamp: [-A, 0], bs: [0, 0], m1: [m1, 0], m2: [0, -A], scr: [0, A * .78] };
    // Strahlen
    if (o.beams) {
      x.strokeStyle = col.beam; x.globalAlpha = .9; x.lineWidth = 3.4;
      const seg = (a, b) => { x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); };
      seg(P.lamp, P.bs); seg(P.bs, P.m1); seg(P.bs, P.m2); seg(P.bs, P.scr);
      x.globalAlpha = 1;
      // Lichtteilchen entlang der Wege
      const ph = Sprites.canvas('photon');
      const paths = [[P.lamp, P.bs], [P.bs, P.m1, P.bs, P.scr], [P.bs, P.m2, P.bs, P.scr]];
      paths.forEach((pts, pi) => {
        let len = 0; const L = [];
        for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); L.push(d); len += d; }
        for (let n = 0; n < 3; n++) {
          let s = ((o.time * 90 + n * len / 3 + pi * 17) % len);
          for (let i = 0; i < L.length; i++) {
            if (s <= L[i]) {
              const t = s / L[i];
              const px = lerp(pts[i][0], pts[i + 1][0], t), py = lerp(pts[i][1], pts[i + 1][1], t);
              x.drawImage(ph, px - 5, py - 5, 10, 10);
              break;
            }
            s -= L[i];
          }
        }
      });
    }
    // Arm-Beschriftung
    x.font = '13px "Patrick Hand", cursive'; x.fillStyle = col.text;
    // Bauteile
    const lamp = Sprites.canvas(o.laser ? 'laser' : 'lamp');
    if (o.laser) x.drawImage(lamp, P.lamp[0] - 34, P.lamp[1] - 12, 32, 16); else x.drawImage(lamp, P.lamp[0] - 30, P.lamp[1] - 20, 30, 39);
    // Strahlteiler (halbdurchlässig, 45°)
    x.save(); x.rotate(-Math.PI / 4);
    x.fillStyle = 'rgba(150,220,255,.75)'; x.fillRect(-16, -3, 32, 6);
    x.strokeStyle = col.ink; x.lineWidth = 1.5; x.strokeRect(-16, -3, 32, 6);
    x.restore();
    // Spiegel 1 (rechts, verschiebbar) und Spiegel 2 (oben)
    const mir = (mx, my, vert) => {
      x.fillStyle = '#e9f6ff'; x.strokeStyle = col.text; x.lineWidth = 2;
      if (vert) { x.fillRect(mx, my - 16, 7, 32); x.strokeRect(mx, my - 16, 7, 32); x.fillStyle = col.text; x.fillRect(mx + 7, my - 16, 3, 32); }
      else { x.fillRect(my - 16, mx - 7, 32, 7); x.strokeRect(my - 16, mx - 7, 32, 7); x.fillStyle = col.text; x.fillRect(my - 16, mx - 10, 32, 3); }
    };
    mir(P.m1[0], 0, true);
    mir(P.m2[1], 0, false);
    // Schirm
    x.fillStyle = '#10131f'; x.fillRect(-20, P.scr[1], 40, 8);
    if (o.beams) { x.fillStyle = `rgb(${o.rgb || '150,232,40'})`; for (let k = 0; k < 4; k++) x.fillRect(-18 + k * 10, P.scr[1] + 1, 5, 6); }
    // Beschriftungen (mitgedreht)
    x.fillStyle = col.text; x.font = '12px "Patrick Hand", cursive';
    x.fillText('Spiegel 1', P.m1[0] - 26, 30);
    x.fillText('Spiegel 2', 20, P.m2[1] + 4);
    x.fillText('Schirm', 24, P.scr[1] + 8);
    if (o.armLabels) {
      x.fillStyle = col.ink; x.font = 'italic 14px "STIX Two Text", serif';
      x.fillText('d', A * .5, -8); x.fillText('d', 8, -A * .5);
    }
    x.restore();
    if (o.wind) { x.fillStyle = col.ink; x.font = '600 12px "Pixelify Sans", monospace'; x.fillText('← Ätherwind (relativ zur Erde)', 8, H - 8); }
    if (o.noWind) { x.fillStyle = col.red; x.font = '600 12px "Pixelify Sans", monospace'; x.fillText('kein Ätherwind messbar', 8, H - 8); }
  }

  /* ---------- Streifenmuster ---------- */
  function drawFringes(S, shift, rgb, label = '') {
    const x = S.ctx, W = S.w, H = S.h, P = Math.max(38, W / 7);
    x.fillStyle = '#0c0f1a'; x.fillRect(0, 0, W, H);
    for (let px = 0; px < W; px++) {
      const I = Math.cos(Math.PI * ((px - W / 2) / P - shift)) ** 2;
      x.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(I * .95).toFixed(3)})`;
      x.fillRect(px, 0, 1, H - 18);
    }
    x.fillStyle = '#ff4b4b'; x.fillRect(W / 2 - 1.5, 0, 3, H - 18);
    x.fillStyle = '#ffffff'; x.font = '600 12px "Pixelify Sans", monospace';
    x.fillText('▲ Marke', W / 2 - 26, H - 4);
    if (label) x.fillText(label, 6, H - 4);
  }

  registerMode('w1', 'labor', (root, ctx) => {
    let mistakes = (Store.data.parts['w1/labor'] || {}).mistakes || 0;
    const cleanups = [];
    const addMist = m => { mistakes += m; ctx.setPart('mistakes', mistakes); };
    const doneParts = () => ['a', 'b', 'c'].every(p => ctx.part(p));
    function partDone(p, idx) {
      if (!ctx.part(p)) { ctx.setPart(p, true); tabBar.markDone(idx); }
      if (doneParts() && !ctx.done()) {
        ctx.finish(starsFrom(mistakes, 1, 4), 'Labor geschafft: aufgebaut, Streifen gezählt, Apparat gedreht. Und kein Ätherwind gefunden, genau wie 1887.');
        ctx.setPart('mistakes', 0);
      }
    }
    const tabBar = tabs([
      { label: 'a) Aufbau', done: ctx.part('a') },
      { label: 'b) Spiegel', done: ctx.part('b') },
      { label: 'c) Drehen', done: ctx.part('c') }
    ], i => show(i));
    const body = h('div', { class: 'stack' });
    root.append(tabBar, body);

    function clear() { while (cleanups.length) { try { cleanups.pop()(); } catch (e) { /* weiter */ } } body.innerHTML = ''; }
    function show(i) { clear(); [partA, partB, partC][i](); }

    /* ================= a) Aufbau ================= */
    function partA() {
      ctx.setHelp({ task: 'Teil a) Interferometer aufbauen: Die Lampe steht links. Strahlteiler, zwei Spiegel und Schirm auf die Felder Mitte, rechts, oben, unten verteilen.', answer: '', feedback: '', values: {} });
      body.append(profSays('Bau das Interferometer auf! Die **Lampe** steht schon links. Zieh die Bauteile in die leeren Felder oder tipp erst ein Bauteil und dann ein Feld an.', { scale: 2 }));
      const board = h('div', { class: 'ifo-board' });
      const SLOTS = { c: 'Mitte', r: 'rechts', t: 'oben', b: 'unten' };
      const placed = {};
      board.append(h('div', { class: 'ifo-arm h' }), h('div', { class: 'ifo-arm v' }),
        h('div', { class: 'slot fixed s-l', html: Sprites.img('lamp', 3) + '<span>Lampe</span>' }));
      const slotEls = {};
      for (const k of Object.keys(SLOTS)) {
        const s = h('div', { class: `slot s-${k}`, 'data-drop': k, role: 'button', tabindex: '0', 'aria-label': `Feld ${SLOTS[k]}` });
        s.addEventListener('click', () => { if (picked) place(picked, k); });
        s.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && picked) { e.preventDefault(); place(picked, k); } });
        slotEls[k] = s; board.append(s);
      }
      const PARTS = [
        { id: 'bs', name: 'Strahlteiler', spr: 'splitter', ok: ['c'] },
        { id: 'm1', name: 'Spiegel', spr: 'mirror', ok: ['r', 't'] },
        { id: 'm2', name: 'Spiegel', spr: 'mirror', ok: ['r', 't'] },
        { id: 'sc', name: 'Schirm', spr: 'screen', ok: ['b'] }
      ];
      const WHY = {
        bs: { r: 'Der Strahlteiler muss dort stehen, wo sich die beiden Arme **kreuzen**. Nur in der Mitte kann er das Licht auf zwei senkrechte Wege aufteilen und die zurückkommenden Strahlen wieder vereinen.', t: null, b: null },
        m: { c: 'In die Mitte gehört der **Strahlteiler**: Ein normaler Spiegel würde alles Licht umlenken, es gäbe keine zwei Teilstrahlen.', b: 'Unten kommen die beiden zurückkehrenden Strahlen **gemeinsam** heraus. Dort willst du sie sehen, also gehört dort der Schirm hin. Ein Spiegel würde sie nur zurückwerfen.' },
        sc: { c: 'In der Mitte muss das Licht geteilt werden, nicht aufgefangen. Dorthin gehört der **Strahlteiler**.', r: 'Am Ende eines Arms muss das Licht **umkehren**, sonst kommt es nie zum Strahlteiler zurück und kann nicht interferieren. Dafür braucht es einen Spiegel.', t: 'Am Ende eines Arms muss das Licht **umkehren**, sonst kommt es nie zum Strahlteiler zurück. Dafür braucht es einen Spiegel.' }
      };
      const tray = h('div', { class: 'tray' });
      const fb = h('div');
      let picked = null;
      PARTS.forEach(pt => {
        const el = h('button', { class: 'part', type: 'button', 'data-part': pt.id }, h('span', { html: Sprites.img(pt.spr, 3) }), h('span', {}, pt.name));
        pt.el = el;
        DnD.draggable(el, {
          canDrag: () => !el.disabled,
          onDrop: t => place(pt, t.dataset.drop),
          onTap: () => { if (el.disabled) return; $$('.part', tray).forEach(p => p.classList.remove('sel')); picked = picked === pt ? null : pt; if (picked) el.classList.add('sel'); Sound.play('click'); }
        });
        tray.append(el);
      });
      function place(pt, slot) {
        $$('.part', tray).forEach(p => p.classList.remove('sel'));
        picked = null;
        fb.innerHTML = '';
        if (placed[slot]) { fb.append(feedback(false, { title: 'Da steht schon was.', body: 'Dieses Feld ist schon belegt. Such ein freies Feld.' })); return; }
        if (pt.ok.includes(slot)) {
          placed[slot] = pt.id;
          slotEls[slot].classList.add('filled');
          slotEls[slot].innerHTML = Sprites.img(pt.spr, 3) + `<span>${pt.name}</span>`;
          slotEls[slot].removeAttribute('data-drop');
          pt.el.disabled = true; pt.el.classList.add('used');
          stamp(board, true); Sound.play('ok');
          if (Object.keys(placed).length === 4) built();
        } else {
          addMist(1);
          const key = pt.id === 'bs' ? 'bs' : pt.id === 'sc' ? 'sc' : 'm';
          const msg = (WHY[key] && WHY[key][slot]) || WHY.bs.r;
          ctx.setHelp({ answer: `${pt.name} auf Feld ${SLOTS[slot]}`, feedback: 'Falsch. ' + msg });
          fb.append(feedback(false, { title: `${pt.name} passt ${slot === 'c' ? 'nicht in die Mitte' : 'hier nicht'}.`, reason: msg, hint: 'Folge dem Licht: Lampe → Teilen → zwei Arme hin und zurück → gemeinsam zum Schirm.' }));
          stamp(board, false); Sound.play('no');
        }
      }
      body.append(board, h('div', { class: 'tray-wrap' }, h('span', { class: 'pixel muted' }, 'Bauteile'), tray), fb);

      function built() {
        fb.innerHTML = '';
        const stage = h('div', { class: 'ifo-stage' });
        board.replaceWith(stage);
        $('.tray-wrap', body).remove();
        const S = makeCanvas(stage, .95, 420);
        const fr = h('div', { class: 'fringe-wrap' });
        stage.after(fr);
        const F = makeCanvas(fr, .26, 110);
        let t = 0;
        const stop = loop(dt => { t += dt; drawApparatus(S, { beams: true, time: t, armLabels: true }); drawFringes(F, 0, LAM[550].rgb, 'Schirm'); });
        cleanups.push(stop, S.dispose, F.dispose);
        const q2wrap = h('div');
        fb.append(feedback(true, { title: 'Aufgebaut! Das Licht läuft.', body: 'Lampe → Strahlteiler → zwei senkrechte Arme → Spiegel → zurück zum Strahlteiler → gemeinsam zum Schirm. Dort überlagern sich die beiden Teilstrahlen: **Interferenzstreifen**.' }),
          mcq({ q: 'Wozu dient der **Strahlteiler** unter 45°?', label: 'Frage 1',
            opts: [
              { t: 'Er lässt etwa die Hälfte des Lichts durch und spiegelt die andere Hälfte ab: zwei Teilstrahlen.', ok: true, why: 'Genau: ein **halbdurchlässiger Spiegel** unter 45°. Auf dem Rückweg führt er die beiden Teilstrahlen wieder zusammen.' },
              { t: 'Er verstärkt das Licht in beide Richtungen, damit die Streifen am Schirm heller und deutlicher werden.', why: 'Ein Strahlteiler verstärkt nichts. Er ist ein halbdurchlässiger Spiegel: Er teilt das Licht nur auf zwei Wege auf.' },
              { t: 'Er filtert eine Farbe heraus, damit nur Licht mit einer einzigen Wellenlänge in die Arme läuft.', why: 'Das wäre ein Farbfilter. Der Strahlteiler teilt das Licht nur auf zwei Wege auf, die Farbe bleibt gleich.' }
            ],
            hint: 'Ohne zwei Teilstrahlen gäbe es nichts, was sich überlagern könnte.',
            onDone: (f, m) => {
              addMist(m);
              q2wrap.append(mcq({ q: 'Wann ist eine Stelle am Schirm **hell**?', label: 'Frage 2',
                opts: [
                  { t: 'Wenn der Gangunterschied ein ganzzahliges Vielfaches von $λ$ ist: $Δs = k·λ$.', ok: true, why: 'Richtig: Dann treffen Berg auf Berg: Verstärkung. Bei $Δs = (k + ½)·λ$ trifft Berg auf Tal: dunkel.' },
                  { t: 'Wenn der Gangunterschied $(k + ½)·λ$ ist.', why: 'Dann trifft Wellenberg auf Wellental: Die Wellen löschen sich aus, die Stelle ist **dunkel**.' },
                  { t: 'Wenn beide Arme gleich hell beleuchtet sind.', why: 'Die Helligkeit der Arme allein entscheidet nicht. Entscheidend ist, wie die Wellen zueinander stehen, also der **Gangunterschied**.' }
                ],
                hint: 'Hell heißt: Wellenberg trifft auf Wellenberg.',
                onDone: (f2, m2) => {
                  addMist(m2);
                  q2wrap.append(h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => { tabBar.select(1); show(1); } }, 'Weiter zu b) Spiegel')));
                  partDone('a', 0);
                } }));
            } }),
          q2wrap,
          why('**Warum ist das Gerät so empfindlich?** Die Streifen hängen vom Gangunterschied in Bruchteilen einer Wellenlänge ab. Bei $λ ≈ 550$ nm reicht ein Bruchteil eines Mikrometers, um die Streifen merklich zu verschieben.'));
      }
    }

    /* ================= b) Spiegel verschieben ================= */
    function partB() {
      let lam = 550, dx = 0, task = 0;
      ctx.setHelp({ task: 'Teil b) Spiegel 1 verschieben und zählen, wie viele Interferenzstreifen an der Marke vorbeiwandern.', answer: '', feedback: '' });
      body.append(profSays('Verschieb **Spiegel 1** und beobachte die rote Marke. Das Licht läuft den Arm hin **und** zurück, darum ändert sich der Weg um $2·Δx$.', { scale: 2 }));
      const stage = h('div', { class: 'ifo-stage' });
      const fr = h('div', { class: 'fringe-wrap' });
      const info = h('div', { class: 'sheet stack-s ifo-info' });
      const lamChips = h('div', { class: 'seg', role: 'group', 'aria-label': 'Lichtquelle' });
      [550, 633].forEach(l => {
        const b = h('button', { class: 'chip', 'aria-pressed': String(l === lam) }, l === 550 ? 'Lampe 550 nm' : 'Laser 633 nm');
        b.addEventListener('click', () => { lam = l; $$('.chip', lamChips).forEach(c => c.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); upd(); });
        lamChips.append(b);
      });
      const sl = slider({ id: 'lab-dx', label: 'Verschiebung $Δx$ von Spiegel 1', min: 0, max: 1650, step: 5, value: 0, show: v => fmt(v, 0) + ' nm', oninput: v => { dx = v; upd(); } });
      const fine = h('div', { class: 'row' },
        h('button', { class: 'btn small', onclick: () => { dx = clamp(dx - 25, 0, 1650); sl.set(dx); upd(); } }, '−25 nm'),
        h('button', { class: 'btn small', onclick: () => { dx = clamp(dx + 25, 0, 1650); sl.set(dx); upd(); } }, '+25 nm'),
        h('button', { class: 'btn small ghost', onclick: () => { dx = 0; sl.set(0); upd(); } }, 'Zurück auf 0'));
      const tasks = h('div', { class: 'stack' });
      body.append(stage, fr, h('div', { class: 'sheet stack-s' }, lamChips, sl, fine), info, tasks,
        why('**Warum $λ/2$ für einen Streifen?** Verschiebst du den Spiegel um $Δx$, wird der Weg hin **und** zurück je um $Δx$ länger, insgesamt um $2Δx$. Ein Streifen wandert durch, wenn sich der Gangunterschied um genau $λ$ ändert: $2Δx = λ$, also $Δx = λ/2$. Darum ist das Interferometer extrem empfindlich.'),
        why('**Lampe oder Laser?** 1887 gab es nur Lampenlicht, Laser gibt es erst ab 1960. Heutige Schulversuche nutzen Laser: Ihr Licht ist **kohärent** (gleichmäßig schwingend), dadurch sieht man die Streifen sehr leicht.', 'Warum? (Lampe/Laser)'));
      const S = makeCanvas(stage, .8, 360);
      const F = makeCanvas(fr, .3, 120);
      let t = 0;
      const N = () => 2 * dx / lam;
      const stop = loop(d => {
        t += d;
        drawApparatus(S, { beams: true, time: t, mirrorShift: dx / 40, laser: lam === 633, rgb: LAM[lam].rgb.join(',') });
        drawFringes(F, N(), LAM[lam].rgb, `${fmt(N(), 2)} Streifen`);
      });
      cleanups.push(stop, S.dispose, F.dispose);
      function upd() {
        const n = N(), frac = n - Math.floor(n);
        ctx.setHelp({ values: { 'λ': lam + ' nm', 'Δx': fmt(dx, 0) + ' nm', 'Wegänderung 2Δx': fmt(2 * dx, 0) + ' nm', 'durchgewanderte Streifen': fmt(n, 2) } });
        const state = (frac < .08 || frac > .92) ? 'hell' : (Math.abs(frac - .5) < .08 ? 'dunkel' : 'dazwischen');
        info.innerHTML = `<table class="vals"><tbody>
          <tr><td>Spiegelverschiebung $Δx$</td><td class="v">${fmt(dx, 0)} nm</td></tr>
          <tr><td>Wegänderung $2·Δx$</td><td class="v">${fmt(2 * dx, 0)} nm = ${fmt(n, 2)} λ</td></tr>
          <tr><td>durchgewanderte Streifen</td><td class="v">${fmt(n, 2)}</td></tr>
          <tr><td>an der Marke</td><td class="v">${state}</td></tr></tbody></table>`.replace(/\$([^$]+)\$/g, (_, f) => TeX.inline(f));
        if (task === 0 && Math.abs(n - 1) < .04 && lam === 550) { task = 1; taskFlow(); }
      }
      function taskFlow() {
        tasks.innerHTML = '';
        if (task === 0) {
          tasks.append(h('div', { class: 'note', html: rich('**Auftrag 1:** Stell die Lampe (550 nm) ein und schieb den Spiegel, bis **genau 1 Streifen** an der roten Marke vorbeigewandert ist.') }));
          return;
        }
        tasks.append(feedback(true, { title: 'Genau ein Streifen!', body: `Du stehst bei $Δx = ${fmt(dx, 0)}$ nm.` }));
        tasks.append(mcq({ q: 'Wie groß war die Spiegelverschiebung für **einen** Streifen im Vergleich zu $λ$?', label: 'Auftrag 1',
          opts: [
            { t: '$Δx = λ/2$', ok: true, why: '$2Δx = λ$: Der Lichtweg ändert sich um eine ganze Wellenlänge, also wandert genau ein Streifen.' },
            { t: '$Δx = λ$', why: 'Dann würde sich der Weg um $2λ$ ändern, das wären 2 Streifen. Denk daran: hin **und** zurück.' },
            { t: '$Δx = λ/4$', why: 'Dann ändert sich der Weg um $λ/2$: Aus hell wird dunkel, das ist erst ein **halber** Streifen.' },
            { t: '$Δx = 2λ$', why: 'Das wäre ein Weg-Unterschied von $4λ$, also 4 Streifen.' }
          ],
          hint: 'Der Weg ändert sich um $2·Δx$. Für einen Streifen muss das $λ$ sein.',
          onDone: (f, m) => {
            addMist(m);
            tasks.append(numq({ label: 'Auftrag 2', q: 'Ein HeNe-Laser hat $λ = 633$ nm. Um wie viele **nm** musst du den Spiegel verschieben, damit **10 Streifen** durchwandern?', unit: 'nm', answer: 3165, tol: Math.max(6, 3165 * .02),
              hint: 'Pro Streifen $λ/2$.',
              checks: [
                { test: v => Math.abs(v - 6330) < 10, msg: '6330 nm ist $10·λ$. Pro Streifen braucht es aber nur $λ/2$, weil der Weg doppelt zählt.' },
                { test: v => Math.abs(v - 316.5) < 2, msg: '316,5 nm reicht nur für **einen** Streifen. Gefragt sind 10.' },
                { test: v => Math.abs(v - 1582.5) < 3, msg: 'Das wäre $10·λ/4$. Ein Streifen braucht $λ/2$.' }
              ],
              solution: '$Δx = 10·\\frac{λ}{2} = 10·316{,}5\\,\\text{nm} = 3165\\,\\text{nm} ≈ 3{,}2\\,\\text{µm}$',
              explain: '$Δx = 10·\\frac{λ}{2} = 3165$ nm ≈ 3,2 µm. Eine winzige Bewegung, aber 10 deutlich zählbare Streifen.',
              onDone: (f2, m2) => {
                addMist(m2);
                tasks.append(mcq({ label: 'Auftrag 3', q: 'An der Marke beträgt der Gangunterschied $Δs = 1{,}5\\,λ$. Was siehst du dort?',
                  opts: [
                    { t: 'dunkel', ok: true, why: '$1{,}5\\,λ = (1 + ½)·λ$: Berg trifft Tal, also **dunkel**.' },
                    { t: 'hell', why: 'Hell wäre es bei $Δs = k·λ$ (0, 1, 2, …). $1{,}5\\,λ$ ist aber ein „halbes“ Vielfaches.' },
                    { t: 'halb hell', why: 'Bei genau $(k + ½)·λ$ löschen sich gleich starke Wellen vollständig aus.' }
                  ],
                  hint: 'Vergleiche mit $Δs = (k + ½)·λ$.',
                  onDone: (f3, m3) => {
                    addMist(m3);
                    tasks.append(h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => { tabBar.select(2); show(2); } }, 'Weiter zu c) Drehen')));
                    partDone('b', 1);
                  } }));
              } }));
          } }));
      }
      upd(); taskFlow();
    }

    /* ================= c) Drehen ================= */
    function partC() {
      let ang = 0, ether = true, unequal = false, noise = 0, task = 0;
      ctx.setHelp({ task: 'Teil c) Interferometer um 90° drehen und die Streifenverschiebung in der Welt mit Äther mit der echten Messung vergleichen.', answer: '', feedback: '' });
      body.append(profSays('Jetzt wie 1887: Der Apparat liegt auf einer **Steinplatte**, die auf **Quecksilber** schwimmt. Dreh ihn um 90° und vergleiche die Welt mit Äther mit der echten Messung.', { scale: 2 }));
      const stage = h('div', { class: 'ifo-stage' });
      const fr = h('div', { class: 'fringe-wrap' });
      const worldChips = h('div', { class: 'seg', role: 'group', 'aria-label': 'Welt' });
      const mk = (val, label) => {
        const b = h('button', { class: 'chip', 'aria-pressed': String(val === ether) }, label);
        b.addEventListener('click', () => { ether = val; $$('.chip', worldChips).forEach(c => c.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); upd(); Sound.play('click'); });
        return b;
      };
      worldChips.append(mk(true, 'Welt mit Äther (Erwartung 1887)'), mk(false, 'Echte Welt (Messung)'));
      const sl = slider({ id: 'lab-ang', label: 'Drehwinkel', min: 0, max: 180, step: 1, value: 0, show: v => fmt(v, 0) + '°', oninput: v => { ang = v; upd(); } });
      const quick = h('div', { class: 'row' }, ...[0, 45, 90].map(a => h('button', { class: 'btn small', onclick: () => { ang = a; sl.set(a); upd(); } }, a + '°')));
      const armT = h('button', { class: 'chip', 'aria-pressed': 'false' }, 'Arme ungleich lang (Baufehler)');
      armT.addEventListener('click', () => { unequal = !unequal; armT.setAttribute('aria-pressed', String(unequal)); upd(); });
      const info = h('div', { class: 'sheet stack-s ifo-info' });
      const tasks = h('div', { class: 'stack' });
      body.append(h('div', { class: 'sheet stack-s' }, worldChips), stage, fr, h('div', { class: 'sheet stack-s' }, sl, quick, armT), info, tasks,
        why('**Warum drehen?** Die Arme lassen sich nie exakt gleich lang bauen. Deshalb gibt es schon ohne Äther einen unbekannten Gangunterschied, die Streifen liegen „irgendwo“. Man schaut darum nicht auf die Lage, sondern auf die **Veränderung** beim Drehen: Die Drehung um 90° tauscht die Rollen der Arme (längs ↔ quer). Der Baufehler bleibt gleich und fällt beim Vergleich heraus. Probier den Schalter „Arme ungleich lang“ aus!'),
        why('**Warum Quecksilber und Steinplatte?** Die schwere Steinplatte (ca. 1,5 m) dämpft Erschütterungen. Auf Quecksilber schwimmend lässt sie sich langsam und gleichmäßig drehen, ohne dass das Gerät verspannt.', 'Warum? (Aufbau 1887)'),
        why('**Mittags und abends, später andere Jahreszeiten:** Gemessen wurde im Juli 1887 mittags und abends. Die Idee für Wiederholungen: zu anderen Jahreszeiten messen, falls sich die Erde gerade zufällig mit dem Äther mitbewegt. Auch das brachte nie einen Ätherwind.', 'Warum? (Zeitpunkte)'));
      const S = makeCanvas(stage, .9, 400);
      const F = makeCanvas(fr, .3, 120);
      let t = 0;
      const Nexp = a => .4 * Math.sin(a * Math.PI / 180) ** 2;
      const shift = () => (unequal ? .37 : 0) + (ether ? Nexp(ang) : noise);
      const stop = loop(d => {
        t += d;
        if (!ether) noise = clamp(noise + (Math.random() - .5) * .004, -.01, .01);
        drawApparatus(S, { beams: true, time: t, angle: ang, slab: true, wind: ether, noWind: !ether });
        drawFringes(F, shift(), LAM[550].rgb, `Verschiebung ${fmt((ether ? Nexp(ang) : noise), 2)}`);
      });
      cleanups.push(stop, S.dispose, F.dispose);
      function upd() {
        const n = ether ? Nexp(ang) : 0;
        ctx.setHelp({ values: { Welt: ether ? 'mit Äther (Erwartung 1887)' : 'echte Welt (Messung)', Drehwinkel: fmt(ang, 0) + '°', Verschiebung: ether ? fmt(n, 2) + ' Streifen' : 'unter 0,02 Streifen', 'Arme ungleich lang': unequal ? 'ja' : 'nein' } });
        info.innerHTML = rich(`<table class="vals"><tbody>
          <tr><td>Welt</td><td class="v">${ether ? 'mit Äther' : 'echt'}</td></tr>
          <tr><td>Drehwinkel</td><td class="v">${fmt(ang, 0)}°</td></tr>
          <tr><td>Verschiebung gegenüber 0°</td><td class="v">${ether ? fmt(n, 2) + ' Streifen' : '&lt; 0,02 (Messrauschen)'}</td></tr>
          ${ether ? `<tr><td>Erwartung bei 90°: $N = \\frac{2d·v^2}{c^2·λ}$</td><td class="v">0,4</td></tr>` : `<tr><td>Messung 1887</td><td class="v">max. ≈ 0,02</td></tr>`}
          </tbody></table>`);
        if (task === 1 && !ether) { task = 2; flow(); }
      }
      function flow() {
        tasks.innerHTML = '';
        if (task === 0) {
          tasks.append(numq({ label: 'Auftrag 1', q: '**Welt mit Äther:** Dreh den Apparat von 0° auf 90°. Um wie viele Streifen verschiebt sich das Muster an der Marke?', unit: 'Streifen', answer: .4, tol: .03,
            hint: 'Lies den Wert in der Tabelle bei 90° ab, oder rechne $N = \\frac{2d·v^2}{c^2·λ}$.',
            checks: [{ test: v => Math.abs(v - .2) < .03, msg: '0,2 ist der Gangunterschied **pro Stellung** (110 nm ≈ 0,2 λ). Beim Drehen tauschen die Arme ihre Rollen, dadurch verdoppelt sich der Effekt.' },
              { test: v => v > 1, msg: 'So viel ist es nicht: Es geht um einen **Bruchteil** eines Streifens.' }],
            solution: '$N = \\frac{2·11\\,\\text{m}·(3·10^4\\,\\text{m/s})^2}{(3·10^8\\,\\text{m/s})^2·550·10^{−9}\\,\\text{m}} = \\frac{2·11·10^{−8}}{5{,}5·10^{−7}} = 0{,}4$',
            explain: 'Erwartet: $N ≈ 0{,}4$ Streifen. Pro Stellung beträgt der Gangunterschied $d·v^2/c^2 ≈ 110$ nm, nach der Drehung $220$ nm $≈ 0{,}4\\,λ$.',
            onDone: (f, m) => { addMist(m); task = 1; tasks.append(h('div', { class: 'note', html: rich('**Auftrag 2:** Schalte oben auf **„Echte Welt (Messung)“** und dreh nochmal.') })); if (!ether) { task = 2; flow(); } } }));
          return;
        }
        if (task === 2) {
          tasks.append(mcq({ label: 'Auftrag 2', q: 'Was zeigt die echte Messung beim Drehen?',
            opts: [
              { t: 'Praktisch nichts: höchstens etwa 0,02 Streifen, im Mittel unter 0,01. Ein Nullresultat.', ok: true, why: 'Genau: Weit unter den erwarteten 0,4. Es gibt keinen messbaren Ätherwind.' },
              { t: 'Wie erwartet 0,4 Streifen: Der Ätherwind von 30 km/s war damit nachgewiesen.', why: 'Das war die Erwartung mit Äther. Gemessen wurde nur ein Bruchteil davon (max. ca. 0,02).' },
              { t: 'Etwa 0,2 Streifen, also die Hälfte der Erwartung – der Äther wird von der Erde teilweise mitgeführt.', why: 'Auch das nicht: Die Verschiebung blieb unter 0,02, das ist im Rahmen der Messgenauigkeit null.' }
            ],
            hint: 'Schau auf die Streifen an der Marke, während du drehst.',
            onDone: (f, m) => {
              addMist(m);
              tasks.append(mcq({ label: 'Auftrag 3', q: 'Warum haben Michelson und Morley den Apparat überhaupt gedreht?',
                opts: [
                  { t: 'Die Arme sind nie exakt gleich lang: Erst der Vergleich vor und nach der Drehung zählt.', ok: true, why: 'Richtig. Dazu kommt: Die Drehung tauscht die Rollen der Arme, ein Äther-Effekt würde sich dabei umkehren und so verdoppeln ($N = 2d·v^2/(c^2·λ)$).' },
                  { t: 'Damit beide Arme gleich viel Licht bekommen und die Streifen am Schirm gleich hell sind.', why: 'Die Lichtverteilung macht der Strahlteiler. Beim Drehen geht es um den **Vergleich** zweier Stellungen.' },
                  { t: 'Weil sich die Erde dreht und man den Apparat mitdrehen muss, damit er gleich ausgerichtet bleibt.', why: 'Mit der Erddrehung hat die Drehung der Platte nichts zu tun. Man dreht, um die Rollen der Arme zu tauschen und den Baufehler loszuwerden.' }
                ],
                hint: 'Probier den Schalter „Arme ungleich lang“: Wo liegen die Streifen bei 0°, und was ändert sich beim Drehen?',
                onDone: (f2, m2) => {
                  addMist(m2);
                  tasks.append(numq({ label: 'Auftrag 4', q: 'Rechne nach: Gangunterschied **pro Stellung** $Δs ≈ d·\\frac{v^2}{c^2}$ mit $d = 11$ m und $v/c = 10^{−4}$. Wie viele **nm**?', unit: 'nm', answer: 110, tol: 2,
                    hint: '$v^2/c^2 = 10^{−8}$. Dann $11\\,\\text{m}·10^{−8}$ in nm umrechnen ($1\\,\\text{m} = 10^9$ nm).',
                    checks: [{ test: v => Math.abs(v - 220) < 3, msg: '220 nm ist der Wert **nach** der Drehung (beide Stellungen zusammen). Gefragt ist eine Stellung.' },
                      { test: v => Math.abs(v - 1100) < 15 || Math.abs(v - 11) < 1, msg: 'Prüf die Zehnerpotenz: $11·10^{−8}\\,\\text{m} = 1{,}1·10^{−7}\\,\\text{m}$.' }],
                    solution: '$Δs ≈ 11\\,\\text{m}·10^{−8} = 1{,}1·10^{−7}\\,\\text{m} = 110\\,\\text{nm}$. Nach der Drehung 220 nm $≈ 0{,}4·550$ nm.',
                    explain: '$Δs ≈ 110$ nm pro Stellung, nach der Drehung 220 nm $≈ 0{,}4\\,λ$. Das sind die erwarteten 0,4 Streifen.',
                    onDone: (f3, m3) => { addMist(m3); partDone('c', 2); tasks.append(h('div', { class: 'note', html: rich('**Labor fertig!** Rettungsversuche und Einsteins Lösung findest du im Comic und im Postulate-Sortierer.') })); } }));
                } }));
            } }));
        }
      }
      upd(); flow();
    }

    show(0);
    return () => clear();
  });
})();
