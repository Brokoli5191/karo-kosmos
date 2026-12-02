'use strict';
/* =====================================================================
   Welt 5 · Modus 2: Wellenfronten-Labor
   Teil A „Wellenfronten“: Sirene in ruhender Luft, Wellenberg k startet bei
   t_k = k·T am Ort der Sirene und ist ein Kreis mit Radius c·(t − t_k).
   Zwei Ohren zählen die ankommenden Wellenberge (exakte Ankunftszeiten),
   daraus die gemessene Frequenz. Umschalter: Quelle bewegt sich /
   Beobachter bewegt sich / Quelle ziehen. Zeitlupe 1 : 100.
   Teil B „Vorbeifahrt“: Rettung mit 440 Hz, Ohr im Abstand d von der Straße,
   Tonhöhen- und Lautstärke-Schreiber in Echtzeit (Sendezeit exakt gelöst).
   Layout: schmal eine Spalte; breit (Container ≥ 640 px) Aufträge links,
   Werte und Steuerung rechts.
   ===================================================================== */
(() => {
  const D = KKDop, C = D.C_SOUND;
  const F = 343;            // Hz, damit λ = 1 m in ruhender Luft
  const SLOW = .01;         // Zeitlupe: 1 s Animation = 10 ms Physik
  const AX = 5.2, X0 = -4, X1 = 3.6, BX0 = -1.2;
  const F_PASS = 440, T0_PASS = -4, T1_PASS = 4.6;
  const VMAX = 300;
  const MODES = [['quelle', 'Quelle bewegt sich'], ['beob', 'Beobachter bewegt sich'], ['ziehen', 'Quelle ziehen']];
  const card = (title, val, sub, red = false) => `<div class="w5-val${red ? ' red' : ''}"><span class="pixel">${title}</span><div class="big-num">${val}</div><small>${sub}</small></div>`;
  const fq = x => (Number.isFinite(x) ? fmtSig(x, 4) + ' Hz' : '–');

  registerMode('w5', 'labor', (root, ctx) => {
    const P0 = Store.data.parts['w5/labor'] || {};
    const state = { i: P0.i || 0, m: P0.m || 0, view: P0.view };
    let tab = P0.tab === 1 ? 1 : 0;
    let mode = MODES.some(m => m[0] === P0.mode) ? P0.mode : 'quelle';
    let v = Number.isFinite(P0.v) ? clamp(P0.v, 0, VMAX) : 100;
    let vB = Number.isFinite(P0.vB) ? clamp(P0.vB, 5, 60) : 25;
    let d = Number.isFinite(P0.d) ? clamp(P0.d, 0, 60) : 0;
    const save = () => { Store.data.parts['w5/labor'] = { i: state.i, m: state.m, view: state.view, tab, mode, v, vB, d }; Store.save(); };

    /* ---------- Aufbau ---------- */
    const tabBar = tabs([{ label: 'Wellenfronten' }, { label: 'Vorbeifahrt' }], i => { setTab(i); save(); }, tab);
    const slotA = h('div', { class: 'w5-g-steps' }), slotB = h('div', { class: 'w5-g-steps' });
    const partA = h('div', { class: 'w5-lab' }), partB = h('div', { class: 'w5-lab b' });
    const stepsWrap = h('div', { class: 'stack-s' });
    root.append(
      W5Kit.say(W5Kit.WHO.prof, 'Im Labor ist alles **exakt gerechnet**: Jeder Wellenberg startet dort, wo die Sirene gerade ist, und läuft als Kreis mit $c = 343$ m/s durch die **ruhende Luft**. Die Ohren zählen die ankommenden Wellenberge – daraus kommt die gemessene Frequenz.'),
      tabBar, h('div', { class: 'w5-labwrap' }, partA, partB),
      why('**So entsteht das Bild:** Die Sirene sendet alle $T = 1/f$ einen Wellenberg. Jeder Wellenberg ist ein Kreis um den Punkt, an dem die Sirene **beim Aussenden** war, mit Radius $c·(t − t_k)$. Fährt die Sirene mit $v$, startet der nächste Wellenberg um $v·T$ weiter vorne: vorne $λ\' = (c − v)·T$, hinten $λ\' = (c + v)·T$. Ein ruhendes Ohr zählt pro Sekunde $f\' = c/λ\'$ Wellenberge.<br>**Fährt das Ohr**, bleibt $λ$ in der Luft gleich, aber die Wellenberge kommen relativ zum Ohr mit $c ± v$ an.', 'Warum? (Wellenfronten)'),
      why('**Bonus: Überschall.** Für $v → c$ drängen sich vorne alle Wellenberge auf einen Punkt: Das ist die „Schallmauer“. Ist die Quelle schneller als der Schall, bilden die Wellenberge einen Kegel (Machscher Kegel), am Boden hört man den Überschallknall. Die Formel $f\' = f·\\frac{c}{c − v}$ gilt dann nicht mehr. Darum geht der Regler hier nur bis $300$ m/s.', 'Bonus: Überschall'),
      why('**Bonus: Wind.** Weht Wind, aber Sirene und Ohr stehen am Boden, ändert sich die Frequenz **nicht**: Gegenüber der Luft bewegen sich dann beide gleich, die Quelle weg vom Ohr und das Ohr auf die Quelle zu. Die Effekte heben sich genau auf: $f\' = f·\\frac{c + w}{c + w} = f$. Nur die Laufzeit und der Abstand der Wellenberge ändern sich.', 'Bonus: Wind'));

    /* ================= Teil A: Wellenfronten ================= */
    const stageA = h('div', { class: 'w5-stage' });
    const SA = makeCanvas(stageA, .62, 380);
    stageA.append(h('div', { class: 'w5-badge' }, 'Zeitlupe 1 : 100'));
    const modeSeg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Wer bewegt sich gegenüber der Luft?' });
    const modeBtns = MODES.map(([k, l]) => {
      const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(mode === k) }, l);
      b.addEventListener('click', () => { setMode(k); Sound.play('click'); save(); });
      modeSeg.append(b);
      return b;
    });
    const vShow = x => `${fmt(x, 1)} m/s = ${fmt(x / C, 3)}·c`;
    let vMission = null;     // Regler in der Auftragskarte (synchron)
    const setV = (x, from) => { v = x; if (from !== 'main') vSlider.set(x); if (vMission && from !== 'mission') vMission.set(x); restartA(); renderReadA(); };
    const vSlider = slider({ id: 'w5-v', label: 'Geschwindigkeit $v$ gegenüber der Luft', min: 0, max: VMAX, step: .5, value: v, show: vShow, oninput: x => setV(x, 'main') });
    vSlider.input.addEventListener('change', save);
    const zeroBtn = h('button', { class: 'btn small', type: 'button' }, 'v = 0');
    zeroBtn.addEventListener('click', () => { setV(0); save(); Sound.play('click'); });
    const dragNote = h('p', { class: 'muted', hidden: true }, 'Zieh die Sirene mit dem Finger oder der Maus. Sie kann höchstens 0,9-fache Schallgeschwindigkeit erreichen.');
    const readA = h('div', { class: 'w5-read w5-g-read' });
    partA.append(h('div', { class: 'w5-g-stage' }, stageA), readA, slotA,
      h('div', { class: 'sheet w5-ctrl w5-g-ctrl' }, h('h3', {}, 'Steuerung'),
        h('span', { class: 'pixel muted', style: { fontSize: '.8rem' } }, 'Wer bewegt sich gegenüber der Luft?'), modeSeg, vSlider, h('div', { class: 'row' }, zeroBtn), dragNote,
        h('p', { class: 'muted', html: rich('Sirene: $f = 343$ Hz, in ruhender Luft also $λ = \\frac{c}{f} = 1$ m. Ohr A steht rechts, Ohr B links.') })));

    let tA = 0, crests = [], kNext = 0;
    const srcDrag = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0, active: false };
    const flash = { A: 0, B: 0 };
    const T = 1 / F;
    const xStart = () => (v < 1 ? 0 : X0);
    const srcAt = t => (mode === 'quelle' ? { x: xStart() + v * t, y: 0 } : mode === 'beob' ? { x: 0, y: 0 } : { x: srcDrag.x, y: srcDrag.y });
    const earA = () => (mode === 'beob' ? { P0: { x: AX, y: 0 }, u: { x: -v, y: 0 } } : { P0: { x: AX, y: 0 }, u: { x: 0, y: 0 } });
    const earB = () => (mode === 'beob' ? { P0: { x: BX0, y: 0 }, u: { x: -v, y: 0 } } : { P0: { x: -AX, y: 0 }, u: { x: 0, y: 0 } });
    const earPos = (e, t) => ({ x: e.P0.x + e.u.x * t, y: e.P0.y + e.u.y * t });
    function addCrest(k, S) {
      const t0 = k * T, A = earA(), B = earB();
      crests.push({ k, t0, x: S.x, y: S.y, aA: D.arrival({ S, t0, P0: A.P0, u: A.u, c: C }), aB: D.arrival({ S, t0, P0: B.P0, u: B.u, c: C }) });
    }
    const R_MAX = 30;
    function restartA() {
      tA = 0; crests = []; flash.A = flash.B = 0;
      // eingeschwungener Zustand: Die Sirene sendet schon lange (Bahn rückwärts verlängert)
      const kMin = -Math.ceil(R_MAX / C / T);
      for (let k = kMin; k <= 0; k++) addCrest(k, mode === 'ziehen' ? { x: srcDrag.x, y: srcDrag.y } : srcAt(k * T));
      kNext = 1;
    }
    function setMode(k) {
      if (mode === k) return;
      mode = k;
      modeBtns.forEach((x, j) => x.setAttribute('aria-pressed', String(MODES[j][0] === k)));
      restartA(); renderReadA();
    }
    /** gemessene Frequenz am Ohr: Abstand der letzten beiden Ankünfte bis jetzt */
    function measure(key) {
      let last = null, prev = null;
      for (const c of crests) { const a = c[key]; if (!(a <= tA)) continue; if (last === null || a > last) { prev = last; last = a; } else if (prev === null || a > prev) prev = a; }
      return prev !== null && last !== null ? D.measured(prev, last) : NaN;
    }
    const formulaA = () => (mode === 'quelle' ? D.srcApproach(F, v) : mode === 'beob' ? D.obsApproach(F, v) : NaN);
    const formulaB = () => (mode === 'quelle' ? D.srcRecede(F, v) : mode === 'beob' ? D.obsRecede(F, v) : NaN);

    function stepA(dtReal) {
      const dt = dtReal * SLOW;
      if (mode === 'ziehen') {
        const dx = srcDrag.tx - srcDrag.x, dy = srcDrag.ty - srcDrag.y, dist = Math.hypot(dx, dy), maxS = .9 * C * dt;
        const s = dist > maxS ? maxS / dist : 1;
        const nx = srcDrag.x + dx * s, ny = srcDrag.y + dy * s;
        srcDrag.vx = dt > 0 ? (nx - srcDrag.x) / dt : 0; srcDrag.vy = dt > 0 ? (ny - srcDrag.y) / dt : 0;
        const ox = srcDrag.x, oy = srcDrag.y, t1 = tA + dt;
        while (kNext * T <= t1 + 1e-12) { const u = dt > 0 ? (kNext * T - tA) / dt : 1; addCrest(kNext, { x: ox + (nx - ox) * u, y: oy + (ny - oy) * u }); kNext++; }
        srcDrag.x = nx; srcDrag.y = ny; tA = t1;
      } else {
        tA += dt;
        while (kNext * T <= tA + 1e-12) { addCrest(kNext, srcAt(kNext * T)); kNext++; }
        const end = mode === 'quelle' ? (v >= 1 && srcAt(tA).x >= X1) : (v > 0 && earPos(earA(), tA).x <= -BX0);
        if (end) restartA();
      }
      if (crests.length > 400) crests = crests.filter(c => C * (tA - c.t0) <= R_MAX);
      for (const c of crests) {
        if (c.aA > tA - dt && c.aA <= tA) flash.A = .25;
        if (c.aB > tA - dt && c.aB <= tA) flash.B = .25;
      }
      flash.A = Math.max(0, flash.A - dtReal); flash.B = Math.max(0, flash.B - dtReal);
    }

    let K = W5Kit.colors();
    const imgs = { siren: Sprites.canvas('w5siren'), ear: Sprites.canvas('w5ear'), amb: Sprites.canvas('w5amb') };
    const viewA = () => { const W = SA.w, H = SA.h, s = W / 12.4; return { W, H, s, X: x => W / 2 + x * s, Y: y => H / 2 - y * s }; };
    function drawSprite(c, im, cx, cy, sc, flip = false) {
      if (!im) return;
      c.save(); c.translate(cx, cy); if (flip) c.scale(-1, 1);
      c.drawImage(im, -im.width * sc / 2, -im.height * sc / 2, im.width * sc, im.height * sc);
      c.restore();
    }
    function dim(c, x1, x2, y, text) {
      W5Kit.arrowCv(c, (x1 + x2) / 2, y, x1, y, K.red, 1.8);
      W5Kit.arrowCv(c, (x1 + x2) / 2, y, x2, y, K.red, 1.8);
      W5Kit.label(c, text, clamp((x1 + x2) / 2, 64, SA.w - 64), y - 9, { font: '13px "STIX Two Text", serif', color: K.red, align: 'center', bg: K.paper });
    }
    function drawA() {
      const c = SA.ctx, { W, H, s, X, Y } = viewA();
      c.clearRect(0, 0, W, H);
      c.fillStyle = K.paper; c.fillRect(0, 0, W, H);
      c.fillStyle = K.pencil; c.globalAlpha = .28;
      for (let i = 0; i < 70; i++) c.fillRect(((i * 97 + 13) % 997) / 997 * W, ((i * 61 + 29) % 991) / 991 * H, 2, 2);
      c.globalAlpha = 1;
      c.strokeStyle = K.accent; c.lineWidth = W > 520 ? 2 : 1.6;
      for (const cr of crests) {
        const r = C * (tA - cr.t0);
        if (r <= 0 || r > R_MAX) continue;
        c.globalAlpha = Math.max(.25, 1 - r / 22);
        c.beginPath(); c.arc(X(cr.x), Y(cr.y), r * s, 0, Math.PI * 2); c.stroke();
      }
      c.globalAlpha = 1;
      c.strokeStyle = K.grid; c.lineWidth = 1; c.setLineDash([4, 6]);
      c.beginPath(); c.moveTo(0, Y(0)); c.lineTo(W, Y(0)); c.stroke(); c.setLineDash([]);
      const S = mode === 'ziehen' ? srcDrag : srcAt(tA);
      const sc = W > 520 ? 3 : 2;
      drawSprite(c, imgs.siren, X(S.x), Y(S.y), sc);
      const sp = Math.hypot(srcDrag.vx, srcDrag.vy);
      if ((mode === 'quelle' && v > 0) || (mode === 'ziehen' && sp > 3)) {
        const ux = mode === 'quelle' ? 1 : srcDrag.vx / sp, uy = mode === 'quelle' ? 0 : srcDrag.vy / sp;
        W5Kit.arrowCv(c, X(S.x) + ux * 16, Y(S.y) - uy * 16, X(S.x) + ux * 44, Y(S.y) - uy * 44, K.red, 2.4);
      }
      const eA = earPos(earA(), tA), eB = earPos(earB(), tA);
      for (const [e, name, fl] of [[eA, 'A', flash.A], [eB, 'B', flash.B]]) {
        if (fl > 0) { c.strokeStyle = K.red; c.lineWidth = 3; c.globalAlpha = fl * 4; c.beginPath(); c.arc(X(e.x), Y(e.y), 16 + (1 - fl * 4) * 8, 0, Math.PI * 2); c.stroke(); c.globalAlpha = 1; }
        drawSprite(c, imgs.ear, X(e.x), Y(e.y), sc, name === 'B');
        W5Kit.label(c, 'Ohr ' + name, X(e.x), Y(e.y) + 26 + sc * 2, { font: '600 12px "Pixelify Sans", monospace', color: K.ink, align: 'center', bg: K.paper });
        if (mode === 'beob' && v > 0) W5Kit.arrowCv(c, X(e.x) - 12, Y(e.y) - 22, X(e.x) - 38, Y(e.y) - 22, K.red, 2.2);
      }
      // Wellenlängen-Pfeile zuletzt, damit nichts sie verdeckt
      if (mode === 'quelle' && v > 0) {
        const fronts = crests.map(cr => { const r = C * (tA - cr.t0); return { f: cr.x + r, b: cr.x - r, r }; }).filter(o => o.r > 0);
        const fr = fronts.map(o => o.f).filter(x => x > S.x + .2 && x < AX - .6).sort((a, b) => a - b);
        const bk = fronts.map(o => o.b).filter(x => x < S.x - .2 && x > -AX + .6).sort((a, b) => b - a);
        if (fr.length >= 2) dim(c, X(fr[0]), X(fr[1]), Y(0) - 34, `λ vorne = ${fmt(D.lambdaFront(F, v), 2)} m`);
        if (bk.length >= 2) dim(c, X(bk[1]), X(bk[0]), Y(0) - 34, `λ hinten = ${fmt(D.lambdaBack(F, v), 2)} m`);
      } else if (mode !== 'ziehen') {
        const fr = crests.map(cr => cr.x + C * (tA - cr.t0)).filter(x => x > 1.2 && x < 4.4).sort((a, b) => a - b);
        if (fr.length >= 2) dim(c, X(fr[0]), X(fr[1]), Y(0) - 34, 'λ = 1,00 m überall');
      }
      W5Kit.label(c, 'Luft ruht', W - 8, 18, { font: '12px "Patrick Hand", cursive', color: K.pencil, align: 'right' });
    }

    /* Ziehen (Maus und Touch) */
    const toWorld = e => { const r = SA.cv.getBoundingClientRect(), { W, H, s } = viewA(); return { x: clamp((e.clientX - r.left - W / 2) / s, -5.8, 5.8), y: clamp(-(e.clientY - r.top - H / 2) / s, -H / 2 / s + .3, H / 2 / s - .3) }; };
    const onDown = e => {
      if (mode !== 'ziehen') return;
      const p = toWorld(e);
      srcDrag.active = true; srcDrag.tx = p.x; srcDrag.ty = p.y;
      try { SA.cv.setPointerCapture(e.pointerId); } catch (_) { /* egal */ }
      e.preventDefault();
    };
    const onMove = e => { if (mode !== 'ziehen' || !srcDrag.active) return; const p = toWorld(e); srcDrag.tx = p.x; srcDrag.ty = p.y; e.preventDefault(); };
    const onUp = () => { srcDrag.active = false; };
    SA.cv.addEventListener('pointerdown', onDown);
    SA.cv.addEventListener('pointermove', onMove);
    SA.cv.addEventListener('pointerup', onUp);
    SA.cv.addEventListener('pointercancel', onUp);

    function renderReadA() {
      const fA = measure('aA'), fB = measure('aB'), fa = formulaA(), fb = formulaB();
      vSlider.hidden = mode === 'ziehen'; zeroBtn.hidden = mode === 'ziehen'; dragNote.hidden = mode !== 'ziehen';
      stageA.classList.toggle('dragging', mode === 'ziehen');
      const vNow = mode === 'ziehen' ? Math.hypot(srcDrag.vx, srcDrag.vy) : v;
      readA.innerHTML =
        card('Ohr A · gemessen', fq(fA), mode === 'ziehen' ? 'aus den letzten zwei Wellenbergen' : `Formel: ${fq(fa)} · ${mode === 'quelle' ? 'Quelle kommt' : 'Ohr fährt hin'}`) +
        card('Ohr B · gemessen', fq(fB), mode === 'ziehen' ? 'aus den letzten zwei Wellenbergen' : `Formel: ${fq(fb)} · ${mode === 'quelle' ? 'Quelle fährt weg' : 'Ohr fährt weg'}`) +
        card(mode === 'beob' ? 'Ohren fahren mit' : 'Sirene fährt mit', `${fmt(vNow, 1)} m/s`, `= ${fmt(vNow / C, 3)}·c, c = 343 m/s`, true) +
        card('Wellenlänge in der Luft', mode === 'quelle' ? `${fmt(D.lambdaFront(F, v), 2)} / ${fmt(D.lambdaBack(F, v), 2)} m` : mode === 'beob' ? '1,00 m' : '–', mode === 'quelle' ? 'vorne / hinten' : mode === 'beob' ? 'überall gleich, die Sirene ruht' : 'hängt von der Bewegung ab');
      if (tab === 0) ctx.setHelp({ task: 'Wellenfronten-Labor: Sirene mit f = 343 Hz in ruhender Luft (c = 343 m/s), zwei Ohren A (rechts) und B (links) messen die Frequenz.', values: { Modus: MODES.find(m => m[0] === mode)[1], v: fmt(vNow, 1) + ' m/s', 'f′ Ohr A': fq(fA), 'f′ Ohr B': fq(fB) } });
    }

    /* ================= Teil B: Vorbeifahrt ================= */
    const stageB = h('div', { class: 'w5-stage' });
    const SB = makeCanvas(stageB, .56, 300);
    const plotB = h('div', { class: 'w5-plot w5-g-plot', 'aria-label': 'Tonhöhe und Lautstärke am Ohr' });
    const readB = h('div', { class: 'w5-read w5-g-read' });
    const playB = h('button', { class: 'btn small primary', type: 'button' }, '▶ Abspielen');
    const againB = h('button', { class: 'btn small', type: 'button' }, '↺ Von vorn');
    const soundNote = h('p', { class: 'muted' });
    let vbMission = null;
    const setVB = (x, from) => { vB = x; if (from !== 'main') vbSlider.set(x); if (vbMission && from !== 'mission') vbMission.set(x); resetB(); };
    const vbShow = x => `${fmt(x, 1)} m/s = ${fmt(x * 3.6, 0)} km/h`;
    const vbSlider = slider({ id: 'w5-vb', label: 'Geschwindigkeit der Rettung', min: 5, max: 60, step: .5, value: vB, show: vbShow, oninput: x => setVB(x, 'main') });
    vbSlider.input.addEventListener('change', save);
    const dSlider = slider({ id: 'w5-d', label: 'Abstand $d$ des Ohrs zur Straße', min: 0, max: 60, step: 1, value: d, show: x => `${fmt(x, 0)} m`, oninput: x => { d = x; resetB(); } });
    dSlider.input.addEventListener('change', save);
    partB.append(h('div', { class: 'w5-g-stage' }, stageB), plotB, readB, slotB,
      h('div', { class: 'sheet w5-ctrl w5-g-ctrl' }, h('h3', {}, 'Steuerung'), h('div', { class: 'row' }, playB, againB), vbSlider, dSlider,
        h('p', { class: 'muted', html: rich('Sirene $f = 440$ Hz, $c = 343$ m/s, Echtzeit. Die Ringe zeigen den Schall alle 0,1 s (nicht jeden Wellenberg). Realistisch für die Rettung: 15 bis 40 m/s.') }), soundNote));

    let tB = T0_PASS, playingB = false;
    const histB = [];
    const fUp = () => D.srcApproach(F_PASS, vB), fDn = () => D.srcRecede(F_PASS, vB);
    const rRef = () => Math.max(d, 3);
    const LB = () => Math.max(60, 4.9 * vB + 12);
    function sampleB(tr) {
      const p = D.passAt({ f: F_PASS, v: vB, d, tr, c: C });
      if (!(p.te >= T0_PASS)) return null;
      return { tr, f: p.f, a: Math.min(1, rRef() / Math.max(.5, p.r)), te: p.te, xs: p.xs, cos: p.cos };
    }
    function resetB() { tB = T0_PASS; histB.length = 0; playingB = false; syncPlayB(); stopTone(); drawPlotB(); renderReadB(); }
    function syncPlayB() { playB.textContent = playingB ? '❚❚ Pause' : '▶ Abspielen'; }
    playB.addEventListener('click', () => {
      if (!playingB && tB >= T1_PASS) { tB = T0_PASS; histB.length = 0; }
      playingB = !playingB; syncPlayB(); Sound.play('click');
      if (playingB) startTone(); else stopTone();
    });
    againB.addEventListener('click', () => { resetB(); playingB = true; syncPlayB(); startTone(); Sound.play('click'); });

    /* Hörprobe: eigener Oszillator, nur wenn der Ton im Spiel an ist */
    let ac = null, osc = null, gain = null;
    function startTone() {
      if (!Store.data.settings.sound) return;
      try {
        if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
        if (ac.state === 'suspended') ac.resume().catch(() => {});
        stopTone();
        osc = ac.createOscillator(); gain = ac.createGain();
        osc.type = 'triangle'; osc.frequency.value = F_PASS; gain.gain.value = 0;
        osc.connect(gain).connect(ac.destination); osc.start();
      } catch (e) { osc = null; }
    }
    function stopTone() {
      if (osc) { try { gain.gain.setValueAtTime(0, ac.currentTime); osc.stop(ac.currentTime + .05); } catch (e) { /* egal */ } }
      osc = null; gain = null;
    }
    function toneUpdate(sm) {
      if (!osc || !ac) return;
      const now = ac.currentTime;
      if (sm) { osc.frequency.setTargetAtTime(sm.f, now, .01); gain.gain.setTargetAtTime(.09 * sm.a, now, .03); }
      else gain.gain.setTargetAtTime(0, now, .03);
    }
    function stepB(dt) {
      if (!playingB) return;
      tB = Math.min(T1_PASS, tB + dt);
      const sm = sampleB(tB);
      if (sm) histB.push(sm);
      toneUpdate(sm);
      if (tB >= T1_PASS) { playingB = false; syncPlayB(); stopTone(); }
    }
    function drawB() {
      const c = SB.ctx, W = SB.w, H = SB.h;
      c.clearRect(0, 0, W, H);
      c.fillStyle = K.paper; c.fillRect(0, 0, W, H);
      const L = LB(), s = (W - 20) / (2 * L), yRoad = H * .74;
      const X = x => W / 2 + x * s, Y = y => yRoad - y * s;
      c.fillStyle = K.pencil; c.globalAlpha = .35; c.fillRect(0, yRoad - 10, W, 20); c.globalAlpha = 1;
      c.strokeStyle = K.sheet; c.setLineDash([10, 8]); c.lineWidth = 2; c.beginPath(); c.moveTo(0, yRoad); c.lineTo(W, yRoad); c.stroke(); c.setLineDash([]);
      const te0 = Math.max(T0_PASS, Math.floor((tB - 1.2) * 10) / 10);
      c.strokeStyle = K.accent; c.lineWidth = W > 520 ? 1.8 : 1.4;
      for (let te = te0; te <= tB + 1e-9; te += .1) {
        const r = C * (tB - te);
        if (r <= 0) continue;
        c.globalAlpha = Math.max(.15, .8 - r / (2.2 * L));
        c.beginPath(); c.arc(X(vB * te), yRoad, r * s, 0, Math.PI * 2); c.stroke();
      }
      c.globalAlpha = 1;
      const ey = Y(d);
      const sc = W > 520 ? 3 : 2;
      if (d > 0) {
        c.strokeStyle = K.pencil; c.setLineDash([3, 4]); c.beginPath(); c.moveTo(X(0), yRoad); c.lineTo(X(0), ey); c.stroke(); c.setLineDash([]);
        W5Kit.label(c, `d = ${fmt(d, 0)} m`, X(0) + 10, (yRoad + ey) / 2 + 5, { font: '13px "STIX Two Text", serif', color: K.text, bg: K.paper });
      }
      drawSprite(c, imgs.ear, X(0), d > 0 ? ey : yRoad - 24, sc);
      const xs = vB * clamp(tB, T0_PASS, T1_PASS);
      drawSprite(c, imgs.amb, X(xs), yRoad - 3, W > 520 ? 2 : 1.5);
      W5Kit.label(c, `t = ${fmt(tB, 1)} s`, 8, 18, { font: '13px "STIX Two Text", serif', color: K.text, bg: K.paper });
      W5Kit.label(c, `Ausschnitt ± ${fmt(L, 0)} m`, W - 8, 18, { font: '13px "STIX Two Text", serif', color: K.pencil, align: 'right', bg: K.paper });
    }
    function drawPlotB() {
      const W = 320, H = 200, x0 = 40, x1 = 312;
      const fLo = fDn() - 4, fHi = fUp() + 4;
      const TX = t => x0 + (t - T0_PASS) / (T1_PASS - T0_PASS) * (x1 - x0);
      const FY = f => 96 - (f - fLo) / (fHi - fLo) * 82;
      const AY = a => 190 - a * 62;
      let pf = '', pa = '';
      for (const sm of histB) { pf += `${TX(sm.tr).toFixed(1)},${FY(sm.f).toFixed(1)} `; pa += `${TX(sm.tr).toFixed(1)},${AY(sm.a).toFixed(1)} `; }
      plotB.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Tonhöhe oben, Lautstärke unten, über der Zeit">
        <line x1="${x0}" y1="96" x2="${x1}" y2="96" class="ax"/><line x1="${x0}" y1="12" x2="${x0}" y2="96" class="ax"/>
        <line x1="${x0}" y1="${FY(F_PASS).toFixed(1)}" x2="${x1}" y2="${FY(F_PASS).toFixed(1)}" class="gridl" stroke-dasharray="4 4"/>
        <text x="4" y="${(FY(fUp()) + 4).toFixed(1)}" class="num">${fmt(fUp(), 0)}</text><text x="4" y="${(FY(F_PASS) + 4).toFixed(1)}" class="num">440</text><text x="4" y="${(FY(fDn()) + 4).toFixed(1)}" class="num">${fmt(fDn(), 0)}</text>
        <text x="${x0 + 6}" y="22" class="lab">Tonhöhe f′ in Hz</text>
        <line x1="${TX(0).toFixed(1)}" y1="12" x2="${TX(0).toFixed(1)}" y2="190" class="gridl" stroke-dasharray="3 3"/>
        <text x="${(TX(0) + 4).toFixed(1)}" y="110" class="num">vorbei (t = 0)</text>
        <polyline points="${pf}" fill="none" stroke="var(--red)" stroke-width="2.6"/>
        <line x1="${x0}" y1="190" x2="${x1}" y2="190" class="ax"/><line x1="${x0}" y1="124" x2="${x0}" y2="190" class="ax"/>
        <text x="${x0 + 6}" y="136" class="lab">Lautstärke (relativ)</text>
        <polyline points="${pa}" fill="none" stroke="var(--ink)" stroke-width="2.6"/>
        <text x="${x1 - 46}" y="186" class="num">Zeit in s</text>
      </svg>`;
    }
    function renderReadB() {
      const sm = histB.length ? histB[histB.length - 1] : null;
      readB.innerHTML =
        card('f′ am Ohr jetzt', sm ? fmt(sm.f, 1) + ' Hz' : '–', sm ? (sm.cos > .02 ? 'Rettung kommt (Schall von früher)' : sm.cos < -.02 ? 'Rettung fährt weg' : 'Schall von genau querab') : 'noch kein Schall angekommen', true) +
        card('Weit vorher · nachher', `${fmt(fUp(), 1)} · ${fmt(fDn(), 1)} Hz`, 'f·c/(c − v) · f·c/(c + v)');
      soundNote.textContent = Store.data.settings.sound ? 'Ton ist an: Beim Abspielen hörst du die Vorbeifahrt (440 Hz, verschoben).' : 'Tipp: Schalte auf der Weltkarte „Ton: an“, dann hörst du die Vorbeifahrt.';
      if (tab === 1) ctx.setHelp({ task: 'Vorbeifahrt: Rettung mit Sirene f = 440 Hz fährt mit konstanter Geschwindigkeit geradlinig vorbei, Ohr im Abstand d von der Straße, c = 343 m/s.', values: { v: `${fmt(vB, 1)} m/s`, d: `${fmt(d, 0)} m`, 'f′ jetzt': sm ? fmt(sm.f, 1) + ' Hz' : '–' } });
    }

    /* ================= Aufträge ================= */
    const fAform = () => D.srcApproach(F, v);
    const STEPS = [
      { kind: 'custom', tab: 0, label: 'Auftrag', q: 'Die Sirene ($f = 343$ Hz) fährt im Labor mit $v$ durch ruhende Luft ($c = 343$ m/s) auf Ohr A zu. Stell $v$ so ein, dass Ohr A genau die **doppelte Frequenz** misst: $f\' = 686$ Hz.',
        done: '$v = 171{,}5$ m/s $= \\frac{c}{2}$: $f\' = 343\\,\\text{Hz}·\\frac{343}{343 − 171{,}5} = 686$ Hz.', answerText: 'v = 171,5 m/s (Quelle bewegt sich)',
        make: done => {
          vMission = slider({ id: 'w5-v-m', label: 'Sirene fährt mit $v$', min: 0, max: VMAX, step: .5, value: v, show: vShow, oninput: x => { setMode('quelle'); setV(x, 'mission'); } });
          vMission.input.addEventListener('change', save);
          return W5Kit.sliderCard({ q: STEPS[0].q, label: 'Auftrag', extra: vMission,
            test: () => mode === 'quelle' && Math.abs(fAform() - 686) <= 6.86,
            answer: () => `${MODES.find(m => m[0] === mode)[1]}, v = ${fmt(v, 1)} m/s`,
            ok: () => `$v = ${fmt(v, 1)}$ m/s $≈ \\frac{c}{2}$: $f\' = 343\\,\\text{Hz}·\\frac{343}{343 − ${fmt(v, 1)}} ≈ ${fmt(fAform(), 1)}$ Hz. Vorne ist jetzt $λ\' = ${fmt(D.lambdaFront(F, v), 2)}$ m.`,
            bad: () => mode !== 'quelle' ? 'Schalte zuerst auf **Quelle bewegt sich**.' : `Bei $v = ${fmt(v, 1)}$ m/s misst Ohr A $${fmt(fAform(), 1)}$ Hz. Doppelte Frequenz heißt $\\frac{c}{c − v} = 2$.`,
            hint: 'Doppelte Frequenz heißt halber Abstand der Wellenberge: $c − v = \\frac{c}{2}$.', onDone: done });
        } },
      { kind: 'num', tab: 0, label: 'Auftrag', q: 'Die Sirene ($f = 343$ Hz) fährt mit $v = 171{,}5$ m/s (halbe Schallgeschwindigkeit, $c = 343$ m/s) durch ruhende Luft. Wie groß ist der Abstand der Wellenberge **vor** der Sirene?',
        unit: 'm', answer: .5, rel: .02,
        checks: [
          { test: x => Math.abs(x - 1.5) < .03, msg: '1,5 m ist der Abstand **hinter** der Sirene: $λ\' = \\frac{c + v}{f}$. Vorne gilt $λ\' = \\frac{c − v}{f}$.' },
          { test: x => Math.abs(x - 1) < .02, msg: '1 m ist die Wellenlänge, solange die Sirene steht. Sie fährt aber: Vorne startet jeder Wellenberg um $v·T$ näher am vorigen.' },
          { test: x => Math.abs(x - 2) < .04, msg: '2 ist das Verhältnis $f\'/f$. Gefragt ist der Abstand in Metern: $λ\' = \\frac{c − v}{f}$.' }
        ], hint: '$λ\' = \\frac{c − v}{f}$ – oder lies den roten Pfeil im Labor ab.', solution: '$λ\' = \\frac{c − v}{f} = \\frac{343 − 171{,}5}{343}\\,\\text{m} = 0{,}5\\,\\text{m}$' },
      { kind: 'num', tab: 0, label: 'Auftrag', q: 'Gleiche Situation: Die Sirene ($f = 343$ Hz) fährt mit $171{,}5$ m/s durch ruhende Luft ($c = 343$ m/s). Ohr B steht **hinter** ihr, die Sirene fährt also von B weg. Welche Frequenz misst Ohr B?',
        unit: 'Hz', answer: D.srcRecede(F, 171.5), rel: .005,
        checks: [
          { test: x => Math.abs(x - 171.5) < 1, msg: 'Das ist $f·\\frac{c − v}{c}$, die Formel für einen Beobachter, der sich entfernt. Hier bewegt sich aber die **Quelle**: $f\' = f·\\frac{c}{c + v}$.' },
          { test: x => Math.abs(x - 686) < 3, msg: '686 Hz misst Ohr A vorne. Ohr B steht hinter der Sirene.' },
          { test: x => Math.abs(x - 514.5) < 2, msg: '$f·\\frac{c + v}{c}$ wäre ein Beobachter, der sich nähert. Hier entfernt sich die Quelle.' },
          { test: x => Math.abs(x - 343) < 1, msg: '343 Hz ist der Originalton der Sirene. Sie fährt aber von B weg.' }
        ], hint: 'Hinter der Sirene ist $λ\' = \\frac{c + v}{f} = 1{,}5$ m, und $f\' = \\frac{c}{λ\'}$.', solution: '$f\' = f·\\frac{c}{c + v} = 343\\,\\text{Hz}·\\frac{343}{514{,}5} ≈ 228{,}7\\,\\text{Hz}$' },
      { kind: 'num', tab: 0, label: 'Auftrag', q: 'Jetzt ruht die Sirene ($f = 343$ Hz) in der Luft, und Ohr A fährt mit $v = 171{,}5$ m/s auf sie zu ($c = 343$ m/s). Welche Frequenz misst Ohr A? Schalte im Labor auf **Beobachter bewegt sich** – oder rechne.',
        unit: 'Hz', answer: D.obsApproach(F, 171.5), rel: .005,
        checks: [
          { test: x => Math.abs(x - 686) < 3, msg: '686 Hz gilt, wenn die **Quelle** fährt. Hier fährt das Ohr, $λ$ bleibt 1 m: $f\' = f·\\frac{c + v}{c}$.' },
          { test: x => Math.abs(x - 171.5) < 1, msg: '$f·\\frac{c − v}{c}$ wäre ein Ohr, das von der Sirene wegfährt.' },
          { test: x => Math.abs(x - 228.67) < 1, msg: 'Das wäre eine Quelle, die sich entfernt. Hier fährt das Ohr auf die ruhende Sirene zu.' }
        ], hint: 'Relativ zum Ohr kommen die Wellenberge mit $c + v$ an, ihr Abstand bleibt $λ = 1$ m.', solution: '$f\' = f·\\frac{c + v}{c} = 343\\,\\text{Hz}·\\frac{514{,}5}{343} = 514{,}5\\,\\text{Hz}$' },
      { kind: 'mcq', tab: 0, label: 'Auftrag', q: 'Bei derselben Geschwindigkeit $171{,}5$ m/s misst Ohr A 686 Hz, wenn die Sirene ($f = 343$ Hz) fährt, aber nur 514,5 Hz, wenn das Ohr fährt (Luft ruht). Woran liegt das?',
        opts: [
          { t: 'Schall läuft in der Luft: Es zählt, wer sich gegenüber der Luft bewegt.', ok: true, why: 'Genau. Fährt die Quelle, ändert sich der Abstand der Wellenberge in der Luft ($λ\' = 0{,}5$ m). Fährt das Ohr, bleibt $λ = 1$ m, nur kommen die Wellenberge relativ zum Ohr mit $c + v$ an.' },
          { t: 'Ein Ohr, das selbst fährt, misst die Frequenz einfach ungenau.', why: 'Beide Messungen sind exakt – im Labor zählen die Ohren die Wellenberge. Der Unterschied ist echte Physik.' },
          { t: 'Die Sirene ist schneller als das Ohr, obwohl beide 171,5 m/s haben.', why: 'Beide bewegen sich mit 171,5 m/s gegenüber der Luft. Der Unterschied liegt darin, **wer** sich bewegt, nicht wie schnell.' }
        ], hint: 'In welchem Bezugssystem breitet sich Schall mit $c$ aus?' },
      { kind: 'custom', tab: 1, label: 'Auftrag', q: 'Vorbeifahrt: Die Sirene der Rettung hat $f = 440$ Hz, Schall läuft mit $c = 343$ m/s. Stell die Geschwindigkeit der Rettung so ein, dass das Ohr beim Näherkommen (lange vor dem Vorbeifahren) **467 Hz** hört.',
        done: '$v = 20$ m/s $= 72$ km/h: $f\' = 440\\,\\text{Hz}·\\frac{343}{323} ≈ 467{,}2$ Hz.', answerText: 'v = 20 m/s',
        make: done => {
          vbMission = slider({ id: 'w5-vb-m', label: 'Rettung fährt mit', min: 5, max: 60, step: .5, value: vB, show: vbShow, oninput: x => setVB(x, 'mission') });
          vbMission.input.addEventListener('change', save);
          return W5Kit.sliderCard({ q: STEPS[5].q, label: 'Auftrag', extra: vbMission,
            test: () => Math.abs(fUp() - 467) <= 1,
            answer: () => `v = ${fmt(vB, 1)} m/s`,
            ok: () => `$v = ${fmt(vB, 1)}$ m/s $= ${fmt(vB * 3.6, 0)}$ km/h: $f\' = 440\\,\\text{Hz}·\\frac{343}{343 − ${fmt(vB, 1)}} ≈ ${fmt(fUp(), 1)}$ Hz. Nach dem Vorbeifahren hört man $${fmt(fDn(), 1)}$ Hz.`,
            bad: () => `Bei $v = ${fmt(vB, 1)}$ m/s hört das Ohr beim Näherkommen $${fmt(fUp(), 1)}$ Hz.`,
            hint: 'Umstellen: $v = c·(1 − \\frac{f}{f\'})$.', onDone: done });
        } },
      { kind: 'mcq', tab: 1, label: 'Auftrag', q: 'Die Rettung (Sirene $f = 440$ Hz) fährt mit konstanter Geschwindigkeit geradlinig vorbei, das Ohr steht direkt an der Straße ($d = 0$ m). Was zeigen die beiden Kurven **vor** dem Vorbeifahren? Stell $d = 0$ ein und spiel die Fahrt ab.',
        opts: [
          { t: 'Die Lautstärke steigt, die Tonhöhe bleibt gleich hoch über 440 Hz.', ok: true, why: 'Genau: lauter ist nicht höher. Die Tonhöhe $f\' = f·\\frac{c}{c − v}$ hängt nur von $v$ ab, die Lautstärke vom Abstand.' },
          { t: 'Beides steigt an: Je lauter der Ton ist, desto höher ist er.', why: 'Das ist die typische Verwechslung. Die Tonhöhe bleibt konstant, bis die Rettung vorbei ist; nur die Lautstärke wächst.' },
          { t: 'Die Tonhöhe steigt an, die Lautstärke bleibt dabei gleich.', why: 'Umgekehrt: Die Lautstärke wächst mit der Nähe, die Tonhöhe bleibt bei konstantem $v$ gleich.' }
        ], hint: 'Schau dir beide Kurven links vom Vorbeifahrpunkt an.' },
      { kind: 'mcq', tab: 1, label: 'Auftrag', q: 'Jetzt steht das Ohr $d = 30$ m neben der Straße, und die Rettung (440 Hz) fährt wieder mit konstanter Geschwindigkeit vorbei. Wie unterscheidet sich der Tonverlauf vom Fall $d = 0$?',
        opts: [
          { t: 'Der Ton fällt nicht schlagartig, sondern rasch und stetig ums Vorbeifahren.', ok: true, why: 'Es zählt nur die Geschwindigkeitskomponente zum Ohr hin, $v·\\cos θ$. Mit seitlichem Abstand ändert sie sich stetig. Weit vorher und weit nachher ist der Ton fast wie bei $d = 0$.' },
          { t: 'Der Ton bleibt bei 440 Hz, weil die Rettung nicht auf das Ohr zufährt.', why: 'Weit weg fährt die Rettung fast genau auf das Ohr zu ($\\cos θ ≈ 1$), dann hört man fast $f·\\frac{c}{c − v}$. Genau 440 Hz hat nur der Schall, der genau querab ausgesendet wurde.' },
          { t: 'Der Ton springt genauso plötzlich wie bei $d = 0$, er ist nur leiser.', why: 'Mit seitlichem Abstand dreht sich die Richtung zum Ohr allmählich. Darum fällt der Ton stetig, nicht in einem Sprung.' }
        ], hint: 'Wie ändert sich die Richtung von der Rettung zum Ohr, während sie vorbeifährt?' }
    ];
    W5Data.labor = STEPS;

    stepsWrap.append(h('h3', { class: 'ink' }, 'Aufträge'));
    if (ctx.done()) stepsWrap.append(h('p', { class: 'muted' }, 'Alle Aufträge hast du schon geschafft. Hier kannst du sie wiederholen.'));
    const showTab = k => { const t = STEPS[k] ? STEPS[k].tab : tab; if (t !== tab) { setTab(t); tabBar.select(t); save(); } };
    const st = W5Kit.sequence({ label: 'Auftrag', steps: STEPS, state, save,
      onLive: (S, k) => { if (k === state.i && k > 0 && S.tab !== tab) showTab(k); },
      onShow: showTab,
      onComplete: () => {
        ctx.finish(starsFrom(state.m, 1, 3), `Labor geschafft! ${state.m ? state.m + ' Fehlversuch(e).' : 'Alles auf Anhieb.'} Die vier Schallformeln stehen jetzt im Formelheft.`);
        Progress.clearPart('w5', 'labor');
      } });
    stepsWrap.append(st.el);

    /* ---------- Umschalten ---------- */
    function setTab(i) {
      tab = i;
      partA.hidden = i !== 0; partB.hidden = i !== 1;
      (i === 0 ? slotA : slotB).append(stepsWrap);
      if (i === 1) { drawPlotB(); renderReadB(); } else { playingB = false; syncPlayB(); stopTone(); renderReadA(); }
    }

    /* ---------- Schleife ---------- */
    let acc = 1;
    const stopLoop = loop(dt => {
      if (tab === 0) { stepA(dt); drawA(); } else { stepB(dt); drawB(); }
      acc += dt;
      if (acc >= .2) { acc = 0; if (tab === 0) renderReadA(); else { renderReadB(); if (playingB) drawPlotB(); } }
    });
    const mo = new MutationObserver(() => { K = W5Kit.colors(); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    restartA();
    setTab(tab);
    renderReadA(); renderReadB(); drawPlotB();
    return () => {
      stopLoop(); SA.dispose(); SB.dispose(); mo.disconnect(); stopTone();
      SA.cv.removeEventListener('pointerdown', onDown); SA.cv.removeEventListener('pointermove', onMove);
      SA.cv.removeEventListener('pointerup', onUp); SA.cv.removeEventListener('pointercancel', onUp);
      if (ac) { try { ac.close(); } catch (e) { /* egal */ } ac = null; }
    };
  });
})();
