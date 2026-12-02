'use strict';
/* =====================================================================
   Welt 5 · Modus 5: Rechen-Trainer mit Formelwahl
   Sechs Aufgaben mit Zufallszahlen (Generatoren in physics.js): Schall-
   Quelle, Schall-Beobachter, Umkehraufgabe, Licht, Rotverschiebung, Radar.
   Jede Aufgabe: erst die Formel wählen, dann rechnen (eine Frage pro Screen).
   ===================================================================== */
(() => {
  const D = KKDop;
  const SND = { srcA: '$f\' = f·\\frac{c}{c − v}$', srcR: '$f\' = f·\\frac{c}{c + v}$', obsA: '$f\' = f·\\frac{c + v}{c}$', obsR: '$f\' = f·\\frac{c − v}{c}$' };
  const SND_NAME = { srcA: 'Quelle nähert sich', srcR: 'Quelle entfernt sich', obsA: 'Beobachter nähert sich', obsR: 'Beobachter entfernt sich' };
  const SND_SIT = { srcA: 'fährt die Quelle gegenüber der Luft auf den Beobachter zu', srcR: 'fährt die Quelle gegenüber der Luft vom Beobachter weg', obsA: 'fährt der Beobachter auf die ruhende Quelle zu', obsR: 'fährt der Beobachter von der ruhenden Quelle weg' };
  const near = (x, y, r) => Math.abs(x - y) <= Math.abs(y) * r;
  const n1 = x => fmt(x, 1), n2 = x => fmt(x, 2);

  function soundChoice(K, ctxText, ask) {
    return { kind: 'mcq', label: 'Formelwahl', q: `${ctxText} ${ask}`,
      opts: Object.keys(SND).map(k => ({ t: SND[k], ok: k === K, why: k === K ? `Richtig: „${SND_NAME[K]}“. Hier ${SND_SIT[K]}. $c$ ist die Schallgeschwindigkeit, 343 m/s.` : `Das ist die Formel „${SND_NAME[k]}“. Hier ${SND_SIT[K]}.` })),
      hint: 'Zwei Fragen: Wer bewegt sich gegenüber der Luft – Quelle oder Beobachter? Und nähern oder entfernen?' };
  }

  /** Aufgabe (Zahlen aus physics.js) → zwei Fragen-Karten */
  function build(t) {
    if (t.type === 'soundSrc') {
      const A = t.kind === 'srcA';
      const ctxText = `Eine Rettung fährt auf der Autobahn mit ${t.kmh} km/h ${A ? 'auf dich zu' : 'von dir weg'}. Ihre Sirene hat im Stand die Frequenz $f = ${t.f}$ Hz. Du stehst neben der Fahrbahn (seitlicher Abstand vernachlässigbar), die Luft ruht, Schallgeschwindigkeit $c = 343$ m/s.`;
      return [soundChoice(t.kind, ctxText, 'Welche Formel brauchst du für die Frequenz, die du hörst?'),
        { kind: 'num', label: 'Rechnen', q: `${ctxText} Welche Frequenz hörst du?`, unit: 'Hz', answer: t.answer, rel: t.rel,
          checks: [
            { test: x => Math.abs(x - t.f) < .5, msg: 'Das ist fast genau der Originalton. Hast du für $c$ die Lichtgeschwindigkeit eingesetzt? In der Schallformel ist $c$ die **Schallgeschwindigkeit** ≈ 343 m/s.' },
            { test: x => near(x, t.wrong.find(w => w.id === 'kmh').value, .004), msg: `Du hast $v = ${t.kmh}$ eingesetzt, also km/h statt m/s. Erst umrechnen: $${t.kmh}\\,\\text{km/h} : 3{,}6 ≈ ${n2(t.v)}$ m/s.` },
            { test: x => near(x, t.wrong.find(w => w.id === 'sign').value, .003), msg: `Das ist die Formel für eine Quelle, die sich ${A ? 'entfernt' : 'nähert'}. Die Rettung fährt aber ${A ? 'auf dich zu: Der Ton muss höher sein als ' + t.f + ' Hz' : 'weg: Der Ton muss tiefer sein als ' + t.f + ' Hz'}.` },
            { test: x => near(x, t.wrong.find(w => w.id === 'obs').value, .003), msg: `Das ist die Formel für einen Beobachter, der sich bewegt. Hier fährt die Quelle gegenüber der Luft: $f' = f·\\frac{c}{c ${A ? '−' : '+'} v}$.` }
          ], hint: 'Erst $v$ in m/s umrechnen (: 3,6), dann einsetzen. $c = 343$ m/s.',
          solution: `$v = ${t.kmh}\\,\\text{km/h} : 3{,}6 ≈ ${n2(t.v)}$ m/s. $f' = ${t.f}\\,\\text{Hz}·\\frac{343}{343 ${A ? '−' : '+'} ${n2(t.v)}} ≈ ${n1(t.answer)}$ Hz.` }];
    }
    if (t.type === 'soundObs') {
      const A = t.kind === 'obsA';
      const ctxText = `Ein Zug fährt mit ${t.kmh} km/h geradlinig ${A ? 'auf eine Warnsirene zu' : 'von einer Warnsirene weg'}, die neben den Gleisen steht (seitlicher Abstand vernachlässigbar). Die Sirene hat die Frequenz $f = ${t.f}$ Hz, die Luft ruht, Schallgeschwindigkeit $c = 343$ m/s.`;
      return [soundChoice(t.kind, ctxText, 'Welche Formel brauchst du für die Frequenz, die die Fahrgäste hören?'),
        { kind: 'num', label: 'Rechnen', q: `${ctxText} Welche Frequenz hören die Fahrgäste im Zug?`, unit: 'Hz', answer: t.answer, rel: t.rel,
          checks: [
            { test: x => Math.abs(x - t.f) < .5, msg: 'Das ist fast genau der Originalton. Hast du für $c$ die Lichtgeschwindigkeit eingesetzt? In der Schallformel ist $c$ die **Schallgeschwindigkeit** ≈ 343 m/s.' },
            { test: x => near(x, t.wrong.find(w => w.id === 'kmh').value, .004), msg: `Du hast $v = ${t.kmh}$ eingesetzt, also km/h statt m/s. Erst umrechnen: $${t.kmh}\\,\\text{km/h} : 3{,}6 ≈ ${n2(t.v)}$ m/s.` },
            { test: x => near(x, t.wrong.find(w => w.id === 'sign').value, .003), msg: `Das wäre ein Beobachter, der sich ${A ? 'entfernt' : 'nähert'}. Der Zug fährt aber ${A ? 'auf die Sirene zu: Der Ton muss höher sein' : 'weg: Der Ton muss tiefer sein'}.` },
            { test: x => near(x, t.wrong.find(w => w.id === 'src').value, .003), msg: `Das ist die Formel für eine Quelle, die sich bewegt. Hier ruht die Sirene in der Luft, die Fahrgäste bewegen sich: $f' = f·\\frac{c ${A ? '+' : '−'} v}{c}$.` }
          ], hint: 'Erst $v$ in m/s umrechnen (: 3,6), dann einsetzen. $c = 343$ m/s.',
          solution: `$v = ${t.kmh}\\,\\text{km/h} : 3{,}6 ≈ ${n2(t.v)}$ m/s. $f' = ${t.f}\\,\\text{Hz}·\\frac{343 ${A ? '+' : '−'} ${n2(t.v)}}{343} ≈ ${n1(t.answer)}$ Hz.` }];
    }
    if (t.type === 'soundInv') {
      const ctxText = `Die Sirene einer Rettung hat im Stand die Frequenz $f = ${t.f}$ Hz. Die Rettung fährt geradlinig auf dich zu, und du hörst $f' = ${n1(t.fHeard)}$ Hz. Die Luft ruht, Schallgeschwindigkeit $c = 343$ m/s.`;
      return [soundChoice('srcA', ctxText, 'Welche Formel stellst du nach $v$ um?'),
        { kind: 'num', label: 'Rechnen', q: `${ctxText} Wie schnell fährt die Rettung? Gib $v$ in m/s an.`, unit: 'm/s', answer: t.answer, rel: t.rel,
          checks: [
            { test: x => near(x, t.wrong.find(w => w.id === 'obs').value, .015), msg: 'Das wäre richtig, wenn du auf die stehende Rettung zufährst (Beobachter-Formel). Hier fährt die Rettung: $f\' = f·\\frac{c}{c − v}$ nach $v$ umstellen.' },
            { test: x => Math.abs(x) > 1e4, msg: 'Viel zu groß: In der Schallformel ist $c$ die **Schallgeschwindigkeit** ≈ 343 m/s, nicht die Lichtgeschwindigkeit.' },
            { test: x => x < 0, msg: 'Negativ: Du hast $f$ und $f\'$ vertauscht. Beim Nähern ist $f\' > f$, also $v = c·(1 − \\frac{f}{f\'}) > 0$.' },
            { test: x => near(x, t.answer * 3.6, .02), msg: 'Das ist die Geschwindigkeit in km/h. Gefragt ist m/s – oder schreib „km/h“ dazu.' }
          ], hint: 'Umstellen: $\\frac{f}{f\'} = \\frac{c − v}{c}$ ⇒ $v = c·(1 − \\frac{f}{f\'})$.',
          solution: `$f' = f·\\frac{c}{c − v}$ ⇒ $v = c·(1 − \\frac{f}{f'}) = 343\\,\\text{m/s}·(1 − \\frac{${t.f}}{${n1(t.fHeard)}}) ≈ ${n1(t.answer)}$ m/s $≈ ${fmt(t.answer * 3.6, 0)}$ km/h.` }];
    }
    if (t.type === 'light') {
      const R = t.kind === 'lightR';
      const b = fmt(t.beta, 2);
      const ctxText = `Ein Raumschiff (Gedankenexperiment) ${R ? 'entfernt sich' : 'fliegt'} mit $v = ${b}·c$ ${R ? 'von dir' : 'auf dich zu'} und sendet Laserlicht, das im Raumschiff die Wellenlänge $λ = ${t.lam}$ nm hat. Lichtgeschwindigkeit $c = 3·10^8$ m/s.`;
      const L = { rr: '$λ\' = λ·\\sqrt{\\frac{1 + v/c}{1 − v/c}}$', ra: '$λ\' = λ·\\sqrt{\\frac{1 − v/c}{1 + v/c}}$', cr: '$λ\' = λ·\\frac{c + v}{c}$', ca: '$λ\' = λ·\\frac{c − v}{c}$' };
      const good = R ? 'rr' : 'ra';
      const why = {
        rr: R ? 'Richtig: Licht, Quelle entfernt sich – die Wellenlänge wird größer (Rotverschiebung).' : 'Das ist die Formel für eine Quelle, die sich **entfernt**. Hier kommt das Raumschiff näher: Die Wellenlänge wird kürzer.',
        ra: R ? 'Das ist die Formel für eine Quelle, die sich **nähert**. Hier entfernt sich das Raumschiff: Die Wellenlänge wird länger.' : 'Richtig: Licht, Quelle nähert sich – die Wellenlänge wird kürzer (Blauverschiebung).',
        cr: 'Das ist die Schallformel (Quelle entfernt sich, als Wellenlänge). Licht hat kein Medium, seine Formel enthält die Zeitdilatation und eine Wurzel.',
        ca: 'Das ist die Schallformel (Quelle nähert sich, als Wellenlänge). Für Licht gilt die Formel mit Wurzel und Zeitdilatation.'
      };
      const w = id => t.wrong.find(x => x.id === id).value;
      return [{ kind: 'mcq', label: 'Formelwahl', q: `${ctxText} Welche Formel brauchst du für die Wellenlänge, die du misst?`,
        opts: Object.keys(L).map(k => ({ t: L[k], ok: k === good, why: why[k] })), hint: 'Licht: Formel mit Wurzel. Entfernen macht $λ$ größer, Nähern kleiner.' },
      { kind: 'num', label: 'Rechnen', q: `${ctxText} Welche Wellenlänge misst du?`, unit: 'nm', answer: t.answer, rel: t.rel,
        checks: [
          { test: x => near(x, w('classSrc'), .008), msg: 'Das ist die Schallformel für eine bewegte Quelle. Licht braucht die Formel mit Wurzel, sie enthält die Zeitdilatation.' },
          { test: x => near(x, w('classObs'), .008), msg: 'Das ist die Schallformel für einen bewegten Beobachter. Beim Licht gibt es diesen Unterschied nicht – es gilt die Wurzelformel.' },
          { test: x => near(x, w('noRoot'), .008), msg: 'Die Wurzel fehlt noch: Erst den Bruch ausrechnen, dann die Wurzel ziehen.' },
          { test: x => near(x, w('swap'), .008), msg: R ? 'Das wäre eine Annäherung (kürzere Wellenlänge). Das Raumschiff entfernt sich: $λ\'$ wird größer.' : 'Das wäre ein Entfernen (längere Wellenlänge). Das Raumschiff kommt näher: $λ\'$ wird kleiner.' }
        ], hint: R ? '$λ\' = λ·\\sqrt{\\frac{1 + v/c}{1 − v/c}}$' : '$λ\' = λ·\\sqrt{\\frac{1 − v/c}{1 + v/c}}$',
        solution: `$λ' = ${t.lam}\\,\\text{nm}·\\sqrt{\\frac{1 ${R ? '+' : '−'} ${b}}{1 ${R ? '−' : '+'} ${b}}} ≈ ${n1(t.answer)}$ nm.` }];
    }
    if (t.type === 'redshift') {
      const G = t.kind === 'galaxy';
      const ctxText = G
        ? `Im Spektrum einer Galaxie liegt die Wasserstofflinie Hα bei $λ' = ${n2(t.lamObs)}$ nm. Im Labor (ruhende Quelle) liegt sie bei $λ = 656{,}3$ nm. Lichtgeschwindigkeit $c = 3·10^5$ km/s.`
        : `Im Spektrum eines Sterns liegt die Wasserstofflinie Hα bei $λ' = ${n2(t.lamObs)}$ nm. Im Labor (ruhende Quelle) liegt sie bei $λ = 656{,}3$ nm. Lichtgeschwindigkeit $c = 3·10^5$ km/s.`;
      const opts = [
        { t: '$v ≈ \\frac{Δλ}{λ}·c$', ok: true, why: 'Richtig: $z = \\frac{Δλ}{λ} ≈ \\frac{v}{c}$ für $v ≪ c$, also $v ≈ z·c$.' },
        { t: '$v ≈ \\frac{λ}{Δλ}·c$', why: 'Gestürzt: $z = \\frac{Δλ}{λ}$ ist eine kleine Zahl. So käme ein Vielfaches der Lichtgeschwindigkeit heraus.' },
        { t: '$v ≈ Δλ·c$', why: 'Hier fehlt die Division durch $λ$. $Δλ$ hat die Einheit nm, $z = Δλ/λ$ ist eine reine Zahl.' },
        { t: '$v ≈ \\frac{Δλ}{λ}·343\\,\\text{m/s}$', why: 'Das ist Licht, nicht Schall: Hier gehört die Lichtgeschwindigkeit hinein.' }
      ];
      const z = t.dl / t.lam0;
      return [{ kind: 'mcq', label: 'Formelwahl', q: `${ctxText} Welche Formel brauchst du für die Geschwindigkeit in Blickrichtung?`, opts, hint: 'Rotverschiebung: $z = \\frac{Δλ}{λ} ≈ \\frac{v}{c}$.' },
        { kind: 'num', label: 'Rechnen', q: `${ctxText} Wie groß ist die Geschwindigkeit ${G ? 'der Galaxie' : 'des Sterns'} in Blickrichtung? Gib den Betrag in km/s an.`, unit: 'km/s', answer: t.answer, rel: t.rel,
          checks: [
            { test: x => near(x, -t.answer, .02), msg: 'Gefragt ist der Betrag (ohne Vorzeichen). Ob er näher kommt oder sich entfernt, steckt im Vorzeichen von $Δλ$.' },
            { test: x => near(x, t.wrong.find(w => w.id === 'noDiv').value, .03), msg: 'Die Division durch $λ = 656{,}3$ nm fehlt: $z = \\frac{Δλ}{λ}$ ist eine reine Zahl.' },
            { test: x => near(x, t.answer * 1000, .02), msg: 'Das ist die Geschwindigkeit in m/s. Gefragt ist km/s – oder schreib „m/s“ dazu.' },
            { test: x => x > 0 && x < 1, msg: 'Viel zu klein. Für Licht ist $c = 3·10^5$ km/s, nicht die Schallgeschwindigkeit.' }
          ], hint: '$Δλ = λ\' − λ$, dann $|v| ≈ \\frac{|Δλ|}{λ}·c$ mit $c = 3·10^5$ km/s.',
          solution: `$Δλ = ${n2(t.lamObs)} − 656{,}3 = ${n2(t.dl)}$ nm, $z = \\frac{Δλ}{λ} ≈ ${fmtSig(z, 3)}$. $|v| ≈ |z|·c ≈ ${fmt(t.answer, 0)}$ km/s – ${t.away ? 'er entfernt sich (Rotverschiebung)' : 'er kommt näher (Blauverschiebung)'}.` }];
    }
    // Radar
    const ctxText = `Die Polizei misst mit einem Radargerät, das Mikrowellen mit $f = ${t.fGHz}$ GHz aussendet (elektromagnetische Welle, $c = 3·10^8$ m/s). Ein Auto fährt mit ${t.kmh} km/h direkt auf das Gerät zu und wirft die Welle zurück.`;
    const w = id => t.wrong.find(x => x.id === id).value;
    return [{ kind: 'mcq', label: 'Formelwahl', q: `${ctxText} Mit welcher Formel berechnest du den Frequenzunterschied $Δf$ zwischen zurückgeworfener und ausgesendeter Welle?`,
      opts: [
        { t: '$Δf ≈ 2·\\frac{v}{c}·f$ mit $c = 3·10^8$ m/s', ok: true, why: 'Richtig: Das Auto empfängt als Beobachter, der sich nähert, und wirft als Quelle, die sich nähert, zurück – zwei Verschiebungen um je etwa $\\frac{v}{c}·f$.' },
        { t: '$Δf ≈ \\frac{v}{c}·f$ mit $c = 3·10^8$ m/s', why: 'Das ist nur eine Verschiebung. Beim Radar gibt es zwei: beim Empfangen und beim Zurückwerfen.' },
        { t: '$Δf ≈ 2·\\frac{v}{c}·f$ mit $c = 343$ m/s', why: 'Radar ist eine elektromagnetische Welle, keine Schallwelle: $c = 3·10^8$ m/s.' },
        { t: '$Δf ≈ \\frac{v}{2c}·f$ mit $c = 3·10^8$ m/s', why: 'Die Verschiebung wird nicht halbiert, sondern verdoppelt: zweimal Doppler.' }
      ], hint: 'Wie oft wird die Welle am Auto verschoben?' },
    { kind: 'num', label: 'Rechnen', q: `${ctxText} Um wie viel Hz ist die zurückgeworfene Frequenz höher als die ausgesendete?`, unit: 'Hz', answer: t.answer, rel: t.rel,
      checks: [
        { test: x => near(x, w('half'), .02), msg: 'Das ist nur eine Verschiebung. Das Auto empfängt die Welle und wirft sie zurück: zweimal Doppler, $Δf ≈ 2·\\frac{v}{c}·f$.' },
        { test: x => near(x, w('kmh'), .02), msg: `Du hast $v = ${t.kmh}$ eingesetzt, also km/h statt m/s. Erst umrechnen: $${t.kmh}\\,\\text{km/h} : 3{,}6 ≈ ${n2(t.v)}$ m/s.` },
        { test: x => x > 1e7 && x < 1e10, msg: 'Viel zu groß: Radar ist eine elektromagnetische Welle, also $c = 3·10^8$ m/s, nicht die Schallgeschwindigkeit.' },
        { test: x => x >= 1e10, msg: 'Das ist ungefähr die Frequenz selbst. Gefragt ist nur der Unterschied $Δf$.' }
      ], hint: 'Erst $v$ in m/s, dann $Δf ≈ 2·\\frac{v}{c}·f$ mit $f = ' + t.fGHz + '·10^9$ Hz.',
      solution: `$v = ${t.kmh}\\,\\text{km/h} : 3{,}6 ≈ ${n2(t.v)}$ m/s. $Δf ≈ 2·\\frac{${n2(t.v)}}{3·10^8}·${t.fGHz}·10^9\\,\\text{Hz} ≈ ${fmt(t.answer, 0)}$ Hz.` }];
  }
  W5Data.trainerBuild = build;

  registerMode('w5', 'trainer', (root, ctx) => {
    const P0 = Store.data.parts['w5/trainer'] || {};
    const state = { i: P0.i || 0, m: P0.m || 0, view: P0.view, seed: Number.isInteger(P0.seed) ? P0.seed : Math.floor(Math.random() * 1e9) };
    const save = () => { Store.data.parts['w5/trainer'] = { i: state.i, m: state.m, view: state.view, seed: state.seed }; Store.save(); };
    save();
    const tasks = D.trainerTasks(state.seed);
    const steps = tasks.flatMap(build);
    ctx.setHelp({ task: 'Rechen-Trainer zum Dopplereffekt: erst die passende Formel wählen, dann rechnen (Schall mit c = 343 m/s, Licht mit c = 3·10⁸ m/s).' });
    const st = W5Kit.sequence({ label: 'Schritt', steps, state, save,
      onComplete: () => {
        ctx.finish(starsFrom(state.m, 2, 5), `Rechen-Trainer geschafft! ${state.m ? state.m + ' Fehlversuch(e).' : 'Alles auf Anhieb.'} Beim nächsten Mal kommen neue Zahlen.`);
        Progress.clearPart('w5', 'trainer');
      } });
    root.append(
      W5Kit.say(W5Kit.WHO.prof, 'Sechs Aufgaben mit Zufallszahlen. Jede in zwei Schritten: **erst die Formel wählen, dann rechnen.** Frag dich immer: Schall oder Licht? Wer bewegt sich gegenüber der Luft? Nähern oder entfernen? Und rechne $v$ in m/s um.'),
      st.el,
      why('**Formelwahl in drei Fragen:**<br>1. Schall oder Licht? Schall: $c ≈ 343$ m/s und es zählt, wer sich gegenüber der Luft bewegt. Licht: $c = 3·10^8$ m/s und nur die Relativgeschwindigkeit zählt.<br>2. Bewegt sich die Quelle (dann $c ∓ v$ im Nenner) oder der Beobachter (dann $c ± v$ im Zähler)?<br>3. Nähern: Ton höher, $λ$ kleiner. Entfernen: Ton tiefer, $λ$ größer. Damit kannst du jedes Vorzeichen kontrollieren.', 'Wie wähle ich die Formel?'));
  });
})();
