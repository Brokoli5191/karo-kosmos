'use strict';
/* =====================================================================
   Welt 8 · Modus 5: IS-Detektiv
   Sechs Zufallsfälle: Zug, Autobahn, Lift, Flugzeug, Raumschiff, Bus,
   Ringelspiel, Labor auf der Erde. Erst entscheiden: Inertialsystem
   oder nicht? Dann begründen oder rechnen (Galilei, Scheinkraft).
   Eine Frage pro Screen; der Fall steht oben in jeder Karte.
   ===================================================================== */
(() => {
  const N_CASES = 6;
  const caseOf = (seed, i, type) => KKRot.isCase(type, KKRot.mulberry32(seed + 7919 * (i + 1)));
  const typesOf = seed => KKRot.isRun(KKRot.mulberry32(seed));
  /** Rechen-Nachfrage eines Falls als numq-Optionen (Modus und Wiederholungs-Pool bauen sie gleich) */
  const numOf = f => ({ q: f.q, unit: f.unit, answer: f.answer, checks: W8.checksOf(f.checks), hint: f.hint, solution: f.solution });

  function render(root, ctx) {
    const P0 = Store.data.parts['w8/is'] || {};
    // Zufallsfälle: der Zwischenstand merkt sich den Startwert; nach „Fertig“ gibt es neue Fälle
    const seed = Number.isInteger(P0.seed) && Number.isInteger(P0.n) ? P0.seed : Math.floor(Math.random() * 1e9);
    const cases = typesOf(seed).map((t, i) => caseOf(seed, i, t));
    ctx.setHelp({ task: 'Ist ein Bezugssystem ein Inertialsystem? Danach begründen oder rechnen (Galilei-Transformation, Scheinkräfte in beschleunigten Systemen).', values: {} });

    function make(j, done, next) {
      const i = Math.floor(j / 2), c = cases[i];
      let card;
      if (j % 2 === 0) card = mcq({ q: c.cls.q, label: 'Einordnen', opts: c.cls.opts, hint: c.cls.hint, done, onDone: () => next() });
      else if (c.follow.kind === 'num') card = numq(Object.assign(numOf(c.follow), { label: 'Rechnen', done, onDone: (first, m, shown) => next(shown) }));
      else card = mcq({ q: c.follow.q, label: 'Begründen', opts: c.follow.opts, hint: c.follow.hint, done, onDone: () => next() });
      W8.scene(card, `Fall ${i + 1}: ${c.title}`, rich(c.text));
      return W8.own(card);
    }
    const F = W8.flow({
      ctx, mode: 'is', total: N_CASES * 2, label: 'Frage', stars: [1, 4], review: false, again: 'Neue Fälle',
      extra: () => ({ seed }), make,
      msg: m => `IS-Detektiv geschafft! ${m ? `${m} Fehlversuch${m === 1 ? '' : 'e'}.` : 'Alle Fälle auf Anhieb richtig.'} Du erkennst Inertialsysteme und weißt, wann Scheinkräfte nötig sind.`
    });
    root.append(
      W8.say(W8.PROF, 'Ein **Inertialsystem (IS)** ist unbeschleunigt und dreht sich nicht – dort gilt Newton 1. Jedes System, das sich relativ zu einem IS **gleichförmig geradeaus** bewegt, ist wieder eins (Galilei: $u′ = u − v$). Wird ein System beschleunigt, braucht man darin eine **Scheinkraft** $F = m·a$ entgegen der Beschleunigung; dreht es sich, Zentrifugal- und Corioliskraft.'),
      F.tally, F.el,
      why('**Woran erkennt man ein IS?** Ein kräftefreier Körper (z. B. eine Kugel auf glattem Boden) bleibt in Ruhe oder rollt geradlinig gleichförmig. Rollt sie ohne erkennbaren Grund los oder auf einer Kurve, ist das System beschleunigt oder dreht sich.<br>**Galilei:** Zwei Systeme, die sich gleichförmig gegeneinander bewegen, sind gleichberechtigt. Geschwindigkeiten rechnet man um mit $u′ = u − v$.<br>**Die Erde** dreht sich einmal pro Tag. Ihre Oberfläche ist darum nur näherungsweise ein IS.', 'Warum? (Inertialsystem)'));
    // Gleich beim ersten Mal speichern: Ein Neuladen bringt dieselben Fälle zurück
    if (!Number.isInteger(P0.n)) F.persist();
  }
  render.data = { N_CASES };
  registerMode('w8', 'is', render);

  /* Wiederholungs-Pool (Welt 10): die Fälle ohne Zufallszahlen (Frage und Nachfrage) und je Fall mit
     Rechen-Nachfrage ein Generator, der wie der Modus einen neuen Startwert zieht (caseOf).
     Die übrigen Fragen tragen Zufallszahlen im Text: Für Multiple Choice gibt es keine Generatoren. */
  const NUM_TYPES = KKRot.IS_TYPES.filter(t => KKRot.isCase(t, KKRot.mulberry32(1)).follow.kind === 'num');
  if (typeof registerReview === 'function') registerReview('w8', {
    mcq: [].concat(...Object.values(KKRot.IS_FIXED).map(c => [c.cls, c.follow])),
    num: NUM_TYPES.map(type => ({ m: 'is', key: type, gen: () => numOf(caseOf(Math.floor(Math.random() * 1e9), 0, type).follow) }))
  });
})();
