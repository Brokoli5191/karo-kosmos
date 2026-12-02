'use strict';
/* =====================================================================
   Welt 2 · Modus 4: Herleitungs-Puzzle
   (a) Zeitdilatation in den 7 Schritten der Mitschrift
   (b) Längenkontraktion über Zug und Bahnsteig
   (c) Bonus: Lorentz-FitzGerald
   Plus Lückentext.
   ===================================================================== */
(() => {
  const ORDERS = [
    { key: 'td', label: 'Zeitdilatation', title: 'Zeitdilatation: $Δt\'\' = Δt\'·γ$',
      free: [[0, 1]], // RS1 und RS2 aufschreiben: Reihenfolge egal
      steps: [
        { t: 'In RS1 ruht die Lichtuhr. Ein Tick dauert $Δt\' = \\frac{d}{c}$, also $d = c·Δt\'$. Beide Ticks passieren an derselben Stelle: Das ist die **Eigenzeit**.', need: '' },
        { t: 'In RS2 bewegt sich die Uhr. In der Zeit $Δt\'\'$ legt RS1 die Strecke $s = v·Δt\'\'$ zurück, das Photon die schräge Strecke $e = c·Δt\'\'$.', need: 'Erst die beiden Strecken im bewegten System aufschreiben: $s$ für die Uhr, $e$ für das Photon.' },
        { t: 'Pythagoras im rechtwinkligen Dreieck: $s^2 + d^2 = e^2$ ⇒ $d^2 = e^2 − s^2$. Dabei ist $d$ in beiden Systemen gleich, weil der Spiegelabstand **quer** zur Bewegung liegt.', need: 'Pythagoras brauchst du erst, wenn $s$, $d$ und $e$ als Seiten des Dreiecks feststehen.' },
        { t: 'Einsetzen: $(c·Δt\')^2 = (c·Δt\'\')^2 − (v·Δt\'\')^2$.', need: 'Setz erst jetzt $d = c·Δt\'$, $e = c·Δt\'\'$ und $s = v·Δt\'\'$ in $d^2 = e^2 − s^2$ ein.' },
        { t: 'Rechts $Δt\'\'^2$ herausheben: $c^2·Δt\'^2 = Δt\'\'^2·(c^2 − v^2)$. Dann **| : c²**.', need: 'Das Herausheben und Division durch $c^2$ gehen erst, wenn die eingesetzte Gleichung dasteht.' },
        { t: 'Nach dem Teilen: $Δt\'^2 = Δt\'\'^2·(1 − v^2/c^2)$. Jetzt **| √** (positive Wurzel).', need: 'Die Wurzel ziehst du erst, wenn $Δt\'^2$ allein steht.' },
        { t: '$Δt\' = Δt\'\'·\\sqrt{1 − v^2/c^2}$ ⇒ $Δt\'\' = Δt\'·\\frac{1}{\\sqrt{1 − v^2/c^2}} = Δt\'·γ$. Die bewegte Uhr tickt langsamer.', need: 'Das Endergebnis folgt erst nach dem Wurzelziehen und Umstellen.' }
      ] },
    { key: 'lc', label: 'Längenkontraktion', title: 'Längenkontraktion: $L = \\frac{L_0}{γ}$',
      steps: [
        { t: 'Ein Zug mit **Eigenlänge** $L_0$ fährt mit $v$ an der Beobachterin B am Bahnsteig vorbei.', need: '' },
        { t: 'Im Zugsystem saust B mit $v$ am Zug entlang und braucht $Δt = \\frac{L_0}{v}$. Diese Zeit messen **zwei Uhren** im Zug (vorne und hinten) – also keine Eigenzeit.', need: 'Erst die Zeit im Zugsystem aufschreiben. Wichtig: B wird von zwei verschiedenen Uhren beobachtet.' },
        { t: 'B erlebt Zuganfang und Zugende am **selben Ort**. Ihre Uhr misst darum die Eigenzeit: $Δt_0 = \\frac{Δt}{γ}$.', need: 'Jetzt kommt die Zeitdilatation ins Spiel: Die bewegte B-Uhr misst die Eigenzeit.' },
        { t: 'Für B ist der Zug $L = v·Δt_0 = v·\\frac{L_0/v}{γ} = \\frac{L_0}{γ}$ lang.', need: 'Setz $Δt_0$ in $L = v·Δt_0$ ein – dann steht die Längenkontraktion da.' }
      ] },
    { key: 'lf', label: 'Bonus: Lorentz-FitzGerald', title: 'Bonus: Lorentz-FitzGerald im Äther-Bild',
      steps: [
        { t: 'Lorentz und FitzGerald nehmen **ad hoc** an: Der Arm in Bewegungsrichtung ist auf $\\frac{d}{γ}$ verkürzt.', need: '' },
        { t: 'Laufzeit längs: $Δt_{längs} = \\frac{d/γ}{c + v} + \\frac{d/γ}{c − v}$.', need: 'Erst die verkürzte Länge einsetzen, dann hin und zurück rechnen.' },
        { t: '$= \\frac{2d}{c}·\\frac{1}{γ}·γ^2$, denn $\\frac{c}{c^2 − v^2} = \\frac{γ^2}{c}$.', need: 'Gemeinsamen Nenner bilden und $c^2 − v^2 = c^2(1 − v^2/c^2)$ erkennen.' },
        { t: '$= \\frac{2d}{c}·γ = Δt_{quer}$. Das Nullresultat wäre erklärt – aber die Verkürzung bleibt eine **ad-hoc-Annahme**.', need: 'Ein $γ$ kürzt sich weg – dann mit $Δt_{quer}$ vergleichen.' }
      ] }
  ];

  const GAPS = {
    text: 'In der ruhenden Lichtuhr ist $Δt\' =$ [0], also $d =$ [1]. Im bewegten System legt die Uhr in $Δt\'\'$ die Strecke $s =$ [2] zurück, das Photon die Strecke $e =$ [3]. Aus Pythagoras folgt $d^2 = e^2 − s^2$. Nach dem Einsetzen und Teilen durch $c^2$ bleibt $Δt\'^2 = Δt\'\'^2·$ [4]. Nach dem Wurzelziehen ist $Δt\'\' = Δt\'·$ [5]. Die Eigenzeit ist die Zeit der Uhr in ihrem [6] und immer die [7] gemessene Zeit. Für eine bewegte Länge gilt $L =$ [8].',
    gaps: [
      { opts: ['$d/c$', '$c/d$', '$2d/c$'], ok: 0, why: 'Ein Tick = einmal $d$ mit Geschwindigkeit $c$: $Δt\' = d/c$.' },
      { opts: ['$c·Δt\'$', '$c/Δt\'$', '$Δt\'/c$'], ok: 0, why: 'Umstellen von $Δt\' = d/c$: $d = c·Δt\'$.' },
      { opts: ['$v·Δt\'\'$', '$c·Δt\'\'$', '$v/Δt\'\'$'], ok: 0, why: 'Die Uhr bewegt sich mit $v$, also $s = v·Δt\'\'$.' },
      { opts: ['$c·Δt\'\'$', '$v·Δt\'\'$', '$c/v$'], ok: 0, why: 'Das Photon läuft mit $c$, also $e = c·Δt\'\'$.' },
      { opts: ['$(1 − v^2/c^2)$', '$(1 − v/c)$', '$(c^2 − v^2)$'], ok: 0, why: 'Nach dem Teilen durch $c^2$ bleibt $1 − v^2/c^2$ in der Klammer.' },
      { opts: ['$γ$', '$1/γ$', '$γ^2$'], ok: 0, why: '$\\frac{1}{\\sqrt{1 − v^2/c^2}} = γ$, also $Δt\'\' = Δt\'·γ$.' },
      { opts: ['eigenen Ruhesystem', 'bewegten System', 'Laborsystem'], ok: 0, why: 'Eigenzeit misst die Uhr in ihrem eigenen Ruhesystem – beide Ticks am selben Ort.' },
      { opts: ['kleinste', 'größte', 'gleiche'], ok: 0, why: 'Die Eigenzeit ist immer die kleinste gemessene Zeit. Für wen sich die Uhr bewegt, der misst länger.' },
      { opts: ['$L_0/γ$', '$L_0·γ$', '$L_0·γ^2$'], ok: 0, why: 'Bewegte Längen sind verkürzt: $L = L_0/γ$.' }
    ]
  };

  registerMode('w2', 'derive', (root, ctx) => {
    const st = Store.data.parts['w2/derive'] || {};
    let mistakes = st.mistakes || 0;
    const save = () => { Store.data.parts['w2/derive'] = Object.assign({}, Store.data.parts['w2/derive'], { mistakes }); Store.save(); };
    const isDone = k => !!(Store.data.parts['w2/derive'] || {})[k];
    const keys = ['td', 'lc', 'lf', 'gaps'];

    function markDone(k, i) {
      Store.data.parts['w2/derive'] = Object.assign({}, Store.data.parts['w2/derive'], { [k]: true, mistakes });
      Store.save();
      tabBar.markDone(i);
      if (keys.every(isDone) && !ctx.done()) {
        ctx.finish(starsFrom(mistakes, 1, 4), 'Herleitungen sitzen! Zeitdilatation und Längenkontraktion sind jetzt im Formelheft.');
        Progress.clearPart('w2', 'derive');
      }
    }
    const tabBar = tabs([...ORDERS.map(o => ({ label: o.label, done: isDone(o.key) })), { label: 'Lückentext', done: isDone('gaps') }], i => show(i));
    const body = h('div', { class: 'stack' });
    root.append(tabBar, body);
    if (ctx.done()) tabBar.markDone(0);

    function show(i) {
      body.innerHTML = '';
      if (i < ORDERS.length) orderPuzzle(ORDERS[i], i); else gapText(i);
    }

    function orderPuzzle(O, tabIdx) {
      ctx.setHelp({ task: 'Herleitungs-Puzzle: Rechenschritte für ' + plain(O.title) + ' in die richtige Reihenfolge bringen.', answer: '', feedback: '' });
      const list = h('ol', { class: 'sort-list', 'aria-label': 'Rechenschritte' });
      const order = shuffle(O.steps.map((s, i) => i));
      if (orderBad(order, O.free) === -1) order.reverse();
      order.forEach(si => list.append(h('li', { class: 'sort-item', 'data-i': si },
        h('span', { class: 'grip', 'aria-label': 'Ziehen zum Verschieben', title: 'ziehen' }, '⋮⋮'),
        h('span', { class: 'num' }), h('div', { class: 'body', html: rich(O.steps[si].t) }))));
      const fb = h('div');
      const check = h('button', { class: 'btn primary' }, 'Reihenfolge prüfen');
      const card = h('div', { class: 'sheet lined stack', style: { position: 'relative' } },
        h('h2', { class: 'ink', html: rich(O.title) }),
        h('p', { class: 'muted' }, 'Bring die Schritte in die richtige Reihenfolge: am Griff ⋮⋮ ziehen, oder einen Schritt antippen und dann die Stelle, an die er soll.'),
        list, h('div', { class: 'row' }, check), fb);
      body.append(card, why(O.key === 'lf'
        ? '**Bonus:** Diese Rechnung erklärt das Nullresultat im Äther-Bild – aber nur, weil Lorentz und FitzGerald die Verkürzung extra annehmen. Einstein braucht diese Annahme nicht: Bei ihm folgt $L = L_0/γ$ aus den Postulaten.'
        : '**Tipp zum Vorgehen:** Jeder Schritt darf nur verwenden, was vorher schon dasteht. Frag dich bei jedem Schritt: Woraus folgt er?'),
        h('p', { class: 'muted', html: rich('Kontrollfrage: **Relativ zu wem bewegt sich die Uhr? Der misst die längere Zeit.**') }));
      sortable(list, { onChange: () => { $$('.sort-item', list).forEach(x => x.classList.remove('ok', 'bad')); } });
      if (isDone(O.key)) {
        const items = $$('.sort-item', list).sort((a, b) => a.dataset.i - b.dataset.i);
        items.forEach(it => { list.append(it); it.classList.add('ok'); });
        list.classList.add('locked');
        $$('.num', list).forEach((n, k) => n.textContent = (k + 1) + '.');
        check.disabled = true;
        fb.append(feedback(true, { title: 'Schon gelöst.', body: 'So sieht die fertige Herleitung aus.' }));
        return;
      }
      check.addEventListener('click', () => {
        const items = $$('.sort-item', list);
        const cur = items.map(it => +it.dataset.i);
        items.forEach(x => x.classList.remove('ok', 'bad'));
        fb.innerHTML = '';
        const bad = orderBad(cur, O.free);
        if (bad === -1) {
          items.forEach(x => x.classList.add('ok'));
          list.classList.add('locked');
          check.disabled = true;
          stamp(card, true); Sound.play('ok');
          fb.append(feedback(true, { title: 'Richtig hergeleitet!', body: O.key === 'td' ? 'Vom ruhenden System über Pythagoras bis $Δt\'\' = Δt\'·γ$ – jeder Schritt folgt aus dem vorherigen.' : O.key === 'lc' ? 'In dieser Herleitung folgt die Verkürzung aus der Zeitdilatation. Grundsätzlich sind beide gleichwertige Folgen der Postulate.' : 'Im Äther-Bild würde die Kontraktion das Nullresultat erklären. Sie bleibt aber ad hoc.' }));
          const nextI = tabIdx + 1;
          fb.append(h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => { tabBar.select(nextI); show(nextI); } }, nextI < ORDERS.length ? 'Weiter: ' + ORDERS[nextI].label : 'Weiter: Lückentext')));
          markDone(O.key, tabIdx);
          return;
        }
        mistakes++; save();
        for (let i = 0; i < bad; i++) items[i].classList.add('ok');
        items[bad].classList.add('bad');
        const wrongStep = O.steps[cur[bad]];
        ctx.setHelp({ answer: 'Meine Reihenfolge: ' + cur.map((si, k) => `${k + 1}. ${plain(O.steps[si].t)}`).join(' | '), feedback: `Falsch: Schritt ${bad + 1} passt hier noch nicht. ${plain(wrongStep.need)}` });
        fb.append(feedback(false, {
          title: bad === 0 ? 'Der Anfang stimmt noch nicht.' : `Bis Schritt ${bad} passt alles. Schritt ${bad + 1} noch nicht.`,
          body: "Der rot markierte Schritt kann hier noch nicht kommen.", reason: wrongStep.need,
          hint: bad === 0 ? 'Womit fängt alles an? Mit der Idee bzw. der Ausgangsgleichung, nicht mit einem Rechenschritt.' : 'Welcher Schritt braucht **nur** das, was in den blauen Schritten schon dasteht?'
        }));
        stamp(card, false); Sound.play('no');
        fb.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
      });
    }

    function gapText(tabIdx) {
      const chosen = GAPS.gaps.map(() => -1);
      ctx.setHelp({ task: 'Lückentext zur Lichtuhr und Längenkontraktion: ' + plain(GAPS.text.replace(/\[(\d)\]/g, (_, d) => `[Lücke ${+d + 1}]`)), answer: '', feedback: '' });
      const optOrder = GAPS.gaps.map(g => shuffle(g.opts.map((_, i) => i)));
      let active = 0;
      const para = h('p', { class: 'gap-text' });
      const bank = h('div', { class: 'bank' });
      const fb = h('div', { class: 'stack-s' });
      const check = h('button', { class: 'btn primary' }, 'Lückentext prüfen');
      const card = h('div', { class: 'sheet lined stack', style: { position: 'relative' } },
        h('h2', { class: 'ink' }, 'Lückentext'),
        h('p', { class: 'muted' }, 'Tipp eine Lücke an und wähl unten im Wortkasten. Danach prüfen.'),
        para, bank, h('div', { class: 'row' }, check), fb);
      body.append(card, h('p', { class: 'muted', html: rich('Kontrollfrage: **Relativ zu wem bewegt sich die Uhr? Der misst die längere Zeit.**') }));
      const parts = GAPS.text.split(/\[(\d)\]/);
      const gapBtns = [];
      parts.forEach((p, k) => {
        if (k % 2 === 0) { if (p) para.append(h('span', { html: rich(p) })); return; }
        const gi = +p;
        const b = h('button', { class: 'gap', type: 'button', 'aria-label': `Lücke ${gi + 1}` }, '…');
        b.addEventListener('click', () => { active = gi; render(); Sound.play('click'); });
        gapBtns[gi] = b;
        para.append(b);
      });
      if (isDone('gaps')) {
        GAPS.gaps.forEach((g, i) => { chosen[i] = g.ok; });
        render(); check.disabled = true; bank.innerHTML = '';
        $$('.gap', para).forEach(b => { b.disabled = true; b.classList.add('ok'); });
        fb.append(feedback(true, { title: 'Schon gelöst.' }));
        return;
      }
      function render() {
        gapBtns.forEach((b, i) => {
          b.innerHTML = chosen[i] < 0 ? '…' : rich(GAPS.gaps[i].opts[chosen[i]]);
          b.classList.toggle('active', i === active);
        });
        bank.innerHTML = '';
        bank.append(h('span', { class: 'pixel muted' }, `Lücke ${active + 1}:`));
        optOrder[active].forEach(oi => {
          const o = h('button', { class: 'chip', type: 'button', html: rich(GAPS.gaps[active].opts[oi]), 'aria-pressed': String(chosen[active] === oi) });
          o.addEventListener('click', () => {
            chosen[active] = oi;
            gapBtns[active].classList.remove('bad', 'ok');
            const nxt = chosen.findIndex((c, i) => c < 0 && i > active);
            const any = chosen.findIndex(c => c < 0);
            if (nxt >= 0) active = nxt; else if (any >= 0) active = any;
            render(); Sound.play('click');
          });
          bank.append(o);
        });
      }
      check.addEventListener('click', () => {
        fb.innerHTML = '';
        if (chosen.some(c => c < 0)) { fb.append(feedback(false, { title: 'Da fehlt noch was.', body: 'Füll zuerst alle Lücken aus.' })); return; }
        const wrong = [];
        GAPS.gaps.forEach((g, i) => {
          gapBtns[i].classList.remove('ok', 'bad');
          if (chosen[i] === g.ok) gapBtns[i].classList.add('ok'); else { gapBtns[i].classList.add('bad'); wrong.push(i); }
        });
        if (!wrong.length) {
          $$('.gap', para).forEach(b => b.disabled = true);
          bank.innerHTML = '';
          check.disabled = true;
          stamp(card, true); Sound.play('ok');
          fb.append(feedback(true, { title: 'Alles richtig!', body: 'Damit hast du die ganze Herleitung in Worten und Formeln beisammen.' }));
          markDone('gaps', tabIdx);
          return;
        }
        mistakes += wrong.length; save();
        ctx.setHelp({ answer: GAPS.gaps.map((g, k) => `Lücke ${k + 1}: ${plain(g.opts[chosen[k]])}`).join(', '), feedback: 'Falsch: ' + wrong.map(k => `Lücke ${k + 1}: ${plain(GAPS.gaps[k].why)}`).join(' ') });
        stamp(card, false); Sound.play('no');
        fb.append(feedback(false, {
          title: `${wrong.length} Lücke${wrong.length === 1 ? '' : 'n'} noch falsch (rot).`,
          reason: wrong.map(i => `**Lücke ${i + 1}:** ${GAPS.gaps[i].why}`).join('<br>'),
          hint: 'Ändere nur die roten Lücken und prüf nochmal.'
        }));
        active = wrong[0]; render();
      });
      render();
    }

    show(0);
  });
})();
