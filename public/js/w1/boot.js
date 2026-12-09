'use strict';
/* =====================================================================
   Welt 1 · Modus 2: Boot-Rennen (quer gegen längs)
   Fluss = Äther, Strömung v = Ätherwind, Boot fährt mit c relativ zum Wasser.
   Strecke d = 100 m hin und zurück.
   ===================================================================== */
(() => {
  const D = 100; // m
  const PICKS = [
    { id: 'quer', t: 'Quer-Boot' },
    { id: 'laengs', t: 'Längs-Boot' },
    { id: 'tie', t: 'Gleichzeitig' },
    { id: 'none', t: 'Keines kommt zurück' }
  ];

  function physics(c, v) {
    const r = { c, v, b: v / c };
    if (v < c) {
      r.gamma = 1 / Math.sqrt(1 - (v * v) / (c * c));
      r.g2 = r.gamma * r.gamma;
      r.ceff = Math.sqrt(c * c - v * v);
      r.tq = 2 * D / r.ceff;
      r.t1 = D / (c + v); r.t2 = D / (c - v);
      r.tl = r.t1 + r.t2;
      r.ratio = r.tq / r.tl;
      r.winner = v === 0 ? 'tie' : 'quer';
    } else {
      r.gamma = v === c ? Infinity : NaN;
      r.g2 = r.gamma * r.gamma;
      r.ceff = v === c ? 0 : NaN;
      r.tq = Infinity; r.t1 = D / (c + v); r.t2 = Infinity; r.tl = Infinity;
      r.ratio = NaN;
      r.winner = 'none';
    }
    return r;
  }

  const MISSIONS = [
    { title: 'Ruhiges Wasser', c: 5, v: 0,
      q: 'Keine Strömung: $v = 0$, beide Boote fahren mit $c = 5$ m/s. Welches Boot ist zuerst wieder am Start?',
      why: {
        quer: 'Ohne Strömung muss das Quer-Boot gar nicht schräg halten. Beide fahren $2d$ mit $c$. Kein Vorteil für quer.',
        laengs: 'Ohne Strömung gibt es kein „mit“ und „gegen“. Beide fahren $2d$ mit $c$.',
        none: 'Ohne Strömung kommen natürlich beide zurück, beide sogar nach $2d/c$.'
      },
      hint: 'Ohne Strömung fahren beide dieselbe Strecke $2d$ mit derselben Geschwindigkeit $c$.',
      after: 'Beide brauchen $Δt = 2d/c = 40$ s. Mit $v = 0$ ist $γ = 1$, also $Δt_{quer} = Δt_{längs}$.' },
    { title: 'Normale Strömung', c: 5, v: 3,
      q: 'Die Boote fahren mit $c = 5$ m/s, die Strömung hat $v = 3$ m/s. Welches Boot ist zuerst wieder am Start?',
      why: {
        laengs: 'Hin ist das Längs-Boot mit 8 m/s schnell, zurück aber nur mit 2 m/s, und das **viel länger**: 12,5 s hin, 50 s zurück. Der Rückweg kostet mehr, als der Hinweg spart.',
        tie: 'Gleich wären sie nur ohne Strömung. Hier verliert das Längs-Boot auf dem Rückweg viel Zeit.',
        none: 'Solange $v < c$ ist, schaffen es beide zurück. Kritisch wird es erst bei $v ≥ c$.'
      },
      hint: 'Rechne längs: hin $100/8$ s, zurück $100/2$ s. Quer: $c_{eff} = \\sqrt{25 − 9} = 4$ m/s.',
      after: 'Quer: $c_{eff} = \\sqrt{c^2 − v^2} = 4$ m/s, also $Δt_{quer} = 200/4 = 50$ s. Längs: $100/8 + 100/2 = 12{,}5 + 50 = 62{,}5$ s. Verhältnis $50 : 62{,}5 = 0{,}8 = \\sqrt{1 − v^2/c^2}$.' },
    { title: 'Starke Strömung', c: 5, v: 4.5,
      q: 'Starke Strömung: $v = 4{,}5$ m/s $= 0{,}9\\,c$, die Boote fahren weiter mit $c = 5$ m/s. Welches Boot ist zuerst wieder am Start?',
      why: {
        laengs: 'Je stärker die Strömung, desto schlimmer der Rückweg: zurück nur noch mit 0,5 m/s!',
        tie: 'Mit Strömung nie gleich: Der Unterschied wird mit wachsendem $v$ sogar größer.',
        none: 'Noch ist $v < c$: Beide kommen zurück, nur langsam.'
      },
      hint: 'Längs zurück: $c − v = 0{,}5$ m/s. Das dauert 200 s für 100 m.',
      after: 'Quer: $Δt_{quer} = \\frac{2d}{c}·γ ≈ 40·2{,}29 ≈ 91{,}8$ s. Längs: $Δt_{längs} = \\frac{2d}{c}·γ^2 ≈ 40·5{,}26 ≈ 210{,}5$ s.',
      follow: { m: 'boot',
        q: 'Um welchen Faktor braucht das Längs-Boot bei $v = 0{,}9\\,c$ länger als das Quer-Boot? (Hier ist $γ = \\frac{1}{\\sqrt{1 − v^2/c^2}} ≈ 2{,}29$.)',
        task: 'Boot-Analogie: Zwei Boote fahren mit c = 5 m/s relativ zum Wasser je d = 100 m hin und zurück, Strömung v = 4,5 m/s = 0,9c. Quer: Δt_quer = (2d/c)·γ ≈ 91,8 s. Längs: Δt_längs = (2d/c)·γ² ≈ 210,5 s. Dabei ist γ = 1/√(1 − v²/c²) ≈ 2,29. Um welchen Faktor braucht das Längs-Boot länger als das Quer-Boot?',
        opts: [
          { t: 'um den Faktor $γ$', ok: true, why: '$\\frac{Δt_{längs}}{Δt_{quer}} = \\frac{(2d/c)·γ^2}{(2d/c)·γ} = γ ≈ 2{,}29$.' },
          { t: 'um den Faktor $γ^2$', why: '$γ^2$ steckt in $Δt_{längs}$ selbst. Beim **Verhältnis** kürzt sich ein $γ$ mit dem $γ$ von $Δt_{quer}$ weg.' },
          { t: 'um den Faktor 2', why: 'Die 2 steckt in $2d$ (hin und zurück) und kürzt sich im Verhältnis weg.' },
          { t: 'um den Faktor $\\sqrt{1 − v^2/c^2}$', why: 'Das ist $1/γ$, also das Verhältnis **quer durch längs**. Gefragt ist längs durch quer.' }
        ],
        hint: 'Schreib beide Zeiten mit $γ$ an und dividiere.'
      } },
    { title: 'Grenzfall v = c', c: 5, v: 5,
      q: 'Die Strömung ist so schnell wie die Boote: $v = c = 5$ m/s. Welches Boot ist zuerst wieder am Start?',
      why: {
        quer: 'Das Quer-Boot müsste so schräg halten, dass $c·\\sin α = v = c$, also $α = 90°$: Es zeigt genau gegen die Strömung und kommt keinen Meter quer voran ($c_{eff} = 0$).',
        laengs: 'Hin fliegt das Längs-Boot mit $2c$ davon, aber zurück hat es $c − v = 0$: Es steht still. In der Formel: Division durch 0.',
        tie: 'Gleichzeitig wäre nur bei $v = 0$. Hier schafft es keines.'
      },
      hint: 'Schau auf die Nenner: $\\sqrt{c^2 − v^2}$ und $c − v$. Was ergibt sich bei $v = c$?',
      after: 'Bei $v = c$: Längs zurück mit $c − v = 0$ → Division durch 0, es kommt **nie** zurück. Quer: $\\sqrt{c^2 − v^2} = 0$, auch das Quer-Boot kommt nicht hinüber. Für $v > c$ wird die Wurzel negativ: keine reelle Lösung.' }
  ];

  /* Ohne Spielangaben: die Situation, die jede Missionsfrage voraussetzt (für „Frag Claude“) */
  const SCENE = 'Boot-Analogie zum Michelson-Morley-Experiment: Ein Fluss strömt mit v. Zwei Boote fahren mit derselben Geschwindigkeit c relativ zum Wasser je d = 100 m hin und zurück und starten gleichzeitig: eines quer über den Fluss (es hält schräg gegen die Strömung, damit es genau gegenüber ankommt), eines längs zum Fluss (hin mit der Strömung, zurück gegen die Strömung).';
  (globalThis.W1Q = globalThis.W1Q || {}).boot = { D, physics, MISSIONS, SCENE }; // für die Tests

  registerMode('w1', 'boot', (root, ctx) => {
    let c = 5, v = 3;
    let mistakes = 0, mode = 'mission', solvedN = 0, finished = false;
    let race = null;           // aktives Rennen
    let lastResult = null;
    // Eine Frage pro Screen: je Mission die Vorhersage, Mission 3 hat dazu eine Zusatzfrage
    const STEPS = [];
    MISSIONS.forEach((M, k) => { STEPS.push({ k, kind: 'pick' }); if (M.follow) STEPS.push({ k, kind: 'follow' }); });
    const savedM = Store.data.parts['w1/boot'] || {};
    if (Number.isInteger(savedM.n)) solvedN = clamp(savedM.n, 0, STEPS.length);
    else if (Number.isInteger(savedM.m)) solvedN = clamp(savedM.m + (savedM.m >= 3 ? 1 : 0), 0, STEPS.length); // bis 1.2.2: Missionsnummer
    if (Number.isInteger(savedM.n) || Number.isInteger(savedM.m)) mistakes = savedM.mistakes || 0;

    const tabBar = tabs([{ label: 'Missionen', done: ctx.done() }, { label: 'Freies Spiel' }], i => { mode = i ? 'free' : 'mission'; setupMode(); });
    const st = qSteps({ label: 'Frage', total: STEPS.length, onShow: i => { if (!race && mode === 'mission') applyStep(i); if (ready) persist(); } });
    let ready = false; // erst nach dem Wiederherstellen speichern
    const missionBox = h('div', { class: 'sheet lined mission stack-s' },
      h('p', { class: 'muted', html: rich('Zwei Boote fahren mit $c$ relativ zum Wasser je $d = 100$ m hin und zurück: blau **quer** über den Fluss, rot **längs**. Beide starten gleichzeitig.') }),
      st.el);
    const freeBox = h('div', { class: 'sheet lined mission stack-s', hidden: true },
      h('h3', {}, 'Freies Spiel'), h('p', { html: rich('Stell $c$ und $v$ ein und starte das Rennen. Probier auch die Grenzfälle $v → c$ und $v > c$!') }));
    const stageWrap = h('div', { class: 'river-wrap' });
    const ctrl = h('div', { class: 'sheet stack-s' });
    const resultBox = h('div', { class: 'stack-s' });
    const valBox = h('div', { class: 'sheet stack-s' });
    // Laptop: Fluss mit Ergebnis links, rechts Reiter, Fragen und Regler. Die Werte-Tabelle steht darunter in Textbreite.
    const lab = w1Lab([stageWrap, resultBox], [tabBar, missionBox, freeBox, ctrl], [tabBar, missionBox, freeBox, stageWrap, resultBox, ctrl], { gap18: true });
    root.append(lab, valBox,
      why('**Warum ist das Quer-Boot schneller?** Das Längs-Boot fährt hin mit $c + v$, zurück mit $c − v$. Klingt ausgeglichen, ist es aber nicht: Gegen die Strömung ist es **länger** unterwegs, darum zählt die langsame Geschwindigkeit länger. Rechnerisch: $Δt_{längs} = \\frac{d}{c+v} + \\frac{d}{c−v} = \\frac{2dc}{c^2 − v^2} = \\frac{2d}{c}·γ^2$.<br>Das Quer-Boot muss zwar schräg gegen die Strömung halten (Pythagoras: $c^2 = v^2 + c_{eff}^2$), verliert dadurch aber weniger: $Δt_{quer} = \\frac{2d}{\\sqrt{c^2 − v^2}} = \\frac{2d}{c}·γ$. Weil $γ ≥ 1$, ist $γ ≤ γ^2$.'),
      why('**Grenzfälle:** Bei $v = c$ ist $c − v = 0$: Das Längs-Boot kommt nie zurück (Division durch 0). Auch $\\sqrt{c^2 − v^2} = 0$: Das Quer-Boot kommt nicht mehr hinüber. Bei $v > c$ wird $c^2 − v^2$ negativ, die Wurzel hat keine reelle Lösung. Übertragen aufs Licht hieße das: Der Ätherwind dürfte nie schneller als das Licht sein. Mit 30 km/s gegenüber 300 000 km/s war man davon aber weit entfernt.', 'Warum? (Grenzfälle)'));

    /* ---------- Regler ---------- */
    const sc = slider({ id: 'boot-c', label: 'Boot $c$ (relativ zum Wasser)', min: 1, max: 10, step: .5, value: c, show: x => fmt(x, 1) + ' m/s', oninput: x => { c = x; changed(); } });
    const sv = slider({ id: 'boot-v', label: 'Strömung $v$', min: 0, max: 12, step: .05, value: v, show: x => fmtFix(x, 2) + ' m/s', oninput: x => { v = x; changed(); } });
    const presets = h('div', { class: 'seg', role: 'group', 'aria-label': 'v als Vielfaches von c' });
    [[0, 'v = 0'], [.6, '0,6 c'], [.9, '0,9 c'], [.99, '0,99 c'], [1, 'v = c'], [1.2, '1,2 c']].forEach(([f, l]) => {
      const b = h('button', { class: 'chip', type: 'button' }, l);
      b.addEventListener('click', () => { v = Math.round(f * c * 100) / 100; sv.set(v); changed(); Sound.play('click'); });
      presets.append(b);
    });
    const startBtn = h('button', { class: 'btn primary', type: 'button' }, 'Rennen starten');
    const fastBtn = h('button', { class: 'btn small', type: 'button', disabled: true }, 'Vorspulen ×4');
    startBtn.addEventListener('click', () => { if (!pickOpen()) startRace(); });
    fastBtn.addEventListener('click', () => { if (race) { race.speed = race.speed === 1 ? 4 : 1; Sound.play('w1Fast', { pitch: race.speed === 1 ? .75 : 1 }); fastBtn.textContent = race.speed === 1 ? 'Vorspulen ×4' : 'Normal'; } });
    ctrl.append(h('h3', {}, 'Regler'), sc, sv, h('div', { class: 'stack-s' }, h('span', { class: 'muted' }, 'Schnell einstellen:'), presets), h('div', { class: 'row' }, startBtn, fastBtn));

    function lockSliders(lock) {
      [sc.input, sv.input].forEach(i => i.disabled = lock);
      $$('button', presets).forEach(b => b.disabled = lock);
    }
    /**
     * Missionen: Ist die Vorhersage der gezeigten Mission noch offen? Dann bleiben Laufzeiten, Ergebnis und
     * „Rennen starten“ gesperrt, sonst ließe sich die Antwort ablesen. Die richtige Vorhersage startet das Rennen selbst.
     */
    const pickOpen = () => mode === 'mission' && st.index >= solvedN && !!STEPS[st.index] && STEPS[st.index].kind === 'pick';
    function syncStart() {
      const wait = pickOpen();
      startBtn.disabled = !!race || wait;
      startBtn.textContent = wait ? 'Erst vorhersagen' : 'Rennen starten';
    }

    /* ---------- Werte-Tabelle ---------- */
    function renderValues() {
      const p = physics(c, v);
      const ok = v < c;
      const hide = pickOpen();
      const vals = { d: '100 m', c: fmt(c, 1) + ' m/s', v: fmtFix(v, 2) + ' m/s', 'v/c': fmt(p.b, 3), 'γ': ok ? fmt(p.gamma, 3) : 'nicht definiert' };
      if (!hide) Object.assign(vals, { 'Δt_quer': ok ? fmt(p.tq, 1) + ' s' : (v === c ? '∞' : 'nicht reell'), 'Δt_längs': ok ? fmt(p.tl, 1) + ' s' : (v === c ? '∞' : 'kommt nie zurück') });
      ctx.setHelp({ values: vals });
      const row = (k, val, note = '') => `<tr><td>${rich(k)}${note ? `<br><small class="muted">${note}</small>` : ''}</td><td class="v">${val}</td></tr>`;
      valBox.innerHTML = `<h3>Live-Werte <small class="muted">(d = 100 m)</small></h3>
        <div class="tbl-wrap"><table class="vals"><tbody>
        ${row('$v/c$', fmt(p.b, 3))}
        ${row('$γ = \\frac{1}{\\sqrt{1 − v^2/c^2}}$', ok ? fmt(p.gamma, 3) : (v === c ? '∞' : 'nicht reell'))}
        ${row('$γ^2$', ok ? fmt(p.g2, 3) : (v === c ? '∞' : 'negativ, ohne Sinn'))}
        ${row('quer: $c_{eff} = \\sqrt{c^2 − v^2}$', ok ? fmt(p.ceff, 2) + ' m/s' : (v === c ? '0 m/s' : 'nicht reell'))}
        ${row('längs: $c + v$ / $c − v$', `${fmt(c + v, 2)} / ${fmt(c - v, 2)} m/s`)}
        ${row('$Δt_{quer} = \\frac{2d}{c}·γ$', hide ? '?' : ok ? fmt(p.tq, 1) + ' s' : (v === c ? '∞' : 'nicht reell'))}
        ${row('$Δt_{längs} = \\frac{2d}{c}·γ^2$', hide ? '?' : ok ? fmt(p.tl, 1) + ' s' : (v === c ? '∞' : 'kommt nie zurück'))}
        ${row('$\\frac{Δt_{quer}}{Δt_{längs}} = \\sqrt{1 − v^2/c^2}$', hide ? '?' : ok ? fmt(p.ratio, 3) : '–')}
        </tbody></table></div>
        ${hide ? '<p class="muted">Die Laufzeiten erscheinen, sobald du vorhergesagt hast.</p>' : ''}
        ${!hide && v > c ? `<div class="fb bad"><div class="fb-h">v > c</div><div>${rich('$c^2 − v^2 < 0$: Unter der Wurzel steht eine negative Zahl. Das Quer-Boot kann nicht mehr gerade hinüber, das Längs-Boot wird flussabwärts abgetrieben.')}</div></div>` : ''}
        ${!hide && v === c ? `<div class="fb bad"><div class="fb-h">v = c</div><div>${rich('$c − v = 0$: Division durch 0. Das Längs-Boot kommt nie zurück, das Quer-Boot kommt nicht hinüber.')}</div></div>` : ''}`;
      syncStart();
    }

    /* ---------- Missionen: eine Frage pro Screen ---------- */
    function persist() {
      if (finished) return; // nach dem Abschluss: beim nächsten Mal geht es frisch los
      Store.data.parts['w1/boot'] = { n: solvedN, mistakes, at: Math.max(0, st.index) };
      Store.save();
    }
    /** Regler auf die Werte der Mission der gezeigten Frage stellen (auch beim Zurückblättern) */
    function applyStep(i) {
      const S = STEPS[clamp(i, 0, STEPS.length - 1)];
      const M = MISSIONS[S.k];
      c = M.c; v = M.v; sc.set(c); sv.set(v);
      lockSliders(true);
      changed(); // altes Rennergebnis gehört zur vorigen Mission
    }
    function pickCard(k, solvedBefore) {
      const M = MISSIONS[k];
      const right = physics(M.c, M.v).winner;
      const card = qcard({ q: M.q, label: `Mission ${k + 1}: ${M.title}`, ctx: { task: SCENE + ' ' + plain(M.q), options: PICKS.map(p => p.t) } });
      const opts = h('div', { class: 'pick-grid' });
      const fb = h('div', { class: 'stack-s' });
      card.add(opts, fb);
      const btns = PICKS.map(pk => {
        const b = h('button', { class: 'opt', type: 'button' }, h('span', { html: pk.t }));
        b.addEventListener('click', () => {
          if (race || b.classList.contains('wrong') || card.dataset.done) return;
          fb.innerHTML = '';
          if (pk.id === right) {
            card.dataset.done = '1';
            b.classList.add('right');
            btns.forEach(x => { x.disabled = true; });
            stamp(card, true);
            askTry(card, pk.t, true, { solved: true, feedback: M.after });
            solvedN++; persist();
            renderValues(); // Vorhersage steht: Laufzeiten jetzt zeigen
            fb.append(feedback(true, { title: 'Richtig vorhergesagt! Schau zu …' }));
            stageWrap.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
            startRace(() => {
              fb.innerHTML = '';
              fb.append(feedback(true, { title: 'Auswertung', body: M.after }));
              nextStep();
            });
          } else {
            mistakes++;
            b.classList.add('wrong'); b.disabled = true;
            stamp(card, false);
            askTry(card, pk.t, false, { feedback: plain(M.why[pk.id] || '') + ' Tipp: ' + plain(M.hint) });
            fb.append(feedback(false, { title: 'Nicht ganz – nochmal!', reason: M.why[pk.id] || '', hint: M.hint }));
            persist();
          }
        });
        opts.append(b);
        return b;
      });
      if (solvedBefore) {
        card.dataset.done = '1';
        btns.forEach((x, j) => { x.disabled = true; if (PICKS[j].id === right) x.classList.add('right'); });
        askCtx(card, { tries: [{ t: PICKS.find(p => p.id === right).t, ok: true }], solved: true, feedback: M.after }, false);
        fb.append(feedback(true, { title: 'Auswertung', body: M.after }));
      }
      return card;
    }
    function followCard(k, solvedBefore) {
      const F = MISSIONS[k].follow;
      const card = mcq({ q: F.q, label: `Mission ${k + 1}: Zusatzfrage`, opts: F.opts, hint: F.hint, task: F.task, done: solvedBefore,
        onDone: () => { solvedN++; persist(); nextStep(); } });
      // Fehlversuche sofort zählen und speichern (Neuladen vor dem Lösen löscht sie nicht)
      if (!solvedBefore) liveMiss(card, d => { mistakes += d; persist(); });
      return card;
    }
    const makeStep = j => (STEPS[j].kind === 'pick' ? pickCard(STEPS[j].k, j < solvedN) : followCard(STEPS[j].k, j < solvedN));
    /** Nach einer gelösten Frage: nächste Frage anhängen (Weiter leuchtet) oder Abschluss anbieten */
    function nextStep() {
      if (solvedN < STEPS.length) { st.add(makeStep(solvedN)); return; }
      if (finished) return;
      const last = st.cards[st.count - 1];
      const done = h('button', { class: 'btn primary', type: 'button' }, 'Missionen abschließen');
      done.addEventListener('click', () => {
        if (finished) return;
        finished = true;
        done.disabled = true;
        ctx.finish(starsFrom(mistakes, 1, 3), `Boot-Rennen geschafft! ${missText(mistakes, 'Alles auf Anhieb richtig.')} Im freien Spiel kannst du weiter experimentieren.`);
        tabBar.markDone(0);
        Progress.clearPart('w1', 'boot');
      });
      last.add(h('div', { class: 'row' }, done));
    }
    // Wiederherstellen: gelöste Fragen gelöst, dazu die offene; gezeigt wird die Frage, bei der du warst
    for (let j = 0; j <= Math.min(solvedN, STEPS.length - 1); j++) st.add(makeStep(j));
    st.show(Number.isInteger(savedM.at) ? clamp(savedM.at, 0, st.count - 1) : st.count - 1, false);
    if (solvedN >= STEPS.length) nextStep();
    ready = true;

    function setupMode() {
      stopRace();
      missionBox.hidden = mode !== 'mission';
      freeBox.hidden = mode === 'mission';
      if (mode === 'mission') applyStep(st.index);
      else {
        lockSliders(false);
        ctx.setHelp({ task: SCENE + ' Ich stelle c und v selbst ein und beobachte, welches Boot zuerst zurück ist, auch für v → c und v > c.', answer: '', feedback: '' });
      }
      resultBox.innerHTML = ''; lastResult = null;
      changed(true);
    }

    /* ---------- Canvas & Animation ---------- */
    const S = makeCanvas(stageWrap, .95, 460);
    let cols = {}, frame = 0;
    const readCols = () => { cols = { water: cssVar('--water'), water2: cssVar('--water-2'), grass: cssVar('--grass'), sand: cssVar('--sand'), text: cssVar('--text'), ink: cssVar('--ink'), red: cssVar('--red'), beam: cssVar('--beam'), paper: cssVar('--paper'), sheet: cssVar('--sheet') }; };
    readCols();
    const boatBlue = Sprites.canvas('boat');
    const boatRed = Sprites.canvas('boat', { b: '#d8343a', B: '#ff9a9a' });
    let flowOff = 0;
    /* Deko auf der Bühne (liest nur Positionen aus der Simulation): Kielwasser-Pixel, Zielsterne, Strichlinien beim Vorspulen */
    const wake = { q: [], l: [] }, pops = [];
    let fastOff = 0;

    function geo() {
      const W = S.w, H = S.h;
      const dpx = Math.min(W - 96, H - 56);
      const yTop = (H - dpx) / 2, yBot = yTop + dpx;
      return { W, H, dpx, yTop, yBot, xq: 36, yl: (yTop + yBot) / 2 + dpx * .14, xl0: W - dpx - 20 };
    }
    function startRace(onEnd) {
      stopRace();
      const p = physics(c, v);
      let k; // reale Sekunden pro simulierter Sekunde
      if (v < c) k = 3.6 / p.tq; else k = 1.6 / p.t1;
      // mission: zu welcher Mission das Rennen gehört (bestimmt, was das Ergebnis verraten darf)
      const mission = mode === 'mission' && STEPS[st.index] ? STEPS[st.index].k : null;
      race = { p, k, t: 0, speed: 1, onEnd, mission, tEnd: v < c ? Math.max(p.tq, p.tl) : p.t1 + 3 / k, rang: {} };
      Sound.play('w1Splash');
      Sound.play('w1Start');
      wake.q.length = 0; wake.l.length = 0; pops.length = 0;
      lastResult = null;
      resultBox.innerHTML = '';
      fastBtn.disabled = false; fastBtn.textContent = 'Vorspulen ×4';
      syncStart();
      lockSliders(true);
    }
    /**
     * Rennen abbrechen (Reiterwechsel, neues Rennen). Ein abgebrochenes Missionsrennen holt seinen Abschluss nach:
     * Auswertung und nächste Frage gehen sonst verloren, und die Mission hinge bis zum Neuladen.
     */
    function stopRace() {
      const r = race; race = null;
      fastBtn.disabled = true;
      syncStart();
      if (r && r.onEnd) r.onEnd();
    }
    function endRace() {
      const r = race; race = null;
      fastBtn.disabled = true;
      syncStart();
      lockSliders(mode === 'mission');
      lastResult = r.p;
      showResult(r.p, r.mission);
      if (r.onEnd) r.onEnd();
    }
    function showResult(p, mission = null) {
      resultBox.innerHTML = '';
      // Den Faktor γ nicht verraten, solange die Zusatzfrage dieser Mission (um welchen Faktor?) offen ist
      const followOpen = mission != null && STEPS.some((s, j) => s.k === mission && s.kind === 'follow' && j >= solvedN);
      let body;
      if (p.winner === 'none') body = v === c ? 'Bei $v = c$ kommt **keines** zurück: Längs steht auf dem Rückweg still, quer kommt nicht hinüber.' : 'Bei $v > c$ kommt **keines** zurück: Beide werden flussabwärts abgetrieben.';
      else if (p.winner === 'tie') body = `Gleichstand: beide ${fmt(p.tq, 1)} s.`;
      else body = `Quer: **${fmt(p.tq, 1)} s** · Längs: **${fmt(p.tl, 1)} s**. ` + (followOpen ? 'Quer gewinnt.' : `Quer gewinnt mit dem Faktor $γ = ${fmt(p.gamma, 3)}$.`);
      const note = h('div', { class: 'note result-note', html: `<span class="pixel ink">Ergebnis</span><br>${rich(body)}` });
      resultBox.append(note);
      // Zeiten zählen kurz hoch (Deko: der Endwert steht im Text exakt so, wie ihn die Simulation geliefert hat)
      if (p.winner === 'quer') { const bs = $$('b', note); [p.tq, p.tl].forEach((val, i) => { if (bs[i]) Fx.countUp(bs[i], 0, val, { ms: 600, fmt: x => fmt(x, 1) + ' s' }); }); }
    }
    function changed(silent) {
      renderValues();
      if (!silent) { resultBox.innerHTML = ''; lastResult = null; }
    }

    function draw(dt) {
      if (++frame % 30 === 0) readCols();
      const g = geo(), x = S.ctx;
      const scaleK = race ? race.k : 3.6 / (2 * D / c);
      const pxPerM = g.dpx / D;
      flowOff = (flowOff + v * pxPerM / scaleK * dt * (race ? race.speed : 1)) % 40; // wie race.t: Echtzeit → Simulationszeit über / k
      // Hintergrund: Ufer + Fluss
      x.fillStyle = cols.grass; x.fillRect(0, 0, g.W, g.H);
      x.fillStyle = cols.sand; x.fillRect(0, g.yTop - 10, g.W, 10); x.fillRect(0, g.yBot, g.W, 10);
      x.fillStyle = cols.water; x.fillRect(0, g.yTop, g.W, g.dpx);
      // Strömungsstriche
      x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 2;
      for (let row = 0; row < 9; row++) {
        const yy = g.yTop + 12 + row * (g.dpx - 24) / 8;
        for (let col = -1; col < g.W / 40 + 1; col++) {
          const xx = col * 40 + ((row % 2) * 20) + flowOff;
          x.beginPath(); x.moveTo(xx, yy); x.lineTo(xx + 14, yy); x.stroke();
        }
      }
      // Bahnen
      x.setLineDash([5, 6]); x.lineWidth = 2;
      x.strokeStyle = 'rgba(255,255,255,.9)';
      x.beginPath(); x.moveTo(g.xq, g.yBot); x.lineTo(g.xq, g.yTop); x.stroke();
      x.beginPath(); x.moveTo(g.xl0, g.yl); x.lineTo(g.xl0 + g.dpx, g.yl); x.stroke();
      x.setLineDash([]);
      // Stege / Bojen
      const flag = (fx, fy, col) => { x.fillStyle = '#5e3a1a'; x.fillRect(fx - 1, fy - 14, 3, 16); x.fillStyle = col; x.fillRect(fx + 2, fy - 14, 9, 6); };
      flag(g.xq + 10, g.yBot + 6, '#2a46c9'); flag(g.xq + 10, g.yTop - 2, '#2a46c9');
      flag(g.xl0 - 2, g.yl - 12, '#d8343a'); flag(g.xl0 + g.dpx + 4, g.yl - 12, '#d8343a');
      // Texte
      x.font = '600 13px "Pixelify Sans", monospace';
      x.fillStyle = '#ffffff';
      x.fillText('→ Strömung v = ' + fmt(v, 1) + ' m/s', g.xl0 + 6, g.yBot - 10);
      x.font = '14px "Patrick Hand", cursive';
      x.fillStyle = cols.text;
      x.fillText('d = 100 m', g.xq + 26, Math.max(14, g.yTop - 14));

      // Bootspositionen
      const p = race ? race.p : physics(c, v);
      let t = 0;
      if (race) {
        race.t += dt * race.speed / race.k;
        t = race.t;
        // Glocke bei der Ankunft, genau im Moment der Simulation: das langsamere Boot hört man später (quer links, längs rechts)
        for (const [id, tt, pan] of [['q', p.tq, -.45], ['l', p.tl, .45]]) {
          if (!race.rang[id] && Number.isFinite(tt) && v < c && t >= tt) { race.rang[id] = true; Sound.play('w1Arrive', { pan, pitch: id === 'q' ? 1 : 1.122 }); pops.push({ id, age: 0 }); }
        }
        // v ≥ c: In dem Moment, in dem das Längs-Boot am Ziel wenden müsste, kommt es nicht voran: Motor stottert (phys, Zeitpunkt t1 der Simulation)
        if (v >= c && !race.stuck && t >= p.t1) { race.stuck = true; Sound.play('w1Stuck', { pan: .45 }); }
      }
      const qs = quer(g, p, t), ls = laengs(g, p, t);
      // Kielwasser: ganzzahlige Pixel hinter den Booten, Positionen aus der Simulation, verblassen nach 0,5 s
      const px1 = (list, bx, by) => { list.forEach(w => w.a -= dt * 2); while (list.length && list[0].a <= 0) list.shift(); if (race && list.length < 30) list.push({ x: Math.round(bx), y: Math.round(by), a: 1 }); };
      px1(wake.q, qs.x, qs.y); px1(wake.l, ls.x, ls.y);
      if (Fx.level() !== 'aus') for (const list of [wake.q, wake.l]) for (const w of list) { x.globalAlpha = Math.max(0, w.a) * .6; x.fillStyle = '#ffffff'; x.fillRect(w.x - 1, w.y - 1, 3, 3); x.globalAlpha = 1; }
      drawBoat(boatBlue, qs.x, qs.y, qs.th);
      drawBoat(boatRed, ls.x, ls.y, ls.th);
      // Zielsterne über dem Boot, das gerade angekommen ist (Sieger größer)
      for (let i = pops.length - 1; i >= 0; i--) {
        const pp = pops[i]; pp.age += dt;
        if (pp.age > .9) { pops.splice(i, 1); continue; }
        const b = pp.id === 'q' ? qs : ls, big = pp.id === 'q' && p.winner === 'quer' ? 2 : 1, yy = Math.round(b.y - 22 - pp.age * 16), xx = Math.round(b.x);
        x.globalAlpha = Math.min(1, (.9 - pp.age) * 3); x.fillStyle = '#ffd43b';
        x.fillRect(xx - 1 * big, yy - 3 * big, 2 * big, 6 * big); x.fillRect(xx - 3 * big, yy - 1 * big, 6 * big, 2 * big);
        x.globalAlpha = 1;
      }
      // v ≥ c: roter Kringel über dem festsitzenden Längs-Boot (Deko)
      if (v >= c && ((race && race.stuck) || lastResult)) {
        x.strokeStyle = '#d8343a'; x.lineWidth = 2; x.beginPath();
        for (let a = 0; a < 12; a += .5) { const r = 1 + a * .9, cxx = Math.round(ls.x + Math.cos(a) * r), cyy = Math.round(ls.y - 30 + Math.sin(a) * r); a ? x.lineTo(cxx, cyy) : x.moveTo(cxx, cyy); }
        x.stroke();
      }
      // Vorspulen ×4: Strichlinien am Bildrand (Deko, eigener Versatz)
      if (race && race.speed === 4 && Fx.level() === 'voll') {
        fastOff = (fastOff + dt * 700) % g.W;
        x.fillStyle = 'rgba(255,255,255,.55)';
        for (let i = 0; i < 6; i++) x.fillRect(Math.round(g.W - ((fastOff + i * 83) % g.W)), Math.round(g.yTop + 14 + i * (g.dpx - 28) / 5), 20, 2);
      }
      // Vektor-Skizze für das Quer-Boot
      vectorSketch(g, p);
      // Uhr
      x.font = '600 14px "Pixelify Sans", monospace';
      x.fillStyle = cols.text;
      const clock = race ? 't = ' + fmt(t, 1) + ' s' : (lastResult ? 'fertig' : 'bereit');
      x.fillText(clock, g.W - 96, g.H - 8);
      // Legende oben rechts (unten links lag sie unter dem Boot am Start)
      const ly = Math.max(14, g.yTop - 14);
      x.textAlign = 'right';
      x.fillStyle = '#d8343a'; x.fillText('längs', g.W - 8, ly);
      x.fillStyle = '#2a46c9'; x.fillText('quer', g.W - 8 - x.measureText('längs ').width, ly);
      x.textAlign = 'left';
      if (race && t >= race.tEnd) endRace();
    }
    function drawBoat(cv, bx, by, th) {
      const s = S.w > 520 ? 3 : 2, x = S.ctx;
      x.save(); x.translate(bx, by); x.rotate(th);
      x.drawImage(cv, -cv.width * s / 2, -cv.height * s / 2, cv.width * s, cv.height * s);
      x.restore();
    }
    function quer(g, p, t) {
      if (p.v < p.c) {
        const half = p.tq / 2, a = Math.asin(p.v / p.c);
        if (t <= half) return { x: g.xq, y: g.yBot - (t / half) * g.dpx, th: -a };
        const tt = Math.min(t - half, half);
        return { x: g.xq, y: g.yTop + (tt / half) * g.dpx, th: Math.PI + a };
      }
      // v ≥ c: zeigt voll gegen die Strömung, treibt ab
      const drift = (p.v - p.c) * (g.dpx / D) * t;
      return { x: Math.min(g.W - 14, g.xq + drift), y: g.yBot - 10, th: -Math.PI / 2 };
    }
    function laengs(g, p, t) {
      const pxm = g.dpx / D;
      if (t <= p.t1) return { x: g.xl0 + (t / p.t1) * g.dpx, y: g.yl, th: Math.PI / 2 };
      if (p.v < p.c) {
        const tt = Math.min(t - p.t1, p.t2);
        return { x: g.xl0 + g.dpx - (tt / p.t2) * g.dpx, y: g.yl, th: -Math.PI / 2 };
      }
      const back = (p.c - p.v) * pxm * (t - p.t1); // ≤ 0: steht oder treibt ab
      return { x: Math.min(g.W - 10, g.xl0 + g.dpx - back), y: g.yl, th: -Math.PI / 2 };
    }
    function vectorSketch(g, p) {
      if (!(p.v < p.c) || p.v === 0) return;
      const x = S.ctx, L = Math.min(60, g.dpx * .3);
      const ox = g.W - 66, oy = g.yTop + L + 30;
      const ceff = Math.sqrt(1 - p.b * p.b) * L, vv = p.b * L;
      const ax = ox - vv, ay = oy - ceff; // Spitze von c (relativ zum Wasser)
      x.fillStyle = 'rgba(255,255,255,.82)';
      x.fillRect(ox - vv - 30, oy - L - 18, vv + 92, L + 30);
      const arrow = (x1, y1, x2, y2, col, lab, lx, ly) => {
        x.strokeStyle = col; x.fillStyle = col; x.lineWidth = 2.4;
        x.beginPath(); x.moveTo(x1, y1); x.lineTo(x2, y2); x.stroke();
        const an = Math.atan2(y2 - y1, x2 - x1);
        x.beginPath(); x.moveTo(x2, y2); x.lineTo(x2 - 7 * Math.cos(an - .45), y2 - 7 * Math.sin(an - .45)); x.lineTo(x2 - 7 * Math.cos(an + .45), y2 - 7 * Math.sin(an + .45)); x.closePath(); x.fill();
        x.font = 'italic 15px "STIX Two Text", serif'; x.fillText(lab[0], lx, ly);
        if (lab.length > 1) { x.font = '11px "STIX Two Text", serif'; x.fillText(lab.slice(2), lx + 7, ly + 4); }
      };
      arrow(ox, oy, ax, ay, '#2a46c9', 'c', (ox + ax) / 2 - 14, (oy + ay) / 2);
      arrow(ax, ay, ox, ay, '#d8343a', 'v', (ax + ox) / 2 - 3, ay - 5);
      arrow(ox, oy, ox, ay, '#1d7a4a', 'c_eff', ox + 5, (oy + ay) / 2 + 6);
    }

    const stopLoop = loop(dt => draw(dt));
    setupMode();
    return () => { stopLoop(); S.dispose(); };
  });

  /*
   * Wiederholung (Welt 10): nur die Zusatzfrage (Multiple Choice, eigenständig, dasselbe Objekt wie im Modus).
   * Die Vorhersagen der Missionen sind keine Multiple-Choice-Karten und setzen die zwei Boote auf der Bühne voraus.
   */
  if (typeof registerReview === 'function') registerReview('w1', { mcq: MISSIONS.filter(M => M.follow).map(M => M.follow) });
})();
