'use strict';
/* =====================================================================
   Welt 8 · Modus 5: IS-Detektiv
   Sechs Zufallsfälle: Zug, Autobahn, Lift, Flugzeug, Raumschiff, Bus,
   Ringelspiel, Labor auf der Erde. Erst entscheiden: Inertialsystem
   oder nicht? Dann begründen oder rechnen (Galilei, Scheinkraft).
   ===================================================================== */
(() => {
  const N_CASES = 6;
  const caseOf = (seed, i, type) => KKRot.isCase(type, KKRot.mulberry32(seed + 7919 * (i + 1)));
  const typesOf = seed => KKRot.isRun(KKRot.mulberry32(seed));

  function render(root, ctx) {
    const P0 = Store.data.parts['w8/is'] || {};
    let seed = Number.isInteger(P0.seed) ? P0.seed : Math.floor(Math.random() * 1e9);
    let n = clamp(Number.isInteger(P0.n) ? P0.n : 0, 0, N_CASES * 2);
    let mistakes = +P0.mistakes || 0;
    const fresh = !Number.isInteger(P0.seed);
    let steps = null, cases = [];
    const save = pos => { Store.data.parts['w8/is'] = { seed, n, mistakes, pos: pos == null && steps ? steps.index : pos }; Store.save(); };
    const area = h('div', { class: 'stack' });
    root.append(
      W8.say(W8.PROF, 'Ein **Inertialsystem (IS)** ist unbeschleunigt und dreht sich nicht – dort gilt Newton 1. Jedes System, das sich relativ zu einem IS **gleichförmig geradeaus** bewegt, ist wieder eins (Galilei: $u′ = u − v$). Wird ein System beschleunigt, braucht man darin eine **Scheinkraft** $F = m·a$ entgegen der Beschleunigung; dreht es sich, Zentrifugal- und Corioliskraft.'),
      area,
      why('**Woran erkennt man ein IS?** Ein kräftefreier Körper (z. B. eine Kugel auf glattem Boden) bleibt in Ruhe oder rollt geradlinig gleichförmig. Rollt sie ohne erkennbaren Grund los oder auf einer Kurve, ist das System beschleunigt oder dreht sich.<br>**Galilei:** Zwei Systeme, die sich gleichförmig gegeneinander bewegen, sind gleichberechtigt. Geschwindigkeiten rechnet man um mit $u′ = u − v$.<br>**Die Erde** dreht sich einmal pro Tag. Ihre Oberfläche ist darum nur näherungsweise ein IS.', 'Warum? (Inertialsystem)'));

    function caseCards(i, k) {
      // i = Fall, k = 0 Einordnen, 1 Nachfrage
      const c = cases[i];
      const head = `Fall ${i + 1} · ${c.title}`;
      return { c, head };
    }
    function liveCard(q) {
      const i = Math.floor(q / 2), k = q % 2, { c, head } = caseCards(i, k);
      const done = (first, m) => { mistakes += m || 0; next(q); };
      let card;
      if (k === 0) card = mcq({ q: c.cls.q, label: head, opts: c.cls.opts, hint: c.cls.hint, onDone: done });
      else if (c.follow.kind === 'num') card = numq({ q: c.follow.q, label: head + ' · Rechnen', unit: c.follow.unit, answer: c.follow.answer, checks: W8.checksOf(c.follow.checks), hint: c.follow.hint, solution: c.follow.solution, onDone: done });
      else card = mcq({ q: c.follow.q, label: head + ' · Begründen', opts: c.follow.opts, hint: c.follow.hint, onDone: done });
      card.insertBefore(h('div', { class: 'w8-case', html: rich(c.text) }), card.firstChild);
      return card;
    }
    function solvedCard(q) {
      const i = Math.floor(q / 2), k = q % 2, { c, head } = caseCards(i, k);
      const card = k === 0 ? W8.solvedMcq(c.cls, head) : c.follow.kind === 'num' ? W8.solvedNum(c.follow, head + ' · Rechnen') : W8.solvedMcq(c.follow, head + ' · Begründen');
      card.insertBefore(h('div', { class: 'w8-case', html: rich(c.text) }), card.firstChild);
      return card;
    }
    function next(q) {
      n = Math.max(n, q + 1);
      save();
      if (n >= N_CASES * 2) {
        if (!ctx.done()) {
          ctx.finish(starsFrom(mistakes, 1, 4), `IS-Detektiv geschafft! ${mistakes ? mistakes + ' Fehlversuch(e).' : 'Alle Fälle auf Anhieb richtig.'} Du erkennst Inertialsysteme und weißt, wann Scheinkräfte nötig sind.`);
          Progress.clearPart('w8', 'is');
        }
        steps.add(endCard(), { go: false });
        return;
      }
      steps.add(liveCard(n));
    }
    function endCard() {
      const card = qcard({ q: 'Alle Fälle gelöst! Mit neuen Zufallsfällen kannst du weiter üben.', label: 'Geschafft' });
      card.add(h('div', { class: 'row' }, h('button', { class: 'btn primary', type: 'button', onclick: () => { Sound.play('click'); restart(); } }, 'Neue Fälle')));
      askCtx(card, { solved: true }, false);
      return card;
    }
    function build(pos) {
      area.innerHTML = '';
      cases = typesOf(seed).map((t, i) => caseOf(seed, i, t));
      steps = W8.steps({ label: 'Frage', total: N_CASES * 2, onPos: p => save(p) });
      area.append(steps.el);
      for (let q = 0; q < n; q++) steps.add(solvedCard(q));
      if (n < N_CASES * 2) steps.add(liveCard(n)); else steps.add(endCard());
      steps.show(Number.isInteger(pos) ? clamp(pos, 0, steps.count - 1) : steps.count - 1, false);
      ctx.setHelp({ task: 'IS-Detektiv: Ist das ein Inertialsystem? Danach begründen oder rechnen (Galilei, Scheinkräfte).', values: {} });
    }
    function restart() {
      seed = Math.floor(Math.random() * 1e9); n = 0; mistakes = 0;
      save(0);
      build(0);
    }
    if (ctx.done() && fresh) {
      // Modus schon geschafft: zum Üben gleich neue Fälle
      n = 0; mistakes = 0;
    }
    build(P0.pos);
  }
  render.data = { N_CASES };
  registerMode('w8', 'is', render);
})();
