'use strict';
/* =====================================================================
   Welt 1 · Modus 5: Postulate-Sortierer
   Eine Aussage pro Screen: Karte auf einen Stapel ziehen oder Stapel antippen.
   ===================================================================== */
(() => {
  const BINS = [
    { id: 'p1', name: 'Postulat 1', sub: 'Relativitätsprinzip' },
    { id: 'p2', name: 'Postulat 2', sub: 'c ist konstant' },
    { id: 'f', name: 'klassisch,', sub: 'aber falsch' }
  ];
  const CARDS = [
    { cat: 'p1', t: 'Ein Experiment in einem gleichförmig fahrenden Zug (ohne Blick aus dem Fenster) liefert dieselben Ergebnisse wie im ruhenden Labor.', ex: 'Das ist das Relativitätsprinzip: Die Naturgesetze gelten in jedem Inertialsystem gleich, darum merkt man innen nichts von der gleichförmigen Bewegung.' },
    { cat: 'p1', t: 'Es gibt kein Experiment, mit dem man eine „absolute“ Geschwindigkeit messen kann.', ex: 'Genau das sagt Postulat 1: Keine Messung kann ein System als „absolut ruhend“ auszeichnen.' },
    { cat: 'p1', t: 'Kein Inertialsystem ist „das ruhende“: Es gibt kein ausgezeichnetes Ruhesystem.', ex: 'Folgt aus Postulat 1: Wenn alle Inertialsysteme gleichwertig sind, ist keines besonders.' },
    { cat: 'p1', t: 'Die Naturgesetze haben in allen Inertialsystemen dieselbe Form.', ex: 'Das ist Postulat 1 selbst, das Relativitätsprinzip.' },
    { cat: 'p1', t: 'Eine Astronautin im gleichförmig fliegenden Raumschiff kann durch Messungen im Inneren nicht feststellen, ob sie sich bewegt.', ex: 'Relativitätsprinzip: Im Raumschiff gelten dieselben Gesetze wie auf der Erde, also verrät keine Messung innen die Bewegung.' },
    { cat: 'p2', t: 'Licht von einer bewegten Lampe ist genauso schnell wie Licht von einer ruhenden Lampe.', ex: 'Postulat 2: $c$ ist unabhängig von der Bewegung der **Quelle**.' },
    { cat: 'p2', t: 'Auch wenn du einem Lichtstrahl hinterherfliegst, misst du für ihn $c ≈ 3·10^8$ m/s.', ex: 'Postulat 2: $c$ ist unabhängig von der Bewegung des **Beobachters**.' },
    { cat: 'p2', t: 'Ein Beobachter auf der Erde misst für Licht in jeder Richtung denselben Wert $c$.', ex: 'Postulat 2: $c$ ist in jedem Inertialsystem gleich, auch in jeder Richtung. Genau das zeigt das Nullresultat.' },
    { cat: 'p2', t: 'Die klassische Geschwindigkeitsaddition $u\' = u − v$ gilt für Licht nicht.', ex: 'Folgt aus Postulat 2: Wenn $c$ für alle gleich ist, kann man $v$ nicht einfach abziehen oder addieren.' },
    { cat: 'p2', t: 'Das Licht einer Rakete, die mit $0{,}5\\,c$ auf dich zufliegt, misst du mit $c$, nicht mit $1{,}5\\,c$.', ex: 'Postulat 2: Die Geschwindigkeit der Quelle addiert sich nicht zu $c$.' },
    { cat: 'f', t: 'Licht braucht einen ruhenden Äther als Medium.', ex: 'Das war die klassische Vorstellung. Einstein 1905: Es gibt keinen Äther.',
      no: 'Die Aussage stimmt nicht: Licht breitet sich auch im Vakuum aus, und Michelson und Morley fanden keinen Ätherwind. Einstein braucht keinen Äther.' },
    { cat: 'f', t: 'Auf der Erde weht ein Ätherwind von etwa 30 km/s.', ex: 'So erwartete man es klassisch. Gemessen wurde nichts: das Nullresultat von 1887.',
      no: 'Die Aussage stimmt nicht: 30 km/s war nur die Erwartung (Bahngeschwindigkeit der Erde). Gemessen wurde 1887 kein Ätherwind – das Nullresultat.' },
    { cat: 'f', t: 'Licht, das in Bewegungsrichtung der Erde läuft, hat relativ zur Erde die Geschwindigkeit $c − v$ ($v$: Geschwindigkeit der Erde).', ex: 'Klassische Addition im Äther-Bild. Laut Postulat 2 misst man immer $c$.',
      no: 'Die Aussage stimmt nicht: $c − v$ ist die klassische Addition im Äther-Bild. Nach Postulat 2 misst man in jeder Richtung $c$.' },
    { cat: 'f', t: 'Die Lichtgeschwindigkeit hängt von der Bewegung der Lichtquelle ab.', ex: 'Klassisch gedacht, wie bei einem Ball, der aus einem fahrenden Auto geworfen wird. Postulat 2 sagt das Gegenteil.',
      no: 'Die Aussage stimmt nicht: Bei einem Ball aus einem fahrenden Auto wäre es so, bei Licht nicht. Postulat 2: $c$ hängt nicht von der Bewegung der Quelle ab.' },
    { cat: 'f', t: 'Es gibt ein absolutes Ruhesystem, nämlich das des Äthers.', ex: 'Klassische Äther-Idee. Nach Postulat 1 gibt es kein ausgezeichnetes Ruhesystem.',
      no: 'Die Aussage stimmt nicht: Kein Experiment hat ein solches System gefunden. Postulat 1 sagt, dass alle Inertialsysteme gleichwertig sind.' },
    { cat: 'f', t: 'Zeit vergeht für alle Beobachter gleich schnell, egal wie sie sich bewegen.', ex: 'Klassisch selbstverständlich, aber falsch: Aus beiden Postulaten zusammen folgt, dass Zeit nicht absolut ist. Mehr in Welt 2.',
      no: 'Die Aussage stimmt nicht, auch wenn es sich im Alltag so anfühlt: Aus den beiden Postulaten folgt die Zeitdilatation (Welt 2).' }
  ];
  const WRONG = {
    p1: { p2: 'Hier geht es nicht um die Lichtgeschwindigkeit, sondern darum, dass alle Inertialsysteme **gleichwertig** sind.', f: 'Das ist keine Fehlvorstellung, das stimmt wirklich.' },
    p2: { p1: 'Die Aussage stimmt, aber sie handelt konkret von der **Lichtgeschwindigkeit** $c$.', f: 'So seltsam es klingt: Das stimmt wirklich.' },
    f: { p1: 'Die Aussage stimmt nicht.', p2: 'Die Aussage stimmt nicht.' } // Fallback; jede f-Karte hat einen eigenen Text (no)
  };
  const HINT = 'Frag dich zuerst: Stimmt die Aussage? Wenn nein: klassisch, aber falsch. Wenn ja: Geht es um $c$ (Postulat 2) oder um die Gleichwertigkeit aller Inertialsysteme (Postulat 1)?';
  /* Für „Frag Claude“: worum es bei jeder Karte geht (ohne Spielangaben) */
  const SORT_TASK = 'Ordne die Aussage einer von drei Gruppen zu. Postulat 1 (Relativitätsprinzip): Die Naturgesetze sind in allen Inertialsystemen gleich, kein Experiment kann eine „absolute“ Geschwindigkeit messen. Postulat 2 (Konstanz der Lichtgeschwindigkeit): Die Lichtgeschwindigkeit c im Vakuum ist in allen Inertialsystemen gleich, unabhängig von der Bewegung von Quelle und Beobachter. „Klassisch, aber falsch“: eine Aussage der klassischen Physik vor 1905, die nicht stimmt.';
  const BIN_LONG = { p1: 'Postulat 1 (Relativitätsprinzip)', p2: 'Postulat 2 (Konstanz der Lichtgeschwindigkeit)', f: 'klassisch, aber falsch' };

  registerMode('w1', 'sorter', (root, ctx) => {
    const sv = Store.data.parts['w1/sorter'] || {};
    const resume = Array.isArray(sv.deck) && sv.deck.length === CARDS.length && sv.deck.every(k => Number.isInteger(k) && CARDS[k]) && sv.i > 0;
    const deck = resume ? sv.deck.map(k => CARDS[k]) : shuffle(CARDS);
    let mistakes = resume ? (sv.mistakes || 0) : 0, n = resume ? clamp(sv.i, 0, CARDS.length) : 0, ended = false, at = resume ? sv.at : null;
    function persist() {
      if (ended) return;
      Store.data.parts['w1/sorter'] = { deck: deck.map(C => CARDS.indexOf(C)), i: n, mistakes, at: Number.isInteger(at) ? at : 0 };
      Store.save();
    }
    const tally = h('p', { class: 'muted' });
    const summary = h('div');
    function updTally() {
      tally.textContent = mistakes ? `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'}` : 'Noch kein Fehler.';
      const c = { p1: 0, p2: 0, f: 0 };
      deck.slice(0, n).forEach(C => c[C.cat]++);
      let grew = false;
      $$('.bin', root).forEach(b => {
        const bc = b.querySelector('.bc'); if (!bc) return;
        const old = +bc.textContent; bc.textContent = c[b.dataset.bin];
        if (c[b.dataset.bin] > old) { grew = true; bc.classList.remove('pop'); void bc.offsetWidth; bc.classList.add('pop'); } // Zähler poppt
      });
      if (grew) Sound.play('tick');
    }

    function sortCard(i, solvedBefore, next) {
      const C = deck[i];
      const card = qcard({ q: 'Wohin gehört diese Aussage? Karte auf einen Stapel ziehen oder den Stapel antippen.', ctx: {
        task: SORT_TASK + ' Aussage: „' + plain(C.t) + '“', about: 'Aussage: ' + plain(C.t), options: BINS.map(b => BIN_LONG[b.id]), lab: false } });
      const sc = h('div', { class: 'scard', role: 'group', 'aria-label': 'Aussage' }, h('div', { html: rich(C.t) }));
      const binRow = h('div', { class: 'bins' });
      const fb = h('div', { class: 'stack-s' });
      const binEls = {};
      let solved = false;
      BINS.forEach(b => {
        const el = h('button', { class: `bin bin-${b.id}`, type: 'button', 'data-drop': b.id, 'data-bin': b.id },
          h('span', { class: 'bn pixel' }, b.name), h('span', { class: 'bs' }, b.sub), h('span', { class: 'bc' }, '0'));
        el.addEventListener('click', () => choose(b.id));
        binEls[b.id] = el;
        binRow.append(el);
      });
      function lock(bin) {
        solved = true;
        sc.classList.add('sorted', 'fly-' + bin); // Karte fliegt auf ihren Stapel (nur Stufe voll, siehe w1.css)
        binEls[bin].classList.add('chosen');
        Object.values(binEls).forEach(x => { x.disabled = true; x.removeAttribute('data-drop'); });
      }
      function choose(bin) {
        if (solved || ended) return;
        fb.innerHTML = '';
        const B = BINS.find(b => b.id === bin);
        if (bin === C.cat) {
          lock(bin);
          stamp(card, true);
          askTry(card, BIN_LONG[bin], true, { solved: true, feedback: C.ex });
          fb.append(feedback(true, { title: 'Richtig!', body: C.ex }));
          next();
          updTally();
        } else {
          mistakes++;
          persist();
          stamp(card, false);
          sc.classList.remove('wiggle'); void sc.offsetWidth; sc.classList.add('wiggle');
          const msg = (C.no || WRONG[C.cat][bin]) || 'Diese Zuordnung passt nicht.';
          askTry(card, BIN_LONG[bin], false, { feedback: msg + ' Tipp: ' + HINT });
          fb.append(feedback(false, { title: `Nicht „${B.name} ${B.sub}“.`, body: 'Denk nochmal nach, welcher Stapel passt.', reason: msg, hint: HINT }));
          updTally();
        }
      }
      DnD.draggable(sc, { canDrag: () => !solved, onDrop: t => choose(t.dataset.drop) });
      card.add(sc, binRow, fb);
      if (solvedBefore) {
        lock(C.cat);
        askCtx(card, { tries: [{ t: BIN_LONG[C.cat], ok: true }], solved: true, feedback: C.ex }, false);
        fb.append(feedback(true, { title: 'Schon sortiert: ' + BIN_LONG[C.cat], body: C.ex }));
      }
      return card;
    }

    function end() {
      if (ended) return;
      ended = true;
      summary.append(h('div', { class: 'sheet stack-s' },
        h('h3', { class: 'ink' }, 'Alle Karten sortiert!'),
        ...BINS.map(b => h('div', { class: 'stack-s' },
          h('span', { class: 'pixel' }, `${b.name} ${b.sub}`),
          h('ul', { class: 'clog' }, ...deck.filter(C => C.cat === b.id).map(c => h('li', { html: rich(c.t) })))))));
      Progress.clearPart('w1', 'sorter');
      ctx.finish(starsFrom(mistakes, 1, 4), `Sortiert! ${missText(mistakes, 'Ohne einen einzigen Fehler.')} Die beiden Postulate stehen jetzt im Formelheft.`);
      summary.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
    }

    const F = qFlow({
      label: 'Karte', total: deck.length, solved: n, at,
      make: (i, done, next) => sortCard(i, done, next),
      save: s => { n = s.n; at = s.at; persist(); },
      onAll: last => {
        const fin = h('button', { class: 'btn primary', type: 'button' }, 'Fertig: alle sortiert');
        fin.addEventListener('click', () => { fin.disabled = true; end(); });
        last.add(h('div', { class: 'row' }, fin));
      }
    });
    root.append(
      profSays('Sortier die Aussagen: Folgt sie aus **Postulat 1**, aus **Postulat 2**, oder ist sie **klassisch, aber falsch**? Karte auf einen Stapel ziehen oder den Stapel antippen.', { scale: 2 }),
      tally, F.el, summary,
      why('**Postulat 1 (Relativitätsprinzip):** Die Naturgesetze sind in allen Inertialsystemen gleich. Kein Experiment kann eine „absolute“ Geschwindigkeit messen.<br>**Postulat 2 (Konstanz der Lichtgeschwindigkeit):** $c$ im Vakuum ($≈ 3·10^8$ m/s) ist in allen Inertialsystemen gleich, unabhängig von der Bewegung von Quelle und Beobachter.', 'Die Postulate nachlesen'));
    updTally();
    if (!resume) persist();
  });

  /*
   * Wiederholung (Welt 10, „Stimmt's?“): jede Karte als Aussage, Texte wörtlich aus den Karten.
   * Postulat 1 und 2 stimmen (Begründung: ex), „klassisch, aber falsch“ stimmt nicht (Begründung: die Korrektur no).
   */
  const STATEMENTS = CARDS.map(C => ({ m: 'sorter', t: C.t, ok: C.cat !== 'f', why: C.cat === 'f' ? C.no : C.ex }));
  (globalThis.W1Q = globalThis.W1Q || {}).sorter = { CARDS, STATEMENTS }; // für die Tests
  if (typeof registerReview === 'function') registerReview('w1', { statements: STATEMENTS });
})();
