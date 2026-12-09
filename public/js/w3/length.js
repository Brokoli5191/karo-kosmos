'use strict';
/* =====================================================================
   Welt 3 · Modus 6: Zuglänge – Die Auflösung
   Das Rätsel aus Welt 2 (Mitschrift IMG_45848/49), beide Versionen
   aus beiden Systemen: L₀ = 100 m, v = 0,6 c, γ = 1,25. Labor und acht
   Fragen, eine pro Screen; das Labor zeigt Version und System der Frage
   am Schirm und verrät gefragte Werte erst nach dem Lösen.
   Version 1: Bahnhof markiert gleichzeitig ⇒ 80 m (Zug: 64 m).
   Version 2: Zug spritzt gleichzeitig ⇒ 100 m (Bahnhof: 125 m).
   Alle Marken landen am Bahnsteig und bleiben dort.
   ===================================================================== */
(() => {
  const D = W3Draw;
  const L0 = 100, BETA = .6, CN = KKSim.C_NS;
  const G = KKSim.gammaBeta(BETA), L = L0 / G;
  const V1L = KKSim.lengthV1(L0, BETA), V2L = KKSim.lengthV2(L0, BETA);
  const front2 = KKSim.toPlatform({ t: 0, x: L0 }, BETA); // Zug feuert vorne bei t′ = 0
  const VERS = {
    1: { events: [{ w: 'back', t: 0, x: 0 }, { w: 'front', t: 0, x: L }], by: 'station', range: { station: [-150, 150], train: [-300, 100] } },
    2: { events: [{ w: 'back', t: 0, x: 0 }, { w: 'front', t: front2.t * 1e9, x: front2.x }], by: 'train', range: { station: [-100, 350], train: [-150, 200] } }
  };
  const appear = (e, frame) => (frame === 'station' ? e.t : KKSim.toTrain({ t: e.t * 1e-9, x: e.x }, BETA).t * 1e9);
  const posAt = (xPlat, frame, tau) => (frame === 'station' ? xPlat : xPlat / G - BETA * CN * tau);

  const BASE = 'Ein Zug mit der Eigenlänge L0 = 100 m fährt mit v = 0,6c (γ = 1,25) an einem Bahnhof vorbei; im Bahnhofssystem ist er 80 m lang. Licht: 0,3 m pro ns, der Zug fährt also 0,18 m pro ns.';
  const V1 = BASE + ' Version 1: Männchen am Bahnsteig mit synchronisierten Bahnhofsuhren markieren die Stellen von Zuganfang und Zugende gleichzeitig im Bahnhofssystem; die Farbmarken bleiben am Bahnsteig.';
  const V2T = BASE + ' Version 2: Zwei Mitreisende mit synchronisierten Zuguhren feuern Farbspritzpistolen an Zuganfang und Zugende gleichzeitig im Zugsystem nach unten; die Farbflecken landen am Bahnsteig und bleiben dort.';
  const Q = [
    { v: 1, f: 'station', q: '**Bahnhofssystem:** Wie weit liegen die beiden Farbmarken auseinander?', task: V1 + ' Wie weit liegen die beiden Farbmarken im Bahnhofssystem auseinander?', unit: 'm', answer: V1L.station,
      checks: [{ test: v => Math.abs(v - 100) < 1, msg: '$100\\,\\text{m}$ ist die Eigenlänge im Zug. Der Bahnhof markiert den Zug, der sich relativ zu ihm bewegt: $L = L_0/γ$.' }, { test: v => Math.abs(v - 125) < 1, msg: 'Mal $γ$ ist die falsche Richtung. Für den Bahnhof ist der fahrende Zug kürzer.' }],
      hint: '$L = L_0/γ = 100\\,\\text{m}/1{,}25$', solution: '$L = \\frac{100\\,\\text{m}}{1{,}25} = 80\\,\\text{m}$', explain: '$80\\,\\text{m} = L_0/γ$: So lang misst der Bahnhof den Zug.' },
    { v: 1, f: 'train', q: '**Zugsystem:** Die Zuguhren vorne und hinten sind im Zug synchronisiert; im Bahnhofssystem geht die hintere um $200\\,\\text{ns}$ vor (wie in der Uhrenkette). Der Bahnhof markiert vorne und hinten zur selben Bahnhofszeit. Wie viel **früher** wird vorne markiert, gemessen mit den Zuguhren?',
      task: V1 + ' Die Zuguhren an Zuganfang und Zugende sind im Zugsystem synchronisiert; im Bahnhofssystem geht die hintere Zuguhr um 200 ns vor (hintere Uhren gehen vor). Der Bahnhof markiert vorne und hinten zur selben Bahnhofszeit. Wie viel früher wird vorne markiert als hinten, gemessen mit den Zuguhren (Zugzeit)?',
      grid: true, opts: [
        { t: '$200\\,\\text{ns}$', ok: true, why: 'Genau. Im selben Bahnhofs-Moment zeigt die vordere Zuguhr $200\\,\\text{ns}$ weniger als die hintere (hintere Uhren gehen vor). Die Markierung vorne passiert also in Zugzeit $200\\,\\text{ns}$ **früher** als hinten.' },
        { t: '$250\\,\\text{ns}$', why: '$250\\,\\text{ns} = γ·200\\,\\text{ns}$ gehört zu Version 2 (dort feuert der Zug gleichzeitig). Hier liest der Bahnhof beide Zuguhren im selben Bahnhofs-Moment ab: Sie unterscheiden sich genau um den Vorsprung.' },
        { t: '$160\\,\\text{ns}$', why: 'Nicht durch $γ$ teilen: Der Vorsprung von $200\\,\\text{ns}$ ist schon der Unterschied der beiden Zuguhr-Anzeigen im selben Bahnhofs-Moment.' },
        { t: 'Gar nicht, gleichzeitig', why: 'Gleichzeitig ist es nur im Bahnhofssystem. Im selben Bahnhofs-Moment zeigen die Zuguhren verschiedene Werte – in Zugzeit wird vorne früher markiert.' }
      ],
      hint: 'Was zeigen die beiden Zuguhren im selben Bahnhofs-Moment?' },
    { v: 1, f: 'train', q: 'Für den Zug fährt der Bahnsteig mit $0{,}6\\,c$ nach hinten. In den $200\\,\\text{ns}$ zwischen den beiden Markierungen (Zugzeit) wandert die **vordere** Marke mit dem Bahnsteig nach hinten. Wie weit?',
      task: V1 + ' Im Zugsystem wird vorne 200 ns früher markiert als hinten. Für den Zug fährt der Bahnsteig mit 0,6c = 0,18 m/ns nach hinten. Wie weit wandert die vordere Farbmarke mit dem Bahnsteig in diesen 200 ns nach hinten?', unit: 'm', answer: V1L.drift,
      checks: [{ test: v => Math.abs(v - 60) < 1, msg: 'Mit $c$ gerechnet. Der Bahnsteig fährt aber nur mit $0{,}6\\,c = 0{,}18\\,\\text{m/ns}$.' }, { test: v => Math.abs(v - 45) < 1, msg: '$45\\,\\text{m}$ gehört zu Version 2 ($250\\,\\text{ns}$). Hier sind es $200\\,\\text{ns}$.' }],
      hint: '$s = v·Δt = 0{,}18\\,\\text{m/ns}·200\\,\\text{ns}$', solution: '$s = 0{,}6·0{,}3\\,\\text{m/ns}·200\\,\\text{ns} = 36\\,\\text{m}$', explain: '$36\\,\\text{m}$ wandert die vordere Marke nach hinten, bevor hinten markiert wird.' },
    { v: 1, f: 'train', q: 'Wie weit liegen die beiden Farbmarken **im Zugsystem** auseinander?',
      task: V1 + ' Im Zugsystem wird vorne 200 ns früher markiert als hinten; in dieser Zeit wandert die vordere Marke mit dem Bahnsteig 36 m nach hinten, während hinten noch am Zugende markiert wird. Wie weit liegen die beiden Farbmarken im Zugsystem auseinander?', unit: 'm', answer: V1L.sepTrain,
      checks: [{ test: v => Math.abs(v - 136) < 1, msg: 'Die vordere Marke wandert nach **hinten**, also auf die hintere Marke zu: abziehen.' }, { test: v => Math.abs(v - 80) < 1, msg: '$80\\,\\text{m}$ ist der Abstand im Bahnhofssystem. Im Zugsystem: $100\\,\\text{m} − 36\\,\\text{m}$.' }],
      hint: '$100\\,\\text{m} − 36\\,\\text{m}$', solution: 'Abstand der Marken im Zugsystem: $d = L_0 − s = 100\\,\\text{m} − 36\\,\\text{m} = 64\\,\\text{m} = \\frac{80\\,\\text{m}}{γ}$', explain: '$64\\,\\text{m} = 80\\,\\text{m}/γ$: Für den Zug ist die Bahnsteig-Strecke zwischen den Marken verkürzt.' },
    { v: 2, f: 'station', q: '**Bahnhofssystem:** Beide Schützen feuern, wenn ihre Zuguhr denselben Wert zeigt. Im Bahnhofssystem geht die vordere Zuguhr $200\\,\\text{ns}$ nach und läuft als bewegte Uhr langsamer ($γ = 1{,}25$). Um wie viele Nanosekunden **später** (Bahnhofszeit) feuert vorne?',
      task: V2T + ' Beide Schützen feuern, wenn ihre Zuguhr denselben Wert zeigt. Im Bahnhofssystem geht die vordere Zuguhr 200 ns nach (hintere Uhren gehen vor), und Zuguhren gehen im Bahnhofssystem um den Faktor γ = 1,25 langsamer. Um wie viele Nanosekunden später (in Bahnhofszeit) wird vorne gefeuert als hinten?', unit: 'ns', answer: V2L.dtStation * 1e9,
      checks: [{ test: v => Math.abs(v - 200) < 3, msg: '$200\\,\\text{ns}$ ist die Zugzeit, die die vordere Uhr noch laufen muss. Als bewegte Uhr braucht sie dafür im Bahnhofssystem länger: mal $γ$.' }, { test: v => Math.abs(v - 160) < 3, msg: 'Durch $γ$ geteilt? Die bewegte Uhr geht im Bahnhofssystem **langsamer**: Für $200\\,\\text{ns}$ Zugzeit vergehen $γ·200\\,\\text{ns}$ Bahnhofszeit.' }],
      hint: '$Δt = γ·200\\,\\text{ns}$', solution: '$Δt = γ·200\\,\\text{ns} = 1{,}25·200\\,\\text{ns} = 250\\,\\text{ns}$. Die vordere Uhr muss noch $200\\,\\text{ns}$ (Zugzeit) laufen, im Bahnhofssystem dauert das um den Faktor $γ$ länger.', explain: '$250\\,\\text{ns} = γ·200\\,\\text{ns}$ – dieselbe Zahl wie bei der Lampe in der Zugmitte.' },
    { v: 2, f: 'station', q: 'Wie weit **fährt der Zug** in diesen $250\\,\\text{ns}$ (Bahnhofssystem)?',
      task: V2T + ' Im Bahnhofssystem wird vorne 250 ns später gefeuert als hinten. Wie weit fährt der Zug (0,6c = 0,18 m/ns) in diesen 250 ns?', unit: 'm', answer: V2L.drift,
      checks: [{ test: v => Math.abs(v - 75) < 1, msg: 'Mit $c$ gerechnet. Der Zug fährt mit $0{,}6\\,c = 0{,}18\\,\\text{m/ns}$.' }, { test: v => Math.abs(v - 36) < 1, msg: '$36\\,\\text{m}$ gehört zu Version 1 ($200\\,\\text{ns}$).' }],
      hint: '$0{,}18\\,\\text{m/ns}·250\\,\\text{ns}$', solution: '$s = 0{,}18\\,\\text{m/ns}·250\\,\\text{ns} = 45\\,\\text{m}$', explain: '$45\\,\\text{m}$ weiter vorne trifft der vordere Schuss den Bahnsteig.' },
    { v: 2, f: 'station', q: 'Wie weit liegen die beiden Farbflecken **im Bahnhofssystem** auseinander?',
      task: V2T + ' Im Bahnhofssystem wird vorne 250 ns später gefeuert als hinten; in dieser Zeit fährt der Zug 45 m weiter. Wie weit liegen die beiden Farbflecken im Bahnhofssystem auseinander?', unit: 'm', answer: V2L.sepStation,
      checks: [
        { test: v => Math.abs(v - 145) < 1, msg: 'Der Zug ist im Bahnhofssystem nur $80\\,\\text{m}$ lang, nicht $100\\,\\text{m}$.' },
        { test: v => Math.abs(v - 35) < 1, msg: 'Der Zug fährt nach **vorne**: Der vordere Fleck landet $45\\,\\text{m}$ weiter vorne – addieren.' },
        { test: v => Math.abs(v - 100) < 1, msg: '$100\\,\\text{m}$ ist der Abstand im **Zugsystem**. Im Bahnhofssystem: $80\\,\\text{m} + 45\\,\\text{m}$.' }
      ],
      hint: '$80\\,\\text{m} + 45\\,\\text{m}$', solution: 'Abstand der Flecken im Bahnhofssystem: $d = L + s = 80\\,\\text{m} + 45\\,\\text{m} = 125\\,\\text{m} = γ·L_0$', explain: '$125\\,\\text{m} = γ·L_0$. Im Zugsystem liegen die Flecken $100\\,\\text{m}$ auseinander – für den Zug ist die Bahnsteig-Strecke von $125\\,\\text{m}$ auf $100\\,\\text{m}$ verkürzt.' }
  ];
  /* m: Das Fazit versteht man auch ohne Labor; es steht im Wiederholungs-Pool (Welt 10). Die Zahlenfragen brauchen das Labor. */
  const FINAL = { m: 'length',
    q: 'Fazit: Bahnhof und Zug messen jeweils die Länge des **anderen** kürzer. Wer hat recht?',
    task: BASE + ' Version 1: Der Bahnhof markiert Zuganfang und Zugende gleichzeitig im Bahnhofssystem: Marken 80 m auseinander, im Zugsystem liegen sie 64 m auseinander. Version 2: Der Zug markiert gleichzeitig im Zugsystem: Flecken 100 m auseinander, im Bahnhofssystem 125 m. Bahnhof und Zug messen jeweils die Länge des anderen kürzer. Wer hat recht?',
    opts: [
      { t: 'Beide, ohne Widerspruch: Sie verstehen „gleichzeitig markiert“ verschieden.', ok: true, why: 'Genau. Version 1: Der Bahnhof markiert gleichzeitig ⇒ Zug $80\\,\\text{m}$; für den Zug liegen die Marken nur $64\\,\\text{m}$ auseinander. Version 2: Der Zug markiert gleichzeitig ⇒ $100\\,\\text{m}$; für den Bahnhof liegen die Flecken $125\\,\\text{m}$ auseinander. Jeder hält die Markierungen des anderen für nicht gleichzeitig.' },
      { t: 'Nur der Bahnhof, weil er ruht und der Zug sich in Wahrheit an ihm vorbeibewegt.', why: '„Ruhen“ ist relativ. Postulat 1: Kein IS ist ausgezeichnet.' },
      { t: 'Keiner: Die Längen ändern sich in Wahrheit nicht, alles ist Täuschung.', why: 'Die Messungen sind echt und reproduzierbar – keine optische Täuschung. Es gibt nur keine „wahre“ Gleichzeitigkeit, also auch keine absolute Länge eines bewegten Objekts.' }
    ],
    hint: 'Was braucht man, um eine bewegte Länge zu messen?'
  };
  (globalThis.W3Q = globalThis.W3Q || {}).length = { Q, FINAL };

  registerMode('w3', 'length', (root, ctx) => {
    let ver = 1, frame = 'station', tau = -150, playing = true;
    const tabBar = tabs([{ label: 'Version 1 · Bahnhof' }, { label: 'Version 2 · Zug' }], i => { setVer(i + 1); }, 0);
    const intro = h('div', { class: 'sheet lined stack-s' });
    const stageWrap = h('div', { class: 'w3-stage' });
    const frameSeg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Bezugssystem' });
    [['station', 'Bahnhofssystem'], ['train', 'Zugsystem']].forEach(([kk, l]) => {
      const b = h('button', { class: 'chip', type: 'button', 'data-f': kk, 'aria-pressed': String(frame === kk) }, l);
      b.addEventListener('click', () => { frame = kk; syncSeg(); restart(); });
      frameSeg.append(b);
    });
    const syncSeg = () => $$('.chip', frameSeg).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.f === frame)));
    const playBtn = h('button', { class: 'btn small', type: 'button' }, 'Pause');
    playBtn.addEventListener('click', () => { playing = !playing; if (playing && tau >= range()[1]) tau = range()[0]; playBtn.textContent = playing ? 'Pause' : 'Abspielen'; });
    const tSlider = h('input', { type: 'range', min: 0, max: 1000, step: 1, value: 0, 'aria-label': 'Zeit im gewählten System' });
    tSlider.addEventListener('input', () => { playing = false; playBtn.textContent = 'Abspielen'; const [a, b] = range(); tau = a + (b - a) * tSlider.value / 1000; });
    const tLabel = h('span', { class: 'val' });
    const controls = h('div', { class: 'sheet stack-s w3-controls' }, frameSeg,
      h('div', { class: 'slider' }, h('label', { class: 'lab' }, h('span', {}, 'Zeit im gewählten System'), tLabel), tSlider),
      h('div', { class: 'row' }, playBtn));
    const range = () => VERS[ver].range[frame];
    function restart() { tau = range()[0]; playing = true; playBtn.textContent = 'Pause'; }
    /* v = Version, f = System der Frage am Schirm (sonst das System, das in dieser Version markiert) */
    function setVer(v, quiet = false, f = null) {
      if (v !== 1 && v !== 2) return;
      const changed = v !== ver;
      ver = v; tabBar.select(v - 1);
      const want = f || VERS[ver].by;
      if (changed || !quiet || want !== frame) { frame = want; syncSeg(); restart(); }
      renderIntro();
    }
    function renderIntro() {
      intro.innerHTML = '';
      intro.append(ver === 1
        ? h('div', { class: 'stack-s' }, h('h3', {}, 'Version 1: Der Bahnhof markiert gleichzeitig'), h('p', { html: rich('Männchen am Bahnsteig mit synchronisierten **Bahnhofs**-Uhren spritzen Farbe auf den Bahnsteig, genau dort, wo Zuganfang und Zugende gerade sind – **gleichzeitig im Bahnhofssystem**. Schau es dir aus beiden Systemen an.') }))
        : h('div', { class: 'stack-s' }, h('h3', {}, 'Version 2: Der Zug spritzt gleichzeitig'), h('p', { html: rich('Jetzt feuern Farbspritzpistolen an Zuganfang und Zugende nach unten auf den Bahnsteig – **gleichzeitig im Zugsystem** (synchronisierte Zuguhren). Die Flecken bleiben am Bahnsteig.') })));
      ctx.setHelp({ task: `Simulator zur Zuglänge: Ein Zug (Eigenlänge L0 = 100 m) fährt mit v = 0,6c (γ = 1,25) an einem Bahnhof vorbei. ${ver === 1 ? 'Version 1: Der Bahnhof markiert Zuganfang und Zugende gleichzeitig im Bahnhofssystem.' : 'Version 2: Der Zug feuert Farbspritzpistolen an Zuganfang und Zugende gleichzeitig im Zugsystem auf den Bahnsteig.'} Gezeigt wird der Ablauf im Bahnhofs- oder Zugsystem mit den Zeitpunkten der Markierungen.`, values: { 'L0': '100 m', v: '0,6c', γ: '1,25', 'Zuglänge im Bahnhofssystem': '80 m', Ansicht: frame === 'station' ? 'Bahnhofssystem' : 'Zugsystem' } });
    }

    /* Was eine offene Frage wissen will, zeigt das Labor erst nach dem Lösen (sonst „?“): System Version Größe → Frage */
    const ASKED = { 'station len': 0, 'station 1 dist': 0, 'train 1 time': 1, 'train 1 dist': 3, 'station 2 time': 4, 'station 2 dist': 6 };
    const asked = key => ASKED[key] != null && F.n <= ASKED[key];

    /* ---------- Canvas ---------- */
    const S = makeCanvas(stageWrap, .74, 260); // höchstens 260 px: flacher in der breiten Laptop-Spalte, am Handy (360 px) unverändert
    let k = D.palette();
    function draw() {
      const W = S.w, H = S.h, c = S.ctx, u = Math.max(1, H / 240);
      k = D.palette();
      const V = VERS[ver];
      c.fillStyle = k.paper; c.fillRect(0, 0, W, H);
      const x0 = -60, x1 = 170, pad = 10;
      const toPx = m => pad + (m - x0) / (x1 - x0) * (W - 2 * pad);
      const yT = 74 * u, hT = 34 * u, yP = yT + hT + 12;
      // Bahnsteig
      const mapM = m => toPx(posAt(m, frame, tau));
      D.platformCv(c, k, W, yP, mapM, { from: -300, to: 400, step: 10, labelEvery: 50 });
      // Zug
      const tb = frame === 'station' ? BETA * CN * tau : 0, tf = tb + (frame === 'station' ? L : L0);
      D.trainCv(c, k, toPx(tb), yT, toPx(tf) - toPx(tb), hT);
      // Zuglänge im System
      c.save(); c.strokeStyle = k.ink; c.lineWidth = 1.5;
      const yb = yT - 12;
      c.beginPath(); c.moveTo(toPx(tb), yb); c.lineTo(toPx(tf), yb); c.moveTo(toPx(tb), yb - 4); c.lineTo(toPx(tb), yb + 4); c.moveTo(toPx(tf), yb - 4); c.lineTo(toPx(tf), yb + 4); c.stroke(); c.restore();
      D.label(c, `Zug: ${frame === 'station' && asked('station len') ? '?' : fmt(frame === 'station' ? L : L0, 0)} m`, (toPx(tb) + toPx(tf)) / 2, yb - 5, { font: D.NUM_S, color: k.ink, align: 'center' });
      // Wer markiert?
      if (ver === 1) {
        V.events.forEach(e => { const px = mapM(e.x), on = tau >= appear(e, frame); manCv(c, px, yP + 30 * u, on); });
      } else {
        V.events.forEach(e => {
          const px = toPx(e.w === 'back' ? tb : tf), on = tau >= appear(e, frame) && tau < appear(e, frame) + 30;
          c.save(); c.fillStyle = k.red; c.fillRect(px - 4, yT + hT - 2, 8, 8); c.restore();
          if (on) { c.save(); c.strokeStyle = k.red; c.lineWidth = 3; c.setLineDash([3, 3]); c.beginPath(); c.moveTo(px, yT + hT + 6); c.lineTo(px, yP); c.stroke(); c.restore(); }
        });
      }
      // Marken + Zeitstempel
      const marks = [];
      V.events.forEach(e => {
        const ta = appear(e, frame);
        if (tau < ta) return;
        const px = mapM(e.x);
        marks.push({ e, px, ta });
        D.splat(c, px, yP + 3, 5, k.red);
        const txt = `${frame === 'station' ? 't' : 't′'} = ${asked(`${frame} ${ver} time`) ? '?' : D.ns(ta, 0)}`;
        c.save(); c.font = D.NUM; const tw = c.measureText(txt).width; c.restore();
        D.label(c, txt, clamp(px - tw / 2, 3, W - tw - 3), yP + 54 * u, { font: D.NUM, color: k.red });
      });
      // Abstand der Marken
      if (marks.length === 2) {
        const [a, b] = marks.map(m => m.px).sort((p, q) => p - q);
        const dist = Math.abs(posAt(V.events[1].x, frame, tau) - posAt(V.events[0].x, frame, tau));
        const y = Math.min(yP + 68 * u, H - 24);
        c.save(); c.strokeStyle = k.red; c.lineWidth = 2;
        c.beginPath(); c.moveTo(a, y); c.lineTo(b, y); c.moveTo(a, y - 5); c.lineTo(a, y + 5); c.moveTo(b, y - 5); c.lineTo(b, y + 5); c.stroke(); c.restore();
        D.label(c, `Marken: ${asked(`${frame} ${ver} dist`) ? '?' : fmt(dist, 0)} m`, (a + b) / 2, y + 16, { font: D.NUM, color: k.red, align: 'center' });
      }
      // Kopf
      D.label(c, frame === 'station' ? 'Bahnhofssystem' : 'Zugsystem', 10, 18, { font: '600 14px "Pixelify Sans", monospace', color: k.ink });
      D.label(c, frame === 'station' ? 'Zug fährt mit 0,6 c nach rechts' : 'Bahnsteig fährt mit 0,6 c nach links', 10, 35, { color: k.pencil });
      D.label(c, `${frame === 'station' ? 't' : 't′'} = ${D.ns(tau, 0)}`, W - 10, 18, { font: D.NUM, color: k.text, align: 'right' });
      tLabel.textContent = `${frame === 'station' ? 't' : 't′'} = ${D.ns(tau, 0)}`;
    }
    function manCv(c, x, y, on) {
      c.save(); c.strokeStyle = on ? k.red : k.text; c.fillStyle = on ? k.red : k.text; c.lineWidth = 2;
      c.beginPath(); c.arc(x, y - 16, 3.5, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x, y); c.moveTo(x, y); c.lineTo(x - 4, y + 7); c.moveTo(x, y); c.lineTo(x + 4, y + 7);
      if (on) { c.moveTo(x, y - 9); c.lineTo(x - 6, y - 20); } else { c.moveTo(x, y - 9); c.lineTo(x - 6, y - 3); }
      c.moveTo(x, y - 9); c.lineTo(x + 6, y - 3); c.stroke(); c.restore();
    }

    const stop = loop(dt => {
      const [a, b] = range();
      if (playing) {
        const t0 = tau;
        tau += dt * (b - a) / 6;
        if (tau >= b) { tau = b; playing = false; playBtn.textContent = 'Nochmal'; }
        // Klang im Moment jeder Markierung (Spritzer / Schuss), im Takt der Animation; beim Ziehen am Zeitregler bleibt es still
        for (const e of VERS[ver].events) {
          const ta = appear(e, frame);
          if (t0 < ta && tau >= ta) Sound.play('w3Splat', { pan: e.w === 'back' ? -.5 : .5, pitch: e.w === 'back' ? 1 : 1.19, force: true });
        }
      }
      tSlider.value = String(Math.round((tau - a) / (b - a) * 1000));
      draw();
    });

    /* ---------- Fragen ---------- */
    function summaryEl() {
      return h('div', { class: 'stack-s' }, h('div', { class: 'tbl-wrap' }, h('table', { class: 'vals w3-vals', html: `<thead><tr><th>Abstand der Marken</th><th>Bahnhof</th><th>Zug</th></tr></thead><tbody>
        <tr><td>V1: Bahnhof markiert</td><td class="v"><b>${fmt(V1L.station, 0)} m</b></td><td class="v">${fmt(V1L.sepTrain, 0)} m</td></tr>
        <tr><td>V2: Zug spritzt</td><td class="v">${fmt(V2L.sepStation, 0)} m</td><td class="v"><b>${fmt(V2L.train, 0)} m</b></td></tr></tbody>` })),
        h('p', { class: 'muted', html: rich(`Fett: das System, das gleichzeitig markiert hat. Zeitversatz im jeweils anderen System: V1 im Zug vorne $${fmt(V1L.dtTrain * 1e9, 0)}\\,\\text{ns}$ **früher**, V2 im Bahnhof vorne $${fmt(V2L.dtStation * 1e9, 0)}\\,\\text{ns}$ **später**.`) }));
    }
    function solvedNote() {
      const note = h('div', { class: 'note tape w3-solved-note stack-s' },
        h('div', { class: 'pixel ink' }, 'Rätsel aus Welt 2 gelöst'),
        h('p', { html: rich('In Welt 2 hielt der Zug die Farbmarkierungen des Bahnhofs nicht für gleichzeitig. Jetzt ist klar, warum: **Gleichzeitigkeit ist relativ.** Beide messen die Länge des anderen kürzer, ohne Widerspruch.') }),
        h('p', { html: rich('**Ausblick:** Mit genau diesem Werkzeug – „gleichzeitig“ hängt vom IS ab – lösen wir in Welt 4 das Garagen-Paradoxon und das Zwillingsparadoxon.') }),
        h('div', { class: 'row' }, h('button', { class: 'btn small', type: 'button', onclick: () => Router.go('w2-train') }, 'Zurück zum Rätsel in Welt 2')));
      note.append(h('div', { class: 'stamp stay' }, h('span', { class: 'stamp-ink' }, 'GELÖST')));
      return note;
    }
    let shownAt = -1;
    const F = D.flow({
      ctx, mode: 'length', total: Q.length + 1, label: 'Frage', stars: [1, 4],
      // Neue Frage am Schirm: Labor in ihre Version und ihr System (nicht nach dem Lösen zurückspringen)
      onShow: i => { if (i === shownAt) return; shownAt = i; if (i >= 0 && i < Q.length) setVer(Q[i].v, true, Q[i].f); },
      msg: m => `Zuglänge aufgelöst! ${missText(m)} Das Rätsel aus Welt 2 ist geknackt.`,
      make: (j, done, next, F) => {
        const onDone = () => next();
        if (j < Q.length) {
          const S = Q[j];
          const card = S.opts
            ? mcq({ q: S.q, label: `Version ${S.v}`, opts: S.opts, hint: S.hint, task: S.task, grid: !!S.grid, done, onDone })
            : numq({ q: S.q, label: `Version ${S.v}`, unit: S.unit, answer: S.answer, checks: S.checks, hint: S.hint, solution: S.solution, explain: S.explain, task: S.task, done, onDone });
          return D.own(card);
        }
        const card = mcq({ q: FINAL.q, label: 'Fazit', opts: FINAL.opts, hint: FINAL.hint, task: FINAL.task, done,
          onDone: (first, m) => { card.add(summaryEl(), solvedNote()); onDone(first, m); } });
        if (done) card.add(summaryEl(), solvedNote());
        return D.own(card);
      }
    });

    root.append(
      h('div', { class: 'w3-rail', 'aria-hidden': 'true' }),
      tabBar, intro,
      // Laptop: Bühne links, Steuerung und Fragen rechts (Handy: untereinander wie bisher)
      labSplit([stageWrap], [controls, F.tally, F.el]),
      why('**Warum zwei verschiedene Längen?** Eine bewegte Länge misst man, indem man Anfang und Ende **gleichzeitig** markiert. „Gleichzeitig“ hängt aber vom IS ab.<br>**Version 1:** Der Bahnhof markiert gleichzeitig ⇒ $80\\,\\text{m}$. Für den Zug wurde vorne $200\\,\\text{ns}$ früher markiert; in der Zeit wandert die vordere Marke $36\\,\\text{m}$ zurück ⇒ $64\\,\\text{m} = 80\\,\\text{m}/γ$.<br>**Version 2:** Der Zug spritzt gleichzeitig ⇒ $100\\,\\text{m}$. Für den Bahnhof wurde vorne $250\\,\\text{ns}$ später gespritzt; in der Zeit fährt der Zug $45\\,\\text{m}$ ⇒ $125\\,\\text{m} = γ·L_0$.', 'Die Auflösung in Kurzform'));
    if (!intro.childElementCount) renderIntro();
    return () => { stop(); S.dispose(); };
  });

  if (typeof registerReview === 'function') registerReview('w3', { mcq: [FINAL] });
})();
