'use strict';
/* =====================================================================
   Welt 9 · Planetarium „Die Mars-Schleife“
   Kreisbahnen (Erde 1 AE / 1 a, Mars 1,524 AE / 1,881 a, Marsbahn 1,85° geneigt).
   Bild „Sonne in der Mitte“ und Bild „Erde in der Mitte“ (Deferent + Epizykel),
   dazu der Himmel von der Erde aus, Länge und Breite im gleichen Maßstab.
   ===================================================================== */
(() => {
  const K = KKKepler;
  const L0 = 100;                 // Länge der ersten Opposition (°): ergibt eine deutliche Schleife
  const T0 = -0.3;                // Start 110 Tage vor der ersten Opposition (t in Jahren, Opposition bei t = 0)
  const SYN = K.synodic();        // ≈ 2,135 a ≈ 780 d
  const OPTS = { lambda0: L0, tOpp: 0 };
  const dayOf = t => (t - T0) * K.YEAR_D;
  const oppDays = t => { const out = []; for (let k = 0; k * SYN <= t + 1e-9; k++) if (k * SYN > T0) out.push(dayOf(k * SYN)); return out; };
  const D1 = Math.round(dayOf(0)), D2 = Math.round(dayOf(SYN));

  /* Sterne am Himmelsband: fest in Länge/Breite (deterministisch) */
  const STARS = (() => { const r = K.mulberry32(9091); const out = []; for (let k = 0; k < 160; k++) out.push({ l: r() * 360, b: (r() - .5) * 26, m: r() }); return out; })();

  /* Aufträge. task = eigenständige Aufgabe für „Frag Claude“ (ohne Bedienung des Planetariums) */
  const MODEL = 'Erde und Mars laufen auf Kreisbahnen um die Sonne: die Erde mit 1 AE Abstand in 1 Jahr, Mars mit 1,524 AE Abstand in 1,881 Jahren.';
  const TASKS = [
    { kind: 'retro', q: 'Lass die Zeit laufen und halte an (Pause oder ±10 Tage), sobald Mars am Himmel **rückwärts nach Westen** läuft. Dann „Jetzt prüfen“.',
      task: `${MODEL} Von der Erde aus gesehen wandert Mars meist nach Osten vor den Sternen. Wann ist er rückläufig, wandert also nach Westen?`,
      why: 'Genau: Rund um die Opposition, etwa 36 Tage davor bis 36 Tage danach, wandert Mars vor den Sternen zurück nach Westen. Im Modell dauert die Rückläufigkeit rund 73 Tage über etwa 16°.',
      hint: 'Rückläufig ist Mars nur einige Wochen lang, rund um eine Opposition.' },
    { kind: 'mc', q: 'Mars ist von der Erde aus gesehen genau dann rückläufig, wenn Erde und Mars eine bestimmte Stellung haben. Welche?',
      task: `${MODEL} Von der Erde aus gesehen ist Mars einige Wochen lang rückläufig. Welche Stellung haben Erde und Mars dann?`,
      opts: [
        { t: 'Beide auf derselben Seite der Sonne, die Erde überholt Mars gerade.', ok: true, why: 'Genau: die **Opposition**. Mars steht dann von der Erde aus gegenüber der Sonne und ist der Erde am nächsten. Die schnellere Erde überholt ihn auf der Innenbahn.' },
        { t: 'Auf verschiedenen Seiten der Sonne, möglichst weit voneinander weg.', why: 'Dann ist Mars am weitesten weg und läuft am Himmel ganz normal nach Osten. Rückläufig wird er nur rund um die Opposition.' },
        { t: 'Mars steht gerade ganz außen auf seiner Bahn, am weitesten von der Sonne.', why: 'Im Modell sind die Bahnen Kreise, der Abstand zur Sonne bleibt immer gleich. Es kommt auf die Stellung von Erde und Mars zueinander an.' }
      ], hint: 'Achte auf die Stellung von Erde und Mars zur Sonne, während Mars am Himmel rückläufig ist.' },
    { kind: 'mc', m: 'planetarium', q: 'Läuft Mars während seiner Schleife wirklich rückwärts um die Sonne?',
      task: `${MODEL} Von der Erde aus gesehen beschreibt Mars vor den Sternen eine Schleife und wandert dabei einige Wochen lang nach Westen. Läuft Mars dabei wirklich rückwärts um die Sonne?`,
      opts: [
        { t: 'Nein: Nur die Blickrichtung von der Erde aus schwenkt etwas zurück.', ok: true, why: 'Genau. Um die Sonne läuft Mars die ganze Zeit im selben Drehsinn. Nur die Blickrichtung von der Erde aus schwenkt zurück, weil die schnellere Erde ihn überholt: wie ein langsameres Auto, das beim Überholen vor den fernen Bergen scheinbar zurückfällt.' },
        { t: 'Ja: Mars kehrt kurz um und läuft ein Stück seiner Bahn zurück.', why: 'Mars läuft auf seiner Bahn immer im selben Drehsinn weiter. Nur die Richtung, in der wir ihn von der Erde aus sehen, schwenkt zurück.' },
        { t: 'Ja, aber das zeigt sich nur im Modell mit der Sonne in der Mitte.', why: 'Mit der Sonne in der Mitte läuft Mars gerade **nie** rückwärts. Die Schleife ist eine scheinbare Bewegung, von der bewegten Erde aus gesehen.' }
      ], hint: 'Verfolge Mars auf seiner Bahn um die Sonne, während er am Himmel rückläufig ist.' },
    { kind: 'num', q: 'Im Modell braucht die Erde 1 Jahr und Mars 1,881 Jahre für einen Umlauf um die Sonne. Lass die Zeit laufen (oder nimm „Zur nächsten Opposition“) und lies im Protokoll ab: Wie viele Tage liegen zwischen zwei Oppositionen des Mars?',
      task: `${MODEL} In einer Opposition überholt die Erde Mars. Wie viele Tage liegen zwischen zwei Oppositionen des Mars?`,
      unit: 'Tage', answer: SYN * K.YEAR_D,
      checks: [
        { test: v => Math.abs(v - 1.881 * K.YEAR_D) < 8, msg: 'Das ist die Umlaufzeit des Mars um die Sonne (1,881 Jahre). Bis zur nächsten Opposition muss die Erde Mars aber wieder einholen, das dauert länger.' },
        { test: v => Math.abs(v - 365.25) < 4, msg: 'Das ist ein Erdjahr. Nach einem Jahr ist Mars aber schon ein gutes Stück weitergelaufen, die Erde braucht länger, um ihn wieder einzuholen.' },
        { test: v => Math.abs(v - SYN) < .05, msg: 'Das sind Jahre, nicht Tage. Schreib „a“ dazu oder rechne in Tage um.' }
      ], hint: 'Bilde die Differenz der Tage von zwei aufeinanderfolgenden Oppositionen.',
      solution: `Oppositionen am Tag ${D1} und am Tag ${D2}: $Δt = ${D2}\\,\\text{d} − ${D1}\\,\\text{d} ≈ 780\\,\\text{d}$, also etwa alle 26 Monate. (Bonus: $\\frac{1}{T_{syn}} = \\frac{1}{1\\,\\text{a}} − \\frac{1}{1{,}881\\,\\text{a}}$ ⇒ $T_{syn} ≈ 2{,}135\\,\\text{a} ≈ 780\\,\\text{d}$.)` },
    { kind: 'mc', q: 'Vergleiche die Bilder „Sonne in der Mitte“ und „Erde in der Mitte“: Die rote Blickrichtung von der Erde zum Mars ist in beiden **immer exakt gleich**. Was folgt daraus?',
      task: 'Die Mars-Schleife lässt sich auf zwei Arten berechnen: mit der Sonne in der Mitte (Erde und Mars auf Kreisbahnen um die Sonne) und mit der Erde in der Mitte (Mars auf einem Epizykel, dessen Mittelpunkt auf einem Deferenten um die Erde läuft). Mit passenden Radien und Umlaufzeiten zeigt die Richtung von der Erde zum Mars in beiden Modellen immer exakt gleich. Was folgt daraus?',
      opts: [
        { t: 'Die Schleife allein kann nicht zwischen den Modellen entscheiden.', ok: true, why: 'Genau. Mit Deferent (so groß wie die Marsbahn) und Epizykel (so groß wie die Erdbahn) kommt exakt dieselbe Richtung heraus. Die Beobachtung der Schleife passt zu beiden Modellen.' },
        { t: 'Das geozentrische Modell ist widerlegt, weil es die Schleife nicht zeigt.', why: 'Es zeigt sie sehr wohl: Mit Deferent und Epizykel ergibt sich genau dieselbe Richtung und damit dieselbe Schleife.' },
        { t: 'Das heliozentrische Modell ist bewiesen, weil es die Schleife zeigt.', why: 'Beide Modelle zeigen dieselbe Schleife. Ein Beweis braucht eine Beobachtung, die nur eines der beiden Modelle erklärt.' }
      ], hint: 'Wenn zwei Modelle immer dieselbe Richtung liefern: Kann die Richtung zwischen ihnen entscheiden?' },
    { kind: 'mc', m: 'planetarium', q: 'Wenn die Mars-Schleife zu beiden Weltbildern passt: Was sprach am Ende für die Sonne in der Mitte?',
      task: 'Die Schleifenbewegung des Mars lässt sich mit der Erde in der Mitte (Deferent und Epizykel) genauso beschreiben wie mit der Sonne in der Mitte. Was sprach am Ende für das heliozentrische Weltbild?',
      opts: [
        { t: 'Einfachheit und neue Belege: Venusphasen, Keplers Gesetze, später die Parallaxe.', ok: true, why: 'Genau. Die Schleifen ergeben sich ganz von selbst aus der Erdbewegung. Galileis Venusphasen (1610) widerlegten das ptolemäische Modell, Keplers Ellipsen sagten die Planetenorte viel genauer voraus, und 1838 wurde endlich die Fixsternparallaxe gemessen.' },
        { t: 'Allein die Mars-Schleife, denn nur die Heliozentrik kann sie erklären.', why: 'Beide Modelle erklären die Schleife gleich gut. Entschieden haben andere Beobachtungen.' },
        { t: 'Kopernikus konnte durch sein Fernrohr die Erde um die Sonne laufen sehen.', why: 'Kopernikus (1473–1543) hatte noch kein Fernrohr, und die Bewegung der Erde kann man von der Erde aus nicht direkt sehen. Er hatte vor allem ein neues Modell. Die Belege kamen später, mit Fernrohr und genauen Messungen.' }
      ], hint: 'Denk an Galilei (1610), an Kepler und an die Fixsternparallaxe.' }
  ];

  (globalThis.W9Q = globalThis.W9Q || {}).planetarium = { TASKS };

  registerMode('w9', 'planetarium', (root, ctx) => {
    root.classList.add('w9-root');
    const P0 = Store.data.parts['w9/planetarium'] || {};
    const has = Number.isInteger(P0.n);
    // Achtung: den Schlüssel t setzt Store.save() selbst, die Modellzeit heißt darum „time“
    const S = { t: has && Number.isFinite(P0.time) ? clamp(P0.time, T0, 60) : T0, speed: has && Number.isFinite(P0.speed) ? clamp(P0.speed, 5, 60) : 20 };
    let playing = true, trail = [], lamC = L0, F = null, whyBox = null;
    const persist = () => { if (F) F.persist(); };

    /* ---------- Bühne ---------- */
    const stage = h('div', { class: 'w9-stage' });
    const C = W9Draw.fitCanvas(stage, w => (w < 560 ? 1.62 : 0.6), () => Math.min(900, Math.round(innerHeight * (innerWidth >= 1000 ? 0.62 : 1.2))));
    // Während die Zeit läuft, schweigt der Screenreader (sonst käme alle 0,2 s eine Ansage); bei Pause liest er den Stand vor
    const status = h('p', { class: 'w9-status', 'aria-live': 'off' });
    const log = h('p', { class: 'muted', 'aria-live': 'off' });
    let lastS = '', lastL = '';
    const playBtn = h('button', { class: 'btn small primary', type: 'button' }, 'Pause');
    const back = h('button', { class: 'btn small', type: 'button', 'aria-label': '10 Tage zurück' }, '−10 Tage');
    const fwd = h('button', { class: 'btn small', type: 'button', 'aria-label': '10 Tage vor' }, '+10 Tage');
    const jump = h('button', { class: 'btn small', type: 'button' }, 'Zur nächsten Opposition');
    const spd = slider({ id: 'w9p-v', label: 'Tempo', min: 5, max: 60, step: 1, value: S.speed, show: v => `${fmt(v, 0)} Tage pro Sekunde`, oninput: v => { S.speed = v; } });
    spd.input.addEventListener('change', persist);
    const setPlaying = on => {
      const was = playing;
      playing = on; playBtn.textContent = on ? 'Pause' : 'Weiter'; playBtn.classList.toggle('primary', on);
      status.setAttribute('aria-live', on ? 'off' : 'polite');
      if (!on && was) { lastS = ''; ui(); }
    };
    const setT = t => { S.t = t; trail = []; lamC = K.sky(t, OPTS).lam; };
    playBtn.addEventListener('click', () => { setPlaying(!playing); Sound.play('click'); persist(); });
    back.addEventListener('click', () => { setPlaying(false); S.t = Math.max(T0, S.t - 10 / K.YEAR_D); trail = trail.filter(p => p.t <= S.t); ui(); persist(); });
    fwd.addEventListener('click', () => { setPlaying(false); const r0 = K.lamRate(S.t, OPTS), t0 = S.t; step(10 / K.YEAR_D); sound(r0, t0); ui(); persist(); });
    jump.addEventListener('click', () => { const k = Math.floor(S.t / SYN + 1e-9) + 1; setT(k * SYN - 60 / K.YEAR_D); setPlaying(true); Sound.play('click'); ui(); persist(); });

    function step(dtYears) {
      // in kleinen Schritten, damit die Spur am Himmel glatt bleibt
      const n = Math.max(1, Math.ceil(dtYears * K.YEAR_D / 1.5));
      for (let i = 0; i < n; i++) {
        S.t += dtYears / n;
        const q = K.sky(S.t, OPTS);
        trail.push({ t: S.t, l: q.lam, b: q.beta, r: K.lamRate(S.t, OPTS) < 0 });
      }
      while (trail.length && trail[0].t < S.t - 420 / K.YEAR_D) trail.shift();
    }

    /* ---------- Zeichnen (Farben bei jedem Bild aus dem Theme) ---------- */
    const g = C.ctx;
    let cols = W9Draw.palette();
    function layout() {
      const W = C.w, H = C.h, gap = 8;
      if (W < 560) { const ph = Math.round((H - 120 - 2 * gap) / 2); return { A: { x: 0, y: 0, w: W, h: ph }, B: { x: 0, y: ph + gap, w: W, h: ph }, Sk: { x: 0, y: 2 * ph + 2 * gap, w: W, h: H - 2 * ph - 2 * gap } }; }
      const ph = H - 140 - gap;
      return { A: { x: 0, y: 0, w: (W - gap) / 2, h: ph }, B: { x: (W + gap) / 2, y: 0, w: (W - gap) / 2, h: ph }, Sk: { x: 0, y: ph + gap, w: W, h: H - ph - gap } };
    }
    function frame(R, title) {
      g.fillStyle = cols.sheet; g.fillRect(R.x, R.y, R.w, R.h);
      g.strokeStyle = cols.grid; g.lineWidth = 1.5; g.strokeRect(R.x + .5, R.y + .5, R.w - 1, R.h - 1);
      W9Draw.label(g, title, R.x + 8, R.y + 17, { font: '600 13px "Pixelify Sans", monospace', color: cols.wAccent });
    }
    function ring(cx, cy, r, color, dash = [5, 5], lw = 1.4) { g.save(); g.setLineDash(dash); g.strokeStyle = color; g.lineWidth = lw; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke(); g.restore(); }
    function ray(x0, y0, dx, dy, R) {
      // Blickrichtung Erde → Mars bis zum Rand des Rahmens
      const len = Math.hypot(dx, dy); dx /= len; dy /= len;
      let tMax = 1e9;
      if (dx > 0) tMax = Math.min(tMax, (R.x + R.w - 2 - x0) / dx); if (dx < 0) tMax = Math.min(tMax, (R.x + 2 - x0) / dx);
      if (dy > 0) tMax = Math.min(tMax, (R.y + R.h - 2 - y0) / dy); if (dy < 0) tMax = Math.min(tMax, (R.y + 24 - y0) / dy);
      g.save(); g.strokeStyle = cols.red; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + dx * tMax, y0 + dy * tMax); g.stroke(); g.restore();
    }
    /** Beschriftung neben einem Punkt, quer zur Blickrichtung (dx, dy): side 1 = obere Seite, −1 = untere */
    function tagAt(text, x, y, dx, dy, color, side = 1) {
      const L = Math.hypot(dx, dy) || 1;
      let nx = -dy / L, ny = dx / L;
      if (ny > .2 || (Math.abs(ny) <= .2 && nx < 0)) { nx = -nx; ny = -ny; }
      nx *= side; ny *= side;
      W9Draw.label(g, text, x + nx * 11, y + ny * 11, { color, halo: cols.sheet,
        align: nx < -.35 ? 'right' : nx > .35 ? 'left' : 'center', base: ny < -.35 ? 'bottom' : ny > .35 ? 'top' : 'middle' });
    }
    function helio(R, q) {
      frame(R, 'Sonne in der Mitte');
      const cx = R.x + R.w / 2, cy = R.y + R.h / 2 + 8, s = Math.min(R.w, R.h - 30) / 2 / 1.7;
      ring(cx, cy, s, cols.ink2); ring(cx, cy, s * K.MARS.a, cols.w9Mars, [3, 6]);
      W9Draw.dot(g, cx, cy, 8, cols.w9Sun, cols.text);
      const E = [cx + s * q.E.x, cy - s * q.E.y], M = [cx + s * q.M.x, cy - s * q.M.y];
      ray(E[0], E[1], M[0] - E[0], M[1] - E[1], R);
      W9Draw.dot(g, E[0], E[1], 6, cols.w9Earth, cols.text);
      W9Draw.dot(g, M[0], M[1], 5, cols.w9Mars, cols.text);
      tagAt('Mars', M[0], M[1], M[0] - E[0], M[1] - E[1], cols.red, 1);
      tagAt('Erde', E[0], E[1], M[0] - E[0], M[1] - E[1], cols.text, -1);
    }
    function geo(R, t) {
      frame(R, 'Erde in der Mitte');
      const cx = R.x + R.w / 2, cy = R.y + R.h / 2 + 8, s = Math.min(R.w, R.h - 30) / 2 / 2.62;
      const ep = K.epicycle(t, OPTS);
      // Bahnspur des Planeten im Erd-Bild (die letzten 800 Tage)
      g.save(); g.strokeStyle = cols.w9Mars; g.globalAlpha = .35; g.lineWidth = 1.3; g.beginPath();
      for (let k = 0; k <= 160; k++) { const tt = t - 800 / K.YEAR_D * (1 - k / 160), p = K.epicycle(tt, OPTS).planet; const X = cx + s * p.x, Y = cy - s * p.y; if (k) g.lineTo(X, Y); else g.moveTo(X, Y); }
      g.stroke(); g.restore();
      ring(cx, cy, s * K.MARS.a, cols.ink2);           // Deferent
      ring(cx, cy, s, cols.pencil, [2, 5], 1);          // Sonnenbahn um die Erde
      const D = [cx + s * ep.def.x, cy - s * ep.def.y], Pp = [D[0] + s * ep.epi.x, D[1] - s * ep.epi.y], Su = [cx + s * ep.sun.x, cy - s * ep.sun.y];
      ring(D[0], D[1], s, cols.ink, [], 1.2);           // Epizykel
      g.save(); g.strokeStyle = cols.ink; g.lineWidth = 1.2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(D[0], D[1]); g.stroke();
      g.setLineDash([4, 4]); g.strokeStyle = cols.wAccent; g.lineWidth = 1.8;
      g.beginPath(); g.moveTo(D[0], D[1]); g.lineTo(Pp[0], Pp[1]); g.stroke();
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(Su[0], Su[1]); g.stroke(); g.restore();
      ray(cx, cy, Pp[0] - cx, Pp[1] - cy, R);
      W9Draw.dot(g, Su[0], Su[1], 6, cols.w9Sun, cols.text);
      W9Draw.dot(g, D[0], D[1], 2.5, cols.ink);
      W9Draw.dot(g, cx, cy, 6, cols.w9Earth, cols.text);
      W9Draw.dot(g, Pp[0], Pp[1], 5, cols.w9Mars, cols.text);
      tagAt('Mars', Pp[0], Pp[1], Pp[0] - cx, Pp[1] - cy, cols.red, 1);
      tagAt('Erde', cx, cy, Pp[0] - cx, Pp[1] - cy, cols.text, -1);
      W9Draw.label(g, 'gestrichelt: parallel', R.x + 8, R.y + R.h - 8, { font: '12px "Patrick Hand", cursive', color: cols.wAccent });
    }
    function skyband(R, q) {
      g.fillStyle = cols.w9Sky; g.fillRect(R.x, R.y, R.w, R.h);
      const half = 36, sc = R.w / (2 * half), cy = R.y + R.h / 2 + 6;
      if (Math.abs(K.wrap180(q.lam - lamC)) > half - 6) lamC = q.lam;
      const X = l => R.x + R.w / 2 - sc * K.wrap180(l - lamC), Y = b => cy - sc * b;
      for (const s of STARS) { const d = K.wrap180(s.l - lamC); if (Math.abs(d) > half) continue; g.fillStyle = s.m > .8 ? '#fff4c2' : 'rgba(255,244,194,.6)'; g.fillRect(X(s.l) - 1, Y(s.b) - 1, s.m > .8 ? 2.5 : 1.6, s.m > .8 ? 2.5 : 1.6); }
      g.save(); g.setLineDash([3, 6]); g.strokeStyle = 'rgba(200,210,255,.45)'; g.beginPath(); g.moveTo(R.x, Y(0)); g.lineTo(R.x + R.w, Y(0)); g.stroke(); g.restore();
      // Spur: rückläufige Teile rot
      g.lineWidth = 2.4; g.lineCap = 'round';
      for (let i = 1; i < trail.length; i++) {
        const a = trail[i - 1], b = trail[i];
        if (Math.abs(K.wrap180(a.l - lamC)) > half || Math.abs(K.wrap180(b.l - lamC)) > half) continue;
        g.strokeStyle = b.r ? '#ff7f6e' : '#a9bcff';
        g.beginPath(); g.moveTo(X(a.l), Y(a.b)); g.lineTo(X(b.l), Y(b.b)); g.stroke();
      }
      W9Draw.dot(g, X(q.lam), Y(q.beta), 5, '#ff7a5c', '#fff');
      const L = (t, x, y, al = 'left', c = '#e8ebf4') => W9Draw.label(g, t, x, y, { font: '13px "Patrick Hand", cursive', color: c, align: al, halo: cols.w9Sky });
      L(R.w < 420 ? 'Himmel von der Erde aus' : 'Himmel von der Erde aus (Osten links, Westen rechts)', R.x + 8, R.y + 16);
      L('Osten', R.x + 8, R.y + R.h - 8); L('Westen', R.x + R.w - 8, R.y + R.h - 8, 'right');
      L('Ekliptik', R.x + R.w - 8, Y(0) - 5, 'right', 'rgba(200,210,255,.8)');
      // Schlüssel zur Spurfarbe, in Blickrichtung angeordnet: Osten (links) = rechtläufig, Westen (rechts) = rückläufig
      L('← rechtläufig', R.x + R.w / 2 - 6, R.y + R.h - 8, 'right', '#b9c8ff'); L('rückläufig →', R.x + R.w / 2 + 6, R.y + R.h - 8, 'left', '#ff9b8e');
    }
    let uiAcc = 1;
    function draw() {
      cols = W9Draw.palette();
      const q = K.sky(S.t, OPTS), Lw = layout();
      g.clearRect(0, 0, C.w, C.h);
      g.fillStyle = cols.paper; g.fillRect(0, 0, C.w, C.h);
      helio(Lw.A, q); geo(Lw.B, S.t); skyband(Lw.Sk, q);
    }
    function ui() {
      const q = K.sky(S.t, OPTS), rate = K.lamRate(S.t, OPTS);
      const dir = Math.abs(rate) < 0.02 ? 'steht fast still (Wendepunkt)' : rate < 0 ? 'läuft **rückwärts nach Westen** (rückläufig)' : 'läuft nach Osten (rechtläufig)';
      const sTxt = `**Tag ${fmt(dayOf(S.t), 0)}:** Mars ${dir}. Abstand Erde–Mars: ${fmt(q.dist, 2)} AE.`;
      if (sTxt !== lastS) { lastS = sTxt; status.innerHTML = rich(sTxt); }
      const od = oppDays(S.t);
      const lTxt = od.length ? `**Protokoll – Oppositionen** bei: ${od.map(d => 'Tag ' + fmt(d, 0)).join(', ')}` : '**Protokoll – Oppositionen:** noch keine. Spiel die Zeit weiter.';
      if (lTxt !== lastL) { lastL = lTxt; log.innerHTML = rich(lTxt); }
      ctx.setHelp({ values: { Tag: fmt(dayOf(S.t), 0), 'Mars am Himmel': Math.abs(rate) < 0.02 ? 'steht fast still' : rate < 0 ? 'rückläufig' : 'rechtläufig', 'Abstand Erde–Mars': fmt(q.dist, 2) + ' AE' } });
    }
    /* Klang zur Simulation (nur Deko, liest den Zustand): w9Tick alle 15 Modelltage, w9Turn bei jedem Wendepunkt der Schleife */
    let tickDays = 0;
    const sound = (r0, t0) => {
      tickDays += (S.t - t0) * K.YEAR_D;
      if (tickDays >= 15) { tickDays %= 15; Sound.play('w9Tick', { vol: .45, force: true }); }
      if ((r0 < 0) !== (K.lamRate(S.t, OPTS) < 0)) Sound.play('w9Turn', { force: true });
    };
    const stop = loop(dt => {
      if (playing) { const r0 = K.lamRate(S.t, OPTS), t0 = S.t; step(dt * S.speed / K.YEAR_D); sound(r0, t0); }
      draw();
      uiAcc += dt;
      if (uiAcc > .2) { uiAcc = 0; ui(); }
    });

    /* ---------- Aufträge ---------- */
    function make(j, done, next) {
      const T = TASKS[j];
      const onDone = () => { next(); showWhy(); };
      if (T.kind === 'retro') {
        return W9Draw.checkCard({
          q: T.q, label: 'Beobachten', task: T.task, why: T.why, hint: T.hint, btn: 'Jetzt prüfen', okTitle: 'Erwischt!',
          done, doneTry: 'Mars rückläufig', doneValues: {},
          check: () => {
            const rate = K.lamRate(S.t, OPTS), d = fmt(dayOf(S.t), 0);
            if (rate < 0) return { ok: true, said: `Tag ${d}: Mars rückläufig`, values: { Tag: d, 'Mars am Himmel': 'rückläufig' } };
            const still = Math.abs(rate) < 0.02;
            return { ok: false, said: `Tag ${d}: Mars ${still ? 'steht fast still' : 'rechtläufig'}`, title: 'Noch nicht rückläufig.',
              msg: still ? `Am Tag ${d} steht Mars fast still: ein Wendepunkt. Rückläufig ist er erst kurz danach, oder er war es kurz davor.` : `Am Tag ${d} wandert Mars vor den Sternen nach Osten, er ist rechtläufig.` };
          },
          onSolved: () => { setPlaying(false); onDone(); }
        });
      }
      if (T.kind === 'num') {
        return W9Draw.own(numq({ q: T.q, label: 'Ablesen', unit: T.unit, answer: T.answer, rel: .02, checks: T.checks, hint: T.hint, solution: T.solution, task: T.task,
          done, doneValue: '780', onDone }));
      }
      return W9Draw.own(W9Draw.mc({ q: T.q, label: 'Auftrag', opts: T.opts, hint: T.hint, task: T.task, done, onDone }));
    }
    F = W9Draw.flow({
      ctx, mode: 'planetarium', total: TASKS.length, label: 'Auftrag', make, stars: [1, 3],
      extra: () => ({ time: S.t, speed: S.speed }),
      msg: m => `Mars-Schleife durchschaut! ${W9Draw.missText(m)} Die Schleife ist echt beobachtet, aber nur scheinbar: Mars läuft nie rückwärts.`
    });

    // Die Erklärung beantwortet die Fragen: erst nach dem letzten Auftrag
    whyBox = why('**Zwei Bilder, eine Richtung:** Im Bild „Sonne in der Mitte“ laufen Erde (1 AE, 1 Jahr) und Mars (1,524 AE, 1,881 Jahre) auf Kreisen um die Sonne. Im Bild „Erde in der Mitte“ steht die Erde still: Der Mittelpunkt des Epizykels läuft auf dem Deferenten (Radius 1,524) im Tempo des Mars, der Planet auf dem Epizykel (Radius 1) im Tempo der Erde. Der Epizykel-Radius bleibt dabei immer **parallel zur Linie Erde → Sonne**. Die Summe ist genau der Vektor von der Erde zum Mars, darum ist die rote Blickrichtung in beiden Bildern dieselbe.<br>**Am Himmel:** Mars wandert meist nach Osten. Rund um die Opposition überholt ihn die Erde, dann wandert er etwa 73 Tage lang zurück nach Westen. Weil seine Bahn um 1,85° geneigt ist, wird daraus eine Schleife oder ein Zickzack. **Mars selbst läuft dabei nie rückwärts.**<br>**Vereinfacht:** In echt sind die Bahnen leicht elliptisch, darum schwanken Dauer und Größe der Schleifen etwas.', 'Warum? (Zwei Modelle, eine Schleife)');
    function showWhy() { if (whyBox && F) whyBox.hidden = F.n < TASKS.length; }

    const legend = h('div', { class: 'w9-legend' }, h('span', {}, h('i', { class: 'ls' }), 'Sonne'), h('span', {}, h('i', { class: 'le' }), 'Erde'), h('span', {}, h('i', { class: 'lm' }), 'Mars'), h('span', {}, h('i', { class: 'll' }), 'Blickrichtung Erde → Mars'));
    const controls = h('div', { class: 'sheet stack-s w9-controls' }, h('div', { class: 'w9-tools' }, playBtn, back, fwd, jump), spd);
    const readout = h('div', { class: 'sheet stack-s' }, status, log);
    root.append(
      W9Draw.say(W9Draw.ZW, 'Mars läuft doch rückwärts, das sieht man am Himmel! Und mit Epizyklen erklärt man das genauso gut wie mit der Sonne in der Mitte, oder?'),
      labSplit([
        legend,
        stage, controls, readout
      ], [F.tally, F.el], [F.tally, F.el, legend, stage, controls, readout]),
      whyBox);
    ctx.setHelp({ task: `Planetenschleife des Mars: ${MODEL} Von der Erde aus gesehen wandert Mars vor den Sternen meist nach Osten, rund um die Opposition einige Wochen lang nach Westen.` });
    setT(S.t);
    // Spur seit dem letzten Stand rekonstruieren (bis 120 Tage zurück)
    { const t1 = S.t; S.t = Math.max(T0, t1 - 120 / K.YEAR_D); trail = []; step(t1 - S.t); }
    ui(); draw(); showWhy();
    return () => { stop(); C.dispose(); persist(); };
  });

  /* Wiederholung (Welt 10): nur Aufträge, die ohne Planetarium verständlich sind (die mit m, dieselben Objekte).
     Nicht im Pool: Rückläufigkeit erwischen und Tage im Protokoll ablesen (Bedienung), die beiden Bilder vergleichen
     (verweist auf die Bühne), die Stellung bei der Opposition (ein „Warum“ verweist auf die Kreisbahnen des Modells). */
  if (typeof registerReview === 'function') registerReview('w9', { mcq: TASKS.filter(T => T.m) });
})();
