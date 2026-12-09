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
    else if (prev === 'karte' && /^w\d$/.test(next)) {
      kind = 'iris';
      const k = document.querySelector('[data-karo]') || document.querySelector(`[data-world="${next}"]`);
      if (k) { const r = k.getBoundingClientRect(); pos = { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
    } else if (/^w\d$/.test(prev) && new RegExp('^' + prev + '-[a-z]+$').test(next)) kind = 'mosaic';
    Transition.run(kind, () => Router.render(), pos);
  });
  Router.render();
  Sync.pull();
  // Titel einmal pro Sitzung, beim allerersten Start drei Zettel, danach die Frage nach Ton und Musik
  if (typeof Title !== 'undefined') Title.show(() => Onboard.show(() => askSoundOnce())); else askSoundOnce();
})();
