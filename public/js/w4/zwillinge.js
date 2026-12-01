'use strict';
/* =====================================================================
   Welt 4 · Modus 5: Zwillings-Reise
   Einstein bleibt, Zweistein reist. Zeitleiste mit beiden Altersanzeigen,
   Umkehr mit animiertem Gleichzeitigkeitssprung, Regler für Entfernung
   und v, Bonus: Geburtstagsgrüße-Zähler (Teaser Welt 5).
   ===================================================================== */
(() => {
  const AGE0 = 20;
  const JUMP_SEC = 2.6; // Dauer der Sprung-Animation (echte Sekunden)

  const MISSIONS = [
    { id: 'diff', lock: { L: 8, beta: .8 }, title: 'Wiedersehen',
      text: 'Spiel die Reise mit **8 Lj** und $0{,}8\\,c$ bis zum Ende ab. Wie viele Jahre ist Zweistein beim Wiedersehen **jünger** als Einstein?' },
    { id: 'jump', lock: { L: 8, beta: .8 }, title: 'Der Sprung',
      text: 'Achte auf die rote Marke „jetzt auf der Erde laut Zweistein“. Um wie viele Jahre springt sie bei der Umkehr?' },
    { id: 'half', lock: { L: 8 }, title: 'Halb so alt',
      text: 'Stell $v$ so ein, dass Zweistein während der Reise **nur halb so viel** altert wie Einstein.' },
    { id: 'ten', lock: { beta: .6 }, title: 'Zehn Jahre',
      text: 'Bei $v = 0{,}6\\,c$: Stell die **Entfernung** so ein, dass Zweistein genau **10 Jahre jünger** zurückkommt.' },
    { id: 'greet', lock: { L: 8, beta: .8 }, greet: true, title: 'Bonus: Geburtstagsgrüße',
      text: 'Die Grüße sind eingeschaltet: Jeder schickt einmal pro **eigenem** Jahr einen Lichtgruß. Spiel die Reise ab und beobachte die Zähler.' }
  ];

  registerMode('w4', 'zwillinge', (root, ctx) => {
    const sv = Store.data.parts['w4/zwillinge'] || {};
    let mi = !ctx.done() && Number.isInteger(sv.mi) ? Math.min(sv.mi, MISSIONS.length) : 0;
    let mistakes = !ctx.done() && Number.isInteger(sv.m) ? sv.m : 0;
    if (ctx.done()) mi = MISSIONS.length;
    let mode = ctx.done() ? 1 : 0;
    let L = 8, beta = .8, greet = false;
    let T = 0, playing = !reduceMotion(), jumpT = -1, jumpDone = false;

    let tw = KKLink.twins({ L0: L, beta }), gr = KKLink.greetings({ L0: L, beta });
    const recalc = () => { tw = KKLink.twins({ L0: L, beta }); gr = KKLink.greetings({ L0: L, beta }); T = 0; jumpT = -1; jumpDone = false; };

    /* ---------- Aufbau ---------- */
    const tabBar = tabs([{ label: 'Missionen', done: ctx.done() }, { label: 'Freies Spiel' }], i => { mode = i; setup(); }, mode);
    const missionBox = h('div', { class: 'sheet lined mission stack-s' });
    const ageE = h('div', { class: 'big-num' }), ageZ = h('div', { class: 'big-num' }), phaseEl = h('span', { class: 'pixel red' });
    const ages = h('div', { class: 'twin-ages' },
      h('div', { class: 'age-card' }, h('span', { class: 'pixel' }, 'Einstein · bleibt auf der Erde'), ageE),
      h('div', { class: 'age-card zw' }, h('span', { class: 'pixel' }, 'Zweistein · reist'), ageZ));
    const greetBox = h('div', { class: 'note stack-s', hidden: true });
    const stageWrap = h('div', { class: 'twin-wrap' });
    const valBox = h('div', { class: 'sheet stack-s' });

    const playBtn = h('button', { class: 'btn small primary', type: 'button' }, playing ? '❚❚ Pause' : '▶ Abspielen');
    playBtn.addEventListener('click', () => { if (!playing && T >= tw.tEarth) { T = 0; jumpT = -1; jumpDone = false; } playing = !playing; syncPlay(); Sound.play('click'); });
    const againBtn = h('button', { class: 'btn small', type: 'button' }, '↺ Von vorn');
    againBtn.addEventListener('click', () => { T = 0; jumpT = -1; jumpDone = false; playing = true; syncPlay(); Sound.play('click'); });
    const syncPlay = () => { playBtn.textContent = playing ? '❚❚ Pause' : '▶ Abspielen'; };
    const timeSlider = h('input', { type: 'range', min: 0, max: 1000, step: 1, value: 0, 'aria-label': 'Erdzeit' });
    timeSlider.addEventListener('input', () => { playing = false; syncPlay(); T = +timeSlider.value / 1000 * tw.tEarth; jumpT = -1; jumpDone = T >= tw.halfEarth; });
    const lSlider = slider({ id: 'tw-l', label: 'Entfernung $L$ des Sterns', min: 1, max: 20, step: .5, value: L, show: x => fmt(x, 1) + ' Lj', oninput: x => { L = x; recalc(); renderAll(); } });
    const vSlider = slider({ id: 'tw-v', label: 'Geschwindigkeit $v$', min: .1, max: .99, step: .005, value: beta, show: b => fmt(b, 3) + ' c', oninput: b => { beta = b; recalc(); renderAll(); } });
    const greetBtn = h('button', { class: 'chip', type: 'button', 'aria-pressed': 'false' }, 'Bonus: Geburtstagsgrüße');
    greetBtn.addEventListener('click', () => { greet = !greet; greetBtn.setAttribute('aria-pressed', String(greet)); Sound.play('click'); renderAll(); });
    const lockNote = h('p', { class: 'muted' });
    const controls = h('div', { class: 'sheet stack-s' }, h('h3', {}, 'Steuerung'), h('div', { class: 'row' }, playBtn, againBtn, greetBtn),
      h('label', { class: 'pixel muted', style: { fontSize: '.8rem' } }, 'Erdzeit (ziehen zum Spulen)'), timeSlider, lSlider, vSlider, lockNote);

    root.append(
      profSays('Einstein bleibt auf der Erde, Zweistein fliegt zum Stern und zurück. Beide starten mit **20 Jahren**. Die rote Marke zeigt, was für Zweistein gerade „**jetzt auf der Erde**“ ist. Pass bei der Umkehr gut auf!', { scale: 2 }),
      tabBar, missionBox, ages, h('div', { class: 'row' }, phaseEl), stageWrap, greetBox, controls, valBox,
      why('**Bilanz aus Zweisteins Sicht** (8 Lj, $0{,}8\\,c$): Hinflug 6 Jahre Bordzeit, die Erduhr läuft für ihn langsam ⇒ $+\\frac{6}{γ} = +3{,}6$ J. Bei der Umkehr wechselt er das Inertialsystem, seine Gleichzeitigkeit kippt: „jetzt auf der Erde“ springt um $\\frac{2·v·L}{c^2} = 12{,}8$ J. Rückflug wieder $+3{,}6$ J. Summe: **20 J** ✓ – genau, was Einstein erlebt.<br>Mitschrift: „Während Zweistein beschleunigt, altert für ihn Einstein schneller. Fliegt er mit konstanter Geschwindigkeit, vergeht die Zeit auf der Erde langsamer.“', 'Die Bilanz'),
      why('**Nicht die Beschleunigung bremst die Uhr.** Uhren hängen nur von $v$ ab. Myonen im CERN-Speicherring erfahren rund $10^{18}\\,g$ und leben trotzdem nur $γ$-mal länger. Die Umkehr ist hier sogar unendlich kurz gerechnet – das Ergebnis ändert sich praktisch nicht, wenn sie ein paar Tage dauert. Die Beschleunigung ist nur das Zeichen dafür, dass Zweistein das Inertialsystem **wechselt**.', 'Und die Beschleunigung?'));

    /* ---------- Canvas ---------- */
    const S = makeCanvas(stageWrap, .85, 390);
    let cols = {};
    const readCols = () => { cols = { text: cssVar('--text'), ink: cssVar('--ink'), red: cssVar('--red'), pencil: cssVar('--pencil'), sheet: cssVar('--sheet'), paper: cssVar('--paper'), grid: cssVar('--grid'), ok: cssVar('--ok'), beam: cssVar('--beam'), water: cssVar('--water') }; };
    readCols();
    const imgs = { rocket: Sprites.canvas('rocket'), earth: Sprites.canvas('earth'), sun: Sprites.canvas('sun') };
    const sprite = (name, cx, cy, s, rot = 0) => {
      const im = imgs[name]; if (!im) return;
      const c = S.ctx; c.save(); c.translate(cx, cy); if (rot) c.rotate(rot);
      c.drawImage(im, -im.width * s / 2, -im.height * s / 2, im.width * s, im.height * s); c.restore();
    };
    const ease = u => u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;

    /** „jetzt auf der Erde“ laut Zweistein, inkl. Sprung-Animation */
    function nowZ() {
      const st = KKLink.twinState({ L0: L, beta }, T);
      if (jumpT >= 0) return tw.nowBefore + (tw.nowAfter - tw.nowBefore) * ease(Math.min(1, jumpT / JUMP_SEC));
      if (T >= tw.tEarth) return tw.tEarth;
      return st.nowEarth;
    }

    function draw(dt) {
      if (playing) {
        if (jumpT >= 0) {
          jumpT += dt;
          if (jumpT >= JUMP_SEC) { jumpT = -1; jumpDone = true; }
        } else {
          const rate = tw.tEarth / 12;
          const nt = T + dt * rate;
          if (!jumpDone && T < tw.halfEarth && nt >= tw.halfEarth) { T = tw.halfEarth; jumpT = reduceMotion() ? JUMP_SEC - .01 : 0; Sound.play('stamp'); }
          else T = Math.min(tw.tEarth, nt);
          if (T >= tw.tEarth) { playing = false; syncPlay(); }
        }
        timeSlider.value = Math.round(T / tw.tEarth * 1000);
      }
      const W = S.w, H = S.h, c = S.ctx;
      c.clearRect(0, 0, W, H);
      c.fillStyle = cols.paper; c.fillRect(0, 0, W, H);
      const st = KKLink.twinState({ L0: L, beta }, T);
      const tau = st.tau;

      /* Raum-Band */
      const bandH = Math.max(70, H * .32);
      c.fillStyle = '#141a33'; c.beginPath(); if (c.roundRect) c.roundRect(8, 8, W - 16, bandH, 7); else c.rect(8, 8, W - 16, bandH); c.fill();
      for (let k = 0; k < 24; k++) { c.fillStyle = '#fff6c9'; c.fillRect(8 + (k * 67 + 13) % (W - 16), 8 + (k * 41 + 7) % bandH, 2, 2); }
      const xa = 36, xb = W - 36, ky = 8 + bandH * .58;
      const PX = x => xa + (x / L) * (xb - xa);
      const s = W > 520 ? 3 : 2;
      sprite('earth', xa, ky, s); sprite('sun', xb, ky, s);
      sprite('rocket', PX(st.x), ky - 16, s - .5 < 1.5 ? 1.5 : s - .5, st.out ? Math.PI / 2 : -Math.PI / 2);
      c.font = '11px "Patrick Hand", cursive'; c.fillStyle = '#c3d0ff';
      c.fillText(`Erde`, xa - 12, 8 + bandH - 8);
      c.textAlign = 'right'; c.fillText(`Stern · ${fmt(L, 1)} Lj`, xb + 14, 8 + bandH - 8); c.textAlign = 'left';
      c.font = '600 12px "Pixelify Sans", monospace'; c.fillStyle = '#ff9d97';
      c.fillText(`v = ${fmt(beta, 3)} c   γ = ${fmt(tw.gamma, 3)}`, 16, 24);
      if (greet) {
        // Einsteins Grüße (nach rechts) und Zweisteins Grüße (nach links) als Lichtpunkte
        c.fillStyle = '#ffd34d';
        for (const g of gr.toZweistein) if (T >= g.sent && T < g.recvEarthTime) { c.beginPath(); c.arc(PX(T - g.sent), ky + 14, 3.2, 0, Math.PI * 2); c.fill(); }
        c.fillStyle = '#a8e6ff';
        for (const g of gr.toEinstein) if (T >= g.sentEarthTime && T < g.recvEarthTime) {
          const x0 = KKLink.twinState({ L0: L, beta }, g.sentEarthTime).x;
          c.beginPath(); c.arc(PX(x0 - (T - g.sentEarthTime)), ky + 22, 3.2, 0, Math.PI * 2); c.fill();
        }
      }

      /* Zeitleisten */
      const tl0 = 86, tl1 = W - 18;
      const TX = t => tl0 + (t / tw.tEarth) * (tl1 - tl0);
      const yE = 8 + bandH + Math.max(34, (H - bandH) * .26), yZ = yE + Math.max(38, (H - bandH) * .3);
      c.font = '600 12px "Pixelify Sans", monospace';
      c.fillStyle = cols.ink; c.fillText('Einstein', 10, yE + 4);
      c.fillStyle = cols.red; c.fillText('Zweistein', 10, yZ + 4);
      // Achsen
      c.strokeStyle = cols.pencil; c.lineWidth = 2;
      c.beginPath(); c.moveTo(tl0, yE); c.lineTo(TX(tw.tEarth), yE); c.stroke();
      c.beginPath(); c.moveTo(tl0, yZ); c.lineTo(TX(tw.tau), yZ); c.stroke();
      const tickStep = tw.tEarth > 60 ? 20 : tw.tEarth > 30 ? 10 : tw.tEarth > 12 ? 5 : 2;
      c.font = '10px "Pixelify Sans", monospace'; c.fillStyle = cols.pencil; c.textAlign = 'center';
      for (let t = 0; t <= tw.tEarth + 1e-9; t += tickStep) {
        c.beginPath(); c.moveTo(TX(t), yE - 4); c.lineTo(TX(t), yE + 4); c.stroke();
        c.fillText(fmt(t, 0), TX(t), yE + 15);
        if (t <= tw.tau + 1e-9) { c.beginPath(); c.moveTo(TX(t), yZ - 4); c.lineTo(TX(t), yZ + 4); c.stroke(); c.fillText(fmt(t, 0), TX(t), yZ + 15); }
      }
      c.textAlign = 'left';
      // Fortschritt
      c.lineWidth = 6; c.lineCap = 'round';
      c.strokeStyle = cols.ink; c.beginPath(); c.moveTo(tl0, yE); c.lineTo(TX(T), yE); c.stroke();
      c.strokeStyle = cols.red; c.beginPath(); c.moveTo(tl0, yZ); c.lineTo(TX(tau), yZ); c.stroke();
      c.lineCap = 'butt';
      // „jetzt auf der Erde“ laut Zweistein: Marke und Bilanz-Segmente auf Einsteins Leiste
      const nz = nowZ();
      const jumping = jumpT >= 0, after = jumpDone || T > tw.halfEarth;
      c.fillStyle = 'rgba(207,36,48,.22)';
      c.fillRect(TX(0), yE - 18, TX(Math.min(nz, after || jumping ? tw.nowBefore : nz)) - TX(0), 7);
      if (after && !jumping) c.fillRect(TX(tw.nowAfter), yE - 18, TX(nz) - TX(tw.nowAfter), 7);
      if (jumping || after) {
        const to = jumping ? nz : tw.nowAfter;
        c.strokeStyle = cols.red; c.setLineDash([4, 4]); c.lineWidth = 2;
        const xm = (TX(tw.nowBefore) + TX(to)) / 2, top = yE - 18 - Math.min(34, (TX(to) - TX(tw.nowBefore)) * .3);
        c.beginPath(); c.moveTo(TX(tw.nowBefore), yE - 16); c.quadraticCurveTo(xm, top, TX(to), yE - 16); c.stroke(); c.setLineDash([]);
        c.font = '600 12px "Pixelify Sans", monospace'; c.fillStyle = cols.red; c.textAlign = 'center';
        c.fillText(`Sprung +${fmt(to - tw.nowBefore, 1)} J`, Math.max(60, Math.min(W - 60, xm)), Math.max(8 + bandH + 14, top - 2));
        c.textAlign = 'left';
      }
      // rote Marke
      const xz = TX(nz);
      c.fillStyle = cols.red;
      c.beginPath(); c.moveTo(xz, yE - 6); c.lineTo(xz - 6, yE - 16); c.lineTo(xz + 6, yE - 16); c.closePath(); c.fill();
      // Verbindungslinie Zweistein → „jetzt auf der Erde“
      c.strokeStyle = cols.red; c.lineWidth = 1.5; c.setLineDash([3, 4]);
      c.beginPath(); c.moveTo(TX(tau), yZ - 6); c.lineTo(xz, yE + 6); c.stroke(); c.setLineDash([]);
      // Einstein-Cursor
      c.fillStyle = cols.ink; c.beginPath(); c.arc(TX(T), yE, 6, 0, Math.PI * 2); c.fill();
      c.fillStyle = cols.red; c.beginPath(); c.arc(TX(tau), yZ, 6, 0, Math.PI * 2); c.fill();

      /* Bilanz-Zeile */
      c.font = '12px "STIX Two Text", serif'; c.fillStyle = cols.text;
      const by = Math.max(yZ + 36, H - 26);
      const leg = tw.legEarthSeen;
      c.fillText(`Zweisteins Bilanz: ${fmt(leg, 2)} + ${fmt(tw.jump, 2)} + ${fmt(leg, 2)} = ${fmt(tw.balance, 2)} J  (Erde: ${fmt(tw.tEarth, 2)} J)`, 10, by);
      c.font = '11px "Patrick Hand", cursive'; c.fillStyle = cols.pencil;
      c.fillText('▲ rot: „jetzt auf der Erde“ laut Zweistein · Leisten in Jahren', 10, Math.min(H - 2, by + 16));

      if (uiTick(dt)) renderLive(st, nz);
    }
    let acc = 1;
    const uiTick = dt => { acc += dt; if (acc >= .12) { acc = 0; return true; } return false; };

    function renderLive(st, nz) {
      ageE.textContent = `${fmt(AGE0 + T, 1)} J`;
      ageZ.textContent = `${fmt(AGE0 + st.tau, 1)} J`;
      phaseEl.textContent = jumpT >= 0 ? 'Umkehr: Zweisteins Gleichzeitigkeit kippt!' : T <= 0 ? 'Abschied' : T >= tw.tEarth ? `Wiedersehen: Zweistein ist ${fmt(tw.diff, 1)} J jünger` : T < tw.halfEarth ? 'Hinflug' : 'Rückflug';
      if (greet) {
        const z = gr.receivedByZweistein(T), e = gr.receivedByEinstein(T);
        const zOut = gr.receivedByZweistein(Math.min(T, tw.halfEarth));
        greetBox.hidden = false;
        greetBox.innerHTML = `<span class="pixel ink">Geburtstagsgrüße (Lichtsignale)</span>
          <div>${rich(`Zweistein hat **${z}** von ${gr.toZweistein.length} erhalten (Hinflug ${zOut}, Rückflug ${z - zOut}).`)}</div>
          <div>${rich(`Einstein hat **${e}** von ${gr.toEinstein.length} erhalten. Er sieht die Umkehr bei $t = ${fmt(gr.seeTurn, 1)}$ J${T >= gr.seeTurn ? ' ✓' : ''}.`)}</div>
          <div class="muted">${rich(`Dopplerfaktor $k = ${fmt(gr.k, 2)}$: weg voneinander ein Gruß alle $${fmt(gr.k, 2)}$ Jahre, aufeinander zu $${fmt(gr.k, 2)}$ pro Jahr. Mehr in Welt 5.`)}</div>`;
      } else greetBox.hidden = true;
      ctx.setHelp({ values: {
        'L': fmt(L, 1) + ' Lj', 'v/c': fmt(beta, 3), γ: fmt(tw.gamma, 3), 'Erdzeit T': fmt(T, 2) + ' J', 'Bordzeit τ': fmt(st.tau, 2) + ' J',
        'jetzt auf der Erde laut Zweistein': fmt(nz, 2) + ' J', 't_Erde gesamt': fmt(tw.tEarth, 2) + ' J', 'τ gesamt': fmt(tw.tau, 2) + ' J',
        Sprung: fmt(tw.jump, 2) + ' J', Grüße: greet ? `Zweistein ${gr.receivedByZweistein(T)}, Einstein ${gr.receivedByEinstein(T)}` : 'aus'
      } });
    }

    function renderValues() {
      if (mode === 0 && mi < MISSIONS.length) { valBox.hidden = true; return; }
      valBox.hidden = false;
      const rows = [
        ['$γ$', fmt(tw.gamma, 3)],
        ['Erde: $t_{Erde} = \\frac{2L}{v}$', fmt(tw.tEarth, 2) + ' J'],
        ['Zweistein: $τ = \\frac{t_{Erde}}{γ}$', fmt(tw.tau, 2) + ' J'],
        ['Altersunterschied $t_{Erde}·(1 − \\frac{1}{γ})$', fmt(tw.diff, 2) + ' J'],
        ['Erdzeit laut Zweistein je Flug $\\frac{τ/2}{γ}$', fmt(tw.legEarthSeen, 2) + ' J'],
        ['Sprung $\\frac{2·v·L}{c^2}$', fmt(tw.jump, 2) + ' J'],
        ['Bilanz', `${fmt(tw.legEarthSeen, 2)} + ${fmt(tw.jump, 2)} + ${fmt(tw.legEarthSeen, 2)} = ${fmt(tw.balance, 2)} J`],
        ['Grüße an Zweistein (hin + zurück)', `${gr.zweisteinOut} + ${gr.zweisteinBack} = ${gr.toZweistein.length}`],
        ['Grüße an Einstein (vor + nach dem Sehen der Umkehr)', `${gr.einsteinBefore} + ${gr.einsteinAfter} = ${gr.toEinstein.length}`]
      ];
      valBox.innerHTML = `<h3>Werte</h3><div class="tbl-wrap"><table class="vals"><tbody>${rows.map(([k, v]) => `<tr><td>${rich(k)}</td><td class="v">${v}</td></tr>`).join('')}</tbody></table></div>`;
    }

    /* ---------- Missionen ---------- */
    function persist() { Store.data.parts['w4/zwillinge'] = { mi, m: mistakes }; Store.save(); }
    function applyLock() {
      const M = mode === 0 && mi < MISSIONS.length ? MISSIONS[mi] : null;
      const lock = M ? M.lock : {};
      let changed = false;
      if (lock.L !== undefined && L !== lock.L) { L = lock.L; lSlider.set(L); changed = true; }
      if (lock.beta !== undefined && beta !== lock.beta) { beta = lock.beta; vSlider.set(beta); changed = true; }
      lSlider.input.disabled = lock.L !== undefined;
      vSlider.input.disabled = lock.beta !== undefined;
      if (M && M.greet && !greet) { greet = true; greetBtn.setAttribute('aria-pressed', 'true'); }
      lockNote.textContent = M && (lock.L !== undefined || lock.beta !== undefined) ? 'Für diese Mission sind manche Regler fest. Im freien Spiel ist alles frei.' : '';
      if (changed) recalc();
    }
    function advance(m) {
      mistakes += m; mi++; persist();
      if (mi >= MISSIONS.length) {
        ctx.finish(starsFrom(mistakes, 1, 3), `Zwillings-Reise geschafft! ${mistakes ? mistakes + ' Fehlversuch(e).' : 'Alles auf Anhieb.'} Altersunterschied und Gleichzeitigkeitssprung stehen jetzt im Formelheft.`);
        tabBar.markDone(0);
        Store.data.parts['w4/zwillinge'] = {}; Store.save();
      }
      renderAll();
      missionBox.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
    }
    function sliderCheck(test, okMsg, badMsg, hint) {
      const res = h('div');
      const btn = h('button', { class: 'btn primary', type: 'button' }, 'Einstellung prüfen');
      btn.addEventListener('click', () => {
        res.innerHTML = '';
        if (test()) { Sound.play('ok'); btn.disabled = true; res.append(feedback(true, { title: 'Richtig eingestellt!', body: okMsg() }), h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => advance(0) }, mi === MISSIONS.length - 1 ? 'Abschließen' : 'Nächste Mission'))); }
        else { mistakes++; persist(); Sound.play('no'); ctx.setHelp({ answer: `L = ${fmt(L, 1)} Lj, v = ${fmt(beta, 3)} c`, feedback: plain(badMsg()) }); res.append(feedback(false, { title: 'Noch nicht.', body: badMsg(), hint })); }
      });
      return h('div', { class: 'stack-s' }, h('div', { class: 'row' }, btn), res);
    }
    function renderMission() {
      missionBox.innerHTML = '';
      if (mode === 1) {
        missionBox.append(h('h3', {}, 'Freies Spiel'), h('p', { html: rich('Alle Regler frei. Probier extreme Werte: Bei $0{,}99\\,c$ wird der Sprung riesig, bei $0{,}1\\,c$ ist fast nichts zu sehen. Die Bilanz geht **immer** auf.') }));
        ctx.setHelp({ task: 'Zwillings-Reise, freies Spiel: Entfernung und v einstellen, Altersanzeigen und den Gleichzeitigkeitssprung beobachten.', answer: '', feedback: '' });
        return;
      }
      if (mi >= MISSIONS.length) {
        missionBox.append(h('h3', {}, 'Alle Missionen geschafft!'), h('p', {}, 'Im freien Spiel kannst du weiter experimentieren.'));
        ctx.setHelp({ task: 'Zwillings-Reise: alle Missionen geschafft.', answer: '', feedback: '' });
        return;
      }
      const M = MISSIONS[mi];
      missionBox.append(h('div', { class: 'row' }, h('span', { class: 'pixel red' }, `Mission ${mi + 1}/${MISSIONS.length}`), h('h3', {}, M.title), h('span', { class: 'muted' }, mistakes ? `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'}` : '')),
        h('div', { class: 'q-text', html: rich(M.text) }));
      ctx.setHelp({ task: `Zwillings-Reise, Mission ${mi + 1}: ${plain(M.text)}`, answer: '', feedback: '' });
      if (M.id === 'diff') {
        missionBox.append(numq({ q: 'Altersunterschied beim Wiedersehen:', unit: 'Jahre', answer: 8, tol: .05,
          checks: [{ test: v => Math.abs(v - 12) < .05, msg: '12 Jahre ist Zweisteins Reisezeit (Bordzeit). Gefragt ist der Unterschied.' }, { test: v => Math.abs(v - 20) < .05, msg: '20 Jahre vergehen auf der Erde. Gefragt ist der Unterschied.' }, { test: v => Math.abs(v - 13.33) < .05, msg: 'Das wäre $20·(γ − 1)$. Richtig: $20·(1 − 1/γ)$.' }],
          hint: 'Einstein: 40, Zweistein: …', solution: '$t_{Erde}·(1 − \\frac{1}{γ}) = 20·(1 − \\frac{3}{5}) = 8$ Jahre.', onDone: (f, m) => advance(m) }));
      }
      if (M.id === 'jump') {
        missionBox.append(numq({ q: 'Sprung von „jetzt auf der Erde“ bei der Umkehr:', unit: 'Jahre', answer: 12.8, tol: .06,
          checks: [{ test: v => Math.abs(v - 6.4) < .06, msg: 'Das ist $v·L/c^2$ – nur die halbe Wahrheit. Bei der Umkehr kippt der Vorlauf auf die andere Seite: doppelt.' }, { test: v => Math.abs(v - 16.4) < .06, msg: '16,4 J ist der Stand **nach** dem Sprung. Gefragt ist die Differenz zu vorher (3,6 J).' }, { test: v => Math.abs(v - 8) < .06, msg: '8 J ist der Altersunterschied, nicht der Sprung.' }],
          hint: 'Lies die rote Marke vor (3,6 J) und nach der Umkehr ab.', solution: '$16{,}4 − 3{,}6 = 12{,}8$ J $= \\frac{2·v·L}{c^2} = 2·0{,}8·8$. Bilanz: $3{,}6 + 12{,}8 + 3{,}6 = 20$ ✓.', onDone: (f, m) => advance(m) }));
      }
      if (M.id === 'half') {
        missionBox.append(sliderCheck(() => Math.abs(tw.gamma - 2) <= .04,
          () => `$v = ${fmt(beta, 3)}\\,c$ ⇒ $γ ≈ ${fmt(tw.gamma, 3)}$. Halb so viel altern heißt $τ = t_{Erde}/2$, also $γ = 2$ ⇒ $v = c·\\sqrt{1 − 1/4} ≈ 0{,}866\\,c$. Die Entfernung spielt dafür keine Rolle.`,
          () => `Bei $v = ${fmt(beta, 3)}\\,c$ ist $γ = ${fmt(tw.gamma, 3)}$: Zweistein altert ${fmt(tw.tau, 1)} J, Einstein ${fmt(tw.tEarth, 1)} J.`,
          'Halb so viel altern heißt $γ = 2$. Welches $v$ gehört dazu?'));
      }
      if (M.id === 'ten') {
        missionBox.append(sliderCheck(() => Math.abs(tw.diff - 10) <= .2,
          () => `$L = ${fmt(L, 1)}$ Lj: $t_{Erde} = \\frac{2·${fmt(L, 1)}}{0{,}6} = ${fmt(tw.tEarth, 1)}$ J, Unterschied $${fmt(tw.tEarth, 1)}·(1 − 0{,}8) = ${fmt(tw.diff, 1)}$ J ✓`,
          () => `Bei $L = ${fmt(L, 1)}$ Lj ist der Unterschied $${fmt(tw.diff, 2)}$ J.`,
          'Bei $0{,}6\\,c$ ist $1 − 1/γ = 0{,}2$. Also muss $t_{Erde} = 50$ J sein – welche Entfernung gehört dazu?'));
      }
      if (M.id === 'greet') {
        missionBox.append(mcq({ q: 'Wie viele Grüße erhält Einstein insgesamt – und wann **sieht** er die Umkehr?', label: 'Beobachten',
          opts: [
            { t: '12 Grüße; die Umkehr sieht er erst nach 18 von 20 Jahren.', ok: true, why: '18 Jahre lang alle 3 Jahre einer (6), dann 3 pro Jahr für 2 Jahre (6): **12** – so viele Geburtstage hatte Zweistein. Zweistein bemerkt seine Umkehr nach der Hälfte der Reise, Einstein erst nach 18 Jahren: Die Asymmetrie ist direkt sichtbar.' },
            { t: '20 Grüße; die Umkehr sieht er nach 10 Jahren.', why: '20 Grüße erhält **Zweistein** (Einstein hatte 20 Geburtstage). Und nach 10 Jahren ist das Licht der Umkehr noch 8 Jahre unterwegs.' },
            { t: '12 Grüße; die Umkehr sieht er nach 10 Jahren.', why: 'Die Anzahl stimmt. Aber das Licht vom Stern braucht noch 8 Jahre bis zur Erde: 10 + 8 = 18.' }
          ], hint: 'Zähle mit, und denk an die Lichtlaufzeit vom Stern (8 Lj).',
          onDone: (f, m) => { mistakes += m; persist(); missionBox.append(h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => advance(0) }, 'Abschließen'))); } }));
      }
    }

    function renderAll() { applyLock(); renderMission(); renderValues(); acc = 1; }
    function setup() { renderAll(); T = 0; jumpT = -1; jumpDone = false; playing = !reduceMotion(); syncPlay(); }

    const stopLoop = loop(dt => draw(dt));
    setup();
    return () => { stopLoop(); S.dispose(); };
  });
})();
