'use strict';
/* =====================================================================
   Welt 7 · Modus 4: HRD-Sortierspiel
   Sterne mit Steckbrief ins HRD setzen (Tippen/Klicken, Ziehen oder
   Pfeiltasten), dann die Gruppe erkennen. Erkannte Gruppen erscheinen
   im Diagramm (während einer offenen Gruppen-Frage nicht). Zum Schluss:
   gleich heiß, aber heller heißt größer.
   ===================================================================== */
(() => {
  const S = KKStar;
  const TOL_T = 0.09, TOL_L = 0.75;   // erlaubte Abweichung in Zehnerpotenzen (log T, log L)
  const byId = id => S.STARS.find(s => s.id === id);
  const nameOf = (s, cap = false) => (s.id === 'sonne' ? (cap ? 'Die Sonne' : 'die Sonne') : s.name);
  const GROUP_OPTS = ['ms', 'giant', 'super', 'wd'];
  const ALL = ['ms', 'giant', 'super', 'wd'];

  /** Sternauswahl eines Durchgangs: Sonne zuerst, dann 2 Hauptreihe (ein heißer, ein Roter Zwerg), 1 Weißer Zwerg, 1 Riese,
      2 Überriesen (ein roter, ein bläulich-weißer), gemischt. Je Paar nur einer, weil die beiden im HRD fast an derselben
      Stelle stehen (Sirius A und Wega, Proxima und Barnards Pfeilstern, Beteigeuze und Antares). */
  function pickStars(seed) {
    const r = W7.rng(seed);
    const one = ids => ids[Math.floor(r() * ids.length)];
    const rest = [one(['siriusA', 'wega']), one(['proxima', 'barnard']), one(['siriusB', 'procyonB']), one(['aldebaran', 'arktur']), one(['beteigeuze', 'antares']), one(['rigel', 'deneb'])];
    for (let i = rest.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [rest[i], rest[j]] = [rest[j], rest[i]]; }
    return ['sonne', ...rest];
  }

  /* Name links vom Punkt bei roten Sternen (rechter Rand), Überriesen (oben stehen ein roter und ein heißer
     Überriese auf gleicher Höhe) und Sternen nahe der Sonne unterhalb; sonst rechts */
  const anchorOf = s => (s.T < 4000 || s.L >= 1e4 || (s.T < 6500 && s.L < 3) ? 'end' : 'start');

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
  /* Die römische Zahl (bzw. das D) der vollständigen Spektralklasse – erst nach der Gruppen-Frage gezeigt */
  const LC = { ms: '„V“ steht für Hauptreihe', giant: '„III“ steht für Riese', super: '„I“ steht für Überriese', wd: '„D“ steht für Weißer Zwerg' };
  const fullNote = s => `Vollständige Spektralklasse: **${s.cls}** (${LC[s.group]}). ${s.note}`;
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
    { m: 'hrd', q: 'Beteigeuze (ca. 3600 K) und Proxima Centauri (ca. 3000 K) sind beide kühle, rote Sterne. Beteigeuze hat aber eine rund 60 Millionen Mal so große Leuchtkraft. Was folgt daraus?',
      opts: [
        { t: 'Beteigeuze ist viel größer als Proxima Centauri.', ok: true, why: 'Bei fast gleicher Temperatur strahlt jeder Quadratmeter Oberfläche ähnlich viel ab. So viel mehr Leuchtkraft geht nur mit viel mehr Oberfläche: Beteigeuze ist ein Überriese, Proxima ein Zwerg. (Bonus: Aus $L ∼ R^2·T^4$ folgt rund der 5000-fache Radius.)' },
        { t: 'Beteigeuze ist viel heißer als Proxima Centauri.', why: 'Die Temperaturen sind fast gleich (ca. 3600 K und 3000 K), beide sind rot. Der riesige Unterschied in der Leuchtkraft kommt von der Größe.' },
        { t: 'Beteigeuze ist viel näher an der Erde als Proxima.', why: 'Die Leuchtkraft ist die gesamte Strahlungsleistung des Sterns, unabhängig von der Entfernung. (Proxima ist mit 4,2 Lichtjahren sogar der nächste Stern nach der Sonne.)' }
      ], hint: 'Gleiche Temperatur heißt: Jeder Quadratmeter Oberfläche strahlt etwa gleich viel.' },
    { m: 'hrd', q: 'Sirius B ist mit ca. 25 000 K viel heißer als die Sonne (ca. 5800 K), hat aber nur etwa 1/40 ihrer Leuchtkraft. Was folgt daraus?',
      opts: [
        { t: 'Sirius B ist viel kleiner als die Sonne.', ok: true, why: 'Heißer heißt: Jeder Quadratmeter strahlt viel mehr ab (bei 25 000 K rund 350-mal so viel wie bei 5800 K). Ist der Stern trotzdem lichtschwächer, muss seine Oberfläche winzig sein: ein Weißer Zwerg, etwa so groß wie die Erde. (Bonus: Mit $L ∼ R^2·T^4$ ergibt sich etwa 1/120 des Sonnenradius.)' },
        { t: 'Seine Leuchtkraft ist nur klein, weil er weit weg ist.', why: 'Die Leuchtkraft ist die gesamte Strahlungsleistung des Sterns und hängt nicht von der Entfernung ab. Weit weg wirkt ein Stern nur am Himmel dunkler (scheinbare Helligkeit).' },
        { t: 'Sirius B strahlt vor allem im Infrarot ab.', why: 'Bei 25 000 K liegt das Maximum bei $λ_{max} = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{25\\,000\\,\\text{K}} ≈ 116\\,\\text{nm}$, also im Ultraviolett, nicht im Infrarot.' }
      ], hint: 'Heiß und trotzdem lichtschwach – was muss dann klein sein?' }
  ];
  const AXES = 'Waagrecht steht die Oberflächentemperatur, von 50 000 K links bis 2 500 K rechts (nimmt nach rechts ab, logarithmisch, Striche bei 40 000, 20 000, 10 000, 5 000 und 2 500 K). Senkrecht steht die Leuchtkraft L in Sonnen-Leuchtkräften, logarithmisch von 10^−4 bis 10^6, jeder beschriftete Strich ist Faktor 100.';
  const placeTask = s => `Ein Stern soll ins Hertzsprung-Russell-Diagramm eingetragen werden. ${AXES} Stern: ${s.name}, Temperatur ca. ${plain(W7.fmtK(s.T))}, Leuchtkraft ca. ${plain(W7.fmtL(s.L))}. Wo muss der Punkt hin?`;
  const groupTask = s => `Im Hertzsprung-Russell-Diagramm (Temperatur waagrecht, nach rechts abnehmend; Leuchtkraft senkrecht, logarithmisch) liegt ein Stern bei Temperatur ca. ${plain(W7.fmtK(s.T))} und Leuchtkraft ca. ${plain(W7.fmtL(s.L))} (${s.name}). Zu welcher Gruppe gehört er: Hauptreihe, Riesen, Überriesen oder Weiße Zwerge?`;

  registerMode('w7', 'hrd', (root, ctx) => {
    const P = Store.data.parts['w7/hrd'] || {};
    const running = Number.isInteger(P.n) && Number.isInteger(P.seed) && P.seed > 0;
    const seed = running ? P.seed : W7.newSeed();
    const stars = pickStars(seed).map(byId);
    const STEPS = [...stars.flatMap(s => [{ type: 'place', s }, { type: 'group', s }]), { type: 'size', k: 0 }, { type: 'size', k: 1 }];

    const view = W7.hrdView();
    root.append(
      profSays('Im **Hertzsprung-Russell-Diagramm** (HRD) ist jeder Stern ein Punkt. **Waagrecht:** die Oberflächentemperatur – heiß **links**, kühl rechts (oben stehen die Spektralklassen O B A F G K M). **Senkrecht:** die Leuchtkraft $L$, also die gesamte Strahlungsleistung, in Sonnen-Leuchtkräften $L_☉$ – logarithmisch, jeder beschriftete Strich ist **Faktor 100**.', { scale: 2 }),
      h('div', { class: 'note w7-groups', html: rich('**Die vier Gruppen:** **Hauptreihe** – breites Band von links oben (heiß, hell) nach rechts unten (kühl, lichtschwach); hier verbringen Sterne den Großteil ihres Lebens. **Riesen** – rechts über der Hauptreihe: kühl, aber hell. **Überriesen** – ganz oben: mehr als zehntausendmal so hell wie die Sonne. **Weiße Zwerge** – links unten: heiß, aber sehr lichtschwach.') }));
    if (!running && ctx.done()) root.append(h('div', { class: 'note', html: rich('**Schon geschafft.** Hier sind andere Sterne zum Üben.') }));

    /* ---------- Steckbrief ---------- */
    function profile(s) {
      return h('div', { class: 'w7-profile' },
        h('span', { class: 'w7-dot', style: { background: S.color(s.T).hex }, 'aria-hidden': 'true' }),
        h('div', { class: 'stack-s grow' },
          h('div', { class: 'pixel w7-prof-name' }, s.name),
          h('div', { html: rich(`Temperatur: **ca. ${W7.fmtK(s.T)}** · Leuchtkraft: **ca. ${W7.fmtL(s.L)}**`) }),
          h('div', { class: 'muted w7-prof-note' }, s.pre || s.note)));
    }

    /* ---------- Karten ---------- */
    let F = null;
    function makePlace(s, done, api) {
      if (done) return W7.solvedCard({ q: `Setz **${s.name}** ins HRD.`, label: 'Platzieren', answer: `${s.name} liegt ${where(s)}`, why: `Ca. ${W7.fmtK(s.T)} und ca. ${W7.fmtL(s.L)}.`, tries: api.log, task: placeTask(s) });
      const card = qcard({ q: `Setz **${s.name}** ins HRD: Tippe oder klicke die passende Stelle im Diagramm an und prüfe dann.`, label: 'Platzieren', ctx: { task: placeTask(s) } });
      card._ownMiss = true;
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
        if (okT && okL) {
          ok = true; btn.disabled = true;
          askTry(card, tried, true, { solved: true, feedback: `Richtig: ${s.name} liegt ${where(s)}.` });
          view.setPicking(false);
          fb.append(feedback(true, { title: mis ? 'Jetzt passt’s!' : 'Richtig platziert!', body: `${s.name}: ca. ${W7.fmtK(s.T)} und ca. ${W7.fmtL(s.L)} – im Diagramm ${where(s)}.` }));
          stamp(card, true);
          api.solved(card);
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
        askTry(card, tried, false, { feedback: plain(parts.join(' ')) });
        api.miss(1);
        fb.append(feedback(false, { title: 'Noch nicht ganz.', reason: parts.join('<br>'), hint: 'Fahr mit dem Finger erst die Temperaturachse entlang, dann die Leuchtkraftachse hoch.' }));
        stamp(card, false);
      }
      btn.addEventListener('click', check);
      card.add(profile(s), status, h('div', { class: 'row' }, btn), fb);
      card._activate = () => view.setPicking(true, {
        onMark: () => { status.textContent = 'Markierung gesetzt – du kannst sie noch verschieben.'; },
        onEnter: check
      });
      return card;
    }
    function makeGroup(s, done, api) {
      const opts = GROUP_OPTS.map(g => ({ t: S.GROUP[g], ok: g === s.group, why: g === s.group ? groupWhy(s, g) + ' ' + fullNote(s) : groupWhy(s, g) }));
      const card = mcq({ q: `**${s.name}** (ca. ${W7.fmtK(s.T)}, ca. ${W7.fmtL(s.L)}) steht jetzt im HRD. Zu welcher Gruppe gehört der Stern?`, label: 'Gruppe', opts,
        hint: 'Wo steht der Punkt: links oder rechts, oben oder unten? Vergleich das mit der Beschreibung der vier Gruppen über dem Diagramm.',
        task: groupTask(s), done, onDone: () => api.solved(card) });
      return card;
    }
    function makeStep(i, done, api) {
      const st = STEPS[i];
      if (st.type === 'place') return makePlace(st.s, done, api);
      if (st.type === 'group') return makeGroup(st.s, done, api);
      const Q = SIZE[st.k];
      const card = mcq({ q: Q.q, label: 'Größe', opts: Q.opts, hint: Q.hint, done, onDone: () => api.solved(card) });
      return card;
    }

    /* ---------- Diagramm passend zum Schritt am Schirm ----------
       Gesetzte Sterne bleiben stehen. Erkannte Gruppen erscheinen als Gebiete – aber nicht, solange eine
       Gruppen-Frage offen ist (sonst stünde die Antwort im Bild). */
    let picked = null, first = true;
    function sync() {
      if (!F) return;
      const at = F.cur(), n = F.n, st = STEPS[at];
      const open = at >= n;
      const card = F.st.cards[at];
      if (st && st.type === 'place' && open && card && card._activate) {
        if (picked !== card) {
          picked = card;
          card._activate();
          // Handy (eine Spalte): beim nächsten Stern das Diagramm zeigen, die Karte steht direkt darunter
          const a = view.el.getBoundingClientRect(), b = F.el.getBoundingClientRect();
          if (!first && view.el.isConnected && b.top >= a.bottom - 4) view.el.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
        }
      } else if (picked) { picked = null; view.setPicking(false); }
      first = false;
      const solvedSteps = STEPS.slice(0, n);
      const placed = solvedSteps.filter(x => x.type === 'place').map(x => x.s);
      const groups = n >= STEPS.length ? ALL : [...new Set(solvedSteps.filter(x => x.type === 'group').map(x => x.s.group))];
      const hideRegions = st && st.type === 'group' && open;
      const hl = st && st.s ? st.s.id : null;
      const inner = placed.map(s => W7.hrdStar(s.T, s.L, { r: 5.5, label: s.name, anchor: anchorOf(s), cls: hl === s.id ? 'hl' : '' })).join('');
      view.draw({ regions: hideRegions ? [] : groups, labels: true, inner });
    }

    F = W7.flow({
      ctx, mode: 'hrd', total: STEPS.length, label: 'Schritt', stars: [2, 5], review: false,
      extra: () => ({ seed }),
      again: () => ({ seed: W7.newSeed() }), againLabel: 'Nochmal mit anderen Sternen',
      msg: m => `HRD-Sortierspiel geschafft! ${m ? `${m} Fehlversuch${m === 1 ? '' : 'e'}.` : 'Alles auf Anhieb.'} Jetzt verfolgst du in der Zeitreise, wie Sterne durch das HRD wandern.`,
      make: makeStep,
      onShow: () => sync()
    });
    root.append(labSplit([view.el, h('p', { class: 'muted w7-hrd-tip' }, 'Tippen oder klicken setzt die Markierung, ziehen verschiebt sie. Am Computer gehen auch die Pfeiltasten, Enter prüft.')], [F.tally, F.el]));
    root.append(why('**Warum ist die Temperaturachse „verkehrt“?** Historisch wurde nach Spektralklassen O B A F G K M sortiert, und die beginnen bei den heißen Sternen. Darum steht heiß links. Wer die Achse verkehrt herum liest, setzt heiße Sterne nach rechts – eine typische Falle.<br>**Warum logarithmisch?** Die Leuchtkräfte reichen von etwa $10^{−4}$ bis $10^6\\,L_☉$. Nur mit Zehnerpotenzen passen alle in ein Bild.<br>**Bonus: Stefan-Boltzmann.** Die Leuchtkraft ist $L = 4πR^2·σT^4$, also $L ∼ R^2·T^4$. Gleich heiß, aber 100-mal so hell heißt: 10-mal so großer Radius.', 'Warum? (HRD)'));
    F.persist();
    sync();
  });

  W7.data.hrd = { pickStars, anchorOf, groupWhy, fullNote, SIZE, TOL_T, TOL_L, placeTask, groupTask };

  /* Wiederholung (Welt 10): die Größen-Fragen. Platzieren und Gruppe brauchen das Diagramm („steht jetzt im HRD“): nicht im Pool. */
  if (typeof registerReview === 'function') registerReview('w7', { mcq: SIZE });
})();
