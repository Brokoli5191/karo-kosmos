'use strict';
/* =====================================================================
   Welt 1 · Modus 4: Herleitungs-Puzzle
   Rechenschritte ordnen (Griff ziehen oder antippen + Ziel antippen),
   danach Lückentext mit Formel-Wortkasten.
   ===================================================================== */
(() => {
  const ORDERS = [
    { key: 'quer', label: 'Quer', title: 'Laufzeit quer: $Δt_{quer}$',
      steps: [
        { t: 'Das Boot hält schräg gegen die Strömung. $c$ (relativ zum Wasser) ist die **Hypotenuse**, $v$ und $c_{eff}$ sind die Katheten.', need: '' },
        { t: '$c^2 = v^2 + c_{eff}^2$ (Pythagoras)', need: 'Pythagoras brauchst du erst, wenn das rechtwinklige Dreieck aus $c$, $v$ und $c_{eff}$ feststeht.' },
        { t: '$c_{eff} = \\sqrt{c^2 − v^2}$', need: 'Nach $c_{eff}$ auflösen kannst du erst, wenn die Gleichung $c^2 = v^2 + c_{eff}^2$ dasteht.' },
        { t: '$Δt_{quer} = \\frac{2d}{\\sqrt{c^2 − v^2}}$ (hin und zurück je $d$)', need: 'Die Zeit $Δt = \\frac{\\text{Weg}}{\\text{Geschwindigkeit}}$ kannst du erst hinschreiben, wenn du $c_{eff}$ kennst.' },
        { t: '$Δt_{quer} = \\frac{2d}{c·\\sqrt{1 − v^2/c^2}}$ ($c$ aus der Wurzel herausheben)', need: 'Herausheben geht erst, wenn $\\sqrt{c^2 − v^2}$ im Nenner der Zeit steht.' },
        { t: '$Δt_{quer} = \\frac{2d}{c}·γ$ mit $γ = \\frac{1}{\\sqrt{1 − v^2/c^2}}$', need: '$γ$ erkennst du erst, wenn $\\sqrt{1 − v^2/c^2}$ allein im Nenner steht.' }
      ] },
    { key: 'laengs', label: 'Längs', title: 'Laufzeit längs: $Δt_{längs}$',
      steps: [
        { t: 'Hinweg mit der Strömung: $c + v$. Rückweg gegen die Strömung: $c − v$.', need: '' },
        { t: '$Δt_{längs} = \\frac{d}{c + v} + \\frac{d}{c − v}$', need: 'Die Zeiten kannst du erst aufschreiben, wenn du die beiden Geschwindigkeiten kennst.' },
        { t: '$= \\frac{d(c − v) + d(c + v)}{(c + v)(c − v)}$ (gemeinsamer Nenner)', need: 'Einen gemeinsamen Nenner bildest du aus den **zwei Brüchen**, die müssen zuerst dastehen.' },
        { t: '$= \\frac{2dc}{c^2 − v^2}$', need: 'Das entsteht erst durch Ausmultiplizieren nach dem gemeinsamen Nenner: $d(c − v) + d(c + v) = 2dc$ und $(c + v)(c − v) = c^2 − v^2$.' },
        { t: '$= \\frac{2dc}{c^2·(1 − v^2/c^2)}$ $= \\frac{2d}{c}·\\frac{1}{1 − v^2/c^2}$ ($c^2$ herausheben)', need: '$c^2$ herausheben geht erst, wenn $c^2 − v^2$ im Nenner steht.' },
        { t: '$Δt_{längs} = \\frac{2d}{c}·γ^2$', need: '$\\frac{1}{1 − v^2/c^2} = γ^2$ siehst du erst nach dem Herausheben.' }
      ] },
    { key: 'ratio', label: 'Verhältnis', title: 'Verhältnis $Δt_{quer} : Δt_{längs}$',
      steps: [
        { t: '$\\frac{Δt_{quer}}{Δt_{längs}} = \\frac{(2d/c)·γ}{(2d/c)·γ^2}$', need: '' },
        { t: '$= \\frac{1}{γ}$ ($2d/c$ und ein $γ$ kürzen sich)', need: 'Kürzen kannst du erst, wenn beide Zeiten als Bruch übereinander stehen.' },
        { t: '$= \\sqrt{1 − v^2/c^2}$', need: 'Zuerst brauchst du $1/γ$. Dann setzt du $γ = 1/\\sqrt{1 − v^2/c^2}$ ein.' },
        { t: '$< 1$, weil $v^2/c^2 > 0$ ist. Also ist **quer schneller** zurück.', need: '„Kleiner als 1“ folgt erst aus der fertigen Wurzel.' }
      ] }
  ];

  /* Lückentext als einzelne Sätze: eine Frage pro Screen. Jeder Satz hat seine eigenen Lücken. */
  const GAP_SCENE = 'Boot-Analogie zum Michelson-Morley-Experiment: Ein Fluss strömt mit v. Zwei Boote fahren mit c relativ zum Wasser (v < c) je die Strecke d hin und zurück: eines quer über den Fluss (es hält schräg gegen die Strömung; c_eff ist seine Geschwindigkeit quer übers Wasser), eines längs zum Fluss (hin mit, zurück gegen die Strömung). Δt_quer und Δt_längs sind die Zeiten für hin und zurück.';
  const GAP_SENTENCES = [
    { text: 'Für das Quer-Boot gilt nach Pythagoras $c^2 = v^2 +$ [0].',
      gaps: [{ opts: ['$c_{eff}^2$', '$c^2$', '$2cv$'], ok: 0, why: '$c$ (relativ zum Wasser) ist die Hypotenuse. Die Katheten sind $v$ und $c_{eff}$, also $c^2 = v^2 + c_{eff}^2$.' }] },
    { text: 'Aus $c^2 = v^2 + c_{eff}^2$ folgt für die Geschwindigkeit des Quer-Boots über den Fluss: $c_{eff} =$ [0].',
      gaps: [{ opts: ['$\\sqrt{c^2 + v^2}$', '$\\sqrt{c^2 − v^2}$', '$c − v$'], ok: 1, why: 'Auflösen: $c_{eff}^2 = c^2 − v^2$. Mit Plus wäre das Boot schneller als ganz ohne Strömung, das kann nicht sein.' }] },
    { text: 'Das Längs-Boot fährt hin (mit der Strömung) mit [0] und zurück (gegen die Strömung) mit [1].',
      gaps: [{ opts: ['$c − v$', '$c$', '$c + v$'], ok: 2, why: 'Hin geht es **mit** der Strömung: Die Geschwindigkeiten addieren sich.' },
        { opts: ['$c + v$', '$c − v$', '$c$'], ok: 1, why: 'Zurück geht es **gegen** die Strömung: $c − v$.' }] },
    { text: 'Das Verhältnis $Δt_{quer}/Δt_{längs}$ ist [0], also für $0 < v < c$ immer [1] 1.',
      gaps: [{ opts: ['$γ$', '$γ^2$', '$\\sqrt{1 − v^2/c^2}$'], ok: 2, why: 'Quer durch längs: $\\frac{γ}{γ^2} = \\frac{1}{γ} = \\sqrt{1 − v^2/c^2}$.' },
        { opts: ['größer als', 'kleiner als', 'gleich'], ok: 1, why: 'Unter der Wurzel steht $1 − v^2/c^2 < 1$, also ist auch die Wurzel kleiner als 1.' }] },
    { text: 'Der Rückweg gegen die Strömung kostet mehr Zeit, als der Hinweg gegenüber stillem Wasser [0].',
      gaps: [{ opts: ['spart', 'kostet', 'verliert'], ok: 0, why: 'Gegenüber stillem Wasser geht der Hinweg mit der Strömung schneller, er **spart** Zeit. Der Rückweg kostet aber mehr, als gespart wurde.' }] },
    { text: 'Bei $v = c$ kommt das Längs-Boot [0] zurück, denn $c − v = 0$.',
      gaps: [{ opts: ['sofort', 'nie', 'gleichzeitig'], ok: 1, why: 'Mit $c − v = 0$ steht das Boot auf dem Rückweg still: Division durch 0, es kommt **nie** zurück.' }] }
  ];
  /* Situation zu jeder Herleitung (für „Frag Claude“, ohne Spielangaben) */
  const ORDER_TASK = {
    quer: 'Boot-Analogie zum Michelson-Morley-Experiment: Ein Fluss strömt mit v, ein Boot fährt mit c relativ zum Wasser (v < c) die Strecke d quer über den Fluss und wieder zurück. Es hält dabei schräg gegen die Strömung, damit es genau gegenüber ankommt. Bringe die Schritte der Herleitung der Laufzeit Δt_quer (hin und zurück) in die richtige Reihenfolge.',
    laengs: 'Boot-Analogie zum Michelson-Morley-Experiment: Ein Fluss strömt mit v, ein Boot fährt mit c relativ zum Wasser (v < c) die Strecke d flussabwärts (mit der Strömung) und wieder zurück (gegen die Strömung). Bringe die Schritte der Herleitung der Laufzeit Δt_längs (hin und zurück) in die richtige Reihenfolge.',
    ratio: 'Boot-Analogie zum Michelson-Morley-Experiment: Δt_quer = (2d/c)·γ und Δt_längs = (2d/c)·γ² mit γ = 1/√(1 − v²/c²). Bringe die Schritte zur Berechnung des Verhältnisses Δt_quer/Δt_längs in die richtige Reihenfolge.'
  };
  const ORDER_Q = {
    quer: 'Wie lange braucht das **Quer-Boot** hin und zurück? Bring die Rechenschritte für $Δt_{quer}$ in die richtige Reihenfolge.',
    laengs: 'Wie lange braucht das **Längs-Boot** hin und zurück? Bring die Rechenschritte für $Δt_{längs}$ in die richtige Reihenfolge.',
    ratio: 'Wie verhalten sich die beiden Zeiten zueinander? Bring die Rechenschritte für $Δt_{quer} : Δt_{längs}$ in die richtige Reihenfolge.'
  };

  /*
   * Aufgaben als Daten: Modus und Wiederholung (Welt 10) benutzen dieselben Objekte.
   * DERIV: die drei Herleitungen (Optionen für orderq), derivation: true = Teil C der Generalprobe.
   * GAPS: die Sätze des Lückentexts (Optionen für gapq). m = Quellmodus; beides kennt nur der Pool.
   */
  const DERIV = ORDERS.map(O => ({ m: 'puzzle', derivation: true, q: ORDER_Q[O.key], steps: O.steps, task: ORDER_TASK[O.key],
    okText: O.key === 'ratio' ? 'Quer braucht nur das $\\sqrt{1 − v^2/c^2}$-Fache der Zeit für längs; längs dauert um den Faktor $γ$ länger als quer.' : 'Jeder Schritt folgt aus dem vorherigen.' }));
  const GAP_Q = 'Ergänze die Lücke im Satz.';
  const GAPS = GAP_SENTENCES.map(S => ({ m: 'puzzle', q: GAP_Q, text: S.text, gaps: S.gaps, task: GAP_SCENE }));

  registerMode('w1', 'puzzle', (root, ctx) => {
    const KEY = 'w1/puzzle';
    const ALL = ['quer', 'laengs', 'ratio', 'gaps'];
    // Stand aus 1.4.0: eine fertige Wiederholung blieb gelöst stehen. Dann frisch beginnen.
    if (ctx.done() && ALL.every(k => (Store.data.parts[KEY] || {})[k])) Progress.clearPart('w1', 'puzzle');
    // Nach dem Abschluss nichts mehr speichern (beim nächsten Mal geht es frisch los);
    // bis zum Verlassen zeigen die Tabs den gelösten Stand (kept).
    let ended = false, kept = null;
    const st = () => kept || Store.data.parts[KEY] || {};
    let mistakes = st().mistakes || 0;
    const setP = o => { if (ended) return; Store.data.parts[KEY] = Object.assign({}, Store.data.parts[KEY], o); Store.save(); };
    const save = () => setP({ mistakes });
    const isDone = k => !!st()[k];
    function markDone(k, i) {
      setP({ [k]: true, mistakes });
      tabBar.markDone(i);
      if (ALL.every(isDone) && !ended) {
        ended = true; kept = Object.assign({}, st());
        ctx.finish(starsFrom(mistakes, 1, 4), 'Herleitungen sitzen! Die drei Laufzeit-Formeln stehen im Formelheft.');
        Progress.clearPart('w1', 'puzzle');
      }
    }
    const tab0 = clamp(Math.floor(+st().tab || 0), 0, ORDERS.length);
    const tabBar = tabs([...ORDERS.map(o => ({ label: o.label, done: isDone(o.key) })), { label: 'Lückentext', done: isDone('gaps') }], i => show(i), tab0);
    const body = h('div', { class: 'stack' });
    root.append(h('div', { class: 'note', html: rich('**Hinweis zur Mitschrift:** Im Heft (IMG_45842) heißt $Δt_{quer}$ einfach $Δt\'$ (Boot 1) und $Δt_{längs}$ heißt $Δt\'\'$ (Boot 2). **Achtung:** In Welt 2 bei der Lichtuhr bekommen dieselben Striche eine andere Bedeutung. Merk dir hier lieber „quer“ und „längs“.') }), tabBar, body);

    function show(i) {
      body.innerHTML = '';
      setP({ tab: i });
      ctx.setHelp({ task: GAP_SCENE, answer: '', feedback: '', values: {} });
      if (i < ORDERS.length) orderPuzzle(ORDERS[i], i); else gapText(i);
    }
    const goTab = i => h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { tabBar.select(i); show(i); } }, i < ORDERS.length ? 'Weiter: ' + ORDERS[i].label : 'Weiter: Lückentext'));

    function orderPuzzle(O, tabIdx) {
      const D = DERIV[tabIdx];
      const card = orderq({
        q: D.q, steps: D.steps, task: D.task, done: isDone(O.key),
        okText: D.okText,
        onMiss: () => { mistakes++; save(); },
        onSolved: () => { card.add(goTab(tabIdx + 1)); markDone(O.key, tabIdx); }
      });
      if (isDone(O.key)) card.add(goTab(tabIdx + 1));
      body.append(h('div', { class: 'sheet lined stack', style: { position: 'relative' } }, h('h2', { class: 'ink', html: rich(O.title) }), card),
        why('**Tipp zum Vorgehen:** Jeder Schritt darf nur verwenden, was vorher schon dasteht. Frag dich bei jedem Schritt: Woraus folgt er?'));
    }

    function gapText(tabIdx) {
      const s = st();
      const F = qFlow({
        label: 'Satz', total: GAP_SENTENCES.length,
        solved: isDone('gaps') ? GAP_SENTENCES.length : s.gn, at: s.gat,
        save: ({ n, at }) => setP({ gn: n, gat: at }),
        make: (i, done, next) => gapq({ q: GAPS[i].q, label: '', text: GAPS[i].text, gaps: GAPS[i].gaps, task: GAPS[i].task, done,
          onMiss: (m, add) => { mistakes += add; save(); }, onSolved: () => next() }),
        onAll: (last, fresh) => {
          last.add(h('div', { class: 'note', html: rich('**Alles richtig!** Damit hast du die ganze Boot-Analogie in Worten und Formeln beisammen.') }));
          if (fresh) markDone('gaps', tabIdx);
        }
      });
      body.append(h('div', { class: 'sheet lined stack' }, h('h2', { class: 'ink' }, 'Lückentext'), h('p', { class: 'muted' }, 'Satz für Satz: Lücke antippen, im Wortkasten wählen, dann prüfen.'), F.el));
    }

    show(tab0);
  });

  // Für die Schularbeit (Teil C) und die Tests
  (globalThis.W1Q = globalThis.W1Q || {}).puzzle = { ORDERS, ORDER_Q, ORDER_TASK, GAP_SENTENCES, GAP_SCENE, DERIV, GAPS };
  /* Wiederholung (Welt 10): alle drei Herleitungen und alle Sätze des Lückentexts */
  if (typeof registerReview === 'function') registerReview('w1', { order: DERIV, gap: GAPS });
})();
