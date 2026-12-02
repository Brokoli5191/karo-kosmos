'use strict';
/* =====================================================================
   Welt 2 · Modus 9: Boss – Schularbeit
   Teil A Multiple Choice (je 1 P), Teil B Rechnen (je 2 P),
   Teil C Herleitung (6 P), Teil D Erklären (je 3 P).
   Ca. 20 % Wiederholung aus Welt 1.
   ===================================================================== */
(() => {
  const MC = [
    { world: 'w1', mode: 'comic', q: 'Wie lautet das **2. Postulat** der speziellen Relativitätstheorie?',
      opts: [
        { t: 'Die Lichtgeschwindigkeit $c$ im Vakuum ist in allen Inertialsystemen gleich, unabhängig von Quelle und Beobachter.', ok: true, why: 'Genau: die Konstanz von $c$.' },
        { t: 'Die Naturgesetze sind in allen Inertialsystemen gleich, kein Inertialsystem ist vor einem anderen ausgezeichnet.', why: 'Das ist **Postulat 1**, das Relativitätsprinzip.' },
        { t: 'Nichts kann schneller als das Licht sein: Kein Körper und kein Signal erreicht oder überschreitet die Geschwindigkeit $c$.', why: 'Das folgt erst aus der Theorie, ist aber kein Postulat.' }
      ], hint: 'Postulat 2 handelt von $c$.' },
    { world: 'w1', mode: 'labor', q: 'Was haben Michelson und Morley 1887 gemessen?',
      opts: [
        { t: 'Höchstens ca. 0,02 Streifen: ein Nullresultat.', ok: true, why: 'Richtig: max. ca. 0,02, im Mittel deutlich unter 0,01.' },
        { t: 'Genau die erwarteten 0,4 Streifen – der Ätherwind war messbar.', why: '0,4 war die **Erwartung** mit Äther. Gemessen wurde fast nichts.' },
        { t: 'Etwa 4 Streifen, zehnmal mehr als erwartet.', why: 'Nein, die Verschiebung war viel **kleiner**.' }
      ], hint: 'Das Experiment ist berühmt, weil die Erwartung nicht eintraf.' },
    { world: 'w1', mode: 'comic', q: 'Welcher Rettungsversuch für den Äther kommt in Welt 2 als echter Effekt wieder?',
      opts: [
        { t: 'Die Lorentz-FitzGerald-Kontraktion des Arms in Bewegungsrichtung.', ok: true, why: 'Richtig. Damals ad hoc, in Welt 2 als Längenkontraktion $L = L_0/γ$ begründet.' },
        { t: 'Die Äthermitführung: Die Erde zieht den Äther in ihrer Umgebung vollständig mit.', why: 'Die wurde **widerlegt**.' },
        { t: 'Messungen zu anderen Jahreszeiten, wenn die Erde anders durch den Äther fliegt.', why: 'Das war eine Wiederholung, kein Rettungsversuch. Auch sie ergab null.' }
      ], hint: 'Einer der Rettungsversuche hat mit einer Verkürzung zu tun.' },
    { world: 'w1', mode: 'sorter', q: 'Was folgt aus dem Nullresultat von Michelson und Morley?',
      opts: [
        { t: 'Es gibt keinen messbaren Ätherwind – und damit kein ausgezeichnetes Ruhesystem.', ok: true, why: 'Richtig. Genau daraus wurden die beiden Postulate.' },
        { t: 'Die Erde ruht zufällig im Äther, deshalb weht auf ihr kein Ätherwind.', why: 'Das wäre nur ein Zufall zu einer Jahreszeit. Wiederholungen zeigten immer null.' },
        { t: 'Licht ist doch ein Teilchenstrom und braucht deshalb gar kein Medium wie den Äther.', why: 'Die Interferenz zeigt die Wellennatur. Das Nullresultat sagt etwas über den Äther, nicht über den Wellencharakter.' }
      ], hint: 'Kein Ätherwind, kein absolutes Ruhesystem.' },
    { world: 'w2', mode: 'lightclock', q: 'Wer misst die **Eigenzeit** einer bewegten Uhr?',
      opts: [
        { t: 'Die Uhr selbst in ihrem Ruhesystem.', ok: true, why: 'Beide Ticks am selben Ort. Das ist die Eigenzeit, immer die kleinste Zeit.' },
        { t: 'Der Beobachter, relativ zu dem sich die Uhr bewegt.', why: 'Der misst $Δt = γ·Δt_0$ – die längere Zeit.' },
        { t: 'Beide gleich.', why: 'Nein: $Δt = γ·Δt_0$.' }
      ], hint: 'Relativ zu wem bewegt sich die Uhr?' },
    { world: 'w2', mode: 'train', q: 'In welche Richtung ist ein bewegter Zug verkürzt?',
      opts: [
        { t: 'Nur in Bewegungsrichtung.', ok: true, why: 'Quer zur Bewegung bleibt die Länge gleich – darum ist $d$ in der Lichtuhr in beiden Systemen gleich.' },
        { t: 'In Bewegungsrichtung und quer.', why: 'Quer passiert nichts.' },
        { t: 'Gar nicht.', why: 'Doch: $L = L_0/γ$.' }
      ], hint: 'Denk an den Spiegelabstand $d$ quer zur Bewegung.' },
    { world: 'w2', mode: 'gamma', q: 'Was passiert mit $γ$, wenn $v → c$ geht?',
      opts: [
        { t: '$γ → ∞$, die bewegte Uhr steht fast still.', ok: true, why: '$1 − v^2/c^2 → 0$, also $γ → ∞$.' },
        { t: '$γ → 0$, die bewegte Uhr läuft immer schneller.', why: 'Umgekehrt: $γ$ wächst.' },
        { t: '$γ$ bleibt endlich und nähert sich dem Wert 2.', why: 'Nein: Für $v → c$ geht $1 − v^2/c^2 → 0$, also wächst $γ$ über alle Grenzen.' }
      ], hint: 'Schau auf den Nenner $\\sqrt{1 − v^2/c^2}$.' }
  ];

  const CALC = [
    { world: 'w1', mode: 'labor', q: 'Michelson-Morley: $d = 11$ m, $v = 3·10^4$ m/s, $c = 3·10^8$ m/s, $λ = 550$ nm. Berechne $N = \\frac{2d·v^2}{c^2·λ}$.', unit: 'Streifen', answer: .4, tol: .02,
      checks: [
        { test: v => Math.abs(v - .2) < .02, msg: 'Der Faktor 2 fehlt. Die Drehung um 90° vertauscht die Arme.' },
        { test: v => v > 0 && v < 1e-6, msg: 'Einheiten: $λ$ muss in Metern stehen: $550\\,\\text{nm} = 5{,}5·10^{−7}$ m.' }
      ], hint: '$(v/c)^2 = 10^{−8}$, $λ = 5{,}5·10^{−7}$ m.', solution: '$N = \\frac{2·11·10^{−8}}{5{,}5·10^{−7}} = 0{,}4$' },
    { world: 'w2', mode: 'gamma', q: 'Berechne $γ$ für $v = 0{,}6\\,c$.', unit: '', answer: 1.25, tol: .005,
      checks: [
        { test: v => Math.abs(v - .8) < .005, msg: '0,8 ist $\\sqrt{1 − v^2/c^2} = 1/γ$. Kehrwert nehmen.' },
        { test: v => Math.abs(v - 1.5625) < .005, msg: 'Das ist $γ^2$.' }
      ], hint: '$1 − 0{,}36 = 0{,}64$.', solution: '$γ = 1/\\sqrt{0{,}64} = 1{,}25$' },
    { world: 'w2', mode: 'lightclock', q: 'Ein Myon lebt in seinem Ruhesystem $2\\,\\text{µs}$. Wie lange lebt es im Erdsystem, wenn es mit $v = 0{,}6\\,c$ fliegt ($γ = 1{,}25$)?', unit: 'µs', answer: 2.5, tol: .02,
      checks: [
        { test: v => Math.abs(v - 2) < .02, msg: 'Das ist die Eigenzeit $τ_0$. Im Erdsystem lebt das bewegte Myon länger: $τ = γ·τ_0$.' },
        { test: v => Math.abs(v - 1.6) < .02, msg: 'Durch $γ$ teilen wäre die falsche Richtung. Die bewegte Uhr lebt länger.' }
      ], hint: '$τ = γ·τ_0 = 1{,}25·2\\,\\text{µs}$.', solution: '$τ = 1{,}25·2\\,\\text{µs} = 2{,}5\\,\\text{µs}$' },
    { world: 'w2', mode: 'eigenzeit', q: 'Ein Stab hat die Eigenlänge $L_0 = 100$ m. Wie lang ist er für einen Beobachter, relativ zu dem er mit $v = 0{,}6\\,c$ fliegt ($γ = 1{,}25$)?', unit: 'm', answer: 80, tol: .5,
      checks: [
        { test: v => Math.abs(v - 100) < .5, msg: 'Das ist die Eigenlänge $L_0$. Für einen Beobachter, relativ zu dem sich der Stab bewegt, ist er kürzer.' },
        { test: v => Math.abs(v - 125) < .5, msg: 'Mit $γ$ multiplizieren ist falsch. Bewegte Längen sind kürzer: $L = L_0/γ$.' }
      ], hint: '$L = L_0/γ$.', solution: '$L = 100/1{,}25 = 80$ m' },
    { world: 'w2', mode: 'eigenzeit', q: 'Ein Raumschiff fliegt mit $0{,}8\\,c$ ($γ = 5/3$). Für die Crew dauert die Reise 3 Jahre. Wie lange dauert sie im Erdsystem?', unit: 'Jahre', answer: 5, tol: .05,
      checks: [
        { test: v => Math.abs(v - 3) < .05, msg: 'Das ist die Eigenzeit der Crew. Im Erdsystem ist die Zeit länger: $Δt = γ·Δt_0$.' },
        { test: v => Math.abs(v - 1.8) < .05, msg: 'Durch $γ$ teilen ist die falsche Richtung. Die bewegte Uhr geht langsamer, also misst die Erde **mehr** Zeit.' }
      ], hint: '$Δt = γ·Δt_0 = \\frac{5}{3}·3$ Jahre.', solution: '$Δt = \\frac{5}{3}·3 = 5$ Jahre' },
    { world: 'w2', mode: 'gamma', q: 'Umkehrung: Ein Raumschiff hat $γ = 2$. Mit welchem Bruchteil von $c$ fliegt es? Gib $v/c$ an.', unit: '', answer: Math.sqrt(3) / 2, tol: .005,
      checks: [
        { test: v => Math.abs(v - .5) < .01, msg: 'Setz in $v = c·\\sqrt{1 − 1/γ^2}$ ein: $1 − 1/4 = 0{,}75$.' },
        { test: v => Math.abs(v - 2) < .01, msg: '2 ist $γ$, gefragt ist $v/c$.' }
      ], hint: '$v/c = \\sqrt{1 − 1/γ^2}$.', solution: '$v/c = \\sqrt{1 − 1/4} = \\sqrt{0{,}75} ≈ 0{,}866$' }
  ];

  const DERIVATION = [
    'In RS1 ruht die Lichtuhr: $Δt\' = d/c$ ⇒ $d = c·Δt\'$. Das ist die Eigenzeit.',
    'In RS2 bewegt sich die Uhr: $s = v·Δt\'\'$, das Photon läuft $e = c·Δt\'\'$.',
    'Pythagoras: $s^2 + d^2 = e^2$ ⇒ $d^2 = e^2 − s^2$. ($d$ ist quer zur Bewegung und bleibt gleich.)',
    'Einsetzen: $(c·Δt\')^2 = (c·Δt\'\')^2 − (v·Δt\'\')^2$.',
    'Herausheben: $c^2·Δt\'^2 = Δt\'\'^2·(c^2 − v^2)$, dann **| : c²**.',
    'Teilen: $Δt\'^2 = Δt\'\'^2·(1 − v^2/c^2)$, dann **| √**.',
    '$Δt\' = Δt\'\'·\\sqrt{1 − v^2/c^2}$ ⇒ $Δt\'\' = Δt\'·γ$.'
  ];

  const EXPLAIN = [
    { world: 'w2', mode: 'lightclock', id: 'e1', q: 'Erkläre mit der Lichtuhr, warum eine bewegte Uhr langsamer geht.',
      keys: ['Im ruhenden System: $Δt\' = d/c$, das Photon läuft senkrecht.', 'Im bewegten System läuft das Photon schräg: $e = c·Δt\'\'$ ist länger als $d$.', 'Die Uhr bewegt sich in $Δt\'\'$ um $s = v·Δt\'\'$ weiter.', 'Pythagoras: $d^2 = e^2 − s^2$ ⇒ $Δt\'\' = γ·Δt\'$.', 'Die Eigenzeit $Δt\'$ ist die kleinste Zeit; für wen sich die Uhr bewegt, der misst länger.'] },
    { world: 'w2', mode: 'train', id: 'e2', q: 'Warum misst der Bahnsteig den Zug kürzer, obwohl sich im Zug nichts ändert?',
      keys: ['Im Zugsystem braucht der Bahnsteig die Zeit $Δt = L_0/v$; das messen zwei Uhren im Zug, also keine Eigenzeit.', 'Die Beobachterin am Bahnsteig erlebt Anfang und Ende am selben Ort: Ihre Uhr misst die Eigenzeit $Δt_0 = Δt/γ$.', 'Für sie ist der Zug $L = v·Δt_0 = L_0/γ$ lang.', 'Grund ist die Relativität der Gleichzeitigkeit: Zwei Ereignisse an verschiedenen Orten längs der Fahrtrichtung, die im Bahnhof gleichzeitig sind, sind im Zug nicht gleichzeitig.', '$L_0$ ist die Eigenlänge im Ruhesystem des Zuges und immer die größte Länge.'] }
  ];

  const GRADES = [[87.5, 'Sehr gut (1)'], [75, 'Gut (2)'], [62.5, 'Befriedigend (3)'], [50, 'Genügend (4)'], [0, 'Nicht genügend (5)']];
  const TOTAL = 31;

  registerMode('w2', 'boss', (root, ctx) => {
    const pts = {};
    const saved = (Store.data.parts['w2/boss'] || {}).pts || {};
    ctx.setHelp({ task: 'Schularbeit-Simulation zu Welt 2: γ, Zeitdilatation, Längenkontraktion.' });
    const max = {};
    let n = 0;
    const paper = h('div', { class: 'test-paper sheet' });
    paper.append(
      h('div', { class: 'test-head' },
        h('div', { class: 'pixel red' }, 'Schularbeit · Physik'),
        h('h2', {}, 'γ, Zeitdilatation & Längenkontraktion'),
        h('div', { class: 'test-meta' }, h('span', {}, 'Name: ', h('span', { class: 'hand-line' }, 'ich')), h('span', {}, 'Punkte: ', h('b', { class: 'pts-total' }, '0'), ' / ' + TOTAL))),
      h('p', { class: 'muted', html: rich('Falsche Antworten werden erklärt, du darfst nochmal. Beim 1. Versuch gibt es volle Punkte, danach weniger. Am Ende abgeben. Kontrollfrage bei jeder Aufgabe: **Relativ zu wem bewegt sich die Uhr? Der misst die längere Zeit.**') })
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
    function task(key, points, el, label, mode, world = 'w2') {
      n++;
      max[key] = points;
      const badge = h('span', { class: 'pbox' }, `__ / ${fmt(points)} P`);
      const wrap = h('section', { class: 'task' }, h('div', { class: 'task-h' }, h('span', { class: 'tnum pixel' }, n + '.'), h('span', { class: 'tlabel' }, label), badge), el);
      wrap.dataset.mode = mode;
      wrap.dataset.world = world;
      wrap.setPts = p => { pts[key] = p; Store.data.parts['w2/boss'] = { pts: Object.assign({}, pts) }; Store.save(); badge.textContent = `${fmt(p, 2)} / ${fmt(points)} P`; badge.classList.add(p >= points ? 'full' : p > 0 ? 'part' : 'zero'); update(); };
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
      const el = numq(Object.assign({}, c, { countReveal: false, onDone: (first, mis, revealed) => t.setPts(revealed ? 0 : mis === 0 ? 2 : mis === 1 ? 1 : .5) }));
      t = task('r' + i, 2, el, 'Rechenaufgabe', c.mode, c.world);
      paper.append(t);
    });

    paper.append(h('h3', { class: 'part-h' }, 'Teil C · Herleitung reproduzieren'));
    {
      const list = h('ol', { class: 'sort-list' });
      const order = shuffle(DERIVATION.map((_, i) => i));
      if (orderBad(order, [[0, 1]]) === -1) order.reverse();
      order.forEach(si => list.append(h('li', { class: 'sort-item', 'data-i': si },
        h('span', { class: 'grip', 'aria-label': 'Ziehen zum Verschieben', title: 'ziehen' }, '⋮⋮'),
        h('span', { class: 'num' }), h('div', { class: 'body', html: rich(DERIVATION[si]) }))));
      const fb = h('div');
      const check = h('button', { class: 'btn primary' }, 'Reihenfolge prüfen');
      const card = h('div', { class: 'q-card' }, h('div', { class: 'q-text', html: rich('Bringe die **7 Schritte** der Zeitdilatation in die richtige Reihenfolge.') }), list, check, fb);
      sortable(list, { onChange: () => { $$('.sort-item', list).forEach(x => x.classList.remove('ok', 'bad')); } });
      let derMistakes = 0, solvedDer = false;
      let t;
      check.addEventListener('click', () => {
        if (solvedDer) return;
        const items = $$('.sort-item', list);
        const cur = items.map(it => +it.dataset.i);
        items.forEach(x => x.classList.remove('ok', 'bad'));
        fb.innerHTML = '';
        const bad = orderBad(cur, [[0, 1]]); // Schritt 1 und 2 (RS1, RS2) dürfen tauschen
        if (bad === -1) {
          solvedDer = true;
          items.forEach(x => x.classList.add('ok'));
          list.classList.add('locked');
          check.disabled = true;
          const p = derMistakes === 0 ? 6 : derMistakes === 1 ? 4 : derMistakes === 2 ? 2 : 1;
          t.setPts(p);
          stamp(card, true); Sound.play('ok');
          fb.append(feedback(true, { title: 'Herleitung vollständig!', body: `Richtig geordnet. ${p} von 6 Punkten.` }));
        } else {
          derMistakes++;
          items.forEach((x, i) => { if (i < bad) x.classList.add('ok'); });
          items[bad].classList.add('bad');
          stamp(card, false); Sound.play('no');
          ctx.setHelp({ answer: 'Meine Reihenfolge: ' + cur.map(si => plain(DERIVATION[si])).join(' | '), feedback: `Schritt ${bad + 1} passt noch nicht.` });
          fb.append(feedback(false, { title: `Schritt ${bad + 1} passt noch nicht.`, body: 'Jeder Schritt darf nur verwenden, was vorher schon dasteht. Fang mit der ruhenden Uhr an und höre mit $γ$ auf.', hint: 'Welcher Schritt ist die Ausgangsgleichung im ruhenden System?' }));
        }
      });
      t = task('d0', 6, card, 'Herleitung', 'derive', 'w2');
      if (saved['d0'] !== undefined) { check.disabled = true; list.classList.add('locked'); }
      paper.append(t);
    }

    paper.append(h('h3', { class: 'part-h' }, 'Teil D · Erklären'));
    EXPLAIN.forEach((e, i) => {
      let t;
      const ta = h('textarea', { class: 'answer', id: 'boss2-' + e.id, placeholder: 'Schreib hier deine Erklärung (wie bei der Schularbeit) …' });
      ta.value = Progress.draft('w2-boss-' + e.id);
      ta.addEventListener('input', () => Progress.draft('w2-boss-' + e.id, ta.value));
      const reveal = h('button', { class: 'btn small' }, 'Musterlösung zeigen');
      const sol = h('div', { class: 'stack-s', hidden: true });
      const checks = e.keys.map((k, j) => {
        const id = `boss2-${e.id}-k${j}`;
        const cb = h('input', { type: 'checkbox', id });
        return { cb, row: h('label', { class: 'key-row', for: id }, cb, h('span', { html: rich(k) })) };
      });
      const rate = h('button', { class: 'btn small primary' }, 'Punkte übernehmen');
      sol.append(h('div', { class: 'pixel ink' }, 'Musterlösung: Diese Punkte sollten vorkommen'), ...checks.map(c => c.row),
        h('p', { class: 'muted' }, 'Hak ehrlich ab, was in deiner Erklärung steckt (sinngemäß reicht).'), rate);
      // Musterlösung erst nach eigenem Text (Lernen statt Abhaken)
      const MIN_TEXT = 40;
      const needText = h('p', { class: 'muted' }, `Erst selbst erklären: Die Musterlösung kommt ab ${MIN_TEXT} Zeichen eigenem Text.`);
      const gate = () => { const ok = ta.value.trim().length >= MIN_TEXT; reveal.disabled = !ok; needText.hidden = ok || !sol.hidden; };
      ta.addEventListener('input', gate);
      reveal.addEventListener('click', () => { if (ta.value.trim().length < MIN_TEXT) return; sol.hidden = false; reveal.hidden = true; needText.hidden = true; Sound.play('click'); });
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
      const el = h('div', { class: 'q-card' }, h('div', { class: 'q-text', html: rich(e.q) }), ta, h('div', { class: 'row' }, reveal), needText, sol);
      gate();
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
        const key = Object.keys(max)[$$('.task', paper).indexOf(t)];
        if (pts[key] < max[key]) {
          const w = t.dataset.world || 'w2';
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
            const mode = WORLDS[w].modes.find(x => x.id === m);
            return h('button', { class: 'btn small', onclick: () => Router.go(w + '-' + m) }, `Welt ${WORLDS[w].num}: ${mode ? mode.title : m}`);
          }))) : h('p', {}, 'Keine Schwachstellen. Stark!')));
      const st = h('div', { class: 'stamp stay' + (pct >= 50 ? '' : ' no') }, pct >= 50 ? grade.split(' (')[0].toUpperCase() : 'NOCHMAL!');
      $('.grade-card', result).append(st);
      submit.disabled = true;
      Progress.clearPart('w2', 'boss');
      ctx.finish(stars, `Schularbeit abgegeben: ${fmt(got, 2)} von ${TOTAL} Punkten (${grade}). Der Spickzettel ist jetzt freigeschaltet.`);
      result.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
    });

    root.append(paper, status, submit, result);
    update();
  });
})();
