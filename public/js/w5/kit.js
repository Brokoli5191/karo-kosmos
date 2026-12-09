'use strict';
/* =====================================================================
   Welt 5 · gemeinsame Bausteine
   SVG- und Canvas-Hilfen, Spektralfarben, Frage-Karten aus Beschreibungen
   und die Fragen-Folge eines Modus (eine Frage pro Screen, Zwischenstand,
   Fehlversuche sofort gezählt, Abschluss) auf Basis von qFlow und liveMiss.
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
  /** Zahlen zählen hoch, wenn ein „?“ aufgedeckt wird. Reine Anzeige: Der Text steht schon fest, am Ende steht genau er da.
      prev = Texte der .big-num vor dem Neuaufbau; box._hold verhindert, dass ein Neuaufbau die Zählung überschreibt. */
  function reveal(box, prev) {
    if (typeof Fx === 'undefined' || !Fx.countUp || !box) return;
    [...box.querySelectorAll('.big-num')].forEach((el, i) => {
      const m = /^(-?\d+(?:,\d+)?)(\D.*)?$/.exec(el.textContent);
      if (prev[i] !== '?' || !m) return;
      const to = parseFloat(m[1].replace(',', '.')), dec = m[1].includes(',') ? m[1].split(',')[1].length : 0, tail = m[2] || '';
      if (!Number.isFinite(to)) return;
      box._hold = performance.now() + 700;
      Fx.countUp(el, 0, to, { ms: 600, fmt: v => v.toFixed(dec).replace('.', ',') + tail });
    });
  }
  /** Bonus-Schild: Bonus ist sichtbar markiert und nie Pflicht */
  const bonus = (text = 'Bonus') => h('span', { class: 'w5-bonus' }, text);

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
  /** Farben fürs Canvas. Der Weltakzent steht auf #app (nicht auf :root), darum eigens auslesen. */
  function colors() {
    const r = getComputedStyle(document.documentElement), app = document.getElementById('app');
    const v = n => r.getPropertyValue(n).trim() || '#000';
    return {
      text: v('--text'), ink: v('--ink'), red: v('--red'), pencil: v('--pencil'), sheet: v('--sheet'),
      paper: v('--paper'), grid: v('--grid'), ok: v('--ok'), beam: v('--beam'), water: v('--water'),
      note: v('--note'), inkWash: v('--ink-wash'), redWash: v('--red-wash'),
      accent: (app && getComputedStyle(app).getPropertyValue('--w-accent').trim()) || v('--ink'),
      dark: typeof Theme !== 'undefined' && Theme.isDark ? Theme.isDark() : false
    };
  }
  /** In jedem draw() holen: neu gelesen, sobald das Thema wechselt (auch „automatisch“ mit dem System). */
  let palKey = '', pal = null;
  function palette() {
    const dark = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    const key = (document.documentElement.getAttribute('data-theme') || '') + (dark ? '|dunkel' : '|hell');
    if (!pal || key !== palKey) { pal = colors(); palKey = key; }
    return pal;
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
   * lines: [{ nm, name }]. Gibt { svg, X(nm) } zurück.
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

  /* ---------------- Regler ---------------- */
  /**
   * Feinknöpfe unter einem Regler: Am Handy ist ein Zielwert mit dem Regler allein kaum zu treffen.
   * fine([schritt…], betrag → Text, () => aktueller Wert, neuerWert => setzen)
   */
  function fine(steps, show, get, set) {
    const row = h('div', { class: 'row w5-fine' });
    for (const s of steps) {
      const b = h('button', { class: 'btn small', type: 'button', 'aria-label': (s < 0 ? 'um ' : 'um +') + show(Math.abs(s)) + (s < 0 ? ' weniger' : ' mehr') }, (s < 0 ? '−' : '+') + show(Math.abs(s)));
      b.addEventListener('click', () => { set(get() + s); Sound.play('click'); });
      row.append(b);
    }
    return row;
  }

  /* ---------------- Frage-Karten ---------------- */
  /** Notiz unter einer gelösten Frage (z. B. „Und umgekehrt?“): erscheint erst nach dem Lösen. */
  const afterNote = html => h('div', { class: 'note w5-after', html: rich(html) });
  /**
   * Frage-Karte aus einer Beschreibung S (eine Frage pro Screen):
   * S.kind 'mcq' (opts, hint, more, grid) · 'num' (unit, answer, tol, rel, hint, explain, solution, checks, doneValue)
   * · 'order' (steps, free, okText) · 'gap' (text, gaps) · 'custom' (make(done, next) → Karte).
   * Gemeinsam: q, label, task (eigenständige Aufgabe für Claude, ohne Spielangaben), values (Werte für Claude),
   * lab (true: die Regler-Werte aus ctx.setHelp gehören dazu), pre() (Szene nach dem Fragetext),
   * after (Notiz, die erst nach dem Lösen erscheint).
   * next() wird genau einmal gerufen, sobald die Frage gelöst ist.
   */
  function card(S, done, next) {
    let fired = false, c = null;
    const solved = () => {
      if (fired) return;
      fired = true;
      if (S.after && c) c.add(afterNote(S.after));
      if (next) next();
    };
    const common = { q: S.q, label: S.label || '', task: S.task || '', done };
    if (S.kind === 'mcq') {
      c = mcq(Object.assign(common, { opts: S.opts, hint: S.hint || '', more: S.more || '', grid: !!S.grid, onDone: solved }));
    } else if (S.kind === 'num') {
      c = numq(Object.assign(common, {
        unit: S.unit || '', answer: S.answer, tol: S.tol == null ? null : S.tol, rel: S.rel || .02, hint: S.hint || '',
        explain: S.explain || '', solution: S.solution || '', checks: S.checks || [], placeholder: S.placeholder || 'Zahl',
        doneValue: S.doneValue || (Number.isFinite(S.answer) ? fmtSig(S.answer, 4) : ''), onDone: solved
      }));
    } else if (S.kind === 'order') {
      c = orderq(Object.assign(common, { steps: S.steps, free: S.free || [], okText: S.okText || 'Jeder Schritt folgt aus dem vorherigen.', onSolved: solved }));
    } else if (S.kind === 'gap') {
      c = gapq(Object.assign(common, { text: S.text, gaps: S.gaps, onSolved: solved }));
    } else {
      c = S.make(done, solved);
    }
    if (S.pre) c.insertBefore(S.pre(), c.children[1] || null);
    askCtx(c, Object.assign({ lab: !!S.lab }, S.values ? { values: S.values } : {}), false);
    if (done && S.after) c.add(afterNote(S.after));
    return c;
  }

  /**
   * Fragen-Folge eines Modus mit Zwischenstand in parts['w5/<mode>'] = { n, at, mistakes, …extra() }.
   * steps = Beschreibungen für card(). Fehlversuche in offenen Karten zählt liveMiss sofort (F.miss) und speichert sie.
   * onShow(i, F) meldet, welche Frage gerade am Schirm steht (auch nach jeder gelösten Frage), z. B. damit ein Labor
   * mitschaltet oder Werte erst nach dem Lösen zeigt. F.open(i) = Frage i ist noch nicht gelöst.
   * Nach „Fertig“: ctx.finish, Progress.clearPart, danach wird nichts mehr gespeichert.
   * Kommt man nach dem Abschluss ohne Zwischenstand zurück, stehen alle Fragen gelöst da (readOnly, nichts wird
   * gespeichert) und „Nochmal von vorne“ startet frisch. review: false (Zufallsaufgaben): Dann beginnt der Modus mit
   * neuen Zahlen, der beste Stern-Stand bleibt.
   */
  function flow({ ctx, mode, steps, label = 'Frage', stars = [1, 3], msg, extra = null, review = true, fresh = false, onShow = null }) {
    const total = steps.length;
    const key = 'w5/' + mode;
    const saved = fresh ? {} : (Store.data.parts[key] || {});
    const has = Number.isInteger(saved.n);
    const F = { saved, has, mistakes: has ? Math.max(0, +saved.mistakes || 0) : 0, ended: false, n: 0, at: null, steps };
    F.readOnly = !has && !fresh && review && ctx.done();
    F.tally = h('p', { class: 'muted w5-tally', 'aria-live': 'polite' });
    const showTally = () => { F.tally.textContent = F.readOnly ? 'Schon geschafft: alle Fragen gelöst.' : F.mistakes ? `${F.mistakes} Fehlversuch${F.mistakes === 1 ? '' : 'e'}` : 'Noch kein Fehler.'; };
    F.persist = () => {
      if (F.ended || F.readOnly) return;
      Store.data.parts[key] = Object.assign({}, extra ? extra() : {}, { n: F.n, at: Number.isInteger(F.at) ? F.at : 0, mistakes: F.mistakes });
      Store.save();
    };
    F.miss = m => { if (!m || F.ended) return; F.mistakes += m; showTally(); F.persist(); };
    F.open = i => i >= F.n;
    F.n = has ? clamp(Math.floor(saved.n), 0, total) : F.readOnly ? total : 0;
    F.at = has ? saved.at : null;
    const shown = i => { if (onShow) onShow(i, F); };
    const Q = qFlow({
      label, total, solved: F.n, at: F.at,
      make: (j, done, next) => { const el = card(steps[j], done, next); if (!done) liveMiss(el, F.miss); return el; },
      save: s => { F.n = s.n; F.at = s.at; F.persist(); shown(s.at); },
      onAll: (last, isFresh) => {
        if (F.readOnly && !isFresh) {
          last.add(h('div', { class: 'note stack-s' }, h('div', { html: rich('**Alles gelöst.** Du kannst jede Frage mit „Zurück“ nochmal ansehen und dazu Claude fragen.') }),
            h('div', { class: 'row' }, h('button', { class: 'btn small', type: 'button', onclick: () => { Sound.play('click'); Store.data.parts[key] = { n: 0, at: 0, mistakes: 0 }; Store.save(); Router.render(); } }, 'Nochmal von vorne'))));
          return;
        }
        const fin = h('button', { class: 'btn primary', type: 'button' }, 'Fertig');
        fin.addEventListener('click', () => {
          if (F.ended) return;
          F.ended = true;
          fin.disabled = true;
          ctx.finish(starsFrom(F.mistakes, stars[0], stars[1]), msg(F.mistakes));
          Progress.clearPart('w5', mode);
        });
        last.add(h('div', { class: 'row' }, fin));
        if (isFresh) setTimeout(() => fin.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' }), 60);
      }
    });
    F.el = Q.el; F.st = Q.st; F.q = Q;
    showTally();
    shown(Q.st.index);
    return F;
  }

  /**
   * Auftrag am Regler („Stell … so ein“): Karte mit Prüfknopf.
   * test() → true/false, ok() / bad() → Text, answer() → kurze Beschreibung der Einstellung (für Claude),
   * extra = Regler in der Karte, done = schon gelöst (doneText zeigt das Ergebnis).
   */
  function sliderCard({ q, label = 'Auftrag', task, test, ok, bad, hint = '', answer, onDone, extra = null, done = false, doneText = '' }) {
    const card = qcard({ q, label, ctx: task ? { task } : {} });
    const res = h('div', { class: 'stack-s' });
    const btn = h('button', { class: 'btn primary', type: 'button' }, 'Einstellung prüfen');
    if (extra) card.add(extra);
    card.add(h('div', { class: 'row' }, btn), res);
    let solvedNow = false;
    if (done) {
      solvedNow = true; btn.disabled = true;
      askCtx(card, { tries: [{ t: plain(doneText), ok: true }], solved: true, feedback: plain(doneText) }, false);
      res.append(feedback(true, { title: 'Schon gelöst.', body: doneText }));
      return card;
    }
    let mistakes = 0;
    btn.addEventListener('click', () => {
      if (solvedNow) return;
      res.innerHTML = '';
      const a = answer ? answer() : '';
      if (test()) {
        solvedNow = true; btn.disabled = true;
        askTry(card, a, true, { solved: true, feedback: plain(ok()) });
        res.append(feedback(true, { title: mistakes ? 'Jetzt stimmt’s!' : 'Richtig eingestellt!', body: ok() }));
        stamp(card, true);
        if (onDone) onDone(mistakes);
      } else {
        mistakes++;
        askTry(card, a, false, { feedback: plain(bad()) + (hint ? ' Tipp: ' + plain(hint) : '') });
        res.append(feedback(false, { title: 'Noch nicht.', reason: bad(), hint }));
        stamp(card, false);
      }
    });
    return card;
  }

  /* ---------------- Wiederholung (Welt 10) ---------------- */
  /**
   * Schritte eines Modus für registerReview, nach Art sortiert. Dabei sind nur Schritte, die einen Quellmodus m tragen
   * (dieselben Objekte, keine Kopie). Ohne m bleibt ein Schritt im Modus: Er verweist auf Labor, Diagramm, Abspielen
   * oder auf die vorige Frage.
   */
  function poolOf(steps) {
    const of = k => steps.filter(S => S && S.m && S.kind === k);
    return { mcq: of('mcq'), num: of('num'), order: of('order'), gap: of('gap') };
  }

  return { ZW_OVER, WHO, say, bonus, spr, txt, arrow, wrap, crestsSvg, colors, palette, rr, arrowCv, label, NUM, nmRGB, nmColor, specStrip, fine, reveal, afterNote, card, flow, sliderCard, poolOf };
})();
