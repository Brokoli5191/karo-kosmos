'use strict';
/* =====================================================================
   Gefühl: Ton-Anbindung an die UI, Rückmeldung (Juice), Haptik.
   Alles hängt sich zentral ein (Delegation, stamp(), Router-Hooks), damit
   die Welten nichts davon wissen müssen. Nichts hier blockiert eine Eingabe.
   ===================================================================== */

/* ---------------- Haptik (Android; iOS hat kein navigator.vibrate) ---------------- */
const Haptics = {
  PATTERN: { right: 12, wrong: [30, 40, 30], star: 8, modeDone: [20, 30, 60] },
  supported() { return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'; },
  on() { return this.supported() && Store.data.settings.vibrate !== false; },
  buzz(name) {
    if (!this.on()) return;
    try { navigator.vibrate(this.PATTERN[name] || name); } catch (e) { /* egal */ }
  }
};

/* ---------------- Rückmeldung: richtig / falsch, Serien ----------------
   stamp(card, ok) ist der eine Punkt, an dem jede Antwort im Spiel bewertet wird. */
const Juice = {
  streak: 0,
  lastEl: null,           // zuletzt angetippte Antwort (Knopf, Eingabe) – Ziel für Haken/Kringel
  answer(ok, container) {
    if (ok) {
      this.streak++;
      Sound.play('right');
      Haptics.buzz('right');
      if (this.streak === 3 || this.streak === 5 || this.streak === 10) {
        const level = this.streak;
        Sound.play('streak', { level, when: .38 });
      }
    } else {
      this.streak = 0;
      Sound.play('wrong');
      Haptics.buzz('wrong');
    }
    document.dispatchEvent(new CustomEvent('kk-answer', { detail: { ok, container, el: this.pick(container, ok), streak: this.streak } }));
  },
  /** Die gewählte Antwort in der Karte: zuletzt angetippt, sonst die markierte Option, sonst das Eingabefeld */
  pick(container, ok) {
    if (!container) return null;
    const l = this.lastEl;
    if (l && l.isConnected && container.contains(l) && l !== container) return l.closest('.opt, button, input, textarea, .sort-item, [data-drop], .gap') || l;
    return $(ok ? '.opt.right' : '.opt.wrong:last-of-type', container) || $('input.num-in', container) || null;
  }
};

/* ---------------- Ton-Anbindung an die Bedienung ---------------- */
(() => {
  if (typeof document === 'undefined') return;
  const isToggle = b => b.matches('.chip, .tab, [role="tab"], [role="switch"], [aria-pressed]');
  // Knöpfe: Capture-Phase, damit der Tick vor dem eigentlichen Klang kommt; Doppelungen fängt die 60-ms-Drossel ab
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('button, a[href], [role="button"]');
    if (!b || b.disabled) return;
    if (b.classList.contains('why-btn')) return; // eigener Klang (Rascheln)
    if (b.closest('.comic-nav')) return;          // Umblättern kommt vom neuen Bild
    if (/^\s*(Tipp|Hinweis)/.test(b.textContent)) { Sound.play('bell'); return; }
    if (b.matches('.ask-btn, .q-ask-btn, .ask-top')) { Sound.play('envelope'); return; }
    if (/Lösung(sweg)? zeigen/.test(b.textContent)) { Sound.play('page'); return; } // neutral, keine Belohnung
    Sound.play(isToggle(b) ? 'pen' : 'tap');
  }, true);
  // Gewählte Antwort merken (für Haken und Kringel)
  const mark = e => { const t = e.target; if (t && t.closest) Juice.lastEl = t.closest('.opt, button, input, textarea, .sort-item, .gap, [data-drop]') || t; };
  document.addEventListener('pointerdown', mark, true);
  document.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') mark(e); }, true);
  // Regler: leise Rasterticks (20 Raster), Tonhöhe folgt dem Wert. Texteingabe: leises Kratzen, gedrosselt.
  let typeT = 0;
  document.addEventListener('input', e => {
    const t = e.target;
    if (!t || !t.matches) return;
    if (t.matches('input[type="range"]')) {
      const min = +t.min || 0, max = t.max === '' ? 100 : +t.max, v = +t.value;
      const f = max > min ? (v - min) / (max - min) : 0;
      const cell = Math.round(f * 20);
      if (cell !== t._kkCell) { t._kkCell = cell; Sound.play('tick', { pitch: .75 + .75 * f }); }
    } else if (t.matches('input[type="text"], input:not([type]), textarea')) {
      const now = performance.now();
      if (now - typeT > 90) { typeT = now; Sound.play('scratch', { vol: .6 }); }
    }
  }, true);
  // Bildschirmwechsel: vor- oder zurückblättern (nicht direkt nach „Heft aufschlagen“)
  let depth = 0;
  Router.after.push(() => {
    const d = Router.stack.length;
    if (!Sound.recent('book', .4)) Sound.play(d < depth ? 'pageBack' : 'page');
    depth = d;
    Juice.streak = 0;
  });
  // Comic: neues Bild = Umblättern (vor/zurück verschieden)
  const app = document.getElementById('app');
  if (app && window.MutationObserver) {
    new MutationObserver(list => {
      for (const m of list) for (const n of m.addedNodes) {
        if (n.nodeType !== 1 || !n.classList.contains('panel')) continue;
        if (n.classList.contains('in-r')) Sound.play('page');
        else if (n.classList.contains('in-l')) Sound.play('pageBack');
      }
    }).observe(app, { childList: true, subtree: true });
  }
  // Dialoge rascheln beim Auf- und Zumachen
  const open0 = Overlay.open;
  Overlay.open = function (el, o = {}) {
    Sound.play('rustleOpen');
    const onClose = o.onClose;
    return open0.call(this, el, Object.assign({}, o, { onClose: () => { Sound.play('rustleClose'); if (onClose) onClose(); } }));
  };
})();

/* ---------------- Ton-Knopf (Kopfzeile) und erste Frage ---------------- */
function soundBtn() {
  const b = h('button', { class: 'btn small icon snd-top', type: 'button' });
  const draw = () => {
    const on = Sound.on;
    b.innerHTML = Sprites.img(on ? 'speaker' : 'speakerOff', 2);
    b.setAttribute('aria-label', on ? 'Ton ausschalten' : 'Ton einschalten');
    b.title = on ? 'Ton: an' : 'Ton: aus';
    b.setAttribute('aria-pressed', String(on));
  };
  b.addEventListener('click', () => { Sound.setEnabled(!Sound.on); if (Sound.on) Sound.play('pen', { force: true }); });
  document.addEventListener('kk-sound', draw);
  draw();
  return b;
}

/** Kleiner Zettel beim ersten Start: „Mit Ton spielen?“ (gilt pro Gerät, wird nicht synchronisiert) */
function askSoundOnce() {
  if (Sound.asked || $('.snd-ask')) return;
  const close = () => { box.classList.add('out'); setTimeout(() => box.remove(), 220); };
  const pick = on => { Sound.setEnabled(on); if (on) Sound.play('right', { force: true }); close(); };
  const box = h('div', { class: 'snd-ask note tape', role: 'dialog', 'aria-label': 'Ton' },
    h('span', { html: Sprites.img('speaker', 2) }),
    h('span', { class: 'q' }, 'Mit Ton spielen?'),
    h('button', { class: 'btn small primary', type: 'button', onclick: () => pick(true) }, 'An'),
    h('button', { class: 'btn small', type: 'button', onclick: () => pick(false) }, 'Aus'));
  document.body.append(box);
}
document.addEventListener('kk-sound', () => { const a = $('.snd-ask'); if (a && Sound.asked) a.remove(); });
