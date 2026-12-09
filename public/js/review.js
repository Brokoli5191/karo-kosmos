'use strict';
/* =====================================================================
   Wiederholung (Welt 10 „Generalprobe“): Aufgaben-Pools der Welten 1–9 und die Auswahl für Runden.

   registerReview(wid, pool) – jede Welt meldet ihre schon geprüften Aufgaben an. Der Pool verweist auf
   dieselben Datenarrays, die ihre Modi benutzen (keine Kopie). Jede Aufgabe trägt m = Quellmodus (für
   „Hier üben“ und das Fehlerheft). Die Objekte werden nie verändert.

     mcq:        Optionen für mcq()      { m, q, opts: [{ t, ok, why }], hint, explain, task }
     num:        Optionen für numq()     { m, q, unit, answer, tol | rel, hint, solution, checks, task }
                 oder Generator          { m, key, gen: () => ({ …numq-Optionen… }) }   (Zufallszahlen)
     order:      Optionen für orderq()   { m, q, steps: [{ t }], free, task, derivation: true }
     gap:        Optionen für gapq()     { m, q, text, gaps: [{ opts, ok, why }], task }
     statements: Aussagen für „Stimmt's?“ { m, t, ok: true | false, why }   (why: ein Satz Begründung)
     explain:    Optionen für explainq() { m, id, q, keys, task }

   Formel-Memory nimmt die Formeln aus registerWorld (Formelheft). Eine Formel darf dafür
   memo: 'kurze Bedeutung' (statt des Titels), memo: false (nicht ins Memory) und
   memoGroup: 'name' (höchstens eine Formel je Gruppe pro Runde) tragen.

   KKReview: reine Funktionen (Kennungen, Prüfung, Auswahl), auch in Node testbar.
   Review: Pools, Gewichte und Verlauf im Browser (Verlauf und Zähler nur auf dem Gerät, kein Sync).
   ===================================================================== */
(function (root) {
  const KINDS = ['mcq', 'num', 'order', 'gap', 'statements', 'explain'];
  /** Felder, die nur der Pool kennt; sie gehen nicht an die Bausteine (sonst landen sie im Fehlerheft-Rezept) */
  const POOL_ONLY = new Set(['m', 'w', 'world', 'mode', 'key', 'gen', 'derivation', 'memo', 'memoGroup', 'weight', 'origin']);
  const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);

  function hash(str) {
    let x = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) { x ^= str.charCodeAt(i); x = Math.imul(x, 0x01000193); }
    return (x >>> 0).toString(36);
  }

  /** Inhalt einer Aufgabe, aus dem die Kennung entsteht (ohne Erklärtexte; Reihenfolge der Optionen egal) */
  function coreOf(k, d) {
    if (k === 'statements') return d.t || '';
    if (k === 'explain') return (d.q || '') + '\u0001' + (Array.isArray(d.keys) ? d.keys.join('|') : '');
    return [d.q || '', d.text || '', d.unit || '', d.answer != null ? String(d.answer) : '',
      Array.isArray(d.opts) ? d.opts.map(o => o && o.t).sort().join('|') : '',
      Array.isArray(d.steps) ? d.steps.map(s => (s && s.t) || s).join('|') : '',
      Array.isArray(d.gaps) ? d.gaps.map(g => (g.opts || []).join('/')).join('|') : ''].join('\u0001');
  }

  /** Stabile Kennung je Aufgabe (Generatoren: je Generator, nicht je gezogener Variante) */
  function keyOf(w, k, item, i) {
    if (k === 'num' && typeof item.gen === 'function') return `${w}:num:gen:${item.m || item.mode}:${item.key || i}`;
    return `${w}:${k}:${hash(coreOf(k, item))}`;
  }

  /** Optionen für den Baustein: Pool-Felder weg, flache Kopie (das Original bleibt unberührt) */
  function data(item) {
    const o = {};
    for (const [k, v] of Object.entries(item || {})) if (!POOL_ONLY.has(k)) o[k] = v;
    return o;
  }

  const str = v => typeof v === 'string' && v.trim().length > 0;
  const fin = v => typeof v === 'number' && Number.isFinite(v);

  /** Prüft eine Aufgabe; gibt Fehlertexte zurück (leer = in Ordnung). modes: erlaubte Quellmodi der Welt */
  function check(k, item, modes = null) {
    const p = [];
    if (!isObj(item)) return ['keine Aufgabe (kein Objekt)'];
    const src = item.m || item.mode;
    if (!str(src)) p.push('Quellmodus m fehlt');
    else if (modes && !modes.includes(src)) p.push(`Quellmodus „${src}“ gibt es in dieser Welt nicht`);
    if (k === 'mcq') {
      if (!str(item.q)) p.push('Frage q fehlt');
      if (!Array.isArray(item.opts) || item.opts.length < 2) p.push('weniger als 2 Antworten');
      else {
        const okN = item.opts.filter(o => o && o.ok === true).length;
        if (okN !== 1) p.push(`${okN} richtige Antworten (genau 1 nötig)`);
        item.opts.forEach((o, j) => { if (!o || !str(o.t)) p.push(`Antwort ${j + 1} ohne Text`); if (o && !str(o.why)) p.push(`Antwort ${j + 1} ohne „Warum“`); });
        const ts = item.opts.map(o => o && o.t);
        if (new Set(ts).size !== ts.length) p.push('doppelte Antwort');
      }
    } else if (k === 'num') {
      let d = item;
      if (typeof item.gen === 'function') {
        try { d = item.gen(); } catch (e) { return p.concat('Generator wirft: ' + e.message); }
        if (!isObj(d)) return p.concat('Generator liefert keine Aufgabe');
      }
      if (!str(d.q)) p.push('Frage q fehlt');
      if (!fin(d.answer)) p.push('Antwort answer ist keine Zahl');
      if (typeof d.unit !== 'string') p.push('Einheit unit fehlt (leer erlaubt)');
      if (d.tol != null && !(fin(d.tol) && d.tol >= 0)) p.push('tol ungültig');
      if (d.rel != null && !(fin(d.rel) && d.rel > 0)) p.push('rel ungültig');
      if (!str(d.solution)) p.push('Lösungsweg solution fehlt');
      if (Array.isArray(d.checks)) d.checks.forEach((c, j) => { if (!c || typeof c.test !== 'function' || !str(c.msg)) p.push(`check ${j + 1} unvollständig`); });
    } else if (k === 'order') {
      if (!str(item.q)) p.push('Frage q fehlt');
      if (!Array.isArray(item.steps) || item.steps.length < 3) p.push('weniger als 3 Schritte');
      else item.steps.forEach((s, j) => { if (!s || !str(s.t)) p.push(`Schritt ${j + 1} ohne Text`); });
    } else if (k === 'gap') {
      if (!str(item.text)) p.push('Lückentext text fehlt');
      if (!Array.isArray(item.gaps) || !item.gaps.length) p.push('keine Lücken');
      else {
        const marks = (String(item.text).match(/\[(\d)\]/g) || []).length;
        if (marks !== item.gaps.length) p.push(`${marks} Lücken im Text, ${item.gaps.length} definiert`);
        item.gaps.forEach((g, j) => {
          if (!g || !Array.isArray(g.opts) || g.opts.length < 2) p.push(`Lücke ${j + 1}: weniger als 2 Optionen`);
          else if (!(Number.isInteger(g.ok) && g.ok >= 0 && g.ok < g.opts.length)) p.push(`Lücke ${j + 1}: Schlüssel ok fehlt`);
          if (g && !str(g.why)) p.push(`Lücke ${j + 1} ohne „Warum“`);
        });
      }
    } else if (k === 'statements') {
      if (!str(item.t)) p.push('Aussage t fehlt');
      if (typeof item.ok !== 'boolean') p.push('ok ist nicht true/false');
      if (!str(item.why)) p.push('Begründung why fehlt');
    } else if (k === 'explain') {
      if (!str(item.q)) p.push('Frage q fehlt');
      if (!str(item.id)) p.push('id fehlt');
      if (!Array.isArray(item.keys) || item.keys.length < 2) p.push('weniger als 2 Musterpunkte');
    } else p.push('unbekannte Art ' + k);
    return p;
  }

  /* ---------- Zufall ---------- */
  /** mulberry32: dieselbe Saat, dieselbe Folge (Tests) */
  function rngFrom(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function shuffled(arr, rng) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  /** gewichtet ziehen; gibt Index oder -1 */
  function draw(list, wt, rng) {
    let sum = 0;
    const ws = list.map(x => { const v = Math.max(0, +wt(x) || 0); sum += v; return v; });
    if (!list.length) return -1;
    if (!(sum > 0)) return Math.floor(rng() * list.length);
    let r = rng() * sum;
    for (let i = 0; i < ws.length; i++) { r -= ws[i]; if (r < 0) return i; }
    return ws.length - 1;
  }

  /**
   * Runde ziehen.
   * entries: [{ w, key, … }] (alle Aufgaben der passenden Art), n: Rundenlänge, worlds: ausgewählte Welten.
   * recent: Set der Kennungen aus den letzten Runden (werden gemieden, solange die Welt noch anderes hat).
   * cover: Welten, die zuerst je eine Aufgabe bekommen (Standard: alle ausgewählten), solange n reicht.
   * maxPerWorld: Obergrenze je Welt, solange noch andere Welten etwas haben (Standard: keine).
   * weightWorld(w), weightItem(e): Gewichte (adaptiv). Ergebnis: gemischte Liste ohne doppelte Kennung.
   */
  function pickRound({ entries, n, worlds, recent = new Set(), cover = null, maxPerWorld = Infinity, weightWorld = () => 1, weightItem = () => 1, rng = Math.random }) {
    const sel = new Set(worlds);
    const byW = {};
    for (const e of entries) {
      if (!sel.has(e.w)) continue;
      (byW[e.w] = byW[e.w] || new Map()).set(e.key, e);   // doppelte Kennung zählt einmal
    }
    const out = [], used = new Set(), perW = {};
    // Gleicher Fragetext aus zwei Modi (z. B. Comic und Schularbeit) zählt in einer Runde nur einmal
    const sig = e => { const t = e.item && typeof e.item.q === 'string' ? e.item.q : ''; return t ? 'q:' + t.toLowerCase().replace(/<[^>]*>|[^a-z0-9äöüß]+/g, ' ').trim() : e.key; };
    const cand = w => {
      const all = byW[w] ? [...byW[w].values()].filter(e => !used.has(e.key) && !used.has(sig(e))) : [];
      const fresh = all.filter(e => !recent.has(e.key));
      return fresh.length ? fresh : all;
    };
    const take = w => {
      const c = cand(w);
      const i = draw(c, weightItem, rng);
      if (i < 0) return false;
      const e = c[i];
      used.add(e.key); used.add(sig(e)); out.push(e); perW[w] = (perW[w] || 0) + 1;
      return true;
    };
    const have = Object.keys(byW);
    // 1. Abdeckung: jede (Cover-)Welt einmal, bei zu kurzer Runde gewichtet eine Auswahl davon
    let first = (cover || worlds).filter(w => byW[w]);
    first = [...new Set(first)];
    if (first.length > n) {
      const chosen = [];
      let rest = first.slice();
      while (chosen.length < n && rest.length) {
        const i = draw(rest, weightWorld, rng);
        chosen.push(rest[i]); rest.splice(i, 1);
      }
      first = chosen;
    }
    for (const w of shuffled(first, rng)) if (out.length < n) take(w);
    // 2. Auffüllen: Welt gewichtet, dann Aufgabe gewichtet
    let guard = 0;
    while (out.length < n && guard++ < 10 * n + 50) {
      let ws = have.filter(w => cand(w).length);
      if (!ws.length) break;
      const under = ws.filter(w => (perW[w] || 0) < maxPerWorld);
      if (under.length) ws = under;
      // frische Aufgaben haben Vorrang vor solchen aus den letzten Runden
      const withFresh = ws.filter(w => cand(w).some(e => !recent.has(e.key)));
      if (withFresh.length) ws = withFresh;
      const i = draw(ws, w => weightWorld(w) * Math.sqrt(cand(w).length), rng);
      if (!take(ws[i])) break;
    }
    return shuffled(out, rng);
  }

  /* ---------- Formel-Memory ---------- */
  /** Formel als Vergleichsschlüssel: Leerraum und Formatierung weg (gleiche Formel = gleicher Schlüssel) */
  const normTex = s => String(s || '').replace(/\\[,;!:]|\\quad|\\qquad|\s+/g, '').replace(/\\text\{([^}]*)\}/g, '$1').replace(/[{}]/g, '').toLowerCase();
  const normLabel = s => String(s || '').toLowerCase().replace(/[^a-zäöüß0-9γ]+/g, ' ').trim();

  /** Formeln, die ins Memory dürfen: mit tex, memo nicht false; label = memo oder Titel */
  function memoCards(formulas) {
    return formulas.filter(f => f && f.tex && f.memo !== false && (f.memo || f.title))
      .map(f => ({ w: f.world, id: f.id, key: `${f.world}:memo:${f.id}`, tex: f.tex, label: String(f.memo || f.title), group: f.memoGroup || null,
        nt: normTex(f.tex), nl: normLabel(f.memo || f.title) }));
  }
  /** Ein Paar darf nur dazu, wenn Formel, Bedeutung und Gruppe in der Runde noch nicht vorkommen */
  function memoFits(chosen, c) {
    return !chosen.some(x => x.nt === c.nt || x.nl === c.nl || (c.group && x.group === c.group));
  }
  /** n eindeutige Paare (Abdeckung der Welten wie pickRound, dann Eindeutigkeit) */
  function pickMemo({ cards, n = 8, worlds, recent = new Set(), weightWorld = () => 1, weightItem = () => 1, rng = Math.random }) {
    const out = [];
    let tries = 0;
    let pool = cards.filter(c => worlds.includes(c.w));
    while (out.length < n && tries++ < 6) {
      const r = pickRound({ entries: pool.filter(c => memoFits(out, c) && !out.includes(c)), n: n - out.length, worlds, recent, weightWorld, weightItem, rng,
        cover: worlds.filter(w => !out.some(x => x.w === w)) });
      if (!r.length) break;
      for (const c of r) if (out.length < n && memoFits(out, c)) out.push(c);
      pool = pool.filter(c => !out.includes(c));
    }
    return shuffled(out, rng);
  }

  root.KKReview = { KINDS, POOL_ONLY, hash, keyOf, coreOf, data, check, rngFrom, shuffled, draw, pickRound, normTex, normLabel, memoCards, memoFits, pickMemo };

  /* ================= Browser: Registry, Gewichte, Verlauf ================= */
  const POOLS = {};   // wid → { mcq: [entry], … }; entry = { w, k, i, m, key, item }

  /** Von den Welten aufgerufen. Mehrfachaufrufe derselben Welt hängen an (eine Datei je Modus darf melden). */
  function registerReview(wid, pool) {
    if (!wid || !isObj(pool)) return;
    const P = POOLS[wid] || (POOLS[wid] = Object.fromEntries(KINDS.map(k => [k, []])));
    for (const k of KINDS) {
      const arr = pool[k];
      if (arr == null) continue;
      if (!Array.isArray(arr)) { if (root.console) console.warn('registerReview: keine Liste', wid, k); continue; }
      arr.forEach(item => {
        if (!isObj(item)) return;
        const i = P[k].length;
        P[k].push({ w: wid, k, i, m: item.m || item.mode, key: keyOf(wid, k, item, i), item });
      });
    }
  }
  root.registerReview = registerReview;

  const LS = 'kk.review';
  function mem() { try { const v = JSON.parse(root.localStorage.getItem(LS) || '{}'); return isObj(v) ? v : {}; } catch (e) { return {}; } }
  function memSet(fn) { const v = mem(); fn(v); try { root.localStorage.setItem(LS, JSON.stringify(v)); } catch (e) { /* privat: dann ohne Verlauf */ } return v; }
  const DAY = 864e5;

  const Review = {
    POOLS,
    /** alle Einträge einer Art (optional nur bestimmte Welten) */
    entries(k, worlds = null) {
      const out = [];
      for (const w of Object.keys(POOLS)) if (!worlds || worlds.includes(w)) out.push(...POOLS[w][k]);
      return out;
    },
    /** Welten mit Pool (Reihenfolge der Weltkarte) */
    worlds() {
      const idx = typeof WORLD_INDEX !== 'undefined' ? WORLD_INDEX.map(x => x.id) : Object.keys(POOLS);
      return idx.filter(w => POOLS[w]);
    },
    /** „Nur meine Welten“: Welten mit mindestens einem geschafften Modus (leer → alle) */
    selected(mode = null) {
      const all = this.worlds();
      const m = mode || ((typeof Store !== 'undefined' && Store.data.settings && Store.data.settings.reviewScope) || 'mine');
      if (m === 'all') return all;
      const mine = all.filter(w => typeof WORLDS !== 'undefined' && WORLDS[w] && (WORLDS[w].modes || []).some(x => Progress.isDone(w, x.id)));
      return mine.length ? mine : all;
    },
    scope() { return (typeof Store !== 'undefined' && Store.data.settings && Store.data.settings.reviewScope) === 'all' ? 'all' : 'mine'; },
    /** nur gerätelokal: Einstellung, kein Fortschritt */
    setScope(s) { Store.data.settings.reviewScope = s === 'all' ? 'all' : 'mine'; Store.save(); },
    /** Kennungen der letzten zwei Runden eines Modus */
    recent(mode) { const h = (mem().hist || {})[mode] || []; return new Set(h.slice(-2).flat()); },
    /** Runde merken (Verlauf, zuletzt gesehen) */
    remember(mode, keys) {
      memSet(v => {
        v.hist = v.hist || {}; v.seen = v.seen || {};
        v.hist[mode] = [...(v.hist[mode] || []), keys].slice(-2);
        const t = Date.now();
        for (const k of keys) v.seen[k] = t;
        const ks = Object.keys(v.seen);
        if (ks.length > 800) ks.sort((a, b) => v.seen[a] - v.seen[b]).slice(0, ks.length - 800).forEach(k => delete v.seen[k]);
      });
    },
    /** Ergebnis je Welt (Blitzrunde, Generalprobe …): gerätelokal, für die Gewichte */
    score(w, right, total) {
      memSet(v => { v.world = v.world || {}; const s = v.world[w] || { n: 0, bad: 0, t: 0 }; s.n += total; s.bad += total - right; s.t = Date.now(); v.world[w] = s; });
    },
    /** Welt-Gewicht: Fehlerheft, fehlende Sterne, lange nicht geübt, schwache Wiederholungsergebnisse */
    weightWorld(w) {
      const fe = typeof Fehlerheft !== 'undefined' ? Fehlerheft.list().filter(e => e.w === w).length : 0;
      const st = Progress.worldStars(w);
      const miss = st.max ? 1 - st.got / st.max : 1;
      let last = 0;
      for (const m of (WORLDS[w] && WORLDS[w].modes) || []) last = Math.max(last, +Progress.mode(w, m.id).last || 0);
      const s = (mem().world || {})[w];
      if (s) last = Math.max(last, s.t || 0);
      const days = last ? Math.min(14, (Date.now() - last) / DAY) : 14;
      const badRate = s && s.n ? s.bad / s.n : 0;
      return 1 + .4 * Math.min(fe, 8) + 1.5 * miss + .15 * days + 2 * badRate;
    },
    /** Aufgaben-Gewicht: im Fehlerheft deutlich öfter, nie gesehene und lange nicht gesehene etwas öfter */
    weighter() {
      const fe = new Set();
      if (typeof Fehlerheft !== 'undefined') for (const e of Fehlerheft.list()) fe.add(e.id);
      const seen = mem().seen || {}, now = Date.now();
      return e => {
        let wt = 1;
        if (Review.feIds(e).some(id => fe.has(id))) wt += 4;
        const t = seen[e.key];
        wt += t ? .1 * Math.min(20, (now - t) / DAY) : 1;
        return wt;
      };
    },
    /** Kennung, unter der die Aufgabe im Fehlerheft steht (gleich wie im Quellmodus); Generatoren: keine */
    feId(e) {
      if (e._fe !== undefined) return e._fe;
      const kind = FE_KIND[e.k];
      e._fe = kind && typeof Fehlerheft !== 'undefined' && !(e.k === 'num' && typeof e.item.gen === 'function')
        ? Fehlerheft.idOf(e.w, e.m, kind, data(e.item)) : null;
      return e._fe;
    },
    /** Auch in der Schularbeit gesehen: dort steht der Fehler unter dem Modus „boss“ */
    feIds(e) {
      if (e._fes !== undefined) return e._fes;
      const id = Review.feId(e), out = id ? [id] : [];
      if (id && e.m !== 'boss') out.push(Fehlerheft.idOf(e.w, 'boss', FE_KIND[e.k], data(e.item)));
      e._fes = out;
      return out;
    },
    _mem: mem
  };
  const FE_KIND = { mcq: 'mcq', num: 'numq', order: 'orderq', gap: 'gapq' };
  root.Review = Review;
})(typeof globalThis !== 'undefined' ? globalThis : this);
