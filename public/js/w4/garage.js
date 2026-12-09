'use strict';
/* =====================================================================
   Welt 4 · Modus 3: Garagen-Paradoxon (Standardbeispiel)
   Garage 4 m, Auto 5 m, v = 0,8 c. Animation mit Umschalter Garagen- /
   Autosystem, Tore mit Uhren, E1/E2 mit Zeitstempeln. Neben der Bühne
   (Handy: darunter) eine Frage pro Screen: erst urteilen, dann löst das Spiel
   über die Gleichzeitigkeit auf. Zum Schluss: v_min am Regler.
   ===================================================================== */
(() => {
  const LG = 4, LC = 5, B0 = .8;
  const ns = s => s * 1e9;
  const G0 = KKLink.garage({ Lg: LG, Lc: LC, beta: B0 });

  /* Situation für „Frag Claude“ (ohne Spielangaben) */
  const setupText = (vTxt, gTxt) => `Garagen-Paradoxon: Eine Garage hat die Eigenlänge 4 m, mit einem Tor vorne (Einfahrt) und einem hinten (Ausfahrt). Ein Auto mit der Eigenlänge 5 m fährt mit v = ${vTxt} c hinein (γ = ${gTxt}, c = 3·10^8 m/s). Ereignis E1: Das Heck passiert die Einfahrt, die Einfahrt schließt. Ereignis E2: Die Front erreicht die Ausfahrt, die Ausfahrt öffnet. Im Garagensystem ruht die Garage, im Autosystem ruht das Auto.`;
  const SETUP = setupText('0,8', '5/3');
  const STAMPS_G = ` Zeitstempel im Garagensystem (t = 0, wenn die Front die Einfahrt passiert): E1 bei ${W4.ns(G0.garageFrame.E1.t)}, E2 bei ${W4.ns(G0.garageFrame.E2.t)}.`;
  const STAMPS_C = ` Zeitstempel im Autosystem (t′ = 0, wenn die Front die Einfahrt passiert): E1 bei ${W4.ns(G0.carFrame.E1.t)}, E2 bei ${W4.ns(G0.carFrame.E2.t)}.`;
  const VERDICTS = { ja: 'Ja, es passt hinein.', nein: 'Nein, es passt nie hinein.', system: 'Das hängt vom System ab.' };
  /* Fragen als Daten: Der Modus baut daraus die Karte, Welt 10 nimmt sie in den Wiederholungs-Pool (m = Quellmodus).
     Was nur im Modus Sinn ergibt (Etikett, Hinweis auf den Regler), steht beim Aufruf. */
  const QD = {
    vmin: { m: 'garage', q: 'Wie schnell muss das Auto (Eigenlänge 5 m) **mindestens** fahren, damit es im Garagensystem in die 4-m-Garage passt? Gib $v/c$ an.', unit: '', answer: .6, tol: .006,
      task: SETUP + ' Wie schnell muss das Auto mindestens fahren, damit es im Garagensystem in die Garage passt? Gesucht ist v/c.',
      checks: [{ test: v => Math.abs(v - .8) < .006, msg: 'Bei $0,8\\,c$ passt es sicher – aber geht es auch langsamer?' }, { test: v => Math.abs(v - 1.25) < .01, msg: '1,25 ist $γ_{min} = 5/4$. Jetzt noch $v = c·\\sqrt{1 − 1/γ^2}$.' }, { test: v => Math.abs(v - .2) < .01, msg: '$1 − 4/5$ ist nicht der Weg. Erst $γ$ bestimmen: $γ_{min} = \\frac{5}{4}$.' }, { test: v => Math.abs(v - .8 * 3e8) < 1e6 || Math.abs(v - .6 * 3e8) < 1e6, msg: 'Gefragt ist $v/c$, also eine Zahl ohne Einheit (zum Beispiel 0,5).' }],
      hint: 'Bedingung: $\\frac{5\\,\\text{m}}{γ} ≤ 4\\,\\text{m}$, also $γ ≥ \\frac{5}{4}$. Dann $v = c·\\sqrt{1 − 1/γ^2}$.', solution: '$γ_{min} = \\frac{5}{4}$ ⇒ $v = c·\\sqrt{1 − \\frac{16}{25}} = c·\\sqrt{\\frac{9}{25}} = 0,6\\,c$.' }
  };
  (W4.data = W4.data || {}).garage = QD;
  const OLDN = [0, 2, 3, 4, 6, 7, 8]; // Altstand bis 1.4.0 (step, sub) → gelöste Fragen

  registerMode('w4', 'garage', (root, ctx) => {
    const KEY = 'w4/garage';
    const sv = Store.data.parts[KEY] || {};
    const int = x => (Number.isInteger(x) ? x : 0);
    let solvedN = Number.isInteger(sv.n) ? sv.n : Number.isInteger(sv.step) ? (OLDN[clamp(sv.step, 0, 6)] || 0) + int(sv.sub) : 0;
    let at = sv.at, mistakes = int(sv.m), verdict = VERDICTS[sv.verdict] ? sv.verdict : null;
    let finished = false, F = null;
    let mode = 0, beta = B0, view = 'garage';
    let p = 0, playing = !reduceMotion(), flash = { E1: 0, E2: 0 }, lastT = null;
    const G = () => KKLink.garage({ Lg: LG, Lc: LC, beta });
    let g = G();

    /* ---------- Aufbau ---------- */
    const tabBar = tabs([{ label: 'Fall lösen', done: ctx.done() }, { label: 'Freies Spiel' }], i => { mode = i; setupMode(); }, 0);
    const stageWrap = h('div', { class: 'garage-wrap' });
    const missionBox = h('div', { class: 'sheet lined mission w4-mission stack-s' });
    const freeBox = h('div', { class: 'sheet lined mission w4-mission stack-s', hidden: true },
      h('h3', {}, 'Freies Spiel'), h('p', { html: rich('Stell $v$ ein, schalte zwischen den Systemen um und spul mit dem Zeitregler. Achte auf die rote Zone „beide zu“ im Garagensystem – und wie sie unter $v_{min} = 0,6\\,c$ verschwindet.') }));
    const valBox = h('div', { class: 'sheet stack-s' });
    const tally = h('span', { class: 'muted' });

    const viewSeg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Bezugssystem' });
    const viewBtns = {};
    [['garage', 'Garagensystem'], ['car', 'Autosystem']].forEach(([k, l]) => {
      const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(view === k) }, l);
      b.addEventListener('click', () => setView(k));
      viewBtns[k] = b;
      viewSeg.append(b);
    });
    let vFixed = false; // gesperrter Regler: „(fest)“ neben dem Wert
    const vSlider = slider({ id: 'gar-v', label: 'Geschwindigkeit $v$', min: .3, max: .95, step: .01, value: beta, show: b => `${fmt(b, 2)} c${vFixed ? ' (fest)' : ''}`, oninput: b => { beta = b; g = G(); p = 0; lastT = null; flash = { E1: 0, E2: 0 }; renderValues(); } });
    const timeSlider = h('input', { type: 'range', min: 0, max: 1000, step: 1, value: 0, id: 'gar-t', 'aria-label': 'Zeit im gewählten System' });
    const playBtn = h('button', { class: 'btn small primary', type: 'button' });
    const syncPlay = () => { playBtn.textContent = playing ? 'Pause' : 'Abspielen'; };
    timeSlider.addEventListener('input', () => { playing = false; p = +timeSlider.value / 1000; syncPlay(); });   // lastT bleibt: Auch beim Spulen klonken die Tore, wenn E1/E2 überquert werden
    playBtn.addEventListener('click', () => { if (!playing && p >= 1) p = 0; playing = !playing; syncPlay(); Sound.play('click'); });
    const againBtn = h('button', { class: 'btn small', type: 'button' }, 'Von vorn');
    againBtn.addEventListener('click', () => { p = 0; lastT = null; playing = true; flash = { E1: 0, E2: 0 }; syncPlay(); Sound.play('click'); });
    syncPlay();
    const lockNote = h('p', { class: 'muted', html: rich('Der Regler bleibt auf $0,8\\,c$, bis du $v_{min}$ ausgerechnet hast. Im freien Spiel ist er frei.') });
    const controls = h('div', { class: 'sheet stack-s garage-ctl' },
      h('div', { class: 'row' }, viewSeg, playBtn, againBtn),
      h('label', { class: 'pixel muted', for: 'gar-t', style: { fontSize: '.8rem' } }, 'Zeit (ziehen zum Spulen)'), timeSlider,
      vSlider, lockNote);

    root.append(
      h('div', { class: 'row' }, h('span', { class: 'std-badge' }, 'Standardbeispiel'), h('span', { class: 'muted' }, 'Im Schulbuch können die Zahlen anders sein.')),
      profSays('Eine Garage mit **4 m** Eigenlänge, Tor vorne (Einfahrt) und hinten (Ausfahrt). Ein Auto mit **5 m** Eigenlänge rast mit $v = 0,8\\,c$ hinein. **E1:** Das Heck passiert die Einfahrt – die Einfahrt schließt. **E2:** Die Front erreicht die Ausfahrt – die Ausfahrt öffnet. Passt das Auto hinein?', { scale: 2 }),
      labSplit([tabBar, stageWrap], [controls, missionBox, freeBox, valBox]),
      why('**Ereignis = Ort + Zeit.** E1 passiert an der Einfahrt, E2 an der Ausfahrt – 4 m auseinander. Die Tor-Uhren sind **im Garagensystem** synchronisiert. Für den Fahrer sind sie es nicht: Für ihn bewegt sich die Garage, und die Ausfahrt-Uhr (in Bewegungsrichtung der Garage hinten) geht vor („hintere Uhr geht vor“, Welt 3). **Bonus:** um $\\frac{v·L_0}{c^2} = \\frac{0,8·4\\,\\text{m}}{c} ≈ 10,7$ ns. Was eine Uhr **bei** einem Ereignis anzeigt, ist dagegen in beiden Systemen gleich – das ist ein Messwert.', 'Warum zeigen die Tor-Uhren so komische Zeiten?'),
      why('**Der Kern:** „Beide Tore sind gleichzeitig zu“ verknüpft zwei Ereignisse an verschiedenen Orten über das Wort **gleichzeitig**. Gleichzeitigkeit ist relativ (Welt 3). Darum ist „passt hinein“ eine Aussage, die nur im Garagensystem gilt. Messbar und in beiden Systemen gleich: Kein Tor trifft das Auto, das Auto fährt durch.', 'Fazit'));

    /* ---------- Canvas ---------- */
    const S = makeCanvas(stageWrap, 1, 380); // schmal: höher, damit Uhren, Protokoll und Zeitleiste Platz haben
    let cols = {};
    const readCols = () => { cols = { text: cssVar('--text'), ink: cssVar('--ink'), red: cssVar('--red'), pencil: cssVar('--pencil'), sheet: cssVar('--sheet'), paper: cssVar('--paper'), grid: cssVar('--grid'), ok: cssVar('--ok'), beam: cssVar('--beam'), water: cssVar('--water'), accent: getComputedStyle(document.getElementById('app')).getPropertyValue('--w-accent').trim() || cssVar('--ink') }; };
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
    // Längen zeigt das Bild erst, wenn sie ausgerechnet sind (oder im freien Spiel)
    const revealLen = () => mode === 1 || solvedN >= 2;

    function drawClock(cx, cy, reading, col, dy = 0) {
      const c = S.ctx;
      c.fillStyle = cols.sheet; c.strokeStyle = col; c.lineWidth = 2;
      c.beginPath(); c.arc(cx, cy, 11, 0, Math.PI * 2); c.fill(); c.stroke();
      const a = -Math.PI / 2 + (ns(reading) / 40) * Math.PI * 2;
      c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + 8 * Math.cos(a), cy + 8 * Math.sin(a)); c.stroke();
      c.font = '600 12px "Pixelify Sans", monospace'; c.fillStyle = col; c.textAlign = 'left';
      const t = W4.ns(reading), tw = c.measureText(t).width;
      c.fillText(t, Math.max(4, Math.min(S.w - 4 - tw, cx - tw / 2)), cy - 15 - dy); // nie über den Rand
    }

    let deco = 0;
    const sparks = [];
    function draw(dt) {
      const W = S.w, H = S.h, c = S.ctx;
      const sc = scene();
      if (playing) {
        p += dt / 10;
        if (Fx.level() !== 'aus') deco += dt;
        if (p >= 1) { p = 1; playing = false; syncPlay(); Sound.play('w4Arrive'); Haptics.buzz(12); }
        timeSlider.value = Math.round(p * 1000);
      }
      // Ereignisse beim Überqueren aufblitzen lassen
      if (lastT !== null) for (const k of ['E1', 'E2']) {
        const te = sc['t' + k];
        // Tore klonken in der Reihenfolge des gewählten Systems: E1 (Einfahrt schließt, links, tief), E2 (Ausfahrt öffnet, rechts, hoch)
        // (auch rückwärts beim Spulen: das Tor schaltet dann zurück, der Klonk ist derselbe)
        if ((lastT < te && sc.t >= te) || (lastT >= te && sc.t < te)) { flash[k] = .9; sparks.push(k); Haptics.buzz(12); Sound.play('w4Gate', { pan: k === 'E1' ? -.6 : .6, pitch: k === 'E1' ? 1 : 1.5, force: true }); }
      }
      lastT = sc.t;
      flash.E1 = Math.max(0, flash.E1 - dt); flash.E2 = Math.max(0, flash.E2 - dt);

      c.clearRect(0, 0, W, H);
      c.fillStyle = cols.paper; c.fillRect(0, 0, W, H);
      const scale = (W - 36) / 12.6;            // gleicher Maßstab in beiden Systemen
      const mid = (sc.xMin + sc.xMax) / 2;
      const X = x => W / 2 + (x - mid) * scale;
      const gh = Math.round(Math.max(40, Math.min(84, scale * 1.4)));
      const top = 136, road = top + gh;

      // Kopf
      c.font = '600 13px "Pixelify Sans", monospace';
      c.fillStyle = view === 'garage' ? cols.ink : cols.red;
      c.fillText(view === 'garage' ? 'Garagensystem: Garage ruht, Auto fährt' : 'Autosystem: Auto ruht, Garage kommt', 12, 20);
      c.font = '13px "STIX Two Text", serif'; c.fillStyle = cols.text;
      c.fillText(`${view === 'garage' ? 't' : 't′'} = ${W4.ns(sc.t)}   ·   v = ${fmt(beta, 2)} c   ·   γ = ${fmt(g.gamma, 3)}`, 12, 38);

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
      // Funken am Tor beim Klonk (Deko-Partikel auf der Partikel-Ebene)
      while (sparks.length) { const k = sparks.pop(), r = S.cv.getBoundingClientRect(); Particles.burst(r.left + (k === 'E1' ? xe : xx), r.top + (top + road) / 2, 'spark', 6); }
      /** Text ganz im Bild (align wie bei fillText); zurück kommen linker und rechter Rand */
      const put = (t, x, y, align = 'center') => {
        const tw = c.measureText(t).width;
        const l = Math.max(4, Math.min(W - 4 - tw, align === 'center' ? x - tw / 2 : align === 'right' ? x - tw : x));
        c.textAlign = 'left'; c.fillText(t, l, y);
        return [l, l + tw];
      };
      // Schmale Garage (hohes v im Autosystem): Einfahrt links vom Tor, Ausfahrt rechts davon, nie ineinander
      c.font = '12px "Patrick Hand", cursive'; c.fillStyle = cols.pencil;
      const narrow = xx - xe < 70;
      const [, entR] = put('Einfahrt', narrow ? xe + 3 : xe, road + 14, narrow ? 'right' : 'center');
      put('Ausfahrt', Math.max(narrow ? xx - 3 : xx - c.measureText('Ausfahrt').width / 2, entR + 6), road + 14, 'left');

      // Auto
      const xr = X(sc.rear), xf = X(sc.front), ch = Math.min(30, gh * .45), cy = road - ch - 7;
      c.fillStyle = cols.sheet; c.strokeStyle = cols.ink; c.lineWidth = 2.5;
      c.beginPath(); if (c.roundRect) c.roundRect(xr, cy, xf - xr, ch, 7); else c.rect(xr, cy, xf - xr, ch); c.fill(); c.stroke();
      c.fillStyle = cols.water;
      c.fillRect(xr + (xf - xr) * .52, cy + 4, (xf - xr) * .3, ch * .38);
      c.fillStyle = cols.text;
      [xr + (xf - xr) * .2, xr + (xf - xr) * .8].forEach(wx => { c.beginPath(); c.arc(wx, road - 6, 6, 0, Math.PI * 2); c.fill(); });
      // Bewegungslinien ∝ β (Deko): im Garagensystem hinter dem Auto, im Autosystem hinter der Garage
      if (playing && beta >= .5) {
        const n = beta >= .8 ? 4 : 3, len = Math.round(10 + beta * 30), ph = Math.floor(deco * 12);
        c.fillStyle = cols.pencil;
        for (let k = 0; k < n; k++) {
          const ly = Math.round(road - 8 - k * (gh * .22)), l2 = len - ((ph + k) % 3) * 6;
          if (view === 'garage') c.fillRect(Math.round(xr - 8 - l2), ly, l2, 2); else c.fillRect(Math.round(xx + 14), ly, l2, 2);
        }
      }
      c.fillStyle = cols.red; c.fillRect(xr - 2, cy + 6, 4, 7);           // Rücklicht
      c.fillStyle = cols.beam; c.fillRect(xf - 2, cy + 6, 4, 7);          // Scheinwerfer
      // Längen
      c.font = '13px "Patrick Hand", cursive';
      const lenTxt = (v, own) => (own ? `${W4.num(v, 2)} m (Eigenlänge)` : revealLen() ? `${W4.num(v, 2)} m` : '? m');
      c.fillStyle = cols.ink;
      put('Auto: ' + lenTxt(sc.carLen, view === 'car'), (xr + xf) / 2, road + 30);
      c.fillStyle = cols.pencil;
      const [gL, gR] = put('Garage: ' + lenTxt(sc.garLen, view === 'garage'), (xe + xx) / 2, top - 22);

      // Bewegungspfeil: ganz im Bild, nie über der Garagen-Beschriftung
      c.strokeStyle = cols.red; c.fillStyle = cols.red; c.lineWidth = 2;
      const arrow = (x1, x2, y) => { c.beginPath(); c.moveTo(x1, y); c.lineTo(x2, y); c.stroke(); const d = Math.sign(x2 - x1); c.beginPath(); c.moveTo(x2, y); c.lineTo(x2 - d * 7, y - 4); c.lineTo(x2 - d * 7, y + 4); c.closePath(); c.fill(); c.font = 'italic 14px "STIX Two Text", serif'; c.fillText('v', (x1 + x2) / 2 - 3, y - 6); };
      if (view === 'garage') {
        if (xf + 34 <= W - 4) arrow(xf + 6, xf + 34, cy + ch / 2);
        else arrow(xf - 32, xf - 4, cy - 10); // am rechten Rand: über dem Auto
      } else {
        const x1 = Math.min(xe, gL) - 6;
        if (x1 - 28 >= 4) arrow(x1, x1 - 28, top - 22);
        else { const x2 = Math.max(xx, gR) + 6; arrow(x2 + 28, x2, top - 22); } // am linken Rand: rechts neben der Garage
      }

      // Tor-Uhren (bei schmaler Garage versetzt, damit sich die Anzeigen nicht überlappen)
      const tight = Math.abs(xx - xe) < 64;
      drawClock(xe, top - 52, sc.clockEnt, cols.text, tight ? 14 : 0);
      drawClock(xx, top - 52, sc.clockEx, cols.text, 0);
      c.font = '12px "Patrick Hand", cursive'; c.fillStyle = cols.pencil;
      if (Math.min(xe, xx) > 84) c.fillText('Tor-Uhren', 12, top - 48);

      // Zeitleiste
      const ty = H - 44, tx0 = 16, tx1 = W - 16;
      const TX = t => tx0 + (t - sc.t0) / (sc.t1 - sc.t0) * (tx1 - tx0);
      const a = Math.min(sc.tE1, sc.tE2), b = Math.max(sc.tE1, sc.tE2);
      if (Math.abs(sc.tE2 - sc.tE1) > 1e-13) {
        c.fillStyle = sc.tE1 < sc.tE2 ? 'rgba(207,36,48,.18)' : 'rgba(29,122,74,.16)';
        c.fillRect(TX(a), ty - 9, TX(b) - TX(a), 18);
        c.font = '12px "Patrick Hand", cursive'; c.fillStyle = sc.tE1 < sc.tE2 ? cols.red : cols.ok; c.textAlign = 'center';
        c.fillText(sc.tE1 < sc.tE2 ? 'beide zu' : 'beide offen', (TX(a) + TX(b)) / 2, ty + 22);
        c.textAlign = 'left';
      }
      c.strokeStyle = cols.pencil; c.lineWidth = 2;
      c.beginPath(); c.moveTo(tx0, ty); c.lineTo(tx1, ty); c.stroke();
      c.font = '600 12px "Pixelify Sans", monospace';
      [['E1', sc.tE1, -1], ['E2', sc.tE2, 1]].forEach(([k, te, side]) => {
        const xm = TX(te);
        c.strokeStyle = k === 'E1' ? cols.red : cols.ok; c.lineWidth = 2.5;
        c.beginPath(); c.moveTo(xm, ty - 10); c.lineTo(xm, ty + 10); c.stroke();
        c.fillStyle = c.strokeStyle; c.textAlign = 'center';
        c.fillText(k, xm, ty - 14 - (Math.abs(sc.tE2 - sc.tE1) / (sc.t1 - sc.t0) < .08 && side > 0 ? 12 : 0));
        c.textAlign = 'left';
      });
      c.fillStyle = cols.text; c.beginPath(); c.moveTo(TX(sc.t), ty - 4); c.lineTo(TX(sc.t) - 6, ty - 14); c.lineTo(TX(sc.t) + 6, ty - 14); c.closePath(); c.fill();
      c.font = '12px "Patrick Hand", cursive'; c.fillStyle = cols.pencil;
      c.fillText(view === 'garage' ? 'Garagenzeit t' : 'Autozeit t′', tx0, H - 6);

      // Ereignis-Protokoll (Zeitstempel)
      const log = [['E1', 'Einfahrt zu', sc.tE1, g.garageFrame.E1.t], ['E2', 'Ausfahrt auf', sc.tE2, g.garageFrame.E2.t]].filter(e => sc.t >= e[2] - 1e-15).sort((u, w) => u[2] - w[2]);
      c.font = '13px "STIX Two Text", serif';
      log.forEach((e, i) => {
        c.fillStyle = e[0] === 'E1' ? cols.red : cols.ok;
        c.fillText(`${e[0]} ${e[1]}: ${view === 'garage' ? 't' : 't′'} = ${W4.ns(e[2])} · Tor-Uhr ${W4.ns(e[3])}`, 12, road + 50 + i * 17);
      });
    }

    /* ---------- Werte (erst nach dem Lösen oder im freien Spiel) ---------- */
    /** Aufgabe für Claude: im freien Spiel mit dem eingestellten v, sonst der Fall mit 0,8 c */
    const helpTask = () => (mode === 1 ? setupText(fmt(beta, 2), fmt(g.gamma, 3)) + ' Simulation mit einem Regler für v: Garagen- und Autosystem vergleichen, E1 und E2 beobachten.' : SETUP);
    function renderValues() {
      ctx.setHelp({ task: helpTask(), values: { System: view === 'garage' ? 'Garagensystem' : 'Autosystem', 'v/c': fmt(beta, 2) } });
      if (mode === 0 && !finished && solvedN < 10) { valBox.hidden = true; return; }
      const rows = [
        ['$γ$', fmt(g.gamma, 3)],
        ['Auto im Garagensystem $L_{Auto}/γ$', W4.num(g.carLen, 2) + ' m'],
        ['Garage im Autosystem $L_{Garage}/γ$', W4.num(g.garLen, 2) + ' m'],
        ['Garagensystem: E1 / E2', `${W4.ns(g.garageFrame.E1.t)} / ${W4.ns(g.garageFrame.E2.t)}`],
        ['Autosystem: E1 / E2', `${W4.ns(g.carFrame.E1.t)} / ${W4.ns(g.carFrame.E2.t)}`],
        ['$Δt$ (Garage) $= t_{E2} − t_{E1}$', W4.ns(g.dt, 2)],
        ['$Δt′$ (Auto) $= t′_{E2} − t′_{E1}$', W4.ns(g.dtCar, 2)],
        ['$Δx$ / $c·Δt$ (Garagensystem)', `${W4.num(g.dx, 2)} m / ${W4.num(g.cdt, 2)} m`],
        ['Reihenfolge kann kippen?', g.spacelike ? 'ja: Δx > c·Δt' : 'nein: Δx ≤ c·Δt'],
        ['$v_{min}$ fürs Garagensystem', fmt(g.betaMin, 3) + ' c']
      ];
      valBox.hidden = false;
      valBox.innerHTML = `<h3>Werte</h3><div class="tbl-wrap"><table class="vals"><tbody>${rows.map(([k, v]) => `<tr><td>${rich(k)}</td><td class="v">${v}</td></tr>`).join('')}</tbody></table></div>`;
    }
    function setView(k) {
      view = k; p = 0; lastT = null; flash = { E1: 0, E2: 0 };
      playing = !reduceMotion(); syncPlay();
      Object.entries(viewBtns).forEach(([kk, b]) => b.setAttribute('aria-pressed', String(kk === k)));
      Sound.play('click');
      renderValues();
    }
    function lockSlider(locked) {
      vSlider.input.disabled = locked;
      lockNote.hidden = !locked;
      vFixed = locked;
      if (locked && beta !== B0) { beta = B0; g = G(); renderValues(); }
      vSlider.set(beta); // Anzeige mit bzw. ohne „(fest)“
    }
    const sliderLocked = () => mode === 0 && solvedN < 9 && !finished;

    /* ---------- Fragen: eine pro Screen ---------- */
    function persist() {
      if (finished) return; // nach dem Abschluss leer: Wiederholung startet frisch
      Store.data.parts[KEY] = { n: solvedN, at: Number.isInteger(at) ? at : 0, m: mistakes, verdict };
      Store.save();
    }
    const showTally = () => W4.tally(tally, mistakes);
    // eigene Karten zählen ihre Fehlversuche selbst (sofort), Standardkarten über liveMiss
    const qcardOwn = o => { const c = qcard(o); c._ownMiss = true; return c; };
    const wrap = card => askCtx(card, { lab: false }, false);

    const Q = [
      (done, next) => wrap(numq({ q: '**Garagensystem:** Wie lang ist das fahrende Auto, gemessen im System der Garage?', label: 'Längen', unit: 'm', answer: 3, tol: .06,
        task: SETUP + ' Wie lang ist das Auto im Garagensystem?',
        checks: [{ test: v => Math.abs(v - 5) < .05, msg: 'Das ist die Eigenlänge des Autos. Im Garagensystem fährt es mit $0,8\\,c$ und ist kontrahiert.' }, { test: v => Math.abs(v - 25 / 3) < .1, msg: 'Mal $γ$ ist die falsche Richtung. Bewegte Längen sind kürzer.' }],
        hint: '$γ = \\frac{5}{3}$, also $L = 5\\,\\text{m}/γ$.', solution: '$L = 5\\,\\text{m}·\\frac{3}{5} = 3$ m.', explain: '3 m < 4 m: Im Garagensystem passt das Auto hinein.', done, onDone: () => next() })),
      (done, next) => wrap(numq({ q: '**Autosystem:** Wie lang ist die heranrasende Garage, gemessen im System des Autos?', label: 'Längen', unit: 'm', answer: 2.4, tol: .05,
        task: SETUP + ' Wie lang ist die Garage im Autosystem?',
        checks: [{ test: v => Math.abs(v - 4) < .05, msg: 'Das ist die Eigenlänge der Garage. Für den Fahrer bewegt sie sich, sie ist kontrahiert.' }, { test: v => Math.abs(v - 20 / 3) < .1, msg: 'Mal $γ$ ist die falsche Richtung.' }],
        hint: '$L = 4\\,\\text{m}/γ$.', solution: '$L = 4\\,\\text{m}·\\frac{3}{5} = 2,4$ m.', explain: '2,4 m < 5 m: Im Autosystem passt das Auto nie hinein.', done, onDone: () => next() })),
      (done, next) => verdictCard(done, next),
      (done, next) => wrap(numq({ q: 'Spiel die Animation im **Garagensystem** ab: Unter der Straße stehen die Zeitstempel von E1 und E2. Wie lange sind im Garagensystem **beide Tore gleichzeitig zu**, also von E1 bis E2?', label: 'Ablesen und rechnen', unit: 'ns', answer: ns(G0.dt), tol: .13,
        task: SETUP + STAMPS_G + ' Wie lange sind im Garagensystem beide Tore gleichzeitig zu (von E1 bis E2)?',
        checks: [{ test: v => Math.abs(v - 12.5) < .1 || Math.abs(v - 16.67) < .1, msg: 'Das ist ein einzelner Zeitstempel. Gefragt ist der **Abstand** von E1 bis E2.' }, { test: v => Math.abs(v - 10.83) < .2, msg: 'Das ist der Vorsprung von E2 im **Autosystem**. Hier zählt das Garagensystem.' }, { test: v => Math.abs(v - G0.dt) < G0.dt * .05, msg: 'Das ist die Zeit in Sekunden ohne Einheit. Schreib „s“ dazu oder rechne in ns um (mal $10^9$).' }],
        hint: '$t_{E2} − t_{E1}$ aus dem Protokoll unter der Straße.', solution: '$Δt = \\frac{4\\,\\text{m} − 3\\,\\text{m}}{0,8·3·10^8\\,\\text{m/s}} ≈ 4,2$ ns (Protokoll: $16,7\\,\\text{ns} − 12,5\\,\\text{ns}$).',
        explain: 'In diesen gut 4 Nanosekunden sind im Garagensystem beide Tore zu – mit dem Auto drin.', done, onDone: () => next() })),
      (done, next) => wrap(mcq({ q: 'Schalte auf **Autosystem** und spiel ab. In welcher Reihenfolge passieren E1 und E2 im Autosystem?', label: 'Beobachten',
        task: SETUP + STAMPS_C + ' In welcher Reihenfolge passieren E1 und E2 im Autosystem?',
        opts: [
          { t: 'Erst E2, dann E1: Die Ausfahrt öffnet, bevor die Einfahrt schließt.', ok: true, why: 'Genau: $t′_{E2} = 10,0$ ns, $t′_{E1} ≈ 20,8$ ns. Für den Fahrer sind nie beide Tore zu – eine Weile sind sogar beide offen.' },
          { t: 'Erst E1, dann E2: genau wie im Garagensystem, die Reihenfolge bleibt.', why: 'Schau auf die Zeitstempel im Autosystem: E2 bei 10,0 ns, E1 bei 20,8 ns. Die Reihenfolge ist gekippt.' },
          { t: 'Gleichzeitig: Im Autosystem schließt und öffnet alles im selben Moment.', why: 'Gleichzeitig wären E1 und E2 nur im Garagensystem, und zwar bei $v = v_{min}$. Im Autosystem liegen hier 10,8 ns dazwischen.' }
        ], hint: 'Lies die beiden Zeitstempel $t′$ im Autosystem ab.', done, onDone: () => next() })),
      (done, next) => wrap(numq({ q: '**Gegenprobe im Autosystem:** Dort ist die Garage 2,4 m lang, das Auto 5 m. Um wie viel früher öffnet die Ausfahrt (E2), als die Einfahrt schließt (E1)? $\\frac{5\\,\\text{m} − 2,4\\,\\text{m}}{0,8\\,c}$', label: 'Gegenprobe', unit: 'ns', answer: -ns(G0.dtCar), tol: .3,
        task: SETUP + ' Im Autosystem ist die Garage 2,4 m lang. Um wie viel früher öffnet im Autosystem die Ausfahrt (E2), als die Einfahrt schließt (E1)? Rechnung: (5 m − 2,4 m)/(0,8 c).',
        checks: [{ test: v => Math.abs(v - 4.17) < .1, msg: 'Das ist die Zeit im Garagensystem.' }, { test: v => Math.abs(v - 1.0833e-8) < 1e-9, msg: 'Das ist die Zeit in Sekunden ohne Einheit. Schreib „s“ dazu oder rechne in ns um (mal $10^9$).' }],
        hint: '$0,8\\,c = 2,4·10^8$ m/s.', solution: '$t′_{E1} − t′_{E2} = \\frac{5\\,\\text{m} − 2,4\\,\\text{m}}{0,8\\,c} = \\frac{2,6\\,\\text{m}}{2,4·10^8\\,\\text{m/s}} ≈ 1,08·10^{−8}$ s $= 10,8$ ns – passt zu den Zeitstempeln $t′_{E2} = 10,0$ ns und $t′_{E1} = 20,8$ ns.',
        explain: 'Gegenprobe bestanden: Die Rechnung im Autosystem passt zu den Zeitstempeln der Animation.', done, onDone: () => next() })),
      (done, next) => wrap(mcq({ q: 'Im Garagensystem liegen E1 und E2 $Δx = 4$ m auseinander, aber nur $Δt ≈ 4,2$ ns. Licht schafft in dieser Zeit $c·Δt = 1,25$ m. Warum darf die Reihenfolge von E1 und E2 je nach System verschieden sein?', label: 'Rückbezug Gleichzeitigkeit',
        task: SETUP + ' Im Garagensystem liegen E1 und E2 Δx = 4 m auseinander und Δt ≈ 4,2 ns; Licht schafft in dieser Zeit c·Δt = 1,25 m. Im Autosystem kommt E2 vor E1. Warum darf die Reihenfolge von E1 und E2 je nach System verschieden sein?',
        opts: [
          { t: 'Weil $Δx > c·Δt$: Kein Signal verbindet E1 und E2.', ok: true, why: 'Genau. Nicht einmal Licht kommt von E1 rechtzeitig zu E2, also kann keines das andere verursachen. Dann hängt die zeitliche Reihenfolge vom System ab (Welt 3). Ursache und Wirkung behalten ihre Reihenfolge trotzdem überall – hier gibt es keine.' },
          { t: 'Weil das Licht von E1 länger zum Fahrer braucht.', why: 'Die Zeitstempel im Autosystem sind gemessen, nicht gesehen – die Lichtlaufzeit ist darin schon herausgerechnet. Entscheidend ist $Δx > c·Δt$.' },
          { t: 'Weil die Tor-Uhren im Garagensystem falsch gehen.', why: 'Die Tor-Uhren sind im Garagensystem korrekt synchronisiert. Nur im Autosystem sind sie nicht synchron – das ist kein Fehler, sondern Relativität der Gleichzeitigkeit.' }
        ], hint: 'Vergleiche $Δx$ mit der Strecke, die Licht in $Δt$ schafft.', done, onDone: () => next() })),
      (done, next) => judgeCard(done, next),
      (done, next) => { const d = QD.vmin; return wrap(numq({ q: d.q, label: 'Mindestgeschwindigkeit', unit: d.unit, answer: d.answer, tol: d.tol,
        task: d.task, checks: d.checks, hint: d.hint, solution: d.solution,
        explain: 'Der Regler ist jetzt frei. Stell ihn in der nächsten Frage auf $v_{min}$.', done, onDone: () => { lockSlider(false); next(); } })); },
      (done, next) => sliderCard(done, next)
    ];

    /** Vorhersage: Urteil vor der Auflösung (kein Richtig oder Falsch) */
    function verdictCard(done, next) {
      const card = qcardOwn({ q: 'Garage: „Das Auto ist 3 m lang, ich bin 4 m – es **passt**.“ Fahrer: „Die Garage ist 2,4 m lang, ich bin 5 m – es **passt nie**.“ Was ist dein Urteil, bevor das Spiel auflöst?', label: 'Dein Urteil',
        ctx: { task: SETUP + ' Im Garagensystem ist das Auto 3 m lang (passt in 4 m), im Autosystem ist die Garage 2,4 m lang (passt nie). Vorhersage vor der Auflösung: Passt das Auto in die Garage?', options: Object.values(VERDICTS), lab: false } });
      const opts = h('div', { class: 'opts' });
      const fb = h('div', { class: 'stack-s' });
      const btns = {};
      const mark = () => { Object.entries(btns).forEach(([k, b]) => { b.disabled = true; b.classList.toggle('picked', k === verdict); }); };
      Object.entries(VERDICTS).forEach(([k, t], i) => {
        const b = h('button', { class: 'opt', type: 'button' }, h('span', { class: 'key', 'aria-hidden': 'true' }, 'ABC'[i]), h('span', {}, t));
        b.addEventListener('click', () => {
          if (card._ask.solved) return;
          verdict = k; mark(); Sound.play('stamp');
          askTry(card, t, null, { solved: true, feedback: 'Hier gibt es noch kein Richtig oder Falsch; die Auflösung kommt danach.' });
          fb.append(feedback(true, { title: 'Notiert!', body: 'Hier gibt es noch kein Richtig oder Falsch. Am Ende vergleichst du dein Urteil mit der Auflösung.' }));
          next();
        });
        btns[k] = b;
        opts.append(b);
      });
      card.add(opts, fb);
      if (done) {
        mark();
        askCtx(card, verdict ? { solved: true, tries: [{ t: VERDICTS[verdict], ok: null }], feedback: 'Hier gibt es noch kein Richtig oder Falsch; die Auflösung kommt danach.' } : { solved: true, feedback: 'Vorhersage notiert.' }, false);
        fb.append(feedback(true, { title: verdict ? 'Dein Urteil: ' + VERDICTS[verdict] : 'Schon beantwortet.' }));
      }
      return card;
    }
    /** Urteil nach der Auflösung, mit Erinnerung an die Vorhersage */
    function judgeCard(done, next) {
      const card = wrap(mcq({ q: 'Jetzt die Auflösung: Passt das Auto in die Garage – und wer hat recht?', label: 'Urteil',
        task: SETUP + ' Im Garagensystem ist das Auto 3 m lang, E1 kommt 4,2 ns vor E2, kurz sind beide Tore zu. Im Autosystem ist die Garage 2,4 m lang, E2 kommt 10,8 ns vor E1. Passt das Auto in die Garage, und wer hat recht?',
        opts: [
          { t: 'Beide: „Beide Tore zu“ gilt nur im Garagensystem.', ok: true, why: 'Das ist das Fazit. Keiner hat sich verrechnet. Strittig ist nur das Wort **gleichzeitig** – und das ist relativ. Messbar und für alle gleich: Kein Tor trifft das Auto.' },
          { t: 'Nur die Garage, denn sie ruht schließlich.', why: 'Kein Inertialsystem ist ausgezeichnet. Der Fahrer darf genauso sagen, dass er ruht.' },
          { t: 'Nur der Fahrer, denn sein Auto ist 5 m lang.', why: '5 m ist die Eigenlänge des Autos in seinem System. Die Garage hat ihre Eigenlänge im Garagensystem. Beide Rechnungen sind richtig.' },
          { t: 'Keiner, die Relativitätstheorie widerspricht sich.', why: 'Kein Widerspruch: Die messbaren Ergebnisse (Unfall ja oder nein, was eine Tor-Uhr bei einem Ereignis zeigt) sind in beiden Systemen gleich.' }
        ], hint: 'Rezept, Schritt 6: Scheinbarer Widerspruch ⇒ such nach der Gleichzeitigkeit.', done, onDone: () => next() }));
      if (verdict) card.insertBefore(h('div', { class: 'note', html: rich(`Deine Vorhersage war: **${VERDICTS[verdict]}** ${verdict === 'system' ? 'Gute Spur!' : 'Mal sehen, ob du dabei bleibst.'}`) }), card.firstChild);
      return card;
    }
    /** Regler-Auftrag: v auf v_min stellen */
    function sliderCard(done, next) {
      const card = qcardOwn({ q: 'Stell den Regler auf $v_{min}$ und schau im **Garagensystem** auf die Zeitleiste: E1 und E2 rücken zusammen. Dann prüfen.', label: 'Regler-Auftrag',
        ctx: { task: SETUP + ' Aufgabe mit einem Geschwindigkeitsregler: v so einstellen, dass E1 und E2 im Garagensystem gleichzeitig sind (v_min, bei der das Auto im Garagensystem genau 4 m lang ist).', lab: false } });
      const chk = h('button', { class: 'btn primary', type: 'button' }, 'Einstellung prüfen');
      const fb = h('div', { class: 'stack-s' });
      const okBody = 'Bei $v = 0,6\\,c$ ist das Auto im Garagensystem genau $\\frac{5\\,\\text{m}}{1,25} = 4$ m lang: E1 und E2 sind gleichzeitig, die Zone „beide zu“ schrumpft auf null. Darunter passt es auch im Garagensystem nicht mehr.';
      card.add(h('div', { class: 'row' }, chk), fb);
      if (done) {
        chk.disabled = true;
        askCtx(card, { solved: true, tries: [{ t: 'v = 0,60 c', ok: true }], feedback: plain(okBody) }, false);
        fb.append(feedback(true, { title: 'Schon gelöst.', body: okBody }));
        return card;
      }
      chk.addEventListener('click', () => {
        if (card._ask.solved) return;
        fb.innerHTML = '';
        const said = `v = ${fmt(beta, 2)} c (Auto im Garagensystem ${W4.num(g.carLen, 2)} m)`;
        if (mode === 0 && vSlider.input.disabled) { fb.append(feedback(false, { title: 'Der Regler ist noch gesperrt.', body: 'Rechne zuerst $v_{min}$ aus (vorige Frage).' })); return; }
        if (Math.abs(beta - .6) < .005) {
          stamp(card, true); chk.disabled = true;
          askTry(card, said, true, { solved: true, feedback: plain(okBody) });
          fb.append(feedback(true, { title: 'Genau getroffen!', body: okBody }));
          next();
        } else {
          mistakes++; showTally(); persist();
          stamp(card, false);
          askTry(card, said, false, { feedback: `Bei v = ${fmt(beta, 2)} c ist das Auto im Garagensystem ${W4.num(g.carLen, 2)} m lang. Gesucht: genau 4 m.` });
          fb.append(feedback(false, { title: 'Noch nicht.', reason: `Bei $v = ${fmt(beta, 2)}\\,c$ ist das Auto im Garagensystem $${W4.num(g.carLen, 2)}$ m lang. Gesucht: genau 4 m.`, hint: 'Du hast $v_{min}$ gerade ausgerechnet.' }));
        }
      });
      return card;
    }

    F = qFlow({
      label: 'Frage', total: Q.length, solved: solvedN, at, make: (i, done, next) => {
        const el = Q[i](done, next);
        // Fehlversuche sofort zählen und speichern: Neuladen vor dem Lösen löscht sie nicht
        if (!done && !el._ownMiss) liveMiss(el, d => { mistakes += d; showTally(); persist(); });
        return el;
      },
      save: o => { solvedN = o.n; at = o.at; persist(); lockSlider(sliderLocked()); },
      onAll: (last, fresh) => {
        if (fresh) {
          finished = true;
          ctx.finish(starsFrom(mistakes, 1, 3), `Garagen-Paradoxon gelöst! ${missText(mistakes)} Beide haben recht – Gleichzeitigkeit ist relativ.`);
          tabBar.markDone(0);
          Progress.clearPart('w4', 'garage');
        }
        last.add(h('div', { class: 'note', html: rich('**Fall gelöst!** „Beide Tore gleichzeitig zu“ gilt **nur im Garagensystem**. Darunter stehen jetzt alle Werte, im freien Spiel kannst du weiter experimentieren.') }));
        renderValues();
      }
    });
    missionBox.append(h('div', { class: 'w4-head' }, h('h3', {}, 'Den Fall lösen'), tally), F.el);

    function setupMode() {
      missionBox.hidden = mode === 1;
      freeBox.hidden = mode !== 1;
      lockSlider(sliderLocked());
      ctx.setHelp({ answer: '', feedback: '' });
      renderValues(); // setzt auch die Aufgabe für Claude
    }

    const onTheme = () => readCols();
    const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    if (mq && mq.addEventListener) mq.addEventListener('change', onTheme);
    const themeObs = new MutationObserver(onTheme);
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const stopLoop = loop(dt => draw(dt));
    showTally();
    setupMode();
    return () => { stopLoop(); S.dispose(); themeObs.disconnect(); if (mq && mq.removeEventListener) mq.removeEventListener('change', onTheme); };
  });

  if (typeof registerReview === 'function') registerReview('w4', { num: [QD.vmin] });
})();
