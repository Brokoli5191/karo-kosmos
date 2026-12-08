'use strict';
/* Start: Speicher laden, Theme setzen, Router anwerfen, Sync im Hintergrund. */
(function boot() {
  Store.load();
  Theme.init();
  document.documentElement.lang = 'de';
  window.addEventListener('hashchange', () => Router.render());
  Router.render();
  Sync.pull();
  askSoundOnce();
})();
