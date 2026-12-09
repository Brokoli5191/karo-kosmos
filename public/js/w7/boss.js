'use strict';
/* =====================================================================
   Welt 7 · Modus 9: Boss – Schularbeit
   Teil A Multiple Choice (je 1 P), Teil B Rechnen (je 2 P),
   Teil C Schlusskette ordnen (6 P): vom Spektrum über Wien zur
   Temperatur, ins HRD und zum Lebensabschnitt, Teil D Erklären (je 3 P).
   Wiederholung aus Welt 1, 2 und 4: 3 MC + 2 Rechnungen = 7 von 35 P (20 %).
   Eine Aufgabe pro Screen, freies Blättern, beliebig oft wiederholbar.
   ===================================================================== */
(() => {
  const { lamChecks, tChecks, solT, solLam } = W7.wienChecks;
  const B = KKStar.B_HEFT;

  const MC = [
    { world: 'w7', mode: 'comic', q: 'Stern A leuchtet rötlich, Stern B bläulich-weiß. Was gilt für ihre Oberflächentemperaturen?',
      opts: [
        { t: 'B ist heißer: Sein Maximum liegt bei kürzeren Wellenlängen.', ok: true, why: 'Genau. Je heißer, desto kürzer $λ_{max}$ (Wien) und desto bläulicher die Mischung im Sichtbaren. Rot ist die kühlste Glühfarbe.' },
        { t: 'A ist heißer: Rot steht schließlich für große Hitze.', why: 'Das ist die Alltagsfalle (roter Wasserhahn). Ein Körper glüht zuerst rot – bei der niedrigsten Glühtemperatur.' },
        { t: 'Beide gleich heiß: Die Farbe hängt nur von der Entfernung ab.', why: 'Die Farbe eines Sterns kommt von seiner Oberflächentemperatur, nicht von der Entfernung.' }
      ], hint: 'Welche Farbe glüht ein Körper zuerst, wenn er heiß wird?' },
    { world: 'w7', mode: 'hrd', q: 'Ein Stern steht im HRD **ganz links unten**. Was weißt du über ihn?',
      opts: [
        { t: 'Er ist heiß, aber sehr lichtschwach – ein Weißer Zwerg.', ok: true, why: 'Links heißt heiß, unten heißt lichtschwach. Heiß und trotzdem lichtschwach geht nur mit winziger Oberfläche: ein Weißer Zwerg.' },
        { t: 'Er ist kühl und sehr lichtschwach – ein Roter Zwerg wie Proxima.', why: 'Temperaturachse verkehrt gelesen: Im HRD nimmt die Temperatur nach rechts ab. Rote Zwerge stehen rechts unten.' },
        { t: 'Er ist heiß und extrem hell – ein blauer Überriese.', why: 'Heiß stimmt (links), aber unten heißt lichtschwach. Überriesen stehen ganz oben.' }
      ], hint: 'Wie laufen die beiden Achsen im HRD?' },
    { world: 'w7', mode: 'labor', q: 'Die Sonne hat ihr Strahlungsmaximum bei etwa 500 nm, im Blaugrünen. Warum wirkt sie trotzdem **weiß**?',
      opts: [
        { t: 'Alle sichtbaren Farben kommen kräftig an, gemischt ergibt das Weiß.', ok: true, why: 'Genau. Die Kurve ist um das Maximum herum breit: Rot, Grün und Blau kommen fast gleich stark an. Wien liefert die Lage des Maximums, nicht allein den Farbeindruck.' },
        { t: 'Das Grün um das Maximum wird von der Erdatmosphäre fast ganz verschluckt.', why: 'Auch im Weltall, ohne Luft, ist die Sonne weiß. Das Licht ist schon an der Quelle eine Mischung aller Farben.' },
        { t: 'Das Maximum ist so schmal, dass dort kaum Licht zusammenkommt.', why: 'Umgekehrt: Das Maximum ist sehr breit. Gerade deshalb kommen alle sichtbaren Farben kräftig an.' }
      ], hint: 'Wie breit ist die Strahlungskurve um ihr Maximum herum?' },
    { world: 'w7', mode: 'leben', q: 'Welcher dieser Sterne lebt **am längsten**?',
      opts: [
        { t: 'Ein Roter Zwerg mit 0,3 Sonnenmassen.', ok: true, why: 'Massearme Sterne verbrauchen ihren Wasserstoff extrem sparsam: Rote Zwerge leben weit über 100 Mrd. Jahre.' },
        { t: 'Ein Stern mit 1 Sonnenmasse wie die Sonne.', why: 'Die Sonne lebt rund 10 Mrd. Jahre auf der Hauptreihe. Massearme Rote Zwerge leben noch viel länger.' },
        { t: 'Ein blauer Stern mit 20 Sonnenmassen.', why: 'Die Falle „größere Masse heißt längeres Leben“: Massereiche Sterne verbrauchen ihren Vorrat viel schneller und leben nur wenige Mio. Jahre.' }
      ], hint: 'Mehr Masse heißt mehr Brennstoff – aber wie schnell wird er verbraucht?' },
    { world: 'w7', mode: 'sonne', q: 'Wie endet das Leben der **Sonne**?',
      opts: [
        { t: 'Roter Riese, planetarischer Nebel, Weißer Zwerg.', ok: true, why: 'Genau. Für eine Supernova braucht ein Stern mehr als etwa 8 Sonnenmassen.' },
        { t: 'Roter Überriese, Supernova, dann ein Neutronenstern.', why: 'So enden massereiche Sterne über etwa 8 Sonnenmassen. Die Sonne hat dafür zu wenig Masse.' },
        { t: 'Roter Riese, Supernova und am Ende ein Schwarzes Loch.', why: 'Die Sonne wird keine Supernova, und Schwarze Löcher entstehen nur aus den massereichsten Sternen.' }
      ], hint: 'Die Masse entscheidet – und die Sonne hat genau 1 Sonnenmasse.' },
    { world: 'w1', mode: 'sorter', q: 'Was besagt das **zweite Postulat** der speziellen Relativitätstheorie?',
      opts: [
        { t: 'Licht hat in jedem Inertialsystem dieselbe Geschwindigkeit $c$.', ok: true, why: 'Genau: die Konstanz der Lichtgeschwindigkeit, unabhängig von der Bewegung der Quelle und des Beobachters.' },
        { t: 'Licht ist in Fahrtrichtung der Quelle schneller als $c$, nach hinten langsamer.', why: 'Das wäre die klassische Geschwindigkeitsaddition. Für Licht gilt sie nicht: Es hat in jedem Inertialsystem $c$.' },
        { t: 'Licht breitet sich nur im Ruhesystem des Äthers mit $c$ aus.', why: 'Einen Ätherwind gibt es nicht – das zeigt der Michelson-Morley-Versuch. Licht hat in jedem Inertialsystem $c$.' }
      ], hint: 'Postulat 1 betrifft die Naturgesetze, Postulat 2 das Licht.' },
    { world: 'w2', mode: 'eigenzeit', q: 'Eine Uhr fliegt schnell an dir vorbei. Welche Zeit **misst** du im Vergleich zu ihrer Eigenzeit $Δt_0$?',
      opts: [
        { t: 'Eine längere Zeit: $Δt = γ·Δt_0$.', ok: true, why: 'Genau. Die Eigenzeit misst die Uhr in ihrem Ruhesystem; sie ist immer die kürzeste gemessene Zeit.' },
        { t: 'Eine kürzere Zeit: $Δt = Δt_0/γ$.', why: 'Falsche Richtung: Relativ zur Uhr bewegt, misst du die längere Zeit, $Δt = γ·Δt_0$ mit $γ > 1$.' },
        { t: 'Dieselbe Zeit: Uhren gehen überall gleich.', why: 'Sobald sich die Uhr relativ zu dir bewegt, ist $γ > 1$, und du misst $Δt = γ·Δt_0$.' }
      ], hint: 'Wer misst die Eigenzeit – die Uhr selbst oder du?' },
    { world: 'w4', mode: 'zwillinge', q: 'Zweistein fliegt schnell zu einem Stern und wieder zurück, Einstein bleibt auf der Erde. Wer ist beim Wiedersehen **jünger**?',
      opts: [
        { t: 'Zweistein – er wechselt bei der Umkehr das Inertialsystem.', ok: true, why: 'Genau. Die Situation ist nicht symmetrisch: Nur Zweistein kehrt um und wechselt dabei das Inertialsystem. Seine Borduhr zeigt beim Wiedersehen weniger.' },
        { t: 'Einstein – für Zweistein ist ja die Erde die bewegte Uhr.', why: 'Das wäre richtig, wenn beide die ganze Zeit in einem Inertialsystem blieben. Zweistein wechselt aber bei der Umkehr das System.' },
        { t: 'Keiner – beide bewegen sich relativ zueinander gleich schnell.', why: 'Gleich schnell ja, aber nicht symmetrisch: Nur Zweistein kehrt um. Er ist beim Wiedersehen jünger.' }
      ], hint: 'Wer von beiden bleibt die ganze Zeit in einem einzigen Inertialsystem?' }
  ];

  /* Teil B: Werte wie im Wien-Rechner (Heft-Konstante 2,9·10⁻³ m·K, 2 % Toleranz) */
  const sirius = B / 9900 * 1e9, skin = B / 306 * 1e6, rigel = B / 240e-9;
  const CALC = [
    { world: 'w7', mode: 'wien', q: 'Sirius A, der hellste Stern am Nachthimmel, hat eine Oberflächentemperatur von ca. $9900\\,\\text{K}$. Bei welcher Wellenlänge liegt das Maximum seiner Strahlung? Gib $λ_{max}$ in nm an.',
      unit: 'nm', answer: sirius, rel: .02, checks: lamChecks(sirius, 'nm', 1e-9, 9900),
      hint: '$λ_{max} = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{T}$ ergibt Meter. $1\\,\\text{m} = 10^9\\,\\text{nm}$.',
      solution: solLam(9900, sirius, 'nm') + ' Das liegt im Ultraviolett.' },
    { world: 'w7', mode: 'wien', q: 'Die Haut eines Menschen hat etwa $33\\,\\text{°C}$. Bei welcher Wellenlänge liegt das Maximum ihrer Wärmestrahlung? Gib $λ_{max}$ in µm an.',
      unit: 'µm', answer: skin, rel: .02, checks: lamChecks(skin, 'µm', 1e-6, 306, 33),
      hint: 'Zuerst in Kelvin umrechnen: $T = ϑ + 273$. Dann Wien; $1\\,\\text{m} = 10^6\\,\\text{µm}$.',
      solution: 'In Kelvin: $T = 33 + 273 = 306\\,\\text{K}$. ' + solLam(306, skin, 'µm') + ' Das ist Infrarot – darum zeigt eine Wärmebildkamera Menschen, unser Auge aber nicht.' },
    { world: 'w7', mode: 'wien', q: 'Das Strahlungsmaximum des bläulich-weißen Sterns Rigel liegt bei etwa $240\\,\\text{nm}$. Welche Oberflächentemperatur hat Rigel? Gib $T$ in K an.',
      unit: 'K', answer: rigel, rel: .02, checks: tChecks(rigel, 240e-9, 'nm'),
      hint: 'Erst $λ_{max}$ in Meter umrechnen ($1\\,\\text{nm} = 10^{−9}\\,\\text{m}$), dann $T = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{λ_{max}}$.',
      solution: solT(240e-9, rigel, '240\\,\\text{nm}') + ' (Literatur: ca. 12 100 K.)' },
    { world: 'w7', mode: 'wien', q: 'Stern A hat sein Strahlungsmaximum bei $λ_A = 300\\,\\text{nm}$, Stern B bei $λ_B = 900\\,\\text{nm}$. Wie viel Mal so heiß wie Stern B ist Stern A? Gib den Faktor $T_A/T_B$ an.',
      unit: '', answer: 3, tol: .03,
      checks: [
        { test: v => Math.abs(v - 1 / 3) < .01, msg: 'Umgekehrt: Kürzere Wellenlänge heißt **heißer**. Weil $λ_{max}·T$ konstant ist, gilt $\\frac{T_A}{T_B} = \\frac{λ_B}{λ_A}$.' },
        { test: v => Math.abs(v - 600) < 1, msg: 'Gefragt ist ein Faktor (ein Verhältnis), keine Differenz.' }
      ],
      hint: '$λ_{max}·T$ ist für beide Sterne gleich groß.',
      solution: '$\\frac{T_A}{T_B} = \\frac{λ_B}{λ_A} = \\frac{900\\,\\text{nm}}{300\\,\\text{nm}} = 3$, weil $λ_A·T_A = λ_B·T_B$ gilt. Stern A ist 3-mal so heiß.' },
    { world: 'w4', mode: 'raumschiff', q: 'Ein Raumschiff fliegt mit $v = 0{,}8\\,c$ zu Proxima Centauri, im Erdsystem $4{,}2$ Lj entfernt. Wie lange dauert der Flug, gemessen im **Erdsystem**?',
      unit: 'Jahre', answer: 5.25, tol: .05,
      checks: [
        { test: v => Math.abs(v - 3.36) < .05, msg: 'Zeit ist Strecke **durch** Geschwindigkeit: $t = \\frac{s}{v}$.' },
        { test: v => Math.abs(v - 3.15) < .05, msg: 'Das ist die Zeit an Bord. Gefragt ist die Flugdauer im Erdsystem: $t = \\frac{s}{v}$.' },
        { test: v => Math.abs(v - 4.2) < .05, msg: 'So lange bräuchte das Licht. Das Schiff ist mit $0{,}8\\,c$ langsamer.' }
      ],
      hint: '$t = \\frac{s}{v}$; mit Lichtjahren und Jahren ist $c = 1\\,\\text{Lj/Jahr}$.',
      solution: '$t = \\frac{4{,}2\\,\\text{Lj}}{0{,}8\\,\\text{Lj/Jahr}} = 5{,}25\\,\\text{Jahre}$.' },
    { world: 'w2', mode: 'eigenzeit', q: 'Derselbe Flug zu Proxima Centauri dauert im Erdsystem $5{,}25$ Jahre ($v = 0{,}8\\,c$, $γ = \\frac{5}{3}$). Wie viel Zeit vergeht **an Bord** (Eigenzeit der Borduhr)?',
      unit: 'Jahre', answer: 3.15, tol: .05,
      checks: [
        { test: v => Math.abs(v - 8.75) < .05, msg: 'Mal $γ$ ist die falsche Richtung: Die Borduhr misst die Eigenzeit, die kürzere Zeit. $Δt_0 = \\frac{Δt}{γ}$.' },
        { test: v => Math.abs(v - 5.25) < .05, msg: 'Das ist die Zeit im Erdsystem. An Bord vergeht weniger: $Δt_0 = \\frac{Δt}{γ}$.' }
      ],
      hint: 'Die Borduhr misst die Eigenzeit: $Δt_0 = \\frac{Δt}{γ}$.',
      solution: '$Δt_0 = \\frac{Δt}{γ} = 5{,}25\\,\\text{Jahre}·\\frac{3}{5} = 3{,}15\\,\\text{Jahre}$.' }
  ];

  /* Teil C: die Schlusskette (Wien-Rechnung reproduzieren, dann einordnen). Die Kette beginnt (laut Aufgabe) mit dem Ablesen; Umrechnen und Umstellen dürfen danach tauschen. */
  const PRO = [
    { t: '**Ablesen:** Im Spektrum liegt das Maximum bei $λ_{max} = 725\\,\\text{nm}$.', need: '' },
    { t: '**Umrechnen:** $λ_{max} = 725\\,\\text{nm} = 7{,}25·10^{−7}\\,\\text{m}$.', need: 'Umrechnen kann man erst, wenn $λ_{max}$ aus dem Spektrum abgelesen ist.' },
    { t: '**Umstellen:** Aus $λ_{max}·T = 2{,}9·10^{−3}\\,\\text{m·K}$ folgt $T = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{λ_{max}}$.', need: 'Die Schlusskette beginnt beim Spektrum: erst ablesen, dann rechnen.' },
    { t: '**Einsetzen:** $T = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{7{,}25·10^{−7}\\,\\text{m}} = 4000\\,\\text{K}$.', need: 'Einsetzen geht erst, wenn die Formel umgestellt ist und $λ_{max}$ in Metern dasteht.' },
    { t: '**Ins HRD:** $T = 4000\\,\\text{K}$ (rechts, kühl) und $L ≈ 300\\,L_☉$ (weit über der Hauptreihe): ein Roter Riese.', need: 'Für die Lage im HRD braucht man zuerst die Temperatur.' },
    { t: '**Lebensabschnitt:** Im Kern ist der Wasserstoff verbraucht. Später stößt der Stern seine Hülle ab und endet als Weißer Zwerg.', need: 'Den Lebensabschnitt liest man erst aus der Lage im HRD ab.' }
  ];
  const PRO_FREE = [[1, 2]];
  const PRO_TASK = 'Von einem Stern sind bekannt: Im Spektrum liegt das Strahlungsmaximum bei 725 nm, die Leuchtkraft ist ca. 300 Sonnen-Leuchtkräfte. Die Schritte vom Spektrum über das Wien’sche Gesetz (λmax·T = 2,9·10^−3 m·K) zur Temperatur, zur Lage im Hertzsprung-Russell-Diagramm und zum Lebensabschnitt sollen in die richtige Reihenfolge gebracht werden. Die Kette beginnt mit dem Ablesen im Spektrum.';
  const proPts = m => (m === 0 ? 6 : m === 1 ? 4 : m === 2 ? 2 : 1);

  const EXPLAIN = [
    { world: 'w7', mode: 'comic', id: 'e1', q: 'Erkläre, warum ein Stück Eisen beim Erhitzen zuerst **rot** glüht und erst bei höherer Temperatur **weiß** – obwohl sein Strahlungsmaximum dabei im Infrarot bleibt.',
      keys: ['Ein heißer Körper strahlt ein ganzes Spektrum ab (Strahlungskurve), nicht nur eine Wellenlänge.', 'Je heißer, desto höher die Kurve und desto weiter wandert ihr Maximum zu kürzeren Wellenlängen (Wien).', 'Zuerst reicht nur der langwellige Ausläufer ins Sichtbare – das rote Ende ⇒ Rotglut.', 'Bei höherer Temperatur kommen auch Gelb, Grün und ein wenig Blau dazu, und das Glühen wird sehr hell ⇒ es wirkt fast weiß.', 'Den Farbeindruck macht das sichtbare Stück der Kurve, nicht allein die Lage des Maximums.'] },
    { world: 'w7', mode: 'hrd', id: 'e2', q: 'Beteigeuze (ca. 3600 K) und Proxima Centauri (ca. 3000 K) leuchten beide rötlich, aber Beteigeuze hat eine rund 60 Millionen Mal so große Leuchtkraft. Erkläre, was daraus folgt und wo die beiden im HRD stehen.',
      keys: ['Ähnliche Temperatur ⇒ jeder Quadratmeter Oberfläche strahlt etwa gleich viel ab.', 'So viel mehr Leuchtkraft geht nur mit viel mehr Oberfläche ⇒ Beteigeuze ist riesig, Proxima klein.', 'Beide stehen rechts im HRD, weil sie kühl sind.', 'Beteigeuze steht ganz oben (Überriese), Proxima ganz unten am Ende der Hauptreihe (Roter Zwerg).'] },
    { world: 'w7', mode: 'leben', id: 'e3', q: 'Erkläre, warum massereiche Sterne **kürzer** leben als die Sonne, obwohl sie mehr Brennstoff haben – und wie ihr Leben endet.',
      keys: ['Massereiche Sterne haben mehr Wasserstoff als Brennstoff.', 'Sie strahlen aber tausende Male heller ⇒ sie verbrauchen ihren Vorrat viel schneller.', 'Darum dauert ihre Zeit auf der Hauptreihe nur einige Mio. Jahre statt rund 10 Mrd. Jahre wie bei der Sonne.', 'Am Ende: Überriese, Supernova, Neutronenstern – bei den massereichsten ein Schwarzes Loch.'] }
  ];

  const GRADES = [[87.5, 'Sehr gut (1)'], [75, 'Gut (2)'], [62.5, 'Befriedigend (3)'], [50, 'Genügend (4)'], [0, 'Nicht genügend (5)']];
  const TOTAL = MC.length * 1 + CALC.length * 2 + 6 + EXPLAIN.length * 3; // 35
  W7.data.boss = { MC, CALC, PRO, PRO_FREE, PRO_TASK, EXPLAIN, GRADES, TOTAL, proPts };

  /* Wiederholung (Welt 10): Teil A, B und D der Schularbeit, nur der Stoff dieser Welt (world/mode bleiben, die
     Wiederholung aus Welt 1, 2 und 4 melden diese Welten selbst). Teil C nicht: keine Herleitung (Teil C nur Welt 1/2). */
  const own = t => t.world === 'w7';
  if (typeof registerReview === 'function') registerReview('w7', { mcq: MC.filter(own), num: CALC.filter(own), explain: EXPLAIN.filter(own) });

  registerMode('w7', 'boss', (root, ctx) => {
    const pts = {};
    const sv = Store.data.parts['w7/boss'] || {};
    const saved = sv.pts || {};
    const ek = Object.assign({}, sv.ek || {});
    // Fehlversuche je Aufgabe, sofort gespeichert: Nach dem Neuladen gibt es dafür nicht wieder volle Punkte
    const miss = Object.assign({}, sv.miss || {});
    const missOf = key => miss[key] || 0;
    const addMiss = key => d => { miss[key] = missOf(key) + d; persist(); };
    let ready = false, submitted = false;
    ctx.setHelp({ task: 'Übungsaufgaben zum Wien’schen Verschiebungsgesetz, zum Hertzsprung-Russell-Diagramm und zu den Lebenswegen der Sterne, dazu Wiederholung von Postulaten, Zeitdilatation und Raumschiff-Reisen.', values: {} });
    const TASKS = [];
    const st = qSteps({ label: 'Aufgabe', total: MC.length + CALC.length + 1 + EXPLAIN.length, onShow: () => { if (ready) persist(); update(); } });
    const paper = h('div', { class: 'test-paper sheet' });
    paper.append(
      h('div', { class: 'test-head' },
        h('div', { class: 'pixel red' }, 'Schularbeit · Physik'),
        h('h2', {}, 'Wien, HRD und Sternleben'),
        h('div', { class: 'test-meta' }, h('span', {}, 'Name: ', h('span', { class: 'hand-line' }, 'ich')), h('span', {}, 'Punkte: ', h('b', { class: 'pts-total' }, '0'), ' / ' + TOTAL))),
      h('p', { class: 'muted', html: rich('Eine Aufgabe pro Seite, blättern mit „Zurück“ und „Weiter“. Falsche Antworten werden erklärt, du darfst nochmal: Beim 1. Versuch gibt es volle Punkte, danach weniger. Am Ende abgeben.') }),
      st.el);
    const submit = h('button', { class: 'btn primary block', disabled: true }, 'Schularbeit abgeben');
    const status = h('p', { class: 'muted center' });
    const toOpen = h('button', { class: 'btn small', type: 'button', hidden: true }, 'Zur nächsten offenen Aufgabe');
    const result = h('div');

    function persist() {
      if (submitted) return; // nach der Abgabe ist der Zwischenstand leer (Wiederholung startet frisch)
      Store.data.parts['w7/boss'] = { v: 1, pts: Object.assign({}, pts), ek: Object.assign({}, ek), miss: Object.assign({}, miss), at: Math.max(0, st.index) };
      Store.save();
    }
    function update() {
      const got = Object.values(pts).reduce((a, b) => a + (b || 0), 0);
      $('.pts-total', paper).textContent = fmt(got, 2);
      const open = TASKS.filter(t => pts[t.key] === undefined);
      submit.disabled = open.length > 0 || submitted;
      status.textContent = open.length
        ? `Noch ${open.length} Aufgabe${open.length === 1 ? '' : 'n'} offen${open.length <= 6 ? ': ' + open.map(t => t.n).join(', ') : ''}.`
        : 'Alles bearbeitet. Du kannst abgeben.';
      toOpen.hidden = !open.length || (open.length === 1 && open[0].n - 1 === st.index);
    }
    toOpen.addEventListener('click', () => {
      for (let k = 1; k <= TASKS.length; k++) { const j = (st.index + k) % TASKS.length; if (pts[TASKS[j].key] === undefined) { Sound.play('click'); st.show(j); return; } }
    });
    function task(key, points, partLabel, card, mode, world = 'w7') {
      const badge = h('span', { class: 'pbox' }, `__ / ${fmt(points)} P`);
      const wrap = h('section', { class: 'task' }, h('div', { class: 'task-h' }, h('span', { class: 'tlabel' }, partLabel), badge), card);
      TASKS.push({ key, points, n: TASKS.length + 1, mode, world, wrap });
      wrap.setPts = (p, fresh = true) => {
        pts[key] = p;
        badge.textContent = `${fmt(p, 2)} / ${fmt(points)} P`;
        badge.classList.remove('full', 'part', 'zero');
        badge.classList.add(p >= points ? 'full' : p > 0 ? 'part' : 'zero');
        if (fresh) { persist(); st.refresh(); }
        update();
      };
      st.add(wrap);
      if (saved[key] !== undefined) wrap.setPts(saved[key], false);
      return wrap;
    }
    const was = key => saved[key] !== undefined;

    MC.forEach((m, i) => {
      let t;
      const key = 'mc' + i;
      const card = mcq({ q: m.q, opts: m.opts, hint: m.hint, done: was(key), onDone: () => t.setPts(missOf(key) === 0 ? 1 : missOf(key) === 1 ? .5 : 0) });
      askCtx(card, { lab: false }, false);
      if (!was(key)) liveMiss(card, addMiss(key));
      t = task(key, 1, 'Teil A · Multiple Choice', card, m.mode, m.world);
    });
    CALC.forEach((c, i) => {
      let t;
      const key = 'r' + i;
      const card = numq(Object.assign({}, c, { countReveal: false, done: was(key) ? (saved[key] === 0 ? 'shown' : true) : false,
        onDone: (first, mis, revealed) => t.setPts(revealed ? 0 : missOf(key) === 0 ? 2 : missOf(key) === 1 ? 1 : .5) }));
      askCtx(card, { lab: false }, false);
      if (!was(key)) liveMiss(card, addMiss(key));
      t = task(key, 2, 'Teil B · Rechnen', card, c.mode, c.world);
    });
    {
      let t;
      const card = orderq({
        q: 'Ein Stern: Maximum im Spektrum bei $725\\,\\text{nm}$, Leuchtkraft $L ≈ 300\\,L_☉$. Die Kette beginnt mit dem Ablesen im Spektrum. Bring die **6 Schritte** vom Spektrum bis zum Lebensabschnitt in die richtige Reihenfolge.',
        steps: PRO, free: PRO_FREE, task: PRO_TASK, done: was('p0'),
        okTitle: 'Schlusskette vollständig!', okText: () => `Richtig geordnet. ${proPts(missOf('p0'))} von 6 Punkten.`,
        needDefault: 'Jeder Schritt darf nur verwenden, was vorher schon dasteht. Beginn mit dem, was man im Spektrum abliest, und hör mit dem Lebensabschnitt auf.',
        listLabel: 'Schritte der Schlusskette',
        hintFirst: 'Womit fängt alles an? Mit dem, was man im Spektrum direkt abliest.',
        hintLater: 'Welcher Schritt braucht **nur** das, was in den grün markierten Schritten schon dasteht?',
        onMiss: () => addMiss('p0')(1),
        onSolved: () => t.setPts(proPts(missOf('p0')))
      });
      askCtx(card, { lab: false }, false);
      t = task('p0', 6, 'Teil C · Schlusskette ordnen', card, 'detektiv', 'w7');
    }
    EXPLAIN.forEach((e, i) => {
      let t;
      const key = 'e' + i;
      const card = explainq({ q: e.q, keys: e.keys, id: 'w7-boss-' + e.id, score: (k, n) => Math.round(k / n * 3 * 10) / 10,
        done: was(key) ? { checked: ek[key] } : null,
        onRated: (p, sel) => { ek[key] = sel; t.setPts(p); } });
      askCtx(card, { lab: false }, false);
      t = task(key, 3, 'Teil D · Erklären', card, e.mode, e.world);
    });
    if (Number.isInteger(sv.at)) st.show(clamp(sv.at, 0, TASKS.length - 1), false);
    else { const firstOpen = TASKS.findIndex(t => pts[t.key] === undefined); st.show(firstOpen >= 0 ? firstOpen : 0, false); }
    ready = true;

    submit.addEventListener('click', () => {
      if (submitted) return;
      const got = Object.values(pts).reduce((a, b) => a + b, 0);
      const pct = bossPct(got, TOTAL);
      const grade = GRADES.find(g => pct >= g[0])[1];
      const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : 1;
      const weak = {};
      TASKS.forEach(T => { if (pts[T.key] < T.points) weak[T.world + '/' + T.mode] = (weak[T.world + '/' + T.mode] || 0) + 1; });
      result.innerHTML = '';
      result.append(h('div', { class: 'sheet stack grade-card', style: { position: 'relative' } },
        h('h2', {}, 'Ergebnis'),
        h('div', { class: 'big-num' }, `${fmt(got, 2)} / ${TOTAL} Punkte · ${bossPctText(pct)} %`),
        h('div', { class: 'grade pixel' }, grade),
        h('p', { class: 'muted' }, 'Notenschlüssel nur als Beispiel (87,5 / 75 / 62,5 / 50 %). Deine Lehrkraft legt ihren eigenen fest.'),
        Object.keys(weak).length ? h('div', { class: 'stack-s' }, h('span', { class: 'pixel' }, 'Zum Wiederholen:'),
          h('div', { class: 'row' }, ...Object.keys(weak).filter(k => WORLDS[k.split('/')[0]]).map(k => {
            const [w, m] = k.split('/');
            const world = WORLDS[w];
            const mode = world.modes.find(x => x.id === m);
            return h('button', { class: 'btn small', onclick: () => Router.go(w + '-' + m) }, `Welt ${world.num || w.slice(1)}: ${mode ? mode.title : m}`);
          }))) : h('p', {}, 'Keine Schwachstellen. Stark!')));
      const stp = h('div', { class: 'stamp stay' + (pct >= 50 ? '' : ' no') }, h('span', { class: 'stamp-ink' }, pct >= 50 ? grade.split(' (')[0].toUpperCase() : 'NOCHMAL!'));
      $('.grade-card', result).append(stp);
      submitted = true;
      submit.disabled = true;
      toOpen.hidden = true;
      Progress.clearPart('w7', 'boss');
      ctx.finish(stars, `Schularbeit abgegeben: ${fmt(got, 2)} von ${TOTAL} Punkten (${grade}). Der Spickzettel ist jetzt freigeschaltet.`);
      result.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
    });

    root.append(paper, status, h('div', { class: 'row', style: { justifyContent: 'center' } }, toOpen), submit, result);
    update();
  });
})();
