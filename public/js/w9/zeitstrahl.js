'use strict';
/* =====================================================================
   Welt 9 · Zeitstrahl-Sortierer (wer, wann, was)
   Runde 1: Ereignisse zeitlich ordnen (danach Zeitstrahl mit Erklärungen)
   Runde 2: Entdeckungen den Personen zuordnen (ziehen oder antippen)
   Runde 3: Argumente sortieren: Erde in der Mitte, Sonne in der Mitte, beide
   ===================================================================== */
(() => {
  const EVENTS = [
    { who: 'Aristoteles', what: 'Runder Erdschatten bei Mondfinsternissen: Die Erde ist eine Kugel.', when: 'um 350 v. Chr.', ex: 'In „Über den Himmel“ begründet Aristoteles die Kugelgestalt. Die Erde setzt er in die Mitte des Kosmos.' },
    { who: 'Aristarch von Samos', what: 'Die Sonne steht in der Mitte, die Erde läuft um sie.', when: 'um 280 v. Chr.', ex: 'Wir kennen sein Modell aus dem „Sandrechner“ des Archimedes. Gegen die fehlende Fixsternparallaxe sagt er: Die Sterne sind sehr weit weg.' },
    { who: 'Eratosthenes', what: 'Erdumfang aus Schattenwinkel und Entfernung.', when: 'um 240 v. Chr.', ex: '7,2° und 5000 Stadien ergeben 250 000 Stadien, je nach Stadionlänge rund 40 000 km.' },
    { who: 'Ptolemäus', what: 'Almagest: Erde in der Mitte, Epizyklen für die Planetenschleifen.', when: 'um 150 n. Chr.', ex: 'Sein geozentrisches Modell bleibt rund 1400 Jahre lang das Standardmodell der Astronomie.' },
    { who: 'Kopernikus', what: '„De revolutionibus“: Sonne in der Mitte, noch mit Kreisbahnen.', when: '1543', ex: 'Das Buch erscheint in seinem Todesjahr. Die Schleifen erklärt er durch das Überholen, die Bahnen bleiben Kreise.' },
    { who: 'Tycho Brahe', what: 'Genaueste Messungen ohne Fernrohr, auf Hven und in Prag.', when: '1576–1601', ex: 'Seine Daten sind auf etwa 2 Bogenminuten genau. 1600 holt er Kepler nach Prag.' },
    { who: 'Kepler', what: 'Ellipsenbahnen und Flächensatz („Astronomia nova“).', when: '1609', ex: 'Gefunden aus Tychos Marsdaten: 1. und 2. Kepler’sches Gesetz.' },
    { who: 'Galilei', what: 'Fernrohr: Jupitermonde und Venusphasen.', when: '1610', ex: 'Die Jupitermonde zeigt er im „Sidereus Nuncius“ (März 1610), die Venusphasen beobachtet er Ende 1610.' },
    { who: 'Kepler', what: '3. Gesetz: $T^2/a^3$ ist für alle Planeten gleich (Linz).', when: '1619', ex: 'Entdeckt am 15. Mai 1618 in Linz, gedruckt 1619 in „Harmonices mundi“.' }
  ];
  const FREE = [[1, 2], [6, 7]]; // gleiche Epoche (überlappende Lebenszeit bzw. 1609/1610): beide Reihenfolgen gelten

  const PEOPLE = [
    { id: 'ari', name: 'Aristoteles', when: 'um 350 v. Chr.', ex: EVENTS[0].ex },
    { id: 'arc', name: 'Aristarch', when: 'um 280 v. Chr.', ex: EVENTS[1].ex },
    { id: 'era', name: 'Eratosthenes', when: 'um 240 v. Chr.', ex: EVENTS[2].ex },
    { id: 'pto', name: 'Ptolemäus', when: 'um 150 n. Chr.', ex: EVENTS[3].ex },
    { id: 'kop', name: 'Kopernikus', when: '1543', ex: EVENTS[4].ex },
    { id: 'tyc', name: 'Tycho Brahe', when: '1576–1601', ex: EVENTS[5].ex },
    { id: 'gal', name: 'Galilei', when: '1610', ex: EVENTS[7].ex },
    { id: 'kep', name: 'Kepler', when: '1609 / 1619', ex: 'Aus Tychos Marsdaten: Ellipsen und Flächensatz (1609, „Astronomia nova“), das 3. Gesetz 1619 in Linz („Harmonices mundi“).' }
  ];
  const CHIPS = [
    { id: 'A', who: 'ari', t: 'Runder Erdschatten: Die Erde ist eine Kugel', hint: 'Das ist die älteste Begründung, aus dem 4. Jahrhundert v. Chr.' },
    { id: 'B', who: 'arc', t: 'Sonne in der Mitte, schon in der Antike', hint: 'Gesucht ist der Grieche, der die Sonne schon um 280 v. Chr. in die Mitte setzte.' },
    { id: 'C', who: 'era', t: 'Erdumfang aus Schattenwinkel und Entfernung', hint: 'Wer leitete die Bibliothek von Alexandria und verglich Schatten in Syene und Alexandria?' },
    { id: 'D', who: 'pto', t: 'Epizyklen erklären die Planetenschleifen', hint: 'Wer schrieb um 150 n. Chr. den Almagest mit der Erde in der Mitte?' },
    { id: 'E', who: 'kop', t: 'Sonne in der Mitte, aber noch Kreisbahnen', hint: 'Wer veröffentlichte 1543 „De revolutionibus“?' },
    { id: 'F', who: 'tyc', t: 'Genaueste Messdaten ohne Fernrohr', hint: 'Wer baute die Sternwarte Uraniborg auf der Insel Hven?' },
    { id: 'G', who: 'gal', t: 'Jupitermonde und Venusphasen im Fernrohr', hint: 'Wer richtete 1609/1610 als einer der Ersten ein Fernrohr an den Himmel?' },
    { id: 'H', who: 'kep', t: 'Ellipsen, Flächensatz und $T^2/a^3$', hint: 'Wer rechnete jahrelang mit Tychos Marsdaten?' }
  ];
  const TRAPS = {
    'H>kop': 'Das ist die Falle: Kopernikus hatte noch **Kreise** (mit kleinen Hilfskreisen). Die Ellipsen fand erst Kepler 1609, aus Tychos Daten.',
    'H>tyc': 'Tycho lieferte die Messdaten, gerechnet hat sein Mitarbeiter in Prag.',
    'H>gal': 'Galilei beobachtete mit dem Fernrohr. Die Bahngesetze fand ein anderer, mit Tychos Daten.',
    'E>arc': 'Aristarch setzte die Sonne zwar auch in die Mitte, aber schon um 280 v. Chr. Gesucht ist das Buch von 1543.',
    'B>kop': 'Kopernikus setzte die Sonne erst 1543 in die Mitte. „Schon in der Antike“ war es ein Grieche.',
    'D>ari': 'Aristoteles setzte die Erde zwar in die Mitte, aber mit ineinander liegenden Kugelschalen. Die Epizyklen-Rechnung steht im Almagest.',
    'A>era': 'Eratosthenes setzte die Kugelgestalt voraus und hat sie vermessen. Die Begründung mit dem Erdschatten ist rund 100 Jahre älter.',
    'G>kep': 'Kepler arbeitete mit Tychos Daten, nicht mit eigenen Fernrohr-Beobachtungen am Jupiter.',
    'F>gal': 'Galilei benutzte das Fernrohr. Gesucht sind Messungen ohne Fernrohr, vor 1601.'
  };

  const BINS = [
    { id: 'geo', name: 'Spricht für Ptolemäus', sub: '(Erde in der Mitte, damals)' },
    { id: 'helio', name: 'Spricht für Kopernikus', sub: '(Sonne in der Mitte)' },
    { id: 'both', name: 'Erklären beide gleich gut', sub: '(Ptolemäus und Kopernikus)' }
  ];
  const ARGS = [
    { cat: 'geo', t: 'Man spürt nichts davon, dass sich die Erde bewegt.', ex: 'Damals ein starkes Argument für die ruhende Erde. Heute wissen wir: Eine fast gleichförmige Bewegung spürt man nicht, das ist das Relativitätsprinzip (Welt 1).',
      no: { helio: 'Dass man nichts spürt, wurde gerade **gegen** eine bewegte Erde verwendet.', both: 'Für die Sonne in der Mitte spricht es nicht. Damals galt es als Beleg, dass die Erde ruht.' } },
    { cat: 'geo', t: 'Man sieht keine Fixsternparallaxe (gemessen erst 1838).', ex: 'Das wichtigste Gegenargument gegen die bewegte Erde. Die Antwort (schon von Aristarch): Die Sterne sind sehr weit weg. Er hatte recht.',
      no: { helio: 'Eine fehlende Parallaxe wurde gegen die bewegte Erde verwendet. Erst ihre Messung 1838 sprach für die Sonne in der Mitte.', both: 'Mit ruhender Erde erwartet man keine Parallaxe – das passte damals nur zur Erde in der Mitte.' } },
    { cat: 'both', t: 'Mars fährt etwa alle 26 Monate eine Schleife.', ex: 'Ptolemäus erklärt sie mit Epizyklen, Kopernikus mit dem Überholen. Beide Modelle liefern dieselbe Richtung zum Mars.',
      no: { geo: 'Auch das heliozentrische Bild erklärt die Schleife: Die Erde überholt Mars.', helio: 'Auch das geozentrische Bild erklärt die Schleife: mit Epizyklen.' } },
    { cat: 'helio', t: 'Venus zeigt alle Phasen, fast voll ist sie klein (Galilei 1610).', ex: 'Venus läuft um die Sonne. Das widerlegt die Anordnung von Ptolemäus, bei dem Venus immer zwischen Erde und Sonne bleibt (Tychos Mischmodell erklärt die Phasen allerdings auch).',
      no: { geo: 'Bei Ptolemäus bleibt Venus immer zwischen Erde und Sonne und wäre nie fast voll.', both: 'Tychos Mischmodell erklärt die Phasen zwar auch – verglichen werden hier aber Ptolemäus und Kopernikus. Ptolemäus kann eine fast volle Venus nicht erklären, also spricht die Beobachtung gegen sein Modell und für die Sonne in der Mitte.' } },
    { cat: 'helio', t: 'Jupiter hat Monde, die um ihn kreisen (Galilei 1610).', ex: 'Nicht alles kreist um die Erde, und ein bewegter Planet verliert seine Monde nicht. Das nahm den Gegnern der bewegten Erde ein Argument.',
      no: { geo: 'Gerade die Jupitermonde zeigen: Nicht alles kreist um die Erde.', both: 'Tychos Mischmodell verträgt die Jupitermonde zwar auch – verglichen werden hier aber Ptolemäus und Kopernikus. Bei Ptolemäus kreist alles um die Erde, und die Monde um Jupiter zeigen, dass das nicht stimmt.' } },
    { cat: 'helio', t: 'Keplers Ellipsen sagen Planetenorte viel genauer voraus.', ex: 'Mit der Sonne in einem Brennpunkt passen Tychos Daten auf wenige Bogenminuten. Keplers Tafeln (1627) sagten zum Beispiel den Merkurdurchgang 1631 richtig voraus.',
      no: { geo: 'Keplers Ellipsen haben die Sonne in einem Brennpunkt. Ein so genaues Modell mit ruhender Erde gab es nicht.', both: 'Die Ellipsen mit der Sonne im Brennpunkt sind ein heliozentrisches Modell.' } },
    { cat: 'both', t: 'Die Sonne geht jeden Tag im Osten auf und im Westen unter.', ex: 'Ob die Sonne um die Erde läuft oder sich die Erde um ihre Achse dreht: Beides erklärt den Tageslauf.',
      no: { geo: 'Auch eine Erde, die sich dreht, erklärt Auf- und Untergang.', helio: 'Auch eine ruhende Erde mit kreisender Sonne erklärt den Tageslauf.' } }
  ];

  (globalThis.W9Q = globalThis.W9Q || {}).zeitstrahl = { EVENTS, FREE, PEOPLE, CHIPS, TRAPS, BINS, ARGS };

  registerMode('w9', 'zeitstrahl', (root, ctx) => {
    root.classList.add('w9-root');
    const P0 = Store.data.parts['w9/zeitstrahl'] || {};
    const has = Number.isInteger(P0.n);
    const okDeck = d => Array.isArray(d) && d.length === ARGS.length && ARGS.every((_, i) => d.includes(i));
    const S = {
      placed: has && Array.isArray(P0.placed) ? P0.placed.filter(id => CHIPS.some(c => c.id === id)) : [],
      deck: has && okDeck(P0.deck) ? P0.deck.slice() : shuffle(ARGS.map((_, i) => i)),
      ai: has && Number.isInteger(P0.ai) ? clamp(P0.ai, 0, ARGS.length) : 0
    };
    let F = null, memo = null;

    /* ---------- Runde 1: Wann? ---------- */
    function timelineEl() {
      return h('ol', { class: 'w9-timeline' }, ...EVENTS.map(e => h('li', {}, h('span', { class: 'w9-when' }, e.when), h('div', { html: rich(`**${e.who}:** ${e.what}`) }), h('div', { class: 'muted', html: rich(e.ex) }))));
    }
    function round1(done, onDone) {
      const steps = EVENTS.map((e, i) => ({ t: `**${e.who}:** ${e.what}`, need: i === 0 ? 'Das ist das älteste Ereignis.' : `Das war ${e.when.startsWith('um') ? e.when : e.when.includes('–') ? 'zwischen ' + e.when.replace('–', ' und ') : 'im Jahr ' + e.when}, davor kommt noch etwas.` }));
      const tl = h('div', { class: 'stack-s', hidden: !done }, h('h3', { class: 'ink' }, 'Der Zeitstrahl'), timelineEl());
      const card = orderq({ q: 'Bring die Ereignisse in die zeitliche Reihenfolge: das älteste zuerst. (Waren zwei fast gleichzeitig, zählen beide Reihenfolgen.)', label: 'Runde 1: Wann?', steps, free: FREE,
        task: 'Ereignisse aus der Geschichte der Astronomie zeitlich ordnen, das älteste zuerst. Waren zwei fast gleichzeitig, zählen beide Reihenfolgen.',
        okTitle: 'Richtig geordnet!', okText: 'Der Zeitstrahl steht. Darunter findest du zu jedem Ereignis Jahr und Erklärung.',
        intro: 'So geht’s: am Griff ⋮⋮ ziehen, oder ein Ereignis antippen und dann die Stelle, an die es soll.',
        listLabel: 'Ereignisse',
        hintFirst: 'Welches Ereignis liegt am weitesten zurück? Beginne bei den Gelehrten im alten Griechenland, lange vor Christi Geburt.',
        hintLater: 'Welches der übrigen Ereignisse kommt zeitlich als nächstes nach den grün markierten?',
        done, onSolved: () => { tl.hidden = false; onDone(); } });
      card.add(tl);
      return card;
    }

    /* ---------- Runde 2: Wer – was? (Ziehen und Ablegen: Fehlversuche zählt die Runde selbst) ---------- */
    function round2(done, onDone) {
      const card = qcard({ q: 'Wer hat was entdeckt oder vertreten? Zieh jede Karte auf die richtige Person, oder tipp zuerst die Karte und dann die Person an.', label: 'Runde 2: Wer – was?',
        ctx: { task: 'Entdeckungen und Ideen aus der Geschichte der Astronomie den Personen zuordnen. Personen: ' + PEOPLE.map(p => `${p.name} (${p.when})`).join(', ') + '. Entdeckungen und Ideen: ' + CHIPS.map(c => plain(c.t)).join(' | ') } });
      card.ownMiss = true;
      const bank = h('div', { class: 'w9-chips', 'aria-label': 'Karten' });
      const rows = h('div', { class: 'w9-rows' });
      const fb = h('div', { class: 'stack-s' });
      let sel = null;
      const placed = new Set(done ? CHIPS.map(c => c.id) : S.placed);
      const rowEls = {};
      PEOPLE.forEach(p => {
        const slot = h('div', { class: 'w9-slot' }, 'hierher ziehen');
        const row = h('div', { class: 'w9-row', 'data-drop': p.id, role: 'button', tabindex: '0', 'aria-label': `Karte zu ${p.name} legen` }, h('div', { class: 'who' }, p.name, h('small', {}, p.when)), slot);
        row.addEventListener('click', () => { if (sel) { Sound.play('snap'); place(sel, p.id); } });
        row.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && sel) { e.preventDefault(); place(sel, p.id); } });
        rowEls[p.id] = { row, slot };
        rows.append(row);
      });
      function chipEl(c) {
        const el = h('button', { class: 'w9-chip', type: 'button', 'data-c': c.id, html: rich(c.t) });
        DnD.draggable(el, { onDrop: t => place(c.id, t.dataset.drop), onTap: () => pick(c.id) });
        el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(c.id); } });
        return el;
      }
      function pick(id) { sel = sel === id ? null : id; $$('.w9-chip', bank).forEach(x => x.classList.toggle('sel', x.dataset.c === sel)); Sound.play('tap'); }
      function render() {
        bank.innerHTML = '';
        CHIPS.filter(c => !placed.has(c.id)).forEach(c => bank.append(chipEl(c)));
        for (const p of PEOPLE) {
          const c = CHIPS.find(x => x.who === p.id);
          const { row, slot } = rowEls[p.id];
          if (placed.has(c.id)) { row.classList.add('ok'); slot.innerHTML = rich(c.t); row.removeAttribute('tabindex'); row.removeAttribute('role'); }
        }
        if (!bank.childElementCount) bank.append(h('span', { class: 'muted' }, 'Alle Karten liegen richtig.'));
      }
      function place(cid, pid) {
        if (!cid || !pid || placed.has(cid) || card._ask.solved) return;
        const c = CHIPS.find(x => x.id === cid), p = PEOPLE.find(x => x.id === pid);
        if (!c || !p) return;
        sel = null; fb.innerHTML = '';
        $$('.w9-row', rows).forEach(r => r.classList.remove('bad'));
        if (c.who === pid) {
          placed.add(cid); S.placed = [...placed];
          const all = placed.size === CHIPS.length;
          askTry(card, `${plain(c.t)} → ${p.name}`, true, { feedback: `Richtig: ${plain(c.t)} gehört zu ${p.name}.`, solved: all });
          if (!all) Juice.answer(true, card);
          render();
          Fx.pulse(rowEls[pid].row, 'fx-snap', 240);
          fb.append(feedback(true, { title: `Richtig: ${p.name}`, body: p.ex }));
          if (all) { stamp(card, true); onDone(); } else if (F) F.persist();
          return;
        }
        const msg = TRAPS[`${cid}>${pid}`] || `${p.name} ist für etwas anderes bekannt.`;
        askTry(card, `${plain(c.t)} → ${p.name}`, false, { feedback: plain(msg) + ' Tipp: ' + plain(c.hint) });
        rowEls[pid].row.classList.add('bad');
        fb.append(feedback(false, { title: `Nicht ${p.name}.`, reason: msg, hint: c.hint }));
        stamp(card, false);
        render();
        if (F) F.miss(1);
      }
      card.add(rows, h('p', { class: 'pixel muted' }, 'Karten:'), bank, fb);
      card.classList.add('w9-match');
      render();
      if (done) {
        askCtx(card, { tries: CHIPS.map(c => ({ t: `${plain(c.t)} → ${PEOPLE.find(p => p.id === c.who).name}`, ok: true })), solved: true, feedback: 'Alle Entdeckungen sind richtig zugeordnet.' }, false);
        fb.append(feedback(true, { title: 'Schon gelöst.', body: 'Alle Karten liegen bei der richtigen Person.' }));
      }
      return card;
    }

    /* ---------- Runde 3: Wofür spricht es? (eigener Fehlerzähler, auch beim Ziehen) ---------- */
    const argTask = A => `Wofür spricht diese Beobachtung oder dieses Argument: für Ptolemäus (Erde in der Mitte, so sah man es damals), für Kopernikus (Sonne in der Mitte), oder erklären es beide Weltbilder gleich gut? Verglichen werden Ptolemäus und Kopernikus, nicht Tychos Mischmodell. Argument: „${plain(A.t)}“`;
    function round3(done, onDone) {
      const card = qcard({ q: 'Welches Weltbild stützt die Beobachtung oder das Argument? Zieh die Karte auf einen Stapel oder tipp den Stapel an.', label: 'Runde 3: Wofür spricht es?',
        ctx: { task: 'Beobachtungen und Argumente den Weltbildern zuordnen: für Ptolemäus (Erde in der Mitte, so sah man es damals), für Kopernikus (Sonne in der Mitte), oder erklären es beide gleich gut? Verglichen werden Ptolemäus und Kopernikus, nicht Tychos Mischmodell.' } });
      card.ownMiss = true;
      const slot = h('div', { class: 'card-slot' });
      const binRow = h('div', { class: 'w9-bins' });
      const fb = h('div', { class: 'stack-s' });
      const pos = h('p', { class: 'pixel muted' });
      let busy = false;
      const binEls = {};
      BINS.forEach(b => {
        const el = h('button', { class: 'w9-bin', type: 'button', 'data-drop': b.id }, h('b', {}, b.name), h('span', {}, b.sub), h('span', { class: 'bc' }, '0'));
        el.addEventListener('click', () => choose(b.id));
        binEls[b.id] = el; binRow.append(el);
      });
      const ai = () => (done ? ARGS.length : S.ai);
      const counts = () => { const c = { geo: 0, helio: 0, both: 0 }; S.deck.slice(0, ai()).forEach(i => c[ARGS[i].cat]++); for (const b of BINS) binEls[b.id].querySelector('.bc').textContent = c[b.id]; };
      function show() {
        slot.innerHTML = ''; counts();
        const k = ai();
        if (k >= ARGS.length) {
          pos.textContent = 'Alle Karten sortiert.';
          BINS.forEach(b => { binEls[b.id].disabled = true; });
          slot.append(h('ul', { class: 'clog' }, ...S.deck.map(i => h('li', { html: rich(`**${ARGS[i].t}** – ${BINS.find(b => b.id === ARGS[i].cat).name}`) }))));
          return;
        }
        const A = ARGS[S.deck[k]];
        pos.textContent = `Karte ${k + 1} von ${ARGS.length}`;
        askCtx(card, { task: argTask(A), tries: [], feedback: '' }, false);
        const el = h('div', { class: 'w9-card', role: 'group', 'aria-label': 'Argument', html: rich(A.t) });
        DnD.draggable(el, { onDrop: t => choose(t.dataset.drop) });
        slot.append(el);
      }
      function choose(bin) {
        if (busy || done || S.ai >= ARGS.length) return;
        const A = ARGS[S.deck[S.ai]], B = BINS.find(b => b.id === bin);
        if (!B) return;
        fb.innerHTML = '';
        if (A.cat === bin) {
          busy = true;
          S.ai++;
          const last = S.ai >= ARGS.length;
          askTry(card, `${plain(A.t)} → ${B.name}`, true, { feedback: plain(A.ex), solved: last });
          Juice.answer(true, card);
          fb.append(feedback(true, { title: 'Richtig!', body: A.ex }));
          counts(); slot.innerHTML = '';
          slot.append(h('div', { class: 'w9-card', html: rich(`${A.t}<br><small class="muted">→ ${B.name}</small>`) }));
          if (last) { busy = false; stamp(card, true); show(); onDone(); return; }
          if (F) F.persist();
          const nx = h('button', { class: 'btn primary', type: 'button' }, 'Nächste Karte');
          nx.addEventListener('click', () => { busy = false; fb.innerHTML = ''; show(); Sound.play('click'); });
          fb.append(h('div', { class: 'row' }, nx));
          return;
        }
        const msg = A.no[bin] || 'Diese Zuordnung passt nicht.';
        askTry(card, `${plain(A.t)} → ${B.name}`, false, { feedback: plain(msg) });
        fb.append(feedback(false, { title: `Nicht „${B.name}“.`, reason: msg, hint: 'Frag dich: Hätte das ein Anhänger von Ptolemäus damals als Argument benutzt? Oder erklären es beide Modelle?' }));
        stamp(card, false);
        if (F) F.miss(1);
      }
      card.add(pos, slot, binRow, fb);
      show();
      if (done) {
        askCtx(card, { task: 'Beobachtungen und Argumente den Weltbildern zuordnen: für Ptolemäus (Erde in der Mitte, so sah man es damals), für Kopernikus (Sonne in der Mitte), oder erklären es beide gleich gut? Verglichen werden Ptolemäus und Kopernikus, nicht Tychos Mischmodell.',
          tries: S.deck.map(i => ({ t: `${plain(ARGS[i].t)} → ${BINS.find(b => b.id === ARGS[i].cat).name}`, ok: true })), solved: true, feedback: 'Alle Argumente sind richtig sortiert.' }, false);
        fb.append(feedback(true, { title: 'Schon gelöst.', body: 'Alle Argumente liegen auf dem richtigen Stapel.' }));
      }
      return card;
    }

    const ROUNDS = [round1, round2, round3];
    F = W9Draw.flow({
      ctx, mode: 'zeitstrahl', total: ROUNDS.length, label: 'Runde', stars: [2, 5],
      make: (j, done, next) => ROUNDS[j](done, () => { next(); if (memo) memo.hidden = F.n < ROUNDS.length; }),
      extra: () => ({ placed: S.placed.slice(), deck: S.deck.slice(), ai: S.ai }),
      msg: m => `Zeitstrahl sortiert! ${W9Draw.missText(m)} Wer, wann, was: Das sitzt jetzt.`
    });
    // Die Merkhilfe verrät die Reihenfolge: erst nach der letzten Runde
    memo = why('**Merkhilfe:** Antike (Aristoteles, Aristarch, Eratosthenes) → Ptolemäus (um 150) → lange nichts Neues am Weltbild → Kopernikus (1543) → Tycho (Daten) → Kepler (1609, 1619) und Galilei (1610) → Newton (1687, Bonus) → Parallaxe (1838, Bonus).<br>**Kepler und Österreich:** Graz (1594–1600), Prag (1600–1612), Linz (1612–1626).', 'Merkhilfe');
    memo.hidden = F.n < ROUNDS.length;
    root.append(
      W9Draw.say(W9Draw.TYC, 'Ordnung muss sein, auch in der Geschichte! Drei Runden: **wann**, **wer – was** und **wofür spricht es**. Ziehen geht mit Finger und Maus, Antippen geht immer.'),
      F.tally, F.el, memo);
    ctx.setHelp({ task: 'Geschichte der Weltbilder: Ereignisse zeitlich ordnen, Entdeckungen den Personen zuordnen und Argumente für die Weltbilder sortieren.' });
  });
})();
