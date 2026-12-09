'use strict';
/* =====================================================================
   Welt 7 · Modus 2: Schwarzer-Strahler-Labor
   Temperaturregler (logarithmisch, dazu ±1 %-Feinschritte), Planck-Kurve
   mit sichtbarem Bereich, Lage des Maximums nach Wien, berechneter
   Farbeindruck (CIE → sRGB), Anteil im Sichtbaren, Vergleichskurve.
   Laptop: Kurve und Werte links (labSplit), Regler und Aufträge rechts.
   ===================================================================== */
(() => {
  const S = KKStar;
  const T_MIN = 300, T_MAX = 40000;
  const RANGES = [{ id: 2, label: '0–2 µm', ticks: [0.5, 1, 1.5, 2] }, { id: 6, label: '0–6 µm', ticks: [1, 2, 3, 4, 5, 6] }, { id: 30, label: '0–30 µm', ticks: [5, 10, 15, 20, 25, 30] }];
  const PRESETS = [['Mensch', 310], ['Heizspirale', 1100], ['Glühfaden', 2800], ['Sonne', 5800], ['Sirius A', 9900], ['Rigel', 12100], ['heißer Stern', 25000]];
  const TOL = 0.02; // erlaubte Abweichung von λ_max beim Einstellen (wie die Rundung der Konstante)

  /* Aufträge: set = Temperatur einstellen (Toleranz 2 % auf λ_max), mc = Beobachtung im Labor.
     q = Text am Schirm (darf das Labor nennen), task = eigenständige Aufgabe für Claude (ohne Bedienwörter). */
  const TASKS = [
    { type: 'set', lam: 1000e-9,
      q: 'Stell die Temperatur so ein, dass das Strahlungsmaximum bei $λ_{max} = 1000\\,\\text{nm} = 1\\,\\text{µm}$ liegt. (Das ist ungefähr ein Glühfaden.)',
      task: 'Ein Schwarzer Strahler soll sein Strahlungsmaximum bei λmax = 1000 nm = 1 µm haben. Welche Temperatur muss er haben? (Wien: λmax·T = 2,9·10^−3 m·K)',
      done: 'Bei $T = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{10^{−6}\\,\\text{m}} = 2900\\,\\text{K}$ liegt das Maximum bei 1 µm – im Infrarot.' },
    { type: 'mc',
      q: 'Ein Schwarzer Strahler hat 2900 K, sein Maximum liegt bei 1000 nm. Welcher Anteil seiner Strahlung liegt im sichtbaren Bereich (380–780 nm)? Lies den Anteil im Labor ab.',
      task: 'Ein Schwarzer Strahler hat 2900 K, sein Strahlungsmaximum liegt bei 1000 nm. Welcher Anteil seiner gesamten Strahlung liegt im sichtbaren Bereich von 380 bis 780 nm?',
      opts: [
        { t: 'Rund 10 %, der Rest ist vor allem Infrarot.', ok: true, why: 'Es sind etwa 11 %. Der große Rest ist Infrarot, also Wärme. Darum wird eine Glühbirne so heiß und braucht viel Energie für wenig Licht.' },
        { t: 'Rund 50 %, Sichtbares und Infrarot halbe-halbe.', why: 'Bei 2900 K sind es nur etwa 11 %. Die Hälfte erreicht ein Strahler erst bei rund 6000 bis 7000 K.' },
        { t: 'Rund 90 %, weil der Körper ja hell leuchtet.', why: 'Hell leuchten heißt nicht, dass der Großteil sichtbar ist. Bei 2900 K liegt das Maximum im Infrarot, nur etwa 11 % sind sichtbar.' }
      ],
      hint: 'Stell 2900 K ein und lies den Anteil im Sichtbaren ab.' },
    { type: 'set', lam: 380e-9,
      q: 'Stell die Temperatur ein, bei der das Maximum genau an der Grenze zum Ultraviolett liegt: $λ_{max} = 380\\,\\text{nm}$.',
      task: 'Ein Schwarzer Strahler soll sein Strahlungsmaximum genau an der Grenze zum Ultraviolett haben, bei λmax = 380 nm. Welche Temperatur muss er haben? (Wien: λmax·T = 2,9·10^−3 m·K)',
      done: '$T = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{3{,}8·10^{−7}\\,\\text{m}} ≈ 7600\\,\\text{K}$. Noch heißere Sterne haben ihr Maximum im Ultraviolett.' },
    { type: 'mc',
      q: 'Ein Stern hat 20 000 K, sein Strahlungsmaximum liegt bei 145 nm im Ultraviolett. Welchen Farbeindruck macht er? (Probier es im Labor aus.)',
      task: 'Ein Stern hat eine Oberflächentemperatur von 20 000 K, sein Strahlungsmaximum liegt bei 145 nm im Ultraviolett. Welchen Farbeindruck macht er für das Auge?',
      opts: [
        { t: 'Bläulich-weiß – im Sichtbaren überwiegt Blau.', ok: true, why: 'Im sichtbaren Fenster fällt die Kurve jetzt von Blau nach Rot ab. Blau überwiegt, aber alle Farben sind dabei: bläulich-weiß.' },
        { t: 'Unsichtbar – sein Maximum liegt ja im UV.', why: 'Das Maximum allein entscheidet nicht. Auch im Sichtbaren strahlt der Stern enorm viel – er ist hell und bläulich-weiß.' },
        { t: 'Violett – das Maximum liegt nahe beim Violett.', why: 'Das ist die Falle „Wien sagt die Farbe“. Den Eindruck macht das ganze sichtbare Stück der Kurve, nicht der Rand neben dem Maximum.' }
      ],
      hint: 'Stell 20 000 K ein und schau auf den Farbeindruck und auf das sichtbare Stück der Kurve.' },
    { type: 'mc',
      q: 'Merk dir die Kurve bei 3000 K („Kurve merken“) und stell dann 6000 K ein. Was gilt für die beiden Strahlungskurven?',
      task: 'Zwei Schwarze Strahler haben 3000 K und 6000 K. Man vergleicht ihre Strahlungskurven (Strahlung über der Wellenlänge) im selben Diagramm. Was gilt für die beiden Kurven?',
      opts: [
        { t: 'Die 6000-K-Kurve liegt bei jeder Wellenlänge höher.', ok: true, why: 'Ein heißerer Strahler strahlt bei jeder Wellenlänge mehr. Die Kurven schneiden sich nie, nur das Maximum wandert nach links.' },
        { t: 'Sie kreuzen sich, im Infrarot liegt 3000 K höher.', why: 'Auch im Infrarot strahlt der heißere Körper mehr. Im Bereich 0–6 µm sieht man: Die 3000-K-Kurve bleibt überall darunter.' },
        { t: 'Nur am Maximum ist die heißere Kurve höher.', why: 'Die heißere Kurve ist überall höher, nicht nur am Maximum. Das sieht man, wenn beide Kurven zugleich im Bild sind.' }
      ],
      hint: 'Lass die Kurve bei 3000 K als Vergleich gestrichelt stehen und stell dann 6000 K ein.' }
  ];

  registerMode('w7', 'labor', (root, ctx) => {
    const P = Store.data.parts['w7/labor'] || {};
    let T = clamp(Math.round(+P.T) || 5800, T_MIN, T_MAX), range = RANGES.some(r => r.id === P.range) ? P.range : 2, ref = Number.isFinite(+P.ref) && P.ref ? clamp(+P.ref, T_MIN, T_MAX) : null;
    let F = null;

    root.append(h('p', { class: 'muted w7-intro', html: rich('Ein **Schwarzer Strahler** schluckt alles Licht, das auf ihn fällt, und strahlt nur nach seiner **Temperatur**. Glühendes Eisen und Sterne kommen dem recht nahe. Dreh am Regler und beobachte Kurve, Maximum und Farbe.') }));

    /* ---------- Bühne und Werte ---------- */
    const stageWrap = h('div', { class: 'w7-stage' });
    const readout = h('div', { class: 'w7-readout' });
    const swatch = h('div', { class: 'w7-swatch', role: 'img' });
    const swWord = h('div', { class: 'w7-sw-word' });

    /* ---------- Regler ---------- */
    const showT = v => { const t = Math.round(Math.pow(10, v)); return `${fmt(t, 0)} K (${fmt(t - 273, 0)} °C)`; };
    const sl = slider({ id: 'w7-T', label: 'Temperatur $T$', min: Math.log10(T_MIN).toFixed(3), max: Math.log10(T_MAX).toFixed(3), step: .001, value: Math.log10(T), show: showT, oninput: v => { setT(Math.round(Math.pow(10, v)), false); } });
    const fine = h('div', { class: 'row' },
      h('button', { class: 'btn small', type: 'button', 'aria-label': 'Temperatur 1 Prozent niedriger', onclick: () => setT(Math.round(T / 1.01), true, true) }, 'T − 1 %'),
      h('button', { class: 'btn small', type: 'button', 'aria-label': 'Temperatur 1 Prozent höher', onclick: () => setT(Math.round(T * 1.01), true, true) }, 'T + 1 %'));
    const presets = h('div', { class: 'seg', role: 'group', 'aria-label': 'Beispiele' }, ...PRESETS.map(([n, t]) => h('button', { class: 'chip', type: 'button', onclick: () => { setT(t, true, true); Sound.play('click'); } }, `${n} (${fmt(t, 0)} K)`)));
    const rangeSeg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Bereich der Wellenlänge' });
    RANGES.forEach(r => {
      const c = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(range === r.id) }, r.label);
      c.addEventListener('click', () => { range = r.id; $$('.chip', rangeSeg).forEach(x => x.setAttribute('aria-pressed', 'false')); c.setAttribute('aria-pressed', 'true'); dirty = true; save(); Sound.play('click'); });
      rangeSeg.append(c);
    });
    const pinBtn = h('button', { class: 'btn small', type: 'button' });
    const pinLabel = () => { pinBtn.textContent = ref ? `Vergleich löschen (${fmt(ref, 0)} K)` : 'Kurve merken (Vergleich)'; };
    pinBtn.addEventListener('click', () => { ref = ref ? null : T; pinLabel(); dirty = true; readouts(); save(); Sound.play('click'); });
    pinLabel();

    /* Zwischenstand: Reglerstellung gehört zum Fragen-Zwischenstand (flow, extra); ohne laufenden Durchgang nichts speichern */
    const save = () => { if (F) F.persist(); };

    /* ---------- Aufbau: Handy untereinander (Kurve, Regler, Werte, Aufträge, Beispiele),
       Laptop links Kurve und Werte, rechts Regler, Aufträge und Beispiele ---------- */
    const ctrl = h('div', { class: 'sheet stack-s w7-ctrl' }, sl, fine,
      h('span', { class: 'pixel w7-mini-h' }, 'Wellenlängen-Bereich der Achse'), rangeSeg, h('div', { class: 'row' }, pinBtn));
    const read = h('div', { class: 'stack-s' }, h('div', { class: 'w7-swrow' }, swatch, h('div', { class: 'stack-s grow' }, h('span', { class: 'pixel w7-sw-lab' }, 'Farbeindruck (berechnet)'), swWord)), readout);
    const tasks = h('div', { class: 'stack-s' }, h('h3', { class: 'w7-sec-h' }, 'Aufträge'));
    const more = h('div', { class: 'sheet stack-s' }, h('span', { class: 'pixel w7-mini-h' }, 'Beispiele'), presets,
      h('p', { class: 'muted small-note' }, 'Ton-Spielerei: Das Knistern wird mit der Temperatur höher. Das ist nur zum Hören gedacht, kein physikalischer Zusammenhang.'));
    root.append(labSplit([stageWrap, read], [ctrl, tasks, more], [stageWrap, ctrl, read, tasks, more]));
    root.append(
      why('**Was zeigt die Kurve?** Für jede Wellenlänge $λ$, wie viel Strahlung herauskommt. Das **Maximum** liegt bei $λ_{max} = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{T}$ (Wien). Wird $T$ größer, steigt die Kurve **überall** an und das Maximum wandert nach **links**.<br>**Farbeindruck:** Das Auge sieht nur das Stück von 380 nm bis 780 nm. Die Farbe wird aus genau diesem Stück berechnet (mit den Empfindlichkeitskurven des Auges, Norm CIE 1931). Die Helligkeit ist dabei angeglichen und Weiß ist Tageslicht. In Wirklichkeit ist ein heißer Körper viel heller; unter ca. 800 K ist das Glühen zu schwach, um es zu sehen. In einer dunklen Schmiede gewöhnt sich das Auge an das Glühen, darum wirkt sehr helles Eisen dort fast weiß.', 'Warum? (Kurve und Farbe)'),
      why('**Bonus: Planck’sches Strahlungsgesetz.** Die Kurve im Labor ist exakt berechnet: $B(λ,T) = \\frac{2hc^2}{λ^5}·\\frac{1}{e^{hc/(λkT)} − 1}$ mit dem Planck’schen Wirkungsquantum $h$, der Lichtgeschwindigkeit $c$ und der Boltzmann-Konstante $k$. Das brauchst du für die Schularbeit nicht – Wien reicht.<br>**Bonus: Stefan-Boltzmann.** Die gesamte abgestrahlte Leistung pro Fläche wächst mit $T^4$: doppelt so heiß heißt 16-mal so viel Strahlung.', 'Bonus: Formeln hinter der Kurve'));

    /* ---------- Zeichnen (nur bei Änderungen; Farben bei jedem Zeichnen neu aus dem Theme) ---------- */
    const lab = () => !!(stageWrap.closest('.lab-split') && stageWrap.closest('.lab-split').offsetWidth >= 820);
    const S2 = makeCanvas(stageWrap, .62, () => (lab() ? 340 : 380));
    let dirty = true;
    function colors() { return { text: cssVar('--text'), ink: cssVar('--ink'), red: cssVar('--red'), pencil: cssVar('--pencil'), paper: cssVar('--paper'), hl: cssVar('--hl') }; }
    function draw() {
      dirty = false;
      const c = S2.ctx, W = S2.w, Hh = S2.h, k = colors();
      const narrow = W < 420;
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
      c.textAlign = 'right'; c.fillText('Infrarot →', m.l + pw, m.t - 9);
      if (xa - m.l > 34) { c.textAlign = 'center'; c.fillText('UV', (m.l + xa) / 2, m.t - 9); }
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
        const label = `Vergleich ${fmt(ref, 0)} K`;
        const wl = c.measureText(label).width;
        const xl = clamp(X(Math.min(lr, lamMax)) + 6, m.l + 4, m.l + pw - wl - 2);
        const yl = clamp(Y(S.peakHeight(ref)) - 6, m.t + 26, m.t + ph - 6);
        c.save(); c.fillStyle = k.paper; c.globalAlpha = .8; c.fillRect(xl - 2, yl - 11, wl + 4, 15); c.restore();
        c.fillStyle = k.pencil; c.fillText(label, xl, yl);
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
        const right = x > m.l + pw - (narrow ? 104 : 120);
        lmaxLabel(c, k, x + (right ? -8 : 8), Math.max(m.t + 14, y + 4), ` = ${W7.fmtLam(lp)}`, right ? 'right' : 'left');
      } else {
        lmaxLabel(c, k, m.l + pw, m.t + ph / 2, ` = ${W7.fmtLam(lp)} →`, 'right');
        c.font = '12px "Patrick Hand", cursive'; c.fillStyle = k.pencil; c.textAlign = 'right';
        // oben rechts, unter dem Zeilenkopf: dort läuft die Kurve nie (sie ist bei 1,06 · Maximum gekappt, das Maximum liegt außerhalb)
        c.save(); c.lineWidth = 4; c.lineJoin = 'round'; c.strokeStyle = k.paper; c.strokeText('(außerhalb: Bereich umschalten)', m.l + pw, m.t + 14); c.restore();
        c.fillText('(außerhalb: Bereich umschalten)', m.l + pw, m.t + 14);
      }
      c.textAlign = 'left';
    }
    S2.onResize = draw; // neue Breite (z. B. Formelheft-Spalte): sofort neu zeichnen
    /** „λmax = …“ mit tiefgestelltem max, auf hellem Grund */
    function lmaxLabel(c, k, x, y, rest, align) {
      const big = '600 13px "STIX Two Text", serif', small = '600 9.5px "STIX Two Text", serif';
      c.font = big; const w1 = c.measureText('λ').width, w3 = c.measureText(rest).width;
      c.font = small; const w2 = c.measureText('max').width;
      const x0 = align === 'right' ? x - (w1 + w2 + w3) : x;
      c.textAlign = 'left';
      c.save(); c.fillStyle = k.paper; c.globalAlpha = .85;
      c.fillRect(x0 - 3, y - 13, w1 + w2 + w3 + 6, 20); c.restore();
      c.fillStyle = k.ink;
      c.font = big; c.fillText('λ', x0, y);
      c.font = small; c.fillText('max', x0 + w1, y + 3.5);
      c.font = big; c.fillText(rest, x0 + w1 + w2, y);
    }

    function readouts(fromT = null) {
      const lp = S.wienPeak(T), vf = S.visibleFraction(T), col = S.color(T);
      const vfTxt = vf * 100 >= 0.01 ? `${fmtSig(vf * 100, 2)} %` : vf * 100 >= 1e-9 ? `${fmtSci(vf * 100, 2)} %` : 'praktisch 0 %';
      swatch.style.background = T < 800 ? '#1a1a1a' : col.hex;
      swatch.classList.toggle('hot', T >= 800);
      swatch.setAttribute('aria-label', 'Farbeindruck: ' + S.colorWord(T));
      swWord.innerHTML = rich(`**${S.colorWord(T)}**` + (T < 800 ? ' – unter ca. 800 K ist das Glühen zu schwach zum Sehen. Das Feld bleibt dunkel.' : ''));
      const rows = [
        ['Temperatur $T$', `${fmt(T, 0)} K`, `= ${fmt(T - 273, 0)} °C`],
        ['Maximum $λ_{max}$ (Wien)', W7.fmtLam(lp), S.BAND_NAME[S.band(lp)]],
        ['Anteil im Sichtbaren', vfTxt, '380–780 nm'],
        ['Bonus: Strahlung gesamt ($∼T^4$)', `${fmtSig(Math.pow(T / 5800, 4), 2)} × Sonne`, 'pro Fläche']
      ];
      readout.innerHTML = `<div class="tbl-wrap"><table class="vals"><tbody>${rows.map(([a, b, n]) => `<tr><td>${rich(a)} <small class="muted w7-vnote">${n}</small></td><td class="v">${b}</td></tr>`).join('')}</tbody></table></div>`;
      // Zahl zählt kurz hoch (nur Beispiele und ±1 %, nicht beim Ziehen); reine Deko, T selbst steht schon
      if (fromT != null && fromT !== T && typeof Fx !== 'undefined') Fx.countUp(readout.querySelector('td.v'), fromT, T, { ms: 150, tick: false, fmt: v => `${fmt(Math.round(v), 0)} K` });
      ctx.setHelp({ task: 'Ein idealer Schwarzer Strahler mit einstellbarer Temperatur: Strahlungskurve, Lage des Maximums (Wien: λmax·T = 2,9·10^−3 m·K) und Farbeindruck.', values: { T: `${fmt(T, 0)} K`, 'λmax': plain(W7.fmtLam(lp)), 'Anteil im Sichtbaren': vfTxt, Farbeindruck: S.colorWord(T), Vergleichskurve: ref ? `${fmt(ref, 0)} K` : 'keine' } });
    }
    let saveTimer = 0;
    function setT(t, moveSlider = true, anim = false) {
      const T0 = T;
      T = clamp(Math.round(t), T_MIN, T_MAX);
      if (moveSlider) sl.set(Math.log10(T));
      // Spielerei: Knistern, solange es sichtbar glüht; Temperatur → Tonhöhe ist KEIN physikalischer Zusammenhang
      if (T !== T0 && T >= 800) Sound.play('w7Crackle', { pitch: clamp(.6 + .5 * Math.log10(T / 800), .6, 1.6) });
      dirty = true;
      readouts(anim ? T0 : null);
      clearTimeout(saveTimer); saveTimer = setTimeout(save, 400);
    }
    const stop = loop(() => { if (dirty) draw(); });
    const offTheme = W7.onTheme(() => { dirty = true; });

    /* ---------- Aufträge (eine Frage pro Bildschirm) ---------- */
    function makeSet(Tk, done, api) {
      const answer = `T ≈ ${fmt(Math.round(S.wienT(Tk.lam) / 100) * 100, 0)} K`;
      if (done) return W7.solvedCard({ q: Tk.q, label: 'Auftrag', answer, why: Tk.done, tries: api.log || [], task: Tk.task });
      const card = qcard({ q: Tk.q, label: 'Auftrag', ctx: { task: Tk.task, lab: false } });
      card._ownMiss = true;
      const fb = h('div', { class: 'stack-s' });
      const btn = h('button', { class: 'btn primary', type: 'button' }, 'Einstellung prüfen');
      let mis = 0, ok = false;
      btn.addEventListener('click', () => {
        if (ok) return;
        const lp = S.wienPeak(T), dev = lp / Tk.lam - 1;
        fb.innerHTML = '';
        const tried = `T = ${fmt(T, 0)} K (λmax = ${plain(W7.fmtLam(lp))})`;
        if (Math.abs(dev) <= TOL) {
          ok = true; btn.disabled = true;
          askTry(card, tried, true, { solved: true, feedback: plain(Tk.done) });
          fb.append(feedback(true, { title: mis ? 'Jetzt stimmt’s!' : 'Richtig eingestellt!', body: Tk.done }));
          stamp(card, true);
          api.solved(card);
          return;
        }
        mis++;
        const dir = dev > 0 ? 'Das Maximum liegt noch zu weit **rechts** (zu lange Wellenlänge): Die Temperatur muss **höher**.' : 'Das Maximum liegt zu weit **links** (zu kurze Wellenlänge): Die Temperatur muss **niedriger**.';
        const hint = mis >= 2 ? 'Rechne mit Wien: $T = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{λ_{max}}$, $λ_{max}$ in Metern. Dann mit „T − 1 %“ und „T + 1 %“ fein einstellen.' : 'Je heißer, desto weiter links liegt das Maximum.';
        askTry(card, tried, false, { feedback: plain(`Bei T = ${fmt(T, 0)} K liegt λmax bei ${W7.fmtLam(lp)}. ${dir}`) });
        api.miss(1);
        fb.append(feedback(false, { title: 'Noch nicht.', reason: `Bei $T = ${fmt(T, 0)}\\,\\text{K}$ liegt $λ_{max}$ bei ${W7.fmtLam(lp)}. ${dir}`, hint }));
        stamp(card, false);
      });
      card.add(h('div', { class: 'row' }, btn), fb);
      return card;
    }
    F = W7.flow({
      ctx, mode: 'labor', total: TASKS.length, label: 'Auftrag', stars: [1, 3],
      extra: () => ({ T, range, ref }),
      again: () => ({ T, range, ref }),
      msg: m => `Labor geschafft! ${m ? `${m} Fehlversuch${m === 1 ? '' : 'e'}.` : 'Alle Aufträge auf Anhieb.'} Jetzt rechnest du im Wien-Rechner selbst.`,
      make: (i, done, api) => {
        const Tk = TASKS[i];
        if (Tk.type === 'set') return makeSet(Tk, done, api);
        const card = mcq({ q: Tk.q, label: 'Auftrag', opts: Tk.opts, hint: Tk.hint, task: Tk.task, done, onDone: () => api.solved(card) });
        askCtx(card, { lab: false }, false);
        return card;
      }
    });
    tasks.append(F.tally, F.el);

    setT(T);
    return () => { stop(); offTheme(); S2.dispose(); clearTimeout(saveTimer); };
  });

  W7.data.labor = TASKS;
})();
