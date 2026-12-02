'use strict';
/* =====================================================================
   Welt 9 · Modus 6: Zeitstrahl-Sortierer (wer, wann, was)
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
    { id: 'geo', name: 'Für die Erde in der Mitte', sub: '(damals)' },
    { id: 'helio', name: 'Für die Sonne in der Mitte', sub: '' },
    { id: 'both', name: 'Passt zu beiden', sub: 'Weltbildern' }
  ];
  const ARGS = [
    { cat: 'geo', t: 'Man spürt nichts davon, dass sich die Erde bewegt.', ex: 'Damals ein starkes Argument für die ruhende Erde. Heute wissen wir: Eine fast gleichförmige Bewegung spürt man nicht – das Relativitätsprinzip aus Welt 1.',
      no: { helio: 'Dass man nichts spürt, wurde gerade **gegen** eine bewegte Erde verwendet.', both: 'Für die Sonne in der Mitte spricht es nicht. Damals galt es als Beleg, dass die Erde ruht.' } },
    { cat: 'geo', t: 'Man sieht keine Fixsternparallaxe (gemessen erst 1838).', ex: 'Das wichtigste Gegenargument gegen die bewegte Erde. Die Antwort (schon von Aristarch): Die Sterne sind sehr weit weg. Er hatte recht.',
      no: { helio: 'Eine fehlende Parallaxe wurde gegen die bewegte Erde verwendet. Erst ihre Messung 1838 sprach für die Sonne in der Mitte.', both: 'Mit ruhender Erde erwartet man keine Parallaxe – das passte damals nur zur Erde in der Mitte.' } },
    { cat: 'both', t: 'Mars fährt etwa alle 26 Monate eine Schleife.', ex: 'Ptolemäus erklärt sie mit Epizyklen, Kopernikus mit dem Überholen. Beide Modelle liefern dieselbe Richtung zum Mars.',
      no: { geo: 'Auch das heliozentrische Bild erklärt die Schleife: Die Erde überholt Mars.', helio: 'Auch das geozentrische Bild erklärt die Schleife: mit Epizyklen.' } },
    { cat: 'helio', t: 'Venus zeigt alle Phasen, fast voll ist sie klein (Galilei 1610).', ex: 'Venus läuft um die Sonne. Das widerlegt die Anordnung von Ptolemäus, bei dem Venus immer zwischen Erde und Sonne bleibt (Tychos Mischmodell erklärt die Phasen allerdings auch).',
      no: { geo: 'Bei Ptolemäus bleibt Venus immer zwischen Erde und Sonne und wäre nie fast voll.', both: 'Das geozentrische Modell von Ptolemäus kann eine fast volle Venus nicht erklären.' } },
    { cat: 'helio', t: 'Jupiter hat Monde, die um ihn kreisen (Galilei 1610).', ex: 'Nicht alles kreist um die Erde, und ein bewegter Planet verliert seine Monde nicht. Das nahm den Gegnern der bewegten Erde ein Argument.',
      no: { geo: 'Gerade die Jupitermonde zeigen: Nicht alles kreist um die Erde.', both: 'Die Jupitermonde passen schlecht zum Bild, in dem alles um die Erde kreist.' } },
    { cat: 'helio', t: 'Keplers Ellipsen sagen Planetenorte viel genauer voraus.', ex: 'Mit der Sonne in einem Brennpunkt passen Tychos Daten auf wenige Bogenminuten. Keplers Tafeln (1627) sagten zum Beispiel den Merkurdurchgang 1631 richtig voraus.',
      no: { geo: 'Keplers Ellipsen haben die Sonne in einem Brennpunkt. Ein so genaues Modell mit ruhender Erde gab es nicht.', both: 'Die Ellipsen mit der Sonne im Brennpunkt sind ein heliozentrisches Modell.' } },
    { cat: 'both', t: 'Die Sonne geht jeden Tag im Osten auf und im Westen unter.', ex: 'Ob die Sonne um die Erde läuft oder sich die Erde um ihre Achse dreht: Beides erklärt den Tageslauf.',
      no: { geo: 'Auch eine Erde, die sich dreht, erklärt Auf- und Untergang.', helio: 'Auch eine ruhende Erde mit kreisender Sonne erklärt den Tageslauf.' } }
  ];

  registerMode('w9', 'zeitstrahl', (root, ctx) => {
    root.classList.add('w9-root');
    const P0 = Store.data.parts['w9/zeitstrahl'] || {};
    const S = { n: P0.n || 0, view: P0.view, mistakes: P0.mistakes || 0, placed: P0.placed || [], deck: Array.isArray(P0.deck) && P0.deck.length === ARGS.length ? P0.deck : shuffle(ARGS.map((_, i) => i)), ai: P0.ai || 0 };
    const save = () => { Store.data.parts['w9/zeitstrahl'] = { n: S.n, view: S.view, mistakes: S.mistakes, placed: S.placed, deck: S.deck, ai: S.ai }; Store.save(); };

    /* ---------- Runde 1: Wann? ---------- */
    function timelineEl() {
      return h('ol', { class: 'w9-timeline' }, ...EVENTS.map(e => h('li', {}, h('span', { class: 'w9-when' }, e.when), h('div', { html: rich(`**${e.who}:** ${e.what}`) }), h('div', { class: 'muted', html: rich(e.ex) }))));
    }
    function round1(done, solvedNow) {
      const steps = EVENTS.map((e, i) => ({ t: `**${e.who}:** ${e.what}`, need: i === 0 ? 'Das ist das älteste Ereignis.' : `Das war ${e.when.startsWith('um') ? e.when : 'im Jahr ' + e.when} – davor kommt noch etwas.` }));
      const card = W9Draw.orderPuzzle({ q: 'Bring die Ereignisse in die zeitliche Reihenfolge: das älteste oben. (Wenn zwei fast gleichzeitig waren, zählt beides.)', label: 'Runde 1: Wann?', steps, free: FREE, solvedNow,
        onDone: m => { tl.hidden = false; done(m); } });
      const tl = h('div', { class: 'stack-s', hidden: !solvedNow }, h('h3', { class: 'ink' }, 'Der Zeitstrahl'), timelineEl());
      card.add(tl);
      askCtx(card, { task: 'Ereignisse der Astronomiegeschichte zeitlich ordnen: ' + EVENTS.map(e => `${e.who}: ${plain(e.what)}`).join(' | ') }, false);
      return card;
    }

    /* ---------- Runde 2: Wer – was? ---------- */
    function round2(done, solvedNow) {
      const card = qcard({ q: 'Wer hat was entdeckt oder vertreten? Zieh jede Karte auf die richtige Person – oder tipp zuerst die Karte und dann die Person an.', label: 'Runde 2: Wer – was?',
        ctx: { task: 'Entdeckungen den Personen zuordnen. Personen: ' + PEOPLE.map(p => `${p.name} (${p.when})`).join(', ') + '. Karten: ' + CHIPS.map(c => plain(c.t)).join(' | ') } });
      const bank = h('div', { class: 'w9-chips', 'aria-label': 'Karten' });
      const rows = h('div', { class: 'w9-rows' });
      const fb = h('div', { class: 'stack-s' });
      let sel = null, mis = 0;
      const placed = new Set(solvedNow ? CHIPS.map(c => c.id) : S.placed);
      const rowEls = {};
      PEOPLE.forEach(p => {
        const slot = h('div', { class: 'slot' }, 'hierher ziehen');
        const row = h('div', { class: 'w9-row', 'data-drop': p.id, role: 'button', tabindex: '0', 'aria-label': `Karte zu ${p.name} legen` }, h('div', { class: 'who' }, p.name, h('small', {}, p.when)), slot);
        row.addEventListener('click', () => { if (sel) place(sel, p.id); });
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
      function pick(id) { sel = sel === id ? null : id; $$('.w9-chip', bank).forEach(x => x.classList.toggle('sel', x.dataset.c === sel)); Sound.play('click'); }
      function render() {
        bank.innerHTML = '';
        CHIPS.filter(c => !placed.has(c.id)).forEach(c => bank.append(chipEl(c)));
        for (const p of PEOPLE) {
          const c = CHIPS.find(x => x.who === p.id);
          const { row, slot } = rowEls[p.id];
          if (placed.has(c.id)) { row.classList.add('ok'); slot.innerHTML = rich(c.t); row.removeAttribute('tabindex'); }
        }
        if (!bank.childElementCount) bank.append(h('span', { class: 'muted' }, 'Alle Karten liegen richtig.'));
      }
      function place(cid, pid) {
        if (!cid || !pid || placed.has(cid)) return;
        const c = CHIPS.find(x => x.id === cid), p = PEOPLE.find(x => x.id === pid);
        sel = null; fb.innerHTML = '';
        $$('.w9-row', rows).forEach(r => r.classList.remove('bad'));
        if (c.who === pid) {
          placed.add(cid); S.placed = [...placed]; save();
          card._ask.tries.push({ t: `${plain(c.t)} → ${p.name}`, ok: true });
          askCtx(card, { feedback: `Richtig: ${plain(c.t)} gehört zu ${p.name}.` });
          Sound.play('ok');
          render();
          fb.append(feedback(true, { title: `Richtig: ${p.name}`, body: p.ex }));
          if (placed.size === CHIPS.length) { askCtx(card, { solved: true }); stamp(card, true); done(mis); }
        } else {
          mis++;
          const msg = TRAPS[`${cid}>${pid}`] || `${p.name} ist für etwas anderes bekannt.`;
          card._ask.tries.push({ t: `${plain(c.t)} → ${p.name}`, ok: false });
          askCtx(card, { feedback: plain(msg) + ' Tipp: ' + c.hint });
          rowEls[pid].row.classList.add('bad');
          fb.append(feedback(false, { title: `Nicht ${p.name}.`, reason: msg, hint: c.hint }));
          stamp(card, false); Sound.play('no');
          render();
        }
      }
      card.add(rows, h('p', { class: 'pixel muted' }, 'Karten:'), bank, fb);
      card.classList.add('w9-match');
      render();
      if (solvedNow) { askCtx(card, { solved: true }, false); fb.append(feedback(true, { title: 'Schon gelöst.' })); }
      return card;
    }

    /* ---------- Runde 3: Wofür spricht es? ---------- */
    function round3(done, solvedNow) {
      const card = qcard({ q: 'Welches Weltbild stützt die Beobachtung oder das Argument? Zieh die Karte auf einen Stapel oder tipp den Stapel an.', label: 'Runde 3: Wofür spricht es?',
        ctx: { task: 'Argumente sortieren: Argument für die Erde in der Mitte (damals), spricht für die Sonne in der Mitte, oder passt zu beiden Weltbildern.' } });
      const slot = h('div', { class: 'card-slot' });
      const binRow = h('div', { class: 'w9-bins' });
      const fb = h('div', { class: 'stack-s' });
      const pos = h('p', { class: 'pixel muted' });
      let mis = 0, busy = false;
      const binEls = {};
      BINS.forEach(b => {
        const el = h('button', { class: 'w9-bin', type: 'button', 'data-drop': b.id }, h('b', {}, b.name), h('span', {}, b.sub), h('span', { class: 'bc' }, '0'));
        el.addEventListener('click', () => choose(b.id));
        binEls[b.id] = el; binRow.append(el);
      });
      const counts = () => { const c = { geo: 0, helio: 0, both: 0 }; S.deck.slice(0, S.ai).forEach(i => c[ARGS[i].cat]++); for (const b of BINS) binEls[b.id].querySelector('.bc').textContent = c[b.id]; };
      function show() {
        slot.innerHTML = ''; counts();
        if (S.ai >= ARGS.length) { pos.textContent = 'Alle Karten sortiert.'; slot.append(h('ul', { class: 'clog' }, ...S.deck.map(i => h('li', { html: rich(`**${ARGS[i].t}** – ${BINS.find(b => b.id === ARGS[i].cat).name}${ARGS[i].cat === 'geo' ? ' (damals)' : ''}`) })))); return; }
        const A = ARGS[S.deck[S.ai]];
        pos.textContent = `Karte ${S.ai + 1} von ${ARGS.length}`;
        askCtx(card, { task: `Argumente sortieren (Erde in der Mitte damals / Sonne in der Mitte / passt zu beiden). Aktuelle Karte: ${plain(A.t)}` }, false);
        const el = h('div', { class: 'w9-card', role: 'group', 'aria-label': 'Argument', html: rich(A.t) });
        DnD.draggable(el, { onDrop: t => choose(t.dataset.drop) });
        slot.append(el);
      }
      function choose(bin) {
        if (busy || S.ai >= ARGS.length) return;
        const A = ARGS[S.deck[S.ai]], B = BINS.find(b => b.id === bin);
        fb.innerHTML = '';
        if (A.cat === bin) {
          busy = true;
          card._ask.tries.push({ t: `${plain(A.t)} → ${B.name}`, ok: true });
          askCtx(card, { feedback: plain(A.ex) });
          S.ai++; save();
          Sound.play('ok');
          fb.append(feedback(true, { title: 'Richtig!', body: A.ex }));
          const nx = h('button', { class: 'btn primary', type: 'button' }, S.ai < ARGS.length ? 'Nächste Karte' : 'Fertig');
          nx.addEventListener('click', () => { busy = false; fb.innerHTML = ''; show(); if (S.ai >= ARGS.length) { askCtx(card, { solved: true }); stamp(card, true); done(mis); } });
          fb.append(nx); counts(); slot.innerHTML = '';
          slot.append(h('div', { class: 'w9-card', html: rich(`${A.t}<br><small class="muted">→ ${B.name}</small>`) }));
        } else {
          mis++;
          const msg = A.no[bin] || 'Diese Zuordnung passt nicht.';
          card._ask.tries.push({ t: `${plain(A.t)} → ${B.name}`, ok: false });
          askCtx(card, { feedback: plain(msg) });
          fb.append(feedback(false, { title: `Nicht „${B.name}“.`, reason: msg, hint: 'Frag dich: Hätte das ein Anhänger von Ptolemäus damals als Argument benutzt? Oder erklären es beide Modelle?' }));
          stamp(card, false); Sound.play('no');
        }
      }
      card.add(pos, slot, binRow, fb);
      if (solvedNow) { S.ai = ARGS.length; }
      show();
      if (solvedNow) { askCtx(card, { solved: true }, false); }
      return card;
    }

    const ROUNDS = [round1, round2, round3];
    const st = W9Draw.seq({
      label: 'Runde', total: 3, state: S, save,
      build: (k, done) => ROUNDS[k](m => done(m), false),
      solved: k => ROUNDS[k](() => {}, true),
      onFinish: () => {
        ctx.finish(starsFrom(S.mistakes, 2, 5), `Zeitstrahl sortiert! ${S.mistakes ? S.mistakes + ' Fehlversuch(e).' : 'Alles auf Anhieb richtig.'} Wer, wann, was – das sitzt jetzt.`);
        Progress.clearPart('w9', 'zeitstrahl');
      }
    });
    root.append(
      W9Draw.say(W9Draw.TYC, 'Ordnung muss sein – auch in der Geschichte! Drei Runden: **wann**, **wer – was** und **wofür spricht es**. Ziehen geht mit Finger und Maus, Antippen geht immer.'),
      st.el,
      why('**Merkhilfe:** Antike (Aristoteles, Aristarch, Eratosthenes) → Ptolemäus (um 150) → lange nichts Neues am Weltbild → Kopernikus (1543) → Tycho (Daten) → Kepler (1609, 1619) und Galilei (1610) → Newton (1687, Bonus) → Parallaxe (1838, Bonus).<br>**Kepler und Österreich:** Graz (1594–1600), Prag (1600–1612), Linz (1612–1626).', 'Merkhilfe'));
    ctx.setHelp({ task: 'Zeitstrahl-Sortierer: Ereignisse ordnen, Entdeckungen zuordnen, Argumente sortieren.' });
  });
})();
