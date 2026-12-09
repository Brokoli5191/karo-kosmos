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
    right,
    typeof musicBtn === 'function' ? musicBtn() : null,
    typeof soundBtn === 'function' ? soundBtn() : null
  );
  return bar;
}

/**
 * Prof-Sprechblase. side: 'left' (Figur links, Standard), 'right' (Figur rechts) oder 'top' (Figur über der Blase).
 * Umriss, Füllung, Versatzschatten und Zipfel sind EIN SVG-Pfad (BubbleTail): kein Loch, keine Doppellinie am Ansatz.
 * Wo der Zipfel sitzt, ergibt sich aus der tatsächlichen Lage der Figur – auch wenn ein Layout sie umstellt.
 */
function profSays(html, { scale = 3, who = 'Prof. Gamma', sprite = 'prof', over = null, side = 'left', type = true, onNext = null } = {}) {
  const fig = Sprites.el(sprite, scale, { alt: who, over });
  if (fig) { fig.dataset.sprite = sprite; fig.classList.add('prof-fig'); }
  const bubble = h('div', { class: 'bubble', html: `<span class="who">${esc(who)}</span>${rich(html)}` });
  const box = h('div', { class: 'prof' + (side !== 'left' ? ' side-' + side : '') }, fig, bubble);
  BubbleTail.attach(box);
  if (type) Typewriter.run(bubble, { fig, onNext });
  else if (onNext) Typewriter.arrow(bubble, onNext);
  return box;
}

/* ---------------- Schreibmaschine für Sprechblasen ----------------
   Text erscheint mit 50 Zeichen/s (dezent 100), das Layout steht von Anfang an (noch nicht getippte Zeichen sind
   unsichtbar, nicht abwesend). Pro Zeichen ein leises Blip in der Tonhöhe der Figur, der Mund (talk) läuft mit.
   Ein Tipp auf Blase oder Figur zeigt sofort alles. Stufe „aus“ oder Einstellung „Text sofort“: kein Effekt.
   Formeln, Bilder und andere Bausteine erscheinen als Ganzes. Screenreader lesen von Anfang an den ganzen Text. */
const Typewriter = (() => {
  const voice = { prof: 1, einstein: 1.15, karo: 1.3, michelson: .95, morley: .85, w5sani: 1.25, w7resi: 1.1, w8foucault: .9, w9erato: .8, w9tycho: .85, w9galilei: 1, w9kepler: 1.05 };
  const INLINE = /^(B|STRONG|EM|I|U|SPAN|A|MARK|SMALL|SUB|SUP|Q|ABBR)$/;
  const atomic = el => !INLINE.test(el.tagName) || el.classList.contains('m') || el.classList.contains('fx') || el.classList.contains('who') || el.hasAttribute('data-atom');
  const instant = () => (typeof Fx !== 'undefined' && Fx.level() === 'aus') || !!(Store.data.settings && Store.data.settings.textInstant);
  /** Weiter-Pfeil unten rechts (blinkt; Tipp = onNext) */
  function arrow(bubble, onNext) {
    if (!bubble || bubble.querySelector('.tw-next')) return;
    const b = h('button', { class: 'tw-next', type: 'button', 'aria-label': 'Weiter', html: Sprites.img('arrowNext', 3) });
    b.addEventListener('click', e => { e.stopPropagation(); if (typeof onNext === 'function') onNext(); });
    bubble.append(b);
    const im = b.querySelector('img');
    if (im && typeof Anim !== 'undefined' && Anim.has('arrowNext.bob')) Anim.play(im, 'arrowNext.bob', { loop: true });
  }
  function run(bubble, { fig = null, cps = 50, onNext = null, onDone = null } = {}) {
    if (!bubble) return { finish() {} };
    const units = [];
    // Einheiten sammeln: Textknoten (zeichenweise) und Bausteine (als Ganzes)
    const walk = node => {
      for (const n of [...node.childNodes]) {
        if (n.nodeType === 3) { if (n.data.trim() || n.data.length) units.push({ text: n }); }
        else if (n.nodeType === 1) { if (n.classList.contains('who') || n.classList.contains('sr-only')) continue; if (atomic(n)) units.push({ el: n }); else walk(n); }
      }
    };
    walk(bubble);
    const total = units.reduce((s, u) => s + (u.text ? u.text.data.length : 3), 0);
    const done = () => { if (onNext) arrow(bubble, onNext); if (onDone) try { onDone(); } catch (e) { console.error(e); } };
    if (instant() || total < 2 || typeof Ticker === 'undefined') { done(); return { finish() {}, get typing() { return false; } }; }
    // Screenreader: ganzer Text sofort, getippter Teil nur fürs Auge
    const sr = h('span', { class: 'sr-only' }, bubble.textContent.replace(/\s+/g, ' ').trim());
    const holders = [];
    for (const u of units) {
      if (u.text) {
        const full = u.text.data, rest = h('span', { class: 'tw-h', 'aria-hidden': 'true' }, full);
        u.text.data = ''; u.full = full; u.rest = rest; u.text.after(rest); holders.push(rest);
      } else { u.el.classList.add('tw-h'); }
    }
    bubble.setAttribute('aria-busy', 'true');
    bubble.prepend(sr);
    const f = fig && fig.dataset ? (fig.dataset.fig || fig.dataset.spr) : '';
    const pitch = (voice[f] || 1) * (fig && fig.dataset && fig.dataset.over ? .92 : 1);
    let talking = null;
    const canTalk = !!(fig && f && typeof Anim !== 'undefined' && Anim.has(f + '.talk'));
    if (fig) fig._typing = true;
    // Mund erst starten, wenn die Figur im Dokument hängt (profSays baut die Blase vor dem Einhängen)
    const talk = () => { if (!talking && canTalk && fig.isConnected) talking = Anim.play(fig, f + '.talk', { loop: true }); };
    const rate = (typeof Fx !== 'undefined' && Fx.level() === 'dezent' ? 2 : 1) * cps;
    let shown = 0, ui = 0, ci = 0, acc = 0, ended = false, n = 0;
    const show = k => {   // k Zeichen weiter
      while (k > 0 && ui < units.length) {
        const u = units[ui];
        if (u.el) { u.el.classList.remove('tw-h'); k -= 3; ui++; ci = 0; continue; }
        const take = Math.min(k, u.full.length - ci);
        ci += take; k -= take;
        u.text.data = u.full.slice(0, ci); u.rest.textContent = u.full.slice(ci);
        const ch = u.full[ci - 1];
        if (take && ch && /\S/.test(ch) && (n++ % 2 === 0)) Sound.play('blip', { pitch: pitch * (.96 + Math.random() * .08), vol: .55 });
        if (ci >= u.full.length) { u.rest.remove(); ui++; ci = 0; }
      }
    };
    const finish = () => {
      if (ended) return; ended = true;
      for (; ui < units.length; ui++) { const u = units[ui]; if (u.el) u.el.classList.remove('tw-h'); else { u.text.data = u.full; u.rest.remove(); } ci = 0; }
      sr.remove(); bubble.removeAttribute('aria-busy');
      bubble.removeEventListener('click', tap, true); if (fig) { fig.removeEventListener('click', tap, true); fig._typing = false; }
      if (talking) talking();
      done();
    };
    const tap = e => { if (!ended) { finish(); e.stopPropagation(); e.preventDefault(); } };
    bubble.addEventListener('click', tap, true);
    if (fig) fig.addEventListener('click', tap, true);
    Ticker.add(dt => {
      if (ended) return false;
      if (!bubble.isConnected) { if (shown > 0) { finish(); return false; } return; }
      talk();
      acc += dt * rate;
      const k = Math.floor(acc);
      if (k > 0) { acc -= k; shown += k; show(k); }
      if (ui >= units.length) { finish(); return false; }
    });
    return { finish, get typing() { return !ended; } };
  }
  return { run, arrow, voice };
})();

/* Sprechblase als ein Pfad: abgerundetes Rechteck (Radien aus dem CSS) mit eingesetztem Zipfel.
   Neu berechnet nur bei Größenänderung (ResizeObserver), nie pro Frame. */
const BubbleTail = (() => {
  // Mund der Figur als Anteil der Sprite-Größe (Kontur eingerechnet); Prof: rote Lippen in Zeile 13 von 22
  const MOUTH = { prof: [.5, .6], einstein: [.5, .47], michelson: [.5, .47], morley: [.5, .47] };
  const NS = 'http://www.w3.org/2000/svg';
  let ro = null;
  const r1 = n => Math.round(n * 10) / 10;
  function radii(cs) {
    const c = k => { const v = cs[k].split(' ').map(parseFloat); return [v[0] || 0, (v[1] != null ? v[1] : v[0]) || 0]; };
    return { tl: c('borderTopLeftRadius'), tr: c('borderTopRightRadius'), br: c('borderBottomRightRadius'), bl: c('borderBottomLeftRadius') };
  }
  /** Lage der Figur relativ zur Blase → Seite des Zipfels */
  function sideOf(b, f) {
    if (f.right <= b.left + 4) return 'left';
    if (f.left >= b.right - 4) return 'right';
    if (f.bottom <= b.top + 4) return 'top';
    if (f.top >= b.bottom - 4) return 'bottom';
    return null;
  }
  /**
   * Geometrie (reine Rechnung, in Node testbar). W/H = Blasengröße, R = Eckradien [h, v], side, mouth = Zielpunkt
   * relativ zur Blase, reach = Abstand Blasenrand → Figur. Rückgabe { d, base:[a, b], tip:[x, y], side }.
   */
  function geometry(W, H, R, side, mouth, reach) {
    const i = 1; // Strichmitte: der Strich (2 px) liegt wie der alte Rand ganz in der Blase
    const x0 = i, y0 = i, x1 = W - i, y1 = H - i;
    const tl = [R.tl[0] - i, R.tl[1] - i], tr = [R.tr[0] - i, R.tr[1] - i], br = [R.br[0] - i, R.br[1] - i], bl = [R.bl[0] - i, R.bl[1] - i];
    const vert = side === 'left' || side === 'right';
    // gerades Stück der Kante: Abstand zu jeder Rundung ≥ Radius + 6 px
    const lo = vert ? y0 + (side === 'left' ? tl[1] : tr[1]) + 6 : x0 + (side === 'top' ? tl[0] : bl[0]) + 6;
    const hi = vert ? y1 - (side === 'left' ? bl[1] : br[1]) - 6 : x1 - (side === 'top' ? tr[0] : br[0]) - 6;
    const room = hi - lo;
    const bw = clamp(room, 6, 14);
    const want = vert ? mouth[1] : mouth[0];
    let c = room >= bw ? clamp(want, lo + bw / 2, hi - bw / 2) : (lo + hi) / 2;
    const a = c - bw / 2, b = c + bw / 2;
    // Spitze: Richtung Mund, endet 2 px vor der Figur, Länge 8…24 px
    const edge = side === 'left' ? x0 : side === 'right' ? x1 : side === 'top' ? y0 : y1;
    const out = side === 'left' || side === 'top' ? -1 : 1;
    const len = clamp((reach || 12) - 2, 8, 24);
    const across = vert ? mouth[1] - c : mouth[0] - c;
    const dist = Math.max(1, vert ? Math.abs(mouth[0] - edge) : Math.abs(mouth[1] - edge));
    const slide = clamp(across * len / dist, -len * .8, len * .8);
    const tip = vert ? [edge + out * len, c + slide] : [c + slide, edge + out * len];
    const A = (r, x, y) => `A${r1(r[0])} ${r1(r[1])} 0 0 1 ${r1(x)} ${r1(y)}`;
    const T = p => `L${r1(p[0])} ${r1(p[1])}`;
    let d = `M${r1(x0 + tl[0])} ${y0}`;
    if (side === 'top') d += `H${r1(a)}${T(tip)}L${r1(b)} ${y0}`;
    d += `H${r1(x1 - tr[0])}${A(tr, x1, y0 + tr[1])}`;
    if (side === 'right') d += `V${r1(a)}${T(tip)}L${x1} ${r1(b)}`;
    d += `V${r1(y1 - br[1])}${A(br, x1 - br[0], y1)}`;
    if (side === 'bottom') d += `H${r1(b)}${T(tip)}L${r1(a)} ${y1}`;
    d += `H${r1(x0 + bl[0])}${A(bl, x0, y1 - bl[1])}`;
    if (side === 'left') d += `V${r1(b)}${T(tip)}L${x0} ${r1(a)}`;
    d += `V${r1(y0 + tl[1])}${A(tl, x0 + tl[0], y0)}Z`;
    return { d, base: [a, b], tip, side };
  }
  function layout(box) {
    const bubble = box.querySelector(':scope > .bubble'), fig = box.querySelector(':scope > .prof-fig');
    if (!bubble || !bubble.isConnected) return;
    const W = bubble.offsetWidth, H = bubble.offsetHeight;
    if (!W || !H) return;
    const br = bubble.getBoundingClientRect();
    let side = null, mouth = [0, H / 2], reach = 12;
    if (fig) {
      const fr = fig.getBoundingClientRect();
      side = sideOf(br, fr);
      const m = MOUTH[fig.dataset.sprite] || [.5, .45];
      // Rechnung im Koordinatensystem der Blase (Bildschirm-Rechtecke, Blase selbst ist nicht transformiert)
      const sx = W / (br.width || W), sy = H / (br.height || H);
      mouth = [(fr.left + fr.width * m[0] - br.left) * sx, (fr.top + fr.height * m[1] - br.top) * sy];
      reach = side === 'left' ? br.left - fr.right : side === 'right' ? fr.left - br.right : side === 'top' ? br.top - fr.bottom : fr.top - br.bottom;
      reach *= sx;
    }
    let svg = bubble._tail;
    if (!side) { bubble.classList.remove('drawn'); if (svg) svg.style.display = 'none'; return; }
    const g = geometry(W, H, radii(getComputedStyle(bubble)), side, mouth, reach);
    if (!svg) {
      svg = document.createElementNS(NS, 'svg');
      svg.setAttribute('class', 'bubble-svg');
      svg.setAttribute('aria-hidden', 'true');
      svg.innerHTML = '<g filter="url(#wobble-bubble)"><path class="bs"/><path class="bf"/></g>';
      bubble.prepend(svg);
      bubble._tail = svg;
    }
    svg.style.display = '';
    svg.setAttribute('width', W); svg.setAttribute('height', H);
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    for (const p of svg.querySelectorAll('path')) p.setAttribute('d', g.d);
    svg.dataset.side = g.side;
    svg.dataset.tip = g.tip.map(r1).join(',');
    svg.dataset.base = g.base.map(r1).join(',');
    bubble.classList.add('drawn');
  }
  function attach(box) {
    if (typeof ResizeObserver === 'undefined') return; // ohne RO bleibt der CSS-Rand (ohne Zipfel)
    if (!ro) ro = new ResizeObserver(es => { for (const e of es) { const b = e.target.closest('.prof'); if (b) layout(b); } });
    ro.observe(box);
    const b = box.querySelector(':scope > .bubble');
    if (b) ro.observe(b);
  }
  return { attach, layout, geometry, MOUTH };
})();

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
    if (open) { Sound.play('rustleOpen'); Sound.play('bell', { vol: .6, when: .05 }); } else Sound.play('rustleClose');
  });
  return h('div', { class: 'why' }, btn, body);
}

/** Stempel „RICHTIG!“ / „NOCHMAL!“ in einen Container (position:relative) drücken */
function stamp(container, ok, text) {
  if (!container) return;
  $$('.stamp:not(.stay)', container).forEach(s => s.remove());
  const s = h('div', { class: 'stamp' + (ok ? '' : ' no'), 'aria-hidden': 'true' }, h('span', { class: 'stamp-ink' }, text || (ok ? 'RICHTIG!' : 'NOCHMAL!')));
  container.append(s);
  if (typeof Juice !== 'undefined') Juice.answer(!!ok, container); // Ton, Haptik, Serie, Prof, Effekte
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
   Bei Fehler: Begründung + Tipp, dann nochmal probieren.
   task = vollständige, eigenständige Aufgabe für „Frag Claude“ (Standard: q),
   done = schon gelöst anzeigen (Zwischenstand nach dem Neuladen), ruft onDone nicht auf. */
function mcq({ q, label = '', opts, hint = '', explain = '', more = '', mix = true, onDone = null, compact = false, task = '', done: solvedBefore = false, grid = false, once = false }) {
  const card = h('div', { class: 'q-card' });
  card.append(h('div', { class: 'q-text', html: lblHtml(label) + rich(q) }));
  const list = h('div', { class: 'opts' + (grid ? ' grid' : ''), role: 'group' });
  const fbSlot = h('div');
  const items = mix ? shuffle(opts) : opts.slice();
  askCtx(card, { task: task || q, about: q, options: items.map(o => o.t), tries: [] }, false);
  let mistakes = 0, done = false;
  const letters = 'ABCDEFG';
  items.forEach((o, idx) => {
    const b = h('button', { class: 'opt', type: 'button' },
      h('span', { class: 'key', 'aria-hidden': 'true' }, letters[idx]),
      h('span', { html: rich(o.t) }));
    if (solvedBefore) { b.disabled = true; if (o.ok) b.classList.add('right'); }
    b.addEventListener('click', () => {
      if (done || b.classList.contains('wrong')) return;
      fbSlot.innerHTML = '';
      card._ask.tries.push({ t: o.t, ok: !!o.ok });
      if (once && !o.ok) {
        // Ein Versuch (Blitzrunde): sofort auflösen, richtige Antwort zeigen, weiter geht's
        done = true;
        mistakes++;
        b.classList.add('wrong');
        const right = items.find(x => x.ok) || {};
        $$('.opt', list).forEach((x, j) => { x.disabled = true; if (items[j] === right) x.classList.add('right'); });
        askCtx(card, { solved: true, feedback: (o.why || '') + ' Richtig ist: ' + (right.t || '') + '. ' + (right.why || explain || '') });
        fbSlot.append(feedback(false, { title: 'Leider falsch.', body: '**Richtig ist:** ' + (right.t || ''), reason: [o.why, right.why || explain].filter(Boolean).join(' '), reasonOpen: true }));
        stamp(card, false);
        if (onDone) onDone(false, mistakes);
        if (!compact) fbSlot.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
        return;
      }
      if (o.ok) {
        done = true;
        b.classList.add('right');
        $$('.opt', list).forEach(x => x.disabled = true);
        askCtx(card, { solved: true, feedback: o.why || explain || '' });
        fbSlot.append(feedback(true, { title: mistakes ? 'Jetzt stimmt’s!' : 'Richtig!', reason: o.why || explain, more }));
        stamp(card, true);
       
        if (onDone) onDone(mistakes === 0, mistakes);
      } else {
        mistakes++;
        b.classList.add('wrong');
        b.disabled = true;
        askCtx(card, { feedback: (o.why || 'Diese Antwort passt nicht.') + (hint ? ' Tipp: ' + hint : '') });
        fbSlot.append(feedback(false, { title: 'Nicht ganz – nochmal!', reason: o.why || 'Diese Antwort passt nicht.', hint }));
        stamp(card, false);
       
      }
      if (!compact) fbSlot.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
    });
    list.append(b);
  });
  if (solvedBefore) {
    done = true;
    const right = items.find(o => o.ok) || {};
    card._ask.tries.push({ t: right.t || '', ok: true });
    askCtx(card, { solved: true, feedback: right.why || explain || '' }, false);
    fbSlot.append(feedback(true, { title: 'Schon gelöst.', reason: right.why || explain, more }));
  }
  card.append(list, fbSlot);
  if (typeof Fehlerheft !== 'undefined') Fehlerheft.tag(card, 'mcq', arguments[0]); // Bauanleitung fürs Fehlerheft
  return withFoot(card);
}

/** Frag-Claude-Fußzeile anhängen; card.add(...) fügt weitere Elemente (z. B. „Weiter zu …“) davor ein. */
function withFoot(card) {
  const foot = askFoot(card);
  card.append(foot);
  card.add = (...els) => { for (const el of els.flat()) if (el) card.insertBefore(el, foot); return card; };
  return card;
}

/* ---------------- Zahlenfrage ----------------
   answer, tol (absolut) oder rel (relativ), checks:[{test:v=>bool, msg}] für typische Fehler.
   task = vollständige Aufgabe für „Frag Claude“ (Standard: q). done = schon gelöst anzeigen,
   done: 'shown' = damals wurde der Lösungsweg gezeigt. doneValue = angezeigter Wert (Standard: answer). */
/** Kleine Überschrift einer Frage-Karte. Großbuchstaben nur für lateinische Buchstaben: γ bleibt γ, µ bleibt µ. */
function lblHtml(label) {
  return label ? `<span class="lbl">${esc(String(label).replace(/[a-zäöüß]/g, c => c.toUpperCase()))}</span>` : '';
}

function numq({ q, label = '', unit = '', answer, tol = null, rel = 0.02, hint = '', explain = '', solution = '', checks = [], placeholder = 'Zahl', onDone = null, countReveal = true, task = '', done: solvedBefore = false, doneValue = '', once = false }) {
  const card = h('div', { class: 'q-card' });
  card.append(h('div', { class: 'q-text', html: lblHtml(label) + rich(q) }));
  askCtx(card, { task: (task || q) + (unit ? ` (Antwort in ${unitDat(plain(unit))})` : ''), about: q, tries: [] }, false);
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
      fbSlot.append(feedback(false, { title: conv.error, body: unit ? unitHint(unit) : '' }));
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
     
      if (onDone) onDone(mistakes === 0, mistakes, false);
      return;
    }
    mistakes++;
    const c = checks.find(c => { try { return c.test(v); } catch (e) { return false; } });
    const step = firstStep(solution, ok);
    card._ask.tries.push({ t: typed, ok: false });
    if (once) {
      // Ein Versuch (Blitzrunde): Lösungsweg gleich zeigen, keine zweite Runde
      done = true;
      inp.disabled = true; btn.disabled = true;
      askCtx(card, { solved: true, shown: true, feedback: (c ? c.msg + ' ' : '') + 'Lösungsweg: ' + solution });
      fbSlot.append(feedback(false, { title: 'Leider falsch.', body: solution ? '**Lösungsweg:** ' + solution : `Richtig wäre ${fmt(answer, 4)}${unit ? ' ' + unitDat(unit) : ''}.`, reason: c ? c.msg : '', reasonOpen: true }));
      stamp(card, false);
      if (onDone) onDone(false, mistakes, true);
      return;
    }
    askCtx(card, { feedback: (c ? c.msg : (step ? 'So fängt die Rechnung an: ' + step : 'Das Ergebnis passt nicht.')) + (hint ? ' Tipp: ' + hint : '') });
    fbSlot.append(feedback(false, {
      title: 'Noch nicht – nochmal!',
      body: c ? '' : `Mit ${fmt(v, 6)}${unit ? ' ' + unitDat(unit) : ''} liegst du daneben.`,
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
   
  }
  btn.addEventListener('click', check);
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
  if (solvedBefore) {
    done = true;
    inp.value = doneValue || fmt(answer, 3);
    inp.disabled = true; btn.disabled = true;
    const shown = solvedBefore === 'shown';
    card._ask.tries.push({ t: inp.value + (unit ? ' ' + plain(unit) : ''), ok: true });
    askCtx(card, { solved: true, shown, feedback: shown ? 'Lösungsweg: ' + solution : (explain || solution || '') }, false);
    fbSlot.append(feedback(true, shown
      ? { title: 'Lösungsweg', body: solution }
      : { title: 'Schon gelöst.', reason: explain || solution }));
  }
  card.append(h('div', { class: 'num-row' }, inp, unit ? h('span', { class: 'unit', html: rich(unit) }) : null, btn), fbSlot);
  if (typeof Fehlerheft !== 'undefined') Fehlerheft.tag(card, 'numq', arguments[0]); // Bauanleitung fürs Fehlerheft
  return withFoot(card);
}

/**
 * Erster Rechenschritt eines Lösungswegs: Text bis zur ersten Formel, darin bis vor das zweite „=“ bzw. „≈“
 * („Größe = Ansatz = Ergebnis“ → „Größe = Ansatz“). Der Hinweis verrät nie die gesuchte Antwort: Steht sie schon
 * nach einem früheren „=“ (isAnswer erkennt sie, auch in anderer Vorsilbe), endet er davor. Zwischenergebnisse
 * wie „γ = 1,25“ bleiben stehen. Bleibt kein Rechenschritt übrig (nur ein Symbol), kommt '' zurück.
 */
function firstStep(sol, isAnswer = null) {
  const m = /^([^$]*)\$([^$]+)\$/.exec(String(sol || ''));
  if (!m) return '';
  const f = m[2], eqs = [];
  let depth = 0;
  for (let i = 0; i < f.length; i++) {
    const ch = f[i];
    if (ch === '{') depth++;
    else if (ch === '}') depth--;
    else if (depth === 0 && (ch === '=' || ch === '≈')) eqs.push(i);
  }
  if (!eqs.length) return isAnswerTeX(f, isAnswer) ? '' : `${m[1]}$${f.trim()}$`.trim();
  let cut = eqs.length >= 2 ? eqs[1] : f.length;
  for (let k = 0; k < eqs.length && eqs[k] < cut; k++) {
    const last = k + 1 >= eqs.length;
    // Ein Bruch aus Zahlen ist mittendrin der Ansatz („L = 100/1,25 = 80“), nur ganz am Ende das Ergebnis („γ = 5/3“)
    if (isAnswerTeX(f.slice(eqs[k] + 1, last ? f.length : eqs[k + 1]), isAnswer, last)) { cut = eqs[k]; break; }
  }
  const step = f.slice(0, cut).trim();
  if (!/[\d\\+\-−·*/^]/.test(step)) return ''; // nur ein Symbol (z. B. „τ“) ist kein Rechenschritt
  return `${m[1]}$${step}$`.trim();
}
/** Steht in diesem Formelstück schon die gesuchte Antwort? Zahl auch als 1,08·10^{−8}, \frac{5}{3} oder mit Einheit. */
function isAnswerTeX(seg, isAnswer, fracOk = true) {
  if (typeof isAnswer !== 'function') return false;
  const t = String(seg).replace(/\\text\{([^{}]*)\}/g, ' $1').replace(/\\[,;!]|\\quad/g, ' ').replace(/\\cdot/g, '·')
    .replace(/\\frac\{\s*([\d,.\s{}]+?)\s*\}\{\s*([\d,.\s{}]+?)\s*\}/g, '$1/$2').replace(/[{}]/g, '').trim()
    .replace(/\s*[A-Za-zµμ°%²³]+(?:\/[A-Za-zµμ²³]+)?$/, '').replace(/\s+/g, '').replace(/−/g, '-');
  if (!fracOk && t.includes('/')) return false;
  const v = parseNum(t);
  if (!Number.isFinite(v)) return false;
  // Auch in anderer Vorsilbe (Lösungsweg in s, gefragt in ns): lieber ein Hinweis zu wenig als die Lösung verraten
  for (let k = -12; k <= 12; k += 3) {
    try { if (isAnswer(v * Math.pow(10, k))) return true; } catch (e) { return false; }
  }
  return false;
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
    // Maus: kein natives Bild-Ziehen (Sprites sind <img>), sonst bricht der Browser das Ziehen ab
    el.setAttribute('draggable', 'false');
    el.addEventListener('dragstart', e => e.preventDefault());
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
          Sound.play('lift');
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
        if (moved) {
          if (hot) { Sound.play('snap'); if (typeof Fx !== 'undefined') Fx.pulse(hot, 'fx-snap', 240); if (onDrop) onDrop(hot); }
          else Sound.play('flick');
        }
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

  // Tastatur: Tab zur Zeile, Enter oder Leertaste wirkt wie Antippen (nehmen, dann an der Zielzeile absetzen)
  items().forEach(it => { if (!it.hasAttribute('tabindex')) it.tabIndex = 0; });
  list.addEventListener('keydown', e => {
    if (e.defaultPrevented || (e.key !== 'Enter' && e.key !== ' ')) return;
    const it = e.target.closest('.sort-item');
    if (!it || e.target !== it) return;
    e.preventDefault();
    it.click();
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
    Sound.play('lift');
    let lastY = e.clientY, scrollStop = null;
    const pid = e.pointerId;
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
    // Am Dokument lauschen (nur dieser Finger/Zeiger): Die Zeile wandert im DOM, der Griff verliert dabei
    // eine Pointer-Capture, und pointerup landet auf einem anderen Element.
    const move = ev => { if (ev.pointerId !== pid) return; lastY = ev.clientY; place(ev.clientY); ev.preventDefault(); };
    const up = ev => {
      if (ev && ev.pointerId !== pid) return;
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerup', up);
      document.removeEventListener('pointercancel', up);
      scrollStop();
      ghost.remove();
      it.classList.remove('placeholder');
      Sound.play('snap');
      if (typeof Fx !== 'undefined') Fx.pulse(it, 'fx-snap', 240);
      if (list.isConnected) changed();
    };
    document.addEventListener('pointermove', move, { passive: false });
    document.addEventListener('pointerup', up);
    document.addEventListener('pointercancel', up);
  });
  renumber();
  return { renumber, items };
}

/* ---------------- Abschluss eines Modus ---------------- */
function finishMode(worldId, modeId, stars, { msg = '', fail = false } = {}) {
  const w = WORLDS[worldId];
  const m = w.modes.find(x => x.id === modeId);
  // fail: unter der Sternschwelle (Welt 10). Nichts wird gespeichert, kein Stern, „Nochmal!“ wie bei „Nicht genügend“.
  if (fail) stars = 0;
  // Modi ohne Sterne (Bonus) zeigen keine. Sonst kostet jede gezeigte Lösung einen Stern (bis 0). Die Schularbeit wertet das selbst über Punkte.
  const starless = m.stars === false;
  const shown = Progress.reveals(worldId, modeId);
  if (shown) {
    stars = Math.max(0, stars - shown);
    if (!starless) msg = (msg ? msg + ' ' : '') + `(${shown === 1 ? 'Eine Lösung' : shown + ' Lösungen'} angezeigt: ${shown === 1 ? 'ein Stern' : shown + ' Sterne'} weniger.)`;
    Store.data.parts[Progress.revealKey(worldId, modeId)] = { t: Date.now() };
  }
  const worldWasDone = worldComplete(worldId);
  const res = fail ? { firstTime: false, improved: false, stars: 0, newFormulas: [] } : Progress.complete(worldId, modeId, stars);
  if (typeof FbDock !== 'undefined') FbDock.refresh();
  // Klang: Schularbeit = Trommelwirbel, Punkte zählen hoch, die Note knallt als Pixel-Stempel (dann Noten-Jingle);
  // Welt neu geschafft = lange Fanfare, sonst kurze. Danach je Stern ein Ping (1-2-3 aufsteigend), bei neuer Formel Item-Get.
  // Nichts davon hält auf: Meldung (mit Note) und Knöpfe sind sofort da.
  const grade = modeId === 'boss' ? +((/\((\d)\)/.exec(msg) || [])[1] || 0) : 0;
  const flop = grade === 5 || (fail && !grade);
  const bm = grade ? /([\d.,]+) von (\d+) Punkten/.exec(msg) : null;
  const worldNow = !worldWasDone && worldComplete(worldId);
  const lv = Fx.level(), still = lv === 'aus';
  const roll = grade ? (still ? 0 : lv === 'dezent' ? .55 : 1.1) : 0;
  if (grade && roll) Sound.play('drumroll', { dur: roll });
  Sound.play(grade || fail ? 'grade' : worldNow ? 'worldDone' : 'modeDone', { grade: grade || (fail ? 5 : 0), when: roll });
  if (!fail) Haptics.buzz('modeDone');
  const shownStars = starless ? 0 : stars;
  const t0 = grade ? roll + (grade <= 2 ? .8 : .55) : worldNow ? 1.5 : 1.05;
  // Sterne starten leer und füllen sich einzeln, wenn der fliegende Stern landet (Ping + Summen genau dann)
  const starBox = starless || (fail && !grade) ? null : h('div', { html: starsHTML(0, 3, true) });
  const slots = starBox ? $$('img', starBox) : [];
  for (let k = 1; k <= shownStars; k++) {
    const at = t0 + (k - 1) * .28;
    Fx.flyStar(null, slots[k - 1], at * 1000 - 420, () => {
      const img = slots[k - 1];
      if (img && img.isConnected) { img.replaceWith(frag(Sprites.img('star', 4))); }
    });
    Sound.play('star', { n: k, when: at, force: true });
    setTimeout(() => Haptics.buzz('star'), at * 1000);
  }
  if (starBox) starBox.firstChild.setAttribute('aria-label', `${shownStars} von 3 Sternen`);
  // Ergebnis wie im Pixel-Game: Fehlversuche und beste Serie dieses Durchgangs (Schularbeit wertet über Punkte)
  const run = (typeof Juice !== 'undefined' && Juice.run) || { miss: 0, best: 0, t0: Date.now() };
  const statBox = !grade && (run.miss || run.best) ? h('div', { class: 'clear-stats' },
    h('span', { class: 'cs' }, h('span', { class: 'cs-k' }, 'Fehlversuche'), h('b', { class: 'cs-v pixel' }, String(run.miss))),
    h('span', { class: 'cs' }, h('span', { class: 'cs-k' }, 'Beste Serie'), h('b', { class: 'cs-v pixel' }, String(run.best)))) : null;
  if (statBox && !still) $$('.cs-v', statBox).forEach((el, i) => { const v = i ? run.best : run.miss; if (v > 1) Fx.countUp(el, 0, v, { ms: 420 + i * 120, tick: false }); });
  const tF = t0 + shownStars * .28 + .1;
  const formulas = allFormulas().filter(f => res.newFormulas.includes(f.id));
  if (formulas.length) Sound.play('itemGet', { when: tF });
  if (!grade && !fail) Fx.confetti();
  if (!fail) Figures.cheer();
  const fBlocks = formulas.map(f => h('div', { html: `<b>${esc(f.title)}</b>${f.tex ? TeX.block(f.tex) : f.text ? `<div class="ftext">${rich(f.text)}</div>` : ''}` }));
  fBlocks.forEach((el, i) => Fx.writeIn(el, Math.round(tF * 1000) + i * 250));
  if (worldNow) Fx.pendingWorld = worldId; // Karte zeichnet beim nächsten Besuch den Weg zur nächsten Welt
  // Schularbeit: Punkte und Note (für Screenreader steht beides von Anfang an in der Meldung darunter)
  let gradeBox = null;
  if (grade) {
    const num = h('span', { class: 'gr-num' }, bm ? '0' : '');
    const slot = h('span', { class: 'gr-slot' });
    gradeBox = h('div', { class: 'grade-reveal', 'aria-hidden': 'true' },
      bm ? h('div', { class: 'gr-pts pixel' }, num, ` / ${bm[2]} Punkte`) : null, slot);
    const got = bm ? parseFloat(bm[1].replace(/\./g, '').replace(',', '.')) : 0;
    const stampIt = () => {
      if (!slot.isConnected) return;
      slot.innerHTML = Sprites.img('orGrade' + grade, 5, { alt: '' });
      slot.classList.add('in');
      if (still) return;
      Sound.play('stamp');
      if (grade <= 4) { Fx.hitStop(70); Fx.shake(grade <= 2 ? 3 : 2, 160); }
      const r = slot.getBoundingClientRect();
      if (grade <= 2) setTimeout(() => Fx.celebrate(worldId, r.left + r.width / 2, r.top + r.height / 2), 120);
      if (grade === 1) setTimeout(() => Fx.fireworks(), 380);
      if (grade === 5 && cheer) cheer();
      else if (typeof Particles !== 'undefined') Particles.burst(r.left + r.width / 2, r.bottom, 'dust', 6);
    };
    if (bm) Fx.countUp(num, 0, got, { ms: roll * 1000, fmt: v => v >= got ? bm[1] : String(Math.floor(v)) }).then(stampIt);
    else setTimeout(stampIt, roll * 1000);
  }
  // Nicht genügend: Prof muntert auf (winkt, hüpft), dazu „Nochmal!“ – die Schularbeit beginnt von vorn
  let cheerBox = null, cheer = null;
  if (flop) {
    const fig = frag(Sprites.img('prof', 3, { alt: '' }));
    cheerBox = h('div', { class: 'cheer-up row' }, fig, h('p', { class: 'cheer-txt' }, 'Kopf hoch! Beim zweiten Anlauf sitzt es. Schau vorher noch ins Fehlerheft.'));
    cheer = () => {
      if (!fig.isConnected || typeof Anim === 'undefined') return;
      Anim.play(fig, 'prof.wave', { onEnd: () => { if (fig.isConnected && Anim.has('prof.jump')) Anim.play(fig, 'prof.jump'); } });
    };
    if (still) cheer = null;
    else if (fail && !grade) setTimeout(() => cheer && cheer(), 450);
  }
  // Neue Formel = Item-Fund: Karo hält die Schriftrolle über den Kopf (Glanz, Funken), danach fliegt sie ins Formelheft
  const scroll = formulas.length ? frag(Sprites.img('itScroll', 4, { alt: '' })) : null;
  const holder = formulas.length ? frag(Sprites.img('karo', 3, { alt: '' })) : null;
  if (scroll && !still) setTimeout(() => {
    if (!scroll.isConnected) return;
    if (typeof Anim !== 'undefined' && Anim.has('itScroll.unroll')) Anim.play(scroll, 'itScroll.unroll', { onEnd: () => { if (Anim.has('itScroll.shine')) Anim.play(scroll, 'itScroll.shine'); } });
    if (holder && typeof Anim !== 'undefined' && Anim.has('karo.cheer')) Anim.play(holder, 'karo.cheer');
    if (typeof Particles !== 'undefined') Particles.at(scroll, 'spark', 8, { at: 'top' });
    const book = $$('.fbook-top').find(b => b.offsetParent);
    if (book && Fx.full()) setTimeout(() => {
      if (!scroll.isConnected) return;
      const a = Fx.box(scroll), t = Fx.box(book);
      const fly = h('div', { class: 'fx-star fx-item' }, frag(Sprites.img('itScroll', 2, { alt: '' })));
      Object.assign(fly.style, { left: a.x + a.w / 2 - 16 + 'px', top: a.y + a.h / 2 - 16 + 'px', '--dx': (t.x + t.w / 2 - a.x - a.w / 2) + 'px', '--dy': (t.y + t.h / 2 - a.y - a.h / 2) + 'px' });
      Fx.put(fly, 460);
      setTimeout(() => { Sound.play('fbook'); Fx.pulse(book, 'got', 400); }, 430);
    }, 1500);
  }, Math.round(tF * 1000));
  // Themen-Feier der Welt bei jedem Abschluss mit Sternen, wenn der letzte Stern landet (Welt neu geschafft: schon beim ersten)
  if (!grade && shownStars && !worldNow && starBox) setTimeout(() => {
    if (!starBox.isConnected) return;
    const r = starBox.getBoundingClientRect();
    Fx.celebrate(worldId, r.left + r.width / 2, r.top + r.height / 2);
  }, Math.round(tF * 1000));
  if (worldNow) setTimeout(() => Fx.celebrate(worldId), Math.round(t0 * 1000));
  // Musik-Belohnung: 8 Takte Zusatzstimme nach jedem geschafften Modus (nicht nach „Nicht genügend“)
  if (typeof Music !== 'undefined' && Music.reward && !flop) setTimeout(() => Music.reward(), Math.round((t0 + .9) * 1000));
  const detail = { world: worldId, mode: modeId, stars: shownStars, firstTime: !!res.firstTime, grade, mistakes: run.miss, bestStreak: run.best, ms: Date.now() - run.t0 };
  // Nicht geschafft zählt nicht als Abschluss; nur die Generalprobe meldet sich (Note, Orden nach der Prüfung)
  if (!fail || grade) setTimeout(() => {
    document.dispatchEvent(new CustomEvent('kk-mode-done', { detail }));
    if (worldNow) document.dispatchEvent(new CustomEvent('kk-world-done', { detail: { world: worldId } }));
  }, 0);
  const box = h('div', { class: 'modal tape stack center fx-page' },
    h('h2', { class: 'clear-banner pixel' }, grade === 5 ? 'Abgegeben' : fail ? 'Noch nicht geschafft' : grade ? (m.doneTitle || 'Schularbeit geschafft!') : worldNow ? 'Welt geschafft!' : 'Modus geschafft!'),
    gradeBox,
    starBox,
    statBox,
    h('p', { html: rich(msg || `Du hast **${esc(m.title)}** abgeschlossen.`) }),
    cheerBox,
    res.improved && !res.firstTime && !starless ? h('p', { class: 'muted' }, 'Neuer Bestwert!') : null,
    formulas.length ? h('div', { class: 'note stack-s', style: { textAlign: 'left' } },
      h('div', { class: 'pixel ink item-get' }, h('span', { class: 'ig-hold' }, scroll, holder),
        h('span', {}, formulas.length === 1 ? `Du hast die Formel „${formulas[0].title}“ erhalten!` : `Du hast ${formulas.length} Formeln erhalten!`)),
      ...fBlocks
    ) : null,
    h('div', { class: 'row', style: { justifyContent: 'center' } },
      flop ? h('button', { class: 'btn primary', onclick: () => { Overlay.closeAll(); Router.go(worldId + '-' + modeId); } }, 'Nochmal!') : null,
      h('button', { class: 'btn' + (flop ? '' : ' primary'), onclick: () => Router.back(worldId) }, 'Zur Welt ' + w.num),
      formulas.length ? h('button', { class: 'btn', onclick: () => Router.go('formelheft') }, 'Formelheft') : null,
      h('button', { class: 'btn ghost', onclick: () => Overlay.closeAll() }, 'Hier bleiben')
    )
  );
  Overlay.open(box);
  return res;
}

/** Sind alle Modi mit Sternen (Pflicht) dieser Welt geschafft? */
function worldComplete(wid) {
  const w = WORLDS[wid];
  return !!(w && w.modes && w.modes.some(m => m.stars) && w.modes.filter(m => m.stars).every(m => Progress.isDone(wid, m.id)));
}

/** Sterne aus Fehlerzahl: 0..a → 3, ..b → 2, sonst 1 */
function starsFrom(mistakes, a = 0, b = 2) { return mistakes <= a ? 3 : mistakes <= b ? 2 : 1; }

/** Prozent der Schularbeit (Boss): auf 1e-6 gerundet, damit Gleitkomma-Rauschen (89,99999999) die 90-%-Grenze nicht trifft */
function bossPct(got, total) { return Math.round(100 * got / total * 1e6) / 1e6; }
/** Prozent für die Anzeige: auf eine Nachkommastelle abgerundet (89,96 → „89,9“, nie auf die nächste Note aufgerundet) */
function bossPctText(pct) { return fmtFix(Math.floor(Math.round(pct * 10 * 1e6) / 1e6) / 10, 1); }

/** Fehlversuche als Satz: 'Ein Fehlversuch.' / 'n Fehlversuche.' / none (bei 0) */
function missText(m, none = 'Alles auf Anhieb.') { return m ? (m === 1 ? 'Ein Fehlversuch.' : m + ' Fehlversuche.') : none; }

/** Sicheres Canvas mit DPR-Skalierung, passt sich der Breite an */
function makeCanvas(parent, aspect = .75, maxH = 520) {
  const cv = h('canvas', { class: 'px stage-cv' });
  parent.append(cv);
  const ctx = cv.getContext('2d');
  const state = { w: 0, h: 0, dpr: 1, onResize: null };
  function fit() {
    const w = Math.max(200, parent.clientWidth);
    const hh = Math.min(typeof maxH === 'function' ? maxH() : maxH, Math.round(w * aspect)); // Funktion: z. B. je nach Labor-Layout
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    // Gleiche Größe: nichts tun – ein neues cv.width würde die Zeichnung löschen
    if (w === state.w && hh === state.h && dpr === state.dpr) return;
    cv.width = Math.round(w * dpr); cv.height = Math.round(hh * dpr);
    cv.style.width = w + 'px'; cv.style.height = hh + 'px';
    Object.assign(state, { w, h: hh, dpr });
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    // Modi, die nur bei Änderungen zeichnen, setzen state.onResize = zeichne
    if (typeof state.onResize === 'function') { try { state.onResize(); } catch (e) { console.error(e); } }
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
 * { task, about, options:[…], optLabel, tries:[{ t, ok }], solved, shown, feedback, values:{…}, lab }.
 * task = eigenständige Aufgabe (Situation, gegebene Werte, Frage – ohne Spiel-Angaben wie Welt oder Level),
 * about = kurze Zeile im Dialog (Standard: sichtbare Frage), optLabel = Name der Liste (Standard „Antwortmöglichkeiten“),
 * lab: false = die Regler-Werte aus ctx.setHelp gehören nicht zu dieser Frage und werden nicht mitgeschickt.
 * touch = Karte gilt als „gerade benutzt“ (bei Antworten immer).
 */
function askCtx(card, o, touch = true) {
  if (!card) return card;
  card._ask = Object.assign(card._ask || { tries: [] }, o || {});
  card.classList.add('q-ask');
  if (touch) Help.touch(card);
  return card;
}
/** Eine Antwort nachtragen: askTry(karte, 'meine Antwort', richtig (true/false/null), { feedback, solved, … }). */
function askTry(card, t, ok, o = {}) {
  if (!card) return card;
  const tries = ((card._ask && card._ask.tries) || []).concat({ t: String(t), ok: ok == null ? null : !!ok });
  return askCtx(card, Object.assign({}, o, { tries }));
}
/**
 * Fehlversuche sofort melden, nicht erst beim Lösen (sie zählen auch nach dem Neuladen):
 * liveMiss(el, neu => …) zählt nach jedem Klick und jedem Enter in el die falschen Antworten der Frage-Karten
 * (el selbst oder alle .q-ask darin) und meldet nur die neu dazugekommenen. Der Modus addiert sie zu seinem
 * Fehlerzähler und speichert sofort; beim Lösen werden sie dann nicht noch einmal gezählt.
 */
function liveMiss(el, onMiss) {
  const cards = () => (el._ask ? [el] : [...el.querySelectorAll('.q-ask')]);
  const wrong = () => cards().reduce((n, c) => n + ((c._ask && c._ask.tries) || []).filter(t => t.ok === false).length, 0);
  let seen = wrong();
  const look = () => { const n = wrong(); if (n > seen) onMiss(n - seen); seen = n; };
  el.addEventListener('click', look);
  el.addEventListener('keydown', e => { if (e.key === 'Enter') look(); });
  return el;
}
/** Fußzeile einer Frage-Karte: eigener Knopf „Frag Claude“ zu genau dieser Frage. */
function askFoot(card) {
  return h('div', { class: 'q-foot' }, h('button', { class: 'btn small ghost q-ask-btn', type: 'button', onclick: () => openAsk(card) }, 'Frag Claude'));
}
/**
 * Frage-Karte für eigene Aufgaben (Drag & Drop, Zuordnen, Erklär-Fragen …):
 * qcard({ q, label, ctx }) → Karte mit Fragetext und Frag-Claude-Knopf.
 * Inhalt mit card.add(...) einfügen; Antworten mit askTry(card, …) bzw. askCtx(card, { tries, solved, feedback }) nachtragen.
 */
function qcard({ q, label = '', ctx = {} } = {}) {
  const card = h('div', { class: 'q-card' });
  card.append(h('div', { class: 'q-text', html: lblHtml(label) + rich(q) }));
  withFoot(card);
  askCtx(card, Object.assign({ task: q, about: q, tries: [] }, ctx), false);
  return card;
}

/**
 * Labor-Layout: labSplit([bühne, regler, …], [stepper, …]) → Element.
 * Am Handy untereinander wie bisher. Ist Platz (Laptop, auch mit Formelheft-Spalte), stehen Simulation und
 * Fragen nebeneinander, und die Simulation bleibt beim Scrollen der Fragen stehen. Die Seite wird dafür breiter
 * (#app.lab-wide); Texte über und unter dem Labor behalten ihre gewohnte Zeilenlänge.
 * Canvas-Modi, die nur bei Änderungen zeichnen, brauchen state.onResize (die Spaltenbreite ändert sich).
 * phone (optional): alle Teile in der Handy-Reihenfolge, wenn sie dort anders stehen als „erst sim, dann side“
 * (z. B. Reiter oder Umschalter über der Bühne, Fragen zwischen Bühne und Reglern). Am Handy bleibt dann alles
 * in dieser Reihenfolge untereinander, am Laptop gilt die Aufteilung sim | side.
 */
function labSplit(sim, side, phone = null) {
  const list = x => [].concat(x).filter(Boolean);
  if (phone) list(phone).forEach((x, i) => x.style.setProperty('--ph', i));
  const simEl = h('div', { class: 'lab-sim' }, ...list(sim));
  const el = h('div', { class: 'lab-split' + (phone ? ' lab-ph' : '') }, h('div', { class: 'lab-grid' }, simEl, h('div', { class: 'lab-q' }, ...list(side))));
  // Anheften (.pin) nur, wenn die Simulation ganz auf den Schirm passt: Sonst bliebe ihr unterer Teil verdeckt,
  // solange die Fragen daneben scrollen. Neu prüfen, wenn sie wächst (Bonus, Werte) oder das Fenster sich ändert.
  el._fit = () => el.classList.toggle('pin', simEl.offsetHeight + 80 <= window.innerHeight);
  if (window.ResizeObserver) new ResizeObserver(() => el._fit()).observe(simEl);
  requestAnimationFrame(el._fit);
  return el;
}
if (window.addEventListener) window.addEventListener('resize', () => $$('.lab-split').forEach(s => s._fit && s._fit()));
Router.after.push(() => {
  const app = document.getElementById('app');
  if (app && app.querySelector('.lab-split')) app.classList.add('lab-wide');
});

/**
 * Segmentierte Pixel-Leiste: el = pxBar(wert, max, { label, from, segs }).
 * Segmente = segs (Standard max, höchstens 30). Ist from < wert, füllen sich die neuen Segmente
 * nacheinander mit Tick (dezent: ohne Bewegung, aus: sofort, ohne Ton). el.set(v, { tick }) stellt nach.
 */
function pxBar(value, max, { label = '', from = value, segs = max } = {}) {
  const n = clamp(Math.round(segs) || 1, 1, 30);
  const el = h('span', { class: 'pxbar', role: 'progressbar', 'aria-valuemin': '0' });
  const cells = Array.from({ length: n }, () => h('i'));
  el.append(...cells);
  const cnt = v => Math.round(n * (max ? clamp(v, 0, max) / max : 0));
  let shown = 0;
  el.set = (v, { tick = true, cur = -1 } = {}) => {
    const to = cnt(v), lv = Fx.level();
    el.setAttribute('aria-valuemax', String(max));
    el.setAttribute('aria-valuenow', String(v));
    el.setAttribute('aria-label', label ? `${label}: ${v} von ${max}` : `${v} von ${max}`);
    cells.forEach((c, k) => c.classList.toggle('cur', k === cur));
    if (to <= shown || !tick || lv === 'aus') {
      cells.forEach((c, k) => c.classList.toggle('on', k < to));
      shown = to; return el;
    }
    cells.forEach((c, k) => c.classList.toggle('on', k < shown));
    for (let k = shown; k < to; k++) {
      let t = setTimeout(() => {
        t = null; Fx.stops.delete(stop);
        if (!el.isConnected) return;
        cells[k].classList.add('on', 'in');
        Sound.play('countTick', { pitch: .9 + .5 * (k + 1) / n, force: true, el: cells[k] });
      }, 160 + (k - shown) * 70);
      const stop = () => { if (t) { clearTimeout(t); t = null; } cells[k].classList.add('on'); Fx.stops.delete(stop); };
      Fx.stops.add(stop);
    }
    shown = to;
    return el;
  };
  cells.forEach((c, k) => c.classList.toggle('on', k < cnt(from)));
  shown = cnt(from);
  return el.set(value);
}

/**
 * Eine Frage pro Screen: st = qSteps({ label, total, onShow }); root.append(st.el); st.add(karte).
 * Sichtbar ist immer nur ein Eintrag (Frage-Karte oder eine Hülle, die eine Frage-Karte enthält).
 * Blättern mit „Zurück“/„Weiter“ (kein Wischen). Neue Fragen erscheinen erst nach „Weiter“ (der Knopf
 * leuchtet, sobald die Frage am Schirm gelöst ist), damit die Rückmeldung in Ruhe gelesen werden kann.
 * add(karte, { go: true }) springt sofort hin. total = bekannte Gesamtzahl („Frage 2 von 5“).
 * onShow(i, el) meldet jeden Wechsel (z. B. zum Speichern), show(i) springt, refresh() aktualisiert
 * die Knöpfe nach einer Antwort, wenn alle Fragen von Anfang an drin sind (freies Blättern, z. B. Schularbeit).
 */
function qSteps({ label = 'Frage', total = 0, onShow = null } = {}) {
  const headTxt = h('span', { 'aria-live': 'polite' });
  let bar = null, barN = 0;
  const head = h('div', { class: 'qsteps-head pixel' }, headTxt);
  const stage = h('div', { class: 'qsteps-stage' });
  const prev = h('button', { class: 'btn small', type: 'button' }, '← Zurück');
  const pos = h('span', { class: 'qsteps-pos pixel' });
  const next = h('button', { class: 'btn small primary', type: 'button' }, 'Weiter →');
  const nav = h('div', { class: 'qsteps-nav' }, prev, pos, next);
  const el = h('div', { class: 'qsteps' }, head, stage, nav);
  const cards = [];
  let i = -1;
  const askOf = c => (!c ? null : c.classList.contains('q-ask') ? c : c.querySelector('.q-ask'));
  const solvedOf = c => { const a = askOf(c); return !a || !a._ask || !!a._ask.solved; };
  // Nach dem Blättern soll der Anfang der Frage zu sehen sein (nicht das Ende der vorigen).
  function toTop() {
    const bar = document.querySelector('#app .topbar');
    const top = bar ? Math.max(0, bar.getBoundingClientRect().bottom) : 0;
    const r = el.getBoundingClientRect();
    if (r.top < top + 2 || r.top > top + ((window.innerHeight || 800) - top) * .4) el.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
  }
  function show(k, scroll = true) {
    if (!cards.length) return;
    const before = i;
    i = clamp(k, 0, cards.length - 1);
    cards.forEach((c, j) => { c.hidden = j !== i; });
    const n = Math.max(total, cards.length);
    headTxt.textContent = `${label} ${i + 1} von ${n}`;
    // Pixel-Leiste: ein Segment je Frage, gelöste gefüllt (neu gelöste mit Tick), die gezeigte umrandet
    const solvedN = cards.reduce((a, c) => a + (solvedOf(c) ? 1 : 0), 0);
    if (n >= 2 && n <= 30) {
      if (!bar || barN !== n) { if (bar) bar.remove(); bar = pxBar(solvedN, n, { label: 'Gelöst' }); barN = n; head.append(bar); bar.set(solvedN, { tick: false, cur: i }); }
      else bar.set(solvedN, { tick: before >= 0, cur: i });
    } else if (bar) { bar.remove(); bar = null; barN = 0; }
    pos.textContent = `${i + 1} / ${n}`;
    prev.disabled = i === 0;
    next.disabled = i >= cards.length - 1;
    next.classList.toggle('pulse', !next.disabled && solvedOf(cards[i]));
    nav.hidden = head.hidden = n < 2;
    Help.touch(askOf(cards[i]));
    if (scroll && el.isConnected) toTop();
    if (onShow && i !== before) onShow(i, cards[i]);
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
    refresh() { if (i >= 0) show(i, false); },
    get index() { return i; },
    get count() { return cards.length; },
    cards
  };
}

/**
 * Fragen-Folge mit Zwischenstand (eine Frage pro Screen):
 * f = qFlow({ label, total, solved, at, make(i, done, next), onAll(letzteKarte, frisch), save({ n, at }) }).
 * make baut Frage i (done = schon gelöst) und ruft next() auf, sobald sie gelöst ist; dann kommt Frage i + 1 dazu.
 * solved/at = gespeicherter Stand (Anzahl gelöster Fragen, gezeigte Frage). save meldet jeden neuen Stand zum Speichern.
 * onAll läuft, wenn alle gelöst sind (frisch = gerade eben, sonst beim Wiederherstellen). f.el einhängen; f.n, f.st, f.next.
 */
function qFlow({ label = 'Frage', total, solved = 0, at = null, make, onAll = null, save = null }) {
  let n = clamp(Math.floor(+solved || 0), 0, total), ready = false;
  const st = qSteps({ label, total, onShow: i => { if (ready && save) save({ n, at: i }); } });
  const next = () => {
    n = Math.min(total, n + 1);
    if (n < total) st.add(make(n, false, next));
    if (save) save({ n, at: st.index });
    if (n >= total && onAll) onAll(st.cards[st.count - 1], true);
  };
  for (let j = 0; j <= Math.min(n, total - 1); j++) st.add(make(j, j < n, next));
  st.show(Number.isInteger(at) ? clamp(at, 0, st.count - 1) : st.count - 1, false);
  if (n >= total && onAll) onAll(st.cards[st.count - 1], false);
  ready = true;
  return { el: st.el, st, next, get n() { return n; } };
}

/**
 * Reihenfolge-Frage (Herleitung ordnen): orderq({ q, label, steps:[{ t, need }], free:[[0, 1]], task, intro,
 * okTitle, okText (Text oder Funktion(Fehler)), needDefault, listLabel, hintFirst, hintLater, done, onSolved(fehler), onMiss(fehler) }) → Frage-Karte.
 * Ziehen am Griff ⋮⋮ oder antippen + Ziel antippen. need = warum der Schritt an dieser Stelle noch nicht stehen kann.
 * listLabel/hintFirst/hintLater: Listenname und Tipps, wenn die Kette keine Rechnung ist (z. B. eine Schlusskette).
 * Für Claude stehen die Schritte als A, B, C … (Anfangsreihenfolge) im Kontext, deine Reihenfolgen als Buchstabenfolge.
 */
function orderq({ q, label = '', steps, free = [], task = '', intro = 'So geht’s: am Griff ⋮⋮ ziehen, oder einen Schritt antippen und dann die Stelle, an die er soll.', okTitle = 'Richtig hergeleitet!', okText = 'Jeder Schritt folgt aus dem vorherigen.', needDefault = 'Jeder Schritt darf nur verwenden, was vorher schon dasteht.', listLabel = 'Rechenschritte', hintFirst = 'Womit fängt alles an? Mit der Idee bzw. der Ausgangsgleichung, nicht mit einem Rechenschritt.', hintLater = 'Welcher Schritt braucht **nur** das, was in den grün markierten Schritten schon dasteht?', done = false, onSolved = null, onMiss = null }) {
  const order = shuffle(steps.map((_, k) => k));
  if (orderBad(order, free) === -1) order.reverse();
  const letter = {};
  order.forEach((si, k) => { letter[si] = 'ABCDEFGHIJKL'[k]; });
  const card = qcard({ q, label, ctx: { task: task || q, options: order.map(si => steps[si].t), optLabel: 'Schritte (ungeordnet)' } });
  const list = h('ol', { class: 'sort-list', 'aria-label': listLabel });
  order.forEach(si => list.append(h('li', { class: 'sort-item', 'data-i': si },
    h('span', { class: 'grip', 'aria-label': 'Ziehen zum Verschieben', title: 'ziehen' }, '⋮⋮'),
    h('span', { class: 'num' }), h('div', { class: 'body', html: rich(steps[si].t) }))));
  const fb = h('div', { class: 'stack-s' });
  const check = h('button', { class: 'btn primary', type: 'button' }, 'Reihenfolge prüfen');
  card.add(intro ? h('p', { class: 'muted' }, intro) : null, list, h('div', { class: 'row' }, check), fb);
  sortable(list, { onChange: () => { $$('.sort-item', list).forEach(x => x.classList.remove('ok', 'bad')); } });
  let mistakes = 0, solved = false;
  const seqOf = cur => 'Reihenfolge ' + cur.map(si => letter[si]).join(' – ');
  const okBody = () => (typeof okText === 'function' ? okText(mistakes) : okText);
  function lockRight() {
    const items = $$('.sort-item', list).sort((a, b) => a.dataset.i - b.dataset.i);
    items.forEach(it => { list.append(it); it.classList.remove('bad', 'picked'); it.classList.add('ok'); });
    list.classList.add('locked');
    $$('.num', list).forEach((n, k) => { n.textContent = (k + 1) + '.'; });
    check.disabled = true;
    solved = true;
    return items.map(it => +it.dataset.i);
  }
  if (done) {
    const cur = lockRight();
    askCtx(card, { tries: [{ t: seqOf(cur), ok: true }], solved: true, feedback: 'Richtige Reihenfolge: ' + cur.map(si => plain(steps[si].t)).join(' → ') }, false);
    fb.append(feedback(true, { title: 'Schon gelöst.', body: 'So sieht die fertige Herleitung aus.' }));
    return card;
  }
  check.addEventListener('click', () => {
    if (solved) return;
    const items = $$('.sort-item', list);
    const cur = items.map(it => +it.dataset.i);
    items.forEach(x => x.classList.remove('ok', 'bad'));
    fb.innerHTML = '';
    const bad = orderBad(cur, free);
    if (bad === -1) {
      items.forEach(x => x.classList.add('ok'));
      list.classList.add('locked');
      check.disabled = true;
      solved = true;
      const body = okBody();
      askTry(card, seqOf(cur), true, { solved: true, feedback: plain(body) });
      fb.append(feedback(true, { title: okTitle, body }));
      stamp(card, true);
      if (onSolved) onSolved(mistakes);
      return;
    }
    mistakes++;
    for (let k = 0; k < bad; k++) items[k].classList.add('ok');
    items[bad].classList.add('bad');
    const wrong = steps[cur[bad]];
    const reason = wrong.need || needDefault;
    askTry(card, seqOf(cur), false, { feedback: `${bad === 0 ? 'Schon der erste Schritt' : `Bis Schritt ${bad} stimmt alles, aber Schritt ${bad + 1}`} („${plain(wrong.t)}“) passt dort noch nicht. ${plain(reason)}` });
    fb.append(feedback(false, {
      title: bad === 0 ? 'Der Anfang stimmt noch nicht.' : `Bis Schritt ${bad} passt alles. Schritt ${bad + 1} noch nicht.`,
      body: 'Der rot markierte Schritt kann hier noch nicht kommen.', reason,
      hint: bad === 0 ? hintFirst : hintLater
    }));
    stamp(card, false);
    fb.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
    if (onMiss) onMiss(mistakes);
  });
  if (typeof Fehlerheft !== 'undefined') Fehlerheft.tag(card, 'orderq', arguments[0]); // Bauanleitung fürs Fehlerheft
  return card;
}

/**
 * Lückensatz: gapq({ q, label, text: 'Satz mit [0] und [1]', gaps:[{ opts:[…], ok, why }], task, done,
 * onSolved(fehler), onMiss(fehler, neu) }) → Frage-Karte. Lücke antippen, im Wortkasten wählen, dann prüfen.
 * Jede falsche Lücke zählt als ein Fehler (neu = falsche Lücken dieses Versuchs). task = Situation, die der Satz voraussetzt (der Satz selbst kommt dazu).
 */
function gapq({ q = 'Ergänze die Lücke.', label = '', text, gaps, task = '', done = false, onSolved = null, onMiss = null }) {
  const n = gaps.length;
  const blank = plain(String(text).replace(/\[(\d)\]/g, (_, d) => (n > 1 ? ` ___ (Lücke ${+d + 1}) ` : ' ___ ')));
  const card = qcard({ q, label, ctx: {
    task: (task ? task + ' ' : '') + 'Satz: „' + blank + '“',
    options: n > 1 ? gaps.map((g, k) => `Lücke ${k + 1}: ${g.opts.map(plain).join(' / ')}`) : gaps[0].opts.slice(),
    optLabel: n > 1 ? 'Wortkasten' : 'Antwortmöglichkeiten'
  } });
  const chosen = gaps.map(() => -1);
  const optOrder = gaps.map(g => shuffle(g.opts.map((_, k) => k)));
  let active = 0, mistakes = 0, solved = false;
  const para = h('p', { class: 'gap-text' });
  const bank = h('div', { class: 'bank' });
  const fb = h('div', { class: 'stack-s' });
  const check = h('button', { class: 'btn primary', type: 'button' }, n > 1 ? 'Lücken prüfen' : 'Prüfen');
  const gapBtns = [];
  String(text).split(/\[(\d)\]/).forEach((p, k) => {
    if (k % 2 === 0) { if (p) para.append(h('span', { html: rich(p) })); return; }
    const gi = +p;
    const b = h('button', { class: 'gap', type: 'button', 'aria-label': `Lücke ${gi + 1}` }, '…');
    b.addEventListener('click', () => { if (solved) return; active = gi; render(); Sound.play('click'); });
    gapBtns[gi] = b;
    para.append(b);
  });
  card.add(para, bank, h('div', { class: 'row' }, check), fb);
  const said = () => gaps.map((g, k) => (n > 1 ? `Lücke ${k + 1}: ` : '') + plain(g.opts[chosen[k]])).join(', ');
  const whyAll = sep => gaps.map((g, k) => (n > 1 ? `**Lücke ${k + 1}:** ` : '') + g.why).join(sep);
  function render() {
    gapBtns.forEach((b, k) => {
      b.innerHTML = chosen[k] < 0 ? '…' : rich(gaps[k].opts[chosen[k]]);
      b.classList.toggle('active', !solved && k === active);
    });
    bank.innerHTML = '';
    if (solved) return;
    bank.append(h('span', { class: 'pixel muted' }, n > 1 ? `Lücke ${active + 1}:` : 'Wortkasten:'));
    optOrder[active].forEach(oi => {
      const o = h('button', { class: 'chip', type: 'button', html: rich(gaps[active].opts[oi]), 'aria-pressed': String(chosen[active] === oi) });
      o.addEventListener('click', () => {
        chosen[active] = oi;
        gapBtns[active].classList.remove('bad', 'ok');
        const nxt = chosen.findIndex((c, k) => c < 0 && k > active);
        const any = chosen.findIndex(c => c < 0);
        if (nxt >= 0) active = nxt; else if (any >= 0) active = any;
        render(); Sound.play('click');
      });
      bank.append(o);
    });
  }
  function finish() {
    solved = true;
    gapBtns.forEach(b => { b.disabled = true; b.classList.remove('bad'); b.classList.add('ok'); });
    check.disabled = true;
    render();
  }
  if (done) {
    gaps.forEach((g, k) => { chosen[k] = g.ok; });
    finish();
    askCtx(card, { tries: [{ t: said(), ok: true }], solved: true, feedback: plain(whyAll(' ')) }, false);
    fb.append(feedback(true, { title: 'Schon gelöst.', reason: whyAll('<br>') }));
    return card;
  }
  check.addEventListener('click', () => {
    if (solved) return;
    fb.innerHTML = '';
    if (chosen.some(c => c < 0)) { fb.append(feedback(false, { title: 'Da fehlt noch was.', body: n > 1 ? 'Füll zuerst alle Lücken aus.' : 'Wähl zuerst ein Wort aus dem Wortkasten.' })); return; }
    const wrong = [];
    gaps.forEach((g, k) => {
      gapBtns[k].classList.remove('ok', 'bad');
      if (chosen[k] === g.ok) gapBtns[k].classList.add('ok'); else { gapBtns[k].classList.add('bad'); wrong.push(k); }
    });
    if (!wrong.length) {
      finish();
      askTry(card, said(), true, { solved: true, feedback: plain(whyAll(' ')) });
      fb.append(feedback(true, { title: mistakes ? 'Jetzt stimmt’s!' : 'Richtig!', reason: whyAll('<br>') }));
      stamp(card, true);
      if (onSolved) onSolved(mistakes);
      return;
    }
    mistakes += wrong.length;
    askTry(card, said(), false, { feedback: wrong.map(k => (n > 1 ? `Lücke ${k + 1}: ` : '') + plain(gaps[k].why)).join(' ') });
    fb.append(feedback(false, {
      title: n > 1 ? `${wrong.length} Lücke${wrong.length === 1 ? '' : 'n'} noch falsch (rot).` : 'Nicht ganz – nochmal!',
      reason: wrong.map(k => (n > 1 ? `**Lücke ${k + 1}:** ` : '') + gaps[k].why).join('<br>'),
      hint: n > 1 ? 'Ändere nur die roten Lücken und prüf nochmal.' : ''
    }));
    stamp(card, false);
    active = wrong[0]; render();
    if (onMiss) onMiss(mistakes, wrong.length);
  });
  render();
  if (typeof Fehlerheft !== 'undefined') Fehlerheft.tag(card, 'gapq', arguments[0]); // Bauanleitung fürs Fehlerheft
  return card;
}

/**
 * Erklär-Frage mit eigenem Text (Schularbeit): explainq({ q, label, keys:[…], id, minText = 40, score(k, n) → Punkte,
 * task, done: { checked:[…] } | null, onRated(punkte, checked[]) }) → Frage-Karte.
 * Der Text wird als Entwurf gespeichert (Progress.draft(id)). Die Musterlösung erscheint erst ab minText Zeichen
 * eigenem Text, danach hakst du ehrlich ab, was drinsteckt. Für Claude: dein Text, die Kernpunkte erst nach dem Aufdecken.
 */
function explainq({ q, label = '', keys, id, minText = 40, score = (k, n) => Math.round(k / n * 30) / 10, task = '', done = null, onRated = null }) {
  const card = qcard({ q, label, ctx: { task: task || q, own: true } });
  const ta = h('textarea', { class: 'answer', id: 'ex-' + id, placeholder: 'Schreib hier deine Erklärung (wie bei der Schularbeit) …', 'aria-label': 'Deine Erklärung' });
  ta.value = Progress.draft(id);
  const reveal = h('button', { class: 'btn small', type: 'button' }, 'Musterlösung zeigen');
  const sol = h('div', { class: 'stack-s', hidden: true });
  const checks = keys.map((k, j) => {
    const cid = `ex-${id}-k${j}`;
    const cb = h('input', { type: 'checkbox', id: cid });
    return { cb, row: h('label', { class: 'key-row', for: cid }, cb, h('span', { html: rich(k) })) };
  });
  const rate = h('button', { class: 'btn small primary', type: 'button' }, 'Punkte übernehmen');
  sol.append(h('div', { class: 'pixel ink' }, 'Musterlösung: Diese Punkte sollten vorkommen'), ...checks.map(c => c.row),
    h('p', { class: 'muted' }, 'Hak ehrlich ab, was in deiner Erklärung steckt (sinngemäß reicht).'), rate);
  const needText = h('p', { class: 'muted' }, `Erst selbst erklären: Die Musterlösung kommt ab ${minText} Zeichen eigenem Text.`);
  const keysText = () => keys.map(k => '• ' + plain(k)).join(' ');
  const syncText = () => { const t = ta.value.trim(); askCtx(card, { tries: t ? [{ t, ok: null }] : [] }, false); };
  const gate = () => { const ok = ta.value.trim().length >= minText; reveal.disabled = !ok; needText.hidden = ok || !sol.hidden; };
  ta.addEventListener('input', () => { Progress.draft(id, ta.value); gate(); syncText(); });
  ta.addEventListener('focus', () => Help.touch(card));
  reveal.addEventListener('click', () => {
    if (ta.value.trim().length < minText) return;
    sol.hidden = false; reveal.hidden = true; needText.hidden = true;
    askCtx(card, { feedback: 'Musterlösung (Kernpunkte): ' + keysText() });
    Sound.play('click');
  });
  function rated(sel, fresh) {
    ta.readOnly = true;
    checks.forEach((c, j) => { c.cb.checked = !!sel && sel.includes(j); c.cb.disabled = true; });
    rate.disabled = true;
    sol.hidden = false; reveal.hidden = true; needText.hidden = true;
    if (!sel) { // bewertet, aber ohne gespeicherte Häkchen (Zwischenstand von früher)
      sol.append(feedback(true, { title: 'Schon bewertet.' }));
      askCtx(card, { solved: true, feedback: 'Musterlösung (Kernpunkte): ' + keysText() }, fresh);
      return;
    }
    const k = sel.length;
    const missing = keys.filter((_, j) => !sel.includes(j));
    sol.append(feedback(k === keys.length, {
      title: k === keys.length ? 'Vollständig!' : `${k} von ${keys.length} Kernpunkten drin.`,
      body: missing.length ? 'Das fehlte noch: ' + missing.join(' · ') : 'Alle Kernpunkte erklärt.',
      hint: missing.length ? 'Lies die fehlenden Punkte nochmal und formuliere sie in eigenen Worten.' : ''
    }));
    askCtx(card, { solved: true, feedback: `Musterlösung (Kernpunkte): ${keysText()} Abgehakt habe ich ${k} von ${keys.length}.` + (missing.length ? ' Gefehlt hat: ' + missing.map(plain).join(' · ') : '') }, fresh);
  }
  rate.addEventListener('click', () => {
    if (rate.disabled) return;
    const sel = checks.map((c, j) => (c.cb.checked ? j : -1)).filter(j => j >= 0);
    rated(sel, true);
    if (onRated) onRated(score(sel.length, keys.length), sel);
  });
  card.add(ta, h('div', { class: 'row' }, reveal), needText, sol);
  syncText();
  if (done) rated(Array.isArray(done.checked) ? done.checked : null, false); else gate();
  return card;
}

/* Mini-TeX → Klartext (für Claude und Vorlese-Texte): \frac{a}{b} → a/b bzw. (a)/(b), \sqrt{x} → √x bzw. √(x),
   0{,}64 → 0,64, 10^{−8} → 10^−8, L_0 → L₀, t_{Erde} → t_Erde, \text{m} → m. Verschachtelung beliebig tief. */
const SUB_DIGITS = '₀₁₂₃₄₅₆₇₈₉';
const TEX_SYM = { cdot: '·', times: '×', approx: '≈', gamma: 'γ', beta: 'β', Delta: 'Δ', delta: 'δ', tau: 'τ', lambda: 'λ', mu: 'µ', pi: 'π', varphi: 'φ', phi: 'φ', alpha: 'α', omega: 'ω', infty: '∞', le: '≤', leq: '≤', ge: '≥', geq: '≥', neq: '≠', pm: '±', to: '→', rightarrow: '→', Rightarrow: '⇒', cdots: '…', ldots: '…', prime: '′', quad: ' ', qquad: ' ' };
function texPlain(src) {
  src = String(src);
  let i = 0;
  const balanced = s => { let d = 0; for (let k = 0; k < s.length; k++) { if (s[k] === '(') d++; else if (s[k] === ')' && --d === 0 && k < s.length - 1) return false; } return d === 0; };
  const atomic = s => /^[-−+]?[\p{L}\p{N},.′'°µ_^]+$/u.test(s) || (/^√?\(.*\)$/.test(s) && balanced(s.replace(/^√/, '')));
  const wrap = s => (atomic(s) ? s : `(${s})`);
  function group() {
    if (src[i] === '{') { i++; const out = seq('}'); i++; return out.trim(); }
    if (src[i] === '\\') return command();
    return src[i++] || '';
  }
  function command() {
    const m = /^\\([a-zA-Z]+|.)/.exec(src.slice(i));
    if (!m) { i++; return ''; }
    const name = m[1];
    i += m[0].length;
    if (name === 'frac') { const a = group(), b = group(); return `${wrap(a)}/${wrap(b)}`; }
    if (name === 'sqrt') return '√' + wrap(group());
    if (name === 'text' || name === 'mathrm' || name === 'mathit' || name === 'operatorname') return group();
    if (name === ',' || name === ';' || name === ' ' || name === ':') return ' ';
    if (name === '!') return '';
    if (name === '\\') return '; ';
    return TEX_SYM[name] || name;
  }
  function seq(stop) {
    let out = '';
    while (i < src.length && src[i] !== stop) {
      const ch = src[i];
      if (ch === '\\') out += command();
      else if (ch === '^' || ch === '_') {
        i++;
        const braced = src[i] === '{', g = group(), arg = braced ? wrap(g) : g;
        out += ch === '_' && /^\d+$/.test(g) ? g.replace(/\d/g, d => SUB_DIGITS[d]) : ch + arg;
      }
      else if (ch === '{') { i++; out += seq('}'); i++; }
      else { out += ch; i++; }
    }
    return out;
  }
  return seq(null);
}
/** HTML/Mini-TeX → lesbarer Klartext */
const PLAIN_TAG = /<\/?[a-z][a-z0-9-]*(?:\s[^<>]*)?\/?>/gi; // Tag = „<“ direkt vor einem Namen; „0 < v“ ist keiner
function plain(s) {
  // Nur echte Tags entfernen: „<“ und „>“ als Rechenzeichen (0 < v < c, $a<b$) bleiben stehen
  let t = String(s == null ? '' : s).replace(/<br\s*\/?>/gi, ' ')
    .replace(/\$\$[^$]+\$\$|\$[^$]+\$/g, m => m.replace(/</g, '&lt;').replace(/>/g, '&gt;'))
    .replace(PLAIN_TAG, '');
  t = t.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  // Formeln ($…$) immer übersetzen, den Fließtext dazwischen nur, wenn darin TeX steht (ältere Texte ohne $)
  t = t.split(/(\$\$[^$]+\$\$|\$[^$]+\$)/).map((part, k) => (k % 2 ? texPlain(part.replace(/^\$\$?|\$\$?$/g, ''))
    : /\\[a-zA-Z,;]|[{}]|\w_\{|\^\{/.test(part) ? texPlain(part) : part)).join('');
  return t.replace(/[{}$]|\*\*|==/g, '').replace(/\s+/g, ' ').trim();
}

const ASK_URL_MAX = 2000;
const askUrl = text => 'https://claude.ai/new?q=' + encodeURIComponent(text);
const ASK_LEVEL = 'Ich lerne für eine Physik-Schularbeit (Oberstufe, Österreich).';

/**
 * Spiel-Angaben aus Texten für Claude entfernen (Claude kennt das Spiel nicht): Klammern mit „Welt N“,
 * Zusätze wie „– Stoff von Welt 3“ und Sätze, die nur auf eine andere Welt verweisen.
 */
function askClean(s) {
  // Foto-Nummern der Mitschrift kennt Claude nicht: „Mitschrift (IMG_45846):“ → „Mitschrift:“
  let t = String(s == null ? '' : s)
    .replace(/\(\s*IMG_\d+(?:\s*(?:\/|,|und)\s*(?:IMG_)?\d+)*\s*:\s*/g, '(')
    .replace(/\s*\(\s*IMG_\d+(?:\s*(?:\/|,|und)\s*(?:IMG_)?\d+)*\s*\)/g, '')
    .replace(/\s*IMG_\d+(?:\s*(?:\/|,|und)\s*(?:IMG_)?\d+)*/g, '')
    .replace(/\s*\(\d+(?:,\d+)? von \d+ Punkten\)/g, '')
    .replace(/\s*\b\d+(?:,\d+)? von \d+ Punkten\.?/g, '');
  if (!/\bWelt(?:en)? \d/.test(t)) return t;
  t = t.replace(/\s*\([^()]*\bWelt(?:en)? \d[^()]*\)/g, '')
    .replace(/\s*[–—]\s*(?:Stoff (?:von|aus|in) |siehe |mehr in |kommt in )?(?:\*\*)?Welt(?:en)? \d(?:\*\*)?[^.!?;]*/g, '');
  const parts = t.split(/(?<=[.!?])\s+/);
  const kept = parts.filter(p => !/\bWelt(?:en)? \d/.test(p));
  return (kept.length ? kept : parts).join(' ').trim();
}

/**
 * Text für Claude: deine Frage, Thema, Aufgabe, Möglichkeiten, Werte, deine Antworten, Rückmeldung.
 * full: ungekürzt (zum Kopieren); sonst so gekürzt, dass er in einen Link passt.
 */
function askText(question, card = null, { full = false } = {}) {
  const own = String(question || '').trim();
  const a = card && card._ask ? card._ask : null;
  const m = Help.cur || {};
  // Thema: Quellwelt der Karte (Welt 10 mischt Aufgaben aus Welt 1 bis 9), sonst die Welt des Bildschirms
  const w = (a && a.world && typeof WORLDS !== 'undefined' && WORLDS[a.world]) || (Help.where && Help.where.world);
  const cut = (x, n) => (x.length > n ? x.slice(0, Math.max(0, n - 1)) + '…' : x);
  // Regler-Werte des Modus nur, wenn die Karte nicht ausdrücklich ohne sie auskommt (lab: false)
  const vals = Object.assign({}, a && a.lab === false ? {} : (m.values || {}), (a && a.values) || {});
  const valStr = Object.entries(vals).map(([k, v]) => `${plain(k)} = ${plain(v)}`).join(', ');
  const task = plain(askClean(a ? a.task : m.task));
  const opts = a && a.options ? a.options.map((o, k) => `${'ABCDEFGHIJKL'[k] || '-'}) ${plain(askClean(o))}`) : [];
  const tries = a ? (a.tries || []) : (m.answer ? [{ t: m.answer, ok: null }] : []);
  const fb = plain(askClean(a ? a.feedback : m.feedback));
  const solved = !!(a && a.solved);
  // Eigener Text einer Erklär-Frage (own: true): eine Antwort ohne richtig/falsch
  const ownText = !!(a && a.own) && tries.length === 1 && tries[0].ok == null;
  // Antworten ohne Bewertung (z. B. eine Vorhersage, für die es noch kein Richtig oder Falsch gibt)
  const open = !ownText && tries.length > 0 && tries.every(x => x.ok == null);
  const tail = own ? `${ASK_LEVEL} Erklär es mir bitte verständlich.`
    : ownText ? `${ASK_LEVEL} Sag mir bitte, was an meiner Erklärung stimmt und was noch fehlt, und erklär es mir verständlich.`
      : open ? `${ASK_LEVEL} Sag mir bitte, ob meine Antwort stimmt, und erklär mir verständlich, was dahintersteckt.`
      : solved ? `${ASK_LEVEL} Erklär mir bitte verständlich, warum die richtige Antwort stimmt und was dahintersteckt.`
        : tries.length ? `${ASK_LEVEL} Erklär mir bitte verständlich, was an meiner Antwort nicht stimmt und wie ich auf die richtige Lösung komme.`
          : `${ASK_LEVEL} Erklär mir bitte verständlich, worum es bei dieser Aufgabe geht und wie ich sie lösen kann.`;
  const build = (tl, ol, fl, al) => {
    const L = [];
    if (own) L.push('Meine Frage: ' + own, '');
    if (w) L.push('Thema: ' + w.full);
    if (task) L.push('Aufgabe: ' + cut(task, tl));
    if (opts.length) L.push(((a && a.optLabel) || 'Antwortmöglichkeiten') + ': ' + opts.map(o => cut(o, ol)).join(' | '));
    if (valStr) L.push('Werte: ' + cut(valStr, 300));
    if (tries.length) L.push((tries.length > 1 ? 'Meine Antworten: ' : ownText ? 'Meine Erklärung: ' : 'Meine Antwort: ') + tries.map(t => `„${cut(plain(ownText ? t.t : askClean(t.t)), ownText ? al * 3 : al)}“${t.ok === true ? ' (richtig)' : t.ok === false ? ' (falsch)' : ''}`).join(', '));
    if (a && a.shown) L.push('Den Lösungsweg habe ich mir anzeigen lassen.');
    if (fb) L.push((solved ? 'Erklärung dazu: ' : 'Rückmeldung: ') + cut(fb, fl));
    L.push('', tail);
    return L.join('\n');
  };
  // Kürzen, bis der Link passt: zuerst Rückmeldung, Möglichkeiten und Antworten, die Aufgabe zuletzt
  if (full) return build(4000, 1000, 3000, 1000);
  let tl = 1400, ol = 220, fl = 700, al = 160, text = build(tl, ol, fl, al);
  for (let k = 0; k < 14 && askUrl(text).length > ASK_URL_MAX; k++) {
    fl = Math.max(140, Math.floor(fl * .7));
    ol = Math.max(45, Math.floor(ol * .8));
    al = Math.max(60, Math.floor(al * .85));
    if (k > 3) tl = Math.max(420, Math.floor(tl * .85));
    text = build(tl, ol, fl, al);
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
  const aboutTask = target && target._ask ? plain(target._ask.about || target._ask.task) : '';
  const about = aboutTask
    ? h('p', { class: 'ask-about' }, h('b', {}, 'Zu dieser Frage: '), aboutTask.length > 150 ? aboutTask.slice(0, 149) + '…' : aboutTask)
    : h('p', { class: 'ask-about' }, h('b', {}, 'Zu dieser Seite: '), 'keine einzelne Frage gewählt. Tipp: Jede Frage hat unten einen eigenen Knopf „Frag Claude“.');
  const webBtn = h('button', { class: 'btn primary block', onclick: () => go('web') }, 'In Claude öffnen (Browser)');
  const appBtn = h('button', { class: 'btn block', onclick: () => go('app') }, 'In der Claude-App öffnen');
  const longNote = h('p', { class: 'muted', hidden: true }, 'Zu lang für einen Link. Kopier den Text und füg ihn in Claude ein.');
  const cutNote = h('p', { class: 'muted', hidden: true }, 'Der Link enthält eine gekürzte Fassung. „Nur kopieren“ nimmt den ganzen Text.');
  // Angezeigt und kopiert wird der ganze Kontext, der Link bekommt bei Bedarf eine gekürzte Fassung
  const upd = () => {
    const full = askText(q.value, target, { full: true });
    const link = askText(q.value, target);
    pre.textContent = full;
    const tooLong = askUrl(link).length > ASK_URL_MAX;
    webBtn.hidden = appBtn.hidden = tooLong;
    longNote.hidden = !tooLong;
    cutNote.hidden = tooLong || link === full;
  };
  q.addEventListener('input', upd);
  const go = async kind => {
    const text = askText(q.value, target);
    const full = askText(q.value, target, { full: true });
    const url = askUrl(text);
    const linkOk = url.length <= ASK_URL_MAX;
    // Fenster sofort im Klick öffnen (Popup-Blocker), erst danach kopieren
    if (kind === 'web' && linkOk) window.open(url, '_blank', 'noopener');
    if (kind === 'app' && linkOk) location.href = 'claude://claude.ai/new?q=' + encodeURIComponent(text);
    const ok = await copyText(full);
    toast(ok ? (kind === 'copy' || !linkOk ? 'Kontext kopiert – in Claude einfügen' : 'Kontext kopiert – falls das Feld leer ist, einfach einfügen') : 'Kopieren ging nicht – Text unten markieren und kopieren', 3200);
  };
  upd();
  const box = h('div', { class: 'modal stack ask-sheet' },
    h('h2', { class: 'ink' }, 'Frag Claude'),
    about,
    h('label', { class: 'pixel', for: 'ask-q' }, 'Deine Frage'), q,
    h('details', {}, h('summary', {}, 'Kontext anzeigen (wird mitgeschickt)'), pre),
    h('div', { class: 'stack-s' }, webBtn, appBtn, longNote, cutNote,
      h('button', { class: 'btn ghost block', onclick: () => go('copy') }, 'Nur kopieren')),
    h('button', { class: 'btn small ghost', onclick: () => Overlay.closeAll() }, 'Schließen'));
  Overlay.open(box);
}
