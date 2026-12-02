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
        { t: 'Nur das Licht des Punkts, der der Kamera am nächsten ist.', why: 'Das Foto zeigt alle Punkte, aber jeden aus einer anderen Zeit.' }
      ], hint: 'Ein Foto ist ein Moment der Ankunft.' },
    { world: 'w6', mode: 'stab', q: 'Ein gerader Stab fliegt quer zu seiner Länge mit hoher Geschwindigkeit direkt auf dich zu. Wie erscheinen seine Enden?',
      opts: [
        { t: 'Nach hinten gebogen, weil ihr Licht losflog, als der Stab weiter weg war.', ok: true, why: 'Längerer Weg ⇒ früher losgeschickt ⇒ der anfliegende Stab war da weiter weg. Das Bild ist eine Hyperbel.' },
        { t: 'Nach vorne gebogen, weil ihr Licht schon länger unterwegs ist.', why: 'Länger unterwegs heißt früher losgeschickt, also als der Stab weiter weg war: nach hinten.' },
        { t: 'Gerade, aber kürzer, wegen der Längenkontraktion.', why: 'Quer zur Bewegung gibt es keine Kontraktion. Und gesehen ist der Stab gebogen.' }
      ], hint: 'Wo war der anfliegende Stab, als das Licht der Enden losflog?' },
    { world: 'w6', mode: 'comic', q: 'Was stimmt über die Längenkontraktion?',
      opts: [
        { t: 'Sie ist eine Messung mit gleichzeitigen Marken; das Aussehen kommt extra dazu.', ok: true, why: 'Genau. Messen: gleichzeitig markieren. Sehen: gleichzeitig ankommen. Zwei verschiedene Dinge.' },
        { t: 'Sie ist eine optische Täuschung, die nur durch die verschiedenen Lichtlaufzeiten entsteht.', why: 'Gleichzeitig gesetzte Marken haben wirklich den Abstand $\\frac{L_0}{γ}$. Sie ist keine Täuschung.' },
        { t: 'Man sieht sie auf jedem Foto eines schnellen Objekts direkt.', why: 'Ein Foto mischt Licht aus verschiedenen Zeiten. Was man sieht, ist nicht direkt die gemessene Länge.' }
      ], hint: 'Messen ≠ Sehen.' },
    { world: 'w6', mode: 'ueberlicht', q: 'Ein Objekt nähert sich dir direkt mit $0{,}8\\,c$, scheinbar kommt es aber mit $4\\,c$ näher. Warum widerspricht das der Relativitätstheorie nicht?',
      opts: [
        { t: 'Die Ankünfte des Lichts sind gestaucht, echt ist es langsamer als Licht.', ok: true, why: '$v_{schein} = \\frac{v}{1 − v/c} = 4\\,c$ ist nur gesehen. Gemessen fliegt es mit $0{,}8\\,c$.' },
        { t: 'Weil die Relativitätstheorie nur in der Nähe der Erde und nicht im Weltall gilt.', why: 'Sie gilt überall. Die $4\\,c$ sind ein Laufzeiteffekt beim Sehen.' },
        { t: 'Weil das Licht dieses Objekts mit $4\\,c$ unterwegs ist.', why: 'Licht ist immer $c$ schnell (Postulat 2). Nur die Wege der späteren Blitze werden kürzer.' }
      ], hint: 'Gesehen oder gemessen?' },
    { world: 'w6', mode: 'detektiv', q: 'Du siehst heute einen Stern aufleuchten, der 100 Lichtjahre entfernt ist. Wann ist das wirklich passiert?',
      opts: [
        { t: 'Vor 100 Jahren: So lange war das Licht unterwegs.', ok: true, why: '„Alles, was man sieht, ist in der Vergangenheit passiert. Je weiter etwas weg ist, desto weiter in der Vergangenheit.“' },
        { t: 'Genau jetzt, weil ich es gerade sehe.', why: 'Du siehst Licht, das jetzt ankommt. Losgeschickt wurde es vor 100 Jahren.' },
        { t: 'In 100 Jahren, weil das Licht erst unterwegs ist.', why: 'Das Licht ist schon da, sonst würdest du nichts sehen. Das Ereignis liegt in der Vergangenheit.' }
      ], hint: 'Licht schafft ein Lichtjahr pro Jahr.' },
    { world: 'w6', mode: 'stab', q: 'Ein Stab (in Ruhe 4 Ls lang) fliegt quer zu seiner Länge mit $0{,}6\\,c$ auf eine Kamera zu. Wie liegt er **gemessen** im System der Kamera, alle Punkte zur selben Zeit markiert?',
      opts: [
        { t: 'Gerade und 4 Ls lang.', ok: true, why: 'Zur selben Zeit markiert liegen alle Punkte gleich weit weg. Quer zur Bewegung gibt es keine Längenkontraktion.' },
        { t: 'Gebogen wie auf dem Foto.', why: 'Die Biegung gibt es nur beim Sehen. Gemessen ist der Stab gerade.' },
        { t: 'Gerade und $\\frac{4\\,\\text{Ls}}{γ}$ lang.', why: 'Kontrahiert wird nur in Bewegungsrichtung. Der Stab steht quer dazu.' }
      ], hint: 'Messen = gleichzeitig markieren. Kontraktion nur längs.' },
    { world: 'w2', mode: 'train', q: 'Wiederholung: In welche Richtung ist ein bewegter Körper gemessen kontrahiert?',
      opts: [
        { t: 'Nur in Bewegungsrichtung.', ok: true, why: 'Quer zur Bewegung bleibt alles gleich – darum ist der Spiegelabstand der Lichtuhr in beiden Systemen gleich.' },
        { t: 'In alle Richtungen gleich.', why: 'Quer zur Bewegung passiert nichts.' },
        { t: 'Nur quer zur Bewegung.', why: 'Umgekehrt: nur längs.' }
      ], hint: 'Denk an den Spiegelabstand der Lichtuhr.' },
    { world: 'w3', mode: 'signal', q: 'Wiederholung: Zwei Blitze schlagen im Bahnsteigsystem **gleichzeitig** vorne und hinten an einem vorbeifahrenden Zug ein. Sind sie im Zugsystem gleichzeitig?',
      opts: [
        { t: 'Nein: Gleichzeitigkeit an verschiedenen Orten längs der Bewegung ist relativ.', ok: true, why: 'Genau (Welt 3). Und das ist **kein** Laufzeiteffekt: Der Unterschied bleibt, auch wenn man die Laufzeit herausrechnet.' },
        { t: 'Ja: Was gleichzeitig ist, ist in jedem System gleichzeitig.', why: 'Gleichzeitigkeit an verschiedenen Orten längs der Bewegung hängt vom System ab (Welt 3).' },
        { t: 'Nein, aber nur, weil das Licht verschieden lange unterwegs ist.', why: 'Das wäre ein Laufzeiteffekt. Der Unterschied bleibt aber auch nach dem Herausrechnen der Laufzeit (Welt 3).' }
      ], hint: 'Welt 3: Relativität der Gleichzeitigkeit.' }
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
      ], hint: '$c·τ = x + v·τ$ ⇒ gesehen bei $\\frac{x}{1 − v/c}$.', solution: '$\\frac{x}{1 − v/c} = \\frac{6·10^{5}\\,\\text{km}}{0{,}5} = 1{,}2·10^{6}\\,\\text{km}$' },
    { world: 'w6', mode: 'ueberlicht', q: 'Ein Schiff fliegt mit $v = 0{,}6\\,c$ direkt auf Einstein zu, von Boje 1 (9 Lj entfernt) bis Boje 2 (3 Lj entfernt). Bei beiden Bojen blitzt eine Lampe. Wie viele Jahre liegen zwischen den **Ankünften** der beiden Blitze bei Einstein? ($c = 1$ Lj pro Jahr)', unit: 'Jahre', answer: S.race({ beta: .6, d1: 9, s: 6 }).dtSeen, rel: .02,
      checks: [
        { test: v => Math.abs(v - 10) < .05, msg: '10 J ist die **gemessene** Flugdauer $\\frac{6\\,\\text{Lj}}{0{,}6\\,c}$. Gesehen: Ankunft 2 minus Ankunft 1.' },
        { test: v => Math.abs(v - 13) < .05, msg: '13 J ist die Ankunftszeit des zweiten Blitzes. Gefragt ist der Abstand der Ankünfte.' },
        { test: v => Math.abs(v - 16) < .05, msg: 'Laufzeit des zweiten Blitzes addieren, nicht die Strecke: Ankunft 2 = 10 + 3 = 13 J.' }
      ], hint: 'Ankunft 1: $0 + 9$ J. Ankunft 2: $10 + 3$ J.', solution: '$Δt = \\frac{6}{0{,}6} = 10$ J; Ankünfte bei $9$ J und $10 + 3 = 13$ J; $Δt_{sehen} = 13 − 9 = 4$ J' },
    { world: 'w6', mode: 'ueberlicht', q: 'Ein Objekt scheint sich dir direkt mit $v_{schein} = 2\\,c$ zu nähern. Wie schnell ist es wirklich? (in Vielfachen von $c$)', unit: '$c$', answer: S.betaFromApparent(2), rel: .02,
      checks: [
        { test: v => Math.abs(v - 2) < .02, msg: 'Das ist die scheinbare Geschwindigkeit. Echt ist sie kleiner als $c$.' },
        { test: v => Math.abs(v - .5) < .01, msg: 'Nur der Kehrwert reicht nicht. Aus $2·(1 − \\frac{v}{c}) = \\frac{v}{c}$ folgt $\\frac{v}{c} = \\frac{2}{3}$.' }
      ], hint: '$v_{schein}·(1 − \\frac{v}{c}) = v$.', solution: '$2 − 2·\\frac{v}{c} = \\frac{v}{c}$ ⇒ $\\frac{v}{c} = \\frac{2}{3} ≈ 0{,}667$' },
    { world: 'w2', mode: 'eigenzeit', q: 'Wiederholung: Ein Stab hat die Eigenlänge $L_0 = 100$ m und fliegt in Längsrichtung mit $v = 0{,}6\\,c$ an dir vorbei ($γ = 1{,}25$). Wie lang ist er für dich gemessen? (in m)', unit: 'm', answer: 80, rel: .01,
      checks: [
        { test: v => Math.abs(v - 100) < .5, msg: 'Das ist die Eigenlänge. Gemessen ist der bewegte Stab kürzer.' },
        { test: v => Math.abs(v - 125) < .5, msg: 'Mal $γ$ ist falsch herum: $L = \\frac{L_0}{γ}$.' }
      ], hint: '$L = \\frac{L_0}{γ}$.', solution: '$L = \\frac{100\\,\\text{m}}{1{,}25} = 80$ m' },
    { world: 'w4', mode: 'raumschiff', q: 'Wiederholung: Ein Stern ist im Erdsystem 12 Lj entfernt, ein Schiff fliegt mit $0{,}6\\,c$ hin ($γ = 1{,}25$). Wie viele Jahre dauert der Flug für die **Besatzung** (Bordzeit)?', unit: 'Jahre', answer: 16, rel: .01,
      checks: [
        { test: v => Math.abs(v - 20) < .1, msg: 'Das ist die Erdzeit $\\frac{12}{0{,}6}$. Die Bordzeit ist um den Faktor $γ$ kürzer.' },
        { test: v => Math.abs(v - 25) < .1, msg: 'Mal $γ$ ist falsch herum: $τ = \\frac{t_{Erde}}{γ}$.' }
      ], hint: '$t_{Erde} = \\frac{12}{0{,}6}$, dann durch $γ$.', solution: '$t_{Erde} = 20$ J, $τ = \\frac{20}{1{,}25} = 16$ J' }
  ];

  const EXPLAIN = [
    { world: 'w6', mode: 'stab', id: 'e1', q: 'Erkläre, warum ein gerader Stab, der quer zu seiner Länge mit hoher Geschwindigkeit direkt auf eine Kamera zufliegt, auf dem Foto nach hinten gebogen aussieht, obwohl er gemessen gerade ist.',
      keys: ['Ein Foto zeigt Licht, das gleichzeitig bei der Kamera ankommt.', 'Licht von den Enden hat einen längeren Weg, wurde also früher losgeschickt.', 'Damals war der anfliegende Stab weiter weg: Die Enden erscheinen weiter hinten (Hyperbel).', 'Gemessen (alle Punkte gleichzeitig markiert) ist der Stab gerade; quer zur Bewegung gibt es keine Kontraktion.', 'Sehen ≠ Messen: Die Verzerrung ist ein Laufzeiteffekt, nicht die Längenkontraktion.'] },
    { world: 'w6', mode: 'ueberlicht', id: 'e2', q: 'Erkläre, warum ein Objekt, das mit $0{,}8\\,c$ direkt auf dich zufliegt, scheinbar mit $4\\,c$ näher kommt, und warum das der Relativitätstheorie nicht widerspricht.',
      keys: ['Jeder spätere Lichtblitz startet näher und hat einen kürzeren Weg.', 'Die Ankünfte sind gestaucht: $Δt_{sehen} = Δt·(1 − v/c)$.', '$v_{schein} = \\frac{s}{Δt_{sehen}} = \\frac{v}{1 − v/c} = \\frac{0{,}8\\,c}{0{,}2} = 4\\,c$.', 'Gemessen ist das Objekt langsamer als Licht ($0{,}8\\,c$); nichts überholt das Licht.', 'Es ist ein Laufzeiteffekt beim Sehen, keine Messung.'] }
  ];

  const GRADES = [[87.5, 'Sehr gut (1)'], [75, 'Gut (2)'], [62.5, 'Befriedigend (3)'], [50, 'Genügend (4)'], [0, 'Nicht genügend (5)']];
  const DER_PTS = 6;
  const TOTAL = MC.length + CALC.length * 2 + DER_PTS + EXPLAIN.length * 3;
  const MIN_TEXT = 40;

  registerMode('w6', 'boss', (root, ctx) => {
    const sv = Store.data.parts['w6/boss'] || {};
    const pts = Object.assign({}, sv.pts || {});
    const recs = Object.assign({}, sv.rec || {});
    let pos = Number.isInteger(sv.pos) ? sv.pos : 0;
    const save = () => { Store.data.parts['w6/boss'] = { pts: Object.assign({}, pts), rec: recs, pos }; Store.save(); };
    ctx.setHelp({ task: 'Schularbeit zur optischen Verzerrung: Sehen und Messen, gebogener Stab, scheinbare Überlichtgeschwindigkeit, mit Wiederholung aus der Relativitätstheorie.' });

    const max = {}, meta = {}, tasks = [];
    const total = h('b', { class: 'pts-total' }, '0');
    const paper = h('div', { class: 'test-paper sheet' },
      h('div', { class: 'test-head' },
        h('div', { class: 'pixel red' }, 'Schularbeit · Physik'),
        h('h2', {}, 'Sehen und Messen: optische Verzerrung'),
        h('div', { class: 'test-meta' }, h('span', {}, 'Name: ', h('span', { class: 'hand-line' }, 'ich')), h('span', {}, 'Punkte: ', total, ' / ' + TOTAL))),
      h('p', { class: 'muted', html: rich('Falsche Antworten werden erklärt, du darfst nochmal: beim 1. Versuch volle Punkte, danach weniger. Mit „Zurück“ und „Weiter“ blätterst du durch alle Aufgaben, in beliebiger Reihenfolge. Das Formelheft ist erlaubt (Knopf oben). Am Ende abgeben.') }));
    const steps = qSteps({ label: 'Aufgabe', total: 0 });
    const submit = h('button', { class: 'btn primary block', type: 'button', disabled: true }, 'Schularbeit abgeben');
    const status = h('p', { class: 'muted center' });
    const result = h('div');

    function update() {
      const got = Object.values(pts).reduce((a, b) => a + (b || 0), 0);
      total.textContent = fmt(got, 2);
      const open = Object.keys(max).filter(k => pts[k] === undefined).length;
      submit.disabled = open > 0;
      status.textContent = open ? `Noch ${open} Aufgabe${open === 1 ? '' : 'n'} offen.` : 'Alles bearbeitet. Du kannst abgeben.';
    }
    /** Aufgabe: Kopf (Nummer, Teil, Punkte) direkt in die Karte, damit eine Karte = ein Screen ist */
    function task(key, points, part, info, build, doneView) {
      max[key] = points; meta[key] = info;
      const badge = h('span', { class: 'pbox' }, `__ / ${fmt(points)} P`);
      const head = h('div', { class: 'task-h' }, h('span', { class: 'tnum pixel' }, (tasks.length + 1) + '.'), h('span', { class: 'tlabel' }, part), badge);
      const setPts = p => {
        pts[key] = p; save();
        badge.textContent = `${fmt(p, 2)} / ${fmt(points)} P`;
        badge.classList.remove('full', 'part', 'zero');
        badge.classList.add(p >= points ? 'full' : p > 0 ? 'part' : 'zero');
        update();
      };
      const card = pts[key] !== undefined ? doneView(recs[key] || {}) : build(setPts);
      card.prepend(head);
      if (pts[key] !== undefined) setPts(pts[key]);
      tasks.push(card);
      steps.add(card);
    }
    const tries = card => (card && card._ask ? card._ask.tries.slice(-6).map(t => ({ t: plain(t.t).slice(0, 160), ok: t.ok })) : []);
    const tag = w => (w === 'w6' ? '' : ` · Wiederholung Welt ${w.slice(1)}`);

    MC.forEach((m, i) => {
      const def = Object.assign({ type: 'mcq' }, m);
      task('mc' + i, 1, 'Teil A · Multiple Choice' + tag(m.world), m,
        setPts => { let card = null; card = mcq(Object.assign({}, def, { onDone: (f, mis) => { recs['mc' + i] = { tries: tries(card) }; setPts(mis === 0 ? 1 : mis === 1 ? .5 : 0); } })); return card; },
        rec => K.doneCard(def, rec));
    });
    CALC.forEach((c, i) => {
      const def = Object.assign({ type: 'numq' }, c);
      task('r' + i, 2, 'Teil B · Rechnen' + tag(c.world), c,
        setPts => { let card = null; card = numq(Object.assign({}, def, { countReveal: false, onDone: (f, mis, shown) => { recs['r' + i] = { tries: tries(card), shown: !!shown }; setPts(shown ? 0 : mis === 0 ? 2 : mis === 1 ? 1 : .5); } })); return card; },
        rec => K.doneCard(def, rec));
    });

    /* Teil C: Herleitung von v_schein */
    {
      const P = K.DERIV_SCHEIN, deps = P.steps.map(s => s.deps);
      const qTxt = `Bringe die **${P.steps.length} Schritte** der Herleitung von $v_{schein} = \\frac{v}{1 − v/c}$ in eine richtige Reihenfolge (ein Objekt fliegt mit $v$ direkt auf dich zu und sendet zwei Lichtblitze aus).`;
      task('d0', DER_PTS, 'Teil C · Herleitung', { world: 'w6', mode: 'herleitung' },
        setPts => {
          const card = qcard({ q: qTxt, label: '', ctx: { task: P.task + ' Schritte (gemischt): ' + P.steps.map(s => plain(s.t)).join(' | ') } });
          const order = shuffle(P.steps.map((_, i) => i));
          if (S.firstBadOrder(order, deps) === -1) order.reverse();
          const list = K.sortList(P.steps, order);
          const fb = h('div', { class: 'stack-s' });
          const check = h('button', { class: 'btn primary', type: 'button' }, 'Reihenfolge prüfen');
          let mis = 0;
          sortable(list, { onChange: () => $$('.sort-item', list).forEach(x => x.classList.remove('ok', 'bad')) });
          check.addEventListener('click', () => {
            const items = $$('.sort-item', list), cur = items.map(it => +it.dataset.i);
            items.forEach(x => x.classList.remove('ok', 'bad'));
            fb.innerHTML = '';
            const bad = S.firstBadOrder(cur, deps);
            const tryTxt = 'Reihenfolge: ' + cur.map(i => plain(P.steps[i].t).slice(0, 32) + '…').join(' | ');
            if (bad === -1) {
              items.forEach(x => { x.classList.add('ok'); x.removeAttribute('tabindex'); });
              list.classList.add('locked'); check.disabled = true;
              const p = mis === 0 ? 6 : mis === 1 ? 4 : mis === 2 ? 2 : 1;
              askCtx(card, { tries: card._ask.tries.concat({ t: tryTxt, ok: true }), solved: true, feedback: 'Richtige Reihenfolge.' });
              recs.d0 = { tries: tries(card) };
              setPts(p);
              stamp(card, true); Sound.play('ok');
              fb.append(feedback(true, { title: 'Herleitung vollständig!', body: `Richtig geordnet: ${p} von ${DER_PTS} Punkten.` }));
              return;
            }
            mis++;
            for (let i = 0; i < bad; i++) items[i].classList.add('ok');
            items[bad].classList.add('bad');
            askCtx(card, { tries: card._ask.tries.concat({ t: tryTxt, ok: false }), feedback: `Schritt ${bad + 1} passt noch nicht: ${plain(P.steps[cur[bad]].need)}` });
            stamp(card, false); Sound.play('no');
            fb.append(feedback(false, { title: `Schritt ${bad + 1} passt noch nicht.`, reason: P.steps[cur[bad]].need || 'Dieser Schritt baut auf einem anderen auf.', hint: 'Jeder Schritt darf nur verwenden, was vorher schon dasteht. Fang mit Blitz A an, hör mit dem Zahlenbeispiel auf.' }));
          });
          card.add(K.hintLine('Am Griff ⋮⋮ ziehen oder antippen und tauschen. Unabhängige Schritte dürfen tauschen.'), list, h('div', { class: 'row' }, check), fb);
          return card;
        },
        rec => {
          const card = qcard({ q: qTxt, label: '', ctx: { task: P.task, tries: rec.tries || [], solved: true, feedback: 'Richtige Reihenfolge: ' + P.steps.map((s, i) => `${i + 1}. ${plain(s.t)}`).join(' ') } });
          const list = K.sortList(P.steps, P.steps.map((_, i) => i));
          list.classList.add('locked');
          $$('.sort-item', list).forEach((it, k) => { it.classList.add('ok'); it.querySelector('.num').textContent = (k + 1) + '.'; it.removeAttribute('tabindex'); });
          card.add(list, feedback(true, { title: 'Schon bearbeitet (Zwischenstand gespeichert)', body: 'So sieht eine richtige Reihenfolge aus.' }));
          return card;
        });
    }

    /* Teil D: Erklären (Musterlösung erst nach eigenem Text) */
    EXPLAIN.forEach((e, i) => {
      const key = 'e' + i, draftId = 'w6-boss-' + e.id;
      const keysTxt = e.keys.map(plain).join(' · ');
      task(key, 3, 'Teil D · Erklären', e,
        setPts => {
          const card = qcard({ q: e.q, label: '', ctx: { task: plain(e.q) } });
          const ta = h('textarea', { class: 'answer', id: 'w6boss-' + e.id, placeholder: 'Schreib hier deine Erklärung (wie bei der Schularbeit) …', 'aria-label': 'Deine Erklärung' });
          ta.value = Progress.draft(draftId);
          const reveal = h('button', { class: 'btn small', type: 'button' }, 'Musterlösung zeigen');
          const needText = h('p', { class: 'muted' }, `Erst selbst erklären: Die Musterlösung kommt ab ${MIN_TEXT} Zeichen eigenem Text.`);
          const sol = h('div', { class: 'stack-s', hidden: true });
          const checks = e.keys.map((k, j) => {
            const id = `w6boss-${e.id}-k${j}`;
            const cb = h('input', { type: 'checkbox', id });
            return { cb, row: h('label', { class: 'key-row', for: id }, cb, h('span', { html: rich(k) })) };
          });
          const rate = h('button', { class: 'btn small primary', type: 'button' }, 'Punkte übernehmen');
          sol.append(h('div', { class: 'pixel ink' }, 'Musterlösung: Diese Punkte sollten vorkommen'), ...checks.map(c => c.row),
            h('p', { class: 'muted' }, 'Hak ehrlich ab, was in deiner Erklärung steckt (sinngemäß reicht).'), rate);
          const gate = () => { const ok = ta.value.trim().length >= MIN_TEXT; reveal.disabled = !ok; needText.hidden = ok || !sol.hidden; };
          ta.addEventListener('input', () => { Progress.draft(draftId, ta.value); gate(); });
          reveal.addEventListener('click', () => {
            if (ta.value.trim().length < MIN_TEXT) return;
            sol.hidden = false; reveal.hidden = true; needText.hidden = true; Sound.play('click');
            askCtx(card, { tries: [{ t: ta.value.trim().slice(0, 300) }], feedback: 'Musterlösung: ' + keysTxt });
          });
          rate.addEventListener('click', () => {
            const k = checks.filter(c => c.cb.checked).length;
            const p = Math.round(k / e.keys.length * 3 * 10) / 10;
            checks.forEach(c => { c.cb.disabled = true; }); rate.disabled = true; ta.disabled = true;
            recs[key] = { tries: [{ t: ta.value.trim().slice(0, 300) }], k };
            askCtx(card, { solved: true, feedback: `Selbst bewertet: ${k} von ${e.keys.length} Punkten der Musterlösung. Musterlösung: ${keysTxt}` });
            setPts(p);
            const missing = checks.filter(c => !c.cb.checked);
            sol.append(feedback(k === e.keys.length, {
              title: k === e.keys.length ? 'Vollständig!' : `${k} von ${e.keys.length} Punkten drin.`,
              body: missing.length ? 'Das fehlte noch: ' + missing.map(c => c.row.textContent).join(' · ') : 'Alle Kernpunkte erklärt.',
              hint: missing.length ? 'Lies die fehlenden Punkte nochmal und formuliere sie in eigenen Worten.' : ''
            }));
          });
          card.add(ta, h('div', { class: 'row' }, reveal), needText, sol);
          gate();
          return card;
        },
        rec => {
          const card = qcard({ q: e.q, label: '', ctx: { task: plain(e.q), tries: rec.tries || [], solved: true, feedback: 'Musterlösung: ' + keysTxt } });
          card.add(h('div', { class: 'note w6-own' }, h('b', {}, 'Deine Erklärung: '), Progress.draft(draftId) || '(gespeichert)'),
            h('div', { class: 'stack-s' }, h('div', { class: 'pixel ink' }, 'Musterlösung'), h('ul', {}, ...e.keys.map(k => h('li', { html: rich(k) })))),
            feedback(true, { title: 'Schon bearbeitet (Zwischenstand gespeichert)' }));
          return card;
        });
    });

    steps.show(clamp(pos, 0, tasks.length - 1), false);
    steps.el.addEventListener('click', ev => { if (ev.target.closest('.qsteps-nav')) { pos = steps.index; save(); } });

    submit.addEventListener('click', () => {
      const got = Object.values(pts).reduce((a, b) => a + b, 0);
      const pct = 100 * got / TOTAL;
      const grade = GRADES.find(g => pct >= g[0])[1];
      const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : 1;
      const weak = new Map();
      for (const key of Object.keys(max)) {
        if (pts[key] >= max[key]) continue;
        const info = meta[key] || {}, w = WORLDS[info.world];
        const m = w && w.modes.find(x => x.id === info.mode && x.render);
        if (m) weak.set(`${info.world}-${info.mode}`, `Welt ${w.num}: ${m.title}`);
      }
      result.innerHTML = '';
      const card = h('div', { class: 'sheet stack grade-card', style: { position: 'relative' } },
        h('h2', {}, 'Ergebnis'),
        h('div', { class: 'big-num' }, `${fmt(got, 2)} / ${TOTAL} Punkte · ${fmt(pct, 0)} %`),
        h('div', { class: 'grade pixel' }, grade),
        h('p', { class: 'muted' }, 'Notenschlüssel nur als Beispiel (87,5 / 75 / 62,5 / 50 %). Deine Lehrkraft legt ihren eigenen fest.'),
        weak.size ? h('div', { class: 'stack-s' }, h('span', { class: 'pixel' }, 'Zum Wiederholen:'),
          h('div', { class: 'row' }, ...[...weak].map(([go, label]) => h('button', { class: 'btn small', type: 'button', onclick: () => Router.go(go) }, label)))) : h('p', {}, 'Keine Schwachstellen. Stark!'));
      card.append(h('div', { class: 'stamp stay' + (pct >= 50 ? '' : ' no') }, pct >= 50 ? grade.split(' (')[0].toUpperCase() : 'NOCHMAL!'));
      result.append(card);
      submit.disabled = true;
      Progress.clearPart('w6', 'boss');
      EXPLAIN.forEach(e => Progress.draft('w6-boss-' + e.id, ''));
      ctx.finish(stars, `Schularbeit abgegeben: ${fmt(got, 2)} von ${TOTAL} Punkten (${grade}). Der Spickzettel ist jetzt freigeschaltet.`);
      result.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
    });

    paper.append(steps.el);
    root.append(paper, status, submit, result);
    update();
    return () => {};
  });
})();
