'use strict';
/* =====================================================================
   Welt 3 · Modus 3: Sehen oder Passieren?
   Beobachter empfangen Lichtsignale. Erst die Laufzeit herausrechnen,
   dann über Gleichzeitigkeit urteilen. Teil 2: Einstein und Zweistein
   rechnen beide korrekt – und der Unterschied bleibt.
   Sechs Aufgaben, eine pro Screen; jede trägt ihre ganze Situation.
   ===================================================================== */
(() => {
  const D = W3Draw;
  const run = d => KKSim.runNs(d);
  /* Zeiten hier immer in ns, passend zur Eingabe in ns */
  const nsT = x => fmt(Math.abs(x) < .05 ? 0 : x, 1).replace(/^-/, '−') + ' ns';
  const OFFSET = 400; // ns: Einstein und Zweistein zeigen beim Vorbeifahren beide 400 ns

  /* Blitz-Zahlen (L₀ = 100 m, v = 0,6 c) für Teil 2 */
  const B = KKSim.bolts(100, .6);
  const EIN_ROWS = [
    { key: 'H', label: 'Einschlag hinten', dist: B.einstein.dist, recv: OFFSET + B.einstein.recvBack * 1e9, emit: OFFSET },
    { key: 'V', label: 'Einschlag vorne', dist: B.einstein.dist, recv: OFFSET + B.einstein.recvFront * 1e9, emit: OFFSET }
  ];
  const ZW_ROWS = [
    { key: 'H', label: 'Einschlag hinten', dist: B.zweistein.dist, recv: OFFSET + B.zweistein.recvBack * 1e9, emit: OFFSET + B.zweistein.emitBack * 1e9 },
    { key: 'V', label: 'Einschlag vorne', dist: B.zweistein.dist, recv: OFFSET + B.zweistein.recvFront * 1e9, emit: OFFSET + B.zweistein.emitFront * 1e9 }
  ];
  const HV = [{ id: 'H', t: 'hinten zuerst' }, { id: 'same', t: 'gleichzeitig' }, { id: 'V', t: 'vorne zuerst' }];
  const AB = [{ id: 'A', t: 'A zuerst' }, { id: 'same', t: 'gleichzeitig' }, { id: 'B', t: 'B zuerst' }];
  const verdictOf = rows => (Math.abs(rows[0].emit - rows[1].emit) < .01 ? 'same' : (rows[0].emit < rows[1].emit ? rows[0].key : rows[1].key));

  /* ---------- Szene Bahnsteig: Beobachter in der Mitte, A links, B rechts ---------- */
  function caseScene(cs) {
    const ox = 160, pos = d => 28 + d * 112 / 240; // Skizze: Mindestabstand, damit Auge und Lampe nicht kleben
    const ax = ox - pos(cs.dA), bx = ox + pos(cs.dB);
    return D.wrap(`
      <line x1="8" y1="118" x2="312" y2="118" class="st-text" stroke-width="2.4"/>
      ${D.spr('lamp', ax - 10, 76, 2)}
      ${D.spr('lamp', bx - 10, 76, 2)}
      ${D.spr('eye', ox - 14, 88, 2)}
      ${D.txt(ax, 70, 'A', 'svt big ink', 'text-anchor="middle"')}
      ${D.txt(bx, 70, 'B', 'svt big ink', 'text-anchor="middle"')}
      ${D.txt(ox, 140, 'du', 'svt', 'text-anchor="middle"')}
      <line x1="${ax}" y1="126" x2="${ox - 4}" y2="126" class="st-beam"/>
      <line x1="${ox + 4}" y1="126" x2="${bx}" y2="126" class="st-beam"/>
      ${D.txt((ax + ox) / 2, 160, cs.dA + ' m', 'svt', 'text-anchor="middle"')}
      ${D.txt((bx + ox) / 2, 160, cs.dB + ' m', 'svt', 'text-anchor="middle"')}
      ${D.txt(12, 24, 'Bahnsteig: Licht braucht 100 ns für 30 m', 'svt tiny')}
      ${D.txt(308, 24, 'Skizze', 'svt tiny', 'text-anchor="end"')}
    `, '0 0 320 170');
  }
  function boltsScene(who) {
    const zw = who === 'zw';
    return D.wrap(`
      ${D.trackSvg(108)}
      ${D.trainSvg(70, 64, 180, 40)}
      ${D.spr('prof', 150, 65, 1, '', D.ZW_OVER)}
      ${D.boltSvg(58, 18, 1.4)}
      ${D.boltSvg(240, 18, 1.4)}
      <rect x="0" y="120" width="320" height="70" class="fl-paper-veil"/><line x1="0" y1="120" x2="320" y2="120" class="st-text" stroke-width="2"/>
      ${D.spr('einstein', 146, 128, 2)}
      ${zw ? `${D.arrow(246, 50, 172, 50, 'st-beam thick')}${D.arrow(74, 50, 146, 50, 'st-beam')}` : `<line x1="70" y1="116" x2="142" y2="140" class="st-beam thick"/><line x1="250" y1="116" x2="178" y2="140" class="st-beam thick"/>`}
      ${D.txt(12, 182, zw ? 'Zweistein rechnet im Zugsystem: je 50 m.' : 'Einstein rechnet im Bahnsteigsystem: je 40 m.', 'svt tiny ink')}
      ${D.arrow(256, 84, 300, 84, 'st-red')}
    `, '0 0 320 190');
  }

  /* ---------- Baustein: Aussendezeiten berechnen + Urteil (eigene Frage-Karte) ---------- */
  function emitCard({ label, q, head, sceneHtml, sceneText, task, rows, verdicts, who = 'dich', done = false, shown = false, onDone, onShow }) {
    const card = qcard({ q, label, ctx: { task, options: verdicts.map(v => v.t), optLabel: 'Mögliche Urteile', lab: false } });
    D.scene(card, head, sceneHtml + `<p>${rich(sceneText)}</p>`);
    const inputs = rows.map(r => {
      const inp = h('input', { class: 'num-in', type: 'text', inputmode: 'decimal', autocomplete: 'off', placeholder: 'Zahl', 'aria-label': `${r.label}: passiert bei (ns)` });
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
      return inp;
    });
    const rowEls = rows.map((r, i) => h('div', { class: 'w3-emit-row' },
      h('div', {}, h('b', {}, r.label), h('span', { class: 'muted' }, ` · ${fmt(r.dist, 0)} m entfernt`)),
      h('div', { html: rich(`Licht kommt an bei **${nsT(r.recv)}**`) }),
      h('div', { class: 'num-row' }, h('span', {}, 'passiert bei'), inputs[i], h('span', { class: 'unit' }, 'ns'))));
    let pick = null, mistakes = 0, solved = false;
    const seg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Urteil' });
    verdicts.forEach(v => {
      const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': 'false', 'data-v': v.id }, v.t);
      b.addEventListener('click', () => { if (solved) return; pick = v.id; $$('.chip', seg).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.v === pick))); Sound.play('click'); });
      seg.append(b);
    });
    const btn = h('button', { class: 'btn primary small', type: 'button' }, 'Prüfen');
    const fbSlot = h('div', { class: 'stack-s' });
    const truth = verdictOf(rows);
    const vText = id => verdicts.find(v => v.id === id).t;
    const solText = () => rows.map(r => `${r.label}: $${fmt(r.recv, 1)}\\,\\text{ns} − \\frac{${fmt(r.dist, 0)}\\,\\text{m}}{0{,}3\\,\\text{m/ns}} = ${fmt(r.recv, 1)} − ${fmt(run(r.dist), 1)} = ${fmt(r.emit, 1)}\\,\\text{ns}$`).join('<br>') + `<br>Urteil: **${vText(truth)}**.`;
    const okBody = () => truth === 'same'
      ? `Beide Ereignisse passierten bei **${nsT(rows[0].emit)}** – also gleichzeitig (für ${who}), auch wenn das Licht zu verschiedenen Zeiten ankam.`
      : `Nach dem Herausrechnen liegen **${nsT(Math.abs(rows[0].emit - rows[1].emit))}** dazwischen: ${vText(truth)}.`;

    function lock(asShown) {
      solved = true;
      inputs.forEach((inp, i) => { inp.disabled = true; inp.value = fmt(rows[i].emit, 1); inp.classList.remove('w3-bad'); inp.classList.add('w3-ok'); });
      $$('.chip', seg).forEach(x => { x.disabled = true; x.setAttribute('aria-pressed', String(x.dataset.v === truth)); });
      btn.disabled = true;
    }
    function check() {
      if (solved) return;
      fbSlot.innerHTML = '';
      const qtys = inputs.map(i => parseQty(i.value));
      if (qtys.some(q => !Number.isFinite(q.value))) { fbSlot.append(feedback(false, { title: 'Da fehlt noch etwas.', body: 'Trag für beide Ereignisse ein, wann sie passiert sind (in ns).' })); return; }
      // Eingaben mit Einheit (z. B. 0,3 µs) umrechnen; eine Länge statt einer Zeit ist kein Fehlversuch
      const conv = qtys.map(q => toUnit(q, 'ns'));
      const wrongUnit = conv.find(c => c.error);
      if (wrongUnit) { fbSlot.append(feedback(false, { title: wrongUnit.error, body: unitHint('ns') })); return; }
      const vals = conv.map(c => c.value);
      if (!pick) { fbSlot.append(feedback(false, { title: 'Dein Urteil fehlt.', body: 'Wähle unter „Urteil“, welches Ereignis zuerst passiert ist – oder ob beide gleichzeitig waren.' })); return; }
      const msgs = [];
      rows.forEach((r, i) => {
        const v = vals[i], t = run(r.dist);
        inputs[i].classList.remove('w3-ok', 'w3-bad');
        if (Math.abs(v - r.emit) <= 1.5) { inputs[i].classList.add('w3-ok'); return; }
        inputs[i].classList.add('w3-bad');
        if (Math.abs(v - r.recv) <= 1.5) msgs.push(`${r.label}: Das ist die Zeit, zu der das Licht **ankommt**. Zieh die Laufzeit $${fmt(r.dist, 0)}\\,\\text{m}/c ≈ ${fmt(t, 1)}\\,\\text{ns}$ ab.`);
        else if (Math.abs(v - (r.recv + t)) <= 1.5) msgs.push(`${r.label}: Laufzeit **addiert** statt abgezogen. Das Licht war schon unterwegs, bevor es ankam.`);
        else if (Math.abs(v - t) <= 1.5) msgs.push(`${r.label}: Das ist nur die Laufzeit. Gefragt ist der Zeitpunkt: Ankunft minus Laufzeit.`);
        else msgs.push(`${r.label}: Rechne $t_{Ereignis} = t_{an} − \\frac{d}{c}$ mit $30\\,\\text{m} ≙ 100\\,\\text{ns}$.`);
      });
      const said = rows.map((r, i) => `${r.label}: ${inputs[i].value.trim()}${qtys[i].unit ? '' : ' ns'}`).join(', ') + ' · Urteil: ' + vText(pick);
      if (!msgs.length && pick === truth) {
        lock(false);
        askTry(card, said, true, { solved: true, feedback: plain(okBody()) });
        fbSlot.append(feedback(true, { title: mistakes ? 'Jetzt stimmt’s!' : 'Richtig!', body: okBody() }));
        stamp(card, true); Sound.play('ok');
        if (onDone) onDone(mistakes === 0, mistakes, false);
        return;
      }
      mistakes++;
      if (!msgs.length) msgs.push('Die Zeiten stimmen, aber das Urteil nicht: Vergleich die Zeitpunkte der **Ereignisse**, nicht die Ankunftszeiten des Lichts.');
      askTry(card, said, false, { feedback: plain(msgs.join(' ')) + ' Tipp: Zeitpunkt des Ereignisses = Ankunft des Lichts minus Laufzeit.' });
      fbSlot.append(feedback(false, { title: 'Noch nicht – nochmal!', reason: msgs.join('<br>'), hint: 'Zeitpunkt des Ereignisses = Ankunft des Lichts minus Laufzeit. Licht: $0{,}3\\,\\text{m/ns}$.' }));
      if (mistakes >= 2) {
        const show = h('button', { class: 'btn small red', type: 'button' }, 'Lösungsweg zeigen');
        show.addEventListener('click', () => {
          lock(true);
          fbSlot.innerHTML = '';
          fbSlot.append(feedback(true, { title: 'Lösungsweg', body: solText(), hint: 'Lösung angezeigt: Für diese Aufgabe gibt es keinen Stern.' }));
          askCtx(card, { solved: true, shown: true, feedback: 'Lösungsweg: ' + plain(solText()) });
          Progress.addReveal('w3', 'signal');
          if (onShow) onShow();
          if (onDone) onDone(false, mistakes, true);
        });
        fbSlot.append(show);
      }
      stamp(card, false); Sound.play('no');
    }
    btn.addEventListener('click', check);
    card.add(h('div', { class: 'w3-emit' }, ...rowEls), h('div', { class: 'w3-verdict' }, h('span', { class: 'pixel' }, 'Urteil'), seg), h('div', { class: 'row' }, btn), fbSlot);
    if (done) {
      lock(shown);
      askCtx(card, { tries: [{ t: rows.map(r => `${r.label}: ${fmt(r.emit, 1)} ns`).join(', ') + ' · Urteil: ' + vText(truth), ok: true }], solved: true, shown, feedback: shown ? 'Lösungsweg: ' + plain(solText()) : plain(okBody()) }, false);
      fbSlot.append(shown ? feedback(true, { title: 'Lösungsweg', body: solText() }) : feedback(true, { title: 'Schon gelöst.', body: okBody() }));
    }
    return card;
  }

  const FINAL = {
    q: 'Einstein und Zweistein haben **beide** die Laufzeit korrekt herausgerechnet. Warum urteilen sie trotzdem verschieden?',
    task: 'Ein Zug (Eigenlänge 100 m) fährt mit 0,6c an einem Bahnsteig vorbei; an beiden Zugenden schlagen Blitze ein. Einstein steht am Bahnsteig in der Mitte zwischen den Einschlagstellen (je 40 m) und rechnet die Laufzeit des Lichts heraus: beide Einschläge bei 400 ns, also gleichzeitig. Zweistein sitzt in der Zugmitte und rechnet im Zugsystem (je 50 m, Licht in beide Richtungen mit c): vorne bei 300 ns, hinten bei 500 ns, also vorne 200 ns früher. Beide Uhren zeigten 400 ns, als Zweistein an Einstein vorbeifuhr. Beide haben korrekt gerechnet. Warum urteilen sie trotzdem verschieden?',
    opts: [
      { t: 'Gleichzeitigkeit ist relativ: Jeder rechnet mit den Abständen in seinem eigenen IS.', ok: true, why: 'Genau. Das ist **kein** Laufzeit-Effekt. Einstein: beide bei $400\\,\\text{ns}$. Zweistein: vorne bei $300\\,\\text{ns}$, hinten bei $500\\,\\text{ns}$. Beide haben recht – jeder in seinem IS.' },
      { t: 'Zweistein hat vergessen, dass er dem vorderen Licht entgegenfährt; richtig wäre auch für ihn gleichzeitig.', why: 'In **seinem** IS ruht Zweistein. Mit je $50\\,\\text{m}$ und $c$ in beide Richtungen rechnet er völlig korrekt (Postulat 2). „Entgegenfahren“ ist die Beschreibung des Bahnsteigs.' },
      { t: 'Einer hat sich verrechnet, denn nach dem Herausrechnen der Laufzeit müssten sich beide einig sein.', why: 'Beide Rechnungen sind richtig – du hast sie gerade selbst gemacht. Einig sind sich alle nur über Ereignisse **am selben Ort** (z. B. wann bei Zweistein welches Licht ankommt).' }
    ],
    hint: 'Was bleibt übrig, wenn die Laufzeit schon abgezogen ist?'
  };
  (globalThis.W3Q = globalThis.W3Q || {}).signal = { FINAL, EIN_ROWS, ZW_ROWS };

  const BOLTS = 'Ein Zug mit der Eigenlänge L0 = 100 m fährt mit v = 0,6c (γ = 1,25) an einem Bahnsteig vorbei; im Bahnsteigsystem ist er 80 m lang. Zwei Blitze schlagen an den beiden Zugenden ein. Als Zweistein (in der Zugmitte) an Einstein (am Bahnsteig) vorbeifährt, zeigen beide Uhren 400 ns. Licht legt 0,3 m pro Nanosekunde zurück.';

  registerMode('w3', 'signal', (root, ctx) => {
    const sv = Store.data.parts['w3/signal'] || {};
    const seed = Number.isInteger(sv.n) && Number.isFinite(sv.seed) ? sv.seed : Math.floor(Math.random() * 1e9);
    const rev = new Set(Number.isInteger(sv.n) && Array.isArray(sv.rev) ? sv.rev : []);
    const cases = (() => {
      const rng = KKSim.mulberry32(seed);
      return KKSim.shuffled(rng, ['same', 'flip', 'seenSame']).map(t => KKSim.signalCase(rng, t));
    })();
    const again = !Number.isInteger(sv.n) && ctx.done();

    function make(j, done, next, F) {
      const onDone = () => next();
      const onShow = () => { rev.add(j); F.persist(); };
      if (j < 3) {
        const cs = cases[j];
        const rows = [
          { key: 'A', label: 'Lampe A', dist: cs.dA, recv: cs.rA, emit: cs.eA },
          { key: 'B', label: 'Lampe B', dist: cs.dB, recv: cs.rB, emit: cs.eB }
        ];
        const text = `Du stehst still am Bahnsteig. Lampe A ist **${cs.dA} m** von dir entfernt, Lampe B **${cs.dB} m** (auf der anderen Seite). Jede blitzt einmal. Deine Uhr zeigt, wann das Licht **bei dir** ankommt. Licht legt $30\\,\\text{m}$ in $100\\,\\text{ns}$ zurück.`;
        return emitCard({ label: 'Herausrechnen', head: `Am Bahnsteig, Fall ${j + 1}`, sceneHtml: caseScene(cs), sceneText: text,
          q: `Wann hat jede Lampe geblitzt (Zeit auf deiner Uhr)? Rechne beide Zeitpunkte aus und urteile dann.${cs.rA === cs.rB ? ' (Achtung: Das Licht beider Lampen kommt gleichzeitig bei dir an!)' : ''}`,
          task: `Du stehst still am Bahnsteig. Lampe A ist ${cs.dA} m von dir entfernt, Lampe B ${cs.dB} m (auf der anderen Seite); Lampen und du ruhen im Bahnsteigsystem. Jede Lampe blitzt einmal. Deine Uhr zeigt ${fmt(cs.rA, 1)} ns, als das Licht von A bei dir ankommt, und ${fmt(cs.rB, 1)} ns, als das Licht von B ankommt. Licht legt 30 m in 100 ns zurück (c = 0,3 m/ns). Berechne für beide Lampen, wann sie geblitzt haben (in ns, auf deiner Uhr), und entscheide, ob A zuerst, B zuerst oder beide gleichzeitig geblitzt haben.`,
          rows, verdicts: AB, who: 'dich', done, shown: rev.has(j), onDone, onShow });
      }
      if (j < 5) {
        const zw = j === 4;
        const rows = zw ? ZW_ROWS : EIN_ROWS;
        const text = zw
          ? 'Jetzt **Zweistein** in der Zugmitte. In seinem System ruht der Zug ($L_0 = 100\\,\\text{m}$), die Einschlagstellen am Zug sind je $50\\,\\text{m}$ entfernt, Licht hat in beide Richtungen $c$. Seine Uhr zeigt, wann das Licht bei ihm ankommt. (Beide Uhren zeigten $400\\,\\text{ns}$, als er an Einstein vorbeifuhr.)'
          : 'Zug mit $L_0 = 100\\,\\text{m}$ fährt mit $0{,}6\\,c$. Zwei Blitze schlagen an den Zugenden ein. **Einstein** steht am Bahnsteig in der Mitte dazwischen (je $40\\,\\text{m}$, der Zug ist im Bahnsteigsystem $80\\,\\text{m}$ lang). Seine Uhr zeigt, wann das Licht bei ihm ankommt. (Beide Uhren zeigten $400\\,\\text{ns}$, als Zweistein an Einstein vorbeifuhr.)';
        return emitCard({ label: zw ? 'Zweistein rechnet' : 'Einstein rechnet', head: zw ? 'Zweistein im Zugsystem' : 'Einstein im Bahnsteigsystem', sceneHtml: boltsScene(zw ? 'zw' : 'ein'), sceneText: text,
          q: zw ? 'Rechne wie **Zweistein** in seinem System: Wann passierten die beiden Einschläge? Dann urteile.' : 'Rechne wie **Einstein** in seinem System: Wann passierten die beiden Einschläge? Dann urteile.',
          task: BOLTS + (zw
            ? ` Zweistein sitzt in der Zugmitte und rechnet in seinem System, dem Zugsystem: Dort ruht der Zug, die Einschlagstellen an den Zugenden sind je 50 m von ihm entfernt, und Licht hat in beide Richtungen c. Seine Uhr zeigt ${fmt(ZW_ROWS[1].recv, 1)} ns, als das Licht vom vorderen Einschlag ankommt, und ${fmt(ZW_ROWS[0].recv, 1)} ns beim hinteren. Berechne in Zweisteins System, wann die beiden Einschläge passiert sind, und entscheide: hinten zuerst, vorne zuerst oder gleichzeitig?`
            : ` Einstein steht am Bahnsteig genau in der Mitte zwischen den beiden Einschlagstellen (je 40 m). Seine Uhr zeigt ${fmt(EIN_ROWS[0].recv, 1)} ns, als das Licht beider Einschläge bei ihm ankommt. Berechne in Einsteins System (Bahnsteigsystem), wann die beiden Einschläge passiert sind, und entscheide: hinten zuerst, vorne zuerst oder gleichzeitig?`),
          rows, verdicts: HV, who: zw ? 'Zweistein' : 'Einstein', done, shown: rev.has(j), onDone, onShow });
      }
      const card = mcq({ q: FINAL.q, label: 'Das Fazit', opts: FINAL.opts, hint: FINAL.hint, task: FINAL.task, done, onDone });
      const tbl = `<div class="tbl-wrap"><table class="vals w3-vals"><thead><tr><th></th><th>hinten</th><th>vorne</th><th>Urteil</th></tr></thead><tbody>
        <tr><td>Einstein (Bahnsteig)</td><td class="v">${nsT(EIN_ROWS[0].emit)}</td><td class="v">${nsT(EIN_ROWS[1].emit)}</td><td>gleichzeitig</td></tr>
        <tr><td>Zweistein (Zug)</td><td class="v">${nsT(ZW_ROWS[0].emit)}</td><td class="v">${nsT(ZW_ROWS[1].emit)}</td><td>vorne ${nsT(ZW_ROWS[0].emit - ZW_ROWS[1].emit)} früher</td></tr></tbody></table></div>`;
      D.scene(card, 'Beide Rechnungen nebeneinander', tbl + `<p class="muted">${rich('Der Zug-Unterschied von $200\\,\\text{ns}$ ist derselbe Wert wie der Vorsprung der hinteren Zuguhr.')}</p>`);
      return D.own(card);
    }

    const F = D.flow({
      ctx, mode: 'signal', total: 6, label: 'Aufgabe', make, stars: [1, 3], review: false,
      extra: () => ({ seed, rev: [...rev] }),
      msg: m => `Sehen oder Passieren geschafft! ${m ? m + ' Fehlversuch(e).' : 'Alles auf Anhieb.'} Merke: Nach dem Herausrechnen der Laufzeit bleibt der Unterschied zwischen den Systemen.`
    });
    ctx.setHelp({ task: 'Zeitpunkte von Ereignissen aus Lichtsignalen bestimmen: Zeitpunkt des Ereignisses = Ankunftszeit des Lichts minus Laufzeit (Abstand/c), dann über Gleichzeitigkeit urteilen – am Bahnsteig und für zwei Beobachter in verschiedenen Inertialsystemen.', values: {} });
    root.append(...[
      h('div', { class: 'w3-rail', 'aria-hidden': 'true' }),
      profSays('Mitschrift IMG_45843: „**Alles, was man sieht, ist in der Vergangenheit passiert.**“ Sehen ist nicht Stattfinden. Darum gilt: **Erst die Laufzeit abziehen, dann urteilen.** Licht schafft $30\\,\\text{m}$ in $100\\,\\text{ns}$.', { scale: 2 }),
      again ? h('div', { class: 'note', html: rich('**Schon geschafft.** Hier sind neue Zahlen zum Üben.') }) : null,
      F.tally, F.el,
      why('**Rechenregel:** $t_{Ereignis} = t_{an} − \\frac{d}{c}$. Mit $c = 0{,}3\\,\\text{m/ns}$ sind das $100\\,\\text{ns}$ pro $30\\,\\text{m}$.<br>**Am Bahnsteig:** Wer näher an einer Lampe steht, sieht sie früher. Das sagt nichts über die Reihenfolge – erst die Zeitpunkte der Ereignisse vergleichen.<br>**Zwei Systeme:** Nach dem Herausrechnen sind sich Bahnsteig und Zug **trotzdem** nicht einig. Genau das ist die Relativität der Gleichzeitigkeit – kein Laufzeit-Effekt.', 'Sehen ≠ Stattfinden')].filter(Boolean));
  });
})();
