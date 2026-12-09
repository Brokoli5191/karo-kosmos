'use strict';
/* =====================================================================
   Mein Fehlerheft
   Jede falsch beantwortete Aufgabe landet hier: Welt, Modus und die Aufgabe selbst.
   Auswahl-, Zahl-, Reihenfolge- und Lückenfragen (mcq, numq, orderq, gapq) merken sich
   beim Bauen ihre Bauanleitung (card._fe). Bei Zufallsaufgaben steckt darin genau die
   gezogene Variante mit ihren Werten, sie kommt also unverändert wieder.
   Labor-Aufgaben ohne solche Karte stehen nur als Verweis im Heft („Im Modus üben“).
   Zweimal hintereinander auf Anhieb richtig: Eintrag wird gestrichen (Grabstein { t, x: 1 }).
   Sync: Store.data.fehler, pro Eintrag last-write-wins (merge.js).
   ===================================================================== */
const Fehlerheft = (() => {
  const NEED = 2;          // so oft hintereinander auf Anhieb richtig → gestrichen
  const MAX = 60;          // offene Einträge; darüber fällt der älteste raus
  const MAX_DEAD = 300;    // Grabsteine; die ältesten verschwinden ganz
  const MAX_RECIPE = 3000; // Zeichen; größere Aufgaben bleiben ein Verweis (Sync-Größe)
  const ROUND = 10;        // Aufgaben pro Wiederholung
  const KINDS = ['mcq', 'numq', 'orderq', 'gapq'];
  // Rückrufe und Zwischenstände gehören nicht zur Aufgabe; checks/okText sind Funktionen (typische Fehler)
  const DROP = new Set(['onDone', 'onSolved', 'onMiss', 'done', 'doneValue', 'checks', 'okText', 'countReveal', 'more', 'once']);
  const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);

  function all() { const d = Store.data; if (!isObj(d.fehler)) d.fehler = {}; return d.fehler; }
  const live = id => { const e = all()[id]; return e && !e.x ? e : null; };

  function hash(str) {
    let x = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) { x ^= str.charCodeAt(i); x = Math.imul(x, 0x01000193); }
    return (x >>> 0).toString(36);
  }
  const hasFn = v => typeof v === 'function' || (Array.isArray(v) ? v.some(hasFn) : isObj(v) ? Object.values(v).some(hasFn) : false);

  /** Bauanleitung einer Aufgabe: nur Daten, sonst null (dann bleibt es ein Verweis) */
  function recipe(o) {
    const d = {};
    for (const [k, v] of Object.entries(o || {})) {
      if (DROP.has(k) || v === undefined || typeof v === 'function') continue;
      d[k] = v;
    }
    if (hasFn(d)) return null;
    let s = '';
    try { s = JSON.stringify(d); } catch (e) { return null; }
    return s.length <= MAX_RECIPE ? JSON.parse(s) : null;
  }

  /** Eindeutig je Aufgabe (bei Zufallsaufgaben je Variante): Frage plus Antwort-Daten, ohne Erklärtexte */
  function idOf(w, m, k, d) {
    const core = [w, m, k, d.q || '', d.text || '', d.unit || '', d.answer != null ? String(d.answer) : '',
      Array.isArray(d.opts) ? d.opts.map(o => o && o.t).sort().join('|') : '',
      Array.isArray(d.steps) ? d.steps.map(s => s && s.t).join('|') : '',
      Array.isArray(d.gaps) ? d.gaps.map(g => (g.opts || []).join('/')).join('|') : ''];
    return 'f' + hash(core.join('\u0001'));
  }

  /** von mcq/numq/orderq/gapq aufgerufen */
  function tag(card, kind, o) {
    if (!card || !o || o.done) return;
    const d = recipe(o);
    card._fe = d ? { k: kind, d } : null;
  }

  /** Welche Aufgabe wurde gerade beantwortet? → { id, w, m, k, d } oder null */
  function describe(container) {
    if (!container) return null;
    const card = (container.closest && container.closest('.q-card')) || container;
    if (card._feSkip) return null; // z. B. Formel-Memory: ein Fehlzug ist keine Aufgabe
    const wh = typeof Help !== 'undefined' ? Help.where : null;
    const w = card._feW || (wh && wh.world && wh.world.id);
    const m = card._feM || (wh && wh.mode && wh.mode.id);
    if (!w || !m || m === 'spick') return null;
    if (card._fe) return { card, w, m, k: card._fe.k, d: card._fe.d, id: card._feId || idOf(w, m, card._fe.k, card._fe.d) };
    const a = card._ask || {};
    const task = a.task || a.about || (typeof Help !== 'undefined' && Help.cur && Help.cur.task) || '';
    if (!task) return null;
    const d = { q: String(task).slice(0, 600) };
    return { card, w, m, k: 'ref', d, id: card._feId || idOf(w, m, 'ref', d) };
  }

  function trim() {
    const f = all(), now = Date.now();
    const open = Object.entries(f).filter(([, e]) => !e.x).sort((a, b) => a[1].t - b[1].t);
    for (let i = 0; i < open.length - MAX; i++) f[open[i][0]] = { t: now, x: 1 };
    const dead = Object.entries(f).filter(([, e]) => e.x).sort((a, b) => a[1].t - b[1].t);
    for (let i = 0; i < dead.length - MAX_DEAD; i++) delete f[dead[i][0]];
  }

  /** falsch beantwortet: Eintrag anlegen oder Fehlerzahl erhöhen, Serie auf 0 */
  function miss(info) {
    if (!info) return null;
    const f = all(), e = live(info.id);
    if (e) { e.n = (+e.n || 0) + 1; e.s = 0; e.t = Date.now(); }
    else f[info.id] = { t: Date.now(), w: info.w, m: info.m, k: info.k, d: info.d, n: 1, s: 0 };
    trim();
    Store.save();
    return f[info.id];
  }

  /** auf Anhieb richtig: Serie +1; bei NEED gestrichen. Rückgabe 'gone' | 'step' | null */
  function hit(info) {
    if (!info) return null;
    const e = live(info.id);
    if (!e) return null;
    e.s = (+e.s || 0) + 1;
    e.t = Date.now();
    const gone = e.s >= NEED;
    if (gone) all()[info.id] = { t: e.t, x: 1 };
    Store.save();
    return gone ? 'gone' : 'step';
  }

  function remove(id) { if (live(id)) { all()[id] = { t: Date.now(), x: 1 }; Store.save(); } }

  /* Textkorrekturen für schon gespeicherte Einträge: Das Heft hält Kopien der Aufgaben, eine Korrektur im Quelltext
     erreicht sie sonst nie. Welten melden ihre Korrekturen als [alt, neu]; angewendet beim Lesen (list/build),
     gespeichert wird nichts (ID und Sync bleiben). Nur Zeichenketten, auch in opts/steps/gaps. */
  const PATCH = {};
  function correct(w, pairs) {
    if (!w || !Array.isArray(pairs)) return;
    const l = PATCH[w] || (PATCH[w] = []);
    for (const p of pairs) if (Array.isArray(p) && typeof p[0] === 'string' && p[0] && typeof p[1] === 'string') l.push(p);
  }
  function fix(v, l) {
    if (typeof v === 'string') { for (const [a, b] of l) if (v.includes(a)) v = v.split(a).join(b); return v; }
    if (Array.isArray(v)) return v.map(x => fix(x, l));
    if (isObj(v)) { const o = {}; for (const k of Object.keys(v)) o[k] = fix(v[k], l); return o; }
    return v;
  }
  const fresh = e => (PATCH[e.w] && isObj(e.d) ? Object.assign({}, e, { d: fix(e.d, PATCH[e.w]) }) : e);

  /** offene Einträge, neueste zuerst (mit angewendeten Textkorrekturen) */
  function list() {
    return Object.entries(all()).filter(([, e]) => !e.x && e.w && e.m).map(([id, e]) => fresh(Object.assign({ id }, e))).sort((a, b) => b.t - a.t);
  }
  const replayable = () => list().filter(e => KINDS.includes(e.k) && isObj(e.d));
  /** bis zu ROUND Aufgaben gemischt */
  function pick() { return shuffle(replayable()).slice(0, ROUND); }

  /** Karte für einen Eintrag neu bauen; onSolved läuft, sobald die Aufgabe erledigt ist */
  function build(e, onSolved) {
    const d = Object.assign({}, e.d);
    const done = () => onSolved && onSolved();
    let card = null;
    if (e.k === 'mcq') card = mcq(Object.assign(d, { onDone: done }));
    else if (e.k === 'numq') card = numq(Object.assign(d, { onDone: done, countReveal: false }));
    else if (e.k === 'orderq') card = orderq(Object.assign(d, { onSolved: done }));
    else if (e.k === 'gapq') card = gapq(Object.assign(d, { onSolved: done }));
    if (!card) return null;
    card._feW = e.w; card._feM = e.m; card._feId = e.id;
    return card;
  }

  const modeOf = e => { const w = WORLDS[e.w]; return { w, m: w && w.modes ? w.modes.find(x => x.id === e.m) : null }; };

  // Jede Rückmeldung läuft über stamp() → Juice.answer → kk-answer
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('kk-answer', ev => {
      const { ok, container } = ev.detail || {};
      const info = describe(container);
      if (!info) return;
      if (!ok) { info.card._feMissed = true; miss(info); return; }
      if (info.card._feMissed || info.card._feCounted) return; // nur „auf Anhieb“ zählt, und nur einmal je Karte
      info.card._feCounted = true;
      const r = hit(info);
      if (r === 'gone') {
        document.dispatchEvent(new CustomEvent('kk-fehler-weg', { detail: { id: info.id } }));
        if (typeof toast === 'function') setTimeout(() => toast('Aus dem Fehlerheft gestrichen!'), 600);
      }
    });
  }

  return { NEED, MAX, ROUND, KINDS, tag, describe, miss, hit, remove, list, replayable, pick, build, modeOf, idOf, recipe, correct };
})();
