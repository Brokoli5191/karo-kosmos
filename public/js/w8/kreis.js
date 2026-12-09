'use strict';
/* =====================================================================
   Welt 8 · Modus 3: Kreis-Puzzle (Herleitung)
   (a) v = 2πr/T = ω·r   (b) F = m·v²/r = m·ω²·r   (c) Lückentext Satz für Satz
   (d) Bonus: warum a = v²/r (freiwillig, kostet keine Sterne).
   Schritte, die nicht aufeinander aufbauen, dürfen vertauscht stehen (free).
   ===================================================================== */
(() => {
  /* steps in richtiger Reihenfolge; deps = worauf ein Schritt aufbaut (für die Tests: free deckt genau diese Freiheit ab) */
  const PUZZLES = [
    { key: 'v', m: 'kreis', tab: 'v = ω·r', title: 'Bahngeschwindigkeit: $v = ω·r$',
      q: 'Wie kommt man auf die Bahngeschwindigkeit $v = ω·r$? Bring die Schritte in eine Reihenfolge, in der jeder Schritt nur verwendet, was vorher schon dasteht.',
      task: 'Ein Körper läuft auf einem Kreis mit Radius r einmal in der Umlaufdauer T herum. Herleitung, dass seine Bahngeschwindigkeit v = ω·r ist: Bringe die Schritte in eine Reihenfolge, in der jeder Schritt nur verwendet, was vorher schon dasteht.',
      ok: 'Vom Umfang über die Umlaufdauer zu $v = ω·r$. Ob $v$ oder $ω$ zuerst kommt, ist egal – beide brauchen nur den Umlauf.',
      free: [[1, 2]],
      steps: [
        { t: 'Bei einem Umlauf legt der Körper den Kreisumfang $s = 2π·r$ zurück, und er braucht dafür die Umlaufdauer $T$.', deps: [], need: 'Am Anfang steht, was bei einem Umlauf passiert: Weg $2π·r$ in der Zeit $T$.' },
        { t: 'Geschwindigkeit ist Weg durch Zeit: $v = \\frac{s}{T} = \\frac{2π·r}{T}$.', deps: [0], need: 'Für $v = \\frac{s}{T}$ müssen der Weg $s = 2π·r$ und die Zeit $T$ eines Umlaufs schon dastehen.' },
        { t: 'In der Zeit $T$ überstreicht der Radius den vollen Winkel $2π$: $ω = \\frac{2π}{T}$ (Einheit 1/s).', deps: [0], need: '$ω = \\frac{2π}{T}$ braucht die Umlaufdauer $T$ – die muss vorher eingeführt sein.' },
        { t: 'Umsortieren: $v = \\frac{2π}{T}·r = ω·r$.', deps: [1, 2], need: 'Für diesen Schritt müssen $v = \\frac{2π·r}{T}$ und $ω = \\frac{2π}{T}$ schon dastehen.' },
        { t: 'Einheiten-Probe: $\\text{1/s}·\\text{m} = \\text{m/s}$ – passt zu einer Geschwindigkeit.', deps: [3], need: 'Die Probe kommt am Schluss, wenn $v = ω·r$ dasteht.' }
      ] },
    { key: 'f', m: 'kreis', tab: 'F = m·ω²·r', title: 'Zentripetalkraft: $F = m·ω^2·r$',
      q: 'Wie wird aus $F = \\frac{m·v^2}{r}$ die Form $F = m·ω^2·r$? Bring die Schritte in eine Reihenfolge, in der jeder Schritt nur verwendet, was vorher schon dasteht.',
      task: 'Ein Körper (Masse m) bewegt sich auf einem Kreis mit Radius r mit der Winkelgeschwindigkeit ω. Herleitung: Aus der Zentripetalkraft F = m·v²/r und v = ω·r folgt F = m·ω²·r. Bringe die Schritte in eine Reihenfolge, in der jeder Schritt nur verwendet, was vorher schon dasteht.',
      ok: 'Einsetzen, quadrieren, kürzen: $F = m·ω^2·r$.',
      free: [[0, 1]],
      steps: [
        { t: 'Damit ein Körper auf der Kreisbahn bleibt, braucht er im Inertialsystem die Zentripetalkraft $F = \\frac{m·v^2}{r}$ zur Mitte.', deps: [], need: '' },
        { t: 'Für die Bahngeschwindigkeit gilt $v = ω·r$.', deps: [], need: '' },
        { t: 'Einsetzen: $F = \\frac{m·(ω·r)^2}{r}$. **| quadrieren**', deps: [0, 1], need: 'Einsetzen geht erst, wenn $F = \\frac{m·v^2}{r}$ und $v = ω·r$ beide dastehen.' },
        { t: 'Mit $(ω·r)^2 = ω^2·r^2$: $F = \\frac{m·ω^2·r^2}{r}$. **| kürzen durch r**', deps: [2], need: 'Quadrieren kannst du erst, wenn $(ω·r)^2$ eingesetzt dasteht.' },
        { t: 'Ergebnis: $F = m·ω^2·r$.', deps: [3], need: 'Das Ergebnis folgt erst nach dem Kürzen durch $r$.' }
      ] },
    { key: 'b', bonus: true, tab: 'Bonus', title: 'Bonus: Warum $F = \\frac{m·v^2}{r}$?',
      q: 'Bonus (freiwillig): Warum ist die Beschleunigung bei der Kreisbewegung $a = \\frac{v^2}{r}$ und zeigt zur Mitte? Bring die Schritte in eine Reihenfolge, in der jeder Schritt nur verwendet, was vorher schon dasteht.',
      task: 'Gleichförmige Kreisbewegung (Betrag v, Radius r, Winkelgeschwindigkeit ω). Herleitung, dass die Beschleunigung a = v²/r ist und zur Mitte zeigt: Bringe die Schritte in eine Reihenfolge, in der jeder Schritt nur verwendet, was vorher schon dasteht.',
      ok: 'Der Geschwindigkeitspfeil dreht sich – das braucht $a = \\frac{v^2}{r}$ zur Mitte.',
      free: [],
      steps: [
        { t: 'Der Betrag $v$ bleibt gleich, aber der Geschwindigkeitspfeil dreht sich mit: in der Zeit $Δt$ um den Winkel $Δφ = ω·Δt$.', deps: [], need: 'Am Anfang steht, was sich bei der Kreisbewegung ändert: die Richtung des Geschwindigkeitspfeils.' },
        { t: 'Für kleine Winkel ändert sich der Pfeil um $Δv ≈ v·Δφ$ (Bogen ≈ Sehne). Die Änderung zeigt zur Kreismitte.', deps: [0], need: 'Zuerst muss klar sein, um welchen Winkel $Δφ$ sich der Pfeil dreht.' },
        { t: 'Beschleunigung: $a = \\frac{Δv}{Δt} = \\frac{v·ω·Δt}{Δt} = v·ω$.', deps: [1], need: 'Für $a = \\frac{Δv}{Δt}$ braucht es zuerst $Δv ≈ v·Δφ$.' },
        { t: 'Mit $ω = \\frac{v}{r}$ (aus $v = ω·r$): $a = \\frac{v^2}{r} = ω^2·r$.', deps: [2], need: 'Einsetzen von $ω = \\frac{v}{r}$ geht erst, wenn $a = v·ω$ dasteht.' },
        { t: 'Newton 2: $F = m·a = \\frac{m·v^2}{r}$, zur Mitte.', deps: [3], need: 'Newton 2 kommt am Schluss, wenn $a$ bekannt ist.' }
      ] }
  ];

  /* Lückentext, Satz für Satz (eine Frage pro Screen); q und task stehen in jedem Satz (gapq-Optionen, auch für den Wiederholungs-Pool) */
  const GAP_Q = 'Ergänze die Lücken im Satz.';
  const GAP_TASK = 'Lückentext zur Kreisbewegung: Ein Körper läuft auf einem Kreis mit Radius r in der Umlaufdauer T herum.';
  const GAPS = [
    { m: 'kreis', q: GAP_Q, task: GAP_TASK, text: 'Bei einem Umlauf legt ein Körper auf dem Kreis den Weg [0] in der Zeit [1] zurück. Seine Bahngeschwindigkeit ist $v =$ [2].',
      gaps: [
        { opts: ['$2π·r$', '$π·r^2$', '$2·r$'], ok: 0, why: 'Ein Umlauf ist der Umfang $2π·r$ ($π·r^2$ ist die Kreisfläche, $2r$ der Durchmesser).' },
        { opts: ['$T$', '$ω$', '$2π$'], ok: 0, why: 'Die Umlaufdauer $T$ ist die Zeit für einen Umlauf.' },
        { opts: ['$\\frac{2π·r}{T}$', '$\\frac{T}{2π·r}$', '$2π·r·T$'], ok: 0, why: 'Weg durch Zeit: $v = \\frac{2π·r}{T}$.' }
      ] },
    { m: 'kreis', q: GAP_Q, task: GAP_TASK, text: 'Die Winkelgeschwindigkeit ist $ω =$ [0], ihre Einheit ist [1]. Damit gilt $v =$ [2].',
      gaps: [
        { opts: ['$\\frac{2π}{T}$', '$2π·T$', '$\\frac{T}{2π}$'], ok: 0, why: 'Voller Winkel $2π$ in der Zeit $T$: $ω = \\frac{2π}{T}$.' },
        { opts: ['1/s', 'm/s', 'm'], ok: 0, why: 'Winkel im Bogenmaß (ohne Einheit) durch Zeit: 1/s.' },
        { opts: ['$ω·r$', '$\\frac{ω}{r}$', '$ω·r^2$'], ok: 0, why: '$v = \\frac{2π}{T}·r = ω·r$.' }
      ] },
    { m: 'kreis', q: GAP_Q, task: GAP_TASK, text: 'Im Inertialsystem braucht der Körper eine resultierende Kraft zur [0], die Zentripetalkraft $F =$ [1].',
      gaps: [
        { opts: ['Mitte', 'Seite', 'Außenseite'], ok: 0, why: 'Die Zentripetalkraft zeigt zur Kreismitte.' },
        { opts: ['$m·ω^2·r$', '$m·ω·r$', '$\\frac{m·ω^2}{r}$'], ok: 0, why: '$F = \\frac{m·v^2}{r}$ mit $v = ω·r$ ergibt $m·ω^2·r$.' }
      ] },
    { m: 'kreis', q: GAP_Q, task: GAP_TASK, text: 'Im mitrotierenden System ruht der Körper. Dort beschreibt man eine gleich große Kraft nach außen, die [0] – eine [1].',
      gaps: [
        { opts: ['Zentrifugalkraft', 'Zentripetalkraft', 'Corioliskraft'], ok: 0, why: 'Nach außen, nur im mitrotierenden System: die Zentrifugalkraft. Coriolis wirkt nur auf Körper, die sich im rotierenden System bewegen.' },
        { opts: ['Scheinkraft', 'Gegenkraft', 'Gewichtskraft'], ok: 0, why: 'Sie hat keinen Verursacher: eine Scheinkraft. Eine Gegenkraft (Newton 3) würde auf einen anderen Körper wirken.' }
      ] }
  ];
  const REQUIRED = ['v', 'f', 'gaps'];

  function render(root, ctx) {
    const KEY = 'w8/kreis';
    const part = () => Store.data.parts[KEY] || {};
    // Zwischenstand = Zahl der Fehlversuche ist gespeichert. Fertig und ohne Zwischenstand: alles gelöst ansehen.
    const has = Number.isFinite(part().mistakes);
    const readOnly = !has && ctx.done();
    let mistakes = has ? Math.max(0, Math.floor(part().mistakes)) : 0, ended = false;
    const put = o => { if (ended || readOnly) return; Store.data.parts[KEY] = Object.assign({}, part(), { mistakes }, o); Store.save(); };
    const isDone = k => readOnly ? k !== 'b' : !!part()[k];
    const tally = h('p', { class: 'muted w8-tally', 'aria-live': 'polite' });
    const showTally = () => { tally.textContent = readOnly ? 'Schon geschafft: Alles ist gelöst und lässt sich hier ansehen.' : mistakes ? `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'}` : 'Noch kein Fehler.'; };
    const miss = d => { if (!d || ended || readOnly) return; mistakes += d; showTally(); put({}); };

    const tabDefs = [PUZZLES[0], PUZZLES[1], { key: 'gaps', tab: 'Lückentext' }, PUZZLES[2]];
    const t0 = Number.isInteger(part().tab) ? clamp(part().tab, 0, tabDefs.length - 1) : 0;
    const tabBar = tabs(tabDefs.map(d => ({ label: d.tab, done: isDone(d.key) })), i => { put({ tab: i }); show(i); }, t0);
    const body = h('div', { class: 'stack' });
    const end = h('div', { class: 'stack-s' });
    root.append(
      h('p', { class: 'muted', html: rich('Zwei kurze Herleitungen der Kreisbewegung und ein Lückentext. Der Bonus erklärt, woher $\\frac{m·v^2}{r}$ kommt – freiwillig, er kostet keine Sterne.') }),
      tabBar, tally, body, end);
    showTally();
    ctx.setHelp({ task: 'Kreisbewegung: Herleitung von v = ω·r und F = m·ω²·r (Zentripetalkraft), dazu Zentrifugalkraft als Scheinkraft im mitrotierenden System.', values: {} });

    /** Fertig-Knopf, sobald v, F und der Lückentext gelöst sind (der Bonus ist nie Pflicht) */
    function updateEnd(fresh = false) {
      end.innerHTML = '';
      if (readOnly) {
        end.append(h('div', { class: 'note stack-s' }, h('div', { html: rich('**Alles gelöst.** Du kannst jede Herleitung nochmal ansehen und dazu Claude fragen.') }),
          h('div', { class: 'row' }, h('button', { class: 'btn small', type: 'button', onclick: restart }, 'Nochmal von vorne'))));
        return;
      }
      if (!REQUIRED.every(isDone)) return;
      const fin = h('button', { class: 'btn primary', type: 'button' }, 'Fertig');
      fin.addEventListener('click', () => {
        if (ended) return;
        ended = true; fin.disabled = true;
        ctx.finish(starsFrom(mistakes, 1, 4), 'Herleitung sitzt: $v = ω·r$ und $F = \\frac{m·v^2}{r} = m·ω^2·r$. Die Zentripetalkraft steht jetzt im Formelheft.');
        Progress.clearPart('w8', 'kreis');
      });
      end.append(h('div', { class: 'note stack-s' }, h('div', { html: rich('**Pflichtteil geschafft.** Der Bonus ist freiwillig.') }), h('div', { class: 'row' }, fin)));
      if (fresh) setTimeout(() => fin.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' }), 60);
    }
    function restart() { Sound.play('click'); Store.data.parts[KEY] = { mistakes: 0, tab: 0 }; Store.save(); Router.render(); }
    function markDone(k, i) {
      put({ [k]: true });
      tabBar.markDone(i);
      updateEnd(true);
    }
    const goBtn = (i, text, cls = 'btn') => h('button', { class: cls, type: 'button', onclick: () => { Sound.play('click'); tabBar.select(i); put({ tab: i }); show(i); } }, text);
    function show(i) {
      body.innerHTML = '';
      const d = tabDefs[i];
      if (d.key === 'gaps') gapText(i); else orderPuzzle(d, i);
    }

    function orderPuzzle(O, tabIdx) {
      const done = isDone(O.key);
      const nextRow = () => (O.bonus ? null : h('div', { class: 'row' }, goBtn(tabIdx + 1, 'Weiter: ' + tabDefs[tabIdx + 1].tab, 'btn primary')));
      const card = orderq({
        q: O.q, label: O.bonus ? 'Bonus' : 'Herleitung', steps: O.steps, free: O.free, task: O.task, done, okText: O.ok,
        onMiss: () => { if (!O.bonus) miss(1); }, // Bonus-Fehler kosten keine Sterne
        onSolved: () => { card.add(nextRow()); if (O.bonus) { put({ b: true }); tabBar.markDone(tabIdx); } else markDone(O.key, tabIdx); }
      });
      if (done) card.add(nextRow());
      body.append(h('div', { class: 'sheet lined stack' }, h('h2', { class: 'ink', html: rich(O.title) }), card),
        why(O.bonus
          ? '**Bonus:** Diese Herleitung ist nicht Pflicht. Sie zeigt, warum die Kraft zur Mitte $\\frac{m·v^2}{r}$ groß sein muss: Der Geschwindigkeitspfeil dreht sich dauernd, und dafür braucht es eine Beschleunigung zur Mitte.'
          : '**Vorgehen:** Jeder Schritt darf nur verwenden, was vorher schon dasteht. Schritte, die nicht aufeinander aufbauen, dürfen in beliebiger Reihenfolge stehen.'));
    }

    function gapText(tabIdx) {
      const p0 = part();
      const F = qFlow({
        label: 'Satz', total: GAPS.length,
        solved: isDone('gaps') ? GAPS.length : clamp(Math.floor(+p0.gn || 0), 0, GAPS.length), at: Number.isInteger(p0.gat) ? p0.gat : null,
        save: ({ n, at }) => put({ gn: n, gat: at }),
        make: (i, done, next) => gapq({ q: GAPS[i].q, text: GAPS[i].text, gaps: GAPS[i].gaps, task: GAPS[i].task, done,
          onMiss: (m, add) => miss(add), onSolved: () => next() }),
        onAll: (last, fresh) => {
          last.add(h('div', { class: 'note', html: rich('**Alles richtig!** Kreisbewegung in Worten und Formeln: $v = ω·r$, $F = m·ω^2·r$, und die Zentrifugalkraft gibt es nur mitrotierend.') }));
          if (fresh) markDone('gaps', tabIdx);
        }
      });
      body.append(h('div', { class: 'sheet lined stack' }, h('h2', { class: 'ink' }, 'Lückentext'), h('p', { class: 'muted' }, 'Satz für Satz: Lücke antippen, im Wortkasten wählen, dann prüfen.'), F.el));
    }

    show(t0);
    updateEnd(false);
  }
  render.data = { PUZZLES, GAPS };
  registerMode('w8', 'kreis', render);

  /* Wiederholungs-Pool (Welt 10): die zwei Pflicht-Herleitungen (der Bonus bleibt freiwillig im Modus) und die
     Lückentext-Sätze, die allein verständlich sind (Satz 4 baut mit „gleich große Kraft“ auf Satz 3 auf) */
  if (typeof registerReview === 'function') registerReview('w8', {
    order: PUZZLES.filter(P => !P.bonus),
    gap: GAPS.slice(0, 3)
  });
})();
