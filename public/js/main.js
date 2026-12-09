'use strict';
/* Start: Speicher laden, Theme setzen, Router anwerfen, Sync im Hintergrund. */
(function boot() {
  Store.load();
  Theme.init();
  document.documentElement.lang = 'de';
  // Bildschirmwechsel mit Übergang: Karte → Welt = Iris auf die Spielfigur, Welt → Modus = Mosaik, zurück = Schachbrett
  window.addEventListener('hashchange', () => {
    const next = (location.hash || '').slice(1) || 'karte', prev = Router.current, st = Router.stack;
    if (!prev || typeof Transition === 'undefined') return Router.render();
    let kind = 'wipe', pos = {};
    if (st.length >= 2 && st[st.length - 2] === next) kind = 'checker';
    else if (prev === 'karte' && /^w\d+$/.test(next)) {
      kind = 'iris';
      const k = document.querySelector('[data-karo]') || document.querySelector(`[data-world="${next}"]`);
      if (k) { const r = k.getBoundingClientRect(); pos = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
    } else if (/^w\d+$/.test(prev) && new RegExp('^' + prev + '-[a-z]+$').test(next)) kind = 'mosaic';
    Transition.run(kind, () => Router.render(), pos);
  });
  Router.render();
  Sync.pull();
  // Offline-Hinweis (Kritzel-Zettel unten); verschwindet, sobald das Netz wieder da ist
  const net = document.getElementById('net-off');
  const netShow = () => { if (net) net.hidden = navigator.onLine !== false; };
  window.addEventListener('online', netShow);
  window.addEventListener('offline', netShow);
  netShow();
  // Formel-Schriften (STIX kursiv und griechisch) im Leerlauf vorladen: sonst kommen sie erst beim Betreten einer Welt,
  // und der Schrift-Tausch layoutet die frisch gebaute Seite noch einmal (bis 57 ms bei CPU ×4, Zeitpunkt zufällig)
  window.addEventListener('load', () => setTimeout(() => {
    if (!document.fonts || !document.fonts.load) return;
    const go = () => ['italic 1em "STIX Two Text"', '1em "STIX Two Text"'].forEach(f => document.fonts.load(f, 'xλ').catch(() => {}));
    if (typeof requestIdleCallback === 'function') requestIdleCallback(go, { timeout: 3000 }); else go();
  }, 1200));
  // Titel einmal pro Sitzung, beim allerersten Start drei Zettel, danach die Frage nach Ton und Musik
  if (typeof Title !== 'undefined') Title.show(() => Onboard.show(() => askSoundOnce())); else askSoundOnce();
})();
