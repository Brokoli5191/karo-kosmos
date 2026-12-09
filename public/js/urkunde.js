'use strict';
/* =====================================================================
   Abschluss-Urkunde „Schularbeit-bereit“: erscheint einmal, wenn alle
   neun Welten geschafft sind (auf der Karte, nach dem Welt-Stempel), und
   liegt danach auf der Karte zum Wiederansehen. Rahmen, Zeilen und
   Unterschrift zeichnen sich Strich für Strich, das Siegel stempelt,
   Feuerwerk und eigene Fanfare. Schließen geht sofort (Knopf, Escape).
   ===================================================================== */
const Urkunde = (() => {
  const all = () => {
    const ids = (typeof WORLD_INDEX !== 'undefined' ? WORLD_INDEX : []).filter(w => !w.review).map(w => w.id).filter(id => isWorldPlayable(id));
    return ids.length >= 9 && ids.every(id => worldComplete(id));
  };
  const seen = () => !!(Store.data.settings && Store.data.settings.certSeen);

  /** Urkunde zeigen. fresh = gerade eben verdient (mit Fanfare und Feuerwerk) */
  function show({ fresh = false } = {}) {
    const lv = Fx.level(), anim = lv !== 'aus';
    const date = new Date().toLocaleDateString('de-AT', { day: 'numeric', month: 'long', year: 'numeric' });
    const when = Store.data.settings.certAt || date;
    if (fresh) { Store.data.settings.certSeen = true; Store.data.settings.certAt = date; Store.save(); }
    const d = ms => `--d:${anim ? ms : 0}ms`;
    const box = h('div', { class: 'cert sheet' + (anim ? ' cert-anim' : ''), 'aria-label': 'Urkunde: Schularbeit-bereit' });
    box.innerHTML = `
      <svg class="cert-frame" aria-hidden="true">
        <rect class="kk-draw" style="${d(0)}" pathLength="1" x="1.5%" y="1.2%" width="97%" height="97.6%"/>
        <rect class="kk-draw thin" style="${d(260)}" pathLength="1" x="3.6%" y="2.8%" width="92.8%" height="94.4%"/>
      </svg>
      <div class="cert-in">
        <p class="cert-kicker pixel cert-w" style="${d(500)}">Urkunde</p>
        <p class="cert-l cert-w" style="${d(800)}">Karo &amp; Kosmos bestätigt:</p>
        <h2 class="cert-big pixel cert-w" style="${d(1100)}">Schularbeit-bereit</h2>
        <p class="cert-l cert-w" style="${d(1500)}">Alle neun Welten geschafft, alle neun Schularbeiten geschrieben.</p>
        <div class="cert-foot">
          <span class="cert-date cert-w" style="${d(1900)}">${esc(when)}</span>
          <span class="cert-sign">
            <svg viewBox="0 0 120 30" aria-hidden="true"><path class="kk-draw" style="${d(2000)}" pathLength="1" d="M4 22 C 14 4, 22 4, 20 20 S 34 26, 40 12 C 44 4, 50 24, 58 14 S 70 8, 74 18 C 78 26, 90 6, 96 14 S 108 22, 116 10"/></svg>
            <span class="muted">Prof. Gamma</span>
          </span>
        </div>
        <span class="cert-seal${anim ? ' kk-pop' : ''}" style="${d(2500)}" aria-hidden="true">${Sprites.img('orCert', 4, { alt: '' })}</span>
        <button class="btn primary cert-close" type="button">Schließen</button>
      </div>`;
    const timers = [];
    const close = Overlay.open(box, { onClose: () => timers.forEach(clearTimeout) });
    $('.cert-close', box).addEventListener('click', () => { Sound.play('rustleClose'); close(); });
    if (fresh) {
      Sound.play('certificate', { force: true });
      if (anim) {
        timers.push(setTimeout(() => { if (box.isConnected) { Sound.play('stamp', { el: $('.cert-seal', box) }); if (Fx.full()) Fx.shake(2, 120); } }, 2500));
        timers.push(setTimeout(() => { if (box.isConnected) Fx.fireworks(6); }, 2700));
      }
    } else Sound.play('rustleOpen');
    return close;
  }

  /** Auf der Karte nach dem Welt-Stempel: einmal zeigen, wenn alles geschafft ist */
  function maybe() { if (all() && !seen()) { show({ fresh: true }); return true; } return false; }

  return { show, maybe, all, seen };
})();
