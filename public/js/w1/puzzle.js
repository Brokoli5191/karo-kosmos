'use strict';
/* =====================================================================
   Welt 1 · Modus 4: Herleitungs-Puzzle
   Rechenschritte ordnen (Griff ziehen oder antippen + Ziel antippen),
   danach Lückentext mit Formel-Wortkasten.
   ===================================================================== */
(() => {
  const ORDERS = [
    { key: 'quer', label: 'Quer', title: 'Laufzeit quer: $Δt_{quer}$',
      steps: [
        { t: 'Das Boot hält schräg gegen die Strömung. $c$ (relativ zum Wasser) ist die **Hypotenuse**, $v$ und $c_{eff}$ sind die Katheten.', need: '' },
        { t: '$c^2 = v^2 + c_{eff}^2$ (Pythagoras)', need: 'Pythagoras brauchst du erst, wenn das rechtwinklige Dreieck aus $c$, $v$ und $c_{eff}$ feststeht.' },
        { t: '$c_{eff} = \\sqrt{c^2 − v^2}$', need: 'Nach $c_{eff}$ auflösen kannst du erst, wenn die Gleichung $c^2 = v^2 + c_{eff}^2$ dasteht.' },
        { t: '$Δt_{quer} = \\frac{2d}{\\sqrt{c^2 − v^2}}$ (hin und zurück je $d$)', need: 'Die Zeit $Δt = \\frac{\\text{Weg}}{\\text{Geschwindigkeit}}$ kannst du erst hinschreiben, wenn du $c_{eff}$ kennst.' },
        { t: '$Δt_{quer} = \\frac{2d}{c·\\sqrt{1 − v^2/c^2}}$ ($c$ aus der Wurzel herausheben)', need: 'Herausheben geht erst, wenn $\\sqrt{c^2 − v^2}$ im Nenner der Zeit steht.' },
        { t: '$Δt_{quer} = \\frac{2d}{c}·γ$ mit $γ = \\frac{1}{\\sqrt{1 − v^2/c^2}}$', need: '$γ$ erkennst du erst, wenn $\\sqrt{1 − v^2/c^2}$ allein im Nenner steht.' }
      ] },
    { key: 'laengs', label: 'Längs', title: 'Laufzeit längs: $Δt_{längs}$',
      steps: [
        { t: 'Hinweg mit der Strömung: $c + v$. Rückweg gegen die Strömung: $c − v$.', need: '' },
        { t: '$Δt_{längs} = \\frac{d}{c + v} + \\frac{d}{c − v}$', need: 'Die Zeiten kannst du erst aufschreiben, wenn du die beiden Geschwindigkeiten kennst.' },
        { t: '$= \\frac{d(c − v) + d(c + v)}{(c + v)(c − v)}$ (gemeinsamer Nenner)', need: 'Einen gemeinsamen Nenner bildest du aus den **zwei Brüchen**, die müssen zuerst dastehen.' },
        { t: '$= \\frac{2dc}{c^2 − v^2}$', need: 'Das entsteht erst durch Ausmultiplizieren nach dem gemeinsamen Nenner: $d(c − v) + d(c + v) = 2dc$ und $(c + v)(c − v) = c^2 − v^2$.' },
        { t: '$= \\frac{2dc}{c^2·(1 − v^2/c^2)} = \\frac{2d}{c}·\\frac{1}{1 − v^2/c^2}$ ($c^2$ herausheben)', need: '$c^2$ herausheben geht erst, wenn $c^2 − v^2$ im Nenner steht.' },
        { t: '$Δt_{längs} = \\frac{2d}{c}·γ^2$', need: '$\\frac{1}{1 − v^2/c^2} = γ^2$ siehst du erst nach dem Herausheben.' }
      ] },
    { key: 'ratio', label: 'Verhältnis', title: 'Verhältnis $Δt_{quer} : Δt_{längs}$',
      steps: [
        { t: '$\\frac{Δt_{quer}}{Δt_{längs}} = \\frac{(2d/c)·γ}{(2d/c)·γ^2}$', need: '' },
        { t: '$= \\frac{1}{γ}$ ($2d/c$ und ein $γ$ kürzen sich)', need: 'Kürzen kannst du erst, wenn beide Zeiten als Bruch übereinander stehen.' },
        { t: '$= \\sqrt{1 − v^2/c^2}$', need: 'Zuerst brauchst du $1/γ$. Dann setzt du $γ = 1/\\sqrt{1 − v^2/c^2}$ ein.' },
        { t: '$< 1$, weil $v^2/c^2 > 0$ ist. Also ist **quer schneller** zurück.', need: '„Kleiner als 1“ folgt erst aus der fertigen Wurzel.' }
      ] }
  ];

  const GAPS = {
    text: 'Für das Quer-Boot gilt nach Pythagoras $c^2 = v^2 +$ [0]. Also ist $c_{eff} =$ [1]. Das Längs-Boot fährt hin mit [2] und zurück mit [3]. Das Verhältnis $Δt_{quer}/Δt_{längs}$ ist [4], also für $0 < v < c$ immer [5] als 1. Der Rückweg gegen die Strömung kostet mehr Zeit, als der Hinweg gegenüber stillem Wasser [6]. Bei $v = c$ kommt das Längs-Boot [7] zurück, denn $c − v = 0$.',
    gaps: [
      { opts: ['$c_{eff}^2$', '$c^2$', '$2cv$'], ok: 0, why: '$c$ (relativ zum Wasser) ist die Hypotenuse. Die Katheten sind $v$ und $c_{eff}$, also $c^2 = v^2 + c_{eff}^2$.' },
      { opts: ['$\\sqrt{c^2 + v^2}$', '$\\sqrt{c^2 − v^2}$', '$c − v$'], ok: 1, why: 'Auflösen: $c_{eff}^2 = c^2 − v^2$. Mit Plus wäre das Boot schneller als ganz ohne Strömung, das kann nicht sein.' },
      { opts: ['$c − v$', '$c$', '$c + v$'], ok: 2, why: 'Hin geht es **mit** der Strömung: Die Geschwindigkeiten addieren sich.' },
      { opts: ['$c + v$', '$c − v$', '$c$'], ok: 1, why: 'Zurück geht es **gegen** die Strömung: $c − v$.' },
      { opts: ['$γ$', '$γ^2$', '$\\sqrt{1 − v^2/c^2}$'], ok: 2, why: 'Quer durch längs: $\\frac{γ}{γ^2} = \\frac{1}{γ} = \\sqrt{1 − v^2/c^2}$.' },
      { opts: ['größer', 'kleiner', 'gleich'], ok: 1, why: 'Unter der Wurzel steht $1 − v^2/c^2 < 1$, also ist auch die Wurzel kleiner als 1.' },
      { opts: ['spart', 'kostet', 'verliert'], ok: 0, why: 'Gegenüber stillem Wasser geht der Hinweg mit der Strömung schneller, er **spart** Zeit. Der Rückweg kostet aber mehr, als gespart wurde.' },
      { opts: ['sofort', 'nie', 'gleichzeitig'], ok: 1, why: 'Mit $c − v = 0$ steht das Boot auf dem Rückweg still: Division durch 0, es kommt **nie** zurück.' }
    ]
  };

  registerMode('w1', 'puzzle', (root, ctx) => {
    const st = Store.data.parts['w1/puzzle'] || {};
    let mistakes = st.mistakes || 0;
    const save = () => { Store.data.parts['w1/puzzle'] = Object.assign({}, Store.data.parts['w1/puzzle'], { mistakes }); Store.save(); };
    const isDone = k => !!(Store.data.parts['w1/puzzle'] || {})[k];
    function markDone(k, i) {
      Store.data.parts['w1/puzzle'] = Object.assign({}, Store.data.parts['w1/puzzle'], { [k]: true, mistakes });
      Store.save();
      tabBar.markDone(i);
      if (['quer', 'laengs', 'ratio', 'gaps'].every(isDone) && !ctx.done()) {
        ctx.finish(starsFrom(mistakes, 1, 4), 'Herleitungen sitzen! Die drei Laufzeit-Formeln sind jetzt im Formelheft.');
        Progress.clearPart('w1', 'puzzle');
      }
    }
    const tabBar = tabs([...ORDERS.map(o => ({ label: o.label, done: isDone(o.key) })), { label: 'Lückentext', done: isDone('gaps') }], i => show(i));
    const body = h('div', { class: 'stack' });
    root.append(h('div', { class: 'note', html: rich('**Hinweis zur Mitschrift:** Im Heft (IMG_45842) heißt $Δt_{quer}$ einfach $Δt\'$ (Boot 1) und $Δt_{längs}$ heißt $Δt\'\'$ (Boot 2). **Achtung:** In Welt 2 bei der Lichtuhr bekommen dieselben Striche eine andere Bedeutung. Merk dir hier lieber „quer“ und „längs“.') }), tabBar, body);

    function show(i) {
      body.innerHTML = '';
      if (i < ORDERS.length) orderPuzzle(ORDERS[i], i); else gapText(i);
    }

    function orderPuzzle(O, tabIdx) {
      ctx.setHelp({ task: 'Herleitungs-Puzzle: Rechenschritte für ' + plain(O.title) + ' in die richtige Reihenfolge bringen.', answer: '', feedback: '' });
      const list = h('ol', { class: 'sort-list', 'aria-label': 'Rechenschritte' });
      const order = shuffle(O.steps.map((s, i) => i));
      if (order.every((v, i) => v === i)) order.reverse();
      order.forEach(si => list.append(h('li', { class: 'sort-item', 'data-i': si },
        h('span', { class: 'grip', 'aria-label': 'Ziehen zum Verschieben', title: 'ziehen' }, '⋮⋮'),
        h('span', { class: 'num' }), h('div', { class: 'body', html: rich(O.steps[si].t) }))));
      const fb = h('div');
      const check = h('button', { class: 'btn primary' }, 'Reihenfolge prüfen');
      const card = h('div', { class: 'sheet lined stack', style: { position: 'relative' } },
        h('h2', { class: 'ink', html: rich(O.title) }),
        h('p', { class: 'muted' }, 'Bring die Schritte in die richtige Reihenfolge: am Griff ⋮⋮ ziehen, oder einen Schritt antippen und dann die Stelle, an die er soll.'),
        list, h('div', { class: 'row' }, check), fb);
      body.append(card, why('**Tipp zum Vorgehen:** Jeder Schritt darf nur verwenden, was vorher schon dasteht. Frag dich bei jedem Schritt: Woraus folgt er?'));
      sortable(list, { onChange: () => { $$('.sort-item', list).forEach(x => x.classList.remove('ok', 'bad')); } });
      if (isDone(O.key)) {
        // schon gelöst: richtige Reihenfolge zeigen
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
        const bad = cur.findIndex((v, i) => v !== i);
        if (bad === -1) {
          items.forEach(x => x.classList.add('ok'));
          list.classList.add('locked');
          check.disabled = true;
          stamp(card, true); Sound.play('ok');
          fb.append(feedback(true, { title: 'Richtig hergeleitet!', body: O.key === 'ratio' ? 'Quer braucht nur das $\\sqrt{1 − v^2/c^2}$-Fache der Zeit für längs; längs dauert um den Faktor $γ$ länger als quer.' : 'Jeder Schritt folgt aus dem vorherigen.' }));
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
      ctx.setHelp({ task: 'Lückentext zur Boot-Analogie: ' + plain(GAPS.text.replace(/\[(\d)\]/g, (_, d) => `[Lücke ${+d + 1}]`)), answer: '', feedback: '' });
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
      body.append(card);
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
          fb.append(feedback(true, { title: 'Alles richtig!', body: 'Damit hast du die ganze Boot-Analogie in Worten und Formeln beisammen.' }));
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
