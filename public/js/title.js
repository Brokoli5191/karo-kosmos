'use strict';
/* =====================================================================
   Titelbildschirm: Logo springt Buchstabe für Buchstabe ein, Sterne funkeln,
   der Prof winkt, „Tippe zum Starten“ blinkt. Einmal pro Sitzung, jeder Tipp
   oder jede Taste startet sofort. Dieser Tipp ist zugleich die Geste, die
   Web Audio freischaltet (Ton und Musik).
   ===================================================================== */
const Title = (() => {
  const KEY = 'kk.title';
  const seen = () => { try { return sessionStorage.getItem(KEY) === '1'; } catch (e) { return false; } };
  const mark = () => { try { sessionStorage.setItem(KEY, '1'); } catch (e) { /* ohne Speicher: einmal pro Seitenaufruf */ } };
  let open = false;

  /** Zeigt den Titel, wenn er in dieser Sitzung noch nicht kam. onDone läuft nach dem Start (oder sofort). */
  function show(onDone) {
    if (seen() || open || typeof document === 'undefined') { if (onDone) onDone(); return false; }
    open = true;
    const lv = typeof Fx !== 'undefined' ? Fx.level() : 'voll';
    // Buchstaben je Wort in einer Klammer: .logo ist ein Flex-Wrap, sonst bricht „KOSMOS“ auf dem Handy mitten im Wort
    const letters = (word, cls, d0) => `<span class="tl-w">${[...word].map((c, i) => `<span class="tl-ch ${cls}" style="--i:${d0 + i}">${c}</span>`).join('')}</span>`;
    const box = h('div', { class: 'title-screen kk-title', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Karo & Kosmos – Titel' });
    box.innerHTML = `
      <div class="tl-stars" aria-hidden="true"></div>
      <div class="tl-inner">
        <h1 class="logo tl-logo" aria-label="Karo und Kosmos">${letters('KARO', 'l1', 0)}<span class="tl-ch amp" style="--i:4">&amp;</span>${letters('KOSMOS', 'l2', 5)}</h1>
        <p class="tl-sub">Mein Physik-Lernheft für die Schularbeit</p>
        <div class="tl-figs" aria-hidden="true">
          <span class="tl-prof">${Sprites.img('prof', 5, { alt: '' })}</span>
          <span class="tl-karo">${Sprites.img('karo', 5, { alt: '' })}</span>
        </div>
        <button class="btn primary tl-go" type="button">Tippe zum Starten</button>
        <p class="tl-ver muted">Version ${esc(APP.version)}</p>
      </div>`;
    const stars = $('.tl-stars', box);
    // Sterne an festen, gleichmäßig verteilten Stellen (Goldener Winkel), jede mit eigener Phase
    for (let i = 0; i < 14; i++) {
      const x = (i * 61.8034) % 100, y = 6 + ((i * 37.3) % 80);
      stars.append(frag(`<span class="tl-star" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%">${Sprites.img('mpStar', 2, { alt: '' })}</span>`));
    }
    document.body.append(box);
    const timers = [];
    if (lv !== 'aus' && typeof Anim !== 'undefined') {
      $$('.tl-star img', box).forEach((im, i) => { if (Anim.has('mpStar.twinkle')) timers.push(setTimeout(() => im.isConnected && Anim.play(im, 'mpStar.twinkle', { loop: true }), i * 130)); });
      const prof = $('.tl-prof img', box), karo = $('.tl-karo img', box);
      const wave = () => { if (prof.isConnected && Anim.has('prof.wave')) Anim.play(prof, 'prof.wave'); };
      timers.push(setTimeout(wave, 900));
      timers.push(setInterval(wave, 3200));
      timers.push(setTimeout(() => { if (karo.isConnected && Anim.has('karo.wave')) Anim.play(karo, 'karo.wave'); }, 1500));
    }
    const go = $('.tl-go', box);
    setTimeout(() => { if (go.isConnected) go.focus({ preventScroll: true }); }, 0);
    let done = false;
    const start = e => {
      if (done) return;
      if (e && e.type === 'keydown' && ['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(e.key)) return;
      if (e) { e.preventDefault(); e.stopPropagation(); }
      done = true; open = false; mark();
      timers.forEach(t => { clearTimeout(t); clearInterval(t); });
      document.removeEventListener('keydown', start, true);
      // Geste: Audio freischalten, Musik starten (falls eingeschaltet), kurzer Start-Klang
      try { Sound.unlock(); } catch (er) { /* kein Audio */ }
      if (typeof Music !== 'undefined' && Music.enabled) Music.start();
      if (Sound.on) Sound.play('page', { force: true });
      box.classList.add('out');
      setTimeout(() => box.remove(), lv === 'aus' ? 0 : 260);
      if (onDone) onDone();
    };
    box.addEventListener('pointerdown', start);
    document.addEventListener('keydown', start, true);
    return true;
  }
  return { show, seen };
})();
