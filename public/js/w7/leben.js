'use strict';
/* =====================================================================
   Welt 7 · Modus 5: Sternleben-Zeitreise
   Masse wählen, Lebensweg im HRD abspielen (schematische, aber richtig
   gerichtete Entwicklungswege), Abschnitt, Alter, T und L live,
   maßstäbliche Zeitleiste. Aufträge eine pro Bildschirm; bei einer
   offenen Vorhersage steht die Simulation still (erst tippen, dann
   nachsehen).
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
  const SIM = 'In einer Simulation kann man die Masse eines Sterns wählen (0,3, 1, 3, 12 oder 40 Sonnenmassen) und seinen Lebensweg im Hertzsprung-Russell-Diagramm abspielen.';

  /* lock = Vorhersage: Die Simulation steht still auf diesem Weg und an dieser Stelle (hideLife: ohne Lebensdauer und Zeitleiste) */
  const TASKS = [
    { type: 'mc', lock: { track: 'm1', u: 4 },
      q: 'Im Diagramm steht die Sonne heute, auf der Hauptreihe. In einigen Milliarden Jahren wird sie zum **Roten Riesen**. In welche Richtung wandert sie dabei im HRD?',
      task: 'Ein sonnenähnlicher Stern steht heute auf der Hauptreihe des Hertzsprung-Russell-Diagramms (Temperatur waagrecht, nach rechts abnehmend; Leuchtkraft senkrecht, nach oben zunehmend). Später wird er zum Roten Riesen. In welche Richtung wandert er dabei im Diagramm?',
      opts: [
        { t: 'Nach rechts oben: kühler und heller.', ok: true, why: 'Die Hülle bläht sich riesig auf und kühlt dabei ab (rechts). Wegen der riesigen Oberfläche strahlt der Stern insgesamt aber viel mehr ab (oben).' },
        { t: 'Nach links oben: heißer und heller.', why: 'Heller wird er, aber nicht heißer: Die aufgeblähte Hülle kühlt ab. Kühler heißt im HRD: nach rechts.' },
        { t: 'Nach rechts unten: kühler und lichtschwächer.', why: 'Kühler wird er, aber nicht lichtschwächer: Die Oberfläche wird so viel größer, dass die Leuchtkraft stark steigt.' }
      ], hint: 'Rot heißt kühl, Riese heißt riesige Oberfläche.' },
    { type: 'run', track: 'm1',
      q: 'Prüf deine Vorhersage: Wähle **1 Sonnenmasse** und spiel das Leben des Sterns bis zum Ende ab („Abspielen“ oder den Regler „Lebensweg“ ganz nach rechts).',
      task: SIM + ' Auftrag: einen Stern mit 1 Sonnenmasse bis zum Ende seines Lebens abspielen und dabei verfolgen, wohin er im Diagramm als Roter Riese wandert.',
      done: 'Die Sonne: Protostern, rund 10 Mrd. Jahre Hauptreihe, Roter Riese (nach rechts oben), Heliumbrennen, noch einmal Roter Riese, planetarischer Nebel, Weißer Zwerg.' },
    { type: 'mc', lock: { track: 'm12', u: 1, hideLife: true },
      q: 'Der Stern im Diagramm hat **12 Sonnenmassen** und ist gerade auf der Hauptreihe angekommen. Welcher Stern lebt länger: er oder einer mit 1 Sonnenmasse wie die Sonne?',
      task: 'Ein Stern mit 12 Sonnenmassen ist gerade auf der Hauptreihe angekommen: Temperatur ca. 27 000 K, Leuchtkraft ca. 12 000 Sonnen-Leuchtkräfte. Welcher Stern lebt länger: dieser oder einer mit 1 Sonnenmasse wie die Sonne?',
      opts: [
        { t: 'Der Stern mit 1 Sonnenmasse.', ok: true, why: 'Der schwere Stern hat zwar 12-mal so viel Wasserstoff, strahlt aber über 10 000-mal so hell wie die Sonne. Er verbraucht seinen Vorrat viel schneller: rund 20 Mio. Jahre statt rund 10 Mrd. Jahre. (Bonus-Faustformel: $t ≈ 10^{10}\\,\\text{a}·(M/M_☉)^{−2{,}5}$.)' },
        { t: 'Der Stern mit 12 Sonnenmassen.', why: 'Das ist die Falle „mehr Masse, längeres Leben“. Mehr Brennstoff ja – aber der Stern strahlt über 10 000-mal so hell wie die Sonne und verbraucht ihn viel schneller.' },
        { t: 'Beide leben ungefähr gleich lang.', why: 'Die Masse bestimmt den ganzen Lebensweg – auch die Dauer. Der schwere Stern strahlt viel heller und ist darum viel schneller fertig.' }
      ], hint: 'Vergleich zwei Dinge: wie viel Brennstoff der Stern hat (Masse) und wie schnell er ihn verbraucht (Leuchtkraft $L$).' },
    { type: 'mc',
      q: 'Was bleibt von einem Stern mit **12 Sonnenmassen** am Ende seines Lebens übrig? Spiel ihn bis zum Ende ab und lies es ab.',
      task: SIM + ' Frage: Was bleibt von einem Stern mit 12 Sonnenmassen am Ende seines Lebens übrig?',
      opts: [
        { t: 'Ein Neutronenstern, nach einer Supernova.', ok: true, why: 'Über etwa 8 Sonnenmassen: Überriese, Kernkollaps, Supernova. Übrig bleibt ein Neutronenstern – bei den massereichsten Sternen ein Schwarzes Loch.' },
        { t: 'Ein Schwarzes Loch, nach einer Supernova.', why: 'Ein Schwarzes Loch bleibt erst bei noch mehr Masse übrig (grob ab 20 bis 25 Sonnenmassen, die Grenze ist unsicher). Bei 12 Sonnenmassen ist es ein Neutronenstern.' },
        { t: 'Ein Weißer Zwerg, nach einem planetarischen Nebel.', why: 'So enden Sterne bis etwa 8 Sonnenmassen, zum Beispiel die Sonne. 12 Sonnenmassen sind dafür zu viel.' }
      ], hint: 'Wähle 12 Sonnenmassen, spiel bis zum Ende ab und lies ab, was übrig bleibt.' },
    { type: 'run', track: 'm40',
      q: 'Wähle die Masse, bei der am Ende ein **Schwarzes Loch** entsteht, und spiel das Leben bis zum Ende ab.',
      task: SIM + ' Auftrag: die Masse finden, bei der am Ende ein Schwarzes Loch entsteht, und bis zum Ende abspielen.',
      done: 'Nur die massereichsten Sterne enden als Schwarzes Loch. Hier: 40 Sonnenmassen – Überriese, Kollaps, Schwarzes Loch.' },
    { type: 'mc',
      q: 'Ein Roter Zwerg mit **0,3 Sonnenmassen** ist kurz nach dem Urknall entstanden, ist also rund 13,8 Mrd. Jahre alt. In welchem Lebensabschnitt ist er heute?',
      task: 'Ein Roter Zwerg mit 0,3 Sonnenmassen ist kurz nach dem Urknall entstanden, ist also rund 13,8 Mrd. Jahre alt. In welchem Lebensabschnitt ist er heute?',
      opts: [
        { t: 'Immer noch auf der Hauptreihe.', ok: true, why: 'Rote Zwerge verbrennen ihren Wasserstoff extrem sparsam und leben weit über 100 Mrd. Jahre. Das Universum ist zu jung, als dass einer schon gestorben wäre.' },
        { t: 'Schon ein Weißer Zwerg.', why: 'Dafür müsste er seinen Wasserstoff aufgebraucht haben. Das dauert bei 0,3 Sonnenmassen viel länger als 13,8 Mrd. Jahre.' },
        { t: 'Schon als Supernova explodiert.', why: 'Ein einzelner Stern explodiert nur dann als Supernova, wenn er mehr als etwa 8 Sonnenmassen hat – und solche Sterne leben kurz, nicht lang.' }
      ], hint: 'Wähle 0,3 Sonnenmassen und schau, wie lange die Hauptreihe dauert.' }
  ];

  registerMode('w7', 'leben', (root, ctx) => {
    const P = Store.data.parts['w7/leben'] || {};
    const running = Number.isInteger(P.n);
    let tr = (running && S.TRACKS.find(t => t.id === P.track)) || S.TRACKS[1];
    let u = running ? clamp(+P.u || 0, 0, tr.nodes.length - 1) : 0;
    let playing = false, lock = null, armed = -1, F = null, saveTimer = 0;
    const save = () => { if (F) F.persist(); };
    const saveSoon = () => { clearTimeout(saveTimer); saveTimer = setTimeout(save, 400); };

    const view = W7.hrdView();
    const chips = h('div', { class: 'seg', role: 'group', 'aria-label': 'Masse' });
    const chipOf = new Map();
    S.TRACKS.forEach(t => {
      // kurze Beschriftung (die Einheit steht darüber), damit alle fünf in eine Zeile passen
      const c = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(t === tr), 'aria-label': t.title }, t.M === 1 ? '1 (Sonne)' : fmt(t.M));
      c.addEventListener('click', () => { if (lock) return; tr = t; u = 0; playing = false; playBtn.textContent = 'Abspielen'; setupTrack(); Sound.play('click'); save(); });
      chipOf.set(t, c);
      chips.append(c);
    });
    const playBtn = h('button', { class: 'btn primary small', type: 'button' }, 'Abspielen');
    const restartBtn = h('button', { class: 'btn small', type: 'button' }, 'Neu starten');
    const sl = slider({ id: 'w7-life', label: 'Lebensweg', min: 0, max: tr.nodes.length - 1, step: .01, value: u, show: () => '', oninput: v => { if (lock) return; u = v; playing = false; playBtn.textContent = 'Abspielen'; update(); saveSoon(); } });
    playBtn.addEventListener('click', () => {
      if (lock) return;
      if (playing) { playing = false; playBtn.textContent = 'Abspielen'; save(); return; }
      if (u >= tr.nodes.length - 1 - 1e-6) u = 0;
      playing = true; playBtn.textContent = 'Pause'; Sound.play('click');
    });
    restartBtn.addEventListener('click', () => { if (lock) return; u = 0; playing = false; playBtn.textContent = 'Abspielen'; update(); save(); Sound.play('click'); });
    const lockNote = h('p', { class: 'note w7-lock', hidden: true }, 'Erst die Vorhersage bei den Aufträgen beantworten – danach kannst du abspielen.');
    const controls = h('div', { class: 'sheet stack-s w7-ctrl' }, h('span', { class: 'pixel w7-mini-h' }, 'Masse (in Sonnenmassen)'), chips, sl, h('div', { class: 'row' }, playBtn, restartBtn));
    const readout = h('div', { class: 'w7-life-read', 'aria-live': 'off' });
    const timeline = h('div', { class: 'w7-tl' });
    const tasksHead = h('h3', { class: 'w7-sec-h' }, 'Aufträge');

    root.append(profSays('Die **Masse** bestimmt den Lebensweg eines Sterns. Wähle eine Masse und spiel ab: Der Punkt wandert durch das HRD. Die Wege sind vereinfacht (schematisch), aber Lage und Richtung stimmen.', { scale: 2 }));

    /* ---------- Zeichnen ---------- */
    const pts = () => tr.nodes.map(n => [W7.hx(n.T), W7.hy(n.L)]);
    const poly = p => p.map((q, k) => `${k ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join('');
    function setupTrack() {
      chipOf.forEach((c, t) => { c.setAttribute('aria-pressed', String(t === tr)); c.disabled = !!lock; });
      sl.input.max = String(tr.nodes.length - 1);
      sl.input.disabled = playBtn.disabled = restartBtn.disabled = !!lock;
      lockNote.hidden = !lock;
      timeline.hidden = !!(lock && lock.hideLife);
      sl.set(u);
      // Der gestrichelte Weg voraus und die Gebiete (Riesen …) erst, wenn keine Vorhersage offen ist (sie würden sie verraten)
      view.draw({ regions: lock ? [] : ['ms', 'giant', 'super', 'wd'], labels: true, inner: lock ? '' : `<path d="${poly(pts())}" class="w7-track future"/>` });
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
      // Roter Zwerg: Die Leiste endet nur willkürlich bei 100 Mrd. Jahren, das Ende der Fusion liegt noch viel weiter in der Zukunft
      const open = tr.fate === 'none';
      timeline.append(h('div', { class: 'pixel w7-mini-h' }, open ? `Zeitleiste (maßstäblich): die ersten ${W7.fmtYears(total)} – das Ende der Kernfusion liegt noch viel weiter in der Zukunft` : `Zeitleiste (maßstäblich): ${W7.fmtYears(total)} bis zum Ende der Kernfusion`), h('div', { class: 'w7-tl-track' }, bar, h('div', { class: 'w7-tl-cur' })),
        h('p', { class: 'muted w7-tl-note', html: rich(open ? 'Gelb: Hauptreihe. Sie dauert noch weit über diese Zeitleiste hinaus.' : `Gelb: Hauptreihe, ${fmt(Math.round(100 * (ms.to - ms.from) / total), 0)} % der Zeit. Alles danach geht schnell.`) }));
    }
    /** Gebietsnamen (Riesen …) ausblenden, solange der Stern oder sein Schild darauf liegt */
    function declutter() {
      const labs = view.el.querySelectorAll('.w7-reg-lab');
      if (!labs.length) return;
      const mine = [...view.el.querySelectorAll('.w7-dyn circle, .w7-dyn .w7-stage-lab, .w7-dyn .w7-off')].map(n => n.getBoundingClientRect());
      labs.forEach(l => {
        const r = l.getBoundingClientRect(), m = 3;
        l.style.opacity = mine.some(q => q.width && r.left < q.right + m && r.right > q.left - m && r.top < q.bottom + m && r.bottom > q.top - m) ? '0' : '';
      });
    }
    /* Phasenwechsel beim Abspielen: Chime, bei der Supernova Blitz und Wackeln, am Ende ein Ton je Überrest (Deko, ändert den Weg nicht) */
    let lastSt = null, lastEnd = false;
    function phaseCue(p, remnant) {
      const st = p.st, end = !!p.end;
      if (playing && lastSt != null && (st !== lastSt || end !== lastEnd)) {
        if (end) Sound.play(tr.fate === 'bh' ? 'w7Dark' : tr.fate === 'wd' ? 'w7Fade' : tr.fate === 'ns' ? 'w7Fade' : 'w7Phase');
        else if (st === 'sn') Sound.play('w7Nova');
        else Sound.play('w7Phase');
        if (st === 'sn' && typeof Fx !== 'undefined' && typeof Particles !== 'undefined') {
          const c = view.el.querySelector('.w7-dyn circle');
          if (c && Fx.on()) { const r = c.getBoundingClientRect(); Particles.burst(r.left + r.width / 2, r.top + r.height / 2, 'w7flash', 1); Particles.burst(r.left + r.width / 2, r.top + r.height / 2, 'w7nova', 26); Fx.shake(2, 150); }
        }
      }
      lastSt = st; lastEnd = end;
    }
    function update() {
      const p = S.trackAt(tr, u);
      // beweglicher Teil: gelaufener Weg (abgeschnitten) und der Stern (frei, damit er am Rand sichtbar bleibt)
      const done = pts().slice(0, p.i + 1).concat([[W7.hx(p.T), W7.hy(p.L)]]);
      const remnant = !!(p.end && (tr.fate === 'ns' || tr.fate === 'bh'));
      const stageName = remnant ? 'Supernova (vorbei)' : S.STAGE[p.st];
      let x = W7.hx(p.T), y = W7.hy(p.L), off = '', edge = false;
      // Randhinweise tragen den Abschnittsnamen selbst, damit er nicht zusätzlich neben dem Punkt steht
      if (p.T > S.HRD.tHot) { x = W7.G.x0 + 6; edge = true; off = W7.txt(W7.G.x0 + 14, clamp(y, W7.G.y0 + 26, W7.G.y1 - 10) - 10, `${stageName} · über 50 000 K ←`, 'w7-off'); }
      if (p.L > Math.pow(10, S.HRD.lMax)) { y = W7.G.y0 + 6; edge = true; off = W7.txt(clamp(x, W7.G.x0 + 10, W7.G.x1 - 150), W7.G.y0 + 24, remnant ? `${stageName} ↑` : `${stageName} ↑ weit über 10⁶ L☉`, 'w7-off'); }
      y = clamp(y, W7.G.y0 + 4, W7.G.y1 - 4);
      const svg = view.el.querySelector('svg');
      const clip = svg && svg.querySelector('clipPath') ? svg.querySelector('clipPath').id : '';
      const left = x < W7.G.x0 + 150;
      // bei offener Vorhersage nur der Stern, ohne gelaufenen Weg (auch der Weg des Protosterns würde in die Irre führen)
      view.dyn((lock ? '' : `<g clip-path="url(#${clip})"><path d="${poly(done)}" class="w7-track"/></g>`) +
        `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="${remnant ? '#9aa3b5' : S.color(Math.min(p.T, 40000)).hex}" stroke="#ffffff" stroke-width="2"${remnant ? ' opacity=".45"' : ''}/>` +
        (edge ? '' : W7.txt(left ? x + 11 : x - 11, y > W7.G.y0 + 20 ? y - 10 : y + 20, stageName, 'w7-stage-lab', `text-anchor="${left ? 'start' : 'end'}"`)) + off);
      declutter();
      phaseCue(p, remnant);
      const ph = S.phases(tr), total = ph[ph.length - 1].to;
      const cur = timeline.querySelector('.w7-tl-cur');
      if (cur) cur.style.left = `${clamp(100 * p.age / total, 0, 100)}%`;
      const fate = p.end ? FATE[tr.fate] : null;
      readout.innerHTML = '';
      readout.append(h('div', { class: 'w7-life-card' },
        h('div', { class: 'row' }, h('span', { class: 'w7-dot', style: { background: remnant ? '#9aa3b5' : S.color(Math.min(p.T, 40000)).hex }, 'aria-hidden': 'true' }), h('b', { class: 'pixel' }, fate ? (tr.fate === 'none' ? S.STAGE.ms : fate.name) : S.STAGE[p.st])),
        h('div', { class: 'w7-life-vals', html: rich(`Masse **${tr.title}** · Alter **${W7.fmtYears(p.age)}**${remnant ? ' · T und L: im HRD nicht dargestellt' : p.st === 'sn' ? ` · $L ≈$\u00a0${W7.fmtL(p.L)}` : ` · $T ≈$\u00a0${W7.fmtK(+p.T.toPrecision(2))} · $L ≈$\u00a0${W7.fmtL(p.L)}`}`) }),
        h('p', { html: rich(fate ? fate.text : DESC[p.st]) }),
        lock && lock.hideLife ? null : h('p', { class: 'muted', html: rich(`Lebensdauer: ${tr.life}.`) })));
      sl.set(u);
      ctx.setHelp({ task: SIM, values: Object.assign({ Masse: tr.title, Abschnitt: fate ? fate.name : S.STAGE[p.st], Alter: W7.fmtYears(p.age) }, remnant ? {} : p.st === 'sn' ? { L: plain(W7.fmtL(p.L)) } : { T: plain(W7.fmtK(+p.T.toPrecision(2))), L: plain(W7.fmtL(p.L)) }) });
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
    function makeRun(Tk, done, api) {
      if (done) return W7.solvedCard({ q: Tk.q, label: 'Auftrag', title: 'Schon erledigt.', why: Tk.done, tries: api.log, task: Tk.task });
      const card = qcard({ q: Tk.q, label: 'Auftrag', ctx: { task: Tk.task } });
      card._ownMiss = true;
      const fb = h('div', { class: 'stack-s' });
      const btn = h('button', { class: 'btn primary', type: 'button' }, 'Prüfen');
      let mis = 0, ok = false;
      btn.addEventListener('click', () => {
        if (ok) return;
        fb.innerHTML = '';
        const end = u >= tr.nodes.length - 1 - 1e-6;
        if (tr.id === Tk.track && !end) {
          // richtige Masse, nur noch nicht am Ende: kein Fehlversuch
          fb.append(feedback(true, { title: 'Die Masse stimmt.', body: 'Spiel noch bis ganz zum Ende ab und prüf dann nochmal.' }));
          return;
        }
        const tried = `${tr.title}, ${end ? 'bis zum Ende abgespielt' : 'noch nicht am Ende'}`;
        if (tr.id === Tk.track) {
          ok = true; btn.disabled = true;
          askTry(card, tried, true, { solved: true, feedback: plain(Tk.done) });
          fb.append(feedback(true, { title: mis ? 'Jetzt stimmt’s!' : 'Richtig!', body: Tk.done }));
          stamp(card, true);
          api.solved(card);
          return;
        }
        mis++;
        const msg = Tk.track === 'm40'
          ? `Mit ${tr.title} entsteht am Ende ${tr.fate === 'none' ? 'noch gar nichts' : 'ein ' + FATE[tr.fate].name}. Ein Schwarzes Loch braucht noch viel mehr Masse.`
          : `Gewählt ist ${tr.title}. Gefragt ist 1 Sonnenmasse.`;
        askTry(card, tried, false, { feedback: msg });
        api.miss(1);
        fb.append(feedback(false, { title: 'Noch nicht.', reason: msg }));
        stamp(card, false);
      });
      card.add(h('div', { class: 'row' }, btn), fb);
      return card;
    }

    /* Vorhersage offen: Simulation festhalten (ab dem Moment, in dem die Frage am Schirm war, bis sie gelöst ist) */
    function syncLock() {
      if (!F) return;
      const n = F.n, Tk = n < TASKS.length ? TASKS[n] : null;
      if (armed !== n) armed = -1;
      if (Tk && Tk.lock && !F.readOnly && F.cur() === n) armed = n;
      const L = armed >= 0 ? TASKS[armed].lock : null;
      if (L === lock) return;
      lock = L;
      if (lock) { playing = false; playBtn.textContent = 'Abspielen'; tr = S.TRACKS.find(t => t.id === lock.track); u = lock.u; }
      setupTrack();
      save();
    }

    F = W7.flow({
      ctx, mode: 'leben', total: TASKS.length, label: 'Auftrag', stars: [1, 3],
      extra: () => ({ track: tr.id, u: +u.toFixed(3) }),
      msg: m => `Zeitreise geschafft! ${m ? `${m} Fehlversuch${m === 1 ? '' : 'e'}.` : 'Alles auf Anhieb.'} Die Masse bestimmt den Lebensweg.`,
      make: (i, done, api) => {
        const Tk = TASKS[i];
        if (Tk.type === 'run') return makeRun(Tk, done, api);
        const card = mcq({ q: Tk.q, label: Tk.lock ? 'Vorhersage' : 'Auftrag', opts: Tk.opts, hint: Tk.hint, task: Tk.task, done, onDone: () => api.solved(card) });
        // Auftrag 6 (Roter Zwerg) ist in sich geschlossen: keine Simulationswerte an Claude
        if (!Tk.lock && Tk.task.indexOf(SIM) !== 0) askCtx(card, { lab: false }, false);
        return card;
      },
      onShow: () => syncLock()
    });
    const split = labSplit([view.el, lockNote, controls], [tasksHead, F.tally, F.el, readout, timeline], [view.el, lockNote, controls, readout, timeline, tasksHead, F.tally, F.el]);
    split.classList.add('w7-life');
    root.append(split);
    root.append(why('**Warum leben massereiche Sterne kürzer?** Ein Stern mit 10-facher Masse hat 10-mal so viel Wasserstoff, strahlt aber einige tausend Mal so hell. Er verbraucht seinen Vorrat darum viel schneller.<br>**Bonus-Faustformel:** $t ≈ 10^{10}\\,\\text{a}·(M/M_☉)^{−2{,}5}$ für die Zeit auf der Hauptreihe. Für sehr massereiche Sterne liefert sie zu kurze Zeiten, die Größenordnung stimmt aber.<br>**Wo liegt die Grenze?** Bis etwa 8 Sonnenmassen: Roter Riese, planetarischer Nebel, Weißer Zwerg. Darüber: Überriese, Supernova, Neutronenstern – bei den massereichsten Sternen ein Schwarzes Loch. Sterne unter etwa 0,08 Sonnenmassen zünden gar kein Wasserstoffbrennen (Braune Zwerge, Bonus).', 'Warum? (Masse und Lebensdauer)'));

    setupTrack();
    syncLock();
    save();
    return () => { stop(); clearTimeout(saveTimer); save(); };
  });

  W7.data.leben = { TASKS, DESC, FATE };
})();
