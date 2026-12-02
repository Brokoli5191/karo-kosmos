'use strict';
/* =====================================================================
   UI-Bausteine: Kopfzeile, Prof-Blase, Warum?-Klappe, Stempel,
   Multiple Choice, Zahlenfragen, Drag & Drop, Sortierliste, Regler,
   Abschluss-Dialog. Alles per Tap/Klick bedienbar, nichts nur per Hover.
   ===================================================================== */
const reduceMotion = () => window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function topbar({ title, sub = '', back = 'karte', backLabel = 'Zurück', right = null }) {
  const bar = h('header', { class: 'topbar' },
    back ? h('button', { class: 'btn small', onclick: () => { Sound.play('click'); Router.back(back); }, 'aria-label': backLabel }, h('span', { class: 'pixel', 'aria-hidden': 'true' }, '←'), h('span', { class: 'bl' }, backLabel)) : null,
    h('div', { class: 'title', html: `${esc(title)}${sub ? `<small>${esc(sub)}</small>` : ''}` }),
    right
  );
  return bar;
}

function profSays(html, { scale = 3, who = 'Prof. Gamma', sprite = 'prof', over = null } = {}) {
  return h('div', { class: 'prof' },
    Sprites.el(sprite, scale, { alt: who, over }),
    h('div', { class: 'bubble', html: `<span class="who">${esc(who)}</span>${rich(html)}` })
  );
}

/** Warum?-Knopf mit aufklappbarer Erklärung (open: gleich aufgeklappt) */
function why(html, label = 'Warum?', open = false) {
  const id = 'why-' + Math.random().toString(36).slice(2, 8);
  const body = h('div', { class: 'why-body', id, hidden: !open, html: rich(html) });
  const btn = h('button', { class: 'why-btn', 'aria-expanded': String(!!open), 'aria-controls': id },
    h('span', { class: 'q', 'aria-hidden': 'true' }, '?'), h('span', {}, label));
  btn.addEventListener('click', () => {
    const open = btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    body.hidden = !open;
    Sound.play('click');
  });
  return h('div', { class: 'why' }, btn, body);
}

/** Stempel „RICHTIG!“ / „NOCHMAL!“ in einen Container (position:relative) drücken */
function stamp(container, ok, text) {
  if (!container) return;
  $$('.stamp:not(.stay)', container).forEach(s => s.remove());
  const s = h('div', { class: 'stamp' + (ok ? '' : ' no'), 'aria-hidden': 'true' }, text || (ok ? 'RICHTIG!' : 'NOCHMAL!'));
  container.append(s);
  Sound.play('stamp');
  setTimeout(() => s.remove(), 2300);
}

function toast(text, ms = 2200) {
  const t = h('div', { class: 'toast', role: 'status' }, text);
  document.body.append(t);
  setTimeout(() => t.remove(), ms);
}

/**
 * Rückmeldung. reason = Begründung; sie steht bei jeder Frage hinter demselben „Warum?“-Knopf –
 * bei falschen Antworten aufgeklappt, bei richtigen zum Nachlesen eingeklappt.
 */
function feedback(ok, { title, body = '', hint = '', more = '', reason = '', reasonOpen = !ok } = {}) {
  const box = h('div', { class: 'fb' + (ok ? '' : ' bad'), role: 'status' },
    h('div', { class: 'fb-h' }, title || (ok ? 'Richtig!' : 'Noch nicht.')),
    body ? h('div', { html: rich(body) }) : null,
    reason ? why(reason, 'Warum?', reasonOpen) : null,
    hint ? h('div', { class: 'hint', html: rich(hint) }) : null,
    more ? why(more, 'Warum genau?') : null,
    ok ? null : h('div', { class: 'row ask-row' }, h('button', { class: 'btn small ghost ask-btn', type: 'button', onclick: e => openAsk(e.currentTarget.closest('.q-ask')) }, 'Frag Claude'))
  );
  return box;
}

/* ---------------- Multiple Choice ----------------
   opts: [{ t, ok, why }]  · why = Erklärung, warum diese Antwort falsch (oder richtig) ist
   Bei Fehler: Begründung + Tipp, dann nochmal probieren. */
function mcq({ q, label = '', opts, hint = '', explain = '', more = '', mix = true, onDone = null, compact = false }) {
  const card = h('div', { class: 'q-card' });
  card.append(h('div', { class: 'q-text', html: (label ? `<span class="lbl">${esc(label)}</span>` : '') + rich(q) }));
  const list = h('div', { class: 'opts', role: 'group' });
  const fbSlot = h('div');
  const items = mix ? shuffle(opts) : opts.slice();
  askCtx(card, { task: q, options: items.map(o => o.t), tries: [] }, false);
  let mistakes = 0, done = false;
  const letters = 'ABCDEFG';
  items.forEach((o, idx) => {
    const b = h('button', { class: 'opt', type: 'button' },
      h('span', { class: 'key', 'aria-hidden': 'true' }, letters[idx]),
      h('span', { html: rich(o.t) }));
    b.addEventListener('click', () => {
      if (done || b.classList.contains('wrong')) return;
      fbSlot.innerHTML = '';
      card._ask.tries.push({ t: o.t, ok: !!o.ok });
      if (o.ok) {
        done = true;
        b.classList.add('right');
        $$('.opt', list).forEach(x => x.disabled = true);
        askCtx(card, { solved: true, feedback: o.why || explain || '' });
        fbSlot.append(feedback(true, { title: mistakes ? 'Jetzt stimmt’s!' : 'Richtig!', reason: o.why || explain, more }));
        stamp(card, true);
        Sound.play('ok');
        if (onDone) onDone(mistakes === 0, mistakes);
      } else {
        mistakes++;
        b.classList.add('wrong');
        b.disabled = true;
        askCtx(card, { feedback: (o.why || 'Diese Antwort passt nicht.') + (hint ? ' Tipp: ' + hint : '') });
        fbSlot.append(feedback(false, { title: 'Nicht ganz – nochmal!', reason: o.why || 'Diese Antwort passt nicht.', hint }));
        stamp(card, false);
        Sound.play('no');
      }
      if (!compact) fbSlot.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
    });
    list.append(b);
  });
  card.append(list, fbSlot, askFoot(card));
  return card;
}

/* ---------------- Zahlenfrage ----------------
   answer, tol (absolut) oder rel (relativ), checks:[{test:v=>bool, msg}] für typische Fehler */
function numq({ q, label = '', unit = '', answer, tol = null, rel = 0.02, hint = '', explain = '', solution = '', checks = [], placeholder = 'Zahl', onDone = null, countReveal = true }) {
  const card = h('div', { class: 'q-card' });
  card.append(h('div', { class: 'q-text', html: (label ? `<span class="lbl">${esc(label)}</span>` : '') + rich(q) }));
  askCtx(card, { task: q + (unit ? ` (Antwort in ${plain(unit)})` : ''), tries: [] }, false);
  const inp = h('input', { class: 'num-in', type: 'text', inputmode: 'decimal', autocomplete: 'off', placeholder, 'aria-label': 'Deine Antwort' });
  const btn = h('button', { class: 'btn primary small', type: 'button' }, 'Prüfen');
  const fbSlot = h('div', { class: 'stack-s' });
  let mistakes = 0, done = false;
  const ok = v => tol != null ? Math.abs(v - answer) <= tol : Math.abs(v - answer) <= Math.abs(answer) * rel;
  function check() {
    if (done) return;
    const qty = parseQty(inp.value);
    fbSlot.innerHTML = '';
    if (!Number.isFinite(qty.value)) {
      fbSlot.append(feedback(false, { title: 'Da fehlt eine Zahl.', body: 'Gib eine Zahl ein. Komma und Punkt gehen beide, z. B. 0,4 oder 62.5, auch 5/3 oder 1,1·10^-7.' }));
      return;
    }
    const conv = toUnit(qty, unit);
    if (conv.error) {
      fbSlot.append(feedback(false, { title: conv.error, body: unit ? `Lass die Einheit weg oder nimm eine passende (bei ${unit} z. B. auch µm, mm oder m bzw. µs, ns oder s).` : '' }));
      return;
    }
    const v = conv.value;
    const typed = inp.value.trim() + (unit && !qty.unit ? ' ' + plain(unit) : '');
    if (ok(v)) {
      done = true;
      inp.disabled = true; btn.disabled = true;
      card._ask.tries.push({ t: typed, ok: true });
      askCtx(card, { solved: true, feedback: explain || '' });
      fbSlot.append(feedback(true, { title: mistakes ? 'Jetzt stimmt’s!' : 'Richtig!', reason: explain }));
      stamp(card, true);
      Sound.play('ok');
      if (onDone) onDone(mistakes === 0, mistakes, false);
      return;
    }
    mistakes++;
    const c = checks.find(c => { try { return c.test(v); } catch (e) { return false; } });
    const step = firstStep(solution);
    card._ask.tries.push({ t: typed, ok: false });
    askCtx(card, { feedback: (c ? c.msg : (step ? 'So fängt die Rechnung an: ' + step : 'Das Ergebnis passt nicht.')) + (hint ? ' Tipp: ' + hint : '') });
    fbSlot.append(feedback(false, {
      title: 'Noch nicht – nochmal!',
      body: c ? '' : `Mit ${fmt(v, 6)}${unit ? ' ' + unit : ''} liegst du daneben.`,
      reason: c ? c.msg : (step ? 'So fängt die Rechnung an: ' + step : 'Das Ergebnis passt nicht. Rechne Schritt für Schritt mit dem Tipp unten.'),
      hint
    }));
    if (mistakes >= 2 && solution) {
      const showBtn = h('button', { class: 'btn small red', type: 'button' }, 'Lösungsweg zeigen');
      showBtn.addEventListener('click', () => {
        done = true;
        inp.disabled = true; btn.disabled = true;
        fbSlot.innerHTML = '';
        fbSlot.append(feedback(true, { title: 'Lösungsweg', body: solution, hint: countReveal ? 'Lösung angezeigt: Für diese Aufgabe gibt es keinen Stern.' : 'Lösung angezeigt: Für diese Aufgabe gibt es keine Punkte.' }));
        askCtx(card, { solved: true, shown: true, feedback: 'Lösungsweg: ' + solution });
        if (countReveal && Help.where && Help.where.mode) Progress.addReveal(Help.where.world.id, Help.where.mode.id);
        if (onDone) onDone(false, mistakes, true);
      });
      fbSlot.append(showBtn);
    }
    stamp(card, false);
    Sound.play('no');
  }
  btn.addEventListener('click', check);
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
  card.append(h('div', { class: 'num-row' }, inp, unit ? h('span', { class: 'unit', html: rich(unit) }) : null, btn), fbSlot, askFoot(card));
  return card;
}

/** Erster Rechenschritt eines Lösungswegs: Text bis zur ersten Formel, darin bis vor das zweite „=“ bzw. „≈“. */
function firstStep(sol) {
  const m = /^([^$]*)\$([^$]+)\$/.exec(String(sol || ''));
  if (!m) return '';
  let depth = 0, eqs = 0, cut = -1;
  for (let i = 0; i < m[2].length; i++) {
    const ch = m[2][i];
    if (ch === '{') depth++;
    else if (ch === '}') depth--;
    else if (depth === 0 && (ch === '=' || ch === '≈') && ++eqs === 2) { cut = i; break; }
  }
  const f = (cut > 0 ? m[2].slice(0, cut) : m[2]).trim();
  return `${m[1]}$${f}$`.trim();
}

/* ---------------- Regler ---------------- */
function slider({ id, label, min, max, step, value, show = v => fmt(v), oninput }) {
  const out = h('span', { class: 'val' }, show(value));
  const inp = h('input', { type: 'range', id, min, max, step, value });
  inp.addEventListener('input', () => { const v = parseFloat(inp.value); out.textContent = show(v); oninput && oninput(v); });
  const wrap = h('div', { class: 'slider' }, h('label', { class: 'lab', for: id }, h('span', { html: rich(label) }), out), inp);
  // Anzeige aus dem gesetzten Wert, nicht aus der (auf step gerundeten) Reglerposition
  wrap.set = v => { inp.value = v; out.textContent = show(v); };
  wrap.input = inp;
  return wrap;
}

/* ---------------- Tabs ---------------- */
function tabs(items, onPick, active = 0) {
  const bar = h('div', { class: 'tabs', role: 'tablist' });
  const btns = items.map((it, i) => {
    const b = h('button', { class: 'tab', role: 'tab', 'aria-selected': String(i === active) }, it.label, it.done ? h('span', { class: 'done-dot', title: 'geschafft' }) : null);
    b.addEventListener('click', () => { select(i); Sound.play('click'); onPick(i); });
    return b;
  });
  function select(i) { btns.forEach((b, k) => b.setAttribute('aria-selected', String(k === i))); }
  bar.append(...btns);
  bar.select = select;
  bar.markDone = i => { if (!btns[i].querySelector('.done-dot')) btns[i].append(h('span', { class: 'done-dot', title: 'geschafft' })); };
  return bar;
}

/* ---------------- Drag & Drop (Maus + Touch) ----------------
   Ziele tragen [data-drop]. Kurzer Tap ohne Bewegung ruft onTap auf. */
const DnD = {
  draggable(el, { onDrop, onTap, canDrag = () => true }) {
    el.style.touchAction = 'none';
    el.addEventListener('pointerdown', e => {
      if (e.button !== undefined && e.button > 0) return;
      if (!canDrag()) return;
      const sx = e.clientX, sy = e.clientY;
      const rect = el.getBoundingClientRect();
      const ox = sx - rect.left, oy = sy - rect.top;
      let ghost = null, hot = null, moved = false;
      try { el.setPointerCapture(e.pointerId); } catch (_) { /* egal */ }
      const move = ev => {
        const dx = ev.clientX - sx, dy = ev.clientY - sy;
        if (!moved && Math.hypot(dx, dy) < 7) return;
        if (!moved) {
          moved = true;
          ghost = el.cloneNode(true);
          ghost.classList.add('drag-ghost');
          ghost.style.width = rect.width + 'px';
          ghost.style.height = rect.height + 'px';
          document.body.append(ghost);
          el.style.opacity = '.3';
        }
        ghost.style.left = (ev.clientX - ox) + 'px';
        ghost.style.top = (ev.clientY - oy) + 'px';
        const under = document.elementFromPoint(ev.clientX, ev.clientY);
        const t = under && under.closest('[data-drop]');
        if (t !== hot) { if (hot) hot.classList.remove('drop-hot'); hot = t; if (hot) hot.classList.add('drop-hot'); }
        ev.preventDefault();
      };
      const up = () => {
        el.removeEventListener('pointermove', move);
        el.removeEventListener('pointerup', up);
        el.removeEventListener('pointercancel', up);
        if (ghost) ghost.remove();
        el.style.opacity = '';
        if (hot) hot.classList.remove('drop-hot');
        if (moved) { if (hot && onDrop) onDrop(hot); }
        else if (onTap) onTap();
      };
      el.addEventListener('pointermove', move);
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
    });
  }
};

/**
 * Erste falsche Position einer Reihenfolge (-1 = alles richtig).
 * free: Gruppen von Positionen, deren Schritte untereinander vertauscht sein dürfen, z. B. [[0, 1]].
 */
function orderBad(cur, free = []) {
  for (let i = 0; i < cur.length; i++) {
    const g = free.find(x => x.includes(i));
    if (g ? !g.includes(cur[i]) : cur[i] !== i) return i;
  }
  return -1;
}

/* ---------------- Sortierliste: Griff ziehen ODER antippen + Ziel antippen ---------------- */
function sortable(list, { onChange } = {}) {
  let picked = null;
  const items = () => $$('.sort-item', list);
  function renumber() { items().forEach((it, i) => { const n = it.querySelector('.num'); if (n) n.textContent = (i + 1) + '.'; }); }
  function changed() { renumber(); if (onChange) onChange(items()); }

  list.addEventListener('click', e => {
    if (e.target.closest('.grip')) return;
    const it = e.target.closest('.sort-item');
    if (!it || list.classList.contains('locked')) return;
    Sound.play('click');
    if (!picked) { picked = it; it.classList.add('picked'); return; }
    if (picked === it) { it.classList.remove('picked'); picked = null; return; }
    const arr = items();
    const a = arr.indexOf(picked), b = arr.indexOf(it);
    if (a < b) it.after(picked); else it.before(picked);
    picked.classList.remove('picked');
    picked = null;
    changed();
  });

  list.addEventListener('pointerdown', e => {
    const grip = e.target.closest('.grip');
    if (!grip || list.classList.contains('locked')) return;
    const it = grip.closest('.sort-item');
    e.preventDefault();
    if (picked) { picked.classList.remove('picked'); picked = null; }
    const rect = it.getBoundingClientRect();
    const oy = e.clientY - rect.top;
    const ghost = it.cloneNode(true);
    ghost.classList.add('drag-ghost');
    Object.assign(ghost.style, { width: rect.width + 'px', left: rect.left + 'px', top: rect.top + 'px' });
    document.body.append(ghost);
    it.classList.add('placeholder');
    let lastY = e.clientY, scrollStop = null;
    try { grip.setPointerCapture(e.pointerId); } catch (_) { /* egal */ }
    const place = y => {
      ghost.style.top = (y - oy) + 'px';
      const others = items().filter(x => x !== it);
      let before = null;
      for (const o of others) {
        const r = o.getBoundingClientRect();
        if (y < r.top + r.height / 2) { before = o; break; }
      }
      if (before) { if (it.nextElementSibling !== before) list.insertBefore(it, before); }
      else if (list.lastElementChild !== it) list.append(it);
    };
    scrollStop = loop(() => {
      const edge = 70;
      if (lastY < edge) window.scrollBy(0, -9);
      else if (lastY > window.innerHeight - edge) window.scrollBy(0, 9);
      else return;
      place(lastY);
    });
    const move = ev => { lastY = ev.clientY; place(ev.clientY); ev.preventDefault(); };
    const up = () => {
      grip.removeEventListener('pointermove', move);
      grip.removeEventListener('pointerup', up);
      grip.removeEventListener('pointercancel', up);
      scrollStop();
      ghost.remove();
      it.classList.remove('placeholder');
      changed();
    };
    grip.addEventListener('pointermove', move);
    grip.addEventListener('pointerup', up);
    grip.addEventListener('pointercancel', up);
  });
  renumber();
  return { renumber, items };
}

/* ---------------- Konfetti aus Pixeln ---------------- */
function confetti() {
  if (reduceMotion()) return;
  const cv = h('canvas', { class: 'confetti' });
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
  document.body.append(cv);
  const ctx = cv.getContext('2d');
  const cols = ['#2a46c9', '#d8343a', '#ffd43b', '#55b04f', '#7d9bf2'];
  const ps = Array.from({ length: 90 }, () => ({
    x: innerWidth / 2 + (Math.random() - .5) * 120, y: innerHeight * .35,
    vx: (Math.random() - .5) * 520, vy: -Math.random() * 520 - 160,
    s: 4 + Math.floor(Math.random() * 3) * 2, c: cols[Math.floor(Math.random() * cols.length)]
  }));
  let t = 0;
  const stop = loop(dt => {
    t += dt;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    for (const p of ps) {
      p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      ctx.fillStyle = p.c;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s);
    }
    if (t > 2.2) { stop(); cv.remove(); }
  });
}

/* ---------------- Abschluss eines Modus ---------------- */
function finishMode(worldId, modeId, stars, { msg = '' } = {}) {
  // Jede gezeigte Lösung kostet einen Stern (bis 0). Die Schularbeit wertet das selbst über Punkte.
  const shown = Progress.reveals(worldId, modeId);
  if (shown) {
    stars = Math.max(0, stars - shown);
    msg = (msg ? msg + ' ' : '') + `(${shown === 1 ? 'Eine Lösung' : shown + ' Lösungen'} angezeigt: ${shown === 1 ? 'ein Stern' : shown + ' Sterne'} weniger.)`;
    Store.data.parts[Progress.revealKey(worldId, modeId)] = { t: Date.now() };
  }
  const res = Progress.complete(worldId, modeId, stars);
  if (typeof FbDock !== 'undefined') FbDock.refresh();
  const w = WORLDS[worldId];
  const m = w.modes.find(x => x.id === modeId);
  Sound.play('win');
  confetti();
  const formulas = allFormulas().filter(f => res.newFormulas.includes(f.id));
  const box = h('div', { class: 'modal tape stack center' },
    h('h2', { class: 'ink' }, 'Geschafft!'),
    h('div', { html: starsHTML(stars, 3, true) }),
    h('p', { html: rich(msg || `Du hast **${esc(m.title)}** abgeschlossen.`) }),
    res.improved && !res.firstTime ? h('p', { class: 'muted' }, 'Neuer Bestwert!') : null,
    formulas.length ? h('div', { class: 'note stack-s', style: { textAlign: 'left' } },
      h('div', { class: 'pixel ink' }, formulas.length === 1 ? 'Neu im Formelheft:' : 'Neu im Formelheft:'),
      ...formulas.map(f => h('div', { html: `<b>${esc(f.title)}</b>${f.tex ? TeX.block(f.tex) : ''}` }))
    ) : null,
    h('div', { class: 'row', style: { justifyContent: 'center' } },
      h('button', { class: 'btn primary', onclick: () => Router.back(worldId) }, 'Zur Welt ' + w.num),
      formulas.length ? h('button', { class: 'btn', onclick: () => Router.go('formelheft') }, 'Formelheft') : null,
      h('button', { class: 'btn ghost', onclick: () => Overlay.closeAll() }, 'Hier bleiben')
    )
  );
  Overlay.open(box);
  return res;
}

/** Sterne aus Fehlerzahl: 0..a → 3, ..b → 2, sonst 1 */
function starsFrom(mistakes, a = 0, b = 2) { return mistakes <= a ? 3 : mistakes <= b ? 2 : 1; }

/** Sicheres Canvas mit DPR-Skalierung, passt sich der Breite an */
function makeCanvas(parent, aspect = .75, maxH = 520) {
  const cv = h('canvas', { class: 'px stage-cv' });
  parent.append(cv);
  const ctx = cv.getContext('2d');
  const state = { w: 0, h: 0, dpr: 1 };
  function fit() {
    const w = Math.max(200, parent.clientWidth);
    const hh = Math.min(maxH, Math.round(w * aspect));
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    cv.width = Math.round(w * dpr); cv.height = Math.round(hh * dpr);
    cv.style.width = w + 'px'; cv.style.height = hh + 'px';
    Object.assign(state, { w, h: hh, dpr });
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
  }
  fit();
  let ro = null;
  if (window.ResizeObserver) { ro = new ResizeObserver(() => fit()); ro.observe(parent); }
  else window.addEventListener('resize', fit);
  state.ctx = ctx; state.cv = cv;
  state.dispose = () => { if (ro) ro.disconnect(); else window.removeEventListener('resize', fit); };
  return state;
}

/** CSS-Variable als Farbe lesen (für Canvas, damit Tag/Nacht passt) */
function cssVar(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || '#000'; }

/* =====================================================================
   „Frag Claude“: Kontext zu genau der Frage, bei der du gerade bist.
   Jede Frage-Karte (mcq, numq, qcard) trägt ihren eigenen Kontext und
   einen eigenen Knopf. Der Knopf oben nimmt die Frage, die gerade am
   Bildschirm steht. Zustand außerhalb von Fragen (Regler, Simulator)
   melden Modi über ctx.setHelp({ task, answer, feedback, values }).
   Claude kennt das Spiel nicht: mitgeschickt werden nur Thema, Aufgabe,
   Antwortmöglichkeiten, Werte, deine Antworten und die Rückmeldung.
   ===================================================================== */
const Help = {
  cur: {}, where: null, last: null,
  reset(where = null) { this.cur = {}; this.where = where; this.last = null; },
  /** Modus-Kontext (Simulator, Regler, eigene Aufgaben ohne Karte). values kommen auch zu Karten mit. */
  set(o) { Object.assign(this.cur, o || {}); },
  /** Diese Frage-Karte wurde gerade benutzt oder gezeigt. */
  touch(card) { if (card) this.last = card; },
  /** Die Frage am Bildschirm: größter sichtbarer Anteil, bei Gleichstand die zuletzt benutzte. */
  pick() {
    const app = document.getElementById('app');
    if (!app) return null;
    const bar = app.querySelector('.topbar');
    const top = bar ? Math.max(0, bar.getBoundingClientRect().bottom) : 0;
    const vh = window.innerHeight || document.documentElement.clientHeight || 0;
    let best = null, bestVis = 0;
    for (const c of $$('.q-ask', app)) {
      if (!c.getClientRects().length) continue; // versteckt (andere Frage im Stapel)
      const r = c.getBoundingClientRect();
      const vis = Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, top));
      if (vis > bestVis + 2 || (best && Math.abs(vis - bestVis) <= 2 && c === this.last)) { best = c; bestVis = vis; }
    }
    if (best && bestVis >= 24) return best;
    const l = this.last;
    return l && l.isConnected && l.getClientRects().length ? l : null;
  }
};

/**
 * Kontext einer Frage-Karte setzen oder ergänzen:
 * { task, options:[…], tries:[{ t, ok }], solved, shown, feedback, values:{…} }.
 * touch = Karte gilt als „gerade benutzt“ (bei Antworten immer).
 */
function askCtx(card, o, touch = true) {
  if (!card) return card;
  card._ask = Object.assign(card._ask || { tries: [] }, o || {});
  card.classList.add('q-ask');
  if (touch) Help.touch(card);
  return card;
}
/** Fußzeile einer Frage-Karte: eigener Knopf „Frag Claude“ zu genau dieser Frage. */
function askFoot(card) {
  return h('div', { class: 'q-foot' }, h('button', { class: 'btn small ghost q-ask-btn', type: 'button', onclick: () => openAsk(card) }, 'Frag Claude'));
}
/**
 * Frage-Karte für eigene Aufgaben (Drag & Drop, Zuordnen, Erklär-Fragen …):
 * qcard({ q, label, ctx }) → Karte mit Fragetext und Frag-Claude-Knopf.
 * Inhalt mit card.add(...) einfügen; Antworten mit askCtx(card, { tries, solved, feedback }) nachtragen.
 */
function qcard({ q, label = '', ctx = {} } = {}) {
  const card = h('div', { class: 'q-card' });
  card.append(h('div', { class: 'q-text', html: (label ? `<span class="lbl">${esc(label)}</span>` : '') + rich(q) }));
  const foot = askFoot(card);
  card.append(foot);
  askCtx(card, Object.assign({ task: q, tries: [] }, ctx), false);
  card.add = (...els) => { for (const el of els.flat()) if (el) card.insertBefore(el, foot); return card; };
  return card;
}

/**
 * Eine Frage pro Screen. steps.add(karte) hängt eine Frage an; sichtbar ist immer nur eine.
 * Blättern mit „Zurück“/„Weiter“ (kein Wischen). Neue Fragen erscheinen erst nach „Weiter“
 * (der Knopf leuchtet), damit die Rückmeldung der gelösten Frage in Ruhe gelesen werden kann.
 * add(card, { go: true }) springt sofort hin. total = bekannte Gesamtzahl (für „Frage 2 von 5“).
 */
function qSteps({ label = 'Frage', total = 0 } = {}) {
  const stage = h('div', { class: 'qsteps-stage' });
  const prev = h('button', { class: 'btn small', type: 'button' }, '← Zurück');
  const pos = h('span', { class: 'qsteps-pos pixel', 'aria-live': 'polite' });
  const next = h('button', { class: 'btn small primary', type: 'button' }, 'Weiter →');
  const nav = h('div', { class: 'qsteps-nav' }, prev, pos, next);
  const el = h('div', { class: 'qsteps' }, stage, nav);
  const cards = [];
  let i = -1;
  function show(k, scroll = true) {
    if (!cards.length) return;
    i = clamp(k, 0, cards.length - 1);
    cards.forEach((c, j) => { c.hidden = j !== i; });
    const n = Math.max(total, cards.length);
    pos.textContent = `${label} ${i + 1} von ${n}`;
    prev.disabled = i === 0;
    next.disabled = i >= cards.length - 1;
    next.classList.toggle('pulse', !next.disabled);
    nav.hidden = n < 2;
    Help.touch(cards[i]);
    if (scroll && el.isConnected) el.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
  }
  prev.addEventListener('click', () => { Sound.play('click'); show(i - 1); });
  next.addEventListener('click', () => { Sound.play('click'); show(i + 1); });
  return {
    el,
    add(card, { go = false } = {}) {
      cards.push(card);
      stage.append(card);
      if (go || i < 0) show(cards.length - 1, i >= 0); else show(i, false);
      return card;
    },
    show,
    get index() { return i; },
    get count() { return cards.length; },
    cards
  };
}

/** HTML/Mini-TeX → lesbarer Klartext */
function plain(s) {
  let t = String(s == null ? '' : s).replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '');
  t = t.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  for (let k = 0; k < 4; k++) {
    t = t.replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)').replace(/\\sqrt\{([^{}]*)\}/g, '√($1)').replace(/\\text\{([^{}]*)\}/g, '$1');
  }
  t = t.replace(/\\[,;]/g, ' ').replace(/\\\\/g, '; ').replace(/\^\{([^{}]*)\}/g, '^$1').replace(/_\{([^{}]*)\}/g, '_$1');
  return t.replace(/[{}$]|\*\*|==/g, '').replace(/\s+/g, ' ').trim();
}

const ASK_URL_MAX = 2000;
const askUrl = text => 'https://claude.ai/new?q=' + encodeURIComponent(text);
const ASK_LEVEL = 'Ich lerne für eine Physik-Schularbeit (Oberstufe, Österreich).';

/** Text für Claude: deine Frage, Thema, Aufgabe, Möglichkeiten, Werte, deine Antworten, Rückmeldung. */
function askText(question, card = null) {
  const own = String(question || '').trim();
  const a = card && card._ask ? card._ask : null;
  const m = Help.cur || {};
  const w = Help.where && Help.where.world;
  const cut = (x, n) => (x.length > n ? x.slice(0, Math.max(0, n - 1)) + '…' : x);
  const vals = Object.assign({}, m.values || {}, (a && a.values) || {});
  const valStr = Object.entries(vals).map(([k, v]) => `${plain(k)} = ${plain(v)}`).join(', ');
  const task = plain(a ? a.task : m.task);
  const opts = a && a.options ? a.options.map((o, k) => `${'ABCDEFGH'[k] || '-'}) ${plain(o)}`) : [];
  const tries = a ? (a.tries || []) : (m.answer ? [{ t: m.answer, ok: null }] : []);
  const fb = plain(a ? a.feedback : m.feedback);
  const solved = !!(a && a.solved);
  const tail = own ? `${ASK_LEVEL} Erklär es mir bitte verständlich.`
    : solved ? `${ASK_LEVEL} Erklär mir bitte verständlich, warum die richtige Antwort stimmt und was dahintersteckt.`
      : tries.length ? `${ASK_LEVEL} Erklär mir bitte verständlich, was an meiner Antwort nicht stimmt und wie ich auf die richtige Lösung komme.`
        : `${ASK_LEVEL} Erklär mir bitte verständlich, worum es bei dieser Aufgabe geht und wie ich sie lösen kann.`;
  const build = (tl, ol, fl) => {
    const L = [];
    if (own) L.push('Meine Frage: ' + own, '');
    if (w) L.push('Thema: ' + w.full);
    if (task) L.push('Aufgabe: ' + cut(task, tl));
    if (opts.length) L.push('Antwortmöglichkeiten: ' + opts.map(o => cut(o, ol)).join(' | '));
    if (valStr) L.push('Werte: ' + cut(valStr, 300));
    if (tries.length) L.push((tries.length > 1 ? 'Meine Antworten: ' : 'Meine Antwort: ') + tries.map(t => `„${cut(plain(t.t), 160)}“${t.ok === true ? ' (richtig)' : t.ok === false ? ' (falsch)' : ''}`).join(', '));
    if (a && a.shown) L.push('Den Lösungsweg habe ich mir anzeigen lassen.');
    if (fb) L.push((solved ? 'Erklärung dazu: ' : 'Rückmeldung: ') + cut(fb, fl));
    L.push('', tail);
    return L.join('\n');
  };
  // Kürzen, bis der Link passt: zuerst Rückmeldung und Möglichkeiten, die Aufgabe zuletzt
  let tl = 1400, ol = 220, fl = 700, text = build(tl, ol, fl);
  for (let k = 0; k < 10 && askUrl(text).length > ASK_URL_MAX; k++) {
    fl = Math.max(160, Math.floor(fl * .7));
    ol = Math.max(60, Math.floor(ol * .8));
    if (k > 2) tl = Math.max(300, Math.floor(tl * .8));
    text = build(tl, ol, fl);
  }
  return text;
}

async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch (e) { /* Fallback */ }
  const ta = h('textarea', { style: { position: 'fixed', opacity: '0' } });
  ta.value = text; document.body.append(ta); ta.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
  ta.remove();
  return ok;
}

/** card = Frage-Karte (Knopf in der Karte); ohne card nimmt der Knopf oben die Frage am Bildschirm. */
function openAsk(card) {
  const target = card && card.isConnected ? card : Help.pick();
  const q = h('textarea', { class: 'answer', id: 'ask-q', maxlength: '600', placeholder: 'Was verstehst du nicht? (darf auch leer bleiben, höchstens 600 Zeichen)' });
  const pre = h('pre', { class: 'ask-ctx' });
  const aboutTask = target && target._ask ? plain(target._ask.task) : '';
  const about = aboutTask
    ? h('p', { class: 'ask-about' }, h('b', {}, 'Zu dieser Frage: '), aboutTask.length > 150 ? aboutTask.slice(0, 149) + '…' : aboutTask)
    : h('p', { class: 'ask-about' }, h('b', {}, 'Zu dieser Seite: '), 'keine einzelne Frage gewählt. Tipp: Jede Frage hat unten einen eigenen Knopf „Frag Claude“.');
  const webBtn = h('button', { class: 'btn primary block', onclick: () => go('web') }, 'In Claude öffnen (Browser)');
  const appBtn = h('button', { class: 'btn block', onclick: () => go('app') }, 'In der Claude-App öffnen');
  const longNote = h('p', { class: 'muted', hidden: true }, 'Zu lang für einen Link. Kopier den Text und füg ihn in Claude ein.');
  const upd = () => {
    const text = askText(q.value, target);
    pre.textContent = text;
    const tooLong = askUrl(text).length > ASK_URL_MAX;
    webBtn.hidden = appBtn.hidden = tooLong;
    longNote.hidden = !tooLong;
  };
  q.addEventListener('input', upd);
  const go = async kind => {
    const text = askText(q.value, target);
    const url = askUrl(text);
    const linkOk = url.length <= ASK_URL_MAX;
    // Fenster sofort im Klick öffnen (Popup-Blocker), erst danach kopieren
    if (kind === 'web' && linkOk) window.open(url, '_blank', 'noopener');
    if (kind === 'app' && linkOk) location.href = 'claude://claude.ai/new?q=' + encodeURIComponent(text);
    const ok = await copyText(text);
    toast(ok ? (kind === 'copy' || !linkOk ? 'Kontext kopiert – in Claude einfügen' : 'Kontext kopiert – falls das Feld leer ist, einfach einfügen') : 'Kopieren ging nicht – Text unten markieren und kopieren', 3200);
  };
  upd();
  const box = h('div', { class: 'modal stack ask-sheet' },
    h('h2', { class: 'ink' }, 'Frag Claude'),
    about,
    h('label', { class: 'pixel', for: 'ask-q' }, 'Deine Frage'), q,
    h('details', {}, h('summary', {}, 'Kontext anzeigen (wird mitgeschickt)'), pre),
    h('div', { class: 'stack-s' }, webBtn, appBtn, longNote,
      h('button', { class: 'btn ghost block', onclick: () => go('copy') }, 'Nur kopieren')),
    h('button', { class: 'btn small ghost', onclick: () => Overlay.closeAll() }, 'Schließen'));
  Overlay.open(box);
}
