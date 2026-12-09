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
      if (!box.isConnected) { done = true; open = false; document.removeEventListener('keydown', start, true); timers.forEach(t => { clearTimeout(t); clearInterval(t); }); return; }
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

/* =====================================================================
   Erster Start: drei Zettel (Weltkarte, Formelheft, Fehlerheft und
   Frag Claude), danach die Frage nach Ton und Musik. Jeder Zettel lässt
   sich überspringen, Escape schließt, nichts wartet auf eine Animation.
   Merkt sich settings.onboarded (synchronisiert mit dem Fortschritt).
   ===================================================================== */
const Onboard = (() => {
  const NOTES = [
    { icon: 'mpFlag', title: 'Die Weltkarte',
      text: 'Neun Welten warten auf dich. Jede beginnt mit einem Comic, dann kommen Übungen und Labore, am Ende die Schularbeit. Am Ende des Pfads wartet die Generalprobe zum Wiederholen. Tipp eine Welt an, und Karo geht hin.' },
    { icon: 'fbook', title: 'Das Formelheft',
      text: 'Schaffst du eine Übung, bekommst du ihre Formel. Alle Formeln sammelst du im Formelheft – aufschlagen kannst du es jederzeit.' },
    { icon: 'prof', title: 'Fehlerheft und Frag Claude',
      text: 'Was danebengeht, landet im Fehlerheft. Dort wiederholst du es, bis es zweimal hintereinander auf Anhieb sitzt. Hängst du fest, schickt „Frag Claude“ die Aufgabe gleich mit.' }
  ];
  let open = false;
  const done = () => !!(typeof Store !== 'undefined' && Store.data.settings && Store.data.settings.onboarded);

  /** Zeigt die Zettel beim allerersten Start; onDone läuft danach (oder sofort, wenn schon gesehen). */
  function show(onDone) {
    if (done() || open || typeof document === 'undefined') { if (onDone) onDone(); return false; }
    open = true;
    const lv = typeof Fx !== 'undefined' ? Fx.level() : 'voll';
    let i = 0, closed = false;
    const box = h('div', { class: 'onboard', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Kurz erklärt' });
    const card = h('div', { class: 'ob-note note tape' });
    box.append(card);
    const finish = () => {
      if (closed) return;
      closed = true; open = false;
      Store.data.settings.onboarded = true; Store.save();
      document.removeEventListener('keydown', onKey, true);
      if (Sound.on) Sound.play('rustleClose');
      box.classList.add('out');
      setTimeout(() => box.remove(), lv === 'aus' ? 0 : 220);
      if (onDone) onDone();
    };
    const render = () => {
      const n = NOTES[i], last = i === NOTES.length - 1;
      card.innerHTML = '';
      card.classList.remove('kk-pop'); void card.offsetWidth; card.classList.add('kk-pop');
      const fig = h('span', { class: 'ob-icon', 'aria-hidden': 'true', html: Sprites.img(n.icon, n.icon === 'prof' ? 3 : 4, { alt: '' }) });
      const next = h('button', { class: 'btn primary ob-next', type: 'button', onclick: () => { if (last) finish(); else { i++; if (Sound.on) Sound.play('page'); render(); } } }, last ? 'Los geht’s' : 'Weiter');
      const skip = last ? null : h('button', { class: 'btn small ob-skip', type: 'button', onclick: finish }, 'Überspringen');
      card.append(
        fig,
        h('h2', { class: 'pixel ob-title', id: 'ob-title' }, n.title),
        h('p', { class: 'ob-text' }, n.text),
        h('div', { class: 'ob-foot' },
          h('span', { class: 'ob-dots', 'aria-label': `Zettel ${i + 1} von ${NOTES.length}` }, ...NOTES.map((_, k) => h('i', { class: k === i ? 'on' : '' }))),
          skip, next));
      box.setAttribute('aria-labelledby', 'ob-title');
      setTimeout(() => { if (next.isConnected) next.focus({ preventScroll: true }); }, 0);
      const img = $('.ob-icon img', card);
      if (lv !== 'aus' && typeof Anim !== 'undefined' && n.icon === 'prof' && Anim.has('prof.point')) Anim.play(img, 'prof.point');
    };
    const onKey = e => {
      if (!box.isConnected) { closed = true; open = false; document.removeEventListener('keydown', onKey, true); return; }
      if (e.key === 'Escape') { e.preventDefault(); finish(); return; }
      if (e.key === 'Tab') {
        // Fokus bleibt im Zettel
        const f = $$('button', card); if (!f.length) return;
        const a = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(a + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    };
    document.addEventListener('keydown', onKey, true);
    document.body.append(box);
    if (Sound.on) Sound.play('rustleOpen');
    render();
    return true;
  }
  return { show, done, NOTES };
})();
