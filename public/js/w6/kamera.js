'use strict';
/* =====================================================================
   Welt 6 · Modus 2: Laufzeit-Kamera
   Ein Foto aus Lichtpunkten zusammensetzen, die gleichzeitig ankommen.
   Für jede Lampe: Wie lange vor dem Foto wurde ihr Licht losgeschickt?
   Der Lichtkreis (Radius c·Δt um den Aussendeort) muss beim Foto genau
   durch die Kamera gehen: c·Δt = √(X² + y²) mit X = x + v·Δt (exakt).
   Erst die Mitte, dann eine Vorhersage, dann die übrigen vier Lampen.
   ===================================================================== */
(() => {
  const K = W6Kit, S = KKSeen;
  const B = 0.6, X0 = 2;                 // 0,6 c; beim Foto gemessen 2 Ls entfernt; c = 1 Ls/s
  const TOL = 0.04;                      // s: so genau muss die Ankunft passen (Feintaster: 0,05 s)
  const DT_MIN = 3.5, DT_MAX = 7.5;
  const OUTER = [2, 1, -1, -2];
  const tau = y => S.lightTime(X0, y, B);
  const lampName = y => (y === 0 ? 'Mitte' : `${y > 0 ? '+' : '−'}${Math.abs(y)} Ls`);
  const SCENE = 'Ein Stab (4 Ls lang, quer zur Flugrichtung, fünf Lampen bei y = +2, +1, 0, −1, −2 Ls) fliegt mit v = 0,6 c direkt auf eine Kamera zu. Beim Foto ist er gemessen 2 Ls von der Kamera entfernt. c = 1 Ls pro Sekunde. Auf dem Foto landet nur Licht, das genau im Moment des Fotos bei der Kamera ankommt.';
  const TASK1 = SCENE + ' Aufgabe: Für die mittlere Lampe (y = 0) bestimmen, wie lange vor dem Foto sie ihr Licht losgeschickt hat und wo sie da war.';
  const TASK2 = SCENE + ' Aufgabe: Für die Lampen bei y = +2, +1, −1 und −2 Ls jeweils bestimmen, wie lange vor dem Foto sie ihr Licht losgeschickt haben und wo sie da waren.';

  registerMode('w6', 'kamera', (root, ctx) => {
    let pinned = [];
    const P = K.part('kamera', ctx, { extra: () => ({ pinned }) });
    const st = P.st;
    if (Array.isArray(P.sv.pinned) && P.has) pinned = P.sv.pinned.filter(y => [0, ...OUTER].includes(y));
    // Stand der Aufträge: 0 = Mitte, 1 = Vorhersage, 2 = die vier anderen, danach Rechnen und Messen
    if (st.i >= 3) pinned = [0, ...OUTER];
    else if (st.i >= 1 && !pinned.includes(0)) pinned.unshift(0);
    let sel = 0, dt = 4.5;
    ctx.setHelp({ task: SCENE + ' Für jede Lampe soll bestimmt werden, wann sie ihr Licht losgeschickt hat und wo sie da war.', values: {} });

    const wrapEl = h('div', { class: 'w6-stage', role: 'img', 'aria-label': 'Draufsicht: Kamera links, Stab rechts, Lichtkreis der gewählten Lampe' });
    const readout = h('p', { class: 'w6-readout', 'aria-live': 'polite' });
    const polaroid = h('div', { class: 'w6-polaroid' }, wrapEl, h('div', { class: 'w6-caption' }, 'Draufsicht · 1 Kästchen = 1 Lichtsekunde (Ls)'));
    const legend = h('div', { class: 'w6-legend' },
      h('span', {}, h('span', { class: 'k' }), 'gemessen'), h('span', {}, h('span', { class: 'k see' }), 'gesehen (Foto)'), h('span', {}, h('span', { class: 'k beam' }), 'Licht'));
    const qBox = h('div', { class: 'stack' });
    const split = labSplit([polaroid, legend, readout, K.hintLine('Ton: Das Auslöser-Klicken beim Festhalten ist nur Stimmung, es zeigt keine Physik.')], [qBox]);
    root.append(
      profSays('Einstein fotografiert Zweisteins Lampenstab im Anflug ($v = 0{,}6\\,c$). Auf dem Foto landet nur Licht, das **genau im Moment des Fotos** bei der Kamera ankommt. Finde für jede Lampe heraus, **wann** sie dieses Licht losgeschickt hat, und **wo** sie da war.', { scale: 2, who: 'Einstein', sprite: 'einstein' }),
      split);

    /* ---------- Canvas ---------- */
    const STG = K.stage(wrapEl, .62, K.labH(split, vh => clamp(vh - 340, 250, 440), 440), (cv, dt) => draw(dt));
    const CV = STG.CV;
    function view() {
      const W = CV.w, H = CV.h;
      const k = Math.min((W - 16) / 7.9, (H - 46) / 5.1);
      const ox = (W - 7.9 * k) / 2 + .9 * k, oy = 24 + (H - 48) / 2;
      return { W, H, k, ox, oy, P: (X, y) => [ox + k * X, oy - k * y] };
    }
    /* Deko über den echten Werten: Lichtkreis läuft nach dem Festhalten zur Kamera (400 ms), rot blinkender Kreis beim Fehlversuch */
    let pulse = null, missT = 0, wasOk = false;
    function draw(dtFrame = 0) {
      const c = CV.ctx, col = K.colors();
      const { W, H, k, ox, oy, P: at } = view();
      c.clearRect(0, 0, W, H);
      c.fillStyle = col.paper; c.fillRect(0, 0, W, H);
      // Raster: 1 Ls
      c.strokeStyle = col.grid; c.lineWidth = 1;
      c.save(); c.font = '12px "Patrick Hand", cursive'; const unitL = W - 6 - c.measureText('Ls').width - 6; c.restore();
      for (let x = 0; x <= 7; x++) { const [px] = at(x, 0); c.beginPath(); c.moveTo(px, 18); c.lineTo(px, H - 20); c.stroke(); if (px + 5 < unitL) K.label(c, String(x), px, H - 6, { font: K.NUM, color: col.pencil, align: 'center' }); }
      K.label(c, 'Ls', W - 6, H - 6, { font: '12px "Patrick Hand", cursive', color: col.pencil, align: 'right' });
      // Bahnen der Lampen
      c.save(); c.setLineDash([3, 5]); c.strokeStyle = col.pencil; c.globalAlpha = .45;
      for (const y of K.LAMPS) { const [a, b] = at(X0, y), [e] = at(7.2, y); c.beginPath(); c.moveTo(a, b); c.lineTo(e, b); c.stroke(); }
      c.restore();
      // Kamera
      const cs = k > 46 ? 2 : 1;
      K.sprite(c, 'w6cam', ox - 14 * cs - 2, oy - 6 * cs, cs);
      c.fillStyle = col.ink; c.beginPath(); c.arc(ox, oy, 3, 0, Math.PI * 2); c.fill();
      // Stab beim Foto (gemessen)
      const [mx, my0] = at(X0, 2), [, my1] = at(X0, -2);
      c.strokeStyle = col.ink; c.lineWidth = 3.5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(mx, my0); c.lineTo(mx, my1); c.stroke();
      for (const y of K.LAMPS) { const [px, py] = at(X0, y); c.beginPath(); c.arc(px, py, 4, 0, Math.PI * 2); c.fillStyle = col.sheet; c.fill(); c.lineWidth = 1.6; c.stroke(); }
      K.label(c, 'beim Foto (gemessen)', mx, 14, { font: '12px "Patrick Hand", cursive', color: col.ink, align: 'center' });
      // fertiges Foto: exakte Hyperbel durch alle Lichtpunkte
      const all = pinned.length === 5;
      if (all) {
        const pts = S.seenCurve(X0, B, 2, 41);
        c.strokeStyle = col.see; c.lineWidth = 3;
        c.beginPath(); pts.forEach((p, i) => { const [px, py] = at(p.X, p.y); if (i) c.lineTo(px, py); else c.moveTo(px, py); }); c.stroke();
        const [lx] = at(S.seenX(X0, 2, B), 0);
        K.label(c, 'Foto (gesehen)', Math.min(lx + 8, W - 92), 14, { font: '12px "Patrick Hand", cursive', color: col.see, align: 'left' });
      }
      // festgehaltene Lichtpunkte (Beschriftung nur, wo Platz ist: ±1 Ls läge sonst auf ±2 Ls)
      for (const y of pinned) {
        const t = tau(y), [px, py] = at(S.seenX(X0, y, B), y);
        c.fillStyle = col.see; c.beginPath(); c.arc(px, py, 5, 0, Math.PI * 2); c.fill();
        if (k >= 30 || Math.abs(y) !== 1) K.label(c, `${fmt(t, 2)} s`, px + 8, py + 4, { font: '12px "STIX Two Text", serif', color: col.see });
      }
      // gewählte Lampe: Aussendeort, Lichtweg, Lichtkreis beim Foto
      if (!all && !P.readOnly) {
        const e = S.emission(X0, sel, B, dt);
        const [ex, ey] = at(e.X, sel);
        const ok = Math.abs(e.offset) <= TOL;
        c.save();
        c.strokeStyle = missT > 0 ? col.red : ok ? col.ok : col.beam; c.lineWidth = missT > 0 ? 3.2 : 2.2; c.globalAlpha = .9;
        c.beginPath(); c.arc(ex, ey, dt * k, 0, Math.PI * 2); c.stroke();
        c.setLineDash([5, 5]); c.strokeStyle = col.beam; c.lineWidth = 1.6;
        c.beginPath(); c.moveTo(ex, ey); c.lineTo(ox, oy); c.stroke();
        c.restore();
        c.fillStyle = col.beam; c.strokeStyle = col.text; c.lineWidth = 1.4;
        c.beginPath(); c.arc(ex, ey, 6, 0, Math.PI * 2); c.fill(); c.stroke();
      }
      let more = false;
      if (missT > 0) { missT = Math.max(0, missT - dtFrame); more = true; }
      if (pulse) {
        const e = S.emission(X0, pulse.y, B, pulse.dt), [ex, ey] = at(e.X, pulse.y);
        const f = Fx.level() === 'aus' ? 1 : Math.min(1, pulse.t / .4);
        c.save(); c.strokeStyle = col.see; c.lineWidth = 2.6; c.globalAlpha = 1 - .5 * f;
        c.beginPath(); c.arc(ex, ey, pulse.dt * k * f, 0, Math.PI * 2); c.stroke(); c.restore();
        pulse.t += dtFrame;
        if (f >= 1) {
          if (!pulse.flash) { pulse.flash = true; const r = CV.cv.getBoundingClientRect(); if (typeof Particles !== 'undefined') Particles.burst(r.left + ox, r.top + oy, 'spark', 6, { speed: .6 }); }
          pulse = null;
        } else more = true;
      }
      return more;
    }

    function updateReadout() {
      if (pinned.length === 5 || P.readOnly) {
        readout.innerHTML = rich('Alle fünf Lichtpunkte sind bestimmt. Zusammen ergeben sie das **Foto**: eine Hyperbel, exakt aus $c·Δt = \\sqrt{X^2 + y^2}$.');
        ctx.setHelp({ values: { v: '0,6 c', 'Stab beim Foto (gemessen)': '2 Ls entfernt', Lichtpunkte: 'alle fünf bestimmt' } });
        return;
      }
      const e = S.emission(X0, sel, B, dt);
      const when = Math.abs(e.offset) <= TOL ? 'kommt **genau beim Foto** an.'
        : e.offset > 0 ? `kommt erst **${fmt(e.offset, 2)} s nach** dem Foto an (beim Foto noch unterwegs).`
          : `war schon **${fmt(-e.offset, 2)} s vor** dem Foto da (fehlt auf dem Foto).`;
      readout.innerHTML = rich(`**${lampName(sel)}:** ${fmt(dt, 2)} s vor dem Foto war die Lampe bei $X = 2 + 0{,}6·${fmt(dt, 2)} = ${fmt(e.X, 2)}$ Ls. Weg zur Kamera: ${fmt(e.dist, 2)} Ls, das Licht braucht ${fmt(e.dist, 2)} s und ${when}`);
      ctx.setHelp({ values: { v: '0,6 c', 'Stab beim Foto (gemessen)': '2 Ls entfernt', Lampe: lampName(sel), 'Licht losgeschickt': fmt(dt, 2) + ' s vor dem Foto', 'Ort beim Aussenden': fmt(e.X, 2) + ' Ls', 'Ankunft gegenüber dem Foto': (e.offset >= 0 ? '+' : '−') + fmt(Math.abs(e.offset), 2) + ' s' } });
    }
    const refresh = () => {
      STG.redraw(); updateReadout();
      // Einrast-Tick, nur beim Übergang in den Toleranzbereich (aus den echten Werten gelesen)
      const ok = pinned.length < 5 && !P.readOnly && Math.abs(S.emission(X0, sel, B, dt).offset) <= TOL;
      if (ok && !wasOk) { Sound.play('w6Snap'); Haptics.buzz(4); }
      wasOk = ok;
    };

    /* ---------- Festhalte-Aufgabe: Lampe wählen, Δt einstellen, festhalten ---------- */
    function pinTask(card, lamps, onPinned) {
      const sl = slider({ id: 'w6k-dt-' + lamps.length, label: 'Licht losgeschickt: $Δt$ vor dem Foto', min: DT_MIN, max: DT_MAX, step: .01, value: dt, show: v => `${fmt(v, 2)} s`, oninput: v => { dt = v; refresh(); } });
      const fineRow = K.fine(() => dt, v => { dt = v; sl.set(v); refresh(); }, .05, { min: DT_MIN, max: DT_MAX, fmtStep: '0,05 s' });
      const chips = h('div', { class: 'seg', role: 'group', 'aria-label': 'Lampe wählen' });
      const fb = h('div', { class: 'stack-s' });
      const pinBtn = h('button', { class: 'btn primary', type: 'button' }, 'Lichtpunkt festhalten');
      const drawChips = () => {
        chips.innerHTML = '';
        if (lamps.length < 2) return;
        for (const y of lamps) {
          const done = pinned.includes(y);
          const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(sel === y), disabled: done ? true : null }, lampName(y) + (done ? ' ✓' : ''));
          b.addEventListener('click', () => { sel = y; drawChips(); refresh(); Sound.play('click'); });
          chips.append(b);
        }
      };
      let m = 0;
      pinBtn.addEventListener('click', () => {
        if (pinned.includes(sel) || !lamps.includes(sel)) return;
        const e = S.emission(X0, sel, B, dt);
        fb.innerHTML = '';
        const tryTxt = `${lampName(sel)}: Licht ${fmt(dt, 2)} s vor dem Foto losgeschickt`;
        if (Math.abs(e.offset) <= TOL) {
          pinned.push(sel);
          dt = tau(sel); sl.set(dt);
          askTry(card, tryTxt, true);
          Sound.play('w6Shutter', { vol: .7 }); // Stimmung: Bildpunkt aus ankommendem Licht entsteht (nur Beschriftung „Ton“, keine Physik)
          pulse = { y: sel, dt, t: 0 }; STG.redraw();
          P.save(); stamp(card, true);
          const rest = lamps.filter(y => !pinned.includes(y));
          if (rest.length) {
            sel = rest[0]; drawChips(); refresh();
            fb.append(feedback(true, { title: `${lampName(pinned[pinned.length - 1])} festgehalten!`, body: `Noch ${rest.length} Lampe${rest.length === 1 ? '' : 'n'}.` }));
          } else {
            pinBtn.disabled = true; sl.input.disabled = true; fineRow.disable(true);
            drawChips(); refresh();
            onPinned(m, fb);
          }
          return;
        }
        m++;
        const late = e.offset > 0;
        const reason = late
          ? `Mit $Δt = ${fmt(dt, 2)}$ s ist dieses Licht beim Foto noch **unterwegs**: Es kommt erst ${fmt(e.offset, 2)} s später an. Schick es **früher** los ($Δt$ größer).`
          : `Mit $Δt = ${fmt(dt, 2)}$ s war dieses Licht schon ${fmt(-e.offset, 2)} s **vor** dem Foto bei der Kamera, es fehlt auf dem Foto. Schick es **später** los ($Δt$ kleiner).`;
        askTry(card, tryTxt, false, { feedback: plain(reason) });
        fb.append(feedback(false, { title: 'Noch nicht – nochmal!', reason, hint: 'Der Lichtkreis zeigt, wie weit das Licht bis zum Foto gekommen ist. Er muss genau durch die Kamera gehen.' }));
        missT = .35; STG.redraw();
        stamp(card, false);
      });
      drawChips();
      card.add(chips, sl, fineRow, h('div', { class: 'row' }, pinBtn), fb);
    }

    const pinDone = (q, task, lamps) => rec => {
      const card = qcard({ q, label: 'Lichtpunkte', ctx: { task, tries: (rec && rec.tries) || [], solved: true, feedback: lamps.map(y => `${lampName(y)}: ${fmt(tau(y), 2)} s vor dem Foto, bei ${fmt(S.seenX(X0, y, B), 2)} Ls`).join('; ') } });
      card.add(h('div', { class: 'tbl-wrap' }, h('table', { class: 'vals' },
        h('thead', {}, h('tr', {}, h('th', {}, 'Lampe'), h('th', {}, 'losgeschickt'), h('th', {}, 'damals bei'))),
        h('tbody', {}, ...lamps.map(y => h('tr', {}, h('td', {}, lampName(y)), h('td', { class: 'v' }, `${fmt(tau(y), 2)} s vorher`), h('td', { class: 'v' }, `${fmt(S.seenX(X0, y, B), 2)} Ls`)))))),
        feedback(true, { title: 'Schon gelöst', body: 'Wie lange vor dem Foto das Licht losflog, und wo die Lampe da war.' }));
      return card;
    };

    const Q1 = 'Fang mit der **mittleren Lampe** an: Stell ein, wie lange vor dem Foto sie ihr Licht losgeschickt hat, sodass es **genau beim Foto** an der Kamera ankommt. Dann „Lichtpunkt festhalten“.';
    const Q2 = 'Jetzt die anderen **vier Lampen** (+2, +1, −1, −2 Ls): Wähl jeweils eine Lampe, stell $Δt$ ein und halte ihren Lichtpunkt fest.';
    const defs = [
      { type: 'custom', q: Q1, done: pinDone(Q1, TASK1, [0]),
        make: finish => {
          sel = 0; dt = 4.5; refresh();
          const card = qcard({ q: Q1, label: 'Auftrag', ctx: { task: TASK1 } });
          card.add(K.hintLine('Der gelbe Kreis zeigt, wie weit das Licht bis zum Foto gekommen ist. Er muss **genau durch die Kamera** gehen.'));
          pinTask(card, [0], (m, fb) => {
            fb.append(feedback(true, { title: 'Mitte festgehalten!', body: 'Ihr Licht flog $5$ s vor dem Foto los. Da war die Lampe noch $2 + 0{,}6·5 = 5$ Ls entfernt, nicht 2 Ls.' }));
            askCtx(card, { solved: true, feedback: 'Die mittlere Lampe schickte ihr Licht 5 s vor dem Foto los, damals war sie 5 Ls entfernt.' });
            finish(m);
          });
          return card;
        } },
      { type: 'mcq', label: 'Vorhersage', q: 'Das Licht der Mitte flog $5$ s vor dem Foto los. Die anderen Lampen sitzen seitlich am Stab, bis zu 2 Ls neben der Mitte. Welche Lampe musste ihr Licht **am frühesten** losschicken, damit es gleichzeitig mit dem der Mitte an der Kamera ankommt?',
        task: SCENE + ' Das Licht der mittleren Lampe wurde 5 s vor dem Foto losgeschickt. Welche Lampe musste ihr Licht am frühesten losschicken, damit es gleichzeitig mit dem Licht der Mitte bei der Kamera ankommt?',
        opts: [
          { t: 'Die beiden äußeren Lampen: Ihr Weg zur Kamera ist am längsten.', ok: true, why: 'Gleiche Ankunft, längerer Weg ⇒ früherer Start. Die äußeren Lampen liegen am weitesten seitlich, ihr Licht muss am frühesten los.' },
          { t: 'Die mittlere Lampe: Sie liegt der Kamera am nächsten und sendet zuerst.', why: 'Die Mitte hat den kürzesten Weg. Ihr Licht darf als letztes losfliegen und kommt trotzdem gleichzeitig an.' },
          { t: 'Alle gleichzeitig: Sonst wären sie nicht zusammen auf einem Foto.', why: 'Auf einem Foto landet Licht, das gleichzeitig **ankommt**. Bei verschieden langen Wegen ist es zu verschiedenen Zeiten losgeflogen.' }
        ], hint: 'Längerer Weg, gleiche Ankunft …' },
      { type: 'custom', q: Q2, done: pinDone(Q2, TASK2, OUTER),
        make: finish => {
          const rest = OUTER.filter(y => !pinned.includes(y));
          sel = rest.length ? rest[0] : 2; dt = 4.5; refresh();
          const card = qcard({ q: Q2, label: 'Auftrag', ctx: { task: TASK2 } });
          pinTask(card, OUTER, (m, fb) => {
            fb.append(feedback(true, { title: 'Das Foto ist fertig!', body: 'Die äußeren Lampen mussten am frühesten senden (5,88 s vor dem Foto), als der Stab noch weiter weg war. Darum biegt sich das Bild nach hinten.' }));
            askCtx(card, { solved: true, feedback: 'Äußere Lampen: 5,88 s vorher (bei 5,53 Ls), Lampen bei ±1 Ls: 5,24 s vorher (bei 5,14 Ls), Mitte: 5 s vorher (bei 5 Ls).' });
            finish(m);
          });
          return card;
        } },
      { type: 'numq', label: 'Rechnen', q: 'Ein anderer Stab fliegt ebenfalls mit $v = 0{,}6\\,c$ direkt auf die Kamera zu. Seine Mitte ist beim Foto (gemessen) $x = 3$ Ls entfernt, $c = 1$ Ls pro Sekunde. Wie viele Sekunden vor dem Foto wurde das Licht der Mitte losgeschickt? (In dieser Zeit $τ$ legt das Licht den Weg $x + v·τ$ zurück.)',
        unit: 's', answer: S.lightTime(3, 0, B), rel: .02,
        checks: [
          { test: v => Math.abs(v - 3) < .05, msg: 'Das ist nur die Laufzeit für 3 Ls. Als das Licht losflog, war die Mitte aber weiter weg: $c·τ = x + v·τ$.' },
          { test: v => Math.abs(v - 5) < .08, msg: 'Das ist $x/v$, die Zeit, die der Stab bis zur Kamera braucht. Gesucht ist die Laufzeit des Lichts: $c·τ = x + v·τ$.' },
          { test: v => Math.abs(v - 3 / 1.6) < .03, msg: 'Mit $c + v$ gerechnet. Das Licht muss den **zusätzlichen** Weg $v·τ$ schaffen: $τ = \\frac{x}{c − v}$.' }
        ],
        hint: '$c·τ = x + v·τ$ nach $τ$ auflösen.',
        solution: '$τ = \\frac{x}{c − v} = \\frac{3\\,\\text{Ls}}{0{,}4\\,\\text{Ls/s}} = 7{,}5\\,\\text{s}$. Die Mitte war damals $3 + 0{,}6·7{,}5 = 7{,}5$ Ls entfernt.',
        explain: '$τ = \\frac{x}{c − v} = 7{,}5$ s. Damals war die Mitte $7{,}5$ Ls entfernt: So weit weg erscheint sie auf dem Foto, gemessen sind es beim Foto nur 3 Ls.' },
      { type: 'mcq', label: 'Frage', q: 'Einstein will aus seinem Foto die **gemessene** Lage des Stabs zur Zeit des Fotos bestimmen. Wie geht er vor?',
        task: SCENE + ' Wie bestimmt man aus dem Foto die gemessene Lage des Stabs zur Zeit des Fotos?',
        opts: [
          { t: 'Für jeden Lichtpunkt die Laufzeit herausrechnen und zurückrechnen, wo die Lampe beim Foto war.', ok: true, why: 'Genau. Jeder Lichtpunkt zeigt den Ort beim Aussenden. Mit der Laufzeit und $v$ rechnet man jeden Punkt auf denselben Zeitpunkt um. Das ergibt die gemessene Lage: gerade, 2 Ls entfernt.' },
          { t: 'Die Abstände auf dem Foto direkt nehmen, denn eine Kamera bildet alles im selben Moment ab.', why: 'Die Kamera sammelt Licht, das gleichzeitig **ankommt**. Ausgesandt wurde es zu verschiedenen Zeiten, die Lichtpunkte zeigen also Orte von früher.' },
          { t: 'Die Abstände auf dem Foto durch γ teilen, dann ist die Längenkontraktion herausgerechnet.', why: 'Der Stab steht quer zur Flugrichtung, da wird nichts kontrahiert. Die Biegung kommt von den verschiedenen Aussendezeiten, nicht von γ.' }
        ], hint: 'Gemessen = alle Orte zur selben Zeit, hier zur Zeit des Fotos.' }
    ];

    qBox.append(K.series({
      label: 'Auftrag', defs, P,
      onSolved: () => refresh(),
      onAll: () => {
        const m = K.mistakesOf(st);
        ctx.finish(starsFrom(m, 1, 3), `Laufzeit-Kamera geschafft! ${missText(m)} Die Lichtlaufzeit $t = s/c$ ist jetzt im Formelheft.`);
        P.end();
      }
    }).el);
    if (P.readOnly) pinned = [0, ...OUTER];
    root.append(
      why('**So entsteht ein Foto:** Licht von einem Punkt, der $Δt$ vor dem Foto ausgesandt wurde, ist beim Foto ein Kreis mit Radius $c·Δt$ um den Aussendeort. Auf dem Foto landet es nur, wenn dieser Kreis **genau durch die Kamera** geht: $c·Δt = \\sqrt{X^2 + y^2}$, wobei die Lampe damals bei $X = x + v·Δt$ war.<br>**Weiter außen** ist der Weg länger, also musste das Licht früher los, als der Stab noch weiter weg war. Darum erscheinen die Enden nach hinten gebogen.', 'Warum? (Laufzeit-Kamera)'),
      why('**Mitschrift (IMG_45843):** „Alles, was man sieht, ist in der Vergangenheit passiert. Je weiter etwas weg ist, desto weiter in der Vergangenheit.“ Ein Foto ist darum ein Foto aus **vielen** Vergangenheiten: Jeder Lichtpunkt stammt aus einem anderen Moment.', 'Foto aus der Vergangenheit'));
    refresh();
    return () => STG.dispose();
  });
})();
