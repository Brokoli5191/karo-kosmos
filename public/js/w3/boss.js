'use strict';
/* =====================================================================
   Welt 3 · Modus 8: Boss – Schularbeit
   Teil A Multiple Choice (je 1 P), Teil B Rechnen (je 2 P),
   Teil C Profi-Check ordnen (6 P), Teil D Erklären (je 3 P).
   Wiederholung aus Welt 1–2: 3 MC + 2 Rechnungen = 7 von 35 P (20 %).
   ===================================================================== */
(() => {
  const MC = [
    { world: 'w3', mode: 'comic', q: 'Wann sind zwei Ereignisse an verschiedenen Orten in einem IS **gleichzeitig**?',
      opts: [
        { t: 'Wenn synchronisierte Uhren dieses IS an beiden Orten dieselbe Zeit zeigen.', ok: true, why: 'Das ist die Definition. Jede Uhr steht direkt beim Ereignis.' },
        { t: 'Wenn ein Beobachter beide im selben Moment sieht.', why: 'Sehen ist Vergangenheit: Erst die Laufzeit abziehen.' },
        { t: 'Wenn sie in jedem IS gleichzeitig sind.', why: 'Das gilt nur für Ereignisse am selben Ort. An verschiedenen Orten ist Gleichzeitigkeit relativ.' }
      ], hint: 'Uhren an beiden Orten.' },
    { world: 'w3', mode: 'lamp', q: 'Lampe in der Zugmitte, Zug fährt. Welche Wand trifft das Licht **im Bahnsteigsystem** zuerst?',
      opts: [
        { t: 'Die hintere – sie läuft dem Licht entgegen.', ok: true, why: 'Licht hat in beide Richtungen $c$, die hintere Wand kommt ihm entgegen, die vordere flieht.' },
        { t: 'Beide gleichzeitig.', why: 'Das gilt im Zugsystem. Am Bahnsteig bewegen sich die Wände.' },
        { t: 'Die vordere – das Licht bekommt die Zuggeschwindigkeit dazu.', why: 'Postulat 2: kein $c + v$.' }
      ], hint: 'Wer kommt dem Licht entgegen?' },
    { world: 'w3', mode: 'comic', q: 'Blitze vorne und hinten, für den Bahnsteig gleichzeitig. Zweistein sitzt in der Zugmitte. Was folgert er **in seinem System**?',
      opts: [
        { t: 'Der vordere Blitz war früher.', ok: true, why: 'Er empfängt vorne zuerst. Gleiche Wege ($L_0/2$), gleiches $c$ ⇒ vorne früher ausgesendet.' },
        { t: 'Beide waren gleichzeitig, er ist nur entgegengefahren.', why: 'Das ist die Bahnsteig-Sicht. In seinem System ruht er.' },
        { t: 'Der hintere war früher.', why: 'Das vordere Licht kam zuerst an – bei gleichen Wegen war vorne früher.' }
      ], hint: 'In seinem System ruht er in der Mitte.' },
    { world: 'w3', mode: 'clocks', q: 'Zuguhren sind im Zugsystem synchronisiert. Welche geht **vom Bahnsteig aus** vor?',
      opts: [
        { t: 'Die hintere, um $v·L_0/c^2$.', ok: true, why: 'Mitschrift: „Hintere Uhren gehen vor, vordere gehen nach.“' },
        { t: 'Die vordere.', why: 'Umgekehrt: Die vordere geht nach.' },
        { t: 'Keine, sie sind ja synchronisiert.', why: 'Synchron **im Zugsystem**. Vom Bahnsteig aus nicht.' }
      ], hint: 'Mitschrift: hintere Uhren …' },
    { world: 'w3', mode: 'order', q: 'Für welche Ereignis-Paare kann die Reihenfolge vom IS abhängen?',
      opts: [
        { t: 'Nur wenn $Δx > c·Δt$.', ok: true, why: 'Dann kann kein Signal von einem zum anderen. Bei $Δx ≤ c·Δt$ ist die Reihenfolge fix.' },
        { t: 'Für alle Paare, wenn das IS schnell genug ist.', why: 'Ursache und Wirkung können nie tauschen. Dafür bräuchte man $v > c$.' },
        { t: 'Nur wenn $Δx < c·Δt$.', why: 'Das ist der Fall, in dem Ursache-Wirkung möglich ist – Reihenfolge fix.' }
      ], hint: 'Kann ein Signal mit höchstens $c$ von A nach B?' },
    { world: 'w1', mode: 'sorter', q: 'Welches Postulat garantiert, dass **jedes** IS seine Uhren mit Licht korrekt synchronisieren kann?',
      opts: [
        { t: 'Postulat 2: $c$ ist in jedem IS gleich, unabhängig von Quelle und Beobachter.', ok: true, why: 'Genau. Nur weil Licht in jedem IS in jede Richtung $c$ hat, funktioniert die Einstein-Synchronisation überall.' },
        { t: 'Postulat 1: Die Naturgesetze sind in allen IS gleich.', why: 'Wichtig, aber für die Lichtgeschwindigkeit ist Postulat 2 zuständig.' },
        { t: 'Das Äther-Postulat.', why: 'Einen Äther gibt es nicht (Michelson-Morley, Welt 1).' }
      ], hint: 'Es geht um $c$.' },
    { world: 'w2', mode: 'eigenzeit', q: 'Wer misst die **Eigenzeit** einer bewegten Uhr?',
      opts: [
        { t: 'Die Uhr selbst in ihrem Ruhesystem – beide Ereignisse am selben Ort.', ok: true, why: 'Eigenzeit ist immer die kleinste gemessene Zeit.' },
        { t: 'Der Beobachter, der die Uhr fliegen sieht.', why: 'Der misst $Δt = γ·Δt_0$ – länger.' },
        { t: 'Beide dasselbe.', why: '$Δt = γ·Δt_0$.' }
      ], hint: 'Wer sieht die Uhr fliegen? Der misst die längere Zeit.' },
    { world: 'w2', mode: 'train', q: 'Warum braucht man zum Messen einer **bewegten** Länge die Gleichzeitigkeit?',
      opts: [
        { t: 'Weil Anfang und Ende zur selben Zeit markiert werden müssen – und „gleichzeitig“ vom IS abhängt.', ok: true, why: 'Genau. Darum messen Bahnhof und Zug verschiedene Längen, beide richtig.' },
        { t: 'Weil bewegte Gegenstände sonst verschwimmen.', why: 'Kein optisches Problem: Es geht um die Zeitpunkte der Markierungen.' },
        { t: 'Braucht man nicht, man misst einfach mit dem Lineal.', why: 'Ein Lineal am Bahnsteig muss Anfang und Ende **gleichzeitig** ablesen – sonst fährt der Zug weiter.' }
      ], hint: 'Der Zug fährt weiter, während man misst.' }
  ];

  const CALC = [
    { world: 'w3', mode: 'lamp', q: 'Ein Zug mit $L_0 = 150\\,\\text{m}$ fährt mit $v = 0{,}6\\,c$ ($γ = 1{,}25$). Lampe in der Mitte. Um wie viele ns trifft das Licht **am Bahnsteig** vorne später ein als hinten?', unit: 'ns', answer: 375, tol: 2,
      checks: [
        { test: v => Math.abs(v - 300) < 2, msg: '$300\\,\\text{ns} = v·L_0/c^2$ ist der Uhrenvorsprung. Am Bahnsteig kommt noch $γ$ dazu.' },
        { test: v => Math.abs(v) < 1, msg: 'Null gilt im Zugsystem.' }
      ], hint: '$Δt = γ·\\frac{v·L_0}{c^2}$', solution: '$Δt = 1{,}25·\\frac{0{,}6·150\\,\\text{m}}{3·10^8\\,\\text{m/s}} = 1{,}25·300\\,\\text{ns} = 375\\,\\text{ns}$' },
    { world: 'w3', mode: 'clocks', q: 'Zwei Zuguhren sind im Zugsystem $L_0 = 300\\,\\text{m}$ voneinander entfernt und dort synchronisiert. Der Zug fährt mit $0{,}8\\,c$. Um wie viele ns geht die hintere Uhr vom Bahnsteig aus vor?', unit: 'ns', answer: 800, tol: 3,
      checks: [
        { test: v => Math.abs(v - 1333.3) < 5, msg: 'Mal $γ$ gehört nicht in den Uhrenvorsprung: $Δt = v·L_0/c^2$.' },
        { test: v => Math.abs(v - 480) < 3, msg: 'Nicht durch $γ$ teilen: $L_0$ ist schon der Abstand im Zugsystem.' }
      ], hint: '$Δt = \\frac{v·L_0}{c^2}$', solution: '$Δt = \\frac{0{,}8·300\\,\\text{m}}{3·10^8\\,\\text{m/s}} = 8·10^{−7}\\,\\text{s} = 800\\,\\text{ns}$' },
    { world: 'w3', mode: 'order', q: 'Zwei Ereignisse: $Δx = 1200\\,\\text{m}$, $Δt = 3\\,\\text{µs}$. Die Reihenfolge hängt vom IS ab. Mit welchem $v/c$ muss sich ein IS entlang der Verbindungslinie bewegen, damit beide gleichzeitig sind?', unit: '$c$', answer: .75, tol: .005,
      checks: [
        { test: v => Math.abs(v - 4 / 3) < .01, msg: 'Gestürzt: $v/c = c·Δt/Δx$.' },
        { test: v => Math.abs(v - 3) < .01, msg: 'Das ist $Δt$ in µs. Erst $c·Δt = 900\\,\\text{m}$.' }
      ], hint: '$\\frac{v}{c} = \\frac{c·Δt}{Δx}$ mit $c = 300\\,\\text{m/µs}$.', solution: '$\\frac{v}{c} = \\frac{300\\,\\text{m/µs}·3\\,\\text{µs}}{1200\\,\\text{m}} = \\frac{900}{1200} = 0{,}75$' },
    { world: 'w3', mode: 'length', q: 'Zug: $L_0 = 200\\,\\text{m}$, $v = 0{,}6\\,c$ ($γ = 1{,}25$). Der Bahnhof markiert Anfang und Ende gleichzeitig. Wie weit liegen die Markierungen **im Zugsystem** auseinander?', unit: 'm', answer: 128, tol: .5,
      checks: [
        { test: v => Math.abs(v - 160) < .5, msg: '$160\\,\\text{m}$ ist der Abstand im Bahnhof. Für den Zug ist diese Bahnhofs-Strecke nochmal um $γ$ verkürzt.' },
        { test: v => Math.abs(v - 200) < .5, msg: 'Das ist die Eigenlänge des Zuges, nicht der Abstand der Marken.' }
      ], hint: 'Erst $L = L_0/γ$, dann nochmal durch $γ$.', solution: 'Bahnhof: $200/1{,}25 = 160\\,\\text{m}$. Zug: $160/1{,}25 = 128\\,\\text{m}$ (vorne $400\\,\\text{ns}$ früher markiert, Marke wandert $72\\,\\text{m}$ zurück: $200 − 72 = 128$).' },
    { world: 'w2', mode: 'eigenzeit', q: 'Ein Raumschiff hat die Eigenlänge $60\\,\\text{m}$ und fliegt mit $0{,}8\\,c$ ($γ = 5/3$). Wie lang ist es für die Erde?', unit: 'm', answer: 36, tol: .3,
      checks: [
        { test: v => Math.abs(v - 100) < .5, msg: 'Mal $γ$ ist die falsche Richtung: $L = L_0/γ$.' },
        { test: v => Math.abs(v - 60) < .3, msg: 'Das ist die Eigenlänge. Für die Erde ist das Schiff bewegt.' }
      ], hint: '$L = L_0/γ = 60·\\frac{3}{5}$', solution: '$L = 60\\,\\text{m}·\\frac{3}{5} = 36\\,\\text{m}$' },
    { world: 'w1', mode: 'comic', q: 'Klassisch (Galilei): In einem Zug, der mit $30\\,\\text{m/s}$ fährt, wird ein Ball mit $10\\,\\text{m/s}$ nach vorne geworfen. Wie schnell ist der Ball für den Bahnsteig?', unit: 'm/s', answer: 40, tol: .1,
      checks: [
        { test: v => Math.abs(v - 20) < .1, msg: 'Nach vorne geworfen: Die Geschwindigkeiten addieren sich, $u = u\' + v$.' }
      ], hint: '$u = u\' + v$', solution: '$u = 10\\,\\text{m/s} + 30\\,\\text{m/s} = 40\\,\\text{m/s}$. Für Licht gilt das **nicht** (Postulat 2).' }
  ];

  const PRO = [
    '**Start:** Die Zuguhren sind im Zugsystem synchronisiert. Vom Bahnsteig aus geht die hintere um $v·L_0/c^2 = 200\\,\\text{ns}$ vor.',
    'Bahnsteig: Das Licht der Lampe trifft zuerst die hintere Wand, bei $83{,}3\\,\\text{ns}$.',
    'Danach trifft es die vordere Wand, bei $333{,}3\\,\\text{ns}$ – also $250\\,\\text{ns}$ später.',
    'In diesen $250\\,\\text{ns}$ läuft die bewegte vordere Uhr nur $250/1{,}25 = 200\\,\\text{ns}$ weiter.',
    'Damit holt sie genau ihren Rückstand von $200\\,\\text{ns}$ auf.',
    '**Ergebnis:** Beim Eintreffen zeigen beide Zuguhren denselben Wert ⇒ für den Zug gleichzeitig.'
  ];

  const EXPLAIN = [
    { world: 'w3', mode: 'lamp', id: 'e1', q: 'Erkläre mit der Lampe in der Zugmitte, warum Gleichzeitigkeit relativ ist.',
      keys: ['Zugsystem: Das Licht läuft nach vorne und hinten gleich weit mit $c$ ⇒ es trifft beide Enden gleichzeitig.', 'Bahnsteigsystem: Auch dort hat das Licht in beide Richtungen $c$ (Postulat 2).', 'Die hintere Wand läuft dem Licht entgegen, die vordere flieht ⇒ hinten trifft es früher.', 'Beide IS synchronisieren mit ihrem eigenen Licht korrekt – keines hat falsch synchronisiert.', 'Also: Ob zwei Ereignisse an verschiedenen Orten gleichzeitig sind, hängt vom IS ab.'] },
    { world: 'w3', mode: 'signal', id: 'e2', q: 'Warum ist die Relativität der Gleichzeitigkeit **kein** Laufzeit-Effekt?',
      keys: ['Was man sieht, ist schon vergangen – darum zieht man zuerst die Laufzeit $d/c$ ab.', 'Einstein (Bahnsteig) rechnet heraus: Beide Blitze waren gleichzeitig.', 'Zweistein (Zug) rechnet in seinem System ebenso korrekt: Der vordere Blitz war früher.', 'Der Unterschied bleibt also **nach** dem Herausrechnen bestehen.', 'Auch Uhren direkt am Ort der Ereignisse (keine Laufzeit) zeigen den Unterschied.'] },
    { world: 'w3', mode: 'order', id: 'e3', q: 'Kann ein schnelles IS die Reihenfolge von Ursache und Wirkung umdrehen? Begründe.',
      keys: ['Ursache und Wirkung sind durch ein Signal mit höchstens $c$ verbunden: $Δx ≤ c·Δt$.', 'Die Reihenfolge kann nur kippen, wenn $Δx > c·Δt$.', 'Dazu bräuchte es ein IS mit $v > c^2·Δt/Δx ≥ c$ – das gibt es nicht.', 'Also ist die Reihenfolge von Ursache und Wirkung in allen IS gleich.', 'Merksatz 2 der Mitschrift gilt deshalb nur für $Δx > c·Δt$.'] }
  ];

  const GRADES = [[87.5, 'Sehr gut (1)'], [75, 'Gut (2)'], [62.5, 'Befriedigend (3)'], [50, 'Genügend (4)'], [0, 'Nicht genügend (5)']];
  const TOTAL = MC.length * 1 + CALC.length * 2 + 6 + EXPLAIN.length * 3; // 35

  registerMode('w3', 'boss', (root, ctx) => {
    const pts = {};
    const saved = (Store.data.parts['w3/boss'] || {}).pts || {};
    ctx.setHelp({ task: 'Schularbeit-Simulation zu Welt 3: Relativität der Gleichzeitigkeit, mit Wiederholung aus Welt 1 und 2.' });
    const max = {};
    let n = 0;
    const paper = h('div', { class: 'test-paper sheet' });
    paper.append(
      h('div', { class: 'test-head' },
        h('div', { class: 'pixel red' }, 'Schularbeit · Physik'),
        h('h2', {}, 'Relativität der Gleichzeitigkeit'),
        h('div', { class: 'test-meta' }, h('span', {}, 'Name: ', h('span', { class: 'hand-line' }, 'ich')), h('span', {}, 'Punkte: ', h('b', { class: 'pts-total' }, '0'), ' / ' + TOTAL))),
      h('p', { class: 'muted', html: rich('Falsche Antworten werden erklärt, du darfst nochmal. Beim 1. Versuch gibt es volle Punkte, danach weniger. Am Ende abgeben. Faustregeln: **Gleichzeitig nur „in einem IS“.** **Hintere Uhren gehen vor.** **Reihenfolge kippt nur bei $Δx > c·Δt$.**') })
    );
    const submit = h('button', { class: 'btn primary block', disabled: true }, 'Schularbeit abgeben');
    const status = h('p', { class: 'muted center' });
    const result = h('div');

    function update() {
      const got = Object.values(pts).reduce((a, b) => a + (b || 0), 0);
      $('.pts-total', paper).textContent = fmt(got, 2);
      const open = Object.keys(max).filter(k => pts[k] === undefined).length;
      submit.disabled = open > 0;
      status.textContent = open ? `Noch ${open} Aufgabe${open === 1 ? '' : 'n'} offen.` : 'Alles bearbeitet. Du kannst abgeben.';
    }
    function task(key, points, el, label, mode, world = 'w3') {
      n++;
      max[key] = points;
      const badge = h('span', { class: 'pbox' }, `__ / ${fmt(points)} P`);
      const wrap = h('section', { class: 'task' }, h('div', { class: 'task-h' }, h('span', { class: 'tnum pixel' }, n + '.'), h('span', { class: 'tlabel' }, label + (world !== 'w3' ? ` · Wiederholung Welt ${world.slice(1)}` : '')), badge), el);
      wrap.dataset.mode = mode;
      wrap.dataset.world = world;
      wrap.dataset.key = key;
      wrap.setPts = p => { pts[key] = p; Store.data.parts['w3/boss'] = { pts: Object.assign({}, pts) }; Store.save(); badge.textContent = `${fmt(p, 2)} / ${fmt(points)} P`; badge.classList.add(p >= points ? 'full' : p > 0 ? 'part' : 'zero'); update(); };
      if (saved[key] !== undefined) { el.replaceWith(h('p', { class: 'muted' }, 'Schon bearbeitet (Zwischenstand gespeichert).')); wrap.setPts(saved[key]); }
      return wrap;
    }

    paper.append(h('h3', { class: 'part-h' }, 'Teil A · Multiple Choice'));
    MC.forEach((m, i) => {
      let t;
      const el = mcq({ q: m.q, opts: m.opts, hint: m.hint, onDone: (first, mis) => t.setPts(mis === 0 ? 1 : mis === 1 ? .5 : 0) });
      t = task('mc' + i, 1, el, 'Multiple Choice', m.mode, m.world);
      paper.append(t);
    });

    paper.append(h('h3', { class: 'part-h' }, 'Teil B · Rechnen'));
    CALC.forEach((c, i) => {
      let t;
      const el = numq(Object.assign({}, c, { onDone: (first, mis, revealed) => t.setPts(revealed ? 0 : mis === 0 ? 2 : mis === 1 ? 1 : .5) }));
      t = task('r' + i, 2, el, 'Rechenaufgabe', c.mode, c.world);
      paper.append(t);
    });

    paper.append(h('h3', { class: 'part-h' }, 'Teil C · Profi-Check ordnen'));
    {
      const list = h('ol', { class: 'sort-list' });
      const order = shuffle(PRO.map((_, i) => i));
      if (order.every((v, i) => v === i)) order.reverse();
      order.forEach(si => list.append(h('li', { class: 'sort-item', 'data-i': si },
        h('span', { class: 'grip', 'aria-label': 'Ziehen zum Verschieben', title: 'ziehen' }, '⋮⋮'),
        h('span', { class: 'num' }), h('div', { class: 'body', html: rich(PRO[si]) }))));
      const fb = h('div');
      const check = h('button', { class: 'btn primary' }, 'Reihenfolge prüfen');
      const card = h('div', { class: 'q-card' }, h('div', { class: 'q-text', html: rich('Lampe in der Zugmitte, $L_0 = 100\\,\\text{m}$, $v = 0{,}6\\,c$. Bring den **Profi-Check** in die richtige Reihenfolge: Warum passen „hinten früher“ (Bahnsteig) und „gleichzeitig“ (Zug) zusammen?') }), list, check, fb);
      sortable(list, { onChange: () => { $$('.sort-item', list).forEach(x => x.classList.remove('ok', 'bad')); } });
      let proMistakes = 0, solved = false, t;
      check.addEventListener('click', () => {
        if (solved) return;
        const items = $$('.sort-item', list);
        const cur = items.map(it => +it.dataset.i);
        items.forEach(x => x.classList.remove('ok', 'bad'));
        fb.innerHTML = '';
        const bad = cur.findIndex((v, i) => v !== i);
        if (bad === -1) {
          solved = true;
          items.forEach(x => x.classList.add('ok'));
          list.classList.add('locked');
          check.disabled = true;
          const p = proMistakes === 0 ? 6 : proMistakes === 1 ? 4 : proMistakes === 2 ? 2 : 1;
          t.setPts(p);
          stamp(card, true); Sound.play('ok');
          fb.append(feedback(true, { title: 'Profi-Check vollständig!', body: `Richtig geordnet. ${p} von 6 Punkten.` }));
        } else {
          proMistakes++;
          items.forEach((x, i) => { if (i < bad) x.classList.add('ok'); });
          items[bad].classList.add('bad');
          stamp(card, false); Sound.play('no');
          ctx.setHelp({ answer: 'Meine Reihenfolge: ' + cur.map(si => plain(PRO[si])).join(' | '), feedback: `Schritt ${bad + 1} passt noch nicht.` });
          fb.append(feedback(false, { title: `Schritt ${bad + 1} passt noch nicht.`, body: 'Jeder Schritt darf nur verwenden, was vorher schon dasteht. Beginn mit dem Uhrenvorsprung, dann die beiden Treffer in zeitlicher Reihenfolge.', hint: 'Erst die Zeiten am Bahnsteig, dann das Weiterlaufen der vorderen Uhr.' }));
        }
      });
      t = task('p0', 6, card, 'Ordnen', 'clocks', 'w3');
      if (saved.p0 !== undefined) { check.disabled = true; list.classList.add('locked'); }
      paper.append(t);
    }

    paper.append(h('h3', { class: 'part-h' }, 'Teil D · Erklären'));
    EXPLAIN.forEach((e, i) => {
      let t;
      const ta = h('textarea', { class: 'answer', id: 'boss3-' + e.id, placeholder: 'Schreib hier deine Erklärung (wie bei der Schularbeit) …' });
      ta.value = Progress.draft('w3-boss-' + e.id);
      ta.addEventListener('input', () => Progress.draft('w3-boss-' + e.id, ta.value));
      const reveal = h('button', { class: 'btn small' }, 'Musterlösung zeigen');
      const sol = h('div', { class: 'stack-s', hidden: true });
      const checks = e.keys.map((k, j) => {
        const id = `boss3-${e.id}-k${j}`;
        const cb = h('input', { type: 'checkbox', id });
        return { cb, row: h('label', { class: 'key-row', for: id }, cb, h('span', { html: rich(k) })) };
      });
      const rate = h('button', { class: 'btn small primary' }, 'Punkte übernehmen');
      sol.append(h('div', { class: 'pixel ink' }, 'Musterlösung: Diese Punkte sollten vorkommen'), ...checks.map(c => c.row),
        h('p', { class: 'muted' }, 'Hak ehrlich ab, was in deiner Erklärung steckt (sinngemäß reicht).'), rate);
      reveal.addEventListener('click', () => { sol.hidden = false; reveal.hidden = true; Sound.play('click'); ctx.setHelp({ task: e.q, answer: ta.value, feedback: 'Musterlösung: ' + e.keys.map(plain).join(' ') }); });
      rate.addEventListener('click', () => {
        const k = checks.filter(c => c.cb.checked).length;
        const p = Math.round(k / e.keys.length * 3 * 10) / 10;
        checks.forEach(c => c.cb.disabled = true);
        rate.disabled = true;
        t.setPts(p);
        const missing = checks.filter(c => !c.cb.checked);
        sol.append(feedback(k === e.keys.length, {
          title: k === e.keys.length ? 'Vollständig!' : `${k} von ${e.keys.length} Punkten drin.`,
          body: missing.length ? 'Das fehlte noch: ' + missing.map(c => c.row.textContent).join(' · ') : 'Alle Kernpunkte erklärt.',
          hint: missing.length ? 'Lies die fehlenden Punkte nochmal und formuliere sie in eigenen Worten.' : ''
        }));
      });
      const el = h('div', { class: 'q-card' }, h('div', { class: 'q-text', html: rich(e.q) }), ta, h('div', { class: 'row' }, reveal), sol);
      t = task('e' + i, 3, el, 'Erklären', e.mode, e.world);
      paper.append(t);
    });

    submit.addEventListener('click', () => {
      const got = Object.values(pts).reduce((a, b) => a + b, 0);
      const pct = 100 * got / TOTAL;
      const grade = GRADES.find(g => pct >= g[0])[1];
      const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : 1;
      const weak = {};
      $$('.task', paper).forEach(t => {
        const key = t.dataset.key;
        if (pts[key] < max[key]) {
          const w = t.dataset.world || 'w3';
          weak[w + '/' + t.dataset.mode] = (weak[w + '/' + t.dataset.mode] || 0) + 1;
        }
      });
      result.innerHTML = '';
      result.append(h('div', { class: 'sheet stack grade-card', style: { position: 'relative' } },
        h('h2', {}, 'Ergebnis'),
        h('div', { class: 'big-num' }, `${fmt(got, 2)} / ${TOTAL} Punkte · ${fmt(pct, 0)} %`),
        h('div', { class: 'grade pixel' }, grade),
        h('p', { class: 'muted' }, 'Notenschlüssel nur als Beispiel (87,5 / 75 / 62,5 / 50 %). Deine Lehrkraft legt ihren eigenen fest.'),
        Object.keys(weak).length ? h('div', { class: 'stack-s' }, h('span', { class: 'pixel' }, 'Zum Wiederholen:'),
          h('div', { class: 'row' }, ...Object.keys(weak).map(k => {
            const [w, m] = k.split('/');
            const world = WORLDS[w];
            const mode = world && world.modes.find(x => x.id === m);
            return h('button', { class: 'btn small', onclick: () => Router.go(w + '-' + m) }, `Welt ${world ? world.num : w.slice(1)}: ${mode ? mode.title : m}`);
          }))) : h('p', {}, 'Keine Schwachstellen. Stark!')));
      const st = h('div', { class: 'stamp stay' + (pct >= 50 ? '' : ' no') }, pct >= 50 ? grade.split(' (')[0].toUpperCase() : 'NOCHMAL!');
      $('.grade-card', result).append(st);
      submit.disabled = true;
      Store.data.parts['w3/boss'] = {};
      Store.save();
      ctx.finish(stars, `Schularbeit abgegeben: ${fmt(got, 2)} von ${TOTAL} Punkten (${grade}). Der Spickzettel ist jetzt freigeschaltet.`);
      result.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
    });

    root.append(paper, status, submit, result);
    update();
  });
})();
