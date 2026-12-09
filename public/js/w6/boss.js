'use strict';
/* =====================================================================
   Welt 6 · Modus 9: Boss – Schularbeit „Sehen und Messen“
   Teil A Multiple Choice (je 1 P), Teil B Rechnen (je 2 P),
   Teil C Herleitung von v_schein (6 P), Teil D Erklären (je 3 P).
   Ca. 20 % Wiederholung aus Welt 2–4. Eine Aufgabe pro Screen, alle
   Aufgaben sind wie bei einer echten Schularbeit frei anwählbar.
   ===================================================================== */
(() => {
  const K = W6Kit, S = KKSeen;

  const MC = [
    { world: 'w6', mode: 'kamera', q: 'Ein Foto zeigt ein schnell bewegtes Objekt. Was für Licht ist auf dem Foto?',
      opts: [
        { t: 'Licht, das gleichzeitig ankommt, aber verschieden früh losgeschickt wurde.', ok: true, why: 'Genau: gleichzeitig angekommen, zu verschiedenen Zeiten losgeschickt. Darum sieht ein schnelles Objekt anders aus, als es gemessen ist.' },
        { t: 'Licht, das an allen Punkten des Objekts zugleich, also im selben Moment, losgeschickt wurde.', why: 'Gleichzeitig losgeschicktes Licht käme bei verschieden langen Wegen gerade nicht gleichzeitig an.' },
        { t: 'Nur das Licht des Punkts, der der Kamera am nächsten ist, die anderen kommen später.', why: 'Das Foto zeigt alle Punkte, aber jeden aus einer anderen Zeit.' }
      ], hint: 'Ein Foto ist ein Moment der Ankunft.' },
    { world: 'w6', mode: 'stab', q: 'Ein gerader Stab fliegt quer zu seiner Länge mit hoher Geschwindigkeit direkt auf dich zu. Wie erscheinen seine Enden?',
      opts: [
        { t: 'Nach hinten gebogen, weil ihr Licht losflog, als der Stab weiter weg war.', ok: true, why: 'Längerer Weg ⇒ früher losgeschickt ⇒ der anfliegende Stab war da weiter weg. Das Bild ist eine Hyperbel.' },
        { t: 'Nach vorne gebogen, weil ihr Licht schon länger unterwegs ist.', why: 'Länger unterwegs heißt früher losgeschickt, also als der Stab weiter weg war: nach hinten.' },
        { t: 'Gerade, aber kürzer, weil die Längenkontraktion den Stab staucht.', why: 'Quer zur Bewegung gibt es keine Kontraktion. Und gesehen ist der Stab gebogen.' }
      ], hint: 'Wo war der anfliegende Stab, als das Licht der Enden losflog?' },
    { world: 'w6', mode: 'comic', q: 'Was stimmt über die Längenkontraktion?',
      opts: [
        { t: 'Sie ist eine Messung mit gleichzeitigen Marken; das Aussehen kommt extra dazu.', ok: true, why: 'Genau. Messen: gleichzeitig markieren. Sehen: gleichzeitig ankommen. Zwei verschiedene Dinge.' },
        { t: 'Sie ist eine optische Täuschung, die nur durch die verschiedenen Lichtlaufzeiten entsteht.', why: 'Gleichzeitig gesetzte Marken haben wirklich den Abstand $\\frac{L_0}{γ}$. Sie ist keine Täuschung.' },
        { t: 'Man sieht sie auf jedem Foto eines schnellen Objekts direkt als verkürztes Bild.', why: 'Ein Foto mischt Licht aus verschiedenen Zeiten. Was man sieht, ist nicht direkt die gemessene Länge.' }
      ], hint: 'Messen ≠ Sehen.' },
    { world: 'w6', mode: 'ueberlicht', q: 'Ein Objekt nähert sich dir direkt mit $0{,}8\\,c$, scheinbar kommt es aber mit $4\\,c$ näher. Warum widerspricht das der Relativitätstheorie nicht?',
      opts: [
        { t: 'Die Ankünfte des Lichts sind gestaucht, echt ist es langsamer als Licht.', ok: true, why: '$v_{schein} = \\frac{v}{1 − v/c} = 4\\,c$ ist nur gesehen. Gemessen fliegt es mit $0{,}8\\,c$.' },
        { t: 'Die Relativitätstheorie gilt nur in der Nähe der Erde, nicht im fernen Weltall.', why: 'Sie gilt überall. Die $4\\,c$ sind ein Laufzeiteffekt beim Sehen.' },
        { t: 'Das Licht dieses Objekts ist mit $4\\,c$ unterwegs und überholt alles andere.', why: 'Licht ist immer $c$ schnell (2. Postulat). Nur die Wege der späteren Blitze werden kürzer.' }
      ], hint: 'Gesehen oder gemessen?' },
    { world: 'w6', mode: 'detektiv', q: 'Du siehst heute einen Stern aufleuchten, der 100 Lichtjahre entfernt ist. Wann ist das wirklich passiert?',
      opts: [
        { t: 'Vor 100 Jahren: So lange war das Licht unterwegs.', ok: true, why: '„Alles, was man sieht, ist in der Vergangenheit passiert. Je weiter etwas weg ist, desto weiter in der Vergangenheit.“' },
        { t: 'Genau jetzt, denn ich sehe es ja in diesem Moment aufleuchten.', why: 'Du siehst Licht, das jetzt ankommt. Losgeschickt wurde es vor 100 Jahren.' },
        { t: 'In 100 Jahren, weil das Licht erst unterwegs ist.', why: 'Das Licht ist schon da, sonst würdest du nichts sehen. Das Ereignis liegt in der Vergangenheit.' }
      ], hint: 'Licht schafft ein Lichtjahr pro Jahr.' },
    { world: 'w6', mode: 'stab', q: 'Ein Stab (in Ruhe 4 Ls lang) fliegt quer zu seiner Länge mit $0{,}6\\,c$ auf eine Kamera zu. Wie liegt er **gemessen** im System der Kamera, alle Punkte zur selben Zeit markiert?',
      opts: [
        { t: 'Gerade und 4 Ls lang.', ok: true, why: 'Zur selben Zeit markiert liegen alle Punkte gleich weit weg. Quer zur Bewegung gibt es keine Längenkontraktion.' },
        { t: 'Gebogen wie auf dem Foto.', why: 'Die Biegung gibt es nur beim Sehen. Gemessen ist der Stab gerade.' },
        { t: 'Gerade und $\\frac{4\\,\\text{Ls}}{γ}$ lang.', why: 'Kontrahiert wird nur in Bewegungsrichtung. Der Stab steht quer dazu.' }
      ], hint: 'Messen = gleichzeitig markieren. Kontraktion nur längs.' },
    { world: 'w2', mode: 'train', q: 'In welche Richtung ist ein bewegter Körper gemessen kontrahiert?',
      opts: [
        { t: 'Nur in Bewegungsrichtung.', ok: true, why: 'Quer zur Bewegung bleibt alles gleich – darum ist der Spiegelabstand der Lichtuhr in beiden Systemen gleich.' },
        { t: 'In alle Richtungen gleich.', why: 'Quer zur Bewegung passiert nichts.' },
        { t: 'Nur quer zur Bewegung.', why: 'Umgekehrt: nur längs.' }
      ], hint: 'Denk an den Spiegelabstand der Lichtuhr.' },
    { world: 'w3', mode: 'signal', q: 'Zwei Blitze schlagen im Bahnsteigsystem **gleichzeitig** vorne und hinten an einem vorbeifahrenden Zug ein. Sind sie im Zugsystem gleichzeitig?',
      opts: [
        { t: 'Nein: Gleichzeitigkeit an verschiedenen Orten längs der Bewegung ist relativ.', ok: true, why: 'Genau. Und das ist **kein** Laufzeiteffekt: Der Unterschied bleibt, auch wenn man die Laufzeit herausrechnet.' },
        { t: 'Ja: Was in einem System gleichzeitig ist, ist in jedem System gleichzeitig.', why: 'Gleichzeitigkeit an verschiedenen Orten längs der Bewegung hängt vom System ab.' },
        { t: 'Nein, aber nur, weil das Licht verschieden lange unterwegs ist.', why: 'Das wäre ein Laufzeiteffekt. Der Unterschied bleibt aber auch nach dem Herausrechnen der Laufzeit.' }
      ], hint: 'Ist Gleichzeitigkeit an verschiedenen Orten absolut oder relativ?' }
  ];

  const CALC = [
    { world: 'w6', mode: 'ueberlicht', q: 'Ein Raumschiff fliegt mit $v = 0{,}75\\,c$ direkt auf dich zu. Mit welcher Geschwindigkeit scheint es dir näher zu kommen? Gib $v_{schein}$ in Vielfachen von $c$ an.', unit: '$c$', answer: S.apparentApproach(.75), rel: .02,
      checks: [
        { test: v => Math.abs(v - S.apparentRecede(.75)) < .01, msg: 'Das ist $\\frac{v}{1 + v/c}$, die Formel für **Wegflug**. Beim Anflug: $\\frac{v}{1 − v/c}$.' },
        { test: v => Math.abs(v - 4) < .05, msg: 'Das ist nur $\\frac{1}{1 − v/c}$. Oben steht noch $v$: mal $0{,}75$.' },
        { test: v => Math.abs(v - .75) < .01, msg: 'Das ist die echte Geschwindigkeit. Gefragt ist die scheinbare.' }
      ], hint: '$v_{schein} = \\frac{v}{1 − v/c}$.', solution: '$v_{schein} = \\frac{0{,}75\\,c}{1 − 0{,}75} = \\frac{0{,}75\\,c}{0{,}25} = 3\\,c$' },
    { world: 'w6', mode: 'stab', q: 'Ein Stab steht quer zu seiner Flugrichtung und fliegt mit $v = 0{,}5\\,c$ direkt auf eine Kamera zu. Im Moment des Fotos ist seine Mitte gemessen $6·10^{5}$ km entfernt. In welcher Entfernung erscheint die Mitte auf dem Foto? (in km)', unit: 'km', answer: S.seenCenter(6e5, .5), rel: .02,
      checks: [
        { test: v => Math.abs(v - 6e5) < 6e3, msg: 'Das ist die **gemessene** Entfernung. Gesehen: $\\frac{x}{1 − v/c}$.' },
        { test: v => Math.abs(v - 4e5) < 4e3, msg: '$\\frac{x}{1 + v/c}$ passt nicht: Beim Anflug war die Mitte beim Aussenden **weiter** weg.' },
        { test: v => Math.abs(v - 9e5) < 9e3, msg: 'Nicht $x·(1 + v/c)$: Das Licht der Mitte war $τ = \\frac{x}{c − v}$ unterwegs, gesehen bei $x + v·τ = \\frac{x}{1 − v/c}$.' }
      ], hint: '$c·τ = x + v·τ$ ⇒ gesehen bei $\\frac{x}{1 − v/c}$.', solution: '$x_{gesehen} = \\frac{x}{1 − v/c} = \\frac{6·10^{5}\\,\\text{km}}{0{,}5} = 1{,}2·10^{6}\\,\\text{km}$' },
    { world: 'w6', mode: 'ueberlicht', q: 'Ein Schiff fliegt mit $v = 0{,}6\\,c$ direkt auf Einstein zu, von Boje 1 (9 Lj entfernt) bis Boje 2 (3 Lj entfernt). Bei beiden Bojen blitzt eine Lampe. Wie viele Jahre liegen zwischen den **Ankünften** der beiden Blitze bei Einstein? ($c = 1$ Lj pro Jahr)', unit: 'Jahre', answer: S.race({ beta: .6, d1: 9, s: 6 }).dtSeen, rel: .02,
      checks: [
        { test: v => Math.abs(v - 10) < .05, msg: '10 J ist die **gemessene** Flugdauer $\\frac{6\\,\\text{Lj}}{0{,}6\\,c}$. Gesehen: Ankunft 2 minus Ankunft 1.' },
        { test: v => Math.abs(v - 13) < .05, msg: '13 J ist die Ankunftszeit des zweiten Blitzes. Gefragt ist der Abstand der Ankünfte.' },
        { test: v => Math.abs(v - 16) < .05, msg: 'Laufzeit des zweiten Blitzes addieren, nicht die Strecke: Ankunft 2 = 10 + 3 = 13 J.' }
      ], hint: 'Ankunft 1: $0 + 9$ J. Ankunft 2: $10 + 3$ J.', solution: '$Δt = \\frac{6\\,\\text{Lj}}{0{,}6\\,\\text{Lj/J}} = 10$ J; Ankünfte bei $t_{an,1} = 0 + 9 = 9$ J und $t_{an,2} = 10 + 3 = 13$ J; $Δt_{sehen} = 13\\,\\text{J} − 9\\,\\text{J} = 4$ J' },
    { world: 'w6', mode: 'ueberlicht', q: 'Ein Objekt scheint sich dir direkt mit $v_{schein} = 2\\,c$ zu nähern. Wie schnell ist es wirklich? (in Vielfachen von $c$)', unit: '$c$', answer: S.betaFromApparent(2), rel: .02,
      checks: [
        { test: v => Math.abs(v - 2) < .02, msg: 'Das ist die scheinbare Geschwindigkeit. Echt ist sie kleiner als $c$.' },
        { test: v => Math.abs(v - .5) < .01, msg: 'Nur der Kehrwert reicht nicht. Aus $2·(1 − \\frac{v}{c}) = \\frac{v}{c}$ folgt $\\frac{v}{c} = \\frac{2}{3}$.' }
      ], hint: '$v_{schein}·(1 − \\frac{v}{c}) = v$.', solution: '$2·(1 − \\frac{v}{c}) = \\frac{v}{c}$ ⇒ $2 − 2·\\frac{v}{c} = \\frac{v}{c}$ ⇒ $\\frac{v}{c} = \\frac{2}{3} ≈ 0{,}667$, also $v ≈ 0{,}667\\,c$' },
    { world: 'w2', mode: 'eigenzeit', q: 'Ein Stab hat die Eigenlänge $L_0 = 100$ m und fliegt in Längsrichtung mit $v = 0{,}6\\,c$ an dir vorbei ($γ = 1{,}25$). Wie lang ist er für dich gemessen? (in m)', unit: 'm', answer: 80, rel: .01,
      checks: [
        { test: v => Math.abs(v - 100) < .5, msg: 'Das ist die Eigenlänge. Gemessen ist der bewegte Stab kürzer.' },
        { test: v => Math.abs(v - 125) < .5, msg: 'Mal $γ$ ist falsch herum: $L = \\frac{L_0}{γ}$.' }
      ], hint: '$L = \\frac{L_0}{γ}$.', solution: '$L = \\frac{L_0}{γ} = \\frac{100\\,\\text{m}}{1{,}25} = 80\\,\\text{m}$' },
    { world: 'w4', mode: 'raumschiff', q: 'Ein Stern ist im Erdsystem 12 Lj entfernt, ein Schiff fliegt mit $0{,}6\\,c$ hin ($γ = 1{,}25$). Wie viele Jahre dauert der Flug für die **Besatzung** (Bordzeit)?', unit: 'Jahre', answer: 16, rel: .01,
      checks: [
        { test: v => Math.abs(v - 20) < .1, msg: 'Das ist die Erdzeit $\\frac{12}{0{,}6}$. Die Bordzeit ist um den Faktor $γ$ kürzer.' },
        { test: v => Math.abs(v - 25) < .1, msg: 'Mal $γ$ ist falsch herum: $τ = \\frac{t_{Erde}}{γ}$.' }
      ], hint: '$t_{Erde} = \\frac{12}{0{,}6}$, dann durch $γ$.', solution: '$t_{Erde} = \\frac{12\\,\\text{Lj}}{0{,}6\\,\\text{Lj/J}} = 20$ J, $τ = \\frac{t_{Erde}}{γ} = \\frac{20\\,\\text{J}}{1{,}25} = 16$ J' }
  ];

  const EXPLAIN = [
    { world: 'w6', mode: 'stab', id: 'e1', q: 'Erkläre, warum ein gerader Stab, der quer zu seiner Länge mit hoher Geschwindigkeit direkt auf eine Kamera zufliegt, auf dem Foto nach hinten gebogen aussieht, obwohl er gemessen gerade ist.',
      keys: ['Ein Foto zeigt Licht, das gleichzeitig bei der Kamera ankommt.', 'Licht von den Enden hat einen längeren Weg, wurde also früher losgeschickt.', 'Damals war der anfliegende Stab weiter weg: Die Enden erscheinen weiter hinten (Hyperbel).', 'Gemessen (alle Punkte gleichzeitig markiert) ist der Stab gerade; quer zur Bewegung gibt es keine Kontraktion.', 'Sehen ≠ Messen: Die Verzerrung ist ein Laufzeiteffekt, nicht die Längenkontraktion.'] },
    { world: 'w6', mode: 'ueberlicht', id: 'e2', q: 'Erkläre, warum ein Objekt, das mit $0{,}8\\,c$ direkt auf dich zufliegt, scheinbar mit $4\\,c$ näher kommt, und warum das der Relativitätstheorie nicht widerspricht.',
      keys: ['Jeder spätere Lichtblitz startet näher und hat einen kürzeren Weg.', 'Die Ankünfte sind gestaucht: $Δt_{sehen} = Δt·(1 − v/c)$.', '$v_{schein} = \\frac{s}{Δt_{sehen}} = \\frac{v}{1 − v/c} = \\frac{0{,}8\\,c}{0{,}2} = 4\\,c$.', 'Gemessen ist das Objekt langsamer als Licht ($0{,}8\\,c$); nichts überholt das Licht.', 'Es ist ein Laufzeiteffekt beim Sehen, keine Messung.'] }
  ];

  const GRADES = [[87.5, 'Sehr gut (1)'], [75, 'Gut (2)'], [62.5, 'Befriedigend (3)'], [50, 'Genügend (4)'], [0, 'Nicht genügend (5)']];
  const DER_PTS = 6;
  const TOTAL = MC.length + CALC.length * 2 + DER_PTS + EXPLAIN.length * 3; // 32, Wiederholung 6 P (≈ 19 %)
  const derPts = m => (m === 0 ? 6 : m === 1 ? 4 : m === 2 ? 2 : 1);
  const rep = w => (w === 'w6' ? '' : ' · Wiederholung');

  registerMode('w6', 'boss', (root, ctx) => {
    const pts = {};
    const sv = Store.data.parts['w6/boss'] || {};
    const saved = sv.pts || {};
    const ek = Object.assign({}, sv.ek || {});
    // Fehlversuche je Aufgabe, sofort gespeichert: Nach dem Neuladen gibt es dafür nicht wieder volle Punkte
    const miss = Object.assign({}, sv.miss || {});
    const missOf = key => miss[key] || 0;
    const addMiss = key => d => { miss[key] = missOf(key) + d; persist(); };
    let ready = false, submitted = false;
    ctx.setHelp({ task: 'Übungsaufgaben zur optischen Verzerrung bei hohen Geschwindigkeiten (Sehen und Messen, gebogener Stab, scheinbare Überlichtgeschwindigkeit), dazu Wiederholung von Längenkontraktion, Zeitdilatation und Gleichzeitigkeit.', values: {} });
    const TASKS = [];
    const st = qSteps({ label: 'Aufgabe', total: MC.length + CALC.length + 1 + EXPLAIN.length, onShow: () => { if (ready) persist(); update(); } });
    const paper = h('div', { class: 'test-paper sheet' },
      h('div', { class: 'test-head' },
        h('div', { class: 'pixel red' }, 'Schularbeit · Physik'),
        h('h2', {}, 'Sehen und Messen: optische Verzerrung'),
        h('div', { class: 'test-meta' }, h('span', {}, 'Name: ', h('span', { class: 'hand-line' }, 'ich')), h('span', {}, 'Punkte: ', h('b', { class: 'pts-total' }, '0'), ' / ' + TOTAL))),
      h('p', { class: 'muted', html: rich('Eine Aufgabe pro Seite, blättern mit „Zurück“ und „Weiter“, in beliebiger Reihenfolge. Falsche Antworten werden erklärt, du darfst nochmal: Beim 1. Versuch gibt es volle Punkte, danach weniger. Das Formelheft ist erlaubt. Am Ende abgeben.') }),
      st.el);
    const submit = h('button', { class: 'btn primary block', type: 'button', disabled: true }, 'Schularbeit abgeben');
    const status = h('p', { class: 'muted center' });
    const toOpen = h('button', { class: 'btn small', type: 'button', hidden: true }, 'Zur nächsten offenen Aufgabe');
    const result = h('div');

    function persist() {
      if (submitted) return; // nach der Abgabe ist der Zwischenstand leer (Wiederholung startet frisch)
      Store.data.parts['w6/boss'] = { pts: Object.assign({}, pts), ek: Object.assign({}, ek), miss: Object.assign({}, miss), at: Math.max(0, st.index) };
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
    function task(key, points, partLabel, card, info) {
      const badge = h('span', { class: 'pbox' }, `__ / ${fmt(points)} P`);
      const wrap = h('section', { class: 'task' }, h('div', { class: 'task-h' }, h('span', { class: 'tlabel' }, partLabel), badge), card);
      TASKS.push({ key, points, n: TASKS.length + 1, mode: info.mode, world: info.world, wrap });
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
      t = task(key, 1, 'Teil A · Multiple Choice' + rep(m.world), card, m);
    });
    CALC.forEach((c, i) => {
      let t;
      const key = 'r' + i;
      const card = numq(Object.assign({}, c, { countReveal: false, done: was(key) ? (saved[key] === 0 ? 'shown' : true) : false,
        onDone: (first, mis, revealed) => t.setPts(revealed ? 0 : missOf(key) === 0 ? 2 : missOf(key) === 1 ? 1 : .5) }));
      askCtx(card, { lab: false }, false);
      if (!was(key)) liveMiss(card, addMiss(key));
      t = task(key, 2, 'Teil B · Rechnen' + rep(c.world), card, c);
    });
    {
      let t;
      const D = K.DERIV_SCHEIN;
      const card = orderq({
        q: `Bring die **${D.steps.length} Schritte** der Herleitung von $v_{schein} = \\frac{v}{1 − v/c}$ in eine richtige Reihenfolge. Ein Objekt fliegt mit $v$ direkt auf dich zu und sendet zwei Lichtblitze aus.`,
        steps: D.steps, free: D.free, task: D.task, done: was('d0'),
        intro: 'So geht’s: am Griff ⋮⋮ ziehen, oder einen Schritt antippen (mit der Tastatur: Tab und Enter) und dann die Stelle, an die er soll. Die beiden Ankunftszeiten dürfen tauschen.',
        okTitle: 'Herleitung vollständig!', okText: () => `Richtig geordnet. ${derPts(missOf('d0'))} von ${DER_PTS} Punkten.`,
        needDefault: 'Jeder Schritt darf nur verwenden, was vorher schon dasteht. Fang mit den zwei Blitzen an, hör mit dem Zahlenbeispiel auf.',
        onMiss: () => addMiss('d0')(1),
        onSolved: () => t.setPts(derPts(missOf('d0')))
      });
      askCtx(card, { lab: false }, false);
      if (!was('d0')) K.kbdSort(card);
      t = task('d0', DER_PTS, 'Teil C · Herleitung', card, { world: 'w6', mode: 'herleitung' });
    }
    EXPLAIN.forEach((e, i) => {
      let t;
      const key = 'e' + i;
      const card = explainq({ q: e.q, keys: e.keys, id: 'w6-boss-' + e.id, score: (k, n) => Math.round(k / n * 3 * 10) / 10,
        done: was(key) ? { checked: ek[key] } : null,
        onRated: (p, sel) => { ek[key] = sel; t.setPts(p); } });
      askCtx(card, { lab: false }, false);
      t = task(key, 3, 'Teil D · Erklären', card, e);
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
          h('div', { class: 'row' }, ...Object.keys(weak).map(k => {
            const [w, m] = k.split('/');
            const world = WORLDS[w];
            const mode = world && world.modes.find(x => x.id === m);
            return h('button', { class: 'btn small', type: 'button', onclick: () => Router.go(w + '-' + m) }, `Welt ${world ? world.num : w.slice(1)}: ${mode ? mode.title : m}`);
          }))) : h('p', {}, 'Keine Schwachstellen. Stark!')));
      const stp = h('div', { class: 'stamp stay' + (pct >= 50 ? '' : ' no') }, h('span', { class: 'stamp-ink' }, pct >= 50 ? grade.split(' (')[0].toUpperCase() : 'NOCHMAL!'));
      $('.grade-card', result).append(stp);
      submitted = true;
      submit.disabled = true;
      toOpen.hidden = true;
      Progress.clearPart('w6', 'boss');
      ctx.finish(stars, `Schularbeit abgegeben: ${fmt(got, 2)} von ${TOTAL} Punkten (${grade}). Der Spickzettel ist jetzt freigeschaltet.`);
      result.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
    });

    root.append(paper, status, h('div', { class: 'row', style: { justifyContent: 'center' } }, toOpen), submit, result);
    update();
  });

  /* Wiederholung (Welt 10): nur die Aufgaben dieser Welt (world/mode bleiben). Den Wiederholungsteil aus Welt 2 bis 4
     melden diese Welten selbst; die Herleitung von Teil C steht im Pool des Herleitungs-Puzzles. */
  const own = x => x.world === 'w6';
  if (typeof registerReview === 'function') registerReview('w6', { mcq: MC.filter(own), num: CALC.filter(own), explain: EXPLAIN.filter(own) });
})();
