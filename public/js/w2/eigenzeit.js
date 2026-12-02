'use strict';
/* =====================================================================
   Welt 2 · Modus 6: Eigenzeit-Detektiv
   Zufalls-Szenarien: Wer misst Δt₀, wer L₀? Danach rechnen.
   Der häufigste Schularbeiten-Fehler wird oft geübt.
   ===================================================================== */
(() => {
  const C = KKRel.C;
  const TAU0 = 2.2e-6;

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];

  const SCENARIOS = [
    rng => {
      const beta = pick(rng, [.6, .8, .9]);
      const d = pick(rng, [4, 6, 10]);
      const g = KKRel.gammaBeta(beta);
      const earth = d / beta, crew = earth / g;
      return {
        title: 'Raumschiff zur Station',
        text: `Ein Raumschiff fliegt mit $v = ${fmt(beta, 2)}\\,c$ zu einer Station, die im **Erdsystem** $d = ${fmt(d, 0)}$ Lichtjahre entfernt ist.`,
        who: { q: 'Wer misst die **Eigenzeit** der Reise?',
          opts: [
            { t: 'Die Crew im Raumschiff.', ok: true, why: 'Die Crew ruht relativ zu ihrer Uhr. Start und Ankunft passieren bei derselben Uhr im Schiff – das ist die Eigenzeit.' },
            { t: 'Die Beobachterin auf der Erde.', why: 'Für sie bewegt sich die Schiffsuhr, also misst sie die **längere** Zeit $Δt = γ·Δt_0$.' },
            { t: 'Beide messen dieselbe Eigenzeit.', why: 'Nein: Nur die Uhr, die bei beiden Ereignissen dabei ist, misst die Eigenzeit. Das ist die Schiffsuhr.' }
          ], hint: 'Relativ zu wem bewegt sich die Uhr? Der misst die längere Zeit.' },
        calc: { q: `Wie lange dauert die Reise für die **Crew**?`, unit: 'Jahre', answer: crew, tol: Math.max(.05, crew * .02),
          checks: [
            { test: v => Math.abs(v - earth) < Math.max(.05, earth * .02), msg: 'Das ist die Zeit im Erdsystem. Die Crew misst wegen der Zeitdilatation die **kürzere** Eigenzeit.' },
            { test: v => Math.abs(v - d) < .1, msg: 'Das ist die Entfernung in Lichtjahren, nicht die Zeit.' }
          ], hint: 'Erst Erdzeit $Δt = d/v$, dann $Δt_0 = Δt/γ$.',
          solution: `Erdzeit: $Δt = \\frac{${fmt(d, 0)}}{${fmt(beta, 2)}} ≈ ${fmt(earth, 2)}$ Jahre. Crew: $Δt_0 = \\frac{Δt}{γ} ≈ \\frac{${fmt(earth, 2)}}{${fmt(g, 3)}} ≈ ${fmt(crew, 2)}$ Jahre.` }
      };
    },
    rng => {
      const beta = pick(rng, [.99, .995, .999]);
      const g = KKRel.gammaBeta(beta);
      const tau = g * TAU0;
      return {
        title: 'Myon in der Atmosphäre',
        text: `Ein Myon fliegt mit $v = ${fmt(beta, 3)}\\,c$. In seinem eigenen Ruhesystem ist seine mittlere Lebensdauer $τ_0 = 2{,}2\\,\\text{µs}$.`,
        who: { q: 'Wer misst die **Eigenzeit** $τ_0$ des Myons?',
          opts: [
            { t: 'Das Myon selbst.', ok: true, why: 'Im eigenen Ruhesystem ist das Myon in Ruhe. Seine Uhr misst die Eigenzeit $τ_0$.' },
            { t: 'Der Beobachter auf der Erde.', why: 'Relativ zu ihm bewegt sich das Myon. Bei ihm ist die Lebensdauer $τ = γ·τ_0$ – länger.' },
            { t: 'Beide gleich.', why: 'Nein. $τ = γ·τ_0$; die Eigenzeit ist die kleinste gemessene Zeit.' }
          ], hint: 'Das Myon ruht in seinem eigenen System.' },
        calc: { q: 'Wie groß ist die mittlere Lebensdauer im **Erdsystem**?', unit: 'µs', answer: tau * 1e6, tol: .4,
          checks: [
            { test: v => Math.abs(v - 2.2) < .2, msg: 'Das ist $τ_0$, die Eigenzeit. Im Erdsystem ist sie um den Faktor $γ$ verlängert.' },
            { test: v => Math.abs(v - 2.2 / g) < .2, msg: 'Durch $γ$ teilen wäre die falsche Richtung. Die bewegte Uhr lebt **länger**: $τ = γ·τ_0$.' }
          ], hint: '$τ = γ·τ_0$ mit $γ = \\frac{1}{\\sqrt{1 − v^2/c^2}}$.',
          solution: `$γ ≈ ${fmt(g, 2)}$, also $τ = ${fmt(g, 2)}·2{,}2\\,\\text{µs} ≈ ${fmt(tau * 1e6, 2)}\\,\\text{µs}$.` }
      };
    },
    rng => {
      const L0 = pick(rng, [100, 150, 200, 300]);
      const beta = pick(rng, [.6, .8, .9]);
      const g = KKRel.gammaBeta(beta);
      const L = L0 / g;
      return {
        title: 'Zug am Bahnsteig',
        text: `Ein Zug hat im eigenen Ruhesystem die Länge $L_0 = ${fmt(L0, 0)}\\,\\text{m}$ und fährt mit $v = ${fmt(beta, 2)}\\,c$ am Bahnsteig vorbei.`,
        who: { q: 'Was ist die **Eigenlänge** $L_0$ des Zuges?',
          opts: [
            { t: 'Die Länge, die Mitreisende im Zug messen.', ok: true, why: 'Eigenlänge = Länge im Ruhesystem des Objekts. Nur dort ist der Zug in Ruhe; Mitreisende messen $L_0$.' },
            { t: 'Die Länge, die der Bahnsteig misst.', why: 'Relativ zum Bahnsteig bewegt sich der Zug, darum misst man am Bahnsteig die **kürzere** Länge $L = L_0/γ$.' },
            { t: 'Die Länge ändert sich nicht, egal wer misst.', why: 'Doch: $L = L_0/γ$. Nur die Eigenlänge im Ruhesystem ist $L_0$; bewegte Längen sind kürzer.' }
          ], hint: 'Eigenlänge = Länge im eigenen Ruhesystem des Objekts.' },
        calc: { q: 'Wie lang ist der Zug für den **Bahnsteig**?', unit: 'm', answer: L, tol: Math.max(.5, L * .02),
          checks: [
            { test: v => Math.abs(v - L0) < .5, msg: 'Das ist die Eigenlänge $L_0$. Für den Bahnsteig ist der Zug bewegt und damit kürzer.' },
            { test: v => Math.abs(v - L0 * g) < Math.max(1, L0 * .05), msg: 'Mit $γ$ multiplizieren wäre die falsche Richtung. Bewegte Längen sind kürzer: $L = L_0/γ$.' }
          ], hint: '$L = L_0/γ$.', solution: `$γ ≈ ${fmt(g, 3)}$, also $L = \\frac{${fmt(L0, 0)}\\,\\text{m}}{${fmt(g, 3)}} ≈ ${fmt(L, 1)}\\,\\text{m}$.` }
      };
    },
    rng => {
      const hours = pick(rng, [4, 8, 10, 12]);
      const v = 250;
      const T = hours * 3600;
      const diff = (v * v / (2 * C * C)) * T; // s
      const ns = diff * 1e9;
      return {
        title: 'Uhr im Flugzeug',
        text: `Ein Flugzeug fliegt ${fmt(hours, 0)} Stunden lang mit $v = 250\\,\\text{m/s}$. Eine Atomuhr fliegt mit. (Nur der speziell-relativistische Anteil; Gravitation vernachlässigt.)`,
        who: { q: 'Welche Uhr geht während des Fluges **langsamer**?',
          opts: [
            { t: 'Die Uhr im Flugzeug.', ok: true, why: 'Die fliegende Uhr ist die bewegte Uhr. Sie geht um den Faktor $γ$ langsamer – der Effekt ist winzig, aber messbar.' },
            { t: 'Die Uhr am Boden.', why: 'Die Boden-Uhr ruht im gewählten System. Die **bewegte** Uhr geht langsamer.' },
            { t: 'Keine, bei 250 m/s gibt es keinen Effekt.', why: 'Doch, aber $γ − 1 ≈ v^2/(2c^2) ≈ 3{,}5·10^{−13}$ ist extrem klein. Mit Atomuhren ist er messbar.' }
          ], hint: 'Die bewegte Uhr geht langsamer.' },
        calc: { q: 'Wie viele **Nanosekunden** geht die Flugzeug-Uhr in dieser Zeit nach?', unit: 'ns', answer: ns, tol: Math.max(.6, ns * .15),
          checks: [
            { test: v => Math.abs(v - diff) < diff * .1, msg: 'Das ist die Zeitdifferenz in Sekunden. Gefragt ist Nanosekunden: mal $10^9$.' },
            { test: v => Math.abs(v - hours * 3600) < 1, msg: 'Das ist die Flugdauer in Sekunden, nicht die Zeitdifferenz.' },
            { test: v => v > 1000, msg: 'Prüf die Näherung: $γ − 1 ≈ v^2/(2c^2)$, dann mal Flugdauer.' }
          ], hint: '$Δt ≈ \\frac{v^2}{2c^2}·T$, dann in ns umrechnen.',
          solution: `$\\frac{v^2}{2c^2} ≈ 3{,}47·10^{−13}$, mal $${fmt(T, 0)}\\,\\text{s}$ ergibt $${fmt(ns, 2)}·10^{−9}\\,\\text{s} ≈ ${fmt(ns, 2)}$ ns.` }
      };
    },
    rng => {
      const beta = pick(rng, [.5, .6, .8]);
      const g = KKRel.gammaBeta(beta);
      return {
        title: 'Zwei Raumschiffe',
        text: `Raumschiff A und Raumschiff B fliegen mit konstanter Relativgeschwindigkeit $v = ${fmt(beta, 2)}\\,c$ aneinander vorbei. Beide haben eine Uhr an Bord.`,
        who: { q: 'Wer von beiden misst die Uhr des anderen als langsamer?',
          opts: [
            { t: 'Beide: Jeder misst die Uhr des anderen als langsamer.', ok: true, why: 'Die Situation ist symmetrisch, und das ist kein Widerspruch: Jeder vergleicht die eine Uhr des anderen mit zwei eigenen, synchronisierten Uhren, und was gleichzeitig ist, hängt vom System ab (Welt 3). Unsymmetrisch wird es erst, wenn einer umkehrt und damit das Inertialsystem wechselt (Welt 4). (Sehen ist etwas anderes: Beim Annähern sieht man die andere Uhr wegen des Dopplereffekts sogar schneller gehen, Welt 5.)' },
            { t: 'Nur A, weil A zuerst gestartet ist.', why: 'Wer zuerst gestartet ist, spielt für gleichförmige Bewegung keine Rolle. Es gibt kein ausgezeichnetes Ruhesystem.' },
            { t: 'Nur B, weil B schneller ist.', why: '„Schneller“ ist relativ. Beide messen dieselbe Relativgeschwindigkeit $v$.' }
          ], hint: 'Postulat 1: Kein Inertialsystem ist ausgezeichnet.' },
        calc: { q: 'Wie groß ist $γ$ für diese Relativgeschwindigkeit?', unit: '', answer: g, tol: Math.max(.01, g * .01),
          checks: [
            { test: v => Math.abs(v - beta) < .01, msg: 'Das ist $v/c$, nicht $γ$.' },
            { test: v => Math.abs(v - 1 / g) < .01, msg: 'Das ist $1/γ$. Gefragt ist $γ$: Um diesen Faktor geht die bewegte Uhr langsamer.' }
          ], hint: '$γ = 1/\\sqrt{1 − v^2/c^2}$.', solution: `$γ = \\frac{1}{\\sqrt{1 − ${fmt(beta, 2)}^2}} ≈ ${fmt(g, 3)}$.` }
      };
    },
    rng => {
      const L0 = pick(rng, [100, 200, 300]);
      const beta = pick(rng, [.6, .8, .9]);
      const g = KKRel.gammaBeta(beta);
      const v = beta * C;
      const tStation = L0 / (g * v); // s
      const tTrain = L0 / v;         // s
      return {
        title: 'Zuganfang und Zugende am Bahnsteig',
        text: `Ein Zug der Eigenlänge $L_0 = ${fmt(L0, 0)}\\,\\text{m}$ fährt mit $v = ${fmt(beta, 2)}\\,c$. Eine Beobachterin am Bahnsteig hat **eine** Uhr und misst die Zeit zwischen „Zuganfang kommt vorbei“ und „Zugende kommt vorbei“.`,
        who: { q: 'Wer misst bei diesen beiden Ereignissen die **Eigenzeit**?',
          opts: [
            { t: 'Die Beobachterin am Bahnsteig mit ihrer einen Uhr.', ok: true, why: 'Beide Ereignisse passieren an derselben Stelle bei ihr (vor ihr am Bahnsteig). Eine Uhr, ein Ort – das ist die Eigenzeit.' },
            { t: 'Die beiden Uhren im Zug (vorne und hinten).', why: 'Die zwei Zuguhren sind an **verschiedenen Orten**. Ihre Zeit ist keine Eigenzeit; sie messen die Zug-Zeit $L_0/v$.' },
            { t: 'Beide messen dieselbe Eigenzeit.', why: 'Nein: Nur die Bahnsteiguhr ist bei beiden Ereignissen am selben Ort. Die Zuguhren sind es nicht.' }
          ], hint: 'Eigenzeit: eine Uhr, beide Ereignisse am selben Ort.' },
        calc: { q: 'Wie lange misst die Bahnsteiguhr zwischen den beiden Ereignissen?', unit: 'ns', answer: tStation * 1e9, tol: Math.max(5, tStation * 1e9 * .03),
          checks: [
            { test: v => Math.abs(v - tTrain * 1e9) < tTrain * 1e9 * .05, msg: 'Das ist die Zeit im Zugsystem ($L_0/v$), gemessen mit zwei Uhren. Die Bahnsteiguhr misst die **Eigenzeit** $Δt_0 = Δt/γ$.' },
            { test: v => Math.abs(v - tStation * 1e6) < tStation * 1e6 * .05, msg: 'Einheiten: Sekunden mal $10^9$ ergibt Nanosekunden.' }
          ], hint: 'Im Zugsystem: $Δt = L_0/v$. Die Bahnsteiguhr misst $Δt_0 = Δt/γ$.',
          solution: `$Δt = \\frac{${fmt(L0, 0)}}{${fmt(beta, 2)}·c} ≈ ${fmt(tTrain * 1e9, 0)}\\,\\text{ns}$. Bahnsteig: $Δt_0 = \\frac{Δt}{γ} ≈ ${fmt(tStation * 1e9, 0)}\\,\\text{ns}$.` }
      };
    }
  ];

  registerMode('w2', 'eigenzeit', (root, ctx) => {
    let seed = 1;
    let idx = 0, mistakes = 0, current = null;
    const saved = Store.data.parts['w2/eigenzeit'] || {};
    seed = saved.seed || Math.floor(Math.random() * 1e9);
    if (!ctx.done() && Number.isInteger(saved.i)) { idx = Math.min(saved.i, SCENARIOS.length); mistakes = saved.mistakes || 0; }
    if (ctx.done()) idx = SCENARIOS.length;

    const head = h('div', { class: 'sheet lined stack-s' });
    const qSlot = h('div');
    const calcSlot = h('div');
    const nextSlot = h('div');
    root.append(
      profSays('Ich zeige dir ein Szenario. Du entscheidest zuerst, **wer** die Eigenzeit bzw. Eigenlänge misst – danach rechnest du. Merksatz: **Für wen sich die Uhr bewegt, der misst die längere Zeit.**', { scale: 2 }),
      head, qSlot, calcSlot, nextSlot,
      why('**Eigenzeit $Δt_0$:** die Zeit, die eine Uhr in ihrem eigenen Ruhesystem misst. Beide Ereignisse (z. B. zwei Ticks) passieren bei ihr am selben Ort. Sie ist immer die **kleinste** gemessene Zeit.<br>**Eigenlänge $L_0$:** die Länge eines Objekts in seinem eigenen Ruhesystem. Sie ist immer die **größte** gemessene Länge: $L = L_0/γ$.', 'Eigenzeit & Eigenlänge')
    );

    function persist() {
      Store.data.parts['w2/eigenzeit'] = { seed, i: idx, mistakes };
      Store.save();
    }

    function scenario(i) {
      const rng = mulberry32(seed + i * 7919);
      return SCENARIOS[i % SCENARIOS.length](rng);
    }

    function show() {
      qSlot.innerHTML = ''; calcSlot.innerHTML = ''; nextSlot.innerHTML = '';
      head.innerHTML = '';
      if (idx >= SCENARIOS.length) {
        head.append(h('h2', { class: 'ink' }, 'Alle Fälle gelöst!'), h('p', {}, 'Du kannst den Modus neu starten – dann kommen andere Zahlen.'),
          h('button', { class: 'btn primary', type: 'button', onclick: () => { Sound.play('click'); restart(); } }, 'Neu starten mit anderen Zahlen'));
        ctx.setHelp({ task: 'Eigenzeit-Detektiv: alle Szenarien geschafft.', answer: '', feedback: '' });
        return;
      }
      current = scenario(idx);
      head.append(
        h('div', { class: 'row' }, h('span', { class: 'pixel red' }, `Fall ${idx + 1}/${SCENARIOS.length}`), h('h3', {}, current.title)),
        h('p', { html: rich(current.text) }),
        h('p', { class: 'muted', html: rich('Kontrollfrage: **Relativ zu wem bewegt sich die Uhr? Der misst die längere Zeit.**') })
      );
      ctx.setHelp({ task: `${current.title}: ${current.text} ${current.who.q}`, answer: '', feedback: '' });
      qSlot.append(mcq({
        q: current.who.q, label: 'Wer misst was?', opts: current.who.opts, hint: current.who.hint,
        onDone: (first, m) => {
          mistakes += m; persist();
          showCalc();
        }
      }));
    }

    function showCalc() {
      calcSlot.innerHTML = '';
      const C2 = current.calc;
      ctx.setHelp({ task: C2.q, answer: '', feedback: '' });
      calcSlot.append(numq({
        q: C2.q, label: 'Jetzt rechnen', unit: C2.unit, answer: C2.answer, tol: C2.tol,
        checks: C2.checks, hint: C2.hint, solution: C2.solution,
        onDone: (first, m) => {
          mistakes += m; persist();
          nextSlot.innerHTML = '';
          nextSlot.append(h('button', {
            class: 'btn primary', onclick: () => {
              idx++; persist();
              if (idx >= SCENARIOS.length && !ctx.done()) {
                ctx.finish(starsFrom(mistakes, 1, 4), `Eigenzeit-Detektiv geschafft! ${mistakes ? mistakes + ' Fehlversuch(e).' : 'Alle Fälle auf Anhieb richtig.'} Du erkennst jetzt, wem die Uhr gehört.`);
                Progress.clearPart('w2', 'eigenzeit');
              }
              show();
            }
          }, idx === SCENARIOS.length - 1 ? 'Fertig' : 'Nächster Fall'));
          nextSlot.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
        }
      }));
    }

    function restart() {
      seed = Math.floor(Math.random() * 1e9);
      idx = 0; mistakes = 0;
      persist();
      show();
    }

    show();
    return () => { /* nichts aufzuräumen */ };
  });
})();
