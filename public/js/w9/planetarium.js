'use strict';
/* =====================================================================
   Welt 9 · Modus 4: Planetarium „Die Mars-Schleife“
   Kreisbahnen (Erde 1 AE / 1 a, Mars 1,524 AE / 1,881 a, Marsbahn 1,85° geneigt).
   Links: Sonne in der Mitte. Rechts: Erde in der Mitte (Deferent + Epizykel).
   Unten: Himmel von der Erde aus, Länge und Breite im gleichen Maßstab.
   ===================================================================== */
(() => {
  const K = KKKepler;
  const L0 = 100;                 // Länge der ersten Opposition (°): ergibt eine deutliche Schleife
  const T0 = -0.3;                // Start 110 Tage vor der ersten Opposition (t in Jahren, Opposition bei t = 0)
  const SYN = K.synodic();        // ≈ 2,135 a ≈ 780 d
  const OPTS = { lambda0: L0, tOpp: 0 };
  const dayOf = t => (t - T0) * K.YEAR_D;
  const oppDays = t => { const out = []; for (let k = 0; k * SYN <= t + 1e-9; k++) if (k * SYN > T0) out.push(dayOf(k * SYN)); return out; };

  /* Sterne am Himmelsband: fest in Länge/Breite (deterministisch) */
  const STARS = (() => { const r = K.mulberry32(9091); const out = []; for (let k = 0; k < 160; k++) out.push({ l: r() * 360, b: (r() - .5) * 26, m: r() }); return out; })();

  registerMode('w9', 'planetarium', (root, ctx) => {
    root.classList.add('w9-root');
    const P0 = Store.data.parts['w9/planetarium'] || {};
    const S = { n: P0.n || 0, view: P0.view, mistakes: P0.mistakes || 0, t: Number.isFinite(P0.t) ? P0.t : T0, speed: P0.speed || 20 };
    const save = () => { Store.data.parts['w9/planetarium'] = { n: S.n, view: S.view, mistakes: S.mistakes, t: S.t, speed: S.speed }; Store.save(); };
    let playing = true, trail = [], lamC = L0, cols = W9Draw.colors();

    /* ---------- Bühne ---------- */
    const stage = h('div', { class: 'w9-stage' });
    const C = W9Draw.fitCanvas(stage, w => (w < 560 ? 1.62 : 0.6), 900);
    const status = h('p', { class: 'w9-status', 'aria-live': 'polite' });
    const log = h('p', { class: 'muted' });
    const playBtn = h('button', { class: 'btn small primary', type: 'button' }, 'Pause');
    const back = h('button', { class: 'btn small', type: 'button', 'aria-label': '10 Tage zurück' }, '−10 Tage');
    const fwd = h('button', { class: 'btn small', type: 'button', 'aria-label': '10 Tage vor' }, '+10 Tage');
    const jump = h('button', { class: 'btn small', type: 'button' }, 'Zur nächsten Opposition');
    const spd = slider({ id: 'w9p-v', label: 'Tempo', min: 5, max: 60, step: 1, value: S.speed, show: v => `${fmt(v, 0)} Tage pro Sekunde`, oninput: v => { S.speed = v; } });
    const setT = t => { S.t = t; trail = []; lamC = K.sky(t, OPTS).lam; };
    playBtn.addEventListener('click', () => { playing = !playing; playBtn.textContent = playing ? 'Pause' : 'Weiter'; playBtn.classList.toggle('primary', playing); Sound.play('click'); save(); });
    back.addEventListener('click', () => { playing = false; playBtn.textContent = 'Weiter'; playBtn.classList.remove('primary'); S.t -= 10 / K.YEAR_D; trail = trail.filter(p => p.t <= S.t); save(); });
    fwd.addEventListener('click', () => { playing = false; playBtn.textContent = 'Weiter'; playBtn.classList.remove('primary'); step(10 / K.YEAR_D); save(); });
    jump.addEventListener('click', () => { const k = Math.floor(S.t / SYN + 1e-9) + 1; setT(k * SYN - 60 / K.YEAR_D); playing = true; playBtn.textContent = 'Pause'; playBtn.classList.add('primary'); Sound.play('click'); save(); });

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

    /* ---------- Zeichnen ---------- */
    const g = C.ctx;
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
    function helio(R, q) {
      frame(R, 'Sonne in der Mitte');
      const cx = R.x + R.w / 2, cy = R.y + R.h / 2 + 8, s = Math.min(R.w, R.h - 30) / 2 / 1.7;
      ring(cx, cy, s, cols.ink2); ring(cx, cy, s * K.MARS.a, cols.w9Mars, [3, 6]);
      W9Draw.dot(g, cx, cy, 8, cols.w9Sun, cols.text);
      const E = [cx + s * q.E.x, cy - s * q.E.y], M = [cx + s * q.M.x, cy - s * q.M.y];
      ray(E[0], E[1], M[0] - E[0], M[1] - E[1], R);
      W9Draw.dot(g, E[0], E[1], 6, cols.w9Earth, cols.text);
      W9Draw.dot(g, M[0], M[1], 5, cols.w9Mars, cols.text);
      W9Draw.label(g, 'Erde', E[0] + 8, E[1] + 14, { color: cols.text });
      W9Draw.label(g, 'Mars', M[0] + 8, M[1] - 6, { color: cols.red });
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
      W9Draw.label(g, 'Mars', Pp[0] + 8, Pp[1] - 6, { color: cols.red });
      W9Draw.label(g, 'Erde', cx + 8, cy + 15, { color: cols.text });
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
      const L = (t, x, y, al = 'left', c = '#e8ebf4') => W9Draw.label(g, t, x, y, { font: '13px "Patrick Hand", cursive', color: c, align: al });
      L('Himmel von der Erde aus (Osten links, Westen rechts)', R.x + 8, R.y + 16);
      L('Osten', R.x + 8, R.y + R.h - 8); L('Westen', R.x + R.w - 8, R.y + R.h - 8, 'right');
      L('Ekliptik', R.x + R.w - 8, Y(0) - 5, 'right', 'rgba(200,210,255,.8)');
      L('rückläufig', R.x + R.w / 2 - 70, R.y + R.h - 8, 'left', '#ff9b8e'); L('rechtläufig', R.x + R.w / 2 + 10, R.y + R.h - 8, 'left', '#b9c8ff');
    }
    let uiAcc = 1, saveAcc = 0;
    function draw() {
      const q = K.sky(S.t, OPTS), Lw = layout();
      g.clearRect(0, 0, C.w, C.h);
      g.fillStyle = cols.paper; g.fillRect(0, 0, C.w, C.h);
      helio(Lw.A, q); geo(Lw.B, S.t); skyband(Lw.Sk, q);
    }
    function ui() {
      const q = K.sky(S.t, OPTS), rate = K.lamRate(S.t, OPTS);
      const dir = Math.abs(rate) < 0.02 ? 'steht fast still (Wendepunkt)' : rate < 0 ? 'läuft **rückwärts nach Westen** (rückläufig)' : 'läuft nach Osten (rechtläufig)';
      status.innerHTML = rich(`**Tag ${fmt(dayOf(S.t), 0)}:** Mars ${dir}. Abstand Erde–Mars: ${fmt(q.dist, 2)} AE.`);
      const od = oppDays(S.t);
      log.innerHTML = rich(od.length ? `**Protokoll – Oppositionen** (Erde überholt Mars) bei: ${od.map(d => 'Tag ' + fmt(d, 0)).join(', ')}` : '**Protokoll – Oppositionen:** noch keine. Spiel die Zeit weiter.');
      ctx.setHelp({ values: { Tag: fmt(dayOf(S.t), 0), 'Mars am Himmel': rate < 0 ? 'rückläufig' : 'rechtläufig', 'Abstand Erde–Mars': fmt(q.dist, 2) + ' AE' } });
    }
    const stop = loop(dt => {
      if (playing) step(dt * S.speed / K.YEAR_D);
      draw();
      uiAcc += dt; saveAcc += dt;
      if (uiAcc > .2) { uiAcc = 0; ui(); }
      if (saveAcc > 3) { saveAcc = 0; save(); }
    });
    C.onfit = () => { cols = W9Draw.colors(); };

    /* ---------- Aufträge ---------- */
    const TASKS = [
      { kind: 'retro', q: 'Lass die Zeit laufen und halte an (Pause oder ±10 Tage), sobald Mars am Himmel **rückwärts nach Westen** läuft. Dann „Jetzt prüfen“.',
        task: 'Im Planetarium (Erde und Mars auf Kreisbahnen um die Sonne) soll die Zeit so eingestellt werden, dass Mars von der Erde aus gesehen rückläufig ist, also vor den Sternen nach Westen wandert.',
        answer: 'Mars rückläufig', why: 'Genau: Rund um die Opposition, etwa 36 Tage davor bis 36 Tage danach, wandert Mars vor den Sternen zurück nach Westen. Im Modell dauert die Rückläufigkeit rund 73 Tage über etwa 16°.' },
      { kind: 'mc', q: 'Mars ist von der Erde aus gesehen genau dann rückläufig, wenn Erde und Mars eine bestimmte Stellung haben. Welche?',
        opts: [
          { t: 'Beide auf derselben Seite der Sonne, die Erde überholt Mars gerade.', ok: true, why: 'Genau: die **Opposition**. Mars steht dann von der Erde aus gegenüber der Sonne und ist der Erde am nächsten. Die schnellere Erde überholt ihn auf der Innenbahn.' },
          { t: 'Auf verschiedenen Seiten der Sonne, möglichst weit voneinander weg.', why: 'Dann ist Mars am weitesten weg und läuft am Himmel ganz normal nach Osten. Rückläufig wird er nur rund um die Opposition.' },
          { t: 'Mars ist gerade am weitesten von der Sonne entfernt.', why: 'Im Modell sind die Bahnen Kreise, der Abstand zur Sonne bleibt immer gleich. Es kommt auf die Stellung von Erde und Mars zueinander an.' }
        ], hint: 'Schau im linken Bild auf Erde und Mars, während die Spur am Himmel rot ist.' },
      { kind: 'mc', q: 'Läuft Mars während seiner Schleife wirklich rückwärts um die Sonne?',
        opts: [
          { t: 'Nein: Nur die Blickrichtung der überholenden Erde schwenkt zurück.', ok: true, why: 'Genau. Im linken Bild läuft Mars die ganze Zeit im selben Drehsinn um die Sonne. Nur die rote Blickrichtung von der Erde aus schwenkt zurück – wie ein langsameres Auto beim Überholen vor den fernen Bergen.' },
          { t: 'Ja: Mars kehrt kurz um und läuft ein Stück seiner Bahn zurück.', why: 'Schau ins linke Bild: Mars läuft auf seinem Kreis immer im selben Drehsinn weiter. Nur die Richtung, in der wir ihn sehen, schwenkt zurück.' },
          { t: 'Ja, aber man sieht das nur im heliozentrischen Bild.', why: 'Im heliozentrischen Bild läuft Mars gerade **nie** rückwärts. Die Schleife ist eine scheinbare Bewegung, von der bewegten Erde aus gesehen.' }
        ], hint: 'Verfolge Mars im linken Bild, während er am Himmel rot (rückläufig) läuft.' },
      { kind: 'num', q: 'Im Modell braucht die Erde 1 Jahr und Mars 1,881 Jahre für einen Umlauf um die Sonne. Lass die Zeit laufen (oder nimm „Zur nächsten Opposition“) und lies im Protokoll ab: Wie viele Tage liegen zwischen zwei Oppositionen des Mars?',
        unit: 'd', answer: SYN * K.YEAR_D,
        checks: [
          { test: v => Math.abs(v - 1.881 * K.YEAR_D) < 8, msg: 'Das ist die Umlaufzeit des Mars um die Sonne (1,881 Jahre). Bis zur nächsten Opposition muss die Erde Mars aber wieder einholen, das dauert länger.' },
          { test: v => Math.abs(v - 365.25) < 4, msg: 'Das ist ein Erdjahr. Nach einem Jahr ist Mars aber schon ein gutes Stück weitergelaufen, die Erde braucht länger, um ihn wieder einzuholen.' },
          { test: v => Math.abs(v - SYN) < .05, msg: 'Das sind Jahre, nicht Tage. Schreib „a“ dazu oder rechne in Tage um.' }
        ], hint: 'Im Protokoll unter dem Bild stehen die Tage der Oppositionen. Bilde die Differenz.',
        solution: `Im Protokoll: Oppositionen bei Tag ${fmt(dayOf(0), 0)} und Tag ${fmt(dayOf(SYN), 0)}. Abstand: $${fmt(dayOf(SYN), 0)} − ${fmt(dayOf(0), 0)} ≈ 780$ Tage, also etwa alle 26 Monate. (Bonus: $\\frac{1}{T_{syn}} = \\frac{1}{1\\,\\text{a}} − \\frac{1}{1{,}881\\,\\text{a}}$ ⇒ $T_{syn} ≈ 2{,}135\\,\\text{a} ≈ 780\\,\\text{d}$.)` },
      { kind: 'mc', q: 'Vergleiche die beiden oberen Bilder: Die rote Blickrichtung von der Erde zum Mars ist in beiden **immer exakt gleich**. Was folgt daraus?',
        opts: [
          { t: 'Aus der Schleife allein kann man nicht entscheiden, welches Modell stimmt.', ok: true, why: 'Genau. Mit Deferent (so groß wie die Marsbahn) und Epizykel (so groß wie die Erdbahn) kommt exakt dieselbe Richtung heraus. Die Beobachtung der Schleife passt zu beiden Modellen.' },
          { t: 'Das geozentrische Modell ist widerlegt, weil es die Schleife nicht zeigt.', why: 'Es zeigt sie sehr wohl: Mit Deferent und Epizykel ergibt sich genau dieselbe Richtung und damit dieselbe Schleife.' },
          { t: 'Das heliozentrische Modell ist bewiesen, weil es die Schleife zeigt.', why: 'Beide Modelle zeigen dieselbe Schleife. Ein Beweis braucht eine Beobachtung, die nur eines der beiden Modelle erklärt.' }
        ], hint: 'Wenn zwei Modelle immer dieselbe Richtung liefern: Kann die Richtung zwischen ihnen entscheiden?' },
      { kind: 'mc', q: 'Wenn die Mars-Schleife zu beiden Weltbildern passt: Was sprach am Ende für die Sonne in der Mitte?',
        opts: [
          { t: 'Einfachheit und neue Belege: Venusphasen, Keplers Gesetze, die Parallaxe.', ok: true, why: 'Genau. Die Schleifen ergeben sich ganz von selbst aus der Erdbewegung. Galileis Venusphasen (1610) widerlegten Ptolemäus, Keplers Ellipsen sagten die Planetenorte viel genauer voraus, und 1838 wurde endlich die Fixsternparallaxe gemessen.' },
          { t: 'Allein die Mars-Schleife, denn nur die Heliozentrik erklärt sie.', why: 'Das Planetarium zeigt das Gegenteil: Beide Modelle erklären die Schleife gleich gut. Entschieden haben andere Beobachtungen.' },
          { t: 'Kopernikus konnte die Erde um die Sonne laufen sehen.', why: 'Das kann man von der Erde aus nicht direkt sehen. Kopernikus hatte vor allem ein neues Modell. Die Belege kamen später, mit Fernrohr und genauen Messungen.' }
        ], hint: 'Denk an Galilei (1610), an Kepler und an die Fixsternparallaxe.' }
    ];

    function retroCard(T, done) {
      const btn = h('button', { class: 'btn primary', type: 'button' }, 'Jetzt prüfen');
      const fb = h('div', { class: 'stack-s' });
      const card = qcard({ q: T.q, label: 'Beobachten', ctx: { task: T.task } });
      card.add(h('div', { class: 'row' }, btn), fb);
      let mis = 0;
      btn.addEventListener('click', () => {
        fb.innerHTML = '';
        const rate = K.lamRate(S.t, OPTS), now = `Tag ${fmt(dayOf(S.t), 0)}: Mars ${rate < 0 ? 'rückläufig' : 'rechtläufig'}`;
        if (rate < 0) {
          btn.disabled = true;
          card._ask.tries.push({ t: now, ok: true });
          askCtx(card, { solved: true, feedback: plain(T.why) });
          fb.append(feedback(true, { title: mis ? 'Jetzt stimmt’s!' : 'Erwischt!', reason: T.why, reasonOpen: true }));
          stamp(card, true); Sound.play('ok');
          done(mis);
        } else {
          mis++;
          card._ask.tries.push({ t: now, ok: false });
          const msg = `Bei Tag ${fmt(dayOf(S.t), 0)} wandert Mars vor den Sternen nach Osten (die Spur ist blau). Rückläufig (rote Spur) wird er rund um die Opposition, wenn die Erde ihn überholt.`;
          askCtx(card, { feedback: msg });
          fb.append(feedback(false, { title: 'Noch nicht rückläufig.', reason: msg, hint: 'Lass die Zeit laufen, bis die Spur am Himmel rot wird, und drück dann auf Pause.' }));
          stamp(card, false); Sound.play('no');
        }
      });
      return card;
    }
    const st = W9Draw.seq({
      label: 'Auftrag', total: TASKS.length, state: S, save,
      build: (k, done) => {
        const T = TASKS[k];
        if (T.kind === 'retro') return retroCard(T, done);
        if (T.kind === 'num') return numq({ q: T.q, label: 'Ablesen', unit: T.unit, answer: T.answer, rel: .02, checks: T.checks, hint: T.hint, solution: T.solution, onDone: (f, m) => done(m) });
        return W9Draw.mc({ q: T.q, label: 'Auftrag', opts: T.opts, hint: T.hint, onDone: (f, m) => done(m) });
      },
      solved: k => {
        const T = TASKS[k];
        if (T.kind === 'retro') return W9Draw.solvedCard({ q: T.q, label: 'Beobachten', answer: T.answer, why: T.why, task: T.task });
        if (T.kind === 'num') return W9Draw.solvedCard({ q: T.q, label: 'Ablesen', answer: '≈ 780 d', why: T.solution, task: T.q + ' (Antwort in d)' });
        return W9Draw.solvedMc(T, 'Auftrag');
      },
      onFinish: () => {
        ctx.finish(starsFrom(S.mistakes, 1, 3), `Planetarium gemeistert! ${S.mistakes ? S.mistakes + ' Fehlversuch(e).' : 'Alles auf Anhieb richtig.'} Die Schleife ist echt beobachtet, aber nur scheinbar: Mars läuft nie rückwärts.`);
        Progress.clearPart('w9', 'planetarium');
      }
    });

    root.append(
      W9Draw.say(W9Draw.ZW, 'Mars läuft doch rückwärts, das sieht man am Himmel! Und mit Epizyklen erklärt man das genauso gut wie mit der Sonne in der Mitte, oder?'),
      h('div', { class: 'w9-legend' }, h('span', {}, h('i', { class: 'ls' }), 'Sonne'), h('span', {}, h('i', { class: 'le' }), 'Erde'), h('span', {}, h('i', { class: 'lm' }), 'Mars'), h('span', {}, h('i', { class: 'll' }), 'Blickrichtung Erde → Mars')),
      stage,
      h('div', { class: 'w9-row2' },
        h('div', { class: 'sheet stack-s w9-controls' }, h('div', { class: 'w9-tools' }, playBtn, back, fwd), jump, spd),
        h('div', { class: 'sheet stack-s' }, status, log)),
      st.el,
      why('**Zwei Bilder, eine Richtung:** Links laufen Erde (1 AE, 1 Jahr) und Mars (1,524 AE, 1,881 Jahre) auf Kreisen um die Sonne. Rechts steht die Erde still: Der Mittelpunkt des Epizykels läuft auf dem Deferenten (Radius 1,524) im Tempo des Mars, der Planet auf dem Epizykel (Radius 1) im Tempo der Erde. Der Epizykel-Radius bleibt dabei immer **parallel zur Linie Erde → Sonne**. Die Summe ist genau der Vektor von der Erde zum Mars – darum ist die rote Blickrichtung in beiden Bildern dieselbe.<br>**Am Himmel:** Mars wandert meist nach Osten. Rund um die Opposition überholt ihn die Erde, dann wandert er etwa 73 Tage lang zurück nach Westen. Weil seine Bahn um 1,85° geneigt ist, wird daraus eine Schleife oder ein Zickzack. **Mars selbst läuft dabei nie rückwärts.**<br>**Vereinfacht:** In echt sind die Bahnen leicht elliptisch, darum schwanken Dauer und Größe der Schleifen etwas.', 'Warum? (Planetarium)'));
    setT(S.t);
    // Spur seit dem letzten Stand rekonstruieren (bis 120 Tage zurück)
    { const t1 = S.t; S.t = Math.max(T0, t1 - 120 / K.YEAR_D); trail = []; step(t1 - S.t); }
    ui(); draw();
    return () => { stop(); C.dispose(); save(); };
  });
})();
