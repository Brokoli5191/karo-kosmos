'use strict';
/* =====================================================================
   Welt 10: Generalprobe – Wiederholung von Welt 1 bis 9
   Kein neuer Stoff: Jede Aufgabe kommt aus dem Pool, den ihre Welt per registerReview meldet (review.js).
   Diese Datei meldet die Welt an und stellt das Gemeinsame der Modi bereit (W10):
   - Auswahl „Meine Welten“ / „Alle Welten“ (gerätelokal, settings.reviewScope)
   - Karten aus Pool-Einträgen: Fehlerheft und Frag Claude zählen zur Quellwelt und zum Quellmodus
   - Runden mit Verlauf (keine Wiederholung aus den letzten zwei Runden), Zwischenstand nur auf dem Gerät
   - Ergebnis: Sterne nach Trefferquote, darunter „Noch nicht geschafft“ (zählt nicht als geschafft)
   Hochgeladen wird nur über die wichtigen Ereignisse (Modus geschafft, Sterne, Erfolg): Runden, Memory-Züge
   und Zwischenstände schreiben nichts, was sofort hochgeladen wird.
   ===================================================================== */
registerWorld({
  id: 'w10',
  intro: 'Willkommen im Prüfungsraum! Hier gibt es **keinen neuen Stoff**. Ich mische, was du in Welt 1 bis 9 schon gelernt hast, und zeige dir, wo noch Lücken sind. Welten mit offenen Fehlern im Fehlerheft und lange nicht geübte kommen öfter dran. Nur fünf Minuten Zeit? Dann nimm die **Blitzrunde**. Die **Generalprobe** ist eine kompakte Schularbeit über alles.',
  modes: [
    { id: 'blitz', title: 'Blitzrunde', icon: 'w10Blitz', stars: true, mins: 5,
      desc: '10 gemischte Fragen aus deinen Welten. Ein Versuch pro Frage, gleich danach die Erklärung, dann weiter.' },
    { id: 'memory', title: 'Formel-Memory', icon: 'w10Memory', stars: true, mins: 3,
      desc: '8 Formeln und ihre Bedeutung: Bedeutung aufdecken, passende Formel antippen. Zeit und Züge zählen mit.' },
    { id: 'stimmts', title: 'Stimmt’s?', icon: 'w10Stimmts', stars: true, mins: 3,
      desc: '12 Aussagen aus Merksätzen und Fehlerjagden. Stimmt oder stimmt nicht? Danach ein Satz Begründung.' },
    { id: 'rechenmix', title: 'Rechen-Mix', icon: 'w10Rechen', stars: true, mins: 7,
      desc: '5 Rechnungen aus möglichst verschiedenen Welten, meist mit neuen Zahlen, mit Lösungsweg wie gewohnt.' },
    { id: 'boss', title: 'Generalprobe', icon: 'iBoss', stars: true, mins: 20, vs: 'GENERALPROBE', doneTitle: 'Generalprobe geschafft!',
      desc: 'Kompakte Schularbeit über alle Welten: 8 Multiple Choice, 3 Rechnungen, 1 Herleitung, 2 Erklär-Fragen. Danach deine Schwachstellen-Karte.' },
    { id: 'spick', title: 'Alle Spickzettel', icon: 'w10Spick', stars: false,
      desc: 'Die Spickzettel von Welt 1 bis 9 auf einen Blick, mit Link zu jedem Zettel.' },
    { id: 'zettel', title: 'Zusammenfassung', icon: 'w10Zettel', stars: false, music: 'calm',
      desc: 'Alles auf einem Zettel: die 12 Sätze, Kernpunkte je Welt, Warum-Fragen, Herleitungen, Fallen. Als Karteikarten üben oder drucken.' }
  ],
  formulas: []
});

const W10 = (() => {
  const RUN = 'kk.review.run';     // laufende Runden (nur Gerät): { mode: { t, scope, slots, res, at } }
  const RUN_MAX = 6 * 3600e3;      // ältere Runden verfallen
  const num = w => (WORLDS[w] ? WORLDS[w].num : +String(w).slice(1));
  const worldName = w => 'Welt ' + num(w);
  const modeOf = (w, m) => (WORLDS[w] && WORLDS[w].modes.find(x => x.id === m)) || null;
  const from = e => `${worldName(e.w)} · ${(modeOf(e.w, e.m) || {}).title || e.m}`;

  /* ---------- Auswahl der Welten ---------- */
  function scopeBar(onChange) {
    const all = Review.worlds(), mine = Review.selected('mine');
    const mineReal = mine.length < all.length || all.every(w => (WORLDS[w].modes || []).some(m => Progress.isDone(w, m.id)));
    const g = h('div', { class: 'seg', role: 'group', 'aria-label': 'Welten für die Runde' });
    const items = [['mine', mineReal ? `Meine Welten (${mine.length})` : 'Meine Welten'], ['all', `Alle Welten (${all.length})`]];
    items.forEach(([k, l]) => {
      const c = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(Review.scope() === k) }, l);
      c.addEventListener('click', () => {
        if (Review.scope() === k) { c.classList.remove('kk-pop'); void c.offsetWidth; c.classList.add('kk-pop'); return; } // schon gewählt: kurz bestätigen
        Sound.play('click');
        Review.setScope(k);
        if (onChange) onChange(k);
      });
      g.append(c);
    });
    const note = !mineReal && Review.scope() === 'mine'
      ? h('span', { class: 'muted small' }, 'Noch keine Welt mit geschafftem Modus: Es kommen alle Welten dran.')
      : h('span', { class: 'muted small' }, Review.selected().map(num).join(', ').replace(/^/, 'Welt '));
    return h('div', { class: 'w10-scope row' }, g, note);
  }

  /* ---------- Karten ---------- */
  /** Aussage → Daten einer MC-Frage mit zwei Knöpfen (Begründung nur an der richtigen Antwort, sie erscheint immer) */
  function stmtData(s) {
    // Die Welten schreiben „Stimmt: …“ bzw. „Stimmt nicht: …“ vor die Begründung; der Knopf sagt das schon
    const why = String(s.why || '').replace(/^\s*(?:die aussage\s+)?stimmt(?: nicht)?\s*[:.,]\s*/i, '').replace(/^./, c => c.toUpperCase());
    return {
      q: s.t, mix: false, grid: true, task: 'Stimmt diese Aussage? ' + s.t,
      opts: [{ t: 'Stimmt.', ok: !!s.ok, why: s.ok ? why : '' }, { t: 'Stimmt nicht.', ok: !s.ok, why: s.ok ? '' : why }]
    };
  }
  /** Kartendaten eines Eintrags; Zufallsaufgaben werden hier gezogen (gen) */
  function dataOf(e) {
    if (e.k === 'num' && typeof e.item.gen === 'function') return KKReview.data(e.item.gen());
    if (e.k === 'statements') return stmtData(e.item);
    return KKReview.data(e.item);
  }
  /**
   * Karte aus einem Pool-Eintrag. d = feste Daten (gezogene Zufallsaufgabe), sonst neu aus dem Eintrag.
   * o: { once, done, onDone, onSolved, onMiss, onRated, score, draftId, label }
   */
  function card(e, d, o = {}) {
    d = Object.assign({}, d || dataOf(e), o.extra || {});
    if (e.k === 'order' && d.ok && !d.okText) d.okText = d.ok; // Herleitungen tragen ihren Abschlusstext als ok
    d.label = o.label != null ? o.label : from(e);
    let c = null;
    if (e.k === 'mcq' || e.k === 'statements') c = mcq(Object.assign(d, { once: !!o.once, done: !!o.done, onDone: o.onDone || null }));
    else if (e.k === 'num') c = numq(Object.assign(d, { once: !!o.once, done: o.done || false, countReveal: false, onDone: o.onDone || null }));
    else if (e.k === 'order') c = orderq(Object.assign(d, { done: !!o.done, onSolved: o.onSolved || null, onMiss: o.onMiss || null }));
    else if (e.k === 'gap') c = gapq(Object.assign(d, { done: !!o.done, onSolved: o.onSolved || null, onMiss: o.onMiss || null }));
    else if (e.k === 'explain') c = explainq(Object.assign(d, { id: o.draftId || ('w10-' + e.key), score: o.score, done: o.done || null, onRated: o.onRated || null }));
    if (!c) return null;
    c._feW = e.w; c._feM = e.m;                 // Fehlerheft: gleiche Kennung wie im Quellmodus
    askCtx(c, { world: e.w, lab: false }, false); // Frag Claude: Thema der Quellwelt
    return c;
  }

  /* ---------- Runden ---------- */
  const byKey = () => {
    const m = new Map();
    for (const w of Object.keys(Review.POOLS)) for (const k of KKReview.KINDS) for (const e of Review.POOLS[w][k]) m.set(e.key, e);
    return m;
  };
  /**
   * Runde ziehen: kinds = Arten, n = Länge, opts: { worlds, filter, boost(e), maxPerWorld, cover, recentOf }
   * Adaptiv: Welt-Gewicht (Fehlerheft, Sterne, lange nicht geübt, schwache Ergebnisse), Aufgaben-Gewicht (Fehlerheft, nie/lange nicht gesehen).
   */
  function pick(mode, kinds, n, opts = {}) {
    const worlds = opts.worlds || Review.selected();
    const filter = opts.filter || (() => true);
    const entries = [].concat(kinds).flatMap(k => Review.entries(k, worlds)).filter(filter);
    const have = worlds.filter(w => entries.some(e => e.w === w));
    const ww = {}, wi = Review.weighter();
    return KKReview.pickRound({
      entries, n, worlds: have,
      recent: opts.recent || Review.recent(opts.recentOf || mode),
      cover: opts.cover ? opts.cover.filter(w => have.includes(w)) : null,
      maxPerWorld: opts.maxPerWorld || Infinity,
      weightWorld: w => (ww[w] != null ? ww[w] : (ww[w] = Review.weightWorld(w))),
      weightItem: e => wi(e) * (opts.boost ? opts.boost(e) : 1)
    });
  }

  function runs() { try { const v = JSON.parse(localStorage.getItem(RUN) || '{}'); return v && typeof v === 'object' ? v : {}; } catch (e) { return {}; } }
  function runGet(mode) { const r = runs()[mode]; return r && Date.now() - (+r.t || 0) < RUN_MAX && Array.isArray(r.slots) ? r : null; }
  function runSet(mode, r) {
    const v = runs();
    if (r) v[mode] = r; else delete v[mode];
    try { localStorage.setItem(RUN, JSON.stringify(v)); } catch (e) { /* privat: Runde lebt nur bis zum Neuladen */ }
  }
  /** Gespeicherte Runde wieder zu Einträgen machen (fehlt einer, gilt die Runde als verfallen) */
  function restore(r) {
    const m = byKey();
    const out = r.slots.map(s => m.get(s.key));
    return out.every(Boolean) ? out : null;
  }
  /** Ergebnis je Welt merken (Gewichte) und den Verlauf schreiben */
  function record(mode, list, res) {
    Review.remember(mode, list.map(e => e.key));
    const per = {};
    list.forEach((e, i) => { const p = per[e.w] || (per[e.w] = [0, 0]); p[1]++; if (res[i]) p[0]++; });
    for (const [w, [r, t]] of Object.entries(per)) Review.score(w, r, t);
  }

  /* ---------- Prof als Prüfer ---------- */
  function examiner(text) {
    const box = profSays(text, { scale: 3 });
    box.classList.add('w10-prof');
    return box;
  }
  function react(box, good) {
    const fig = box && box.querySelector('.prof-fig');
    if (!fig || !Fx.on() || typeof Anim === 'undefined') return;
    const id = good ? 'prof.cheer' : 'prof.sad';
    if (Anim.has(id)) Anim.play(fig, id);
  }

  /** Knöpfe zu den Quellmodi falscher Antworten (je Modus einmal, höchstens 6) */
  function weakButtons(list, res) {
    const seen = new Map();
    list.forEach((e, i) => { if (!res[i]) { const k = e.w + '-' + e.m; if (!seen.has(k) && modeOf(e.w, e.m)) seen.set(k, e); } });
    if (!seen.size) return null;
    return h('div', { class: 'stack-s' }, h('span', { class: 'pixel' }, 'Zum Nachüben:'),
      h('div', { class: 'row' }, ...[...seen.values()].slice(0, 6).map(e =>
        h('button', { class: 'btn small', type: 'button', onclick: () => Router.go(e.w + '-' + e.m) }, `${worldName(e.w)}: ${modeOf(e.w, e.m).title}`))));
  }

  /**
   * Fragerunde mit einer Frage pro Seite (Blitzrunde, Stimmt’s?, Rechen-Mix).
   * cfg: { mode, kinds, n, label, once, intro, pickOpts, accept(list) → bool, stars(right, n), msg(right, n), erfolg(right, n) }
   */
  function quiz(root, ctx, cfg) {
    root.classList.add('w10-root');
    const total = () => cfg.n;
    let run = runGet(cfg.mode);
    let list = run && run.scope === Review.scope() ? restore(run) : null;
    if (!list) {
      let tries = 0;
      do { list = pick(cfg.mode, cfg.kinds, cfg.n, cfg.pickOpts ? cfg.pickOpts() : {}); } while (cfg.accept && !cfg.accept(list) && ++tries < 12);
      run = { t: Date.now(), scope: Review.scope(), slots: list.map(e => ({ key: e.key, d: e.k === 'num' && typeof e.item.gen === 'function' ? dataOf(e) : null })), res: [], at: 0 };
      runSet(cfg.mode, run);
    }
    const prof = examiner(cfg.intro);
    root.append(scopeBar(() => { runSet(cfg.mode, null); Router.render(); }), prof);
    if (!list.length) {
      root.append(h('div', { class: 'sheet stack center' }, h('p', {}, 'Für diese Auswahl gibt es noch keine Aufgaben.')));
      return;
    }
    ctx.setHelp({ task: `${ctx.mode.title} in Welt 10 (Wiederholung): ${list.length} Aufgaben aus ${[...new Set(list.map(e => worldName(e.w)))].join(', ')}.` });
    const res = run.res.slice();
    const result = h('div');
    const save = at => { run.res = res; if (at != null) run.at = at; runSet(cfg.mode, run); };
    const st = qSteps({ label: cfg.label, total: list.length, onShow: i => save(i) });
    let finished = false;
    const make = i => {
      const e = list[i], slot = run.slots[i];
      const answered = res[i] !== undefined && res[i] !== null;
      const done = (right, mistakes, revealed) => {
        if (res[i] !== undefined && res[i] !== null) return;
        res[i] = !!right && !revealed;
        save();
        if (i + 1 < list.length) st.add(make(i + 1)); else end(true);
        st.refresh();
      };
      return card(e, slot.d, { once: cfg.once, done: answered, onDone: (first, mis, rev) => done(cfg.once ? first : first && !mis, mis, rev) });
    };
    let shown = 0;
    while (shown < list.length) { st.add(make(shown)); if (res[shown] === undefined || res[shown] === null) break; shown++; }
    st.show(clamp(+run.at || 0, 0, st.count - 1), false);
    root.append(st.el, result);
    if (res.length === list.length && res.every(x => x !== null && x !== undefined)) end(false);

    function end(fresh) {
      if (finished) return;
      finished = true;
      const right = res.filter(Boolean).length, n = list.length;
      const stars = cfg.stars(right, n);
      runSet(cfg.mode, null);
      if (fresh) record(cfg.mode, list, res);
      result.innerHTML = '';
      result.append(h('div', { class: 'sheet stack w10-result' },
        h('h2', {}, `${right} von ${n} richtig`),
        h('p', { class: 'muted', html: rich(cfg.scale(n)) }),
        weakButtons(list, res),
        h('div', { class: 'row' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { Sound.play('click'); Router.render(); } }, 'Neue Runde'))));
      react(prof, stars > 0);
      if (!fresh) return;
      if (cfg.erfolg) cfg.erfolg(right, n);
      finish(ctx, stars, cfg.msg(right, n, stars));
    }
  }

  /** Abschluss: ab einem Stern geschafft, darunter „Noch nicht geschafft“ (zählt nicht, nichts wird hochgeladen) */
  function finish(ctx, stars, msg) {
    if (stars > 0) ctx.finish(stars, msg);
    else ctx.finish(0, msg, { fail: true });
  }

  /* ---------- Feier: Zeugnis-Stempel und Kreidestaub ---------- */
  if (typeof Particles !== 'undefined') {
    const CHALK = ['#ffffff', '#e9ecf3', '#c0c7d6', '#9aa3b5'];
    const pickC = () => CHALK[Math.floor(Math.random() * CHALK.length)];
    Particles.define('w10chalk', {
      spawn(p, o) {
        const a = o.dir != null ? o.dir + (Math.random() - .5) * 1.2 : Math.random() * Math.PI * 2;
        const v = (o.speed || 1) * (40 + Math.random() * 120);
        p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v - 20; p.g = 40; p.drag = 3.2;
        p.life = o.life || (.8 + Math.random() * .7); p.c = pickC(); p.s = Math.random() < .3 ? 2 : 1;
      },
      step(p, dt) {
        p.vy += p.g * dt; const k = Math.max(0, 1 - p.drag * dt); p.vx *= k; p.vy *= k;
        p.x += p.vx * dt + Math.sin(p.t * 5 + p.s) * 6 * dt; p.y += p.vy * dt;
        return p.t < p.life;
      },
      draw(g, p, k) {
        g.globalAlpha = Math.max(0, Math.min(1, 1.4 * (1 - k)));
        Particles.px(g, p.x, p.y, p.c, p.s);
        g.globalAlpha = 1;
      }
    });
    /* Ambient: ein paar Kreidekörnchen schweben im Licht (ruhig, aus in der Generalprobe) */
    Particles.define('w10mote', {
      spawn(p) { p.vx = (Math.random() - .5) * 8; p.vy = 4 + Math.random() * 8; p.life = 7 + Math.random() * 5; p.c = pickC(); },
      step(p, dt) { p.x += (p.vx + Math.sin(p.t * .7 + p.life) * 5) * dt; p.y += p.vy * dt; return p.t < p.life; },
      draw(g, p, k) { g.globalAlpha = Math.max(0, Math.min(1, Math.sin(Math.PI * k))) * .7; Particles.px(g, p.x, p.y, p.c, 1); g.globalAlpha = 1; }
    });
    Particles.worlds.w10 = { type: 'w10mote', rate: 1.2 };
    /* Zeugnis-Stempel: fällt groß ein, knallt auf (Stufe 6 → 4, nur ganzzahlige Skalen), dann Kreidestaub */
    const SEAL_LIFE = 1.25;
    Particles.define('w10seal', {
      spawn(p) { p.life = SEAL_LIFE; p.vx = 0; p.vy = 0; p.hit = false; },
      step(p) {
        if (!p.hit && p.t >= .16) {
          p.hit = true;
          if (typeof Sound !== 'undefined') Sound.play('stamp');
          if (Fx.level() === 'voll') Fx.shake(2, 120);
          Particles.burst(p.x, p.y + 18, 'w10chalk', 16, { speed: 1.2 });
        }
        return p.t < p.life;
      },
      draw(g, p) {
        const img = Sprites.canvas('w10Seal');
        if (!img) return;
        const s = p.t < .08 ? 7 : p.t < .16 ? 6 : p.t < .22 ? 5 : 4;
        const w = img.width * s, hh = img.height * s;
        g.globalAlpha = p.t > SEAL_LIFE - .3 ? Math.max(0, (SEAL_LIFE - p.t) / .3) : 1;
        g.imageSmoothingEnabled = false;
        g.drawImage(img, Math.round(p.x - w / 2), Math.round(p.y - hh / 2), w, hh);
        g.globalAlpha = 1;
      }
    });
  }
  if (typeof Fx !== 'undefined' && Fx.celebrations) {
    Fx.celebrations.w10 = (x, y) => {
      Particles.burst(x, y, 'w10seal', 1);
      Particles.burst(x, y, 'w10chalk', 10, { speed: .7 });
    };
  }

  /**
   * Selbsttest für scripts/review-check.cjs: Runden mit den echten Pools über alle Welten, ohne Verlauf.
   * Blitzrunde 200×: keine doppelte Aufgabe, jede Welt dabei (n ≥ Weltenzahl), jeder Eintrag mit Schlüssel (KKReview.check).
   * Dazu Stimmt’s? (wahr/falsch gemischt), Rechen-Mix (verschiedene Welten), Memory (eindeutig), Generalprobe (Teile, Abdeckung).
   */
  /** Stimmt’s?-Runde: mindestens 4 wahre und 4 falsche Aussagen (bei kleinen Pools egal). */
  const stmtMix = list => { const t = list.filter(e => e.item.ok).length; return list.length < 8 || (t >= 4 && list.length - t >= 4); };

  const rounds = {
    selfTest(N = 200) {
      const ws = Review.worlds(), out = [];
      const modes = w => (WORLDS[w] ? WORLDS[w].modes.map(m => m.id) : []);
      const keyBad = e => { try { return KKReview.check(e.k, e.item, modes(e.w)); } catch (err) { return [String(err)]; } };
      const run = (name, n, make, test) => {
        const bad = [];
        for (let i = 0; i < n && bad.length < 10; i++) { const r = make(); const m = test(r); if (m) bad.push(`Runde ${i + 1}: ${m}`); }
        out.push({ name, info: bad.length ? `${bad.length} Befunde` : `${n} Runden in Ordnung`, bad });
      };
      const opts = { worlds: ws, recent: new Set() };
      const qt = e => (typeof e.item.q === 'string' ? e.item.q.toLowerCase().replace(/<[^>]*>|[^a-z0-9äöüß]+/g, ' ').trim() : '') || e.key;
      const dupe = l => new Set(l.map(e => e.key)).size !== l.length || new Set(l.map(qt)).size !== l.length;
      const missing = (l, n) => (n >= ws.length ? ws.filter(w => !l.some(e => e.w === w)) : []);
      const checked = l => { for (const e of l) { const b = keyBad(e); if (b && b.length) return `${e.key}: ${b[0]}`; } return ''; };
      run('Blitzrunde', N, () => pick('blitz', 'mcq', 10, opts), l =>
        l.length !== Math.min(10, Review.entries('mcq', ws).length) ? `${l.length} Fragen` : dupe(l) ? 'doppelte Aufgabe' : missing(l, 10).length ? 'fehlt: ' + missing(l, 10).join(', ') : checked(l));
      run('Stimmt’s?', 100, () => { let l, k = 0; do { l = pick('stimmts', 'statements', 12, opts); } while (!stmtMix(l) && ++k < 12); return l; }, l => {
        const t = l.filter(e => e.item.ok).length;
        return dupe(l) ? 'doppelte Aussage' : missing(l, 12).length ? 'fehlt: ' + missing(l, 12).join(', ') : !stmtMix(l) ? `nur ${t} wahre / ${l.length - t} falsche` : checked(l);
      });
      const per = ws.length >= 5 ? 1 : Math.ceil(5 / Math.max(1, ws.length));
      run('Rechen-Mix', 100, () => pick('rechenmix', 'num', 5, Object.assign({ maxPerWorld: per }, opts)), l => {
        const c = {}; l.forEach(e => { c[e.w] = (c[e.w] || 0) + 1; });
        if (Object.values(c).some(x => x > per)) return 'Welt doppelt';
        for (const e of l) { if (typeof e.item.gen !== 'function') continue; const d = e.item.gen(); if (!Number.isFinite(d.answer) || !d.solution) return e.key + ': Generator ohne Antwort/Lösungsweg'; }
        return dupe(l) ? 'doppelte Aufgabe' : checked(l);
      });
      const cards = KKReview.memoCards(allFormulas()).filter(c => ws.includes(c.w));
      run('Formel-Memory', N, () => KKReview.pickMemo({ cards, n: 8, worlds: ws.filter(w => cards.some(c => c.w === w)) }), l => {
        if (l.length < 8) return `nur ${l.length} Paare`;
        for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
          const a = l[i], b = l[j];
          if (a.nt === b.nt || a.nl === b.nl || (a.group && a.group === b.group)) return `nicht eindeutig: ${a.key} / ${b.key}`;
        }
        return '';
      });
      if (typeof W10Q !== 'undefined' && W10Q.boss) run('Generalprobe', 100, () => W10Q.boss.draw(ws), p => {
        const all = [...p.a, ...p.b, ...p.c, ...p.d];
        if (p.a.length !== 8 || p.b.length !== 3 || p.c.length !== 1 || p.d.length !== 2) return `Teile ${p.a.length}/${p.b.length}/${p.c.length}/${p.d.length}`;
        if (!p.c.every(e => e.item.derivation && /^w[12]$/.test(e.w))) return 'Herleitung nicht aus Welt 1/2';
        if (missing(all, 14).length) return 'fehlt: ' + missing(all, 14).join(', ');
        return dupe(all) ? 'doppelte Aufgabe' : checked(all);
      });
      return out;
    }
  };

  return { rounds, stmtMix, num, worldName, modeOf, from, scopeBar, stmtData, dataOf, card, pick, runGet, runSet, restore, record, examiner, react, weakButtons, quiz, finish, byKey };
})();
