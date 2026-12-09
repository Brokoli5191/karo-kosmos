'use strict';
/* =====================================================================
   Welt 10 · Alle Spickzettel
   Kein eigener Spickzettel: eine Übersicht mit Links zu den Spickzetteln von Welt 1 bis 9.
   Ein Zettel ist offen, sobald die Schularbeit seiner Welt abgegeben ist (wie dort).
   ===================================================================== */
registerMode('w10', 'spick', (root, ctx) => {
  root.classList.add('w10-root');
  ctx.setHelp({ task: 'Übersicht über die Spickzettel von Welt 1 bis 9.' });
  const list = h('ol', { class: 'w10-spick' });
  for (const w of contentWorlds()) {
    const W = WORLDS[w], wi = WORLD_INDEX.find(x => x.id === w);
    const sp = W && W.modes.find(m => m.id === 'spick');
    if (!sp || !sp.render) continue;
    const open = !sp.requires || Progress.isDone(w, sp.requires);
    const b = h('button', { class: 'w10-spick-btn' + (open ? '' : ' locked'), type: 'button', 'aria-label': `Spickzettel Welt ${W.num}: ${wi.title}${open ? '' : ' (gesperrt)'}` },
      h('span', { class: 'ico', html: Sprites.img(open ? wi.icon : 'lock', 2, { alt: '' }) }),
      h('span', { class: 'txt' }, h('b', {}, `Welt ${W.num}`), h('span', {}, wi.title),
        h('span', { class: 'muted small' }, open ? 'Spickzettel öffnen' : 'Kommt mit der Schularbeit dieser Welt')));
    b.addEventListener('click', () => {
      if (!open) { Sound.play('locked', { el: b }); toast(sp.lockedText || 'Noch gesperrt.'); return; }
      Router.go(w + '-spick');
    });
    list.append(h('li', {}, b));
  }
  root.append(W10.examiner('Hier liegen alle Spickzettel beisammen. Ein Zettel ist offen, sobald du die Schularbeit seiner Welt abgegeben hast.'), list);
});
