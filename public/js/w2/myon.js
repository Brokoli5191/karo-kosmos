'use strict';
/* =====================================================================
   Welt 2 · Modus 5: Myon-Mission
   Myonen aus 10 km Höhe: klassisch, Erdsystem (Zeitdilatation),
   Myonsystem (Längenkontraktion). Beide relativistischen Sichten
   liefern dasselbe Messergebnis.
   ===================================================================== */
(() => {
  const H = 10000;      // m
  const BETA = .999;
  const TAU0 = 2.2e-6;  // s
  const FRAMES = [
    { id: 'classic', name: 'klassisch', color: 'pencil' },
    { id: 'earth', name: 'Erdsystem', color: 'ink' },
    { id: 'muon', name: 'Myonsystem', color: 'red' }
  ];
  const QUESTIONS = [
    { q: 'Klassisch kämen die Myonen im Mittel nur $v·τ_0 ≈ 659\\,\\text{m}$ weit, bevor sie zerfallen. Wie erklärt man **im Erdsystem**, dass trotzdem viele die 10 km bis zum Boden schaffen?',
      opts: [
        { t: 'Weil die Lebensdauer der bewegten Myonen im Erdsystem um den Faktor $γ$ verlängert ist.', ok: true, why: 'Zeitdilatation: $τ = γ·τ_0 ≈ 22{,}4·2{,}2\\,\\text{µs} ≈ 49\\,\\text{µs}$. Die Myonen „leben“ länger und schaffen die 10 km.' },
        { t: 'Weil die Myonen im Erdsystem schneller als $c$ fliegen und so die 10 km rechtzeitig schaffen.', why: 'Nein, $v = 0{,}999\\,c < c$. Die Geschwindigkeit ist fast $c$, aber nicht größer.' },
        { t: 'Weil die Atmosphäre im Erdsystem wegen der Längenkontraktion nur etwa 447 m dick ist.', why: 'Verkürzt ist die Atmosphäre nur im **Myonsystem**. Im Erdsystem ruht sie und ist 10 km dick; dort erklärt die Zeitdilatation das Ankommen.' }
      ], hint: 'Relativ zu wem bewegen sich die Myonen? Zur Erde – also misst das Erdsystem ihre Uhr als langsamer.' },
    { q: 'Wie erklärt man dasselbe Ergebnis **im Ruhesystem des Myons**?',
      opts: [
        { t: 'In seinem System ist die Atmosphäre nur $10\\,\\text{km}/γ ≈ 447\\,\\text{m}$ dick.', ok: true, why: 'Längenkontraktion: $L = L_0/γ$. 447 m sind weniger als die klassische Reichweite 659 m, also kommen viele an.' },
        { t: 'Seine Lebensdauer ist in seinem eigenen System verlängert.', why: 'Im eigenen Ruhesystem misst das Myon die **Eigenzeit** $τ_0 = 2{,}2\\,\\text{µs}$ – nicht verlängert. Die Verkürzung der Atmosphäre erklärt es.' },
        { t: 'In seinem System steht seine Uhr still, darum zerfällt es unterwegs nicht.', why: 'Im eigenen Ruhesystem tickt die Uhr des Myons ganz normal: Es zerfällt dort im Mittel nach $τ_0 = 2{,}2\\,\\text{µs}$. Kürzer ist die Strecke, nicht langsamer die Uhr.' }
      ], hint: 'Das Myon ruht in seinem eigenen System. Was bewegt sich dann? Die Atmosphäre.' },
    { q: 'Wer misst die **Eigenzeit** des Myons, also seine mittlere Lebensdauer $τ_0 = 2{,}2\\,\\text{µs}$?',
      opts: [
        { t: 'Das Myon selbst, also eine Uhr, die mit ihm mitfliegt.', ok: true, why: 'Eigenzeit = Zeit der Uhr in ihrem eigenen Ruhesystem. Für das Myon ist das seine Lebensdauer $τ_0 = 2{,}2\\,\\text{µs}$.' },
        { t: 'Ein Beobachter auf der Erde, an dem das Myon vorbeifliegt.', why: 'Relativ zu ihm bewegt sich das Myon, er misst die **längere** Zeit $τ = γ·τ_0$.' },
        { t: 'Beide messen dieselbe Lebensdauer, denn Zeit ist absolut.', why: 'Nein: $τ = γ·τ_0$. Zeit ist nicht absolut, und die Eigenzeit ist immer die kleinste gemessene Zeit.' }
      ], hint: 'Eigenzeit = die Uhr, die mit dem Objekt mitfliegt.' },
    { q: 'Das Erdsystem erklärt die vielen Myonen am Boden mit Zeitdilatation, das Ruhesystem des Myons mit Längenkontraktion. Was folgt daraus?',
      opts: [
        { t: 'Beide sagen dasselbe Messergebnis voraus – nur die Erklärung ist anders.', ok: true, why: 'Genau: Zeitdilatation im Erdsystem, Längenkontraktion im Myonsystem. Zeiten und Längen hängen vom Bezugssystem ab, ob ein Myon den Boden erreicht, aber nicht.' },
        { t: 'Nur das Erdsystem hat recht, weil die Erde wirklich ruht und das Myon fliegt.', why: 'Es gibt kein ausgezeichnetes Ruhesystem. Das Myonsystem ist genauso gültig.' },
        { t: 'Im Myonsystem kommen mehr Myonen unten an, weil die Strecke dort kürzer ist.', why: 'Die kürzere Strecke im Myonsystem gleicht genau die längere Lebensdauer im Erdsystem aus. Ob ein Myon den Boden erreicht, ist ein Ereignis – beide Systeme zählen dieselbe Anzahl.' }
      ], hint: 'Relativitätsprinzip: Kein Inertialsystem ist besonders.' }
  ];

  /** Zeit in Sekunden → „49,2 µs“ bzw. „1,49 µs“ */
  const fmtTime = s => {
    if (!Number.isFinite(s)) return '∞';
    const us = s * 1e6;
    return fmt(us, us < 10 ? 2 : 1) + ' µs';
  };
  const gammaText = (frame, g, d) => (frame === 'classic' ? '1 (klassisch)' : fmt(g, d));

  /* Für „Frag Claude“: die Situation zu allen Fragen (ohne Spielangaben) */
  const MYON_SCENE = 'Myonen entstehen in etwa 10 km Höhe und fliegen mit v = 0,999c (γ ≈ 22,4) senkrecht zum Erdboden. Ihre mittlere Lebensdauer in ihrem eigenen Ruhesystem ist τ0 = 2,2 µs. Klassisch kämen sie damit im Mittel nur v·τ0 ≈ 659 m weit, trotzdem werden am Boden viele Myonen gemessen.';
  // Modus und Wiederholung (Welt 10) teilen sich die Fragen: Quellmodus und Text für „Frag Claude“ hängen an jeder Frage
  for (const Q of QUESTIONS) { Q.m = 'myon'; Q.task = MYON_SCENE + ' ' + Q.q; }

  registerMode('w2', 'myon', (root, ctx) => {
    let frame = 'earth', mistakes = 0, animT = 0, finished = false;
    const saved = Store.data.parts['w2/myon'] || {};
    // Zwischenstand: q = Anzahl gelöster Fragen. Nach dem Abschluss leer: dann alle gelöst zum Nachlesen (readOnly,
    // dabei wird nichts gespeichert); „Nochmal von vorne“ startet eine echte Wiederholung.
    const hasSaved = Number.isInteger(saved.q);
    const readOnly = !hasSaved && ctx.done();
    let solvedN = hasSaved ? clamp(saved.q, 0, QUESTIONS.length) : (readOnly ? QUESTIONS.length : 0), at = saved.at;
    if (hasSaved) mistakes = saved.mistakes || 0;

    const seg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Bezugssystem' });
    const stageWrap = h('div', { class: 'muon-wrap' });
    const taskBox = h('div', { class: 'sheet lined mission stack-s' });
    const tally = h('p', { class: 'muted' });
    const valBox = h('div', { class: 'sheet stack-s' });

    FRAMES.forEach(F => {
      const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(frame === F.id), 'data-frame': F.id }, F.name);
      b.addEventListener('click', () => { frame = F.id; animT = 0; if (typeof Sound !== 'undefined') Sound.play('page'); $$('.chip', seg).forEach(x => x.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true'); Sound.play('click'); renderAll(); });
      seg.append(b);
    });

    root.append(
      profSays('Myonen entstehen in etwa **10 km Höhe**, ihre mittlere Lebensdauer ist $τ_0 = 2{,}2\\,\\text{µs}$ im eigenen System. Mit $v = 0{,}999\\,c$ schaffen sie klassisch nur etwa **659 m**. Gemessen werden aber viele am Boden. Wie geht das?', { scale: 2 }),
      // Laptop: Bühne mit den Live-Werten des gewählten Systems links, rechts Umschalter und Fragen
      w2Lab([stageWrap, valBox], [seg, taskBox], [seg, stageWrap, valBox, taskBox]),
      why('**Der Trick:** Es gibt nicht „die“ Zeit und „die“ Länge. Das **Erdsystem** sagt: Die Myonen leben wegen der Zeitdilatation länger ($τ = γ·τ_0$). Das **Myonsystem** sagt: Die Atmosphäre ist wegen der Längenkontraktion kürzer ($L = L_0/γ$). Beide kommen auf dieselbe Anzahl am Boden. Für wen sich die Myonen bewegen, der misst die längere Zeit – das Myon selbst misst die Eigenzeit.', 'Beide Sichten'),
      h('div', { class: 'note', html: rich('**Bonus (über dem Schulstoff):** Die Lebensdauer ist nur ein Mittelwert. Mit $N = N_0·e^{−t/τ_0}$ (t = Eigenzeit) kommen bei $0{,}995\\,c$ aus 10 km relativistisch etwa **22 %** an, klassisch etwa $2·10^{−7}$ – also praktisch keins.') })
    );

    /* ---------- Canvas ---------- */
    const S = makeCanvas(stageWrap, window.innerWidth < 560 ? 1.2 : .58, 470); // Handy: hoch genug, dass 42 Myonen lesbar sind
    const pal = w2Palette();
    let cols = pal();

    const g = KKRel.gammaBeta(BETA);
    const earth = KKRel.muonFraction({ h: H, beta: BETA, frame: 'earth', tau0: TAU0 });
    const classic = KKRel.muonFraction({ h: H, beta: BETA, frame: 'classic', tau0: TAU0 });
    const muon = KKRel.muonFraction({ h: H, beta: BETA, frame: 'muon', tau0: TAU0 });
    const DATA = { classic, earth, muon };

    // 42 sichtbare Myonen mit deterministischem "Zufall"
    const parts = Array.from({ length: 42 }, (_, i) => {
      const u = ((i * 37 + 11) % 101) / 101;
      return { x: .08 + ((i * 53) % 89) / 100 * .84, u: Math.max(.01, u) };
    });

    let lastShown = -1, popT = 0, lastPuff = 0;
    /** Deko: kleines Puff über der globalen Partikel-Ebene (höchstens 12 je Sekunde, nur Lesen aus der Simulation) */
    function puff(x, y) {
      const now = performance.now();
      if (typeof Particles === 'undefined' || now - lastPuff < 80 || !S.cv.isConnected) return;
      lastPuff = now;
      const r = S.cv.getBoundingClientRect();
      Particles.burst(r.left + x, r.top + y, 'spark', 2, { speed: .35 });
    }

    function drawMuon(x, y, alpha, col) {
      const c = S.ctx;
      c.globalAlpha = alpha;
      c.fillStyle = col;
      c.beginPath(); c.arc(x, y, 4.2, 0, Math.PI * 2); c.fill();
      c.strokeStyle = cols.text; c.lineWidth = 1; c.stroke();
      c.fillStyle = cols.pencil;
      c.fillRect(x - 6, y + 5, 12, 1);
      c.globalAlpha = 1;
    }

    function panelBase(x0, y0, w, h, label, color) {
      const c = S.ctx;
      c.fillStyle = cols.sheet;
      c.beginPath(); c.roundRect ? c.roundRect(x0, y0, w, h, 7) : c.rect(x0, y0, w, h); c.fill();
      c.strokeStyle = color; c.lineWidth = 2; c.stroke();
      c.font = '600 13px "Pixelify Sans", monospace';
      c.fillStyle = color;
      c.fillText(label, x0 + 10, y0 + 19);
    }

    function draw(dt) {
      animT += dt;
      if (animT > 8.5) animT = 0;
      const W = S.w, Hh = S.h, c = S.ctx;
      cols = pal(); // neu, sobald hell/dunkel wechselt
      c.clearRect(0, 0, W, Hh);
      c.fillStyle = cols.paper; c.fillRect(0, 0, W, Hh);

      if (frame === 'muon') drawMuonFrame(W, Hh);
      else drawFallingFrame(W, Hh, frame);
      updateValues();
    }

    function drawFallingFrame(W, Hh, fr) {
      const c = S.ctx;
      const D = DATA[fr];
      const x0 = 10, y0 = 8, w = W - 20, h = Hh - 16;
      panelBase(x0, y0, w, h, fr === 'classic' ? 'Klassisch: 10 km im Erdsystem' : 'Erdsystem: 10 km, Myonen fliegen', fr === 'classic' ? cols.pencil : cols.ink);
      const top = y0 + 58, ground = y0 + h - 48;
      // Atmosphäre
      const grad = c.createLinearGradient(0, top, 0, ground);
      grad.addColorStop(0, 'rgba(90,140,210,.25)');
      grad.addColorStop(1, 'rgba(90,140,210,.04)');
      c.fillStyle = grad; c.fillRect(x0 + 12, top, w - 24, ground - top);
      c.strokeStyle = cols.text; c.lineWidth = 3;
      c.beginPath(); c.moveTo(x0 + 12, ground); c.lineTo(x0 + w - 12, ground); c.stroke();
      c.fillStyle = cols.ink; c.font = '600 12px "Pixelify Sans", monospace';
      c.fillText('Boden', x0 + w - 68, ground - 8);
      c.fillStyle = cols.pencil; c.font = '12px "Patrick Hand", cursive';
      c.fillText('10 km Atmosphäre', x0 + 18, top - 8);
      c.fillText('τ = ' + (fr === 'classic' ? '2,2 µs' : 'γ·2,2 µs ≈ 49 µs'), x0 + w - 152, top - 8);

      const prog = Math.min(1, animT / 5.5);
      const n = parts.length;
      let shown = 0;
      parts.forEach((p, i) => {
        // decaytijd in Erdzeit; klassisch τ0, relativistisch γτ0
        const tau = fr === 'classic' ? TAU0 : D.tau;
        const tFlight = D.t;
        const decayFrac = Math.min(1, (-Math.log(p.u) * tau) / tFlight);
        const yy = top + (ground - top) * prog;
        const alive = prog <= decayFrac + .02;
        // Jeder Zerfall knackt wie ein Geigerzähler (genau in dem Bild, in dem das Myon verschwindet)
        const dk = 'dead_' + fr;
        if (!alive && !p[dk] && prog < 1) {
          p[dk] = true; Sound.play('w2Geiger', { force: true, when: Math.random() * .015, pan: p.x * 1.2 - .6 });
          puff(x0 + 20 + p.x * (w - 44), yy); // Deko: Puff an der Zerfallsstelle
        }
        else if (alive) p[dk] = false;
        if (alive) {
          shown++;
          drawMuon(x0 + 20 + p.x * (w - 44), yy, 1, fr === 'classic' ? cols.pencil : cols.ink);
          c.strokeStyle = fr === 'classic' ? 'rgba(120,128,150,.35)' : 'rgba(34,54,176,.28)';
          c.lineWidth = 1.5;
          c.beginPath(); c.moveTo(x0 + 20 + p.x * (w - 44), Math.max(top, yy - 18)); c.lineTo(x0 + 20 + p.x * (w - 44), yy - 3); c.stroke();
        }
      });
      if (shown !== lastShown) { lastShown = shown; popT = .18; }
      popT = Math.max(0, popT - .016);
      c.font = (popT > 0 ? '600 16px' : '600 13px') + ' "Pixelify Sans", monospace'; // Zähler poppt bei jedem Zerfall (Deko)
      c.fillStyle = fr === 'classic' ? cols.pencil : cols.ink;
      c.fillText(`noch sichtbar: ${shown} / ${n}`, x0 + 18, y0 + h - 28);
      c.fillText(`am Boden (erwartet): ${fmt(Math.round(1000 * D.fraction), 0)} / 1000`, x0 + 18, y0 + h - 12);
    }

    function drawMuonFrame(W, Hh) {
      const c = S.ctx;
      const x0 = 10, y0 = 8, w = W - 20, h = Hh - 16;
      panelBase(x0, y0, w, h, 'Myonsystem: Die Atmosphäre kommt entgegen', cols.red);
      const cy = y0 + h * .44;
      const mx = x0 + w * .34;
      // Myon ruht
      c.fillStyle = cols.beam;
      c.beginPath(); c.arc(mx, cy, 10, 0, Math.PI * 2); c.fill();
      c.strokeStyle = cols.text; c.lineWidth = 2; c.stroke();
      c.fillStyle = cols.red; c.font = '600 13px "Pixelify Sans", monospace';
      c.fillText('Myon ruht', mx - 34, cy + 30);
      // Atmosphärenblock, bewegt sich nach unten/oben
      const prog = Math.min(1, animT / 5.5);
      const slabH = Math.max(26, Math.min(90, h * .2));
      const groundY = (y0 + h - 44) - prog * ((y0 + h - 44) - (cy + slabH * .58));
      const topY = groundY - slabH;
      c.fillStyle = 'rgba(90,140,210,.20)';
      c.fillRect(x0 + 12, topY, w - 24, slabH);
      c.strokeStyle = cols.water; c.lineWidth = 2;
      c.strokeRect(x0 + 12, topY, w - 24, slabH);
      c.strokeStyle = cols.text; c.lineWidth = 3;
      c.beginPath(); c.moveTo(x0 + 12, groundY); c.lineTo(x0 + w - 12, groundY); c.stroke();
      c.fillStyle = cols.text; c.font = '600 13px "Pixelify Sans", monospace';
      c.fillText('Boden', x0 + 18, groundY - 8);
      c.fillStyle = cols.red; c.font = '600 13px "Pixelify Sans", monospace';
      const kc = Math.min(1, animT / .8), Lnow = Math.round(10000 - (10000 - 447) * (1 - Math.pow(1 - kc, 3))); // Deko: Länge zählt auf 447 m herunter
      c.fillText(kc < 1 ? `Atmosphäre: ${fmt(Lnow, 0)} m` : 'Atmosphäre: 10 km/γ ≈ 447 m', x0 + 18, y0 + 38);
      // Bewegungslinien unter dem Block, solange er herankommt (Deko)
      if (prog < 1 && (typeof Fx === 'undefined' || Fx.on())) {
        c.strokeStyle = cols.water; c.lineWidth = 2; c.globalAlpha = .5;
        const off = (Math.floor(animT * 12) % 3) * 4;
        for (let i = 0; i < 7; i++) { const lx = Math.round(x0 + 30 + i * (w - 80) / 6); c.beginPath(); c.moveTo(lx, Math.round(groundY + 8 + off)); c.lineTo(lx, Math.round(groundY + 20 + off + (i % 2) * 6)); c.stroke(); }
        c.globalAlpha = 1;
      }
      c.fillStyle = cols.pencil; c.font = '12px "Patrick Hand", cursive';
      c.fillText('Die Atmosphäre fliegt vorbei – verkürzt.', x0 + 18, y0 + h - 26);
      c.fillText('Skizze, nicht maßstäblich.', x0 + 18, y0 + h - 10);
      // Maßstab
      c.strokeStyle = cols.pencil; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(x0 + w - 30, topY); c.lineTo(x0 + w - 30, groundY); c.stroke();
      c.beginPath(); c.moveTo(x0 + w - 36, topY); c.lineTo(x0 + w - 24, topY); c.stroke();
      c.beginPath(); c.moveTo(x0 + w - 36, groundY); c.lineTo(x0 + w - 24, groundY); c.stroke();
      c.fillStyle = cols.pencil; c.font = '12px "STIX Two Text", serif';
      c.save(); c.translate(x0 + w - 50, (topY + groundY) / 2); c.rotate(-Math.PI / 2); c.fillText('L = 447 m', -34, 0); c.restore();
    }

    function updateValues() {
      const D = DATA[frame];
      ctx.setHelp({
        values: {
          System: frame === 'classic' ? 'klassisch' : frame === 'earth' ? 'Erdsystem' : 'Myonsystem',
          'v/c': '0,999', γ: gammaText(frame, g, 2),
          Höhe: frame === 'muon' ? fmt(D.h, 0) + ' m' : '10 000 m',
          Lebensdauer: fmtTime(D.tau),
          Flugzeit: fmtTime(D.t),
          'Anteil am Boden': fmt(100 * D.fraction, 1) + ' %'
        }
      });
    }

    function renderAll() {
      const D = DATA[frame];
      const rows = [
        ['Bezugssystem', FRAMES.find(f => f.id === frame).name],
        ['$γ$', gammaText(frame, g, 3)],
        ['Höhe / Atmosphäre', frame === 'muon' ? `${fmt(D.h, 0)} m (10 km / γ)` : '10 000 m'],
        ['Lebensdauer im System', fmtTime(D.tau)],
        ['Flugzeit bis zum Boden', fmtTime(D.t)],
        ['Reichweite $v·τ$', D.range >= 1000 ? fmt(D.range / 1000, 2) + ' km' : fmt(D.range, 0) + ' m'],
        ['Anteil, der ankommt', `${fmt(100 * D.fraction, 1)} %`],
        ['von 1000 Myonen', fmt(Math.round(1000 * D.fraction), 0)]
      ];
      valBox.innerHTML = `<h3>Live-Werte <small class="muted">${rich('($v = 0{,}999\\,c$, $τ_0 = 2{,}2\\,\\text{µs}$)')}</small></h3>
        <div class="tbl-wrap"><table class="vals"><tbody>${rows.map(([k, v]) => `<tr><td>${rich(k)}</td><td class="v">${v}</td></tr>`).join('')}</tbody></table></div>
        ${frame === 'classic' ? `<div class="fb bad"><div class="fb-h">Klassisch</div><div>${rich('$v·τ_0 ≈ 659\\,\\text{m}$ – die 10 km sind unerreichbar. Gemessen werden aber viele Myonen. Die klassische Physik versagt.')}</div></div>` : ''}
        ${frame === 'earth' ? `<div class="fb"><div class="fb-h">Erdsystem</div><div>${rich('$τ = γ·τ_0 ≈ 49\\,\\text{µs}$, Reichweite $≈ 14{,}7\\,\\text{km} > 10\\,\\text{km}$.')}</div></div>` : ''}
        ${frame === 'muon' ? `<div class="fb"><div class="fb-h">Myonsystem</div><div>${rich('Atmosphäre $L = 10\\,\\text{km}/γ ≈ 447\\,\\text{m} < 659\\,\\text{m}$. Das Myon lebt im eigenen System $2{,}2\\,\\text{µs}$.')}</div></div>` : ''}`;
    }

    /* ---------- Fragen: eine pro Screen, unabhängig vom gewählten System ---------- */
    function persist() {
      if (finished || readOnly) return; // nach dem Abschluss und beim Nachlesen nichts speichern
      Store.data.parts['w2/myon'] = { q: solvedN, mistakes, at: Number.isInteger(at) ? at : 0 };
      Store.save();
    }
    const showTally = () => { tally.textContent = readOnly ? 'Schon geschafft: alle Fragen gelöst.' : mistakes ? `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'}` : 'Noch kein Fehler.'; };
    // Fehlversuche zählen sofort (auch nach dem Neuladen), nicht erst beim Lösen
    const miss = d => { mistakes += d; showTally(); persist(); };
    const F = qFlow({
      label: 'Frage', total: QUESTIONS.length, solved: solvedN, at,
      make: (i, done, next) => {
        const card = askCtx(mcq({ q: QUESTIONS[i].q, opts: QUESTIONS[i].opts, hint: QUESTIONS[i].hint, task: QUESTIONS[i].task, done,
          onDone: () => next() }), { lab: false }, false);
        if (!done) liveMiss(card, miss);
        return card;
      },
      save: o => { solvedN = o.n; at = o.at; persist(); },
      onAll: (last, fresh) => {
        if (readOnly && !fresh) {
          last.add(h('div', { class: 'note stack-s' }, h('div', { html: rich('**Alle Fragen geschafft!** Du kannst die drei Systeme in der Simulation weiter vergleichen.') }),
            h('div', { class: 'row' }, h('button', { class: 'btn small', type: 'button', onclick: () => { Sound.play('click'); Store.data.parts['w2/myon'] = { q: 0, mistakes: 0, at: 0 }; Store.save(); Router.render(); } }, 'Nochmal von vorne'))));
          return;
        }
        const fin = h('button', { class: 'btn primary', type: 'button' }, 'Mission abschließen');
        fin.addEventListener('click', () => {
          if (finished) return;
          finished = true;
          fin.disabled = true;
          ctx.finish(starsFrom(mistakes, 0, 2), `Myon-Mission geschafft! ${missText(mistakes, 'Alle Fragen auf Anhieb richtig.')} Beide Sichten liefern dasselbe Ergebnis.`);
          Progress.clearPart('w2', 'myon');
        });
        last.add(h('div', { class: 'row' }, fin));
      }
    });
    taskBox.append(tally, F.el, h('p', { class: 'muted', html: rich('Kontrollfrage: **Relativ zu wem bewegt sich die Uhr? Der misst die längere Zeit.**') }));
    showTally();
    ctx.setHelp({ task: MYON_SCENE + ' Verglichen werden drei Beschreibungen: die klassische Rechnung, das Erdsystem und das Ruhesystem des Myons.' });

    const stopLoop = loop(dt => { draw(dt); });
    renderAll();
    return () => { stopLoop(); S.dispose(); };
  });

  /* Wiederholung (Welt 10): dieselben Frage-Objekte. Ohne die zweite Frage: „dasselbe Ergebnis“ bezieht sich auf die Frage davor. */
  const NOT_ALONE = new Set([QUESTIONS[1]]);
  (globalThis.W2Q = globalThis.W2Q || {}).myon = { QUESTIONS }; // für die Tests
  if (typeof registerReview === 'function') registerReview('w2', { mcq: QUESTIONS.filter(Q => !NOT_ALONE.has(Q)) });
})();
