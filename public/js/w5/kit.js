'use strict';
/* =====================================================================
   Welt 5 · gemeinsame Bausteine
   SVG- und Canvas-Hilfen, Spektralfarben und Fragen-Bausteine auf Basis
   von qcard/qSteps (eine Frage pro Screen, jede mit eigenem Kontext).
   Beim Laden wird nichts gezeichnet (Node-Tests laden die Datei ohne DOM).
   ===================================================================== */
const W5Data = (typeof globalThis !== 'undefined' ? globalThis : this).W5Data = {};

const W5Kit = (() => {
  const ZW_OVER = { h: '#ffd43b', H: '#dfa000' };
  const WHO = {
    zw: { who: 'Zweistein', sprite: 'prof', over: ZW_OVER },
    ein: { who: 'Einstein', sprite: 'einstein' },
    prof: { who: 'Prof. Gamma', sprite: 'prof' },
    toni: { who: 'Sanitäter Toni', sprite: 'w5sani' }
  };
  const say = (w, html, scale = 2) => profSays(html, { scale, who: w.who, sprite: w.sprite, over: w.over || null });

  /* ---------------- SVG ---------------- */
  const spr = (name, x, y, s = 3, extra = '', over = null) => {
    const i = Sprites.info(name, over);
    if (!i) return '';
    return `<image href="${i.url}" x="${x}" y="${y}" width="${i.w * s}" height="${i.h * s}" class="pxi" ${extra}/>`;
  };
  const txt = (x, y, t, cls = 'svt', extra = '') => `<text x="${x}" y="${y}" class="${cls}" ${extra}>${t}</text>`;
  const arrow = (x1, y1, x2, y2, cls = 'st-ink') => {
    const a = Math.atan2(y2 - y1, x2 - x1), L = 8;
    const p1 = [x2 - L * Math.cos(a - .45), y2 - L * Math.sin(a - .45)], p2 = [x2 - L * Math.cos(a + .45), y2 - L * Math.sin(a + .45)];
    return `<g class="${cls}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><polyline points="${p1} ${x2},${y2} ${p2}"/></g>`;
  };
  const wrap = (inner, vb = '0 0 320 180') => `<svg viewBox="${vb}" class="scene-svg" role="img" aria-hidden="true">${inner}</svg>`;
  /**
   * Wellenberge exakt (wie im Labor): Quelle bei x0 + vx·t, y0; Wellenberg k startet bei t_k = k·T
   * und hat zur Zeit t den Radius c·(t − t_k). Einheiten der Szene (px, beliebige Zeiteinheit).
   */
  function crestsSvg({ x0, y0, vx = 0, c = 1, T = 20, t, rMax = 400, cls = 'st-ink', clip = '' }) {
    const list = KKDop.crests({ f: 1 / T, c, src: tt => ({ x: x0 + vx * tt, y: y0 }), t, rMax });
    return list.filter(k => k.r > .5).map(k => `<circle cx="${k.x.toFixed(1)}" cy="${k.y.toFixed(1)}" r="${k.r.toFixed(1)}" class="${cls}" fill="none"${clip}/>`).join('');
  }

  /* ---------------- Canvas ---------------- */
  /** Weltakzent steht auf #app (nicht auf :root), darum eigens auslesen */
  const accentVar = () => { const a = document.getElementById('app'); return (a && getComputedStyle(a).getPropertyValue('--w-accent').trim()) || cssVar('--ink'); };
  function colors() {
    return {
      text: cssVar('--text'), ink: cssVar('--ink'), red: cssVar('--red'), pencil: cssVar('--pencil'), sheet: cssVar('--sheet'),
      paper: cssVar('--paper'), grid: cssVar('--grid'), ok: cssVar('--ok'), beam: cssVar('--beam'), water: cssVar('--water'),
      note: cssVar('--note'), inkWash: cssVar('--ink-wash'), redWash: cssVar('--red-wash'), accent: accentVar(),
      dark: Theme.isDark()
    };
  }
  function rr(c, x, y, w, hh, r) {
    c.beginPath();
    if (c.roundRect) c.roundRect(x, y, w, hh, r);
    else { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + hh, r); c.arcTo(x + w, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  }
  function arrowCv(c, x1, y1, x2, y2, color, lw = 2) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    c.save(); c.strokeStyle = color; c.fillStyle = color; c.lineWidth = lw;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - 8 * Math.cos(a - .42), y2 - 8 * Math.sin(a - .42)); c.lineTo(x2 - 8 * Math.cos(a + .42), y2 - 8 * Math.sin(a + .42)); c.closePath(); c.fill();
    c.restore();
  }
  function label(c, text, x, y, { font = '13px "Patrick Hand", cursive', color = '#000', align = 'left', base = 'alphabetic', bg = null } = {}) {
    c.save(); c.font = font; c.textAlign = align; c.textBaseline = base;
    if (bg) {
      const w = c.measureText(text).width, x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
      c.fillStyle = bg; c.fillRect(x0 - 3, y - (base === 'middle' ? 9 : 14), w + 6, 18);
    }
    c.fillStyle = color; c.fillText(text, x, y); c.restore();
  }
  /** Zahlen im Canvas in STIX (Pixelify macht aus kleinen Ziffern Brei) */
  const NUM = '600 13px "STIX Two Text", "Times New Roman", serif';

  /* ---------------- Spektralfarben ----------------
     Näherung für sichtbares Licht (380–750 nm); außerhalb null (UV / IR). */
  function nmRGB(nm) {
    if (!(nm >= 380 && nm <= 750)) return null;
    let r = 0, g = 0, b = 0;
    if (nm < 440) { r = (440 - nm) / 60; b = 1; }
    else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
    else if (nm < 510) { g = 1; b = (510 - nm) / 20; }
    else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
    else if (nm < 645) { r = 1; g = (645 - nm) / 65; }
    else r = 1;
    const k = nm < 420 ? .35 + .65 * (nm - 380) / 40 : nm > 700 ? .35 + .65 * (750 - nm) / 50 : 1;
    const ch = x => Math.round(255 * Math.pow(x * k, .8));
    return [ch(r), ch(g), ch(b)];
  }
  const nmColor = (nm, a = 1) => { const c = nmRGB(nm); return c ? `rgba(${c[0]},${c[1]},${c[2]},${a})` : `rgba(120,120,130,${a})`; };

  /**
   * Spektrum als SVG-Streifen von lo bis hi (nm) mit dunklen Absorptionslinien.
   * lines: [{ nm, name, cls }]. Gibt { svg-Teil, x(nm) } zurück.
   */
  function specStrip({ x, y, w, hgt, lo, hi, lines = [], id = 'g', labels = true, labelAbove = false }) {
    const X = nm => x + (nm - lo) / (hi - lo) * w;
    let stops = '';
    for (let nm = lo; nm <= hi + 1e-9; nm += (hi - lo) / 40) {
      const c = nmRGB(nm);
      stops += `<stop offset="${((nm - lo) / (hi - lo)).toFixed(3)}" stop-color="${c ? `rgb(${c})` : '#55596a'}"/>`;
    }
    let out = `<defs><linearGradient id="${id}" x1="0" x2="1" y1="0" y2="0">${stops}</linearGradient></defs>`;
    out += `<rect x="${x}" y="${y}" width="${w}" height="${hgt}" fill="url(#${id})" class="w5-spec-rect"/>`;
    for (const L of lines) {
      if (L.nm < lo || L.nm > hi) continue;
      const xx = X(L.nm);
      out += `<rect x="${(xx - 1.2).toFixed(2)}" y="${y}" width="2.4" height="${hgt}" fill="#0b0c14"/>`;
      if (labels && L.name) out += `<text x="${xx.toFixed(1)}" y="${labelAbove ? y - 4 : y + hgt + 12}" class="svt tiny" text-anchor="middle">${L.name}</text>`;
    }
    out += `<rect x="${x}" y="${y}" width="${w}" height="${hgt}" fill="none" class="st-text" stroke-width="1.2"/>`;
    return { svg: out, X };
  }

  /* ---------------- Fragen ---------------- */
  /** Gelöste Ansicht einer Frage (nach Zurück oder Neuladen): gleicher Text, gleicher Kontext für Frag Claude */
  function solvedView(S) {
    if (S.solvedCard) {
      // eigene, gesperrte Karte (Puzzle, Lückentext) mit demselben Fragetext
      const c = S.solvedCard();
      askCtx(c, Object.assign({ solved: true }, S.answerText ? { tries: [{ t: S.answerText, ok: true }] } : {}, S.values ? { values: S.values } : {}), false);
      return c;
    }
    const card = qcard({ q: S.q, label: S.label || '' });
    if (S.pre) card.add(S.pre());
    if (S.kind === 'mcq') {
      const right = S.opts.find(o => o.ok);
      card.add(feedback(true, { title: 'Gelöst: ' + plain(right.t), reason: right.why }));
      askCtx(card, { task: S.task || S.q, options: S.opts.map(o => o.t), tries: [{ t: right.t, ok: true }], solved: true, feedback: right.why, values: S.values }, false);
    } else if (S.kind === 'num') {
      const res = S.shown || (fmtSig(S.answer, 4) + (S.unit ? ' ' + plain(S.unit) : ''));
      card.add(feedback(true, { title: 'Gelöst: ' + res, body: S.solution || '', reason: S.explain || '' }));
      askCtx(card, { task: (S.task || S.q) + (S.unit ? ` (Antwort in ${plain(S.unit)})` : ''), tries: [{ t: res, ok: true }], solved: true, feedback: plain(S.solution || S.explain || ''), values: S.values }, false);
    } else {
      const v = S.solved ? S.solved() : null;
      if (v) card.add(v);
      else card.add(feedback(true, { title: 'Gelöst.', body: S.done || '' }));
      askCtx(card, { task: S.task || S.q, tries: S.answerText ? [{ t: S.answerText, ok: true }] : [], solved: true, feedback: plain(S.done || ''), values: S.values }, false);
    }
    return card;
  }
  /** Live-Karte einer Frage. done(fehler) wird genau einmal gerufen. */
  function liveCard(S, done) {
    let card;
    if (S.kind === 'mcq') {
      card = mcq({ q: S.q, label: S.label || '', opts: S.opts, hint: S.hint || '', more: S.more || '', compact: !!S.compact, onDone: (first, m) => done(m) });
    } else if (S.kind === 'num') {
      card = numq({ q: S.q, label: S.label || '', unit: S.unit || '', answer: S.answer, tol: S.tol == null ? null : S.tol, rel: S.rel || .02, hint: S.hint || '', explain: S.explain || '', solution: S.solution || '', checks: S.checks || [], placeholder: S.placeholder || 'Zahl', onDone: (first, m) => done(m) });
    } else card = S.make(done);
    if (S.pre && S.kind !== 'custom') card.insertBefore(S.pre(), card.children[1] || null);
    const extra = {};
    if (S.task) extra.task = S.task + (S.kind === 'num' && S.unit ? ` (Antwort in ${plain(S.unit)})` : '');
    if (S.values) extra.values = S.values;
    if (Object.keys(extra).length) askCtx(card, extra, false);
    return card;
  }
  /**
   * Fragen nacheinander, eine pro Screen (qSteps). state = { i: gelöst, m: Fehler, view } wird
   * mitgespeichert (save()). Gelöste Fragen erscheinen nach dem Neuladen als gelöste Ansicht.
   */
  function sequence({ label = 'Frage', steps, state, save, onComplete, onLive, onShow }) {
    const st = qSteps({ label, total: steps.length });
    state.i = Math.max(0, Math.min(state.i || 0, steps.length));
    state.m = state.m || 0;
    const live = k => {
      const S = steps[k];
      let fired = false;
      const card = liveCard(S, (mis = 0) => {
        if (fired) return;
        fired = true;
        state.m += mis; state.i = k + 1; state.view = k; save();
        if (k + 1 < steps.length) { st.add(live(k + 1), { go: !!S.autoNext }); if (S.autoNext && onShow) onShow(st.index); }
        else if (onComplete) onComplete();
      });
      if (onLive) onLive(S, k, card);
      return card;
    };
    for (let k = 0; k < state.i; k++) st.add(solvedView(steps[k]));
    if (state.i < steps.length) st.add(live(state.i));
    if (Number.isInteger(state.view) && state.view >= 0 && state.view < st.count) st.show(state.view, false);
    st.el.addEventListener('click', e => { if (e.target.closest('.qsteps-nav')) { state.view = st.index; save(); if (onShow) onShow(st.index); } });
    return st;
  }

  /**
   * Reihenfolge-Puzzle als Frage-Karte: Griff ziehen oder antippen + Ziel antippen.
   * steps: [{ t, need }] in richtiger Reihenfolge, free: Gruppen vertauschbarer Positionen.
   */
  function orderCard({ q, label = 'Herleitung', steps, free = [], intro = 'Am Griff ⋮⋮ ziehen, oder einen Schritt antippen und dann die Stelle, an die er soll.', onDone, done = false }) {
    const card = qcard({ q, label });
    askCtx(card, { task: plain(q) + ' Die Schritte (in richtiger Reihenfolge zu bringen): ' + steps.map(s => plain(s.t)).join(' | ') }, false);
    const list = h('ol', { class: 'sort-list', 'aria-label': 'Rechenschritte' });
    const order = shuffle(steps.map((s, i) => i));
    if (orderBad(order, free) === -1) order.reverse();
    if (orderBad(order, free) === -1) [order[0], order[order.length - 1]] = [order[order.length - 1], order[0]];
    order.forEach(si => list.append(h('li', { class: 'sort-item', 'data-i': si },
      h('span', { class: 'grip', 'aria-label': 'Ziehen zum Verschieben', title: 'ziehen' }, '⋮⋮'),
      h('span', { class: 'num' }), h('div', { class: 'body', html: rich(steps[si].t) }))));
    const fb = h('div', { class: 'stack-s' });
    const check = h('button', { class: 'btn primary', type: 'button' }, 'Reihenfolge prüfen');
    card.add(h('p', { class: 'muted' }, intro), list, h('div', { class: 'row' }, check), fb);
    sortable(list, { onChange: () => { $$('.sort-item', list).forEach(x => x.classList.remove('ok', 'bad')); } });
    const lock = () => {
      const items = $$('.sort-item', list).sort((a, b) => a.dataset.i - b.dataset.i);
      items.forEach(it => { list.append(it); it.classList.add('ok'); });
      list.classList.add('locked');
      $$('.num', list).forEach((n, k) => { n.textContent = (k + 1) + '.'; });
      check.disabled = true;
    };
    if (done) { lock(); fb.append(feedback(true, { title: 'Gelöst.', body: 'So sieht die fertige Herleitung aus.' })); askCtx(card, { solved: true }, false); return card; }
    let mistakes = 0;
    check.addEventListener('click', () => {
      const items = $$('.sort-item', list);
      const cur = items.map(it => +it.dataset.i);
      items.forEach(x => x.classList.remove('ok', 'bad'));
      fb.innerHTML = '';
      const bad = orderBad(cur, free);
      const tryText = cur.map((si, k) => `${k + 1}. ${plain(steps[si].t)}`).join(' | ');
      if (bad === -1) {
        card._ask.tries.push({ t: tryText, ok: true });
        askCtx(card, { solved: true, feedback: 'Richtige Reihenfolge.' });
        lock();
        stamp(card, true); Sound.play('ok');
        fb.append(feedback(true, { title: mistakes ? 'Jetzt stimmt’s!' : 'Richtig hergeleitet!', body: 'Jeder Schritt folgt aus den vorherigen.' }));
        if (onDone) onDone(mistakes);
        return;
      }
      mistakes++;
      for (let i = 0; i < bad; i++) items[i].classList.add('ok');
      items[bad].classList.add('bad');
      const need = steps[cur[bad]].need || 'Dieser Schritt braucht etwas, das erst später dasteht.';
      card._ask.tries.push({ t: tryText, ok: false });
      askCtx(card, { feedback: `Schritt ${bad + 1} passt hier noch nicht. ${plain(need)}` });
      fb.append(feedback(false, {
        title: bad === 0 ? 'Der Anfang stimmt noch nicht.' : `Bis Schritt ${bad} passt alles. Schritt ${bad + 1} noch nicht.`,
        body: 'Der rot markierte Schritt kann hier noch nicht kommen.', reason: need,
        hint: bad === 0 ? 'Womit fängt alles an? Mit der Ausgangssituation, nicht mit einem Rechenschritt.' : 'Welcher Schritt braucht **nur** das, was in den blauen Schritten schon dasteht?'
      }));
      stamp(card, false); Sound.play('no');
      fb.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
    });
    return card;
  }

  /**
   * Lückentext als Frage-Karte. text mit [0], [1] …; gaps: [{ opts, ok, why }].
   * In jeder Lücke ergibt genau eine Option einen wahren Satz.
   */
  function gapCard({ q, label = 'Lückentext', text, gaps, onDone, done = false }) {
    const card = qcard({ q, label });
    const fill = arr => plain(text.replace(/\[(\d+)\]/g, (_, d) => arr ? `[${plain(gaps[+d].opts[arr[+d]])}]` : `[Lücke ${+d + 1}: ${gaps[+d].opts.map(plain).join(' / ')}]`));
    askCtx(card, { task: plain(q) + ' Text: ' + fill(null) }, false);
    const chosen = gaps.map(() => -1);
    const optOrder = gaps.map(g => shuffle(g.opts.map((_, i) => i)));
    let active = 0;
    const para = h('p', { class: 'gap-text' });
    const bank = h('div', { class: 'bank' });
    const fb = h('div', { class: 'stack-s' });
    const check = h('button', { class: 'btn primary', type: 'button' }, 'Lückentext prüfen');
    card.add(h('p', { class: 'muted' }, 'Tipp eine Lücke an und wähl unten im Wortkasten. Danach prüfen.'), para, bank, h('div', { class: 'row' }, check), fb);
    const gapBtns = [];
    text.split(/\[(\d+)\]/).forEach((p, k) => {
      if (k % 2 === 0) { if (p) para.append(h('span', { html: rich(p) })); return; }
      const gi = +p;
      const b = h('button', { class: 'gap', type: 'button', 'aria-label': `Lücke ${gi + 1}` }, '…');
      b.addEventListener('click', () => { active = gi; render(); Sound.play('click'); });
      gapBtns[gi] = b;
      para.append(b);
    });
    function render() {
      gapBtns.forEach((b, i) => { b.innerHTML = chosen[i] < 0 ? '…' : rich(gaps[i].opts[chosen[i]]); b.classList.toggle('active', i === active); });
      bank.innerHTML = '';
      if (check.disabled) return;
      bank.append(h('span', { class: 'pixel muted' }, `Lücke ${active + 1}:`));
      optOrder[active].forEach(oi => {
        const o = h('button', { class: 'chip', type: 'button', html: rich(gaps[active].opts[oi]), 'aria-pressed': String(chosen[active] === oi) });
        o.addEventListener('click', () => {
          chosen[active] = oi;
          gapBtns[active].classList.remove('bad', 'ok');
          const nxt = chosen.findIndex((c, i) => c < 0 && i > active), any = chosen.findIndex(c => c < 0);
          if (nxt >= 0) active = nxt; else if (any >= 0) active = any;
          render(); Sound.play('click');
        });
        bank.append(o);
      });
    }
    const finish = () => { $$('.gap', para).forEach(b => { b.disabled = true; b.classList.add('ok'); b.classList.remove('active'); }); check.disabled = true; bank.innerHTML = ''; };
    if (done) { gaps.forEach((g, i) => { chosen[i] = g.ok; }); render(); finish(); fb.append(feedback(true, { title: 'Gelöst.' })); askCtx(card, { solved: true, tries: [{ t: fill(chosen), ok: true }] }, false); return card; }
    let mistakes = 0;
    check.addEventListener('click', () => {
      fb.innerHTML = '';
      if (chosen.some(c => c < 0)) { fb.append(feedback(false, { title: 'Da fehlt noch was.', body: 'Füll zuerst alle Lücken aus.' })); return; }
      const wrong = [];
      gaps.forEach((g, i) => { gapBtns[i].classList.remove('ok', 'bad'); if (chosen[i] === g.ok) gapBtns[i].classList.add('ok'); else { gapBtns[i].classList.add('bad'); wrong.push(i); } });
      card._ask.tries.push({ t: fill(chosen), ok: !wrong.length });
      if (!wrong.length) {
        finish();
        askCtx(card, { solved: true, feedback: 'Alle Lücken richtig.' });
        stamp(card, true); Sound.play('ok');
        fb.append(feedback(true, { title: mistakes ? 'Jetzt stimmt’s!' : 'Alles richtig!' }));
        if (onDone) onDone(mistakes);
        return;
      }
      mistakes += wrong.length;
      askCtx(card, { feedback: wrong.map(k => `Lücke ${k + 1}: ${plain(gaps[k].why)}`).join(' ') });
      stamp(card, false); Sound.play('no');
      fb.append(feedback(false, {
        title: `${wrong.length} Lücke${wrong.length === 1 ? '' : 'n'} noch falsch (rot).`,
        reason: wrong.map(i => `**Lücke ${i + 1}:** ${gaps[i].why}`).join('<br>'),
        hint: 'Ändere nur die roten Lücken und prüf nochmal.'
      }));
      active = wrong[0]; render();
    });
    render();
    return card;
  }

  /**
   * Auftrag am Regler („Stell … so ein“): Karte mit Prüfknopf.
   * test() → true/false, ok() / bad() → Text, answer() → kurze Beschreibung der Einstellung.
   */
  function sliderCard({ q, label = 'Auftrag', task, test, ok, bad, hint = '', answer, onDone, extra = null }) {
    const card = qcard({ q, label, ctx: task ? { task } : {} });
    const res = h('div', { class: 'stack-s' });
    const btn = h('button', { class: 'btn primary', type: 'button' }, 'Einstellung prüfen');
    if (extra) card.add(extra);
    card.add(h('div', { class: 'row' }, btn), res);
    let mistakes = 0, solvedNow = false;
    btn.addEventListener('click', () => {
      if (solvedNow) return;
      res.innerHTML = '';
      const a = answer ? answer() : '';
      if (test()) {
        solvedNow = true; btn.disabled = true;
        card._ask.tries.push({ t: a, ok: true });
        askCtx(card, { solved: true, feedback: plain(ok()) });
        res.append(feedback(true, { title: mistakes ? 'Jetzt stimmt’s!' : 'Richtig eingestellt!', body: ok() }));
        stamp(card, true); Sound.play('ok');
        if (onDone) onDone(mistakes);
      } else {
        mistakes++;
        card._ask.tries.push({ t: a, ok: false });
        askCtx(card, { feedback: plain(bad()) + (hint ? ' Tipp: ' + plain(hint) : '') });
        res.append(feedback(false, { title: 'Noch nicht.', reason: bad(), hint }));
        stamp(card, false); Sound.play('no');
      }
    });
    return card;
  }

  return { ZW_OVER, WHO, say, spr, txt, arrow, wrap, crestsSvg, colors, rr, arrowCv, label, NUM, nmRGB, nmColor, specStrip, solvedView, liveCard, sequence, orderCard, gapCard, sliderCard };
})();
