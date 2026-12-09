'use strict';
/* =====================================================================
   Welt 3 · Modus 4: Uhrenkette
   Labor: Zuguhren H, M, V (je 50 m auseinander) werden mit einem Lichtblitz
   aus der Mitte gestellt – im Zugsystem oder im Bahnsteigsystem betrachtet,
   mit Bahnsteig-Uhren darunter. Darunter acht Aufträge, einer pro Screen:
   Einstein-Synchronisation, „hintere Uhren gehen vor“ und der Profi-Check.
   Die Formel v·L₀/c² ist Bonus (freiwillig, kostet nie einen Stern).
   ===================================================================== */
(() => {
  const D = W3Draw;
  const L0 = 100, CN = KKSim.C_NS;
  const T_SET = 50 / CN;                       // 166,7 ns: auf diesen Wert werden H und V gestellt
  const OFF = { H: 73.4, V: -41.9 };           // „irgendeine“ Anzeige vor dem Stellen
  const XP = [-50, 0, 50];                     // Bahnsteig-Uhren (Bahnsteig-Koordinate in m)

  const SETUP = 'Im Zug (Eigenlänge L0 = 100 m) hängen drei Uhren: H hinten, M in der Mitte, V vorne, je 50 m auseinander. Von M geht ein Lichtblitz aus, M zeigt dabei 0. Wenn das Licht bei H und bei V eintrifft, wird jede auf 0 + 50 m/c ≈ 166,7 ns gestellt (Licht: 0,3 m pro ns).';
  const STEPS = [
    { kind: 'run', need: { view: 'train', beta: null },
      q: 'Stell bei den Reglern das **Zugsystem** ein und drück **Lichtblitz aus der Mitte**. Beobachte, wann H und V gestellt werden.',
      task: SETUP + ' Im Simulator soll das Zugsystem (der Zug ruht) gewählt und der Lichtblitz ausgelöst werden.' },
    { kind: 'mcq', label: 'Warum?', q: 'Warum dürfen H und V beim Eintreffen des Lichts auf **denselben Wert** gestellt werden?',
      task: SETUP + ' Betrachtet im Zugsystem (der Zug ruht): Warum dürfen H und V beim Eintreffen des Lichts auf denselben Wert gestellt werden?',
      opts: [
        { t: 'Das Licht läuft von M aus nach beiden Seiten gleich weit und hat im Zug in beide Richtungen $c$.', ok: true, why: 'Genau: Einstein-Synchronisation. Gleiche Wege ($50\\,\\text{m}$), gleiche Geschwindigkeit ($c$, Postulat 2) ⇒ das Licht trifft **im Zugsystem** gleichzeitig bei H und V ein.' },
        { t: 'Weil H und V gleich gebaut sind und deshalb von selbst immer dieselbe Zeit anzeigen.', why: 'Gleiche Bauart sorgt für gleiches Tempo, aber nicht für gleiche Anzeige. Dafür braucht es das Signal aus der Mitte.' },
        { t: 'Weil der Zug fährt und sich die beiden Laufzeiten nach vorne und nach hinten genau ausgleichen.', why: 'Im Zugsystem fährt der Zug nicht – er ruht. Dort hat das Licht in beide Richtungen $c$ und gleich lange Wege.' }
      ], hint: 'Gleiche Wege, gleiche Geschwindigkeit.' },
    { kind: 'mcq', label: 'Vorhersage', q: 'Der Zug fährt mit $v = 0{,}6\\,c$ an einem Bahnsteig vorbei. Werden H und V **im Bahnsteigsystem** gleichzeitig gestellt?',
      task: SETUP + ' Der Zug fährt mit v = 0,6c an einem Bahnsteig vorbei. Betrachtet im Bahnsteigsystem (auch dort hat das Licht in beide Richtungen die Geschwindigkeit c): Werden H und V gleichzeitig gestellt?',
      opts: [
        { t: 'Nein: H fährt dem Licht entgegen und wird früher gestellt, V fährt ihm davon und wird später gestellt.', ok: true, why: 'Genau. Im Bahnsteigsystem erreicht das Licht H nach $83{,}3\\,\\text{ns}$, V erst nach $333{,}3\\,\\text{ns}$. H wird früher gestellt und läuft danach schon weiter – darum zeigt H im Bahnsteigsystem mehr an: **Hintere Uhren gehen vor.**' },
        { t: 'Ja: Licht aus der Mitte kommt immer gleichzeitig bei beiden an, egal in welchem System man es betrachtet.', why: 'Nur in dem System, in dem die Mitte und die Uhren **ruhen**. Im Bahnsteigsystem bewegen sich die Uhren mit dem Zug.' },
        { t: 'Nein: V wird früher gestellt, weil das Licht in Fahrtrichtung den Schwung des Zuges mitbekommt.', why: 'Licht bekommt keinen Schwung mit (Postulat 2). V fährt dem Licht davon, H kommt ihm entgegen: H wird früher erreicht.' }
      ], hint: 'Welche Uhr kommt dem Licht im Bahnsteigsystem entgegen?' },
    { kind: 'run', need: { view: 'platform', beta: .6 },
      q: 'Schalte auf **Bahnsteigsystem** mit $v = 0{,}6\\,c$ und drück **Lichtblitz aus der Mitte**. Schau, wann H und wann V gestellt werden.',
      task: SETUP + ' Der Zug fährt mit v = 0,6c an einem Bahnsteig vorbei. Im Simulator soll das Bahnsteigsystem mit v = 0,6c gewählt und der Lichtblitz ausgelöst werden; abzulesen ist, wann H und V gestellt werden und was die Uhren danach anzeigen.' },
    { kind: 'mcq', label: 'Ablesen', grid: true, q: 'Nach dem Stellen, im Bahnsteigsystem ($v = 0{,}6\\,c$): In einem Moment, in dem alle Bahnsteig-Uhren dieselbe Zeit zeigen, liest man H, M und V ab. Welche Zuguhr zeigt **am meisten** an?',
      task: SETUP + ' Der Zug fährt mit v = 0,6c an einem Bahnsteig vorbei. Nachdem H und V gestellt sind, werden die drei Zuguhren in einem Moment des Bahnsteigsystems abgelesen (alle Bahnsteig-Uhren zeigen dieselbe Zeit). Welche Zuguhr zeigt am meisten an?',
      opts: [
        { t: 'Uhr H (hinten)', ok: true, why: 'Genau: **Hintere Uhren gehen vor, vordere gehen nach** (Mitschrift). H zeigt $200\\,\\text{ns}$ mehr als V, M liegt genau dazwischen.' },
        { t: 'Uhr M (Mitte)', why: 'M liegt genau dazwischen: $100\\,\\text{ns}$ hinter H und $100\\,\\text{ns}$ vor V.' },
        { t: 'Uhr V (vorne)', why: 'Umgekehrt: Die **vordere** Uhr geht nach. Sie fährt dem Licht davon und wird später gestellt.' },
        { t: 'Alle drei gleich viel', why: 'Das gilt im **Zugsystem**. Im Bahnsteigsystem wurden H und V zu verschiedenen Zeiten gestellt.' }
      ], hint: 'Welche Uhr wurde im Bahnsteigsystem zuerst gestellt und läuft seitdem schon weiter?' },
    { kind: 'num', pro: 1, label: 'Profi-Check', q: 'Profi-Check, Schritt 1: Im Bahnsteigsystem wird H $83{,}3\\,\\text{ns}$ nach dem Blitz gestellt, V $333{,}3\\,\\text{ns}$ nach dem Blitz. Wie viel **Bahnsteigzeit** liegt dazwischen?',
      task: 'Ein Zug (Eigenlänge 100 m) fährt mit v = 0,6c (γ = 1,25) an einem Bahnsteig vorbei. Die Zuguhren H (hinten) und V (vorne), 100 m auseinander, werden mit einem Lichtblitz aus der Zugmitte gestellt. Im Bahnsteigsystem erreicht das Licht H 83,3 ns nach dem Blitz und V 333,3 ns nach dem Blitz. Wie viel Bahnsteigzeit liegt zwischen diesen beiden Ereignissen?',
      unit: 'ns', answer: 250,
      checks: [
        { test: v => Math.abs(v - 200) < 3, msg: '$200\\,\\text{ns}$ ist der spätere Vorsprung von H. Gefragt ist die Bahnsteigzeit zwischen den beiden Ereignissen: $333{,}3 − 83{,}3$.' },
        { test: v => Math.abs(v - 1250 / 3) < 5, msg: 'Das ist die Summe. Gefragt ist der Abstand der beiden Zeitpunkte: $333{,}3 − 83{,}3$.' }
      ],
      hint: '$333{,}3\\,\\text{ns} − 83{,}3\\,\\text{ns}$', solution: '$Δt = t_{vorne} − t_{hinten} = 333{,}3\\,\\text{ns} − 83{,}3\\,\\text{ns} = 250\\,\\text{ns}$', explain: '$250\\,\\text{ns}$ Bahnsteigzeit zwischen „H gestellt“ und „V gestellt“.' },
    { kind: 'num', pro: 2, label: 'Profi-Check', q: 'Schritt 2: H ist schon gestellt und fährt mit dem Zug ($γ = 1{,}25$). Wie viele Nanosekunden läuft H während dieser $250\\,\\text{ns}$ Bahnsteigzeit weiter?',
      task: 'Ein Zug fährt mit v = 0,6c (γ = 1,25) an einem Bahnsteig vorbei. Die Zuguhr H ist gestellt und fährt mit dem Zug. Im Bahnsteigsystem vergehen 250 ns. Wie viele Nanosekunden läuft die Uhr H in dieser Zeit weiter?',
      unit: 'ns', answer: 200,
      checks: [
        { test: v => Math.abs(v - 312.5) < 4, msg: 'Mal $γ$ wäre die falsche Richtung. Eine Uhr, die sich relativ zum Bahnsteig bewegt, geht im Bahnsteigsystem **langsamer**: $250/1{,}25$.' },
        { test: v => Math.abs(v - 250) < 3, msg: 'H fährt mit dem Zug – im Bahnsteigsystem geht sie langsamer (Zeitdilatation): durch $γ$ teilen.' }
      ],
      hint: 'Bewegte Uhren gehen langsamer: durch $γ$ teilen.', solution: 'H läuft weiter: $Δt_H = \\frac{Δt}{γ} = \\frac{250\\,\\text{ns}}{1{,}25} = 200\\,\\text{ns}$', explain: '$250\\,\\text{ns}/1{,}25 = 200\\,\\text{ns}$: H bewegt sich relativ zum Bahnsteig und geht im Bahnsteigsystem um den Faktor $γ$ langsamer (Zeitdilatation).' },
    { kind: 'mcq', pro: 3, label: 'Profi-Check', q: 'Schritt 3: V wird auf $166{,}7\\,\\text{ns}$ gestellt. Was zeigt H in genau diesem Moment des Bahnsteigsystems – und was folgt daraus?',
      task: 'Ein Zug (Eigenlänge 100 m) fährt mit v = 0,6c (γ = 1,25). Die Zuguhren H (hinten) und V (vorne), 100 m auseinander, werden mit Licht aus der Zugmitte synchronisiert und beim Eintreffen jeweils auf 166,7 ns gestellt. Im Bahnsteigsystem wird H 83,3 ns nach dem Blitz gestellt, V 333,3 ns nach dem Blitz; in den 250 ns Bahnsteigzeit dazwischen läuft H um 200 ns weiter. Was zeigt H in dem Moment des Bahnsteigsystems, in dem V gestellt wird, und was folgt daraus?',
      opts: [
        { t: 'H zeigt $366{,}7\\,\\text{ns}$, V $166{,}7\\,\\text{ns}$: Im Bahnsteigsystem geht H um $200\\,\\text{ns}$ vor.', ok: true, why: 'Genau. $166{,}7 + 200 = 366{,}7\\,\\text{ns}$. Der Vorsprung von $200\\,\\text{ns}$ ist „hintere Uhren gehen vor“ (Bonus-Formel: $v·L_0/c^2$). Im Zugsystem zeigen trotzdem alle Uhren gleichzeitig dasselbe – keine ist falsch gestellt.' },
        { t: 'H zeigt $416{,}7\\,\\text{ns}$: H läuft die vollen $250\\,\\text{ns}$ weiter und geht um $250\\,\\text{ns}$ vor.', why: 'H fährt mit dem Zug: In $250\\,\\text{ns}$ Bahnsteigzeit läuft sie nur $250/1{,}25 = 200\\,\\text{ns}$ weiter.' },
        { t: 'Beide zeigen $166{,}7\\,\\text{ns}$, denn beide wurden auf genau diesen Wert gestellt.', why: 'Auf denselben Wert ja – aber im Bahnsteigsystem zu verschiedenen Zeiten. H lief in der Zwischenzeit schon $200\\,\\text{ns}$ weiter.' }
      ], hint: 'Startwert von H plus das, was H inzwischen weitergelaufen ist.' }
  ];
  const BONUS = {
    q: 'Zwei Zuguhren sind im Zugsystem $L_0 = 300\\,\\text{m}$ voneinander entfernt und dort synchronisiert. Der Zug fährt mit $v = 0{,}8\\,c$. Um wie viele Nanosekunden geht die hintere Uhr **im Bahnsteigsystem** vor? (Formel: $Δt = \\frac{v·L_0}{c^2}$)',
    task: 'Zwei Uhren in einem Zug sind im Zugsystem L0 = 300 m voneinander entfernt und dort (mit Licht aus der Mitte) synchronisiert. Der Zug fährt mit v = 0,8c an einem Bahnsteig vorbei. Um wie viele Nanosekunden geht die hintere Uhr im Bahnsteigsystem vor, wenn man beide im selben Bahnsteig-Moment abliest? Formel: Δt = v·L0/c², c = 3·10^8 m/s.',
    unit: 'ns', answer: 800,
    checks: [
      { test: v => Math.abs(v - 4000 / 3) < 10, msg: 'Mal $γ$ gehört nicht in den Uhrenvorsprung: $Δt = v·L_0/c^2$. ($γ·v·L_0/c^2$ ist der Unterschied der Lampen-Treffer.)' },
      { test: v => Math.abs(v - 480) < 5, msg: 'Nicht durch $γ$ teilen: $L_0$ ist schon der Abstand im Zugsystem.' },
      { test: v => Math.abs(v - 8e-7) < 1e-8, msg: 'Das ist der Wert in Sekunden. Gefragt sind Nanosekunden: mal $10^9$.' }
    ],
    hint: '$Δt = \\frac{0{,}8·c·300\\,\\text{m}}{c^2} = \\frac{0{,}8·300\\,\\text{m}}{3·10^8\\,\\text{m/s}}$',
    solution: '$Δt = \\frac{v·L_0}{c^2} = \\frac{0{,}8·300\\,\\text{m}}{3·10^8\\,\\text{m/s}} = 8·10^{−7}\\,\\text{s} = 800\\,\\text{ns}$',
    explain: '$Δt = \\frac{v·L_0}{c^2} = \\frac{0{,}8·300\\,\\text{m}}{3·10^8\\,\\text{m/s}} = 800\\,\\text{ns}$. Zum Vergleich: $100\\,\\text{m}$ bei $0{,}6\\,c$ ⇒ $200\\,\\text{ns}$.'
  };
  (globalThis.W3Q = globalThis.W3Q || {}).clocks = { STEPS, BONUS };

  /* Zeitleiste zum Profi-Check (Bahnsteigsystem) */
  function proSvg() {
    const X = t => 26 + t / 400 * 270;
    return D.wrap(`
      <line x1="16" y1="100" x2="304" y2="100" class="st-text"/>
      ${D.arrow(294, 100, 310, 100, 'st-text')}
      ${D.txt(312, 122, 't in ns', 'svt tiny', 'text-anchor="end"')}
      ${[0, 250 / 3, 1000 / 3].map(t => `<line x1="${X(t)}" y1="92" x2="${X(t)}" y2="108" class="st-ink"/>`).join('')}
      ${D.txt(X(0), 124, '0', 'svm', 'text-anchor="middle"')}
      ${D.txt(X(250 / 3), 124, '83,3', 'svm', 'text-anchor="middle"')}
      ${D.txt(X(1000 / 3), 124, '333,3', 'svm', 'text-anchor="middle"')}
      ${D.txt(X(0), 84, 'Blitz', 'svt tiny', 'text-anchor="middle"')}
      ${D.txt(X(250 / 3), 84, 'H gestellt', 'svt tiny red', 'text-anchor="middle"')}
      ${D.txt(X(1000 / 3), 84, 'V gestellt', 'svt tiny red', 'text-anchor="middle"')}
      <line x1="${X(250 / 3)}" y1="140" x2="${X(1000 / 3)}" y2="140" class="st-red"/>
      ${D.txt((X(250 / 3) + X(1000 / 3)) / 2, 158, 'H läuft schon', 'svt tiny red', 'text-anchor="middle"')}
      ${D.clockSvg(X(250 / 3), 44, 'H: 166,7', { red: true, w: 82 })}
      ${D.clockSvg(X(1000 / 3) - 20, 44, 'V: 166,7', { w: 82 })}
      ${D.txt(160, 18, 'beide werden auf 166,7 ns gestellt', 'svt tiny', 'text-anchor="middle"')}
    `, '0 0 320 170');
  }

  registerMode('w3', 'clocks', (root, ctx) => {
    const sv = Store.data.parts['w3/clocks'] || {};
    let beta = Number.isFinite(sv.beta) ? clamp(sv.beta, 0, .9) : .6;
    let view = sv.view === 'platform' ? 'platform' : 'train';
    let T = 0, phase = 'idle', tEnd = 1, pending = null;

    const stageWrap = h('div', { class: 'w3-stage' });
    const readout = h('div', { class: 'sheet stack-s w3-readout', 'aria-live': 'polite' });
    const viewSeg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Bezugssystem' });
    [['train', 'Zugsystem'], ['platform', 'Bahnsteigsystem']].forEach(([k, l]) => {
      const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(view === k), 'data-view': k }, l);
      b.addEventListener('click', () => { view = k; $$('.chip', viewSeg).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.view === k))); reset(); F.persist(); });
      viewSeg.append(b);
    });
    const vSlider = slider({ id: 'w3-clk-v', label: 'Zuggeschwindigkeit $v$', min: 0, max: .9, step: .05, value: beta, show: b => `${fmt(b, 2)} c`, oninput: b => { beta = Math.round(b * 100) / 100; reset(); F.persist(); } });
    const fireBtn = h('button', { class: 'btn primary', type: 'button' }, 'Lichtblitz aus der Mitte');
    const resetBtn = h('button', { class: 'btn small', type: 'button' }, 'Zurücksetzen');
    fireBtn.addEventListener('click', fire);
    resetBtn.addEventListener('click', reset);
    const controls = h('div', { class: 'sheet stack-s w3-controls' }, h('h3', {}, 'Steuerung'), viewSeg, vSlider, h('div', { class: 'row' }, fireBtn, resetBtn),
      h('p', { class: 'muted', html: rich('Zug: $L_0 = 100\\,\\text{m}$, Uhren H, M, V je $50\\,\\text{m}$ auseinander. Licht: $0{,}3\\,\\text{m}$ pro ns. H und V werden beim Eintreffen des Lichts auf $166{,}7\\,\\text{ns}$ gestellt.') }));

    /* ---------- Physik des Labors (alle Zeiten in ns, im gewählten System) ---------- */
    const lampOf = () => KKSim.lamp(L0, beta);
    function hits() { const l = lampOf(); return view === 'train' ? { H: l.trainBack * 1e9, V: l.trainFront * 1e9 } : { H: l.back * 1e9, V: l.front * 1e9 }; }
    const rate = () => (view === 'train' ? 1 : 1 / lampOf().gamma);        // so schnell laufen die Zuguhren im gewählten System
    function reading(key, t = T) {
      if (key === 'M') return t * rate();
      const hT = hits()[key];
      if (phase !== 'idle' && t >= hT) return T_SET + (t - hT) * rate();
      return OFF[key] + t * rate();
    }
    const isSet = key => key === 'M' || (phase !== 'idle' && T >= hits()[key]);
    /* Bahnsteig-Uhr an der Bahnsteig-Stelle xp: Position (m, gewähltes System) und Anzeige (ns) */
    function platClock(xp) {
      const g = lampOf().gamma;
      if (view === 'platform') return { x: xp, t: T };
      return { x: xp / g - beta * CN * T, t: T / g + beta * xp / CN };
    }

    /* ---------- Canvas ---------- */
    const S = makeCanvas(stageWrap, .8, 270); // höchstens 270 px: flacher in der breiten Laptop-Spalte, am Handy (360 px) unverändert
    let k = D.palette();
    const lampImg = Sprites.canvas('lamp');
    function windowM() {
      if (view === 'train') return [-78, 78];
      const l = lampOf(), half = l.L / 2, drift = beta * CN * (hits().V * 1.15 + 20);
      return [Math.min(-60, -half - 22), Math.max(60, half + drift + 22)];
    }
    function draw() {
      const W = S.w, H = S.h, c = S.ctx, u = Math.max(1, H / 250);
      k = D.palette();
      const [x0, x1] = windowM(), pad = 12;
      const toPx = m => pad + (m - x0) / (x1 - x0) * (W - 2 * pad);
      const l = lampOf();
      c.fillStyle = k.paper; c.fillRect(0, 0, W, H);
      const yBox = 62 * u, yTrain = 108 * u, hT = 38 * u, yBeam = yTrain + hT * .66, yPlat = yTrain + hT + 14 * u, yPBox = yPlat + 50 * u;
      // Zugposition im gewählten System
      const xc = view === 'train' ? 0 : beta * CN * T;
      const len = view === 'train' ? L0 : l.L;
      const pos = { H: xc - len / 2, M: xc, V: xc + len / 2 };
      // Bahnsteig + Lineal
      const mapM = view === 'train' ? m => toPx(m / l.gamma - beta * CN * T) : m => toPx(m);
      D.platformCv(c, k, W, yPlat, mapM, { from: -300, to: 400, step: 10, labelEvery: x1 - x0 > 200 ? 50 : 20 });
      // Zug + Lampe in der Mitte
      D.trainCv(c, k, toPx(pos.H), yTrain, toPx(pos.V) - toPx(pos.H), hT);
      if (phase === 'run' && view === 'platform') D.motionLinesCv(c, k, toPx(pos.H), yTrain, hT, beta, performance.now());
      if (lampImg) { c.save(); c.imageSmoothingEnabled = false; const s = 2; c.drawImage(lampImg, toPx(xc) - lampImg.width * s / 2, yTrain + 4, lampImg.width * s, lampImg.height * s); c.restore(); }
      // Licht aus der Mitte (Startort: Zugmitte beim Blitz = Ursprung im gewählten System)
      if (phase !== 'idle') {
        const hh = hits();
        const reachB = Math.min(T, hh.H) * CN, reachF = Math.min(T, hh.V) * CN;
        c.save(); c.strokeStyle = k.beam; c.lineWidth = 4; c.lineCap = 'round';
        c.beginPath(); c.moveTo(toPx(-reachB), yBeam); c.lineTo(toPx(reachF), yBeam); c.stroke();
        c.restore();
        // Deko: Photonen mit Schweif an den Lichtenden
        if (T < hh.H) D.photonCv(c, k, toPx(-reachB), yBeam, -1, u);
        if (T < hh.V) D.photonCv(c, k, toPx(reachF), yBeam, 1, u);
      }
      // Zuguhren in einer Reihe oben, Linien zur Uhr am Zug
      const slots = { H: W * .17, M: W * .5, V: W * .83 };
      for (const key of ['H', 'M', 'V']) {
        const px = toPx(pos[key]), set = isSet(key);
        c.save(); c.strokeStyle = set ? k.pencil : k.red; c.lineWidth = 1.4; c.setLineDash([3, 3]);
        c.beginPath(); c.moveTo(slots[key], yBox + 24); c.lineTo(px, yTrain - 2); c.stroke(); c.restore();
        c.save(); c.fillStyle = set ? k.ink : k.red; c.beginPath(); c.arc(px, yTrain + 3, 3.5, 0, Math.PI * 2); c.fill(); c.restore();
        D.clockCv(c, k, slots[key], yBox, D.ns(reading(key)), { title: key === 'H' ? 'H (hinten)' : key === 'M' ? 'M (Mitte)' : 'V (vorne)', color: set ? null : k.red });
      }
      // Bahnsteig-Uhren unten
      XP.forEach((xp, i) => {
        const pc = platClock(xp);
        if (pc.x < x0 + 2 || pc.x > x1 - 2) return;
        const px = toPx(pc.x), slot = W * (.17 + .33 * i);
        c.save(); c.strokeStyle = k.pencil; c.lineWidth = 1.2; c.setLineDash([2, 3]);
        c.beginPath(); c.moveTo(px, yPlat + 2); c.lineTo(slot, yPBox); c.stroke(); c.restore();
        D.clockCv(c, k, slot, yPBox, D.ns(pc.t), { title: 'Bahnsteig-Uhr' });
      });
      // Kopf
      D.label(c, view === 'train' ? 'Zugsystem' : 'Bahnsteigsystem', 10, 18, { font: '600 14px "Pixelify Sans", monospace', color: k.ink });
      D.label(c, beta === 0 ? 'Zug und Bahnsteig ruhen zueinander' : view === 'train' ? `Zug ruht, Bahnsteig fährt mit ${fmt(beta, 2)} c nach links` : `Zug fährt mit ${fmt(beta, 2)} c nach rechts`, 10, 35, { color: k.pencil });
      D.label(c, `${view === 'train' ? 't′' : 't'} = ${D.ns(T)}`, W - 10, 18, { font: D.NUM, color: k.text, align: 'right' });
      if (beta > 0) {
        if (view === 'platform') { const ax = Math.min(toPx(pos.V) + 8, W - 40); D.arrowCv(c, ax, yTrain + hT * .4, ax + 28, yTrain + hT * .4, k.red, 2.5); }
        else D.arrowCv(c, W - 14, yPlat + 26 * u, W - 52, yPlat + 26 * u, k.red, 2.5);
      }
    }

    /* ---------- Ablauf ---------- */
    let leadCounted = false;
    function reset() { T = 0; phase = 'idle'; leadCounted = false; fireBtn.disabled = false; Sound.cancel('w3Set'); renderReadout(); }
    function fire() {
      reset();
      tEnd = hits().V * 1.15 + 20;
      phase = 'run'; fireBtn.disabled = true;
      Sound.play('w3Flash');
      if (reduceMotion()) T = tEnd;
    }
    let wasSet = { H: false, V: false };
    function step(dt) {
      if (phase !== 'run') return;
      T = Math.min(tEnd, T + dt * tEnd / 3.2);
      const now = [];
      for (const key of ['H', 'V']) if (!wasSet[key] && isSet(key)) { wasSet[key] = true; now.push(key); renderReadout(); }
      // Stellen von H (links) und V (rechts) = ein Klick im Moment des Eintreffens; im Zugsystem gleichzeitig = EIN Klick in der Mitte,
      // im Bahnsteigsystem zwei im echten Zeitabstand der Animation (Zeitpunkte wie die Pings im Lampen-Labor)
      const hh = hits();
      if (now.length === 2 && Math.abs(hh.H - hh.V) < .05) Sound.play('w3Set', { pan: 0 });
      else for (const key of now) Sound.play('w3Set', { pan: key === 'H' ? -.6 : .6, pitch: key === 'H' ? 1 : 1.26,
        when: now.length === 2 ? Math.max(0, (hh[key] - Math.min(hh.H, hh.V)) * 3.2 / tEnd) : 0 });
      if (T >= tEnd) done();
    }
    function done() {
      phase = 'done'; fireBtn.disabled = false;
      renderReadout();
      const r = flashResult(view, beta);
      ctx.setHelp({ values: Object.assign(labValues(), { 'letzter Blitz': r.said }) });
      if (pending && pending.need.view === view && (pending.need.beta == null || Math.abs(pending.need.beta - beta) < 1e-6)) {
        const p = pending; pending = null;
        if (p.card.solve(r.said, r.body, true, r.values)) p.next();
      }
    }
    /**
     * Ergebnis eines Lichtblitzes im System v bei b = v/c (b = null: im Zugsystem egal), am Ende der Animation:
     * Antwort, Rückmeldung und Werte – auch für schon erledigte Aufträge.
     */
    function flashResult(v, b) {
      const l = KKSim.lamp(L0, b == null ? .6 : b), r = v === 'train' ? 1 : 1 / l.gamma;
      const hh = v === 'train' ? { H: l.trainBack * 1e9, V: l.trainFront * 1e9 } : { H: l.back * 1e9, V: l.front * 1e9 };
      const end = hh.V * 1.15 + 20;
      const shows = `H ${D.ns(T_SET + (end - hh.H) * r)}, M ${D.ns(end * r)}, V ${D.ns(T_SET + (end - hh.V) * r)}`;
      const sys = v === 'train' ? 'Zugsystem' : 'Bahnsteigsystem';
      const head = b == null ? sys : b === 0 ? 'v = 0 (Zug und Bahnsteig ruhen zueinander)' : `${sys}, v = ${fmt(b, 2)}c`;
      const same = Math.abs(hh.H - hh.V) < .05;
      const values = { System: v === 'train' ? 'Zugsystem (Zug ruht)' : 'Bahnsteigsystem (Zug fährt)' };
      if (b != null) Object.assign(values, { v: fmt(b, 2) + 'c', γ: fmt(l.gamma, 3) });
      Object.assign(values, { 'H gestellt nach': D.ns(hh.H), 'V gestellt nach': D.ns(hh.V), 'Zuguhren H, M, V danach': shows });
      return {
        said: `${head}: H gestellt nach ${D.ns(hh.H)}, V gestellt nach ${D.ns(hh.V)}; danach ${shows}`,
        body: `${b == null ? sys : b === 0 ? '$v = 0$' : `${sys}, $v = ${fmt(b, 2)}\\,c$`}: H gestellt nach **${D.ns(hh.H)}**, V nach **${D.ns(hh.V)}**. ${same ? 'Gleichzeitig gestellt.' : 'H zuerst gestellt.'}`,
        values
      };
    }
    function labValues() {
      return { System: view === 'train' ? 'Zugsystem (Zug ruht)' : 'Bahnsteigsystem (Zug fährt)', v: fmt(beta, 2) + 'c', γ: fmt(lampOf().gamma, 3), 'Zuguhren H, M, V': `${D.ns(reading('H'))}, ${D.ns(reading('M'))}, ${D.ns(reading('V'))}` };
    }
    function renderReadout() {
      wasSet = { H: isSet('H'), V: isSet('V') };
      const hh = hits();
      readout.innerHTML = '';
      const lead = reading('H') - reading('V');
      const line = phase === 'idle'
        ? 'H und V zeigen noch irgendetwas. Drück „Lichtblitz aus der Mitte“.'
        : !(isSet('H') && isSet('V')) ? 'Licht unterwegs … gestellt wird beim Eintreffen.'
          : view === 'train' ? `Im Zugsystem wurden H und V gleichzeitig gestellt (nach ${D.ns(hh.H)}): Alle Zuguhren zeigen jetzt gleichzeitig dasselbe.`
            : `Im Bahnsteigsystem wurde H nach ${D.ns(hh.H)} gestellt, V erst nach ${D.ns(hh.V)}. Jetzt zeigt H **${D.ns(lead)}** mehr als V: Die hintere Uhr geht vor.`;
      const p = h('p', { html: rich(line) });
      readout.append(h('div', { class: 'pixel' }, 'Was passiert?'), p);
      // Deko: der Vorsprung zählt beim ersten Erscheinen kurz hoch
      if (phase !== 'idle' && isSet('H') && isSet('V') && view === 'platform' && !leadCounted) { leadCounted = true; const bs = p.querySelectorAll('b, strong'), b = bs[bs.length - 1]; if (b) D.countTo(b, lead); }
      renderValuesHelp();
    }
    function renderValuesHelp() {
      ctx.setHelp({ task: 'Simulator: Im Zug (Eigenlänge 100 m) hängen drei Uhren H (hinten), M (Mitte) und V (vorne), je 50 m auseinander. Ein Lichtblitz aus der Mitte stellt H und V beim Eintreffen auf 166,7 ns (Einstein-Synchronisation). Betrachtet wird das im Zugsystem oder im Bahnsteigsystem, der Zug fährt mit v.', values: labValues() });
    }

    /* ---------- Aufträge ---------- */
    const F = D.flow({
      ctx, mode: 'clocks', total: STEPS.length, label: 'Auftrag', stars: [1, 3],
      extra: () => ({ beta, view }),
      msg: m => `Uhrenkette geschafft! ${missText(m)} Hintere Uhren gehen vor – und keine ist falsch gestellt. Die Bonus-Formel $Δt = v·L_0/c^2$ steht jetzt im Formelheft.`,
      make: (j, done, next, F) => {
        const S = STEPS[j];
        if (S.kind === 'run') {
          const r = done ? flashResult(S.need.view, S.need.beta) : {};
          const card = D.taskCard({ q: S.q, task: S.task, done, doneTry: r.said, doneFb: r.body, doneValues: r.values });
          if (!done) pending = { card, need: S.need, next };
          return card;
        }
        const onDone = () => next();
        const card = S.kind === 'num'
          ? numq({ q: S.q, label: S.label, unit: S.unit, answer: S.answer, checks: S.checks, hint: S.hint, solution: S.solution, explain: S.explain, task: S.task, done, doneValue: fmtSig(S.answer, 4), onDone })
          : mcq({ q: S.q, label: S.label, opts: S.opts, hint: S.hint, task: S.task, grid: !!S.grid, done, onDone });
        if (S.pro) D.scene(card, 'Im Bahnsteigsystem, v = 0,6 c', proSvg());
        return D.own(card);
      }
    });

    /* Bonus: freiwillig, nie Pflicht, kostet nie einen Stern */
    const bonus = h('details', { class: 'w3-bonus w3-more stack-s' }, h('summary', { class: 'pixel' }, 'Bonus (freiwillig): Wie groß ist der Vorsprung?'),
      h('p', { class: 'muted', html: rich('Über den Schulstoff hinaus: Wie groß der Vorsprung ist, sagt die Formel $Δt = \\frac{v·L_0}{c^2}$ ($L_0$ = Abstand der Uhren im Zugsystem). Diese Aufgabe zählt nicht zum Abschluss.') }),
      D.own(numq({ q: BONUS.q, label: 'Bonus', unit: BONUS.unit, answer: BONUS.answer, checks: BONUS.checks, hint: BONUS.hint, solution: BONUS.solution, explain: BONUS.explain, task: BONUS.task, countReveal: false })));

    root.append(
      h('div', { class: 'w3-rail', 'aria-hidden': 'true' }),
      profSays('Im Zug hängen drei Uhren: **H** (hinten), **M** (Mitte) und **V** (vorne). Ein Lichtblitz aus der Mitte stellt sie nach Einstein. Schau dir das im **Zugsystem** und im **Bahnsteigsystem** an. Mitschrift: „**Hintere Uhren gehen vor, vordere gehen nach.**“', { scale: 2 }),
      // Laptop: Bühne und Uhren-Anzeige links, Steuerung und Aufträge rechts (Handy: untereinander wie bisher)
      labSplit([stageWrap, readout], [controls, F.tally, F.el]),
      bonus,
      why('**Warum gehen hintere Uhren vor?** Im Bahnsteigsystem fährt H dem Synchronisier-Licht entgegen und wird früher gestellt als V. In der Zwischenzeit läuft H schon weiter. Liest man im selben Bahnsteig-Moment ab (alle Bahnsteig-Uhren zeigen dieselbe Zeit), zeigt H mehr an.<br>**Falsch gestellt?** Nein. Im Zugsystem sind alle Zuguhren korrekt synchron. Für den Zug gehen umgekehrt die Bahnsteig-Uhren auseinander – schalte im Labor auf „Zugsystem“ und schau auf die Bahnsteig-Uhren.', 'Hintere Uhren gehen vor'));

    const stopLoop = loop(dt => { step(dt); draw(); });
    reset();
    return () => { stopLoop(); S.dispose(); };
  });
})();
