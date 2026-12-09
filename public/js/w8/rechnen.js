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
  /** Zahlenfrage zu einer gezogenen Aufgabe (numq-Optionen; Modus und Wiederholungs-Pool bauen sie gleich) */
  const numOf = T => ({ q: T.q, unit: T.unit, answer: T.answer, checks: W8.checksOf(T.checks), hint: T.hint, solution: T.solution });

  function render(root, ctx) {
    const P0 = Store.data.parts['w8/rechnen'] || {};
    // Zufallszahlen: der Zwischenstand merkt sich den Startwert; nach „Fertig“ gibt es neue Zahlen
    const seed = Number.isInteger(P0.seed) && Number.isInteger(P0.n) ? P0.seed : Math.floor(Math.random() * 1e9);
    const tasks = TYPES.map((_, i) => taskOf(seed, i));
    ctx.setHelp({ task: 'Rechenaufgaben zu Kreisbewegung, Zentripetalkraft, Corioliskraft und Galilei-Transformation: erst die passende Formel wählen, dann rechnen.', values: {} });

    function make(j, done, next) {
      const i = Math.floor(j / 2), T = tasks[i];
      if (j % 2 === 0) {
        const card = mcq({ q: T.formula.q, label: 'Formel', opts: T.formula.opts, hint: T.formula.hint, done, onDone: () => next(),
          task: `${plain(T.q)} Frage dazu: ${plain(T.formula.q)}` });
        W8.scene(card, `Aufgabe ${i + 1}: ${T.title}`, rich(T.q));
        return W8.own(card);
      }
      return W8.own(numq(Object.assign(numOf(T), { label: 'Rechnen', done, onDone: (first, m, shown) => next(shown) })));
    }
    const F = W8.flow({
      ctx, mode: 'rechnen', total: TYPES.length * 2, label: 'Frage', stars: [1, 4], review: false, again: 'Neue Zahlen',
      extra: () => ({ seed }), make,
      msg: m => `Rechen-Trainer geschafft! ${m ? `${m} Fehlversuch${m === 1 ? '' : 'e'}.` : 'Alles auf Anhieb richtig.'} Formel wählen, Einheiten umrechnen, rechnen – das sitzt.`
    });
    root.append(
      W8.say(W8.PROF, 'Bei jeder Aufgabe wählst du zuerst die passende **Formel**, dann rechnest du. Achte auf die Einheiten: $T$ in Sekunden, km/h durch 3,6, Radius statt Durchmesser. Eingaben wie „18 km/h“ oder „1,2·10^-5“ werden verstanden.'),
      F.tally, F.el,
      why('**Die Formeln dieser Welt:** $ω = \\frac{2π}{T}$ · $v = ω·r = \\frac{2π·r}{T}$ · $F = \\frac{m·v^2}{r} = m·ω^2·r$ · $F = 2·m·v·ω$ (Coriolis, nur für $v ⟂ ω$) · $u′ = u − v$ (Galilei) · $ω_{Erde} = 7{,}27·10^{−5}\\,\\text{1/s}$.<br>**Typische Fehler:** $T$ in Minuten gelassen, km/h nicht umgerechnet, Durchmesser statt Radius, Faktor 2 bei Coriolis vergessen, $ω$ statt $ω^2$.', 'Formeln und Fallen'));
    // Gleich beim ersten Mal speichern: Ein Neuladen bringt dieselben Zahlen zurück
    if (!Number.isInteger(P0.n)) F.persist();
  }
  registerMode('w8', 'rechnen', render);

  /* Wiederholungs-Pool (Welt 10): die Formelwahl-Fragen (KKRot.FORMULA) und je Aufgabentyp ein Generator,
     der wie der Modus einen neuen Startwert zieht (taskOf) – neue Zahlen und der passende Lösungsweg */
  if (typeof registerReview === 'function') registerReview('w8', {
    mcq: Object.values(KKRot.FORMULA),
    num: TYPES.map((type, i) => ({ m: 'rechnen', key: type, gen: () => numOf(taskOf(Math.floor(Math.random() * 1e9), i)) }))
  });
})();
