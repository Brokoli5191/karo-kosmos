'use strict';
/* =====================================================================
   Welt 5 · Modus 9: Boss – Schularbeit
   Teil A Multiple Choice (je 1 P), Teil B Rechnen (je 2 P),
   Teil C Herleitung (6 P), Teil D Erklären (je 3 P). Gesamt 37 P.
   Wiederholung aus Welt 1 bis 4: 3 MC (W1, W3, W4) + 2 Rechnungen (W2, W4)
   = 7 P ≈ 19 %.
   Eine Aufgabe pro Screen, alle Aufgaben von Anfang an da (freies Blättern).
   Fehlversuche je Aufgabe werden sofort gespeichert; Notenschlüssel wie in
   den anderen Welten; nach der Abgabe startet die nächste Runde frisch.
   Schall: schnelle Züge, damit Quell- und Beobachterformel > 4 % auseinander
   liegen (Toleranz 1 %, die falsche Formel wird erkannt).
   ===================================================================== */
(() => {
  const D = KKDop;
  const near = (x, y, r = .01) => Math.abs(x - y) <= Math.abs(y) * r;
  const MC = [
    { world: 'w5', mode: 'comic', q: 'Eine Rettung fährt mit konstanter Geschwindigkeit geradlinig auf dich zu, du stehst direkt am Straßenrand. Welche Aussage über den Ton, den du hörst, stimmt?',
      opts: [
        { t: 'Er bleibt konstant höher und fällt beim Vorbeifahren.', ok: true, why: 'Bei konstantem $v$ ist $f\' = f·\\frac{c}{c − v}$ konstant. Beim Vorbeifahren wechselt er auf $f·\\frac{c}{c + v}$.' },
        { t: 'Er wird immer höher, je näher die Rettung an dich herankommt.', why: 'Die Tonhöhe hängt von $v$ ab, nicht vom Abstand. Mit der Nähe wächst nur die Lautstärke.' },
        { t: 'Er klingt genau wie der Originalton, er wird nur lauter.', why: 'Die Wellenberge sind vor der Rettung zusammengedrängt: Der Ton ist höher als das Original.' }
      ], hint: 'Hängt $f\' = f·\\frac{c}{c − v}$ vom Abstand ab?' },
    { world: 'w5', mode: 'labor', q: 'In der Formel $f\' = f·\\frac{c}{c − v}$ für eine Schallquelle, die sich nähert: Wofür steht $c$?',
      opts: [
        { t: 'Für die Schallgeschwindigkeit in Luft, rund 343 m/s.', ok: true, why: 'Schall breitet sich in Luft mit etwa 343 m/s aus. Das ist das $c$ in allen vier Schallformeln.' },
        { t: 'Für die Lichtgeschwindigkeit im Vakuum, $3·10^8$ m/s.', why: 'Es geht um Schall. Mit der Lichtgeschwindigkeit wäre der Effekt unhörbar klein.' },
        { t: 'Für die Geschwindigkeit, mit der die Quelle fährt.', why: 'Die Geschwindigkeit der Quelle ist $v$. $c$ ist die Ausbreitungsgeschwindigkeit des Schalls.' }
      ], hint: 'Welche Welle ist unterwegs?' },
    { world: 'w5', mode: 'labor', q: 'Fall 1: Eine Sirene fährt mit $v$ auf ein ruhendes Ohr zu. Fall 2: Das Ohr fährt mit demselben $v$ auf die ruhende Sirene zu. Die Luft ruht. Welche Aussage stimmt?',
      opts: [
        { t: 'In Fall 1 ist der Ton höher als in Fall 2.', ok: true, why: '$\\frac{c}{c − v} > \\frac{c + v}{c}$, denn $c^2 > c^2 − v^2$. Beim Schall zählt, wer sich gegenüber der Luft bewegt.' },
        { t: 'In beiden Fällen ist der Ton genau gleich.', why: 'Das gilt beim Licht. Beim Schall sind die Formeln verschieden, weil es ein Medium gibt.' },
        { t: 'In Fall 2 ist der Ton höher als in Fall 1.', why: 'Umgekehrt: Die Quelle, die sich nähert, drängt die Wellenberge zusammen. Das gibt den höheren Ton.' }
      ], hint: 'Vergleiche $\\frac{c}{c − v}$ mit $\\frac{c + v}{c}$.' },
    { world: 'w5', mode: 'licht', q: 'Warum hängt der Dopplereffekt beim Licht nur von der Relativgeschwindigkeit zwischen Quelle und Beobachter ab?',
      opts: [
        { t: 'Weil Licht kein Medium hat, gegenüber dem man sich bewegt.', ok: true, why: 'Es gibt keinen Äther (Michelson-Morley). Darum ist die Lichtformel symmetrisch.' },
        { t: 'Weil Licht so schnell ist, dass alle Effekte gleich klein werden.', why: 'Die Lichtformel ist exakt symmetrisch, auch bei großen Geschwindigkeiten.' },
        { t: 'Weil sich Licht relativ zur Quelle mit $c + v$ bewegt.', why: 'Licht ist für alle mit $c$ unterwegs (Postulat 2), nie mit $c + v$.' }
      ], hint: 'Gibt es für Licht einen Stoff, in dem es sich ausbreitet?' },
    { world: 'w5', mode: 'spektrum', q: 'Im Spektrum einer Galaxie liegt die Hα-Linie bei 662,9 nm, im Labor bei 656,3 nm. Was folgt daraus?',
      opts: [
        { t: 'Die Galaxie entfernt sich von uns (Rotverschiebung).', ok: true, why: '$λ\' > λ$: Die Linie ist Richtung Rot verschoben. $z = \\frac{6{,}6}{656{,}3} ≈ 0{,}01$.' },
        { t: 'Die Galaxie kommt auf uns zu (Blauverschiebung).', why: 'Beim Nähern würde $λ$ kleiner. Hier ist $λ$ größer geworden.' },
        { t: 'Die Galaxie ist kälter, darum erscheint ihr Licht röter.', why: 'Die Temperatur verschiebt keine Spektrallinien. Verschoben werden sie durch die Bewegung bzw. bei fernen Galaxien durch die Raumausdehnung.' }
      ], hint: 'Ist $λ\'$ größer oder kleiner als im Labor?' },
    { world: 'w1', mode: 'labor', q: 'Was zeigte das Experiment von Michelson und Morley 1887?',
      opts: [
        { t: 'Kein messbarer Ätherwind: Licht braucht kein Medium.', ok: true, why: 'Erwartet waren 0,4 Streifen, gemessen wurde fast nichts. Daraus folgen die Postulate, und beim Licht zählt nur die Relativgeschwindigkeit.' },
        { t: 'Licht ist in Bewegungsrichtung der Erde messbar langsamer.', why: 'Genau das wurde erwartet und nicht gefunden: In allen Richtungen ist $c$ gleich.' },
        { t: 'Der Äther wird von der Erde vollständig mitgeführt.', why: 'Die Äthermitführung war ein Rettungsversuch und wurde widerlegt.' }
      ], hint: 'Das Experiment ist berühmt für sein Nullresultat.' },
    { world: 'w3', mode: 'lamp', q: 'Genau in der Mitte eines fahrenden Zuges blitzt eine Lampe auf. Im Zug kommt das Licht gleichzeitig an der vorderen und an der hinteren Wand an. Was misst jemand am Bahnsteig?',
      opts: [
        { t: 'Das Licht erreicht zuerst die hintere Wand, sie fährt ihm entgegen.', ok: true, why: 'Auch am Bahnsteig läuft das Licht in beide Richtungen mit $c$. Die hintere Wand fährt dem Licht entgegen, die vordere fährt davon. Gleichzeitigkeit hängt vom Bezugssystem ab.' },
        { t: 'Das Licht erreicht beide Wände gleichzeitig, genau wie im Zug.', why: 'Im Zug ja. Am Bahnsteig bewegen sich die Wände, während das Licht unterwegs ist: Die hintere kommt ihm entgegen, die vordere fährt davon.' },
        { t: 'Das Licht erreicht zuerst die vordere Wand, weil es vom Zug Schwung mitbekommt.', why: 'Licht bekommt keinen Schwung mit: Es läuft in jedem Inertialsystem mit $c$. Weil die vordere Wand davonfährt, kommt es dort später an.' }
      ], hint: 'Am Bahnsteig läuft das Licht in beide Richtungen mit $c$. Was machen die beiden Wände, während das Licht unterwegs ist?' },
    { world: 'w4', mode: 'zwillinge', q: 'Zweistein fliegt mit $0{,}8·c$ zu einem Stern in 8 Lichtjahren Entfernung und zurück, Einstein bleibt auf der Erde. Was gilt beim Wiedersehen?',
      opts: [
        { t: 'Zweistein ist nach der Reise 8 Jahre jünger als Einstein.', ok: true, why: 'Erde: $\\frac{16\\,\\text{Lj}}{0{,}8\\,c} = 20$ J, Zweistein $\\frac{20}{γ} = 12$ J. Seine Grüße zählt Einstein nach: 12.' },
        { t: 'Beide sind gleich alt, die Situation ist ja symmetrisch.', why: 'Nicht symmetrisch: Zweistein wechselt bei der Umkehr das Inertialsystem.' },
        { t: 'Zweistein ist 8 Jahre älter, wegen der Beschleunigung.', why: 'Der Reisende ist jünger, und die Beschleunigung ist nicht die Ursache.' }
      ], hint: 'Wer wechselt das Inertialsystem?' }
  ];

  /* Teil B: Zahlen nachgerechnet. B1: 400·343/263 = 521,67 Hz (Beobachterformel 493,29, Entfernen 324,35, km/h 2494,5).
     B2: 500·413/343 = 602,04 Hz (Quellformel 628,21, Entfernen 397,96, km/h 867,35). */
  const CALC = [
    { world: 'w5', mode: 'trainer', q: 'Ein Hochgeschwindigkeitszug fährt mit 288 km/h auf dich zu und hupt. Sein Signalhorn hat im Stand $f = 400$ Hz. Du stehst neben den Gleisen, die Luft ruht, Schallgeschwindigkeit $c = 343$ m/s. Welche Frequenz hörst du?',
      unit: 'Hz', answer: D.srcApproach(400, 80), rel: D.REL_SOUND,
      checks: [
        { test: x => Math.abs(x - 400) < .5, msg: 'Das ist fast der Originalton: Für $c$ gehört die Schallgeschwindigkeit 343 m/s hinein, nicht die Lichtgeschwindigkeit.' },
        { test: x => near(x, D.srcApproach(400, 288)), msg: 'Erst umrechnen: $288\\,\\text{km/h} : 3{,}6 = 80$ m/s.' },
        { test: x => near(x, D.srcRecede(400, 80)), msg: 'Das ist die Formel für eine Quelle, die sich entfernt. Beim Nähern wird der Ton höher.' },
        { test: x => near(x, D.obsApproach(400, 80)), msg: 'Knapp daneben, und zwar genau um den Unterschied zwischen den Formeln: Das ist die Beobachterformel. Hier fährt die **Quelle**: $f\' = f·\\frac{c}{c − v}$.' }
      ], hint: 'Erst $v$ in m/s umrechnen, dann die passende Formel wählen: Wer bewegt sich gegenüber der Luft?',
      solution: '$v = 288\\,\\text{km/h} : 3{,}6 = 80$ m/s. $f\' = f·\\frac{c}{c − v} = 400\\,\\text{Hz}·\\frac{343}{343 − 80} ≈ 521{,}7\\,\\text{Hz}$' },
    { world: 'w5', mode: 'trainer', q: 'Du sitzt in einem Zug, der mit 252 km/h geradlinig auf eine stehende Warnsirene ($f = 500$ Hz) zufährt. Die Luft ruht, $c = 343$ m/s. Welche Frequenz hörst du im Zug?',
      unit: 'Hz', answer: D.obsApproach(500, 70), rel: D.REL_SOUND,
      checks: [
        { test: x => Math.abs(x - 500) < .5, msg: 'Das ist fast der Originalton: Für $c$ gehört die Schallgeschwindigkeit 343 m/s hinein.' },
        { test: x => near(x, D.obsApproach(500, 252)), msg: 'Erst umrechnen: $252\\,\\text{km/h} : 3{,}6 = 70$ m/s.' },
        { test: x => near(x, D.srcApproach(500, 70)), msg: 'Knapp daneben, und zwar genau um den Unterschied zwischen den Formeln: Das ist die Quellformel. Hier ruht die Sirene, **du** bewegst dich: $f\' = f·\\frac{c + v}{c}$.' },
        { test: x => near(x, D.obsRecede(500, 70)), msg: 'Das wäre ein Zug, der wegfährt. Beim Nähern wird der Ton höher.' }
      ], hint: 'Erst $v$ in m/s umrechnen, dann die passende Formel wählen: Wer bewegt sich gegenüber der Luft?',
      solution: '$v = 252\\,\\text{km/h} : 3{,}6 = 70$ m/s. $f\' = f·\\frac{c + v}{c} = 500\\,\\text{Hz}·\\frac{343 + 70}{343} ≈ 602{,}0\\,\\text{Hz}$' },
    { world: 'w5', mode: 'licht', q: 'Ein Stern entfernt sich mit $v = 0{,}6·c$. Eine Spektrallinie liegt im Labor bei $λ = 450$ nm. Bei welcher Wellenlänge misst man sie im Licht des Sterns?',
      unit: 'nm', answer: D.lightRecede(450, .6), rel: .01,
      checks: [
        { test: x => Math.abs(x - 720) < 7, msg: '720 nm wäre die Schallformel. Für Licht gilt $λ\' = λ·\\sqrt{\\frac{1 + v/c}{1 − v/c}}$.' },
        { test: x => Math.abs(x - 1125) < 11, msg: '1125 nm wäre $\\frac{λ}{1 − β}$ (Schall, Beobachter). Für Licht gilt die Wurzelformel.' },
        { test: x => Math.abs(x - 225) < 3, msg: 'Das wäre Blauverschiebung. Der Stern entfernt sich.' },
        { test: x => Math.abs(x - 1800) < 18, msg: 'Die Wurzel fehlt: $\\sqrt{\\frac{1{,}6}{0{,}4}} = 2$.' }
      ], hint: 'Quelle entfernt sich: $λ\' = λ·\\sqrt{\\frac{1 + v/c}{1 − v/c}}$.',
      solution: '$λ\' = λ·\\sqrt{\\frac{1 + v/c}{1 − v/c}} = 450\\,\\text{nm}·\\sqrt{\\frac{1{,}6}{0{,}4}} = 900\\,\\text{nm}$' },
    { world: 'w5', mode: 'spektrum', q: 'Im Spektrum eines Sterns liegt die Hα-Linie bei 656,52 nm, im Labor bei 656,3 nm. Mit welcher Geschwindigkeit entfernt sich der Stern? Gib $v$ in km/s an ($c = 3·10^5$ km/s).',
      unit: 'km/s', answer: D.C_KMS * .22 / 656.3, rel: .02,
      checks: [
        { test: x => Math.abs(x - .22 * D.C_KMS) < 2000, msg: 'Die Division durch $λ = 656{,}3$ nm fehlt: $z = \\frac{Δλ}{λ}$.' },
        { test: x => Math.abs(x - D.C_KMS * .22 / 656.3 * 1000) < 3000, msg: 'Das ist m/s. Gefragt ist km/s.' }
      ], hint: '$Δλ = λ\' − λ$, dann $v ≈ \\frac{Δλ}{λ}·c$.',
      solution: '$Δλ = 656{,}52\\,\\text{nm} − 656{,}3\\,\\text{nm} = 0{,}22$ nm. $v ≈ \\frac{Δλ}{λ}·c = \\frac{0{,}22}{656{,}3}·3·10^5\\,\\text{km/s} ≈ 101\\,\\text{km/s}$' },
    { world: 'w5', mode: 'trainer', q: 'Ein Radargerät der Polizei sendet Mikrowellen mit $f = 24$ GHz ($c = 3·10^8$ m/s). Ein Auto fährt mit 90 km/h direkt auf das Gerät zu und wirft die Welle zurück. Um wie viel Hz ist die zurückgeworfene Frequenz höher als die ausgesendete?',
      unit: 'Hz', answer: D.radarShiftApprox(24e9, 25), rel: .01,
      checks: [
        { test: x => Math.abs(x - 2000) < 40, msg: 'Das ist nur eine Verschiebung. Beim Radar gibt es zwei: $Δf ≈ 2·\\frac{v}{c}·f$.' },
        { test: x => Math.abs(x - 14400) < 300, msg: 'Erst umrechnen: $90\\,\\text{km/h} : 3{,}6 = 25$ m/s.' },
        { test: x => x > 1e8, msg: 'Viel zu groß: Für Mikrowellen ist $c = 3·10^8$ m/s.' }
      ], hint: 'Erst $v$ in m/s umrechnen, dann $Δf ≈ 2·\\frac{v}{c}·f$.',
      solution: '$v = 90\\,\\text{km/h} : 3{,}6 = 25$ m/s. $Δf ≈ 2·\\frac{v}{c}·f = 2·\\frac{25}{3·10^8}·24·10^9\\,\\text{Hz} = 4000\\,\\text{Hz}$' },
    { world: 'w2', mode: 'eigenzeit', q: 'Ein Raumschiff fliegt mit $v = 0{,}8·c$ ($γ = \\frac{5}{3}$). Für die Crew dauert die Reise 6 Jahre. Wie lange dauert sie im Erdsystem?',
      unit: 'Jahre', answer: 10, rel: .01,
      checks: [
        { test: x => Math.abs(x - 3.6) < .05, msg: 'Durch $γ$ teilen ist die falsche Richtung. Die 6 Jahre sind die Eigenzeit der Crew, auf der Erde vergeht mehr: $Δt = γ·Δt_0$.' },
        { test: x => Math.abs(x - 6) < .05, msg: '6 Jahre ist die Eigenzeit der Crew. Im Erdsystem ist die Zeit länger.' }
      ], hint: 'Die 6 Jahre sind die Eigenzeit $Δt_0$. Dann $Δt = γ·Δt_0$.',
      solution: '$Δt = γ·Δt_0 = \\frac{5}{3}·6\\,\\text{J} = 10\\,\\text{J}$' },
    { world: 'w4', mode: 'zwillinge', q: 'Zweistein fliegt mit $v = 0{,}6·c$ ($γ = 1{,}25$) zu einem Stern in 6 Lichtjahren Entfernung und sofort zurück. Um wie viele Jahre ist er beim Wiedersehen jünger als Einstein?',
      unit: 'Jahre', answer: 4, rel: .01,
      checks: [
        { test: x => Math.abs(x - 16) < .1, msg: '16 Jahre ist Zweisteins Bordzeit. Gefragt ist der Unterschied.' },
        { test: x => Math.abs(x - 20) < .1, msg: '20 Jahre vergehen auf der Erde. Gefragt ist der Unterschied.' },
        { test: x => Math.abs(x - 5) < .05, msg: 'Das wäre $20·(γ − 1)$. Richtig ist $t_{Erde}·(1 − \\frac{1}{γ})$.' }
      ], hint: 'Erdzeit für Hin- und Rückflug, Bordzeit $τ = \\frac{t_{Erde}}{γ}$, dann die Differenz.',
      solution: '$t_{Erde} = \\frac{2·6\\,\\text{Lj}}{0{,}6\\,c} = 20$ J, $τ = \\frac{t_{Erde}}{γ} = \\frac{20\\,\\text{J}}{1{,}25} = 16$ J. Unterschied: $20\\,\\text{J} − 16\\,\\text{J} = 4\\,\\text{J}$' }
  ];

  const DERIVATION = [
    { t: 'Die Sirene sendet mit $f$, also alle $T = \\frac{1}{f}$ einen Wellenberg. In ruhender Luft läuft er mit $c$.', need: '' },
    { t: 'In der Zeit $T$ läuft ein Wellenberg $c·T$ weit, die Sirene fährt ihm $v·T$ hinterher.', need: 'Erst die Ausgangslage: was in einer Periode passiert.' },
    { t: 'Vor der Sirene ist der Abstand $λ\' = c·T − v·T = (c − v)·T$.', need: 'Der Abstand folgt aus den beiden Strecken in der Zeit $T$.' },
    { t: '$λ\' = \\frac{c − v}{f}$ **| T = 1/f einsetzen**', need: 'Einsetzen geht erst, wenn $λ\' = (c − v)·T$ dasteht.' },
    { t: 'Das ruhende Ohr zählt $f\' = \\frac{c}{λ\'}$ Wellenberge pro Sekunde.', need: 'Das hilft erst, wenn klar ist, wie groß $λ\'$ ist.' },
    { t: '$f\' = \\frac{c}{(c − v)/f} = f·\\frac{c}{c − v}$ **| Doppelbruch auflösen**', need: 'Das Ergebnis kommt am Schluss.' }
  ];
  const DERIV_Q = 'Leite die Formel für eine Schallquelle her, die sich mit $v$ auf ein ruhendes Ohr zubewegt (Luft ruht, Schallgeschwindigkeit $c$, Frequenz der Quelle $f$): Bring die sechs Schritte in die richtige Reihenfolge.';
  const DERIV_TASK = 'Herleitung ordnen: Eine Schallquelle (Frequenz f) bewegt sich mit der Geschwindigkeit v auf ein ruhendes Ohr zu, die Luft ruht (Schallgeschwindigkeit c). Gesucht ist die Formel für die Frequenz f′, die das Ohr misst. Die sechs Schritte der Herleitung sollen in die richtige Reihenfolge gebracht werden.';
  const derivPts = m => (m === 0 ? 6 : m === 1 ? 4 : m === 2 ? 2 : 1);

  const EXPLAIN = [
    { world: 'w5', mode: 'comic', id: 'e1', q: 'Erkläre, warum die Sirene einer Rettung beim Vorbeifahren plötzlich tiefer klingt. Geh auch darauf ein, was sich beim Näherkommen ändert und was nicht.',
      keys: ['Die Sirene sendet Wellenberge mit fester Frequenz $f$; Schall läuft mit $c ≈ 343$ m/s relativ zur Luft.', 'Fährt sie auf dich zu, startet jeder Wellenberg näher: vorne $λ\' = \\frac{c − v}{f}$, also $f\' = f·\\frac{c}{c − v}$, höher.', 'Bei konstantem $v$ bleibt der Ton gleichbleibend höher; lauter wird es, weil der Abstand kleiner wird (lauter ist nicht höher).', 'Nach dem Vorbeifahren entfernt sie sich: hinten $λ\' = \\frac{c + v}{f}$, $f\' = f·\\frac{c}{c + v}$, tiefer. Darum der Sprung.'] },
    { world: 'w5', mode: 'licht', id: 'e2', q: 'Erkläre, warum es beim Schall darauf ankommt, ob sich die Quelle oder der Beobachter bewegt, beim Licht aber nur die Relativgeschwindigkeit zählt.',
      keys: ['Schall braucht ein Medium (Luft) und breitet sich relativ zur Luft mit $c$ aus.', 'Bewegt sich die Quelle, ändert sich $λ$ in der Luft; bewegt sich der Beobachter, bleibt $λ$ gleich und die Wellenberge kommen mit $c ± v$ an: verschiedene Formeln.', 'Licht hat kein Medium (kein Äther, Michelson-Morley): Messbar ist nur die Relativgeschwindigkeit.', 'Klassische Quell- oder Beobachterformel plus Zeitdilatation geben beide $f\' = f·\\sqrt{\\frac{1 − β}{1 + β}}$: Die Formel ist symmetrisch.'] },
    { world: 'w5', mode: 'spektrum', id: 'e3', q: 'Erkläre, wie man aus dem Spektrum eines Sterns herausfindet, ob er sich nähert oder entfernt, und wie schnell er ist.',
      keys: ['Atome erzeugen Linien bei festen Wellenlängen, z. B. Hα bei 656,3 nm im Labor.', 'Sind die Linien zu größeren Wellenlängen verschoben (rot), entfernt sich der Stern; zu kleineren (blau), kommt er näher.', '$z = \\frac{Δλ}{λ} ≈ \\frac{v}{c}$ für $v ≪ c$, also $v ≈ z·c$ (Geschwindigkeit in Blickrichtung).', 'Alle Linien werden um denselben Faktor $1 + z$ gestreckt; für große $v$ braucht man die exakte Formel.'] }
  ];

  const GRADES = [[87.5, 'Sehr gut (1)'], [75, 'Gut (2)'], [62.5, 'Befriedigend (3)'], [50, 'Genügend (4)'], [0, 'Nicht genügend (5)']];
  const TOTAL = MC.length * 1 + CALC.length * 2 + 6 + EXPLAIN.length * 3; // 37
  const REPEAT = MC.filter(m => m.world !== 'w5').length + CALC.filter(c => c.world !== 'w5').length * 2; // 7
  W5Data.boss = { MC, CALC, DERIVATION, EXPLAIN, GRADES, TOTAL, REPEAT };

  /* Wiederholung (Welt 10): Teil A, B und D mit world 'w5' (sie tragen schon world/mode, mode = Quellmodus).
     Die Wiederholungsaufgaben aus Welt 1 bis 4 melden ihre eigenen Welten. Teil C bleibt hier: Dieselbe Herleitung
     steht im Herleitungs-Puzzle, und Teil C der Generalprobe nimmt Herleitungen aus Welt 1 und 2. */
  const own = x => x.world === 'w5';
  if (typeof registerReview === 'function') registerReview('w5', { mcq: MC.filter(own), num: CALC.filter(own), explain: EXPLAIN.filter(own) });

  /** Wiederholungs-Ziel für „Zum Wiederholen“ (fehlt eine Welt, fällt der Knopf weg) */
  function target(world, mode) {
    const w = WORLDS[world];
    if (!w || !isWorldPlayable(world)) return null;
    const m = w.modes.find(x => x.id === mode && x.render);
    return m ? { go: `${world}-${mode}`, label: `Welt ${w.num}: ${m.title}` } : { go: world, label: `Welt ${w.num}` };
  }

  registerMode('w5', 'boss', (root, ctx) => {
    const KEY = 'w5/boss';
    const pts = {};
    const sv = Store.data.parts[KEY] || {};
    const saved = sv.pts || {};
    const ek = Object.assign({}, sv.ek || {});
    // Fehlversuche je Aufgabe, sofort gespeichert: Nach dem Neuladen gibt es dafür nicht wieder volle Punkte
    const miss = Object.assign({}, sv.miss || {});
    const missOf = key => miss[key] || 0;
    const addMiss = key => d => { miss[key] = missOf(key) + d; persist(); };
    let ready = false, submitted = false;
    ctx.setHelp({ task: 'Übungsaufgaben zum Dopplereffekt (Schall mit bewegter Quelle oder bewegtem Beobachter, Licht, Rot- und Blauverschiebung, Radar), dazu Wiederholung von Michelson-Morley, Relativität der Gleichzeitigkeit, Zeitdilatation und Zwillingsparadoxon.', values: {} });
    const TASKS = [];
    const st = qSteps({ label: 'Aufgabe', total: MC.length + CALC.length + 1 + EXPLAIN.length, onShow: () => { if (ready) persist(); update(); } });
    const paper = h('div', { class: 'test-paper sheet' });
    paper.append(
      h('div', { class: 'test-head' },
        h('div', { class: 'pixel red' }, 'Schularbeit · Physik'),
        h('h2', {}, 'Dopplereffekt: Schall, Licht, Rotverschiebung'),
        h('div', { class: 'test-meta' }, h('span', {}, 'Name: ', h('span', { class: 'hand-line' }, 'ich')), h('span', {}, 'Punkte: ', h('b', { class: 'pts-total' }, '0'), ' / ' + TOTAL))),
      h('p', { class: 'muted', html: rich('Eine Aufgabe pro Seite, blättern mit „Zurück“ und „Weiter“. Falsche Antworten werden erklärt, du darfst nochmal: Beim 1. Versuch gibt es volle Punkte, danach weniger. Das **Formelheft** ist erlaubt. Am Ende abgeben.') }),
      st.el);
    const submit = h('button', { class: 'btn primary block', type: 'button', disabled: true }, 'Schularbeit abgeben');
    const status = h('p', { class: 'muted center' });
    const toOpen = h('button', { class: 'btn small', type: 'button', hidden: true }, 'Zur nächsten offenen Aufgabe');
    const result = h('div');

    function persist() {
      if (submitted) return; // nach der Abgabe ist der Zwischenstand leer (Wiederholung startet frisch)
      Store.data.parts[KEY] = { pts: Object.assign({}, pts), ek: Object.assign({}, ek), miss: Object.assign({}, miss), at: Math.max(0, st.index) };
      Store.save();
    }
    function update() {
      const got = Object.values(pts).reduce((a, b) => a + (b || 0), 0);
      $('.pts-total', paper).textContent = fmt(got, 2);
      const open = TASKS.filter(t => pts[t.key] === undefined);
      submit.disabled = open.length > 0 || submitted;
      status.textContent = open.length
        ? `Noch ${open.length} Aufgabe${open.length === 1 ? '' : 'n'} offen${open.length <= 6 ? ': ' + open.map(t => t.n).join(', ') : ''}.`
        : 'Alles bearbeitet. Du kannst abgeben.';
      toOpen.hidden = !open.length || (open.length === 1 && open[0].n - 1 === st.index);
    }
    toOpen.addEventListener('click', () => {
      for (let k = 1; k <= TASKS.length; k++) { const j = (st.index + k) % TASKS.length; if (pts[TASKS[j].key] === undefined) { Sound.play('click'); st.show(j); return; } }
    });
    function task(key, points, partLabel, card, mode, world) {
      const badge = h('span', { class: 'pbox' }, `__ / ${fmt(points)} P`);
      const wrap = h('section', { class: 'task' }, h('div', { class: 'task-h' }, h('span', { class: 'tlabel' }, partLabel), badge), card);
      TASKS.push({ key, points, n: TASKS.length + 1, mode, world, wrap });
      wrap.setPts = (p, fresh = true) => {
        pts[key] = p;
        badge.textContent = `${fmt(p, 2)} / ${fmt(points)} P`;
        badge.classList.remove('full', 'part', 'zero');
        badge.classList.add(p >= points ? 'full' : p > 0 ? 'part' : 'zero');
        if (fresh) { persist(); st.refresh(); }
        update();
      };
      st.add(wrap);
      if (saved[key] !== undefined) wrap.setPts(saved[key], false);
      return wrap;
    }
    const was = key => saved[key] !== undefined;
    const tag = w => (w === 'w5' ? '' : ` · Wiederholung Welt ${w.slice(1)}`);

    MC.forEach((m, i) => {
      let t;
      const key = 'mc' + i;
      const card = mcq({ q: m.q, opts: m.opts, hint: m.hint, done: was(key), onDone: () => t.setPts(missOf(key) === 0 ? 1 : missOf(key) === 1 ? .5 : 0) });
      askCtx(card, { lab: false }, false);
      if (!was(key)) liveMiss(card, addMiss(key));
      t = task(key, 1, 'Teil A · Multiple Choice' + tag(m.world), card, m.mode, m.world);
    });
    CALC.forEach((c, i) => {
      let t;
      const key = 'r' + i;
      const card = numq(Object.assign({}, c, { countReveal: false, done: was(key) ? (saved[key] === 0 ? 'shown' : true) : false,
        onDone: (first, mis, revealed) => t.setPts(revealed ? 0 : missOf(key) === 0 ? 2 : missOf(key) === 1 ? 1 : .5) }));
      askCtx(card, { lab: false }, false);
      if (!was(key)) liveMiss(card, addMiss(key));
      t = task(key, 2, 'Teil B · Rechnen' + tag(c.world), card, c.mode, c.world);
    });
    {
      let t;
      const card = orderq({
        q: DERIV_Q, steps: DERIVATION, task: DERIV_TASK, free: [[3, 4]], done: was('d0'),
        okTitle: 'Herleitung vollständig!', okText: () => `Richtig geordnet: $f\' = f·\\frac{c}{c − v}$. ${derivPts(missOf('d0'))} von 6 Punkten.`,
        onMiss: () => addMiss('d0')(1),
        onSolved: () => t.setPts(derivPts(missOf('d0')))
      });
      askCtx(card, { lab: false }, false);
      t = task('d0', 6, 'Teil C · Herleitung', card, 'herleitung', 'w5');
    }
    EXPLAIN.forEach((e, i) => {
      let t;
      const key = 'e' + i;
      const card = explainq({ q: e.q, keys: e.keys, id: 'w5-boss-' + e.id, score: (k, n) => Math.round(k / n * 3 * 10) / 10,
        done: was(key) ? { checked: ek[key] } : null,
        onRated: (p, sel) => { ek[key] = sel; t.setPts(p); } });
      askCtx(card, { lab: false }, false);
      t = task(key, 3, 'Teil D · Erklären', card, e.mode, e.world);
    });
    if (Number.isInteger(sv.at)) st.show(clamp(sv.at, 0, TASKS.length - 1), false);
    else { const firstOpen = TASKS.findIndex(t => pts[t.key] === undefined); st.show(firstOpen >= 0 ? firstOpen : 0, false); }
    ready = true;

    submit.addEventListener('click', () => {
      if (submitted) return;
      const got = Object.values(pts).reduce((a, b) => a + b, 0);
      const pct = bossPct(got, TOTAL);
      const grade = GRADES.find(g => pct >= g[0])[1];
      const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : 1;
      const weak = new Map();
      TASKS.forEach(T => { if (pts[T.key] < T.points) { const tg = target(T.world, T.mode); if (tg) weak.set(tg.go, tg.label); } });
      result.innerHTML = '';
      result.append(h('div', { class: 'sheet stack grade-card', style: { position: 'relative' } },
        h('h2', {}, 'Ergebnis'),
        h('div', { class: 'big-num' }, `${fmt(got, 2)} / ${TOTAL} Punkte · ${bossPctText(pct)} %`),
        h('div', { class: 'grade pixel' }, grade),
        h('p', { class: 'muted' }, 'Notenschlüssel nur als Beispiel (87,5 / 75 / 62,5 / 50 %). Deine Lehrkraft legt ihren eigenen fest.'),
        weak.size ? h('div', { class: 'stack-s' }, h('span', { class: 'pixel' }, 'Zum Wiederholen:'),
          h('div', { class: 'row' }, ...[...weak].map(([go, label]) => h('button', { class: 'btn small', type: 'button', onclick: () => Router.go(go) }, label)))) : h('p', {}, 'Keine Schwachstellen. Stark!')));
      const stp = h('div', { class: 'stamp stay' + (pct >= 50 ? '' : ' no') }, h('span', { class: 'stamp-ink' }, pct >= 50 ? grade.split(' (')[0].toUpperCase() : 'NOCHMAL!'));
      $('.grade-card', result).append(stp);
      submitted = true;
      submit.disabled = true;
      toOpen.hidden = true;
      Progress.clearPart('w5', 'boss');
      ctx.finish(stars, `Schularbeit abgegeben: ${fmt(got, 2)} von ${TOTAL} Punkten (${grade}). Der Spickzettel ist jetzt freigeschaltet.`);
      result.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
    });

    root.append(paper, status, h('div', { class: 'row', style: { justifyContent: 'center' } }, toOpen), submit, result);
    update();
  });
})();
