'use strict';
/* =====================================================================
   Sync: localStorage bleibt der Arbeitsspeicher (local-first).
   Mit Login (Cloudflare Access) wird mit /api/progress zusammengeführt.
   Zustände: 'check' | 'anon' | 'synced' | 'offline' | 'paused'

   Upload-Regeln (jeder PUT mit neuem Inhalt ist ein KV-Write; Free-Plan: 1000 pro Tag):
   - Wichtig → gebündelt nach 10 s Ruhe (spätestens 60 s nach dem ersten): Modus geschafft, Sterne,
     Freischaltung (hängt an modes), Erfolg, Reset (epoch) und bewusste Änderungen im Fehlerheft
     (Bildschirme „fehlerheft“ und „wiederholen“).
   - Alles andere (Zwischenstände, Entwürfe, Reglerwerte, automatische Fehlerheft-Einträge aus Modi)
     löst keinen eigenen Upload aus. Es fährt mit beim nächsten Upload, beim Verlassen eines Modus,
     beim Verstecken oder Schließen der Seite (keepalive) und sonst spätestens 5 Minuten nach der
     ersten offenen Änderung.
   - Antwortet der Server 503 mit retryAt (KV-Limit erreicht), pausiert der Sync bis dahin.
     Alles bleibt lokal, danach wird einmal hochgeladen.
   ===================================================================== */
const Sync = (() => {
  const DEBOUNCE = 10e3, MAX_WAIT = 60e3, LAZY = 5 * 60e3;
  const KEEP_ROUTES = /^(fehlerheft|wiederholen)$/;     // hier sind Fehlerheft-Änderungen bewusst
  const MODE_ROUTE = /^(w\d+-.+|wiederholen)$/;       // beim Verlassen wird Offenes hochgeladen
  let state = 'check', busy = false;
  let dirty = false, dirtySince = 0;                     // etwas ist lokal neuer als der Server
  let urgentT = 0, urgentSince = 0, lazyT = 0, pauseT = 0;
  let seen = null, lastRoute = '';
  const subs = new Set();
  const meta = () => Store.data.sync;
  const now = () => Date.now();
  const emit = () => subs.forEach(f => { try { f(); } catch (e) { /* egal */ } });
  function set(s, email) {
    // Dezentes Ding nur, wenn der Abgleich nach „offline“ wieder klappt (nicht bei jedem Speichern, nicht beim Start)
    if (s === 'synced' && state === 'offline' && typeof Sound !== 'undefined') Sound.play('syncOk');
    state = s;
    if (email !== undefined && meta().email !== email) { meta().email = email; Store.save(); }
    emit();
  }

  /** Stand je Bereich, um wichtige von beiläufigen Änderungen zu unterscheiden */
  // Modi nur mit geschafft/Sterne: Ein Durchgang ohne Verbesserung ändert nur „last“ und kommt beim nächsten Upload mit
  const core = modes => { const o = {}; for (const k of Object.keys(modes || {})) { const v = modes[k] || {}; o[k] = [!!v.done, +v.stars || 0]; } return o; };
  const snap = d => ({ modes: JSON.stringify(core(d.modes)), erfolge: JSON.stringify(d.erfolge), epoch: d.epoch, fehler: JSON.stringify(d.fehler) });
  function important() {
    const s = snap(Store.data), p = seen || s;
    seen = s;
    if (s.modes !== p.modes || s.erfolge !== p.erfolge || s.epoch !== p.epoch) return true;
    return s.fehler !== p.fehler && typeof Router !== 'undefined' && KEEP_ROUTES.test(Router.current);
  }
  /** Fehlt dem Server Wichtiges (Abschlüsse, Sterne, Erfolge, Reset)? */
  const importantDiff = (a, b) => !KKMerge.sameContent({ modes: core(a.modes), erfolge: a.erfolge, epoch: a.epoch }, { modes: core(b.modes), erfolge: b.erfolge, epoch: b.epoch });

  const pausedUntil = () => +meta().pausedUntil || 0;
  const paused = () => pausedUntil() > now();

  /** fetch ohne Redirect-Folgen: abgelaufene Access-Session = „nicht angemeldet“ */
  async function call(method, path, body, keepalive) {
    const text = body ? JSON.stringify(body) : undefined;
    // keepalive-Bodies sind im Browser auf 64 KiB begrenzt; darüber normal senden (beim Verstecken klappt das trotzdem)
    const bytes = !text ? 0 : typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(text).length : text.length * 3;
    const res = await fetch(path, {
      method, credentials: 'same-origin', redirect: 'manual', cache: 'no-store', keepalive: !!keepalive && bytes < 60000,
      headers: body ? { 'content-type': 'application/json' } : undefined,
      body: text
    });
    if (res.type === 'opaqueredirect' || res.status === 0 || res.status === 401 || res.status === 403) return null;
    if (!res.ok) {
      const err = new Error('HTTP ' + res.status);
      if (res.status === 503) {
        try { const b = await res.json(), at = Date.parse(b.retryAt); if (b.error && Number.isFinite(at)) { err.retryAt = at; err.code = b.error; } } catch (e) { /* kein JSON */ }
      }
      throw err;
    }
    return res.json();
  }

  /** Server-Stand in den lokalen Stand einmischen (Einstellungen bleiben lokal) */
  function adopt(remote) {
    const before = JSON.stringify(KKMerge.clean(Store.data));
    Store.adopt(KKMerge.merge(Store.data, remote));
    meta().knownEpoch = Math.max(meta().knownEpoch || 0, KKMerge.clean(remote).epoch);
    Store.save(true);
    seen = snap(Store.data);                             // was vom Server kommt, ist keine eigene Änderung
    const changed = before !== JSON.stringify(KKMerge.clean(Store.data));
    if (changed && typeof Router !== 'undefined' && /^(karte|formelheft|info|w\d+)$/.test(Router.current)) Router.render();
  }

  function markDirty() { dirty = true; if (!dirtySince) dirtySince = now(); }
  function clearTimers() {
    clearTimeout(urgentT); urgentT = 0; urgentSince = 0;
    clearTimeout(lazyT); lazyT = 0;
  }
  /** Wichtiges: nach 10 s Ruhe hochladen, aber spätestens 60 s nach dem ersten Anlass */
  function urgent() {
    const t = now();
    if (!urgentSince) urgentSince = t;
    clearTimeout(urgentT);
    urgentT = setTimeout(() => { urgentT = 0; flush(); }, Math.max(0, Math.min(DEBOUNCE, urgentSince + MAX_WAIT - t)));
  }
  /** Beiläufiges: spätestens 5 Minuten nach der ersten offenen Änderung */
  function lazy() {
    if (lazyT) return;
    lazyT = setTimeout(() => { lazyT = 0; flush(); }, Math.max(0, dirtySince + LAZY - now()));
  }
  /** Bis retryAt nichts hochladen; dann einmal (mit etwas Streuung, nicht alle Geräte zur selben Sekunde) */
  function pause(at) {
    meta().pausedUntil = at;
    Store.save();
    clearTimers();
    clearTimeout(pauseT);
    pauseT = setTimeout(() => { pauseT = 0; if (dirty) flush(); else pull(); }, Math.max(1000, at - now() + Math.random() * 30e3));
    set('paused');
  }

  /** Offenes hochladen, wenn erlaubt */
  function flush(keepalive) {
    if (!dirty || state === 'anon' || !meta().email) return;
    if (paused()) { if (!pauseT) pause(pausedUntil()); return; }
    return push(keepalive);
  }

  async function push(keepalive) {
    clearTimers();
    if (paused()) { markDirty(); if (!pauseT) pause(pausedUntil()); return; }
    dirty = false; dirtySince = 0;
    try {
      const r = await call('PUT', '/api/progress', KKMerge.clean(Store.data), keepalive);
      if (!r) return set('anon', null);
      if (meta().pausedUntil) { meta().pausedUntil = 0; Store.save(); }
      if (!keepalive) adopt(r.progress);
      set('synced', r.email);
    } catch (e) {
      markDirty();
      if (e.retryAt) return pause(e.retryAt);
      set(meta().email ? 'offline' : 'anon');
      lazy();                                            // später noch einmal, ohne Dauerfeuer
    }
  }

  async function pull() {
    if (busy) return;
    busy = true;
    try {
      const r = await call('GET', '/api/progress');
      if (!r) return set('anon', null);
      adopt(r.progress);
      if (paused()) {
        if (!KKMerge.sameContent(Store.data, r.progress)) markDirty();
        if (!pauseT) pause(pausedUntil()); else set('paused', r.email);
        return;
      }
      set('synced', r.email);
      if (!KKMerge.sameContent(Store.data, r.progress)) {
        // Lokal ist etwas neuer: Wichtiges gleich, der Rest fährt später mit
        if (importantDiff(Store.data, KKMerge.clean(r.progress))) await push();
        else { markDirty(); lazy(); }
      }
    } catch (e) {
      if (e.retryAt) return pause(e.retryAt);
      set(meta().email ? 'offline' : 'anon');
    } finally { busy = false; }
  }

  /** Nach jeder echten Änderung (Store.save): einordnen, nicht sofort hochladen */
  function changed() {
    const imp = important();
    if (state === 'anon' || !meta().email) return;
    markDirty();
    if (paused()) { if (!pauseT) pause(pausedUntil()); return; }
    if (imp) urgent();
    lazy();
  }

  /**
   * Fortschritt löschen. Mit Konto zählt die Reset-Epoch hoch; der nächste Upload
   * (sofort oder nach dem Reconnect) setzt den Reset auf dem Server und allen Geräten durch.
   * Was nach einem Offline-Reset gespielt wird, bleibt erhalten.
   */
  async function reset() {
    const linked = !!meta().email;
    Store.reset(linked);
    seen = snap(Store.data);
    if (!linked) return 'local';
    clearTimers();
    if (paused()) { markDirty(); return 'pending'; }
    try {
      const r = await call('PUT', '/api/progress', KKMerge.clean(Store.data));
      if (!r) { set('anon', null); return 'pending'; }
      dirty = false; dirtySince = 0;
      adopt(r.progress);
      set('synced', r.email);
      return 'server';
    } catch (e) {
      markDirty();
      if (e.retryAt) pause(e.retryAt); else set('offline');
      return 'pending';
    }
  }

  function logout() {
    meta().email = null;
    Store.save();
    location.href = '/cdn-cgi/access/logout';
  }

  /* Seite wird versteckt oder geschlossen: Offenes mit keepalive hinterher */
  const bye = () => flush(true);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') bye();
    if (document.visibilityState === 'visible' && meta().email && !paused()) pull();
  });
  window.addEventListener('pagehide', bye);
  window.addEventListener('online', () => { if (!paused()) pull(); });
  /* Bildschirmwechsel weg von einem Modus: Zwischenstände mitnehmen */
  if (typeof Router !== 'undefined' && Router.after) Router.after.push(raw => {
    const prev = lastRoute;
    lastRoute = raw;
    if (!seen) seen = snap(Store.data);
    if (prev && prev !== raw && MODE_ROUTE.test(prev)) flush();
  });

  return {
    pull, push, changed, reset, logout, flush,
    login() { location.href = '/api/login'; },
    get state() { return state; },
    get email() { return meta().email; },
    /** Ende der Pause (ms seit 1970) oder 0 */
    get pausedUntil() { return paused() ? pausedUntil() : 0; },
    get pending() { return dirty; },
    on(f) { subs.add(f); return () => subs.delete(f); },
    _test: { DEBOUNCE, MAX_WAIT, LAZY }
  };
})();
