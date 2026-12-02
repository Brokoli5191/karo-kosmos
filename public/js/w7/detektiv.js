'use strict';
/* =====================================================================
   Welt 7 · Modus 7: Stern-Detektiv
   Zufalls-Sterne: aus λ_max die Temperatur (Wien), mit der Leuchtkraft
   die Gruppe im HRD, dann der Lebensabschnitt. Die ganze Schlusskette
   Spektrum → T → HRD → Lebensabschnitt, mit Zufallszahlen.
   ===================================================================== */
(() => {
  const S = KKStar;
  const B = S.B_HEFT;
  const TYPES = ['msSun', 'msMassive', 'redDwarf', 'giant', 'super', 'wd'];
  const GROUP_OF = { msSun: 'ms', msMassive: 'ms', redDwarf: 'ms', giant: 'giant', super: 'super', wd: 'wd' };
  const SAY = {
    msSun: 'Er verschmilzt im Kern Wasserstoff; später wird er ein Roter Riese und am Ende ein Weißer Zwerg.',
    msMassive: 'Er verschmilzt im Kern Wasserstoff, lebt aber nur kurz; am Ende steht eine Supernova.',
    redDwarf: 'Er verschmilzt sparsam Wasserstoff und bleibt länger auf der Hauptreihe, als das Universum alt ist.',
    giant: 'Sein Wasserstoff im Kern ist verbraucht; später stößt er die Hülle ab und wird ein Weißer Zwerg.',
    super: 'Ein massereicher Stern kurz vor dem Ende: Ihm steht eine Supernova bevor.',
    wd: 'Er hat keine Kernfusion mehr und kühlt als Rest eines sonnenähnlichen Sterns langsam ab.'
  };
  const FITS = {
    msSun: 'einem sonnenähnlichen Hauptreihenstern', msMassive: 'einem heißen, massereichen Hauptreihenstern (links oben)',
    redDwarf: 'einem Roten Zwerg (rechts unten auf der Hauptreihe)', giant: 'einem Roten Riesen (rechts, deutlich über der Hauptreihe)',
    super: 'einem Überriesen (ganz oben)', wd: 'einem Weißen Zwerg (links unten)'
  };
  const IS = {
    msSun: 'ein sonnenähnlicher Stern auf der Hauptreihe', msMassive: 'ein heißer, massereicher Stern auf der Hauptreihe',
    redDwarf: 'ein Roter Zwerg auf der Hauptreihe', giant: 'ein Roter Riese', super: 'ein Überriese', wd: 'ein Weißer Zwerg'
  };
  /* Ablenker, die für den jeweiligen Typ sicher falsch sind */
  const POOL = {
    msSun: ['giant', 'wd', 'super', 'redDwarf'], msMassive: ['msSun', 'giant', 'wd', 'redDwarf'], redDwarf: ['msSun', 'msMassive', 'wd', 'giant'],
    giant: ['msSun', 'msMassive', 'super', 'wd'], super: ['msSun', 'wd', 'redDwarf', 'giant'], wd: ['msSun', 'giant', 'super', 'msMassive']
  };
  const r2 = x => +x.toPrecision(2);

  /** Fall k eines Durchgangs: Typ, T, L, gegebenes λ in nm (3 gültige Stellen) */
  function makeCase(seed, k) {
    const r = W7.rng(seed * 17 + k * 104729 + 3);
    const order = TYPES.slice();
    const ro = W7.rng(seed + 11);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(ro() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const type = order[k % order.length];
    let T, L;
    const jit = () => (r() - .5) * .3;
    if (type === 'msSun') { T = W7.between(r, 5500, 6500, 100); L = r2(Math.pow(10, S.msLogL(Math.log10(T)) + jit())); }
    else if (type === 'msMassive') { T = W7.between(r, 24000, 32000, 1000); L = r2(Math.pow(10, S.msLogL(Math.log10(T)) + jit())); }
    else if (type === 'redDwarf') { T = W7.between(r, 2900, 3600, 100); L = r2(Math.pow(10, S.msLogL(Math.log10(T)) + jit())); }
    else if (type === 'giant') { T = W7.between(r, 3700, 4700, 100); L = r2(Math.pow(10, 1.8 + r() * 1.15)); }
    else if (type === 'super') { T = W7.between(r, 3400, 4200, 100); L = r2(Math.pow(10, 4.5 + r() * 1)); }
    else { T = W7.between(r, 8000, 28000, 1000); L = r2(S.lumOf(T, 0.012)); }
    const nm = +(B / T * 1e9).toPrecision(3);
    const Tans = B / (nm * 1e-9);
    const pickR = W7.rng(seed * 7 + k * 31 + 5);
    const pool = POOL[type].slice(), dis = [];
    while (dis.length < 2) dis.push(pool.splice(Math.floor(pickR() * pool.length), 1)[0]);
    return { type, T, L, nm, Tans, group: GROUP_OF[type], dis };
  }

  function questions(c) {
    const { tChecks, sciTex, BTEX } = W7.wienChecks;
    const lam = c.nm * 1e-9;
    const Lt = W7.fmtL(c.L);
    const star = { id: 'x', name: 'Der Stern', T: c.Tans, L: c.L, group: c.group };
    const q1 = {
      kind: 'num',
      q: `Ein Stern hat sein Strahlungsmaximum bei $λ_{max} = ${fmt(c.nm, 0)}\\,\\text{nm}$; seine Leuchtkraft ist $L ≈ ${plain(Lt).replace(' L☉', '')}\\,L_☉$. Welche Oberflächentemperatur hat er? Gib $T$ in K an.`,
      unit: 'K', answer: c.Tans, checks: tChecks(c.Tans, lam, 'nm'),
      hint: 'Wien: $T = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{λ_{max}}$, $λ_{max}$ vorher in Meter umrechnen.',
      solution: `Umrechnen: $λ_{max} = ${fmt(c.nm, 0)}\\,\\text{nm} = ${sciTex(lam)}\\,\\text{m}$. Wien: $T = \\frac{${BTEX}}{${sciTex(lam)}\\,\\text{m}} ≈ ${fmt(Math.round(c.Tans), 0)}\\,\\text{K}$.`,
      explain: `$T ≈ ${fmt(Math.round(c.Tans), 0)}\\,\\text{K}$ – Spektralklasse ${S.specClass(c.Tans)}.`
    };
    const Tt = W7.fmtK(r2(c.Tans));
    const q2 = {
      kind: 'mc',
      q: `Der Stern hat $T ≈$ ${Tt} und $L ≈$ ${Lt}. In welcher Gruppe des HRD liegt er?`,
      task: `Ein Stern hat eine Oberflächentemperatur von ca. ${plain(Tt)} und eine Leuchtkraft von ca. ${plain(Lt)} (L☉ = Leuchtkraft der Sonne). In welcher Gruppe des Hertzsprung-Russell-Diagramms liegt er: Hauptreihe, Riesen, Überriesen oder Weiße Zwerge?`,
      opts: ['ms', 'giant', 'super', 'wd'].map(g => ({ t: S.GROUP[g], ok: g === c.group, why: W7.data.hrd.groupWhy(star, g) })),
      hint: 'Heiß ist links, kühl rechts; oben hell, unten lichtschwach. Wo läge ein Hauptreihenstern mit dieser Temperatur?'
    };
    const opts3 = [{ t: SAY[c.type], ok: true, why: `Genau: Der Stern ist ${IS[c.type]}. ${SAY[c.type]}` }]
      .concat(c.dis.map(d => ({ t: SAY[d], why: `Das passt zu ${FITS[d]}. Dieser Stern ist aber ${IS[c.type]}.` })));
    const q3 = {
      kind: 'mc',
      q: `Der Stern ($T ≈$ ${Tt}, $L ≈$ ${Lt}) gehört zu den ${S.GROUP[c.group]}. Welche Aussage über seinen Lebensabschnitt stimmt?`,
      opts: opts3,
      hint: c.group === 'ms' ? 'Auf der Hauptreihe entscheidet die Masse über den weiteren Weg: heiß und hell heißt massereich.' : 'Was ist im Kern schon verbraucht, und was kommt als Nächstes?'
    };
    return [q1, q2, q3];
  }

  registerMode('w7', 'detektiv', (root, ctx) => {
    const N_CASES = 5;
    const P = Store.data.parts['w7/detektiv'] || {};
    const state = Number.isInteger(P.i) && P.seed && P.i < N_CASES * 3 ? { seed: P.seed, i: P.i, mistakes: P.mistakes || 0, log: P.log || [] } : { seed: W7.newSeed(), i: 0, mistakes: 0, log: [] };
    const save = () => { Store.data.parts['w7/detektiv'] = { seed: state.seed, i: state.i, mistakes: state.mistakes, log: state.log }; Store.save(); };
    save();
    const cases = Array.from({ length: N_CASES }, (_, k) => makeCase(state.seed, k));
    const Qs = cases.map(questions);

    const view = W7.hrdView();
    const qMount = h('div', { class: 'stack' });
    root.append(h('div', { class: 'w7-cq' }, h('div', { class: 'w7-split' },
      h('div', { class: 'w7-a-intro' }, profSays('Fünf unbekannte Sterne. Für jeden hast du das **Strahlungsmaximum** aus dem Spektrum und die **Leuchtkraft**. Schließ wie ein Detektiv: **Wien** liefert die Temperatur, **Temperatur und Leuchtkraft** die Lage im HRD, die **Lage** den Lebensabschnitt.', { scale: 2 })),
      h('div', { class: 'w7-a-hrd' }, view.el),
      h('div', { class: 'w7-a-tasks' }, qMount))));
    root.append(why('**Die Schlusskette:** Spektrum → $λ_{max}$ → Wien: $T = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{λ_{max}}$ → mit $L$ ins HRD → Gruppe → Lebensabschnitt.<br>Auf der **Hauptreihe** verrät die Lage die Masse: links oben massereich (kurzes Leben, Supernova), Mitte sonnenähnlich (Roter Riese, Weißer Zwerg), rechts unten Rote Zwerge (extrem langes Leben). **Riesen** und **Überriesen** haben den Wasserstoff im Kern schon verbraucht. **Weiße Zwerge** sind ausgebrannte Reste.', 'Warum? (Schlusskette)'));

    function redraw() {
      const inner = cases.map((c, k) => (state.i >= k * 3 + 2 ? W7.hrdStar(c.Tans, c.L, { r: 5.5, label: `Fall ${k + 1}`, anchor: c.Tans < 4500 ? 'end' : 'start' }) : '')).join('');
      view.draw({ regions: ['ms', 'giant', 'super', 'wd'], labels: true, inner });
    }
    const label = i => `Fall ${Math.floor(i / 3) + 1} · Schritt ${i % 3 + 1}`;
    function make(i, done) {
      const Q = Qs[Math.floor(i / 3)][i % 3];
      if (Q.kind === 'num') {
        const card = numq({ q: Q.q, label: label(i), unit: Q.unit, answer: Q.answer, rel: .02, checks: Q.checks, hint: Q.hint, solution: Q.solution, explain: Q.explain, onDone: (f, m) => done(m, { tries: W7.triesOf(card) }) });
        return card;
      }
      const card = mcq({ q: Q.q, label: label(i), opts: Q.opts, hint: Q.hint, onDone: (f, m) => { done(m, { tries: W7.triesOf(card) }); redraw(); } });
      if (Q.task) askCtx(card, { task: Q.task }, false);
      return card;
    }
    function solved(i, rec) {
      const Q = Qs[Math.floor(i / 3)][i % 3];
      if (Q.kind === 'num') return W7.solvedCard({ q: Q.q, label: label(i), answer: `T ≈ ${fmt(Math.round(Q.answer), 0)} K`, why: Q.solution, tries: rec.tries, task: Q.q + ' (Antwort in K)' });
      const right = Q.opts.find(o => o.ok);
      return W7.solvedCard({ q: Q.q, label: label(i), answer: right.t, why: right.why, tries: rec.tries, task: Q.task || Q.q });
    }
    redraw();
    W7.seq({ mount: qMount, label: 'Schritt', total: N_CASES * 3, state, save, make, solved,
      onAll: () => {
        redraw();
        ctx.finish(starsFrom(state.mistakes, 2, 4), `Stern-Detektiv geschafft! ${state.mistakes ? state.mistakes + ' Fehlversuch(e).' : 'Alles auf Anhieb.'} Spektrum, Temperatur, HRD, Lebensabschnitt – die ganze Kette sitzt.`);
        Progress.clearPart('w7', 'detektiv');
        qMount.append(h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { Store.data.parts['w7/detektiv'] = { seed: W7.newSeed(), i: 0, mistakes: 0, log: [] }; Store.save(); Router.render(); } }, 'Neue Fälle')));
      } });
    ctx.setHelp({ task: 'Stern-Detektiv: aus dem Strahlungsmaximum die Temperatur (Wien), mit der Leuchtkraft die Gruppe im Hertzsprung-Russell-Diagramm und daraus den Lebensabschnitt bestimmen.' });
  });

  W7.data.detektiv = { makeCase, questions, TYPES, SAY };
})();
