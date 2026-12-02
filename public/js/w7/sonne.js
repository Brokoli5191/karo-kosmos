'use strict';
/* =====================================================================
   Welt 7 · Modus 6: Zukunft der Sonne
   Maßstäbliche Skizze (Sonne heute und als Roter Riese, Bahnen der
   inneren Planeten), Lebensabschnitte ordnen (Sonne und massereicher
   Stern), Lückentext und zwei Fragen. Eine Frage pro Bildschirm.
   ===================================================================== */
(() => {
  const ORDERS = [
    { key: 'sun', title: 'Das Leben der Sonne', q: 'Bring die Lebensabschnitte der **Sonne** in die richtige Reihenfolge, vom Anfang bis zum Ende.',
      steps: [
        { t: '**Gaswolke:** Eine kalte Molekülwolke zieht sich unter ihrer eigenen Schwerkraft zusammen – vor rund 4,6 Mrd. Jahren.', need: '' },
        { t: '**Protostern:** Die Gaskugel heizt sich beim Zusammenziehen auf und leuchtet, noch ohne Kernfusion.', need: 'Der Protostern entsteht erst aus der Gaswolke, wenn sie sich zusammenzieht.' },
        { t: '**Hauptreihe:** Im Kern verschmilzt Wasserstoff zu Helium. Hier steht die Sonne heute und bleibt noch rund 5 Mrd. Jahre; sie wird dabei langsam heller.', need: 'Wasserstoffbrennen beginnt erst, wenn der Kern des Protosterns heiß genug geworden ist.' },
        { t: '**Roter Riese:** Der Wasserstoff im Kern ist aufgebraucht, die Hülle bläht sich bis etwa zur Erdbahn auf. Merkur und Venus werden verschluckt.', need: 'Zum Roten Riesen wird die Sonne erst, wenn der Wasserstoff im Kern aufgebraucht ist – also nach der Hauptreihe.' },
        { t: '**Heliumbrennen:** Im Kern verschmilzt jetzt Helium zu Kohlenstoff und Sauerstoff.', need: 'Helium zündet erst, wenn der Kern im Roten Riesen weiter geschrumpft und noch heißer geworden ist.' },
        { t: '**Planetarischer Nebel:** Die Sonne stößt ihre äußere Hülle ab, die als leuchtender Nebel davonzieht.', need: 'Die Hülle wird erst ganz am Ende abgestoßen, wenn auch das Heliumbrennen vorbei ist.' },
        { t: '**Weißer Zwerg:** Zurück bleibt der heiße Kern, etwa so groß wie die Erde. Er kühlt über Milliarden Jahre langsam ab.', need: 'Der Weiße Zwerg ist der Rest, der nach dem Abstoßen der Hülle übrig bleibt – ganz am Ende.' }
      ] },
    { key: 'big', title: 'Zum Vergleich: ein Stern mit 15 Sonnenmassen', q: 'Und ein **massereicher Stern** mit 15 Sonnenmassen? Bring seine Lebensabschnitte in die richtige Reihenfolge.',
      steps: [
        { t: '**Gaswolke:** Eine Molekülwolke zieht sich zusammen.', need: '' },
        { t: '**Protostern:** Die Gaskugel heizt sich auf, noch ohne Kernfusion.', need: 'Auch ein massereicher Stern beginnt als Gaswolke, aus der sich der Protostern bildet.' },
        { t: '**Hauptreihe:** Wasserstoffbrennen – bei 15 Sonnenmassen nur rund 10 Mio. Jahre lang.', need: 'Wasserstoffbrennen setzt erst ein, wenn der Protostern heiß genug ist.' },
        { t: '**Überriese:** Im Kern verschmelzen immer schwerere Elemente, bis zum Eisen.', need: 'Zum Überriesen wird der Stern erst nach der Hauptreihe, wenn der Wasserstoff im Kern verbraucht ist.' },
        { t: '**Supernova:** Der Eisenkern bricht zusammen, die Hülle wird weggesprengt.', need: 'Die Supernova ist das Ende des Überriesen: Erst muss sich der Eisenkern gebildet haben.' },
        { t: '**Neutronenstern** (bei den massereichsten Sternen ein **Schwarzes Loch**) bleibt übrig.', need: 'Der Neutronenstern ist der Rest, der nach der Supernova übrig bleibt – ganz am Ende.' }
      ] }
  ];

  const GAPS = {
    text: 'Die Sonne ist heute etwa [0] Milliarden Jahre alt. Noch rund [1] Milliarden Jahre bleibt sie auf der [2] und wird dabei langsam [3]. Danach bläht sie sich zum [4] auf, bis etwa zur [5]. Am Ende bleibt ein [6] übrig, etwa so groß wie [7]. Eine Supernova wird die Sonne [8], denn dafür braucht ein Stern mehr als etwa [9] Sonnenmassen.',
    gaps: [
      { opts: ['4,6', '46', '0,46'], ok: 0, why: 'Die Sonne ist rund 4,6 Mrd. Jahre alt – etwa ein Drittel so alt wie das Universum (13,8 Mrd. Jahre).' },
      { opts: ['5', '50', '0,05'], ok: 0, why: 'Insgesamt rund 10 Mrd. Jahre Hauptreihe, davon sind 4,6 vorbei: Es bleiben rund 5 Mrd. Jahre.' },
      { opts: ['Hauptreihe', 'Riesenast', 'Weiße-Zwerge-Linie'], ok: 0, why: 'Solange im Kern Wasserstoff verschmilzt, steht ein Stern auf der Hauptreihe.' },
      { opts: ['heller', 'dunkler', 'kleiner'], ok: 0, why: 'Auf der Hauptreihe wird die Sonne langsam heller (grob 10 % pro Milliarde Jahre) und dabei ein wenig größer.' },
      { opts: ['Roten Riesen', 'Überriesen', 'Neutronenstern'], ok: 0, why: 'Sonnenähnliche Sterne werden Rote Riesen. Überriesen werden nur Sterne mit viel mehr Masse.' },
      { opts: ['Erdbahn', 'Jupiterbahn', 'Mondbahn'], ok: 0, why: 'Bis zu ca. 250 Sonnenradien, also etwa 1 AE – rund bis zur Erdbahn. Die Jupiterbahn (5 AE) erreicht sie nicht; die Mondbahn ist sogar kleiner als die Sonne heute.' },
      { opts: ['Weißer Zwerg', 'Neutronenstern', 'Schwarzes Loch'], ok: 0, why: 'Nach dem planetarischen Nebel bleibt der heiße Kern als Weißer Zwerg übrig.' },
      { opts: ['die Erde', 'die Sonne heute', 'ein Stadtviertel'], ok: 0, why: 'Ein Weißer Zwerg ist etwa erdgroß. Etwa 20 km wie ein Stadtviertel ist ein Neutronenstern.' },
      { opts: ['nicht', 'ganz sicher', 'vielleicht'], ok: 0, why: 'Die Sonne hat dafür sicher zu wenig Masse. Sie wird keine Supernova.' },
      { opts: ['8', '1,5', '100'], ok: 0, why: 'Erst ab etwa 8 Sonnenmassen endet ein Stern als Supernova. Mit 1,5 Sonnenmassen wird man ein Weißer Zwerg; 100 wäre viel zu hoch angesetzt.' }
    ]
  };

  const MCS = [
    { q: 'Warum wird die Sonne am Ende ihres Lebens keine Supernova?',
      opts: [
        { t: 'Ihre Masse ist zu klein – nötig sind mehr als etwa 8 Sonnenmassen.', ok: true, why: 'Genau. Sterne bis etwa 8 Sonnenmassen enden als Roter Riese, planetarischer Nebel und Weißer Zwerg. Nur massereichere Sterne explodieren.' },
        { t: 'Sie ist dafür zu kühl – nur bläuliche, heiße Sterne explodieren.', why: 'Auch rote Überriesen wie Beteigeuze explodieren einmal. Entscheidend ist nicht die Farbe, sondern die Masse.' },
        { t: 'Sie ist dafür schon zu alt – nur junge Sterne können explodieren.', why: 'Massereiche Sterne explodieren zwar jung, aber weil sie so schnell leben. Der Grund ist ihre Masse, nicht ihr Alter.' }
      ], hint: 'Was bestimmt den ganzen Lebensweg eines Sterns?' },
    { q: 'Was passiert mit den inneren Planeten, wenn die Sonne zum Roten Riesen wird (Radius bis etwa 1 AE)?',
      opts: [
        { t: 'Merkur und Venus werden verschluckt; ob auch die Erde, ist unsicher.', ok: true, why: 'Merkur (0,39 AE) und Venus (0,72 AE) liegen innerhalb. Die Erde (1 AE) liegt am Rand; weil die Sonne Masse verliert, rücken die Bahnen etwas nach außen – darum ist ihr Schicksal unsicher. Bewohnbar ist sie lange vorher nicht mehr: In rund 1 Mrd. Jahren ist die Sonne so viel heller, dass die Ozeane verdampfen.' },
        { t: 'Alle Planeten bis zum Neptun werden von der Sonne verschluckt.', why: 'Der Rote Riese reicht nur bis etwa zur Erdbahn (rund 1 AE). Jupiter (5 AE) und alle äußeren Planeten bleiben weit draußen.' },
        { t: 'Nichts – die Sonne wird zwar heller, aber nicht größer.', why: 'Als Roter Riese bläht sich die Sonne auf das rund 250-Fache ihres heutigen Radius auf. Gerade deshalb wird sie so hell.' }
      ], hint: 'Vergleich die Bahnradien mit 1 AE: Merkur 0,39 AE, Venus 0,72 AE, Erde 1 AE.' }
  ];

  /* Maßstäbliche Skizze: Mittelpunkt links unten, 1 AE = 220 Einheiten */
  function orbitSvg() {
    const cx = 18, cy = 168, AU = 220;
    const arc = (r, cls, extra = '') => `<path d="M${cx} ${cy - r} A${r} ${r} 0 0 1 ${cx + r} ${cy}" class="${cls}" fill="none" ${extra}/>`;
    const at = (r, deg) => [cx + r * Math.cos(deg * Math.PI / 180), cy - r * Math.sin(deg * Math.PI / 180)];
    const pl = (r, deg, col, name, lab) => { const [x, y] = at(r, deg); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${col}" class="st-text" stroke-width="1"/>` + W7.txt(x + 7, y - 4, name, 'svt tiny', '') + (lab ? W7.txt(x + 7, y + 10, lab, 'svt tiny red') : ''); };
    const rg = 1.0 * AU, rgMax = 1.2 * AU;
    return W7.wrap(`
      <path d="M${cx} ${cy} L${cx} ${cy - rg} A${rg} ${rg} 0 0 1 ${cx + rg} ${cy} Z" fill="${KKStar.color(3100).hex}" opacity=".55"/>
      ${arc(rgMax, 'st-red dash')}
      ${arc(0.39 * AU, 'st-ink2')}${arc(0.72 * AU, 'st-ink2')}${arc(AU, 'st-ink')}
      <circle cx="${cx}" cy="${cy}" r="2.5" class="fl-beam st-text" stroke-width="1"/>
      ${pl(0.39 * AU, 62, '#9aa3b5', 'Merkur', 'verschluckt')}
      ${pl(0.72 * AU, 48, '#e8cf92', 'Venus', 'verschluckt')}
      ${pl(AU, 34, '#3f8bcc', 'Erde', 'unsicher')}
      ${W7.txt(cx + 6, cy - 6, 'Sonne heute (winzig)', 'svt tiny')}
      ${W7.txt(150, 22, 'Roter Riese: bis ca. 1,2 AE', 'svt tiny red')}
      ${W7.txt(150, 36, '(≈ 250 Sonnenradien)', 'svt tiny red')}
      ${W7.txt(200, 162, 'maßstäblich: 1 AE', 'svt tiny')}
      <line x1="${cx}" y1="${cy + 4}" x2="${cx + AU}" y2="${cy + 4}" class="st-text thin"/>
    `, '0 0 320 176');
  }

  registerMode('w7', 'sonne', (root, ctx) => {
    const P = Store.data.parts['w7/sonne'] || {};
    const state = Number.isInteger(P.i) && P.i < 5 ? { i: P.i, mistakes: P.mistakes || 0, log: P.log || [] } : { i: 0, mistakes: 0, log: [] };
    const save = () => { Store.data.parts['w7/sonne'] = { i: state.i, mistakes: state.mistakes, log: state.log }; Store.save(); };

    root.append(
      profSays('Unsere Sonne ist rund **4,6 Mrd. Jahre** alt und etwa in der Mitte ihres Lebens auf der Hauptreihe. Wie geht es weiter? Ordne die Lebensabschnitte, füll den Lückentext aus – und finde heraus, was aus der Erde wird.', { scale: 2, who: 'Einstein', sprite: 'einstein' }),
      h('figure', { class: 'w7-fig' }, h('div', { html: orbitSvg() }), h('figcaption', { class: 'muted', html: rich('Maßstäblich: Die Sonne heute (Radius 0,005 AE) ist nur ein Pünktchen. Als Roter Riese reicht sie bis etwa zur Erdbahn (Schröder & Smith 2008: bis ca. 1,2 AE). Weil sie dabei Masse verliert, rücken die Planetenbahnen etwas nach außen.') })));
    const qMount = h('div', { class: 'stack' });
    root.append(qMount);

    /* ---------- Reihenfolge ---------- */
    function makeOrder(O, done) {
      const card = qcard({ q: O.q, label: 'Ordnen', ctx: { task: `${plain(O.q)} Abschnitte (gemischt): ${O.steps.map(s => plain(s.t).split(':')[0]).join(', ')}.` } });
      const list = h('ol', { class: 'sort-list', 'aria-label': 'Lebensabschnitte' });
      const order = shuffle(O.steps.map((s, i) => i));
      if (orderBad(order) === -1) order.reverse();
      order.forEach(si => list.append(h('li', { class: 'sort-item', 'data-i': si },
        h('span', { class: 'grip', 'aria-label': 'Ziehen zum Verschieben', title: 'ziehen' }, '⋮⋮'),
        h('span', { class: 'num' }), h('div', { class: 'body', html: rich(O.steps[si].t) }))));
      const fb = h('div');
      const btn = h('button', { class: 'btn primary', type: 'button' }, 'Reihenfolge prüfen');
      let mis = 0, ok = false;
      sortable(list, { onChange: () => { $$('.sort-item', list).forEach(x => x.classList.remove('ok', 'bad')); } });
      btn.addEventListener('click', () => {
        if (ok) return;
        const items = $$('.sort-item', list), cur = items.map(it => +it.dataset.i);
        items.forEach(x => x.classList.remove('ok', 'bad'));
        fb.innerHTML = '';
        const bad = orderBad(cur);
        card._ask.tries.push({ t: cur.map(si => plain(O.steps[si].t).split(':')[0]).join(' → '), ok: bad === -1 });
        if (bad === -1) {
          ok = true; btn.disabled = true;
          items.forEach(x => x.classList.add('ok'));
          list.classList.add('locked');
          askCtx(card, { solved: true, feedback: 'Richtige Reihenfolge: ' + O.steps.map(s => plain(s.t).split(':')[0]).join(' → ') });
          fb.append(feedback(true, { title: mis ? 'Jetzt stimmt’s!' : 'Richtig geordnet!', body: O.key === 'sun' ? 'Gaswolke → Protostern → Hauptreihe → Roter Riese → Heliumbrennen → planetarischer Nebel → Weißer Zwerg.' : 'Gaswolke → Protostern → Hauptreihe → Überriese → Supernova → Neutronenstern oder Schwarzes Loch.' }));
          stamp(card, true); Sound.play('ok');
          done(mis, { tries: W7.triesOf(card) });
          return;
        }
        mis++;
        for (let i = 0; i < bad; i++) items[i].classList.add('ok');
        items[bad].classList.add('bad');
        const st = O.steps[cur[bad]];
        askCtx(card, { feedback: `Bis Abschnitt ${bad} passt alles, Abschnitt ${bad + 1} noch nicht. ${plain(st.need)}` });
        fb.append(feedback(false, { title: bad === 0 ? 'Der Anfang stimmt noch nicht.' : `Bis Abschnitt ${bad} passt alles. Abschnitt ${bad + 1} noch nicht.`, reason: st.need || 'Ganz am Anfang steht die kalte Gaswolke, aus der alles entsteht.', hint: 'Welcher Abschnitt braucht nur das, was davor schon passiert ist?' }));
        stamp(card, false); Sound.play('no');
      });
      card.add(h('p', { class: 'muted' }, 'Am Griff ⋮⋮ ziehen, oder einen Abschnitt antippen und dann die Stelle, an die er soll.'), list, h('div', { class: 'row' }, btn), fb);
      return card;
    }

    /* ---------- Lückentext ---------- */
    function makeGaps(done) {
      const plainText = GAPS.text.replace(/\[(\d)\]/g, (_, d) => `[Lücke ${+d + 1}: ${GAPS.gaps[+d].opts.join(' / ')}]`);
      const card = qcard({ q: 'Lückentext: Wähle für jede Lücke das Wort, das einen **wahren** Satz ergibt. Tipp eine Lücke an und wähl unten.', label: 'Lückentext', ctx: { task: 'Lückentext zur Zukunft der Sonne; für jede Lücke ist genau eine Möglichkeit richtig: ' + plainText } });
      const chosen = GAPS.gaps.map(() => -1);
      const optOrder = GAPS.gaps.map(g => shuffle(g.opts.map((_, i) => i)));
      let active = 0, mis = 0, ok = false;
      const para = h('p', { class: 'gap-text' }), bank = h('div', { class: 'bank' }), fb = h('div', { class: 'stack-s' });
      const btn = h('button', { class: 'btn primary', type: 'button' }, 'Lückentext prüfen');
      const gapBtns = [];
      GAPS.text.split(/\[(\d)\]/).forEach((p, k) => {
        if (k % 2 === 0) { if (p) para.append(h('span', { html: rich(p) })); return; }
        const gi = +p;
        const b = h('button', { class: 'gap', type: 'button', 'aria-label': `Lücke ${gi + 1}` }, '…');
        b.addEventListener('click', () => { if (ok) return; active = gi; render(); Sound.play('click'); });
        gapBtns[gi] = b; para.append(b);
      });
      function render() {
        gapBtns.forEach((b, i) => { b.innerHTML = chosen[i] < 0 ? '…' : rich(GAPS.gaps[i].opts[chosen[i]]); b.classList.toggle('active', i === active && !ok); });
        bank.innerHTML = '';
        if (ok) return;
        bank.append(h('span', { class: 'pixel muted' }, `Lücke ${active + 1}:`));
        optOrder[active].forEach(oi => {
          const o = h('button', { class: 'chip', type: 'button', html: rich(GAPS.gaps[active].opts[oi]), 'aria-pressed': String(chosen[active] === oi) });
          o.addEventListener('click', () => {
            chosen[active] = oi;
            gapBtns[active].classList.remove('bad', 'ok');
            const nxt = chosen.findIndex((c, i) => c < 0 && i > active), any = chosen.findIndex(c => c < 0);
            if (nxt >= 0) active = nxt; else if (any >= 0) active = any;
            render(); Sound.play('click');
          });
          bank.append(o);
        });
      }
      btn.addEventListener('click', () => {
        if (ok) return;
        fb.innerHTML = '';
        if (chosen.some(c => c < 0)) { fb.append(feedback(false, { title: 'Da fehlt noch was.', body: 'Füll zuerst alle Lücken aus.' })); return; }
        const wrong = [];
        GAPS.gaps.forEach((g, i) => { gapBtns[i].classList.remove('ok', 'bad'); if (chosen[i] === g.ok) gapBtns[i].classList.add('ok'); else { gapBtns[i].classList.add('bad'); wrong.push(i); } });
        card._ask.tries.push({ t: GAPS.gaps.map((g, k) => `${k + 1}: ${plain(g.opts[chosen[k]])}`).join(', '), ok: !wrong.length });
        if (!wrong.length) {
          ok = true; btn.disabled = true; gapBtns.forEach(b => { b.disabled = true; });
          render();
          askCtx(card, { solved: true, feedback: 'Alle Lücken richtig.' });
          fb.append(feedback(true, { title: mis ? 'Jetzt stimmt alles!' : 'Alles richtig!', body: 'Damit hast du die Zukunft der Sonne in einem Absatz beisammen.' }));
          stamp(card, true); Sound.play('ok');
          done(mis, { tries: W7.triesOf(card) });
          return;
        }
        mis += wrong.length;
        askCtx(card, { feedback: 'Falsch: ' + wrong.map(k => `Lücke ${k + 1}: ${plain(GAPS.gaps[k].why)}`).join(' ') });
        fb.append(feedback(false, { title: `${wrong.length} Lücke${wrong.length === 1 ? '' : 'n'} noch falsch (rot).`, reason: wrong.map(i => `**Lücke ${i + 1}:** ${GAPS.gaps[i].why}`).join('<br>'), hint: 'Ändere nur die roten Lücken und prüf nochmal.' }));
        stamp(card, false); Sound.play('no');
        active = wrong[0]; render();
      });
      card.add(para, bank, h('div', { class: 'row' }, btn), fb);
      render();
      return card;
    }

    const make = (i, done) => {
      if (i < 2) return makeOrder(ORDERS[i], done);
      if (i === 2) return makeGaps(done);
      const Q = MCS[i - 3];
      const card = mcq({ q: Q.q, label: 'Frage', opts: Q.opts, hint: Q.hint, onDone: (f, m) => done(m, { tries: W7.triesOf(card) }) });
      return card;
    };
    const solved = (i, rec) => {
      if (i < 2) { const O = ORDERS[i]; return W7.solvedCard({ q: O.q, label: 'Ordnen', answer: O.steps.map(s => plain(s.t).split(':')[0]).join(' → '), why: '', tries: rec.tries }); }
      if (i === 2) return W7.solvedCard({ q: 'Lückentext zur Zukunft der Sonne', label: 'Lückentext', answer: '', why: GAPS.text.replace(/\[(\d)\]/g, (_, d) => `**${GAPS.gaps[+d].opts[GAPS.gaps[+d].ok]}**`), tries: rec.tries });
      const Q = MCS[i - 3], right = Q.opts.find(o => o.ok);
      return W7.solvedCard({ q: Q.q, label: 'Frage', answer: right.t, why: right.why, tries: rec.tries });
    };
    W7.seq({ mount: qMount, label: 'Aufgabe', total: 5, state, save, make, solved,
      onAll: () => {
        ctx.finish(starsFrom(state.mistakes, 1, 3), `Zukunft der Sonne geschafft! ${state.mistakes ? state.mistakes + ' Fehlversuch(e).' : 'Alles auf Anhieb.'} Die Sonne wird ein Weißer Zwerg – keine Supernova.`);
        Progress.clearPart('w7', 'sonne');
      } });
    ctx.setHelp({ task: 'Zukunft der Sonne: Lebensabschnitte der Sonne und eines massereichen Sterns ordnen, Lückentext, Schicksal der Erde.' });
  });

  W7.data.sonne = { ORDERS, GAPS, MCS };
})();
