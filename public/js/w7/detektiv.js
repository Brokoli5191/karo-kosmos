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
  /* Aussagen zum Lebensabschnitt (ähnlich lang, damit die Länge nichts verrät) */
  const SAY = {
    msSun: 'Er verschmilzt im Kern Wasserstoff, wird später ein Roter Riese und am Ende ein Weißer Zwerg.',
    msMassive: 'Er verschmilzt im Kern Wasserstoff, lebt aber nur einige 10 Millionen Jahre und endet als Supernova.',
    redDwarf: 'Er verschmilzt sparsam Wasserstoff und bleibt länger auf der Hauptreihe, als das Universum alt ist.',
    giant: 'Sein Wasserstoff im Kern ist verbraucht; später stößt er die Hülle ab und wird ein Weißer Zwerg.',
    super: 'Er hat den Wasserstoff im Kern längst verbraucht, ist riesig und endet bald als Supernova.',
    wd: 'Er hat keine Kernfusion mehr und kühlt als übrig gebliebener Kern eines Sterns langsam ab.'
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
  /* „Der Stern … liegt auf der Hauptreihe / gehört zu den Riesen …“ */
  const IN_GROUP = { ms: 'liegt auf der Hauptreihe', giant: 'gehört zu den Riesen', super: 'gehört zu den Überriesen', wd: 'gehört zu den Weißen Zwergen' };
  /* Ablenker, die für den jeweiligen Typ sicher falsch sind */
  const POOL = {
    msSun: ['giant', 'wd', 'super', 'redDwarf'], msMassive: ['msSun', 'giant', 'wd', 'redDwarf'], redDwarf: ['msMassive', 'wd', 'giant', 'super'],
    giant: ['msSun', 'msMassive', 'super', 'wd'], super: ['msSun', 'wd', 'redDwarf', 'giant'], wd: ['msSun', 'giant', 'super', 'msMassive']
  };
  const r2 = x => +x.toPrecision(2);
  const N_CASES = 5;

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
    const nm = Math.round(B / T * 1e9); // ganze nm: Das gezeigte λ ist genau das λ der Lösung
    const Tans = B / (nm * 1e-9);
    const pickR = W7.rng(seed * 7 + k * 31 + 5);
    const pool = POOL[type].slice(), dis = [];
    while (dis.length < 2) dis.push(pool.splice(Math.floor(pickR() * pool.length), 1)[0]);
    return { type, T, L, nm, Tans, group: GROUP_OF[type], dis };
  }

  function questions(c) {
    const { tChecks, solT } = W7.wienChecks;
    const lam = c.nm * 1e-9;
    const Lt = W7.fmtL(c.L);
    const star = { id: 'x', name: 'Der Stern', T: r2(c.Tans), L: c.L, group: c.group };
    const q1 = {
      kind: 'num',
      q: `Ein Stern hat sein Strahlungsmaximum bei $λ_{max} = ${fmt(c.nm, 0)}\\,\\text{nm}$; seine Leuchtkraft ist $L ≈ ${plain(Lt).replace(' L☉', '')}\\,L_☉$. Welche Oberflächentemperatur hat er? Gib $T$ in K an.`,
      unit: 'K', answer: c.Tans, checks: tChecks(c.Tans, lam, 'nm'),
      hint: 'Wien: $T = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{λ_{max}}$, $λ_{max}$ vorher in Meter umrechnen.',
      solution: solT(lam, c.Tans, `${fmt(c.nm, 0)}\\,\\text{nm}`),
      explain: `$T ≈ ${fmt(Math.round(c.Tans), 0)}\\,\\text{K}$ – das ist der Temperaturbereich der Spektralklasse ${S.specClass(c.Tans)}.`
    };
    const Tt = W7.fmtK(r2(c.Tans));
    const q2 = {
      kind: 'mc',
      q: `Der Stern hat $T ≈$\u00a0${Tt} und $L ≈$\u00a0${Lt}. In welcher Gruppe des HRD liegt er?`,
      task: `Ein Stern hat eine Oberflächentemperatur von ca. ${plain(Tt)} und eine Leuchtkraft von ca. ${plain(Lt)} (L☉ = Leuchtkraft der Sonne). In welcher Gruppe des Hertzsprung-Russell-Diagramms liegt er: Hauptreihe, Riesen, Überriesen oder Weiße Zwerge?`,
      opts: ['ms', 'giant', 'super', 'wd'].map(g => ({ t: S.GROUP[g], ok: g === c.group, why: W7.data.hrd.groupWhy(star, g) })),
      hint: 'Heiß ist links, kühl rechts; oben hell, unten lichtschwach. Wo läge ein Hauptreihenstern mit dieser Temperatur?'
    };
    const opts3 = [{ t: SAY[c.type], ok: true, why: `Genau: Der Stern ist ${IS[c.type]}. ${SAY[c.type]}` }]
      .concat(c.dis.map(d => ({ t: SAY[d], why: `Das passt zu ${FITS[d]}. Dieser Stern ist aber ${IS[c.type]}.` })));
    const q3 = {
      kind: 'mc',
      q: `Der Stern ($T ≈$\u00a0${Tt}, $L ≈$\u00a0${Lt}) ${IN_GROUP[c.group]}. Welche Aussage über seinen Lebensabschnitt stimmt?`,
      task: `Ein Stern hat eine Oberflächentemperatur von ca. ${plain(Tt)} und eine Leuchtkraft von ca. ${plain(Lt)}; er ${IN_GROUP[c.group]} (im Hertzsprung-Russell-Diagramm). Welche Aussage über seinen Lebensabschnitt stimmt?`,
      opts: opts3,
      hint: c.group === 'ms' ? 'Auf der Hauptreihe entscheidet die Masse über den weiteren Weg: heiß und hell heißt massereich.' : 'Was ist im Kern schon verbraucht, und was kommt als Nächstes?'
    };
    return [q1, q2, q3];
  }

  registerMode('w7', 'detektiv', (root, ctx) => {
    const P = Store.data.parts['w7/detektiv'] || {};
    const running = Number.isInteger(P.n) && Number.isInteger(P.seed) && P.seed > 0;
    const seed = running ? P.seed : W7.newSeed();
    const cases = Array.from({ length: N_CASES }, (_, k) => makeCase(seed, k));
    const Qs = cases.map(questions);

    root.append(profSays('Fünf unbekannte Sterne. Für jeden hast du das **Strahlungsmaximum** aus dem Spektrum und die **Leuchtkraft**. Schließ wie ein Detektiv: **Wien** liefert die Temperatur, **Temperatur und Leuchtkraft** die Lage im HRD, die **Lage** den Lebensabschnitt.', { scale: 2 }));
    if (!running && ctx.done()) root.append(h('div', { class: 'note', html: rich('**Schon geschafft.** Hier sind neue Fälle zum Üben.') }));
    ctx.setHelp({ task: 'Aus dem Strahlungsmaximum eines Sterns die Temperatur bestimmen (Wien), mit der Leuchtkraft seine Gruppe im Hertzsprung-Russell-Diagramm und daraus seinen Lebensabschnitt.' });

    const view = W7.hrdView();
    let F = null;
    /* Mini-Spektrum des aktuellen Falls: Strahlungskurve mit Maximum bei λ (das λ steht auch im Fragetext) */
    const specBox = h('div', { class: 'w7-spec', 'aria-hidden': 'true' });
    function spectrum(c) {
      const lam = c.nm * 1e-9, lamMax = 3 * lam, X0 = 16, Y0 = 18, Wd = 308, Ht = 62, xl = l => X0 + Wd * l / lamMax;
      const vis = 380e-9 < lamMax ? `<rect x="${xl(380e-9).toFixed(1)}" y="${Y0 - 4}" width="${(xl(Math.min(780e-9, lamMax)) - xl(380e-9)).toFixed(1)}" height="${Ht + 4}" class="w7-visband"/>` : '';
      const xm = xl(lam).toFixed(1);
      return W7.wrap(`${vis}<line x1="${X0}" y1="${Y0 + Ht}" x2="${X0 + Wd}" y2="${Y0 + Ht}" class="st-text"/>
        <path d="${W7.curvePath(c.Tans, { x0: X0, y0: Y0, w: Wd, hgt: Ht, lamMax })}" class="st-red kk-draw" pathLength="1"/>
        <line x1="${xm}" y1="${Y0 + Ht}" x2="${xm}" y2="${Y0 - 2}" class="w7-cross-s"/>
        ${W7.txt(Math.min(+xm + 6, 220), Y0 + 8, `λ<tspan dy="3" font-size=".7em">max</tspan><tspan dy="-3"> = ${fmt(c.nm, 0)} nm</tspan>`, 'svt w7-spec-t')}
        ${W7.txt(X0 + Wd, Y0 + Ht + 14, 'Wellenlänge λ →', 'svt w7-spec-t', 'text-anchor="end"')}`, '0 0 340 100');
    }
    let specCase = -1;
    function showSpec(i) { const k = Math.floor(i / 3); if (k === specCase) return; specCase = k; specBox.innerHTML = spectrum(cases[k]); W7.fit(specBox); }
    /* Ein Fall erscheint im Diagramm, sobald seine Gruppe bestimmt ist */
    function redraw() {
      const n = F ? F.n : 0;
      const inner = cases.map((c, k) => (n >= k * 3 + 2 ? W7.hrdStar(c.Tans, c.L, { r: 5.5, label: `Fall ${k + 1}`, anchor: c.Tans < 4500 ? 'end' : 'start' }) : '')).join('');
      view.draw({ regions: ['ms', 'giant', 'super', 'wd'], labels: true, inner });
    }
    const label = i => `Fall ${Math.floor(i / 3) + 1} · Schritt ${i % 3 + 1}`;
    F = W7.flow({
      ctx, mode: 'detektiv', total: N_CASES * 3, label: 'Schritt', stars: [2, 4], review: false,
      extra: () => ({ seed }),
      again: () => ({ seed: W7.newSeed() }), againLabel: 'Neue Fälle',
      msg: m => `Stern-Detektiv geschafft! ${m ? `${m} Fehlversuch${m === 1 ? '' : 'e'}.` : 'Alles auf Anhieb.'} Spektrum, Temperatur, HRD, Lebensabschnitt – die ganze Kette sitzt.`,
      make: (i, done, api) => {
        const Q = Qs[Math.floor(i / 3)][i % 3];
        if (Q.kind === 'num') {
          const card = numq(Object.assign(W7.numOpts(Q), { label: label(i), done, doneValue: fmt(Math.round(Q.answer), 0), onDone: () => api.solved(card) }));
          return card;
        }
        const card = mcq({ q: Q.q, label: label(i), opts: Q.opts, hint: Q.hint, task: Q.task, done, onDone: () => api.solved(card) });
        return card;
      },
      onShow: i => { showSpec(i); redraw(); }
    });
    root.append(labSplit([specBox, view.el], [F.tally, F.el]));
    root.append(why('**Die Schlusskette:** Spektrum → $λ_{max}$ → Wien: $T = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{λ_{max}}$ → mit $L$ ins HRD → Gruppe → Lebensabschnitt.<br>Auf der **Hauptreihe** verrät die Lage die Masse: links oben massereich (kurzes Leben, Supernova), Mitte sonnenähnlich (Roter Riese, Weißer Zwerg), rechts unten Rote Zwerge (extrem langes Leben). **Riesen** und **Überriesen** haben den Wasserstoff im Kern schon verbraucht. **Weiße Zwerge** sind ausgebrannte Reste.', 'Warum? (Schlusskette)'));
    F.persist();
    redraw();
  });

  W7.data.detektiv = { makeCase, questions, TYPES, SAY, IN_GROUP, N_CASES };

  /* Wiederholung (Welt 10): Schritt 1 (Temperatur aus λ_max) als Generator – makeCase und questions wie im Modus, Fall 0 eines
     neuen Seeds (der Sterntyp ist je Seed gemischt). Schritt 2 und 3 sind Zufalls-Multiple-Choice: nicht im Pool. */
  if (typeof registerReview === 'function') registerReview('w7', {
    num: [{ m: 'detektiv', key: 'temperatur', gen: () => W7.numOpts(questions(makeCase(W7.newSeed(), 0))[0]) }]
  });
})();
