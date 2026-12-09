'use strict';
/* =====================================================================
   Welt 10 · Generalprobe (ca. 20 min): kompakte Schularbeit über alle ausgewählten Welten
   Teil A 8 Multiple Choice (je 1 P), Teil B 3 Rechnungen (je 2 P), Teil C 1 Herleitung aus Welt 1 oder 2
   (6 P), Teil D 2 Erklär-Fragen (je 3 P) = 26 P. Bestehender Notenschlüssel, Prüfungsruhe, beliebig oft.
   Gezogen wird so, dass jede ausgewählte Welt mindestens einmal drankommt (C und D zuerst, dann B und A
   für die noch fehlenden Welten). Zwischenstand wie in jeder Schularbeit in parts (wird nur nebenbei
   hochgeladen), die gezogenen Zufallszahlen stehen mit drin.
   Ergebnis: Schwachstellen-Karte, je Welt eine Ampel nach dem Anteil der Punkte
   (grün ab 85 %, gelb ab 50 %, rot darunter, grau = nicht dabei) und „Hier üben“ zum Modus der schwächsten Aufgabe.
   Sterne nach Note: Sehr gut 3, Gut 2, Befriedigend und Genügend 1, Nicht genügend: nochmal (zählt nicht).
   ===================================================================== */
(() => {
  const GRADES = [[87.5, 'Sehr gut (1)'], [75, 'Gut (2)'], [62.5, 'Befriedigend (3)'], [50, 'Genügend (4)'], [0, 'Nicht genügend (5)']];
  const PART = { a: ['mcq', 8, 1, 'Teil A · Multiple Choice'], b: ['num', 3, 2, 'Teil B · Rechnen'], c: ['order', 1, 6, 'Teil C · Herleitung'], d: ['explain', 2, 3, 'Teil D · Erklären'] };
  const TOTAL = Object.values(PART).reduce((a, p) => a + p[1] * p[2], 0); // 26
  const KEY = 'w10/boss';
  const derivPts = m => (m === 0 ? 6 : m === 1 ? 4 : m === 2 ? 2 : 1);
  const LAMP = { g: 'grün', y: 'gelb', r: 'rot', n: 'nicht dabei' };
  const lampOf = (got, max) => (!max ? 'n' : got / max >= .85 ? 'g' : got / max >= .5 ? 'y' : 'r');

  /** Neue Generalprobe ziehen: C und D zuerst, dann B und A für die Welten, die noch fehlen */
  function draw(sel = null) {
    const ws = sel || Review.selected();
    const o = sel ? { worlds: ws, recent: new Set() } : {};
    const dw = ['w1', 'w2'].filter(w => ws.includes(w));
    const c = W10.pick('boss', 'order', 1, Object.assign({}, o, { worlds: dw.length ? dw : ['w1', 'w2'], filter: e => !!e.item.derivation }));
    const d = W10.pick('boss', 'explain', 2, Object.assign({ maxPerWorld: 1 }, o));
    const seen = new Set([...c, ...d].map(e => e.w));
    const b = W10.pick('boss', 'num', 3, Object.assign({ maxPerWorld: 1, cover: ws.filter(w => !seen.has(w)), boost: e => (typeof e.item.gen === 'function' ? 3 : 1) }, o));
    b.forEach(e => seen.add(e.w));
    const a = W10.pick('boss', 'mcq', 8, Object.assign({ cover: ws.filter(w => !seen.has(w)) }, o));
    return { a, b, c, d };
  }
  const plan2keys = p => ({
    a: p.a.map(e => e.key), c: p.c.map(e => e.key), d: p.d.map(e => e.key),
    b: p.b.map(e => ({ key: e.key, d: typeof e.item.gen === 'function' ? W10.dataOf(e) : null }))
  });

  registerMode('w10', 'boss', (root, ctx) => {
    root.classList.add('w10-root', 'w10-exam');
    let sv = Store.data.parts[KEY] || {};
    const m = W10.byKey();
    const back = k => m.get(k);
    let plan = null, gen = {};
    if (sv.plan && sv.scope === Review.scope()) {
      const p = sv.plan, b = (p.b || []).map(x => x && back(x.key));
      const all = [...(p.a || []).map(back), ...b, ...(p.c || []).map(back), ...(p.d || []).map(back)];
      if (all.length && all.every(Boolean)) { plan = { a: p.a.map(back), b, c: p.c.map(back), d: p.d.map(back) }; (p.b || []).forEach((x, i) => { if (x.d) gen[i] = x.d; }); }
    }
    if (!plan) {
      const p = draw();
      const k = plan2keys(p);
      plan = p; gen = {}; k.b.forEach((x, i) => { if (x.d) gen[i] = x.d; });
      sv = { plan: k, scope: Review.scope() };
    }
    const keys = { a: plan.a.map(e => e.key), b: plan.b.map((e, i) => ({ key: e.key, d: gen[i] || null })), c: plan.c.map(e => e.key), d: plan.d.map(e => e.key) };
    const pts = {};
    const saved = sv.pts || {};
    const ek = Object.assign({}, sv.ek || {});
    const miss = Object.assign({}, sv.miss || {});
    const missOf = key => miss[key] || 0;
    const addMiss = key => n => { miss[key] = missOf(key) + n; persist(); };
    let ready = false, submitted = false;
    const TASKS = [];
    const count = plan.a.length + plan.b.length + plan.c.length + plan.d.length;
    const total = plan.a.length * 1 + plan.b.length * 2 + plan.c.length * 6 + plan.d.length * 3;
    const worldsIn = [...new Set([...plan.a, ...plan.b, ...plan.c, ...plan.d].map(e => e.w))];
    ctx.setHelp({ task: `Generalprobe (Wiederholung von Welt 1 bis 9) mit Aufgaben aus ${worldsIn.map(W10.worldName).join(', ')}: Multiple Choice, Rechnen mit Einheiten, eine Herleitung ordnen, Erklär-Fragen.` });

    root.append(W10.scopeBar(() => { Progress.clearPart('w10', 'boss'); Router.render(); }));
    if (!count) { root.append(h('div', { class: 'sheet stack center' }, h('p', {}, 'Für diese Auswahl gibt es noch keine Aufgaben.'))); return; }

    const st = qSteps({ label: 'Aufgabe', total: count, onShow: () => { if (ready) persist(); update(); } });
    const paper = h('div', { class: 'test-paper sheet' },
      h('div', { class: 'test-head' },
        h('div', { class: 'pixel red' }, 'Generalprobe · Physik'),
        h('h2', {}, 'Alles aus Welt 1 bis 9'),
        h('div', { class: 'test-meta' }, h('span', {}, 'Name: ', h('span', { class: 'hand-line' }, 'ich')), h('span', {}, 'Punkte: ', h('b', { class: 'pts-total' }, '0'), ' / ' + total))),
      h('p', { class: 'muted', html: rich('Eine Aufgabe pro Seite, blättern mit „Zurück“ und „Weiter“. Falsche Antworten werden erklärt, du darfst nochmal: Beim 1. Versuch gibt es volle Punkte, danach weniger. Das Formelheft ist erlaubt. Am Ende abgeben.') }),
      st.el);
    const submit = h('button', { class: 'btn primary block', type: 'button', disabled: true }, 'Generalprobe abgeben');
    const status = h('p', { class: 'muted center' });
    const toOpen = h('button', { class: 'btn small', type: 'button', hidden: true }, 'Zur nächsten offenen Aufgabe');
    const result = h('div');

    function persist() {
      if (submitted) return;
      Store.data.parts[KEY] = { plan: keys, scope: sv.scope || Review.scope(), pts: Object.assign({}, pts), ek: Object.assign({}, ek), miss: Object.assign({}, miss), at: Math.max(0, st.index) };
      Store.save();
    }
    function update() {
      const got = Object.values(pts).reduce((a, b) => a + (b || 0), 0);
      $('.pts-total', paper).textContent = fmt(got, 2);
      const open = TASKS.filter(t => pts[t.key] === undefined);
      submit.disabled = open.length > 0 || submitted;
      status.textContent = open.length
        ? `Noch ${open.length} Aufgabe${open.length === 1 ? '' : 'n'} offen${open.length <= 6 ? ': ' + open.map(t => t.n).join(', ') : ''}.`
        : 'Alles bearbeitet. Du kannst abgeben.';
      toOpen.hidden = submitted || !open.length || (open.length === 1 && open[0].n - 1 === st.index);
    }
    toOpen.addEventListener('click', () => {
      for (let k = 1; k <= TASKS.length; k++) { const j = (st.index + k) % TASKS.length; if (pts[TASKS[j].key] === undefined) { Sound.play('click'); st.show(j); return; } }
    });
    function task(key, points, partLabel, e, make) {
      const badge = h('span', { class: 'pbox' }, `__ / ${fmt(points)} P`);
      const T = { key, points, n: TASKS.length + 1, e };
      const card = make(T);
      const wrap = h('section', { class: 'task' }, h('div', { class: 'task-h' }, h('span', { class: 'tlabel' }, `${partLabel} · ${W10.worldName(e.w)}`), badge), card);
      T.wrap = wrap;
      TASKS.push(T);
      T.setPts = (p, fresh = true) => {
        pts[key] = p;
        badge.textContent = `${fmt(p, 2)} / ${fmt(points)} P`;
        badge.classList.remove('full', 'part', 'zero');
        badge.classList.add(p >= points ? 'full' : p > 0 ? 'part' : 'zero');
        if (fresh) { persist(); st.refresh(); Fx.pulse(badge, 'fx-snap', 240); }
        update();
      };
      st.add(wrap);
      if (saved[key] !== undefined) T.setPts(saved[key], false);
      return T;
    }
    const was = key => saved[key] !== undefined;
    // Quelle steht im Aufgabenkopf; die Karte selbst trägt keine eigene Überschrift
    plan.a.forEach((e, i) => {
      const key = 'a' + i;
      task(key, 1, PART.a[3], e, T => {
        const c = W10.card(e, null, { label: '', done: was(key), onDone: () => T.setPts(missOf(key) === 0 ? 1 : missOf(key) === 1 ? .5 : 0) });
        if (!was(key)) liveMiss(c, addMiss(key));
        return c;
      });
    });
    plan.b.forEach((e, i) => {
      const key = 'b' + i;
      task(key, 2, PART.b[3], e, T => {
        const c = W10.card(e, gen[i] || null, { label: '', done: was(key) ? (saved[key] === 0 ? 'shown' : true) : false,
          onDone: (first, mis, revealed) => T.setPts(revealed ? 0 : missOf(key) === 0 ? 2 : missOf(key) === 1 ? 1 : .5) });
        if (!was(key)) liveMiss(c, addMiss(key));
        return c;
      });
    });
    plan.c.forEach((e, i) => {
      const key = 'c' + i;
      task(key, 6, PART.c[3], e, T => W10.card(e, null, { label: '', done: was(key),
        extra: { okTitle: 'Herleitung vollständig!', okText: () => `Richtig geordnet. ${derivPts(missOf(key))} von 6 Punkten.` },
        onMiss: () => addMiss(key)(1),
        onSolved: () => T.setPts(derivPts(missOf(key))) }));
    });
    plan.d.forEach((e, i) => {
      const key = 'd' + i;
      task(key, 3, PART.d[3], e, T => W10.card(e, null, { label: '', draftId: `w10-boss-${e.w}-${e.item.id || i}`,
        score: (k, n) => Math.round(k / n * 3 * 10) / 10,
        done: was(key) ? { checked: ek[key] } : null,
        onRated: (p, sel) => { ek[key] = sel; T.setPts(p); } }));
    });
    if (Number.isInteger(sv.at)) st.show(clamp(sv.at, 0, TASKS.length - 1), false);
    else { const firstOpen = TASKS.findIndex(t => pts[t.key] === undefined); st.show(firstOpen >= 0 ? firstOpen : 0, false); }
    ready = true;
    persist();

    /** Schwachstellen-Karte: je Welt Ampel und „Hier üben“ zum Quellmodus der schwächsten Aufgabe */
    function weakMap() {
      const per = {};
      for (const T of TASKS) {
        const p = per[T.e.w] || (per[T.e.w] = { got: 0, max: 0, worst: null, wr: 2 });
        const r = (pts[T.key] || 0) / T.points;
        p.got += pts[T.key] || 0; p.max += T.points;
        if (r < p.wr) { p.wr = r; p.worst = T.e; }
      }
      const cells = contentWorlds().map(w => {
        const p = per[w], lamp = p ? lampOf(p.got, p.max) : 'n';
        const wi = WORLD_INDEX.find(x => x.id === w);
        const mo = p && p.worst ? W10.modeOf(p.worst.w, p.worst.m) : null;
        return { w, lamp, el: h('li', { class: 'w10-cell lamp-' + lamp },
          h('span', { class: 'w10-lamp', role: 'img', 'aria-label': 'Ampel ' + LAMP[lamp] }),
          h('span', { class: 'w10-cell-t' }, h('b', {}, W10.worldName(w)), h('span', { class: 'muted' }, wi ? wi.title : '')),
          p ? h('span', { class: 'w10-cell-p' }, `${fmt(p.got, 2)} / ${fmt(p.max)} P`) : h('span', { class: 'w10-cell-p muted' }, 'nicht dabei'),
          (lamp === 'y' || lamp === 'r') && mo ? h('button', { class: 'btn small', type: 'button', onclick: () => Router.go(p.worst.w + '-' + p.worst.m), 'aria-label': `Hier üben: ${W10.worldName(w)}, ${mo.title}` }, 'Hier üben') : null) };
      });
      return { cells, green: cells.every(c => c.lamp === 'g') };
    }

    submit.addEventListener('click', () => {
      if (submitted) return;
      const got = Math.round(Object.values(pts).reduce((a, b) => a + b, 0) * 100) / 100;
      const pct = bossPct(got, total);
      const grade = GRADES.find(g => pct >= g[0])[1];
      const gn = +(/\((\d)\)/.exec(grade) || [])[1];
      const stars = gn === 1 ? 3 : gn === 2 ? 2 : gn <= 4 ? 1 : 0;
      const map = weakMap();
      const list = TASKS.map(T => T.e), res = TASKS.map(T => (pts[T.key] || 0) >= T.points);
      W10.record('boss', list, res);
      result.innerHTML = '';
      result.append(h('div', { class: 'sheet stack grade-card', style: { position: 'relative' } },
        h('h2', {}, 'Ergebnis'),
        h('div', { class: 'big-num' }, `${fmt(got, 2)} / ${total} Punkte · ${bossPctText(pct)} %`),
        h('div', { class: 'grade pixel' }, grade),
        h('p', { class: 'muted' }, 'Notenschlüssel nur als Beispiel (87,5 / 75 / 62,5 / 50 %). Deine Lehrkraft legt ihren eigenen fest.'),
        h('h3', { class: 'pixel' }, 'Deine Schwachstellen-Karte'),
        h('p', { class: 'muted' }, 'Grün ab 85 % der Punkte einer Welt, gelb ab 50 %, rot darunter. „Hier üben“ führt zum Modus der schwächsten Aufgabe.'),
        h('ol', { class: 'w10-map' }, ...map.cells.map(c => c.el)),
        map.green ? h('p', { class: 'w10-green pixel' }, 'Alles grün!') : null,
        h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { Sound.play('click'); Router.render(); } }, 'Neue Generalprobe schreiben'))));
      const stp = h('div', { class: 'stamp stay' + (pct >= 50 ? '' : ' no') }, h('span', { class: 'stamp-ink' }, pct >= 50 ? grade.split(' (')[0].toUpperCase() : 'NOCHMAL!'));
      $('.grade-card', result).append(stp);
      submitted = true;
      submit.disabled = true;
      toOpen.hidden = true;
      Progress.clearPart('w10', 'boss');
      if (typeof Erfolge !== 'undefined') {
        if (gn === 1) Erfolge.unlock('generalprobeSehrGut');
        if (map.green) Erfolge.unlock('allesGruen');
      }
      const msg = `Generalprobe abgegeben: ${fmt(got, 2)} von ${total} Punkten (${grade}).`;
      W10.finish(ctx, stars, stars ? msg : msg + ' Schau dir die Schwachstellen-Karte an und übe dort, wo es rot ist.');
      result.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
    });

    root.append(paper, status, h('div', { class: 'row', style: { justifyContent: 'center' } }, toOpen), submit, result);
    update();
  });
  (globalThis.W10Q = globalThis.W10Q || {}).boss = { GRADES, PART, TOTAL, draw, lampOf };
})();
