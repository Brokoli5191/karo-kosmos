'use strict';
/* =====================================================================
   Welt 3 · Modus 5: Reihenfolge-Richter
   Ereignis-Paare mit Δx und Δt (Zufallszahlen, immer ein Lichtfall).
   Urteil: Reihenfolge fix (Signal langsamer als Licht oder genau Licht)
   oder hängt vom IS ab. Im zweiten Fall v für Gleichzeitigkeit berechnen:
   v = c²·Δt/Δx. Eine Frage pro Screen, jede mit ihrer ganzen Situation.
   ===================================================================== */
(() => {
  const D = W3Draw;
  /* Neutrale Ereignis-Paare: Die Geschichte verrät nicht, ob A die Ursache von B sein kann – das entscheiden die Zahlen. */
  const PAIRS = [
    ['An Mast A blitzt ein Lämpchen auf.', 'An Mast B piept ein Sensor.'],
    ['Bei Station A wird ein Schalter umgelegt.', 'Bei Station B springt eine Anzeige um.'],
    ['Rakete A zündet ihr Triebwerk.', 'Rakete B zündet ihr Triebwerk.'],
    ['Bei A schlägt eine Uhr.', 'Bei B läutet eine Glocke.'],
    ['Bei A explodiert ein Feuerwerk.', 'Bei B explodiert ein Feuerwerk.'],
    ['Ein Detektor bei A klickt.', 'Ein Detektor bei B klickt.'],
    ['Bei A geht ein Licht an.', 'Bei B geht ein Licht aus.'],
    ['Ein Blitz schlägt bei A ein.', 'Ein Blitz schlägt bei B ein.']
  ];
  const fmtUs = x => fmt(x, 3).replace(/^-/, '−');

  function caseSvg(cs, reveal) {
    const reach = 300 * cs.dtUs;                // m, so weit kommt Licht in Δt
    const maxM = Math.max(cs.dx, reach) * 1.08;
    const X = m => 30 + m / maxM * 260;
    const rel = Math.abs(reach - cs.dx) < 1e-6 ? '= Δx' : reach > cs.dx ? '> Δx' : '< Δx';
    return D.wrap(`
      <line x1="16" y1="96" x2="308" y2="96" class="st-text"/>
      <g class="w3-ev" style="--d:0ms">${D.flashSvg(X(0), 86, 10)}</g>
      <g class="w3-ev" style="--d:${Math.round(Math.min(900, 200 + cs.dtUs * 120))}ms">${D.flashSvg(X(cs.dx), 86, 10)}</g>
      ${D.txt(X(0), 62, 'A', 'svt big ink', 'text-anchor="middle"')}
      ${D.txt(X(cs.dx), 62, 'B', 'svt big ink', 'text-anchor="middle"')}
      <g class="st-ink"><line x1="${X(0)}" y1="114" x2="${X(cs.dx)}" y2="114"/><line x1="${X(0)}" y1="108" x2="${X(0)}" y2="120"/><line x1="${X(cs.dx)}" y1="108" x2="${X(cs.dx)}" y2="120"/></g>
      ${D.txt((X(0) + X(cs.dx)) / 2, 134, `Δx = ${fmt(cs.dx, 0)} m`, 'svm', 'text-anchor="middle"')}
      ${D.txt(16, 22, `Bahnsteigsystem: B passiert ${fmtUs(cs.dtUs)} µs nach A`, 'svt')}
      ${reveal ? `<rect x="${X(0)}" y="140" width="${X(Math.min(reach, maxM)) - X(0)}" height="9" class="fl-beam w3-reach"/>
        ${D.txt(X(0), 166, `Licht schafft in Δt: c·Δt = ${fmt(reach, 0)} m ${rel}`, `svt tiny${rel === '< Δx' ? ' red' : ' ink'}`)}` : ''}
    `, '0 0 320 176');
  }

  /** Drei Urteile, genau eines richtig; jede Begründung rechnet mit den Zahlen des Falls. */
  function judgeOpts(cs) {
    const reach = 300 * cs.dtUs, cmp = `$c·Δt = 300\\,\\text{m/µs}·${fmtUs(cs.dtUs)}\\,\\text{µs} = ${fmt(reach, 0)}\\,\\text{m}$`, dx = `$Δx = ${fmt(cs.dx, 0)}\\,\\text{m}$`;
    const is = { time: cs.kind === 'time', light: cs.kind === 'light', space: cs.kind === 'space' };
    return [
      { t: 'Fix: Ein Signal, langsamer als Licht, kann rechtzeitig von A nach B kommen ($Δx < c·Δt$).', ok: is.time,
        why: is.time ? `Genau: ${cmp} ist größer als ${dx}. Ein Signal (langsamer als Licht) kann A mit B verbinden – A kann die Ursache von B sein. Dann ist die Reihenfolge in **jedem** IS gleich.`
          : is.light ? `Knapp daneben: ${cmp} ist genau gleich ${dx}. Nur ein **Lichtsignal** schafft es gerade noch, ein langsameres nicht. Fix ist die Reihenfolge trotzdem.`
            : `Prüf: ${cmp} ist **kleiner** als ${dx}. Kein Signal mit höchstens $c$ kommt rechtzeitig an – A kann nicht die Ursache von B sein.` },
      { t: 'Fix: Nur ein Lichtsignal kommt genau rechtzeitig von A nach B an ($Δx = c·Δt$).', ok: is.light,
        why: is.light ? `Genau, der **Grenzfall Licht**: ${cmp} $= Δx$. Nur ein Lichtsignal verbindet A und B. Um die Reihenfolge zu kippen, bräuchte man ein IS mit $v ≥ c$ – das gibt es nicht.`
          : is.time ? `Nicht ganz: ${cmp} ist **größer** als ${dx}. Licht wäre sogar früher da; auch ein langsameres Signal schafft es. Fix ist die Reihenfolge, aber nicht im Grenzfall.`
            : `Prüf: ${cmp} ist **kleiner** als ${dx}. Selbst Licht kommt nicht rechtzeitig von A nach B.` },
      { t: 'Hängt vom IS ab: Kein Signal mit höchstens $c$ kommt rechtzeitig bei B an ($Δx > c·Δt$).', ok: is.space,
        why: is.space ? `Genau: ${cmp} ist kleiner als ${dx}. Kein Signal kommt rechtzeitig an. In einem IS mit $v = \\frac{c^2·Δt}{Δx}$ (entlang der Verbindungslinie) passieren A und B gleichzeitig, in noch schnelleren kommt B zuerst.`
          : `Prüf: ${cmp} ist ${is.light ? 'genau gleich' : 'größer als'} ${dx}. ${is.light ? 'Licht' : 'Ein Signal'} schafft es von A nach B – dann ist die Reihenfolge in allen IS gleich, kein IS mit $v < c$ kippt sie.` }
    ];
  }
  /** Lösungsweg und Erklärung zur v-Rechnung eines Falls mit Δx > c·Δt */
  function calcText(cs) {
    const reach = 300 * cs.dtUs;
    return {
      solution: `$\\frac{v}{c} = \\frac{c·Δt}{Δx} = \\frac{${fmt(reach, 0)}\\,\\text{m}}{${fmt(cs.dx, 0)}\\,\\text{m}} = ${fmt(cs.beta, 3)}$, also $v = ${fmt(cs.beta, 3)}\\,c$.`,
      explain: `$\\frac{v}{c} = \\frac{c·Δt}{Δx} = \\frac{${fmt(reach, 0)}}{${fmt(cs.dx, 0)}} = ${fmt(cs.beta, 3)}$. In diesem IS passieren A und B gleichzeitig; in einem noch schnelleren IS kommt **B** zuerst.`
    };
  }
  /* Ein Fall des Richters als Daten: Urteil (mcq-Optionen) und v-Rechnung (numq-Optionen).
     Der Modus und die Wiederholung (Welt 10) ziehen ihre Aufgaben damit. pr = Ereignis-Paar aus PAIRS. */
  const situation = (cs, [ta, tb]) => `Zwei Ereignisse A und B auf einer Geraden. A: ${ta} B: ${tb} Im Bahnsteigsystem sind sie Δx = ${fmt(cs.dx, 0)} m voneinander entfernt, und B passiert Δt = ${fmtUs(cs.dtUs)} µs nach A. Lichtgeschwindigkeit c = 300 m/µs.`;
  /** Szene eines Falls (steht im Modus in der Karte über der Frage) */
  const sceneText = (cs, pr) => `**A:** ${pr[0]} **B:** ${pr[1]}<br>Im Bahnsteigsystem: $Δx = ${fmt(cs.dx, 0)}\\,\\text{m}$, B passiert $Δt = ${fmtUs(cs.dtUs)}\\,\\text{µs}$ nach A.`;
  const judgeQ = (cs, pr) => ({ q: 'Ist die zeitliche Reihenfolge von A und B in **jedem** IS gleich – oder hängt sie vom IS ab? Vergleiche $Δx$ mit $c·Δt$ (Licht: $300\\,\\text{m}$ pro µs).',
    opts: judgeOpts(cs), hint: 'Rechne $c·Δt$ in Metern aus und vergleiche mit $Δx$.',
    task: situation(cs, pr) + ' Ist die zeitliche Reihenfolge von A und B in jedem Inertialsystem gleich, oder hängt sie vom Inertialsystem ab?' });
  /** v-Rechnung, nur für Fälle mit Δx > c·Δt (kind 'space') */
  function calcQ(cs, pr) {
    const reach = 300 * cs.dtUs;
    return { q: 'In welchem IS passieren A und B **gleichzeitig**? Gib die Geschwindigkeit $v$ dieses IS als Bruchteil von $c$ an (Bewegung entlang der Verbindungslinie, von A in Richtung B).', unit: '$c$', answer: cs.beta, tol: .005,
      placeholder: 'z. B. 0,5',
      checks: [
        { test: v => Math.abs(v - 1 / cs.beta) < .01, msg: 'Gestürzt: $\\frac{v}{c} = \\frac{c·Δt}{Δx}$, nicht $\\frac{Δx}{c·Δt}$. Außerdem muss $v < c$ sein.' },
        { test: v => v >= 1, msg: 'Kein IS ist so schnell: $v < c$. Rechne $\\frac{v}{c} = \\frac{c·Δt}{Δx}$.' },
        { test: v => Math.abs(v - cs.dtUs) < .01, msg: 'Das ist $Δt$ in µs. Rechne erst $c·Δt$ in Metern, dann durch $Δx$.' }
      ],
      hint: '$v = \\frac{c^2·Δt}{Δx}$, also $\\frac{v}{c} = \\frac{c·Δt}{Δx}$.',
      ...calcText(cs),
      task: situation(cs, pr) + ` Hier ist Δx > c·Δt (c·Δt = ${fmt(reach, 0)} m), die Reihenfolge hängt also vom Inertialsystem ab. Mit welcher Geschwindigkeit v (als Bruchteil von c) muss sich ein Inertialsystem entlang der Verbindungslinie von A nach B bewegen, damit A und B darin gleichzeitig passieren?` };
  }
  /** Fälle und Paare einer Runde, wie der Modus sie zieht (dieselbe Saat ⇒ dieselbe Runde) */
  const draw = seed => ({ cases: KKSim.orderCases(KKSim.mulberry32(seed), 8), pairs: KKSim.shuffled(KKSim.mulberry32(seed + 17), PAIRS) });
  /** Wiederholung (Welt 10): v-Rechnung zum ersten Fall „hängt vom IS ab“ einer frisch gezogenen Runde.
      Im Modus steht die Szene in der Karte über der Frage, hier steht sie vor der Frage im Fragetext. */
  const V_GEN = { m: 'order', key: 'v-gleichzeitig', gen: () => {
    const { cases, pairs } = draw(Math.floor(Math.random() * 1e9));
    const k = cases.findIndex(c => c.kind === 'space'), cs = cases[k], pr = pairs[k % pairs.length];
    const o = calcQ(cs, pr);
    return Object.assign(o, { q: sceneText(cs, pr) + '<br>' + o.q });
  } };
  (globalThis.W3Q = globalThis.W3Q || {}).order = { PAIRS, judgeOpts, calcText, judgeQ, calcQ, sceneText, draw, V_GEN };

  registerMode('w3', 'order', (root, ctx) => {
    const sv = Store.data.parts['w3/order'] || {};
    const has = Number.isInteger(sv.n);
    const seed = has && Number.isFinite(sv.seed) ? sv.seed : Math.floor(Math.random() * 1e9);
    const { cases: CASES, pairs } = draw(seed);
    // Fragen-Liste: je Fall ein Urteil, bei „hängt vom IS ab“ zusätzlich v berechnen
    const QS = [];
    CASES.forEach((cs, k) => { QS.push({ k, calc: false }); if (cs.kind === 'space') QS.push({ k, calc: true }); });
    const again = !has && ctx.done();

    function make(j, done, next, F) {
      const { k, calc } = QS[j], cs = CASES[k], pr = pairs[k % pairs.length];
      const onDone = () => next();
      let card;
      if (!calc) {
        card = mcq({ ...judgeQ(cs, pr), label: 'Urteil', done, onDone });
        D.scene(card, `Fall ${k + 1}: Ereignis-Paar`, `<p>${rich(sceneText(cs, pr))}</p>` + caseSvg(cs, false));
      } else {
        card = numq({ ...calcQ(cs, pr), label: 'v berechnen', done, onDone });
        D.scene(card, `Fall ${k + 1}: Die Reihenfolge hängt vom IS ab`, `<p>${rich(sceneText(cs, pr))}</p>` + caseSvg(cs, true));
      }
      return D.own(card);
    }

    const F = D.flow({
      ctx, mode: 'order', total: QS.length, label: 'Frage', make, stars: [1, 4], review: false,
      extra: () => ({ seed }),
      msg: m => `Reihenfolge-Richter geschafft! ${missText(m, 'Alle Urteile auf Anhieb.')} Die Regel $Δx > c·Δt$ steht jetzt im Formelheft.`
    });
    ctx.setHelp({ task: 'Kausalität und Reihenfolge von Ereignissen: Zwei Ereignisse mit Abstand Δx und Zeitabstand Δt. Ist Δx > c·Δt, hängt die Reihenfolge vom Inertialsystem ab (gleichzeitig im IS mit v = c²·Δt/Δx); ist Δx ≤ c·Δt, ist sie in allen Inertialsystemen gleich.', values: {} });
    root.append(...[
      h('div', { class: 'w3-rail', 'aria-hidden': 'true' }),
      profSays('Ich bin der **Reihenfolge-Richter**. Du bekommst zwei Ereignisse A und B mit Abstand $Δx$ und Zeitabstand $Δt$. Urteile: Ist die Reihenfolge **fix** – oder hängt sie vom IS ab? Faustregel: **Kommt ein Signal mit höchstens $c$ rechtzeitig von A nach B?**', { scale: 2 }),
      again ? h('div', { class: 'note', html: rich('**Schon geschafft.** Hier sind neue Fälle zum Üben.') }) : null,
      F.tally, F.el,
      why('**Drei Fälle** (mit $c = 300\\,\\text{m/µs}$):<br>• $Δx > c·Δt$: Kein Signal schafft es. Die Reihenfolge **hängt vom IS ab**; in einem IS mit $v = \\frac{c^2·Δt}{Δx}$ (entlang der Verbindungslinie) sind beide **gleichzeitig**. Beispiel: $300\\,\\text{m}$, $0{,}5\\,\\text{µs}$ ⇒ $v = 0{,}5\\,c$.<br>• $Δx = c·Δt$: Nur **Licht** verbindet die beiden. Reihenfolge fix.<br>• $Δx < c·Δt$: Ursache und Wirkung möglich. Reihenfolge in **jedem** IS gleich.<br>**Merke:** Ursache kommt immer vor Wirkung. Kein IS kann das umdrehen, weil es dafür schneller als $c$ sein müsste.', 'Die Regel')].filter(Boolean));
  });

  /* Wiederholung (Welt 10): die v-Rechnung als Generator; das Urteil braucht die Szene und bleibt im Modus */
  if (typeof registerReview === 'function') registerReview('w3', { num: [V_GEN] });
})();
