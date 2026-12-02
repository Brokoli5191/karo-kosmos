'use strict';
/* =====================================================================
   Welt 4 · Modus 3: Garagen-Paradoxon (Standardbeispiel)
   Garage 4 m, Auto 5 m, v = 0,8 c. Animation mit Umschalter Garagen- /
   Autosystem, Tore mit Uhren, E1/E2 mit Zeitstempeln. Erst urteilen,
   dann löst das Spiel per Gleichzeitigkeit auf. Zum Schluss: v_min.
   ===================================================================== */
(() => {
  const LG = 4, LC = 5, B0 = .8;
  const ns = s => s * 1e9;
  const nsTxt = (x, d = 1) => fmt(ns(x), d) + ' ns';

  const STEPS = [
    { id: 'len', title: 'Lagebesprechung' },
    { id: 'verdict', title: 'Dein Urteil' },
    { id: 'gframe', title: 'Auflösung im Garagensystem' },
    { id: 'cframe', title: 'Auflösung im Autosystem' },
    { id: 'why', title: 'Warum darf die Reihenfolge kippen?' },
    { id: 'judge', title: 'Urteil, zweiter Versuch' },
    { id: 'vmin', title: 'Mindestgeschwindigkeit' }
  ];
  const VERDICTS = {
    ja: 'Ja, es passt hinein.',
    nein: 'Nein, es passt nicht hinein.',
    system: 'Kommt auf das System an.'
  };

  registerMode('w4', 'garage', (root, ctx) => {
    const sv = Store.data.parts['w4/garage'] || {};
    let step = !ctx.done() && Number.isInteger(sv.step) ? Math.min(sv.step, STEPS.length) : 0;
    let mistakes = !ctx.done() && Number.isInteger(sv.m) ? sv.m : 0;
    let verdict = sv.verdict || null;
    let sub = !ctx.done() && Number.isInteger(sv.sub) ? sv.sub : 0;
    let mode = ctx.done() ? 1 : 0;          // 0 = Fall lösen, 1 = freies Spiel
    let beta = B0, view = 'garage';
    let p = 0, playing = !reduceMotion(), flash = { E1: 0, E2: 0 }, lastT = null;
    if (ctx.done()) step = STEPS.length;

    const G = () => KKLink.garage({ Lg: LG, Lc: LC, beta });
    let g = G();

    /* ---------- Aufbau ---------- */
    const tabBar = tabs([{ label: 'Fall lösen', done: ctx.done() }, { label: 'Freies Spiel' }], i => { mode = i; setupMode(); }, mode);
    const stageWrap = h('div', { class: 'garage-wrap' });
    const missionBox = h('div', { class: 'sheet lined mission stack-s' });
    const valBox = h('div', { class: 'sheet stack-s' });

    const viewSeg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Bezugssystem' });
    const viewBtns = {};
    [['garage', 'Garagensystem'], ['car', 'Autosystem']].forEach(([k, l]) => {
      const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(view === k) }, l);
      b.addEventListener('click', () => setView(k));
      viewBtns[k] = b;
      viewSeg.append(b);
    });
    const vSlider = slider({ id: 'gar-v', label: 'Geschwindigkeit $v$', min: .3, max: .95, step: .01, value: beta, show: b => `${fmt(b, 2)} c`, oninput: b => { beta = b; g = G(); p = 0; flash = { E1: 0, E2: 0 }; renderValues(); } });
    const timeSlider = h('input', { type: 'range', min: 0, max: 1000, step: 1, value: 0, 'aria-label': 'Zeit' });
    timeSlider.addEventListener('input', () => { playing = false; p = +timeSlider.value / 1000; playBtn.textContent = '▶ Abspielen'; });
    const playBtn = h('button', { class: 'btn small primary', type: 'button' }, playing ? '❚❚ Pause' : '▶ Abspielen');
    playBtn.addEventListener('click', () => {
      if (!playing && p >= 1) p = 0;
      playing = !playing;
      playBtn.textContent = playing ? '❚❚ Pause' : '▶ Abspielen';
      Sound.play('click');
    });
    const againBtn = h('button', { class: 'btn small', type: 'button' }, '↺ Von vorn');
    againBtn.addEventListener('click', () => { p = 0; playing = true; playBtn.textContent = '❚❚ Pause'; flash = { E1: 0, E2: 0 }; Sound.play('click'); });
    const lockNote = h('p', { class: 'muted', html: rich('Der Regler ist bis zur Aufgabe $v_{min}$ auf $0{,}8\\,c$ fest – im freien Spiel ist er frei.') });
    const controls = h('div', { class: 'sheet stack-s' },
      h('h3', {}, 'Steuerung'), viewSeg,
      h('div', { class: 'row' }, playBtn, againBtn),
      h('label', { class: 'pixel muted', style: { fontSize: '.8rem' } }, 'Zeit (ziehen zum Spulen)'), timeSlider,
      vSlider, lockNote);

    root.append(
      h('div', { class: 'row' }, h('span', { class: 'std-badge' }, 'Standardbeispiel'), h('span', { class: 'muted' }, 'Kein Buchfoto im Projekt – Zahlen nach dem Standard-Garagenparadoxon.')),
      profSays('Eine Garage mit **4 m** Eigenlänge, Tor vorne (Einfahrt) und hinten (Ausfahrt). Ein Auto mit **5 m** Eigenlänge rast mit $v = 0{,}8\\,c$ hinein. **E1:** Das Heck passiert die Einfahrt – die Einfahrt schließt. **E2:** Die Front erreicht die Ausfahrt – die Ausfahrt öffnet. Passt das Auto hinein?', { scale: 2 }),
      tabBar, missionBox, stageWrap, controls, valBox,
      why('**Ereignis = Ort + Zeit.** E1 passiert an der Einfahrt, E2 an der Ausfahrt – 4 m auseinander. Die Tor-Uhren sind **im Garagensystem** synchronisiert. Für den Fahrer sind sie es nicht: Die Ausfahrt-Uhr geht für ihn um $\\frac{v·L_0}{c^2} = \\frac{0{,}8·4\\,\\text{m}}{c} ≈ 10{,}7$ ns vor („hintere Uhr geht vor“, Welt 3). Was eine Uhr **bei** einem Ereignis anzeigt, ist dagegen in beiden Systemen dasselbe – das ist ein Messwert.', 'Warum zeigen die Tor-Uhren so komische Zeiten?'),
      why('**Der Kern:** „Beide Tore sind gleichzeitig zu“ verknüpft zwei Ereignisse an verschiedenen Orten über das Wort **gleichzeitig**. Gleichzeitigkeit ist relativ (Welt 3). Darum ist „passt hinein“ eine Aussage, die nur im Garagensystem gilt. Messbar und in beiden Systemen gleich: Kein Tor trifft das Auto, das Auto fährt durch.', 'Fazit'));

    /* ---------- Canvas ---------- */
    const S = makeCanvas(stageWrap, .86, 380);
    let cols = {};
    const readCols = () => { cols = { text: cssVar('--text'), ink: cssVar('--ink'), red: cssVar('--red'), pencil: cssVar('--pencil'), sheet: cssVar('--sheet'), paper: cssVar('--paper'), grid: cssVar('--grid'), ok: cssVar('--ok'), beam: cssVar('--beam'), water: cssVar('--water'), note: cssVar('--note') }; };
    readCols();

    /** Zeitfenster und Lage aller Teile im aktuellen System (x in m, t in s) */
    function scene() {
      const v = g.v, pad = 1.2;
      if (view === 'garage') {
        const t0 = -pad / v, t1 = (LG + g.carLen + pad) / v;
        const t = t0 + (t1 - t0) * p;
        return {
          t0, t1, t, xMin: -(g.carLen + pad), xMax: LG + g.carLen + pad,
          ent: 0, ex: LG, front: v * t, rear: v * t - g.carLen, carLen: g.carLen, garLen: LG,
          tE1: g.garageFrame.E1.t, tE2: g.garageFrame.E2.t,
          clockEnt: t, clockEx: t
        };
      }
      const t0 = -pad / v, t1 = (g.garLen + LC + pad) / v;
      const t = t0 + (t1 - t0) * p;
      const ent = LC - v * t;
      return {
        t0, t1, t, xMin: -pad - g.garLen, xMax: LC + pad + g.garLen,
        ent, ex: ent + g.garLen, front: LC, rear: 0, carLen: LC, garLen: g.garLen,
        tE1: g.carFrame.E1.t, tE2: g.carFrame.E2.t,
        clockEnt: g.garageClockAtCarTime(0, t), clockEx: g.garageClockAtCarTime(LG, t)
      };
    }
    const revealLen = () => mode === 1 || step > 0;

    function drawClock(cx, cy, reading, col, label) {
      const c = S.ctx;
      c.fillStyle = cols.sheet; c.strokeStyle = col; c.lineWidth = 2;
      c.beginPath(); c.arc(cx, cy, 11, 0, Math.PI * 2); c.fill(); c.stroke();
      const a = -Math.PI / 2 + (ns(reading) / 40) * Math.PI * 2;
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + 8 * Math.cos(a), cy + 8 * Math.sin(a)); c.stroke();
      c.font = '600 11px "Pixelify Sans", monospace'; c.fillStyle = col; c.textAlign = 'center';
      c.fillText(nsTxt(reading), cx, cy - 15);
      if (label) { c.font = '11px "Patrick Hand", cursive'; c.fillStyle = cols.pencil; c.fillText(label, cx, cy - 28); }
      c.textAlign = 'left';
    }

    function draw(dt) {
      const W = S.w, H = S.h, c = S.ctx;
      const sc = scene();
      if (playing) {
        p += dt / 10;
        if (p >= 1) { p = 1; playing = false; playBtn.textContent = '▶ Abspielen'; }
        timeSlider.value = Math.round(p * 1000);
      }
      // Ereignisse beim Überqueren aufblitzen lassen
      if (lastT !== null) for (const k of ['E1', 'E2']) {
        const te = sc['t' + k];
        if ((lastT < te && sc.t >= te)) flash[k] = .9;
      }
      lastT = sc.t;
      flash.E1 = Math.max(0, flash.E1 - dt); flash.E2 = Math.max(0, flash.E2 - dt);

      c.clearRect(0, 0, W, H);
      c.fillStyle = cols.paper; c.fillRect(0, 0, W, H);
      const scale = (W - 36) / 12.6;            // gleicher Maßstab in beiden Systemen
      const mid = (sc.xMin + sc.xMax) / 2;
      const X = x => W / 2 + (x - mid) * scale;
      // Feste Blöcke von oben: Kopf, Tor-Uhren, Garage; unten Protokoll und Zeitleiste
      const gh = Math.round(Math.max(40, Math.min(84, scale * 1.4)));
      const top = 124, road = top + gh;

      // Kopf
      c.font = '600 13px "Pixelify Sans", monospace';
      c.fillStyle = view === 'garage' ? cols.ink : cols.red;
      c.fillText(view === 'garage' ? 'Garagensystem: Garage ruht, Auto fährt' : 'Autosystem: Auto ruht, Garage kommt', 12, 20);
      c.font = '13px "STIX Two Text", serif'; c.fillStyle = cols.text;
      c.fillText(`${view === 'garage' ? 't' : 't′'} = ${nsTxt(sc.t)}   ·   v = ${fmt(beta, 2)} c   ·   γ = ${fmt(g.gamma, 3)}`, 12, 38);

      // Straße
      c.strokeStyle = cols.text; c.lineWidth = 3;
      c.beginPath(); c.moveTo(8, road); c.lineTo(W - 8, road); c.stroke();

      // Garage
      const xe = X(sc.ent), xx = X(sc.ex);
      c.fillStyle = 'rgba(90,140,210,.10)'; c.fillRect(xe, top, xx - xe, gh);
      c.strokeStyle = cols.pencil; c.lineWidth = 3;
      c.beginPath(); c.moveTo(xe - 4, top); c.lineTo(xx + 4, top); c.stroke();
      c.beginPath(); c.moveTo(xe - 8, top + 2); c.lineTo((xe + xx) / 2, top - 14); c.lineTo(xx + 8, top + 2); c.stroke();
      const entClosed = sc.t >= sc.tE1, exOpen = sc.t >= sc.tE2;
      const gate = (x, closed, fl) => {
        c.lineCap = 'round';
        if (closed) { c.strokeStyle = cols.red; c.lineWidth = 6; c.beginPath(); c.moveTo(x, top + 2); c.lineTo(x, road - 2); c.stroke(); }
        else { c.strokeStyle = cols.ok; c.lineWidth = 6; c.beginPath(); c.moveTo(x, top + 2); c.lineTo(x, top + 12); c.stroke(); c.setLineDash([3, 5]); c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, top + 14); c.lineTo(x, road - 2); c.stroke(); c.setLineDash([]); }
        if (fl > 0) { c.globalAlpha = Math.min(1, fl); c.strokeStyle = cols.beam; c.lineWidth = 3; c.beginPath(); c.arc(x, (top + road) / 2, 16 + (1 - fl) * 20, 0, Math.PI * 2); c.stroke(); c.globalAlpha = 1; }
        c.lineCap = 'butt';
      };
      gate(xe, entClosed, flash.E1);
      gate(xx, !exOpen, flash.E2);
      c.font = '11px "Patrick Hand", cursive'; c.fillStyle = cols.pencil; c.textAlign = 'center';
      c.fillText('Einfahrt', xe, road + 14); c.fillText('Ausfahrt', xx, road + 14);
      c.textAlign = 'left';

      // Auto
      const xr = X(sc.rear), xf = X(sc.front), ch = Math.min(30, gh * .45), cy = road - ch - 7;
      c.fillStyle = cols.sheet; c.strokeStyle = cols.ink; c.lineWidth = 2.5;
      c.beginPath(); if (c.roundRect) c.roundRect(xr, cy, xf - xr, ch, 7); else c.rect(xr, cy, xf - xr, ch); c.fill(); c.stroke();
      c.fillStyle = cols.water;
      const wl = xr + (xf - xr) * .52, ww = (xf - xr) * .3;
      c.fillRect(wl, cy + 4, ww, ch * .38);
      c.fillStyle = cols.text;
      [xr + (xf - xr) * .2, xr + (xf - xr) * .8].forEach(wx => { c.beginPath(); c.arc(wx, road - 6, 6, 0, Math.PI * 2); c.fill(); });
      c.fillStyle = cols.red; c.fillRect(xr - 2, cy + 6, 4, 7);           // Rücklicht
      c.fillStyle = cols.beam; c.fillRect(xf - 2, cy + 6, 4, 7);          // Scheinwerfer
      // Bewegungspfeil
      c.strokeStyle = cols.red; c.fillStyle = cols.red; c.lineWidth = 2;
      const arrow = (x1, x2, y) => { c.beginPath(); c.moveTo(x1, y); c.lineTo(x2, y); c.stroke(); const d = Math.sign(x2 - x1); c.beginPath(); c.moveTo(x2, y); c.lineTo(x2 - d * 7, y - 4); c.lineTo(x2 - d * 7, y + 4); c.closePath(); c.fill(); c.font = 'italic 14px "STIX Two Text", serif'; c.fillText('v', (x1 + x2) / 2 - 3, y - 6); };
      if (view === 'garage') arrow(xf + 6, xf + 34, cy + ch / 2);
      else arrow(xe - 6, xe - 34, top - 22);

      // Längen
      c.font = '12px "Patrick Hand", cursive';
      const lenTxt = (v, own) => revealLen() ? `${fmt(v, 2)} m${own ? ' (Eigenlänge)' : ''}` : (own ? `${fmt(v, 2)} m (Eigenlänge)` : '? m');
      c.fillStyle = cols.ink; c.textAlign = 'center';
      c.fillText('Auto: ' + lenTxt(sc.carLen, view === 'car'), (xr + xf) / 2, road + 30);
      c.fillStyle = cols.pencil;
      c.fillText('Garage: ' + lenTxt(sc.garLen, view === 'garage'), Math.max(70, Math.min(W - 70, (xe + xx) / 2)), top - 22);
      c.textAlign = 'left';

      // Tor-Uhren
      drawClock(xe, top - 52, sc.clockEnt, cols.text, '');
      drawClock(xx, top - 52, sc.clockEx, cols.text, '');
      c.font = '11px "Patrick Hand", cursive'; c.fillStyle = cols.pencil;
      if (xe > 70) c.fillText('Tor-Uhren', 12, top - 48);

      // Zeitleiste
      const ty = H - 44, tx0 = 16, tx1 = W - 16;
      const TX = t => tx0 + (t - sc.t0) / (sc.t1 - sc.t0) * (tx1 - tx0);
      const a = Math.min(sc.tE1, sc.tE2), b = Math.max(sc.tE1, sc.tE2);
      if (Math.abs(sc.tE2 - sc.tE1) > 1e-13) {
        c.fillStyle = sc.tE1 < sc.tE2 ? 'rgba(207,36,48,.18)' : 'rgba(29,122,74,.16)';
        c.fillRect(TX(a), ty - 9, TX(b) - TX(a), 18);
        c.font = '11px "Patrick Hand", cursive'; c.fillStyle = sc.tE1 < sc.tE2 ? cols.red : cols.ok; c.textAlign = 'center';
        c.fillText(sc.tE1 < sc.tE2 ? 'beide zu' : 'beide offen', (TX(a) + TX(b)) / 2, ty + 22);
        c.textAlign = 'left';
      }
      c.strokeStyle = cols.pencil; c.lineWidth = 2;
      c.beginPath(); c.moveTo(tx0, ty); c.lineTo(tx1, ty); c.stroke();
      c.font = '600 11px "Pixelify Sans", monospace';
      [['E1', sc.tE1, -1], ['E2', sc.tE2, 1]].forEach(([k, te, side]) => {
        const xm = TX(te);
        c.strokeStyle = k === 'E1' ? cols.red : cols.ok; c.lineWidth = 2.5;
        c.beginPath(); c.moveTo(xm, ty - 10); c.lineTo(xm, ty + 10); c.stroke();
        c.fillStyle = c.strokeStyle; c.textAlign = 'center';
        c.fillText(k, xm, ty - 14 - (Math.abs(sc.tE2 - sc.tE1) / (sc.t1 - sc.t0) < .08 && side > 0 ? 11 : 0));
        c.textAlign = 'left';
      });
      c.fillStyle = cols.text; c.beginPath(); c.moveTo(TX(sc.t), ty - 4); c.lineTo(TX(sc.t) - 6, ty - 14); c.lineTo(TX(sc.t) + 6, ty - 14); c.closePath(); c.fill();
      c.font = '11px "Patrick Hand", cursive'; c.fillStyle = cols.pencil;
      c.fillText(view === 'garage' ? 'Garagenzeit t' : 'Autozeit t′', tx0, H - 6);

      // Ereignis-Protokoll (Zeitstempel)
      const log = [['E1', 'Einfahrt zu', sc.tE1, g.garageFrame.E1.t], ['E2', 'Ausfahrt auf', sc.tE2, g.garageFrame.E2.t]].filter(e => sc.t >= e[2] - 1e-15).sort((u, w) => u[2] - w[2]);
      c.font = '12px "STIX Two Text", serif';
      log.forEach((e, i) => {
        c.fillStyle = e[0] === 'E1' ? cols.red : cols.ok;
        c.fillText(`${e[0]} ${e[1]}: ${view === 'garage' ? 't' : 't′'} = ${nsTxt(e[2])} · Tor-Uhr ${nsTxt(e[3])}`, 12, road + 50 + i * 16);
      });
    }

    /* ---------- Werte ---------- */
    function renderValues() {
      const rows = [
        ['$γ$', fmt(g.gamma, 3)],
        ['Auto im Garagensystem $\\frac{L_{Auto}}{γ}$', fmt(g.carLen, 2) + ' m'],
        ['Garage im Autosystem $\\frac{L_{Garage}}{γ}$', fmt(g.garLen, 2) + ' m'],
        ['Garagensystem: E1 / E2', `${nsTxt(g.garageFrame.E1.t)} / ${nsTxt(g.garageFrame.E2.t)}`],
        ['Autosystem: E1 / E2', `${nsTxt(g.carFrame.E1.t)} / ${nsTxt(g.carFrame.E2.t)}`],
        ['$Δt$ (Garage) $= t_{E2} − t_{E1}$', nsTxt(g.dt, 2)],
        ['$Δt′$ (Auto) $= t′_{E2} − t′_{E1}$', nsTxt(g.dtCar, 2)],
        ['$Δx$ / $c·Δt$ (Garagensystem)', `${fmt(g.dx, 2)} m / ${fmt(g.cdt, 2)} m`],
        ['Reihenfolge kann kippen?', g.spacelike ? 'ja: Δx > c·Δt' : 'nein: Δx ≤ c·Δt'],
        ['$v_{min}$ fürs Garagensystem', fmt(g.betaMin, 3) + ' c']
      ];
      ctx.setHelp({ values: {
        System: view === 'garage' ? 'Garagensystem' : 'Autosystem', 'v/c': fmt(beta, 2), γ: fmt(g.gamma, 3),
        'Auto (Garagensystem)': fmt(g.carLen, 2) + ' m', 'Garage (Autosystem)': fmt(g.garLen, 2) + ' m',
        'E1, E2 Garagensystem': `${nsTxt(g.garageFrame.E1.t)}, ${nsTxt(g.garageFrame.E2.t)}`,
        'E1, E2 Autosystem': `${nsTxt(g.carFrame.E1.t)}, ${nsTxt(g.carFrame.E2.t)}`
      } });
      if (mode === 0 && step < STEPS.length) { valBox.hidden = true; return; }
      valBox.hidden = false;
      valBox.innerHTML = `<h3>Werte</h3><div class="tbl-wrap"><table class="vals"><tbody>${rows.map(([k, v]) => `<tr><td>${rich(k)}</td><td class="v">${v}</td></tr>`).join('')}</tbody></table></div>`;
    }

    function setView(k) {
      view = k; p = 0; lastT = null; flash = { E1: 0, E2: 0 };
      playing = !reduceMotion(); playBtn.textContent = playing ? '❚❚ Pause' : '▶ Abspielen';
      Object.entries(viewBtns).forEach(([kk, b]) => b.setAttribute('aria-pressed', String(kk === k)));
      Sound.play('click');
      renderValues();
    }
    function lockSlider(locked) {
      vSlider.input.disabled = locked;
      lockNote.hidden = !locked;
      if (locked && beta !== B0) { beta = B0; vSlider.set(B0); g = G(); }
    }

    /* ---------- Missionen ---------- */
    function persist() {
      Store.data.parts['w4/garage'] = { step, sub, m: mistakes, verdict };
      Store.save();
    }
    function advance(m = 0) {
      mistakes += m; step++; sub = 0; persist();
      renderMission(); renderValues();
      missionBox.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
    }
    function head(i) {
      return h('div', { class: 'row' }, h('span', { class: 'pixel red' }, `Schritt ${i + 1}/${STEPS.length}`), h('h3', {}, STEPS[i].title),
        h('span', { class: 'muted' }, mistakes ? `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'}` : ''));
    }
    function renderMission() {
      missionBox.innerHTML = '';
      if (mode === 1) {
        lockSlider(false);
        missionBox.append(h('h3', {}, 'Freies Spiel'), h('p', { html: rich('Stell $v$ ein, schalte zwischen den Systemen um und spul mit dem Zeitregler. Achte auf die rote Zone „beide zu“ im Garagensystem – und wie sie unter $v_{min} = 0{,}6\\,c$ verschwindet.') }));
        ctx.setHelp({ task: 'Garagen-Paradoxon, freies Spiel: v einstellen, Garagen- und Autosystem vergleichen, E1/E2 beobachten.', answer: '', feedback: '' });
        return;
      }
      lockSlider(step < 6);
      if (step >= STEPS.length) {
        missionBox.append(h('h3', {}, 'Fall gelöst!'), h('p', { html: rich('Beide haben recht. „Beide Tore gleichzeitig zu“ ist eine Aussage **nur im Garagensystem**. Im freien Spiel kannst du weiter experimentieren.') }));
        ctx.setHelp({ task: 'Garagen-Paradoxon: alle Schritte geschafft.', answer: '', feedback: '' });
        return;
      }
      const S0 = STEPS[step];
      missionBox.append(head(step));
      const slot = h('div', { class: 'stack-s' });
      missionBox.append(slot);
      const id = S0.id;
      if (id === 'len') {
        const qs = [
          { q: '**Garagensystem:** Wie lang ist das fahrende Auto für die Garage?', unit: 'm', answer: 3, tol: .02,
            checks: [{ test: v => Math.abs(v - 5) < .02, msg: 'Das ist die Eigenlänge des Autos. In der Garage fährt es mit $0{,}8\\,c$ – es ist kontrahiert.' }, { test: v => Math.abs(v - 25 / 3) < .05, msg: 'Mal $γ$ ist die falsche Richtung. Bewegte Längen sind kürzer.' }],
            hint: '$γ = \\frac{5}{3}$, also $L = \\frac{5\\,\\text{m}}{γ}$.', solution: '$L = 5\\,\\text{m}·\\frac{3}{5} = 3$ m.' },
          { q: '**Autosystem:** Wie lang ist die heranrasende Garage für den Fahrer?', unit: 'm', answer: 2.4, tol: .02,
            checks: [{ test: v => Math.abs(v - 4) < .02, msg: 'Das ist die Eigenlänge der Garage. Für den Fahrer bewegt sie sich – sie ist kontrahiert.' }, { test: v => Math.abs(v - 20 / 3) < .05, msg: 'Mal $γ$ ist die falsche Richtung.' }],
            hint: '$L = \\frac{4\\,\\text{m}}{γ}$.', solution: '$L = 4\\,\\text{m}·\\frac{3}{5} = 2{,}4$ m.' }
        ];
        const Q = qs[sub];
        ctx.setHelp({ task: 'Garagen-Paradoxon, Lagebesprechung: ' + plain(Q.q), answer: '', feedback: '' });
        slot.append(numq(Object.assign({}, Q, { label: sub ? 'Teil b' : 'Teil a', onDone: (f, m) => {
          mistakes += m;
          if (sub === 0) { sub = 1; persist(); setTimeout(renderMission, 700); }
          else advance(0);
        } })));
      }
      if (id === 'verdict') {
        ctx.setHelp({ task: 'Garagen-Paradoxon: Im Garagensystem ist das Auto 3 m lang (passt in 4 m), im Autosystem ist die Garage 2,4 m lang (passt nie). Mein Urteil: Passt das Auto hinein?', answer: '', feedback: '' });
        slot.append(h('p', { html: rich('Garage: „Auto 3 m, ich bin 4 m – **passt**.“ Fahrer: „Garage 2,4 m, ich bin 5 m – **passt nie**.“ Bevor das Spiel auflöst: Was ist dein Urteil? (Hier gibt es noch keine Punkte – du vergleichst später.)') }));
        const opts = h('div', { class: 'opts' });
        Object.entries(VERDICTS).forEach(([k, t], i) => {
          const b = h('button', { class: 'opt', type: 'button' }, h('span', { class: 'key', 'aria-hidden': 'true' }, 'ABC'[i]), h('span', {}, t));
          b.addEventListener('click', () => { verdict = k; Sound.play('stamp'); persist(); ctx.setHelp({ answer: t }); advance(0); });
          opts.append(b);
        });
        slot.append(opts);
      }
      if (id === 'gframe') {
        slot.append(h('p', { html: rich('Spiel die Animation im **Garagensystem** ab (Umschalter unter dem Bild). Das Protokoll unter der Straße notiert für E1 und E2 die Garagenzeit $t$. Lies ab.') }));
        ctx.setHelp({ task: 'Garagen-Paradoxon, Garagensystem: Wie lange sind beide Tore gleichzeitig zu (Zeit von E1 bis E2)?', answer: '', feedback: '' });
        slot.append(numq({ q: 'Wie lange sind im Garagensystem **beide Tore gleichzeitig zu** (von E1 bis E2)?', label: 'Ablesen und rechnen', unit: 'ns', answer: ns(g.dt), tol: .12,
          checks: [{ test: v => Math.abs(v - 12.5) < .1 || Math.abs(v - 16.7) < .1, msg: 'Das ist ein einzelner Zeitstempel. Gefragt ist der **Abstand** von E1 bis E2.' }, { test: v => Math.abs(v - 10.8) < .15, msg: 'Das ist der Vorsprung von E2 im **Autosystem**. Hier zählt das Garagensystem.' }],
          hint: '$t_{E2} − t_{E1} = 16{,}7\\,\\text{ns} − 12{,}5\\,\\text{ns}$.', solution: '$Δt = \\frac{4\\,\\text{m} − 3\\,\\text{m}}{0{,}8·3·10^8\\,\\text{m/s}} ≈ 4{,}2$ ns. In dieser Zeit sind beide Tore zu – mit dem Auto drin.',
          onDone: (f, m) => advance(m) }));
      }
      if (id === 'cframe') {
        slot.append(h('p', { html: rich('Schalte unter dem Bild auf **Autosystem** und spiel die Animation ab. Jetzt zählt die Autozeit $t′$.') }));
        const second = () => {
          slot.innerHTML = '';
          ctx.setHelp({ task: 'Garagen-Paradoxon, Autosystem: Gegenprobe – um wie viel kommt E2 vor E1? (5 m − 2,4 m)/(0,8c)', answer: '', feedback: '' });
          slot.append(numq({ q: '**Gegenprobe:** Im Autosystem fehlen der Garage $5\\,\\text{m} − 2{,}4\\,\\text{m}$. Um wie viel kommt E2 vor E1, $\\frac{5\\,\\text{m} − 2{,}4\\,\\text{m}}{0{,}8\\,c}$?', label: 'Gegenprobe', unit: 'ns', answer: 2.6 / (.8 * 3e8) * 1e9, tol: .15,
            checks: [{ test: v => Math.abs(v - 4.17) < .1, msg: 'Das ist die Zeit im Garagensystem.' }, { test: v => Math.abs(v - 1.08e-8) < 1e-9, msg: 'In ns angeben: mal $10^9$.' }],
            hint: '$0{,}8\\,c = 2{,}4·10^8$ m/s.', solution: '$\\frac{2{,}6\\,\\text{m}}{2{,}4·10^8\\,\\text{m/s}} ≈ 1{,}08·10^{−8}$ s $= 10{,}8$ ns ✓ – passt zu den Zeitstempeln $t′_{E2} = 10{,}0$ ns und $t′_{E1} = 20{,}8$ ns.',
            onDone: (f, m) => advance(m) }));
        };
        if (sub === 1) { second(); return; }
        ctx.setHelp({ task: 'Garagen-Paradoxon, Autosystem: In welcher Reihenfolge passieren E1 und E2?', answer: '', feedback: '' });
        slot.append(mcq({ q: 'Was passiert im **Autosystem** mit E1 und E2?', label: 'Beobachten',
          opts: [
            { t: 'E2 kommt zuerst: Die Ausfahrt öffnet, die Front ist draußen, bevor das Heck drin ist. Erst dann schließt die Einfahrt.', ok: true, why: 'Genau: $t′_{E2} = 10{,}0$ ns, $t′_{E1} ≈ 20{,}8$ ns. Für den Fahrer sind nie beide Tore zu – sondern eine Weile beide offen.' },
            { t: 'E1 kommt zuerst, wie im Garagensystem.', why: 'Schau aufs Protokoll im Autosystem: E2 bei 10,0 ns, E1 bei 20,8 ns. Die Reihenfolge ist gekippt.' },
            { t: 'E1 und E2 passieren gleichzeitig.', why: 'Gleichzeitig wären sie nur bei $v = v_{min}$ im Garagensystem. Hier liegen 10,8 ns dazwischen.' }
          ], hint: 'Lies die beiden Zeitstempel $t′$ im Autosystem ab.',
          onDone: (f, m) => { mistakes += m; sub = 1; persist(); setTimeout(() => { if (step === 3) second(); }, 900); } }));
      }
      if (id === 'why') {
        ctx.setHelp({ task: 'Garagen-Paradoxon: Warum darf die Reihenfolge von E1 und E2 kippen? Δx = 4 m, c·Δt = 1,25 m.', answer: '', feedback: '' });
        slot.append(mcq({ q: 'Im Garagensystem: $Δx = 4$ m, aber $c·Δt = 3·10^8\\,\\text{m/s}·4{,}2\\,\\text{ns} = 1{,}25$ m. Warum darf die Reihenfolge von E1 und E2 je nach System kippen?', label: 'Rückbezug Welt 3',
          opts: [
            { t: 'Weil $Δx > c·Δt$: Nicht einmal Licht kommt von E1 rechtzeitig zu E2. Keines kann das andere verursachen – also gibt es keine absolute Reihenfolge.', ok: true, why: 'Genau. Solche Ereignisse heißen „raumartig getrennt“. Ihre zeitliche Reihenfolge hängt vom System ab. Ursache-Wirkung bleibt trotzdem überall erhalten, weil hier keine besteht.' },
            { t: 'Weil das Auto schneller als das Licht fährt.', why: '$0{,}8\\,c < c$. Es geht um den Abstand der **Ereignisse** in Raum und Zeit.' },
            { t: 'Weil die Tor-Uhren falsch gehen.', why: 'Die Uhren sind im Garagensystem korrekt synchronisiert. Sie sind nur im Autosystem nicht synchron – und das ist kein Fehler, sondern Relativität der Gleichzeitigkeit.' }
          ], hint: 'Vergleiche $Δx$ mit der Strecke, die Licht in $Δt$ schafft.',
          onDone: (f, m) => advance(m) }));
      }
      if (id === 'judge') {
        ctx.setHelp({ task: 'Garagen-Paradoxon: Wer hat recht – Garage oder Fahrer?', answer: '', feedback: '' });
        if (verdict) slot.append(h('div', { class: 'note', html: rich(`Dein erstes Urteil war: **${VERDICTS[verdict]}** ${verdict === 'system' ? 'Gute Spur!' : 'Mal sehen, ob du dabei bleibst.'}`) }));
        slot.append(mcq({ q: 'Passt das Auto in die Garage? Wer hat recht?', label: 'Urteil',
          opts: [
            { t: 'Beide. „Beide Tore gleichzeitig zu“ ist eine Aussage nur im Garagensystem. Messbar ist für alle: kein Tor trifft das Auto.', ok: true, why: 'Das ist das Fazit. Keiner hat sich verrechnet. Strittig ist nur das Wort **gleichzeitig** – und das ist relativ.' },
            { t: 'Nur die Garage – sie ruht schließlich.', why: 'Kein System ist ausgezeichnet. Der Fahrer darf genauso sagen, dass er ruht.' },
            { t: 'Nur der Fahrer – das Auto hat 5 m Eigenlänge.', why: 'Die Garage hat auch eine Eigenlänge, im Garagensystem. Beide Rechnungen sind richtig.' },
            { t: 'Keiner – die Relativitätstheorie widerspricht sich.', why: 'Kein Widerspruch: Die messbaren Ergebnisse (Unfall ja/nein, Tor-Uhren bei den Ereignissen) sind in beiden Systemen gleich.' }
          ], hint: 'Rezept, Schritt 6: Scheinbarer Widerspruch ⇒ such nach der Gleichzeitigkeit.',
          onDone: (f, m) => advance(m) }));
      }
      if (id === 'vmin') {
        const second = () => {
          slot.innerHTML = '';
          ctx.setHelp({ task: 'Garagen-Paradoxon: Regler auf v_min stellen – dann sind E1 und E2 im Garagensystem gleichzeitig.', answer: '', feedback: '' });
          const res = h('div');
          const chk = h('button', { class: 'btn primary', type: 'button' }, 'Einstellung prüfen');
          chk.addEventListener('click', () => {
            res.innerHTML = '';
            if (Math.abs(beta - .6) < .005) {
              Sound.play('ok');
              res.append(feedback(true, { title: 'Genau getroffen!', body: 'Bei $v = 0{,}6\\,c$ ist das Auto im Garagensystem exakt 4 m lang: E1 und E2 sind gleichzeitig, die Zone „beide zu“ schrumpft auf null. Darunter passt es auch im Garagensystem nicht mehr.' }));
              chk.disabled = true;
              step++; persist();
              ctx.finish(starsFrom(mistakes, 1, 3), `Garagen-Paradoxon gelöst! ${mistakes ? mistakes + ' Fehlversuch(e).' : 'Alles auf Anhieb.'} Beide haben recht – Gleichzeitigkeit ist relativ.`);
              tabBar.markDone(0);
              Store.data.parts['w4/garage'] = { verdict };
              Store.save();
              setTimeout(() => { renderMission(); renderValues(); }, 300);
            } else {
              mistakes++; persist();
              Sound.play('no');
              ctx.setHelp({ answer: `v = ${fmt(beta, 2)} c`, feedback: 'Noch nicht v_min.' });
              res.append(feedback(false, { title: 'Noch nicht.', body: `Bei $v = ${fmt(beta, 2)}\\,c$ ist das Auto im Garagensystem $${fmt(g.carLen, 2)}$ m lang. Gesucht: genau 4 m.`, hint: 'Du hast $v_{min}$ gerade ausgerechnet.' }));
            }
          });
          slot.append(h('p', { html: rich('Stell jetzt den Regler auf $v_{min}$ und schau im **Garagensystem** auf die Zeitleiste: E1 und E2 rücken zusammen.') }), h('div', { class: 'row' }, chk), res);
        };
        if (sub === 1) { second(); return; }
        ctx.setHelp({ task: 'Garagen-Paradoxon: Mindestgeschwindigkeit, damit das 5-m-Auto im Garagensystem in die 4-m-Garage passt.', answer: '', feedback: '' });
        slot.append(numq({ q: 'Wie schnell muss das Auto **mindestens** sein, damit es im Garagensystem hineinpasst? Gib $v/c$ an.', label: 'Aufgabe $v_{min}$', unit: '', answer: .6, tol: .005,
          checks: [{ test: v => Math.abs(v - .8) < .005, msg: 'Bei $0{,}8\\,c$ passt es sicher – aber geht es auch langsamer?' }, { test: v => Math.abs(v - 1.25) < .01, msg: '1,25 ist $γ_{min} = 5/4$. Jetzt noch $v = c·\\sqrt{1 − 1/γ^2}$.' }, { test: v => Math.abs(v - .2) < .01, msg: '$1 − 4/5$ ist nicht der Weg. Erst $γ$ bestimmen: $γ_{min} = \\frac{5}{4}$.' }],
          hint: 'Bedingung: $\\frac{5\\,\\text{m}}{γ} ≤ 4\\,\\text{m}$ ⇒ $γ ≥ \\frac{5}{4}$. Dann $v = c·\\sqrt{1 − 1/γ^2}$.', solution: '$γ_{min} = \\frac{5}{4}$ ⇒ $v = c·\\sqrt{1 − \\frac{16}{25}} = c·\\sqrt{\\frac{9}{25}} = 0{,}6\\,c$.',
          onDone: (f, m) => { mistakes += m; sub = 1; persist(); lockSlider(false); setTimeout(() => { if (step === 6) second(); }, 900); } }));
      }
    }
    function setupMode() {
      if (mode === 1) lockSlider(false);
      renderMission();
      renderValues();
    }

    const onTheme = () => readCols();
    const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    if (mq && mq.addEventListener) mq.addEventListener('change', onTheme);
    const stopLoop = loop(dt => draw(dt));
    setupMode();
    return () => { stopLoop(); S.dispose(); if (mq && mq.removeEventListener) mq.removeEventListener('change', onTheme); };
  });
})();
