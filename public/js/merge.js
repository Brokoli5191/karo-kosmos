/* =====================================================================
   Fortschritt zusammenführen – EINE Implementierung für Browser und Worker.
   Klassisches Skript ohne import/export: hängt sich an globalThis.KKMerge.
   Regeln:
   - epoch: Reset-Zähler. Höhere Epoch gewinnt komplett, die andere Seite
     wird vor dem Merge verworfen. Gleichstand: normal mergen. Die Epoch
     sinkt nie; Uhren verschiedener Geräte werden dafür nie verglichen.
   - modes (echter Fortschritt, monoton): done = ODER, stars = Maximum, last = Maximum
   - parts (Zwischenstände): pro Schlüssel gewinnt der neuere Stand (Zeitstempel t).
     Ein Abschluss schreibt { t } und leert damit den Zwischenstand auf allen Geräten.
   - drafts: neuerer Eintrag gewinnt ({v, t}), bei gleichem t entscheidet der Wert
   - fehler (Fehlerheft): pro Eintrag gewinnt der neuere Stand (last-write-wins über t).
     Gestrichene Einträge bleiben als Grabstein { t, x: 1 }, damit das Streichen alle Geräte erreicht.
   - erfolge (Abzeichen, monoton wie modes): Vereinigung, pro Abzeichen gilt der früheste Zeitstempel
   - settings werden nie synchronisiert (clean() wirft sie raus)
   ===================================================================== */
(function (root) {
  'use strict';
  const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const num = v => (Number.isFinite(+v) ? +v : 0);
  const epochOf = v => Math.max(0, Math.floor(num(v)));

  function empty(epoch) { return { modes: {}, parts: {}, drafts: {}, fehler: {}, erfolge: {}, epoch: epochOf(epoch), updatedAt: 0 }; }

  /** Erfolge: id → Zeitstempel der Freischaltung (> 0). Alles andere fällt weg. */
  function cleanErfolge(e) {
    const out = {};
    if (!isObj(e)) return out;
    for (const k of Object.keys(e)) { const t = num(e[k]); if (t > 0) out[k] = t; }
    return out;
  }

  /** Fehlerheft: nur Objekte mit gültigem Zeitstempel */
  function cleanFehler(f) {
    const out = {};
    if (!isObj(f)) return out;
    for (const k of Object.keys(f)) if (isObj(f[k]) && Number.isFinite(+f[k].t)) out[k] = f[k];
    return out;
  }

  /** Nur die synchronisierten Felder, sauber typisiert */
  function clean(p) {
    p = isObj(p) ? p : {};
    return {
      modes: isObj(p.modes) ? p.modes : {},
      parts: isObj(p.parts) ? p.parts : {},
      drafts: isObj(p.drafts) ? p.drafts : {},
      fehler: cleanFehler(p.fehler),
      erfolge: cleanErfolge(p.erfolge),
      epoch: epochOf(p.epoch),
      updatedAt: num(p.updatedAt)
    };
  }

  function canon(v) {
    if (Array.isArray(v)) return v.map(canon);
    if (isObj(v)) { const o = {}; for (const k of Object.keys(v).sort()) o[k] = canon(v[k]); return o; }
    return v;
  }
  const key = v => JSON.stringify(canon(v === undefined ? null : v));

  /** Neuerer Zwischenstand gewinnt; bei gleichem t entscheidet der Inhalt (damit a∘b = b∘a). */
  const partT = v => (isObj(v) ? num(v.t) : 0);
  function newerPart(x, y) {
    const tx = partT(x), ty = partT(y);
    if (tx !== ty) return tx > ty ? x : y;
    return key(x) >= key(y) ? x : y;
  }

  const draft = d => (isObj(d) ? { v: String(d.v == null ? '' : d.v), t: num(d.t) } : { v: String(d == null ? '' : d), t: 0 });
  function newerDraft(x, y) {
    if (x.t !== y.t) return x.t > y.t ? x : y;
    return x.v >= y.v ? x : y;
  }

  function merge(a, b) {
    a = clean(a); b = clean(b);
    // Reset: Die Seite mit der kleineren Epoch hat einen Reset verpasst und wird verworfen.
    if (a.epoch > b.epoch) b = empty(a.epoch);
    else if (b.epoch > a.epoch) a = empty(b.epoch);
    const out = empty(a.epoch);
    out.updatedAt = Math.max(a.updatedAt, b.updatedAt);
    for (const k of new Set(Object.keys(a.modes).concat(Object.keys(b.modes)))) {
      const x = isObj(a.modes[k]) ? a.modes[k] : {}, y = isObj(b.modes[k]) ? b.modes[k] : {};
      out.modes[k] = { done: !!(x.done || y.done), stars: Math.max(num(x.stars), num(y.stars)), last: Math.max(num(x.last), num(y.last)) };
    }
    for (const k of new Set(Object.keys(a.parts).concat(Object.keys(b.parts)))) {
      if (!(k in a.parts)) out.parts[k] = b.parts[k];
      else if (!(k in b.parts)) out.parts[k] = a.parts[k];
      else out.parts[k] = newerPart(a.parts[k], b.parts[k]);
    }
    for (const k of new Set(Object.keys(a.drafts).concat(Object.keys(b.drafts)))) {
      if (!(k in a.drafts)) { out.drafts[k] = draft(b.drafts[k]); continue; }
      if (!(k in b.drafts)) { out.drafts[k] = draft(a.drafts[k]); continue; }
      out.drafts[k] = newerDraft(draft(a.drafts[k]), draft(b.drafts[k]));
    }
    for (const k of new Set(Object.keys(a.fehler).concat(Object.keys(b.fehler)))) {
      if (!(k in a.fehler)) out.fehler[k] = b.fehler[k];
      else if (!(k in b.fehler)) out.fehler[k] = a.fehler[k];
      else out.fehler[k] = newerPart(a.fehler[k], b.fehler[k]);
    }
    // Erfolge sind monoton: einmal freigeschaltet bleibt freigeschaltet, es zählt das erste Mal
    for (const k of new Set(Object.keys(a.erfolge).concat(Object.keys(b.erfolge)))) {
      const x = a.erfolge[k], y = b.erfolge[k];
      out.erfolge[k] = x && y ? Math.min(x, y) : (x || y);
    }
    return out;
  }

  /**
   * Fortschritt löschen. linked = Gerät ist mit einem Konto verbunden:
   * Dann zählt die Epoch über die zuletzt bekannte Server-Epoch hinaus, auch offline.
   * Ohne Konto bleibt die Epoch, der Reset gilt nur für dieses Gerät.
   */
  function resetState(state, knownEpoch, linked) {
    const cur = epochOf(state && state.epoch);
    return empty(linked ? Math.max(cur, epochOf(knownEpoch) + 1) : cur);
  }

  /** Gleicher synchronisierter Stand? (Schlüsselreihenfolge egal, updatedAt egal, Zeitstempel t zählen mit) */
  function same(a, b) {
    const x = clean(a), y = clean(b);
    delete x.updatedAt; delete y.updatedAt;
    return key(x) === key(y);
  }

  /**
   * Gleicher Inhalt im Sinne von „lohnt ein Schreiben“? Wie same(), aber ein reiner Sprung des
   * Zeitstempels t bei gleichem Inhalt (Zwischenstand, Entwurf, Fehlerheft-Eintrag) zählt nicht.
   * Der Worker schreibt nur bei Ungleichheit (KV-Schreiblimit), der Client lädt nur dann nach.
   */
  function sameContent(a, b) {
    const strip = p => {
      const x = clean(p);
      delete x.updatedAt;
      for (const g of ['parts', 'fehler']) {
        const o = {};
        for (const k of Object.keys(x[g])) { const v = x[g][k]; if (isObj(v)) { const c = Object.assign({}, v); delete c.t; o[k] = c; } else o[k] = v; }
        x[g] = o;
      }
      const d = {};
      for (const k of Object.keys(x.drafts)) d[k] = draft(x.drafts[k]).v;
      x.drafts = d;
      return x;
    };
    return key(strip(a)) === key(strip(b));
  }

  root.KKMerge = { merge, clean, empty, same, sameContent, resetState };
})(typeof globalThis !== 'undefined' ? globalThis : this);
