'use strict';
/* =====================================================================
   Welt 4 · Modus 4: Raumschiff-Reise (Standardbeispiel: Sternreise)
   Stern in 8 Lj, v = 0,8 c. Beide Sichten nebeneinander (Handy: unter-
   einander), daneben bzw. darunter eine Frage pro Screen: Bordzeit, Tabelle für beide
   Systeme, „Wie spät ist es auf der Erde, wenn ich ankomme?“ mit der
   Auflösung 3,6 + 6,4 = 10 (Vorlauf der hinteren Uhr, Formel als Bonus).
   ===================================================================== */
(() => {
  const L0 = 8, B0 = .8;
  const jT = x => W4.yr(x, 2);
  /* Situation für „Frag Claude“ (ohne Spielangaben), mit der Brücke s = L₀ zum Formelheft */
  const tripText = (l, b, gTxt) => `Sternreise: Ein Stern ist von der Erde ${fmt(l, 1)} Lichtjahre entfernt. Im Erdsystem, in dem Erde und Stern ruhen, ist die Strecke Erde–Stern s = L₀ = ${fmt(l, 1)} Lj lang (Eigenlänge). Ein Raumschiff fliegt mit v = ${fmt(b, 2)} c (γ = ${gTxt}) von der Erde zum Stern. Erd- und Sternuhr sind im Erdsystem synchronisiert und zeigen beim Start 0, die Borduhr auch. Gerechnet wird in Lichtjahren und Jahren (c = 1 Lj pro Jahr).`;
  const SETUP = tripText(L0, B0, '5/3');

  /* Tabelle: Zeile, Einheit, Erdsystem, Schiffssystem, typische Fehler je Spalte */
  const ROWS = [
    { k: 'Strecke Erde–Stern', u: 'Lj', earth: 8, crew: 4.8,
      err: { earth: [[4.8, 'Im Erdsystem ruhen Erde und Stern, dort gilt die Eigenlänge.']], crew: [[8, 'Strecke für die Besatzung nicht kontrahiert! Für sie fliegen Erde und Stern: $8/γ$.'], [40 / 3, 'Bewegte Längen werden kürzer: durch $γ$, nicht mal $γ$.']] } },
    { k: 'Flugdauer in diesem System', u: 'J', earth: 10, crew: 6,
      err: { earth: [[6, 'Das ist die Bordzeit. Im Erdsystem: $8\\,\\text{Lj}/0,8\\,c$.'], [6.4, '$8·0,8$ – Zeit ist Weg **durch** Geschwindigkeit.']], crew: [[10, 'Die Besatzung fliegt die **kontrahierte** Strecke: $4,8/0,8$.'], [50 / 3, 'Mal $γ$ ist die falsche Richtung.']] } },
    { k: 'Borduhr bei der Ankunft', u: 'J', earth: 6, crew: 6,
      err: { earth: [[10, 'Die Borduhr ist im Erdsystem die bewegte Uhr: $10/γ$.']], crew: [[10, 'Die Borduhr misst die Bordzeit, die Eigenzeit: 6 J.']] } },
    { k: 'Sternuhr bei der Ankunft', u: 'J', earth: 10, crew: 10,
      err: { earth: [[6, 'Die Sternuhr ruht im Erdsystem und ist mit der Erduhr synchron: 10 J.']], crew: [[3.6, 'Das wäre die Erduhr „jetzt“. Was eine Uhr **bei** einem Ereignis zeigt, ist in jedem System gleich – die Sternuhr ist bei der Ankunft dabei.'], [6, 'Das zeigt die Borduhr. Die Sternuhr steht direkt daneben; was sie anzeigt, kann man ablesen, und das hängt nicht vom System ab.']] } },
    { k: 'Erduhr „jetzt“ bei der Ankunft', u: 'J', earth: 10, crew: 3.6,
      err: { earth: [[3.6, 'Im Erdsystem sind Erd- und Sternuhr synchron: Beide zeigen bei der Ankunft dasselbe.']], crew: [[10, 'Für die Besatzung geht die Erduhr langsam: $6/γ$. „Jetzt auf der Erde“ ist relativ.'], [6, 'Das ist die Bordzeit. Die Erduhr ist für die Besatzung eine bewegte Uhr: $6/γ$.']] } }
  ];
  const COL = { earth: 'Erdsystem', crew: 'Schiffssystem' };
  const cellOk = (v, x) => Math.abs(v - x) <= Math.max(.06, Math.abs(x) * .015);

  /* Fragen als Daten: Der Modus baut daraus die Karten, Welt 10 nimmt sie in den Wiederholungs-Pool (m = Quellmodus).
     Etiketten gehören zum Modus und stehen beim Aufruf. */
  const QD = {
    clash: { m: 'raumschiff', q: 'Laut Besatzung zeigt die Erduhr bei der Ankunft „jetzt“ erst **3,6 J**, die Sternuhr direkt neben dem Schiff aber **10 J**. Dabei sind Erd- und Sternuhr synchronisiert. Ist das ein Widerspruch?',
      task: SETUP + ' Laut Besatzung zeigt die Erduhr bei der Ankunft „jetzt“ 3,6 Jahre, die Sternuhr direkt neben dem Schiff 10 Jahre, obwohl Erd- und Sternuhr synchronisiert sind. Ist das ein Widerspruch?',
      opts: [
        { t: 'Nein: Synchron sind die beiden Uhren nur im Erdsystem.', ok: true, why: 'Genau – Relativität der Gleichzeitigkeit (Welt 3). Was im Erdsystem gleichzeitig ist (beide Uhren zeigen beim Start 0), ist im Schiffssystem nicht gleichzeitig. Für die Besatzung geht die Sternuhr vor.' },
        { t: 'Ja: Die Besatzung hat sich verrechnet, auf der Erde sind es 10 J.', why: 'Die Besatzung rechnet in ihrem System richtig: Die Erduhr ist für sie bewegt und geht langsam, „jetzt auf der Erde“ ist für sie 3,6 J.' },
        { t: 'Ja: Die Sternuhr ist kaputt und geht deshalb vor.', why: 'Die Sternuhr geht korrekt. Sie ist nur aus Sicht des Schiffs nicht mit der Erduhr synchron.' }
      ], hint: 'Scheinbarer Widerspruch ⇒ nach der Gleichzeitigkeit suchen.' },
    lead: { m: 'raumschiff', q: 'Um wie viele Jahre geht die Sternuhr laut Besatzung der Erduhr vor? (Bei der Ankunft: Sternuhr 10 J, Erduhr „jetzt“ 3,6 J)', unit: 'Jahre', answer: 6.4, tol: .1,
      task: SETUP + ' Laut Besatzung zeigt bei der Ankunft die Sternuhr 10 Jahre und die Erduhr „jetzt“ 3,6 Jahre. Um wie viele Jahre geht die Sternuhr laut Besatzung der Erduhr vor?',
      checks: [{ test: v => Math.abs(v - 12.8) < .1, msg: 'Doppelt so viel gibt es nur bei einer **Umkehr** (Zwillinge). Hier fliegt das Schiff nur hin: Sternuhr minus Erduhr.' }, { test: v => Math.abs(v - 3.84) < .06, msg: 'Nicht mit der kontrahierten Strecke rechnen. Am einfachsten: Sternuhr minus Erduhr „jetzt“.' }, { test: v => Math.abs(v - 10) < .1, msg: '10 J zeigt die Sternuhr selbst. Gefragt ist ihr Vorsprung gegenüber der Erduhr.' }, { test: v => Math.abs(v - 3.6) < .06, msg: '3,6 J zeigt die Erduhr „jetzt“. Gefragt ist der Unterschied zur Sternuhr.' }],
      hint: 'Sternuhr minus Erduhr „jetzt“.', solution: '$\\text{Sternuhr} − \\text{Erduhr} = 10\\,\\text{J} − 3,6\\,\\text{J} = 6,4$ J.',
      explain: 'Das ist der Vorlauf der hinteren Uhr (Welt 3): Für die Besatzung bewegen sich Erde und Stern, die Sternuhr ist dabei die hintere Uhr. **Bonus-Formel:** $\\frac{v·L_0}{c^2} = 0,8·8 = 6,4$ J ✓' }
  };
  (W4.data = W4.data || {}).raumschiff = QD;

  registerMode('w4', 'raumschiff', (root, ctx) => {
    const KEY = 'w4/raumschiff';
    const sv = Store.data.parts[KEY] || {};
    const int = x => (Number.isInteger(x) ? x : 0);
    // Altstand bis 1.4.0: step 0 Beobachten, 1 Tabelle, 2–4 Uhrzeit-Fragen → gelöste Fragen
    let solvedN = Number.isInteger(sv.n) ? sv.n : clamp(int(sv.step), 0, 5);
    let at = sv.at, mistakes = int(sv.m), finished = false;
    const okCells = new Set(Array.isArray(sv.ok) ? sv.ok : []);
    let mode = 0, L = L0, beta = B0, p = 0, playing = !reduceMotion();
    const trip = () => KKLink.trip({ L0: L, beta });
    let T = trip();

    const tabBar = tabs([{ label: 'Reise & Tabelle', done: ctx.done() }, { label: 'Freies Spiel' }], i => { mode = i; setupMode(); }, 0);
    const stageWrap = h('div', { class: 'ship-wrap' });
    const missionBox = h('div', { class: 'sheet lined mission w4-mission stack-s' });
    const freeBox = h('div', { class: 'sheet lined mission w4-mission stack-s', hidden: true },
      h('h3', {}, 'Freies Spiel'), h('p', { html: rich('Stell Entfernung und $v$ ein. Prüf nach: Erduhr „jetzt“ laut Besatzung plus Vorlauf der Sternuhr ergibt bei der Ankunft immer genau die Erdzeit $t_{Erde}$ – die Gleichzeitigkeit schließt die Lücke.') }));
    const valBox = h('div', { class: 'sheet stack-s' });
    const tally = h('span', { class: 'muted' });

    const playBtn = h('button', { class: 'btn small primary', type: 'button' });
    const syncPlay = () => { playBtn.textContent = playing ? 'Pause' : 'Abspielen'; };
    playBtn.addEventListener('click', () => { if (!playing && p >= 1) p = 0; playing = !playing; syncPlay(); Sound.play('click'); });
    const againBtn = h('button', { class: 'btn small', type: 'button' }, 'Von vorn');
    againBtn.addEventListener('click', () => { p = 0; playing = true; syncPlay(); Sound.play('click'); });
    const timeSlider = h('input', { type: 'range', min: 0, max: 1000, step: 1, value: 0, id: 'rs-t', 'aria-label': 'Reisefortschritt' });
    timeSlider.addEventListener('input', () => { playing = false; p = +timeSlider.value / 1000; syncPlay(); });
    syncPlay();
    const lSlider = slider({ id: 'rs-l', label: 'Entfernung $L_0$ (Erdsystem)', min: 1, max: 20, step: .5, value: L, show: x => fmt(x, 1) + ' Lj', oninput: x => { L = x; T = trip(); p = 0; renderValues(); } });
    const vSlider = slider({ id: 'rs-v', label: 'Geschwindigkeit $v$', min: .1, max: .99, step: .01, value: beta, show: b => fmt(b, 2) + ' c', oninput: b => { beta = b; T = trip(); p = 0; renderValues(); } });
    const freeCtl = h('div', { class: 'stack-s' }, lSlider, vSlider);
    const controls = h('div', { class: 'sheet stack-s' }, h('div', { class: 'row' }, playBtn, againBtn),
      h('label', { class: 'pixel muted', for: 'rs-t', style: { fontSize: '.8rem' } }, 'Reisefortschritt (ziehen zum Spulen)'), timeSlider, freeCtl,
      h('p', { class: 'muted', html: rich('Beide Bilder zeigen denselben Stand der **Borduhr**. Im Erdsystem ruhen Erde und Stern, im Schiffssystem ruht das Schiff.') }));

    root.append(
      h('div', { class: 'row' }, h('span', { class: 'std-badge' }, 'Standardbeispiel'), h('span', { class: 'muted' }, 'Im Schulbuch können die Zahlen anders sein.')),
      profSays('Ein Stern in **8 Lichtjahren** Entfernung: Im Erdsystem, in dem Erde und Stern ruhen, ist die Strecke $s = L_0 = 8$ Lj lang (Eigenlänge). Das Schiff fliegt mit $v = 0,8\\,c$, also $γ = \\frac{5}{3}$. Im Bild rechnet oben bzw. links die **Erde**, darunter bzw. rechts die **Besatzung**. Rechne mit Lichtjahren und Jahren, dann ist $c = 1$.', { scale: 2 }),
      labSplit([tabBar, stageWrap], [controls, missionBox, freeBox, valBox]),
      why('**Zwei Wege, ein Ergebnis.** Erdsicht: Die Borduhr ist bewegt und geht langsam – **Zeitdilatation**: $τ = 10\\,\\text{J}/γ = 6$ J. Schiffssicht: Die Strecke Erde–Stern ist bewegt und verkürzt – **Längenkontraktion**: $8\\,\\text{Lj}/γ = 4,8$ Lj, bei $0,8\\,c$ also 6 J. Das messbare Ergebnis (die Borduhr zeigt bei der Ankunft 6 J) ist dasselbe.', 'Warum liefern beide dasselbe?'),
      why('**Wie spät ist es auf der Erde?** Für die Besatzung laufen die Erduhren langsam: Bei der Ankunft zeigt die Erduhr „jetzt“ erst $6/γ = 3,6$ J. Die Sternuhr direkt neben dem Schiff zeigt aber 10 J. Erd- und Sternuhr sind nur **im Erdsystem** synchronisiert. Vom Schiff aus geht die hintere Uhr – die Sternuhr, hinten in Bewegungsrichtung von Erde und Stern – um 6,4 J vor (**Bonus-Formel:** $\\frac{v·L_0}{c^2} = 0,8·8 = 6,4$ J). $3,6 + 6,4 = 10$ ✓', 'Warum zeigt die Sternuhr 10 Jahre?'));

    /* ---------- Canvas ---------- */
    const S = makeCanvas(stageWrap, 1.12, 380); // Handy: zwei Bilder untereinander, je genug Höhe für Uhren und Lineal
    let cols = {};
    const readCols = () => { cols = { text: cssVar('--text'), ink: cssVar('--ink'), red: cssVar('--red'), pencil: cssVar('--pencil'), paper: cssVar('--paper') }; };
    readCols();
    const imgs = { rocket: Sprites.canvas('rocket'), earth: Sprites.canvas('earth'), sun: Sprites.canvas('sun') };
    const revealLead = () => mode === 1 || solvedN >= 4;

    function sprite(name, cx, cy, s, rot = 0) {
      const im = imgs[name]; if (!im) return;
      const c = S.ctx; c.save(); c.imageSmoothingEnabled = false; c.translate(Math.round(cx), Math.round(cy)); if (rot) c.rotate(rot);
      c.drawImage(im, -Math.round(im.width * s / 2), -Math.round(im.height * s / 2), im.width * s, im.height * s); c.restore();
    }
    function panel(x0, y0, w, hh, which) {
      const c = S.ctx, tau = p * T.tau;
      c.save();
      c.fillStyle = '#141a33';
      c.beginPath(); if (c.roundRect) c.roundRect(x0, y0, w, hh, 7); else c.rect(x0, y0, w, hh); c.fill();
      c.clip();
      // Parallax (Deko): Im Schiffssystem ziehen die Sterne gegen die Flugrichtung, nah schneller als fern
      const flying = playing && p < 1, sOff = k2 => (flying && which === 'ship' ? Math.round(deco * (k2 % 2 ? 30 : 14) * beta) : 0);
      for (let k = 0; k < 26; k++) { const sy = y0 + (k * 41 + 7) % hh; if (sy < y0 + 44) continue; c.fillStyle = '#fff6c9'; c.fillRect(x0 + ((((k * 67 + 13 - sOff(k)) % w) + w) % w), sy, 2, 2); } // keine Sterne im Kopf (Lesbarkeit)
      const pad = 30, k = (w - 2 * pad) / L;
      const track = y0 + Math.max(100, hh * .55);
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
      c.font = '12px "Patrick Hand", cursive'; c.fillStyle = '#c3c8d3';
      c.fillText(which === 'earth' ? 'Erde und Stern ruhen, ihre Uhren laufen synchron' : (revealLead() ? `Schiff ruht · Sternuhr geht ${W4.num(beta * L, 2)} J vor der Erduhr` : 'Schiff ruht · Erde und Stern fliegen vorbei'), x0 + 10, y0 + 35);
      /** Text mittig an x, aber ganz im Panel */
      const label = (x, y, t, col, font) => {
        c.font = font; c.fillStyle = col; c.textAlign = 'left';
        const tw = c.measureText(t).width;
        c.fillText(t, Math.max(x0 + 6, Math.min(x0 + w - 6 - tw, x - tw / 2)), y);
      };
      sprite('earth', xE, track, s);
      sprite('sun', xS, track, s);
      sprite('rocket', xShip, track - 22, s, Math.PI / 2);
      if (flying) {
        // Flamme (2 Frames) und ab 0,6 c Bewegungslinien hinter dem Schiff: reine Deko, ganzzahlig
        const fx = Math.round(xShip - 6 * s - 2), fy = Math.round(track - 22), fr = Math.floor(deco * 10) % 2;
        c.fillStyle = '#ff7a1a'; c.fillRect(fx - 4 - fr * 2, fy - 2, 4 + fr * 2, 4); c.fillStyle = '#ffd43b'; c.fillRect(fx - 2 - fr * 2, fy - 1, 2 + fr * 2, 2);
        if (beta >= .6 && which === 'earth') { c.fillStyle = '#c3d0ff'; for (let k = 0; k < 3; k++) { const len = 10 + ((Math.floor(deco * 12) + k) % 3) * 6; c.fillRect(fx - 12 - len, fy + (k - 1) * 8 - 1, len, 2); } }
      }
      c.restore();
      c.save(); c.strokeStyle = cols.ink; c.lineWidth = 2; c.beginPath(); if (c.roundRect) c.roundRect(x0, y0, w, hh, 7); else c.rect(x0, y0, w, hh); c.stroke(); // Weltraum-Fenster mit Rahmen
      c.restore(); c.save(); c.beginPath(); c.rect(x0, y0, w, hh); c.clip();
      const f = '600 12px "Pixelify Sans", monospace';
      label(xShip, track - 40, `Borduhr ${jT(tau)}`, '#ff9d97', f);
      // Erde und Stern in einer Zeile. Liegt die Erde links außerhalb, steht ihre Anzeige mit „←“ am Rand.
      // Würden sich die Anzeigen überdecken, stehen sie als Paar nebeneinander (Erde links, Stern rechts).
      const off = xE < x0 + 4;
      const tE = `${off ? '← ' : ''}Erde ${jT(readE)}`, tS = `Stern ${jT(readS)}`;
      c.font = f; c.textAlign = 'left';
      const wE = c.measureText(tE).width, wS = c.measureText(tS).width, gap = 10;
      const fit = (l, tw) => Math.max(x0 + 6, Math.min(x0 + w - 6 - tw, l));
      let lE = fit(off ? x0 + 6 : xE - wE / 2, wE), lS = fit(xS - wS / 2, wS);
      if (lE + wE + gap > lS) {
        lE = off ? x0 + 6 : fit((xE + xS) / 2 - (wE + gap + wS) / 2, wE + gap + wS);
        lS = lE + wE + gap;
      }
      c.fillStyle = '#c3d0ff'; c.fillText(tE, lE, track + 30);
      c.fillStyle = '#ffd34d'; c.fillText(tS, lS, track + 30);
      const ry = track + 46;
      c.strokeStyle = accent; c.lineWidth = 1.5; c.setLineDash([5, 5]);
      c.beginPath(); c.moveTo(xE, ry); c.lineTo(xS, ry); c.stroke(); c.setLineDash([]);
      const dist = which === 'earth' ? L : L / T.gamma;
      label((Math.max(xE, x0) + Math.min(xS, x0 + w)) / 2, ry + 16, `${W4.num(dist, 2)} Lj${which === 'earth' ? ' (Eigenlänge)' : ' (kontrahiert)'}`, accent, '13px "Patrick Hand", cursive');
      c.textAlign = 'left';
      c.restore();
    }
    let deco = 0;
    function draw(dt) {
      if (playing) {
        if (Fx.level() !== 'aus') deco += dt;
        p += dt / 9;
        if (p >= 1) { p = 1; playing = false; syncPlay(); Sound.play('w4Arrive'); Haptics.buzz(12); Particles.at(stageWrap, 'stars', 8); }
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

    /** Aufgabe für Claude: im freien Spiel mit den eingestellten Werten, sonst die Sternreise mit 8 Lj und 0,8 c */
    const helpTask = () => (mode === 1 ? tripText(L, beta, fmt(T.gamma, 3)) + ' Simulation mit Reglern für Entfernung und Geschwindigkeit: beide Sichten vergleichen.' : SETUP);
    function renderValues() {
      ctx.setHelp({ task: helpTask(), values: { 'L₀': fmt(L, 1) + ' Lj', 'v/c': fmt(beta, 2) } });
      if (mode === 0 && !finished && solvedN < 5) { valBox.hidden = true; return; }
      const rows = [
        ['$γ$', fmt(T.gamma, 3)],
        ['Erdsystem: $t_{Erde} = L_0/v$', jT(T.tEarth)],
        ['Bordzeit $τ = t_{Erde}/γ$', jT(T.tau)],
        ['Strecke für die Besatzung $L_0/γ$', W4.num(T.sShip, 2) + ' Lj'],
        ['Gegenprobe $s_{Schiff}/v$', jT(T.tauShip)],
        ['Erduhr „jetzt“ laut Besatzung $τ/γ$', jT(T.earthNowShip)],
        ['Vorlauf der Sternuhr (Bonus: $v·L_0/c^2$)', jT(T.lead)],
        ['Summe', `${W4.num(T.earthNowShip, 2)} + ${W4.num(T.lead, 2)} = ${W4.num(T.starClock, 2)} J`]
      ];
      valBox.hidden = false;
      valBox.innerHTML = `<h3>Werte</h3><div class="tbl-wrap"><table class="vals"><tbody>${rows.map(([k, v]) => `<tr><td>${rich(k)}</td><td class="v">${v}</td></tr>`).join('')}</tbody></table></div>`;
    }

    /* ---------- Fragen: eine pro Screen ---------- */
    function persist() {
      if (finished) return; // nach dem Abschluss leer: Wiederholung startet frisch
      Store.data.parts[KEY] = { n: solvedN, at: Number.isInteger(at) ? at : 0, m: mistakes, ok: [...okCells] };
      Store.save();
    }
    const showTally = () => W4.tally(tally, mistakes);
    // eigene Karten zählen ihre Fehlversuche selbst (sofort), Standardkarten über liveMiss
    const qcardOwn = o => { const c = qcard(o); c._ownMiss = true; return c; };
    const wrap = card => askCtx(card, { lab: false }, false);

    /** Tabelle für beide Systeme: eine Karte, Felder einzeln geprüft, richtige bleiben stehen */
    function tableCard(done, next) {
      const card = qcardOwn({ q: 'Trag für **beide** Systeme ein, was dort gilt (alle Werte bei der Ankunft am Stern). Tipp: Was eine Uhr **bei** einem Ereignis anzeigt, ist in jedem System gleich.', label: 'Tabelle: Erde und Besatzung',
        ctx: { task: SETUP + ' Tabelle ausfüllen, jeweils im Erdsystem und im Schiffssystem (Besatzung): Strecke Erde–Stern (Lj), Flugdauer in diesem System (Jahre), Anzeige der Borduhr bei der Ankunft, Anzeige der Sternuhr bei der Ankunft, Anzeige der Erduhr „jetzt“ bei der Ankunft (Jahre).', lab: false } });
      const fb = h('div', { class: 'stack-s' });
      const inputs = [];
      const tbody = h('tbody');
      ROWS.forEach((r, i) => {
        const tr = h('tr', {}, h('td', { class: 'k', html: rich(r.k) }));
        ['earth', 'crew'].forEach(col => {
          const id = `${i}-${col}`;
          const inp = h('input', { type: 'text', inputmode: 'decimal', autocomplete: 'off', 'aria-label': `${r.k}, ${COL[col]} (${r.u})` });
          const cell = h('div', { class: 'fill-cell' }, inp, h('span', { class: 'u' }, r.u));
          inputs.push({ id, inp, cell, r, col });
          tr.append(h('td', {}, cell));
        });
        tbody.append(tr);
      });
      const btn = h('button', { class: 'btn primary', type: 'button' }, 'Tabelle prüfen');
      card.add(h('div', { class: 'tbl-wrap' }, h('table', { class: 'fill' },
        h('thead', {}, h('tr', {}, h('th', {}, ''), h('th', {}, COL.earth), h('th', {}, COL.crew))), tbody)),
      h('div', { class: 'row' }, btn), fb);
      const lockOk = o => { o.inp.value = W4.num(o.r[o.col], 2); o.inp.disabled = true; o.cell.classList.add('ok'); };
      const okBody = 'Strecke und Flugdauer unterscheiden sich je nach System – die **Uhrenstände bei der Ankunft** (Borduhr 6 J, Sternuhr 10 J) sind in beiden Spalten gleich. Nur die Erduhr „jetzt“ ist verschieden. Warum, klären die nächsten Fragen.';
      if (done) ROWS.forEach((r, i) => ['earth', 'crew'].forEach(col => okCells.add(`${i}-${col}`)));
      inputs.forEach(o => { if (okCells.has(o.id)) lockOk(o); });
      if (done) {
        btn.disabled = true;
        askCtx(card, { solved: true, tries: [{ t: 'Tabelle komplett richtig ausgefüllt', ok: true }], feedback: plain(okBody) }, false);
        fb.append(feedback(true, { title: 'Schon gelöst.', body: okBody }));
        return card;
      }
      const check = () => {
        if (card._ask.solved) return;
        fb.innerHTML = '';
        const msgs = [];
        let wrong = 0, filled = 0;
        const said = [];
        inputs.forEach(o => {
          if (okCells.has(o.id)) return;
          const v = parseNum(o.inp.value);
          o.cell.classList.remove('bad');
          if (!Number.isFinite(v)) return;
          filled++;
          said.push(`${plain(o.r.k)} (${COL[o.col]}): ${o.inp.value.trim()} ${o.r.u}`);
          if (cellOk(v, o.r[o.col])) { okCells.add(o.id); lockOk(o); }
          else {
            wrong++; o.cell.classList.add('bad');
            const e = (o.r.err[o.col] || []).find(([x]) => cellOk(v, x));
            msgs.push(`**${plain(o.r.k)}, ${COL[o.col]}:** ${e ? e[1] : `${W4.num(v, 2)} ${o.r.u} passt nicht.`}`);
          }
        });
        const left = inputs.filter(o => !okCells.has(o.id)).length;
        if (!filled) { fb.append(feedback(false, { title: 'Noch nichts eingetragen.', body: 'Trag Zahlen ein (Komma oder Punkt), Einheiten stehen schon da.' })); return; }
        mistakes += wrong; showTally(); persist();
        if (wrong) {
          askTry(card, said.join('; '), false, { feedback: plain(msgs.join(' ')) });
          stamp(card, false);
          fb.append(feedback(false, { title: `${wrong} Feld${wrong === 1 ? '' : 'er'} noch falsch (rot).`, reason: msgs.join('<br>'), hint: 'Rezept: in **einem** System bleiben. Erdsystem: Eigenlänge 8 Lj, Borduhr bewegt. Schiffssystem: Strecke kontrahiert, Erduhr bewegt.' }));
          return;
        }
        if (left) {
          askTry(card, said.join('; '), true, { feedback: `Bisher alles richtig, ${left} Feld${left === 1 ? '' : 'er'} fehlen noch.` });
          Juice.answer(true, card);
          fb.append(feedback(true, { title: 'Bis hierhin richtig!', body: `Noch ${left} Feld${left === 1 ? '' : 'er'} offen.` }));
          return;
        }
        btn.disabled = true;
        askTry(card, said.join('; '), true, { solved: true, feedback: plain(okBody) });
        stamp(card, true);
        fb.append(feedback(true, { title: 'Tabelle komplett!', body: okBody }));
        next();
      };
      btn.addEventListener('click', check);
      inputs.forEach(o => o.inp.addEventListener('keydown', e => { if (e.key === 'Enter') check(); }));
      return card;
    }

    const Q = [
      (done, next) => wrap(mcq({ q: 'Spiel die Reise ab und vergleiche beide Bilder. Wie lange dauert der Flug für die **Besatzung** – und wie erklärt **sie** sich das in ihrem eigenen System?', label: 'Beobachten',
        task: SETUP + ' Wie lange dauert der Flug für die Besatzung (Anzeige der Borduhr), und wie erklärt die Besatzung das in ihrem eigenen System?',
        opts: [
          { t: '6 Jahre: Für die Besatzung ist die Strecke auf 4,8 Lj kontrahiert.', ok: true, why: 'Genau. Die Erde sagt: Die Borduhr ist bewegt und geht langsam (Zeitdilatation). Die Besatzung sagt: Die Strecke Erde–Stern ist bewegt und kürzer (Längenkontraktion). Beides ergibt 6 Jahre.' },
          { t: '6 Jahre: Für die Besatzung gehen die eigenen Uhren an Bord langsam.', why: 'Für die Besatzung selbst geht ihre Borduhr nicht langsam – im Schiffssystem ruht sie. (Im Erdsystem dagegen ist sie die bewegte Uhr und geht langsam.) Die Besatzung erklärt die 6 Jahre mit der kürzeren Strecke.' },
          { t: '10 Jahre: 8 Lj bei 0,8 c, die Strecke ist ja für alle gleich lang.', why: '10 Jahre dauert der Flug im Erdsystem. Für die Besatzung ist die Strecke kontrahiert, und ihre Borduhr zeigt 6 Jahre.' }
        ], hint: 'Im Schiffssystem ruht die Borduhr. Was bewegt sich dort?', done, onDone: () => next() })),
      (done, next) => tableCard(done, next),
      (done, next) => { const d = QD.clash; return wrap(mcq({ q: d.q, label: 'Rezept, Schritt 6',
        task: d.task, opts: d.opts, hint: d.hint, done, onDone: () => next() })); },
      (done, next) => { const d = QD.lead; return wrap(numq({ q: d.q, label: 'Vorlauf der hinteren Uhr', unit: d.unit, answer: d.answer, tol: d.tol,
        task: d.task, checks: d.checks, hint: d.hint, solution: d.solution, explain: d.explain, done, onDone: () => next() })); },
      (done, next) => wrap(mcq({ q: 'Also: „Wie spät ist es auf der Erde, wenn ich am Stern ankomme?“', label: 'Antwort',
        task: SETUP + ' Bei der Ankunft am Stern zeigt die Sternuhr 10 Jahre. Im Erdsystem zeigt die Erduhr in diesem Moment 10 Jahre, laut Besatzung zeigt die Erduhr „jetzt“ 3,6 Jahre. Was ist die Antwort auf „Wie spät ist es auf der Erde, wenn ich ankomme?“',
        opts: [
          { t: 'Das hängt vom System ab: Erdsystem 10 J, Schiffssystem 3,6 J.', ok: true, why: 'Genau. „Jetzt auf der Erde“ verknüpft zwei weit entfernte Orte – das ist eine Gleichzeitigkeitsaussage und darum relativ. Gleich für alle ist der Messwert der Uhr direkt neben dem Schiff: Die Sternuhr zeigt 10 J.' },
          { t: 'Eindeutig 10 J, denn das Erdsystem ist das einzig richtige.', why: 'Im Erdsystem ist es 10 J. Im Schiffssystem ist „jetzt auf der Erde“ aber 3,6 J. Kein Inertialsystem ist ausgezeichnet.' },
          { t: 'Eindeutig 3,6 J, denn die Besatzung misst es ja selbst.', why: 'Die Besatzung ist am Stern, nicht auf der Erde. Ihre 3,6 J gelten in ihrem System, nicht absolut.' }
        ], hint: '„Jetzt dort“ ist eine Aussage über Gleichzeitigkeit.', done, onDone: () => next() }))
    ];

    const F = qFlow({
      label: 'Frage', total: Q.length, solved: solvedN, at, make: (i, done, next) => {
        const el = Q[i](done, next);
        // Fehlversuche sofort zählen und speichern: Neuladen vor dem Lösen löscht sie nicht
        if (!done && !el._ownMiss) liveMiss(el, d => { mistakes += d; showTally(); persist(); });
        return el;
      },
      save: o => { solvedN = o.n; at = o.at; persist(); },
      onAll: (last, fresh) => {
        if (fresh) {
          finished = true;
          ctx.finish(starsFrom(mistakes, 1, 3), `Sternreise geschafft! ${missText(mistakes)} Die Reiseformeln stehen jetzt im Formelheft.`);
          tabBar.markDone(0);
          Progress.clearPart('w4', 'raumschiff');
        }
        last.add(h('div', { class: 'note', html: rich('**Reise geschafft!** Zeitdilatation (Erdsicht) und Längenkontraktion (Schiffssicht) liefern dasselbe. Und „jetzt auf der Erde“ ist relativ: $3,6 + 6,4 = 10$. Darunter stehen jetzt alle Werte; im freien Spiel kannst du andere Reisen ausprobieren.') }));
        renderValues();
      }
    });
    missionBox.append(h('div', { class: 'w4-head' }, h('h3', {}, 'Reise & Tabelle'), tally), F.el);

    function setupMode() {
      missionBox.hidden = mode === 1;
      freeBox.hidden = mode !== 1;
      freeCtl.hidden = mode === 0;
      if (mode === 0 && (L !== L0 || beta !== B0)) { L = L0; beta = B0; lSlider.set(L0); vSlider.set(B0); T = trip(); }
      p = 0; playing = !reduceMotion(); syncPlay();
      ctx.setHelp({ answer: '', feedback: '' });
      renderValues(); // setzt auch die Aufgabe für Claude
    }

    const themeObs = new MutationObserver(readCols);
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    if (mq && mq.addEventListener) mq.addEventListener('change', readCols);
    const stopLoop = loop(dt => draw(dt));
    showTally();
    setupMode();
    return () => { stopLoop(); S.dispose(); themeObs.disconnect(); if (mq && mq.removeEventListener) mq.removeEventListener('change', readCols); };
  });

  if (typeof registerReview === 'function') registerReview('w4', { mcq: [QD.clash], num: [QD.lead] });
})();
