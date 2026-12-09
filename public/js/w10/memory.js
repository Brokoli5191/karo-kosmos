'use strict';
/* =====================================================================
   Welt 10 · Formel-Memory (ca. 3 min)
   8 Paare aus dem Formelheft: Formel ↔ Bedeutung bzw. typische Situation (memo der Formel, sonst ihr Titel).
   Die Bedeutungen liegen verdeckt: eine aufdecken, dann die passende Formel antippen. Falsche Formel =
   Fehlzug, die Bedeutung dreht sich wieder um. Aufdecken allein kostet nichts, so hängt „ohne Fehlzug“
   am Wissen und nicht am Glück. Eindeutig: keine Formel, keine Bedeutung und keine memoGroup doppelt.
   Gezählt werden Zeit und Züge. Sterne: 3 bei höchstens 1 Fehlzug, 2 bis 3, 1 bis 6, sonst nochmal.
   Formelfuchs: alle Paare ohne Fehlzug. Zug und Zeit bleiben auf dem Gerät (kein eigener Upload).
   ===================================================================== */
registerMode('w10', 'memory', (root, ctx) => {
  root.classList.add('w10-root');
  const N = 8;
  const prof = W10.examiner('Formel-Memory: Deck eine **Bedeutung** auf und tipp dann die **passende Formel** an. Aufdecken kostet nichts, nur eine falsche Formel zählt als Fehlzug.');
  root.append(W10.scopeBar(() => Router.render()), prof);
  const worlds = Review.selected();
  const cards = KKReview.memoCards(allFormulas()).filter(c => worlds.includes(c.w));
  const have = worlds.filter(w => cards.some(c => c.w === w));
  const wi = Review.weighter(), ww = {};
  const pairs = KKReview.pickMemo({
    cards, n: N, worlds: have, recent: Review.recent('memory'),
    weightWorld: w => (ww[w] != null ? ww[w] : (ww[w] = Review.weightWorld(w))), weightItem: c => wi(c)
  });
  if (pairs.length < 4) {
    root.append(h('div', { class: 'sheet stack center' }, h('p', {}, 'Für diese Auswahl gibt es noch zu wenige Formeln. Schalte auf „Alle Welten“.')));
    return;
  }
  ctx.setHelp({ task: 'Formel-Memory (Wiederholung): Formeln aus dem Formelheft ihrer Bedeutung zuordnen. Im Spiel: ' + pairs.map(p => `${plain(p.label)} ↔ ${p.tex}`).join('; ') });

  let open = null, moves = 0, misses = 0, matched = 0, t0 = 0, timer = 0, done = false;
  const movesEl = h('b', { class: 'pixel' }, '0');
  const missEl = h('b', { class: 'pixel' }, '0');
  const timeEl = h('b', { class: 'pixel' }, '0:00');
  const mmss = ms => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  const tick = () => { if (t0) timeEl.textContent = mmss(Date.now() - t0); };
  const stat = h('div', { class: 'w10-memo-stat row', role: 'status' },
    h('span', {}, 'Paare ', h('b', { class: 'pixel pairs' }, `0 / ${pairs.length}`)),
    h('span', {}, 'Züge ', movesEl), h('span', {}, 'Fehlzüge ', missEl), h('span', {}, 'Zeit ', timeEl));
  const startClock = () => { if (t0) return; t0 = Date.now(); timer = setInterval(tick, 1000); };
  const fb = h('div', { class: 'w10-memo-fb', 'aria-live': 'polite' });

  // Bedeutungen verdeckt (gemischt), Formeln offen (anders gemischt)
  const meanings = KKReview.shuffled(pairs, Math.random);
  const formulas = KKReview.shuffled(pairs, Math.random);
  const mEls = new Map(), fEls = new Map();
  const mGrid = h('div', { class: 'w10-memo-grid mean', role: 'group', 'aria-label': 'Bedeutungen (verdeckt)' });
  const fGrid = h('div', { class: 'w10-memo-grid form', role: 'group', 'aria-label': 'Formeln' });
  meanings.forEach((p, i) => {
    const b = h('button', { class: 'w10-tile mean', type: 'button', 'aria-label': `Bedeutung ${i + 1}, verdeckt` },
      h('span', { class: 'back pixel', 'aria-hidden': 'true' }, String(i + 1)),
      h('span', { class: 'face', html: rich(p.label) }));
    b.addEventListener('click', () => flip(p));
    mEls.set(p, b);
    mGrid.append(b);
  });
  formulas.forEach(p => {
    const b = h('button', { class: 'w10-tile form', type: 'button', 'aria-label': 'Formel: ' + plain(p.tex) },
      h('span', { class: 'face', html: TeX.block(p.tex) }));
    b.addEventListener('click', () => guess(p));
    fEls.set(p, b);
    fGrid.append(b);
  });
  const card = h('div', { class: 'q-card w10-memo' }, stat, fb,
    h('div', { class: 'w10-memo-cols' },
      h('div', { class: 'stack-s' }, h('span', { class: 'pixel lbl' }, 'Bedeutungen'), mGrid),
      h('div', { class: 'stack-s' }, h('span', { class: 'pixel lbl' }, 'Formeln'), fGrid)));
  askCtx(card, { task: 'Formel-Memory: Ordne jeder Formel ihre Bedeutung zu.', about: 'Formel-Memory', tries: [] }, false);
  card._feSkip = true; // Fehlzüge sind keine Aufgaben fürs Fehlerheft
  root.append(card);
  const result = h('div');
  root.append(result);

  const anim = () => Fx.on() && !reduceMotion();
  function setFace(p, up) {
    const b = mEls.get(p);
    b.classList.toggle('up', up);
    b.setAttribute('aria-label', up ? 'Bedeutung: ' + plain(p.label) : `Bedeutung ${meanings.indexOf(p) + 1}, verdeckt`);
    if (up && anim()) { b.classList.remove('kk-flip'); void b.offsetWidth; b.classList.add('kk-flip'); }
  }
  function flip(p) {
    if (done || p.ok) return;
    startClock();
    if (open === p) return;
    if (open) setFace(open, false);
    open = p;
    setFace(p, true);
    Sound.play('page');
    $$('.w10-tile.mean', mGrid).forEach(x => x.classList.remove('sel'));
    mEls.get(p).classList.add('sel');
    fb.textContent = 'Welche Formel passt dazu?';
  }
  function guess(p) {
    if (done || p.ok) return;
    startClock();
    if (!open) {
      fb.textContent = 'Deck zuerst eine Bedeutung auf.';
      mGrid.classList.remove('shake'); void mGrid.offsetWidth; mGrid.classList.add('shake');
      return;
    }
    moves++;
    movesEl.textContent = String(moves);
    const a = open, fEl = fEls.get(p), mEl = mEls.get(a);
    if (a === p) {
      a.ok = true; open = null; matched++;
      mEl.classList.remove('sel'); mEl.classList.add('ok'); fEl.classList.add('ok');
      mEl.disabled = true; fEl.disabled = true;
      $('.pairs', stat).textContent = `${matched} / ${pairs.length}`;
      fb.textContent = 'Passt!';
      Juice.answer(true, card);
      card._ask.tries.push({ t: `${plain(a.label)} → ${p.tex}`, ok: true });
      if (anim() && typeof Particles !== 'undefined') Particles.at(fEl, 'w10chalk', 6);
      if (matched === pairs.length) end();
    } else {
      misses++;
      missEl.textContent = String(misses);
      fb.textContent = 'Passt nicht. Die Bedeutung dreht sich wieder um.';
      Juice.answer(false, card);
      card._ask.tries.push({ t: `${plain(a.label)} → ${p.tex}`, ok: false });
      askCtx(card, { feedback: `„${plain(a.label)}“ gehört nicht zu ${p.tex}.` });
      fEl.classList.remove('shake'); void fEl.offsetWidth; fEl.classList.add('shake');
      fEl.classList.add('bad');
      setTimeout(() => { fEl.classList.remove('bad'); if (open === a && !a.ok) { setFace(a, false); mEl.classList.remove('sel'); open = null; } }, 700);
    }
  }
  function end() {
    done = true;
    clearInterval(timer); timer = 0;
    const ms = t0 ? Date.now() - t0 : 0;
    tick();
    askCtx(card, { solved: true, feedback: 'Alle Paare gefunden.' });
    Review.remember('memory', pairs.map(p => p.key));
    const stars = misses <= 1 ? 3 : misses <= 3 ? 2 : misses <= 6 ? 1 : 0;
    W10.react(prof, stars > 0);
    result.append(h('div', { class: 'sheet stack w10-result' },
      h('h2', {}, `${pairs.length} Paare in ${mmss(ms)}`),
      h('p', {}, `${moves} Züge, davon ${misses} ${misses === 1 ? 'Fehlzug' : 'Fehlzüge'}.`),
      h('p', { class: 'muted' }, 'Drei Sterne bei höchstens einem Fehlzug, zwei bis drei, einer bis sechs.'),
      h('div', { class: 'row' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { Sound.play('click'); Router.render(); } }, 'Neue Runde'))));
    if (!misses && pairs.length >= N && typeof Erfolge !== 'undefined') Erfolge.unlock('formelfuchs');
    W10.finish(ctx, stars, stars
      ? `Formel-Memory: **${pairs.length} Paare** in ${mmss(ms)}, ${moves} Züge, ${misses} ${misses === 1 ? 'Fehlzug' : 'Fehlzüge'}.`
      : `Formel-Memory: ${misses} Fehlzüge. Bis 6 Fehlzüge ist das Memory geschafft. Schau vorher noch einmal ins Formelheft.`);
  }
  return () => clearInterval(timer);
});
