'use strict';
/* =====================================================================
   Welt 3 · Modus 5: Reihenfolge-Richter
   Ereignis-Paare mit Δx und Δt (Zufallszahlen, immer ein Lichtfall).
   Urteil: Reihenfolge fix (Ursache-Wirkung möglich) oder hängt vom IS
   ab. Im zweiten Fall v für Gleichzeitigkeit berechnen: v = c²·Δt/Δx.
   ===================================================================== */
(() => {
  const D = W3Draw;
  const PAIRS = [
    ['Eine Lampe blitzt.', 'Ein Sensor weiter vorne piept.'],
    ['Ein Blitz schlägt in einen Mast ein.', 'Ein Blitz schlägt in einen Baum ein.'],
    ['Ein Funkturm sendet ein Signal.', 'Eine Antenne weiter weg leuchtet auf.'],
    ['Ein Startschuss fällt.', 'Eine Zielkamera löst aus.'],
    ['Ein Laser feuert.', 'Ein Detektor klickt.'],
    ['Ein Feuerwerk explodiert.', 'Ein zweites Feuerwerk explodiert.'],
    ['Eine Glocke wird angeschlagen.', 'Eine Tür springt auf.'],
    ['Ein Knopf wird gedrückt.', 'Eine Ampel springt auf Grün.']
  ];
  const fmtUs = x => fmt(x, 3).replace(/^-/, '−');

  function caseSvg(cs, reveal) {
    const reach = 300 * cs.dtUs;                // m, so weit kommt Licht in Δt
    const maxM = Math.max(cs.dx, reach) * 1.08;
    const X = m => 30 + m / maxM * 260;
    const ok = reach >= cs.dx - 1e-6;
    return D.wrap(`
      <line x1="16" y1="96" x2="308" y2="96" class="st-text"/>
      ${D.flashSvg(X(0), 86, 10)}
      ${D.flashSvg(X(cs.dx), 86, 10)}
      ${D.txt(X(0), 62, 'A', 'svt big ink', 'text-anchor="middle"')}
      ${D.txt(X(cs.dx), 62, 'B', 'svt big ink', 'text-anchor="middle"')}
      <g class="st-ink"><line x1="${X(0)}" y1="114" x2="${X(cs.dx)}" y2="114"/><line x1="${X(0)}" y1="108" x2="${X(0)}" y2="120"/><line x1="${X(cs.dx)}" y1="108" x2="${X(cs.dx)}" y2="120"/></g>
      ${D.txt((X(0) + X(cs.dx)) / 2, 134, `Δx = ${fmt(cs.dx, 0)} m`, 'svm', 'text-anchor="middle"')}
      ${D.txt(16, 22, `B passiert ${fmtUs(cs.dtUs)} µs nach A (in diesem IS)`, 'svt')}
      ${reveal ? `<rect x="${X(0)}" y="140" width="${X(Math.min(reach, maxM)) - X(0)}" height="9" class="fl-beam"/>
        ${D.txt(X(0), 166, `Licht schafft in Δt: c·Δt = ${fmt(reach, 0)} m ${ok ? (Math.abs(reach - cs.dx) < 1e-6 ? '= Δx' : '> Δx') : '< Δx'}`, `svt tiny${ok ? ' ink' : ' red'}`)}` : ''}
    `, '0 0 320 176');
  }

  registerMode('w3', 'order', (root, ctx) => {
    let seed = 1, idx = 0, mistakes = 0, sub = 0;
    const saved = Store.data.parts['w3/order'] || {};
    seed = saved.seed || Math.floor(Math.random() * 1e9);
    if (Number.isInteger(saved.i)) { idx = saved.i; mistakes = saved.mistakes || 0; sub = saved.sub || 0; }
    else if (ctx.done()) idx = 99;
    const CASES = KKSim.orderCases(KKSim.mulberry32(seed), 8);
    const pairs = KKSim.shuffled(KKSim.mulberry32(seed + 17), PAIRS);
    if (idx !== 99) idx = Math.min(idx, CASES.length);

    const head = h('div', { class: 'sheet lined stack-s' });
    const scene = h('div', { class: 'scene-card' });
    const qSlot = h('div', { class: 'stack' });
    const nextSlot = h('div');
    root.append(
      profSays('Ich bin der **Reihenfolge-Richter**. Du bekommst zwei Ereignisse A und B mit Abstand $Δx$ und Zeitabstand $Δt$. Urteile: Ist die Reihenfolge **fix** – oder hängt sie vom IS ab? Faustregel: **Kommt ein Signal mit höchstens $c$ rechtzeitig von A nach B?**', { scale: 2 }),
      head, scene, qSlot, nextSlot,
      why('**Drei Fälle** (mit $c = 300\\,\\text{m/µs}$):<br>• $Δx > c·Δt$: Kein Signal schafft es. Die Reihenfolge **hängt vom IS ab**; in einem IS mit $v = \\frac{c^2·Δt}{Δx}$ (entlang der Verbindungslinie) sind beide **gleichzeitig**. Beispiel: $300\\,\\text{m}$, $0{,}5\\,\\text{µs}$ ⇒ $v = 0{,}5\\,c$.<br>• $Δx = c·Δt$: Nur **Licht** verbindet die beiden. Reihenfolge fix.<br>• $Δx < c·Δt$: Ursache und Wirkung möglich. Reihenfolge in **jedem** IS gleich.<br>**Merke:** Ursache kommt immer vor Wirkung. Kein IS kann das umdrehen, weil es dafür schneller als $c$ sein müsste.', 'Die Regel'));

    function persist() { Store.data.parts['w3/order'] = { seed, i: idx, mistakes, sub }; Store.save(); }
    function nextBtn(label) {
      nextSlot.innerHTML = '';
      nextSlot.append(h('button', { class: 'btn primary', onclick: () => {
        idx++; sub = 0; persist();
        if (idx >= CASES.length && !ctx.done()) {
          ctx.finish(starsFrom(mistakes, 1, 4), `Reihenfolge-Richter geschafft! ${mistakes ? mistakes + ' Fehlversuch(e).' : 'Alle Urteile auf Anhieb.'} Die Regel $Δx > c·Δt$ steht jetzt im Formelheft.`);
          Store.data.parts['w3/order'] = {};
          Store.save();
        }
        show();
        head.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
      } }, label));
      nextSlot.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
    }

    function show() {
      head.innerHTML = ''; scene.innerHTML = ''; qSlot.innerHTML = ''; nextSlot.innerHTML = '';
      if (idx >= CASES.length) {
        head.append(h('h2', { class: 'ink' }, 'Alle Fälle entschieden!'),
          h('p', { html: rich('Reihenfolge kann kippen **nur wenn** $Δx > c·Δt$. Dann gibt es ein IS mit $v = c^2·Δt/Δx$, in dem beide gleichzeitig sind. Sonst bleibt die Reihenfolge fix – Ursache vor Wirkung.') }),
          h('button', { class: 'btn small', onclick: () => { seed = Math.floor(Math.random() * 1e9); idx = 0; sub = 0; mistakes = 0; persist(); Router.render(); } }, 'Neue Fälle'));
        ctx.setHelp({ task: 'Reihenfolge-Richter: alle Fälle entschieden.', answer: '', feedback: '' });
        return;
      }
      const cs = CASES[idx], [ta, tb] = pairs[idx % pairs.length];
      const reach = 300 * cs.dtUs;
      head.append(h('div', { class: 'row' }, h('span', { class: 'pixel red' }, `Fall ${idx + 1}/${CASES.length}`), h('h3', {}, 'Ereignis-Paar')),
        h('p', { html: rich(`**A:** ${ta} **B:** ${tb}`) }),
        h('p', { html: rich(`Im Bahnsteigsystem: $Δx = ${fmt(cs.dx, 0)}\\,\\text{m}$, B passiert $Δt = ${fmtUs(cs.dtUs)}\\,\\text{µs}$ nach A.`) }));
      scene.innerHTML = caseSvg(cs, sub > 0);
      const fixed = cs.kind !== 'space';
      ctx.setHelp({ task: `Reihenfolge-Richter Fall ${idx + 1}: Δx = ${cs.dx} m, Δt = ${fmtUs(cs.dtUs)} µs (B nach A). Ist die Reihenfolge fix oder hängt sie vom IS ab?`, answer: '', feedback: '', values: { 'Δx': cs.dx + ' m', 'Δt': fmtUs(cs.dtUs) + ' µs', c: '300 m/µs', 'c·Δt': fmt(reach, 0) + ' m' } });
      const why1 = {
        space: `$c·Δt = 300\\,\\text{m/µs}·${fmtUs(cs.dtUs)}\\,\\text{µs} = ${fmt(reach, 0)}\\,\\text{m} < Δx = ${fmt(cs.dx, 0)}\\,\\text{m}$. Kein Signal kommt rechtzeitig von A nach B – die Reihenfolge **hängt vom IS ab**.`,
        light: `$c·Δt = ${fmt(reach, 0)}\\,\\text{m} = Δx$. **Grenzfall Licht:** Nur ein Lichtsignal verbindet A und B. Die Reihenfolge ist fix – ein IS mit $v = c$ gibt es nicht.`,
        time: `$c·Δt = ${fmt(reach, 0)}\\,\\text{m} > Δx = ${fmt(cs.dx, 0)}\\,\\text{m}$. Ein Signal (langsamer als Licht) kann A mit B verbinden: Ursache-Wirkung möglich, Reihenfolge in **jedem** IS gleich.`
      }[cs.kind];
      if (sub === 0) {
        qSlot.append(mcq({
          q: 'Dein Urteil?', label: 'Urteil', mix: false,
          opts: [
            { t: 'Reihenfolge fix (Ursache-Wirkung möglich)', ok: fixed, why: fixed ? why1 : `Prüf: $c·Δt = ${fmt(reach, 0)}\\,\\text{m}$ ist **kleiner** als $Δx = ${fmt(cs.dx, 0)}\\,\\text{m}$. Kein Signal mit höchstens $c$ kommt rechtzeitig an – also kann A nicht die Ursache von B sein.` },
            { t: 'Reihenfolge hängt vom IS ab', ok: !fixed, why: !fixed ? why1 : (cs.kind === 'light' ? `Grenzfall: $c·Δt = Δx = ${fmt(cs.dx, 0)}\\,\\text{m}$. Licht verbindet A und B genau. Um die Reihenfolge zu kippen, bräuchte man ein IS mit $v ≥ c$.` : `$c·Δt = ${fmt(reach, 0)}\\,\\text{m}$ ist **größer** als $Δx$. Ein Signal schafft es – dann ist die Reihenfolge in allen IS gleich.`) }
          ],
          hint: 'Vergleich $Δx$ mit $c·Δt$ (Licht schafft $300\\,\\text{m}$ pro µs).',
          onDone: (f, m) => {
            mistakes += m; sub = fixed ? 2 : 1; persist();
            scene.innerHTML = caseSvg(cs, true);
            if (fixed) nextBtn(idx === CASES.length - 1 ? 'Fertig' : 'Nächster Fall');
            else showCalc();
          }
        }));
      } else {
        qSlot.append(feedback(true, { title: 'Urteil: ' + (fixed ? 'Reihenfolge fix' : 'hängt vom IS ab'), body: why1 }));
        if (sub === 1) showCalc(); else nextBtn(idx === CASES.length - 1 ? 'Fertig' : 'Nächster Fall');
      }

      function showCalc() {
        ctx.setHelp({ task: `Reihenfolge-Richter Fall ${idx + 1}: Δx = ${cs.dx} m, Δt = ${fmtUs(cs.dtUs)} µs. Mit welchem v (als Bruchteil von c) muss sich ein IS entlang der Verbindungslinie bewegen, damit A und B gleichzeitig sind?`, answer: '', feedback: '' });
        qSlot.append(numq({
          q: 'In welchem IS sind A und B **gleichzeitig**? Gib $v/c$ an (Bewegung entlang der Verbindungslinie von A nach B).', label: 'v berechnen', unit: '$c$', answer: cs.beta, tol: .005,
          placeholder: 'z. B. 0,5',
          checks: [
            { test: v => Math.abs(v - 1 / cs.beta) < .01, msg: 'Gestürzt: $v/c = \\frac{c·Δt}{Δx}$, nicht $\\frac{Δx}{c·Δt}$. Außerdem muss $v < c$ sein.' },
            { test: v => v >= 1, msg: 'Kein IS ist so schnell: $v < c$. Rechne $v/c = \\frac{c·Δt}{Δx}$.' },
            { test: v => Math.abs(v - cs.dtUs) < .01, msg: 'Das ist $Δt$ in µs. Rechne erst $c·Δt$ in Metern, dann durch $Δx$.' }
          ],
          hint: '$v = \\frac{c^2·Δt}{Δx}$, also $\\frac{v}{c} = \\frac{c·Δt}{Δx}$.',
          solution: `$\\frac{v}{c} = \\frac{c·Δt}{Δx} = \\frac{${fmt(reach, 0)}\\,\\text{m}}{${fmt(cs.dx, 0)}\\,\\text{m}} = ${fmt(cs.beta, 3)}$, also $v = ${fmt(cs.beta, 3)}\\,c$.`,
          explain: `$\\frac{v}{c} = \\frac{c·Δt}{Δx} = \\frac{${fmt(reach, 0)}}{${fmt(cs.dx, 0)}} = ${fmt(cs.beta, 3)}$. In diesem IS passieren A und B gleichzeitig; noch schneller, und **B** kommt zuerst.`,
          onDone: (f, m, revealed) => { mistakes += m; sub = 2; persist(); nextBtn(idx === CASES.length - 1 ? 'Fertig' : 'Nächster Fall'); }
        }));
      }
    }

    show();
  });
})();
