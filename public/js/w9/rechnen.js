'use strict';
/* =====================================================================
   Welt 9 · Modus 7: Rechen-Trainer
   Kepler 3 (Planeten in AE/a, Jupitermonde und Erdsatelliten in km/d/h)
   und Eratosthenes vorwärts und rückwärts – immer neue Zufallszahlen.
   ===================================================================== */
(() => {
  const K = KKKepler;
  const n1 = x => fmt(x, 1), n0 = x => fmt(x, 0);

  /* Typische Fehler (Schlüssel aus KKKepler.keplerTask/eratoTask) */
  const WHY = {
    kT: { lin: 'Das wäre $T ∼ a$. Nach Kepler 3 gilt $T^2 ∼ a^3$, also $T = a^{3/2}$.', noRoot: 'Das ist $a^3$, also erst $T^2$. Du musst noch die Wurzel ziehen.', swap: 'Die Hochzahlen sind vertauscht: $T = a^{3/2}$, nicht $a^{2/3}$.', square: '$a$ muss hoch 3 (und $T$ zum Quadrat), nicht $a^2$.' },
    ka: { lin: 'Das wäre $a ∼ T$. Nach Kepler 3 gilt $a^3 ∼ T^2$, also $a = T^{2/3}$.', noRoot: 'Das ist $T^2$, also erst $a^3$. Jetzt noch die dritte Wurzel.', swap: 'Die Hochzahlen sind vertauscht: $a = T^{2/3}$, nicht $T^{3/2}$.', sqrt: 'Nicht die Quadratwurzel: $a = (T^2)^{1/3}$, erst quadrieren, dann die dritte Wurzel.' },
    kRef: { lin: 'Das wäre $T ∼ a$. Es gilt $\\frac{T_2^2}{T_1^2} = \\frac{a_2^3}{a_1^3}$, also $T_2 = T_1·(a_2/a_1)^{3/2}$.', swap: 'Die Hochzahlen sind vertauscht: $T_2 = T_1·(a_2/a_1)^{3/2}$.', noRoot: 'Du hast die Wurzel vergessen: $(a_2/a_1)^3$ ist erst das Verhältnis der $T^2$.' },
    moonT: { lin: 'Das wäre $T ∼ a$. Auch für Monde gilt Kepler 3: $T_2 = T_1·(a_2/a_1)^{3/2}$.', swap: 'Die Hochzahlen sind vertauscht: $T_2 = T_1·(a_2/a_1)^{3/2}$.', sunConst: 'Du hast die Konstante der Planeten ($T^2/a^3 = 1\\,\\text{a}^2/\\text{AE}^3$) benutzt. Die gilt nur für Körper um die Sonne. Hier ist der Zentralkörper Jupiter: Vergleiche mit dem gegebenen Mond.' },
    moonA: { lin: 'Das wäre $a ∼ T$. Kepler 3: $a_2 = a_1·(T_2/T_1)^{2/3}$.', swap: 'Die Hochzahlen sind vertauscht: $a_2 = a_1·(T_2/T_1)^{2/3}$.', sunConst: 'Du hast die Konstante der Planeten benutzt. Die gilt nur für Körper um die Sonne. Hier ist der Zentralkörper Jupiter: Vergleiche mit dem gegebenen Mond.' },
    sat: { lin: 'Das wäre $T ∼ a$. Kepler 3: $T_2 = T_1·(a_2/a_1)^{3/2}$.', days: 'Das sind Tage. Gefragt sind Stunden: mal 24.', sunConst: 'Du hast die Konstante der Planeten benutzt. Der Satellit kreist um die Erde: Vergleiche mit dem Mond.' },
    eU: { noFull: 'Der Winkel muss als Anteil des Vollkreises in die Rechnung: $U = \\frac{360°}{α}·s$.', inverse: 'Du hast den Bruch umgedreht: $U = \\frac{360°}{α}·s$ muss viel größer sein als $s$.', noAlpha: 'Der Winkel $α$ fehlt: $U = \\frac{360°}{α}·s$.' },
    eAlpha: { noFull: 'Das ist nur der Anteil $s/U$. Als Winkel: mal 360°.', inverse: 'Der Bruch ist umgedreht: $α = \\frac{s}{U}·360°$.', rad: 'Das ist im Bogenmaß. Gefragt ist Grad: $α = \\frac{s}{U}·360°$.' },
    eS: { noFull: 'Der Winkel ist ein Anteil des Vollkreises: $s = \\frac{α}{360°}·U$.', inverse: 'Der Bruch ist umgedreht: $s = \\frac{α}{360°}·U$.' },
    eStadien: { meter: 'Das sind Meter. Gefragt ist km: durch 1000.', noFull: 'Das ist nur die Strecke $s$ in km. Der Umfang ist 50-mal so groß.', stadien: 'Das ist der Umfang in Stadien. Jetzt noch mit der Stadionlänge in km umrechnen.' },
    eMars: { noFull: 'Der Winkel muss als Anteil des Vollkreises in die Rechnung: $U = \\frac{360°}{α}·s$.', inverse: 'Du hast den Bruch umgedreht: $U = \\frac{360°}{α}·s$.', noAlpha: 'Der Winkel $α$ fehlt: $U = \\frac{360°}{α}·s$.' }
  };

  /** Aufgabe → Frage, Tipp, Lösungsweg (alle Werte aus den angezeigten Zahlen) */
  function present(T) {
    const ex = T.type;
    if (ex === 'kT') return { q: `Ein Kleinplanet umkreist die Sonne auf einer Bahn mit der großen Halbachse $a = ${n1(T.a)}$ AE. Wie lange braucht er für einen Umlauf? (Vergleich: Erde $a = 1$ AE, $T = 1$ a.)`,
      hint: 'In Jahren und AE gilt für alle Planeten $T^2 = a^3$.', sol: `Mit der Erde als Vergleich: $T^2 = a^3 = ${n1(T.a)}^3 ≈ ${fmtSig(T.a ** 3, 4)}$, also $T = \\sqrt{${fmtSig(T.a ** 3, 4)}}\\,\\text{a} ≈ ${fmtSig(T.answer, 3)}\\,\\text{a}$.` };
    if (ex === 'ka') return { q: `Ein Komet braucht $T = ${n1(T.T)}$ Jahre für einen Umlauf um die Sonne. Wie groß ist die große Halbachse $a$ seiner Bahn? (Vergleich: Erde $a = 1$ AE, $T = 1$ a.)`,
      hint: 'In Jahren und AE gilt $a^3 = T^2$, also $a = (T^2)^{1/3}$.', sol: `$a^3 = T^2 = ${n1(T.T)}^2 ≈ ${fmtSig(T.T ** 2, 4)}$, also $a = (${fmtSig(T.T ** 2, 4)})^{1/3}\\,\\text{AE} ≈ ${fmtSig(T.answer, 3)}\\,\\text{AE}$.` };
    if (ex === 'kRef') return { q: `${T.ref.name} umkreist die Sonne mit $a_1 = ${fmt(T.ref.a, 3)}$ AE in $T_1 = ${fmt(T.ref.T, T.ref.T < 1 ? 3 : 3)}$ Jahren. Der Kleinplanet ${T.name} hat die große Halbachse $a_2 = ${fmt(T.a2, 2)}$ AE. Wie lange braucht ${T.name} für einen Umlauf? Rechne mit $\\frac{T_1^2}{T_2^2} = \\frac{a_1^3}{a_2^3}$.`,
      hint: '$T_2 = T_1·(\\frac{a_2}{a_1})^{3/2}$', sol: `$T_2 = T_1·(a_2/a_1)^{3/2} = ${fmt(T.ref.T, 3)}\\,\\text{a}·(${fmt(T.a2, 2)}/${fmt(T.ref.a, 3)})^{3/2} ≈ ${fmt(T.ref.T, 3)}\\,\\text{a}·${fmtSig(Math.pow(T.a2 / T.ref.a, 1.5), 4)} ≈ ${fmtSig(T.answer, 3)}\\,\\text{a}$.` };
    if (ex === 'moonT') return { q: `Der Jupitermond ${T.ref.name} umkreist Jupiter in $T_1 = ${fmt(T.ref.T, 3)}$ Tagen im Abstand $a_1 = ${n0(T.ref.a)}$ km. Ein gedachter weiterer Mond kreist im Abstand $a_2 = ${n0(T.a2)}$ km um Jupiter. Wie lange braucht er für einen Umlauf?`,
      hint: 'Gleicher Zentralkörper (Jupiter): $T_2 = T_1·(a_2/a_1)^{3/2}$.', sol: `$T_2 = ${fmt(T.ref.T, 3)}\\,\\text{d}·(\\frac{${n0(T.a2)}}{${n0(T.ref.a)}})^{3/2} ≈ ${fmt(T.ref.T, 3)}\\,\\text{d}·${fmtSig(Math.pow(T.a2 / T.ref.a, 1.5), 4)} ≈ ${fmtSig(T.answer, 3)}\\,\\text{d}$.` };
    if (ex === 'moonA') return { q: `Der Jupitermond ${T.ref.name} umkreist Jupiter in $T_1 = ${fmt(T.ref.T, 3)}$ Tagen im Abstand $a_1 = ${n0(T.ref.a)}$ km. Ein gedachter weiterer Mond braucht $T_2 = ${n1(T.T2)}$ Tage für einen Umlauf um Jupiter. Wie weit ist er von Jupiter entfernt?`,
      hint: 'Gleicher Zentralkörper: $a_2 = a_1·(T_2/T_1)^{2/3}$.', sol: `$a_2 = ${n0(T.ref.a)}\\,\\text{km}·(\\frac{${n1(T.T2)}}{${fmt(T.ref.T, 3)}})^{2/3} ≈ ${n0(T.ref.a)}\\,\\text{km}·${fmtSig(Math.pow(T.T2 / T.ref.T, 2 / 3), 4)} ≈ ${fmtSig(T.answer, 3)}\\,\\text{km}$.` };
    if (ex === 'sat') return { q: `Der Mond umkreist die Erde in $T_1 = 27{,}32$ Tagen im Abstand $a_1 = 384\\,400$ km. Ein Satellit kreist im Abstand $a_2 = ${n0(T.a2)}$ km vom Erdmittelpunkt um die Erde. Wie lange braucht er für einen Umlauf? Gib das Ergebnis in **Stunden** an.`,
      hint: 'Gleicher Zentralkörper (Erde): $T_2 = T_1·(a_2/a_1)^{3/2}$, dann in Stunden umrechnen.', sol: `$T_2 = 27{,}32\\,\\text{d}·(\\frac{${n0(T.a2)}}{384\\,400})^{3/2} ≈ ${fmtSig(T.answer / 24, 3)}\\,\\text{d} ≈ ${fmtSig(T.answer, 3)}\\,\\text{h}$.` };
    if (ex === 'eU') return { q: `Zwei Orte liegen auf demselben Längengrad, $s = ${n0(T.s)}$ km voneinander entfernt. Zur selben Mittagszeit unterscheiden sich die Schattenwinkel senkrechter Stäbe um $α = ${n1(T.alpha)}°$. Welchen Erdumfang ergibt das?`,
      hint: '$U = \\frac{360°}{α}·s$', sol: `$U = \\frac{360°}{${n1(T.alpha)}°}·${n0(T.s)}\\,\\text{km} ≈ ${fmtSig(360 / T.alpha, 4)}·${n0(T.s)}\\,\\text{km} ≈ ${fmtSig(T.answer, 3)}\\,\\text{km}$.` };
    if (ex === 'eAlpha') return { q: `Der Erdumfang ist $U = 40\\,000$ km. Zwei Orte auf demselben Längengrad sind $s = ${n0(T.s)}$ km voneinander entfernt. Um wie viel Grad unterscheiden sich die Schattenwinkel senkrechter Stäbe zur selben Mittagszeit?`,
      hint: '$\\frac{α}{360°} = \\frac{s}{U}$', sol: `$α = \\frac{s}{U}·360° = \\frac{${n0(T.s)}}{40\\,000}·360° ≈ ${fmtSig(T.answer, 3)}°$.` };
    if (ex === 'eS') return { q: `Der Erdumfang ist $U = 40\\,000$ km. Zur selben Mittagszeit unterscheiden sich die Schattenwinkel senkrechter Stäbe an zwei Orten auf demselben Längengrad um $α = ${n1(T.alpha)}°$. Wie weit liegen die beiden Orte auseinander?`,
      hint: '$s = \\frac{α}{360°}·U$', sol: `$s = \\frac{${n1(T.alpha)}°}{360°}·40\\,000\\,\\text{km} ≈ ${fmtSig(T.answer, 3)}\\,\\text{km}$.` };
    if (ex === 'eStadien') return { q: `Eratosthenes maß $α = 7{,}2°$ und $s = 5000$ Stadien. Angenommen, ein Stadion war ${fmt(T.L, 1)} m lang. Wie groß ist dann sein Erdumfang in Kilometern?`,
      hint: 'Erst $U$ in Stadien, dann mal Stadionlänge.', sol: `$U = \\frac{360°}{7{,}2°}·5000 = 250\\,000$ Stadien $= 250\\,000·${fmt(T.L, 1)}\\,\\text{m} ≈ ${fmtSig(T.answer, 3)}\\,\\text{km}$.` };
    return { q: `Gedankenexperiment auf dem Mars: Zwei Rover stehen auf demselben Längengrad, $s = ${n0(T.s)}$ km voneinander entfernt. Zur selben Mittagszeit unterscheiden sich ihre Schattenwinkel um $α = ${n1(T.alpha)}°$. Wie groß ist der Umfang des Mars?`,
      hint: 'Genau wie Eratosthenes: $U = \\frac{360°}{α}·s$.', sol: `$U = \\frac{360°}{${n1(T.alpha)}°}·${n0(T.s)}\\,\\text{km} ≈ ${fmtSig(T.answer, 3)}\\,\\text{km}$ (echter Wert: etwa 21 300 km).` };
  }
  const TOPIC = t => (K.KEPLER_TYPES.includes(t) ? 'Kepler 3' : 'Eratosthenes');
  const shownAnswer = T => `${fmtSig(T.answer, 3)} ${T.unit}`;

  registerMode('w9', 'rechnen', (root, ctx) => {
    root.classList.add('w9-root');
    const P0 = Store.data.parts['w9/rechnen'] || {};
    const S = { seed: P0.seed || (1 + Math.floor(Math.random() * 1e9)), n: P0.n || 0, view: P0.view, mistakes: P0.mistakes || 0 };
    const save = () => { Store.data.parts['w9/rechnen'] = { seed: S.seed, n: S.n, view: S.view, mistakes: S.mistakes }; Store.save(); };
    const set = K.trainerSet(K.mulberry32(S.seed));
    const body = h('div', { class: 'stack' });

    function build(k, done) {
      const T = set[k], P = present(T);
      const checks = T.wrong.map(w => ({ test: v => Math.abs(v - w.v) <= Math.abs(w.v) * .02, msg: (WHY[T.type] || {})[w.why] || 'So rechnet man hier nicht. Schau dir den Tipp an.' }));
      return numq({ q: P.q, label: TOPIC(T.type), unit: T.unit, answer: T.answer, rel: .02, checks, hint: P.hint, solution: P.sol, onDone: (f, m) => done(m) });
    }
    function solved(k) {
      const T = set[k], P = present(T);
      return W9Draw.solvedCard({ q: P.q, label: TOPIC(T.type), answer: shownAnswer(T), why: P.sol, task: P.q + ` (Antwort in ${T.unit})` });
    }
    const st = W9Draw.seq({
      label: 'Aufgabe', total: set.length, state: S, save, build, solved,
      onFinish: () => {
        ctx.finish(starsFrom(S.mistakes, 1, 3), `Rechen-Trainer geschafft! ${S.mistakes ? S.mistakes + ' Fehlversuch(e).' : 'Alles auf Anhieb richtig.'} Mit „Neue Aufgaben“ kannst du weiter üben.`);
        Progress.clearPart('w9', 'rechnen');
        body.append(h('div', { class: 'row', style: { justifyContent: 'center' } }, h('button', { class: 'btn primary', type: 'button', onclick: () => { Sound.play('click'); Router.render(); } }, 'Neue Aufgaben')));
      }
    });
    body.append(st.el);
    root.append(
      W9Draw.say(W9Draw.KEP, 'Rechnen wie ich in Linz – nur schneller. Sieben Aufgaben mit Zufallszahlen. Einheiten darfst du dazuschreiben (AE, a, d, h, km, °), Komma und Punkt gehen beide.'),
      h('div', { class: 'w9-parch stack-s' }, h('h3', {}, 'Werkzeugkasten'),
        h('div', { html: rich('**Kepler 3** (nur gleicher Zentralkörper): $\\frac{T_1^2}{T_2^2} = \\frac{a_1^3}{a_2^3}$ ⇒ $T_2 = T_1·(\\frac{a_2}{a_1})^{3/2}$, $a_2 = a_1·(\\frac{T_2}{T_1})^{2/3}$. Planeten in AE und Jahren: $T^2 = a^3$.') }),
        h('div', { html: rich('**Eratosthenes:** $U = \\frac{360°}{α}·s$, umgeformt $α = \\frac{s}{U}·360°$ und $s = \\frac{α}{360°}·U$.') })),
      body,
      why('**Hochzahlen mit dem Taschenrechner:** $a^{3/2}$ tippst du als a ^ 1,5 oder als $\\sqrt{a^3}$. $T^{2/3}$ ist die dritte Wurzel aus $T^2$, also (T²) ^ (1/3).<br>**Falle:** Die Konstante $T^2/a^3 = 1\\,\\text{a}^2/\\text{AE}^3$ gilt nur für Körper um die Sonne. Für Monde und Satelliten vergleichst du mit einem anderen Körper um **denselben** Zentralkörper.', 'Warum? (Rechentipps)'));
    ctx.setHelp({ task: 'Rechen-Trainer zu Kepler 3 und Eratosthenes mit Zufallszahlen.' });
  });
})();
