'use strict';
/* =====================================================================
   Sync: localStorage bleibt der Arbeitsspeicher (local-first).
   Mit Login (Cloudflare Access) wird mit /api/progress zusammengeführt.
   Zustände: 'check' | 'anon' | 'synced' | 'offline'
   ===================================================================== */
const Sync = (() => {
  let state = 'check', timer = 0, dirty = false, busy = false;
  const subs = new Set();
  const meta = () => Store.data.sync;
  const emit = () => subs.forEach(f => { try { f(); } catch (e) { /* egal */ } });
  function set(s, email) {
    // Dezentes Ding nur, wenn der Abgleich nach „offline“ wieder klappt (nicht bei jedem Speichern, nicht beim Start)
    if (s === 'synced' && state === 'offline' && typeof Sound !== 'undefined') Sound.play('syncOk');
    state = s;
    if (email !== undefined && meta().email !== email) { meta().email = email; Store.save(); }
    emit();
  }

  /** fetch ohne Redirect-Folgen: abgelaufene Access-Session = „nicht angemeldet“ */
  async function call(method, path, body, keepalive) {
    const res = await fetch(path, {
      method, credentials: 'same-origin', redirect: 'manual', cache: 'no-store', keepalive: !!keepalive,
      headers: body ? { 'content-type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined
    });
    if (res.type === 'opaqueredirect' || res.status === 0 || res.status === 401 || res.status === 403) return null;
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  }

  /** Server-Stand in den lokalen Stand einmischen (Einstellungen bleiben lokal) */
  function adopt(remote) {
    const before = JSON.stringify(KKMerge.clean(Store.data));
    Store.adopt(KKMerge.merge(Store.data, remote));
    meta().knownEpoch = Math.max(meta().knownEpoch || 0, KKMerge.clean(remote).epoch);
    Store.save(true);
    const changed = before !== JSON.stringify(KKMerge.clean(Store.data));
    if (changed && /^(karte|formelheft|info|w\d)$/.test(Router.current)) Router.render();
  }

  async function pull() {
    if (busy) return;
    busy = true;
    try {
      const r = await call('GET', '/api/progress');
      if (!r) return set('anon', null);
      adopt(r.progress);
      set('synced', r.email);
      if (!KKMerge.same(Store.data, r.progress)) await push();
    } catch (e) {
      set(meta().email ? 'offline' : 'anon');
    } finally { busy = false; }
  }

  async function push(keepalive) {
    clearTimeout(timer);
    dirty = false;
    try {
      const r = await call('PUT', '/api/progress', KKMerge.clean(Store.data), keepalive);
      if (!r) return set('anon', null);
      if (!keepalive) adopt(r.progress);
      set('synced', r.email);
    } catch (e) {
      dirty = true;
      set(meta().email ? 'offline' : 'anon');
    }
  }

  /** Nach jeder echten Änderung: gebündelt nach ~3 s hochladen */
  function changed() {
    if (state === 'anon' || !meta().email) return;
    dirty = true;
    clearTimeout(timer);
    timer = setTimeout(() => push(), 3000);
  }

  /**
   * Fortschritt löschen. Mit Konto zählt die Reset-Epoch hoch; der nächste Upload
   * (sofort oder nach dem Reconnect) setzt den Reset auf dem Server und allen Geräten durch.
   * Was nach einem Offline-Reset gespielt wird, bleibt erhalten.
   */
  async function reset() {
    const linked = !!meta().email;
    Store.reset(linked);
    if (!linked) return 'local';
    try {
      const r = await call('PUT', '/api/progress', KKMerge.clean(Store.data));
      if (!r) { set('anon', null); return 'pending'; }
      adopt(r.progress);
      set('synced', r.email);
      return 'server';
    } catch (e) {
      dirty = true;
      set('offline');
      return 'pending';
    }
  }

  function logout() {
    meta().email = null;
    Store.save();
    location.href = '/cdn-cgi/access/logout';
  }

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden' && dirty && state !== 'anon') push(true);
    if (document.visibilityState === 'visible' && meta().email) pull();
  });
  window.addEventListener('online', () => pull());

  return {
    pull, push, changed, reset, logout,
    login() { location.href = '/api/login'; },
    get state() { return state; },
    get email() { return meta().email; },
    on(f) { subs.add(f); return () => subs.delete(f); }
  };
})();
