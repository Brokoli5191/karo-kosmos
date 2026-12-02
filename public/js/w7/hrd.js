'use strict';
/* =====================================================================
   Welt 7 · Modus 4: HRD-Sortierspiel
   Sterne mit Steckbrief ins HRD setzen (Tippen/Klicken, Ziehen oder
   Pfeiltasten), dann die Gruppe erkennen. Erkannte Gruppen erscheinen
   im Diagramm. Zum Schluss: gleich heiß, aber heller heißt größer.
   ===================================================================== */
(() => {
  const S = KKStar;
  const TOL_T = 0.09, TOL_L = 0.75;   // erlaubte Abweichung in Zehnerpotenzen (log T, log L)
  const byId = id => S.STARS.find(s => s.id === id);
  const nameOf = (s, cap = false) => (s.id === 'sonne' ? (cap ? 'Die Sonne' : 'die Sonne') : s.name);
  const GROUP_OPTS = ['ms', 'giant', 'super', 'wd'];

  /** Sternauswahl eines Durchgangs: Sonne zuerst, dann 2 Hauptreihe, 1 Weißer Zwerg, 2 Riesen, 2 Überriesen (gemischt) */
  function pickStars(seed) {
    const r = W7.rng(seed);
    const take = (ids, n) => { const a = ids.slice(), out = []; while (out.length < n) out.push(a.splice(Math.floor(r() * a.length), 1)[0]); return out; };
    const rest = [...take(['siriusA', 'wega', 'proxima', 'barnard'], 2), ...take(['siriusB', 'procyonB'], 1), ...take(['aldebaran', 'arktur'], 1), ...take(['beteigeuze', 'antares', 'rigel', 'deneb'], 2)];
    for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
    return ['sonne', ...rest];
  }

  /* ---------- Texte ---------- */
  function tBracket(T) {
    const t = [40000, 20000, 10000, 5000, 2500];
    if (T > t[0]) return 'links vom Strich 40 000';
    for (let i = 0; i < t.length - 1; i++) if (T <= t[i] && T >= t[i + 1]) return `zwischen den Strichen ${fmt(t[i], 0)} und ${fmt(t[i + 1], 0)}`;
    return 'ganz rechts';
  }
  function lBracket(L) {
    const lg = Math.log10(L);
    const lab = e => (e === 0 ? '1' : `10${supNum(e)}`);
    if (Math.abs(lg - Math.round(lg / 2) * 2) < 0.05) return `genau beim Strich ${lab(Math.round(lg / 2) * 2)}`;
    const e = Math.floor(lg / 2) * 2;
    return `zwischen den Strichen ${lab(e)} und ${lab(e + 2)}`;
  }
  const where = s => `${s.T >= 10000 ? 'links' : s.T >= 5000 ? 'in der Mitte' : 'rechts'}, ${s.L >= 1000 ? 'oben' : s.L >= 0.1 ? 'in halber Höhe' : 'unten'}`;
  function groupWhy(s, opt) {
    const T = W7.fmtK(s.T), L = W7.fmtL(s.L), N = nameOf(s, true);
    const msL = Math.pow(10, S.msLogL(Math.log10(s.T)));
    if (opt === s.group) return {
      ms: `${N} liegt auf dem breiten Band von links oben nach rechts unten: **Hauptreihe**. Dort verschmilzt ein Stern in seinem Kern Wasserstoff zu Helium.`,
      giant: `${N} ist kühl (rechts) und trotzdem viel heller als die Sonne (deutlich über der Hauptreihe): ein **Riese**.`,
      super: `${N} strahlt mehr als zehntausendmal so hell wie die Sonne (ganz oben): ein **Überriese**.`,
      wd: `${N} ist heiß (links), aber sehr lichtschwach (weit unten): ein **Weißer Zwerg** – winzig, etwa so groß wie die Erde.`
    }[opt];
    return {
      ms: `Ein Hauptreihenstern mit ${T} hätte etwa ${W7.fmtL(msL)}. ${N} ist mit ${L} ${s.L > msL ? 'viel heller' : 'viel lichtschwächer'} und liegt nicht auf dem Band.`,
      giant: s.group === 'super' ? `Riesen haben etwa 10 bis 1000 L☉. ${N} ist mit ${L} noch viel heller.`
        : s.group === 'wd' ? `Riesen sind viel heller als die Sonne. ${N} ist mit ${L} sehr lichtschwach.`
          : `Ein Riese wäre bei ${T} viel heller als ein Hauptreihenstern. ${N} liegt genau auf dem Band.`,
      super: s.L >= 1e4
        ? `${N} ist zwar sehr hell, liegt aber genau auf dem Band: Für ${T} ist das die normale Leuchtkraft der Hauptreihe. Überriesen liegen deutlich darüber.`
        : `Überriesen strahlen mehr als zehntausendmal so hell wie die Sonne. ${N} hat nur ${L}.`,
      wd: s.T < 5000 ? `Weiße Zwerge sind heiß und stehen links unten. ${N} ist mit ${T} kühl und steht rechts${s.L > 1 ? ', außerdem ist er viel heller' : ''}.`
        : `Weiße Zwerge sind sehr lichtschwach (unten links). ${N} ist mit ${L} viel zu hell dafür.`
    }[opt];
  }
  const SIZE = [
    { q: 'Beteigeuze (ca. 3600 K) und Proxima Centauri (ca. 3000 K) sind beide kühle, rote Sterne. Beteigeuze hat aber eine rund 60 Millionen Mal so große Leuchtkraft. Was folgt daraus?',
      opts: [
        { t: 'Beteigeuze ist viel größer als Proxima Centauri.', ok: true, why: 'Bei fast gleicher Temperatur strahlt jeder Quadratmeter Oberfläche ähnlich viel ab. So viel mehr Leuchtkraft geht nur mit viel mehr Oberfläche: Beteigeuze ist ein Überriese, Proxima ein Zwerg. (Bonus: Aus $L ∼ R^2·T^4$ folgt rund der 5000-fache Radius.)' },
        { t: 'Beteigeuze ist viel heißer als Proxima Centauri.', why: 'Die Temperaturen sind fast gleich (ca. 3600 K und 3000 K), beide sind rot. Der riesige Unterschied in der Leuchtkraft kommt von der Größe.' },
        { t: 'Beteigeuze ist viel näher an der Erde als Proxima.', why: 'Die Leuchtkraft ist die gesamte Strahlungsleistung des Sterns, unabhängig von der Entfernung. (Proxima ist mit 4,2 Lichtjahren sogar der nächste Stern nach der Sonne.)' }
      ], hint: 'Gleiche Temperatur heißt: Jeder Quadratmeter Oberfläche strahlt etwa gleich viel.' },
    { q: 'Sirius B ist mit ca. 25 000 K viel heißer als die Sonne (ca. 5800 K), hat aber nur etwa 1/40 ihrer Leuchtkraft. Was folgt daraus?',
      opts: [
        { t: 'Sirius B ist viel kleiner als die Sonne.', ok: true, why: 'Heißer heißt: Jeder Quadratmeter strahlt viel mehr ab (bei 25 000 K rund 350-mal so viel wie bei 5800 K). Ist der Stern trotzdem lichtschwächer, muss seine Oberfläche winzig sein: ein Weißer Zwerg, etwa so groß wie die Erde. (Bonus: Mit $L ∼ R^2·T^4$ ergibt sich etwa 1/120 des Sonnenradius.)' },
        { t: 'Sirius B ist viel weiter entfernt als die Sonne.', why: 'Die Leuchtkraft hängt nicht von der Entfernung ab – sie ist die gesamte Strahlungsleistung des Sterns. Wie hell er am Himmel erscheint, ist eine andere Größe.' },
        { t: 'Sirius B strahlt vor allem im Infrarot ab.', why: 'Bei 25 000 K liegt das Maximum bei $λ_{max} = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{25\\,000\\,\\text{K}} ≈ 116\\,\\text{nm}$, also im Ultraviolett, nicht im Infrarot.' }
      ], hint: 'Heiß und trotzdem lichtschwach – was muss dann klein sein?' }
  ];

  registerMode('w7', 'hrd', (root, ctx) => {
    const P = Store.data.parts['w7/hrd'] || {};
    const state = Number.isInteger(P.i) && P.seed ? { seed: P.seed, i: P.i, mistakes: P.mistakes || 0, log: P.log || [] } : { seed: W7.newSeed(), i: 0, mistakes: 0, log: [] };
    const save = () => { Store.data.parts['w7/hrd'] = { seed: state.seed, i: state.i, mistakes: state.mistakes, log: state.log }; Store.save(); };
    const ids = pickStars(state.seed);
    const stars = ids.map(byId);
    const STEPS = [...stars.flatMap(s => [{ type: 'place', s }, { type: 'group', s }]), { type: 'size', k: 0 }, { type: 'size', k: 1 }];
    if (state.i > STEPS.length) state.i = STEPS.length;
    save();

    const view = W7.hrdView();
    const qMount = h('div', { class: 'stack' });
    const intro = h('div', { class: 'stack-s' },
      profSays('Im **Hertzsprung-Russell-Diagramm** (HRD) ist jeder Stern ein Punkt. **Waagrecht:** die Oberflächentemperatur – heiß **links**, kühl rechts (oben stehen die Spektralklassen O B A F G K M). **Senkrecht:** die Leuchtkraft $L$, also die gesamte Strahlungsleistung, in Sonnen-Leuchtkräften $L_☉$ – logarithmisch, jeder beschriftete Strich ist **Faktor 100**.', { scale: 2 }),
      h('div', { class: 'note w7-groups', html: rich('**Die vier Gruppen:** **Hauptreihe** – breites Band von links oben (heiß, hell) nach rechts unten (kühl, lichtschwach); hier verbringen Sterne den Großteil ihres Lebens. **Riesen** – rechts über der Hauptreihe: kühl, aber hell. **Überriesen** – ganz oben: mehr als zehntausendmal so hell wie die Sonne. **Weiße Zwerge** – links unten: heiß, aber sehr lichtschwach.') }));
    root.append(h('div', { class: 'w7-cq' }, h('div', { class: 'w7-split' },
      h('div', { class: 'w7-a-intro' }, intro),
      h('div', { class: 'w7-a-hrd' }, view.el, h('p', { class: 'muted w7-hrd-tip' }, 'Tippen oder klicken setzt die Markierung, ziehen verschiebt sie. Am Computer gehen auch die Pfeiltasten.')),
      h('div', { class: 'w7-a-tasks' }, qMount))));
    root.append(why('**Warum ist die Temperaturachse „verkehrt“?** Historisch wurde nach Spektralklassen O B A F G K M sortiert, und die beginnen bei den heißen Sternen. Darum steht heiß links. Wer die Achse verkehrt herum liest, setzt heiße Sterne nach rechts – eine typische Falle.<br>**Warum logarithmisch?** Die Leuchtkräfte reichen von etwa $10^{−4}$ bis $10^6\\,L_☉$. Nur mit Zehnerpotenzen passen alle in ein Bild.<br>**Bonus: Stefan-Boltzmann.** Die Leuchtkraft ist $L = 4πR^2·σT^4$, also $L ∼ R^2·T^4$. Gleich heiß, aber 100-mal so hell heißt: 10-mal so großer Radius.', 'Warum? (HRD)'));

    /* ---------- Diagramm aus dem Fortschritt ---------- */
    function placedUpTo(n) { return STEPS.slice(0, n).filter(st => st.type === 'place').map(st => st.s); }
    function groupsUpTo(n) { return [...new Set(STEPS.slice(0, n).filter(st => st.type === 'group').map(st => st.s.group))]; }
    function redraw(hl = null) {
      const n = Math.min(state.i, STEPS.length);
      const inner = placedUpTo(n).map(s => W7.hrdStar(s.T, s.L, { r: 5.5, label: s.name, anchor: s.T < 4000 || (s.T < 6500 && s.L < 3) ? 'end' : 'start', cls: hl === s.id ? 'hl' : '' })).join('');
      view.draw({ regions: groupsUpTo(n), labels: true, inner });
    }

    /* ---------- Karten ---------- */
    function profile(s) {
      return h('div', { class: 'w7-profile' },
        h('span', { class: 'w7-dot', style: { background: S.color(s.T).hex }, 'aria-hidden': 'true' }),
        h('div', { class: 'stack-s grow' },
          h('div', { class: 'pixel w7-prof-name' }, s.name),
          h('div', { html: rich(`Temperatur: **ca. ${W7.fmtK(s.T)}** · Leuchtkraft: **ca. ${W7.fmtL(s.L)}** · Spektralklasse ${s.cls}`) }),
          h('div', { class: 'muted w7-prof-note' }, s.note)));
    }
    const placeTask = s => `Ein Stern soll ins Hertzsprung-Russell-Diagramm eingetragen werden. Waagrecht steht die Oberflächentemperatur, von 50 000 K links bis 2 500 K rechts (nimmt nach rechts ab, logarithmisch, Striche bei 40 000, 20 000, 10 000, 5 000 und 2 500 K). Senkrecht steht die Leuchtkraft L in Sonnen-Leuchtkräften, logarithmisch von 10^−4 bis 10^6. Stern: ${s.name}, Temperatur ca. ${plain(W7.fmtK(s.T))}, Leuchtkraft ca. ${plain(W7.fmtL(s.L))}. Wo muss der Punkt hin?`;
    function makePlace(s, done) {
      const card = qcard({ q: `Setz **${s.name}** ins HRD: Tippe oder klicke die passende Stelle im Diagramm an und prüfe dann.`, label: 'Platzieren', ctx: { task: placeTask(s) } });
      const status = h('p', { class: 'muted' }, 'Noch keine Markierung gesetzt.');
      const fb = h('div', { class: 'stack-s' });
      const btn = h('button', { class: 'btn primary', type: 'button' }, 'Platzieren prüfen');
      let mis = 0, ok = false;
      function check() {
        if (ok) return;
        fb.innerHTML = '';
        const m = view.markTL();
        if (!m) { fb.append(feedback(false, { title: 'Erst eine Stelle im Diagramm antippen.', body: 'Tippe oder klicke ins dunkle Feld. Die Markierung kannst du danach noch verschieben.' })); return; }
        const dT = Math.log10(m.T) - Math.log10(s.T), dL = Math.log10(m.L) - Math.log10(s.L);
        const okT = Math.abs(dT) <= TOL_T, okL = Math.abs(dL) <= TOL_L;
        const tried = `Markierung bei ca. ${plain(W7.fmtK(+m.T.toPrecision(2)))} und ca. ${plain(W7.fmtL(+m.L.toPrecision(1)))}`;
        card._ask.tries.push({ t: tried, ok: okT && okL });
        if (okT && okL) {
          ok = true; btn.disabled = true;
          view.setPicking(false);
          askCtx(card, { solved: true, feedback: `Richtig: ${s.name} liegt ${where(s)}.` });
          fb.append(feedback(true, { title: mis ? 'Jetzt passt’s!' : 'Richtig platziert!', body: `${s.name}: ca. ${W7.fmtK(s.T)} und ca. ${W7.fmtL(s.L)} – im Diagramm ${where(s)}.` }));
          stamp(card, true); Sound.play('ok');
          done(mis, { tries: W7.triesOf(card) });
          redraw(s.id);
          return;
        }
        mis++;
        const mirror = Math.abs(Math.log10(m.T) - (Math.log10(S.HRD.tHot) + Math.log10(S.HRD.tCool) - Math.log10(s.T))) <= 0.12 && Math.abs(dT) > 0.2;
        const parts = [];
        if (!okT) parts.push(mirror
          ? `**Temperaturachse verkehrt gelesen?** Im HRD nimmt die Temperatur nach **rechts ab**: heiß links, kühl rechts. ${W7.fmtK(s.T)} liegt ${tBracket(s.T)}.`
          : `Die Temperatur passt noch nicht: ${W7.fmtK(s.T)} liegt ${tBracket(s.T)} (heiß links, kühl rechts).`);
        if (!okL) parts.push(`Die Leuchtkraft passt noch nicht: Die Achse ist logarithmisch, jeder beschriftete Strich ist Faktor 100. ${W7.fmtL(s.L)} liegt ${lBracket(s.L)}.`);
        if (okT && !okL) parts.unshift('Die Temperatur stimmt schon.');
        if (okL && !okT) parts.unshift('Die Leuchtkraft stimmt schon.');
        askCtx(card, { feedback: plain(parts.join(' ')) });
        fb.append(feedback(false, { title: 'Noch nicht ganz.', reason: parts.join('<br>'), hint: 'Fahr mit dem Finger erst die Temperaturachse entlang, dann die Leuchtkraftachse hoch.' }));
        stamp(card, false); Sound.play('no');
      }
      btn.addEventListener('click', check);
      card.add(profile(s), status, h('div', { class: 'row' }, btn), fb);
      card._activate = () => {
        view.setPicking(true, {
          onMark: () => { status.textContent = 'Markierung gesetzt – du kannst sie noch verschieben.'; },
          onEnter: check
        });
      };
      return card;
    }
    function makeGroup(s, done) {
      const opts = GROUP_OPTS.map(g => ({ t: S.GROUP[g], ok: g === s.group, why: groupWhy(s, g) }));
      const card = mcq({ q: `**${s.name}** (ca. ${W7.fmtK(s.T)}, ca. ${W7.fmtL(s.L)}) steht jetzt im HRD. Zu welcher Gruppe gehört der Stern?`, label: 'Gruppe', opts, hint: 'Lies die Lage ab: links oder rechts, oben oder unten? Vergleich mit den vier Gruppen oben.',
        onDone: (f, m) => { done(m, { tries: W7.triesOf(card) }); redraw(s.id); } });
      askCtx(card, { task: `Im Hertzsprung-Russell-Diagramm (Temperatur waagrecht, nach rechts abnehmend; Leuchtkraft senkrecht, logarithmisch) liegt ein Stern bei Temperatur ca. ${plain(W7.fmtK(s.T))} und Leuchtkraft ca. ${plain(W7.fmtL(s.L))} (${s.name}). Zu welcher Gruppe gehört er: Hauptreihe, Riesen, Überriesen oder Weiße Zwerge?` }, false);
      return card;
    }
    function makeStep(i, done) {
      const st = STEPS[i];
      let card;
      if (st.type === 'place') card = makePlace(st.s, done);
      else if (st.type === 'group') card = makeGroup(st.s, done);
      else { const Q = SIZE[st.k]; card = mcq({ q: Q.q, label: 'Größe', opts: Q.opts, hint: Q.hint, onDone: (f, m) => done(m, { tries: W7.triesOf(card) }) }); }
      return card;
    }
    function solved(i, rec) {
      const st = STEPS[i];
      if (st.type === 'place') return W7.solvedCard({ q: `Setz **${st.s.name}** ins HRD.`, label: 'Platzieren', answer: `${st.s.name} liegt ${where(st.s)}`, why: `ca. ${W7.fmtK(st.s.T)} und ca. ${W7.fmtL(st.s.L)}.`, tries: rec.tries, task: placeTask(st.s) });
      if (st.type === 'group') return W7.solvedCard({ q: `**${st.s.name}** (ca. ${W7.fmtK(st.s.T)}, ca. ${W7.fmtL(st.s.L)}): Zu welcher Gruppe gehört der Stern?`, label: 'Gruppe', answer: S.GROUP[st.s.group], why: groupWhy(st.s, st.s.group), tries: rec.tries });
      const Q = SIZE[st.k], right = Q.opts.find(o => o.ok);
      return W7.solvedCard({ q: Q.q, label: 'Größe', answer: right.t, why: right.why, tries: rec.tries });
    }

    redraw();
    const steps = W7.seq({ mount: qMount, label: 'Schritt', total: STEPS.length, state, save,
      make: (i, done) => {
        const card = makeStep(i, (m, info) => { done(m, info); });
        return card;
      },
      solved,
      onAll: () => {
        redraw();
        view.draw({ regions: ['ms', 'giant', 'super', 'wd'] });
        ctx.finish(starsFrom(state.mistakes, 2, 5), `HRD-Sortierspiel geschafft! ${state.mistakes ? state.mistakes + ' Fehlversuch(e).' : 'Alles auf Anhieb.'} Jetzt verfolgst du in der Zeitreise, wie Sterne durch das HRD wandern.`);
        Progress.clearPart('w7', 'hrd');
        qMount.append(h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { Store.data.parts['w7/hrd'] = { seed: W7.newSeed(), i: 0, mistakes: 0, log: [] }; Store.save(); Router.render(); } }, 'Nochmal mit anderen Sternen')));
      } });
    /* Die sichtbare, noch offene Platzier-Karte schaltet das Diagramm auf „Markieren“ (nur bei Kartenwechsel) */
    let shown = null, first = true;
    const activate = () => {
      const c = steps.cards[steps.index];
      if (c === shown) return;
      shown = c;
      const open = c && c._activate && !c.querySelector('.fb:not(.bad)');
      if (open) c._activate(); else view.setPicking(false);
      redraw();
      // Handy (eine Spalte): beim nächsten Stern das Diagramm oben zeigen, die Karte steht direkt darunter
      if (open && !first && view.el.isConnected && window.innerWidth < 700) view.el.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
      first = false;
    };
    const obs = new MutationObserver(() => activate());
    obs.observe(qMount, { subtree: true, attributes: true, attributeFilter: ['hidden'] });
    activate();
    if (state.i >= STEPS.length) view.draw({ regions: ['ms', 'giant', 'super', 'wd'] });
    return () => obs.disconnect();
  });

  W7.data.hrd = { pickStars, groupWhy, SIZE, TOL_T, TOL_L };
})();
