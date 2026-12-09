'use strict';
/* =====================================================================
   Welt 10 · Zusammenfassung (Modus „zettel“)
   Ein Spickzettel über Welt 1 bis 9: oben die 12 Sätze, darunter je Welt eine Karte mit Kernpunkten
   und drei Klappen (Warum?, Herleitung, Fallen), am Ende „Formeln umstellen“. Inhalt: zettel-data.js.
   Karteikarten: alle Warum-Fragen, Runden zu 10 Karten (etwa 3 Minuten). Reihenfolge: zuletzt nicht
   gewusste zuerst, dann nie gesehene, dann am längsten nicht gesehene.
   Speicher: nur localStorage 'kk.zettel'. Nichts in Store.data, kein Store.save(), kein stamp():
   Die Seite löst keinen Upload aus (KV-Schreiblimit).
   Druck: Print-CSS in w10-zettel.css (A4, alle Klappen offen, höchstens 4 Seiten).
   KKZettel (auch in Node): cards, order, pickRound, rate, ROUND, KEY.
   ===================================================================== */
(g => {
  const KEY = 'kk.zettel';
  const ROUND = 10;   // etwa 3 Minuten

  /** Alle Warum-Fragen als Karteikarten: [{ id: 'w2-3', w, q, a }] */
  function cards(Z = g.ZETTEL) {
    const out = [];
    for (const W of (Z && Z.welten) || []) (W.warum || []).forEach((x, i) => out.push({ id: `${W.w}-${i + 1}`, w: W.w, q: x.q, a: x.a }));
    return out;
  }
  /**
   * Reihenfolge der Karten. seen = { id: { t: zuletzt bewertet (ms), k: 1 gewusst | 0 nicht gewusst } }.
   * 1. zuletzt nicht gewusst (k = 0), die am längsten zurückliegenden zuerst
   * 2. nie gesehen, in der Reihenfolge des Zettels
   * 3. gewusst, am längsten nicht gesehen zuerst
   */
  function order(ids, seen = {}) {
    const pos = new Map(ids.map((id, i) => [id, i]));
    const s = id => (seen && seen[id] && typeof seen[id] === 'object' ? seen[id] : null);
    const group = id => (!s(id) ? 1 : +s(id).k === 0 ? 0 : 2);
    const t = id => (s(id) ? +s(id).t || 0 : 0);
    return ids.slice().sort((a, b) => group(a) - group(b) || t(a) - t(b) || pos.get(a) - pos.get(b));
  }
  /** Karten einer Runde */
  function pickRound(ids, seen, n = ROUND) { return order(ids, seen).slice(0, n); }
  /** Bewertung eintragen (rein: gibt einen neuen Stand zurück) */
  function rate(st, id, known, now = Date.now()) {
    const seen = Object.assign({}, st && st.seen, { [id]: { t: now, k: known ? 1 : 0 } });
    return Object.assign({}, st, { seen });
  }
  const answerText = a => [].concat(a).join(' ');

  g.KKZettel = { cards, order, pickRound, rate, answerText, ROUND, KEY };
  if (typeof registerMode !== 'function') return; // Node: nur die Logik

  /* ---------- Icon des Modus (Karopapier mit Textmarker) ---------- */
  if (typeof SPR !== 'undefined' && !SPR.w10Zettel) {
    Object.assign(SPR, {
      w10Zettel: [
        '..kkkkkkkkkk....',
        '..krwwLwwwLkk...',
        '..krwwLwwwLkwk..',
        '..krLLLLLLLkkkk.',
        '..krwbbbbwLwwwk.',
        '..krwwLwwwLwwwk.',
        '..krLLLLLLLLLLk.',
        '..kryyyyyyyywwk.',
        '..krybbbbbbywwk.',
        '..kryyyyyyyyLLk.',
        '..krwwLwwwLwwwk.',
        '..krwbbbbbbbwwk.',
        '..krLLLLLLLLLLk.',
        '..krwbbbbwLwwwk.',
        '..krwwLwwwLwwwk.',
        '..kkkkkkkkkkkkk.'
      ]
    });
  }

  /* ---------- Speicher (nur dieses Gerät) ---------- */
  let mem = null;   // ohne localStorage (privates Fenster): Stand lebt bis zum Neuladen
  function load(ids) {
    let v = null;
    try { v = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { v = mem; }
    if (!v || typeof v !== 'object') v = mem || {};
    const seen = v.seen && typeof v.seen === 'object' ? v.seen : {};
    const ok = new Set(ids);
    let run = v.run && Array.isArray(v.run.ids) && v.run.ids.length && v.run.ids.every(id => ok.has(id)) ? v.run : null;
    if (run) run = { ids: run.ids.slice(), at: clamp(Math.floor(+run.at || 0), 0, run.ids.length), res: Array.isArray(run.res) ? run.res.slice(0, run.ids.length) : [] };
    return { v: 1, seen, run };
  }
  function save(st) {
    mem = st;
    try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { /* privat: bleibt in mem */ }
  }

  /* ---------- Darstellung ---------- */
  const BONUS = '<span class="zt-bonus">Bonus</span>';
  /** Mini-TeX, Textmarker; „(Bonus)“ und „Bonus:“ werden zum Bonus-Schild (wie in den Spickzetteln) */
  const rx = s => rich(s).replace(/\(Bonus\)/g, BONUS).replace(/(^|>)Bonus:\s*/g, `$1${BONUS} `);
  const worldOf = w => WORLD_INDEX.find(x => x.id === w) || { num: +String(w).slice(1), icon: '' };
  /** Kontext für „Frag Claude“: Frage und Kurzantwort, Thema der Quellwelt */
  const askOf = (w, x) => ({ world: w, task: x.q, about: x.q, feedback: 'Kurzantwort: ' + answerText(x.a), solved: true, lab: false });

  function item(x) {
    if (typeof x === 'string') return h('li', { html: rx(x) });
    const li = h('li', {}, h('span', { html: rx(x.t) }));
    if (x.std) li.append(' ', h('span', { class: 'zt-std' }, 'Standardbeispiel'));
    if (x.sub) li.append(h(x.ol ? 'ol' : 'ul', { class: 'zt-sub' }, ...x.sub.map(item)));
    return li;
  }
  const answer = (a, cls) => (Array.isArray(a)
    ? h('ul', { class: cls }, ...a.map(t => h('li', { html: rx(t) })))
    : h('p', { class: cls, html: rx(a) }));

  let uid = 0;
  /** Klappe im Stil der Warum-Klappe (why() in ui.js), Inhalt als Elemente */
  function klappe(label, sign, kids, cls) {
    const id = 'zt-k' + (++uid);
    const body = h('div', { class: 'why-body zt-kb', id, hidden: true }, ...kids);
    const btn = h('button', { class: 'why-btn', type: 'button', 'aria-expanded': 'false', 'aria-controls': id },
      h('span', { class: 'q', 'aria-hidden': 'true' }, sign), h('span', {}, label));
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      body.hidden = !open;
      if (open) { Sound.play('rustleOpen'); Sound.play('bell', { vol: .6, when: .05 }); } else Sound.play('rustleClose');
    });
    return h('div', { class: 'why zt-k ' + cls }, btn, body);
  }
  /** Eine Warum-Frage mit Kurzantwort und eigenem „Frag Claude“ */
  function qa(w, x) {
    const card = h('div', { class: 'zt-qa' }, h('p', { class: 'zt-q', html: rx(x.q) }), answer(x.a, 'zt-a'));
    askCtx(card, askOf(w, x), false);
    return withFoot(card);
  }
  function block(b) {
    const el = h('div', { class: 'zt-hl' });
    if (b.h) el.append(h('h4', { html: rx(b.h) }));
    if (b.intro) el.append(h('p', { class: 'zt-intro', html: rx(b.intro) }));
    if (b.ol) el.append(h('ol', {}, ...b.ol.map(item)));
    if (b.ul) el.append(h('ul', {}, ...b.ul.map(item)));
    return el;
  }
  function worldCard(W) {
    const wi = worldOf(W.w);
    const sec = h('section', { class: 'zt-w zt-paper', 'aria-labelledby': 'zt-h-' + W.w },
      h('header', { class: 'zt-wh' },
        h('span', { class: 'zt-ico', html: Sprites.img(wi.icon, 2, { alt: '' }) }),
        h('h3', { id: 'zt-h-' + W.w }, h('span', { class: 'zt-wn' }, `Welt ${wi.num}`), h('span', { class: 'zt-wt' }, W.title)),
        h('button', { class: 'btn small ghost zt-go', type: 'button', 'aria-label': `Zu Welt ${wi.num}`, onclick: () => Router.go(W.w) }, 'Zur Welt')));
    if (W.rezept) sec.append(h('div', { class: 'zt-rezept' }, h('h4', {}, 'Rezept für jede Aufgabe'), h('ol', {}, ...W.rezept.map(item))));
    sec.append(h('ul', { class: 'zt-kern' }, ...W.kern.map(item)));
    const ks = h('div', { class: 'zt-ks' }, klappe('Warum?', '?', W.warum.map(x => qa(W.w, x)), 'zt-k-warum'));
    if (W.herleitung && W.herleitung.length) ks.append(klappe('Wie kommt die Formel zustande?', '=', W.herleitung.map(block), 'zt-k-herl'));
    ks.append(klappe('Fallen', '!', [h('ul', { class: 'zt-fallen' }, ...W.fallen.map(item))], 'zt-k-fallen'));
    sec.append(ks);
    return sec;
  }
  function table(rows) {
    return h('table', { class: 'zt-tab' },
      h('thead', {}, h('tr', {}, ...['Formel', 'aufgelöst', 'Tipp'].map(t => h('th', { scope: 'col' }, t)))),
      h('tbody', {}, ...rows.map(r => h('tr', {},
        h('td', { 'data-l': 'Formel', html: rx(r.f) }),
        h('td', { 'data-l': 'aufgelöst', html: r.auf.map(s => `<span class="zt-af">${rx(s)}</span>`).join('') }),
        h('td', { 'data-l': 'Tipp', html: rx(r.tipp) })))));
  }

  /* ---------- Karteikarten ---------- */
  function makeDeck(all, onClose) {
    const ids = all.map(c => c.id), byId = new Map(all.map(c => [c.id, c]));
    let st = load(ids);
    const bar = pxBar(0, ROUND, { label: 'Karten' });
    const info = h('span', { class: 'muted zt-deck-info' });
    const stage = h('div', { class: 'zt-stage' });
    const el = h('section', { class: 'zt-deck', 'aria-label': 'Karteikarten', hidden: true },
      h('div', { class: 'zt-deck-h' }, h('h2', {}, 'Karteikarten'),
        h('button', { class: 'btn small', type: 'button', onclick: () => onClose() }, 'Zurück zum Zettel')),
      h('div', { class: 'row zt-deck-prog' }, bar, info),
      stage);
    const lvl = () => (Fx.reduced() ? 'aus' : Fx.level());
    const later = (fn, ms) => {
      let t = setTimeout(() => { t = null; Fx.stops.delete(stop); fn(); }, ms);
      const stop = () => { if (t) { clearTimeout(t); t = null; } Fx.stops.delete(stop); };
      Fx.stops.add(stop);
    };
    const focus = b => { if (b && b.isConnected) try { b.focus({ preventScroll: true }); } catch (e) { /* egal */ } };

    function start(fresh) {
      const r = st.run;
      if (fresh || !r || r.at >= r.ids.length) {
        st = Object.assign({}, st, { run: { ids: pickRound(ids, st.seen, ROUND), at: 0, res: [] } });
        save(st);
      }
      bar.set(st.run.at, { tick: false });
      show(false);
    }
    function show(anim) {
      const r = st.run;
      stage.innerHTML = '';
      if (r.at >= r.ids.length) { summary(); return; }
      info.textContent = `Karte ${r.at + 1} von ${r.ids.length}`;
      const c = byId.get(r.ids[r.at]);
      const card = front(c, anim);
      stage.append(card);
      if (anim) focus(card.querySelector('.zt-turn'));
    }
    function meta(c) {
      const wi = worldOf(c.w);
      return h('div', { class: 'zt-fc-meta' }, h('span', { class: 'zt-ico', html: Sprites.img(wi.icon, 2, { alt: '' }) }), h('span', {}, `Welt ${wi.num} · Warum?`));
    }
    function front(c, anim) {
      const card = h('article', { class: 'zt-fc' + (anim && lvl() !== 'aus' ? ' zt-in' : '') });
      const turn = h('button', { class: 'btn primary zt-turn', type: 'button' }, 'Umdrehen');
      turn.addEventListener('click', () => flip(card, c));
      card.append(meta(c), h('p', { class: 'zt-fc-q', html: rx(c.q) }), h('div', { class: 'row zt-fc-act' }, turn));
      return card;
    }
    function back(card, c) {
      card.innerHTML = '';
      card.classList.remove('zt-in');
      card.classList.add('back');
      const yes = h('button', { class: 'btn zt-yes', type: 'button' }, 'gewusst');
      const no = h('button', { class: 'btn zt-no', type: 'button' }, 'nicht gewusst');
      yes.addEventListener('click', () => next(c, true));
      no.addEventListener('click', () => next(c, false));
      card.append(meta(c), h('p', { class: 'zt-fc-q', html: rx(c.q) }), answer(c.a, 'zt-fc-a'), h('div', { class: 'row zt-rate' }, yes, no));
      askCtx(card, askOf(c.w, c), true);
      withFoot(card);
      focus(yes);
    }
    /** Umdrehen: voll = Karte dreht sich um die senkrechte Achse, dezent = Überblenden, aus = sofort */
    function flip(card, c) {
      if (card.classList.contains('back') || card.classList.contains('zt-flip-out')) return;
      Sound.play('page');
      const lv = lvl();
      if (lv !== 'voll') { back(card, c); if (lv === 'dezent') Fx.pulse(card, 'zt-fade', Motion.T.s + 40); return; }
      card.classList.add('zt-flip-out');
      later(() => {
        if (!card.isConnected) return;
        card.classList.remove('zt-flip-out');
        back(card, c);
        Fx.pulse(card, 'zt-flip-in', Motion.T.s + 40);
      }, Motion.T.s);
    }
    function next(c, known) {
      const r = st.run;
      if (r.ids[r.at] !== c.id) return; // doppelt getippt
      st = rate(st, c.id, known, Date.now());
      st.run = { ids: r.ids, at: r.at + 1, res: r.res.concat(known ? 1 : 0) };
      save(st);
      bar.set(st.run.at, { tick: true });
      show(true);
    }
    function summary() {
      const r = st.run, n = r.ids.length, got = r.res.filter(Boolean).length;
      const miss = r.ids.filter((id, i) => !r.res[i]).map(id => byId.get(id));
      info.textContent = 'Runde fertig';
      const again = h('button', { class: 'btn primary', type: 'button', onclick: () => { start(true); focus(stage.querySelector('.zt-turn')); } }, 'Neue Runde');
      stage.append(h('div', { class: 'sheet stack zt-sum' + (lvl() !== 'aus' ? ' zt-in' : '') },
        h('h3', {}, `${got} von ${n} gewusst`),
        miss.length
          ? h('div', { class: 'stack-s' }, h('p', {}, miss.length === 1 ? 'Diese Karte kommt in der nächsten Runde zuerst:' : 'Diese Karten kommen in der nächsten Runde zuerst:'),
            h('ul', { class: 'zt-miss' }, ...miss.map(c => h('li', { html: rx(c.q) }))))
          : h('p', {}, 'Alles gewusst. Die nächste Runde bringt neue und lange nicht gesehene Karten.'),
        h('div', { class: 'row' }, again, h('button', { class: 'btn', type: 'button', onclick: () => onClose() }, 'Zurück zum Zettel'))));
      focus(again);
    }
    return { el, start, get state() { return st; } };
  }

  /* ---------- Seite ---------- */
  registerMode('w10', 'zettel', (root, ctx) => {
    const Z = g.ZETTEL;
    root.classList.add('w10-root', 'zt');
    ctx.setHelp({ task: 'Zusammenfassung für die Physik-Schularbeit: Postulate und Michelson-Morley, Zeitdilatation und Längenkontraktion, Relativität der Gleichzeitigkeit, Garage, Raumschiff und Zwillinge, Dopplereffekt, optische Verzerrung, Wien und Sternleben, Bezugssysteme und Scheinkräfte, Weltbilder und Kepler.' });
    const all = cards(Z);
    let deck = null, keepY = 0;
    const view = h('div', { class: 'zt-view' });
    const openDeck = () => {
      keepY = window.scrollY || 0;
      if (!deck) { deck = makeDeck(all, closeDeck); root.append(deck.el); }
      view.hidden = true;
      deck.el.hidden = false;
      deck.start(false);
      window.scrollTo(0, 0);
      const b = deck.el.querySelector('.zt-turn, .zt-yes, .zt-sum .btn');
      if (b) try { b.focus({ preventScroll: true }); } catch (e) { /* egal */ }
    };
    const closeDeck = () => {
      deck.el.hidden = true;
      view.hidden = false;
      window.scrollTo(0, keepY);
    };
    const tools = (cls = '') => h('div', { class: 'row zt-tools ' + cls },
      h('button', { class: 'btn primary', type: 'button', onclick: openDeck }, 'Als Karteikarten üben'),
      h('button', { class: 'btn', type: 'button', onclick: () => window.print() }, 'Drucken'));
    view.append(
      profSays('Alles Wichtige auf einem Zettel. Warum-Fragen, Herleitungen und Fallen stecken in den Klappen. (Nur zum Lernen, nicht für die echte Schularbeit!)', { scale: 2 }),
      h('div', { class: 'stack-s' }, tools(), h('p', { class: 'muted zt-note' }, `${all.length} Warum-Fragen als Karteikarten, ${ROUND} je Runde (etwa 3 Minuten).`)),
      h('section', { class: 'zt-saetze zt-paper', 'aria-labelledby': 'zt-h-saetze' },
        h('h2', { id: 'zt-h-saetze' }, 'Die 12 Sätze, die sitzen müssen'),
        h('ol', { class: 'zt-s' }, ...Z.saetze.map(s => h('li', { html: rx(s) })))),
      h('div', { class: 'zt-worlds' }, ...Z.welten.map(worldCard)),
      h('section', { class: 'zt-umst zt-paper', 'aria-labelledby': 'zt-h-tab' },
        h('h2', { id: 'zt-h-tab' }, 'Formeln umstellen'),
        table(Z.tabelle)),
      tools('zt-tools-end'));
    root.append(view);
  });

  // Lesebildschirm: Kreidekörnchen der Welt nur ganz ruhig (wie Comic und Spickzettel)
  if (typeof Router !== 'undefined' && Router.after) Router.after.push(raw => {
    if (raw === 'w10-zettel' && typeof Particles !== 'undefined' && Particles.calm) Particles.calm(true);
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
