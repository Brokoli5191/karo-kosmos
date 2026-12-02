'use strict';
/* =====================================================================
   Welt 7 · Modus 2: Schwarzer-Strahler-Labor
   Temperaturregler (logarithmisch), Planck-Kurve mit sichtbarem Bereich,
   Lage des Maximums nach Wien, berechneter Farbeindruck (CIE → sRGB),
   Anteil im Sichtbaren, Vergleichskurve. Aufträge als Fragen-Stapel.
   ===================================================================== */
(() => {
  const S = KKStar;
  const T_MIN = 300, T_MAX = 40000;
  const RANGES = [{ id: 2, label: '0–2 µm', ticks: [0.5, 1, 1.5, 2] }, { id: 6, label: '0–6 µm', ticks: [1, 2, 3, 4, 5, 6] }, { id: 30, label: '0–30 µm', ticks: [5, 10, 15, 20, 25, 30] }];
  const PRESETS = [['Mensch', 310], ['Heizspirale', 1100], ['Glühfaden', 2800], ['Sonne', 5800], ['Sirius A', 9900], ['Rigel', 12100], ['heißer Stern', 25000]];

  /* Aufträge: set = Temperatur einstellen (Toleranz 2 % auf λ_max), mc = Beobachtung */
  const TASKS = [
    { type: 'set', lam: 1000e-9,
      q: 'Stell die Temperatur so ein, dass das Strahlungsmaximum bei $λ_{max} = 1000\\,\\text{nm} = 1\\,\\text{µm}$ liegt. (Das ist ungefähr ein Glühfaden.)',
      task: 'Im Labor kann man die Temperatur eines Schwarzen Strahlers einstellen. Gesucht ist die Temperatur, bei der das Strahlungsmaximum bei 1000 nm liegt (Wien: λmax·T = 2,9·10^−3 m·K).',
      done: 'Bei $T = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{10^{−6}\\,\\text{m}} = 2900\\,\\text{K}$ liegt das Maximum bei 1 µm – im Infrarot.' },
    { type: 'mc',
      q: 'Ein Schwarzer Strahler hat 2900 K, sein Maximum liegt bei 1000 nm. Welcher Anteil seiner Strahlung liegt im sichtbaren Bereich (380–780 nm)? Lies den Anteil im Labor ab.',
      opts: [
        { t: 'Rund 10 %, der Rest ist vor allem Infrarot.', ok: true, why: 'Es sind etwa 11 %. Der große Rest ist Infrarot, also Wärme. Darum wird eine Glühbirne so heiß und braucht viel Energie für wenig Licht.' },
        { t: 'Rund 50 %, Sichtbares und Infrarot halbe-halbe.', why: 'Lies den Wert ab: Bei 2900 K sind es nur etwa 11 %. Die Hälfte erreicht ein Strahler erst bei rund 6000 bis 7000 K.' },
        { t: 'Rund 90 %, weil der Körper ja hell leuchtet.', why: 'Hell leuchten heißt nicht, dass der Großteil sichtbar ist. Bei 2900 K liegt das Maximum im Infrarot, nur etwa 11 % sind sichtbar.' }
      ],
      hint: 'Stell 2900 K ein und schau auf „Anteil im Sichtbaren“.' },
    { type: 'set', lam: 380e-9,
      q: 'Stell die Temperatur ein, bei der das Maximum genau an der Grenze zum Ultraviolett liegt: $λ_{max} = 380\\,\\text{nm}$.',
      task: 'Im Labor kann man die Temperatur eines Schwarzen Strahlers einstellen. Gesucht ist die Temperatur, bei der das Strahlungsmaximum bei 380 nm liegt, also am Rand zum Ultraviolett (Wien: λmax·T = 2,9·10^−3 m·K).',
      done: '$T = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{3{,}8·10^{−7}\\,\\text{m}} ≈ 7600\\,\\text{K}$. Noch heißere Sterne haben ihr Maximum im Ultraviolett.' },
    { type: 'mc',
      q: 'Ein Stern hat 20 000 K, sein Strahlungsmaximum liegt bei 145 nm im Ultraviolett. Welchen Farbeindruck macht er? (Probier es im Labor aus.)',
      opts: [
        { t: 'Bläulich-weiß – im Sichtbaren überwiegt Blau.', ok: true, why: 'Im sichtbaren Fenster fällt die Kurve jetzt von Blau nach Rot ab. Blau überwiegt, aber alle Farben sind dabei: bläulich-weiß.' },
        { t: 'Unsichtbar – sein Maximum liegt ja im UV.', why: 'Das Maximum allein entscheidet nicht. Auch im Sichtbaren strahlt der Stern enorm viel – er ist hell und bläulich-weiß.' },
        { t: 'Violett – das Maximum liegt nahe beim Violett.', why: 'Das ist die Falle „Wien sagt die Farbe“. Den Eindruck macht das ganze sichtbare Stück der Kurve, nicht der Rand neben dem Maximum.' }
      ],
      hint: 'Stell 20 000 K ein und schau auf das Farbfeld und auf das sichtbare Stück der Kurve.' },
    { type: 'mc',
      q: 'Merk dir im Labor die Kurve bei 3000 K („Kurve merken“) und stell dann 6000 K ein. Was gilt für die beiden Strahlungskurven?',
      opts: [
        { t: 'Die 6000-K-Kurve liegt bei jeder Wellenlänge höher.', ok: true, why: 'Ein heißerer Strahler strahlt bei jeder Wellenlänge mehr. Die Kurven schneiden sich nie, nur das Maximum wandert nach links.' },
        { t: 'Sie kreuzen sich, im Infrarot liegt 3000 K höher.', why: 'Auch im Infrarot strahlt der heißere Körper mehr. Schau im Bereich 0–6 µm: Die gemerkte Kurve bleibt überall darunter.' },
        { t: 'Nur am Maximum ist die heißere Kurve höher.', why: 'Die heißere Kurve ist überall höher, nicht nur am Maximum. Das siehst du, wenn beide Kurven zugleich im Bild sind.' }
      ],
      hint: 'Mit „Kurve merken“ bleibt die alte Kurve gestrichelt stehen.' }
  ];

  registerMode('w7', 'labor', (root, ctx) => {
    const P = Store.data.parts['w7/labor'] || {};
    // laufender Durchgang wird fortgesetzt; nach dem Abschluss beginnen die Aufträge von vorn
    const state = Number.isInteger(P.i) && P.i < TASKS.length ? { i: P.i, mistakes: P.mistakes || 0, log: P.log || [] } : { i: 0, mistakes: 0, log: [] };
    let T = clamp(+P.T || 5800, T_MIN, T_MAX), range = RANGES.some(r => r.id === P.range) ? P.range : 2, ref = Number.isFinite(+P.ref) && P.ref ? +P.ref : null;
    const save = () => { Store.data.parts['w7/labor'] = { i: state.i, mistakes: state.mistakes, log: state.log, T, range, ref }; Store.save(); };

    root.append(h('p', { class: 'muted w7-intro', html: rich('Ein **Schwarzer Strahler** schluckt alles Licht, das auf ihn fällt, und strahlt nur nach seiner **Temperatur**. Glühendes Eisen und Sterne kommen dem recht nahe. Dreh am Regler und beobachte Kurve, Maximum und Farbe.') }));

    /* ---------- Bühne ---------- */
    const stageWrap = h('div', { class: 'w7-stage' });
    const readout = h('div', { class: 'w7-readout' });
    const swatch = h('div', { class: 'w7-swatch', role: 'img' });
    const swWord = h('div', { class: 'w7-sw-word' });

    /* ---------- Regler ---------- */
    const showT = v => { const t = Math.round(Math.pow(10, v)); return `${fmt(t, 0)} K (${fmt(t - 273, 0)} °C)`; };
    const sl = slider({ id: 'w7-T', label: 'Temperatur $T$', min: Math.log10(T_MIN).toFixed(3), max: Math.log10(T_MAX).toFixed(3), step: .001, value: Math.log10(T), show: showT, oninput: v => { setT(Math.round(Math.pow(10, v)), false); } });
    const fine = h('div', { class: 'row' },
      h('button', { class: 'btn small', type: 'button', onclick: () => setT(Math.round(T / 1.01)) }, 'T − 1 %'),
      h('button', { class: 'btn small', type: 'button', onclick: () => setT(Math.round(T * 1.01)) }, 'T + 1 %'));
    const presets = h('div', { class: 'seg', role: 'group', 'aria-label': 'Beispiele' }, ...PRESETS.map(([n, t]) => h('button', { class: 'chip', type: 'button', onclick: () => { setT(t); Sound.play('click'); } }, `${n} (${fmt(t, 0)} K)`)));
    const rangeSeg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Bereich der Wellenlänge' });
    RANGES.forEach(r => {
      const c = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(range === r.id) }, r.label);
      c.addEventListener('click', () => { range = r.id; $$('.chip', rangeSeg).forEach(x => x.setAttribute('aria-pressed', 'false')); c.setAttribute('aria-pressed', 'true'); dirty = true; save(); Sound.play('click'); });
      rangeSeg.append(c);
    });
    const pinBtn = h('button', { class: 'btn small', type: 'button' });
    const pinLabel = () => { pinBtn.textContent = ref ? `Vergleich löschen (${fmt(ref, 0)} K)` : 'Kurve merken (Vergleich)'; };
    pinBtn.addEventListener('click', () => { ref = ref ? null : T; pinLabel(); dirty = true; save(); Sound.play('click'); });
    pinLabel();

    /* ---------- Raster: Handy eine Spalte (Kurve, Regler, Werte, Aufträge, mehr),
       breit zwei Spalten (Regler und Werte links, Auftrag rechts) ---------- */
    const qMount = h('div', { class: 'stack' });
    root.append(h('div', { class: 'w7-cq' }, h('div', { class: 'w7-lab' },
      h('div', { class: 'w7-a-stage' }, stageWrap),
      h('div', { class: 'w7-a-ctrl sheet stack-s' }, sl, fine),
      h('div', { class: 'w7-a-read stack-s' }, h('div', { class: 'w7-swrow' }, swatch, h('div', { class: 'stack-s grow' }, h('span', { class: 'pixel w7-sw-lab' }, 'Farbeindruck (berechnet)'), swWord)), readout),
      h('div', { class: 'w7-a-tasks stack-s' }, h('h3', { class: 'w7-sec-h' }, 'Aufträge'), qMount),
      h('div', { class: 'w7-a-more sheet stack-s' },
        h('span', { class: 'pixel w7-mini-h' }, 'Beispiele'), presets,
        h('span', { class: 'pixel w7-mini-h' }, 'Wellenlängen-Bereich der Achse'), rangeSeg,
        h('div', { class: 'row' }, pinBtn)))));
    root.append(
      why('**Was zeigt die Kurve?** Für jede Wellenlänge $λ$, wie viel Strahlung herauskommt. Das **Maximum** liegt bei $λ_{max} = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{T}$ (Wien). Wird $T$ größer, steigt die Kurve **überall** an und das Maximum wandert nach **links**.<br>**Farbeindruck:** Das Auge sieht nur das Stück von 380 nm bis 780 nm. Die Farbe wird aus genau diesem Stück berechnet (mit den Empfindlichkeitskurven des Auges, Norm CIE 1931). Die Helligkeit ist dabei angeglichen und Weiß ist Tageslicht. In Wirklichkeit ist ein heißer Körper viel heller; unter ca. 800 K ist das Glühen zu schwach, um es zu sehen. In einer dunklen Schmiede gewöhnt sich das Auge an das Glühen, darum wirkt sehr helles Eisen dort fast weiß.', 'Warum? (Kurve und Farbe)'),
      why('**Bonus: Planck’sches Strahlungsgesetz.** Die Kurve im Labor ist exakt berechnet: $B(λ,T) = \\frac{2hc^2}{λ^5}·\\frac{1}{e^{hc/(λkT)} − 1}$ mit dem Planck’schen Wirkungsquantum $h$, der Lichtgeschwindigkeit $c$ und der Boltzmann-Konstante $k$. Das brauchst du für die Schularbeit nicht – Wien reicht.<br>**Bonus: Stefan-Boltzmann.** Die gesamte abgestrahlte Leistung pro Fläche wächst mit $T^4$: doppelt so heiß heißt 16-mal so viel Strahlung.', 'Bonus: Formeln hinter der Kurve'));

    /* ---------- Zeichnen ---------- */
    const S2 = makeCanvas(stageWrap, .58, 380);
    let dirty = true, lastW = 0, lastH = 0;
    // makeCanvas setzt bei jeder Größenmeldung die Leinwand zurück (auch ohne neue Größe): dann neu zeichnen
    const ro = window.ResizeObserver ? new ResizeObserver(() => { dirty = true; }) : null;
    if (ro) ro.observe(stageWrap);
    function colors() { return { text: cssVar('--text'), ink: cssVar('--ink'), red: cssVar('--red'), pencil: cssVar('--pencil'), paper: cssVar('--paper'), grid: cssVar('--grid'), hl: cssVar('--hl'), sheet: cssVar('--sheet') }; }
    function draw() {
      const c = S2.ctx, W = S2.w, Hh = S2.h, k = colors();
      const m = { l: 30, r: 12, t: 30, b: 40 };
      const pw = W - m.l - m.r, ph = Hh - m.t - m.b;
      const lamMax = range * 1e-6;
      const X = lam => m.l + pw * lam / lamMax;
      c.clearRect(0, 0, W, Hh);
      c.fillStyle = k.paper; c.fillRect(0, 0, W, Hh);
      const norm = Math.max(S.peakHeight(T), ref ? S.peakHeight(ref) : 0);
      const Y = v => m.t + ph * (1 - Math.min(1.06, v / norm));
      // sichtbares Band
      const xa = X(S.VIS[0]), xb = X(S.VIS[1]);
      c.fillStyle = k.hl; c.globalAlpha = .45; c.fillRect(xa, m.t - 4, xb - xa, ph + 4); c.globalAlpha = 1;
      // Regenbogen unter der Kurve
      const step = Math.max(1, Math.round(4 * range / 2));
      for (let nm = 380; nm < 780; nm += step) {
        const y = Y(S.planck((nm + step / 2) * 1e-9, T));
        c.fillStyle = S.spectralColor(nm + step / 2);
        c.fillRect(X(nm * 1e-9), y, Math.max(1, X(step * 1e-9) - X(0) + .6), m.t + ph - y);
      }
      // Achsen
      c.strokeStyle = k.text; c.lineWidth = 2;
      c.beginPath(); c.moveTo(m.l, m.t - 6); c.lineTo(m.l, m.t + ph); c.lineTo(m.l + pw + 4, m.t + ph); c.stroke();
      c.font = '12px "STIX Two Text", serif'; c.fillStyle = k.text; c.textAlign = 'center';
      for (const t of RANGES.find(r => r.id === range).ticks) {
        const x = X(t * 1e-6);
        c.beginPath(); c.moveTo(x, m.t + ph); c.lineTo(x, m.t + ph + 5); c.stroke();
        c.fillText(fmt(t, 1), x, m.t + ph + 17);
      }
      c.font = '13px "Patrick Hand", cursive'; c.fillStyle = k.pencil;
      c.fillText('Wellenlänge λ in µm', m.l + pw / 2, Hh - 6);
      c.save(); c.translate(12, m.t + ph / 2); c.rotate(-Math.PI / 2); c.fillText('Strahlung (relativ)', 0, 0); c.restore();
      c.fillStyle = k.text; c.textAlign = 'center';
      c.fillText('sichtbar', (xa + xb) / 2 > m.l + 26 ? (xa + xb) / 2 : m.l + 26, m.t - 9);
      c.textAlign = 'right'; c.fillText('Infrarot →', m.l + pw, m.t + 12);
      if (xa - m.l > 34) { c.textAlign = 'center'; c.fillText('UV', (m.l + xa) / 2, m.t + 12); }
      // Vergleichskurve
      const path = (TT, col, dash) => {
        c.save(); c.strokeStyle = col; c.lineWidth = dash ? 2 : 2.6; if (dash) c.setLineDash([6, 5]);
        c.beginPath();
        const n = Math.max(120, Math.round(pw));
        for (let i = 0; i <= n; i++) { const lam = Math.max(1e-9, lamMax * i / n); const y = Y(S.planck(lam, TT)); if (i) c.lineTo(m.l + pw * i / n, y); else c.moveTo(m.l, y); }
        c.stroke(); c.restore();
      };
      if (ref) {
        path(ref, k.pencil, true);
        const lr = S.wienPeak(ref);
        c.font = '12px "Patrick Hand", cursive'; c.fillStyle = k.pencil; c.textAlign = 'left';
        const xl = Math.min(X(Math.min(lr, lamMax)) + 4, m.l + pw - 90);
        c.fillText(`Vergleich ${fmt(ref, 0)} K`, Math.max(m.l + 4, xl), Math.max(m.t + 26, Y(S.peakHeight(ref)) - 6));
      }
      path(T, k.red, false);
      // Maximum nach Wien
      const lp = S.wienPeak(T);
      c.fillStyle = k.ink;
      if (lp <= lamMax) {
        const x = X(lp), y = Y(S.peakHeight(T));
        c.save(); c.strokeStyle = k.ink; c.lineWidth = 1.6; c.setLineDash([4, 4]);
        c.beginPath(); c.moveTo(x, y); c.lineTo(x, m.t + ph); c.stroke(); c.restore();
        c.beginPath(); c.arc(x, y, 4, 0, Math.PI * 2); c.fill();
        const right = x > m.l + pw - 120;
        lmaxLabel(c, x + (right ? -8 : 8), Math.max(m.t + 14, y + 4), ` = ${W7.fmtLam(lp)}`, right ? 'right' : 'left');
      } else {
        lmaxLabel(c, m.l + pw, m.t + ph / 2, ` = ${W7.fmtLam(lp)} →`, 'right');
        c.font = '12px "Patrick Hand", cursive'; c.fillStyle = k.pencil; c.textAlign = 'right';
        c.fillText('(außerhalb: Bereich umschalten)', m.l + pw, m.t + ph / 2 + 16);
      }
      c.textAlign = 'left';
    }
    /** „λmax = …“ mit tiefgestelltem max */
    function lmaxLabel(c, x, y, rest, align) {
      const big = '600 13px "STIX Two Text", serif', small = '600 9.5px "STIX Two Text", serif';
      c.font = big; const w1 = c.measureText('λ').width, w3 = c.measureText(rest).width;
      c.font = small; const w2 = c.measureText('max').width;
      let x0 = align === 'right' ? x - (w1 + w2 + w3) : x;
      c.textAlign = 'left';
      // Hintergrund, damit die Beschriftung über der Kurve lesbar bleibt
      c.save(); c.fillStyle = cssVar('--paper'); c.globalAlpha = .85;
      c.fillRect(x0 - 3, y - 13, w1 + w2 + w3 + 6, 20); c.restore();
      c.fillStyle = cssVar('--ink');
      c.font = big; c.fillText('λ', x0, y);
      c.font = small; c.fillText('max', x0 + w1, y + 3.5);
      c.font = big; c.fillText(rest, x0 + w1 + w2, y);
    }

    function readouts() {
      const lp = S.wienPeak(T), vf = S.visibleFraction(T), col = S.color(T);
      const vfTxt = vf * 100 >= 0.01 ? `${fmtSig(vf * 100, 2)} %` : vf * 100 >= 1e-9 ? `${fmtSci(vf * 100, 2)} %` : 'praktisch 0 %';
      swatch.style.background = T < 800 ? '#1a1a1a' : col.hex;
      swatch.setAttribute('aria-label', 'Farbeindruck: ' + S.colorWord(T));
      swWord.innerHTML = rich(`**${S.colorWord(T)}**` + (T < 800 ? ' – unter ca. 800 K ist das Glühen zu schwach zum Sehen. Das Feld bleibt dunkel.' : ''));
      const rows = [
        ['Temperatur $T$', `${fmt(T, 0)} K`, `= ${fmt(T - 273, 0)} °C`],
        ['Maximum $λ_{max}$ (Wien)', W7.fmtLam(lp), S.BAND_NAME[S.band(lp)]],
        ['Anteil im Sichtbaren', vfTxt, '380–780 nm'],
        ['Bonus: Strahlung gesamt ($∼T^4$)', `${fmtSig(Math.pow(T / 5800, 4), 2)} × Sonne`, 'pro Fläche']
      ];
      readout.innerHTML = `<div class="tbl-wrap"><table class="vals"><tbody>${rows.map(([a, b, n]) => `<tr><td>${rich(a)}<br><small class="muted">${n}</small></td><td class="v">${b}</td></tr>`).join('')}</tbody></table></div>`;
      ctx.setHelp({ task: 'Schwarzer-Strahler-Labor: Temperatur eines idealen Strahlers einstellen, Strahlungskurve, Lage des Maximums (Wien: λmax·T = 2,9·10^−3 m·K) und Farbeindruck beobachten.', values: { T: `${fmt(T, 0)} K`, 'λmax': W7.fmtLam(lp), 'Anteil sichtbar': vfTxt, Farbeindruck: S.colorWord(T), Vergleichskurve: ref ? `${fmt(ref, 0)} K` : 'keine' } });
    }
    let saveTimer = 0;
    function setT(t, moveSlider = true) {
      T = clamp(Math.round(t), T_MIN, T_MAX);
      if (moveSlider) sl.set(Math.log10(T));
      dirty = true;
      readouts();
      clearTimeout(saveTimer); saveTimer = setTimeout(save, 400);
    }
    const stop = loop(() => {
      if (!dirty && S2.w === lastW && S2.h === lastH) return;
      dirty = false; lastW = S2.w; lastH = S2.h;
      draw();
    });

    /* ---------- Fragen-Stapel ---------- */
    function makeSet(i, Tk, done) {
      const card = qcard({ q: Tk.q, label: 'Auftrag', ctx: { task: Tk.task } });
      const fb = h('div', { class: 'stack-s' });
      const btn = h('button', { class: 'btn primary', type: 'button' }, 'Einstellung prüfen');
      let mis = 0, ok = false;
      btn.addEventListener('click', () => {
        if (ok) return;
        const lp = S.wienPeak(T), dev = lp / Tk.lam - 1;
        fb.innerHTML = '';
        const tried = `T = ${fmt(T, 0)} K (λmax = ${plain(W7.fmtLam(lp))})`;
        card._ask.tries.push({ t: tried, ok: Math.abs(dev) <= .02 });
        if (Math.abs(dev) <= .02) {
          ok = true; btn.disabled = true;
          askCtx(card, { solved: true, feedback: plain(Tk.done) });
          fb.append(feedback(true, { title: mis ? 'Jetzt stimmt’s!' : 'Richtig eingestellt!', body: Tk.done }));
          stamp(card, true); Sound.play('ok');
          done(mis, { tries: W7.triesOf(card) });
          return;
        }
        mis++;
        const dir = dev > 0 ? 'Das Maximum liegt noch zu weit **rechts** (zu lange Wellenlänge): Die Temperatur muss **höher**.' : 'Das Maximum liegt zu weit **links** (zu kurze Wellenlänge): Die Temperatur muss **niedriger**.';
        const hint = mis >= 2 ? `Rechne mit Wien: $T = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{λ_{max}}$, $λ_{max}$ in Metern. Dann mit „T − 1 %“ und „T + 1 %“ fein einstellen.` : 'Je heißer, desto weiter links liegt das Maximum.';
        askCtx(card, { feedback: plain(`Bei T = ${fmt(T, 0)} K liegt λmax bei ${W7.fmtLam(lp)}. ${dir}`) });
        fb.append(feedback(false, { title: 'Noch nicht.', reason: `Bei $T = ${fmt(T, 0)}\\,\\text{K}$ liegt $λ_{max}$ bei ${W7.fmtLam(lp)}. ${dir}`, hint }));
        stamp(card, false); Sound.play('no');
      });
      card.add(h('div', { class: 'row' }, btn), fb);
      return card;
    }
    function makeMc(i, Tk, done) {
      const card = mcq({ q: Tk.q, label: 'Auftrag', opts: Tk.opts, hint: Tk.hint, onDone: (f, m) => done(m, { tries: W7.triesOf(card) }) });
      return card;
    }
    W7.seq({
      mount: qMount, label: 'Auftrag', total: TASKS.length, state, save,
      make: (i, done) => (TASKS[i].type === 'set' ? makeSet(i, TASKS[i], done) : makeMc(i, TASKS[i], done)),
      solved: (i, rec) => {
        const Tk = TASKS[i];
        if (Tk.type === 'set') return W7.solvedCard({ q: Tk.q, label: 'Auftrag', answer: `T ≈ ${fmt(Math.round(S.wienT(Tk.lam) / 10) * 10, 0)} K`, why: Tk.done, tries: rec.tries, task: Tk.task });
        const right = Tk.opts.find(o => o.ok);
        return W7.solvedCard({ q: Tk.q, label: 'Auftrag', answer: right.t, why: right.why, tries: rec.tries });
      },
      onAll: () => {
        ctx.finish(starsFrom(state.mistakes, 1, 3), `Labor geschafft! ${state.mistakes ? state.mistakes + ' Fehlversuch(e).' : 'Alle Aufträge auf Anhieb.'} Jetzt rechnest du im Wien-Rechner selbst.`);
        Progress.clearPart('w7', 'labor');
        // Reglerstellung bleibt, die Aufträge beginnen beim nächsten Mal von vorn
        Store.data.parts['w7/labor'] = { T, range, ref };
        Store.save();
      }
    });
    if (ctx.done()) qMount.prepend(h('p', { class: 'muted', html: rich('Schon geschafft – die Aufträge kannst du hier noch einmal durchspielen.') }));

    setT(T);
    return () => { stop(); S2.dispose(); if (ro) ro.disconnect(); clearTimeout(saveTimer); };
  });

  W7.data.labor = TASKS;
})();
