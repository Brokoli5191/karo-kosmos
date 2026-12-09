'use strict';
/* =====================================================================
   Welt 8 · Modus 2: Drehscheiben-Labor
   Reibungsfreie Kugel auf einer Drehscheibe (R = 1 m, dreht gegen den
   Uhrzeigersinn). Im Inertialsystem fliegt sie geradlinig gleichförmig,
   mitrotierend ist es dieselbe Bewegung, um −ω·t gedreht. Gezeichnet
   werden beide Spuren: die Bahn von außen und die Tintenspur, die die
   Kugel auf der Scheibe hinterlässt (= Bahn im mitrotierenden System).
   ===================================================================== */
(() => {
  const R = 1, VIEW = 1.5, M = .2, TMAX = 30;
  const TAU = KKRot.TAU;
  const KIND_NAME = { release: 'Loslassen', center: 'Aus der Mitte', throw: 'Zum Partner werfen' };
  /* Für Claude: der Versuch in Worten (ohne Knopf-Namen) */
  const KIND_ASK = { release: 'Kugel kreist mit der Scheibe, dann wird ihr Faden durchgeschnitten', center: 'Kugel wird in der Mitte angestoßen und gleitet nach außen', throw: 'Kugel wird vom Rand zur Achse geworfen' };

  /*
   * Aufträge im Labor (eine Frage pro Screen). q = Text am Schirm, task = eigenständige Aufgabe für „Frag Claude“
   * (ohne Knöpfe und Regler), hide = Werte, die die Anzeige verschweigt, solange dieser Auftrag offen ist
   * (sonst stünde die gesuchte Antwort schon da).
   */
  const TASKS = [
    { type: 'mcq', m: 'drehscheibe', label: 'Beobachten', hide: ['v'], setup: { kind: 'release', view: 'is', w: 2, r: .5 },
      todo: 'Tipp auf **Labor einstellen** und dann auf **Start: Faden durchschneiden**. Beobachte die Bahn von außen.',
      q: 'Eine Kugel liegt bei $r = 0{,}5\\,\\text{m}$ auf einer Drehscheibe ($ω = 2\\,\\text{1/s}$, Drehung gegen den Uhrzeigersinn) und dreht sich mit; ein Faden zur Achse hält sie. Der Faden wird durchgeschnitten, die Kugel gleitet reibungsfrei. Wie bewegt sie sich danach, **von außen** (im Inertialsystem) betrachtet?',
      opts: [
        { t: 'Geradlinig in Richtung der Tangente, mit konstanter Geschwindigkeit.', ok: true, why: 'Genau. Ohne Faden wirkt waagrecht keine Kraft mehr. Nach Newton 1 fliegt die Kugel geradeaus weiter – in die Richtung, in die sie sich im Moment des Schnitts bewegt hat: tangential.' },
        { t: 'Geradlinig radial nach außen, weg von der Achse der Scheibe.', why: 'Nach außen zieht sie nichts. Sie behält ihre Geschwindigkeit, und die zeigte im Moment des Schnitts tangential.' },
        { t: 'Auf einer Spirale nach außen, die sich mit der drehenden Scheibe mitdreht.', why: 'Eine gekrümmte Bahn bräuchte eine Kraft. Von außen gibt es keine – die Spirale ist die Spur, die die Kugel auf der Scheibe hinterlässt (mitrotierend).' }
      ], hint: 'Newton 1: Welche Kraft wirkt nach dem Schnitt noch waagrecht?' },
    { type: 'num', m: 'drehscheibe', label: 'Rechnen', hide: ['v'],
      q: 'Eine Kugel liegt bei $r = 0{,}5\\,\\text{m}$ auf einer Drehscheibe, die sich mit $ω = 2\\,\\text{1/s}$ dreht. Mit welcher Geschwindigkeit fliegt sie nach dem Durchschneiden des Fadens davon (im Inertialsystem)? Gib $v$ in m/s an.',
      unit: 'm/s', answer: 1,
      checks: W8.checksOf([
        { value: 4, msg: 'Das ist $\\frac{ω}{r}$. Die Bahngeschwindigkeit ist $v = ω·r$.' },
        { value: Math.PI, msg: 'Das ist der Kreisumfang $2π·r$ in Metern, keine Geschwindigkeit. $v = ω·r$.' },
        { value: 2 * Math.PI, msg: '$ω$ enthält das $2π$ schon ($ω = \\frac{2π}{T}$). Einfach $v = ω·r$.' }
      ]),
      hint: 'Die Kugel behält die Bahngeschwindigkeit, die sie auf der Scheibe hatte.',
      solution: '$v = ω·r = 2\\,\\text{1/s}·0{,}5\\,\\text{m} = 1\\,\\text{m/s}$, tangential.' },
    { type: 'set', label: 'Einstellen', hide: ['v'], setup: { kind: 'release', view: 'is', r: .6 },
      todo: 'Mit **Labor einstellen** stehen „Loslassen“ und $r = 0{,}6$ m bereit. $ω$ stellst du selbst ein (Regler oder − und +).',
      q: 'Eine Kugel liegt bei $r = 0{,}6\\,\\text{m}$ auf der Drehscheibe und dreht sich mit. Stell $ω$ so ein, dass sie nach dem Durchschneiden des Fadens mit $v = 1{,}5\\,\\text{m/s}$ davonfliegt, und tipp dann auf **Prüfen**.',
      task: 'Eine Kugel liegt im Abstand r = 0,6 m von der Achse auf einer Drehscheibe und dreht sich mit; ein Faden hält sie. Wie groß muss die Winkelgeschwindigkeit ω der Scheibe sein, damit die Kugel nach dem Durchschneiden des Fadens mit v = 1,5 m/s davonfliegt?',
      test: s => s.kind === 'release' && Math.abs(s.r - .6) < 1e-6 && Math.abs(s.w * s.r - 1.5) <= .03,
      said: s => (s.kind !== 'release' ? `anderer Versuch eingestellt: ${KIND_ASK[s.kind]}` : `ω = ${fmt(s.w, 2)} 1/s bei r = ${fmt(s.r, 2)} m`),
      // [Rückmeldung am Schirm, Rückmeldung für Claude (ohne Knöpfe)]
      fail: s => (s.kind !== 'release' ? ['Stell zuerst den Start auf **Loslassen** (oder tipp auf „Labor einstellen“).', 'Eingestellt war ein anderer Versuch, nicht das Loslassen der Kugel.']
        : Math.abs(s.r - .6) > 1e-6 ? [`Der Radius steht auf $${fmt(s.r, 2)}\\,\\text{m}$. Gefragt ist $r = 0{,}6\\,\\text{m}$.`, `Der Radius war ${fmt(s.r, 2)} m statt 0,6 m.`]
          : [`Mit $ω = ${fmt(s.w, 2)}\\,\\text{1/s}$ ist $v = ω·r = ${fmt(s.w * s.r, 2)}\\,\\text{m/s}$, nicht $1{,}5\\,\\text{m/s}$.`]),
      hint: 'Umstellen: $ω = \\frac{v}{r}$.',
      answer: '$ω = \\frac{v}{r} = \\frac{1{,}5\\,\\text{m/s}}{0{,}6\\,\\text{m}} = 2{,}5\\,\\text{1/s}$',
      why: 'Aus $v = ω·r$ folgt $ω = \\frac{v}{r} = 2{,}5\\,\\text{1/s}$. Die Kugel fliegt dann mit $1{,}5\\,\\text{m/s}$ tangential davon.' },
    { type: 'mcq', m: 'drehscheibe', label: 'Beobachten', setup: { kind: 'release', view: 'rot', w: 2, r: .5 },
      todo: 'Tipp auf **Labor einstellen** (Sicht: mitrotierend) und dann auf **Start: Faden durchschneiden**.',
      q: 'Eine Kugel ruht bei $r = 0{,}5\\,\\text{m}$ auf einer Drehscheibe ($ω = 2\\,\\text{1/s}$, gegen den Uhrzeigersinn), dann wird der Faden durchgeschnitten. Wie bewegt sie sich **mitrotierend** betrachtet – so, wie es jemand sieht, der auf der Scheibe mitfährt?',
      opts: [
        { t: 'Sie entfernt sich von der Achse und bleibt hinter der Drehung zurück.', ok: true, why: 'Genau. Mitrotierend startet sie aus der Ruhe, driftet nach außen (Zentrifugalkraft) und wird nach rechts abgelenkt, also gegen die Drehrichtung (Corioliskraft). Die Spur, die sie auf der Scheibe hinterlässt, zeigt genau diese Kurve.' },
        { t: 'Sie bewegt sich genau radial nach außen, auf einer schnurgeraden Linie.', why: 'Die Spur auf der Scheibe ist gekrümmt: Die Scheibe dreht sich unter der Kugel weiter, die Kugel bleibt zurück.' },
        { t: 'Sie bleibt liegen, weil sie sich ja mit der Scheibe mitdreht.', why: 'Nach dem Schnitt hält sie nichts mehr auf der Kreisbahn. Mitrotierend sieht man sie nach außen wegdriften.' }
      ], hint: 'Die Scheibe dreht sich unter der Kugel weiter. Welche Spur hinterlässt die Kugel auf der Scheibe?' },
    { type: 'mcq', m: 'drehscheibe', label: 'Beobachten', setup: { kind: 'center', view: 'rot', w: 2, u: 1 },
      todo: 'Tipp auf **Labor einstellen** (Start: aus der Mitte, mitrotierend) und dann auf **Start: Kugel anstoßen**.',
      q: 'Eine Kugel gleitet reibungsfrei von der Achse einer Drehscheibe nach außen (die Scheibe dreht sich gegen den Uhrzeigersinn, von oben). In welche Richtung wird sie im **mitrotierenden** System abgelenkt, in ihrer Bewegungsrichtung gesehen?',
      opts: [
        { t: 'Nach rechts.', ok: true, why: 'Genau. Bei Drehung gegen den Uhrzeigersinn lenkt die Corioliskraft bewegte Körper nach rechts ab – wie auf der Nordhalbkugel. Von außen läuft die Kugel geradeaus, die Scheibe dreht sich unter ihr nach links weg.' },
        { t: 'Nach links.', why: 'Die Scheibe dreht sich unter der Kugel nach links weg. Relativ zur Scheibe weicht die Kugel darum nach rechts ab.' },
        { t: 'Gar nicht, sie läuft geradeaus.', why: 'Geradeaus läuft sie nur von außen. Auf der Scheibe hinterlässt sie eine gekrümmte Spur.' }
      ], hint: 'Von außen läuft die Kugel geradeaus. In welche Richtung dreht sich die Scheibe unter ihr weg?' },
    { type: 'set', label: 'Einstellen', hide: ['T'], setup: { view: 'is' },
      q: 'Stell $ω$ so ein, dass die Drehscheibe für eine Umdrehung genau $T = 2\\,\\text{s}$ braucht, und tipp dann auf **Prüfen**.',
      task: 'Eine Drehscheibe soll für eine Umdrehung genau T = 2 s brauchen. Wie groß muss ihre Winkelgeschwindigkeit ω sein?',
      test: s => s.w > 0 && Math.abs(TAU / s.w - 2) <= .04,
      said: s => `ω = ${fmt(s.w, 2)} 1/s`,
      fail: s => [s.w > 0 ? `Mit $ω = ${fmt(s.w, 2)}\\,\\text{1/s}$ dauert eine Umdrehung $T = \\frac{2π}{ω} ≈ ${fmt(TAU / s.w, 2)}\\,\\text{s}$, nicht $2\\,\\text{s}$.` : 'Bei $ω = 0$ dreht sich die Scheibe gar nicht.'],
      hint: '$ω = \\frac{2π}{T}$ mit $T = 2\\,\\text{s}$.',
      answer: '$ω = \\frac{2π}{2\\,\\text{s}} ≈ 3{,}14\\,\\text{1/s}$',
      why: 'In der Zeit $T$ überstreicht die Scheibe den vollen Winkel $2π$: $ω = \\frac{2π}{T} = π\\,\\text{1/s} ≈ 3{,}14\\,\\text{1/s}$.' },
    { type: 'mcq', m: 'drehscheibe', label: 'Beobachten', setup: { kind: 'throw', view: 'is', w: 1, u: 1 },
      todo: 'Tipp auf **Labor einstellen** (Start: zum Partner werfen, von außen) und dann auf **Start: Werfen**.',
      q: 'Zweistein sitzt am Rand einer Drehscheibe ($R = 1\\,\\text{m}$, $ω = 1\\,\\text{1/s}$) und wirft die Kugel mit $1\\,\\text{m/s}$ relativ zur Scheibe genau auf die Achse zu, hinter der seine Partnerin sitzt. Warum verfehlt die Kugel die Partnerin – **von außen** (im Inertialsystem) betrachtet?',
      opts: [
        { t: 'Sie fliegt gerade, hat aber Zweisteins Bahngeschwindigkeit $ω·R$ quer mitbekommen.', ok: true, why: 'Genau. Von außen gibt es keine Scheinkräfte: Die Kugel fliegt geradeaus, mit Wurfgeschwindigkeit plus Bahngeschwindigkeit (Galilei). Dazu dreht sich die Partnerin weiter.' },
        { t: 'Die Corioliskraft lenkt sie auch von außen betrachtet zur Seite ab.', why: 'Die Corioliskraft gibt es nur im mitrotierenden System. Von außen fliegt die Kugel geradeaus.' },
        { t: 'Die Zentrifugalkraft treibt sie während des Flugs nach außen.', why: 'Auch die Zentrifugalkraft ist eine Scheinkraft des mitrotierenden Systems. Von außen wirkt nach dem Wurf keine waagrechte Kraft.' }
      ], hint: 'Welche Geschwindigkeit hatte die Kugel schon vor dem Wurf?' }
  ];
  const SETUP_ASK = 'Reibungsfrei gleitende Kugel (wie ein Puck auf dem Luftkissen) auf einer Drehscheibe mit Radius R = 1 m, die sich gegen den Uhrzeigersinn dreht; betrachtet von außen (Inertialsystem) oder mitrotierend.';

  function render(root, ctx) {
    const S0 = Store.data.parts['w8/drehscheibe'] || {};
    const st = {
      kind: ['release', 'center', 'throw'].includes(S0.kind) ? S0.kind : 'release',
      view: S0.view === 'rot' ? 'rot' : 'is',
      w: Number.isFinite(S0.w) ? clamp(S0.w, 0, 4) : 2,
      r: Number.isFinite(S0.r) ? clamp(S0.r, .1, .9) : .5,
      u: Number.isFinite(S0.u) ? clamp(S0.u, .2, 2) : 1,
      slow: S0.slow === 1 ? 1 : .25
    };
    let F = null;
    const save = () => { if (F) F.persist(); };
    /** Werte, die der offene Auftrag sucht, bleiben verdeckt (nach dem Lösen oder beim Ansehen sind sie wieder da) */
    const hidden = k => !!(F && !F.readOnly && !F.ended && TASKS[F.n] && (TASKS[F.n].hide || []).includes(k));

    /* ---------- Bühne und Steuerung ---------- */
    const stageWrap = h('div', { class: 'w8-stage' });
    const startBtn = h('button', { class: 'btn primary', type: 'button' }, 'Start');
    const resetBtn = h('button', { class: 'btn small', type: 'button' }, 'Zurücksetzen');
    const chips = (items, key, label) => {
      const seg = h('div', { class: 'seg', role: 'group', 'aria-label': label });
      items.forEach(([k, l]) => {
        const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(st[key] === k), 'data-k': k }, l);
        b.addEventListener('click', () => { st[key] = k; syncUi(); reset(); save(); Sound.play('click'); });
        seg.append(b);
      });
      return seg;
    };
    const viewSeg = chips([['is', 'von außen'], ['rot', 'mitrotierend']], 'view', 'Sicht');
    const kindSeg = chips([['release', 'Loslassen'], ['center', 'Aus der Mitte'], ['throw', 'Zum Partner werfen']], 'kind', 'Start');
    const slowSeg = chips([[.25, 'Zeitlupe ¼'], [1, 'Echtzeit']], 'slow', 'Tempo');

    const onChange = () => { reset(); save(); };
    const wSl = W8.fineSlider({ id: 'w8-w', label: '$ω$ der Scheibe', min: 0, max: 4, step: .05, value: st.w, show: v => `${fmt(v, 2)} 1/s`, oninput: v => { st.w = v; onChange(); } });
    const rSl = W8.fineSlider({ id: 'w8-r', label: 'Abstand $r$', min: .1, max: .9, step: .05, value: st.r, show: v => `${fmt(v, 2)} m`, oninput: v => { st.r = v; onChange(); } });
    const uSl = W8.fineSlider({ id: 'w8-u', label: 'Wurf $u$', min: .2, max: 2, step: .1, value: st.u, show: v => `${fmt(v, 1)} m/s`, oninput: v => { st.u = v; onChange(); } });
    const liveP = h('p', { class: 'w8-live', 'aria-live': 'polite' });
    const legend = h('div', { class: 'w8-legend', html: `
      <span><svg width="30" height="10" aria-hidden="true"><line x1="1" y1="5" x2="29" y2="5" class="st-ink dash"/></svg> Bahn von außen (Inertialsystem)</span>
      <span><svg width="30" height="10" aria-hidden="true"><line x1="1" y1="5" x2="29" y2="5" class="w8-st-acc"/></svg> Tintenspur auf der Scheibe (mitrotierend)</span>
      <span><svg width="30" height="10" aria-hidden="true"><line x1="1" y1="5" x2="29" y2="5" class="st-red dash"/></svg> Scheinkraft (nur mitrotierend)</span>` });
    const controls = h('div', { class: 'sheet stack-s w8-controls' },
      h('div', { class: 'row' }, startBtn, resetBtn),
      h('div', { class: 'stack-s' }, h('span', { class: 'pixel w8-cap' }, 'Sicht'), viewSeg),
      h('div', { class: 'stack-s' }, h('span', { class: 'pixel w8-cap' }, 'Start'), kindSeg),
      wSl, rSl, uSl,
      h('div', { class: 'stack-s' }, h('span', { class: 'pixel w8-cap' }, 'Tempo'), slowSeg),
      liveP);
    const valBox = h('div', { class: 'stack-s' });

    /* ---------- Simulation ---------- */
    let phi = 0;              // Drehwinkel der Scheibe (rad, läuft immer)
    let phase = 'ready';      // ready | run | done
    let t = 0, phiR = 0, s0 = null, trace = [];
    function reset() { phase = 'ready'; t = 0; s0 = null; trace = []; startBtn.disabled = false; startBtn.textContent = startLabel(); updateLive(); }
    const startLabel = () => (st.kind === 'release' ? 'Start: Faden durchschneiden' : st.kind === 'center' ? 'Start: Kugel anstoßen' : 'Start: Werfen');
    function start() {
      if (phase === 'run') return;
      if (phase === 'done') reset();
      phase = 'run'; t = 0; phiR = phi; trace = [];
      s0 = KKRot.diskStart(st.kind, { w: st.w, r: st.r, u: st.u, R });
      startBtn.disabled = true;
      Sound.play(st.kind === 'release' ? 'w8Snip' : st.kind === 'center' ? 'w8Push' : 'w8Whoosh');
      Haptics.buzz(10);
    }
    startBtn.addEventListener('click', start);
    resetBtn.addEventListener('click', () => { reset(); Sound.play('click'); });

    /* ---------- Aufträge ---------- */
    function setupRow(T) {
      if (!T.setup) return null;
      return h('div', { class: 'stack-s' },
        T.todo ? h('p', { class: 'muted', html: rich(T.todo) }) : null,
        h('div', { class: 'row' }, h('button', { class: 'btn small', type: 'button', onclick: () => { applySetup(T.setup); Sound.play('click'); } }, 'Labor einstellen')));
    }
    function makeTask(i, done, next) {
      const T = TASKS[i];
      let card;
      if (T.type === 'mcq') {
        card = mcq({ q: T.q, label: T.label, opts: T.opts, hint: T.hint, done, onDone: () => next() });
        const row = done ? null : setupRow(T);
        if (row) card.insertBefore(row, card.querySelector('.opts'));
        // Eigene Werte des Auftrags (nicht die der Regler, die noch zu einem anderen Versuch gehören können)
        const su = T.setup, vals = { Versuch: KIND_ASK[su.kind], Betrachtung: su.view === 'is' ? 'von außen (Inertialsystem)' : 'mitrotierend', 'ω': fmt(su.w, 2) + ' 1/s', T: fmt(TAU / su.w, 2) + ' s' };
        if (su.kind === 'release') vals.r = fmt(su.r, 2) + ' m'; else vals.u = fmt(su.u, 1) + ' m/s';
        return W8.own(card, { values: vals });
      }
      if (T.type === 'num') {
        card = numq({ q: T.q, label: T.label, unit: T.unit, answer: T.answer, checks: T.checks, hint: T.hint, solution: T.solution, done, onDone: (first, m, shown) => next(shown) });
        return W8.own(card); // eigenständige Rechnung: Regler-Werte gehören nicht dazu
      }
      // Einstellen und prüfen: erledigt durch den richtigen Wert am Regler
      card = qcard({ q: T.q, label: T.label, ctx: { task: T.task, lab: false } }); // eigenständige Aufgabe: ohne Regler-Werte
      const fb = h('div', { class: 'stack-s' });
      const check = h('button', { class: 'btn primary', type: 'button' }, 'Prüfen');
      const solve = (fresh, values) => {
        check.disabled = true;
        const fixed = { lab: false, values: values || {} };
        if (fresh) askTry(card, T.said(st), true, Object.assign({ solved: true, feedback: plain(T.why) }, fixed));
        else askCtx(card, Object.assign({ tries: [{ t: plain(T.answer), ok: true }], solved: true, feedback: plain(T.why) }, fixed), false);
        fb.innerHTML = '';
        fb.append(feedback(true, { title: fresh ? 'Richtig eingestellt!' : 'Schon gelöst.', body: T.answer, reason: T.why }));
        if (fresh) { stamp(card, true); }
      };
      check.addEventListener('click', () => {
        if (card._ask.solved) return;
        fb.innerHTML = '';
        if (T.test(st)) { solve(true, { 'ω': fmt(st.w, 2) + ' 1/s' }); next(); return; }
        const [show, ask] = T.fail(st);
        askTry(card, T.said(st), false, { lab: false, feedback: plain(ask || show) + ' Tipp: ' + plain(T.hint) });
        fb.append(feedback(false, { title: 'Noch nicht.', reason: show, hint: T.hint }));
        stamp(card, false);
      });
      card.add(done ? null : setupRow(T), h('div', { class: 'row' }, check), fb);
      if (done) solve(false);
      return card;
    }
    F = W8.flow({
      ctx, mode: 'drehscheibe', total: TASKS.length, label: 'Auftrag', stars: [1, 3],
      extra: () => Object.assign({}, st),
      make: makeTask,
      onShow: () => { updateLive(); renderValues(); },
      msg: m => `Drehscheiben-Labor geschafft! ${m ? `${m} Fehlversuch${m === 1 ? '' : 'e'}.` : 'Alles auf Anhieb richtig.'} $ω = \\frac{2π}{T}$ und $v = ω·r$ stehen jetzt im Formelheft.`
    });

    root.append(
      h('p', { class: 'muted', html: rich('Eine reibungsfrei gleitende Kugel (wie ein Puck auf dem Luftkissen) auf einer Drehscheibe mit $R = 1\\,\\text{m}$, Drehung gegen den Uhrzeigersinn. **Winkelgeschwindigkeit** $ω = \\frac{2π}{T}$: der Drehwinkel pro Sekunde ($T$ = Dauer einer Umdrehung). Ein Punkt im Abstand $r$ von der Achse hat die **Bahngeschwindigkeit** $v = ω·r$.') }),
      // Laptop: Bühne links (bleibt stehen), Steuerung und Aufträge rechts; Handy: untereinander
      labSplit([stageWrap, legend], [controls, F.tally, F.el, valBox], [stageWrap, controls, legend, F.tally, F.el, valBox]),
      why('**Von außen (Inertialsystem):** Nach dem Loslassen wirkt waagrecht keine Kraft. Die Kugel fliegt geradeaus mit der Geschwindigkeit, die sie im Moment des Loslassens hatte: $v = ω·r$, tangential. Nicht radial nach außen!<br>**Mitrotierend:** Dieselbe Bewegung, aus dem drehenden System betrachtet. Die Kugel driftet nach außen und bleibt hinter der Drehung zurück. Erklärt wird das mit zwei **Scheinkräften**: Zentrifugalkraft $m·ω^2·r$ (nach außen) und Corioliskraft $2·m·v·ω$ (bei Drehung gegen den Uhrzeigersinn nach rechts).<br>Die Tintenspur auf der Scheibe **ist** die Bahn im mitrotierenden System.', 'Warum? (Drehscheibe)'),
      why('**Wurf zum Partner:** Die Kugel bekommt beim Wurf zur Wurfgeschwindigkeit $u$ noch die Bahngeschwindigkeit $ω·R$ des Werfers dazu (Galilei: Geschwindigkeiten addieren sich). Von außen fliegt sie darum schräg, aber gerade. Mitrotierend sieht man eine nach rechts gekrümmte Bahn – Coriolis.', 'Warum? (Wurf)'));

    // Nebeneinander (Laptop) darf die Bühne so hoch werden, dass sie samt Legende auf den Schirm passt
    const S = makeCanvas(stageWrap, .92, () => {
      const sp = stageWrap.closest('.lab-split'), ih = window.innerHeight || 800;
      return sp && sp.clientWidth < 820 ? Math.min(360, Math.max(280, ih * .45)) : Math.max(280, Math.min(560, ih - 210));
    });
    const sprCv = { zw: Sprites.canvas('prof', W8.ZW_OVER), ein: Sprites.canvas('einstein') };
    /** Kugelort vor dem Start (Scheibenkoordinaten) */
    const restPos = () => (st.kind === 'release' ? { x: st.r, y: 0 } : st.kind === 'throw' ? { x: R, y: 0 } : { x: 0, y: 0 });

    function draw() {
      const W = S.w, H = S.h, c = S.ctx, k = W8.colors();
      const sc = Math.min(W, H) / 2 / VIEW, cx = W / 2, cy = H / 2;
      const P = p => [cx + p.x * sc, cy - p.y * sc];
      const isView = st.view === 'is';
      const discAng = isView ? phi : 0;               // Winkel, unter dem die Scheibe gezeichnet wird
      const floorAng = isView ? 0 : -phi;             // Drehung der Umgebung in der Darstellung
      const rot = KKRot.rotate;
      c.clearRect(0, 0, W, H);
      c.fillStyle = k.paper; c.fillRect(0, 0, W, H);
      // Umgebung: Raster des Tisches (dreht sich mitrotierend rückwärts)
      c.save(); c.strokeStyle = k.grid; c.lineWidth = 1;
      for (let g = -2; g <= 2; g++) for (const [a, b] of [[{ x: g * .6, y: -2 }, { x: g * .6, y: 2 }], [{ x: -2, y: g * .6 }, { x: 2, y: g * .6 }]]) {
        const p1 = P(rot(a, floorAng)), p2 = P(rot(b, floorAng));
        c.beginPath(); c.moveTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.stroke();
      }
      c.restore();
      // Scheibe
      const [ox, oy] = P({ x: 0, y: 0 });
      c.save();
      c.fillStyle = k.sheet; c.strokeStyle = k.text; c.lineWidth = 2.5;
      c.beginPath(); c.arc(ox, oy, R * sc, 0, TAU); c.fill(); c.stroke();
      c.strokeStyle = k.pencil; c.globalAlpha = .45; c.lineWidth = 1.4;
      for (let s = 0; s < 3; s++) {
        const a = discAng + s * Math.PI / 3, e = P(rot({ x: R, y: 0 }, a)), f = P(rot({ x: -R, y: 0 }, a));
        c.beginPath(); c.moveTo(e[0], e[1]); c.lineTo(f[0], f[1]); c.stroke();
      }
      c.globalAlpha = 1; c.fillStyle = k.text; c.beginPath(); c.arc(ox, oy, 3.5, 0, TAU); c.fill();
      c.restore();
      // Drehpfeil: von außen dreht die Scheibe, mitrotierend dreht die Umgebung
      if (st.w > 0) {
        // Bogen von a0 nach a1 (mathematisch, rad): von außen gegen den Uhrzeigersinn, mitrotierend im Uhrzeigersinn
        const r0 = (R + .1) * sc, a0 = isView ? 1.9 : 1.1, a1 = isView ? 2.7 : .3, col = isView ? k.text : k.pencil;
        c.save(); c.strokeStyle = col; c.lineWidth = 2;
        c.beginPath(); c.arc(ox, oy, r0, -a0, -a1, isView); c.stroke(); c.restore();
        const ex = ox + r0 * Math.cos(a1), ey = oy - r0 * Math.sin(a1);
        const dx = isView ? -Math.sin(a1) : Math.sin(a1), dy = isView ? -Math.cos(a1) : Math.cos(a1); // Laufrichtung am Bildschirm
        W8.arrowCv(c, ex - dx * 3, ey - dy * 3, ex + dx * 6, ey + dy * 6, { col, w: 2 });
      }
      // Figuren: Zweistein fährt mit (am Rand), Einstein steht daneben
      const zwAt = st.kind === 'throw' ? { x: R + .02, y: 0 } : { x: 0, y: -R * .78 };
      // Einstein steht außerhalb der Scheibe; mitrotierend kreist er – so nah, dass er oben nicht unter die Beschriftung gerät
      const eHalf = sprCv.ein ? sprCv.ein.height * .75 : 12;
      const eR = isView ? Math.SQRT2 * .97 : Math.max(R + eHalf / sc, Math.min(Math.SQRT2 * .97, (cy - 30 - eHalf) / sc));
      const zp = P(rot(zwAt, discAng)), ep = P(rot({ x: eR * Math.SQRT1_2, y: -eR * Math.SQRT1_2 }, floorAng));
      const drawSpr = (cv, p, s) => { if (cv) c.drawImage(cv, Math.round(p[0] - cv.width * s / 2), Math.round(p[1] - cv.height * s / 2), cv.width * s, cv.height * s); };
      drawSpr(sprCv.ein, ep, 1.5);
      if (st.kind === 'throw') {
        const pp = P(rot({ x: -R, y: 0 }, discAng));
        c.fillStyle = k.ink; c.beginPath(); c.arc(pp[0], pp[1], 7, 0, TAU); c.fill();
        W8.labelCv(c, 'Partnerin', pp[0] + 10, pp[1] + 16, { col: k.ink, bg: k.paper });
      }
      drawSpr(sprCv.zw, zp, 1.5);

      // Spuren
      if (trace.length > 1) {
        const floorPts = trace.map(q => P(rot(q, phiR + (isView ? 0 : -phi))));
        c.save(); c.strokeStyle = k.ink; c.lineWidth = 2.4; c.setLineDash([7, 6]);
        c.beginPath(); floorPts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke();
        c.restore();
        c.save(); c.strokeStyle = k.acc; c.lineWidth = 3; c.lineJoin = 'round';
        c.beginPath();
        let on = false;
        for (const q of trace) {
          if (Math.hypot(q.x, q.y) > R) { on = false; continue; }
          const d = rot(q, -st.w * q.t);                // Tintenpunkt in Scheibenkoordinaten
          const p = P(rot(d, discAng));
          if (on) c.lineTo(p[0], p[1]); else { c.moveTo(p[0], p[1]); on = true; }
        }
        c.stroke(); c.restore();
      }
      // Kugel
      let ball, vScreen = null, forces = null;
      if (phase === 'ready') {
        ball = rot(restPos(), discAng);
        if (st.kind === 'release') {
          const bp = P(ball);
          c.save(); c.strokeStyle = k.text; c.lineWidth = 1.5; c.beginPath(); c.moveTo(ox, oy); c.lineTo(bp[0], bp[1]); c.stroke(); c.restore();
          if (isView && st.w > 0) vScreen = rot({ x: 0, y: st.w * st.r }, discAng);
          const Fs = M * st.w * st.w * st.r;
          forces = [{ v: rot({ x: -Fs, y: 0 }, discAng), col: k.ink, dash: null, lab: ['F', 'S'] }];
          if (!isView && Fs > 0) forces.push({ v: { x: Fs, y: 0 }, col: k.red, dash: [5, 4], lab: ['F', 'ZF'] });
        }
        if (st.kind === 'throw' && isView && st.w > 0) vScreen = rot({ x: 0, y: st.w * R }, discAng);
      } else {
        const pos = KKRot.diskPos(s0, st.w, t);
        ball = isView ? rot(pos.is, phiR) : pos.rot;
        if (isView) vScreen = rot({ x: s0.vx, y: s0.vy }, phiR);
        else if (st.w > 0 && phase === 'run') {
          const f = KKRot.fictitious(s0, st.w, t, M);
          forces = [{ v: f.cf, col: k.red, dash: [5, 4], lab: ['F', 'ZF'] }, { v: f.co, col: k.red, dash: [5, 4], lab: ['F', 'C'] }];
        }
      }
      const bp = P(ball);
      if (vScreen) {
        const L = Math.min(90, 38 * Math.hypot(vScreen.x, vScreen.y)), a = Math.atan2(vScreen.y, vScreen.x);
        if (L > 4) { W8.arrowCv(c, bp[0], bp[1], bp[0] + L * Math.cos(a), bp[1] - L * Math.sin(a), { col: k.ink, w: 2.4 }); subLabel(c, k, 'v', '', bp[0] + (L + 10) * Math.cos(a), bp[1] - (L + 10) * Math.sin(a), k.ink); }
      }
      if (forces) for (const f of forces) {
        const Fm = Math.hypot(f.v.x, f.v.y);
        if (Fm < 1e-3) continue;
        const L = clamp(55 * Fm, 14, 80), a = Math.atan2(f.v.y, f.v.x);
        W8.arrowCv(c, bp[0], bp[1], bp[0] + L * Math.cos(a), bp[1] - L * Math.sin(a), { col: f.col, w: 2.4, dash: f.dash });
        subLabel(c, k, f.lab[0], f.lab[1], bp[0] + (L + 13) * Math.cos(a), bp[1] - (L + 13) * Math.sin(a), f.col);
      }
      // Bewegungslinien (reine Deko, liest nur den Zustand): drei Striche hinter der Kugel, Länge ∝ Tempo, ab 2 m/s
      if (phase === 'run' && s0 && Fx.level() !== 'aus') {
        const vv = isView ? { x: s0.vx, y: s0.vy } : KKRot.diskRelVel(s0, st.w, t);
        const sp = Math.hypot(vv.x, vv.y);
        if (sp > 2) {
          const ux = vv.x / sp, uy = -vv.y / sp, nx = -uy, ny = ux, len = Math.min(42, 6 * sp);
          c.save(); c.strokeStyle = k.pencil; c.lineWidth = 2; c.lineCap = 'round'; c.globalAlpha = .7;
          [-1, 0, 1].forEach(j => {
            const o0 = 10 + (j === 0 ? 0 : 3), L = len * (j === 0 ? 1 : .6), ox2 = j * 6;
            c.beginPath();
            c.moveTo(Math.round(bp[0] - ux * o0 + nx * ox2), Math.round(bp[1] - uy * o0 + ny * ox2));
            c.lineTo(Math.round(bp[0] - ux * (o0 + L) + nx * ox2), Math.round(bp[1] - uy * (o0 + L) + ny * ox2));
            c.stroke();
          });
          c.restore();
        }
      }
      c.fillStyle = k.red; c.strokeStyle = k.text; c.lineWidth = 1.5;
      c.beginPath(); c.arc(bp[0], bp[1], 7, 0, TAU); c.fill(); c.stroke();
      // Beschriftung
      W8.labelCv(c, isView ? 'von außen (ruhendes System)' : 'mitrotierend (Zweisteins System)', 8, 14, { col: isView ? k.ink : k.acc, bg: k.paper, font: '600 13px "Pixelify Sans", monospace' });
      W8.labelCv(c, `t = ${fmtFix(t, 2)} s`, W - 8, 14, { col: k.text, bg: k.paper, font: W8.NUM, align: 'right' });
      if (phase === 'done') W8.labelCv(c, 'Kugel hat das Bild verlassen – Zurücksetzen oder neu starten', W / 2, H - 12, { col: k.pencil, bg: k.paper, align: 'center', font: '12px "Patrick Hand", cursive' });
    }
    function subLabel(c, k, main, sub, x, y, col) {
      c.save(); c.fillStyle = col; c.textBaseline = 'middle';
      c.font = 'italic 15px "STIX Two Text", serif';
      const w1 = c.measureText(main).width, w2 = sub ? (c.font = '11px "STIX Two Text", serif', c.measureText(sub).width) : 0;
      // Am Rand der Bühne nicht abschneiden (schmale Handys)
      const x0 = clamp(x - (w1 + w2) / 2, 3, Math.max(3, S.w - w1 - w2 - 3));
      y = clamp(y, 11, S.h - 12);
      c.globalAlpha = .8; c.fillStyle = k.paper; c.fillRect(x0 - 2, y - 9, w1 + w2 + 4, 19); c.globalAlpha = 1; c.fillStyle = col;
      c.font = 'italic 15px "STIX Two Text", serif'; c.fillText(main, x0, y);
      if (sub) { c.font = '11px "STIX Two Text", serif'; c.fillText(sub, x0 + w1, y + 5); }
      c.restore();
    }

    /* ---------- Werte (ohne die Größe, die der offene Auftrag sucht) ---------- */
    function updateLive() {
      const T = st.w > 0 ? TAU / st.w : Infinity;
      const Ttex = hidden('T') ? '?' : Number.isFinite(T) ? fmt(T, 2) + '\\,\\text{s}' : '∞';
      liveP.innerHTML = rich(`$ω = ${fmt(st.w, 2)}\\,\\text{1/s}$ · $T = ${Ttex}$` +
        (st.kind === 'release' ? ` · $v = ω·r = ${hidden('v') ? '?' : fmt(st.w * st.r, 2) + '\\,\\text{m/s}'}$` : st.kind === 'throw' ? ` · $ω·R = ${fmt(st.w * R, 2)}\\,\\text{m/s}$` : ''));
      const vals = { Versuch: KIND_ASK[st.kind], Betrachtung: st.view === 'is' ? 'von außen (Inertialsystem)' : 'mitrotierend', 'ω': fmt(st.w, 2) + ' 1/s' };
      if (!hidden('T')) vals.T = Number.isFinite(T) ? fmt(T, 2) + ' s' : 'unendlich (Scheibe steht)';
      if (st.kind === 'release') { vals.r = fmt(st.r, 2) + ' m'; if (!hidden('v')) vals['v = ω·r'] = fmt(st.w * st.r, 2) + ' m/s'; } else vals.u = fmt(st.u, 1) + ' m/s';
      ctx.setHelp({ task: SETUP_ASK, values: vals });
    }
    function renderValues() {
      const T = st.w > 0 ? TAU / st.w : Infinity;
      const rows = [['$ω$', `${fmt(st.w, 2)} 1/s`], ['$T = \\frac{2π}{ω}$', hidden('T') ? '?' : Number.isFinite(T) ? `${fmt(T, 2)} s` : '∞']];
      if (st.kind === 'release') rows.push(['$r$', `${fmt(st.r, 2)} m`], ['$v = ω·r$ (beim Loslassen)', hidden('v') ? '?' : `${fmt(st.w * st.r, 2)} m/s`], ['Fadenkraft vorher $F = m·ω^2·r$ ($m = 0{,}2$ kg)', `${fmt(M * st.w * st.w * st.r, 3)} N`]);
      else rows.push(['$u$ (relativ zur Scheibe)', `${fmt(st.u, 1)} m/s`]);
      if (phase !== 'ready' && s0) {
        const pos = KKRot.diskPos(s0, st.w, t), vr = KKRot.diskRelVel(s0, st.w, t);
        rows.push(['Abstand von der Achse', `${fmt(Math.hypot(pos.is.x, pos.is.y), 2)} m`],
          ['Geschwindigkeit von außen', hidden('v') ? '?' : `${fmt(Math.hypot(s0.vx, s0.vy), 2)} m/s (konstant)`],
          ['Geschwindigkeit relativ zur Scheibe', `${fmt(Math.hypot(vr.x, vr.y), 2)} m/s`]);
      }
      const note = hidden('v') || hidden('T') ? '<p class="muted w8-small">„?“ = Das ist gerade gesucht. Nach dem Lösen steht der Wert wieder da.</p>' : '';
      valBox.innerHTML = `<h3>Live-Werte</h3><div class="tbl-wrap"><table class="vals"><tbody>${rows.map(([a, b]) => `<tr><td>${rich(a)}</td><td class="v">${b}</td></tr>`).join('')}</tbody></table></div>${note}`;
    }
    function syncUi() {
      for (const [seg, key] of [[viewSeg, 'view'], [kindSeg, 'kind'], [slowSeg, 'slow']]) $$('.chip', seg).forEach(b => b.setAttribute('aria-pressed', String(String(st[key]) === b.dataset.k)));
      wSl.set(st.w); rSl.set(st.r); uSl.set(st.u);
      rSl.hidden = st.kind !== 'release';
      uSl.hidden = st.kind === 'release';
      startBtn.textContent = startLabel();
      updateLive(); renderValues();
    }
    function applySetup(su) {
      Object.assign(st, su);
      syncUi(); reset(); save();
      stageWrap.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
    }
    // Nach jedem gelösten Auftrag können verdeckte Werte wieder erscheinen
    F.el.addEventListener('click', () => setTimeout(() => { updateLive(); renderValues(); }, 0));
    F.el.addEventListener('keydown', e => { if (e.key === 'Enter') setTimeout(() => { updateLive(); renderValues(); }, 0); });

    syncUi();
    reset();
    let acc = 0;
    let roll = null;
    const stop = loop(dt => {
      const ds = dt * st.slow;
      const turns0 = Math.floor(phi / TAU);
      phi = (phi + st.w * ds) % (TAU * 1000);
      // Karussell-Knarzen: einmal pro Umdrehung der Scheibe (so wie sie im Bild läuft)
      if (phase === 'run' && Math.floor(phi / TAU) !== turns0 && st.w > 0) Sound.play('w8Creak');
      if (phase === 'run') {
        t += ds;
        const p = KKRot.diskPos(s0, st.w, t).is;
        // Rollgeräusch: folgt der Geschwindigkeit der Kugel RELATIV zur Scheibe (über die sie gleitet), nur solange sie auf der Scheibe ist
        const onDisk = Math.hypot(p.x, p.y) <= R;
        if (onDisk && !roll) roll = Sound.hold('w8Roll');
        if (roll) { const rv = KKRot.diskRelVel(s0, st.w, t); roll.set({ speed: onDisk ? Math.hypot(rv.x, rv.y) * st.slow : 0 }); }
        if (!trace.length || t - trace[trace.length - 1].t >= .008) trace.push({ t, x: p.x, y: p.y });
        if (Math.hypot(p.x, p.y) > VIEW * 1.08 || t > TMAX) { if (Math.hypot(p.x, p.y) > VIEW * 1.08) Sound.play('w8Out'); phase = 'done'; startBtn.disabled = false; startBtn.textContent = 'Nochmal'; }
      } else if (roll) { roll.stop(); roll = null; }
      draw();
      acc += dt;
      if (acc > .25) { acc = 0; renderValues(); }
    });
    return () => { stop(); S.dispose(); if (roll) roll.stop(); };
  }
  render.data = { TASKS };
  registerMode('w8', 'drehscheibe', render);

  /* Wiederholungs-Pool (Welt 10): Beobachtungs- und Rechenaufträge (die Texte nennen alle Werte selbst).
     Die Einstell-Aufträge gehen nur mit dem Regler am Labor. */
  if (typeof registerReview === 'function') registerReview('w8', {
    mcq: TASKS.filter(t => t.type === 'mcq'),
    num: TASKS.filter(t => t.type === 'num')
  });
})();
