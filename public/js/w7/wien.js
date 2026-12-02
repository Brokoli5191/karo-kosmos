'use strict';
/* =====================================================================
   Welt 7 · Modus 3: Wien-Rechner
   λ_max ↔ T mit Zufallszahlen: Sterne, Glühendes, Alltag, Wärmebild,
   Verhältnis, Bereich (UV/sichtbar/IR) und die Falle „Wien sagt die
   Farbe“. Einheiten-Fallen (nm/m/µm, °C/K) mit gezielten Hinweisen.
   Die Generatoren sind rein (Seed → Aufgabe) und in Node testbar.
   ===================================================================== */
(() => {
  const B = KKStar.B_HEFT;
  const near = (v, x, r = .02) => Math.abs(v - x) <= Math.abs(x) * r;
  const chk = (val, msg) => ({ val, msg, test: v => near(v, val) });
  const BTEX = '2{,}9·10^{−3}\\,\\text{m·K}';
  const n0 = x => fmt(x, 0);
  /** Zahl für TeX: 6,44·10^{−7} */
  const sciTex = (x, sig = 3) => fmtSci(x, sig).replace(/·10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+)/, (_, e) => `·10^{${[...e].map(c => ({ '⁻': '−', '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' }[c])).join('')}}`);
  const lamWord = nm => (nm < 380 ? 'im Ultraviolett' : nm > 780 ? 'im Infrarot' : 'im sichtbaren Bereich');

  /* typische Fehler bei λ = b/T, Antwort in der Einheit unitF (Faktor von m) */
  function lamChecks(ans, unitName, unitF, T, Tc = null) {
    const c = [
      chk(ans * 1000, unitName === 'µm'
        ? 'Dein Ergebnis ist 1000-mal zu groß. Entweder hast du mit $2{,}9$ statt $2{,}9·10^{−3}\\,\\text{m·K}$ gerechnet, oder du hast nm statt µm angegeben.'
        : 'Dein Ergebnis ist 1000-mal zu groß: Die Konstante ist $2{,}9·10^{−3}\\,\\text{m·K}$, nicht $2{,}9\\,\\text{m·K}$.'),
      chk(B * T / unitF, 'Umstellen! $λ_{max} = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{T}$ – durch $T$ teilen, nicht mal $T$ rechnen.'),
      chk(B * T, 'Umstellen! $λ_{max} = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{T}$ – durch $T$ teilen, nicht mal $T$ rechnen.')
    ];
    if (unitName === 'nm') c.push(chk(ans * 1e-9, 'Das ist $λ_{max}$ in **Metern**. Gefragt ist nm: $1\\,\\text{m} = 10^9\\,\\text{nm}$. (Oder schreib „m“ hinter die Zahl.)'), chk(ans / 1000, 'Das ist $λ_{max}$ in **µm**. Gefragt ist nm: mal 1000.'));
    if (unitName === 'µm') c.push(chk(ans * 1e-6, 'Das ist $λ_{max}$ in **Metern**. Gefragt ist µm: $1\\,\\text{m} = 10^6\\,\\text{µm}$. (Oder schreib „m“ hinter die Zahl.)'));
    if (Tc != null) {
      c.unshift(chk(B / Tc / unitF, `Du hast mit °C gerechnet. Wien braucht Kelvin: $T = ${n0(Tc)} + 273 = ${n0(Tc + 273)}\\,\\text{K}$.`));
      if (Tc > 300) c.push(chk(B / (Tc - 273) / unitF, 'Umrechnen heißt **plus** 273: $T$ in K = Temperatur in °C + 273.'));
    }
    return c;
  }
  /* typische Fehler bei T = b/λ, Antwort in K; lam in m, given = Einheit der Angabe */
  function tChecks(ans, lam, given) {
    const c = [chk(ans * 1000, 'Dein Ergebnis ist 1000-mal zu groß: Die Konstante ist $2{,}9·10^{−3}\\,\\text{m·K}$, nicht $2{,}9\\,\\text{m·K}$.'), chk(B * lam, 'Umstellen! $T = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{λ_{max}}$ – durch $λ_{max}$ teilen.')];
    if (given === 'nm') c.unshift(chk(ans * 1e-9, `Du hast $λ_{max}$ in nm eingesetzt. Erst in Meter umrechnen: $${n0(lam * 1e9)}\\,\\text{nm} = ${sciTex(lam)}\\,\\text{m}$.`), chk(ans * 1e-6, 'Du hast $λ_{max}$ in µm eingesetzt. Erst in Meter umrechnen.'));
    if (given === 'µm') c.unshift(chk(ans * 1e-6, `Du hast $λ_{max}$ in µm eingesetzt. Erst in Meter umrechnen: $${fmt(lam * 1e6, 2)}\\,\\text{µm} = ${sciTex(lam)}\\,\\text{m}$.`));
    c.push(chk(ans - 273, 'Das ist die Temperatur in °C. Wien liefert direkt Kelvin – nichts abziehen.'));
    return c;
  }
  const solLam = (T, ans, unitTex, unitF, pre = '') =>
    `${pre}Wien umstellen: $λ_{max} = \\frac{${BTEX}}{T} = \\frac{${BTEX}}{${n0(T)}\\,\\text{K}} = ${sciTex(B / T)}\\,\\text{m}$. In ${unitTex}: $λ_{max} ≈ ${fmtSig(ans, 3)}\\,\\text{${unitTex}}$.`;

  /* ---------------- Generatoren ---------------- */
  const GEN = {
    starT2L(r) {
      const kind = W7.pick(r, [
        ['Ein roter Zwerg', 2800, 3600], ['Ein orangefarbener Stern (Spektralklasse K)', 4000, 5100],
        ['Ein sonnenähnlicher Stern (Spektralklasse G)', 5300, 5900], ['Ein gelblich-weißer Stern (Spektralklasse F)', 6100, 7400]]);
      const T = W7.between(r, kind[1], kind[2], 100);
      const ans = B / T * 1e9;
      return { kind: 'num', type: 'starT2L', given: { T },
        q: `${kind[0]} hat eine Oberflächentemperatur von $T = ${n0(T)}\\,\\text{K}$. Bei welcher Wellenlänge liegt das Maximum seiner Strahlung? Gib $λ_{max}$ in nm an.`,
        unit: 'nm', answer: ans, checks: lamChecks(ans, 'nm', 1e-9, T),
        hint: '$λ_{max} = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{T}$ ergibt Meter. 1 m = 10⁹ nm.',
        solution: solLam(T, ans, 'nm', 1e-9) + ` Das liegt ${lamWord(ans)}.`,
        explain: `$λ_{max} ≈ ${fmtSig(ans, 3)}\\,\\text{nm}$ – ${lamWord(ans)}.` };
    },
    starL2T(r) {
      const nm = W7.between(r, 300, 950, 10);
      const lam = nm * 1e-9, ans = B / lam;
      return { kind: 'num', type: 'starL2T', given: { nm },
        q: `Das Strahlungsmaximum eines Sterns liegt bei $λ_{max} = ${n0(nm)}\\,\\text{nm}$. Welche Oberflächentemperatur hat der Stern? Gib $T$ in K an.`,
        unit: 'K', answer: ans, checks: tChecks(ans, lam, 'nm'),
        hint: 'Erst $λ_{max}$ in Meter umrechnen ($1\\,\\text{nm} = 10^{−9}\\,\\text{m}$), dann $T = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{λ_{max}}$.',
        solution: `Umrechnen: $λ_{max} = ${n0(nm)}\\,\\text{nm} = ${sciTex(lam)}\\,\\text{m}$. Wien umstellen: $T = \\frac{${BTEX}}{${sciTex(lam)}\\,\\text{m}} ≈ ${n0(ans)}\\,\\text{K}$.`,
        explain: `$T ≈ ${n0(ans)}\\,\\text{K}$.` };
    },
    glowC(r) {
      const o = W7.pick(r, [
        ['Die Heizspirale einer Herdplatte glüht hellrot bei', 800, 900],
        ['Basaltlava fließt aus einem Vulkan mit etwa', 1100, 1200],
        ['Resi schmiedet ein Eisen in Gelbglut bei', 1050, 1250],
        ['Der Glühfaden einer Glühbirne hat etwa', 2400, 2600]]);
      const C = W7.between(r, o[1], o[2], 10);
      const T = C + 273.15, ans = B / T * 1e6;
      return { kind: 'num', type: 'glowC', given: { C },
        q: `${o[0]} $${n0(C)}\\,\\text{°C}$. Bei welcher Wellenlänge liegt das Maximum seiner Strahlung? Gib $λ_{max}$ in µm an.`,
        unit: 'µm', answer: ans, checks: lamChecks(ans, 'µm', 1e-6, T, C),
        hint: 'Zuerst in Kelvin: $T = ϑ + 273$. Dann Wien; $1\\,\\text{m} = 10^6\\,\\text{µm}$.',
        solution: `In Kelvin: $T = ${n0(C)} + 273 = ${n0(C + 273)}\\,\\text{K}$. ` + solLam(C + 273, ans, 'µm', 1e-6) + ` Das Maximum liegt ${lamWord(ans * 1000)} – sichtbar ist nur der kurzwellige Ausläufer.`,
        explain: `$λ_{max} ≈ ${fmtSig(ans, 3)}\\,\\text{µm}$, also im Infrarot. Das Glühen ist nur der Ausläufer im Sichtbaren.` };
    },
    band(r) {
      const b = W7.pick(r, ['ir', 'vis', 'uv']);
      const T = b === 'ir' ? W7.between(r, 2800, 3300, 100) : b === 'vis' ? W7.between(r, 4500, 6500, 100) : W7.between(r, 10000, 30000, 1000);
      const nm = B / T * 1e9;
      const L = `$λ_{max} = \\frac{${BTEX}}{${n0(T)}\\,\\text{K}} ≈ ${n0(nm)}\\,\\text{nm}$`;
      const opts = [
        { t: 'Im Infrarot, also über 780 nm.', ok: b === 'ir', why: b === 'ir' ? `${L} – länger als 780 nm, also Infrarot.` : `Infrarot (über 780 nm) hieße $T$ unter etwa 3700 K. Hier ist ${L}.` },
        { t: 'Im sichtbaren Bereich, 380 bis 780 nm.', ok: b === 'vis', why: b === 'vis' ? `${L} – zwischen 380 und 780 nm, also sichtbar.` : `Sichtbar wäre das Maximum nur zwischen etwa 3700 K und 7600 K. Hier ist ${L}.` },
        { t: 'Im Ultraviolett, also unter 380 nm.', ok: b === 'uv', why: b === 'uv' ? `${L} – kürzer als 380 nm, also Ultraviolett.` : `Ultraviolett (unter 380 nm) hieße $T$ über etwa 7600 K. Hier ist ${L}.` }
      ];
      return { kind: 'mc', type: 'band', given: { T },
        q: `Ein Stern hat eine Oberflächentemperatur von $T = ${n0(T)}\\,\\text{K}$. In welchem Bereich liegt das Maximum seiner Strahlung?`,
        opts, hint: 'Rechne $λ_{max}$ aus und vergleiche mit 380 nm und 780 nm.' };
    },
    camL2T(r) {
      const o = W7.pick(r, [['einer schlafenden Katze', 9.3, 9.6], ['einer Hauswand im Winter', 10.4, 10.9], ['einer Tasse heißem Tee', 8.0, 8.6]]);
      const um = +(W7.between(r, Math.round(o[1] * 10), Math.round(o[2] * 10), 1) / 10).toFixed(1);
      const lam = um * 1e-6, ans = B / lam;
      return { kind: 'num', type: 'camL2T', given: { um },
        q: `Eine Wärmebildkamera misst bei ${o[0]} das Strahlungsmaximum bei $λ_{max} = ${fmt(um, 1)}\\,\\text{µm}$. Welche Temperatur hat die Oberfläche? Gib $T$ in K an.`,
        unit: 'K', answer: ans, checks: tChecks(ans, lam, 'µm'),
        hint: 'Erst in Meter: $1\\,\\text{µm} = 10^{−6}\\,\\text{m}$. Dann $T = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{λ_{max}}$.',
        solution: `Umrechnen: $λ_{max} = ${fmt(um, 1)}\\,\\text{µm} = ${sciTex(lam)}\\,\\text{m}$. Wien: $T = \\frac{${BTEX}}{${sciTex(lam)}\\,\\text{m}} ≈ ${n0(ans)}\\,\\text{K}$, das sind etwa $${n0(ans - 273)}\\,\\text{°C}$.`,
        explain: `$T ≈ ${n0(ans)}\\,\\text{K} ≈ ${n0(ans - 273)}\\,\\text{°C}$.` };
    },
    coolC(r) {
      const o = W7.pick(r, [['Die Haut eines Menschen hat etwa', 32, 35], ['Ein Pizzaofen hat innen etwa', 380, 450], ['Die Erdoberfläche hat im Mittel etwa', 14, 16], ['Eine heiße, aber nicht glühende Herdplatte hat etwa', 250, 350]]);
      const C = W7.between(r, o[1], o[2], o[2] - o[1] > 20 ? 10 : 1);
      const T = C + 273.15, ans = B / T * 1e6;
      return { kind: 'num', type: 'coolC', given: { C },
        q: `${o[0]} $${n0(C)}\\,\\text{°C}$. Bei welcher Wellenlänge liegt das Maximum ihrer Wärmestrahlung? Gib $λ_{max}$ in µm an.`,
        unit: 'µm', answer: ans, checks: lamChecks(ans, 'µm', 1e-6, T, C),
        hint: 'Zuerst in Kelvin umrechnen: $T = ϑ + 273$.',
        solution: `In Kelvin: $T = ${n0(C)} + 273 = ${n0(C + 273)}\\,\\text{K}$. ` + solLam(C + 273, ans, 'µm', 1e-6) + ' Das ist Infrarot – darum sieht man kein Glühen.',
        explain: `$λ_{max} ≈ ${fmtSig(ans, 3)}\\,\\text{µm}$ – Infrarot, unsichtbar.` };
    },
    ratio(r) {
      const k = W7.pick(r, [2, 3, 4]);
      const nB = W7.pick(r, [600, 660, 720, 780, 840, 900, 960]), nA = nB / k;
      return { kind: 'num', type: 'ratio', given: { nA, nB, k },
        q: `Stern A hat sein Strahlungsmaximum bei $λ_A = ${n0(nA)}\\,\\text{nm}$, Stern B bei $λ_B = ${n0(nB)}\\,\\text{nm}$. Wie viel Mal so heiß wie Stern B ist Stern A? Gib den Faktor $T_A/T_B$ an.`,
        unit: '', answer: k, checks: [chk(1 / k, 'Umgekehrt: Kürzere Wellenlänge heißt **heißer**. Weil $λ_{max}·T$ konstant ist, gilt $\\frac{T_A}{T_B} = \\frac{λ_B}{λ_A}$.'), chk(nB - nA, 'Gefragt ist ein Faktor (ein Verhältnis), keine Differenz.')],
        hint: '$λ_{max}·T$ ist für beide Sterne gleich groß.',
        solution: `Weil $λ_A·T_A = λ_B·T_B$ gilt: $\\frac{T_A}{T_B} = \\frac{λ_B}{λ_A} = \\frac{${n0(nB)}\\,\\text{nm}}{${n0(nA)}\\,\\text{nm}} = ${k}$. Stern A ist ${k}-mal so heiß.`,
        explain: `$\\frac{T_A}{T_B} = \\frac{λ_B}{λ_A} = ${k}$ – die Einheiten kürzen sich, Umrechnen ist hier nicht nötig.` };
    },
    color(r) {
      const nm = W7.between(r, 500, 540, 5), T = B / (nm * 1e-9);
      const opts = [
        { t: 'Weißlich – alle Farben kommen kräftig an.', ok: true, why: `Mit $T ≈ ${n0(T)}\\,\\text{K}$ ist die Kurve im ganzen Sichtbaren hoch: Rot, Grün und Blau mischen sich zu (gelblichem) Weiß – wie bei der Sonne.` },
        { t: 'Grün – dort kommt am meisten Strahlung an.', why: 'Das ist die Falle „Wien sagt die Farbe“. Das Maximum ist breit, links und rechts davon kommt fast gleich viel an. Grüne Sterne gibt es nicht.' },
        { t: 'Rötlich – das Maximum liegt nicht im Blauen.', why: `Rötlich wirken nur kühle Sterne (um 3000 K), deren Maximum im Infrarot liegt. Hier ist $T ≈ ${n0(T)}\\,\\text{K}$.` }
      ];
      return { kind: 'mc', type: 'color', given: { nm },
        q: `Ein Stern hat sein Strahlungsmaximum bei $λ_{max} = ${n0(nm)}\\,\\text{nm}$, also im Grünen. Welche Farbe hat er für unser Auge?`,
        opts, hint: 'Die Farbe kommt vom ganzen sichtbaren Stück der Kurve, nicht nur vom Maximum.' };
    }
  };
  const ORDER = ['starT2L', 'starL2T', 'glowC', 'band', 'camL2T', 'coolC', 'ratio', 'color'];
  /** Aufgabe i eines Durchgangs (Seed → immer dieselbe Aufgabe) */
  const task = (seed, i) => GEN[ORDER[i]](W7.rng(seed * 31 + i * 7919 + 1));

  registerMode('w7', 'wien', (root, ctx) => {
    const P = Store.data.parts['w7/wien'] || {};
    // Laufender Durchgang wird fortgesetzt; sonst (auch nach dem Abschluss) neue Zufallsaufgaben
    const state = Number.isInteger(P.i) && P.seed && P.i < ORDER.length
      ? { seed: P.seed, i: P.i, mistakes: P.mistakes || 0, log: P.log || [] }
      : { seed: W7.newSeed(), i: 0, mistakes: 0, log: [] };
    const save = () => { Store.data.parts['w7/wien'] = { seed: state.seed, i: state.i, mistakes: state.mistakes, log: state.log }; Store.save(); };
    save();
    if (ctx.done()) root.append(h('p', { class: 'muted', html: rich('Schon geschafft – hier kommen neue Zufallsaufgaben zum Üben. Ein besserer Durchgang verbessert deine Sterne.') }));

    root.append(
      profSays('Acht Aufgaben mit Zufallszahlen. Das Rezept: **1.** Einheiten prüfen – $T$ in **Kelvin**, $λ$ in **Metern**. **2.** Wien umstellen: $λ_{max} = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{T}$ oder $T = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{λ_{max}}$. **3.** Ergebnis in die gefragte Einheit umrechnen.', { scale: 2 }),
      h('div', { class: 'note w7-recipe', html: rich('**Umrechnen:**<br>$1\\,\\text{nm} = 10^{−9}\\,\\text{m}$, $1\\,\\text{µm} = 10^{−6}\\,\\text{m}$<br>$T$ in K = Temperatur in °C + 273<br>Eingaben wie „644 nm“, „6,44·10⁻⁷ m“ oder „0,644 µm“ werden umgerechnet.') }));
    const qMount = h('div', { class: 'stack' });
    root.append(qMount);
    root.append(why('**Warum Kelvin?** Wien gilt für die absolute Temperatur. 0 K ist der absolute Nullpunkt (−273,15 °C); bei 0 °C hat ein Körper immer noch 273 K und strahlt. Mit °C eingesetzt würde ein Körper bei 0 °C unendlich lange Wellen abstrahlen – Unsinn.<br>**Warum Meter?** Die Konstante $2{,}9·10^{−3}\\,\\text{m·K}$ enthält Meter. Setzt du nm ein, ist das Ergebnis um den Faktor $10^9$ falsch.', 'Warum? (Einheiten)'));

    function build(i, done) {
      const t = task(state.seed, i);
      if (t.kind === 'mc') {
        const card = mcq({ q: t.q, label: 'Aufgabe', opts: t.opts, hint: t.hint, onDone: (f, m) => done(m, { tries: W7.triesOf(card) }) });
        return card;
      }
      const card = numq({ q: t.q, label: 'Aufgabe', unit: t.unit, answer: t.answer, rel: .02, checks: t.checks, hint: t.hint, solution: t.solution, explain: t.explain,
        onDone: (f, m) => done(m, { tries: W7.triesOf(card) }) });
      return card;
    }
    function solved(i, rec) {
      const t = task(state.seed, i);
      if (t.kind === 'mc') { const right = t.opts.find(o => o.ok); return W7.solvedCard({ q: t.q, label: 'Aufgabe', answer: right.t, why: right.why, tries: rec.tries }); }
      return W7.solvedCard({ q: t.q, label: 'Aufgabe', answer: `≈ ${fmtSig(t.answer, 3)}${t.unit ? ' ' + t.unit : ''}`, why: t.solution, tries: rec.tries, task: t.q + (t.unit ? ` (Antwort in ${t.unit})` : '') });
    }
    const again = () => h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { Object.assign(state, { seed: W7.newSeed(), i: 0, mistakes: 0, log: [] }); save(); start(); Sound.play('click'); } }, 'Neue Zufallsaufgaben'));
    function start() {
      qMount.innerHTML = '';
      W7.seq({ mount: qMount, label: 'Aufgabe', total: ORDER.length, state, save, make: build, solved,
        onAll: () => {
          ctx.finish(starsFrom(state.mistakes, 1, 3), `Wien-Rechner geschafft! ${state.mistakes ? state.mistakes + ' Fehlversuch(e).' : 'Alles auf Anhieb.'} Das Wien’sche Gesetz steht jetzt im Formelheft.`);
          Progress.clearPart('w7', 'wien');
          qMount.append(again());
        } });
    }
    start();
  });

  W7.data.wien = { GEN, ORDER, task, near };
  /* auch für den Stern-Detektiv */
  W7.wienChecks = { lamChecks, tChecks, sciTex, BTEX };
})();
