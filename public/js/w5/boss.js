'use strict';
/* =====================================================================
   Welt 5 · Modus 9: Boss – Schularbeit
   Teil A Multiple Choice (je 1 P), Teil B Rechnen (je 2 P),
   Teil C Herleitung (6 P), Teil D Erklären (je 3 P). Gesamt 37 P.
   Wiederholung aus Welt 1, 2 und 4: 3 MC + 2 Rechnungen = 7 P ≈ 19 %.
   Eine Aufgabe pro Screen; Notenschlüssel wie Welt 1 und 2; beliebig oft.
   ===================================================================== */
(() => {
  const D = KKDop;
  const MC = [
    { world: 'w5', mode: 'comic', q: 'Eine Rettung fährt mit konstanter Geschwindigkeit geradlinig auf dich zu, du stehst direkt am Straßenrand. Welche Aussage über den Ton, den du hörst, stimmt?',
      opts: [
        { t: 'Er bleibt gleich hoch über dem Originalton und fällt beim Vorbeifahren.', ok: true, why: 'Bei konstantem $v$ ist $f\' = f·\\frac{c}{c − v}$ konstant. Beim Vorbeifahren wechselt er auf $f·\\frac{c}{c + v}$.' },
        { t: 'Er wird immer höher, je näher die Rettung kommt.', why: 'Die Tonhöhe hängt von $v$ ab, nicht vom Abstand. Mit der Nähe wächst nur die Lautstärke.' },
        { t: 'Er klingt wie der Originalton, er wird nur lauter.', why: 'Die Wellenberge sind vor der Rettung zusammengedrängt: Der Ton ist höher als das Original.' }
      ], hint: 'Hängt $f\' = f·\\frac{c}{c − v}$ vom Abstand ab?' },
    { world: 'w5', mode: 'labor', q: 'In der Formel $f\' = f·\\frac{c}{c − v}$ für eine Schallquelle, die sich nähert: Wofür steht $c$?',
      opts: [
        { t: 'Für die Schallgeschwindigkeit in Luft, rund 343 m/s.', ok: true, why: 'Schall breitet sich in Luft mit etwa 343 m/s aus. Das ist das $c$ in allen vier Schallformeln.' },
        { t: 'Für die Lichtgeschwindigkeit, $3·10^8$ m/s.', why: 'Es geht um Schall. Mit der Lichtgeschwindigkeit wäre der Effekt unhörbar klein.' },
        { t: 'Für die Geschwindigkeit der Schallquelle.', why: 'Die Geschwindigkeit der Quelle ist $v$. $c$ ist die Ausbreitungsgeschwindigkeit des Schalls.' }
      ], hint: 'Welche Welle ist unterwegs?' },
    { world: 'w5', mode: 'labor', q: 'Fall 1: Eine Sirene fährt mit $v$ auf ein ruhendes Ohr zu. Fall 2: Das Ohr fährt mit demselben $v$ auf die ruhende Sirene zu. Die Luft ruht. Welche Aussage stimmt?',
      opts: [
        { t: 'In Fall 1 ist der Ton höher als in Fall 2.', ok: true, why: '$\\frac{c}{c − v} > \\frac{c + v}{c}$, denn $c^2 > c^2 − v^2$. Beim Schall zählt, wer sich gegenüber der Luft bewegt.' },
        { t: 'In beiden Fällen ist der Ton genau gleich.', why: 'Das gilt beim Licht. Beim Schall sind die Formeln verschieden, weil es ein Medium gibt.' },
        { t: 'In Fall 2 ist der Ton höher als in Fall 1.', why: 'Umgekehrt: Die Quelle, die sich nähert, drängt die Wellenberge zusammen – das gibt den höheren Ton.' }
      ], hint: 'Vergleiche $\\frac{c}{c − v}$ mit $\\frac{c + v}{c}$.' },
    { world: 'w5', mode: 'licht', q: 'Warum hängt der Dopplereffekt beim Licht nur von der Relativgeschwindigkeit zwischen Quelle und Beobachter ab?',
      opts: [
        { t: 'Weil Licht kein Medium hat, gegenüber dem man sich bewegen könnte.', ok: true, why: 'Es gibt keinen Äther (Michelson-Morley). Darum ist die Lichtformel symmetrisch.' },
        { t: 'Weil Licht so schnell ist, dass alle Effekte gleich klein werden.', why: 'Die Lichtformel ist exakt symmetrisch, auch bei großen Geschwindigkeiten.' },
        { t: 'Weil sich Licht relativ zur Quelle mit $c + v$ bewegt.', why: 'Licht ist für alle mit $c$ unterwegs (Postulat 2), nie mit $c + v$.' }
      ], hint: 'Denk an den Äther.' },
    { world: 'w5', mode: 'spektrum', q: 'Im Spektrum einer Galaxie liegt die Hα-Linie bei 662,9 nm, im Labor bei 656,3 nm. Was folgt daraus?',
      opts: [
        { t: 'Die Galaxie entfernt sich von uns (Rotverschiebung).', ok: true, why: '$λ\' > λ$: Die Linie ist Richtung Rot verschoben. $z = \\frac{6{,}6}{656{,}3} ≈ 0{,}01$.' },
        { t: 'Die Galaxie kommt auf uns zu (Blauverschiebung).', why: 'Beim Nähern würde $λ$ kleiner. Hier ist $λ$ größer geworden.' },
        { t: 'Die Galaxie ist kälter als die Sonne.', why: 'Die Temperatur verschiebt keine Spektrallinien. Verschoben werden sie durch die Bewegung bzw. bei fernen Galaxien durch die Raumausdehnung.' }
      ], hint: 'Rot = größere Wellenlänge.' },
    { world: 'w1', mode: 'labor', q: 'Wiederholung (Michelson-Morley): Was zeigte das Experiment von Michelson und Morley 1887?',
      opts: [
        { t: 'Es gibt keinen messbaren Ätherwind, Licht braucht kein Medium.', ok: true, why: 'Erwartet waren 0,4 Streifen, gemessen wurde fast nichts. Daraus folgen die Postulate – und beim Licht zählt nur die Relativgeschwindigkeit.' },
        { t: 'Licht ist in Bewegungsrichtung der Erde messbar langsamer.', why: 'Genau das wurde erwartet und nicht gefunden: In allen Richtungen ist $c$ gleich.' },
        { t: 'Der Äther wird von der Erde vollständig mitgeführt.', why: 'Die Äthermitführung war ein Rettungsversuch und wurde widerlegt.' }
      ], hint: 'Das Experiment ist berühmt für sein Nullresultat.' },
    { world: 'w2', mode: 'lightclock', q: 'Wiederholung (Zeitdilatation): Eine Uhr bewegt sich mit $v$ relativ zu einem Beobachter. Was misst dieser Beobachter?',
      opts: [
        { t: 'Die Uhr geht für ihn um den Faktor $γ$ langsamer: $Δt = γ·Δt_0$.', ok: true, why: 'Für wen sich die Uhr bewegt, der misst die längere Zeit. Die Uhr selbst misst die Eigenzeit $Δt_0$.' },
        { t: 'Die Uhr geht für ihn um den Faktor $γ$ schneller als seine.', why: 'Umgekehrt: Die bewegte Uhr geht langsamer.' },
        { t: 'Nichts Besonderes, die Zeit vergeht für alle gleich.', why: 'Zeit ist nicht absolut: $Δt = γ·Δt_0$ mit $γ > 1$ für $v > 0$.' }
      ], hint: 'Relativ zu wem bewegt sich die Uhr?' },
    { world: 'w4', mode: 'zwillinge', q: 'Wiederholung (Zwillinge): Zweistein fliegt mit $0{,}8·c$ zu einem Stern in 8 Lichtjahren Entfernung und zurück, Einstein bleibt auf der Erde. Was gilt beim Wiedersehen?',
      opts: [
        { t: 'Zweistein ist 8 Jahre jünger: 12 statt 20 Jahre gealtert.', ok: true, why: 'Erde: $\\frac{16\\,\\text{Lj}}{0{,}8\\,c} = 20$ J, Zweistein $\\frac{20}{γ} = 12$ J. Seine Grüße zählt Einstein nach: 12.' },
        { t: 'Beide sind gleich alt, die Situation ist ja symmetrisch.', why: 'Nicht symmetrisch: Zweistein wechselt bei der Umkehr das Inertialsystem.' },
        { t: 'Zweistein ist 8 Jahre älter, wegen der Beschleunigung.', why: 'Der Reisende ist jünger, und die Beschleunigung ist nicht die Ursache.' }
      ], hint: 'Wer wechselt das Inertialsystem?' }
  ];

  const CALC = [
    { world: 'w5', mode: 'trainer', q: 'Eine Rettung (Sirene $f = 450$ Hz) fährt mit 108 km/h auf dich zu, die Luft ruht, Schallgeschwindigkeit $c = 343$ m/s. Welche Frequenz hörst du?', unit: 'Hz', answer: D.srcApproach(450, 30), rel: D.REL_SOUND,
      checks: [
        { test: x => Math.abs(x - 450) < .5, msg: 'Das ist fast der Originalton – für $c$ gehört die Schallgeschwindigkeit 343 m/s hinein, nicht die Lichtgeschwindigkeit.' },
        { test: x => Math.abs(x - D.srcApproach(450, 108)) < 3, msg: 'Erst umrechnen: $108\\,\\text{km/h} : 3{,}6 = 30$ m/s.' },
        { test: x => Math.abs(x - D.srcRecede(450, 30)) < 1.5, msg: 'Das ist die Formel für eine Quelle, die sich entfernt. Beim Nähern wird der Ton höher.' },
        { test: x => Math.abs(x - D.obsApproach(450, 30)) < 1.5, msg: 'Das ist die Beobachterformel. Hier fährt die Quelle: $f\' = f·\\frac{c}{c − v}$.' }
      ], hint: '$v = 30$ m/s, $f\' = f·\\frac{c}{c − v}$.', solution: '$v = 108 : 3{,}6 = 30$ m/s, $f\' = 450\\,\\text{Hz}·\\frac{343}{313} ≈ 493{,}1\\,\\text{Hz}$' },
    { world: 'w5', mode: 'trainer', q: 'Ein Zug fährt mit 180 km/h geradlinig auf eine stehende Sirene ($f = 500$ Hz) zu, die Luft ruht, $c = 343$ m/s. Welche Frequenz hören die Fahrgäste?', unit: 'Hz', answer: D.obsApproach(500, 50), rel: D.REL_SOUND,
      checks: [
        { test: x => Math.abs(x - 500) < .5, msg: 'Das ist fast der Originalton – für $c$ gehört die Schallgeschwindigkeit 343 m/s hinein.' },
        { test: x => Math.abs(x - D.obsApproach(500, 180)) < 3, msg: 'Erst umrechnen: $180\\,\\text{km/h} : 3{,}6 = 50$ m/s.' },
        { test: x => Math.abs(x - D.srcApproach(500, 50)) < 2, msg: 'Das ist die Quellformel. Hier ruht die Sirene, die Fahrgäste bewegen sich: $f\' = f·\\frac{c + v}{c}$.' },
        { test: x => Math.abs(x - D.obsRecede(500, 50)) < 2, msg: 'Das wäre ein Zug, der wegfährt. Beim Nähern wird der Ton höher.' }
      ], hint: '$v = 50$ m/s, $f\' = f·\\frac{c + v}{c}$.', solution: '$v = 180 : 3{,}6 = 50$ m/s, $f\' = 500\\,\\text{Hz}·\\frac{393}{343} ≈ 572{,}9\\,\\text{Hz}$' },
    { world: 'w5', mode: 'licht', q: 'Ein Stern entfernt sich mit $v = 0{,}6·c$. Eine Spektrallinie liegt im Labor bei $λ = 450$ nm. Bei welcher Wellenlänge misst man sie im Licht des Sterns?', unit: 'nm', answer: D.lightRecede(450, .6), rel: .01,
      checks: [
        { test: x => Math.abs(x - 720) < 7, msg: '720 nm wäre die Schallformel. Für Licht gilt $λ\' = λ·\\sqrt{\\frac{1 + v/c}{1 − v/c}}$.' },
        { test: x => Math.abs(x - 1125) < 11, msg: '1125 nm wäre $\\frac{λ}{1 − β}$ (Schall, Beobachter). Für Licht gilt die Wurzelformel.' },
        { test: x => Math.abs(x - 225) < 3, msg: 'Das wäre Blauverschiebung. Der Stern entfernt sich.' },
        { test: x => Math.abs(x - 1800) < 18, msg: 'Die Wurzel fehlt: $\\sqrt{\\frac{1{,}6}{0{,}4}} = 2$.' }
      ], hint: '$\\sqrt{\\frac{1{,}6}{0{,}4}} = ?$', solution: '$λ\' = 450\\,\\text{nm}·\\sqrt{\\frac{1{,}6}{0{,}4}} = 450\\,\\text{nm}·2 = 900\\,\\text{nm}$' },
    { world: 'w5', mode: 'spektrum', q: 'Im Spektrum eines Sterns liegt die Hα-Linie bei 656,52 nm, im Labor bei 656,3 nm. Mit welcher Geschwindigkeit entfernt sich der Stern? Gib $v$ in km/s an ($c = 3·10^5$ km/s).', unit: 'km/s', answer: D.C_KMS * .22 / 656.3, rel: .02,
      checks: [
        { test: x => Math.abs(x - .22 * D.C_KMS) < 2000, msg: 'Die Division durch $λ = 656{,}3$ nm fehlt: $z = \\frac{Δλ}{λ}$.' },
        { test: x => Math.abs(x - D.C_KMS * .22 / 656.3 * 1000) < 3000, msg: 'Das ist m/s. Gefragt ist km/s.' }
      ], hint: '$Δλ = 0{,}22$ nm, $v ≈ \\frac{Δλ}{λ}·c$.', solution: '$z = \\frac{0{,}22}{656{,}3} ≈ 3{,}35·10^{−4}$, $v ≈ z·c ≈ 101\\,\\text{km/s}$' },
    { world: 'w5', mode: 'trainer', q: 'Ein Radargerät der Polizei sendet Mikrowellen mit $f = 24$ GHz ($c = 3·10^8$ m/s). Ein Auto fährt mit 90 km/h direkt auf das Gerät zu und wirft die Welle zurück. Um wie viel Hz ist die zurückgeworfene Frequenz höher als die ausgesendete?', unit: 'Hz', answer: D.radarShiftApprox(24e9, 25), rel: .02,
      checks: [
        { test: x => Math.abs(x - 2000) < 40, msg: 'Das ist nur eine Verschiebung. Beim Radar gibt es zwei: $Δf ≈ 2·\\frac{v}{c}·f$.' },
        { test: x => Math.abs(x - 14400) < 300, msg: 'Erst umrechnen: $90\\,\\text{km/h} : 3{,}6 = 25$ m/s.' },
        { test: x => x > 1e8, msg: 'Viel zu groß: Für Mikrowellen ist $c = 3·10^8$ m/s.' }
      ], hint: '$Δf ≈ 2·\\frac{v}{c}·f$ mit $v = 25$ m/s.', solution: '$Δf ≈ 2·\\frac{25}{3·10^8}·24·10^9\\,\\text{Hz} = 4000\\,\\text{Hz}$' },
    { world: 'w2', mode: 'eigenzeit', q: 'Wiederholung (Zeitdilatation): Ein Raumschiff fliegt mit $v = 0{,}8·c$ ($γ = \\frac{5}{3}$). Für die Crew dauert die Reise 6 Jahre. Wie lange dauert sie im Erdsystem?', unit: 'Jahre', answer: 10, rel: .01,
      checks: [
        { test: x => Math.abs(x - 3.6) < .05, msg: 'Durch $γ$ teilen ist die falsche Richtung. Die 6 Jahre sind die Eigenzeit der Crew – auf der Erde vergeht mehr: $Δt = γ·Δt_0$.' },
        { test: x => Math.abs(x - 6) < .05, msg: '6 Jahre ist die Eigenzeit der Crew. Im Erdsystem ist die Zeit länger.' }
      ], hint: '$Δt = γ·Δt_0$.', solution: '$Δt = \\frac{5}{3}·6\\,\\text{J} = 10\\,\\text{J}$' },
    { world: 'w4', mode: 'zwillinge', q: 'Wiederholung (Zwillinge): Zweistein fliegt mit $v = 0{,}6·c$ ($γ = 1{,}25$) zu einem Stern in 6 Lichtjahren Entfernung und sofort zurück. Um wie viele Jahre ist er beim Wiedersehen jünger als Einstein?', unit: 'Jahre', answer: 4, rel: .01,
      checks: [
        { test: x => Math.abs(x - 16) < .1, msg: '16 Jahre ist Zweisteins Bordzeit. Gefragt ist der Unterschied.' },
        { test: x => Math.abs(x - 20) < .1, msg: '20 Jahre vergehen auf der Erde. Gefragt ist der Unterschied.' },
        { test: x => Math.abs(x - 5) < .05, msg: 'Das wäre $20·(γ − 1)$. Richtig ist $t_{Erde}·(1 − \\frac{1}{γ})$.' }
      ], hint: '$t_{Erde} = \\frac{2·6\\,\\text{Lj}}{0{,}6\\,c}$, $τ = \\frac{t_{Erde}}{γ}$.', solution: '$t_{Erde} = 20$ J, $τ = \\frac{20}{1{,}25} = 16$ J, Unterschied $4$ J' }
  ];

  const DERIVATION = [
    { t: 'Die Sirene sendet mit $f$, also alle $T = \\frac{1}{f}$ einen Wellenberg. In ruhender Luft läuft er mit $c$.', need: '' },
    { t: 'In der Zeit $T$ läuft ein Wellenberg $c·T$ weit, die Sirene fährt ihm $v·T$ hinterher.', need: 'Erst die Ausgangslage: was in einer Periode passiert.' },
    { t: 'Vor der Sirene ist der Abstand $λ\' = c·T − v·T = (c − v)·T$.', need: 'Der Abstand folgt aus den beiden Strecken in der Zeit $T$.' },
    { t: '$λ\' = \\frac{c − v}{f}$ **| T = 1/f einsetzen**', need: 'Einsetzen geht erst, wenn $λ\' = (c − v)·T$ dasteht.' },
    { t: 'Das ruhende Ohr zählt $f\' = \\frac{c}{λ\'}$ Wellenberge pro Sekunde.', need: 'Das hilft erst, wenn klar ist, wie groß $λ\'$ ist.' },
    { t: '$f\' = \\frac{c}{(c − v)/f} = f·\\frac{c}{c − v}$ **| Doppelbruch auflösen**', need: 'Das Ergebnis kommt am Schluss.' }
  ];

  const EXPLAIN = [
    { world: 'w5', mode: 'comic', id: 'e1', q: 'Erkläre, warum die Sirene einer Rettung beim Vorbeifahren plötzlich tiefer klingt. Geh auch darauf ein, was sich beim Näherkommen ändert und was nicht.',
      keys: ['Die Sirene sendet Wellenberge mit fester Frequenz $f$; Schall läuft mit $c ≈ 343$ m/s relativ zur Luft.', 'Fährt sie auf dich zu, startet jeder Wellenberg näher: vorne $λ\' = \\frac{c − v}{f}$, also $f\' = f·\\frac{c}{c − v}$ – höher.', 'Bei konstantem $v$ bleibt der Ton gleichbleibend höher; lauter wird es, weil der Abstand kleiner wird (lauter ist nicht höher).', 'Nach dem Vorbeifahren entfernt sie sich: hinten $λ\' = \\frac{c + v}{f}$, $f\' = f·\\frac{c}{c + v}$ – tiefer. Darum der Sprung.'] },
    { world: 'w5', mode: 'licht', id: 'e2', q: 'Erkläre, warum es beim Schall darauf ankommt, ob sich die Quelle oder der Beobachter bewegt, beim Licht aber nur die Relativgeschwindigkeit zählt.',
      keys: ['Schall braucht ein Medium (Luft) und breitet sich relativ zur Luft mit $c$ aus.', 'Bewegt sich die Quelle, ändert sich $λ$ in der Luft; bewegt sich der Beobachter, bleibt $λ$ gleich und die Wellenberge kommen mit $c ± v$ an – verschiedene Formeln.', 'Licht hat kein Medium (kein Äther, Michelson-Morley): Messbar ist nur die Relativgeschwindigkeit.', 'Klassische Quell- oder Beobachterformel plus Zeitdilatation (Welt 2) geben beide $f\' = f·\\sqrt{\\frac{1 − β}{1 + β}}$ – die Formel ist symmetrisch.'] },
    { world: 'w5', mode: 'spektrum', id: 'e3', q: 'Erkläre, wie man aus dem Spektrum eines Sterns herausfindet, ob er sich nähert oder entfernt, und wie schnell er ist.',
      keys: ['Atome erzeugen Linien bei festen Wellenlängen, z. B. Hα bei 656,3 nm im Labor.', 'Sind die Linien zu größeren Wellenlängen verschoben (rot), entfernt sich der Stern; zu kleineren (blau), kommt er näher.', '$z = \\frac{Δλ}{λ} ≈ \\frac{v}{c}$ für $v ≪ c$, also $v ≈ z·c$ (Geschwindigkeit in Blickrichtung).', 'Alle Linien werden um denselben Faktor $1 + z$ gestreckt; für große $v$ braucht man die exakte Formel.'] }
  ];

  const GRADES = [[87.5, 'Sehr gut (1)'], [75, 'Gut (2)'], [62.5, 'Befriedigend (3)'], [50, 'Genügend (4)'], [0, 'Nicht genügend (5)']];
  const TASKS = [
    ...MC.map((m, i) => ({ key: 'mc' + i, part: 'A', label: 'Multiple Choice', max: 1, def: m })),
    ...CALC.map((c, i) => ({ key: 'r' + i, part: 'B', label: 'Rechnen', max: 2, def: c })),
    { key: 'd0', part: 'C', label: 'Herleitung', max: 6, def: { world: 'w5', mode: 'herleitung', q: 'Leite die Formel für eine Schallquelle her, die sich mit $v$ auf ein ruhendes Ohr zubewegt (Luft ruht, Schallgeschwindigkeit $c$, Frequenz der Quelle $f$): Bring die sechs Schritte in die richtige Reihenfolge.' } },
    ...EXPLAIN.map((e, i) => ({ key: 'e' + i, part: 'D', label: 'Erklären', max: 3, def: e }))
  ];
  const TOTAL = TASKS.reduce((a, t) => a + t.max, 0);
  const PART_NAME = { A: 'Teil A · Multiple Choice', B: 'Teil B · Rechnen', C: 'Teil C · Herleitung', D: 'Teil D · Erklären' };
  W5Data.boss = { MC, CALC, DERIVATION, EXPLAIN, TASKS, TOTAL };

  registerMode('w5', 'boss', (root, ctx) => {
    const P0 = Store.data.parts['w5/boss'] || {};
    const pts = Object.assign({}, P0.pts || {});
    const state = { view: P0.view };
    const saveBoss = () => { Store.data.parts['w5/boss'] = { pts: Object.assign({}, pts), view: state.view }; Store.save(); };
    ctx.setHelp({ task: 'Schularbeit-Simulation zum Dopplereffekt (Schall und Licht, Rot- und Blauverschiebung, Radar) mit Wiederholung aus Welt 1, 2 und 4.' });

    const total = h('b', {}, '0');
    const head = h('div', { class: 'test-head' },
      h('div', { class: 'pixel red' }, 'Schularbeit · Physik'),
      h('h2', {}, 'Dopplereffekt: Schall, Licht, Rotverschiebung'),
      h('div', { class: 'test-meta' }, h('span', {}, 'Name: ', h('span', { class: 'hand-line' }, 'ich')), h('span', {}, 'Punkte: ', total, ' / ' + TOTAL)));
    const st = qSteps({ label: 'Aufgabe', total: TASKS.length });
    const submit = h('button', { class: 'btn primary block', type: 'button', disabled: true }, 'Schularbeit abgeben');
    const status = h('p', { class: 'muted center' });
    const result = h('div');
    root.append(h('div', { class: 'test-paper sheet' }, head,
      h('p', { class: 'muted', html: rich('Eine Aufgabe pro Seite. Falsche Antworten werden erklärt, du darfst nochmal – beim 1. Versuch volle Punkte, danach weniger. Das **Formelheft** ist erlaubt (Knopf oben). Am Ende abgeben.') }),
      st.el), status, submit, result);

    function update() {
      total.textContent = fmt(Object.values(pts).reduce((a, b) => a + (b || 0), 0), 2);
      const open = TASKS.filter(t => pts[t.key] === undefined).length;
      submit.disabled = open > 0;
      status.textContent = open ? `Noch ${open} Aufgabe${open === 1 ? '' : 'n'} offen.` : 'Alles bearbeitet. Du kannst abgeben.';
    }
    const badgeOf = (t, p) => {
      const b = h('span', { class: 'pbox' }, p === undefined ? `__ / ${fmt(t.max)} P` : `${fmt(p, 2)} / ${fmt(t.max)} P`);
      if (p !== undefined) b.classList.add(p >= t.max ? 'full' : p > 0 ? 'part' : 'zero');
      return b;
    };
    const headOf = (t, p) => h('div', { class: 'w5-task-h' }, h('span', { class: 'pixel red', style: { fontSize: '.78rem' } }, PART_NAME[t.part]), h('span', { class: 'tlabel' }, t.def.world !== 'w5' ? `Wiederholung Welt ${t.def.world.slice(1)}` : ''), badgeOf(t, p));
    function setPts(t, p, card) {
      if (pts[t.key] !== undefined) return;
      pts[t.key] = p; saveBoss(); update();
      const hb = card.querySelector('.w5-task-h .pbox');
      if (hb) hb.replaceWith(badgeOf(t, p));
      const k = TASKS.indexOf(t);
      const nxt = TASKS.slice(k + 1).find(x => pts[x.key] === undefined);
      if (nxt && st.count <= TASKS.indexOf(nxt)) st.add(live(nxt));
    }
    /** schon bearbeitet (nach Neuladen oder Zurück): Aufgabentext + Punkte, Kontext bleibt */
    function doneCard(t) {
      const card = qcard({ q: t.def.q, label: t.label });
      card.prepend(headOf(t, pts[t.key]));
      card.add(feedback(true, { title: 'Schon bearbeitet', body: `${fmt(pts[t.key], 2)} von ${fmt(t.max)} Punkten.` }));
      askCtx(card, { solved: true, feedback: `Bearbeitet: ${fmt(pts[t.key], 2)} von ${t.max} Punkten.` }, false);
      if (t.def.opts) askCtx(card, { options: t.def.opts.map(o => o.t) }, false);
      return card;
    }
    function live(t) {
      let card;
      if (t.part === 'A') card = mcq({ q: t.def.q, label: t.label, opts: t.def.opts, hint: t.def.hint, onDone: (f, mis) => setPts(t, mis === 0 ? 1 : mis === 1 ? .5 : 0, card) });
      else if (t.part === 'B') card = numq(Object.assign({}, t.def, { label: t.label, countReveal: false, onDone: (f, mis, revealed) => setPts(t, revealed ? 0 : mis === 0 ? 2 : mis === 1 ? 1 : .5, card) }));
      else if (t.part === 'C') card = W5Kit.orderCard({ q: t.def.q, label: t.label, steps: DERIVATION, onDone: mis => setPts(t, mis === 0 ? 6 : mis === 1 ? 4 : mis === 2 ? 2 : 1, card) });
      else card = explainCard(t, p => setPts(t, p, card));
      card.prepend(headOf(t));
      card.dataset.task = t.key;
      return card;
    }
    function explainCard(t, onRate) {
      const e = t.def;
      const card = qcard({ q: e.q, label: t.label });
      const ta = h('textarea', { class: 'answer', id: 'boss5-' + e.id, placeholder: 'Schreib hier deine Erklärung (wie bei der Schularbeit) …', 'aria-label': 'Deine Erklärung' });
      ta.value = Progress.draft('w5-boss-' + e.id);
      const reveal = h('button', { class: 'btn small', type: 'button' }, 'Musterlösung zeigen');
      const sol = h('div', { class: 'stack-s', hidden: true });
      const checks = e.keys.map((k, j) => {
        const id = `boss5-${e.id}-k${j}`;
        const cb = h('input', { type: 'checkbox', id });
        return { cb, row: h('label', { class: 'key-row', for: id }, cb, h('span', { html: rich(k) })) };
      });
      const rate = h('button', { class: 'btn small primary', type: 'button' }, 'Punkte übernehmen');
      sol.append(h('div', { class: 'pixel ink' }, 'Musterlösung: Diese Punkte sollten vorkommen'), ...checks.map(c => c.row),
        h('p', { class: 'muted' }, 'Hak ehrlich ab, was in deiner Erklärung steckt (sinngemäß reicht).'), rate);
      const MIN_TEXT = 40;
      const needText = h('p', { class: 'muted' }, `Erst selbst erklären: Die Musterlösung kommt ab ${MIN_TEXT} Zeichen eigenem Text.`);
      const gate = () => { const ok = ta.value.trim().length >= MIN_TEXT; reveal.disabled = !ok; needText.hidden = ok || !sol.hidden; };
      ta.addEventListener('input', () => { Progress.draft('w5-boss-' + e.id, ta.value); gate(); });
      reveal.addEventListener('click', () => { if (ta.value.trim().length < MIN_TEXT) return; sol.hidden = false; reveal.hidden = true; needText.hidden = true; Sound.play('click'); askCtx(card, { tries: [{ t: ta.value.trim(), ok: null }] }); });
      rate.addEventListener('click', () => {
        const k = checks.filter(c => c.cb.checked).length;
        const p = Math.round(k / e.keys.length * 3 * 10) / 10;
        checks.forEach(c => { c.cb.disabled = true; });
        rate.disabled = true; ta.disabled = true;
        const missing = checks.filter(c => !c.cb.checked);
        askCtx(card, { solved: true, tries: [{ t: ta.value.trim(), ok: k === e.keys.length }], feedback: 'Musterlösung: ' + e.keys.map(plain).join(' ') });
        sol.append(feedback(k === e.keys.length, {
          title: k === e.keys.length ? 'Vollständig!' : `${k} von ${e.keys.length} Punkten drin.`,
          body: missing.length ? 'Das fehlte noch: ' + missing.map(c => plain(c.row.textContent)).join(' · ') : 'Alle Kernpunkte erklärt.',
          hint: missing.length ? 'Lies die fehlenden Punkte nochmal und formuliere sie in eigenen Worten.' : ''
        }));
        onRate(p);
      });
      card.add(ta, h('div', { class: 'row' }, reveal), needText, sol);
      gate();
      return card;
    }

    // Aufbauen: bearbeitete Aufgaben, dann die erste offene
    for (const t of TASKS) {
      if (pts[t.key] !== undefined) st.add(doneCard(t));
      else { st.add(live(t)); break; }
    }
    if (Number.isInteger(state.view) && state.view < st.count) st.show(state.view, false);
    st.el.addEventListener('click', e => { if (e.target.closest('.qsteps-nav')) { state.view = st.index; saveBoss(); } });
    // Seiten-Kontext fürs Frag Claude außerhalb der Karten
    update();

    submit.addEventListener('click', () => {
      const got = Object.values(pts).reduce((a, b) => a + b, 0);
      const pct = 100 * got / TOTAL;
      const grade = GRADES.find(g => pct >= g[0])[1];
      const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : 1;
      const weak = new Map();
      for (const t of TASKS) {
        if (pts[t.key] >= t.max) continue;
        const w = WORLDS[t.def.world], m = w && w.modes.find(x => x.id === t.def.mode && x.render);
        if (m) weak.set(`${t.def.world}-${m.id}`, `Welt ${w.num}: ${m.title}`);
      }
      result.innerHTML = '';
      const gc = h('div', { class: 'sheet stack grade-card', style: { position: 'relative' } },
        h('h2', {}, 'Ergebnis'),
        h('div', { class: 'big-num' }, `${fmt(got, 2)} / ${TOTAL} Punkte · ${fmt(pct, 0)} %`),
        h('div', { class: 'grade pixel' }, grade),
        h('p', { class: 'muted' }, 'Notenschlüssel nur als Beispiel (87,5 / 75 / 62,5 / 50 %). Deine Lehrkraft legt ihren eigenen fest.'),
        weak.size ? h('div', { class: 'stack-s' }, h('span', { class: 'pixel' }, 'Zum Wiederholen:'),
          h('div', { class: 'row' }, ...[...weak].map(([go, label]) => h('button', { class: 'btn small', type: 'button', onclick: () => Router.go(go) }, label)))) : h('p', {}, 'Keine Schwachstellen. Stark!'),
        h('div', { class: 'stamp stay' + (pct >= 50 ? '' : ' no') }, pct >= 50 ? grade.split(' (')[0].toUpperCase() : 'NOCHMAL!'));
      result.append(gc);
      submit.disabled = true;
      Progress.clearPart('w5', 'boss');
      ctx.finish(stars, `Schularbeit abgegeben: ${fmt(got, 2)} von ${TOTAL} Punkten (${grade}). Der Spickzettel ist jetzt freigeschaltet.`);
      result.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
    });
  });
})();
