'use strict';
/* =====================================================================
   Welt 8 · Modus 4: Kräfte-Zeichner
   Fünf Szenen, je zweimal: von außen (Inertialsystem: nur echte Kräfte)
   und mitrotierend (echte Kräfte + Scheinkräfte). Kraftpfeile aus dem
   Kraft-Kasten setzen, dann prüfen. Die Regeln stehen in KKRot.
   ===================================================================== */
(() => {
  const { txt, fsub, arrow, spr, wrap, spin } = W8;
  const SC = KKRot.FORCE_SCENES;
  const OBJ = { puck: 'den Puck', auto: 'das Auto', kette: 'Sitz und Person', rotor: 'die Person', kugel: 'die Kugel' };
  const OK = {
    puck: { is: 'Gewichts- und Normalkraft heben sich auf; übrig bleibt die Fadenkraft zur Achse: Sie ist die Zentripetalkraft.', rot: 'Mitrotierend ruht der Puck: Fadenkraft und Zentrifugalkraft heben sich auf.' },
    auto: { is: 'Übrig bleibt die Haftreibung zur Kurvenmitte: Sie ist die Zentripetalkraft.', rot: 'Im System des Autos heben sich Haftreibung und Zentrifugalkraft auf – das Auto ruht darin.' },
    kette: { is: 'Kettenkraft und Gewichtskraft ergeben zusammen eine Kraft waagrecht zur Achse: die Zentripetalkraft.', rot: 'Mitrotierend ruht der Sitz: Kettenkraft, Gewichtskraft und Zentrifugalkraft ergeben zusammen null.' },
    rotor: { is: 'Haftreibung trägt das Gewicht, die Normalkraft der Wand zeigt zur Achse: Sie ist die Zentripetalkraft.', rot: 'Mitrotierend ruht die Person: Die Zentrifugalkraft drückt sie gegen die Wand, die Wand drückt zurück.' },
    kugel: { is: 'Keine waagrechte Kraft: Von außen bewegt sich die Kugel geradlinig gleichförmig.', rot: 'Zentrifugal- und Corioliskraft erklären die gekrümmte Spur auf der Scheibe – beides Scheinkräfte.' }
  };
  const FRAME = { is: 'von außen, im Inertialsystem', rot: 'im mitrotierenden System' };
  /* Ablauf: je Szene IS, mitrotierend, dann (falls vorhanden) die Nachfrage */
  const ITEMS = [];
  SC.forEach((s, i) => { ITEMS.push({ s: i, f: 'is' }, { s: i, f: 'rot' }); if (s.follow) ITEMS.push({ s: i, f: 'follow' }); });
  const GLYPH = d => (Math.abs(d[0]) < .2 ? (d[1] > 0 ? '↑' : '↓') : Math.abs(d[1]) < .2 ? (d[0] > 0 ? '→' : '←') : (d[1] > 0 ? (d[0] > 0 ? '↗' : '↖') : (d[0] > 0 ? '↘' : '↙')));
  const symParts = s => { const m = /^([^_]+)_\{?([^}]*)\}?$/.exec(s); return m ? [m[1], m[2]] : [s, '']; };

  /* ---------- Skizzen (SVG 300 × 190, y nach unten) ---------- */
  const BODY = { puck: [196, 104], auto: [150, 100], kette: [196, 116], rotor: [216, 100], kugel: [150, 98] };
  function sketch(s, chosen, { reveal = false } = {}) {
    const [bx, by] = BODY[s.id];
    let bg = '';
    if (s.id === 'puck') {
      bg = `<line x1="40" y1="14" x2="40" y2="176" class="st-ink2 dash"/>${txt(46, 26, 'Achse', 'svt tiny')}
        <rect x="24" y="120" width="252" height="10" rx="3" class="w8-floor"/>${txt(218, 150, 'Drehscheibe', 'svt tiny')}
        <line x1="40" y1="${by}" x2="${bx - 16}" y2="${by}" class="st-text" stroke-width="1.6"/>
        <ellipse cx="${bx}" cy="${by + 6}" rx="17" ry="9" class="fl-red st-text" stroke-width="1.6"/>
        ${spin(40, 150, 30, 200, 340, 'st-red thin', 7)}`;
    } else if (s.id === 'auto') {
      bg = `<line x1="10" y1="140" x2="290" y2="140" class="st-text"/>
        <rect x="${bx - 46}" y="${by - 30}" width="92" height="44" rx="10" class="fl-sheet st-text" stroke-width="2.4"/>
        <rect x="${bx - 32}" y="${by - 24}" width="64" height="16" rx="3" class="fl-water"/>
        <rect x="${bx - 42}" y="${by + 14}" width="16" height="26" rx="3" class="fl-ink"/><rect x="${bx + 26}" y="${by + 14}" width="16" height="26" rx="3" class="fl-ink"/>
        ${arrow(70, 28, 20, 28, 'st-ink2')}${txt(16, 20, 'Kurvenmitte', 'svt tiny')}`;
    } else if (s.id === 'kette') {
      const tx = bx - .6 * 120, ty = by - .8 * 120;
      bg = `<line x1="40" y1="12" x2="40" y2="176" class="st-text" stroke-width="5"/>${txt(46, 176, 'Achse', 'svt tiny')}
        <line x1="40" y1="${ty}" x2="${tx}" y2="${ty}" class="st-text" stroke-width="4"/>
        <line x1="${tx}" y1="${ty}" x2="${bx}" y2="${by - 8}" class="st-text" stroke-width="2"/>
        <rect x="${bx - 14}" y="${by - 8}" width="28" height="14" rx="3" class="w8-seat"/>
        ${spr('prof', bx - 10, by - 32, 1, '', W8.ZW_OVER)}`;
    } else if (s.id === 'rotor') {
      bg = `<line x1="40" y1="12" x2="40" y2="176" class="st-ink2 dash"/>${txt(46, 24, 'Achse', 'svt tiny')}
        <rect x="236" y="10" width="14" height="168" class="fl-pencil" opacity=".5"/>${txt(252, 24, 'Wand', 'svt tiny')}
        <line x1="44" y1="178" x2="232" y2="178" class="st-text dash"/>${txt(60, 172, 'Boden abgesenkt', 'svt tiny')}
        ${spr('prof', 196, by - 26, 2, '', W8.ZW_OVER)}`;
    } else {
      bg = `<circle cx="96" cy="98" r="84" class="w8-disc"/><circle cx="96" cy="98" r="3.5" class="fl-ink"/>
        ${spin(96, 98, 92, 120, 165, 'st-red')}
        <line x1="96" y1="98" x2="${bx - 9}" y2="${by}" class="st-ink2 dash"/>
        ${arrow(bx + 18, by - 40, bx + 56, by - 40, 'w8-st-acc')}${txt(bx + 14, by - 64, 'Bewegung (relativ', 'svt tiny w8-acc')}${txt(bx + 14, by - 50, 'zur Scheibe):', 'svt tiny w8-acc')}
        <circle cx="${bx}" cy="${by}" r="9" class="fl-red st-text" stroke-width="1.6"/>
        ${txt(12, 20, 'Draufsicht', 'svt tiny')}`;
    }
    // Pfeile: gleiche Richtung leicht versetzt
    const used = {};
    let fg = '';
    for (const f of s.forces) {
      if (!chosen.has(f.id)) continue;
      const key = f.dir.join(',');
      const k = used[key] = (used[key] || 0) + 1;
      const L = 58, dx = f.dir[0], dy = -f.dir[1], nx = -dy, ny = dx, off = (k - 1) * 11;
      const x1 = bx + nx * off, y1 = by + ny * off, x2 = x1 + dx * L, y2 = y1 + dy * L;
      const schein = reveal && f.kind === 'schein';
      fg += arrow(x1, y1, x2, y2, schein ? 'st-red dash' : 'st-ink');
      const [m, sub] = symParts(f.sym);
      fg += fsub(x2 + dx * 12 - 9 + nx * 2, y2 + dy * 12 + 5 + ny * 2, m, sub, schein ? 'svm red' : 'svm');
    }
    return wrap(bg + fg + `<circle cx="${bx}" cy="${by}" r="3" class="fl-ink"/>`, '0 0 300 190');
  }

  function render(root, ctx) {
    ctx.setHelp({ task: 'Kraftpfeile im passenden Bezugssystem einzeichnen: von außen (Inertialsystem) nur echte Kräfte, im mitrotierenden System zusätzlich die Scheinkräfte.', values: {} });

    function diagramCard(it, done, next) {
      const s = SC[it.s], f = it.f;
      const view = s.view === 'top' ? 'Draufsicht' : s.view === 'back' ? 'Ansicht von hinten' : 'Seitenansicht';
      const q = `**${s.title}** (${view}). ${s.text} Setze alle Kraftpfeile, die auf ${OBJ[s.id]} wirken – **${FRAME[f]}**.`;
      const card = qcard({ q, label: f === 'is' ? 'Kräfte von außen' : 'Kräfte mitrotierend', ctx: {
        task: `${s.title} (${view}): ${s.text} Welche Kräfte wirken auf ${OBJ[s.id]}, ${FRAME[f]} betrachtet? Gesucht sind alle Kraftpfeile, die man in die Skizze einzeichnet.`,
        options: s.forces.map(x => `${x.name} ${GLYPH(x.dir)}`), optLabel: 'Kräfte zur Auswahl', lab: false } });
      const chosen = new Set();
      const svgBox = h('div', { class: 'w8-sketch' });
      const pal = h('div', { class: 'w8-palette', role: 'group', 'aria-label': 'Kraft-Kasten' });
      const fb = h('div', { class: 'stack-s' });
      const check = h('button', { class: 'btn primary', type: 'button' }, 'Kräfte prüfen');
      let locked = false;
      const redraw = (reveal = false) => { svgBox.innerHTML = sketch(s, chosen, { reveal }); };
      const order = shuffle(s.forces.map((_, i) => i));
      const chips = order.map(i => {
        const x = s.forces[i];
        const b = h('button', { class: 'chip w8-force', type: 'button', 'aria-pressed': 'false' },
          h('span', { class: 'w8-glyph', 'aria-hidden': 'true' }, GLYPH(x.dir)), h('span', {}, x.name));
        b.addEventListener('click', () => {
          if (locked) return;
          if (chosen.has(x.id)) chosen.delete(x.id); else chosen.add(x.id);
          b.setAttribute('aria-pressed', String(chosen.has(x.id)));
          redraw(); Sound.play(x.kind === 'schein' ? 'w8Schein' : 'w8Real');
        });
        b.dataset.id = x.id;
        return b;
      });
      pal.append(...chips);
      card.add(h('div', { class: 'w8-cq' }, h('div', { class: 'w8-draw' }, svgBox, h('div', { class: 'stack-s' }, h('span', { class: 'pixel w8-cap' }, 'Kraft-Kasten (antippen = Pfeil setzen oder entfernen)'), pal))),
        h('div', { class: 'row' }, check), fb);
      const names = () => (chosen.size ? s.forces.filter(x => chosen.has(x.id)).map(x => `${x.name} ${GLYPH(x.dir)}`).join(', ') : 'keine Kraft eingezeichnet');
      const lock = () => { locked = true; check.disabled = true; chips.forEach(b => { b.disabled = true; }); };
      const okReason = () => (f === 'rot' && s.forces.some(x => x.kind === 'schein') ? 'Die roten, gestrichelten Pfeile sind **Scheinkräfte**: Es gibt sie nur im mitrotierenden System.' : '');
      if (done) {
        KKRot.forcesNeeded(s, f).forEach(id => chosen.add(id));
        chips.forEach(b => b.setAttribute('aria-pressed', String(chosen.has(b.dataset.id))));
        redraw(true); lock();
        fb.append(feedback(true, { title: 'Schon gelöst.', body: OK[s.id][f], reason: okReason() }));
        askCtx(card, { solved: true, tries: [{ t: names(), ok: true }], feedback: plain(OK[s.id][f]) }, false);
        return card;
      }
      redraw();
      check.addEventListener('click', () => {
        if (locked) return;
        fb.innerHTML = '';
        const res = KKRot.checkForces(s, f, [...chosen]);
        if (res.ok) {
          lock(); redraw(true);
          askTry(card, names(), true, { solved: true, feedback: plain(OK[s.id][f]) });
          fb.append(feedback(true, { title: 'Richtig gezeichnet!', body: OK[s.id][f], reason: okReason() }));
          stamp(card, true);
          next();
          return;
        }
        const lines = [...res.missing.map(x => `**Fehlt: ${x.name}.** ${KKRot.forceWhy(x, f, true)}`), ...res.extra.map(x => `**Zu viel: ${x.name}.** ${KKRot.forceWhy(x, f, false)}`)];
        askTry(card, names(), false, { feedback: plain(lines.join(' ')) });
        fb.append(feedback(false, {
          title: res.missing.length && res.extra.length ? 'Da fehlt etwas, und etwas ist zu viel.' : res.missing.length ? `Da fehlt noch ${res.missing.length === 1 ? 'eine Kraft' : res.missing.length + ' Kräfte'}.` : `${res.extra.length === 1 ? 'Ein Pfeil gehört' : res.extra.length + ' Pfeile gehören'} hier nicht hin.`,
          reason: lines.join('<br>'),
          hint: f === 'is' ? 'Von außen: nur Kräfte, die ein anderer Körper ausübt.' : 'Mitrotierend: alle echten Kräfte und dazu die Scheinkräfte.'
        }));
        stamp(card, false);
      });
      return card;
    }
    function followCard(it, done, next) {
      const Q = SC[it.s].follow;
      const card = Q.kind === 'num'
        ? numq({ q: Q.q, label: 'Nachgefragt', unit: Q.unit, answer: Q.answer, checks: Q.checks, hint: Q.hint, solution: Q.solution, done, onDone: (first, m, shown) => next(shown) })
        : mcq({ q: Q.q, label: 'Nachgefragt', opts: Q.opts, hint: Q.hint, done, onDone: () => next() });
      return W8.own(card);
    }
    const F = W8.flow({
      ctx, mode: 'kraefte', total: ITEMS.length, label: 'Aufgabe', stars: [1, 4],
      make: (j, done, next) => (ITEMS[j].f === 'follow' ? followCard(ITEMS[j], done, next) : diagramCard(ITEMS[j], done, next)),
      msg: m => `Kräfte-Zeichner geschafft! ${m ? `${m} Fehlversuch${m === 1 ? '' : 'e'}.` : 'Alles auf Anhieb richtig.'} Echte Kräfte und Scheinkräfte kannst du jetzt auseinanderhalten.`
    });
    root.append(
      W8.say(W8.EIN, '**Von außen** (Inertialsystem) zeichnest du nur **echte** Kräfte – jede hat einen Verursacher (Erde, Faden, Straße, Wand, Kette). Ihre Resultierende zur Mitte heißt **Zentripetalkraft**. **Mitrotierend** kommen **Scheinkräfte** dazu: Zentrifugalkraft, und für bewegte Körper die Corioliskraft.'),
      F.tally, F.el,
      why('**Zentripetalkraft ist keine eigene Kraft.** Sie ist der Name für die resultierende Kraft zur Mitte – geliefert von Faden, Reibung, Normalkraft, Kette oder Gravitation. Wer sie zusätzlich einzeichnet, zählt eine Kraft doppelt.<br>**Scheinkräfte** gibt es nur im mitrotierenden System. Sie haben keinen Verursacher und darum keine Gegenkraft (Newton 3).', 'Warum? (Kräfte)'));
  }
  render.data = { ITEMS };
  registerMode('w8', 'kraefte', render);

  /* Wiederholungs-Pool (Welt 10): die Nachfragen zu den Szenen (eigenständig). Die Kraftpfeil-Karten
     brauchen Skizze und Kraft-Kasten und bleiben im Modus. */
  const FOLLOW = SC.map(s => s.follow).filter(Boolean);
  if (typeof registerReview === 'function') registerReview('w8', {
    mcq: FOLLOW.filter(f => f.kind === 'mcq'),
    num: FOLLOW.filter(f => f.kind === 'num')
  });
})();
