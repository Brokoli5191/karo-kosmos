'use strict';
/* =====================================================================
   Welt 6 · Modus 5: Herleitungs-Puzzle
   (a) v_schein = v/(1 − v/c) aus zwei Lichtblitzen
   (b) Warum der quer anfliegende Stab gebogen aussieht
   (c) Lückentext. Jede Reihenfolge, die die Abhängigkeiten der Schritte
   einhält, zählt als richtig (unabhängige Schritte dürfen tauschen).
   ===================================================================== */
(() => {
  const K = W6Kit, S = KKSeen;

  const PUZZLES = [
    K.DERIV_SCHEIN,
    { key: 'stab', title: 'Erklärung: Warum der Stab gebogen aussieht',
      task: 'Erklärung, warum ein gerader Stab, der quer zu seiner Länge direkt auf eine Kamera zufliegt, auf dem Foto nach hinten gebogen aussieht. Die Schritte sollen in eine richtige Reihenfolge gebracht werden.',
      steps: [
        { t: 'Ein Foto zur Zeit $T$ sammelt Licht, das **gleichzeitig** bei der Kamera ankommt.', deps: [], need: '' },
        { t: 'Ein Punkt im seitlichen Abstand $y$ hat sein Licht um $τ$ früher losgeschickt. Damals war der Stab um $v·τ$ weiter weg: $X = x + v·τ$.', deps: [0], need: 'Zuerst muss klar sein, dass das Licht gleichzeitig **ankommen** muss. Erst dann fragt man, wann es losflog.' },
        { t: 'Lichtweg nach Pythagoras: $c·τ = \\sqrt{X^2 + y^2}$.', deps: [1], need: 'Der Lichtweg braucht den Ort $X$ beim Aussenden.' },
        { t: 'Je größer $|y|$, desto länger der Weg, desto größer $τ$, desto weiter weg war der Punkt beim Aussenden. Die Enden erscheinen **nach hinten gebogen**, exakt auf einer Hyperbel.', deps: [2], need: 'Die Folgerung für die Enden kommt erst, wenn der Lichtweg aufgeschrieben ist.' },
        { t: '**Gemessen** (alle Punkte zur selben Zeit $T$ im System der Kamera markiert) liegt der Stab gerade bei $x$ und ist quer zur Bewegung nicht kontrahiert.', deps: [], need: '' }
      ] }
  ];

  const GAPS = {
    text: 'Ein Stab fliegt quer zu seiner Länge direkt auf eine Kamera zu. Ein Foto sammelt Licht, das [0] bei der Kamera ankommt. Licht von den Stabenden hat einen [1] Weg und wurde darum [2] losgeschickt, als der Stab noch [3] war. Darum erscheinen die Enden nach [4] gebogen, das Bild ist eine [5]. Gemessen ist der Stab [6]. Fliegt ein Objekt mit $v$ direkt auf dich zu, sind die Ankunftszeiten um den Faktor [7] gestaucht, also $v_{schein} =$ [8]. Bei $v = 0{,}8\\,c$ sind das [9].',
    gaps: [
      { opts: ['gleichzeitig', 'nacheinander', 'zufällig'], ok: 0, why: 'Ein Foto ist ein Moment: Alles Licht darauf kommt gleichzeitig an.' },
      { opts: ['längeren', 'kürzeren', 'gleich langen'], ok: 0, why: 'Die Enden liegen seitlich. Ihr Weg zur Kamera ist schräg und damit länger.' },
      { opts: ['früher', 'später', 'gleichzeitig'], ok: 0, why: 'Längerer Weg bei gleicher Ankunft ⇒ früherer Start.' },
      { opts: ['weiter weg', 'näher', 'gleich weit weg'], ok: 0, why: 'Der Stab fliegt auf die Kamera zu, früher war er also weiter weg.' },
      { opts: ['hinten', 'vorne', 'oben'], ok: 0, why: 'Weiter weg heißt von der Kamera aus: nach hinten.' },
      { opts: ['Hyperbel', 'Parabel', 'Gerade'], ok: 0, why: 'Exakt gerechnet liegen die Lichtpunkte auf einer Hyperbel (Mitschrift: „hyperbolischer Stab: sehen“).' },
      { opts: ['gerade', 'gebogen', 'kontrahiert'], ok: 0, why: 'Zur selben Zeit markiert liegen alle Punkte beim selben Abstand. Quer zur Bewegung wird nicht kontrahiert.' },
      { opts: ['$(1 − v/c)$', '$(1 + v/c)$', '$γ$'], ok: 0, why: 'Jeder spätere Blitz hat einen um $v·Δt$ kürzeren Weg: $Δt_{sehen} = Δt·(1 − v/c)$.' },
      { opts: ['$\\frac{v}{1 − v/c}$', '$\\frac{v}{1 + v/c}$', '$γ·v$'], ok: 0, why: '$v_{schein} = \\frac{s}{Δt_{sehen}} = \\frac{v·Δt}{Δt·(1 − v/c)} = \\frac{v}{1 − v/c}$.' },
      { opts: ['$4\\,c$', '$0{,}8\\,c$', '$1{,}33\\,c$'], ok: 0, why: '$\\frac{0{,}8\\,c}{0{,}2} = 4\\,c$. $0{,}8\\,c$ ist die echte Geschwindigkeit, $1{,}33\\,c = γ·v$ eine falsche Formel.' }
    ]
  };
  const gapTask = () => 'Lückentext zur optischen Verzerrung, in jeder Lücke ist genau eine Option richtig: ' + plain(GAPS.text.replace(/\[(\d)\]/g, (_, d) => `[Lücke ${+d + 1}: ${GAPS.gaps[+d].opts.map(plain).join(' / ')}]`));
  const gapSolved = () => GAPS.text.replace(/\[(\d)\]/g, (_, d) => `**${GAPS.gaps[+d].opts[GAPS.gaps[+d].ok]}**`);

  const sortList = (P, order) => K.sortList(P.steps, order);

  function puzzleDef(P) {
    const deps = P.steps.map(s => s.deps);
    const okOrder = () => P.steps.map((_, i) => i);
    const doneView = rec => {
      const card = qcard({ q: `Bring die Schritte in eine richtige Reihenfolge: **${P.title}**`, label: 'Herleitung', ctx: { task: P.task, tries: rec.tries || [], solved: true, feedback: 'Richtige Reihenfolge: ' + P.steps.map((s, i) => `${i + 1}. ${plain(s.t)}`).join(' ') } });
      const list = sortList(P, okOrder());
      list.classList.add('locked');
      $$('.sort-item', list).forEach((it, k) => { it.classList.add('ok'); it.querySelector('.num').textContent = (k + 1) + '.'; it.removeAttribute('tabindex'); });
      card.add(list, feedback(true, { title: 'Schon gelöst', body: 'So sieht eine richtige Reihenfolge aus.' }));
      return card;
    };
    return {
      type: 'custom', q: P.title, done: doneView,
      make: finish => {
        const card = qcard({ q: `Bring die Schritte in eine richtige Reihenfolge: **${P.title}**`, label: 'Herleitung', ctx: { task: P.task + ' Schritte (gemischt): ' + P.steps.map(s => plain(s.t)).join(' | ') } });
        const order = shuffle(okOrder());
        if (S.firstBadOrder(order, deps) === -1) order.reverse();
        const list = sortList(P, order);
        const fb = h('div', { class: 'stack-s' });
        const check = h('button', { class: 'btn primary', type: 'button' }, 'Reihenfolge prüfen');
        let m = 0;
        card.add(K.hintLine('Am Griff ⋮⋮ ziehen, oder einen Schritt antippen und dann die Stelle, an die er soll. Unabhängige Schritte dürfen tauschen.'), list, h('div', { class: 'row' }, check), fb);
        sortable(list, { onChange: () => $$('.sort-item', list).forEach(x => x.classList.remove('ok', 'bad')) });
        check.addEventListener('click', () => {
          const items = $$('.sort-item', list);
          const cur = items.map(it => +it.dataset.i);
          items.forEach(x => x.classList.remove('ok', 'bad'));
          fb.innerHTML = '';
          const bad = S.firstBadOrder(cur, deps);
          const tryTxt = 'Reihenfolge: ' + cur.map(i => plain(P.steps[i].t).slice(0, 40) + '…').join(' | ');
          if (bad === -1) {
            items.forEach(x => { x.classList.add('ok'); x.removeAttribute('tabindex'); });
            list.classList.add('locked');
            check.disabled = true;
            askCtx(card, { tries: card._ask.tries.concat({ t: tryTxt, ok: true }), solved: true, feedback: 'Jeder Schritt folgt aus den vorherigen.' });
            stamp(card, true); Sound.play('ok');
            fb.append(feedback(true, { title: 'Richtig geordnet!', body: P.key === 'schein' ? 'Von den zwei Blitzen über die gestauchten Ankünfte bis $v_{schein} = \\frac{v}{1 − v/c}$: jeder Schritt folgt aus den vorherigen.' : 'Gleichzeitig ankommen ⇒ früher losgeschickt ⇒ weiter weg ⇒ Hyperbel. Und gemessen bleibt der Stab gerade.' }));
            finish(m);
            return;
          }
          m++;
          for (let i = 0; i < bad; i++) items[i].classList.add('ok');
          items[bad].classList.add('bad');
          const wrong = P.steps[cur[bad]];
          askCtx(card, { tries: card._ask.tries.concat({ t: tryTxt, ok: false }), feedback: `Schritt ${bad + 1} passt hier noch nicht: ${plain(wrong.need)}` });
          fb.append(feedback(false, {
            title: bad === 0 ? 'Der Anfang stimmt noch nicht.' : `Bis Schritt ${bad} passt alles, Schritt ${bad + 1} noch nicht.`,
            body: 'Der rot markierte Schritt kann hier noch nicht kommen.', reason: wrong.need || 'Dieser Schritt baut auf einem anderen auf.',
            hint: bad === 0 ? 'Womit fängt alles an? Mit der Ausgangssituation, nicht mit einem Rechenschritt.' : 'Welcher Schritt braucht **nur** das, was in den grünen Schritten schon dasteht?'
          }));
          stamp(card, false); Sound.play('no');
          fb.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
        });
        return card;
      }
    };
  }

  const gapDef = {
    type: 'custom', q: 'Lückentext',
    done: rec => {
      const card = qcard({ q: 'Lückentext: Tipp eine Lücke an und wähl unten das passende Wort.', label: 'Lückentext', ctx: { task: gapTask(), tries: rec.tries || [], solved: true, feedback: 'Gelöster Text: ' + plain(gapSolved()) } });
      card.add(h('p', { class: 'gap-text', html: rich(gapSolved()) }), feedback(true, { title: 'Schon gelöst' }));
      return card;
    },
    make: finish => {
      const card = qcard({ q: 'Lückentext: Tipp eine Lücke an und wähl unten das passende Wort. In jeder Lücke ergibt genau eine Option einen wahren Satz.', label: 'Lückentext', ctx: { task: gapTask() } });
      const chosen = GAPS.gaps.map(() => -1);
      const optOrder = GAPS.gaps.map(g => shuffle(g.opts.map((_, i) => i)));
      let active = 0, m = 0;
      const para = h('p', { class: 'gap-text' });
      const bank = h('div', { class: 'bank' });
      const fb = h('div', { class: 'stack-s' });
      const check = h('button', { class: 'btn primary', type: 'button' }, 'Lückentext prüfen');
      const btns = [];
      GAPS.text.split(/\[(\d)\]/).forEach((p, k) => {
        if (k % 2 === 0) { if (p) para.append(h('span', { html: rich(p) })); return; }
        const gi = +p;
        const b = h('button', { class: 'gap', type: 'button', 'aria-label': `Lücke ${gi + 1}` }, '…');
        b.addEventListener('click', () => { active = gi; render(); Sound.play('click'); });
        btns[gi] = b; para.append(b);
      });
      function render() {
        btns.forEach((b, i) => { b.innerHTML = chosen[i] < 0 ? '…' : rich(GAPS.gaps[i].opts[chosen[i]]); b.classList.toggle('active', i === active); });
        bank.innerHTML = '';
        bank.append(h('span', { class: 'pixel muted' }, `Lücke ${active + 1}:`));
        optOrder[active].forEach(oi => {
          const o = h('button', { class: 'chip', type: 'button', html: rich(GAPS.gaps[active].opts[oi]), 'aria-pressed': String(chosen[active] === oi) });
          o.addEventListener('click', () => {
            chosen[active] = oi;
            btns[active].classList.remove('bad', 'ok');
            const nxt = chosen.findIndex((c, i) => c < 0 && i > active), any = chosen.findIndex(c => c < 0);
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
        GAPS.gaps.forEach((g, i) => { btns[i].classList.remove('ok', 'bad'); if (chosen[i] === g.ok) btns[i].classList.add('ok'); else { btns[i].classList.add('bad'); wrong.push(i); } });
        const tryTxt = GAPS.gaps.map((g, i) => `Lücke ${i + 1}: ${plain(g.opts[chosen[i]])}`).join(', ');
        if (!wrong.length) {
          $$('.gap', para).forEach(b => { b.disabled = true; });
          bank.innerHTML = ''; check.disabled = true;
          askCtx(card, { tries: card._ask.tries.concat({ t: tryTxt, ok: true }), solved: true, feedback: 'Alle Lücken richtig.' });
          stamp(card, true); Sound.play('ok');
          fb.append(feedback(true, { title: 'Alles richtig!', body: 'Damit hast du beide Effekte in Worten und Formeln beisammen.' }));
          finish(m);
          return;
        }
        m += wrong.length;
        askCtx(card, { tries: card._ask.tries.concat({ t: tryTxt, ok: false }), feedback: wrong.map(i => `Lücke ${i + 1}: ${plain(GAPS.gaps[i].why)}`).join(' ') });
        stamp(card, false); Sound.play('no');
        fb.append(feedback(false, { title: `${wrong.length} Lücke${wrong.length === 1 ? '' : 'n'} noch falsch (rot).`, reason: wrong.map(i => `**Lücke ${i + 1}:** ${GAPS.gaps[i].why}`).join('<br>'), hint: 'Ändere nur die roten Lücken und prüf nochmal.' }));
        active = wrong[0]; render();
      });
      card.add(para, bank, h('div', { class: 'row' }, check), fb);
      render();
      return card;
    }
  };

  registerMode('w6', 'herleitung', (root, ctx) => {
    const sv = Store.data.parts['w6/herleitung'] || {};
    const st = { i: sv.i, pos: sv.pos, rec: sv.rec };
    const save = () => { Store.data.parts['w6/herleitung'] = { i: st.i, pos: st.pos, rec: st.rec }; Store.save(); };
    ctx.setHelp({ task: 'Herleitungs-Puzzle: scheinbare Überlichtgeschwindigkeit v_schein = v/(1 − v/c) und Erklärung des gebogenen Stabs ordnen, dann Lückentext.' });
    const series = K.series({
      label: 'Teil', defs: [puzzleDef(PUZZLES[0]), puzzleDef(PUZZLES[1]), gapDef], st, save,
      onAll: () => {
        const m = K.mistakesOf(st);
        ctx.finish(starsFrom(m, 1, 4), `Herleitungen sitzen! ${m ? m + ' Fehlversuch(e).' : 'Alles auf Anhieb.'} Jetzt kannst du $v_{schein}$ in der Schularbeit selbst herleiten.`);
        Progress.clearPart('w6', 'herleitung');
      }
    });
    root.append(
      profSays('Zwei Herleitungen, ein roter Faden: **Licht braucht Zeit.** Ordne die Schritte so, dass jeder nur das verwendet, was vorher schon dasteht. Unabhängige Schritte dürfen tauschen.', { scale: 2 }),
      series.el,
      why('**Tipp zum Vorgehen:** Frag dich bei jedem Schritt: Woraus folgt er? Bei der Überlicht-Herleitung beginnt alles mit zwei Blitzen, dann kommen die Ankunftszeiten, dann ihr Abstand, zum Schluss $v_{schein}$. Die beiden Ankunftszeiten dürfen in beliebiger Reihenfolge stehen.', 'Warum? (Reihenfolge)'));
    return () => {};
  });
})();
