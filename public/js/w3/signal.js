'use strict';
/* =====================================================================
   Welt 3 · Modus 3: Sehen oder Passieren?
   Beobachter empfangen Lichtsignale. Erst die Laufzeit herausrechnen,
   dann über Gleichzeitigkeit urteilen. Teil 2: Einstein und Zweistein
   rechnen beide korrekt – und der Unterschied bleibt.
   ===================================================================== */
(() => {
  const D = W3Draw;
  const run = d => KKSim.runNs(d);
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
      ${D.txt(12, 182, zw ? 'Zweistein rechnet im Zugsystem: je 50 m bis zu den Einschlagstellen.' : 'Einstein rechnet im Bahnsteigsystem: je 40 m.', 'svt tiny ink')}
      ${D.arrow(256, 84, 300, 84, 'st-red')}
    `, '0 0 320 190');
  }

  /* ---------- Baustein: Aussendezeiten berechnen + Urteil ---------- */
  function emitCard({ label, intro, rows, verdicts, who = 'du', onDone }) {
    const card = h('div', { class: 'q-card' });
    card.append(h('div', { class: 'q-text', html: `<span class="lbl">${esc(label)}</span>` + rich(intro) }));
    const inputs = rows.map(r => {
      const inp = h('input', { class: 'num-in', type: 'text', inputmode: 'decimal', autocomplete: 'off', placeholder: 'Zahl', 'aria-label': `${r.label}: ausgesendet um (ns)` });
      inp.addEventListener('keydown', e => { if (e.key === 'Enter') check(); });
      return inp;
    });
    const rowEls = rows.map((r, i) => h('div', { class: 'emit-row' },
      h('div', { class: 'emit-what' }, h('b', {}, r.label), h('span', { class: 'muted' }, ` · ${fmt(r.dist, 0)} m entfernt`)),
      h('div', { class: 'emit-in' }, h('span', { html: rich(`kommt an bei **${D.ns(r.recv)}**`) })),
      h('div', { class: 'num-row' }, h('span', {}, 'ausgesendet um'), inputs[i], h('span', { class: 'unit' }, 'ns'))));
    let pick = null;
    const seg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Urteil' });
    verdicts.forEach(v => {
      const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': 'false', 'data-v': v.id }, v.t);
      b.addEventListener('click', () => { if (done) return; pick = v.id; $$('.chip', seg).forEach(x => x.setAttribute('aria-pressed', String(x.dataset.v === pick))); Sound.play('click'); });
      seg.append(b);
    });
    const btn = h('button', { class: 'btn primary small', type: 'button' }, 'Prüfen');
    const fbSlot = h('div', { class: 'stack-s' });
    let mistakes = 0, done = false;
    const truth = verdictOf(rows);
    const vText = id => verdicts.find(v => v.id === id).t;

    function finish(ok, revealed) {
      done = true;
      inputs.forEach((inp, i) => { inp.disabled = true; if (revealed) inp.value = fmt(rows[i].emit, 1); inp.classList.add('ok'); });
      $$('.chip', seg).forEach(x => { x.disabled = true; x.setAttribute('aria-pressed', String(x.dataset.v === truth)); });
      btn.disabled = true;
      if (onDone) onDone(mistakes === 0, mistakes, revealed);
    }
    function check() {
      if (done) return;
      fbSlot.innerHTML = '';
      const vals = inputs.map(i => parseNum(i.value));
      if (vals.some(v => !Number.isFinite(v))) { fbSlot.append(feedback(false, { title: 'Da fehlt noch etwas.', body: 'Trag für beide Signale die Aussendezeit ein (in ns).' })); return; }
      if (!pick) { fbSlot.append(feedback(false, { title: 'Dein Urteil fehlt.', body: 'Wähle unter „Urteil“ aus, welches Signal zuerst ausgesendet wurde – oder ob beide gleichzeitig waren.' })); return; }
      const msgs = [];
      rows.forEach((r, i) => {
        const v = vals[i], t = run(r.dist);
        inputs[i].classList.remove('ok', 'bad');
        if (Math.abs(v - r.emit) <= 1.5) { inputs[i].classList.add('ok'); return; }
        inputs[i].classList.add('bad');
        if (Math.abs(v - r.recv) <= 1.5) msgs.push(`${r.label}: Das ist die **Empfangszeit**. Zieh die Laufzeit $${fmt(r.dist, 0)}\\,\\text{m}/c ≈ ${fmt(t, 1)}\\,\\text{ns}$ ab.`);
        else if (Math.abs(v - (r.recv + t)) <= 1.5) msgs.push(`${r.label}: Laufzeit **addiert** statt abgezogen. Das Licht war unterwegs, bevor es ankam.`);
        else if (Math.abs(v - t) <= 1.5) msgs.push(`${r.label}: Das ist nur die Laufzeit. Gefragt ist der Zeitpunkt: Empfang minus Laufzeit.`);
        else msgs.push(`${r.label}: Rechne $t_{aus} = t_{an} − \\frac{d}{c}$ mit $30\\,\\text{m} ≙ 100\\,\\text{ns}$.`);
      });
      const timesOk = !msgs.length;
      const verdictOk = pick === truth;
      if (timesOk && verdictOk) {
        Help.set({ answer: rows.map((r, i) => `${r.label}: ${fmt(vals[i], 1)} ns`).join(', ') + ' · ' + vText(pick), feedback: 'Richtig.' });
        const diff = Math.abs(rows[0].emit - rows[1].emit);
        fbSlot.append(feedback(true, { title: mistakes ? 'Jetzt stimmt’s!' : 'Richtig!', body: truth === 'same' ? `Beide Signale wurden bei **${D.ns(rows[0].emit)}** ausgesendet – also gleichzeitig (für ${who}), auch wenn sie zu verschiedenen Zeiten ankamen.` : `Nach dem Herausrechnen liegen **${D.ns(diff)}** dazwischen: ${vText(truth)}.` }));
        stamp(card, true); Sound.play('ok');
        finish(true, false);
        return;
      }
      mistakes++;
      if (timesOk && !verdictOk) msgs.push(`Die Zeiten stimmen, aber das Urteil nicht: Vergleich die **Aussendezeiten**, nicht die Empfangszeiten.`);
      Help.set({ answer: rows.map((r, i) => `${r.label}: ${inputs[i].value} ns`).join(', ') + ' · Urteil: ' + vText(pick), feedback: 'Falsch. ' + plain(msgs.join(' ')) });
      fbSlot.append(feedback(false, { title: 'Noch nicht – nochmal!', body: msgs.join('<br>'), hint: 'Aussendezeit = Empfangszeit − Laufzeit. Licht: $0{,}3\\,\\text{m/ns}$.' }));
      if (mistakes >= 2) {
        const show = h('button', { class: 'btn small red', type: 'button' }, 'Lösungsweg zeigen');
        show.addEventListener('click', () => {
          fbSlot.innerHTML = '';
          fbSlot.append(feedback(true, { title: 'Lösungsweg', body: rows.map(r => `${r.label}: $${fmt(r.recv, 1)} − \\frac{${fmt(r.dist, 0)}\\,\\text{m}}{0{,}3\\,\\text{m/ns}} = ${fmt(r.recv, 1)} − ${fmt(run(r.dist), 1)} = ${fmt(r.emit, 1)}\\,\\text{ns}$`).join('<br>') + `<br>Urteil: **${vText(truth)}**.` }));
          finish(false, true);
        });
        fbSlot.append(show);
      }
      stamp(card, false); Sound.play('no');
    }
    btn.addEventListener('click', check);
    card.append(...rowEls, h('div', { class: 'stack-s' }, h('span', { class: 'pixel' }, 'Urteil'), seg), h('div', { class: 'row' }, btn), fbSlot);
    return card;
  }

  const FINAL = {
    q: 'Einstein und Zweistein haben **beide** die Laufzeit korrekt herausgerechnet. Warum urteilen sie trotzdem verschieden?',
    opts: [
      { t: 'Gleichzeitigkeit ist relativ: Jedes IS rechnet mit seinen eigenen Abständen und seinem eigenen $c$ – nach dem Herausrechnen bleibt der Unterschied.', ok: true, why: 'Genau. Das ist **kein** Laufzeit-Effekt. Einstein: beide bei $400\\,\\text{ns}$. Zweistein: vorne bei $300\\,\\text{ns}$, hinten bei $500\\,\\text{ns}$. Beide haben recht – jeder in seinem IS.' },
      { t: 'Zweistein hat vergessen, dass er dem vorderen Licht entgegenfährt.', why: 'In **seinem** IS ruht Zweistein. Mit je $50\\,\\text{m}$ und $c$ in beide Richtungen rechnet er völlig korrekt (Postulat 2). „Entgegenfahren“ ist die Beschreibung des Bahnsteigs.' },
      { t: 'Einer von beiden hat sich verrechnet, sonst müssten sie sich einig sein.', why: 'Beide Rechnungen sind richtig – du hast sie gerade selbst gemacht. Einig sind sie sich nur über Ereignisse **am selben Ort** (z. B. wann bei Zweistein welches Licht ankommt).' }
    ],
    hint: 'Was bleibt übrig, wenn die Laufzeit schon abgezogen ist?'
  };

  registerMode('w3', 'signal', (root, ctx) => {
    let seed = 1, stage = 0, mistakes = 0;
    const saved = Store.data.parts['w3/signal'] || {};
    seed = saved.seed || Math.floor(Math.random() * 1e9);
    if (Number.isInteger(saved.stage)) { stage = saved.stage; mistakes = saved.mistakes || 0; }
    else if (ctx.done()) stage = 6;

    const cases = (() => {
      const rng = KKSim.mulberry32(seed);
      return KKSim.shuffled(rng, ['same', 'flip', 'seenSame']).map(t => KKSim.signalCase(rng, t));
    })();

    const head = h('div', { class: 'sheet lined stack-s' });
    const sceneSlot = h('div', { class: 'scene-card' });
    const taskSlot = h('div');
    const nextSlot = h('div');
    root.append(
      profSays('Mitschrift IMG_45843: „**Alles, was man sieht, ist in der Vergangenheit passiert.**“ Sehen ist nicht Stattfinden. Darum gilt: **Erst die Laufzeit abziehen, dann urteilen.** Licht schafft $30\\,\\text{m}$ in $100\\,\\text{ns}$.', { scale: 2 }),
      head, sceneSlot, taskSlot, nextSlot,
      why('**Rechenregel:** $t_{aus} = t_{an} − \\frac{d}{c}$. Mit $c = 0{,}3\\,\\text{m/ns}$ sind das $100\\,\\text{ns}$ pro $30\\,\\text{m}$.<br>**Am Bahnsteig:** Wer näher an einer Lampe steht, sieht sie früher. Das sagt nichts über die Reihenfolge – erst die Aussendezeiten vergleichen.<br>**Zwei Systeme:** Nach dem Herausrechnen sind sich Bahnsteig und Zug **trotzdem** nicht einig. Genau das ist die Relativität der Gleichzeitigkeit – kein Laufzeit-Effekt.', 'Sehen ≠ Stattfinden'));

    function persist() { Store.data.parts['w3/signal'] = { seed, stage, mistakes }; Store.save(); }
    function nextButton(label) {
      nextSlot.innerHTML = '';
      nextSlot.append(h('button', {
        class: 'btn primary', onclick: () => {
          stage++; persist();
          if (stage >= 6 && !ctx.done()) {
            ctx.finish(starsFrom(mistakes, 1, 3), `Sehen oder Passieren geschafft! ${mistakes ? mistakes + ' Fehlversuch(e).' : 'Alles auf Anhieb.'} Merke: Nach dem Herausrechnen der Laufzeit bleibt der Unterschied zwischen den Systemen.`);
            Store.data.parts['w3/signal'] = {};
            Store.save();
          }
          show();
          head.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
        }
      }, label));
      nextSlot.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
    }

    function show() {
      head.innerHTML = ''; sceneSlot.innerHTML = ''; taskSlot.innerHTML = ''; nextSlot.innerHTML = '';
      if (stage >= 6) {
        head.append(h('h2', { class: 'ink' }, 'Alles herausgerechnet!'),
          h('p', { html: rich('Am Bahnsteig entscheidet erst die **Aussendezeit**. Und zwischen zwei Systemen bleibt nach dem Herausrechnen ein echter Unterschied: Einstein sagt „gleichzeitig“, Zweistein sagt „vorne $200\\,\\text{ns}$ früher“.') }),
          h('button', { class: 'btn small', onclick: () => { seed = Math.floor(Math.random() * 1e9); stage = 0; mistakes = 0; persist(); Router.render(); } }, 'Neue Zahlen üben'));
        ctx.setHelp({ task: 'Sehen oder Passieren: alle Aufgaben geschafft.', answer: '', feedback: '' });
        return;
      }
      if (stage < 3) {
        const cs = cases[stage];
        head.append(h('div', { class: 'row' }, h('span', { class: 'pixel red' }, `Teil 1 · Fall ${stage + 1}/3`), h('h3', {}, 'Am Bahnsteig')),
          h('p', { html: rich('Du stehst am Bahnsteig. Zwei Lampen blitzen je einmal. Deine Uhr zeigt, wann das Licht **bei dir** ankommt.') }));
        sceneSlot.innerHTML = caseScene(cs);
        const rows = [
          { key: 'A', label: 'Lampe A', dist: cs.dA, recv: cs.rA, emit: cs.eA },
          { key: 'B', label: 'Lampe B', dist: cs.dB, recv: cs.rB, emit: cs.eB }
        ];
        ctx.setHelp({ task: `Sehen oder Passieren, Fall ${stage + 1}: Lampe A ist ${cs.dA} m entfernt, Licht kommt bei ${fmt(cs.rA, 1)} ns an. Lampe B ist ${cs.dB} m entfernt, Licht kommt bei ${fmt(cs.rB, 1)} ns an. Wann wurden sie ausgesendet, und waren sie gleichzeitig?`, answer: '', feedback: '', values: { 'd_A': cs.dA + ' m', 'd_B': cs.dB + ' m', 't_an,A': fmt(cs.rA, 1) + ' ns', 't_an,B': fmt(cs.rB, 1) + ' ns', c: '0,3 m/ns' } });
        taskSlot.append(emitCard({ label: 'Herausrechnen', intro: `Rechne für beide Lampen die **Aussendezeit** aus und urteile dann.${cs.rA === cs.rB ? ' (Achtung: Du siehst beide gleichzeitig!)' : ''}`, rows, verdicts: AB,
          onDone: (first, m) => { mistakes += m; persist(); nextButton(stage === 2 ? 'Weiter zu Teil 2' : 'Nächster Fall'); } }));
        return;
      }
      if (stage === 3 || stage === 4) {
        const zw = stage === 4;
        head.append(h('div', { class: 'row' }, h('span', { class: 'pixel red' }, `Teil 2 · ${zw ? 'Zweistein' : 'Einstein'}`), h('h3', {}, 'Zwei Beobachter, dieselben Blitze')),
          h('p', { html: rich(zw
            ? 'Jetzt **Zweistein** in der Zugmitte. In seinem System ruht der Zug ($L_0 = 100\\,\\text{m}$), die Einschlagstellen am Zug sind je $50\\,\\text{m}$ entfernt, Licht hat in beide Richtungen $c$. Seine Zuguhr zeigt die Empfangszeiten.'
            : 'Zug mit $L_0 = 100\\,\\text{m}$ fährt mit $0{,}6\\,c$. Zwei Blitze schlagen an den Zugenden ein. **Einstein** steht am Bahnsteig in der Mitte dazwischen (je $40\\,\\text{m}$, der Zug ist am Bahnsteig $80\\,\\text{m}$ lang).') }),
          h('p', { class: 'muted', html: rich('Beide Uhren zeigen $400\\,\\text{ns}$, als Zweistein an Einstein vorbeifährt – dort, am selben Ort, dürfen sie verglichen werden.') }));
        sceneSlot.innerHTML = boltsScene(zw ? 'zw' : 'ein');
        const rows = zw ? ZW_ROWS : EIN_ROWS;
        ctx.setHelp({ task: `Sehen oder Passieren, Teil 2 (${zw ? 'Zweistein im Zugsystem' : 'Einstein im Bahnsteigsystem'}): ` + rows.map(r => `${r.label}: ${fmt(r.dist, 0)} m entfernt, Licht kommt bei ${fmt(r.recv, 1)} ns an`).join('; ') + '. Aussendezeiten berechnen und urteilen.', answer: '', feedback: '', values: { 'L₀': '100 m', v: '0,6 c', γ: '1,25', System: zw ? 'Zug' : 'Bahnsteig' } });
        taskSlot.append(emitCard({ label: zw ? 'Zweistein rechnet' : 'Einstein rechnet', intro: zw ? 'Rechne wie **Zweistein** in seinem eigenen System.' : 'Rechne wie **Einstein** in seinem System.', rows, verdicts: HV, who: zw ? 'Zweistein' : 'Einstein',
          onDone: (first, m) => { mistakes += m; persist(); nextButton(zw ? 'Zum Vergleich' : 'Jetzt Zweistein'); } }));
        return;
      }
      // stage 5: Vergleich
      head.append(h('div', { class: 'row' }, h('span', { class: 'pixel red' }, 'Teil 2 · Vergleich'), h('h3', {}, 'Wer hat recht?')));
      const tbl = h('div', { class: 'tbl-wrap' }, h('table', { class: 'vals', html: `<thead><tr><th></th><th>hinten aus</th><th>vorne aus</th><th>Urteil</th></tr></thead><tbody>
        <tr><td>Einstein (Bahnsteig)</td><td class="v">${D.ns(EIN_ROWS[0].emit)}</td><td class="v">${D.ns(EIN_ROWS[1].emit)}</td><td>gleichzeitig</td></tr>
        <tr><td>Zweistein (Zug)</td><td class="v">${D.ns(ZW_ROWS[0].emit)}</td><td class="v">${D.ns(ZW_ROWS[1].emit)}</td><td>vorne ${D.ns(ZW_ROWS[0].emit - ZW_ROWS[1].emit)} früher</td></tr></tbody>` }));
      sceneSlot.append(h('div', { class: 'sheet stack-s' }, h('h3', {}, 'Beide Rechnungen nebeneinander'), tbl,
        h('p', { class: 'muted', html: rich('Der Zug-Unterschied $200\\,\\text{ns} = v·L_0/c^2$ – derselbe Wert wie der Vorsprung der hinteren Zuguhr.') })));
      ctx.setHelp({ task: plain(FINAL.q), answer: '', feedback: '', values: { Einstein: 'hinten 400 ns, vorne 400 ns', Zweistein: 'hinten 500 ns, vorne 300 ns' } });
      taskSlot.append(mcq({ q: FINAL.q, label: 'Das Fazit', opts: FINAL.opts, hint: FINAL.hint,
        onDone: (first, m) => { mistakes += m; persist(); nextButton('Fertig'); } }));
    }

    show();
  });
})();
