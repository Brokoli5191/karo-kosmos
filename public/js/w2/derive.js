'use strict';
/* =====================================================================
   Welt 2 · Modus 4: Herleitungs-Puzzle
   (a) Zeitdilatation in den 7 Schritten der Mitschrift
   (b) Längenkontraktion über Zug und Bahnsteig
   (c) Bonus: Lorentz-FitzGerald
   Plus Lückentext.
   ===================================================================== */
(() => {
  const ORDERS = [
    { key: 'td', tab: 'Zeitdilatation', title: 'Zeitdilatation: $Δt\'\' = Δt\'·γ$',
      free: [[0, 1]], // RS1 und RS2 aufschreiben: Reihenfolge egal
      steps: [
        { t: 'In RS1 ruht die Lichtuhr. Ein Tick dauert $Δt\' = \\frac{d}{c}$, also $d = c·Δt\'$. Beide Ticks passieren an derselben Stelle: Das ist die **Eigenzeit**.', need: '' },
        { t: 'In RS2 bewegt sich die Uhr. In der Zeit $Δt\'\'$ legt RS1 die Strecke $s = v·Δt\'\'$ zurück, das Photon die schräge Strecke $e = c·Δt\'\'$.', need: 'Erst die beiden Strecken im bewegten System aufschreiben: $s$ für die Uhr, $e$ für das Photon.' },
        { t: 'Pythagoras im rechtwinkligen Dreieck: $s^2 + d^2 = e^2$ ⇒ $d^2 = e^2 − s^2$. Dabei ist $d$ in beiden Systemen gleich, weil der Spiegelabstand **quer** zur Bewegung liegt.', need: 'Pythagoras brauchst du erst, wenn $s$, $d$ und $e$ als Seiten des Dreiecks feststehen.' },
        { t: 'Einsetzen: $(c·Δt\')^2 = (c·Δt\'\')^2 − (v·Δt\'\')^2$.', need: 'Setz erst jetzt $d = c·Δt\'$, $e = c·Δt\'\'$ und $s = v·Δt\'\'$ in $d^2 = e^2 − s^2$ ein.' },
        { t: 'Rechts $Δt\'\'^2$ herausheben: $c^2·Δt\'^2 = Δt\'\'^2·(c^2 − v^2)$. Dann **| : c²**.', need: 'Das Herausheben und Division durch $c^2$ gehen erst, wenn die eingesetzte Gleichung dasteht.' },
        { t: 'Nach dem Teilen: $Δt\'^2 = Δt\'\'^2·(1 − v^2/c^2)$. Jetzt **| √** (positive Wurzel).', need: 'Die Wurzel ziehst du erst, wenn $Δt\'^2$ allein steht.' },
        { t: '$Δt\' = Δt\'\'·\\sqrt{1 − v^2/c^2}$ ⇒ $Δt\'\' = Δt\'·\\frac{1}{\\sqrt{1 − v^2/c^2}} = Δt\'·γ$. Die bewegte Uhr tickt langsamer.', need: 'Das Endergebnis folgt erst nach dem Wurzelziehen und Umstellen.' }
      ] },
    { key: 'lc', tab: 'Längenkontraktion', title: 'Längenkontraktion: $L = \\frac{L_0}{γ}$',
      steps: [
        { t: 'Ein Zug mit **Eigenlänge** $L_0$ fährt mit $v$ an der Beobachterin B am Bahnsteig vorbei.', need: '' },
        { t: 'Im Zugsystem saust B mit $v$ am Zug entlang und braucht $Δt = \\frac{L_0}{v}$. Diese Zeit messen **zwei Uhren** im Zug (vorne und hinten) – also keine Eigenzeit.', need: 'Erst die Zeit im Zugsystem aufschreiben. Wichtig: B wird von zwei verschiedenen Uhren beobachtet.' },
        { t: 'B erlebt Zuganfang und Zugende am **selben Ort**. Ihre Uhr misst darum die Eigenzeit: $Δt_0 = \\frac{Δt}{γ}$.', need: 'Jetzt kommt die Zeitdilatation ins Spiel: Die bewegte B-Uhr misst die Eigenzeit.' },
        { t: 'Für B ist der Zug $L = v·Δt_0 = v·\\frac{L_0/v}{γ} = \\frac{L_0}{γ}$ lang.', need: 'Setz $Δt_0$ in $L = v·Δt_0$ ein – dann steht die Längenkontraktion da.' }
      ] },
    { key: 'lf', tab: 'Bonus: Lorentz-FitzGerald', title: 'Bonus: Lorentz-FitzGerald im Äther-Bild',
      steps: [
        { t: 'Lorentz und FitzGerald nehmen **ad hoc** an: Der Arm in Bewegungsrichtung ist auf $\\frac{d}{γ}$ verkürzt.', need: '' },
        { t: 'Laufzeit längs: $Δt_{längs} = \\frac{d/γ}{c + v} + \\frac{d/γ}{c − v}$.', need: 'Erst die verkürzte Länge einsetzen, dann hin und zurück rechnen.' },
        { t: '$= \\frac{2d}{c}·\\frac{1}{γ}·γ^2$, denn $\\frac{c}{c^2 − v^2} = \\frac{γ^2}{c}$.', need: 'Gemeinsamen Nenner bilden und $c^2 − v^2 = c^2(1 − v^2/c^2)$ erkennen.' },
        { t: '$= \\frac{2d}{c}·γ = Δt_{quer}$. Das Nullresultat wäre erklärt – aber die Verkürzung bleibt eine **ad-hoc-Annahme**.', need: 'Ein $γ$ kürzt sich weg – dann mit $Δt_{quer}$ vergleichen.' }
      ] }
  ];

  /* Lückentext als einzelne Sätze: eine Frage pro Screen. */
  const GAP_SCENE = 'Herleitung der Zeitdilatation mit der Lichtuhr: Ein Photon läuft zwischen zwei Spiegeln im Abstand d hin und her, ein Tick ist einmal die Strecke d. Δt′ ist die Dauer eines Ticks im Ruhesystem der Uhr, Δt″ die Dauer eines Ticks in dem System, in dem sich die Uhr mit v bewegt. Dazu die Längenkontraktion bewegter Objekte.';
  const GAP_SENTENCES = [
    { text: 'In der ruhenden Lichtuhr (Spiegelabstand $d$) dauert ein Tick $Δt\' =$ [0], also ist $d =$ [1].',
      gaps: [{ opts: ['$d/c$', '$c/d$', '$2d/c$'], ok: 0, why: 'Ein Tick = einmal $d$ mit Geschwindigkeit $c$: $Δt\' = d/c$.' },
        { opts: ['$c·Δt\'$', '$c/Δt\'$', '$Δt\'/c$'], ok: 0, why: 'Umstellen von $Δt\' = d/c$: $d = c·Δt\'$.' }] },
    { text: 'Im System, in dem sich die Uhr mit $v$ bewegt, legt sie während eines Ticks (Dauer $Δt\'\'$) die Strecke $s =$ [0] zurück, das Photon die schräge Strecke $e =$ [1].',
      gaps: [{ opts: ['$v·Δt\'\'$', '$c·Δt\'\'$', '$v/Δt\'\'$'], ok: 0, why: 'Die Uhr bewegt sich mit $v$, also $s = v·Δt\'\'$.' },
        { opts: ['$c·Δt\'\'$', '$v·Δt\'\'$', '$c/v$'], ok: 0, why: 'Das Photon läuft mit $c$, also $e = c·Δt\'\'$.' }] },
    { text: 'Aus Pythagoras folgt $d^2 = e^2 − s^2$. Nach dem Einsetzen und Teilen durch $c^2$ bleibt $Δt\'^2 = Δt\'\'^2·$ [0].',
      gaps: [{ opts: ['$(1 − v^2/c^2)$', '$(1 − v/c)$', '$(c^2 − v^2)$'], ok: 0, why: 'Nach dem Teilen durch $c^2$ bleibt $1 − v^2/c^2$ in der Klammer.' }] },
    { text: 'Nach dem Wurzelziehen und Umstellen ist $Δt\'\' = Δt\'·$ [0].',
      gaps: [{ opts: ['$γ$', '$1/γ$', '$γ^2$'], ok: 0, why: '$\\frac{1}{\\sqrt{1 − v^2/c^2}} = γ$, also $Δt\'\' = Δt\'·γ$.' }] },
    { text: 'Die Eigenzeit ist die Zeit der Uhr in ihrem [0] und immer die [1] gemessene Zeit.',
      gaps: [{ opts: ['eigenen Ruhesystem', 'bewegten System', 'Laborsystem'], ok: 0, why: 'Eigenzeit misst die Uhr in ihrem eigenen Ruhesystem – beide Ticks am selben Ort.' },
        { opts: ['kleinste', 'größte', 'gleiche'], ok: 0, why: 'Die Eigenzeit ist immer die kleinste gemessene Zeit. Für wen sich die Uhr bewegt, der misst länger.' }] },
    { text: 'Ein Objekt hat die Eigenlänge $L_0$ und bewegt sich. In Bewegungsrichtung misst man dann die Länge $L =$ [0].',
      gaps: [{ opts: ['$L_0/γ$', '$L_0·γ$', '$L_0·γ^2$'], ok: 0, why: 'Bewegte Längen sind verkürzt: $L = L_0/γ$.' }] }
  ];
  /* Situation zu jeder Herleitung (für „Frag Claude“, ohne Spielangaben) */
  const ORDER_TASK = {
    td: 'Herleitung der Zeitdilatation mit der Lichtuhr: Eine Lichtuhr (Spiegelabstand d; ein Tick = das Photon läuft einmal von Spiegel zu Spiegel) ruht in Raumschiff RS1 und fliegt mit v an Raumschiff RS2 vorbei. Δt′ ist die Tickdauer in RS1, Δt″ die Tickdauer in RS2. Bringe die Schritte der Herleitung von Δt″ = Δt′·γ in die richtige Reihenfolge (die beiden Ausgangsschritte für RS1 und RS2 dürfen vertauscht sein).',
    lc: 'Herleitung der Längenkontraktion: Ein Zug mit der Eigenlänge L0 fährt mit v an einer Beobachterin B am Bahnsteig vorbei. Bringe die Schritte der Herleitung von L = L0/γ in die richtige Reihenfolge.',
    lf: 'Lorentz-FitzGerald-Hypothese im Äther-Bild (Michelson-Morley-Experiment als Boot-Analogie: Armlänge d, Ätherwind v, Licht mit c relativ zum Äther, Δt_quer = (2d/c)·γ): Der Arm in Bewegungsrichtung soll auf d/γ verkürzt sein. Bringe die Schritte der Rechnung, die dann Δt_längs = Δt_quer ergibt, in die richtige Reihenfolge.'
  };
  const ORDER_Q = {
    td: 'Wie folgt mit der Lichtuhr $Δt\'\' = Δt\'·γ$? Bring die Rechenschritte in die richtige Reihenfolge.',
    lc: 'Wie folgt die Längenkontraktion $L = \\frac{L_0}{γ}$ aus der Zeitdilatation? Bring die Schritte in die richtige Reihenfolge.',
    lf: 'Wie hätte eine Verkürzung des Arms das Nullresultat erklärt? Bring die Rechenschritte in die richtige Reihenfolge.'
  };
  const OK_TEXT = {
    td: 'Vom ruhenden System über Pythagoras bis $Δt\'\' = Δt\'·γ$ – jeder Schritt folgt aus dem vorherigen.',
    lc: 'In dieser Herleitung folgt die Verkürzung aus der Zeitdilatation. Grundsätzlich sind beide gleichwertige Folgen der Postulate.',
    lf: 'Im Äther-Bild würde die Kontraktion das Nullresultat erklären. Sie bleibt aber ad hoc.'
  };
  // Modus und Wiederholung (Welt 10) teilen sich die Aufgaben: Frage, Text für „Frag Claude“ und Quellmodus hängen an jeder Aufgabe
  // derivation: Herleitung für Teil C der Generalprobe (nicht der freiwillige Bonus)
  for (const O of ORDERS) { O.m = 'derive'; O.q = ORDER_Q[O.key]; O.task = ORDER_TASK[O.key]; if (O.key !== 'lf') O.derivation = true; }
  for (const G of GAP_SENTENCES) { G.m = 'derive'; G.q = 'Ergänze die Lücke im Satz.'; G.task = GAP_SCENE; }
  const CHECK_Q = () => h('p', { class: 'muted', html: rich('Kontrollfrage: **Relativ zu wem bewegt sich die Uhr? Der misst die längere Zeit.**') });

  registerMode('w2', 'derive', (root, ctx) => {
    const KEY = 'w2/derive';
    const st = () => Store.data.parts[KEY] || {};
    const isDone = k => !!st()[k];
    const keys = ['td', 'lc', 'gaps']; // Bonus 'lf' ist freiwillig
    // Altstand bis 1.4.0: Eine Wiederholung blieb ganz gelöst stehen. Dann wie nach jedem Abschluss frisch beginnen.
    if (ctx.done() && keys.every(isDone)) Progress.clearPart('w2', 'derive');
    let mistakes = st().mistakes || 0;
    let ended = false; // nach dem Abschluss nichts mehr speichern: beim nächsten Mal geht es frisch los
    const setP = o => { if (ended) return; Store.data.parts[KEY] = Object.assign({}, Store.data.parts[KEY], o); Store.save(); };
    const save = () => setP({ mistakes });

    function markDone(k, i) {
      setP({ [k]: true, mistakes });
      tabBar.markDone(i);
      if (keys.every(isDone)) {
        ended = true;
        ctx.finish(starsFrom(mistakes, 1, 4), 'Herleitungen sitzen! Zeitdilatation und Längenkontraktion sind jetzt im Formelheft.');
        Progress.clearPart('w2', 'derive');
      }
    }
    const tab0 = clamp(Math.floor(+st().tab || 0), 0, ORDERS.length);
    const tabBar = tabs([...ORDERS.map(o => ({ label: o.tab, done: isDone(o.key) })), { label: 'Lückentext', done: isDone('gaps') }], i => show(i), tab0);
    const body = h('div', { class: 'stack' });
    root.append(tabBar, body); // Häkchen nur für Teile, die in diesem Durchgang gelöst sind

    function show(i) {
      body.innerHTML = '';
      setP({ tab: i });
      ctx.setHelp({ task: GAP_SCENE, answer: '', feedback: '', values: {} });
      if (i < ORDERS.length) orderPuzzle(ORDERS[i], i); else gapText(i);
    }
    const tabBtn = (i, text, cls = 'btn') => h('button', { class: cls, type: 'button', onclick: () => { tabBar.select(i); show(i); } }, text);
    // Nach der Längenkontraktion geht es zum Lückentext; der Bonus ist ein freiwilliger Abstecher
    const goTab = i => ORDERS[i] && ORDERS[i].key === 'lf'
      ? h('div', { class: 'row' }, tabBtn(ORDERS.length, 'Weiter: Lückentext', 'btn primary'), tabBtn(i, 'Bonus: Lorentz-FitzGerald (freiwillig)', 'btn ghost'))
      : h('div', { class: 'row' }, tabBtn(i, i < ORDERS.length ? 'Weiter: ' + ORDERS[i].tab : 'Weiter: Lückentext'));

    function orderPuzzle(O, tabIdx) {
      const card = orderq({
        q: O.q, steps: O.steps, free: O.free || [], task: O.task, done: isDone(O.key), okText: OK_TEXT[O.key],
        onMiss: () => { if (O.key !== 'lf') { mistakes++; save(); } }, // Bonus-Fehler kosten keine Sterne
        onSolved: () => { card.add(goTab(tabIdx + 1)); markDone(O.key, tabIdx); }
      });
      if (isDone(O.key)) card.add(goTab(tabIdx + 1));
      body.append(h('div', { class: 'sheet lined stack', style: { position: 'relative' } }, h('h2', { class: 'ink', html: rich(O.title) }), card),
        why(O.key === 'lf'
          ? '**Bonus:** Diese Rechnung erklärt das Nullresultat im Äther-Bild – aber nur, weil Lorentz und FitzGerald die Verkürzung extra annehmen. Einstein braucht diese Annahme nicht: Bei ihm folgt $L = L_0/γ$ aus den Postulaten.'
          : '**Tipp zum Vorgehen:** Jeder Schritt darf nur verwenden, was vorher schon dasteht. Frag dich bei jedem Schritt: Woraus folgt er?'),
        CHECK_Q());
    }

    function gapText(tabIdx) {
      const s = st();
      const F = qFlow({
        label: 'Satz', total: GAP_SENTENCES.length,
        solved: isDone('gaps') ? GAP_SENTENCES.length : s.gn, at: s.gat,
        save: ({ n, at }) => setP({ gn: n, gat: at }),
        make: (i, done, next) => gapq({ q: GAP_SENTENCES[i].q, text: GAP_SENTENCES[i].text, gaps: GAP_SENTENCES[i].gaps, task: GAP_SENTENCES[i].task, done,
          onMiss: (m, add) => { mistakes += add; save(); }, onSolved: () => next() }),
        onAll: (last, fresh) => {
          last.add(h('div', { class: 'note', html: rich('**Alles richtig!** Damit hast du die ganze Herleitung in Worten und Formeln beisammen.') }));
          if (fresh) markDone('gaps', tabIdx);
        }
      });
      body.append(h('div', { class: 'sheet lined stack' }, h('h2', { class: 'ink' }, 'Lückentext'), h('p', { class: 'muted' }, 'Satz für Satz: Lücke antippen, im Wortkasten wählen, dann prüfen.'), F.el), CHECK_Q());
    }

    show(tab0);
  });

  /* Wiederholung (Welt 10): dieselben Objekte. Herleitungen (derivation) für Teil C; der Bonus Lorentz-FitzGerald bleibt
     freiwillig und im Modus. Lückentext: nur Sätze, die allein stehen; die Sätze 2 bis 4 setzen die Herleitung des
     Satzes davor fort („Nach dem Einsetzen …“, „Nach dem Wurzelziehen …“). */
  const GAPS_ALONE = new Set([GAP_SENTENCES[0], GAP_SENTENCES[4], GAP_SENTENCES[5]]);
  (globalThis.W2Q = globalThis.W2Q || {}).derive = { ORDERS, GAP_SENTENCES }; // für die Tests
  if (typeof registerReview === 'function') registerReview('w2', {
    order: ORDERS.filter(O => O.derivation),
    gap: GAP_SENTENCES.filter(G => GAPS_ALONE.has(G))
  });
})();
