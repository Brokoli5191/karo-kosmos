'use strict';
/* =====================================================================
   Welt 9 · gemeinsame Helfer
   SVG-Bausteine für Comic und Labore, Canvas mit wechselndem Seitenverhältnis,
   Figuren, gelöste Fragen beim Wiederherstellen, Fragen-Folge mit Speicherstand.
   ===================================================================== */
const W9Draw = (() => {
  /* Figuren */
  const ZW = { who: 'Zweistein', sprite: 'prof', over: { h: '#ffd43b', H: '#dfa000' } };
  const EIN = { who: 'Einstein', sprite: 'einstein' };
  const PROF = { who: 'Prof. Gamma', sprite: 'prof' };
  const ERA = { who: 'Eratosthenes', sprite: 'w9erato' };
  const KEP = { who: 'Kepler', sprite: 'w9kepler' };
  const TYC = { who: 'Tycho Brahe', sprite: 'w9tycho' };
  const GAL = { who: 'Galilei', sprite: 'w9galilei' };
  const say = (who, html, scale = 2) => profSays(html, { scale, who: who.who, sprite: who.sprite, over: who.over || null });

  /* Farben aus #app lesen (dort hängen die Welt-Farben), sonst aus :root */
  function col(name) {
    const app = document.getElementById('app');
    const v = app ? getComputedStyle(app).getPropertyValue(name).trim() : '';
    return v || cssVar(name);
  }
  function colors() {
    const n = ['--text', '--ink', '--ink-2', '--red', '--pencil', '--sheet', '--paper', '--grid', '--ok', '--beam', '--water', '--note', '--w-accent', '--w9-parch', '--w9-sky', '--w9-star', '--w9-mars', '--w9-sun', '--w9-earth'];
    const o = {};
    for (const k of n) o[k.slice(2).replace(/-(\w)/g, (_, c) => c.toUpperCase())] = col(k);
    return o;
  }

  /* Herleitung des Erdumfangs (Schritte 1–3 sind unabhängige Voraussetzungen) */
  const ERATO_DERIV = [
    { t: 'Am Mittag der Sommersonnenwende steht die Sonne in **Syene** senkrecht (im Zenit). Der Stab wirft keinen Schatten, seine Verlängerung zeigt zum Erdmittelpunkt.', need: '' },
    { t: 'Die Sonne ist sehr weit weg: Ihre Strahlen fallen in Syene und in Alexandria **parallel** ein.', need: '' },
    { t: 'Zur selben Zeit misst Eratosthenes in **Alexandria** den Winkel $α = 7{,}2°$ zwischen Stab und Sonnenstrahl.', need: '' },
    { t: 'Auch der Stab in Alexandria zeigt zum Erdmittelpunkt. Er schneidet die beiden parallelen Strahlen: Schattenwinkel und **Mittelpunktswinkel** sind Wechselwinkel, also ist auch der Mittelpunktswinkel $α$.', need: 'Für die Wechselwinkel brauchst du zuerst alle drei Zutaten: Syene im Zenit, parallele Strahlen und den gemessenen Winkel in Alexandria.' },
    { t: 'Bogen und Winkel wachsen im selben Verhältnis: $s : U = α : 360°$.', need: 'Das Verhältnis gilt für den Winkel am Erdmittelpunkt. Den musst du vorher kennen.' },
    { t: '**| · U** und **| · 360° : α** ⇒ $U = \\frac{360°}{α}·s = 50·5000\\,\\text{Stadien} = 250\\,000\\,\\text{Stadien}$.', need: 'Umformen kannst du erst, wenn die Verhältnisgleichung dasteht.' }
  ];

  /* ---------------- SVG ---------------- */
  const spr = (name, x, y, s = 3, extra = '', over = null) => {
    const i = Sprites.info(name, over);
    if (!i) return '';
    return `<image href="${i.url}" x="${x}" y="${y}" width="${i.w * s}" height="${i.h * s}" class="pxi" ${extra}/>`;
  };
  const txt = (x, y, t, cls = 'svt', extra = '') => `<text x="${x}" y="${y}" class="${cls}" ${extra}>${t}</text>`;
  const arrow = (x1, y1, x2, y2, cls = 'st-ink', L = 8) => {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const p1 = [x2 - L * Math.cos(a - .45), y2 - L * Math.sin(a - .45)], p2 = [x2 - L * Math.cos(a + .45), y2 - L * Math.sin(a + .45)];
    return `<g class="${cls}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><polyline points="${p1} ${x2},${y2} ${p2}"/></g>`;
  };
  const wrap = (inner, vb = '0 0 320 180', label = '') => `<svg viewBox="${vb}" class="scene-svg"${label ? ` role="img" aria-label="${esc(label)}"` : ' aria-hidden="true"'}>${inner}</svg>`;
  /** Bogen um (cx, cy) mit Radius r von Winkel a1 bis a2 (Grad, mathematisch, y nach unten gespiegelt) */
  function arcPath(cx, cy, r, a1, a2) {
    const P = a => [cx + r * Math.cos(a * Math.PI / 180), cy - r * Math.sin(a * Math.PI / 180)];
    const [x1, y1] = P(a1), [x2, y2] = P(a2);
    const large = Math.abs(a2 - a1) > 180 ? 1 : 0, sweep = a2 > a1 ? 0 : 1;
    return `M${x1.toFixed(2)} ${y1.toFixed(2)} A${r} ${r} 0 ${large} ${sweep} ${x2.toFixed(2)} ${y2.toFixed(2)}`;
  }
  /** Sonne als SVG-Kreis mit Strahlen */
  function sunSvg(cx, cy, r = 10, rays = true) {
    let out = '';
    if (rays) for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4;
      out += `<line x1="${(cx + (r + 3) * Math.cos(a)).toFixed(1)}" y1="${(cy + (r + 3) * Math.sin(a)).toFixed(1)}" x2="${(cx + (r + 8) * Math.cos(a)).toFixed(1)}" y2="${(cy + (r + 8) * Math.sin(a)).toFixed(1)}" class="st-beam thin"/>`;
    }
    return out + `<circle cx="${cx}" cy="${cy}" r="${r}" class="w9-fl-sun st-text" stroke-width="1.2"/>`;
  }
  /** Zahl mit deutschem Komma für SVG-Texte */
  const n = (x, d = 1) => fmt(x, d);

  /* ---------------- Canvas mit wechselndem Seitenverhältnis ---------------- */
  function fitCanvas(parent, aspectFn, maxH = 640) {
    const cv = h('canvas', { class: 'px stage-cv' });
    parent.append(cv);
    const ctx = cv.getContext('2d');
    const S = { w: 0, h: 0, dpr: 1, ctx, cv, onfit: null };
    function fit() {
      const w = Math.max(240, parent.clientWidth);
      const hh = Math.min(maxH, Math.round(w * aspectFn(w)));
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      if (S.w === w && S.h === hh && S.dpr === dpr) return;
      cv.width = Math.round(w * dpr); cv.height = Math.round(hh * dpr);
      cv.style.width = w + 'px'; cv.style.height = hh + 'px';
      Object.assign(S, { w, h: hh, dpr });
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (S.onfit) S.onfit();
    }
    fit();
    let ro = null;
    if (window.ResizeObserver) { ro = new ResizeObserver(() => fit()); ro.observe(parent); }
    else window.addEventListener('resize', fit);
    S.dispose = () => { if (ro) ro.disconnect(); else window.removeEventListener('resize', fit); };
    return S;
  }
  function label(c, text, x, y, { font = '13px "Patrick Hand", cursive', color = '#000', align = 'left', base = 'alphabetic' } = {}) {
    c.save(); c.font = font; c.fillStyle = color; c.textAlign = align; c.textBaseline = base; c.fillText(text, x, y); c.restore();
  }
  function arrowCv(c, x1, y1, x2, y2, color, lw = 2, head = 8) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    c.save(); c.strokeStyle = color; c.fillStyle = color; c.lineWidth = lw;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - head * Math.cos(a - .4), y2 - head * Math.sin(a - .4)); c.lineTo(x2 - head * Math.cos(a + .4), y2 - head * Math.sin(a + .4)); c.closePath(); c.fill();
    c.restore();
  }
  function dot(c, x, y, r, fill, stroke = null, lw = 1.4) {
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = fill; c.fill();
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
  }

  /* ---------------- Fragen ---------------- */
  /** Multiple Choice; kurze Antworten stehen am Laptop nebeneinander */
  function mc(o) {
    const c = mcq(o);
    if (o.opts.every(x => plain(x.t).length <= 34)) c.classList.add('w9-optgrid');
    return c;
  }
  /** Bereits gelöste Frage (nach dem Wiederherstellen): Text, richtige Antwort, Begründung – mit eigenem Kontext */
  function solvedCard({ q, label = '', answer = '', why = '', task = null, values = null }) {
    const card = qcard({ q, label, ctx: { task: task || q } });
    card.add(feedback(true, { title: answer ? 'Schon gelöst: ' + plain(answer) : 'Schon gelöst.', reason: why, reasonOpen: true }));
    askCtx(card, { solved: true, tries: answer ? [{ t: plain(answer), ok: true }] : [], feedback: plain(why), values: values || undefined }, false);
    return card;
  }
  /** Gelöste Multiple-Choice-Frage nachbauen */
  const solvedMc = (def, label = '') => {
    const right = def.opts.find(o => o.ok);
    return solvedCard({ q: def.q, label, answer: right.t, why: right.why, task: def.task || def.q });
  };

  /**
   * Fragen-Folge (eine Frage pro Screen) mit Speicherstand.
   * state: { n: gelöste Schritte, view: angezeigter Schritt, mistakes } – wird von save() gesichert.
   * build(k, done) baut die offene Frage k; done(fehler) meldet sie als gelöst.
   * solved(k) baut eine bereits gelöste Frage k (nach dem Wiederherstellen).
   */
  function seq({ label = 'Frage', total, state, save, build, solved, onFinish, onShow = null }) {
    const st = qSteps({ label, total });
    state.n = Math.max(0, Math.min(total, state.n || 0));
    state.mistakes = state.mistakes || 0;
    const live = k => {
      st.add(build(k, (m = 0) => {
        if (state.n > k) return;
        state.n = k + 1;
        state.mistakes += m;
        save();
        if (state.n < total) live(state.n);
        else if (onFinish) onFinish();
      }));
    };
    for (let k = 0; k < state.n; k++) st.add(solved(k));
    if (state.n < total) live(state.n);
    const v = Number.isInteger(state.view) ? state.view : state.n;
    st.show(Math.max(0, Math.min(st.count - 1, v)), false);
    if (onShow) onShow(st.index);
    st.el.addEventListener('click', e => {
      if (!e.target.closest('.qsteps-nav')) return;
      state.view = st.index; save();
      if (onShow) onShow(st.index);
    });
    return st;
  }

  /**
   * Herleitungs-Puzzle als Frage-Karte: Schritte per Griff ziehen, antippen + Ziel antippen
   * oder mit der Tastatur (Eingabe/Leertaste wählt und tauscht, Pfeiltasten verschieben).
   * steps: [{ t, need }] in richtiger Reihenfolge; free: Gruppen frei vertauschbarer Positionen.
   * onDone(fehler) nach dem Lösen; onWrong(fehler) nach jedem falschen Versuch.
   */
  function orderPuzzle({ q, label = 'Herleitung', steps, free = [], solvedNow = false, onDone, onWrong = null }) {
    const list = h('ol', { class: 'sort-list', 'aria-label': 'Schritte' });
    const fb = h('div', { class: 'stack-s' });
    const check = h('button', { class: 'btn primary', type: 'button' }, 'Reihenfolge prüfen');
    const listText = () => steps.map((s, i) => `${i + 1}) ${plain(s.t)}`).join(' ');
    const card = qcard({ q, label, ctx: { task: plain(q) + ' Schritte: ' + listText() } });
    card.add(h('p', { class: 'muted' }, 'Am Griff ⋮⋮ ziehen oder einen Schritt antippen und dann die Stelle, an die er soll. Mit der Tastatur: Schritt mit Eingabe wählen, Pfeiltasten verschieben.'), list, h('div', { class: 'row' }, check), fb);
    let order = shuffle(steps.map((_, i) => i));
    if (orderBad(order, free) === -1) order.reverse();
    if (solvedNow) order = steps.map((_, i) => i);
    order.forEach(si => list.append(h('li', { class: 'sort-item', 'data-i': si, tabindex: '0' },
      h('span', { class: 'grip', 'aria-label': 'Ziehen zum Verschieben', title: 'ziehen' }, '⋮⋮'),
      h('span', { class: 'num' }), h('div', { class: 'body', html: rich(steps[si].t) }))));
    const S = sortable(list, { onChange: () => $$('.sort-item', list).forEach(x => x.classList.remove('ok', 'bad')) });
    list.addEventListener('keydown', e => {
      const it = e.target.closest('.sort-item');
      if (!it || list.classList.contains('locked')) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); it.click(); return; }
      if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        const sib = e.key === 'ArrowUp' ? it.previousElementSibling : it.nextElementSibling;
        if (!sib) return;
        const pk = list.querySelector('.sort-item.picked');
        if (pk) pk.click(); // Auswahl von sortable() aufheben
        if (e.key === 'ArrowUp') sib.before(it); else sib.after(it);
        $$('.sort-item', list).forEach(x => x.classList.remove('ok', 'bad', 'picked'));
        S.renumber(); it.focus();
      }
    });
    let mistakes = 0;
    const lock = () => { list.classList.add('locked'); check.disabled = true; $$('.sort-item', list).forEach(x => { x.classList.add('ok'); x.removeAttribute('tabindex'); }); };
    if (solvedNow) { lock(); fb.append(feedback(true, { title: 'Schon gelöst.', body: 'So sieht die fertige Herleitung aus.' })); askCtx(card, { solved: true }, false); return card; }
    check.addEventListener('click', () => {
      const items = $$('.sort-item', list);
      const cur = items.map(it => +it.dataset.i);
      items.forEach(x => x.classList.remove('ok', 'bad'));
      fb.innerHTML = '';
      const bad = orderBad(cur, free);
      const mine = 'Meine Reihenfolge: ' + cur.map((si, k) => `${k + 1}. ${plain(steps[si].t)}`).join(' | ');
      if (bad === -1) {
        lock();
        card._ask.tries.push({ t: mine, ok: true });
        askCtx(card, { solved: true, feedback: 'Alle Schritte in der richtigen Reihenfolge.' });
        stamp(card, true); Sound.play('ok');
        fb.append(feedback(true, { title: mistakes ? 'Jetzt stimmt’s!' : 'Richtig hergeleitet!', body: 'Jeder Schritt verwendet nur, was vorher schon dasteht.' }));
        if (onDone) onDone(mistakes);
        return;
      }
      mistakes++;
      for (let i = 0; i < bad; i++) items[i].classList.add('ok');
      items[bad].classList.add('bad');
      const need = steps[cur[bad]].need || 'Dieser Schritt braucht etwas, das noch nicht dasteht.';
      card._ask.tries.push({ t: mine, ok: false });
      askCtx(card, { feedback: `Schritt ${bad + 1} passt hier noch nicht. ${plain(need)}` });
      fb.append(feedback(false, {
        title: bad === 0 ? 'Der Anfang stimmt noch nicht.' : `Bis Schritt ${bad} passt alles. Schritt ${bad + 1} noch nicht.`,
        body: 'Der rot markierte Schritt kann hier noch nicht kommen.', reason: need,
        hint: bad === 0 ? 'Womit fängt alles an? Mit Beobachtungen und Annahmen, nicht mit einer Rechnung.' : 'Welcher Schritt braucht **nur** das, was in den grünen Schritten schon dasteht?'
      }));
      stamp(card, false); Sound.play('no');
      if (onWrong) onWrong(mistakes);
    });
    return card;
  }

  /**
   * Lückentext als Frage-Karte. text mit [0], [1] …; gaps: [{ opts, ok, why }].
   * In jeder Lücke ergibt genau eine Option einen wahren Satz.
   */
  function gapText({ q, label = 'Lückentext', text, gaps, solvedNow = false, onDone, onWrong = null }) {
    const chosen = gaps.map(() => -1);
    const optOrder = gaps.map(g => shuffle(g.opts.map((_, i) => i)));
    let active = 0, mistakes = 0;
    const para = h('p', { class: 'gap-text' });
    const bank = h('div', { class: 'bank' });
    const fb = h('div', { class: 'stack-s' });
    const check = h('button', { class: 'btn primary', type: 'button' }, 'Lückentext prüfen');
    const ctxText = plain(text.replace(/\[(\d)\]/g, (_, d) => `[Lücke ${+d + 1}: ${gaps[+d].opts.join(' / ')}]`));
    const card = qcard({ q, label, ctx: { task: plain(q) + ' Text: ' + ctxText } });
    card.add(h('p', { class: 'muted' }, 'Tipp eine Lücke an und wähl unten im Wortkasten. Danach prüfen.'), para, bank, h('div', { class: 'row' }, check), fb);
    const btns = [];
    text.split(/\[(\d)\]/).forEach((p, k) => {
      if (k % 2 === 0) { if (p) para.append(h('span', { html: rich(p) })); return; }
      const gi = +p;
      const b = h('button', { class: 'gap', type: 'button', 'aria-label': `Lücke ${gi + 1}` }, '…');
      b.addEventListener('click', () => { active = gi; render(); Sound.play('click'); });
      btns[gi] = b; para.append(b);
    });
    function render() {
      btns.forEach((b, i) => { b.innerHTML = chosen[i] < 0 ? '…' : rich(gaps[i].opts[chosen[i]]); b.classList.toggle('active', i === active); });
      bank.innerHTML = '';
      if (check.disabled) return;
      bank.append(h('span', { class: 'pixel muted' }, `Lücke ${active + 1}:`));
      optOrder[active].forEach(oi => {
        const o = h('button', { class: 'chip', type: 'button', html: rich(gaps[active].opts[oi]), 'aria-pressed': String(chosen[active] === oi) });
        o.addEventListener('click', () => {
          chosen[active] = oi;
          btns[active].classList.remove('bad', 'ok');
          const nxt = chosen.findIndex((c, i) => c < 0 && i > active), any = chosen.findIndex(c => c < 0);
          if (nxt >= 0) active = nxt; else if (any >= 0) active = any;
          render(); Sound.play('click');
        });
        bank.append(o);
      });
    }
    const lock = () => { check.disabled = true; btns.forEach((b, i) => { b.disabled = true; b.classList.add('ok'); }); bank.innerHTML = ''; };
    if (solvedNow) { gaps.forEach((g, i) => { chosen[i] = g.ok; }); lock(); render(); fb.append(feedback(true, { title: 'Schon gelöst.' })); askCtx(card, { solved: true }, false); return card; }
    check.addEventListener('click', () => {
      fb.innerHTML = '';
      if (chosen.some(c => c < 0)) { fb.append(feedback(false, { title: 'Da fehlt noch was.', body: 'Füll zuerst alle Lücken aus.' })); return; }
      const wrong = [];
      gaps.forEach((g, i) => { btns[i].classList.remove('ok', 'bad'); if (chosen[i] === g.ok) btns[i].classList.add('ok'); else { btns[i].classList.add('bad'); wrong.push(i); } });
      const mine = gaps.map((g, k) => `Lücke ${k + 1}: ${plain(g.opts[chosen[k]])}`).join(', ');
      if (!wrong.length) {
        lock(); render();
        card._ask.tries.push({ t: mine, ok: true });
        askCtx(card, { solved: true, feedback: 'Alle Lücken richtig.' });
        stamp(card, true); Sound.play('ok');
        fb.append(feedback(true, { title: mistakes ? 'Jetzt stimmt’s!' : 'Alles richtig!' }));
        if (onDone) onDone(mistakes);
        return;
      }
      mistakes += wrong.length;
      card._ask.tries.push({ t: mine, ok: false });
      askCtx(card, { feedback: 'Falsch: ' + wrong.map(k => `Lücke ${k + 1}: ${plain(gaps[k].why)}`).join(' ') });
      stamp(card, false); Sound.play('no');
      fb.append(feedback(false, { title: `${wrong.length} Lücke${wrong.length === 1 ? '' : 'n'} noch falsch (rot).`, reason: wrong.map(i => `**Lücke ${i + 1}:** ${gaps[i].why}`).join('<br>'), hint: 'Ändere nur die roten Lücken und prüf nochmal.' }));
      active = wrong[0]; render();
      if (onWrong) onWrong(mistakes);
    });
    render();
    return card;
  }

  return { ZW, EIN, PROF, ERA, KEP, TYC, GAL, say, col, colors, spr, txt, arrow, wrap, arcPath, sunSvg, n, fitCanvas, label, arrowCv, dot, mc, solvedCard, solvedMc, seq, orderPuzzle, gapText, ERATO_DERIV };
})();
