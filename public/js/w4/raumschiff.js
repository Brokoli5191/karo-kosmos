'use strict';
/* =====================================================================
   Welt 4 · Modus 4: Raumschiff-Reise (Standardbeispiel: Sternreise)
   Stern in 8 Lj, v = 0,8 c. Beide Sichten nebeneinander, Tabelle
   ausfüllen, dann „Wie spät ist es auf der Erde, wenn ich ankomme?“
   mit der Auflösung 3,6 + 6,4 = 10.
   ===================================================================== */
(() => {
  const L0 = 8, B0 = .8;
  const T0 = KKLink.trip({ L0, beta: B0 });
  const jT = x => fmt(x, 2) + ' J';

  /* Tabelle: [Zeile, Einheit, Erdsystem, Besatzung, typische Fehler je Spalte] */
  const ROWS = [
    { k: 'Strecke Erde–Stern', u: 'Lj', earth: 8, crew: 4.8,
      err: { earth: [[4.8, 'Im Erdsystem ruhen Erde und Stern – dort gilt die Eigenlänge.']], crew: [[8, 'Strecke für die Besatzung nicht kontrahiert! Für sie fliegen Erde und Stern: $8/γ$.'], [40 / 3, 'Bewegte Längen werden kürzer: durch $γ$, nicht mal $γ$.']] } },
    { k: 'Reisedauer in diesem System', u: 'J', earth: 10, crew: 6,
      err: { earth: [[6, 'Das ist die Bordzeit. Im Erdsystem: $8\\,\\text{Lj} / 0{,}8\\,c$.'], [6.4, '$8·0{,}8$ – Zeit ist Weg **durch** Geschwindigkeit.']], crew: [[10, 'Die Besatzung fliegt die **kontrahierte** Strecke: $4{,}8 / 0{,}8$.'], [50 / 3, 'Mal $γ$ ist die falsche Richtung.']] } },
    { k: 'Schiffsuhr bei der Ankunft', u: 'J', earth: 6, crew: 6,
      err: { earth: [[10, 'Die Schiffsuhr ist im Erdsystem die bewegte Uhr: $10/γ$.']], crew: [[10, 'Die Schiffsuhr misst die Bordzeit (Eigenzeit).']] } },
    { k: 'Sternuhr bei der Ankunft', u: 'J', earth: 10, crew: 10,
      err: { earth: [[6, 'Die Sternuhr ruht im Erdsystem und ist mit der Erduhr synchron.']], crew: [[3.6, 'Das wäre die Erduhr. Was eine Uhr **bei** einem Ereignis zeigt, ist in jedem System gleich – die Sternuhr ist bei der Ankunft dabei.'], [6, 'Das zeigt die Schiffsuhr. Die Sternuhr steht direkt daneben – was sie anzeigt, kann man ablesen, und das hängt nicht vom System ab.']] } },
    { k: 'Erduhr „jetzt“ bei der Ankunft', u: 'J', earth: 10, crew: 3.6,
      err: { earth: [[3.6, 'Im Erdsystem sind Erd- und Sternuhr synchron: beide zeigen bei der Ankunft dasselbe.']], crew: [[10, 'Für die Besatzung läuft die Erduhr langsam: $6/γ$. „Jetzt auf der Erde“ ist relativ.'], [6, 'Das ist die Bordzeit. Die Erduhr ist für die Besatzung eine bewegte Uhr: $6/γ$.']] } }
  ];

  registerMode('w4', 'raumschiff', (root, ctx) => {
    const sv = Store.data.parts['w4/raumschiff'] || {};
    let step = !ctx.done() && Number.isInteger(sv.step) ? sv.step : 0;   // 0 Beobachten, 1 Tabelle, 2..4 Uhrzeit-Frage, 5 fertig
    let mistakes = !ctx.done() && Number.isInteger(sv.m) ? sv.m : 0;
    const okCells = new Set(!ctx.done() && Array.isArray(sv.ok) ? sv.ok : []);
    if (ctx.done()) step = 5;
    let mode = ctx.done() ? 1 : 0;
    let L = L0, beta = B0, p = 0, playing = !reduceMotion();

    const trip = () => KKLink.trip({ L0: L, beta });
    let T = trip();

    const tabBar = tabs([{ label: 'Reise & Tabelle', done: ctx.done() }, { label: 'Freies Spiel' }], i => { mode = i; setup(); }, mode);
    const stageWrap = h('div', { class: 'ship-wrap' });
    const missionBox = h('div', { class: 'sheet lined mission stack-s' });
    const valBox = h('div', { class: 'sheet stack-s' });

    const playBtn = h('button', { class: 'btn small primary', type: 'button' }, playing ? '❚❚ Pause' : '▶ Abspielen');
    playBtn.addEventListener('click', () => { if (!playing && p >= 1) p = 0; playing = !playing; playBtn.textContent = playing ? '❚❚ Pause' : '▶ Abspielen'; Sound.play('click'); });
    const againBtn = h('button', { class: 'btn small', type: 'button' }, '↺ Von vorn');
    againBtn.addEventListener('click', () => { p = 0; playing = true; playBtn.textContent = '❚❚ Pause'; Sound.play('click'); });
    const timeSlider = h('input', { type: 'range', min: 0, max: 1000, step: 1, value: 0, 'aria-label': 'Reisefortschritt' });
    timeSlider.addEventListener('input', () => { playing = false; p = +timeSlider.value / 1000; playBtn.textContent = '▶ Abspielen'; });
    const lSlider = slider({ id: 'rs-l', label: 'Entfernung $L_0$ (Erdsystem)', min: 1, max: 20, step: .5, value: L, show: x => fmt(x, 1) + ' Lj', oninput: x => { L = x; T = trip(); p = 0; renderValues(); } });
    const vSlider = slider({ id: 'rs-v', label: 'Geschwindigkeit $v$', min: .1, max: .99, step: .01, value: beta, show: b => fmt(b, 2) + ' c', oninput: b => { beta = b; T = trip(); p = 0; renderValues(); } });
    const freeCtl = h('div', { class: 'stack-s' }, lSlider, vSlider);
    const controls = h('div', { class: 'sheet stack-s' }, h('h3', {}, 'Steuerung'), h('div', { class: 'row' }, playBtn, againBtn),
      h('label', { class: 'pixel muted', style: { fontSize: '.8rem' } }, 'Reisefortschritt (ziehen zum Spulen)'), timeSlider, freeCtl,
      h('p', { class: 'muted', html: rich('Beide Bilder zeigen jeweils denselben Stand der **Schiffsuhr**. Links ruhen Erde und Stern, rechts (bzw. unten) ruht das Schiff.') }));

    root.append(
      h('div', { class: 'row' }, h('span', { class: 'std-badge' }, 'Standardbeispiel'), h('span', { class: 'muted' }, 'Kein Buchfoto im Projekt – Standard-Sternreise.')),
      profSays('Ein Stern in **8 Lichtjahren** Entfernung (Erdsystem), das Schiff fliegt mit $v = 0{,}8\\,c$, also $γ = \\frac{5}{3}$. Die Erde sagt: Flugzeit 10 Jahre, Bordzeit 6 Jahre. Die Besatzung sagt: Strecke nur 4,8 Lj, also 6 Jahre. Rechne mit Lj und Jahren: $c = 1$.', { scale: 2 }),
      tabBar, missionBox, stageWrap, controls, valBox,
      why('**Zwei Wege, ein Ergebnis.** Erdsicht: Die Schiffsuhr ist bewegt und geht langsam – **Zeitdilatation**: $τ = \\frac{10\\,\\text{J}}{γ} = 6$ J. Schiffssicht: Die Strecke Erde–Stern ist bewegt und verkürzt – **Längenkontraktion**: $\\frac{8\\,\\text{Lj}}{γ} = 4{,}8$ Lj, bei $0{,}8\\,c$ also 6 J. Das messbare Ergebnis (Schiffsuhr zeigt 6 J bei der Ankunft) ist dasselbe.', 'Warum liefern beide dasselbe?'),
      why('**Wie spät ist es auf der Erde?** Für die Besatzung laufen die Erduhren langsam: Bei der Ankunft zeigt die Erduhr „jetzt“ erst $\\frac{6}{γ} = 3{,}6$ J. Die Sternuhr direkt neben dem Schiff zeigt aber 10 J. Erd- und Sternuhr sind nur **im Erdsystem** synchronisiert. Vom Schiff aus geht die „hintere“ Uhr – die Sternuhr, hinten in Bewegungsrichtung von Erde und Stern – um $\\frac{v·L_0}{c^2} = 0{,}8·8 = 6{,}4$ J vor. $3{,}6 + 6{,}4 = 10$ ✓', 'Warum zeigt die Sternuhr 10 Jahre?'));

    /* ---------- Canvas ---------- */
    const S = makeCanvas(stageWrap, 1, 330);
    let cols = {};
    const readCols = () => { cols = { text: cssVar('--text'), ink: cssVar('--ink'), red: cssVar('--red'), pencil: cssVar('--pencil'), sheet: cssVar('--sheet'), paper: cssVar('--paper'), grid: cssVar('--grid'), ok: cssVar('--ok'), beam: cssVar('--beam') }; };
    readCols();
    const imgs = { rocket: Sprites.canvas('rocket'), earth: Sprites.canvas('earth'), sun: Sprites.canvas('sun') };

    function sprite(name, cx, cy, s, rot = 0) {
      const im = imgs[name]; if (!im) return;
      const c = S.ctx; c.save(); c.translate(cx, cy); if (rot) c.rotate(rot);
      c.drawImage(im, -im.width * s / 2, -im.height * s / 2, im.width * s, im.height * s); c.restore();
    }
    function panel(x0, y0, w, hh, which) {
      const c = S.ctx, tau = p * T.tau;
      c.save();
      c.fillStyle = '#141a33';
      c.beginPath(); if (c.roundRect) c.roundRect(x0, y0, w, hh, 7); else c.rect(x0, y0, w, hh); c.fill();
      c.clip();
      for (let k = 0; k < 26; k++) { c.fillStyle = '#fff6c9'; c.fillRect(x0 + (k * 67 + 13) % w, y0 + (k * 41 + 7) % hh, 2, 2); }
      const pad = 30, k = (w - 2 * pad) / L;
      const track = y0 + Math.max(86, hh * .5);
      const s = w > 300 ? 3 : 2;
      const accent = which === 'earth' ? '#a4b8ff' : '#ff8079';
      let xE, xS, xShip, readE, readS, head;
      if (which === 'earth') {
        const t = p * T.tEarth;
        xE = x0 + pad; xS = x0 + pad + L * k; xShip = xE + beta * t * k;
        readE = t; readS = t;
        head = `Erdsystem · t = ${jT(t)}`;
      } else {
        xShip = x0 + pad + (L - L / T.gamma) * k;
        xE = xShip - beta * tau * k; xS = xE + (L / T.gamma) * k;
        readE = tau / T.gamma; readS = tau / T.gamma + beta * L;
        head = `Schiffssystem · τ = ${jT(tau)}`;
      }
      c.font = '600 13px "Pixelify Sans", monospace'; c.fillStyle = accent; c.textAlign = 'left';
      c.fillText(head, x0 + 10, y0 + 19);
      c.font = '11px "Patrick Hand", cursive'; c.fillStyle = '#c3c8d3';
      c.fillText(which === 'earth' ? 'Erde, Stern ruhen · ihre Uhren laufen synchron' : `Schiff ruht · Sternuhr geht ${fmt(beta * L, 2)} J vor der Erduhr`, x0 + 10, y0 + 34);
      /** Text mittig an x, aber ganz im Panel */
      const label = (x, y, t, col, font) => {
        c.font = font; c.fillStyle = col; c.textAlign = 'left';
        const tw = c.measureText(t).width;
        c.fillText(t, Math.max(x0 + 6, Math.min(x0 + w - 6 - tw, x - tw / 2)), y);
      };
      // Erde, Stern, Schiff
      sprite('earth', xE, track, s);
      sprite('sun', xS, track, s);
      sprite('rocket', xShip, track - 20, s === 3 ? 2.5 : 1.5, Math.PI / 2);
      if (which === 'ship' && xE < x0 + 4) label(x0 + 30, track + 4, '← Erde', '#c3d0ff', '600 11px "Pixelify Sans", monospace');
      // Uhren
      const f = '600 11px "Pixelify Sans", monospace';
      label(xShip, track - 40, `Schiffsuhr ${jT(tau)}`, '#ff9d97', f);
      label(xE, track + 30, `Erde ${jT(readE)}`, '#c3d0ff', f);
      label(xS, track + 30, `Stern ${jT(readS)}`, '#ffd34d', f);
      // Lineal Erde–Stern
      const ry = track + 46;
      c.strokeStyle = accent; c.lineWidth = 1.5; c.setLineDash([5, 5]);
      c.beginPath(); c.moveTo(xE, ry); c.lineTo(xS, ry); c.stroke(); c.setLineDash([]);
      const dist = which === 'earth' ? L : L / T.gamma;
      label((Math.max(xE, x0) + Math.min(xS, x0 + w)) / 2, ry + 15, `${fmt(dist, 2)} Lj${which === 'earth' ? ' (Eigenlänge)' : ' (kontrahiert)'}`, accent, '12px "Patrick Hand", cursive');
      c.textAlign = 'left';
      c.restore();
    }
    function draw(dt) {
      if (playing) {
        p += dt / 9;
        if (p >= 1) { p = 1; playing = false; playBtn.textContent = '▶ Abspielen'; }
        timeSlider.value = Math.round(p * 1000);
      }
      const W = S.w, H = S.h, c = S.ctx;
      c.clearRect(0, 0, W, H);
      c.fillStyle = cols.paper; c.fillRect(0, 0, W, H);
      if (W >= 560) {
        const w = (W - 24) / 2;
        panel(8, 8, w, H - 16, 'earth');
        panel(16 + w, 8, w, H - 16, 'ship');
      } else {
        const hh = (H - 24) / 2;
        panel(8, 8, W - 16, hh, 'earth');
        panel(8, 16 + hh, W - 16, hh, 'ship');
      }
    }

    function renderValues() {
      const rows = [
        ['$γ$', fmt(T.gamma, 3)],
        ['Erdsystem: $t_{Erde} = \\frac{L_0}{v}$', jT(T.tEarth)],
        ['Bordzeit $τ = \\frac{t_{Erde}}{γ}$', jT(T.tau)],
        ['Strecke für die Besatzung $\\frac{L_0}{γ}$', fmt(T.sShip, 2) + ' Lj'],
        ['Gegenprobe $\\frac{s_{Schiff}}{v}$', jT(T.tauShip)],
        ['Erduhr „jetzt“ laut Schiff $\\frac{τ}{γ}$', jT(T.earthNowShip)],
        ['Vorlauf der Sternuhr $\\frac{v·L_0}{c^2}$', jT(T.lead)],
        ['Summe', `${fmt(T.earthNowShip, 2)} + ${fmt(T.lead, 2)} = ${fmt(T.starClock, 2)} J`]
      ];
      ctx.setHelp({ values: { 'L₀': fmt(L, 1) + ' Lj', 'v/c': fmt(beta, 2), γ: fmt(T.gamma, 3), 't_Erde': jT(T.tEarth), τ: jT(T.tau), 's_Schiff': fmt(T.sShip, 2) + ' Lj', 'Erduhr jetzt (Schiff)': jT(T.earthNowShip), Vorlauf: jT(T.lead) } });
      if (mode === 0 && step < 5) { valBox.hidden = true; return; }
      valBox.hidden = false;
      valBox.innerHTML = `<h3>Werte</h3><div class="tbl-wrap"><table class="vals"><tbody>${rows.map(([k, v]) => `<tr><td>${rich(k)}</td><td class="v">${v}</td></tr>`).join('')}</tbody></table></div>`;
    }

    /* ---------- Mission ---------- */
    function persist() { Store.data.parts['w4/raumschiff'] = { step, m: mistakes, ok: [...okCells] }; Store.save(); }
    function next() { step++; persist(); renderMission(); renderValues(); missionBox.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' }); }
    const headRow = (n, t) => h('div', { class: 'row' }, h('span', { class: 'pixel red' }, n), h('h3', {}, t), h('span', { class: 'muted' }, mistakes ? `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'}` : ''));

    function tableEl() {
      const fb = h('div', { class: 'stack-s' });
      const inputs = [];
      const tbody = h('tbody');
      ROWS.forEach((r, i) => {
        const tr = h('tr', {}, h('td', { class: 'k', html: rich(r.k) }));
        ['earth', 'crew'].forEach(col => {
          const id = `${i}-${col}`;
          const inp = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': `${r.k}, ${col === 'earth' ? 'Erdsystem' : 'Besatzung'}` });
          const cell = h('div', { class: 'fill-cell' }, inp, h('span', { class: 'u' }, r.u));
          if (okCells.has(id)) { inp.value = fmt(r[col], 2); inp.disabled = true; cell.classList.add('ok'); }
          inputs.push({ id, inp, cell, r, col });
          tr.append(h('td', {}, cell));
        });
        tbody.append(tr);
      });
      const table = h('div', { class: 'tbl-wrap' }, h('table', { class: 'fill' },
        h('thead', {}, h('tr', {}, h('th', {}, ''), h('th', {}, 'Erdsystem'), h('th', {}, 'Besatzung'))), tbody));
      const btn = h('button', { class: 'btn primary', type: 'button' }, 'Tabelle prüfen');
      const card = h('div', { class: 'q-card' }, h('div', { class: 'q-text', html: rich('<span class="lbl">Tabelle ausfüllen</span>Trag für **beide** Systeme ein, was dort gilt. Leere Felder zählen nicht als Fehler. Tipp: Was eine Uhr **bei** einem Ereignis anzeigt, ist in jedem System gleich.') }), table, h('div', { class: 'row' }, btn), fb);
      const check = () => {
        fb.innerHTML = '';
        const msgs = [];
        let wrong = 0, filled = 0;
        inputs.forEach(o => {
          if (okCells.has(o.id)) return;
          const v = parseNum(o.inp.value);
          o.cell.classList.remove('bad');
          if (!Number.isFinite(v)) return;
          filled++;
          if (Math.abs(v - o.r[o.col]) <= Math.max(.06, Math.abs(o.r[o.col]) * .015)) {
            okCells.add(o.id); o.inp.disabled = true; o.cell.classList.add('ok'); o.inp.value = fmt(o.r[o.col], 2);
          } else {
            wrong++; o.cell.classList.add('bad');
            const e = (o.r.err[o.col] || []).find(([x]) => Math.abs(v - x) <= Math.max(.06, Math.abs(x) * .015));
            msgs.push(`**${plain(o.r.k)}, ${o.col === 'earth' ? 'Erdsystem' : 'Besatzung'}:** ${e ? e[1] : `${fmt(v, 2)} ${o.r.u} passt nicht.`}`);
          }
        });
        mistakes += wrong;
        persist();
        const left = inputs.filter(o => !okCells.has(o.id)).length;
        ctx.setHelp({ answer: inputs.map(o => `${plain(o.r.k)} (${o.col === 'earth' ? 'Erde' : 'Besatzung'}): ${o.inp.value || '–'}`).join('; '), feedback: msgs.length ? plain(msgs.join(' ')) : (left ? 'Bisher alles richtig, Felder fehlen noch.' : 'Tabelle komplett richtig.') });
        if (!filled) { fb.append(feedback(false, { title: 'Noch nichts eingetragen.', body: 'Trag Zahlen ein (Komma oder Punkt).' })); return; }
        if (wrong) { stamp(card, false); Sound.play('no'); fb.append(feedback(false, { title: `${wrong} Feld${wrong === 1 ? '' : 'er'} noch falsch.`, body: msgs.join('<br>'), hint: 'Rezept: in **einem** System bleiben. Erdsystem: Eigenlänge 8 Lj, Schiffsuhr bewegt. Besatzung: Strecke kontrahiert, Erduhr bewegt.' })); return; }
        if (left) { Sound.play('ok'); fb.append(feedback(true, { title: 'Bis hierhin richtig!', body: `Noch ${left} Feld${left === 1 ? '' : 'er'} offen.` })); return; }
        stamp(card, true); Sound.play('ok');
        fb.append(feedback(true, { title: 'Tabelle komplett!', body: 'Strecke und Reisedauer unterscheiden sich je nach System – die **Uhrenstände bei der Ankunft** (Schiffsuhr 6 J, Sternuhr 10 J) sind in beiden Spalten gleich. Nur die Erduhr „jetzt“ ist verschieden. Warum? Das klären wir jetzt.' }),
          h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: next }, 'Weiter: Wie spät ist es auf der Erde?')));
        btn.disabled = true;
      };
      btn.addEventListener('click', check);
      inputs.forEach(o => o.inp.addEventListener('keydown', e => { if (e.key === 'Enter') check(); }));
      return card;
    }

    function renderMission() {
      missionBox.innerHTML = '';
      freeCtl.hidden = mode === 0;
      if (mode === 0 && (L !== L0 || beta !== B0)) { L = L0; beta = B0; lSlider.set(L0); vSlider.set(B0); T = trip(); }
      if (mode === 1) {
        missionBox.append(h('h3', {}, 'Freies Spiel'), h('p', { html: rich('Stell Entfernung und $v$ ein. Prüf nach: $\\frac{τ}{γ} + \\frac{v·L_0}{c^2}$ ergibt immer genau die Erdzeit $t_{Erde}$ – die Gleichzeitigkeit schließt die Lücke.') }));
        ctx.setHelp({ task: 'Raumschiff-Reise, freies Spiel: Entfernung und v einstellen, beide Sichten vergleichen.', answer: '', feedback: '' });
        return;
      }
      if (step >= 5) {
        missionBox.append(h('h3', {}, 'Reise geschafft!'), h('p', { html: rich('Zeitdilatation (Erdsicht) und Längenkontraktion (Schiffssicht) liefern dasselbe. Und „jetzt auf der Erde“ ist relativ: $3{,}6 + 6{,}4 = 10$. Im freien Spiel kannst du andere Reisen ausprobieren.') }));
        ctx.setHelp({ task: 'Raumschiff-Reise: geschafft.', answer: '', feedback: '' });
        return;
      }
      if (step === 0) {
        missionBox.append(headRow('Teil 1/3', 'Beobachten'),
          h('p', { html: rich('Spiel die Reise ab. Oben bzw. links ruhen Erde und Stern (8 Lj), daneben ruht das Schiff und die Strecke ist kontrahiert. Lies bei der Ankunft alle drei Uhren in **beiden** Bildern ab.') }));
        ctx.setHelp({ task: 'Raumschiff-Reise: Beide Sichten beobachten. Wie lange dauert die Reise für die Besatzung?', answer: '', feedback: '' });
        missionBox.append(mcq({ q: 'Wie lange dauert die Reise für die **Besatzung** – und wie erklärt **sie** sich das?', label: 'Frage',
          opts: [
            { t: '6 Jahre – für sie ist die Strecke auf 4,8 Lj kontrahiert.', ok: true, why: 'Genau. Die Erde sagt: Schiffsuhr langsam (Zeitdilatation). Die Besatzung sagt: Strecke kürzer (Längenkontraktion). Beides ergibt 6 Jahre.' },
            { t: '6 Jahre – für sie laufen ihre eigenen Uhren langsam.', why: 'Die eigenen Uhren laufen für niemanden langsam. In ihrem System ruht die Borduhr. Die Besatzung erklärt die 6 Jahre mit der kürzeren Strecke.' },
            { t: '10 Jahre – 8 Lj bei 0,8 c.', why: 'Das ist die Erdzeit. Die Besatzung fliegt die kontrahierte Strecke, und ihre Uhr zeigt 6 Jahre.' }
          ], hint: 'Im Schiffssystem ruht die Borduhr. Was bewegt sich dort?',
          onDone: (f, m) => { mistakes += m; persist(); missionBox.append(h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: next }, 'Weiter: Tabelle ausfüllen'))); } }));
        return;
      }
      if (step === 1) {
        missionBox.append(headRow('Teil 2/3', 'Tabelle: Erde und Besatzung'));
        ctx.setHelp({ task: 'Raumschiff-Reise, Tabelle ausfüllen: Strecke, Reisedauer, Schiffsuhr, Sternuhr und Erduhr „jetzt“ bei der Ankunft – jeweils im Erdsystem und für die Besatzung. 8 Lj, 0,8c.', answer: '', feedback: '' });
        missionBox.append(tableEl());
        return;
      }
      missionBox.append(headRow('Teil 3/3', '„Wie spät ist es auf der Erde, wenn ich ankomme?“'));
      if (step === 2) {
        ctx.setHelp({ task: 'Raumschiff-Reise: Für die Besatzung zeigt die Erduhr bei der Ankunft 3,6 J, die Sternuhr aber 10 J. Erd- und Sternuhr sind im Erdsystem synchron. Widerspruch?', answer: '', feedback: '' });
        missionBox.append(mcq({ q: 'Für die Besatzung zeigt die Erduhr „jetzt“ erst **3,6 J**, die Sternuhr neben ihr aber **10 J**. Erd- und Sternuhr sind doch synchronisiert! Widerspruch?', label: 'Rezept, Schritt 6',
          opts: [
            { t: 'Nein: Synchron sind die beiden nur **im Erdsystem**. Für die Besatzung geht die „hintere“ Sternuhr vor.', ok: true, why: 'Genau – Relativität der Gleichzeitigkeit (Welt 3). Was im Erdsystem gleichzeitig ist („beide Uhren zeigen 0“), ist im Schiffssystem nicht gleichzeitig.' },
            { t: 'Ja: Die Besatzung hat sich verrechnet, auf der Erde ist es 10 J.', why: 'Die Besatzung rechnet in ihrem System völlig richtig. „Jetzt auf der Erde“ ist im Schiffssystem eben 3,6 J.' },
            { t: 'Ja: Die Sternuhr ist kaputt.', why: 'Die Sternuhr geht korrekt. Sie ist nur aus Sicht des Schiffs nicht mit der Erduhr synchron.' }
          ], hint: 'Scheinbarer Widerspruch ⇒ nach der Gleichzeitigkeit suchen.', onDone: (f, m) => { mistakes += m; persist(); setTimeout(next, 900); } }));
        return;
      }
      if (step === 3) {
        ctx.setHelp({ task: 'Raumschiff-Reise: Um wie viel geht die Sternuhr vom Schiff aus vor? v·L0/c² mit L0 = 8 Lj, v = 0,8c.', answer: '', feedback: '' });
        missionBox.append(numq({ q: 'Um wie viel geht die Sternuhr vom Schiff aus vor? $\\frac{v·L_0}{c^2}$ mit $L_0 = 8$ Lj (in Jahren, $c = 1$)', label: 'Vorlauf der hinteren Uhr', unit: 'J', answer: 6.4, tol: .05,
          checks: [{ test: v => Math.abs(v - 12.8) < .1, msg: 'Doppelt ist es nur bei einer **Umkehr** (Zwillinge). Hier fliegt das Schiff nur hin.' }, { test: v => Math.abs(v - 3.84) < .05, msg: 'Nicht mit der kontrahierten Strecke: In $v·L_0/c^2$ steht die **Eigenlänge** $L_0 = 8$ Lj.' }, { test: v => Math.abs(v - 10) < .05, msg: '10 J zeigt die Sternuhr. Gefragt ist der Vorsprung gegenüber der Erduhr.' }],
          hint: '$0{,}8·8$.', solution: '$\\frac{v·L_0}{c^2} = 0{,}8·8 = 6{,}4$ J.', onDone: (f, m) => { mistakes += m; persist(); setTimeout(next, 900); } }));
        return;
      }
      if (step === 4) {
        ctx.setHelp({ task: 'Raumschiff-Reise: 3,6 + 6,4 = 10. Was ist die Antwort auf „Wie spät ist es auf der Erde, wenn ich ankomme?“', answer: '', feedback: '' });
        missionBox.append(h('div', { class: 'note', html: rich('$$3{,}6\\,\\text{J} + 6{,}4\\,\\text{J} = 10\\,\\text{J}$$ Erduhr „jetzt“ (Schiffssicht) plus Vorlauf der Sternuhr ergibt genau, was die Sternuhr bei der Ankunft zeigt ✓') }));
        missionBox.append(mcq({ q: 'Also: „Wie spät ist es auf der Erde, wenn ich ankomme?“', label: 'Antwort',
          opts: [
            { t: 'Das hängt vom System ab: im Erdsystem 10 J, im Schiffssystem 3,6 J. Gleich ist für alle, was die Sternuhr bei der Ankunft zeigt: 10 J.', ok: true, why: 'Genau. „Jetzt auf der Erde“ verknüpft zwei weit entfernte Orte – das ist eine Gleichzeitigkeitsaussage und damit relativ. Messwerte (Uhr neben dem Schiff) sind absolut.' },
            { t: 'Eindeutig 10 J – die Erde hat immer recht.', why: 'Im Erdsystem ist es 10 J. Im Schiffssystem ist „jetzt auf der Erde“ aber 3,6 J. Kein System ist ausgezeichnet.' },
            { t: 'Eindeutig 3,6 J – die Besatzung ist ja da.', why: 'Die Besatzung ist am Stern, nicht auf der Erde. Ihre 3,6 J sind eine Aussage in ihrem System, nicht absolut.' }
          ], hint: '„Jetzt dort“ ist eine Aussage über Gleichzeitigkeit.',
          onDone: (f, m) => {
            mistakes += m; step = 5;
            ctx.finish(starsFrom(mistakes, 1, 3), `Sternreise geschafft! ${mistakes ? mistakes + ' Fehlversuch(e).' : 'Alles auf Anhieb.'} Die Reiseformeln stehen jetzt im Formelheft.`);
            tabBar.markDone(0);
            Store.data.parts['w4/raumschiff'] = {}; Store.save();
            setTimeout(() => { renderMission(); renderValues(); }, 400);
          } }));
      }
    }
    function setup() { renderMission(); renderValues(); p = 0; playing = !reduceMotion(); playBtn.textContent = playing ? '❚❚ Pause' : '▶ Abspielen'; }

    const stopLoop = loop(dt => draw(dt));
    setup();
    return () => { stopLoop(); S.dispose(); };
  });
})();
