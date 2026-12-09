'use strict';
/* =====================================================================
   Welt 2 · Modus 2: Lichtuhr-Simulator
   Zwei Lichtuhren: eine ruht, eine bewegt sich. Regler v, Tick-Zähler,
   Dreieck mit d, s, e, Umschalter Sicht RS1 / Sicht RS2.
   ===================================================================== */
(() => {
  const D = 1.5; // m Spiegelabstand
  const C = 3e8;
  const T0 = (D / C) * 1e9; // 5 ns pro Tick in der ruhenden Uhr
  // Zielfenster ±0,005 (Missionen 1 und 2): mit den Feinknöpfen auch am Handy erreichbar, 0,5 c oder 0,8 c liegen weit daneben
  const MISSIONS = [
    { id: 'half', text: 'Stell $v$ so ein, dass die bewegte Uhr **halb so schnell** tickt wie die ruhende, also für einen Tick doppelt so lange braucht: $Δt\'\' = 2·Δt\'$.',
      hint: 'Halb so schnell heißt $γ = 2$.', test: b => Math.abs(b - Math.sqrt(3) / 2) < .005,
      answer: 'γ = 2 ⇒ $v = c·\\sqrt{1 − 1/4} ≈ 0{,}866\\,c$.', why: 'Bei $γ = 2$ ist $Δt\'\' = 2·Δt\'$: Die bewegte Uhr braucht für einen Tick doppelt so lange wie die ruhende.' },
    { id: 'gamma125', text: 'Stell $v$ so ein, dass $γ = 1{,}25$ ist.',
      hint: 'Rechne zurück: $v = c·\\sqrt{1 − 1/γ^2}$ mit $γ = 1{,}25$.', test: b => Math.abs(b - .6) < .005,
      answer: '$v = 0{,}6\\,c$ ⇒ $γ = \\frac{1}{\\sqrt{1 − 0{,}36}} = 1{,}25$.', why: 'Damit tickt die bewegte Uhr nur noch mit $1/1{,}25 = 0{,}8$, also 80 % der Ruhrate.' },
    { id: 'stop', text: 'Stell $v$ so ein, dass die bewegte Uhr **fast stillsteht**: $γ > 20$.',
      hint: 'Das passiert erst sehr nahe an $c$: Bei $0{,}99\\,c$ ist $γ$ erst etwa 7.', test: b => KKRel.gammaBeta(b) > 20,
      answer: 'Zum Beispiel $v = 0{,}999\\,c$ ⇒ $γ ≈ 22{,}4$. Die bewegte Uhr tickt dann nur noch mit etwa 4,5 % der Ruhrate.', why: 'Je näher $v$ an $c$, desto größer $γ$. Bei $v = c$ wäre $γ$ unendlich – Division durch 0.' }
  ];
  (globalThis.W2Q = globalThis.W2Q || {}).lightclock = { MISSIONS }; // für die Tests

  const fmtNs = x => {
    if (!Number.isFinite(x)) return '∞';
    if (x >= 1e6) return fmt(x / 1e6, 3) + ' ms';
    if (x >= 1e3) return fmt(x / 1e3, 3) + ' µs';
    return fmt(x, 3) + ' ns';
  };

  /* Für „Frag Claude“: die physikalische Situation, ohne Spiel- und Bedienangaben */
  const LC_BASE = 'Lichtuhr: Ein Photon läuft zwischen zwei Spiegeln im Abstand d = 1,5 m hin und her, ein Tick ist einmal die Strecke d. Eine Uhr ruht und braucht pro Tick Δt′ = d/c = 5 ns. Eine gleiche Uhr fliegt mit der Geschwindigkeit v vorbei; der Beobachter, an dem sie vorbeifliegt, misst für sie pro Tick Δt″ = γ·Δt′ mit γ = 1/√(1 − v²/c²).';
  const LC_SCENE = LC_BASE + ' Aufgabe:';
  const LC_FREE = LC_BASE + ' Zwei gleiche Lichtuhren: Uhr A ruht in Raumschiff RS2, Uhr B in Raumschiff RS1, die beiden Raumschiffe fliegen mit v aneinander vorbei. In RS2 gemessen tickt Uhr B langsamer, in RS1 gemessen tickt Uhr A langsamer.';

  const decoOn = () => typeof Fx === 'undefined' || Fx.on(); // Deko aus bei Stufe „aus“
  registerMode('w2', 'lightclock', (root, ctx) => {
    let beta = .3, view = 'rs2', mode = 0, mistakes = 0, T = 0, solvedN = 0; // 0,3 c löst keine Mission
    const sv = Store.data.parts['w2/lightclock'] || {};
    // Zwischenstand: m = Anzahl gelöster Missionen, beta = Reglerstand (nach dem Abschluss leer, dann geht es vorne los)
    if (Number.isInteger(sv.m)) {
      solvedN = clamp(sv.m, 0, MISSIONS.length); mistakes = sv.mistakes || 0;
      if (Number.isFinite(sv.beta)) beta = clamp(sv.beta, 0, .999);
    }

    const tabBar = tabs([{ label: 'Missionen', done: ctx.done() }, { label: 'Freies Spiel' }], i => { mode = i ? 1 : 0; setupMode(); });
    const missionBox = h('div', { class: 'sheet lined mission stack-s' });
    const freeBox = h('div', { class: 'sheet lined mission stack-s', hidden: true },
      h('h3', {}, 'Freies Spiel'), h('p', { html: rich('Stell $v$ ein und schau auf die Tick-Zähler. Bei $v = 0$ ticken beide gleich; je näher $v$ an $c$, desto größer der Unterschied. Mit dem Umschalter wechselst du die Sicht.') }));
    const lcWrap = h('div', { class: 'lc-wrap' });
    const controls = h('div', { class: 'sheet stack-s' });
    const valBox = h('div', { class: 'sheet stack-s' });

    const viewSeg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Sicht' });
    [['rs2', 'Sicht RS2 (Beobachter)'], ['rs1', 'Sicht RS1 (mitfliegend)']].forEach(([k, l]) => {
      const c = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(view === k) }, l);
      c.addEventListener('click', () => {
        view = k;
        $$('.chip', viewSeg).forEach(x => x.setAttribute('aria-pressed', 'false'));
        c.setAttribute('aria-pressed', 'true');
        resetTime();
        Sound.play('click');
        updateAll();
      });
      viewSeg.append(c);
    });
    const svSlider = slider({ id: 'lc-v', label: 'Geschwindigkeit $v$', min: 0, max: .999, step: .001, value: beta, show: b => `${fmt(b, 3)} c · γ = ${fmt(KKRel.gammaBeta(b), 3)}`, oninput: b => { beta = b; resetTime(); updateAll(); } });
    svSlider.input.addEventListener('change', () => persist()); // Reglerstand beim Loslassen merken
    svSlider.input.dataset.tick = 'off'; // Die Uhren-Ticks sind hier der Messklang, kein Rastertick darüber (Backlog W2-8)
    const showB = b => `${fmt(b, 3)} c · γ = ${fmt(KKRel.gammaBeta(b), 3)}`;
    // Deko: Anzeige zählt kurz hoch (die Simulation nimmt sofort den neuen Wert)
    const setBeta = b => {
      const from = beta; beta = b; svSlider.set(b); resetTime(); updateAll(); persist(); Sound.play('click');
      const out = svSlider.querySelector('.val');
      if (out && typeof Fx !== 'undefined' && Fx.countUp) Fx.countUp(out, from, b, { ms: 200, fmt: showB, tick: false });
    };
    // Feinknöpfe: Am Handy ist ein Pixel des Reglers schon etwa 0,003 c
    const fine = d => h('button', { class: 'btn small', type: 'button', 'aria-label': `v um 0,001 c ${d > 0 ? 'erhöhen' : 'verringern'}`, onclick: () => setBeta(clamp(Math.round((beta + d) * 1000) / 1000, 0, .999)) }, d > 0 ? '+0,001 c' : '−0,001 c');
    const resetBtn = h('button', { class: 'btn small ghost', type: 'button' }, 'Auf 0 zurücksetzen');
    resetBtn.addEventListener('click', () => setBeta(0));
    controls.append(h('h3', {}, 'Regler'), svSlider, h('div', { class: 'row' }, fine(-.001), fine(.001), resetBtn), viewSeg,
      h('p', { class: 'muted', html: rich('Die Uhr mit $d = 1{,}5$ m braucht ruhend $Δt\' = d/c = 5$ ns pro Tick.') }));

    // Laptop: Lichtuhren links, rechts Reiter, Aufträge und darunter die Regler. Die Werte-Tabelle steht darunter in Textbreite.
    root.append(h('p', { class: 'muted', html: rich('**RS1** = Raumschiff von Zweistein, darin ruht Uhr B. **RS2** = Raumschiff von Einstein, darin ruht Uhr A. Jede Sicht zeigt alles aus einem der beiden Raumschiffe.') }),
      w2Lab([lcWrap], [tabBar, missionBox, freeBox, controls], [tabBar, lcWrap, controls, missionBox, freeBox]), valBox,
      why('**Warum tickt die bewegte Uhr langsamer?** In der bewegten Uhr läuft das Photon schräg: Es muss den Spiegel „einholen“, der sich weiterbewegt. Der Weg $e = c·Δt\'\'$ ist länger als $d$. Weil $c$ aber fest ist, braucht das Photon für den längeren Weg mehr Zeit. Aus $d^2 = e^2 − s^2$ folgt $Δt\'\' = γ·Δt\'$.<br>**Relativ zu wem bewegt sich die Uhr?** Der Beobachter, in dessen System sich die Uhr bewegt, misst die längere Zeit $Δt\'\'$. Die Uhr selbst misst die Eigenzeit $Δt\' = d/c$.', 'Warum? (Lichtuhr)'),
      why('**Sicht RS1 / RS2:** In der Sicht RS2 ruht Uhr A (Einstein), Uhr B (Zweistein) fliegt vorbei. In der Sicht RS1 ist es umgekehrt: Uhr B ruht, Uhr A fliegt. In beiden Sichten tickt die **jeweils bewegte** Uhr langsamer. Das ist kein Widerspruch – die beiden Beobachter vergleichen unterschiedliche Uhrenpaare. Aufgelöst wird das in Welt 3 und 4.', 'Warum sind beide Sichten erlaubt?'));

    /* ---------- Canvas ---------- */
    const S = makeCanvas(lcWrap, .62, 500);
    const pal = w2Palette();
    let cols = pal();

    const gammaNow = () => KKRel.gammaBeta(beta);
    const tMove = () => gammaNow() * T0;
    const movingClock = () => view === 'rs2' ? 'B' : 'A';
    const resetTime = () => { T = 0; Sound.cancel('w2Tick'); }; // vorausgeplante Ticks der alten Zeitachse verstummen
    const tickRate = moving => moving ? 1 / (gammaNow() * T0) : 1 / T0;

    function panelRect(W, H) {
      const pad = 8, gap = 8;
      const w = (W - pad * 2 - gap) / 2;
      return [{ x: pad, y: 8, w, h: H - 16 }, { x: pad + w + gap, y: 8, w, h: H - 16 }];
    }

    function drawClockPanel(x0, y0, w, h, name, moving, phase, tickCount, sign, flash = 0) {
      const x = S.ctx;
      x.fillStyle = cols.sheet;
      roundRect(x, x0, y0, w, h, 7); x.fill();
      x.strokeStyle = moving ? cols.red : cols.ink; x.lineWidth = 2; x.stroke();
      x.font = '600 13px "Pixelify Sans", monospace';
      x.fillStyle = moving ? cols.red : cols.ink;
      x.fillText(name, x0 + 9, y0 + 19);
      x.font = '11px "Pixelify Sans", monospace';
      x.fillStyle = cols.pencil;
      x.fillText(moving ? 'bewegt' : 'ruht', x0 + 9, y0 + 33);

      const bw = Math.min(w - 34, 118, Math.round(w * .52)); // schmale Bühne: Platz für s und e
      const bh = Math.min(h * .48, 160);
      const by = y0 + 48;
      const baseX = x0 + (w - bw) / 2;
      const sMax = Math.max(0, Math.min(w - bw - 18, 86));
      const sPx = moving ? sMax * beta : 0;
      const startX = baseX - sPx / 2;
      const cx = startX + bw / 2;

      // Lichtweg
      x.save();
      x.setLineDash([5, 6]);
      x.strokeStyle = moving ? cols.red : cols.sheet;
      x.lineWidth = 2;
      x.beginPath();
      if (moving) { x.moveTo(startX, by + bh); x.lineTo(startX + sPx, by); }
      else { x.moveTo(cx, by + bh); x.lineTo(cx, by); }
      x.stroke();
      x.restore();

      // Spiegel: Startgeist und aktuelle Uhr
      if (moving && sPx > 4) {
        x.strokeStyle = 'rgba(120,128,150,.55)'; x.lineWidth = 2;
        x.beginPath(); x.moveTo(startX, by + bh); x.lineTo(startX + bw, by + bh); x.stroke();
        x.beginPath(); x.moveTo(startX, by); x.lineTo(startX + bw, by); x.stroke();
        x.setLineDash([3, 5]); x.beginPath(); x.moveTo(startX, by); x.lineTo(startX, by + bh); x.stroke(); x.setLineDash([]);
      }
      // aktuelle Spiegel
      x.strokeStyle = cols.text; x.lineWidth = 4; x.lineCap = 'round';
      x.beginPath(); x.moveTo(startX + sPx, by); x.lineTo(startX + sPx + bw, by); x.stroke();
      x.beginPath(); x.moveTo(startX + sPx, by + bh); x.lineTo(startX + sPx + bw, by + bh); x.stroke();
      x.lineWidth = 1.5; x.strokeStyle = cols.pencil;
      x.beginPath(); x.moveTo(startX + sPx, by); x.lineTo(startX + sPx, by + bh); x.stroke();
      x.beginPath(); x.moveTo(startX + sPx + bw, by); x.lineTo(startX + sPx + bw, by + bh); x.stroke();

      // Photon
      const px = moving ? startX + bw / 2 + sPx * phase : cx;
      const py = by + bh * (1 - phase);
      // Deko: Schweif aus vier verblassenden Kopien früherer Phasen (nur Lesen aus phase, nie Schreiben)
      x.fillStyle = cols.beam;
      for (let k = 4; k >= 1; k--) {
        const ph = phase - k * .035;
        if (ph < 0 || !decoOn()) continue;
        x.globalAlpha = .5 - k * .1;
        x.beginPath(); x.arc(Math.round(moving ? startX + bw / 2 + sPx * ph : cx), Math.round(by + bh * (1 - ph)), 5 - k * .7, 0, Math.PI * 2); x.fill();
      }
      x.globalAlpha = 1;
      // Bewegungslinien hinter der bewegten Uhr ab β > 0,8 (Deko, springen im Takt)
      if (moving && beta > .8 && decoOn()) {
        const nL = 2 + Math.round((beta - .8) * 20), off = (Math.floor(Date.now() / 90) % 3) * 4;
        x.strokeStyle = cols.red; x.lineWidth = 2; x.globalAlpha = .45;
        for (let i = 0; i < nL; i++) {
          const ly = Math.round(by + 6 + (bh - 12) * (i + .5) / nL), len = 12 + (i % 3) * 8, lx = startX + sPx - 6 - off - (i % 2) * 6;
          x.beginPath(); x.moveTo(Math.round(lx), ly); x.lineTo(Math.round(lx - len), ly); x.stroke();
        }
        x.globalAlpha = 1;
      }
      x.fillStyle = cols.beam;
      x.beginPath(); x.arc(px, py, 5, 0, Math.PI * 2); x.fill();
      x.strokeStyle = cols.text; x.lineWidth = 1.4; x.stroke();

      // Beschriftung d/s/e
      x.font = 'italic 15px "STIX Two Text", serif';
      x.fillStyle = cols.ink;
      x.fillText('d', Math.min(startX + sPx + bw + 5, x0 + w - 14), by + bh / 2 + 5);
      if (moving && sPx > 18) {
        x.strokeStyle = cols.red; x.fillStyle = cols.red; x.lineWidth = 1.8;
        x.beginPath(); x.moveTo(startX, by + bh + 13); x.lineTo(startX + sPx, by + bh + 13); x.stroke();
        x.beginPath(); x.moveTo(startX + sPx, by + bh + 13); x.lineTo(startX + sPx - 7, by + bh + 9); x.lineTo(startX + sPx - 7, by + bh + 17); x.closePath(); x.fill();
        x.font = 'italic 14px "STIX Two Text", serif';
        x.fillText('s = v·Δt″', Math.max(x0 + 4, Math.min(startX + sPx / 2 - 26, x0 + w - 62)), by + bh + 29);
        x.font = 'italic 13px "STIX Two Text", serif';
        x.fillStyle = cols.ink;
        x.fillText('e = c·Δt″', Math.max(x0 + 4, Math.min(startX + sPx * .55 + 6, x0 + w - 60)), by + bh * .45);
      }
      // Bewegungspfeile
      if (moving) {
        x.strokeStyle = cols.red; x.fillStyle = cols.red; x.lineWidth = 2;
        const ax = x0 + w - 34, ay = y0 + 58; // ganz innerhalb des Rahmens
        x.beginPath(); x.moveTo(ax + sign * 18, ay); x.lineTo(ax, ay); x.stroke();
        x.beginPath(); x.moveTo(ax, ay); x.lineTo(ax + sign * 7, ay - 4); x.lineTo(ax + sign * 7, ay + 4); x.closePath(); x.fill();
        x.font = 'italic 15px "STIX Two Text", serif';
        x.fillText('v', ax - 4, ay - 8);
      }

      // Tick-Zähler
      x.font = (flash > 0 ? '600 18px' : '600 14px') + ' "Pixelify Sans", monospace'; // Pop beim Tick (Deko)
      x.fillStyle = moving ? cols.red : cols.ink;
      x.fillText('Ticks: ' + tickCount, x0 + 9, y0 + h - 9);
    }

    function roundRect(x, x0, y0, w, h, r) {
      x.beginPath();
      x.moveTo(x0 + r, y0); x.arcTo(x0 + w, y0, x0 + w, y0 + h, r);
      x.arcTo(x0 + w, y0 + h, x0, y0 + h, r); x.arcTo(x0, y0 + h, x0, y0, r);
      x.arcTo(x0, y0, x0 + w, y0, r); x.closePath();
    }

    let lastTickA = 0, lastTickB = 0, flashA = 0, flashB = 0, uiAcc = 1;
    /* Jeder Tick ist hörbar: jede Uhr auf ihrer Bildschirmseite im Stereobild (A links, B rechts). Die Ticks werden 0,1 s im Voraus
       exakt auf ihren Zeitpunkt gelegt (Simulationszeit / 20 ns pro s), die bewegte Uhr tickt also genau um γ langsamer. */
    const sched = { A: 0, B: 0 }; let lastT = 0;
    function tickSounds() {
      if (T < lastT) { sched.A = 0; sched.B = 0; }
      lastT = T;
      for (const c of ['A', 'B']) {
        const per = rateOf(c) * T0, moving = movingClock() === c;
        if (sched[c] * per < T - 2 * per) sched[c] = Math.floor(T / per); // Regler bewegt: neu ansetzen
        for (let n = sched[c] + 1; n * per <= T + 2; n++) { // 2 ns Vorlauf = 0,1 s
          sched[c] = n;
          Sound.play('w2Tick', { when: Math.max(0, (n * per - T) / 20), pan: c === 'A' ? -.7 : .7, pitch: moving ? .84 : 1, force: true });
        }
      }
    }
    function rateOf(clock) { return movingClock() === clock ? gammaNow() : 1; }
    function draw(dt) {
      const tickA = Math.floor(T / (rateOf('A') * T0));
      const tickB = Math.floor(T / (rateOf('B') * T0));
      if (tickA !== lastTickA || tickB !== lastTickB) {
        if (tickA !== lastTickA) flashA = .25;
        if (tickB !== lastTickB) flashB = .25;
        lastTickA = tickA; lastTickB = tickB;
      }
      T += dt * 20; // 20 ns pro echter Sekunde
      tickSounds();
      flashA = Math.max(0, flashA - dt); flashB = Math.max(0, flashB - dt);

      const W = S.w, H = S.h, x = S.ctx;
      cols = pal(); // neu, sobald hell/dunkel wechselt
      x.clearRect(0, 0, W, H);
      x.fillStyle = cols.paper; x.fillRect(0, 0, W, H);
      const [L, R] = panelRect(W, H);
      const moving = movingClock();
      const phaseA = (T / (rateOf('A') * T0)) % 1;
      const phaseB = (T / (rateOf('B') * T0)) % 1;
      drawClockPanel(L.x, L.y, L.w, L.h, 'Uhr A · RS2', moving === 'A', phaseA, tickA, moving === 'A' ? -1 : 1, flashA);
      drawClockPanel(R.x, R.y, R.w, R.h, 'Uhr B · RS1', moving === 'B', phaseB, tickB, moving === 'B' ? 1 : -1, flashB);

      // Ticken markieren
      const mark = (P, on, col) => {
        if (!on) return;
        x.fillStyle = col; x.globalAlpha = .18;
        roundRect(x, P.x, P.y, P.w, P.h, 7); x.fill(); x.globalAlpha = 1;
      };
      mark(L, flashA > 0, cols.ink);
      mark(R, flashB > 0, cols.red);

      if (T < 1e-9) {
        x.font = '13px "Patrick Hand", cursive';
        x.fillStyle = cols.pencil;
        x.textAlign = 'center';
        x.fillText('Beide Uhren starten bei Tick 0. Der Regler startet die Simulation neu.', W / 2, H - 2);
        x.textAlign = 'left';
      }
    }

    /* ---------- Werte ---------- */
    function renderValues() {
      const g = gammaNow(), tm = tMove();
      const ta = Math.floor(T / (rateOf('A') * T0)), tb = Math.floor(T / (rateOf('B') * T0));
      ctx.setHelp({ values: { 'v/c': fmt(beta, 3), γ: fmt(g, 3), d: '1,50 m', s: fmt(beta * C * tm * 1e-9, 3) + ' m', e: fmt(C * tm * 1e-9, 3) + ' m', "Δt′": fmtNs(T0), "Δt″": fmtNs(tm), 'Ticks A': ta, 'Ticks B': tb, Sicht: view === 'rs2' ? 'RS2 (A ruht)' : 'RS1 (B ruht)' } });
      const moving = movingClock();
      const tSec = tm * 1e-9;
      const sM = beta * C * tSec;
      const eM = C * tSec;
      const rows = [
        ['$v/c$', fmt(beta, 3), 'Regler'],
        ['$γ = \\frac{1}{\\sqrt{1 − v^2/c^2}}$', fmt(g, 3), g > 20 ? 'fast Stillstand' : ''],
        ['$d$ (quer zur Bewegung)', '1,50 m', 'in beiden Systemen gleich'],
        ['$s = v·Δt\'\'$', fmt(sM, 3) + ' m', 'Strecke der Uhr'],
        ['$e = c·Δt\'\'$', fmt(eM, 3) + ' m', 'Photonenweg'],
        ['$Δt\' = \\frac{d}{c}$ (Eigenzeit)', fmtNs(T0), 'd = 1,5 m'],
        ['$Δt\'\' = γ·Δt\'$ (bewegte Uhr)', fmtNs(tm), 'eine Tickdauer'],
        ['Tick-Verhältnis bewegt : ruhend', `1 : ${fmt(g, 3)}`, 'bewegte Uhr langsamer'],
        ['Ticks in dieser Sicht', `A: ${ta} · B: ${tb}`, `bewegt: ${moving}`]
      ];
      valBox.innerHTML = `<h3>Live-Werte</h3><div class="tbl-wrap"><table class="vals"><tbody>${rows.map(([k, v, note]) => `<tr><td>${rich(k)}${note ? `<br><small class="muted">${note}</small>` : ''}</td><td class="v">${v}</td></tr>`).join('')}</tbody></table></div>`;
    }

    /* ---------- Missionen: eine pro Screen, Prüfen in der Karte ---------- */
    let finished = false; // nach dem Abschluss nichts mehr speichern: beim nächsten Mal geht es frisch los
    function persist(at) {
      if (finished) return;
      Store.data.parts['w2/lightclock'] = { m: solvedN, mistakes, at: Number.isInteger(at) ? at : (F ? F.st.index : 0), beta };
      Store.save();
    }
    function missionCard(i, solvedBefore, next) {
      const M = MISSIONS[i];
      const card = qcard({ q: M.text, label: 'Regler-Auftrag', ctx: { task: LC_SCENE + ' ' + plain(M.text) } });
      const check = h('button', { class: 'btn primary', type: 'button' }, 'Einstellung prüfen');
      const fb = h('div', { class: 'stack-s' });
      // Kein Tipp vor dem ersten Versuch: M.hint kommt erst nach einer falschen Einstellung. Einzeiliger Hinweis,
      // damit der Regler am Laptop (1366×768) wie bisher ins Bild ragt; die Feinknöpfe stehen direkt darunter.
      card.add(h('p', { class: 'muted', html: rich('Beobachte $γ$, während du $v$ änderst.') }),
        h('p', { class: 'muted', html: rich('Kontrollfrage: **Relativ zu wem bewegt sich die Uhr? Der misst die längere Zeit.**') }),
        h('div', { class: 'row' }, check), fb);
      const solvedView = () => { check.disabled = true; fb.innerHTML = ''; fb.append(feedback(true, { title: solvedBefore ? 'Schon gelöst.' : 'Richtig eingestellt!', body: M.answer + ' ' + M.why })); };
      if (solvedBefore) {
        askCtx(card, { solved: true, tries: [{ t: plain(M.answer), ok: true }], feedback: M.answer + ' ' + M.why }, false);
        solvedView();
        return card;
      }
      check.addEventListener('click', () => {
        if (mode === 1 || card._ask.solved) return;
        const said = `v = ${fmt(beta, 3)} c (γ = ${fmt(gammaNow(), 3)})`;
        if (M.test(beta)) {
          stamp(card, true);
          askTry(card, said, true, { solved: true, feedback: M.answer + ' ' + M.why });
          solvedView();
          next();
        } else {
          mistakes++;
          persist();
          stamp(card, false);
          askTry(card, said, false, { feedback: `Bei v = ${fmt(beta, 3)} c ist γ = ${fmt(gammaNow(), 3)}, das ist noch nicht der gesuchte Wert. Tipp: ${M.hint}` });
          fb.innerHTML = '';
          fb.append(feedback(false, { title: 'Noch nicht.', reason: `Bei $v = ${fmt(beta, 3)}\\,c$ ist $γ = ${fmt(gammaNow(), 3)}$. Das ist noch nicht der gesuchte Wert.`, hint: M.hint }));
        }
      });
      return card;
    }
    let F = null;
    F = qFlow({
      label: 'Mission', total: MISSIONS.length, solved: solvedN, at: sv.at, make: missionCard,
      save: ({ n, at }) => { solvedN = n; persist(at); },
      onAll: (last, fresh) => {
        if (!fresh) return;
        finished = true;
        ctx.finish(starsFrom(mistakes, 0, 2), `Lichtuhr gemeistert! ${missText(mistakes, 'Alle Einstellungen auf Anhieb.')} Die Zeitdilatation ist jetzt im Formelheft.`);
        tabBar.markDone(0);
        Progress.clearPart('w2', 'lightclock');
        last.add(h('div', { class: 'note', html: rich('**Alle Missionen geschafft!** Im freien Spiel kannst du weiter experimentieren.') }));
      }
    });
    missionBox.append(F.el);
    function setupMode() {
      missionBox.hidden = mode === 1;
      freeBox.hidden = mode !== 1;
      ctx.setHelp({ task: mode === 1 ? LC_FREE : LC_BASE, answer: '', feedback: '' });
      resetTime();
      updateAll();
    }
    function updateAll() { renderValues(); }

    const stopLoop = loop(dt => {
      draw(dt);
      uiAcc += dt;
      if (uiAcc >= .25) { uiAcc = 0; renderValues(); }
    });
    setupMode();
    return () => { stopLoop(); S.dispose(); };
  });
})();
