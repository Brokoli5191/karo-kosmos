/* =====================================================================
   Fortschritt zusammenführen – EINE Implementierung für Browser und Worker.
   Klassisches Skript ohne import/export: hängt sich an globalThis.KKMerge.
   Regeln:
   - modes: done = ODER, stars = Maximum, last = Maximum
   - parts: Booleans ODER, Listen vereinigen, Zahlen Maximum, Objekte rekursiv
   - drafts: neuerer Eintrag gewinnt ({v, t})
   - settings werden nie synchronisiert (clean() wirft sie raus)
   - Reset: Seite mit updatedAt < resetAt wird vor dem Merge verworfen
   ===================================================================== */
(function (root) {
  'use strict';
  const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const num = v => (Number.isFinite(+v) ? +v : 0);

  function empty(t) { return { modes: {}, parts: {}, drafts: {}, resetAt: num(t), updatedAt: num(t) }; }

  /** Nur die synchronisierten Felder, sauber typisiert */
  function clean(p) {
    p = isObj(p) ? p : {};
    return {
      modes: isObj(p.modes) ? p.modes : {},
      parts: isObj(p.parts) ? p.parts : {},
      drafts: isObj(p.drafts) ? p.drafts : {},
      resetAt: num(p.resetAt),
      updatedAt: num(p.updatedAt)
    };
  }

  function mergeVal(a, b) {
    if (a === undefined) return b;
    if (b === undefined) return a;
    if (typeof a === 'boolean' && typeof b === 'boolean') return a || b;
    if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
    if (Array.isArray(a) && Array.isArray(b)) {
      const seen = new Set(), out = [];
      for (const x of a.concat(b)) { const k = JSON.stringify(x); if (!seen.has(k)) { seen.add(k); out.push(x); } }
      return out;
    }
    if (isObj(a) && isObj(b)) {
      const out = {};
      for (const k of new Set(Object.keys(a).concat(Object.keys(b)))) out[k] = mergeVal(a[k], b[k]);
      return out;
    }
    return b;
  }

  const draft = d => (isObj(d) ? { v: String(d.v == null ? '' : d.v), t: num(d.t) } : { v: String(d == null ? '' : d), t: 0 });

  function merge(a, b) {
    a = clean(a); b = clean(b);
    const resetAt = Math.max(a.resetAt, b.resetAt);
    if (a.updatedAt < resetAt) a = empty(0);
    if (b.updatedAt < resetAt) b = empty(0);
    const out = empty(resetAt);
    out.updatedAt = Math.max(a.updatedAt, b.updatedAt, resetAt);
    for (const k of new Set(Object.keys(a.modes).concat(Object.keys(b.modes)))) {
      const x = isObj(a.modes[k]) ? a.modes[k] : {}, y = isObj(b.modes[k]) ? b.modes[k] : {};
      out.modes[k] = { done: !!(x.done || y.done), stars: Math.max(num(x.stars), num(y.stars)), last: Math.max(num(x.last), num(y.last)) };
    }
    for (const k of new Set(Object.keys(a.parts).concat(Object.keys(b.parts)))) out.parts[k] = mergeVal(a.parts[k], b.parts[k]);
    for (const k of new Set(Object.keys(a.drafts).concat(Object.keys(b.drafts)))) {
      if (!(k in a.drafts)) { out.drafts[k] = draft(b.drafts[k]); continue; }
      if (!(k in b.drafts)) { out.drafts[k] = draft(a.drafts[k]); continue; }
      const x = draft(a.drafts[k]), y = draft(b.drafts[k]);
      out.drafts[k] = y.t >= x.t ? y : x;
    }
    return out;
  }

  function canon(v) {
    if (Array.isArray(v)) return v.map(canon);
    if (isObj(v)) { const o = {}; for (const k of Object.keys(v).sort()) o[k] = canon(v[k]); return o; }
    return v;
  }
  /** Gleicher synchronisierter Inhalt? (Schlüsselreihenfolge egal) */
  function same(a, b) { return JSON.stringify(canon(clean(a))) === JSON.stringify(canon(clean(b))); }

  root.KKMerge = { merge, clean, empty, same };
})(typeof globalThis !== 'undefined' ? globalThis : this);
