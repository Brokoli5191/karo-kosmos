'use strict';
/* =====================================================================
   Welt 5 · Modus 5: Rechen-Trainer mit Formelwahl
   Sechs Aufgaben mit Zufallszahlen (Generatoren in physics.js): Schall-
   Quelle, Schall-Beobachter, Umkehraufgabe, Licht, Rotverschiebung, Radar.
   Jede Aufgabe: erst die Formel wählen, dann rechnen (eine Frage pro Screen).
   Schall mit schnellen Zügen (216–324 km/h): Quell- und Beobachterformel
   liegen dann mindestens 3 % auseinander, Toleranz 1 %, die falsche Formel
   bekommt eine eigene Rückmeldung.
   ===================================================================== */
(() => {
  const D = KKDop;
  const SND = { srcA: '$f\' = f·\\frac{c}{c − v}$', srcR: '$f\' = f·\\frac{c}{c + v}$', obsA: '$f\' = f·\\frac{c + v}{c}$', obsR: '$f\' = f·\\frac{c − v}{c}$' };
  const SND_NAME = { srcA: 'Quelle nähert sich', srcR: 'Quelle entfernt sich', obsA: 'Beobachter nähert sich', obsR: 'Beobachter entfernt sich' };
  const SND_SIT = { srcA: 'fährt die Quelle gegenüber der Luft auf den Beobachter zu', srcR: 'fährt die Quelle gegenüber der Luft vom Beobachter weg', obsA: 'fährt der Beobachter auf die ruhende Quelle zu', obsR: 'fährt der Beobachter von der ruhenden Quelle weg' };
  /** Fenster für „falsche Formel erkannt“: 1 % wie die Toleranz, die Werte liegen ≥ 3 % von der Lösung weg */
  const near = (x, y, r = .01) => Math.abs(x - y) <= Math.abs(y) * r;
  const n1 = x => fmt(x, 1), n2 = x => fmt(x, 2);
  const wr = (t, id) => t.wrong.find(w => w.id === id).value;

  function soundChoice(K, ctxText, ask) {
    return { kind: 'mcq', label: 'Formelwahl', q: `${ctxText} ${ask}`, task: plain(`${ctxText} ${ask}`),
      opts: Object.keys(SND).map(k => ({ t: SND[k], ok: k === K, why: k === K ? `Richtig: „${SND_NAME[K]}“. Hier ${SND_SIT[K]}. $c$ ist die Schallgeschwindigkeit, 343 m/s.` : `Das ist die Formel „${SND_NAME[k]}“. Hier ${SND_SIT[K]}.` })),
      hint: 'Zwei Fragen: Wer bewegt sich gegenüber der Luft, Quelle oder Beobachter? Und nähern oder entfernen?' };
  }
  const num = (ctxText, ask, o) => Object.assign({ kind: 'num', label: 'Rechnen', q: `${ctxText} ${ask}`, task: plain(`${ctxText} ${ask}`) }, o);

  /** Aufgabe (Zahlen aus physics.js) → zwei Fragen-Karten */
  function build(t) {
    if (t.type === 'soundSrc') {
      const A = t.kind === 'srcA';
      const ctxText = `Ein Hochgeschwindigkeitszug fährt mit ${t.kmh} km/h ${A ? 'auf dich zu' : 'von dir weg'} und hupt. Sein Signalhorn hat im Stand die Frequenz $f = ${t.f}$ Hz. Du stehst neben den Gleisen (seitlicher Abstand vernachlässigbar), die Luft ruht, Schallgeschwindigkeit $c = 343$ m/s.`;
      return [soundChoice(t.kind, ctxText, 'Welche Formel brauchst du für die Frequenz, die du hörst?'),
        num(ctxText, 'Welche Frequenz hörst du?', { unit: 'Hz', answer: t.answer, rel: t.rel,
          checks: [
            { test: x => Math.abs(x - t.f) < .5, msg: 'Das ist fast genau der Originalton. Hast du für $c$ die Lichtgeschwindigkeit eingesetzt? In der Schallformel ist $c$ die **Schallgeschwindigkeit** ≈ 343 m/s.' },
            { test: x => near(x, wr(t, 'kmh')), msg: `Du hast $v = ${t.kmh}$ eingesetzt, also km/h statt m/s. Erst umrechnen: $${t.kmh}\\,\\text{km/h} : 3{,}6 = ${t.v}$ m/s.` },
            { test: x => near(x, wr(t, 'sign')), msg: `Das ist die Formel für eine Quelle, die sich ${A ? 'entfernt' : 'nähert'}. Der Zug fährt aber ${A ? 'auf dich zu: Der Ton muss höher sein als ' + t.f + ' Hz' : 'weg: Der Ton muss tiefer sein als ' + t.f + ' Hz'}.` },
            { test: x => near(x, wr(t, 'obs')), msg: `Knapp daneben, und zwar genau um den Unterschied zwischen den Formeln: Das ist die Formel für einen **Beobachter**, der sich bewegt. Hier fährt die **Quelle** gegenüber der Luft: $f' = f·\\frac{c}{c ${A ? '−' : '+'} v}$.` }
          ], hint: 'Erst $v$ in m/s umrechnen (: 3,6), dann in die gewählte Formel einsetzen. $c = 343$ m/s.',
          solution: `$v = ${t.kmh}\\,\\text{km/h} : 3{,}6 = ${t.v}$ m/s. $f' = f·\\frac{c}{c ${A ? '−' : '+'} v} = ${t.f}\\,\\text{Hz}·\\frac{343}{343 ${A ? '−' : '+'} ${t.v}} ≈ ${n1(t.answer)}\\,\\text{Hz}$` })];
    }
    if (t.type === 'soundObs') {
      const A = t.kind === 'obsA';
      const ctxText = `Du sitzt in einem Hochgeschwindigkeitszug, der mit ${t.kmh} km/h geradlinig ${A ? 'auf eine Warnsirene zufährt' : 'von einer Warnsirene wegfährt'}. Die Sirene steht neben den Gleisen (seitlicher Abstand vernachlässigbar) und hat die Frequenz $f = ${t.f}$ Hz. Die Luft ruht, Schallgeschwindigkeit $c = 343$ m/s.`;
      return [soundChoice(t.kind, ctxText, 'Welche Formel brauchst du für die Frequenz, die du im Zug hörst?'),
        num(ctxText, 'Welche Frequenz hörst du im Zug?', { unit: 'Hz', answer: t.answer, rel: t.rel,
          checks: [
            { test: x => Math.abs(x - t.f) < .5, msg: 'Das ist fast genau der Originalton. Hast du für $c$ die Lichtgeschwindigkeit eingesetzt? In der Schallformel ist $c$ die **Schallgeschwindigkeit** ≈ 343 m/s.' },
            { test: x => near(x, wr(t, 'kmh')), msg: `Du hast $v = ${t.kmh}$ eingesetzt, also km/h statt m/s. Erst umrechnen: $${t.kmh}\\,\\text{km/h} : 3{,}6 = ${t.v}$ m/s.` },
            { test: x => near(x, wr(t, 'sign')), msg: `Das wäre ein Beobachter, der sich ${A ? 'entfernt' : 'nähert'}. Der Zug fährt aber ${A ? 'auf die Sirene zu: Der Ton muss höher sein' : 'weg: Der Ton muss tiefer sein'}.` },
            { test: x => near(x, wr(t, 'src')), msg: `Knapp daneben, und zwar genau um den Unterschied zwischen den Formeln: Das ist die Formel für eine **Quelle**, die sich bewegt. Hier ruht die Sirene in der Luft, **du** bewegst dich: $f' = f·\\frac{c ${A ? '+' : '−'} v}{c}$.` }
          ], hint: 'Erst $v$ in m/s umrechnen (: 3,6), dann in die gewählte Formel einsetzen. $c = 343$ m/s.',
          solution: `$v = ${t.kmh}\\,\\text{km/h} : 3{,}6 = ${t.v}$ m/s. $f' = f·\\frac{c ${A ? '+' : '−'} v}{c} = ${t.f}\\,\\text{Hz}·\\frac{343 ${A ? '+' : '−'} ${t.v}}{343} ≈ ${n1(t.answer)}\\,\\text{Hz}$` })];
    }
    if (t.type === 'soundInv') {
      const ctxText = `Die Sirene einer Rettung hat im Stand die Frequenz $f = ${t.f}$ Hz. Die Rettung fährt geradlinig auf dich zu, und du hörst $f' = ${n1(t.fHeard)}$ Hz. Die Luft ruht, Schallgeschwindigkeit $c = 343$ m/s.`;
      return [soundChoice('srcA', ctxText, 'Welche Formel stellst du nach $v$ um?'),
        num(ctxText, 'Wie schnell fährt die Rettung? Gib $v$ in m/s an.', { unit: 'm/s', answer: t.answer, rel: t.rel,
          checks: [
            { test: x => near(x, wr(t, 'obs')), msg: 'Das wäre richtig, wenn du auf die stehende Rettung zufährst (Beobachter-Formel). Hier fährt die Rettung: $f\' = f·\\frac{c}{c − v}$ nach $v$ umstellen.' },
            { test: x => Math.abs(x) > 1e4, msg: 'Viel zu groß: In der Schallformel ist $c$ die **Schallgeschwindigkeit** ≈ 343 m/s, nicht die Lichtgeschwindigkeit.' },
            { test: x => x < 0, msg: 'Negativ: Du hast $f$ und $f\'$ vertauscht. Beim Nähern ist $f\' > f$, also $v = c·(1 − \\frac{f}{f\'}) > 0$.' },
            { test: x => near(x, t.answer * 3.6, .02), msg: 'Das ist die Geschwindigkeit in km/h. Gefragt ist m/s, oder schreib „km/h“ dazu.' }
          ], hint: 'Umstellen: $\\frac{f}{f\'} = \\frac{c − v}{c}$, also $v = c·(1 − \\frac{f}{f\'})$.',
          solution: `$v = c·(1 − \\frac{f}{f'}) = 343\\,\\text{m/s}·(1 − \\frac{${t.f}}{${n1(t.fHeard)}}) ≈ ${n1(t.answer)}\\,\\text{m/s}$, also rund $${fmt(t.answer * 3.6, 0)}$ km/h.` })];
    }
    if (t.type === 'light') {
      const R = t.kind === 'lightR';
      const b = fmt(t.beta, 2);
      const ctxText = `Ein Raumschiff (Gedankenexperiment) ${R ? 'entfernt sich' : 'fliegt'} mit $v = ${b}·c$ ${R ? 'von dir' : 'auf dich zu'} und sendet Laserlicht, das im Raumschiff die Wellenlänge $λ = ${t.lam}$ nm hat. Lichtgeschwindigkeit $c = 3·10^8$ m/s.`;
      const L = { rr: '$λ\' = λ·\\sqrt{\\frac{1 + v/c}{1 − v/c}}$', ra: '$λ\' = λ·\\sqrt{\\frac{1 − v/c}{1 + v/c}}$', cr: '$λ\' = λ·\\frac{c + v}{c}$', ca: '$λ\' = λ·\\frac{c − v}{c}$' };
      const good = R ? 'rr' : 'ra';
      const why = {
        rr: R ? 'Richtig: Licht, Quelle entfernt sich. Die Wellenlänge wird größer (Rotverschiebung).' : 'Das ist die Formel für eine Quelle, die sich **entfernt**. Hier kommt das Raumschiff näher: Die Wellenlänge wird kürzer.',
        ra: R ? 'Das ist die Formel für eine Quelle, die sich **nähert**. Hier entfernt sich das Raumschiff: Die Wellenlänge wird länger.' : 'Richtig: Licht, Quelle nähert sich. Die Wellenlänge wird kürzer (Blauverschiebung).',
        cr: 'Das ist die Schallformel (Quelle entfernt sich, als Wellenlänge). Licht hat kein Medium, seine Formel enthält die Zeitdilatation und eine Wurzel.',
        ca: 'Das ist die Schallformel (Quelle nähert sich, als Wellenlänge). Für Licht gilt die Formel mit Wurzel und Zeitdilatation.'
      };
      const ask1 = 'Welche Formel brauchst du für die Wellenlänge, die du misst?';
      return [{ kind: 'mcq', label: 'Formelwahl', q: `${ctxText} ${ask1}`, task: plain(`${ctxText} ${ask1}`),
        opts: Object.keys(L).map(k => ({ t: L[k], ok: k === good, why: why[k] })), hint: 'Hat Licht ein Medium? Und wird $λ$ beim Entfernen größer oder kleiner?' },
      num(ctxText, 'Welche Wellenlänge misst du?', { unit: 'nm', answer: t.answer, rel: t.rel,
        checks: [
          { test: x => near(x, wr(t, 'classSrc')), msg: 'Das ist die Schallformel für eine bewegte Quelle. Licht braucht die Formel mit Wurzel, sie enthält die Zeitdilatation.' },
          { test: x => near(x, wr(t, 'classObs')), msg: 'Das ist die Schallformel für einen bewegten Beobachter. Beim Licht gibt es diesen Unterschied nicht, es gilt die Wurzelformel.' },
          { test: x => near(x, wr(t, 'noRoot')), msg: 'Die Wurzel fehlt noch: Erst den Bruch ausrechnen, dann die Wurzel ziehen.' },
          { test: x => near(x, wr(t, 'swap')), msg: R ? 'Das wäre eine Annäherung (kürzere Wellenlänge). Das Raumschiff entfernt sich: $λ\'$ wird größer.' : 'Das wäre ein Entfernen (längere Wellenlänge). Das Raumschiff kommt näher: $λ\'$ wird kleiner.' }
        ], hint: R ? 'Quelle entfernt sich: $λ\' = λ·\\sqrt{\\frac{1 + v/c}{1 − v/c}}$' : 'Quelle nähert sich: $λ\' = λ·\\sqrt{\\frac{1 − v/c}{1 + v/c}}$',
        solution: `$λ' = λ·\\sqrt{\\frac{1 ${R ? '+' : '−'} v/c}{1 ${R ? '−' : '+'} v/c}} = ${t.lam}\\,\\text{nm}·\\sqrt{\\frac{1 ${R ? '+' : '−'} ${b}}{1 ${R ? '−' : '+'} ${b}}} ≈ ${n1(t.answer)}\\,\\text{nm}$` })];
    }
    if (t.type === 'redshift') {
      const G = t.kind === 'galaxy';
      const ctxText = `Im Spektrum ${G ? 'einer Galaxie' : 'eines Sterns'} liegt die Wasserstofflinie Hα bei $λ' = ${n2(t.lamObs)}$ nm. Im Labor (ruhende Quelle) liegt sie bei $λ = 656{,}3$ nm. Lichtgeschwindigkeit $c = 3·10^5$ km/s.`;
      const opts = [
        { t: '$v ≈ \\frac{Δλ}{λ}·c$', ok: true, why: 'Richtig: $z = \\frac{Δλ}{λ} ≈ \\frac{v}{c}$ für $v ≪ c$, also $v ≈ z·c$.' },
        { t: '$v ≈ \\frac{λ}{Δλ}·c$', why: 'Gestürzt: $z = \\frac{Δλ}{λ}$ ist eine kleine Zahl. So käme ein Vielfaches der Lichtgeschwindigkeit heraus.' },
        { t: '$v ≈ Δλ·c$', why: 'Hier fehlt die Division durch $λ$. $Δλ$ hat die Einheit nm, $z = Δλ/λ$ ist eine reine Zahl.' },
        { t: '$v ≈ \\frac{Δλ}{λ}·343\\,\\text{m/s}$', why: 'Das ist Licht, nicht Schall: Hier gehört die Lichtgeschwindigkeit hinein.' }
      ];
      const z = t.dl / t.lam0;
      const ask1 = 'Welche Formel brauchst du für die Geschwindigkeit in Blickrichtung?';
      return [{ kind: 'mcq', label: 'Formelwahl', q: `${ctxText} ${ask1}`, task: plain(`${ctxText} ${ask1}`), opts, hint: 'Welche Größe ist eine reine Zahl, und welche Geschwindigkeit gehört zum Licht?' },
        num(ctxText, `Wie groß ist die Geschwindigkeit ${G ? 'der Galaxie' : 'des Sterns'} in Blickrichtung? Gib den Betrag in km/s an.`, { unit: 'km/s', answer: t.answer, rel: t.rel,
          checks: [
            { test: x => near(x, -t.answer, .02), msg: 'Gefragt ist der Betrag (ohne Vorzeichen). Ob er näher kommt oder sich entfernt, steckt im Vorzeichen von $Δλ$.' },
            { test: x => near(x, wr(t, 'noDiv'), .03), msg: 'Die Division durch $λ = 656{,}3$ nm fehlt: $z = \\frac{Δλ}{λ}$ ist eine reine Zahl.' },
            { test: x => near(x, t.answer * 1000, .02), msg: 'Das ist die Geschwindigkeit in m/s. Gefragt ist km/s, oder schreib „m/s“ dazu.' },
            { test: x => x > 0 && x < 1, msg: 'Viel zu klein. Für Licht ist $c = 3·10^5$ km/s, nicht die Schallgeschwindigkeit.' }
          ], hint: '$Δλ = λ\' − λ$, dann $|v| ≈ \\frac{|Δλ|}{λ}·c$ mit $c = 3·10^5$ km/s.',
          solution: `$Δλ = ${n2(t.lamObs)}\\,\\text{nm} − 656{,}3\\,\\text{nm} = ${n2(t.dl).replace('-', '−')}$ nm. $|v| ≈ \\frac{|Δλ|}{λ}·c = \\frac{${n2(Math.abs(t.dl))}}{656{,}3}·3·10^5\\,\\text{km/s} ≈ ${fmt(t.answer, 0)}\\,\\text{km/s}$ (${t.away ? 'entfernt sich, Rotverschiebung' : 'kommt näher, Blauverschiebung'}, $z ≈ ${fmtSig(z, 3)}$).` })];
    }
    // Radar
    const ctxText = `Die Polizei misst mit einem Radargerät, das Mikrowellen mit $f = ${t.fGHz}$ GHz aussendet (elektromagnetische Welle, $c = 3·10^8$ m/s). Ein Auto fährt mit ${t.kmh} km/h direkt auf das Gerät zu und wirft die Welle zurück.`;
    const ask1 = 'Mit welcher Formel berechnest du den Frequenzunterschied $Δf$ zwischen zurückgeworfener und ausgesendeter Welle?';
    return [{ kind: 'mcq', label: 'Formelwahl', q: `${ctxText} ${ask1}`, task: plain(`${ctxText} ${ask1}`),
      opts: [
        { t: '$Δf ≈ 2·\\frac{v}{c}·f$ mit $c = 3·10^8$ m/s', ok: true, why: 'Richtig: Das Auto empfängt als Beobachter, der sich nähert, und wirft als Quelle, die sich nähert, zurück. Zwei Verschiebungen um je etwa $\\frac{v}{c}·f$.' },
        { t: '$Δf ≈ \\frac{v}{c}·f$ mit $c = 3·10^8$ m/s', why: 'Das ist nur eine Verschiebung. Beim Radar gibt es zwei: beim Empfangen und beim Zurückwerfen.' },
        { t: '$Δf ≈ 2·\\frac{v}{c}·f$ mit $c = 343$ m/s', why: 'Radar ist eine elektromagnetische Welle, keine Schallwelle: $c = 3·10^8$ m/s.' },
        { t: '$Δf ≈ \\frac{v}{2c}·f$ mit $c = 3·10^8$ m/s', why: 'Die Verschiebung wird nicht halbiert, sondern verdoppelt: zweimal Doppler.' }
      ], hint: 'Wie oft wird die Welle am Auto verschoben?' },
    num(ctxText, 'Um wie viel Hz ist die zurückgeworfene Frequenz höher als die ausgesendete?', { unit: 'Hz', answer: t.answer, rel: t.rel,
      checks: [
        { test: x => near(x, wr(t, 'half'), .02), msg: 'Das ist nur eine Verschiebung. Das Auto empfängt die Welle und wirft sie zurück: zweimal Doppler, $Δf ≈ 2·\\frac{v}{c}·f$.' },
        { test: x => near(x, wr(t, 'kmh'), .02), msg: `Du hast $v = ${t.kmh}$ eingesetzt, also km/h statt m/s. Erst umrechnen: $${t.kmh}\\,\\text{km/h} : 3{,}6 ≈ ${n2(t.v)}$ m/s.` },
        { test: x => x > 1e7 && x < 1e10, msg: 'Viel zu groß: Radar ist eine elektromagnetische Welle, also $c = 3·10^8$ m/s, nicht die Schallgeschwindigkeit.' },
        { test: x => x >= 1e10, msg: 'Das ist ungefähr die Frequenz selbst. Gefragt ist nur der Unterschied $Δf$.' }
      ], hint: 'Erst $v$ in m/s, dann $Δf ≈ 2·\\frac{v}{c}·f$ mit $f = ' + t.fGHz + '·10^9$ Hz.',
      solution: `$v = ${t.kmh}\\,\\text{km/h} : 3{,}6 ≈ ${n2(t.v)}$ m/s. $Δf ≈ 2·\\frac{v}{c}·f = 2·\\frac{${n2(t.v)}}{3·10^8}·${t.fGHz}·10^9\\,\\text{Hz} ≈ ${fmt(t.answer, 0)}\\,\\text{Hz}$` })];
  }
  W5Data.trainerBuild = build;

  /* Wiederholung (Welt 10): jede Aufgabenart als Generator, mit denselben Zufallsgeneratoren (physics.js) und derselben
     build() wie der Modus. Geliefert wird die Rechenkarte. Die Formelwahl davor ist eine Auswahlfrage mit Zufallszahlen
     und bleibt im Modus. */
  const GEN_KEYS = ['soundSource', 'soundObserver', 'soundInverse', 'light', 'redshift', 'radar'];
  if (typeof registerReview === 'function') registerReview('w5', {
    num: GEN_KEYS.map(key => ({ m: 'trainer', key, gen: () => build(D.gen[key](Math.random))[1] }))
  });

  registerMode('w5', 'trainer', (root, ctx) => {
    const sv = Store.data.parts['w5/trainer'] || {};
    const seed = Number.isInteger(sv.n) && Number.isInteger(sv.seed) ? sv.seed : Math.floor(Math.random() * 1e9);
    const again = !Number.isInteger(sv.n) && ctx.done();
    const steps = D.trainerTasks(seed).flatMap(build);
    ctx.setHelp({ task: 'Rechnen mit den Dopplerformeln: erst die passende Formel wählen, dann rechnen (Schall mit c = 343 m/s in ruhender Luft, Licht mit c = 3·10⁸ m/s).' });
    const F = W5Kit.flow({
      ctx, mode: 'trainer', steps, label: 'Schritt', stars: [2, 5], review: false,
      extra: () => ({ seed }),
      msg: m => `Rechen-Trainer geschafft! ${missText(m)} Beim nächsten Mal kommen neue Zahlen.`
    });
    root.append(...[
      W5Kit.say(W5Kit.WHO.prof, 'Sechs Aufgaben mit Zufallszahlen. Jede in zwei Schritten: **erst die Formel wählen, dann rechnen.** Frag dich immer: Schall oder Licht? Wer bewegt sich gegenüber der Luft? Nähern oder entfernen? Und rechne $v$ in m/s um.'),
      again ? h('div', { class: 'note', html: rich('**Schon geschafft.** Hier sind neue Zahlen zum Üben.') }) : null,
      F.tally, F.el,
      why('**Formelwahl in drei Fragen:**<br>1. Schall oder Licht? Schall: $c ≈ 343$ m/s und es zählt, wer sich gegenüber der Luft bewegt. Licht: $c = 3·10^8$ m/s und nur die Relativgeschwindigkeit zählt.<br>2. Bewegt sich die Quelle (dann $c ∓ v$ im Nenner) oder der Beobachter (dann $c ± v$ im Zähler)?<br>3. Nähern: Ton höher, $λ$ kleiner. Entfernen: Ton tiefer, $λ$ größer. Damit kannst du jedes Vorzeichen kontrollieren.', 'Wie wähle ich die Formel?')].filter(Boolean));
  });
})();
