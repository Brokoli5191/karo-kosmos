'use strict';
/* =====================================================================
   Welt 8 · Modus 9: Boss – Schularbeit
   Teil A Multiple Choice (je 1 P), Teil B Rechnen (je 2 P),
   Teil C Herleitung (6 P), Teil D Erklären (je 3 P) – 35 Punkte.
   Eine Aufgabe pro Seite. Ca. 20 % Wiederholung (Welt 1 und 2).
   ===================================================================== */
(() => {
  const MC = [
    { world: 'w8', mode: 'comic', q: 'Was ist ein Inertialsystem?',
      opts: [
        { t: 'Ein Bezugssystem, in dem ein kräftefreier Körper ruht oder sich geradlinig gleichförmig bewegt.', ok: true, why: 'Genau: Dort gilt Newton 1. Es ist unbeschleunigt und dreht sich nicht.' },
        { t: 'Ein Bezugssystem, das gegenüber der Erdoberfläche ruht und sich überhaupt nicht bewegt, auch nicht gleichförmig.', why: '„Ruhen“ ist relativ. Auch gleichförmig bewegte Systeme sind Inertialsysteme – und die Erdoberfläche ist selbst nur näherungsweise eins.' },
        { t: 'Ein Bezugssystem, in dem man Scheinkräfte wie die Zentrifugalkraft braucht.', why: 'Umgekehrt: Scheinkräfte braucht man gerade in beschleunigten und rotierenden Systemen.' }
      ], hint: 'Newton 1.' },
    { world: 'w8', mode: 'drehscheibe', q: 'Eine Kugel kreist reibungsfrei an einem Faden, dann reißt der Faden. Wie bewegt sie sich danach, von außen (im Inertialsystem) betrachtet?',
      opts: [
        { t: 'Geradlinig in Richtung der Tangente.', ok: true, why: 'Ohne Kraft geradeaus – in der Richtung, in die sie sich beim Reißen bewegt hat.' },
        { t: 'Geradlinig nach außen, weg von der Mitte.', why: 'Nach außen zieht sie nichts. Sie behält ihre tangentiale Geschwindigkeit.' },
        { t: 'Auf einer Spirale langsam nach außen.', why: 'Eine gekrümmte Bahn bräuchte eine Kraft. Von außen gibt es keine.' }
      ], hint: 'Newton 1.' },
    { world: 'w8', mode: 'kraefte', q: 'Welche Aussage über die Zentrifugalkraft stimmt?',
      opts: [
        { t: 'Sie ist eine Scheinkraft und tritt nur im mitrotierenden System auf.', ok: true, why: 'Genau: kein Verursacher, keine Gegenkraft, im Inertialsystem gibt es sie nicht.' },
        { t: 'Sie ist die Gegenkraft (Newton 3) zur Zentripetalkraft.', why: 'Gegenkräfte wirken auf einen anderen Körper. Die Zentrifugalkraft hat keinen Wechselwirkungspartner.' },
        { t: 'Sie wirkt im Inertialsystem auf jeden kreisenden Körper nach außen.', why: 'Im Inertialsystem gibt es nur die Kraft zur Mitte (Zentripetalkraft).' }
      ], hint: 'Wer übt sie aus?' },
    { world: 'w8', mode: 'wetter', q: 'Wie dreht sich ein Tiefdruckgebiet auf der Südhalbkugel, von oben auf die Wetterkarte gesehen?',
      opts: [
        { t: 'Im Uhrzeigersinn.', ok: true, why: 'Auf der Südhalbkugel lenkt Coriolis nach links ab – der Wirbel dreht im Uhrzeigersinn.' },
        { t: 'Gegen den Uhrzeigersinn.', why: 'Das gilt für die Nordhalbkugel.' },
        { t: 'Gar nicht, dort fehlt die Corioliskraft.', why: 'Die gibt es auch im Süden, nur mit umgekehrter Ablenkung.' }
      ], hint: 'Südhalbkugel: Ablenkung nach links.' },
    { world: 'w8', mode: 'wetter', q: 'Was weist das Foucault-Pendel (Paris, 1851) nach?',
      opts: [
        { t: 'Die Drehung der Erde um ihre Achse.', ok: true, why: 'Die Schwingungsebene bleibt, der Boden dreht sich darunter weg.' },
        { t: 'Die Kugelgestalt der Erde.', why: 'Die war längst bekannt. Das Pendel zeigt die Drehung.' },
        { t: 'Den Lauf der Erde um die Sonne.', why: 'Das Pendel zeigt die Drehung um die eigene Achse, nicht den Umlauf um die Sonne.' }
      ], hint: 'Was dreht sich unter dem Pendel?' },
    { world: 'w1', mode: 'sorter', q: 'Wie lautet das **1. Postulat** der speziellen Relativitätstheorie (Relativitätsprinzip)?',
      opts: [
        { t: 'Die Naturgesetze sind in allen Inertialsystemen gleich.', ok: true, why: 'Genau. Kein Experiment kann eine „absolute“ Geschwindigkeit messen.' },
        { t: 'Die Lichtgeschwindigkeit ist in allen Inertialsystemen gleich.', why: 'Das ist Postulat 2.' },
        { t: 'Es gibt ein absolut ruhendes Bezugssystem: den Äther.', why: 'Genau das wurde nach Michelson-Morley aufgegeben.' }
      ], hint: 'Relativitätsprinzip.' },
    { world: 'w1', mode: 'comic', q: 'Im Äther-Bild galt für Licht die Galilei-Addition $u′ = u − v$. Welche Geschwindigkeit hätte Licht relativ zur Erde, wenn es in Bewegungsrichtung der Erde läuft (Erde mit $v$ durch den ruhenden Äther)?',
      opts: [
        { t: '$c − v$', ok: true, why: 'Relativ zum Äther läuft das Licht mit $c$, die Erde fährt mit $v$ hinterher: $u′ = c − v$. Gemessen wurde aber $c$ (Postulat 2).' },
        { t: '$c + v$', why: '$c + v$ gilt für Licht, das gegen die Bewegungsrichtung der Erde läuft.' },
        { t: '$c$', why: 'Das ist das Ergebnis nach Einstein – nicht die Erwartung im Äther-Bild.' }
      ], hint: 'Setz $u = c$ in $u′ = u − v$ ein.' },
    { world: 'w1', mode: 'labor', q: 'Was ergab das Michelson-Morley-Experiment 1887?',
      opts: [
        { t: 'Ein Nullresultat: kein messbarer Ätherwind.', ok: true, why: 'Erwartet waren etwa 0,4 Streifen, gemessen höchstens etwa 0,02.' },
        { t: 'Den erwarteten Ätherwind von 30 km/s.', why: '30 km/s war die Erwartung (Bahngeschwindigkeit der Erde). Gemessen wurde fast nichts.' },
        { t: 'Dass sich die Erde nicht um die Sonne bewegt.', why: 'Die Bewegung der Erde war unbestritten. Es fehlte nur der Ätherwind.' }
      ], hint: 'Das Experiment ist berühmt, weil die Erwartung nicht eintraf.' }
  ];

  const CALC = [
    { world: 'w8', mode: 'rechnen', q: 'Ein Plattenspieler dreht sich mit 45 Umdrehungen pro Minute. Berechne seine Winkelgeschwindigkeit $ω$ in 1/s.', unit: '1/s', answer: 2 * Math.PI * 45 / 60,
      checks: [
        { value: 2 * Math.PI * 45, msg: '45 Umdrehungen pro **Minute**: Erst $T = \\frac{60\\,\\text{s}}{45} ≈ 1{,}33\\,\\text{s}$, dann $ω = \\frac{2π}{T}$.' },
        { value: .75, msg: 'Das sind die Umdrehungen pro Sekunde. Mal $2π$: $ω = 2π·0{,}75\\,\\text{1/s}$.' }
      ], hint: '$T = \\frac{60\\,\\text{s}}{45}$, dann $ω = \\frac{2π}{T}$.', solution: '$T = \\frac{60\\,\\text{s}}{45} ≈ 1{,}33\\,\\text{s}$, $ω = \\frac{2π}{T} ≈ 4{,}71\\,\\text{1/s}$' },
    { world: 'w8', mode: 'drehscheibe', q: 'Das Wiener Riesenrad im Prater hat einen Durchmesser von rund $61\\,\\text{m}$ und braucht (ohne anzuhalten) etwa $255\\,\\text{s}$ für eine Umdrehung. Wie schnell bewegt sich eine Gondel? Gib $v$ in m/s an.', unit: 'm/s', answer: Math.PI * 61 / 255,
      checks: [
        { value: 2 * Math.PI * 61 / 255, msg: 'Mit dem Durchmesser gerechnet. $v = \\frac{2π·r}{T}$ mit $r = 30{,}5\\,\\text{m}$.' },
        { value: 30.5 / 255, msg: 'Da fehlt das $2π$: Eine Runde ist der Umfang $2π·r$.' }
      ], hint: '$r = \\frac{61\\,\\text{m}}{2}$, $v = \\frac{2π·r}{T}$.', solution: '$r = 30{,}5\\,\\text{m}$, $v = \\frac{2π·30{,}5\\,\\text{m}}{255\\,\\text{s}} ≈ 0{,}75\\,\\text{m/s}$ – das sind die 2,7 km/h, die für das Riesenrad angegeben werden.' },
    { world: 'w8', mode: 'kraefte', q: 'Ein Auto ($m = 1200\\,\\text{kg}$) fährt mit $54\\,\\text{km/h}$ durch eine flache Kurve mit $r = 75\\,\\text{m}$. Wie groß ist die Zentripetalkraft? Gib $F$ in N an.', unit: 'N', answer: 3600,
      checks: [
        { value: 1200 * 54 * 54 / 75, msg: '$v$ in m/s umrechnen: $54\\,\\text{km/h} = 15\\,\\text{m/s}$.' },
        { value: 1200 * 15 / 75, msg: 'Das Quadrat fehlt: $F = \\frac{m·v^2}{r}$.' }
      ], hint: '$54\\,\\text{km/h} = 15\\,\\text{m/s}$, dann $F = \\frac{m·v^2}{r}$.', solution: '$F = \\frac{1200\\,\\text{kg}·(15\\,\\text{m/s})^2}{75\\,\\text{m}} = 3600\\,\\text{N}$' },
    { world: 'w8', mode: 'wetter', q: 'Am Nordpol fährt ein Zug ($m = 400\\,\\text{t}$) mit $72\\,\\text{km/h}$ waagrecht. Wie groß ist die Corioliskraft auf den Zug ($ω_{Erde} = 7{,}27·10^{−5}\\,\\text{1/s}$)? Gib $F$ in N an.', unit: 'N', answer: 2 * 4e5 * 20 * 7.27e-5,
      checks: [
        { value: 4e5 * 20 * 7.27e-5, msg: 'Der Faktor 2 fehlt: $F = 2·m·v·ω$.' },
        { value: 2 * 4e5 * 72 * 7.27e-5, msg: '$v$ in m/s: $72\\,\\text{km/h} = 20\\,\\text{m/s}$.' },
        { value: 2 * 400 * 20 * 7.27e-5, msg: 'Masse in kg: $400\\,\\text{t} = 400\\,000\\,\\text{kg}$.' }
      ], hint: 'Am Pol ist $v ⟂ ω$: $F = 2·m·v·ω$ mit kg und m/s.', solution: '$F = 2·400\\,000\\,\\text{kg}·20\\,\\text{m/s}·7{,}27·10^{−5}\\,\\text{1/s} ≈ 1163\\,\\text{N}$' },
    { world: 'w1', mode: 'comic', q: 'Ein Zug fährt mit $v = 90\\,\\text{km/h}$. Ein Fahrgast geht im Zug mit $5\\,\\text{km/h}$ nach vorne (relativ zum Zug). Wie schnell ist er relativ zum Bahnsteig? Gib $u$ in km/h an.', unit: 'km/h', answer: 95,
      checks: [
        { value: 85, msg: 'Er geht in Fahrtrichtung: aus $u′ = u − v$ folgt $u = u′ + v$.' },
        { value: 5, msg: 'Das ist die Geschwindigkeit relativ zum Zug.' }
      ], hint: '$u = u′ + v$.', solution: '$u = u′ + v = 5\\,\\text{km/h} + 90\\,\\text{km/h} = 95\\,\\text{km/h}$' },
    { world: 'w2', mode: 'gamma', q: 'Wiederholung Welt 2: Berechne den Gamma-Faktor $γ = \\frac{1}{\\sqrt{1 − v^2/c^2}}$ für $v = 0{,}8\\,c$.', unit: '', answer: 5 / 3,
      checks: [
        { value: .6, msg: '0,6 ist $\\sqrt{1 − 0{,}64} = \\frac{1}{γ}$. Kehrwert nehmen.' },
        { value: 25 / 9, msg: 'Das ist $γ^2$. Wurzel nicht vergessen.' }
      ], hint: '$1 − 0{,}64 = 0{,}36$.', solution: '$γ = \\frac{1}{\\sqrt{0{,}36}} = \\frac{1}{0{,}6} ≈ 1{,}67$' }
  ];

  const DERIV = {
    q: 'Herleitung: Ein Körper ($m$) läuft auf einem Kreis mit Radius $r$ in der Umlaufdauer $T$. Bring die Schritte so in eine Reihenfolge, dass jeder Schritt nur verwendet, was vorher schon dasteht – von $T$ über $v = ω·r$ bis $F = m·ω^2·r$.',
    steps: [
      { t: 'Ein Umlauf: Weg $s = 2π·r$ in der Umlaufdauer $T$.', deps: [] },
      { t: 'Bahngeschwindigkeit: $v = \\frac{s}{T} = \\frac{2π·r}{T}$.', deps: [0] },
      { t: 'Winkelgeschwindigkeit: $ω = \\frac{2π}{T}$.', deps: [0] },
      { t: 'Also $v = ω·r$.', deps: [1, 2] },
      { t: 'Zentripetalkraft im Inertialsystem: $F = \\frac{m·v^2}{r}$.', deps: [] },
      { t: 'Einsetzen und kürzen: $F = \\frac{m·(ω·r)^2}{r} = m·ω^2·r$.', deps: [3, 4] }
    ]
  };

  const EXPLAIN = [
    { world: 'w8', mode: 'drehscheibe', id: 'e1', q: 'Erkläre: Eine Kugel wird auf einer Drehscheibe losgelassen (reibungsfrei). Warum fliegt sie von außen betrachtet tangential geradeaus, während sie für jemanden, der auf der Scheibe mitfährt, nach außen driftet?',
      keys: ['Von außen (Inertialsystem) wirkt nach dem Loslassen keine waagrechte Kraft.', 'Newton 1: Die Kugel behält ihre Geschwindigkeit $v = ω·r$ – tangential, geradlinig gleichförmig.', 'Mitrotierend ist dieselbe Bewegung eine gekrümmte Bahn nach außen (die Scheibe dreht sich unter der Kugel weiter).', 'Dort erklärt man sie mit Scheinkräften: Zentrifugalkraft nach außen und Corioliskraft zur Seite.'] },
    { world: 'w8', mode: 'wetter', id: 'e2', q: 'Erkläre, warum Tiefdruckgebiete auf der Nordhalbkugel gegen den Uhrzeigersinn drehen – und was auf der Südhalbkugel anders ist.',
      keys: ['Luft strömt vom hohen zum tiefen Druck, also zum Tief hin.', 'Die Erde dreht sich; im rotierenden System lenkt die Corioliskraft bewegte Luft ab – auf der Nordhalbkugel nach rechts.', 'Die einströmende, nach rechts abgelenkte Luft kreist gegen den Uhrzeigersinn um das Tief.', 'Südhalbkugel: Ablenkung nach links, Tiefs drehen im Uhrzeigersinn; am Äquator gibt es keine waagrechte Ablenkung.'] },
    { world: 'w8', mode: 'kraefte', id: 'e3', q: 'Erkläre den Unterschied zwischen Zentripetalkraft und Zentrifugalkraft.',
      keys: ['Zentripetalkraft: im Inertialsystem die resultierende Kraft zur Mitte, die den Körper auf der Kreisbahn hält.', 'Sie wird von einer echten Kraft geliefert (Seil, Reibung, Normalkraft, Gravitation): $F = \\frac{m·v^2}{r}$.', 'Zentrifugalkraft: Scheinkraft im mitrotierenden System, nach außen, gleich groß ($m·ω^2·r$).', 'Sie hat keinen Verursacher und keine Gegenkraft; im Inertialsystem gibt es sie nicht.'] }
  ];

  const GRADES = [[87.5, 'Sehr gut (1)'], [75, 'Gut (2)'], [62.5, 'Befriedigend (3)'], [50, 'Genügend (4)'], [0, 'Nicht genügend (5)']];
  /* Aufgabenliste: Schlüssel, Punkte, Teil */
  const TASKS = [
    ...MC.map((m, i) => ({ key: 'mc' + i, pts: 1, part: 'A', label: 'Teil A · Multiple Choice', data: m })),
    ...CALC.map((c, i) => ({ key: 'r' + i, pts: 2, part: 'B', label: 'Teil B · Rechnen', data: c })),
    { key: 'd0', pts: 6, part: 'C', label: 'Teil C · Herleitung', data: { world: 'w8', mode: 'kreis' } },
    ...EXPLAIN.map((e, i) => ({ key: 'e' + i, pts: 3, part: 'D', label: 'Teil D · Erklären', data: e }))
  ];
  const TOTAL = TASKS.reduce((a, t) => a + t.pts, 0);

  function render(root, ctx) {
    const P0 = Store.data.parts['w8/boss'] || {};
    const pts = Object.assign({}, P0.pts || {});
    let submitted = false;
    const steps = W8.steps({ label: 'Aufgabe', total: TASKS.length, onPos: p => save(p) });
    const save = pos => { Store.data.parts['w8/boss'] = { pts: Object.assign({}, pts), pos: pos == null ? steps.index : pos }; Store.save(); };
    ctx.setHelp({ task: 'Schularbeit-Simulation: Bezugssysteme, Inertialsysteme, Scheinkräfte, Corioliskraft (dazu Wiederholung aus Welt 1 und 2).', values: {} });
    const total = h('b', { class: 'pts-total' }, '0');
    const paper = h('div', { class: 'test-paper sheet' },
      h('div', { class: 'test-head' },
        h('div', { class: 'pixel red' }, 'Schularbeit · Physik'),
        h('h2', {}, 'Bezugssysteme & Coriolis'),
        h('div', { class: 'test-meta' }, h('span', {}, 'Name: ', h('span', { class: 'hand-line' }, 'ich')), h('span', {}, 'Punkte: ', total, ' / ' + TOTAL))),
      h('p', { class: 'muted', html: rich('Eine Aufgabe pro Seite. Falsche Antworten werden erklärt, du darfst nochmal – beim 1. Versuch volle Punkte, danach weniger. Das Formelheft ist erlaubt (Knopf oben). Am Ende abgeben.') }),
      steps.el);
    const submit = h('button', { class: 'btn primary block', type: 'button', disabled: true }, 'Schularbeit abgeben');
    const status = h('p', { class: 'muted center' });
    const result = h('div');
    root.append(paper, status, submit, result);

    function update() {
      const got = Object.values(pts).reduce((a, b) => a + (b || 0), 0);
      total.textContent = fmt(got, 2);
      const open = TASKS.filter(t => pts[t.key] === undefined).length;
      submit.disabled = open > 0 || submitted;
      status.textContent = submitted ? 'Abgegeben.' : open ? `Noch ${open} Aufgabe${open === 1 ? '' : 'n'} offen.` : 'Alles bearbeitet. Du kannst abgeben.';
    }
    const badge = (t, p) => h('span', { class: 'pbox' + (p === undefined ? '' : p >= t.pts ? ' full' : p > 0 ? ' part' : ' zero') }, `${p === undefined ? '__' : fmt(p, 2)} / ${fmt(t.pts)} P`);
    function frame(t, card) {
      card.insertBefore(h('div', { class: 'task-h' }, h('span', { class: 'tlabel' }, t.label + (t.data.world !== 'w8' ? ` (Wiederholung Welt ${t.data.world.slice(1)})` : '')), badge(t, pts[t.key])), card.firstChild);
      return card;
    }
    function setPts(i, p) {
      const t = TASKS[i];
      if (pts[t.key] !== undefined) return;
      pts[t.key] = Math.round(p * 10) / 10;
      const b = steps.cards[i] && steps.cards[i].querySelector('.pbox');
      if (b) b.replaceWith(badge(t, pts[t.key]));
      save(); update();
      const next = TASKS.findIndex(x => pts[x.key] === undefined);
      if (next >= 0 && next >= steps.count) steps.add(liveCard(next));
    }

    function liveCard(i) {
      const t = TASKS[i], d = t.data;
      if (t.part === 'A') return frame(t, mcq({ q: d.q, opts: d.opts, hint: d.hint, onDone: (f, mis) => setPts(i, mis === 0 ? 1 : mis === 1 ? .5 : 0) }));
      if (t.part === 'B') return frame(t, numq({ q: d.q, unit: d.unit, answer: d.answer, checks: W8.checksOf(d.checks), hint: d.hint, solution: d.solution, countReveal: false, onDone: (f, mis, revealed) => setPts(i, revealed ? 0 : mis === 0 ? 2 : mis === 1 ? 1 : .5) }));
      if (t.part === 'C') return frame(t, derivCard(i));
      return frame(t, explainCard(i));
    }
    function doneCard(i) {
      const t = TASKS[i], d = t.data, p = pts[t.key];
      let card;
      if (t.part === 'A') card = W8.solvedMcq(d);
      else if (t.part === 'B') card = W8.solvedNum(d);
      else if (t.part === 'C') card = W8.solvedCard({ q: DERIV.q, answer: DERIV.steps.map((s, k) => `${k + 1}. ${s.t}`).join(' '), why: 'Jeder Schritt steht nach seinen Voraussetzungen.' });
      else card = W8.solvedCard({ q: d.q, answer: '', why: 'Musterlösung: ' + d.keys.join(' · ') });
      card.querySelector('.fb-h').textContent = `Bearbeitet: ${fmt(p, 2)} von ${fmt(t.pts)} Punkten`;
      return frame(t, card);
    }

    function derivCard(i) {
      const deps = DERIV.steps.map(s => s.deps);
      const card = qcard({ q: DERIV.q, ctx: { options: DERIV.steps.map(s => s.t) } });
      const list = h('ol', { class: 'sort-list', 'aria-label': 'Rechenschritte' });
      const order = shuffle(DERIV.steps.map((_, k) => k));
      if (KKRot.depBad(order, deps) === -1) order.reverse();
      order.forEach(si => list.append(h('li', { class: 'sort-item', 'data-i': si },
        h('span', { class: 'grip', 'aria-label': 'Ziehen zum Verschieben', title: 'ziehen' }, '⋮⋮'),
        h('span', { class: 'num' }), h('div', { class: 'body', html: rich(DERIV.steps[si].t) }))));
      const fb = h('div', { class: 'stack-s' });
      const check = h('button', { class: 'btn primary', type: 'button' }, 'Reihenfolge prüfen');
      card.add(h('p', { class: 'muted' }, 'Am Griff ⋮⋮ ziehen – oder einen Schritt antippen und dann die Stelle, an die er soll.'), list, h('div', { class: 'row' }, check), fb);
      sortable(list, { onChange: () => $$('.sort-item', list).forEach(x => x.classList.remove('ok', 'bad')) });
      let mis = 0, done = false;
      check.addEventListener('click', () => {
        if (done) return;
        const items = $$('.sort-item', list), cur = items.map(it => +it.dataset.i);
        items.forEach(x => x.classList.remove('ok', 'bad'));
        fb.innerHTML = '';
        const bad = KKRot.depBad(cur, deps);
        const said = cur.map((si, k) => `${k + 1}. ${plain(DERIV.steps[si].t)}`).join(' | ');
        if (bad === -1) {
          done = true;
          items.forEach(x => x.classList.add('ok'));
          list.classList.add('locked'); check.disabled = true;
          const p = mis === 0 ? 6 : mis === 1 ? 4 : mis === 2 ? 2 : 1;
          card._ask.tries.push({ t: said, ok: true });
          askCtx(card, { solved: true, feedback: 'Richtige Reihenfolge.' });
          fb.append(feedback(true, { title: 'Herleitung vollständig!', body: `${p} von 6 Punkten.` }));
          stamp(card, true); Sound.play('ok');
          setPts(i, p);
          return;
        }
        mis++;
        for (let k = 0; k < bad; k++) items[k].classList.add('ok');
        items[bad].classList.add('bad');
        card._ask.tries.push({ t: said, ok: false });
        askCtx(card, { feedback: `Schritt ${bad + 1} braucht etwas, das noch nicht dasteht.` });
        fb.append(feedback(false, { title: `Schritt ${bad + 1} passt hier noch nicht.`, body: 'Jeder Schritt darf nur verwenden, was vorher schon dasteht. Fang beim Umlauf an und hör mit $F = m·ω^2·r$ auf.', hint: 'Welche Schritte brauchen gar nichts Vorheriges?' }));
        stamp(card, false); Sound.play('no');
      });
      return card;
    }
    function explainCard(i) {
      const e = TASKS[i].data;
      const card = qcard({ q: e.q });
      const ta = h('textarea', { class: 'answer', id: 'boss8-' + e.id, placeholder: 'Schreib hier deine Erklärung (wie bei der Schularbeit) …' });
      ta.value = Progress.draft('w8-boss-' + e.id);
      ta.addEventListener('input', () => Progress.draft('w8-boss-' + e.id, ta.value));
      const reveal = h('button', { class: 'btn small', type: 'button' }, 'Musterlösung zeigen');
      const sol = h('div', { class: 'stack-s', hidden: true });
      const checks = e.keys.map((kk, j) => {
        const id = `boss8-${e.id}-k${j}`;
        const cb = h('input', { type: 'checkbox', id });
        return { cb, row: h('label', { class: 'key-row', for: id }, cb, h('span', { html: rich(kk) })) };
      });
      const rate = h('button', { class: 'btn small primary', type: 'button' }, 'Punkte übernehmen');
      sol.append(h('div', { class: 'pixel ink' }, 'Musterlösung: Diese Punkte sollten vorkommen'), ...checks.map(c => c.row),
        h('p', { class: 'muted' }, 'Hak ehrlich ab, was in deiner Erklärung steckt (sinngemäß reicht).'), rate);
      const MIN_TEXT = 40;
      const needText = h('p', { class: 'muted' }, `Erst selbst erklären: Die Musterlösung kommt ab ${MIN_TEXT} Zeichen eigenem Text.`);
      const gate = () => { const ok = ta.value.trim().length >= MIN_TEXT; reveal.disabled = !ok; needText.hidden = ok || !sol.hidden; };
      ta.addEventListener('input', gate);
      reveal.addEventListener('click', () => {
        if (ta.value.trim().length < MIN_TEXT) return;
        sol.hidden = false; reveal.hidden = true; needText.hidden = true; Sound.play('click');
        askCtx(card, { tries: [{ t: ta.value.trim(), ok: null }], feedback: 'Musterlösung: ' + e.keys.map(plain).join(' · ') });
      });
      rate.addEventListener('click', () => {
        const got = checks.filter(c => c.cb.checked).length;
        checks.forEach(c => { c.cb.disabled = true; });
        rate.disabled = true; ta.disabled = true;
        const missing = checks.filter(c => !c.cb.checked);
        sol.append(feedback(got === e.keys.length, {
          title: got === e.keys.length ? 'Vollständig!' : `${got} von ${e.keys.length} Punkten drin.`,
          body: missing.length ? 'Das fehlte noch: ' + missing.map(c => c.row.textContent).join(' · ') : 'Alle Kernpunkte erklärt.',
          hint: missing.length ? 'Lies die fehlenden Punkte nochmal und formuliere sie in eigenen Worten.' : ''
        }));
        askCtx(card, { solved: true });
        setPts(i, got / e.keys.length * 3);
      });
      card.add(ta, h('div', { class: 'row' }, reveal), needText, sol);
      gate();
      return card;
    }

    submit.addEventListener('click', () => {
      if (submitted) return;
      submitted = true;
      const got = Object.values(pts).reduce((a, b) => a + b, 0);
      const pct = 100 * got / TOTAL;
      const grade = GRADES.find(g => pct >= g[0])[1];
      const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : 1;
      const weak = new Map();
      for (const t of TASKS) {
        if (pts[t.key] >= t.pts) continue;
        const w = WORLDS[t.data.world];
        const m = w && w.modes.find(x => x.id === t.data.mode && x.render);
        if (m) weak.set(`${t.data.world}-${t.data.mode}`, `Welt ${w.num}: ${m.title}`);
      }
      result.innerHTML = '';
      const card = h('div', { class: 'sheet stack grade-card', style: { position: 'relative' } },
        h('h2', {}, 'Ergebnis'),
        h('div', { class: 'big-num' }, `${fmt(got, 2)} / ${TOTAL} Punkte · ${fmt(pct, 0)} %`),
        h('div', { class: 'grade pixel' }, grade),
        h('p', { class: 'muted' }, 'Notenschlüssel nur als Beispiel (87,5 / 75 / 62,5 / 50 %). Deine Lehrkraft legt ihren eigenen fest.'),
        weak.size ? h('div', { class: 'stack-s' }, h('span', { class: 'pixel' }, 'Zum Wiederholen:'),
          h('div', { class: 'row' }, ...[...weak].map(([go, label]) => h('button', { class: 'btn small', type: 'button', onclick: () => Router.go(go) }, label)))) : h('p', {}, 'Keine Schwachstellen. Stark!'),
        h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { Sound.play('click'); Router.render(); } }, 'Nochmal schreiben')));
      card.append(h('div', { class: 'stamp stay' + (pct >= 50 ? '' : ' no') }, pct >= 50 ? grade.split(' (')[0].toUpperCase() : 'NOCHMAL!'));
      result.append(card);
      update();
      Progress.clearPart('w8', 'boss');
      ['e1', 'e2', 'e3'].forEach(id => { if (Store.data.drafts['w8-boss-' + id]) Progress.draft('w8-boss-' + id, ''); });
      ctx.finish(stars, `Schularbeit abgegeben: ${fmt(got, 2)} von ${TOTAL} Punkten (${grade}). Der Spickzettel ist jetzt freigeschaltet.`);
      result.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
    });

    // Aufbau: erledigte Aufgaben (Punkte gibt es nur der Reihe nach) als Rückblick, dann die erste offene
    TASKS.forEach((t, i) => { if (pts[t.key] !== undefined) steps.add(doneCard(i)); });
    const firstOpen = TASKS.findIndex(t => pts[t.key] === undefined);
    if (firstOpen >= 0) steps.add(liveCard(firstOpen));
    steps.show(Number.isInteger(P0.pos) ? clamp(P0.pos, 0, steps.count - 1) : steps.count - 1, false);
    update();
  }
  render.data = { MC, CALC, DERIV, EXPLAIN, TASKS, TOTAL, GRADES };
  registerMode('w8', 'boss', render);
})();
