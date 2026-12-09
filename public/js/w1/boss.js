'use strict';
/* =====================================================================
   Welt 1 · Modus 6: Boss – Schularbeit (34 P)
   Teil A Multiple Choice (je 1 P), Teil B Rechnen (je 2 P),
   Teil C Herleitung ordnen (6 P: Laufzeit längs, Schritte aus dem Puzzle),
   Teil D Erklären (je 3 P, Selbstvergleich mit Musterlösung).
   Eine Aufgabe pro Screen, freies Blättern. Fehler werden erklärt,
   man darf nochmal: 1. Versuch volle Punkte, danach weniger.
   Fehlversuche je Aufgabe werden sofort gespeichert (miss).
   ===================================================================== */
(() => {
  const MC = [
    { mode: 'comic', q: 'Warum suchte man im 19. Jahrhundert nach einem Äther?',
      opts: [
        { t: 'Licht ist eine Welle, und man glaubte, jede Welle braucht ein Medium.', ok: true, why: 'Genau: Interferenz zeigt die Wellennatur, und Schall oder Wasserwellen brauchen ein Medium. Also suchte man das Medium des Lichts.' },
        { t: 'Man hielt Licht für einen Teilchenstrom, der wie Schall Luft als Träger braucht.', why: 'Die Äther-Idee kam gerade aus dem **Wellen**bild (Interferenz). Außerdem kommt Licht durch das luftleere All.' },
        { t: 'Man wollte damit beweisen, dass die Erde um die Sonne läuft.', why: 'Dass die Erde um die Sonne läuft, war längst bekannt. Der Äther wurde angenommen, weil man glaubte, jede Welle brauche ein Medium.' }
      ], hint: 'Was zeigt Interferenz über Licht? Und was brauchen Schall- und Wasserwellen?' },
    { mode: 'boot', q: 'Nach der Äther-Theorie läuft Licht mit $c$ relativ zum ruhenden Äther, und die Erde bewegt sich mit $v$ durch den Äther. Wie schnell wäre Licht relativ zur Erde, das auf der Erde **quer** zum Ätherwind läuft (so wie das Quer-Boot quer über den Fluss)?',
      opts: [
        { t: '$c$', why: 'Das wäre ohne Ätherwind, oder nach Einstein. Im Äther-Bild muss man den Wind mitrechnen.' },
        { t: '$c + v$', why: 'Das gilt **längs**, wenn das Licht mit dem Ätherwind läuft.' },
        { t: '$\\sqrt{c^2 − v^2}$', ok: true, why: 'Pythagoras wie beim Quer-Boot: $c^2 = v^2 + c_{eff}^2$.' },
        { t: '$c − v$', why: 'Das gilt **längs**, wenn das Licht gegen den Ätherwind läuft.' },
        { t: '$\\sqrt{c^2 + v^2}$', why: 'Pythagoras andersherum: $c$ (relativ zum Äther) ist hier selbst die Hypotenuse. Die Geschwindigkeit quer ist eine Kathete und damit **kleiner** als $c$: $c_{eff} = \\sqrt{c^2 − v^2}$.' }
      ], hint: 'Denk an das Quer-Boot, das schräg gegen die Strömung halten muss.' },
    { mode: 'labor', q: 'Im Michelson-Interferometer verschiebst du einen der beiden Spiegel um $λ/2$ ($λ$: Wellenlänge des Lichts). Was passiert mit den Interferenzstreifen am Schirm?',
      opts: [
        { t: 'Der Lichtweg ändert sich um $λ$: Ein Streifen wandert durch.', ok: true, why: 'Hin und zurück: $2·λ/2 = λ$, also genau ein Streifen.' },
        { t: 'Der Lichtweg ändert sich nur um $λ/2$: Ein halber Streifen wandert.', why: 'Das Licht läuft den Arm hin **und** zurück, der Weg ändert sich also um $2·λ/2 = λ$.' },
        { t: 'Nichts Sichtbares: So eine kleine Verschiebung merkt man nicht.', why: 'Im Gegenteil: Genau diese Empfindlichkeit macht das Interferometer so wertvoll.' }
      ], hint: 'Hin und zurück!' },
    { mode: 'comic', q: 'Mit Äther erwarteten Michelson und Morley 1887 beim Drehen ihres Apparats eine Verschiebung um etwa 0,4 Streifen. Was haben sie gemessen?',
      opts: [
        { t: 'Höchstens ca. 0,02 Streifen: ein Nullresultat.', ok: true, why: 'Richtig: maximal ca. 0,02, im Mittel deutlich unter 0,01.' },
        { t: 'Wie erwartet etwa 0,4 Streifen – der Ätherwind war messbar.', why: '0,4 war die **Erwartung** mit Äther. Gemessen wurde fast nichts.' },
        { t: 'Etwa 4 Streifen, zehnmal mehr als erwartet.', why: 'Nein, die Verschiebung war viel **kleiner**, nicht größer.' }
      ], hint: 'Das Experiment ist berühmt, weil die Erwartung nicht eintraf.' },
    { mode: 'sorter', q: 'Wie lautet das **2. Postulat** der speziellen Relativitätstheorie?',
      opts: [
        { t: 'Die Lichtgeschwindigkeit $c$ im Vakuum ist in allen Inertialsystemen gleich, unabhängig von Quelle und Beobachter.', ok: true, why: 'Genau, die Konstanz der Lichtgeschwindigkeit.' },
        { t: 'Die Naturgesetze sind in allen Inertialsystemen gleich, kein Inertialsystem ist vor einem anderen ausgezeichnet.', why: 'Das ist **Postulat 1**, das Relativitätsprinzip.' },
        { t: 'Nichts kann schneller sein als das Licht: Kein Signal ist schneller als $c$, und kein Körper mit Masse erreicht $c$.', why: 'Das ist kein Postulat, sondern wird erst später aus der Theorie gefolgert.' },
        { t: 'Licht breitet sich im ruhenden Äther mit $c$ aus; für bewegte Messgeräte gilt dann $c + v$ bzw. $c − v$.', why: 'Das ist die klassische Äther-Vorstellung, die Einstein gerade abgeschafft hat.' }
      ], hint: 'Postulat 2 handelt von $c$.' },
    { mode: 'labor', q: 'Warum verwendeten Michelson und Morley 1887 eine Lampe und keinen Laser?',
      opts: [
        { t: 'Laser gibt es erst ab 1960.', ok: true, why: 'Richtig: 1887 gab es nur Lampenlicht.' },
        { t: 'Laserlicht kann nicht interferieren.', why: 'Im Gegenteil: Laserlicht ist kohärent und interferiert besonders gut. Darum nutzen Schulversuche heute Laser.' },
        { t: 'Ein Laser wäre zu ungenau gewesen.', why: 'Mit einem Laser wäre es sogar einfacher gewesen. Es gab ihn 1887 schlicht noch nicht.' }
      ], hint: 'Denk an die Jahreszahl.' },
    { mode: 'comic', q: 'Welcher Rettungsversuch für den Äther kehrt später in Einsteins Relativitätstheorie als echter Effekt wieder?',
      opts: [
        { t: 'Die Lorentz-FitzGerald-Kontraktion des Arms in Bewegungsrichtung.', ok: true, why: 'Richtig. Damals ad hoc angenommen, bei Einstein als Längenkontraktion $L = L_0/γ$ sauber begründet.' },
        { t: 'Die Äthermitführung: Die Erde zieht den Äther in ihrer Umgebung vollständig mit.', why: 'Die Äthermitführung wurde **widerlegt**.' },
        { t: 'Messungen zu anderen Jahreszeiten, wenn die Erde anders durch den Äther fliegt.', why: 'Das war eine Wiederholung des Experiments, kein Rettungsversuch. Auch sie ergab null.' }
      ], hint: 'Einer der Rettungsversuche hat mit einer Verkürzung zu tun.' }
  ];

  const CALC = [
    { mode: 'boot', q: 'Boot-Analogie: Ein Boot fährt mit $c = 5$ m/s relativ zum Wasser quer über einen Fluss mit der Strömung $v = 3$ m/s und wieder zurück, je $d = 100$ m. Es hält dabei schräg gegen die Strömung, damit es genau gegenüber ankommt. Berechne die Zeit $Δt_{quer}$ für hin und zurück.', unit: 's', answer: 50, tol: .2,
      checks: [
        { test: v => Math.abs(v - 40) < .2, msg: 'Du hast die Strömung ignoriert: $2d/c$ gilt nur für $v = 0$. Quer fährt das Boot effektiv mit $\\sqrt{c^2 − v^2}$.' },
        { test: v => Math.abs(v - 25) < .2, msg: 'Das ist nur **eine** Richtung. Hin und zurück!' },
        { test: v => Math.abs(v - 62.5) < .2, msg: 'Das ist $Δt_{längs}$. Gefragt ist quer.' }
      ],
      hint: 'Zuerst $c_{eff} = \\sqrt{c^2 − v^2}$, dann $Δt = 2d/c_{eff}$.',
      solution: '$c_{eff} = \\sqrt{25 − 9} = 4$ m/s, $Δt_{quer} = \\frac{2·100\\,\\text{m}}{4\\,\\text{m/s}} = 50$ s.' },
    { mode: 'boot', q: 'Boot-Analogie: Ein Boot fährt mit $c = 5$ m/s relativ zum Wasser $d = 100$ m flussabwärts (Strömung $v = 3$ m/s) und wieder zurück. Berechne die Zeit $Δt_{längs}$ für hin und zurück.', unit: 's', answer: 62.5, tol: .2,
      checks: [
        { test: v => Math.abs(v - 40) < .2, msg: 'Hin- und Rückweg heben sich **nicht** auf: Gegen die Strömung bist du viel länger unterwegs.' },
        { test: v => Math.abs(v - 50) < .2, msg: 'Das ist $Δt_{quer}$.' },
        { test: v => Math.abs(v - 12.5) < .2, msg: 'Das ist nur der Hinweg. Hin **und** zurück addieren.' }
      ],
      hint: 'Hin mit $c + v = 8$ m/s, zurück mit $c − v = 2$ m/s.',
      solution: '$Δt_{längs} = \\frac{100}{8} + \\frac{100}{2} = 12{,}5 + 50 = 62{,}5$ s. Kontrolle: $\\frac{2d}{c}·γ^2 = 40·1{,}5625 = 62{,}5$ s.' },
    { mode: 'boot', q: 'Berechne den Faktor $γ = \\frac{1}{\\sqrt{1 − v^2/c^2}}$ für $v = 0{,}6\\,c$.', unit: '', answer: 1.25, tol: .005,
      checks: [
        { test: v => Math.abs(v - .8) < .005, msg: '0,8 ist $\\sqrt{1 − v^2/c^2}$, also $1/γ$. $γ$ ist der Kehrwert.' },
        { test: v => Math.abs(v - 1.5625) < .005, msg: 'Das ist $γ^2$.' },
        { test: v => Math.abs(v - 1.581) < .01, msg: 'Hast du $v/c$ quadriert? Unter der Wurzel steht $1 − v^2/c^2 = 1 − 0{,}36$.' }
      ],
      hint: '$v^2/c^2 = 0{,}36$.',
      solution: '$γ = \\frac{1}{\\sqrt{1 − 0{,}36}} = \\frac{1}{0{,}8} = 1{,}25$' },
    { mode: 'labor', q: 'Erwartete Streifenverschiebung beim Drehen um 90° (Michelson-Morley 1887, Äther-Theorie): $d = 11$ m, $v = 3·10^4$ m/s, $c = 3·10^8$ m/s, $λ = 550$ nm. Berechne $N = \\frac{2d·v^2}{c^2·λ}$.', unit: 'Streifen', answer: .4, tol: .02,
      checks: [
        { test: v => Math.abs(v - .2) < .02, msg: 'Du hast den Faktor 2 weggelassen. Die Drehung um 90° tauscht die Arme, darum verdoppelt sich der Effekt.' },
        { test: v => v > 0 && v < 1e-6, msg: 'Einheiten! $λ$ muss in Metern stehen: $550\\,\\text{nm} = 5{,}5·10^{−7}$ m.' },
        { test: v => v > 1000, msg: 'Hast du $v$ und $c$ quadriert? $(v/c)^2 = 10^{−8}$.' }
      ],
      hint: '$(v/c)^2 = 10^{−8}$ und $λ = 5{,}5·10^{−7}$ m.',
      solution: '$N = \\frac{2·11·10^{−8}}{5{,}5·10^{−7}} = \\frac{2{,}2·10^{−7}}{5{,}5·10^{−7}} = 0{,}4$' },
    { mode: 'labor', q: 'Michelson-Morley 1887 ($d = 11$ m, $v = 3·10^4$ m/s, $c = 3·10^8$ m/s): Mit Äther erwartet man **in einer Stellung** des Apparats (vor dem Drehen) einen Gangunterschied $Δs ≈ d·\\frac{v^2}{c^2}$ zwischen den beiden Armen. Wie groß ist $Δs$ in nm?', unit: 'nm', answer: 110, tol: 2,
      checks: [
        { test: v => Math.abs(v - 220) < 3, msg: '220 nm ist der Wert für beide Stellungen zusammen (nach der Drehung). Gefragt ist eine Stellung.' },
        { test: v => Math.abs(v - 11) < .5 || Math.abs(v - 1100) < 15, msg: 'Prüf die Zehnerpotenz: $11·10^{−8}$ m $= 1{,}1·10^{−7}$ m.' }
      ],
      hint: '$11\\,\\text{m}·10^{−8}$, dann in nm umrechnen.',
      solution: '$Δs ≈ 11\\,\\text{m}·10^{−8} = 1{,}1·10^{−7}\\,\\text{m} = 110$ nm' },
    { mode: 'labor', q: 'Im Michelson-Interferometer wird ein Spiegel um $Δx = 1{,}1$ µm verschoben, das Licht hat $λ = 550$ nm. Wie viele Interferenzstreifen wandern an der Marke vorbei?', unit: 'Streifen', answer: 4, tol: .02,
      checks: [
        { test: v => Math.abs(v - 2) < .02, msg: 'Der Weg zählt doppelt (hin und zurück): Wegänderung $2Δx$.' },
        { test: v => Math.abs(v - 8) < .02, msg: 'Pro Streifen braucht es $λ/2$: $N = 2Δx/λ$, nicht $4Δx/λ$.' }
      ],
      hint: '$N = \\frac{2Δx}{λ}$ mit $Δx = 1100$ nm.',
      solution: '$N = \\frac{2·1100\\,\\text{nm}}{550\\,\\text{nm}} = 4$' }
  ];

  const EXPLAIN = [
    { mode: 'labor', id: 'e1', q: 'Erkläre, warum Michelson und Morley ihren Apparat während der Messung um 90° gedreht haben.',
      keys: ['Die Arme lassen sich nie exakt gleich lang bauen.', 'Man misst deshalb die **Veränderung** der Streifen beim Drehen, nicht ihre Lage.', 'Die Drehung vertauscht die Rollen der Arme (längs ↔ quer).', 'Der Baufehler fällt beim Vergleich heraus, der Äther-Effekt würde sich verdoppeln: $N = \\frac{2d·v^2}{c^2·λ}$.'] },
    { mode: 'boot', id: 'e2', q: 'Zwei Boote fahren mit derselben Geschwindigkeit $c$ relativ zum Wasser je die Strecke $d$ hin und zurück: eines quer über einen strömenden Fluss, eines längs zum Fluss. Erkläre, warum das Quer-Boot zuerst zurück ist.',
      keys: ['Längs: hin mit $c + v$, zurück mit $c − v$.', 'Gegen die Strömung ist das Boot länger unterwegs: Der Rückweg kostet mehr Zeit, als der Hinweg spart.', 'Quer: schräg gegen die Strömung halten, $c_{eff} = \\sqrt{c^2 − v^2}$ in beide Richtungen.', '$\\frac{Δt_{quer}}{Δt_{längs}} = \\sqrt{1 − v^2/c^2} < 1$'] },
    { mode: 'sorter', id: 'e3', q: 'Was bedeutet das Nullresultat von Michelson und Morley, und welche Antwort gab Einstein 1905?',
      keys: ['Kein messbarer Ätherwind: Licht ist in alle Richtungen gleich schnell.', 'Die Rettungsversuche waren widerlegt (Äthermitführung) oder ad hoc (Lorentz-FitzGerald).', 'Einstein: Es gibt keinen Äther und kein ausgezeichnetes Ruhesystem.', 'Postulat 1 (Relativitätsprinzip) und Postulat 2 (Konstanz von $c$).'] }
  ];

  /* Teil C: dieselben Schritte wie die Herleitung „längs“ im Herleitungs-Puzzle (puzzle.js lädt vorher) */
  const DER = W1Q.puzzle.ORDERS.find(o => o.key === 'laengs').steps;
  const DER_TASK = 'Herleitung der Laufzeit längs in der Boot-Analogie zum Michelson-Morley-Experiment: Ein Fluss strömt mit v, ein Boot fährt mit c relativ zum Wasser (v < c) die Strecke d flussabwärts (mit der Strömung) und wieder zurück (gegen die Strömung). Bringe die 6 Schritte der Herleitung von Δt_längs = (2d/c)·γ² mit γ = 1/√(1 − v²/c²) in die richtige Reihenfolge.';
  const derPts = m => (m === 0 ? 6 : m === 1 ? 4 : m === 2 ? 2 : 1);
  /* Teil C als Aufgabe (Optionen für orderq): Schularbeit und Wiederholung (Welt 10, Teil C der Generalprobe) */
  const DER_Q = { m: 'puzzle', derivation: true,
    q: 'Boot-Analogie: Ein Boot fährt mit $c$ relativ zum Wasser die Strecke $d$ flussabwärts (Strömung $v$) und wieder zurück. Bring die **6 Schritte** der Herleitung der Laufzeit $Δt_{längs}$ (hin und zurück) in die richtige Reihenfolge.',
    steps: DER, task: DER_TASK, okTitle: 'Herleitung vollständig!',
    needDefault: 'Jeder Schritt darf nur verwenden, was vorher schon dasteht. Fang mit den beiden Geschwindigkeiten an und hör mit $γ^2$ auf.' };

  const GRADES = [[87.5, 'Sehr gut (1)'], [75, 'Gut (2)'], [62.5, 'Befriedigend (3)'], [50, 'Genügend (4)'], [0, 'Nicht genügend (5)']];
  const TOTAL = MC.length * 1 + CALC.length * 2 + 6 + EXPLAIN.length * 3; // 34
  (globalThis.W1Q = globalThis.W1Q || {}).boss = { MC, CALC, DER, DER_TASK, DER_Q, EXPLAIN, GRADES, TOTAL, derPts };

  registerMode('w1', 'boss', (root, ctx) => {
    const W = WORLDS.w1;
    const pts = {};          // Aufgabe → erreichte Punkte (undefined = offen)
    const sv = Store.data.parts['w1/boss'] || {};
    const saved = sv.pts || {};
    const ek = Object.assign({}, sv.ek || {}); // Erklär-Aufgaben: abgehakte Kernpunkte
    // Fehlversuche je Aufgabe, sofort gespeichert: Nach dem Neuladen gibt es dafür nicht wieder volle Punkte
    const miss = Object.assign({}, sv.miss || {});
    const missOf = key => miss[key] || 0;
    const addMiss = key => d => { miss[key] = missOf(key) + d; persist(); };
    let ready = false, submitted = false;
    ctx.setHelp({ task: 'Übungsaufgaben zum Michelson-Morley-Experiment (Äther, Boot-Analogie mit den Laufzeiten quer und längs und der Herleitung der Laufzeit längs, Interferometer, Nullresultat 1887, Rettungsversuche) und zu den Postulaten der speziellen Relativitätstheorie.', values: {} });
    const TASKS = [];        // { key, points, n, mode, wrap }
    const st = qSteps({ label: 'Aufgabe', total: MC.length + CALC.length + 1 + EXPLAIN.length, onShow: () => { if (ready) persist(); update(); } });
    const paper = h('div', { class: 'test-paper sheet' });
    paper.append(
      h('div', { class: 'test-head' },
        h('div', { class: 'pixel red' }, 'Schularbeit · Physik'),
        h('h2', {}, 'Michelson-Morley & Postulate'),
        h('div', { class: 'test-meta' }, h('span', {}, 'Name: ', h('span', { class: 'hand-line' }, 'ich')), h('span', {}, 'Punkte: ', h('b', { class: 'pts-total' }, '0'), ' / ' + TOTAL))),
      h('p', { class: 'muted' }, 'Eine Aufgabe pro Seite, blättern mit „Zurück“ und „Weiter“. Falsche Antworten werden erklärt, du darfst nochmal: Beim 1. Versuch gibt es volle Punkte, danach weniger. Am Ende abgeben.'),
      st.el);
    const submit = h('button', { class: 'btn primary block', disabled: true }, 'Schularbeit abgeben');
    const status = h('p', { class: 'muted center' });
    const toOpen = h('button', { class: 'btn small', type: 'button', hidden: true }, 'Zur nächsten offenen Aufgabe');
    const result = h('div');

    function persist() {
      if (submitted) return; // nach der Abgabe ist der Zwischenstand leer (Wiederholung startet frisch)
      Store.data.parts['w1/boss'] = { v: 2, pts: Object.assign({}, pts), ek: Object.assign({}, ek), miss: Object.assign({}, miss), at: Math.max(0, st.index) };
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
    function task(key, points, partLabel, card, mode) {
      const badge = h('span', { class: 'pbox' }, `__ / ${fmt(points)} P`);
      const wrap = h('section', { class: 'task' }, h('div', { class: 'task-h' }, h('span', { class: 'tlabel' }, partLabel), badge), card);
      const T = { key, points, n: TASKS.length + 1, mode, wrap };
      wrap.setPts = (p, fresh = true) => {
        pts[key] = p;
        badge.textContent = `${fmt(p, 2)} / ${fmt(points)} P`;
        badge.classList.remove('full', 'part', 'zero');
        badge.classList.add(p >= points ? 'full' : p > 0 ? 'part' : 'zero');
        if (fresh) { persist(); st.refresh(); }
        update();
      };
      TASKS.push(T);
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
      t = task(key, 1, 'Teil A · Multiple Choice', card, m.mode);
    });
    CALC.forEach((c, i) => {
      let t;
      const key = 'r' + i;
      const card = numq(Object.assign({}, c, { countReveal: false, done: was(key) ? (saved[key] === 0 ? 'shown' : true) : false,
        onDone: (first, mis, revealed) => t.setPts(revealed ? 0 : missOf(key) === 0 ? 2 : missOf(key) === 1 ? 1 : .5) }));
      askCtx(card, { lab: false }, false);
      if (!was(key)) liveMiss(card, addMiss(key));
      t = task(key, 2, 'Teil B · Rechnen', card, c.mode);
    });
    {
      let t;
      const card = orderq(w1Opts(DER_Q, {
        done: was('d0'),
        okText: () => `Richtig geordnet. ${derPts(missOf('d0'))} von 6 Punkten.`,
        onMiss: () => addMiss('d0')(1),
        onSolved: () => t.setPts(derPts(missOf('d0')))
      }));
      askCtx(card, { lab: false }, false);
      t = task('d0', 6, 'Teil C · Herleitung', card, 'puzzle');
    }
    EXPLAIN.forEach((e, i) => {
      let t;
      const key = 'e' + i;
      const card = explainq({ q: e.q, keys: e.keys, id: 'w1-boss-' + e.id, score: k => Math.round(k * .75 * 4) / 4,
        done: was(key) ? { checked: ek[key] } : null,
        onRated: (p, sel) => { ek[key] = sel; t.setPts(p); } });
      askCtx(card, { lab: false }, false);
      t = task(key, 3, 'Teil D · Erklären', card, e.mode);
    });
    // Stand vor Teil C (ohne v): Die Erklär-Aufgaben stehen jetzt eine Seite weiter
    const at = Number.isInteger(sv.at) && !sv.v && sv.at >= MC.length + CALC.length ? sv.at + 1 : sv.at;
    if (Number.isInteger(at)) st.show(clamp(at, 0, TASKS.length - 1), false);
    else { const firstOpen = TASKS.findIndex(t => pts[t.key] === undefined); st.show(firstOpen >= 0 ? firstOpen : 0, false); }
    ready = true;

    submit.addEventListener('click', () => {
      if (submitted) return;
      const got = Object.values(pts).reduce((a, b) => a + b, 0);
      const pct = bossPct(got, TOTAL);
      const grade = GRADES.find(g => pct >= g[0])[1];
      const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : 1;
      const weak = {};
      TASKS.forEach(T => { if (pts[T.key] < T.points) weak[T.mode] = (weak[T.mode] || 0) + 1; });
      result.innerHTML = '';
      result.append(h('div', { class: 'sheet stack grade-card', style: { position: 'relative' } },
        h('h2', {}, 'Ergebnis'),
        h('div', { class: 'big-num' }, `${fmt(got, 2)} / ${TOTAL} Punkte · ${bossPctText(pct)} %`),
        h('div', { class: 'grade pixel' }, grade),
        h('p', { class: 'muted' }, 'Notenschlüssel nur als Beispiel (87,5 / 75 / 62,5 / 50 %). Deine Lehrkraft legt ihren eigenen fest.'),
        Object.keys(weak).length ? h('div', { class: 'stack-s' }, h('span', { class: 'pixel' }, 'Zum Wiederholen:'),
          h('div', { class: 'row' }, ...Object.keys(weak).map(m => h('button', { class: 'btn small', onclick: () => Router.go('w1-' + m) }, W.modes.find(x => x.id === m).title)))) : h('p', {}, 'Keine Schwachstellen. Stark!')));
      const stp = h('div', { class: 'stamp stay' + (pct >= 50 ? '' : ' no') }, h('span', { class: 'stamp-ink' }, pct >= 50 ? grade.split(' (')[0].toUpperCase() : 'NOCHMAL!'));
      $('.grade-card', result).append(stp);
      submitted = true;
      submit.disabled = true;
      toOpen.hidden = true;
      Progress.clearPart('w1', 'boss');
      ctx.finish(stars, `Schularbeit abgegeben: ${fmt(got, 2)} von ${TOTAL} Punkten (${grade}). Der Spickzettel ist jetzt freigeschaltet.`);
      result.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
    });

    root.append(paper, status, h('div', { class: 'row', style: { justifyContent: 'center' } }, toOpen), submit, result);
    update();
  });

  /*
   * Wiederholung (Welt 10): Teil A–D sind eigenständig formuliert und gehen ganz in den Pool. Quellmodus ist das
   * schon vorhandene Feld mode (Teil C: das Herleitungs-Puzzle). Dieselben Objekte wie in der Schularbeit.
   */
  if (typeof registerReview === 'function') registerReview('w1', { mcq: MC, num: CALC, order: [DER_Q], explain: EXPLAIN });
})();
