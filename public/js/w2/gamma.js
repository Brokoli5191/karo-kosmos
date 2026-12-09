'use strict';
/* =====================================================================
   Welt 2 · Modus 3: γ-Werkstatt
   Interaktive γ(v)-Kurve, Wertetabelle, Rechen- und Umkehr-Aufgaben,
   alle Grenzfälle, Alltagszahlen als Bonus.
   ===================================================================== */
(() => {
  const C = 3e8;
  const TABLE = [
    [.1, 1.005], [.5, 1.155], [.6, 1.25], [.8, 1.667], [.866, 2],
    [.9, 2.294], [.95, 3.203], [.99, 7.089], [.999, 22.37]
  ];

  const TASKS = [
    { type: 'mc', q: 'Schätze ohne Taschenrechner: Wie groß ist $γ = \\frac{1}{\\sqrt{1 − v^2/c^2}}$ bei $v = 0{,}8\\,c$ ungefähr?',
      opts: [
        { t: 'etwa 1,67', ok: true, why: '$1 − 0{,}8^2 = 0{,}36$, $\\sqrt{0{,}36} = 0{,}6$, also $γ = 1/0{,}6 = 1{,}667$.' },
        { t: 'etwa 1,25', why: '1,25 gehört zu $v = 0{,}6\\,c$. Bei 0,8c ist der Effekt stärker.' },
        { t: 'etwa 5', why: 'Das wäre schon fast $v = 0{,}98\\,c$. Bei 0,8c ist $γ$ noch unter 2.' }
      ], hint: '$γ = 1/\\sqrt{1 − 0{,}64}$.' },
    { type: 'num', q: 'Berechne $γ = \\frac{1}{\\sqrt{1 − v^2/c^2}}$ für $v = 0{,}6\\,c$.', answer: 1.25, tol: .005, unit: '',
      checks: [
        { test: v => Math.abs(v - .8) < .005, msg: '0,8 ist $\\sqrt{1 − v^2/c^2}$, also $1/γ$. $γ$ ist der Kehrwert.' },
        { test: v => Math.abs(v - 1.5625) < .005, msg: 'Das ist $γ^2$. Zieh noch die Wurzel bzw. nimm den Kehrwert von 0,8.' }
      ], hint: '$1 − 0{,}6^2 = 0{,}64$.', solution: '$γ = \\frac{1}{\\sqrt{1 − 0{,}36}} = \\frac{1}{0{,}8} = 1{,}25$' },
    { type: 'num', q: 'Berechne $γ$ für $v = 0{,}95\\,c$ auf zwei Nachkommastellen genau.', answer: 3.203, tol: .01, unit: '',
      checks: [
        { test: v => Math.abs(v - .95) < .01, msg: 'Du hast $v/c$ hingeschrieben, nicht $γ$.' },
        { test: v => Math.abs(v - 1.05) < .02, msg: 'Prüf den Nenner: $1 − 0{,}95^2 = 1 − 0{,}9025 = 0{,}0975$.' },
        { test: v => Math.abs(v - .312) < .01, msg: 'Das ist $\\sqrt{1 − v^2/c^2} = 1/γ$. Kehrwert nehmen!' }
      ], hint: '$1 − 0{,}95^2 = 0{,}0975$.', solution: '$γ = \\frac{1}{\\sqrt{0{,}0975}} ≈ \\frac{1}{0{,}3122} ≈ 3{,}203$' },
    { type: 'num', q: 'Umkehrung: Ein Raumschiff fliegt so schnell, dass $γ = 2$ ist. Wie schnell fliegt es? Gib $v/c$ an, also den Bruchteil der Lichtgeschwindigkeit (z. B. 0,5).', answer: Math.sqrt(3) / 2, tol: .005, unit: '',
      checks: [
        { test: v => Math.abs(v - .5) < .01, msg: 'Bei $γ = 2$ ist nicht $v = 0{,}5\\,c$. Setz in $v = c·\\sqrt{1 − 1/γ^2}$ ein.' },
        { test: v => Math.abs(v - .75) < .01, msg: 'Rechne $1 − 1/2^2 = 1 − 0{,}25 = 0{,}75$, dann die Wurzel.' },
        { test: v => Math.abs(v - 2) < .01, msg: '2 ist $γ$, gefragt ist $v/c$.' }
      ], hint: '$v = c·\\sqrt{1 − 1/γ^2}$ mit $γ = 2$.', solution: '$v = c·\\sqrt{1 − 1/4} = c·\\sqrt{0{,}75} ≈ 0{,}866\\,c$' },
    { type: 'num', q: 'Umkehrung: Bei welcher Geschwindigkeit ist $γ = 1{,}25$? Gib $v/c$ an.', answer: .6, tol: .004, unit: '',
      checks: [
        { test: v => Math.abs(v - .8) < .01, msg: '0,8 ist $1/γ$, nicht $v/c$. Nimm $v = c·\\sqrt{1 − 1/γ^2}$.' },
        { test: v => Math.abs(v - 1.25) < .01, msg: '1,25 ist $γ$, gefragt ist $v/c$.' }
      ], hint: '$v/c = \\sqrt{1 − 1/1{,}25^2}$.', solution: '$v/c = \\sqrt{1 − 0{,}64} = \\sqrt{0{,}36} = 0{,}6$' },
    { type: 'mc', q: 'Was passiert mit $γ$, wenn $v$ von $0{,}9\\,c$ auf $0{,}99\\,c$ steigt?',
      opts: [
        { t: '$γ$ steigt von etwa 2,29 auf etwa 7,09.', ok: true, why: 'Richtig: $γ(0{,}9c) ≈ 2{,}294$, $γ(0{,}99c) ≈ 7{,}089$. Der Effekt wird nahe $c$ dramatisch größer.' },
        { t: '$γ$ bleibt gleich, weil $c$ konstant ist.', why: '$c$ ist konstant, aber $γ$ hängt von $v/c$ ab. Näher an $c$ wächst $γ$ stark.' },
        { t: '$γ$ wird kleiner, weil die Uhr schneller ist.', why: 'Umgekehrt: Schneller heißt größeres $γ$ und damit langsamer tickende Uhr.' }
      ], hint: 'Schau in die Wertetabelle.' },
    { type: 'mc', q: 'Kann $γ = \\frac{1}{\\sqrt{1 − v^2/c^2}}$ kleiner als 1 sein?',
      opts: [
        { t: 'Nein, für $0 ≤ v < c$ ist $γ ≥ 1$.', ok: true, why: 'Unter der Wurzel steht $1 − v^2/c^2$, das ist zwischen 0 und 1. Der Kehrwert der Wurzel ist deshalb mindestens 1.' },
        { t: 'Ja, bei sehr kleinen Geschwindigkeiten.', why: 'Bei $v → 0$ geht $γ → 1$, aber nie darunter. $γ = 1$ ist der kleinste Wert.' },
        { t: 'Ja, sobald $v$ größer als $c$ wird.', why: 'Für $v > c$ wird der Ausdruck unter der Wurzel negativ. Dann gibt es keine reelle Lösung, erst recht kein $γ < 1$.' }
      ], hint: 'Was steht unter der Wurzel, und was macht der Kehrwert daraus?' }
  ];

  const LIMITS = [
    { h: '$v = 0$', t: '$γ = 1$ ⇒ $Δt\'\' = Δt\'$', b: 'Ruhende Uhren gehen gleich. Kein Effekt, alles klassisch.' },
    { h: '$v ≪ c$', t: '$γ ≈ 1$', b: 'Alltag: $γ − 1 ≈ \\frac{v^2}{2c^2}$ ist winzig. Deshalb merkt man im Alltag nichts von der Relativität.' },
    { h: '$0 < v < c$', t: '$γ > 1$ ⇒ $Δt\'\' > Δt\'$', b: 'Die bewegte Uhr geht langsamer. Die klassische Physik stimmt hier nicht mehr.' },
    { h: '$v → c$', t: '$γ → ∞$ ⇒ $Δt\'\' → ∞$', b: 'Die bewegte Uhr steht fast still. **Achtung:** Die Mitschrift nennt hier „nahe schwarze Löcher“. Das ist gravitative Zeitdilatation (allgemeine Relativitätstheorie), ein anderer Effekt – nicht Stoff dieser Welt.' },
    { h: '$v = c$', t: 'Division durch 0', b: 'Für Körper mit Masse unmöglich. Licht hat kein Inertialsystem, in dem es ruht – darum kann man für ein Photon keine Lichtuhr mitnehmen.' },
    { h: '$v > c$', t: 'negative Zahl unter der Wurzel', b: 'Nicht reell ⇒ nicht möglich. Überlichtgeschwindigkeit ist kein gültiges Inertialsystem für massebehaftete Körper.' }
  ];

  const DAILY = [
    { what: 'Flugzeug', v: '250 m/s', γMinus1: '≈ 3,5·10⁻¹³', effect: '≈ 30 ns pro Tag', note: 'Der Effekt ist winzig, aber mit Atomuhren messbar.' },
    { what: 'ISS', v: '7,66 km/s', γMinus1: '≈ 3,3·10⁻¹⁰', effect: '≈ 28 µs pro Tag · ≈ 0,01 s pro Jahr', note: 'Auch hier: nur der speziell-relativistische Anteil.' },
    { what: 'GPS-Satellit', v: '3,87 km/s', γMinus1: '≈ 8,3·10⁻¹¹', effect: '≈ 7 µs pro Tag langsamer', note: 'Die allgemeine Relativitätstheorie wirkt gegenläufig mit ≈ +45 µs pro Tag. Netto ≈ +38 µs pro Tag. Ohne Korrektur wäre GPS nach einem Tag um ≈ 10 km daneben.' }
  ];

  /* Für „Frag Claude“: was jede Aufgabe voraussetzt (ohne Spielangaben) */
  const G_SCENE = 'Gamma-Faktor der speziellen Relativitätstheorie: γ = 1/√(1 − v²/c²), v ist die Geschwindigkeit, c die Lichtgeschwindigkeit. Umkehrung: v = c·√(1 − 1/γ²).';
  // Modus und Wiederholung (Welt 10) teilen sich die Aufgaben: Quellmodus und Text für „Frag Claude“ hängen an jeder Aufgabe
  for (const T of TASKS) { T.m = 'gamma'; T.task = G_SCENE + ' ' + T.q; }

  registerMode('w2', 'gamma', (root, ctx) => {
    const saved = Store.data.parts['w2/gamma'] || {};
    // Zwischenstand: task = Anzahl gelöster Aufgaben. Nach dem Abschluss leer: dann alle gelöst zum Nachlesen (readOnly,
    // dabei wird nichts gespeichert); „Nochmal von vorne“ startet eine echte Wiederholung.
    const hasSaved = Number.isInteger(saved.task);
    const readOnly = !hasSaved && ctx.done();
    let tab = clamp(Math.floor(+saved.tab || 0), 0, 3), solvedN = hasSaved ? clamp(saved.task, 0, TASKS.length) : (readOnly ? TASKS.length : 0);
    let mistakes = hasSaved ? (saved.mistakes || 0) : 0, at = saved.at, finished = false;
    let beta = .6;

    const tabBar = tabs([
      { label: 'Kurve', done: false },
      { label: 'Aufgaben', done: ctx.done() },
      { label: 'Grenzfälle', done: false },
      { label: 'Alltag (Bonus)', done: false }
    ], i => { tab = i; show(); }, tab);
    const body = h('div', { class: 'stack' });
    root.append(tabBar, body);

    function show() {
      body.innerHTML = '';
      ctx.setHelp({ values: {} }); // Werte der Kurve gehören nicht zu anderen Reitern
      persist();
      if (tab === 0) curveTab();
      else if (tab === 1) tasksTab();
      else if (tab === 2) limitsTab();
      else dailyTab();
    }

    function curveTab() {
      const wrap = h('div', { class: 'sheet stack' });
      const svgBox = h('div', { class: 'gamma-curve' });
      const val = h('p', { class: 'muted', html: '' });
      const sliderEl = slider({
        id: 'gamma-v', label: 'Geschwindigkeit $v$', min: 0, max: .999, step: .001, value: beta,
        show: b => `${fmt(b, 3)} c`,
        oninput: b => { beta = b; update(); }
      });
      wrap.append(h('h2', { class: 'ink' }, 'Die γ(v)-Kurve'), svgBox, sliderEl, val,
        h('div', { class: 'tbl-wrap' }, h('table', { class: 'vals' },
          h('thead', {}, h('tr', {}, h('th', { html: rich('$v/c$') }), h('th', { html: rich('$γ$') }))),
          h('tbody', {}, ...TABLE.map(([b, g]) => h('tr', {}, h('td', { html: rich('$' + fmt(b, 3) + '$') }), h('td', { class: 'v' }, fmt(g, 3))))))),
        why('**Was zeigt die Kurve?** $γ$ bleibt bis etwa $0{,}5\\,c$ nahe bei 1. Dann steigt sie immer steiler und geht für $v → c$ gegen unendlich. Die Kurve ist **dimensionslos**: $γ$ ist eine Zahl, keine Geschwindigkeit.', 'Warum ist γ dimensionslos?'));
      body.append(wrap);

      let built = false, mk = null, mkLabel = null, mkDot = null;
      function update() {
        const g = KKRel.gammaBeta(beta);
        const X = b => 44 + b * 250;
        const Y = g0 => 148 - Math.min(g0, 10) / 10 * 120;
        const ptX = X(beta), ptY = Y(g);
        const label = g > 10 ? `γ = ${fmt(g, 2)} (über der Kurve)` : `γ = ${fmt(g, 3)}`;
        if (!built) {
          // Kurve einmal bauen (zeichnet sich beim ersten Mal), danach gleitet nur noch der Marker
          built = true;
          svgBox.innerHTML = `<svg viewBox="0 0 320 180" class="scene-svg" role="img" aria-label="Gamma-Kurve">
          <line x1="44" y1="148" x2="304" y2="148" class="st-text"/>
          <line x1="44" y1="148" x2="44" y2="20" class="st-text"/>
          <line x1="44" y1="28" x2="304" y2="28" class="st-ink2 dash thin"/>
          <text x="16" y="32" class="svm">10</text>
          <text x="22" y="152" class="svt">0</text>
          <text x="44" y="166" class="svt">0</text>
          <text x="286" y="166" class="svt">1</text>
          <text x="302" y="166" class="svt">v/c</text>
          <text x="18" y="18" class="svm big">γ</text>
          <path d="${gammaPath()}" pathLength="1" class="st-red thick kk-draw"/>
          <g class="w2-marker"><circle class="fl-red w2-mdot" r="6"/><text class="svm ink w2-mlabel"></text></g>
        </svg>`;
          mk = svgBox.querySelector('.w2-marker'); mkLabel = svgBox.querySelector('.w2-mlabel'); mkDot = svgBox.querySelector('.w2-mdot');
        }
        mk.style.transform = `translate(${ptX}px, ${Math.min(ptY, 146)}px)`;
        mkLabel.setAttribute('x', Math.min(ptX + 10, 230) - ptX);
        mkLabel.setAttribute('y', Math.max(20, Math.min(ptY - 8, 142)) - Math.min(ptY, 146));
        mkLabel.textContent = label;
        mk.classList.toggle('w2-warn', g > 20); // Grenzfall: Marker wackelt (Deko)
        val.innerHTML = rich(`Bei $v = ${fmt(beta, 3)}\\,c$ ist $γ = ${fmt(g, 3)}$. Die bewegte Uhr tickt dann mit dem Faktor $1/γ = ${fmt(1 / g, 3)}$ der Ruhrate.`);
        ctx.setHelp({ task: G_SCENE + ' Untersucht wird der Verlauf von γ(v) für 0 ≤ v < c.', answer: '', feedback: '', values: { 'v/c': fmt(beta, 3), γ: fmt(g, 3), '1/γ': fmt(1 / g, 3) } });
      }
      update();
    }

    function gammaPath() {
      let d = '';
      for (let i = 0; i <= 240; i++) {
        const b = i / 240 * .995;
        const g = KKRel.gammaBeta(b);
        if (!Number.isFinite(g)) continue;
        const x = 44 + b * 250;
        const y = 148 - Math.min(g, 10) / 10 * 120;
        d += (d ? ' L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1);
      }
      return d;
    }

    function tasksTab() {
      ctx.setHelp({ task: G_SCENE, answer: '', feedback: '', values: {} });
      const tally = h('p', { class: 'muted' });
      const showTally = () => { tally.textContent = readOnly ? 'Schon geschafft: alle Aufgaben gelöst.' : mistakes ? `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'}` : 'Noch kein Fehler.'; };
      showTally();
      // Fehlversuche zählen sofort (auch nach dem Neuladen), nicht erst beim Lösen
      const miss = d => { mistakes += d; showTally(); persist(); };
      const make = (i, done, next) => {
        const T = TASKS[i];
        const onDone = () => next();
        const card = T.type === 'mc'
          ? mcq({ q: T.q, opts: T.opts, hint: T.hint, task: T.task, done, onDone })
          : numq({ q: T.q, unit: T.unit, answer: T.answer, tol: T.tol, checks: T.checks, hint: T.hint, solution: T.solution, task: T.task, done, onDone });
        askCtx(card, { lab: false }, false);
        if (!done) liveMiss(card, miss);
        return card;
      };
      const F = qFlow({
        label: 'Aufgabe', total: TASKS.length, solved: solvedN, at, make,
        save: o => { solvedN = o.n; at = o.at; persist(); },
        onAll: (last, fresh) => {
          if (readOnly && !fresh) {
            last.add(h('div', { class: 'note stack-s' }, h('div', { html: rich('**Alle Aufgaben geschafft!** Die Wertetabelle und die Umkehrung sitzen. Schau dir noch die Grenzfälle an.') }),
              h('div', { class: 'row' }, h('button', { class: 'btn small', type: 'button', onclick: () => { Sound.play('click'); Store.data.parts['w2/gamma'] = { task: 0, mistakes: 0, at: 0, tab: 1 }; Store.save(); Router.render(); } }, 'Nochmal von vorne'))));
            return;
          }
          const fin = h('button', { class: 'btn primary', type: 'button' }, 'Fertig');
          fin.addEventListener('click', () => {
            if (finished) return;
            finished = true;
            fin.disabled = true;
            ctx.finish(starsFrom(mistakes, 0, 2), `γ-Werkstatt geschafft! ${missText(mistakes, 'Alles auf Anhieb richtig.')} $γ$ und $v(γ)$ sind jetzt im Formelheft.`);
            tabBar.markDone(1);
            Progress.clearPart('w2', 'gamma');
            last.add(h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => { tabBar.select(2); tab = 2; show(); } }, 'Zu den Grenzfällen')));
          });
          last.add(h('div', { class: 'row' }, fin));
        }
      });
      body.append(tally, F.el, h('p', { class: 'muted', html: rich('Kontrollfrage: **Relativ zu wem bewegt sich die Uhr? Der misst die längere Zeit.**') }));
    }

    function limitsTab() {
      ctx.setHelp({ task: G_SCENE + ' Grenzfälle: Was passiert mit γ und der Zeitdilatation bei v = 0, v ≪ c, 0 < v < c, v → c, v = c und v > c?', answer: '', feedback: '' });
      body.append(
        h('div', { class: 'sheet lined stack' },
          h('h2', { class: 'ink' }, 'Grenzfälle'),
          h('p', { class: 'muted', html: rich('Was passiert mit $γ$ und der Zeitdilatation an den Rändern?') }),
          h('div', { class: 'limits-grid' }, ...LIMITS.map(L => h('article', { class: 'limit-card note' },
            h('span', { class: 'pixel ink', html: rich(L.h) }), h('div', { class: 'limit-fx', html: rich(L.t) }), h('p', {}, h('span', { html: rich(L.b) }))))),
          h('div', { class: 'fb bad' }, h('div', { class: 'fb-h' }, 'Wichtig für die Schularbeit'), h('div', { html: rich('Die Mitschrift nennt bei $v → c$ „nahe schwarze Löcher“. Das ist **gravitative Zeitdilatation** aus der allgemeinen Relativitätstheorie: Dort krümmt die Masse die Raumzeit. Mit der speziellen Relativitätstheorie hat das nichts zu tun. Für die Schularbeit: sauber trennen.') }))),
        why('**Warum ist $v = c$ für massebehaftete Körper unmöglich?** Die Formel liefert Division durch 0. Physikalisch bräuchte man unendlich viel Energie, um einen Körper mit Masse auf $c$ zu beschleunigen. Für Licht gilt etwas anderes: Licht ist in jedem Inertialsystem mit $c$ unterwegs (Postulat 2). Ein System, in dem es ruht, kann es darum nicht geben.', 'Warum kein Inertialsystem für Licht?')
      );
    }

    function dailyTab() {
      ctx.setHelp({ task: G_SCENE + ' Alltagszahlen (Flugzeug, ISS, GPS): Wie groß ist γ − 1 ≈ v²/(2c²), und wie viel geht eine bewegte Uhr pro Tag nach (nur der speziell-relativistische Anteil)?', answer: '', feedback: '' });
      const table = h('div', { class: 'tbl-wrap' }, h('table', { class: 'vals daily' },
        h('thead', {}, h('tr', {}, h('th', {}, 'Objekt'), h('th', { html: rich('$v$') }), h('th', { html: rich('$γ − 1$') }), h('th', {}, 'Effekt'))),
        h('tbody', {}, ...DAILY.map(d => h('tr', {},
          h('td', { 'data-label': 'Objekt' }, d.what),
          h('td', { 'data-label': 'v' }, d.v),
          h('td', { 'data-label': 'γ − 1' }, d.γMinus1),
          h('td', { class: 'v', 'data-label': 'Effekt' }, d.effect))))));
      const sheet = h('div', { class: 'sheet lined stack' },
        h('h2', { class: 'ink' }, 'Alltag – Bonus'),
        h('p', { class: 'muted', html: rich('Diese Zahlen sind **nur der speziell-relativistische Anteil**. Sie zeigen, wie klein $γ − 1$ im Alltag ist. Näherung: $γ − 1 ≈ \\frac{v^2}{2c^2}$.') }),
        table,
        ...DAILY.map(d => h('p', { class: 'muted', html: rich(`**${d.what}:** ${d.note}`) })),
        h('div', { class: 'note', html: rich('**GPS:** Die Satellitenuhren gehen wegen $v$ etwa 7 µs pro Tag langsamer. Die geringere Gravitation lässt sie aber etwa 45 µs pro Tag schneller gehen. Netto: etwa 38 µs pro Tag schneller. Ohne Korrektur wäre die Positionsbestimmung nach einem Tag um rund 10 km daneben.') }));
      body.append(sheet,
        why('**Warum ist die GPS-Korrektur so wichtig?** Licht legt in 38 µs etwa 11 km zurück. Schon ein winziger Zeitfehler wird über $c$ zu einem großen Positionsfehler. Deshalb korrigiert GPS beide Effekte: den speziell-relativistischen (Geschwindigkeit) und den allgemein-relativistischen (Gravitation).', 'GPS genauer'));
    }

    function persist() {
      if (finished || readOnly) return; // nach dem Abschluss und beim Nachlesen nichts speichern
      if (!hasSaved && !solvedN && !mistakes && tab === 0) return; // noch nichts zu merken
      Store.data.parts['w2/gamma'] = { task: solvedN, mistakes, at: Number.isInteger(at) ? at : 0, tab };
      Store.save();
    }

    show();
  });

  /* Wiederholung (Welt 10): dieselben Aufgaben-Objekte. Ohne die Frage 0,9 c → 0,99 c: Ihr Tipp verweist auf die Wertetabelle des Modus. */
  const NOT_ALONE = new Set([TASKS[5]]);
  (globalThis.W2Q = globalThis.W2Q || {}).gamma = { TASKS }; // für die Tests
  if (typeof registerReview === 'function') registerReview('w2', {
    mcq: TASKS.filter(T => T.type === 'mc' && !NOT_ALONE.has(T)),
    num: TASKS.filter(T => T.type === 'num')
  });
})();
