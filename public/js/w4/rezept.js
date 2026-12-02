'use strict';
/* =====================================================================
   Welt 4 · Modus 2: Rezept-Trainer
   Verknüpfungsaufgaben mit Zufallszahlen. Jede Aufgabe läuft durch die
   6 Schritte des Rezepts; jeder Schritt (und jede Teilfrage) wird
   einzeln geprüft. Der Zwischenstand bleibt erhalten.
   ===================================================================== */
(() => {
  const C = KKLink.C;
  const STEPS = [
    'Systeme benennen: Wer ruht wo?',
    'Eigenzeit & Eigenlänge finden',
    '$γ$ berechnen',
    'In **einem** System durchrechnen',
    'Gegenprobe im anderen System',
    'Widerspruch? ⇒ Gleichzeitigkeit suchen'
  ];

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
  const f2 = x => fmt(x, 2);
  const tolOf = (x, rel = .02, min = .02) => Math.max(min, Math.abs(x) * rel);
  const gammaItem = (b, g) => ({
    type: 'num', q: `Berechne $γ$ für $v = ${f2(b)}\\,c$.`, unit: '', answer: g, tol: .01,
    checks: [
      { test: v => Math.abs(v - b) < .01, msg: 'Das ist $v/c$, nicht $γ$.' },
      { test: v => Math.abs(v - 1 / g) < .01, msg: 'Das ist $\\sqrt{1 − v^2/c^2} = 1/γ$. Nimm den Kehrwert.' },
      { test: v => Math.abs(v - g * g) < .02, msg: 'Das ist $γ^2$ – die Wurzel fehlt.' }
    ],
    hint: '$γ = \\frac{1}{\\sqrt{1 − v^2/c^2}}$.',
    solution: `$1 − ${f2(b)}^2 = ${fmt(1 - b * b, 4)}$, $\\sqrt{${fmt(1 - b * b, 4)}} = ${fmt(1 / g, 4)}$, $γ = ${fmt(g, 4)}$.`,
    sum: `$γ ≈ ${fmt(g, 3)}$`
  });

  /* ---------------- Aufgaben-Vorlagen ---------------- */
  const TEMPLATES = {
    /* A: Sternreise */
    trip: rng => {
      const L = pick(rng, [4, 6, 8, 10, 12, 15]);
      const b = pick(rng, [.6, .8]);
      const T = KKLink.trip({ L0: L, beta: b });
      const g = T.gamma;
      return {
        title: 'Sternreise',
        text: `Ein Raumschiff fliegt mit $v = ${f2(b)}\\,c$ von der Erde zu einem Stern, der im Erdsystem $L = ${L}$ Lj entfernt ist. **Gesucht:** die Reisezeit für die Besatzung. (Rechne in Lichtjahren und Jahren: $c = 1$ Lj/Jahr.)`,
        values: { L: L + ' Lj', 'v/c': f2(b), γ: fmt(g, 3) },
        steps: [
          [{ type: 'mc', q: 'Welche Systeme gibt es, und wer ruht wo?',
            opts: [
              { t: 'Erdsystem: Erde und Stern ruhen, das Schiff fliegt. Schiffssystem: das Schiff ruht, Erde und Stern fliegen vorbei.', ok: true, why: 'Genau. Zwei Inertialsysteme, die sich mit $v$ relativ zueinander bewegen.' },
              { t: 'Erdsystem: das Schiff ruht. Schiffssystem: Erde und Stern ruhen.', why: 'Vertauscht. Im Erdsystem ruht, was auf der Erde steht – Erde und Stern.' },
              { t: 'Es gibt nur ein System; die Erde ruht absolut.', why: 'Es gibt kein absolut ruhendes System (Postulat 1). Für die Gegenprobe brauchst du gerade das zweite System.' }
            ], hint: 'Im Erdsystem ruht die Erde. Ruht der Stern dort auch?', sum: 'Erdsystem (Erde, Stern ruhen) · Schiffssystem (Schiff ruht)' }],
          [{ type: 'mc', q: 'Welche Uhr misst die **Eigenzeit** der Reise, welche Strecke ist die **Eigenlänge**?',
            opts: [
              { t: 'Eigenzeit: die Borduhr (bei Start und Ankunft dabei). Eigenlänge: $L$ im Erdsystem.', ok: true, why: 'Die Borduhr ist bei beiden Ereignissen am selben Ort. Die Strecke Erde–Stern ruht im Erdsystem, dort ist sie Eigenlänge.' },
              { t: 'Eigenzeit: die Erduhr. Eigenlänge: $L$ im Erdsystem.', why: 'Die Erduhr ist bei der Ankunft am Stern nicht dabei. Im Erdsystem braucht man zwei Uhren (Erde, Stern) – das ist keine Eigenzeit.' },
              { t: 'Eigenzeit: die Borduhr. Eigenlänge: die Strecke im Schiffssystem.', why: 'Im Schiffssystem bewegt sich die Strecke Erde–Stern – dort ist sie kontrahiert, also gerade **nicht** die Eigenlänge.' }
            ], hint: 'Eigenzeit: eine Uhr, beide Ereignisse am selben Ort. Eigenlänge: im Ruhesystem des Objekts.', sum: 'Eigenzeit: Borduhr · Eigenlänge: $L$ (Erdsystem)' }],
          [gammaItem(b, g)],
          [{ type: 'num', q: '**Erdsystem:** Wie lange dauert der Flug, $t_{Erde} = \\frac{L}{v}$?', unit: 'Jahre', answer: T.tEarth, tol: tolOf(T.tEarth),
            checks: [{ test: v => Math.abs(v - L * b) < .05, msg: 'Du hast $L·v$ gerechnet. Zeit ist Weg durch Geschwindigkeit: $L/v$.' }, { test: v => Math.abs(v - L) < .05, msg: 'Das ist die Strecke in Lj. Bei $v < c$ dauert es länger als $L$ Jahre.' }],
            hint: `$t_{Erde} = \\frac{${L}}{${f2(b)}}$.`, solution: `$t_{Erde} = \\frac{${L}\\,\\text{Lj}}{${f2(b)}\\,c} = ${f2(T.tEarth)}$ J.`, sum: `$t_{Erde} = ${f2(T.tEarth)}$ J` },
           { type: 'num', q: 'Wie lange dauert der Flug für die **Besatzung**, $τ = \\frac{t_{Erde}}{γ}$?', unit: 'Jahre', answer: T.tau, tol: tolOf(T.tau),
            checks: [{ test: v => Math.abs(v - T.tEarth * g) < tolOf(T.tEarth * g), msg: 'Mal $γ$ ist die falsche Richtung. Die Borduhr ist die bewegte Uhr – sie zeigt **weniger**.' }, { test: v => Math.abs(v - T.tEarth) < tolOf(T.tEarth), msg: 'Das ist die Erdzeit. Die Eigenzeit ist kürzer.' }],
            hint: 'Eigenzeit ist die kleinste Zeit: durch $γ$ teilen.', solution: `$τ = \\frac{${f2(T.tEarth)}}{${fmt(g, 3)}} = ${f2(T.tau)}$ J.`, sum: `$τ = ${f2(T.tau)}$ J` }],
          [{ type: 'num', q: '**Gegenprobe im Schiffssystem:** Wie lang ist die Strecke für die Besatzung, $s_{Schiff} = \\frac{L}{γ}$?', unit: 'Lj', answer: T.sShip, tol: tolOf(T.sShip),
            checks: [{ test: v => Math.abs(v - L) < .05, msg: 'Die Strecke ist für die Besatzung **nicht** $L$: Erde und Stern bewegen sich, die Strecke ist kontrahiert.' }, { test: v => Math.abs(v - L * g) < tolOf(L * g), msg: 'Bewegte Längen sind kürzer: durch $γ$, nicht mal $γ$.' }],
            hint: 'Längenkontraktion: $s = L/γ$.', solution: `$s_{Schiff} = \\frac{${L}}{${fmt(g, 3)}} = ${f2(T.sShip)}$ Lj.`, sum: `$s_{Schiff} = ${f2(T.sShip)}$ Lj` },
           { type: 'num', q: 'Wie lange braucht das Schiff in **seinem** System für diese Strecke, $\\frac{s_{Schiff}}{v}$?', unit: 'Jahre', answer: T.tauShip, tol: tolOf(T.tauShip),
            checks: [{ test: v => Math.abs(v - T.tEarth) < tolOf(T.tEarth), msg: 'Mit der kontrahierten Strecke rechnen: $s_{Schiff}/v$, nicht $L/v$.' }],
            hint: `$\\frac{${f2(T.sShip)}}{${f2(b)}}$.`, solution: `$\\frac{${f2(T.sShip)}}{${f2(b)}} = ${f2(T.tauShip)}$ J – dasselbe wie in Schritt 4 ✓.`, sum: `Gegenprobe: $${f2(T.tauShip)}$ J ✓` }],
          [{ type: 'num', q: `Scheinbarer Widerspruch: Für die Besatzung gehen die Erduhren langsam. Was zeigt die Erduhr „jetzt“ laut Besatzung bei der Ankunft, $\\frac{τ}{γ}$?`, unit: 'Jahre', answer: T.earthNowShip, tol: tolOf(T.earthNowShip),
            checks: [{ test: v => Math.abs(v - T.tEarth) < tolOf(T.tEarth), msg: 'Das zeigt die Erduhr im **Erdsystem**. Für die Besatzung läuft sie langsam: $τ/γ$.' }],
            hint: 'Bewegte Uhr: durch $γ$.', solution: `$\\frac{${f2(T.tau)}}{${fmt(g, 3)}} = ${f2(T.earthNowShip)}$ J.`, sum: `Erduhr „jetzt“ (Schiff): $${f2(T.earthNowShip)}$ J` },
           { type: 'num', q: `Die Sternuhr zeigt bei der Ankunft aber $${f2(T.tEarth)}$ J. Um wie viel geht die „hintere“ Sternuhr vom Schiff aus vor, $\\frac{v·L}{c^2}$? (in Jahren, $c = 1$)`, unit: 'Jahre', answer: T.lead, tol: tolOf(T.lead),
            checks: [{ test: v => Math.abs(v - 2 * T.lead) < tolOf(2 * T.lead), msg: 'Ohne Umkehr nur **einmal** $v·L/c^2$. Der doppelte Sprung gehört zum Zwillingsparadoxon.' }, { test: v => Math.abs(v - T.lead / g) < tolOf(T.lead / g), msg: 'Kein $γ$ hier: Der Vorlauf ist einfach $v·L_0/c^2$ mit der Eigenlänge $L_0$.' }],
            hint: `Mit $c = 1$: $v·L = ${f2(b)}·${L}$.`, solution: `$${f2(b)}·${L} = ${f2(T.lead)}$ J. Und $${f2(T.earthNowShip)} + ${f2(T.lead)} = ${f2(T.starClock)}$ ✓.`, sum: `$${f2(T.earthNowShip)} + ${f2(T.lead)} = ${f2(T.tEarth)}$ ✓` }]
        ]
      };
    },

    /* B: Raumschiff passiert eine Station */
    station: rng => {
      const L0 = pick(rng, [120, 150, 180, 240, 300]);
      const b = pick(rng, [.6, .8]);
      const S = KKLink.station({ L0, beta: b });
      const g = S.gamma, ns = x => x * 1e9;
      return {
        title: 'Raumschiff passiert eine Station',
        text: `Ein Raumschiff mit der Eigenlänge $L_0 = ${L0}$ m fliegt mit $v = ${f2(b)}\\,c$ an einer Raumstation vorbei. Ein Techniker auf der Station misst mit **einer** Uhr die Zeit von „Bug passiert mich“ bis „Heck passiert mich“. **Gesucht:** diese Zeit. (Standardbeispiel)`,
        values: { L0: L0 + ' m', 'v/c': f2(b), γ: fmt(g, 3) },
        steps: [
          [{ type: 'mc', q: 'Welche Systeme gibt es, und wer ruht wo?',
            opts: [
              { t: 'Stationssystem: die Station ruht, das Schiff fliegt. Schiffssystem: das Schiff ruht, die Station fliegt vorbei.', ok: true, why: 'Richtig, zwei Inertialsysteme.' },
              { t: 'Nur das Stationssystem – das Schiff bewegt sich ja.', why: 'Für die Besatzung ruht das Schiff. Beide Systeme sind gleichberechtigt – und du brauchst beide für die Gegenprobe.' },
              { t: 'Stationssystem: das Schiff ruht. Schiffssystem: die Station ruht.', why: 'Vertauscht.' }
            ], hint: 'Jedes System ist nach dem benannt, was darin ruht.', sum: 'Stationssystem · Schiffssystem' }],
          [{ type: 'mc', q: 'Wer misst hier die **Eigenzeit**, was ist die **Eigenlänge**?',
            opts: [
              { t: 'Eigenzeit: die eine Stationsuhr (Bug und Heck passieren am selben Ort). Eigenlänge: $L_0$ im Schiffssystem.', ok: true, why: 'Genau. Beide Ereignisse passieren direkt beim Techniker – eine Uhr, ein Ort. Das Schiff ruht im Schiffssystem, dort hat es seine Eigenlänge.' },
              { t: 'Eigenzeit: die Uhren an Bug und Heck. Eigenlänge: $L_0$ im Schiffssystem.', why: 'Das sind **zwei** Uhren an verschiedenen Orten. Ihre Zeitdifferenz ist keine Eigenzeit.' },
              { t: 'Eigenzeit: die Stationsuhr. Eigenlänge: die Länge im Stationssystem.', why: 'Im Stationssystem bewegt sich das Schiff – dort ist es kontrahiert, also gerade **nicht** die Eigenlänge.' }
            ], hint: 'Eigenzeit: eine Uhr, beide Ereignisse am selben Ort.', sum: 'Eigenzeit: Stationsuhr · Eigenlänge: $L_0$ (Schiffssystem)' }],
          [gammaItem(b, g)],
          [{ type: 'num', q: '**Stationssystem:** Wie lang ist das Schiff für die Station, $L = \\frac{L_0}{γ}$?', unit: 'm', answer: S.lenStation, tol: tolOf(S.lenStation, .01, .5),
            checks: [{ test: v => Math.abs(v - L0) < .5, msg: 'Das ist die Eigenlänge. Für die Station ist das Schiff bewegt und kürzer.' }, { test: v => Math.abs(v - L0 * g) < 1, msg: 'Durch $γ$, nicht mal $γ$.' }],
            hint: 'Längenkontraktion.', solution: `$L = \\frac{${L0}}{${fmt(g, 3)}} = ${fmt(S.lenStation, 1)}$ m.`, sum: `$L = ${fmt(S.lenStation, 1)}$ m` },
           { type: 'num', q: 'Wie lange zeigt die Stationsuhr zwischen Bug und Heck, $Δt_0 = \\frac{L}{v}$? (in ns, $c = 3·10^8$ m/s)', unit: 'ns', answer: ns(S.tStation), tol: tolOf(ns(S.tStation), .02, 2),
            checks: [{ test: v => Math.abs(v - ns(S.tShip)) < tolOf(ns(S.tShip), .02, 2), msg: 'Das wäre $L_0/v$ – mit der Eigenlänge. Im Stationssystem ist das Schiff kürzer.' }, { test: v => Math.abs(v - S.tStation * 1e6) < 1, msg: 'Einheit: Sekunden mal $10^9$ ergibt Nanosekunden.' }],
            hint: `$v = ${f2(b)}·3·10^8$ m/s.`, solution: `$Δt_0 = \\frac{${fmt(S.lenStation, 1)}\\,\\text{m}}{${fmt(b * 3, 2)}·10^8\\,\\text{m/s}} ≈ ${fmt(ns(S.tStation), 0)}$ ns.`, sum: `$Δt_0 ≈ ${fmt(ns(S.tStation), 0)}$ ns` }],
          [{ type: 'num', q: '**Gegenprobe im Schiffssystem:** Die Station gleitet mit $v$ am ganzen Schiff ($L_0$) entlang. Wie lange dauert das laut Schiffsuhren, $Δt = \\frac{L_0}{v}$?', unit: 'ns', answer: ns(S.tShip), tol: tolOf(ns(S.tShip), .02, 2),
            checks: [{ test: v => Math.abs(v - ns(S.tStation)) < tolOf(ns(S.tStation), .02, 2), msg: 'Das ist die Stationszeit. Im Schiffssystem hat das Schiff seine volle Länge $L_0$.' }],
            hint: 'Im Schiffssystem ist das Schiff $L_0$ lang.', solution: `$Δt = \\frac{${L0}}{${fmt(b * 3, 2)}·10^8} ≈ ${fmt(ns(S.tShip), 0)}$ ns (gemessen mit **zwei** Schiffsuhren, Bug und Heck).`, sum: `$Δt ≈ ${fmt(ns(S.tShip), 0)}$ ns (2 Uhren)` },
           { type: 'num', q: 'Die Stationsuhr ist im Schiffssystem eine bewegte Uhr. Wie viel zeigt sie laut Schiffssystem in dieser Zeit, $\\frac{Δt}{γ}$?', unit: 'ns', answer: ns(S.check), tol: tolOf(ns(S.check), .02, 2),
            checks: [{ test: v => Math.abs(v - ns(S.tShip) * g) < tolOf(ns(S.tShip) * g, .02, 2), msg: 'Bewegte Uhren gehen langsamer – durch $γ$ teilen.' }],
            hint: 'Zeitdilatation der bewegten Stationsuhr.', solution: `$\\frac{${fmt(ns(S.tShip), 0)}}{${fmt(g, 3)}} ≈ ${fmt(ns(S.check), 0)}$ ns – dasselbe wie in Schritt 4 ✓.`, sum: `Gegenprobe: $${fmt(ns(S.check), 0)}$ ns ✓` }],
          [{ type: 'mc', q: 'Die Station sagt „das Schiff ist kurz“, das Schiff sagt „die Stationsuhr geht langsam“. Ist das ein Widerspruch?',
            opts: [
              { t: 'Nein: Das messbare Ergebnis – was die Stationsuhr anzeigt – ist in beiden Systemen gleich. Nur die Erklärung unterscheidet sich.', ok: true, why: 'Genau das ist Schritt 5 des Rezepts. Station: Längenkontraktion. Schiff: Zeitdilatation. Gleiche Anzeige. (Die beiden Schiffsuhren sind nur im Schiffssystem synchron – darum sind ihre $Δt$ und die Stationszeit verschieden.)' },
              { t: 'Ja: Einer der beiden misst falsch.', why: 'Beide messen richtig. Entscheidend ist, dass das messbare Ergebnis übereinstimmt – und das tut es.' },
              { t: 'Ja, darum gilt hier nur das Stationssystem.', why: 'Kein System ist ausgezeichnet. Die Gegenprobe zeigt ja, dass beide dasselbe liefern.' }
            ], hint: 'Rezept, Schritt 5: Messbare Ergebnisse müssen übereinstimmen.', sum: 'Kein Widerspruch – gleiche Anzeige der Stationsuhr' }]
        ]
      };
    },

    /* C: Zwillinge */
    twins: rng => {
      const L = pick(rng, [3, 4, 5, 6, 8, 10, 12]);
      const b = pick(rng, [.6, .8]);
      const W = KKLink.twins({ L0: L, beta: b });
      const g = W.gamma;
      const seenBoth = 2 * W.legEarthSeen;
      return {
        title: 'Zwillinge',
        text: `Zweistein fliegt mit $v = ${f2(b)}\\,c$ zu einem Stern in $L = ${L}$ Lj Entfernung (Erdsystem) und sofort zurück. Einstein bleibt auf der Erde. **Gesucht:** Um wie viel ist Zweistein beim Wiedersehen jünger?`,
        values: { L: L + ' Lj', 'v/c': f2(b), γ: fmt(g, 3) },
        steps: [
          [{ type: 'mc', q: 'Welche Systeme gibt es, und wer ruht wo?',
            opts: [
              { t: 'Erdsystem: Einstein ruht, die ganze Zeit ein Inertialsystem. Zweistein ruht erst im Hinflug-System, nach der Umkehr im Rückflug-System.', ok: true, why: 'Genau das ist die Asymmetrie: Zweistein **wechselt** das Inertialsystem, Einstein nicht.' },
              { t: 'Erdsystem und Zweisteins System – beide gleichwertig, die Lage ist symmetrisch.', why: 'Zweisteins System ist nicht **ein** Inertialsystem: Bei der Umkehr wechselt er es. Darum ist die Lage nicht symmetrisch.' },
              { t: 'Nur das Erdsystem, weil Zweistein beschleunigt.', why: 'Die Hin- und die Rückflugphase sind jeweils Inertialsysteme. Man darf sie benutzen – nur nicht so tun, als wäre es ein einziges.' }
            ], hint: 'Wer spürt die Umkehr?', sum: 'Erdsystem (1 IS) · Hinflug-IS + Rückflug-IS (Zweistein wechselt)' }],
          [{ type: 'mc', q: 'Nimm den Hinflug: Abschied und Umkehr. Welche Uhr ist bei **beiden** Ereignissen dabei und misst die **Eigenzeit**?',
            opts: [
              { t: 'Zweisteins Borduhr.', ok: true, why: 'Sie ist beim Abschied und bei der Umkehr dabei. Im Erdsystem ist sie die bewegte Uhr: $τ = t/γ$. Eigenlänge der Strecke: $L$ im Erdsystem.' },
              { t: 'Einsteins Erduhr.', why: 'Einstein ist bei der Umkehr am Stern nicht dabei. Für diesen Abschnitt braucht das Erdsystem zwei Uhren (Erde und Stern). Das ist der Fehler „Eigenzeit beim falschen Zwilling“.' },
              { t: 'Beide gleich – sie fliegen ja relativ zueinander.', why: 'Nur eine Uhr ist bei Abschied **und** Umkehr: die Borduhr.' }
            ], hint: 'Eigenzeit: eine Uhr, beide Ereignisse am selben Ort.', sum: 'Eigenzeit je Strecke: Zweisteins Borduhr · Eigenlänge: $L$' }],
          [gammaItem(b, g)],
          [{ type: 'num', q: '**Erdsystem:** Wie lange ist Zweistein insgesamt unterwegs, $t_{Erde} = \\frac{2L}{v}$?', unit: 'Jahre', answer: W.tEarth, tol: tolOf(W.tEarth),
            checks: [{ test: v => Math.abs(v - W.halfEarth) < tolOf(W.halfEarth), msg: 'Das ist nur der Hinflug.' }, { test: v => Math.abs(v - 2 * L) < .05, msg: 'Bei $v < c$ dauert jede Strecke länger als $L$ Jahre: $L/v$.' }],
            hint: 'Hin und zurück: $2L/v$.', solution: `$t_{Erde} = \\frac{2·${L}}{${f2(b)}} = ${f2(W.tEarth)}$ J.`, sum: `$t_{Erde} = ${f2(W.tEarth)}$ J` },
           { type: 'num', q: 'Wie viel Zeit zeigt Zweisteins Borduhr, $τ = \\frac{t_{Erde}}{γ}$?', unit: 'Jahre', answer: W.tau, tol: tolOf(W.tau),
            checks: [{ test: v => Math.abs(v - W.tEarth * g) < tolOf(W.tEarth * g), msg: 'Die Borduhr ist die bewegte Uhr: durch $γ$.' }],
            hint: 'Eigenzeit ist kürzer.', solution: `$τ = \\frac{${f2(W.tEarth)}}{${fmt(g, 3)}} = ${f2(W.tau)}$ J.`, sum: `$τ = ${f2(W.tau)}$ J` },
           { type: 'num', q: 'Um wie viel ist Zweistein jünger, $t_{Erde} − τ$?', unit: 'Jahre', answer: W.diff, tol: tolOf(W.diff),
            checks: [{ test: v => Math.abs(v - W.tEarth * (g - 1)) < tolOf(W.tEarth * (g - 1)), msg: 'Das ist $t_{Erde}·(γ − 1)$. Richtig: $t_{Erde}·(1 − 1/γ)$.' }],
            hint: '$t_{Erde}·(1 − \\frac{1}{γ})$.', solution: `$${f2(W.tEarth)} − ${f2(W.tau)} = ${f2(W.diff)}$ J.`, sum: `Unterschied: $${f2(W.diff)}$ J` }],
          [{ type: 'num', q: '**Gegenprobe aus Zweisteins Sicht:** Auf Hin- und Rückflug läuft für ihn die Erduhr langsam. Wie viel Erdzeit „sieht“ er auf beiden Flügen **zusammen**, $\\frac{τ}{γ}$?', unit: 'Jahre', answer: seenBoth, tol: tolOf(seenBoth),
            checks: [{ test: v => Math.abs(v - W.legEarthSeen) < tolOf(W.legEarthSeen), msg: 'Das ist nur ein Flug. Gefragt sind beide zusammen.' }, { test: v => Math.abs(v - W.tEarth) < tolOf(W.tEarth), msg: 'Das wäre die Erdzeit im Erdsystem. Für Zweistein läuft die Erduhr langsam: $τ/γ$.' }],
            hint: 'Bewegte Uhr (die Erde!): durch $γ$.', solution: `$\\frac{${f2(W.tau)}}{${fmt(g, 3)}} = ${f2(seenBoth)}$ J – das passt nicht zu $${f2(W.tEarth)}$ J!`, sum: `Nur $${f2(seenBoth)}$ J ≠ $${f2(W.tEarth)}$ J ?!` }],
          [{ type: 'num', q: `Widerspruch? ⇒ Gleichzeitigkeit! Bei der Umkehr springt Zweisteins „jetzt auf der Erde“ um $\\frac{2·v·L}{c^2}$. Wie groß ist der Sprung? (in Jahren, $c = 1$)`, unit: 'Jahre', answer: W.jump, tol: tolOf(W.jump),
            checks: [{ test: v => Math.abs(v - W.jump / 2) < tolOf(W.jump / 2), msg: 'Bei der Umkehr kippt der Vorlauf von einer Seite auf die andere: **zweimal** $v·L/c^2$.' }, { test: v => Math.abs(v - W.diff) < tolOf(W.diff), msg: 'Das ist der Altersunterschied, nicht der Sprung.' }],
            hint: `$2·${f2(b)}·${L}$.`, solution: `$2·${f2(b)}·${L} = ${f2(W.jump)}$ J. Bilanz: $${f2(seenBoth)} + ${f2(W.jump)} = ${f2(W.tEarth)}$ J ✓.`, sum: `Sprung $${f2(W.jump)}$ J ⇒ $${f2(seenBoth)} + ${f2(W.jump)} = ${f2(W.tEarth)}$ ✓` },
           { type: 'mc', q: 'Was zeigt diese Bilanz?',
            opts: [
              { t: 'Auch Zweistein kommt auf dieselbe Erdzeit – wenn er den Gleichzeitigkeitssprung bei der Umkehr mitzählt. Messbar: Er ist jünger.', ok: true, why: 'Genau. Das messbare Ergebnis (Alter beim Wiedersehen) stimmt in allen Rechnungen überein.' },
              { t: 'Die Beschleunigung hat Zweisteins Uhr verlangsamt.', why: 'Nein. Uhren hängen nur von $v$ ab. Die Umkehr ändert Zweisteins **Gleichzeitigkeit**, nicht den Gang seiner Uhr.' },
              { t: 'Zweistein hat recht: Einstein ist jünger.', why: 'Die Bilanz ergibt $t_{Erde}$ für die Erde – Einstein ist älter. Ohne den Sprung käme Zweistein auf zu wenig.' }
            ], hint: 'Vergleiche die Summe mit $t_{Erde}$.', sum: 'Messbar: Zweistein jünger – in allen Rechnungen' }]
        ]
      };
    },

    /* D: Garage */
    garage: rng => {
      const [Lg, Lc, b] = pick(rng, [[4, 5, .8], [3, 4, .8], [6, 8, .8], [5, 6, .8], [4, 6, .8], [8, 9, .6], [5, 6, .6], [10, 12, .6]]);
      const G = KKLink.garage({ Lg, Lc, beta: b });
      const g = G.gamma, ns = x => x * 1e9;
      const ahead = -ns(G.dtCar);
      return {
        title: 'Garagen-Paradoxon',
        text: `Eine Garage hat die Eigenlänge $${Lg}$ m, Tor vorne (Einfahrt) und hinten (Ausfahrt). Ein Auto mit der Eigenlänge $${Lc}$ m fährt mit $v = ${f2(b)}\\,c$ hinein. Die Einfahrt schließt, sobald das Heck drin ist (E1); die Ausfahrt öffnet, sobald die Front sie erreicht (E2). **Gesucht:** Passt das Auto hinein – und wer hat recht? (Standardbeispiel)`,
        values: { 'L_Garage': Lg + ' m', 'L_Auto': Lc + ' m', 'v/c': f2(b), γ: fmt(g, 3) },
        steps: [
          [{ type: 'mc', q: 'Welche Systeme gibt es, und wer ruht wo?',
            opts: [
              { t: 'Garagensystem: die Garage ruht, das Auto fährt. Autosystem: das Auto ruht, die Garage kommt ihm entgegen.', ok: true, why: 'Genau. Zwei gleichberechtigte Inertialsysteme.' },
              { t: 'Nur das Garagensystem – die Garage steht ja fest.', why: 'Für den Fahrer steht das Auto, und die Garage bewegt sich. Beide Systeme sind erlaubt.' },
              { t: 'Garagensystem: das Auto ruht. Autosystem: die Garage ruht.', why: 'Vertauscht.' }
            ], hint: 'Jedes System nach dem benennen, was darin ruht.', sum: 'Garagensystem · Autosystem' }],
          [{ type: 'mc', q: 'Welche Längen sind die **Eigenlängen**?',
            opts: [
              { t: `Garage: $${Lg}$ m im Garagensystem. Auto: $${Lc}$ m im Autosystem.`, ok: true, why: 'Eigenlänge = im Ruhesystem des Objekts gemessen. Jedes Objekt hat seine Eigenlänge in seinem eigenen System.' },
              { t: `Beide im Garagensystem: Garage $${Lg}$ m, Auto $${Lc}$ m.`, why: 'Im Garagensystem fährt das Auto – dort ist es kontrahiert, nicht $${Lc}$ m lang.' },
              { t: `Beide im Autosystem: Auto $${Lc}$ m, Garage $${Lg}$ m.`, why: 'Im Autosystem bewegt sich die Garage – dort ist sie kontrahiert.' }
            ], hint: 'Eigenlänge: im Ruhesystem des Objekts.', sum: `Eigenlängen: Garage $${Lg}$ m, Auto $${Lc}$ m` }],
          [gammaItem(b, g)],
          [{ type: 'num', q: '**Garagensystem:** Wie lang ist das Auto für die Garage, $\\frac{L_{Auto}}{γ}$?', unit: 'm', answer: G.carLen, tol: tolOf(G.carLen, .01, .02),
            checks: [{ test: v => Math.abs(v - Lc) < .02, msg: 'Das ist die Eigenlänge. Für die Garage fährt das Auto – es ist kürzer.' }, { test: v => Math.abs(v - Lc * g) < .05, msg: 'Durch $γ$, nicht mal $γ$.' }],
            hint: 'Längenkontraktion des Autos.', solution: `$\\frac{${Lc}}{${fmt(g, 3)}} = ${f2(G.carLen)}$ m $≤ ${Lg}$ m ⇒ es passt.`, sum: `Auto $${f2(G.carLen)}$ m ⇒ passt` },
           { type: 'num', q: 'Wie lange sind im Garagensystem **beide Tore zu** – Zeit von E1 bis E2, $\\frac{L_{Garage} − L_{Auto}/γ}{v}$? (in ns)', unit: 'ns', answer: ns(G.dt), tol: tolOf(ns(G.dt), .03, .05),
            checks: [{ test: v => Math.abs(v - ahead) < tolOf(ahead, .03, .05), msg: 'Das ist der Vorsprung von E2 im **Autosystem**. Hier ist das Garagensystem gefragt.' }],
            hint: `$v = ${f2(b)}·3·10^8$ m/s. Ergebnis in ns.`, solution: `$\\frac{${Lg} − ${f2(G.carLen)}}{${fmt(b * 3, 2)}·10^8}\\,\\text{s} ≈ ${fmt(ns(G.dt), 2)}$ ns.`, sum: `E1 $${fmt(ns(G.dt), 1)}$ ns vor E2` }],
          [{ type: 'num', q: '**Gegenprobe im Autosystem:** Wie lang ist die Garage für den Fahrer, $\\frac{L_{Garage}}{γ}$?', unit: 'm', answer: G.garLen, tol: tolOf(G.garLen, .01, .02),
            checks: [{ test: v => Math.abs(v - Lg) < .02, msg: 'Für den Fahrer bewegt sich die Garage – sie ist kontrahiert.' }],
            hint: 'Längenkontraktion der Garage.', solution: `$\\frac{${Lg}}{${fmt(g, 3)}} = ${f2(G.garLen)}$ m $< ${Lc}$ m ⇒ passt nie.`, sum: `Garage $${f2(G.garLen)}$ m ⇒ passt nie` },
           { type: 'num', q: 'Im Autosystem kommt E2 **vor** E1. Um wie viel, $\\frac{L_{Auto} − L_{Garage}/γ}{v}$? (in ns)', unit: 'ns', answer: ahead, tol: tolOf(ahead, .03, .05),
            checks: [{ test: v => Math.abs(v - ns(G.dt)) < tolOf(ns(G.dt), .03, .05), msg: 'Das ist die Zeit im Garagensystem.' }],
            hint: 'Im Autosystem: Garage kurz, Auto lang.', solution: `$\\frac{${Lc} − ${f2(G.garLen)}}{${fmt(b * 3, 2)}·10^8}\\,\\text{s} ≈ ${fmt(ahead, 2)}$ ns.`, sum: `E2 $${fmt(ahead, 1)}$ ns vor E1` }],
          [{ type: 'mc', q: 'Garage: „E1 vor E2, beide Tore kurz zu.“ Fahrer: „E2 vor E1, nie beide zu.“ Wer hat recht?',
            opts: [
              { t: 'Beide. „Beide Tore gleichzeitig zu“ gilt nur im Garagensystem – die Reihenfolge von E1 und E2 darf kippen, weil $Δx > c·Δt$ ist.', ok: true, why: `Genau. Im Garagensystem ist $Δx = ${Lg}$ m, aber $c·Δt = ${fmt(G.cdt, 2)}$ m: kein Signal kommt von E1 rechtzeitig zu E2, also gibt es keine absolute Reihenfolge. Messbar und in beiden Systemen gleich: kein Unfall, das Auto fährt durch.` },
              { t: 'Die Garage, weil sie ruht.', why: 'Kein System ist ausgezeichnet. Der Fahrer darf genauso rechnen.' },
              { t: 'Der Fahrer, weil sein Auto die Eigenlänge hat.', why: 'Die Garage hat ihre Eigenlänge auch – im Garagensystem. Beide Rechnungen stimmen.' }
            ], hint: 'Scheinbarer Widerspruch ⇒ such nach der Gleichzeitigkeit.', sum: 'Beide – Gleichzeitigkeit ist relativ' }]
        ]
      };
    }
  };
  const ORDER = ['trip', 'station', 'twins', 'garage'];

  registerMode('w4', 'rezept', (root, ctx) => {
    /* Zwischenstand je Durchgang („run“), damit der Sync (Zahlen: Maximum) nichts Altes zurückholt */
    const P0 = Store.data.parts['w4/rezept'] || {};
    let run = Number.isInteger(P0.run) ? P0.run : 0;
    const saved = P0['r' + run] || {};
    let seed = Number.isFinite(saved.seed) ? saved.seed : Math.floor(Math.random() * 1e9);
    let ti = Number.isInteger(saved.t) ? saved.t : 0;          // Aufgabe
    let si = Number.isInteger(saved.s) ? saved.s : 0;          // Schritt
    let ii = Number.isInteger(saved.i) ? saved.i : 0;          // Teilfrage
    let mistakes = Number.isInteger(saved.m) ? saved.m : 0;
    let task = null, order = ORDER, alive = true;

    const card = h('aside', { class: 'note recipe-card', 'aria-label': 'Rezept' });
    const head = h('div', { class: 'sheet lined stack-s' });
    const log = h('div', { class: 'recipe-log stack-s' });
    const slot = h('div');
    const nextSlot = h('div', { class: 'row' });
    root.append(
      profSays('Jede Verknüpfungsaufgabe geht nach demselben **Rezept**. Ich prüfe jeden Schritt einzeln. Wenn du hängst: Die Rezeptkarte zeigt, wo du gerade bist. Rechne mit Lichtjahren und Jahren, dann ist $c = 1$.', { scale: 2 }),
      h('div', { class: 'recipe-layout' }, card, h('div', { class: 'stack' }, head, log, slot, nextSlot)),
      why('**Warum ein Rezept?** Bei Verknüpfungsaufgaben verheddert man sich, wenn man zwischen den Systemen hin- und herspringt (z. B. Erdzeit mit der kontrahierten Strecke). Darum: **ein** System komplett durchrechnen, dann im anderen gegenprüfen. Stimmen die messbaren Ergebnisse überein, ist die Rechnung richtig. Sieht es widersprüchlich aus, steckt fast immer die Relativität der Gleichzeitigkeit dahinter (Welt 3).', 'Warum ein Rezept?'));

    function orderFor(s) {
      const rng = mulberry32(s ^ 0x5bd1e995);
      const o = ORDER.slice();
      for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
      return o;
    }
    function build() {
      order = orderFor(seed);
      if (ti >= order.length) return null;
      return TEMPLATES[order[ti]](mulberry32(seed + ti * 7919));
    }
    function persist() {
      Store.data.parts['w4/rezept'] = { run, ['r' + run]: { seed, t: ti, s: si, i: ii, m: mistakes } };
      Store.save();
    }
    function newRun() { run++; seed = Math.floor(Math.random() * 1e9); ti = 0; si = 0; ii = 0; mistakes = 0; persist(); }
    function drawCard() {
      card.innerHTML = '';
      card.append(h('h3', { class: 'ink' }, 'Rezept'),
        h('ol', { class: 'recipe-steps' }, ...STEPS.map((s, k) => h('li', {
          class: task && ti < order.length ? (k < si ? 'done' : k === si ? 'now' : '') : 'done',
          html: rich(s)
        }))));
    }
    function drawHead() {
      head.innerHTML = '';
      if (!task) {
        head.append(h('h2', { class: 'ink' }, 'Alle vier Aufgaben gelöst!'),
          h('p', { html: rich(mistakes ? `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'} – mit neuen Zahlen geht es nochmal.` : 'Ohne einen einzigen Fehlversuch.') }));
        return;
      }
      head.append(
        h('div', { class: 'row' }, h('span', { class: 'pixel red' }, `Aufgabe ${ti + 1}/${order.length}`), h('h3', {}, task.title),
          /Standardbeispiel/.test(task.text) ? h('span', { class: 'std-badge' }, 'Standardbeispiel') : null),
        h('p', { html: rich(task.text.replace(' (Standardbeispiel)', '')) }));
    }
    function drawLog() {
      log.innerHTML = '';
      if (!task) return;
      for (let k = 0; k <= si && k < task.steps.length; k++) {
        const items = task.steps[k];
        const upto = k < si ? items.length : ii;
        if (!upto) continue;
        log.append(h('div', { class: 'recipe-done' },
          h('span', { class: 'pixel ink' }, `${k + 1}.`),
          h('span', { html: rich(items.slice(0, upto).map(it => it.sum).join(' · ')) })));
      }
    }
    function helpValues() {
      return Object.assign({ Aufgabe: `${ti + 1} von ${order.length}`, Schritt: `${si + 1} von 6: ${plain(STEPS[si] || '')}` }, task ? task.values : {});
    }
    function showItem() {
      slot.innerHTML = ''; nextSlot.innerHTML = '';
      drawCard(); drawHead(); drawLog();
      if (!task) {
        ctx.setHelp({ task: 'Rezept-Trainer: alle Aufgaben gelöst.', answer: '', feedback: '', values: {} });
        nextSlot.append(h('button', { class: 'btn primary', onclick: restart }, 'Neue Aufgaben (andere Zahlen)'));
        return;
      }
      const it = task.steps[si][ii];
      ctx.setHelp({ task: `${task.title}: ${task.text} – Rezept-Schritt ${si + 1} (${plain(STEPS[si])}): ${it.q}`, answer: '', feedback: '', values: helpValues() });
      const label = `Schritt ${si + 1} · ${plain(STEPS[si])}`;
      const done = (first, m) => {
        mistakes += m;
        ii++;
        if (ii >= task.steps[si].length) { si++; ii = 0; }
        persist();
        if (si >= task.steps.length) { showComplete(); return; }
        setTimeout(() => { if (alive) showItem(); }, 650);
      };
      const el = it.type === 'mc'
        ? mcq({ q: it.q, label, opts: it.opts, hint: it.hint, onDone: done })
        : numq({ q: it.q, label, unit: it.unit, answer: it.answer, tol: it.tol, checks: it.checks, hint: it.hint, solution: it.solution, onDone: done });
      slot.append(el);
    }
    function showComplete() {
      drawCard(); drawLog();
      slot.innerHTML = ''; nextSlot.innerHTML = '';
      const last = ti === order.length - 1;
      slot.append(feedback(true, { title: `Aufgabe ${ti + 1} komplett!`, body: 'Alle sechs Schritte erledigt. In der Liste oben siehst du, wie die Gegenprobe das Ergebnis bestätigt.' }));
      nextSlot.append(h('button', { class: 'btn primary', onclick: () => {
        ti++; si = 0; ii = 0; persist();
        if (ti >= order.length) {
          ctx.finish(starsFrom(mistakes, 2, 6), `Rezept-Trainer geschafft! ${mistakes ? mistakes + ' Fehlversuch(e) in allen Schritten zusammen.' : 'Alle Schritte auf Anhieb.'} Das Rezept sitzt.`);
          const m = mistakes;
          newRun();
          task = null; showDone(m);
          return;
        }
        task = build(); showItem();
        head.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
      } }, last ? 'Fertig' : 'Nächste Aufgabe'));
      ctx.setHelp({ task: `${task.title}: Aufgabe komplett.`, answer: '', feedback: '', values: task.values });
    }
    function showDone(m) {
      slot.innerHTML = ''; nextSlot.innerHTML = '';
      card.innerHTML = '';
      card.append(h('h3', { class: 'ink' }, 'Rezept'), h('ol', { class: 'recipe-steps' }, ...STEPS.map(s => h('li', { class: 'done', html: rich(s) }))));
      head.innerHTML = '';
      head.append(h('h2', { class: 'ink' }, 'Alle vier Aufgaben gelöst!'), h('p', {}, m ? `${m} Fehlversuch${m === 1 ? '' : 'e'}. Mit neuen Zahlen geht es nochmal.` : 'Ohne einen einzigen Fehlversuch.'));
      log.innerHTML = '';
      ctx.setHelp({ task: 'Rezept-Trainer: alle Aufgaben gelöst.', answer: '', feedback: '', values: {} });
      nextSlot.append(h('button', { class: 'btn primary', onclick: () => { task = build(); showItem(); } }, 'Neue Aufgaben (andere Zahlen)'));
    }
    function restart() {
      newRun();
      task = build();
      showItem();
    }

    task = build();
    if (!task) { newRun(); task = build(); }
    if (si >= task.steps.length) { drawHead(); showComplete(); }
    else {
      if (ii >= task.steps[si].length) ii = 0;
      showItem();
    }
    return () => { alive = false; };
  });
})();
