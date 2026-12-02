'use strict';
/* =====================================================================
   Welt 8 · Modus 7: Rechen-Trainer
   Sechs Aufgaben mit Zufallszahlen (ω, v, Galilei, Kurve, Kettenkarussell,
   Coriolis). Je Aufgabe zuerst die passende Formel wählen, dann rechnen –
   mit Einheiten und gezielten Rückmeldungen zu typischen Fehlern.
   ===================================================================== */
(() => {
  const TYPES = KKRot.CALC_TYPES;
  const taskOf = (seed, i) => KKRot.calcTask(TYPES[i], KKRot.mulberry32(seed + 104729 * (i + 1)));

  function render(root, ctx) {
    const P0 = Store.data.parts['w8/rechnen'] || {};
    let seed = Number.isInteger(P0.seed) ? P0.seed : Math.floor(Math.random() * 1e9);
    let n = clamp(Number.isInteger(P0.n) ? P0.n : 0, 0, TYPES.length * 2);
    let mistakes = +P0.mistakes || 0;
    let steps = null, tasks = [];
    const save = pos => { Store.data.parts['w8/rechnen'] = { seed, n, mistakes, pos: pos == null && steps ? steps.index : pos }; Store.save(); };
    const area = h('div', { class: 'stack' });
    root.append(
      W8.say(W8.PROF, 'Bei jeder Aufgabe wählst du zuerst die passende **Formel**, dann rechnest du. Achte auf die Einheiten: $T$ in Sekunden, km/h durch 3,6, Radius statt Durchmesser. Eingaben wie „18 km/h“ oder „1,2·10^-5“ werden verstanden.'),
      area,
      why('**Die Formeln dieser Welt:** $ω = \\frac{2π}{T}$ · $v = ω·r = \\frac{2π·r}{T}$ · $F = \\frac{m·v^2}{r} = m·ω^2·r$ · $F = 2·m·v·ω$ (Coriolis, nur für $v ⟂ ω$) · $u′ = u − v$ (Galilei) · $ω_{Erde} = 7{,}27·10^{−5}\\,\\text{1/s}$.<br>**Typische Fehler:** $T$ in Minuten gelassen, km/h nicht umgerechnet, Durchmesser statt Radius, Faktor 2 bei Coriolis vergessen, $ω$ statt $ω^2$.', 'Formeln und Fallen'));

    function liveCard(q) {
      const i = Math.floor(q / 2), T = tasks[i];
      const done = (first, m) => { mistakes += m || 0; next(q); };
      if (q % 2 === 0) return mcq({ q: T.formula.q, label: `Aufgabe ${i + 1} · ${T.title} · Formel`, opts: T.formula.opts, hint: T.formula.hint, onDone: done });
      return numq({ q: T.q, label: `Aufgabe ${i + 1} · ${T.title} · Rechnen`, unit: T.unit, answer: T.answer, checks: W8.checksOf(T.checks), hint: T.hint, solution: T.solution, onDone: done });
    }
    function solvedCard(q) {
      const i = Math.floor(q / 2), T = tasks[i];
      return q % 2 === 0 ? W8.solvedMcq(T.formula, `Aufgabe ${i + 1} · ${T.title} · Formel`) : W8.solvedNum(T, `Aufgabe ${i + 1} · ${T.title} · Rechnen`);
    }
    function endCard() {
      const card = qcard({ q: 'Alle sechs Aufgaben gerechnet! Mit neuen Zufallszahlen kannst du weiter üben.', label: 'Geschafft' });
      card.add(h('div', { class: 'row' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { Sound.play('click'); restart(); } }, 'Neue Zahlen')));
      askCtx(card, { solved: true }, false);
      return card;
    }
    function next(q) {
      n = Math.max(n, q + 1);
      save();
      if (n >= TYPES.length * 2) {
        if (!ctx.done()) {
          ctx.finish(starsFrom(mistakes, 1, 4), `Rechen-Trainer geschafft! ${mistakes ? mistakes + ' Fehlversuch(e).' : 'Alles auf Anhieb richtig.'} Formel wählen, Einheiten umrechnen, rechnen – das sitzt.`);
          Progress.clearPart('w8', 'rechnen');
        }
        steps.add(endCard());
        return;
      }
      steps.add(liveCard(n));
    }
    function build(pos) {
      area.innerHTML = '';
      tasks = TYPES.map((_, i) => taskOf(seed, i));
      steps = W8.steps({ label: 'Schritt', total: TYPES.length * 2, onPos: p => save(p) });
      area.append(steps.el);
      for (let q = 0; q < n; q++) steps.add(solvedCard(q));
      steps.add(n < TYPES.length * 2 ? liveCard(n) : endCard());
      steps.show(Number.isInteger(pos) ? clamp(pos, 0, steps.count - 1) : steps.count - 1, false);
      ctx.setHelp({ task: 'Rechen-Trainer zu Kreisbewegung, Zentripetalkraft, Coriolis und Galilei: erst Formel wählen, dann rechnen.', values: {} });
    }
    function restart() { seed = Math.floor(Math.random() * 1e9); n = 0; mistakes = 0; save(0); build(0); }
    build(P0.pos);
  }
  registerMode('w8', 'rechnen', render);
})();
