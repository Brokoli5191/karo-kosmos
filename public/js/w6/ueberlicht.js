'use strict';
/* =====================================================================
   Welt 6 · Modus 4: Überlicht-Rätsel (Rechnen mit Zeitstrahl)
   Ein Schiff fliegt direkt auf Einstein zu und blitzt bei zwei Bojen.
   Wann passiert es, wann kommt das Licht an? Daraus die scheinbare
   Geschwindigkeit v/(1 − v/c). Zufallszahlen, c = 1 Lj pro Jahr.
   Freies Spiel mit Wegflug als Bonus.
   ===================================================================== */
(() => {
  const K = W6Kit, S = KKSeen;
  const f2 = x => fmt(x, 2);
  const tex2 = x => fmt(x, 2).replace(',', '{,}');

  function makeCases(seed) {
    const rng = S.mulberry32(seed);
    return { R: S.genRace(rng), F: S.genFormula(rng), I: S.genInverse(rng), Cl: S.genClock(rng) };
  }

  registerMode('w6', 'ueberlicht', (root, ctx) => {
    const sv = Store.data.parts['w6/ueberlicht'] || {};
    const seed = Number.isInteger(sv.seed) ? sv.seed : Math.floor(Math.random() * 1e9);
    const st = { i: sv.i, pos: sv.pos, rec: sv.rec };
    let tab = sv.tab === 1 ? 1 : 0, fbeta = Number.isFinite(sv.fb) ? clamp(sv.fb, .05, .95) : .8, away = !!sv.away;
    const save = () => { Store.data.parts['w6/ueberlicht'] = { seed, i: st.i, pos: st.pos, rec: st.rec, tab, fb: fbeta, away }; Store.save(); };
    const { R, F, I, Cl } = makeCases(seed);
    const b = tex2(R.beta), d1 = tex2(R.d1), d2 = tex2(R.d2), s = tex2(R.s), dt = tex2(R.dt);

    /* ---------- Zeitstrahl mit Abspielen ---------- */
    function timeline(getR, getShow, split = true) {
      const fig = h('div', { class: 'w6-fig' });
      const tbl = h('div');
      const play = h('button', { class: 'btn small', type: 'button' }, 'Abspielen');
      let now = null, stop = null;
      const render = () => { const RR = getR(); fig.innerHTML = K.raceSvg(RR, getShow(), now); tbl.innerHTML = K.raceTable(RR, getShow()); };
      play.addEventListener('click', () => {
        Sound.play('click');
        if (stop) { stop(); stop = null; now = null; play.textContent = 'Abspielen'; render(); return; }
        const RR = getR(), end = Math.max(RR.a2, RR.a1) + .6;
        now = 0; play.textContent = 'Stopp';
        stop = loop(dtt => {
          now = Math.min(end, now + dtt * end / 7);
          fig.innerHTML = K.raceSvg(getR(), getShow(), now);
          if (now >= end) { stop(); stop = null; now = null; play.textContent = 'Abspielen'; render(); }
        });
      });
      const figBox = h('div', { class: 'w6-tl-fig' }, fig, h('div', { class: 'row' }, play, h('span', { class: 'muted' }, 'Schiff, Blitze und Zeitachse laufen mit.')));
      return { el: h('div', { class: split ? 'w6-tl' : 'stack-s' }, figBox, tbl), render, stop: () => { if (stop) stop(); stop = null; } };
    }

    const showOf = () => { const n = st.i || 0; return { dt: n >= 1, a1: n >= 2, a2: n >= 3, seen: n >= 4, v: n >= 5 }; };
    const T1 = timeline(() => R, showOf);
    const freeR = () => (away ? S.race({ beta: fbeta, d1: 2, s: 8, away: true }) : S.race({ beta: fbeta, d1: 10, s: 8 }));
    const T2 = timeline(freeR, () => ({ dt: true, a1: true, a2: true, seen: true, v: true }), false);

    /* ---------- Aufträge ---------- */
    const dSeen = tex2(R.dtSeen), vSeen = tex2(R.vSeen);
    const defs = [
      { type: 'numq', label: 'Zeitstrahl 1', unit: 'Jahre', answer: R.dt, rel: .02,
        q: `Ein Raumschiff fliegt mit $v = ${b}\\,c$ direkt auf Einstein zu. Es passiert **Boje 1** in $${d1}$ Lj Entfernung (Erdzeit $t = 0$) und danach **Boje 2** in $${d2}$ Lj Entfernung. Wie viele Jahre braucht es von Boje 1 bis Boje 2, gemessen im Erdsystem? (Mit $c = 1$ Lj pro Jahr ist $v = ${b}$ Lj pro Jahr.)`,
        checks: [
          { test: v => Math.abs(v - R.s) < R.s * .02, msg: `Das ist die Strecke $s = ${s}$ Lj. Zeit = Weg **durch** Geschwindigkeit: $Δt = \\frac{s}{v}$.` },
          { test: v => Math.abs(v - R.s * R.beta) < R.s * R.beta * .02, msg: 'Mal $v$ ist falsch herum. Zeit = Weg durch Geschwindigkeit: $Δt = \\frac{s}{v}$.' },
          { test: v => Math.abs(v - R.d1 / R.beta) < R.d1 / R.beta * .02, msg: 'Das wäre der Flug von Boje 1 bis zu Einstein. Gefragt ist nur die Strecke zwischen den Bojen.' }
        ],
        hint: 'Strecke zwischen den Bojen: $s = d_1 − d_2$, dann $Δt = \\frac{s}{v}$.',
        solution: `$s = ${d1} − ${d2} = ${s}$ Lj, $Δt = \\frac{s}{v} = \\frac{${s}\\,\\text{Lj}}{${b}\\,\\text{Lj/J}} = ${dt}$ J.`,
        explain: `Gemessen braucht das Schiff $Δt = ${dt}$ Jahre. Es passiert Boje 2 also bei $t = ${dt}$ J.` },
      { type: 'numq', label: 'Zeitstrahl 2', unit: 'Jahre', answer: R.a1, rel: .02,
        q: `Am Schiff blitzt bei jeder Boje eine Lampe. Der Blitz bei **Boje 1** ($${d1}$ Lj von Einstein entfernt) wird zur Erdzeit $t = 0$ ausgesandt. Zu welcher Erdzeit (in Jahren) kommt er bei Einstein an? ($c = 1$ Lj pro Jahr)`,
        checks: [
          { test: v => Math.abs(v) < .05, msg: 'Das ist die **Aussendezeit**. Das Licht braucht dann noch die Laufzeit $\\frac{d_1}{c}$ bis zu Einstein.' },
          { test: v => Math.abs(v + R.d1) < .05, msg: 'Die Laufzeit wird **addiert**: Das Licht kommt nach dem Aussenden an, nicht davor.' }
        ],
        hint: 'Ankunft = Aussendezeit + Laufzeit $\\frac{d}{c}$.',
        solution: `$t_{an,1} = 0 + \\frac{${d1}\\,\\text{Lj}}{1\\,\\text{Lj/J}} = ${tex2(R.a1)}$ J.`,
        explain: 'Licht braucht für jedes Lichtjahr genau ein Jahr.' },
      { type: 'numq', label: 'Zeitstrahl 3', unit: 'Jahre', answer: R.a2, rel: .02,
        q: `Der zweite Blitz wird bei **Boje 2** ($${d2}$ Lj von Einstein entfernt) ausgesandt, wenn das Schiff dort ankommt: zur Erdzeit $t = ${dt}$ J. Zu welcher Erdzeit (in Jahren) kommt dieser Blitz bei Einstein an?`,
        checks: [
          { test: v => Math.abs(v - R.d2) < .05, msg: `Das ist nur die Laufzeit. Der Blitz startet aber erst bei $t = ${dt}$ J.` },
          { test: v => Math.abs(v - R.dt) < .05, msg: 'Das ist die **Aussendezeit**. Dazu kommt noch die Laufzeit $\\frac{d_2}{c}$.' },
          { test: v => Math.abs(v - (R.dt - R.d2)) < .05, msg: 'Die Laufzeit wird **addiert**, nicht abgezogen.' }
        ],
        hint: 'Ankunft = Aussendezeit + Laufzeit.',
        solution: `$t_{an,2} = ${dt} + \\frac{${d2}\\,\\text{Lj}}{1\\,\\text{Lj/J}} = ${tex2(R.a2)}$ J.`,
        explain: `Der zweite Blitz startet zwar ${dt} J später, hat aber einen um $${s}$ Lj kürzeren Weg.` },
      { type: 'numq', label: 'Zeitstrahl 4', unit: 'Jahre', answer: R.dtSeen, rel: .02,
        q: `Blitz 1 kommt bei $t = ${tex2(R.a1)}$ J bei Einstein an, Blitz 2 bei $t = ${tex2(R.a2)}$ J. Wie lange **sieht** Einstein den Flug von Boje 1 nach Boje 2 dauern, also wie viele Jahre liegen zwischen den beiden Ankünften?`,
        checks: [
          { test: v => Math.abs(v - R.dt) < .05, msg: `Das ist die **gemessene** Flugdauer. Gesehen wird der Abstand der Ankünfte: $${tex2(R.a2)} − ${tex2(R.a1)}$.` },
          { test: v => Math.abs(v - (R.a1 + R.a2)) < .05, msg: 'Der Abstand zweier Zeitpunkte ist ihre **Differenz**, nicht ihre Summe.' },
          { test: v => Math.abs(v - R.a2) < .05, msg: 'Das ist die Ankunftszeit von Blitz 2. Gefragt ist der Abstand der beiden Ankünfte.' }
        ],
        hint: '$Δt_{sehen} = t_{an,2} − t_{an,1}$.',
        solution: `$Δt_{sehen} = ${tex2(R.a2)} − ${tex2(R.a1)} = ${dSeen}$ J. Das ist dasselbe wie $Δt·(1 − v/c) = ${dt}·(1 − ${b})$.`,
        explain: `Gemessen ${dt} J, gesehen nur ${dSeen} J: Die Ankünfte sind um den Faktor $(1 − v/c)$ gestaucht.` },
      { type: 'numq', label: 'Zeitstrahl 5', unit: '$c$', answer: R.vSeen, rel: .02,
        q: `Einstein kennt den Abstand der Bojen, $s = ${s}$ Lj. Er **sieht** das Schiff diese Strecke in $${dSeen}$ Jahren zurücklegen. Welche Geschwindigkeit schließt er daraus? Gib $v_{schein} = \\frac{s}{Δt_{sehen}}$ in Vielfachen von $c$ an.`,
        checks: [
          { test: v => Math.abs(v - R.beta) < .01, msg: 'Das ist die **echte** Geschwindigkeit $s/Δt$ (gemessen). Einstein teilt aber durch die **gesehene** Dauer.' },
          { test: v => Math.abs(v - R.dtSeen / R.s) < .01, msg: 'Kehrwert: Geschwindigkeit ist Strecke durch Zeit, $\\frac{s}{Δt_{sehen}}$.' }
        ],
        hint: '$v_{schein} = \\frac{s}{Δt_{sehen}}$, mit $c = 1$ Lj pro Jahr.',
        solution: `$v_{schein} = \\frac{${s}\\,\\text{Lj}}{${dSeen}\\,\\text{J}} = ${vSeen}\\,c$. Kontrolle: $\\frac{v}{1 − v/c} = \\frac{${b}}{1 − ${b}} = ${vSeen}$.`,
        explain: 'Scheinbar schneller als Licht. Allgemein bei Annäherung: $v_{schein} = \\frac{v}{1 − v/c}$.' },
      { type: 'mcq', label: 'Nachgedacht',
        q: `Einstein sieht das Schiff scheinbar mit $${vSeen}\\,c$ näher kommen, gemessen fliegt es mit $${b}\\,c$ direkt auf ihn zu. Was folgt daraus?`,
        opts: [
          { t: 'Nichts Verbotenes: Das Schiff ist langsamer als Licht, die Ankünfte sind gestaucht.', ok: true, why: `Gemessen: $${b}\\,c < c$. Der zweite Blitz hat einen um $${s}$ Lj kürzeren Weg und kommt darum früher an: $Δt_{sehen} = Δt·(1 − v/c)$ und $v_{schein} = \\frac{v}{1 − v/c}$.` },
          { t: 'Die Relativitätstheorie ist widerlegt, denn hier ist ganz offensichtlich etwas schneller als Licht.', why: 'Nichts bewegt sich schneller als Licht. Die Überlicht-Geschwindigkeit entsteht nur, weil Einstein durch die **gesehene** statt durch die gemessene Dauer teilt.' },
          { t: 'Die Lichtgeschwindigkeit hängt hier von der Geschwindigkeit des Schiffs ab.', why: 'Beide Blitze fliegen mit $c$ (Postulat 2, Welt 1). Kürzer ist nur der **Weg** des zweiten Blitzes.' }
        ], hint: 'Vergleich gemessene und gesehene Dauer.' },
      { type: 'numq', label: 'Formel', unit: '$c$', answer: S.apparentApproach(F.beta), rel: .02,
        q: `Ein anderes Raumschiff fliegt mit $v = ${tex2(F.beta)}\\,c$ direkt auf dich zu. Mit welcher Geschwindigkeit scheint es dir näher zu kommen? Nutze $v_{schein} = \\frac{v}{1 − v/c}$ und gib das Ergebnis in Vielfachen von $c$ an.`,
        checks: [
          { test: v => Math.abs(v - S.apparentRecede(F.beta)) < .01, msg: 'Das ist $\\frac{v}{1 + v/c}$, die Formel für ein Objekt, das sich **entfernt**. Beim Anflug steht im Nenner $1 − v/c$.' },
          { test: v => Math.abs(v - 1 / (1 - F.beta)) < .02 * (1 / (1 - F.beta)), msg: 'Das ist nur $\\frac{1}{1 − v/c}$. Im Zähler steht noch $v$, also mal $v/c$.' },
          { test: v => Math.abs(v - F.beta) < .01, msg: 'Das ist die echte Geschwindigkeit. Gefragt ist die scheinbare.' }
        ],
        hint: `Nenner: $1 − ${tex2(F.beta)}$.`,
        solution: `$v_{schein} = \\frac{${tex2(F.beta)}\\,c}{1 − ${tex2(F.beta)}} = \\frac{${tex2(F.beta)}\\,c}{${tex2(1 - F.beta)}} ≈ ${tex2(S.apparentApproach(F.beta))}\\,c$.`,
        explain: 'Je näher $v$ an $c$, desto kleiner der Nenner und desto größer die scheinbare Geschwindigkeit.' },
      { type: 'numq', label: 'Umkehrung', unit: '$c$', answer: I.beta, rel: .02,
        q: `Ein Teleskop zeigt ein Objekt, das sich dir direkt nähert und dabei scheinbar mit $v_{schein} = ${tex2(I.vs)}\\,c$ näher kommt. Wie schnell ist es wirklich? Gib $v$ in Vielfachen von $c$ an.`,
        checks: [
          { test: v => Math.abs(v - I.vs) < .01, msg: 'Das ist die **scheinbare** Geschwindigkeit. Echt kann ein Objekt nie $c$ oder schneller sein.' },
          { test: v => v < 0, msg: 'Eine negative Geschwindigkeit passt nicht. Prüf das Vorzeichen beim Umformen von $v_{schein}·(1 − \\frac{v}{c}) = v$.' },
          { test: v => v >= 1, msg: 'Das wäre mindestens $c$, für ein echtes Objekt unmöglich. Forme $v_{schein} = \\frac{v}{1 − v/c}$ nach $v$ um.' },
          { test: v => Math.abs(v - 1 / I.vs) < .01, msg: 'Nur der Kehrwert reicht nicht. Forme $v_{schein}·(1 − \\frac{v}{c}) = v$ nach $v$ um.' }
        ],
        hint: '$v_{schein}·(1 − \\frac{v}{c}) = v$, mit $c = 1$: $v_{schein} − v_{schein}·v = v$.',
        solution: `$v_{schein} − v_{schein}·v = v$ ⇒ $v = \\frac{v_{schein}}{1 + v_{schein}} = \\frac{${tex2(I.vs)}}{1 + ${tex2(I.vs)}} ≈ ${tex2(I.beta)}$, also $v ≈ ${tex2(I.beta)}\\,c$.`,
        explain: 'Aus jeder noch so großen scheinbaren Geschwindigkeit wird ein echtes $v < c$.' },
      { type: 'numq', label: 'Uhr im Anflug', unit: 'min', answer: Cl.seen, rel: .02,
        q: `Zweistein fliegt mit $v = ${tex2(Cl.beta)}\\,c$ ($γ ≈ ${fmt(Cl.gamma, 3).replace(',', '{,}')}$) direkt auf Einstein zu. Seine Borduhr lässt jede Stunde eine Lampe blinken (Eigenzeit $Δt_0 = 60$ min). **Gemessen** im Erdsystem liegen die Blitze $γ·60$ min auseinander (Zeitdilatation), beim Anflug kommen sie aber gestaucht an. Wie viele Minuten liegen zwischen zwei Blitzen, die Einstein **sieht**?`,
        checks: [
          { test: v => Math.abs(v - Cl.measured) < Cl.measured * .02, msg: 'Das ist die **gemessene** Zeit $γ·Δt_0$. Beim Anflug kommen die Blitze gestaucht an: mal $(1 − v/c)$.' },
          { test: v => Math.abs(v - 60 * (1 - Cl.beta)) < 60 * (1 - Cl.beta) * .02, msg: 'Die Zeitdilatation fehlt: Gemessen liegen die Blitze $γ·60$ min auseinander, erst das wird mal $(1 − v/c)$ gestaucht.' },
          { test: v => Math.abs(v - 60 / Cl.gamma) < .6, msg: 'Durch $γ$ ist die falsche Richtung: Die bewegte Uhr geht gemessen **langsamer**, also $γ·60$ min. Danach mal $(1 − v/c)$.' },
          { test: v => Math.abs(v - Cl.gamma * (1 + Cl.beta) * 60) < 1, msg: 'Mal $(1 + v/c)$ gilt beim **Wegflug**. Beim Anflug werden die Abstände kürzer: mal $(1 − v/c)$.' },
          { test: v => Math.abs(v - 60) < .3, msg: '60 min ist die Eigenzeit an Bord. Gefragt ist, was Einstein sieht.' }
        ],
        hint: 'Erst messen: $γ·60$ min. Dann sehen: mal $(1 − v/c)$.',
        solution: `Gemessen: $γ·60 ≈ ${tex2(Cl.measured)}$ min. Gesehen: $${tex2(Cl.measured)}·(1 − ${tex2(Cl.beta)}) ≈ ${tex2(Cl.seen)}$ min.`,
        explain: 'Gemessen geht die Uhr langsamer, gesehen beim Anflug **schneller**. Der Faktor $γ·(1 − v/c)$ ist genau der Dopplerfaktor aus Welt 5 – wie die 3 Geburtstagsgrüße pro Jahr im Anflug bei $0{,}8\\,c$ (Welt 4).' },
      { type: 'mcq', label: 'Nachgedacht',
        q: 'Zweisteins Borduhr geht **gemessen** langsamer (Zeitdilatation), Einstein **sieht** sie beim Anflug aber schneller gehen als seine eigene. Ist das ein Widerspruch?',
        opts: [
          { t: 'Nein: Gemessen wird mit Uhren vor Ort, gesehen wird Licht mit immer kürzerem Weg.', ok: true, why: 'Genau. Zwei verschiedene Fragen: Wann tickt die Uhr (Messung mit synchronisierten Uhren im Erdsystem)? Wann kommt das Bild des Ticks an (Laufzeit)? Beim Anflug wird jeder Weg kürzer, das staucht die Ankünfte.' },
          { t: 'Ja: Eine der beiden Aussagen über die Uhr muss falsch sein.', why: 'Beide stimmen. Gemessen: Faktor $γ$ langsamer. Gesehen: zusätzlich mal $(1 − v/c)$, und das überwiegt beim Anflug.' },
          { t: 'Nein, denn die Zeitdilatation gilt nur beim Wegfliegen.', why: 'Die Zeitdilatation hängt nicht von der Richtung ab: Gemessen geht die bewegte Uhr immer um den Faktor $γ$ langsamer. Nur das **Sehen** hängt von der Richtung ab.' }
        ], hint: 'Messen: Uhren vor Ort. Sehen: Licht mit Laufzeit.' }
    ];

    /* ---------- Freies Spiel ---------- */
    const freeVals = h('div');
    const slB = slider({ id: 'w6u-b', label: 'Geschwindigkeit $v$', min: .05, max: .95, step: .01, value: fbeta, show: v => `${fmtFix(v, 2)} c`, oninput: v => { fbeta = v; T2.stop(); renderFree(); save(); } });
    const dirSeg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Richtung' });
    [[false, 'Anflug'], [true, 'Wegflug (Bonus)']].forEach(([k, l]) => {
      const c = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(away === k) }, l);
      c.addEventListener('click', () => { away = k; $$('.chip', dirSeg).forEach(x => x.setAttribute('aria-pressed', 'false')); c.setAttribute('aria-pressed', 'true'); T2.stop(); Sound.play('click'); renderFree(); save(); });
      dirSeg.append(c);
    });
    function renderFree() {
      T2.render();
      const RR = freeR();
      freeVals.innerHTML = '';
      freeVals.append(h('div', { class: away ? 'note' : 'fb', html: rich(away
        ? `**Bonus: Wegflug.** Das Schiff fliegt von 2 Lj auf 10 Lj hinaus. Jeder Blitz hat einen **längeren** Weg als der vorige: $Δt_{sehen} = Δt·(1 + v/c)$ und $v_{schein} = \\frac{v}{1 + v/c} = ${tex2(RR.vSeen)}\\,c$. Das ist nie mehr als $\\frac{c}{2}$.`
        : `**Anflug** von 10 Lj auf 2 Lj: $Δt_{sehen} = Δt·(1 − v/c)$ und $v_{schein} = \\frac{v}{1 − v/c} = ${tex2(RR.vSeen)}\\,c$. Ab $v > 0{,}5\\,c$ scheinbar schneller als Licht.`) }));
      ctx.setHelp({ values: { 'v/c': fmtFix(fbeta, 2), Richtung: away ? 'Wegflug' : 'Anflug', 'Δt gemessen': f2(RR.dt) + ' J', 'Δt gesehen': f2(RR.dtSeen) + ' J', 'v_schein': f2(RR.vSeen) + ' c' } });
    }

    /* ---------- Aufbau ---------- */
    const paneA = h('div', { class: 'stack' });
    const paneB = h('div', { class: 'stack', hidden: true });
    const tabBar = tabs([{ label: 'Aufträge', done: ctx.done() }, { label: 'Freies Spiel' }], i => {
      tab = i; paneA.hidden = i !== 0; paneB.hidden = i !== 1; T1.stop(); T2.stop(); T1.render(); renderFree(); save();
      if (i === 0) ctx.setHelp({ values: { 'v/c': f2(R.beta), 'Boje 1': f2(R.d1) + ' Lj', 'Boje 2': f2(R.d2) + ' Lj' } });
    }, tab);
    root.append(
      profSays('Ein Raumschiff fliegt **direkt auf Einstein zu** und blitzt bei zwei Bojen. Für jeden Blitz gilt: **Ankunft = Aussendezeit + Laufzeit.** Rechne mit $c = 1$ Lichtjahr pro Jahr – dann ist eine Geschwindigkeit von $0{,}8\\,c$ einfach $0{,}8$ Lj pro Jahr.', { scale: 2, who: 'Einstein', sprite: 'einstein' }),
      tabBar, paneA, paneB);
    const series = K.series({
      label: 'Frage', defs, st, save,
      onSolved: () => T1.render(),
      onAll: () => {
        const m = K.mistakesOf(st);
        tabBar.markDone(0);
        ctx.finish(starsFrom(m, 1, 4), `Überlicht-Rätsel geschafft! ${m ? m + ' Fehlversuch(e).' : 'Alles auf Anhieb.'} $v_{schein} = \\frac{v}{1 − v/c}$ ist jetzt im Formelheft.`);
        Progress.clearPart('w6', 'ueberlicht');
      }
    });
    paneA.append(h('div', { class: 'w6-cq' }, T1.el), series.el,
      why('**So rechnest du:** Für jeden Blitz $t_{an} = t_{aus} + \\frac{d}{c}$. Fliegt das Schiff in $Δt$ die Strecke $s = v·Δt$ näher, startet der zweite Blitz um $Δt$ später, braucht aber $\\frac{v·Δt}{c}$ weniger: $Δt_{sehen} = Δt·(1 − \\frac{v}{c})$. Daraus $v_{schein} = \\frac{s}{Δt_{sehen}} = \\frac{v}{1 − v/c}$.<br>**Kein Widerspruch:** Gemessen ist das Schiff langsamer als Licht. Nur die Ankünfte sind gestaucht. Derselbe Faktor $(1 − v/c)$ steckt im Dopplereffekt (Welt 5).', 'Warum? (Zeitstrahl)'),
      why('**Bonus: echte Astronomie.** Seit 1971 sieht man mit Radioteleskopen in Quasaren (z. B. 3C 279 und 3C 273) Materie-Klumpen, die sich scheinbar mit mehreren $c$ bewegen, bei 3C 273 etwa $10\\,c$. Im Jet der Galaxie M87 hat das Hubble-Teleskop scheinbar $4\\,c$ bis $6\\,c$ gemessen. Diese Jets fliegen fast, aber nicht genau auf uns zu und bewegen sich dabei **quer** am Himmel. Dann gilt $v_{schein} = \\frac{v·\\sin θ}{1 − \\frac{v}{c}·\\cos θ}$ ($θ$ = Winkel zur Sichtlinie), höchstens $γ·v$.', 'Bonus: Überlicht im Weltall'));
    paneB.append(h('div', { class: 'w6-cq' }, h('div', { class: 'w6-lab' }, h('div', { class: 'sheet w6-controls' }, h('h3', {}, 'Freies Spiel'), slB, dirSeg, freeVals), T2.el)));
    paneA.hidden = tab !== 0; paneB.hidden = tab !== 1;
    T1.render(); renderFree();
    if (tab === 0) ctx.setHelp({ values: { 'v/c': f2(R.beta), 'Boje 1': f2(R.d1) + ' Lj', 'Boje 2': f2(R.d2) + ' Lj' } });
    save();
    return () => { T1.stop(); T2.stop(); };
  });
})();
