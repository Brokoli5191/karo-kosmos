'use strict';
/* =====================================================================
   Welt 7 · Modus 5: Sternleben-Zeitreise
   Masse wählen, Lebensweg im HRD abspielen (schematische, aber richtig
   gerichtete Entwicklungswege), Abschnitt, Alter, T und L live,
   maßstäbliche Zeitleiste. Aufträge als Fragen-Stapel.
   ===================================================================== */
(() => {
  const S = KKStar;
  const SPEED = 1.2; // Wegstücke pro Sekunde beim Abspielen
  const DESC = {
    proto: 'Die Gaswolke hat sich unter ihrer eigenen Schwerkraft zusammengezogen und heizt sich dabei auf. Der Protostern leuchtet durch diese frei werdende Energie – Kernfusion gibt es noch keine. Er ist groß und noch kühl, darum startet er rechts oben und wandert dann zur Hauptreihe.',
    ms: 'Im Kern verschmilzt Wasserstoff zu Helium (Wasserstoffbrennen). Das ist die längste Phase im Leben eines Sterns. Er bleibt dabei fast an derselben Stelle der Hauptreihe.',
    rg: 'Im Kern ist der Wasserstoff aufgebraucht. Er brennt jetzt in einer Schale um den Kern weiter, die Hülle bläht sich riesig auf und kühlt ab: kühler (nach rechts), aber viel heller (nach oben).',
    he: 'Im Kern verschmilzt jetzt Helium zu Kohlenstoff und Sauerstoff (Heliumbrennen). Der Stern wird wieder etwas kleiner und heißer.',
    agb: 'Auch das Helium im Kern ist aufgebraucht. Um den Kern aus Kohlenstoff und Sauerstoff brennen Schalen, der Stern bläht sich noch einmal auf – ein noch größerer Roter Riese.',
    pn: 'Die äußere Hülle wird abgestoßen und leuchtet als planetarischer Nebel. Der freigelegte Kern ist über 100 000 K heiß (links außerhalb des Diagramms). Mit Planeten hat das nichts zu tun – der Name ist historisch.',
    wd: 'Der übrig gebliebene Kern: ein Weißer Zwerg, etwa so groß wie die Erde, ohne Kernfusion. Er kühlt über Milliarden Jahre langsam ab und wird dabei lichtschwächer.',
    sg: 'Im Kern verschmelzen nacheinander immer schwerere Elemente, bis zum Eisen. Die Hülle ist riesig: ein Überriese.',
    sn: 'Der Eisenkern bricht in Sekundenbruchteilen zusammen, die Hülle wird weggesprengt: eine Supernova. Wochenlang leuchtet sie so hell wie Milliarden Sonnen (oben außerhalb des Diagramms).'
  };
  const FATE = {
    wd: { name: 'Weißer Zwerg', text: 'Am Ende bleibt ein Weißer Zwerg. Er steht links unten im HRD und kühlt langsam ab.' },
    ns: { name: 'Neutronenstern', text: 'Am Ende bleibt ein **Neutronenstern**: ca. 20 km groß, aber mit mehr Masse als die Sonne. Im HRD ist er nicht eingezeichnet.' },
    bh: { name: 'Schwarzes Loch', text: 'Am Ende entsteht ein **Schwarzes Loch** – manchmal sogar ohne helle Explosion. Ab welcher Masse genau, ist noch unsicher (grob ab 20 bis 25 Sonnenmassen). Im HRD ist es nicht eingezeichnet.' },
    none: { name: 'noch offen', text: 'Ende noch nicht erreicht: Rote Zwerge leben länger, als das Universum alt ist. Keiner hat sein Ende bisher erlebt.' }
  };
  const PH_COL = { proto: '#9aa3b5', ms: '#e8b923', rg: '#d8343a', he: '#ff7a1a', agb: '#93181f', pn: '#8a5cd6', sg: '#d8343a', sn: '#ffffff' };

  const TASKS = [
    { type: 'run', track: 'm1', q: 'Wähle **1 Sonnenmasse** und spiel das Leben des Sterns bis zum Ende ab (Knopf „Abspielen“ oder Regler ganz nach rechts).',
      task: 'In einer Simulation kann man die Masse eines Sterns wählen und seinen Lebensweg im Hertzsprung-Russell-Diagramm abspielen. Auftrag: einen Stern mit 1 Sonnenmasse bis zum Ende seines Lebens abspielen.',
      done: 'Die Sonne: Protostern, rund 10 Mrd. Jahre Hauptreihe, Roter Riese, Heliumbrennen, noch einmal Roter Riese, planetarischer Nebel, Weißer Zwerg.' },
    { type: 'mc', q: 'Ein sonnenähnlicher Stern wird zum Roten Riesen. In welche Richtung wandert er dabei im HRD (Temperatur nach rechts abnehmend, Leuchtkraft nach oben zunehmend)?',
      opts: [
        { t: 'Nach rechts oben: kühler und heller.', ok: true, why: 'Die Hülle bläht sich riesig auf und kühlt dabei ab (rechts). Wegen der riesigen Oberfläche strahlt der Stern insgesamt aber viel mehr ab (oben).' },
        { t: 'Nach links oben: heißer und heller.', why: 'Heller wird er, aber nicht heißer: Die aufgeblähte Hülle kühlt ab. Kühler heißt im HRD: nach rechts.' },
        { t: 'Nach rechts unten: kühler und dunkler.', why: 'Kühler wird er, aber nicht lichtschwächer: Die Oberfläche wird so viel größer, dass die Leuchtkraft stark steigt.' }
      ], hint: 'Rot heißt kühl, Riese heißt riesige Oberfläche.' },
    { type: 'run', track: 'm40', q: 'Wähle die Masse, bei der am Ende ein **Schwarzes Loch** entsteht, und spiel das Leben bis zum Ende ab.',
      task: 'In einer Simulation kann man die Masse eines Sterns wählen (0,3, 1, 3, 12 oder 40 Sonnenmassen) und seinen Lebensweg abspielen. Auftrag: die Masse finden, bei der am Ende ein Schwarzes Loch entsteht, und bis zum Ende abspielen.',
      done: 'Nur die massereichsten Sterne enden als Schwarzes Loch. Hier: 40 Sonnenmassen – Überriese, Kollaps, Schwarzes Loch.' },
    { type: 'mc', q: 'Welcher Stern lebt länger: einer mit 1 Sonnenmasse oder einer mit 12 Sonnenmassen?',
      opts: [
        { t: '1 Sonnenmasse: rund 10 Mrd. statt rund 20 Mio. Jahre.', ok: true, why: 'Der massereiche Stern hat zwar mehr Wasserstoff, ist aber tausende Male heller und verbrennt ihn viel schneller. Darum lebt er viel kürzer. (Bonus-Faustformel: $t ≈ 10^{10}\\,\\text{a}·(M/M_☉)^{−2{,}5}$.)' },
        { t: '12 Sonnenmassen: mehr Brennstoff, längeres Leben.', why: 'Das ist die Falle „größere Masse heißt längeres Leben“. Mehr Brennstoff ja – aber er wird viel schneller verbraucht, weil der Stern so hell strahlt.' },
        { t: 'Beide gleich lang, die Masse spielt keine Rolle.', why: 'Die Masse bestimmt den ganzen Lebensweg – auch die Dauer. Vergleich in der Zeitreise: rund 10 Mrd. Jahre gegen rund 20 Mio. Jahre.' }
      ], hint: 'Schau bei beiden Massen auf „Lebensdauer“ und auf das Alter am Ende.' },
    { type: 'mc', q: 'Was bleibt von einem Stern mit 12 Sonnenmassen am Ende seines Lebens übrig?',
      opts: [
        { t: 'Ein Neutronenstern, nach einer Supernova.', ok: true, why: 'Über etwa 8 Sonnenmassen: Überriese, Kernkollaps, Supernova. Übrig bleibt ein Neutronenstern – bei den massereichsten Sternen ein Schwarzes Loch.' },
        { t: 'Ein Weißer Zwerg, nach einem planetarischen Nebel.', why: 'So enden Sterne bis etwa 8 Sonnenmassen, zum Beispiel die Sonne. 12 Sonnenmassen sind dafür zu viel.' },
        { t: 'Gar nichts, der Stern verglüht vollständig.', why: 'Bei der Supernova bleibt der zusammengebrochene Kern übrig – ein Neutronenstern, bei noch mehr Masse ein Schwarzes Loch.' }
      ], hint: 'Spiel 12 Sonnenmassen ab und lies das Ende ab.' },
    { type: 'mc', q: 'Ein Roter Zwerg mit 0,3 Sonnenmassen ist kurz nach dem Urknall entstanden, ist also rund 13,8 Mrd. Jahre alt. In welchem Lebensabschnitt ist er heute?',
      opts: [
        { t: 'Immer noch auf der Hauptreihe.', ok: true, why: 'Rote Zwerge verbrennen ihren Wasserstoff extrem sparsam und leben weit über 100 Mrd. Jahre. Das Universum ist zu jung, als dass einer schon gestorben wäre.' },
        { t: 'Schon ein Weißer Zwerg.', why: 'Dafür müsste er seinen Wasserstoff aufgebraucht haben. Das dauert bei 0,3 Sonnenmassen viel länger als 13,8 Mrd. Jahre.' },
        { t: 'Schon als Supernova explodiert.', why: 'Supernovae gibt es nur bei Sternen über etwa 8 Sonnenmassen – und die leben kurz, nicht lang.' }
      ], hint: 'Wähle 0,3 Sonnenmassen und schau, wie lange die Hauptreihe dauert.' }
  ];

  registerMode('w7', 'leben', (root, ctx) => {
    const P = Store.data.parts['w7/leben'] || {};
    const state = Number.isInteger(P.i) && P.i < TASKS.length ? { i: P.i, mistakes: P.mistakes || 0, log: P.log || [] } : { i: 0, mistakes: 0, log: [] };
    let tr = S.TRACKS.find(t => t.id === P.track) || S.TRACKS[1];
    let u = clamp(+P.u || 0, 0, tr.nodes.length - 1), playing = false;
    const save = () => { Store.data.parts['w7/leben'] = { i: state.i, mistakes: state.mistakes, log: state.log, track: tr.id, u: +u.toFixed(3) }; Store.save(); };

    const view = W7.hrdView();
    const chips = h('div', { class: 'seg', role: 'group', 'aria-label': 'Masse' });
    S.TRACKS.forEach(t => {
      const c = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(t === tr) }, `${t.title.replace(' (Sonne)', '')}`);
      c.addEventListener('click', () => { tr = t; u = 0; playing = false; $$('.chip', chips).forEach(x => x.setAttribute('aria-pressed', 'false')); c.setAttribute('aria-pressed', 'true'); setupTrack(); Sound.play('click'); save(); });
      chips.append(c);
    });
    const playBtn = h('button', { class: 'btn primary small', type: 'button' }, 'Abspielen');
    const restartBtn = h('button', { class: 'btn small', type: 'button' }, 'Neu starten');
    const sl = slider({ id: 'w7-life', label: 'Lebensweg', min: 0, max: tr.nodes.length - 1, step: .01, value: u, show: () => '', oninput: v => { u = v; playing = false; playBtn.textContent = 'Abspielen'; update(); } });
    playBtn.addEventListener('click', () => {
      if (playing) { playing = false; playBtn.textContent = 'Abspielen'; save(); return; }
      if (u >= tr.nodes.length - 1 - 1e-6) u = 0;
      playing = true; playBtn.textContent = 'Pause'; Sound.play('click');
    });
    restartBtn.addEventListener('click', () => { u = 0; playing = false; playBtn.textContent = 'Abspielen'; update(); save(); Sound.play('click'); });
    const readout = h('div', { class: 'w7-life-read' });
    const timeline = h('div', { class: 'w7-tl' });
    const qMount = h('div', { class: 'stack' });

    root.append(h('div', { class: 'w7-cq' }, h('div', { class: 'w7-split' },
      h('div', { class: 'w7-a-intro' }, profSays('Die **Masse** bestimmt den Lebensweg eines Sterns. Wähle eine Masse und spiel ab: Der Punkt wandert durch das HRD. Die Wege sind vereinfacht (schematisch), aber Lage und Richtung stimmen.', { scale: 2 })),
      h('div', { class: 'w7-a-hrd' }, view.el),
      h('div', { class: 'w7-a-tasks stack' },
        h('div', { class: 'sheet stack-s' }, h('span', { class: 'pixel w7-mini-h' }, 'Masse (in Sonnenmassen)'), chips, sl, h('div', { class: 'row' }, playBtn, restartBtn)),
        readout, timeline,
        h('h3', { class: 'w7-sec-h' }, 'Aufträge'), qMount))));
    root.append(why('**Warum leben massereiche Sterne kürzer?** Ein Stern mit 10-facher Masse hat 10-mal so viel Wasserstoff, strahlt aber tausendmal so hell. Er verbraucht seinen Vorrat darum viel schneller.<br>**Bonus-Faustformel:** $t ≈ 10^{10}\\,\\text{a}·(M/M_☉)^{−2{,}5}$ für die Zeit auf der Hauptreihe. Für sehr massereiche Sterne liefert sie zu kurze Zeiten, die Größenordnung stimmt aber.<br>**Wo liegt die Grenze?** Bis etwa 8 Sonnenmassen: Roter Riese, planetarischer Nebel, Weißer Zwerg. Darüber: Überriese, Supernova, Neutronenstern – bei den massereichsten Sternen ein Schwarzes Loch. Sterne unter etwa 0,08 Sonnenmassen zünden gar kein Wasserstoffbrennen (Braune Zwerge, Bonus).', 'Warum? (Masse und Lebensdauer)'));

    /* ---------- Zeichnen ---------- */
    const pts = () => tr.nodes.map(n => [W7.hx(n.T), W7.hy(n.L)]);
    const poly = p => p.map((q, k) => `${k ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('');
    function setupTrack() {
      sl.input.max = String(tr.nodes.length - 1);
      sl.set(u);
      view.draw({ regions: ['ms', 'giant', 'super', 'wd'], labels: true, inner: `<path d="${poly(pts())}" class="w7-track future"/>` });
      drawTimeline();
      update();
    }
    function drawTimeline() {
      const ph = S.phases(tr), total = ph[ph.length - 1].to;
      timeline.innerHTML = '';
      const bar = h('div', { class: 'w7-tl-bar', role: 'img', 'aria-label': 'Zeitleiste maßstäblich' });
      ph.forEach(p => {
        const w = 100 * (p.to - p.from) / total;
        bar.append(h('span', { class: 'w7-tl-seg', title: S.STAGE[p.st], style: { width: Math.max(.6, w) + '%', background: PH_COL[p.st] || '#999' } }));
      });
      const ms = ph.find(p => p.st === 'ms');
      timeline.append(h('div', { class: 'pixel w7-mini-h' }, `Zeitleiste (maßstäblich): ${W7.fmtYears(total)} bis zum Ende der Kernfusion`), bar, h('div', { class: 'w7-tl-cur' }),
        h('p', { class: 'muted w7-tl-note', html: rich(`Gelb: Hauptreihe, ${fmt(Math.round(100 * (ms.to - ms.from) / total), 0)} % der Zeit. Alles danach geht schnell.`) }));
    }
    function update() {
      const p = S.trackAt(tr, u);
      // beweglicher Teil: gelaufener Weg (abgeschnitten) und der Stern (frei, damit er am Rand sichtbar bleibt)
      const done = pts().slice(0, p.i + 1).concat([[W7.hx(p.T), W7.hy(p.L)]]);
      let x = W7.hx(p.T), y = W7.hy(p.L), off = '';
      if (p.T > S.HRD.tHot) { x = W7.G.x0 + 6; off = W7.txt(W7.G.x0 + 14, clamp(y, W7.G.y0 + 26, W7.G.y1 - 10) - 10, '← über 50 000 K', 'w7-off'); }
      if (p.L > Math.pow(10, S.HRD.lMax)) { y = W7.G.y0 + 6; off = W7.txt(clamp(x, W7.G.x0 + 10, W7.G.x1 - 150), W7.G.y0 + 24, '↑ Supernova: weit über 10⁶ L☉', 'w7-off'); }
      y = clamp(y, W7.G.y0 + 4, W7.G.y1 - 4);
      const svg = view.el.querySelector('svg');
      const clip = svg && svg.querySelector('clipPath') ? svg.querySelector('clipPath').id : '';
      const g = view.el.querySelector('.w7-dyn');
      if (g) g.innerHTML = `<g clip-path="url(#${clip})"><path d="${poly(done)}" class="w7-track"/></g>` +
        `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="${S.color(Math.min(p.T, 40000)).hex}" stroke="#ffffff" stroke-width="2"/>` +
        W7.txt(x < W7.G.x0 + 150 ? x + 11 : x - 11, y > W7.G.y0 + 20 ? y - 10 : y + 20, S.STAGE[p.st], 'w7-stage-lab', `text-anchor="${x < W7.G.x0 + 150 ? 'start' : 'end'}"`) + off;
      const ph = S.phases(tr), total = ph[ph.length - 1].to;
      const cur = timeline.querySelector('.w7-tl-cur');
      if (cur) cur.style.left = `${clamp(100 * p.age / total, 0, 100)}%`;
      const fate = p.end ? FATE[tr.fate] : null;
      readout.innerHTML = '';
      readout.append(h('div', { class: 'w7-life-card' },
        h('div', { class: 'row' }, h('span', { class: 'w7-dot', style: { background: S.color(Math.min(p.T, 40000)).hex } }), h('b', { class: 'pixel' }, fate ? (tr.fate === 'none' ? S.STAGE.ms : fate.name) : S.STAGE[p.st])),
        h('div', { class: 'w7-life-vals', html: rich(`Masse **${tr.title}** · Alter **${W7.fmtYears(p.age)}** · $T ≈$ ${W7.fmtK(+p.T.toPrecision(2))} · $L ≈$ ${W7.fmtL(p.L)}`) }),
        h('p', { html: rich(fate ? fate.text : DESC[p.st]) }),
        h('p', { class: 'muted', html: rich(`Lebensdauer: ${tr.life}.`) })));
      sl.set(u);
      ctx.setHelp({ task: 'Sternleben-Zeitreise: Masse eines Sterns wählen und seinen Lebensweg im Hertzsprung-Russell-Diagramm verfolgen.', values: { Masse: tr.title, Abschnitt: fate ? fate.name : S.STAGE[p.st], Alter: W7.fmtYears(p.age), T: plain(W7.fmtK(+p.T.toPrecision(2))), L: plain(W7.fmtL(p.L)) } });
    }
    let acc = 0;
    const stop = loop(dt => {
      if (!playing) return;
      u = Math.min(tr.nodes.length - 1, u + dt * SPEED);
      acc += dt;
      if (acc > .05 || u >= tr.nodes.length - 1) { acc = 0; update(); }
      if (u >= tr.nodes.length - 1) { playing = false; playBtn.textContent = 'Abspielen'; update(); save(); }
    });

    /* ---------- Aufträge ---------- */
    function makeRun(Tk, done) {
      const card = qcard({ q: Tk.q, label: 'Auftrag', ctx: { task: Tk.task } });
      const fb = h('div', { class: 'stack-s' });
      const btn = h('button', { class: 'btn primary', type: 'button' }, 'Prüfen');
      let mis = 0, ok = false;
      btn.addEventListener('click', () => {
        if (ok) return;
        fb.innerHTML = '';
        const end = u >= tr.nodes.length - 1 - 1e-6;
        const good = tr.id === Tk.track && end;
        card._ask.tries.push({ t: `${tr.title}, ${end ? 'bis zum Ende abgespielt' : 'noch nicht am Ende'}`, ok: good });
        if (good) {
          ok = true; btn.disabled = true;
          askCtx(card, { solved: true, feedback: plain(Tk.done) });
          fb.append(feedback(true, { title: mis ? 'Jetzt stimmt’s!' : 'Richtig!', body: Tk.done }));
          stamp(card, true); Sound.play('ok');
          done(mis, { tries: W7.triesOf(card) });
          return;
        }
        mis++;
        const msg = tr.id !== Tk.track
          ? (Tk.track === 'm40' ? `Mit ${tr.title} entsteht am Ende ${tr.fate === 'none' ? 'noch gar nichts' : 'ein ' + FATE[tr.fate].name}. Ein Schwarzes Loch braucht noch viel mehr Masse.` : `Gewählt ist ${tr.title}. Gefragt ist 1 Sonnenmasse.`)
          : 'Die Masse stimmt – spiel noch bis ganz zum Ende ab.';
        askCtx(card, { feedback: msg });
        fb.append(feedback(false, { title: 'Noch nicht.', reason: msg }));
        stamp(card, false); Sound.play('no');
      });
      card.add(h('div', { class: 'row' }, btn), fb);
      return card;
    }
    W7.seq({ mount: qMount, label: 'Auftrag', total: TASKS.length, state, save,
      make: (i, done) => {
        const Tk = TASKS[i];
        if (Tk.type === 'run') return makeRun(Tk, done);
        const card = mcq({ q: Tk.q, label: 'Auftrag', opts: Tk.opts, hint: Tk.hint, onDone: (f, m) => done(m, { tries: W7.triesOf(card) }) });
        return card;
      },
      solved: (i, rec) => {
        const Tk = TASKS[i];
        if (Tk.type === 'run') return W7.solvedCard({ q: Tk.q, label: 'Auftrag', answer: 'erledigt', why: Tk.done, tries: rec.tries, task: Tk.task });
        const right = Tk.opts.find(o => o.ok);
        return W7.solvedCard({ q: Tk.q, label: 'Auftrag', answer: right.t, why: right.why, tries: rec.tries });
      },
      onAll: () => {
        ctx.finish(starsFrom(state.mistakes, 1, 3), `Zeitreise geschafft! ${state.mistakes ? state.mistakes + ' Fehlversuch(e).' : 'Alles auf Anhieb.'} Die Masse bestimmt den Lebensweg.`);
        Progress.clearPart('w7', 'leben');
        Store.data.parts['w7/leben'] = { track: tr.id, u: +u.toFixed(3) };
        Store.save();
      } });

    setupTrack();
    return () => { stop(); save(); };
  });

  W7.data.leben = { TASKS, DESC, FATE };
})();
