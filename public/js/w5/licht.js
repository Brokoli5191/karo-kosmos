'use strict';
/* =====================================================================
   Welt 5 · Modus 4: Schall gegen Licht
   Gleiche Situation, Medium an oder aus. Diagramm f'/f über β = v/c für
   Schall-Quelle, Schall-Beobachter und Licht (nähern / entfernen).
   Kernidee (Welt 1 + Welt 2): Klassische Quellformel mit Zeitdilatation
   und klassische Beobachterformel mit Zeitdilatation geben dasselbe:
   f' = f·√((1 − β)/(1 + β)) – darum ist die Lichtformel symmetrisch.
   ===================================================================== */
(() => {
  const D = KKDop;
  const CURVES = {
    src: { name: 'Schall: Quelle bewegt sich', a: b => 1 / (1 - b), r: b => 1 / (1 + b), cls: 'var(--red)', dash: '' },
    obs: { name: 'Schall: Beobachter bewegt sich', a: b => 1 + b, r: b => 1 - b, cls: 'var(--ok)', dash: '7 5' },
    light: { name: 'Licht (nur Relativgeschwindigkeit)', a: b => D.kFactor(b), r: b => 1 / D.kFactor(b), cls: 'var(--w-accent)', dash: '' },
    trans: { name: 'Bonus: Licht quer zur Blickrichtung', a: b => 1 / D.gammaB(b), r: b => 1 / D.gammaB(b), cls: 'var(--pencil)', dash: '2 4' }
  };

  const STEPS = [
    { kind: 'num', label: 'Frage', q: 'Schall: Eine Sirene fährt mit $v = 0{,}5·c$ (halbe Schallgeschwindigkeit) auf dich zu, du stehst in ruhender Luft. Um welchen Faktor ist die Frequenz bei dir erhöht? Gib $f\'/f$ an.',
      unit: '', answer: 2, rel: .01,
      checks: [
        { test: x => Math.abs(x - 1.5) < .02, msg: '1,5 ist $\\frac{c + v}{c}$ – die Formel, wenn **du** fährst. Hier fährt die Quelle: $\\frac{c}{c − v}$.' },
        { test: x => Math.abs(x - Math.sqrt(3)) < .02, msg: '1,73 wäre die Lichtformel. Beim Schall mit fahrender Quelle gilt $\\frac{c}{c − v}$.' },
        { test: x => x < 1, msg: 'Beim Nähern wird der Ton höher, der Faktor ist größer als 1.' }
      ], hint: 'Quelle nähert sich: $f\' = f·\\frac{c}{c − v}$, hier mit $v = 0{,}5·c$.', solution: '$\\frac{f\'}{f} = \\frac{c}{c − v} = \\frac{1}{1 − 0{,}5} = 2$' },
    { kind: 'num', label: 'Frage', q: 'Licht: Ein Raumschiff fliegt mit $v = 0{,}5·c$ (halbe Lichtgeschwindigkeit) auf dich zu und sendet Licht der Frequenz $f$. Um welchen Faktor ist die Frequenz bei dir erhöht? Für Licht gilt beim Nähern $\\frac{f\'}{f} = \\sqrt{\\frac{1 + v/c}{1 − v/c}}$.',
      unit: '', answer: Math.sqrt(3), rel: .01,
      checks: [
        { test: x => Math.abs(x - 2) < .02, msg: '2 wäre die Schallformel für eine Quelle, die sich nähert. Beim Licht steckt die Zeitdilatation mit drin.' },
        { test: x => Math.abs(x - 1.5) < .02, msg: '1,5 wäre die Schallformel für einen Beobachter, der sich nähert.' },
        { test: x => Math.abs(x - 3) < .03, msg: '3 ist erst $\\frac{1{,}5}{0{,}5}$ – die Wurzel fehlt noch.' },
        { test: x => x < 1, msg: 'Beim Nähern wird die Frequenz größer, der Faktor ist größer als 1.' }
      ], hint: '$\\frac{1 + 0{,}5}{1 − 0{,}5} = 3$, dann die Wurzel.', solution: '$\\frac{f\'}{f} = \\sqrt{\\frac{1{,}5}{0{,}5}} = \\sqrt{3} ≈ 1{,}73$' },
    { kind: 'mcq', label: 'Frage', q: 'Gleiche Relativgeschwindigkeit, andere Sicht: Im System des Raumschiffs ruht das Raumschiff, und du fliegst mit $0{,}5·c$ auf es zu. Es sendet Licht der Frequenz $f$. Um welchen Faktor ist die Frequenz bei dir erhöht?',
      opts: [
        { t: 'Wieder um den Faktor $\\sqrt{3} ≈ 1{,}73$.', ok: true, why: 'Beim Licht gibt es kein Medium, also kein „wer bewegt sich wirklich?“. Es zählt nur die Relativgeschwindigkeit $0{,}5·c$ – dasselbe Ergebnis.' },
        { t: 'Um den Faktor $1{,}5$ wie beim Schall-Beobachter.', why: 'Das stimmte, wenn Licht ein Medium hätte, gegenüber dem du dich bewegst. Michelson-Morley zeigt: Es gibt keins.' },
        { t: 'Um den Faktor $2$ wie bei der Schall-Quelle.', why: 'Die Schallformel gilt für Licht nicht. Für Licht kommt bei derselben Relativgeschwindigkeit immer $\\sqrt{3}$ heraus.' }
      ], hint: 'Gibt es beim Licht ein Medium, gegenüber dem man sich bewegt?' },
    { kind: 'custom', label: 'Herleitung', q: 'Warum steckt in der Lichtformel die Zeitdilatation? Bring die Schritte in die richtige Reihenfolge. Situation: Eine Lichtquelle (Frequenz $f$) entfernt sich mit $v$ vom Beobachter, $β = \\frac{v}{c}$, gerechnet im Inertialsystem des Beobachters.',
      done: '$f\' = \\frac{f}{γ·(1 + β)} = f·\\sqrt{\\frac{1 − β}{1 + β}}$, also $λ\' = λ·\\sqrt{\\frac{1 + β}{1 − β}}$.', answerText: 'richtige Reihenfolge',
      steps: [
        { t: 'Im System des Beobachters bewegt sich die Quelle mit $v$ weg. Klassisch (wie beim Schall, aber mit der Lichtgeschwindigkeit $c$) wäre $f\' = f·\\frac{c}{c + v} = \\frac{f}{1 + β}$.', need: '' },
        { t: 'Aber die Uhr der Quelle geht für den Beobachter um den Faktor $γ$ langsamer (Welt 2): Zwischen zwei Wellenbergen vergeht für ihn $γ·T$ statt $T$, die Quelle sendet für ihn nur mit $\\frac{f}{γ}$.', need: '' },
        { t: 'Beides zusammen: $f\' = \\frac{f}{γ}·\\frac{1}{1 + β} = \\frac{f}{γ·(1 + β)}$.', need: 'Zusammensetzen kannst du erst, wenn die klassische Formel **und** die Zeitdilatation dastehen.' },
        { t: '$γ = \\frac{1}{\\sqrt{1 − β^2}} = \\frac{1}{\\sqrt{(1 − β)(1 + β)}}$ einsetzen: $f\' = f·\\frac{\\sqrt{(1 − β)(1 + β)}}{1 + β}$. **| γ einsetzen**', need: '$γ$ setzt du ein, wenn $f\' = \\frac{f}{γ·(1 + β)}$ dasteht.' },
        { t: 'Kürzen: $f\' = f·\\sqrt{\\frac{1 − β}{1 + β}}$, also $λ\' = λ·\\sqrt{\\frac{1 + β}{1 − β}}$. **| kürzen, λ = c/f**', need: 'Kürzen ist der letzte Schritt.' }
      ], free: [[0, 1]] },
    { kind: 'custom', label: 'Lückentext', q: 'Und aus Sicht der Quelle? Im Inertialsystem der Quelle ruht die Quelle (Frequenz $f$), der Beobachter entfernt sich mit $v$, $β = \\frac{v}{c}$. Wähl für jede Lücke die Option, die einen wahren Satz ergibt.',
      done: 'Beide Wege geben $f\' = f·\\sqrt{\\frac{1 − β}{1 + β}}$: Die Lichtformel ist symmetrisch.', answerText: 'alle Lücken richtig',
      text: 'Im System der Quelle trifft der Beobachter klassisch $f\' = f·$ [0] Wellenberge pro Sekunde (gemessen mit der Uhr der Quelle). Seine eigene Uhr geht im System der Quelle um den Faktor $γ$ [1]. In seiner Eigenzeit zählt er darum [2] Wellenberge pro Sekunde: $f\' =$ [3] $·f·(1 − β)$. Mit $γ = \\frac{1}{\\sqrt{(1 − β)(1 + β)}}$ wird daraus $f\' = f·$ [4]. Beide Rechnungen geben [5] Ergebnis: Die Lichtformel ist symmetrisch.',
      gaps: [
        { opts: ['$(1 − β)$', '$(1 + β)$', '$\\frac{1}{1 − β}$'], ok: 0, why: 'Klassisch, Beobachter entfernt sich: $f\' = f·\\frac{c − v}{c} = f·(1 − β)$.' },
        { opts: ['langsamer', 'schneller', 'gleich schnell'], ok: 0, why: 'Für die Quelle bewegt sich die Uhr des Beobachters – sie geht um den Faktor $γ$ langsamer.' },
        { opts: ['mehr', 'weniger', 'gleich viele'], ok: 0, why: 'Seine Uhr zählt weniger Sekunden, also fallen in eine Sekunde seiner Eigenzeit mehr Wellenberge: Faktor $γ$.' },
        { opts: ['$γ$', '$\\frac{1}{γ}$', '$γ^2$'], ok: 0, why: '$f\' = γ·f·(1 − β)$.' },
        { opts: ['$\\sqrt{\\frac{1 − β}{1 + β}}$', '$\\sqrt{\\frac{1 + β}{1 − β}}$', '$(1 − β)^2$'], ok: 0, why: '$γ·(1 − β) = \\frac{1 − β}{\\sqrt{(1 − β)(1 + β)}} = \\sqrt{\\frac{1 − β}{1 + β}}$.' },
        { opts: ['dasselbe', 'ein anderes', 'kein'], ok: 0, why: 'Beide Wege liefern $f·\\sqrt{\\frac{1 − β}{1 + β}}$: Es zählt nur die Relativgeschwindigkeit.' }
      ] },
    { kind: 'num', label: 'Frage', q: 'Ein Stern entfernt sich mit $v = 0{,}6·c$ von uns. Eine Spektrallinie liegt im Labor bei $λ = 500$ nm. Bei welcher Wellenlänge misst man sie im Licht des Sterns?',
      unit: 'nm', answer: 1000, rel: .01,
      checks: [
        { test: x => Math.abs(x - 800) < 8, msg: '800 nm wäre die Schallformel ($λ\' = λ·(1 + β)$). Für Licht gilt $λ\' = λ·\\sqrt{\\frac{1 + v/c}{1 − v/c}}$.' },
        { test: x => Math.abs(x - 1250) < 12, msg: '1250 nm wäre $\\frac{λ}{1 − β}$, die Schallformel für einen Beobachter. Für Licht gilt die Wurzelformel.' },
        { test: x => Math.abs(x - 250) < 3, msg: '250 nm wäre eine Annäherung (Blauverschiebung). Der Stern entfernt sich.' },
        { test: x => Math.abs(x - 2000) < 20, msg: '2000 nm: Die Wurzel fehlt. $\\sqrt{\\frac{1{,}6}{0{,}4}} = \\sqrt{4} = 2$.' }
      ], hint: 'Quelle entfernt sich: $λ\' = λ·\\sqrt{\\frac{1 + v/c}{1 − v/c}}$.', solution: '$λ\' = 500\\,\\text{nm}·\\sqrt{\\frac{1{,}6}{0{,}4}} = 500\\,\\text{nm}·2 = 1000\\,\\text{nm}$ – schon im Infraroten.' },
    { kind: 'mcq', label: 'Frage', q: 'Für kleine Geschwindigkeiten $v ≪ c$, zum Beispiel $v = 0{,}01·c$: Was gilt beim Nähern für die drei Formeln (Schall-Quelle, Schall-Beobachter, Licht)?',
      opts: [
        { t: 'Alle drei geben fast dasselbe: $f\' ≈ f·(1 + \\frac{v}{c})$.', ok: true, why: 'Bei $0{,}01·c$: $1{,}0101$, $1{,}0100$ und $1{,}01005$. Darum gilt bei Sternen $z ≈ \\frac{v}{c}$. Erst bei großen $v$ gehen die Formeln auseinander.' },
        { t: 'Die Lichtformel gibt immer ungefähr das Doppelte.', why: 'Nein: Für kleine $v$ liegen alle drei bei $1 + \\frac{v}{c}$. Im Diagramm laufen die Kurven bei kleinem $β$ zusammen.' },
        { t: 'Nur die Lichtformel ändert die Frequenz merklich.', why: 'Alle drei ändern die Frequenz um ungefähr $\\frac{v}{c}$, also hier um rund 1 %.' }
      ], hint: 'Schau ins Diagramm: Was machen die Kurven bei kleinem $β$?' }
  ];
  W5Data.licht = STEPS;

  registerMode('w5', 'licht', (root, ctx) => {
    const P0 = Store.data.parts['w5/licht'] || {};
    const state = { i: P0.i || 0, m: P0.m || 0, view: P0.view };
    let beta = Number.isFinite(P0.beta) ? clamp(P0.beta, 0, .9) : .5;
    let dir = P0.dir === 'r' ? 'r' : 'a';
    let medium = P0.medium === 'licht' ? 'licht' : 'schall';
    let bonus = !!P0.bonus;
    const save = () => { Store.data.parts['w5/licht'] = { i: state.i, m: state.m, view: state.view, beta, dir, medium, bonus }; Store.save(); };

    const plot = h('div', { class: 'w5-plot w5-g-plot' });
    const legend = h('div', { class: 'w5-legend' });
    const table = h('div', { class: 'tbl-wrap w5-g-read' });
    const seg = (items, cur, on) => {
      const s = h('div', { class: 'seg', role: 'group' });
      const bs = items.map(([k, l]) => { const b = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(cur() === k) }, l); b.addEventListener('click', () => { on(k); bs.forEach((x, j) => x.setAttribute('aria-pressed', String(items[j][0] === k))); Sound.play('click'); render(); save(); }); s.append(b); return b; });
      return s;
    };
    const medSeg = seg([['schall', 'Medium an: Schall in Luft'], ['licht', 'Medium aus: Licht']], () => medium, k => { medium = k; });
    const dirSeg = seg([['a', 'nähern'], ['r', 'entfernen']], () => dir, k => { dir = k; });
    const bonusBtn = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(bonus) }, 'Bonus: quer zur Blickrichtung');
    bonusBtn.addEventListener('click', () => { bonus = !bonus; bonusBtn.setAttribute('aria-pressed', String(bonus)); Sound.play('click'); render(); save(); });
    const bSlider = slider({ id: 'w5-beta', label: 'Geschwindigkeit $β = v/c$', min: 0, max: .9, step: .01, value: beta, show: x => fmt(x, 2), oninput: x => { beta = x; render(); } });
    bSlider.input.addEventListener('change', save);
    const ctrl = h('div', { class: 'sheet w5-ctrl w5-g-ctrl' }, h('h3', {}, 'Steuerung'), medSeg, dirSeg, bSlider, bonusBtn,
      h('p', { class: 'muted', html: rich('$c$ ist beim Schall die Schallgeschwindigkeit (343 m/s), beim Licht $3·10^8$ m/s. Verglichen wird bei gleichem $β = v/c$.') }));
    const slot = h('div', { class: 'w5-g-steps' });
    root.append(
      W5Kit.say(W5Kit.WHO.ein, 'Gleiche Situation, einmal mit Medium (Schall in Luft) und einmal ohne (Licht). Beim Schall zählt, **wer** sich gegenüber der Luft bewegt. Beim Licht gibt es keine Luft und keinen Äther – also nur die Relativgeschwindigkeit.'),
      h('div', { class: 'w5-labwrap' }, h('div', { class: 'w5-lab b' }, h('div', { class: 'w5-g-stage stack-s' }, plot, legend), table, slot, ctrl)),
      why('**Warum ist die Lichtformel symmetrisch?** Rechnet man im System des Beobachters, bewegt sich die Quelle: klassische Quellformel $\\frac{f}{1 + β}$, dazu geht die Quelluhr um den Faktor $γ$ langsamer ⇒ $\\frac{f}{γ(1 + β)}$. Rechnet man im System der Quelle, bewegt sich der Beobachter: klassische Beobachterformel $f·(1 − β)$, dazu geht die Beobachteruhr um den Faktor $γ$ langsamer ⇒ $γ·f·(1 − β)$. Beides ist $f·\\sqrt{\\frac{1 − β}{1 + β}}$. Die Lichtkurve liegt darum genau zwischen den beiden Schallkurven (geometrisches Mittel).', 'Warum symmetrisch?'),
      why('**Bonus: transversaler Dopplereffekt.** Kommt das Licht im System des Beobachters genau **quer** zur Bewegung der Quelle an, gibt es klassisch keine Verschiebung (beim Schall: $f\' = f$). Beim Licht bleibt die Zeitdilatation übrig: $f\' = \\frac{f}{γ}$, eine kleine Rotverschiebung. Das ist reine Zeitdilatation (Welt 2) und wurde 1938 von Ives und Stilwell mit schnellen Wasserstoff-Ionen bestätigt.', 'Bonus: quer'));

    function render() {
      const W = 320, H = 220, x0 = 40, x1 = 308, yb = 196, yt = 16;
      const ymax = dir === 'a' ? 4 : 1.1;
      const X = b => x0 + b / .9 * (x1 - x0), Y = q => yb - Math.min(q, ymax) / ymax * (yb - yt);
      const keys = ['src', 'obs', 'light'].concat(bonus ? ['trans'] : []);
      const strong = k => (medium === 'schall' ? k === 'src' || k === 'obs' : k === 'light' || k === 'trans');
      let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="f′/f über v/c für Schall und Licht">`;
      for (let q = 0; q <= ymax + 1e-9; q += dir === 'a' ? 1 : .2) svg += `<line x1="${x0}" y1="${Y(q).toFixed(1)}" x2="${x1}" y2="${Y(q).toFixed(1)}" class="gridl"/><text x="${x0 - 6}" y="${(Y(q) + 4).toFixed(1)}" class="num" text-anchor="end">${fmt(q, 1)}</text>`;
      for (let b = 0; b <= .9 + 1e-9; b += .1) svg += `<text x="${X(b).toFixed(1)}" y="${yb + 14}" class="num" text-anchor="middle">${fmt(b, 1)}</text>`;
      svg += `<line x1="${x0}" y1="${yb}" x2="${x1}" y2="${yb}" class="ax"/><line x1="${x0}" y1="${yb}" x2="${x0}" y2="${yt}" class="ax"/>`;
      svg += `<text x="${x0 + 6}" y="${yt + 10}" class="lab">f′/f (${dir === 'a' ? 'nähern' : 'entfernen'})</text><text x="${x1}" y="${yb - 6}" class="lab" text-anchor="end">β = v/c</text>`;
      for (const k of keys) {
        const Cv = CURVES[k], fn = dir === 'a' ? Cv.a : Cv.r;
        let pts = '';
        for (let b = 0; b <= .9 + 1e-9; b += .005) { const q = fn(b); if (q > ymax * 1.02) break; pts += `${X(b).toFixed(1)},${Y(q).toFixed(1)} `; }
        svg += `<polyline points="${pts}" fill="none" stroke="${Cv.cls}" stroke-width="${strong(k) ? 3.2 : 1.6}" ${Cv.dash ? `stroke-dasharray="${Cv.dash}"` : ''} opacity="${strong(k) ? 1 : .45}"/>`;
        const q = fn(beta);
        if (q <= ymax) svg += `<circle cx="${X(beta).toFixed(1)}" cy="${Y(q).toFixed(1)}" r="${strong(k) ? 4.5 : 3}" fill="${Cv.cls}"/>`;
      }
      svg += `<line x1="${X(beta).toFixed(1)}" y1="${yt}" x2="${X(beta).toFixed(1)}" y2="${yb}" class="cur"/></svg>`;
      plot.innerHTML = svg;
      legend.innerHTML = keys.map(k => `<span style="color:${CURVES[k].cls}"><i class="${CURVES[k].dash ? 'dash' : ''}"></i><span style="color:var(--text)">${CURVES[k].name}</span></span>`).join('');
      const v = k => (dir === 'a' ? CURVES[k].a : CURVES[k].r)(beta);
      const rows = [
        ['Schall: Quelle bewegt sich', dir === 'a' ? '$\\frac{c}{c − v}$' : '$\\frac{c}{c + v}$', v('src')],
        ['Schall: Beobachter bewegt sich', dir === 'a' ? '$\\frac{c + v}{c}$' : '$\\frac{c − v}{c}$', v('obs')],
        ['Licht: Quelle oder Beobachter', dir === 'a' ? '$\\sqrt{\\frac{1 + β}{1 − β}}$' : '$\\sqrt{\\frac{1 − β}{1 + β}}$', v('light')]
      ];
      if (bonus) rows.push(['Bonus: Licht quer', '$\\frac{1}{γ}$', v('trans')]);
      table.innerHTML = `<table class="vals w5-tbl"><thead><tr><th>bei β = ${fmt(beta, 2)}</th><th>f′/f</th></tr></thead><tbody>${rows.map(([n, f, q]) => `<tr><td>${esc(n)}<br><small class="muted">${rich(f)}</small></td><td class="v">${fmt(q, 3)}</td></tr>`).join('')}</tbody></table>`;
      ctx.setHelp({ task: 'Schall gegen Licht: Diagramm f′/f über β = v/c für die Schallformeln (Quelle bzw. Beobachter bewegt sich gegenüber der Luft) und die Lichtformel (nur Relativgeschwindigkeit).', values: { 'β': fmt(beta, 2), Richtung: dir === 'a' ? 'nähern' : 'entfernen', 'Schall Quelle': fmt(v('src'), 3), 'Schall Beobachter': fmt(v('obs'), 3), Licht: fmt(v('light'), 3) } });
    }

    const steps = STEPS.map(S => S.kind !== 'custom' ? S : Object.assign({}, S, {
      make: done => (S.steps ? W5Kit.orderCard({ q: S.q, label: S.label, steps: S.steps, free: S.free, onDone: done }) : W5Kit.gapCard({ q: S.q, label: S.label, text: S.text, gaps: S.gaps, onDone: done })),
      solvedCard: () => (S.steps ? W5Kit.orderCard({ q: S.q, label: S.label, steps: S.steps, free: S.free, done: true }) : W5Kit.gapCard({ q: S.q, label: S.label, text: S.text, gaps: S.gaps, done: true }))
    }));
    const st = W5Kit.sequence({ label: 'Frage', steps, state, save,
      onComplete: () => {
        ctx.finish(starsFrom(state.m, 1, 3), `Schall gegen Licht geschafft! ${state.m ? state.m + ' Fehlversuch(e).' : 'Alles auf Anhieb.'} Die beiden Lichtformeln stehen jetzt im Formelheft.`);
        Progress.clearPart('w5', 'licht');
      } });
    slot.append(h('h3', { class: 'ink' }, 'Fragen'), st.el);
    render();
  });
})();
