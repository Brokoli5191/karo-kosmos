'use strict';
/* =====================================================================
   Welt 1 · Modus 5: Postulate-Sortierer
   Karte auf einen Stapel ziehen oder Stapel antippen.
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
    { cat: 'p2', t: 'Die klassische Addition $u\' = u − v$ gilt für Licht nicht.', ex: 'Folgt aus Postulat 2: Wenn $c$ für alle gleich ist, kann man $v$ nicht einfach abziehen oder addieren.' },
    { cat: 'p2', t: 'Licht einer Rakete, die mit $0{,}5\\,c$ auf dich zufliegt, kommt mit $c$ bei dir an, nicht mit $1{,}5\\,c$.', ex: 'Postulat 2: Die Geschwindigkeit der Quelle addiert sich nicht zu $c$.' },
    { cat: 'f', t: 'Licht braucht einen ruhenden Äther als Medium.', ex: 'Das war die klassische Vorstellung. Einstein 1905: Es gibt keinen Äther.',
      no: 'Die Aussage stimmt nicht: Licht breitet sich auch im Vakuum aus, und Michelson und Morley fanden keinen Ätherwind. Einstein braucht keinen Äther.' },
    { cat: 'f', t: 'Auf der Erde weht ein Ätherwind von etwa 30 km/s.', ex: 'So erwartete man es klassisch. Gemessen wurde nichts: das Nullresultat von 1887.',
      no: 'Die Aussage stimmt nicht: 30 km/s war nur die Erwartung (Bahngeschwindigkeit der Erde). Gemessen wurde 1887 kein Ätherwind – das Nullresultat.' },
    { cat: 'f', t: 'Licht in Bewegungsrichtung der Erde hat relativ zur Erde die Geschwindigkeit $c − v$.', ex: 'Klassische Addition im Äther-Bild. Laut Postulat 2 misst man immer $c$.',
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

  registerMode('w1', 'sorter', (root, ctx) => {
    const sv = Store.data.parts['w1/sorter'] || {};
    const resume = !ctx.done() && Array.isArray(sv.deck) && sv.deck.length === CARDS.length && sv.i > 0 && sv.i <= CARDS.length; // i = Länge: alle sortiert, showCard() ruft end()
    const deck = resume ? sv.deck.map(k => CARDS[k]) : shuffle(CARDS);
    let i = resume ? sv.i : 0, mistakes = resume ? (sv.mistakes || 0) : 0, busy = false;
    const sorted = { p1: [], p2: [], f: [] };
    if (resume) deck.slice(0, i).forEach(C => sorted[C.cat].push(C));
    const persistAt = n => { Store.data.parts['w1/sorter'] = { deck: deck.map(C => CARDS.indexOf(C)), i: n, mistakes }; Store.save(); };
    const top = h('div', { class: 'row sorter-top' });
    const cardSlot = h('div', { class: 'card-slot' });
    const fb = h('div', { class: 'stack-s' });
    const binRow = h('div', { class: 'bins' });
    root.append(
      profSays('Sortier die Aussagen: Folgt sie aus **Postulat 1**, aus **Postulat 2**, oder ist sie **klassisch, aber falsch**? Karte auf einen Stapel ziehen oder den Stapel antippen.', { scale: 2 }),
      top, cardSlot, binRow, fb,
      why('**Postulat 1 (Relativitätsprinzip):** Die Naturgesetze sind in allen Inertialsystemen gleich. Kein Experiment kann eine „absolute“ Geschwindigkeit messen.<br>**Postulat 2 (Konstanz der Lichtgeschwindigkeit):** $c$ im Vakuum ($≈ 3·10^8$ m/s) ist in allen Inertialsystemen gleich, unabhängig von der Bewegung von Quelle und Beobachter.', 'Die Postulate nachlesen'));
    const binEls = {};
    BINS.forEach(b => {
      const el = h('button', { class: `bin bin-${b.id}`, type: 'button', 'data-drop': b.id },
        h('span', { class: 'bn pixel' }, b.name), h('span', { class: 'bs' }, b.sub), h('span', { class: 'bc' }, '0'));
      el.addEventListener('click', () => choose(b.id));
      binEls[b.id] = el;
      binRow.append(el);
    });

    function showCard() {
      cardSlot.innerHTML = '';
      top.innerHTML = '';
      top.append(h('span', { class: 'pixel ink' }, `Karte ${Math.min(i + 1, deck.length)} / ${deck.length}`), h('span', { class: 'muted' }, mistakes ? `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'}` : 'noch kein Fehler'));
      if (i >= deck.length) return end();
      const C = deck[i];
      ctx.setHelp({ task: 'Aussage zuordnen (Postulat 1, Postulat 2 oder klassisch, aber falsch): ' + plain(C.t), answer: '', feedback: '' });
      const card = h('div', { class: 'scard', role: 'group', 'aria-label': 'Aussage' }, h('div', { html: rich(C.t) }), h('span', { class: 'drag-tip muted' }, 'ziehen oder unten antippen'));
      DnD.draggable(card, { onDrop: t => choose(t.dataset.drop) });
      cardSlot.append(card);
    }
    function choose(bin) {
      if (busy || i >= deck.length) return;
      const C = deck[i];
      const card = $('.scard', cardSlot);
      fb.innerHTML = '';
      if (bin === C.cat) {
        busy = true;
        sorted[bin].push(C);
        persistAt(i + 1);
        binEls[bin].querySelector('.bc').textContent = sorted[bin].length;
        stamp(cardSlot, true); Sound.play('ok');
        card.classList.add('fly-' + bin);
        fb.append(feedback(true, { title: 'Richtig!', body: C.ex }));
        const next = h('button', { class: 'btn primary' }, i + 1 < deck.length ? 'Nächste Karte' : 'Fertig');
        next.addEventListener('click', () => { busy = false; i++; fb.innerHTML = ''; showCard(); });
        fb.append(next);
        next.focus({ preventScroll: true });
      } else {
        mistakes++;
        stamp(cardSlot, false); Sound.play('no');
        card.classList.remove('wiggle'); void card.offsetWidth; card.classList.add('wiggle');
        const binName = BINS.find(b => b.id === bin);
        persistAt(i);
        ctx.setHelp({ answer: `${binName.name} ${binName.sub}`, feedback: 'Falsch. ' + plain((C.no || WRONG[C.cat][bin]) || '') + ' Tipp: ' + plain(HINT) });
        fb.append(feedback(false, {
          title: `Nicht „${binName.name} ${binName.sub}“.`,
          body: 'Denk nochmal nach, welcher Stapel passt.', reason: (C.no || WRONG[C.cat][bin]) || 'Diese Zuordnung passt nicht.',
          hint: HINT
        }));
        top.lastChild.textContent = `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'}`;
      }
    }
    function end() {
      cardSlot.append(h('div', { class: 'sheet stack-s' },
        h('h3', { class: 'ink' }, 'Alle Karten sortiert!'),
        ...BINS.map(b => h('div', { class: 'stack-s' },
          h('span', { class: 'pixel' }, `${b.name} ${b.sub}`),
          h('ul', { class: 'clog' }, ...sorted[b.id].map(c => h('li', { html: rich(c.t) })))))));
      Progress.clearPart('w1', 'sorter');
      ctx.finish(starsFrom(mistakes, 1, 4), `Sortiert! ${mistakes ? mistakes + ' Fehlversuch(e).' : 'Ohne einen einzigen Fehler.'} Die beiden Postulate stehen jetzt im Formelheft.`);
    }
    BINS.forEach(b => { binEls[b.id].querySelector('.bc').textContent = sorted[b.id].length; });
    showCard();
  });
})();
