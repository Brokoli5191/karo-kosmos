'use strict';
/* =====================================================================
   Welt 6 · Modus 2: Laufzeit-Kamera
   Ein Foto aus Lichtpunkten zusammensetzen, die gleichzeitig ankommen.
   Für jede Lampe: Wie lange vor dem Foto wurde ihr Licht losgeschickt?
   Der Lichtkreis (Radius c·Δt um den Aussendeort) muss beim Foto genau
   durch die Kamera gehen: c·Δt = √(X² + y²) mit X = x + v·Δt (exakt).
   ===================================================================== */
(() => {
  const K = W6Kit, S = KKSeen;
  const B = 0.6, X0 = 2;                 // 0,6 c; beim Foto gemessen 2 Ls entfernt; c = 1 Ls/s
  const TOL = 0.04;                      // s: so genau muss die Ankunft passen
  const DT_MIN = 3.5, DT_MAX = 7.5;
  const OUTER = [2, 1, -1, -2];
  const tau = y => S.lightTime(X0, y, B);
  const lampName = y => (y === 0 ? 'Mitte' : `${y > 0 ? '+' : '−'}${Math.abs(y)} Ls`);
  const lampLong = y => (y === 0 ? 'die mittlere Lampe' : `die Lampe bei ${y > 0 ? '+' : '−'}${Math.abs(y)} Ls`);
  const SCENE = 'Ein Stab (4 Ls lang, quer zur Flugrichtung, fünf Lampen bei y = +2, +1, 0, −1, −2 Ls) fliegt mit v = 0,6 c direkt auf eine Kamera zu. Beim Foto ist er gemessen 2 Ls von der Kamera entfernt. c = 1 Ls pro Sekunde.';

  registerMode('w6', 'kamera', (root, ctx) => {
    // Zwischenstand immer übernehmen: Nach dem Abschluss leert clearPart ihn, danach zählt ein neuer Durchgang
    const sv = Store.data.parts['w6/kamera'] || {};
    const st = { i: sv.i, pos: sv.pos, rec: sv.rec };
    let pinned = Array.isArray(sv.pinned) ? sv.pinned.filter(y => [0, ...OUTER].includes(y)) : [];
    let sel = 0, dt = 4.5;
    const save = () => { Store.data.parts['w6/kamera'] = { i: st.i, pos: st.pos, rec: st.rec, pinned }; Store.save(); };

    const wrapEl = h('div', { class: 'w6-stage', role: 'img', 'aria-label': 'Draufsicht: Kamera links, Stab rechts, Lichtkreis der gewählten Lampe' });
    const readout = h('p', { class: 'w6-readout', 'aria-live': 'polite' });
    root.append(
      profSays('Einstein fotografiert Zweisteins Lampenstab im Anflug ($v = 0{,}6\\,c$). Auf dem Foto landet nur Licht, das **genau im Moment des Fotos** bei der Kamera ankommt. Finde für jede Lampe heraus, **wann** sie dieses Licht losgeschickt hat, und **wo** sie da war.', { scale: 2, who: 'Einstein', sprite: 'einstein' }),
      h('div', { class: 'w6-polaroid' }, wrapEl, h('div', { class: 'w6-caption' }, 'Draufsicht · 1 Kästchen = 1 Lichtsekunde (Ls)')),
      h('div', { class: 'w6-legend' },
        h('span', {}, h('span', { class: 'k' }), 'gemessen'), h('span', {}, h('span', { class: 'k see' }), 'gesehen (Foto)'), h('span', {}, h('span', { class: 'k beam' }), 'Licht')),
      readout);

    /* ---------- Canvas ---------- */
    const STG = K.stage(wrapEl, .62, 440, () => draw());
    const CV = STG.CV;
    function view() {
      const W = CV.w, H = CV.h;
      const k = Math.min((W - 16) / 7.9, (H - 46) / 5.1);
      const ox = (W - 7.9 * k) / 2 + .9 * k, oy = 24 + (H - 48) / 2;
      return { W, H, k, ox, oy, P: (X, y) => [ox + k * X, oy - k * y] };
    }
    function draw() {
      const c = CV.ctx, col = K.colors();
      const { W, H, k, ox, oy, P } = view();
      c.clearRect(0, 0, W, H);
      c.fillStyle = col.paper; c.fillRect(0, 0, W, H);
      // Raster: 1 Ls
      c.strokeStyle = col.grid; c.lineWidth = 1;
      for (let x = 0; x <= 7; x++) { const [px] = P(x, 0); c.beginPath(); c.moveTo(px, 18); c.lineTo(px, H - 20); c.stroke(); K.label(c, String(x), px, H - 6, { font: K.NUM, color: col.pencil, align: 'center' }); }
      K.label(c, 'Ls', W - 6, H - 6, { font: '12px "Patrick Hand", cursive', color: col.pencil, align: 'right' });
      // Bahnen der Lampen
      c.save(); c.setLineDash([3, 5]); c.strokeStyle = col.pencil; c.globalAlpha = .45;
      for (const y of K.LAMPS) { const [a, b] = P(X0, y), [e] = P(7.2, y); c.beginPath(); c.moveTo(a, b); c.lineTo(e, b); c.stroke(); }
      c.restore();
      // Kamera
      const cs = k > 46 ? 2 : 1;
      K.sprite(c, 'w6cam', ox - 14 * cs - 2, oy - 6 * cs, cs);
      c.fillStyle = col.ink; c.beginPath(); c.arc(ox, oy, 3, 0, Math.PI * 2); c.fill();
      // Stab beim Foto (gemessen)
      const [mx, my0] = P(X0, 2), [, my1] = P(X0, -2);
      c.strokeStyle = col.ink; c.lineWidth = 3.5; c.lineCap = 'round';
      c.beginPath(); c.moveTo(mx, my0); c.lineTo(mx, my1); c.stroke();
      for (const y of K.LAMPS) { const [px, py] = P(X0, y); c.beginPath(); c.arc(px, py, 4, 0, Math.PI * 2); c.fillStyle = col.sheet; c.fill(); c.lineWidth = 1.6; c.stroke(); }
      K.label(c, 'beim Foto (gemessen)', mx, 14, { font: '12px "Patrick Hand", cursive', color: col.ink, align: 'center' });
      // fertiges Foto: exakte Hyperbel durch alle Lichtpunkte
      const all = pinned.length === 5;
      if (all) {
        const pts = S.seenCurve(X0, B, 2, 41);
        c.strokeStyle = col.see; c.lineWidth = 3;
        c.beginPath(); pts.forEach((p, i) => { const [px, py] = P(p.X, p.y); if (i) c.lineTo(px, py); else c.moveTo(px, py); }); c.stroke();
        const [lx] = P(S.seenX(X0, 2, B), 0);
        K.label(c, 'Foto (gesehen)', lx + 8, 14, { font: '12px "Patrick Hand", cursive', color: col.see, align: 'left' });
      }
      // festgehaltene Lichtpunkte
      for (const y of pinned) {
        const t = tau(y), [px, py] = P(S.seenX(X0, y, B), y);
        c.fillStyle = col.see; c.beginPath(); c.arc(px, py, 5, 0, Math.PI * 2); c.fill();
        K.label(c, `${fmt(t, 2)} s`, px + 8, py + 4, { font: '12px "STIX Two Text", serif', color: col.see });
      }
      // gewählte Lampe: Aussendeort, Lichtweg, Lichtkreis beim Foto
      if (!all) {
        const e = S.emission(X0, sel, B, dt);
        const [ex, ey] = P(e.X, sel);
        const ok = Math.abs(e.offset) <= TOL;
        c.save();
        c.strokeStyle = ok ? col.ok : col.beam; c.lineWidth = 2.2; c.globalAlpha = .9;
        c.beginPath(); c.arc(ex, ey, dt * k, 0, Math.PI * 2); c.stroke();
        c.setLineDash([5, 5]); c.strokeStyle = col.beam; c.lineWidth = 1.6;
        c.beginPath(); c.moveTo(ex, ey); c.lineTo(ox, oy); c.stroke();
        c.restore();
        c.fillStyle = col.beam; c.strokeStyle = col.text; c.lineWidth = 1.4;
        c.beginPath(); c.arc(ex, ey, 6, 0, Math.PI * 2); c.fill(); c.stroke();
      }
    }

    function updateReadout() {
      if (pinned.length === 5) {
        readout.innerHTML = rich('Alle fünf Lichtpunkte sind festgehalten. Zusammen ergeben sie das **Foto**: eine Hyperbel, exakt aus $c·Δt = \\sqrt{X^2 + y^2}$.');
        ctx.setHelp({ values: { v: '0,6 c', 'Stab beim Foto (gemessen)': '2 Ls entfernt', 'Lichtpunkte': 'alle festgehalten' } });
        return;
      }
      const e = S.emission(X0, sel, B, dt);
      const when = Math.abs(e.offset) <= TOL ? 'kommt **genau beim Foto** an.'
        : e.offset > 0 ? `kommt erst **${fmt(e.offset, 2)} s nach** dem Foto an (beim Foto noch unterwegs).`
          : `war schon **${fmt(-e.offset, 2)} s vor** dem Foto da (fehlt auf dem Foto).`;
      readout.innerHTML = rich(`**${lampName(sel)}:** ${fmt(dt, 2)} s vor dem Foto war die Lampe bei $X = 2 + 0{,}6·${fmt(dt, 2)} = ${fmt(e.X, 2)}$ Ls. Weg zur Kamera: ${fmt(e.dist, 2)} Ls, das Licht braucht ${fmt(e.dist, 2)} s und ${when}`);
      ctx.setHelp({ values: { v: '0,6 c', 'Stab beim Foto (gemessen)': '2 Ls entfernt', Lampe: lampName(sel), 'Δt vor dem Foto': fmt(dt, 2) + ' s', 'Ort beim Aussenden': fmt(e.X, 2) + ' Ls', 'Ankunft gegenüber Foto': (e.offset >= 0 ? '+' : '−') + fmt(Math.abs(e.offset), 2) + ' s' } });
    }
    const refresh = () => { STG.redraw(); updateReadout(); };

    /* ---------- Bedienung einer Festhalte-Aufgabe ---------- */
    function pinTask(card, lamps, onPinned) {
      const sl = slider({ id: 'w6k-dt-' + lamps.length, label: 'Licht losgeschickt: $Δt$ vor dem Foto', min: DT_MIN, max: DT_MAX, step: .01, value: dt, show: v => `${fmt(v, 2)} s`, oninput: v => { dt = v; refresh(); } });
      const nudge = d => { dt = clamp(Math.round((dt + d) * 100) / 100, DT_MIN, DT_MAX); sl.set(dt); refresh(); Sound.play('click'); };
      const fine = h('div', { class: 'row' }, h('button', { class: 'btn small', type: 'button', onclick: () => nudge(-.05) }, '− 0,05 s'), h('button', { class: 'btn small', type: 'button', onclick: () => nudge(.05) }, '+ 0,05 s'));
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
        const tryTxt = `${lampName(sel)}: Δt = ${fmt(dt, 2)} s`;
        if (Math.abs(e.offset) <= TOL) {
          pinned.push(sel);
          dt = tau(sel); sl.set(dt);
          askCtx(card, { tries: card._ask.tries.concat({ t: tryTxt, ok: true }) });
          save(); Sound.play('ok'); stamp(card, true);
          const rest = lamps.filter(y => !pinned.includes(y));
          if (rest.length) {
            sel = rest[0]; drawChips(); refresh();
            fb.append(feedback(true, { title: `${lampName(pinned[pinned.length - 1])} festgehalten!`, body: `Noch ${rest.length} Lampe${rest.length === 1 ? '' : 'n'}.` }));
          } else {
            pinBtn.disabled = true; sl.input.disabled = true; $$('button', fine).forEach(b => { b.disabled = true; });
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
        askCtx(card, { tries: card._ask.tries.concat({ t: tryTxt, ok: false }), feedback: plain(reason) });
        fb.append(feedback(false, { title: 'Noch nicht – nochmal!', reason, hint: 'Der Lichtkreis zeigt, wie weit das Licht bis zum Foto gekommen ist. Er muss genau durch die Kamera gehen.' }));
        stamp(card, false); Sound.play('no');
      });
      drawChips();
      card.add(chips, sl, fine, h('div', { class: 'row' }, pinBtn), fb);
    }

    const pinDone = (q, lamps) => rec => {
      const card = qcard({ q, label: 'Lichtpunkte', ctx: { task: SCENE + ' ' + plain(q), tries: rec.tries || [], solved: true, feedback: lamps.map(y => `${lampName(y)}: ${fmt(tau(y), 2)} s vor dem Foto, bei ${fmt(S.seenX(X0, y, B), 2)} Ls`).join('; ') } });
      card.add(h('div', { class: 'tbl-wrap' }, h('table', { class: 'vals' }, h('tbody', {}, ...lamps.map(y => h('tr', {}, h('td', {}, lampName(y)), h('td', { class: 'v' }, `${fmt(tau(y), 2)} s`), h('td', { class: 'v' }, `${fmt(S.seenX(X0, y, B), 2)} Ls`)))))),
        feedback(true, { title: 'Schon gelöst', body: 'Links: wie lange vor dem Foto das Licht losflog. Rechts: wo die Lampe da war.' }));
      return card;
    };

    const Q1 = 'Fang mit der **mittleren Lampe** an: Stell mit dem Regler ein, wie lange vor dem Foto sie ihr Licht losgeschickt hat, sodass es **genau beim Foto** an der Kamera ankommt. Dann „Lichtpunkt festhalten“.';
    const Q2 = 'Jetzt die anderen **vier Lampen** (+2, +1, −1, −2 Ls): Wähl jeweils eine Lampe, stell $Δt$ ein und halte ihren Lichtpunkt fest.';
    const defs = [
      { type: 'custom', q: Q1, done: pinDone(Q1, [0]),
        make: finish => {
          sel = 0; dt = 4.5; refresh();
          const card = qcard({ q: Q1, label: 'Auftrag', ctx: { task: SCENE + ' Aufgabe: Für die mittlere Lampe (y = 0) die Zeit Δt finden, die ihr Licht vor dem Foto losgeschickt wurde, damit es genau beim Foto an der Kamera ankommt.' } });
          card.add(K.hintLine('Der gelbe Kreis zeigt, wie weit das Licht bis zum Foto gekommen ist. Er muss **genau durch die Kamera** gehen.'));
          pinTask(card, [0], (m, fb) => {
            fb.append(feedback(true, { title: 'Mitte festgehalten!', body: 'Ihr Licht flog $5$ s vor dem Foto los. Da war die Lampe noch $2 + 0{,}6·5 = 5$ Ls entfernt, nicht 2 Ls.' }));
            askCtx(card, { solved: true, feedback: 'Die mittlere Lampe schickte ihr Licht 5 s vor dem Foto los, damals war sie 5 Ls entfernt.' });
            finish(m);
          });
          return card;
        } },
      { type: 'custom', q: Q2, done: pinDone(Q2, OUTER),
        make: finish => {
          const rest = OUTER.filter(y => !pinned.includes(y));
          sel = rest.length ? rest[0] : 2; dt = 4.5; refresh();
          const card = qcard({ q: Q2, label: 'Auftrag', ctx: { task: SCENE + ' Aufgabe: Für die Lampen bei y = +2, +1, −1, −2 Ls jeweils die Zeit Δt finden, die ihr Licht vor dem Foto losgeschickt wurde, damit es genau beim Foto an der Kamera ankommt.' } });
          pinTask(card, OUTER, (m, fb) => {
            fb.append(feedback(true, { title: 'Das Foto ist fertig!', body: 'Die äußeren Lampen mussten am frühesten senden (5,88 s vor dem Foto), als der Stab noch weiter weg war. Darum biegt sich das Bild nach hinten.' }));
            askCtx(card, { solved: true, feedback: 'Äußere Lampen: 5,88 s vorher (bei 5,53 Ls), Lampen bei ±1 Ls: 5,24 s vorher (bei 5,14 Ls), Mitte: 5 s vorher (bei 5 Ls).' });
            finish(m);
          });
          return card;
        } },
      { type: 'mcq', label: 'Frage', q: 'Alle fünf Lichtpunkte des Fotos sind festgehalten (Stab mit $v = 0{,}6\\,c$, beim Foto gemessen 2 Ls entfernt, Lampen bei +2, +1, 0, −1, −2 Ls). Welche Lampe hat ihr Licht **am frühesten** losgeschickt?',
        opts: [
          { t: 'Die beiden äußeren Lampen, rund 5,9 s vor dem Foto.', ok: true, why: 'Ihr Weg zur Kamera ist am längsten. Damit ihr Licht gleichzeitig ankommt, musste es am frühesten los: 5,88 s statt 5,00 s bei der Mitte.' },
          { t: 'Die mittlere Lampe, weil sie der Kamera am nächsten ist.', why: 'Die Mitte hat den kürzesten Weg. Ihr Licht flog als letztes los, 5,00 s vor dem Foto.' },
          { t: 'Alle zugleich, sonst wären sie nicht auf einem Foto.', why: 'Auf einem Foto landet Licht, das gleichzeitig **ankommt**. Bei verschieden langen Wegen ist es zu verschiedenen Zeiten losgeflogen.' }
        ], hint: 'Längerer Weg, gleiche Ankunft …' },
      { type: 'numq', label: 'Rechnen', q: 'Rechne für die **mittlere Lampe** exakt nach: Der Stab fliegt mit $v = 0{,}6\\,c$ direkt auf die Kamera zu und ist beim Foto (gemessen) $x = 2$ Ls entfernt, $c = 1$ Ls pro Sekunde. Wie viele Sekunden vor dem Foto wurde ihr Licht losgeschickt? (In dieser Zeit $τ$ legt das Licht den Weg $x + v·τ$ zurück.)',
        unit: 's', answer: tau(0), rel: .02,
        checks: [
          { test: v => Math.abs(v - 2) < .05, msg: 'Das ist nur die Laufzeit für 2 Ls. Als das Licht losflog, war die Lampe aber weiter weg: $c·τ = x + v·τ$.' },
          { test: v => Math.abs(v - 2 / .6) < .07, msg: 'Das ist $x/v$, die Zeit, die der Stab bis zur Kamera braucht. Gesucht ist die Laufzeit des Lichts: $c·τ = x + v·τ$.' },
          { test: v => Math.abs(v - 2 / 1.6) < .03, msg: 'Mit $c + v$ gerechnet. Das Licht muss den **zusätzlichen** Weg $v·τ$ schaffen: $τ = \\frac{x}{c − v}$.' }
        ],
        hint: '$c·τ = x + v·τ$ nach $τ$ auflösen.',
        solution: '$c·τ = x + v·τ$ ⇒ $τ = \\frac{x}{c − v} = \\frac{2\\,\\text{Ls}}{0{,}4\\,\\text{Ls/s}} = 5\\,\\text{s}$. Die Lampe war damals $2 + 0{,}6·5 = 5$ Ls entfernt.',
        explain: '$τ = \\frac{x}{c − v} = 5$ s. Damals war die Mitte $5$ Ls entfernt: So weit weg erscheint sie auf dem Foto, gemessen sind es beim Foto nur 2 Ls.' },
      { type: 'mcq', label: 'Frage', q: 'Das Foto zeigt die fünf Lampen gebogen, zwischen 5 und 5,5 Ls entfernt. Wo sind die Lampen **gemessen**, also alle zur selben Zeit (dem Fotozeitpunkt) in Einsteins Inertialsystem markiert?',
        opts: [
          { t: 'Alle 2 Ls entfernt, in einer geraden Linie.', ok: true, why: 'Zur Fotozeit stehen alle Lampen beim selben Abstand von 2 Ls: gemessen gerade. Das Foto zeigt dagegen Orte von früher.' },
          { t: 'Dort, wo das Foto sie zeigt: gebogen, 5 bis 5,5 Ls weit.', why: 'Das Foto zeigt, wo die Lampen **beim Aussenden** waren, 5 bis 5,9 s vor dem Foto. Inzwischen sind sie 2 Ls entfernt.' },
          { t: 'Alle 5 Ls entfernt, in einer geraden Linie.', why: '5 Ls war nur die **Mitte**, und zwar 5 s vor dem Foto. Zur Fotozeit sind alle Lampen 2 Ls entfernt.' }
        ], hint: 'Gemessen = zur selben Zeit markiert, hier zur Fotozeit.' }
    ];

    const series = K.series({
      label: 'Auftrag', defs, st, save,
      onSolved: () => refresh(),
      onAll: () => {
        const m = K.mistakesOf(st);
        ctx.finish(starsFrom(m, 1, 3), `Laufzeit-Kamera geschafft! ${m ? m + ' Fehlversuch(e).' : 'Alles auf Anhieb.'} Die Lichtlaufzeit $t = s/c$ ist jetzt im Formelheft.`);
        Progress.clearPart('w6', 'kamera');
      }
    });
    if (st.i >= 2) pinned = [0, ...OUTER];
    else if (st.i >= 1 && !pinned.includes(0)) pinned.unshift(0);
    root.append(series.el,
      why('**So entsteht ein Foto:** Licht von einem Punkt, der $Δt$ vor dem Foto ausgesandt wurde, ist beim Foto ein Kreis mit Radius $c·Δt$ um den Aussendeort. Auf dem Foto landet es nur, wenn dieser Kreis **genau durch die Kamera** geht: $c·Δt = \\sqrt{X^2 + y^2}$, wobei die Lampe damals bei $X = x + v·Δt$ war.<br>**Weiter außen** ist der Weg länger, also musste das Licht früher los, als der Stab noch weiter weg war. Darum erscheinen die Enden nach hinten gebogen.', 'Warum? (Laufzeit-Kamera)'),
      why('**Mitschrift (IMG_45843):** „Alles, was man sieht, ist in der Vergangenheit passiert. Je weiter etwas weg ist, desto weiter in der Vergangenheit.“ Ein Foto ist darum ein Foto aus **vielen** Vergangenheiten: Jeder Lichtpunkt stammt aus einem anderen Moment.', 'Foto aus der Vergangenheit'));
    refresh();
    return () => STG.dispose();
  });
})();
