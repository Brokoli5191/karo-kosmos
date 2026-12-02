'use strict';
/* =====================================================================
   Welt 8 · Modus 3: Kreis-Puzzle (Herleitung)
   (a) v = 2πr/T = ω·r   (b) F = m·v²/r = m·ω²·r   (c) Lückentext
   (d) Bonus: warum a = v²/r. Jede Reihenfolge, in der jeder Schritt nach
   seinen Voraussetzungen steht, zählt als richtig.
   ===================================================================== */
(() => {
  const PUZZLES = [
    { key: 'v', tab: 'v = ω·r', label: '$v = ω·r$', title: 'Bahngeschwindigkeit: $v = ω·r$',
      q: 'Bring die Schritte so in eine Reihenfolge, dass jeder Schritt nur verwendet, was vorher schon dasteht. Ziel: Ein Körper läuft auf einem Kreis mit Radius $r$ einmal in der Umlaufdauer $T$ herum – zeig, dass seine Bahngeschwindigkeit $v = ω·r$ ist.',
      steps: [
        { t: 'Bei einem Umlauf legt der Körper den Kreisumfang $s = 2π·r$ zurück.', deps: [], need: '' },
        { t: 'Für einen Umlauf braucht er die Umlaufdauer $T$.', deps: [], need: '' },
        { t: 'Geschwindigkeit ist Weg durch Zeit: $v = \\frac{s}{T} = \\frac{2π·r}{T}$.', deps: [0, 1], need: 'Für $v = \\frac{s}{T}$ müssen der Weg $s = 2π·r$ und die Zeit $T$ eines Umlaufs schon dastehen.' },
        { t: 'In der Zeit $T$ überstreicht der Radius den vollen Winkel $2π$: $ω = \\frac{2π}{T}$ (Einheit 1/s).', deps: [1], need: '$ω = \\frac{2π}{T}$ braucht die Umlaufdauer $T$ – die muss vorher eingeführt sein.' },
        { t: 'Umsortieren: $v = \\frac{2π}{T}·r = ω·r$.', deps: [2, 3], need: 'Für den letzten Schritt müssen $v = \\frac{2π·r}{T}$ und $ω = \\frac{2π}{T}$ schon dastehen.' }
      ] },
    { key: 'f', tab: 'F = m·ω²·r', label: '$F = m·ω^2·r$', title: 'Zentripetalkraft: $F = m·ω^2·r$',
      q: 'Bring die Schritte so in eine Reihenfolge, dass jeder Schritt nur verwendet, was vorher schon dasteht. Ziel: Aus der Zentripetalkraft $F = \\frac{m·v^2}{r}$ und $v = ω·r$ folgt $F = m·ω^2·r$.',
      steps: [
        { t: 'Damit ein Körper auf der Kreisbahn bleibt, braucht er im Inertialsystem die Zentripetalkraft $F = \\frac{m·v^2}{r}$ zur Mitte.', deps: [], need: '' },
        { t: 'Aus dem ersten Puzzle: $v = ω·r$.', deps: [], need: '' },
        { t: 'Einsetzen: $F = \\frac{m·(ω·r)^2}{r}$. **| quadrieren**', deps: [0, 1], need: 'Einsetzen geht erst, wenn $F = \\frac{m·v^2}{r}$ und $v = ω·r$ beide dastehen.' },
        { t: 'Mit $(ω·r)^2 = ω^2·r^2$: $F = \\frac{m·ω^2·r^2}{r}$. **| kürzen durch r**', deps: [2], need: 'Quadrieren kannst du erst, wenn $(ω·r)^2$ eingesetzt dasteht.' },
        { t: 'Ergebnis: $F = m·ω^2·r$.', deps: [3], need: 'Das Ergebnis folgt erst nach dem Kürzen durch $r$.' }
      ] },
    { key: 'b', bonus: true, tab: 'Bonus: a = v²/r', label: 'Bonus: $a = \\frac{v^2}{r}$', title: 'Bonus: Warum $F = \\frac{m·v^2}{r}$?',
      q: 'Bonus (freiwillig): Bring die Schritte so in eine Reihenfolge, dass jeder Schritt nur verwendet, was vorher schon dasteht. Ziel: Bei gleichförmiger Kreisbewegung (Betrag $v$, Radius $r$, Winkelgeschwindigkeit $ω$) ist die Beschleunigung $a = \\frac{v^2}{r}$ und zeigt zur Mitte.',
      steps: [
        { t: 'Der Betrag $v$ bleibt gleich, aber der Geschwindigkeitspfeil dreht sich mit: in der Zeit $Δt$ um den Winkel $Δφ = ω·Δt$.', deps: [], need: '' },
        { t: 'Für kleine Winkel ändert sich der Pfeil um $Δv ≈ v·Δφ$ (Bogen ≈ Sehne). Die Änderung zeigt zur Kreismitte.', deps: [0], need: 'Zuerst muss klar sein, um welchen Winkel $Δφ$ sich der Pfeil dreht.' },
        { t: 'Beschleunigung: $a = \\frac{Δv}{Δt} = \\frac{v·ω·Δt}{Δt} = v·ω$.', deps: [1], need: 'Für $a = \\frac{Δv}{Δt}$ braucht es zuerst $Δv ≈ v·Δφ$.' },
        { t: 'Mit $ω = \\frac{v}{r}$ (aus $v = ω·r$): $a = \\frac{v^2}{r} = ω^2·r$.', deps: [2], need: 'Einsetzen von $ω = \\frac{v}{r}$ geht erst, wenn $a = v·ω$ dasteht.' },
        { t: 'Newton 2: $F = m·a = \\frac{m·v^2}{r}$, zur Mitte.', deps: [3], need: 'Newton 2 kommt am Schluss, wenn $a$ bekannt ist.' }
      ] }
  ];

  const GAPS = {
    text: 'Bei einem Umlauf legt ein Körper auf dem Kreis den Weg [0] in der Zeit [1] zurück. Seine Bahngeschwindigkeit ist $v =$ [2]. Die Winkelgeschwindigkeit ist $ω =$ [3], ihre Einheit ist [4]. Damit gilt $v =$ [5]. Im Inertialsystem braucht der Körper eine resultierende Kraft zur [6], die Zentripetalkraft $F =$ [7]. Im mitrotierenden System ruht der Körper; dort beschreibt man eine gleich große Kraft nach außen, die [8] – eine [9].',
    gaps: [
      { opts: ['$2π·r$', '$π·r^2$', '$2·r$'], ok: 0, why: 'Ein Umlauf ist der Umfang $2π·r$ ($π·r^2$ ist die Kreisfläche, $2r$ der Durchmesser).' },
      { opts: ['$T$', '$ω$', '$2π$'], ok: 0, why: 'Die Umlaufdauer $T$ ist die Zeit für einen Umlauf.' },
      { opts: ['$\\frac{2π·r}{T}$', '$\\frac{T}{2π·r}$', '$2π·r·T$'], ok: 0, why: 'Weg durch Zeit: $v = \\frac{2π·r}{T}$.' },
      { opts: ['$\\frac{2π}{T}$', '$2π·T$', '$\\frac{T}{2π}$'], ok: 0, why: 'Voller Winkel $2π$ in der Zeit $T$: $ω = \\frac{2π}{T}$.' },
      { opts: ['1/s', 'm/s', 'm'], ok: 0, why: 'Winkel im Bogenmaß (ohne Einheit) durch Zeit: 1/s.' },
      { opts: ['$ω·r$', '$\\frac{ω}{r}$', '$ω·r^2$'], ok: 0, why: '$v = \\frac{2π}{T}·r = ω·r$.' },
      { opts: ['Mitte', 'Seite', 'Außenseite'], ok: 0, why: 'Die Zentripetalkraft zeigt zur Kreismitte.' },
      { opts: ['$m·ω^2·r$', '$m·ω·r$', '$\\frac{m·ω^2}{r}$'], ok: 0, why: '$F = \\frac{m·v^2}{r}$ mit $v = ω·r$ ergibt $m·ω^2·r$.' },
      { opts: ['Zentrifugalkraft', 'Zentripetalkraft', 'Corioliskraft'], ok: 0, why: 'Nach außen, nur im mitrotierenden System: die Zentrifugalkraft. Coriolis wirkt nur auf Körper, die sich im rotierenden System bewegen.' },
      { opts: ['Scheinkraft', 'Gegenkraft', 'Gewichtskraft'], ok: 0, why: 'Sie hat keinen Verursacher: eine Scheinkraft. Eine Gegenkraft (Newton 3) würde auf einen anderen Körper wirken.' }
    ]
  };
  const REQUIRED = ['v', 'f', 'gaps'];

  function render(root, ctx) {
    const part = () => Store.data.parts['w8/kreis'] || {};
    let mistakes = +part().mistakes || 0;
    const isDone = k => !!part()[k];
    const put = o => { Store.data.parts['w8/kreis'] = Object.assign({}, part(), o); Store.save(); };
    const tabDefs = [PUZZLES[0], PUZZLES[1], { key: 'gaps', tab: 'Lückentext' }, PUZZLES[2]];
    const tabBar = tabs(tabDefs.map(d => ({ label: d.tab, done: isDone(d.key) || (ctx.done() && !d.bonus) })), i => { put({ tab: i }); show(i); });
    const body = h('div', { class: 'stack' });
    root.append(
      h('p', { class: 'muted', html: rich('Zwei kurze Herleitungen der Kreisbewegung und ein Lückentext. Der Bonus erklärt, woher $\\frac{m·v^2}{r}$ kommt – freiwillig.') }),
      tabBar, body);

    function markDone(k, i) {
      put({ [k]: true, mistakes });
      tabBar.markDone(i);
      if (REQUIRED.every(isDone) && !ctx.done()) {
        ctx.finish(starsFrom(mistakes, 1, 4), 'Herleitung sitzt: $v = ω·r$ und $F = \\frac{m·v^2}{r} = m·ω^2·r$. Die Zentripetalkraft steht jetzt im Formelheft.');
        Progress.clearPart('w8', 'kreis');
      }
    }
    function show(i) {
      body.innerHTML = '';
      const d = tabDefs[i];
      if (d.key === 'gaps') gapText(i); else orderPuzzle(d, i);
    }

    function orderPuzzle(O, tabIdx) {
      ctx.setHelp({ task: plain(O.title), values: {} });
      const card = qcard({ q: O.q, label: O.bonus ? 'Bonus' : 'Herleitung', ctx: { options: O.steps.map(s => s.t) } });
      const list = h('ol', { class: 'sort-list', 'aria-label': 'Rechenschritte' });
      const order = shuffle(O.steps.map((_, i) => i));
      const deps = O.steps.map(s => s.deps);
      if (KKRot.depBad(order, deps) === -1) order.reverse();
      order.forEach(si => list.append(h('li', { class: 'sort-item', 'data-i': si },
        h('span', { class: 'grip', 'aria-label': 'Ziehen zum Verschieben', title: 'ziehen' }, '⋮⋮'),
        h('span', { class: 'num' }), h('div', { class: 'body', html: rich(O.steps[si].t) }))));
      const fb = h('div', { class: 'stack-s' });
      const check = h('button', { class: 'btn primary', type: 'button' }, 'Reihenfolge prüfen');
      card.add(h('h3', { class: 'ink', html: rich(O.title) }),
        h('p', { class: 'muted' }, 'Am Griff ⋮⋮ ziehen – oder einen Schritt antippen und dann die Stelle, an die er soll.'),
        list, h('div', { class: 'row' }, check), fb);
      body.append(card, why(O.bonus
        ? '**Bonus:** Diese Herleitung ist nicht Pflicht. Sie zeigt, warum die Kraft zur Mitte $\\frac{m·v^2}{r}$ groß sein muss: Der Geschwindigkeitspfeil dreht sich dauernd, und dafür braucht es eine Beschleunigung zur Mitte.'
        : '**Vorgehen:** Jeder Schritt darf nur verwenden, was vorher schon dasteht. Unabhängige Schritte (z. B. „Weg eines Umlaufs“ und „Dauer eines Umlaufs“) dürfen in beliebiger Reihenfolge stehen.'));
      sortable(list, { onChange: () => $$('.sort-item', list).forEach(x => x.classList.remove('ok', 'bad')) });
      if (isDone(O.key) || (ctx.done() && !O.bonus)) {
        $$('.sort-item', list).sort((a, b) => a.dataset.i - b.dataset.i).forEach(it => { list.append(it); it.classList.add('ok'); });
        list.classList.add('locked');
        $$('.num', list).forEach((nn, kk) => { nn.textContent = (kk + 1) + '.'; });
        check.disabled = true;
        fb.append(feedback(true, { title: 'Schon gelöst.', body: 'So sieht eine richtige Reihenfolge aus.' }));
        askCtx(card, { solved: true, tries: [{ t: 'gelöst: ' + O.steps.map(s => plain(s.t)).join(' | '), ok: true }], feedback: 'Richtige Reihenfolge: ' + O.steps.map((s, k) => `${k + 1}. ${plain(s.t)}`).join(' ') }, false);
        return;
      }
      check.addEventListener('click', () => {
        const items = $$('.sort-item', list);
        const cur = items.map(it => +it.dataset.i);
        items.forEach(x => x.classList.remove('ok', 'bad'));
        fb.innerHTML = '';
        const bad = KKRot.depBad(cur, deps);
        const said = cur.map((si, k) => `${k + 1}. ${plain(O.steps[si].t)}`).join(' | ');
        if (bad === -1) {
          items.forEach(x => x.classList.add('ok'));
          list.classList.add('locked'); check.disabled = true;
          card._ask.tries.push({ t: said, ok: true });
          askCtx(card, { solved: true, feedback: 'Jeder Schritt steht nach seinen Voraussetzungen.' });
          stamp(card, true); Sound.play('ok');
          fb.append(feedback(true, { title: 'Richtig hergeleitet!', body: O.key === 'v' ? 'Vom Umfang über die Umlaufdauer zu $v = ω·r$.' : O.key === 'f' ? 'Einsetzen, quadrieren, kürzen: $F = m·ω^2·r$.' : 'Der Geschwindigkeitspfeil dreht sich – das braucht $a = \\frac{v^2}{r}$ zur Mitte.' }));
          const nextI = tabIdx + 1;
          if (nextI < tabDefs.length && !O.bonus) fb.append(h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { tabBar.select(nextI); put({ tab: nextI }); show(nextI); } }, 'Weiter: ' + tabDefs[nextI].tab)));
          if (O.bonus) { put({ b: true }); tabBar.markDone(tabIdx); } else markDone(O.key, tabIdx);
          return;
        }
        if (!O.bonus) { mistakes++; put({ mistakes }); }
        for (let i = 0; i < bad; i++) items[i].classList.add('ok');
        items[bad].classList.add('bad');
        const wrong = O.steps[cur[bad]];
        card._ask.tries.push({ t: said, ok: false });
        askCtx(card, { feedback: `Schritt ${bad + 1} passt hier noch nicht: ${plain(wrong.need || 'Er braucht etwas, das noch nicht dasteht.')}` });
        fb.append(feedback(false, {
          title: bad === 0 ? 'Der Anfang stimmt noch nicht.' : `Bis Schritt ${bad} passt alles. Schritt ${bad + 1} noch nicht.`,
          body: 'Der rot markierte Schritt kann hier noch nicht kommen.', reason: wrong.need || 'Er braucht etwas, das noch nicht dasteht.',
          hint: 'Welcher Schritt braucht **nur** das, was in den grünen Schritten schon dasteht?'
        }));
        stamp(card, false); Sound.play('no');
      });
    }

    function gapText(tabIdx) {
      const chosen = GAPS.gaps.map(() => -1);
      const plainText = plain(GAPS.text.replace(/\[(\d)\]/g, (_, d) => `[Lücke ${+d + 1}]`));
      const optsText = GAPS.gaps.map((g, i) => `Lücke ${i + 1}: ${g.opts.map(plain).join(' / ')}`).join('; ');
      ctx.setHelp({ task: 'Lückentext zur Kreisbewegung', values: {} });
      const card = qcard({ q: 'Lückentext: Tipp eine Lücke an und wähl unten im Wortkasten die passende Option. In jeder Lücke passt genau eine. Danach prüfen.', label: 'Lückentext', ctx: { task: `Lückentext: ${plainText} Optionen: ${optsText}` } });
      const optOrder = GAPS.gaps.map(g => shuffle(g.opts.map((_, i) => i)));
      let active = 0;
      const para = h('p', { class: 'gap-text' });
      const bank = h('div', { class: 'bank' });
      const fb = h('div', { class: 'stack-s' });
      const check = h('button', { class: 'btn primary', type: 'button' }, 'Lückentext prüfen');
      card.add(para, bank, h('div', { class: 'row' }, check), fb);
      body.append(card);
      const gapBtns = [];
      GAPS.text.split(/\[(\d)\]/).forEach((p, k) => {
        if (k % 2 === 0) { if (p) para.append(h('span', { html: rich(p) })); return; }
        const gi = +p;
        const b = h('button', { class: 'gap', type: 'button', 'aria-label': `Lücke ${gi + 1}` }, '…');
        b.addEventListener('click', () => { active = gi; draw(); Sound.play('click'); });
        gapBtns[gi] = b;
        para.append(b);
      });
      function draw() {
        gapBtns.forEach((b, i) => { b.innerHTML = chosen[i] < 0 ? '…' : rich(GAPS.gaps[i].opts[chosen[i]]); b.classList.toggle('active', i === active); });
        bank.innerHTML = '';
        bank.append(h('span', { class: 'pixel muted' }, `Lücke ${active + 1}:`));
        optOrder[active].forEach(oi => {
          const o = h('button', { class: 'chip', type: 'button', html: rich(GAPS.gaps[active].opts[oi]), 'aria-pressed': String(chosen[active] === oi) });
          o.addEventListener('click', () => {
            chosen[active] = oi;
            gapBtns[active].classList.remove('bad', 'ok');
            const nxt = chosen.findIndex((c, i) => c < 0 && i > active), any = chosen.findIndex(c => c < 0);
            if (nxt >= 0) active = nxt; else if (any >= 0) active = any;
            draw(); Sound.play('click');
          });
          bank.append(o);
        });
      }
      if (isDone('gaps') || ctx.done()) {
        GAPS.gaps.forEach((g, i) => { chosen[i] = g.ok; });
        draw(); bank.innerHTML = ''; check.disabled = true;
        gapBtns.forEach(b => { b.disabled = true; b.classList.add('ok'); });
        fb.append(feedback(true, { title: 'Schon gelöst.' }));
        askCtx(card, { solved: true, feedback: plain(GAPS.text.replace(/\[(\d)\]/g, (_, d) => GAPS.gaps[+d].opts[0])) }, false);
        return;
      }
      check.addEventListener('click', () => {
        fb.innerHTML = '';
        if (chosen.some(c => c < 0)) { fb.append(feedback(false, { title: 'Da fehlt noch was.', body: 'Füll zuerst alle Lücken aus.' })); return; }
        const wrong = [];
        GAPS.gaps.forEach((g, i) => { gapBtns[i].classList.remove('ok', 'bad'); if (chosen[i] === g.ok) gapBtns[i].classList.add('ok'); else { gapBtns[i].classList.add('bad'); wrong.push(i); } });
        const said = GAPS.gaps.map((g, k) => `Lücke ${k + 1}: ${plain(g.opts[chosen[k]])}`).join(', ');
        if (!wrong.length) {
          gapBtns.forEach(b => { b.disabled = true; });
          bank.innerHTML = ''; check.disabled = true;
          card._ask.tries.push({ t: said, ok: true });
          askCtx(card, { solved: true, feedback: 'Alle Lücken richtig.' });
          stamp(card, true); Sound.play('ok');
          fb.append(feedback(true, { title: 'Alles richtig!', body: 'Kreisbewegung in Worten und Formeln: $v = ω·r$, $F = m·ω^2·r$, und die Zentrifugalkraft gibt es nur mitrotierend.' }));
          markDone('gaps', tabIdx);
          return;
        }
        mistakes += wrong.length; put({ mistakes });
        card._ask.tries.push({ t: said, ok: false });
        askCtx(card, { feedback: wrong.map(k => `Lücke ${k + 1}: ${plain(GAPS.gaps[k].why)}`).join(' ') });
        stamp(card, false); Sound.play('no');
        fb.append(feedback(false, {
          title: `${wrong.length} Lücke${wrong.length === 1 ? '' : 'n'} noch falsch (rot).`,
          reason: wrong.map(i => `**Lücke ${i + 1}:** ${GAPS.gaps[i].why}`).join('<br>'),
          hint: 'Ändere nur die roten Lücken und prüf nochmal.'
        }));
        active = wrong[0]; draw();
      });
      draw();
    }

    const t0 = Number.isInteger(part().tab) ? clamp(part().tab, 0, tabDefs.length - 1) : 0;
    tabBar.select(t0);
    show(t0);
  }
  render.data = { PUZZLES, GAPS };
  registerMode('w8', 'kreis', render);
})();
