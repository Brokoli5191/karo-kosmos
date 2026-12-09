'use strict';
/* =====================================================================
   Welt 4 · Modus 2: Rezept-Trainer
   Vier Verknüpfungsaufgaben mit Zufallszahlen (Sternreise, Station,
   Zwillinge, Garage). Jede Aufgabe läuft durch die 6 Schritte des Rezepts,
   eine Frage pro Screen. Jede Karte bringt die Situation und die schon
   bekannten Ergebnisse mit. Die Gleichzeitigkeits-Formeln (v·L₀/c²,
   2·v·L/c²) stehen nur als Bonus in den Erklärungen – gefragt wird die
   Differenz aus bekannten Uhrenständen.
   ===================================================================== */
(() => {
  const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
  const f2 = x => W4.num(x, 2);
  const f3 = x => W4.num(x, 3);
  const tolOf = (x, rel = .02, min = .02) => Math.max(min, Math.abs(x) * rel);
  const near = (v, x, rel = .02, min = .02) => Math.abs(v - x) <= tolOf(x, rel, min);

  /** Schritt 3: γ (in jeder Aufgabe gleich) */
  const gammaItem = (b, g) => ({
    step: 2, type: 'num', q: `Berechne $γ = \\frac{1}{\\sqrt{1 − v^2/c^2}}$ für $v = ${f2(b)}\\,c$.`, unit: '', answer: g, tol: .01,
    checks: [
      { test: v => Math.abs(v - b) < .01, msg: 'Das ist $v/c$, nicht $γ$.' },
      { test: v => Math.abs(v - 1 / g) < .01, msg: 'Das ist $\\sqrt{1 − v^2/c^2} = 1/γ$. Nimm noch den Kehrwert.' },
      { test: v => Math.abs(v - g * g) < .02, msg: 'Das ist $γ^2$ – die Wurzel fehlt.' }
    ],
    hint: 'Erst $1 − (v/c)^2$, dann die Wurzel, dann den Kehrwert.',
    solution: `$1 − ${f2(b)}^2 = ${W4.num(1 - b * b, 4)}$, $\\sqrt{${W4.num(1 - b * b, 4)}} = ${W4.num(1 / g, 4)}$, also $γ = ${f3(g)}$.`,
    sum: `$γ ≈ ${f3(g)}$`
  });

  /* ---------------- Aufgaben-Vorlagen ----------------
     step = Rezept-Schritt (0–5), sum = Ergebnis für „Bekannt“ in den nächsten Karten */
  const TEMPLATES = {
    /* A: Sternreise */
    trip: rng => {
      const L = pick(rng, [4, 6, 8, 10, 12, 15]);
      const b = pick(rng, [.6, .8]);
      const T = KKLink.trip({ L0: L, beta: b });
      const g = T.gamma, lead = T.tEarth - T.earthNowShip;
      return {
        key: 'trip', title: 'Sternreise', std: true,
        text: `Ein Raumschiff fliegt mit $v = ${f2(b)}\\,c$ von der Erde zu einem Stern. Erde und Stern ruhen zueinander; im Erdsystem ist die Strecke Erde–Stern $s = L_0 = ${L}$ Lj lang. Am Stern steht eine Uhr (Sternuhr). Erd- und Sternuhr ruhen im Erdsystem, sind dort synchronisiert und zeigen beim Start 0, die Borduhr auch. Gesucht: die Reisezeit für die Besatzung mit Gegenprobe, und was die Besatzung über die Erd- und die Sternuhr sagt. Rechne in Lichtjahren und Jahren, dann ist $c = 1$ Lj pro Jahr.`,
        items: [
          { step: 0, type: 'mc', q: 'Welche zwei Systeme brauchst du, und was ruht in welchem?',
            opts: [
              { t: 'Erdsystem: Erde und Stern ruhen. Schiffssystem: das Schiff ruht.', ok: true, why: 'Genau: zwei Inertialsysteme, die sich mit $v$ gegeneinander bewegen. Im Schiffssystem fliegen Erde und Stern am Schiff vorbei.' },
              { t: 'Erdsystem: das Schiff ruht. Schiffssystem: Erde und Stern ruhen.', why: 'Vertauscht: Ein System heißt nach dem, was darin ruht. Im Erdsystem ruhen Erde und Stern, das Schiff fliegt.' },
              { t: 'Nur das Erdsystem, denn die Erde ruht absolut, das Schiff fliegt.', why: 'Kein System ruht absolut (Postulat 1). Für die Gegenprobe brauchst du gerade das zweite System, das Schiffssystem.' }
            ], hint: 'Ein System heißt nach dem, was darin ruht.', sum: 'Systeme: Erdsystem und Schiffssystem' },
          { step: 1, type: 'mc', q: 'Welche Uhr misst die **Eigenzeit** der Reise, und welche Strecke ist die **Eigenlänge**?',
            opts: [
              { t: 'Eigenzeit: die Borduhr. Eigenlänge: $L_0$ im Erdsystem.', ok: true, why: 'Die Borduhr ist bei Start und Ankunft dabei, beide Ereignisse passieren bei ihr. Die Strecke Erde–Stern ruht im Erdsystem, dort hat sie ihre Eigenlänge $L_0$.' },
              { t: 'Eigenzeit: die Erduhr. Eigenlänge: $L_0$ im Erdsystem.', why: 'Die Erduhr ist bei der Ankunft am Stern nicht dabei. Im Erdsystem braucht man dafür zwei Uhren (Erde und Stern) – das ist keine Eigenzeit.' },
              { t: 'Eigenzeit: die Borduhr. Eigenlänge: die Strecke im Schiffssystem.', why: 'Im Schiffssystem bewegt sich die Strecke Erde–Stern. Dort ist sie kontrahiert und gerade **nicht** die Eigenlänge.' }
            ], hint: 'Eigenzeit: eine Uhr, beide Ereignisse am selben Ort. Eigenlänge: im Ruhesystem des Objekts.', sum: 'Eigenzeit: Borduhr, Eigenlänge: $L_0$ (Erdsystem)' },
          gammaItem(b, g),
          { step: 3, type: 'num', q: '**Im Erdsystem:** Wie lange dauert der Flug, $t_{Erde} = \\frac{L_0}{v}$?', unit: 'Jahre', answer: T.tEarth, tol: tolOf(T.tEarth),
            checks: [{ test: v => near(v, L * b), msg: 'Du hast $L_0·v$ gerechnet. Zeit ist Weg **durch** Geschwindigkeit: $L_0/v$.' }, { test: v => Math.abs(v - L) < .02, msg: 'Das ist die Strecke in Lichtjahren. Bei $v < c$ dauert der Flug länger als $L_0$ Jahre.' }],
            hint: `$t_{Erde} = \\frac{${L}\\,\\text{Lj}}{${f2(b)}\\,c}$, mit $c = 1$ Lj pro Jahr.`, solution: `$t_{Erde} = \\frac{${L}}{${f2(b)}} = ${f2(T.tEarth)}$ J.`, sum: `$t_{Erde} = ${f2(T.tEarth)}$ J` },
          { step: 3, type: 'num', q: 'Was zeigt die Borduhr bei der Ankunft, wenn sie beim Start auf 0 stand? $τ = t_{Erde}/γ$', unit: 'Jahre', answer: T.tau, tol: tolOf(T.tau),
            checks: [{ test: v => near(v, T.tEarth * g), msg: 'Mal $γ$ ist die falsche Richtung. Die Borduhr ist im Erdsystem die bewegte Uhr – sie zeigt **weniger**.' }, { test: v => near(v, T.tEarth), msg: 'Das ist die Erdzeit. Die Eigenzeit an Bord ist kürzer.' }],
            hint: 'Die Eigenzeit ist die kürzeste Zeit: durch $γ$ teilen.', solution: `$τ = \\frac{${f2(T.tEarth)}}{${f3(g)}} = ${f2(T.tau)}$ J.`, sum: `$τ = ${f2(T.tau)}$ J` },
          { step: 4, type: 'num', q: '**Gegenprobe im Schiffssystem:** Wie lang ist die Strecke Erde–Stern für die Besatzung, $s_{Schiff} = \\frac{L_0}{γ}$?', unit: 'Lj', answer: T.sShip, tol: tolOf(T.sShip),
            checks: [{ test: v => Math.abs(v - L) < .02, msg: 'Für die Besatzung ist die Strecke **nicht** $L_0$: Erde und Stern bewegen sich, die Strecke ist kontrahiert.' }, { test: v => near(v, L * g), msg: 'Bewegte Längen sind kürzer: durch $γ$, nicht mal $γ$.' }],
            hint: 'Längenkontraktion: $s_{Schiff} = L_0/γ$.', solution: `$s_{Schiff} = \\frac{${L}}{${f3(g)}} = ${f2(T.sShip)}$ Lj.`, sum: `$s_{Schiff} = ${f2(T.sShip)}$ Lj` },
          { step: 4, type: 'num', q: 'Wie lange braucht das Schiff in **seinem** System für diese Strecke, $s_{Schiff}/v$?', unit: 'Jahre', answer: T.tauShip, tol: tolOf(T.tauShip),
            checks: [{ test: v => near(v, T.tEarth), msg: 'Mit der kontrahierten Strecke rechnen: $s_{Schiff}/v$, nicht $L_0/v$.' }],
            hint: `$\\frac{${f2(T.sShip)}}{${f2(b)}}$`, solution: `$s_{Schiff}/v = \\frac{${f2(T.sShip)}}{${f2(b)}} = ${f2(T.tauShip)}$ J – dasselbe wie die Borduhr ✓.`,
            explain: 'Gegenprobe bestanden: Zeitdilatation (Erdsystem) und Längenkontraktion (Schiffssystem) liefern dieselbe Anzeige der Borduhr.', sum: `Gegenprobe $${f2(T.tauShip)}$ J ✓` },
          { step: 5, type: 'num', q: 'Für die Besatzung ist die Erduhr eine bewegte Uhr. Was zeigt die Erduhr laut Besatzung „jetzt“, wenn das Schiff ankommt? $\\frac{τ}{γ}$', unit: 'Jahre', answer: T.earthNowShip, tol: tolOf(T.earthNowShip),
            checks: [{ test: v => near(v, T.tEarth), msg: 'Das zeigt die Erduhr bei der Ankunft im **Erdsystem**. Für die Besatzung geht sie langsam: $τ/γ$.' }, { test: v => near(v, T.tau * g), msg: 'Die bewegte Erduhr zeigt weniger, nicht mehr: durch $γ$ teilen.' }],
            hint: 'Bewegte Uhr: durch $γ$ teilen.', solution: `$\\frac{τ}{γ} = \\frac{${f2(T.tau)}}{${f3(g)}} = ${f2(T.earthNowShip)}$ J.`, sum: `Erduhr „jetzt“ laut Besatzung: $${f2(T.earthNowShip)}$ J` },
          { step: 5, type: 'num', q: `Die Sternuhr direkt neben dem Schiff zeigt bei der Ankunft $${f2(T.tEarth)}$ J. Das kann man ablesen, das gilt in jedem System. Um wie viele Jahre geht die Sternuhr laut Besatzung der Erduhr vor?`, unit: 'Jahre', answer: lead, tol: tolOf(lead),
            checks: [{ test: v => near(v, T.tEarth), msg: 'Das zeigt die Sternuhr selbst. Gefragt ist ihr Vorsprung gegenüber der Erduhr „jetzt“.' }, { test: v => near(v, 2 * lead), msg: 'Ohne Umkehr gibt es keinen doppelten Sprung. Rechne einfach Sternuhr minus Erduhr „jetzt“.' }, { test: v => near(v, T.earthNowShip), msg: 'Das ist die Erduhr „jetzt“. Gefragt ist der Unterschied zur Sternuhr.' }],
            hint: 'Sternuhr minus Erduhr „jetzt“ (beides laut Besatzung bei der Ankunft).',
            solution: `$\\text{Sternuhr} − \\text{Erduhr} = ${f2(T.tEarth)} − ${f2(T.earthNowShip)} = ${f2(lead)}$ J.`,
            explain: `Erd- und Sternuhr sind nur im Erdsystem synchron. Für die Besatzung geht die Sternuhr – in Bewegungsrichtung von Erde und Stern die hintere Uhr – vor (Welt 3). **Bonus:** Das ist genau $\\frac{v·L_0}{c^2} = ${f2(b)}·${L} = ${f2(b * L)}$ J.`,
            sum: `Sternuhr geht $${f2(lead)}$ J vor` }
        ]
      };
    },

    /* B: Raumschiff passiert eine Station (Standardbeispiel) */
    station: rng => {
      const L0 = pick(rng, [120, 150, 180, 240, 300]);
      const b = pick(rng, [.6, .8]);
      const S = KKLink.station({ L0, beta: b });
      const g = S.gamma, ns = x => x * 1e9;
      const vTxt = `${W4.num(b * 3, 2)}·10^8`;
      return {
        key: 'station', title: 'Raumschiff passiert eine Station', std: true,
        text: `Ein Raumschiff mit der Eigenlänge $L_0 = ${L0}$ m fliegt mit $v = ${f2(b)}\\,c$ an einer Raumstation vorbei. Ein Techniker auf der Station misst mit **einer** Uhr die Zeit von „Bug passiert mich“ bis „Heck passiert mich“. Gesucht: diese Zeit, mit Gegenprobe im Schiffssystem. $c = 3·10^8$ m/s.`,
        items: [
          { step: 0, type: 'mc', q: 'Welche zwei Systeme brauchst du, und was ruht in welchem?',
            opts: [
              { t: 'Stationssystem: die Station ruht. Schiffssystem: das Schiff ruht.', ok: true, why: 'Richtig: zwei gleichberechtigte Inertialsysteme. Im Schiffssystem fliegt die Station am Schiff entlang.' },
              { t: 'Stationssystem: das Schiff ruht. Schiffssystem: die Station ruht.', why: 'Vertauscht: Ein System heißt nach dem, was darin ruht.' },
              { t: 'Nur das Stationssystem, denn nur das Schiff bewegt sich wirklich.', why: 'Für die Besatzung ruht das Schiff, und die Station fliegt vorbei. Beide Systeme sind gleichberechtigt – und für die Gegenprobe brauchst du beide.' }
            ], hint: 'Ein System heißt nach dem, was darin ruht.', sum: 'Systeme: Stationssystem und Schiffssystem' },
          { step: 1, type: 'mc', q: 'Wer misst hier die **Eigenzeit**, und was ist die **Eigenlänge**?',
            opts: [
              { t: 'Eigenzeit: die eine Stationsuhr. Eigenlänge: $L_0$ im Schiffssystem.', ok: true, why: 'Bug und Heck passieren beide direkt beim Techniker: eine Uhr, ein Ort – Eigenzeit. Das Schiff ruht im Schiffssystem, dort hat es seine Eigenlänge.' },
              { t: 'Eigenzeit: die Uhren an Bug und Heck. Eigenlänge: $L_0$ im Schiffssystem.', why: 'Das sind **zwei** Uhren an verschiedenen Orten. Ihre Zeitdifferenz ist keine Eigenzeit.' },
              { t: 'Eigenzeit: die Stationsuhr. Eigenlänge: die Länge im Stationssystem.', why: 'Im Stationssystem bewegt sich das Schiff. Dort ist es kontrahiert, also gerade **nicht** seine Eigenlänge.' }
            ], hint: 'Eigenzeit: eine Uhr, beide Ereignisse am selben Ort.', sum: 'Eigenzeit: Stationsuhr, Eigenlänge: $L_0$ (Schiffssystem)' },
          gammaItem(b, g),
          { step: 3, type: 'num', q: '**Im Stationssystem:** Wie lang ist das vorbeifliegende Schiff, $L = \\frac{L_0}{γ}$?', unit: 'm', answer: S.lenStation, tol: tolOf(S.lenStation, .01, .5),
            checks: [{ test: v => Math.abs(v - L0) < .5, msg: 'Das ist die Eigenlänge. Für die Station bewegt sich das Schiff, es ist kürzer.' }, { test: v => near(v, L0 * g, .01, 1), msg: 'Durch $γ$, nicht mal $γ$: Bewegte Längen sind kürzer.' }],
            hint: 'Längenkontraktion: $L = L_0/γ$.', solution: `$L = \\frac{${L0}\\,\\text{m}}{${f3(g)}} = ${W4.num(S.lenStation, 1)}$ m.`, sum: `$L = ${W4.num(S.lenStation, 1)}$ m` },
          { step: 3, type: 'num', q: 'Welche Zeit zeigt die Stationsuhr zwischen „Bug passiert“ und „Heck passiert“, $Δt_0 = \\frac{L}{v}$? Gib sie in ns an.', unit: 'ns', answer: ns(S.tStation), tol: tolOf(ns(S.tStation), .02, 2),
            checks: [{ test: v => near(v, ns(S.tShip), .02, 2), msg: 'Das wäre $L_0/v$ mit der Eigenlänge. Im Stationssystem ist das Schiff kürzer: $L/v$.' }, { test: v => near(v, S.tStation, .05, 0), msg: 'Das ist die Zeit in Sekunden ohne Einheit. Schreib „s“ dazu oder rechne in ns um (mal $10^9$).' }],
            hint: `$v = ${f2(b)}·3·10^8$ m/s $= ${vTxt}$ m/s.`, solution: `$Δt_0 = \\frac{${W4.num(S.lenStation, 1)}\\,\\text{m}}{${vTxt}\\,\\text{m/s}} = ${W4.num(ns(S.tStation), 0)}$ ns.`, sum: `$Δt_0 = ${W4.num(ns(S.tStation), 0)}$ ns` },
          { step: 4, type: 'num', q: '**Gegenprobe im Schiffssystem:** Dort gleitet die Station mit $v$ am ganzen Schiff ($L_0$) entlang. Wie lange dauert das, gemessen mit zwei synchronisierten Uhren an Bug und Heck? $Δt = \\frac{L_0}{v}$, in ns', unit: 'ns', answer: ns(S.tShip), tol: tolOf(ns(S.tShip), .02, 2),
            checks: [{ test: v => near(v, ns(S.tStation), .02, 2), msg: 'Das ist die Zeit der Stationsuhr. Im Schiffssystem hat das Schiff seine volle Länge $L_0$.' }, { test: v => near(v, S.tShip, .05, 0), msg: 'Das ist die Zeit in Sekunden ohne Einheit. Schreib „s“ dazu oder rechne in ns um.' }],
            hint: 'Im Schiffssystem ist das Schiff $L_0$ lang.', solution: `$Δt = \\frac{${L0}\\,\\text{m}}{${vTxt}\\,\\text{m/s}} = ${W4.num(ns(S.tShip), 0)}$ ns, gemessen mit **zwei** Uhren an Bug und Heck.`, sum: `$Δt = ${W4.num(ns(S.tShip), 0)}$ ns (zwei Schiffsuhren)` },
          { step: 4, type: 'num', q: 'Im Schiffssystem ist die Stationsuhr eine bewegte Uhr. Wie viel Zeit zeigt sie in dieser Dauer an, laut Schiffssystem? $\\frac{Δt}{γ}$, in ns', unit: 'ns', answer: ns(S.check), tol: tolOf(ns(S.check), .02, 2),
            checks: [{ test: v => near(v, ns(S.tShip) * g, .02, 2), msg: 'Bewegte Uhren gehen langsamer: durch $γ$ teilen, nicht mal $γ$.' }],
            hint: 'Zeitdilatation der bewegten Stationsuhr.', solution: `$\\frac{Δt}{γ} = \\frac{${W4.num(ns(S.tShip), 0)}\\,\\text{ns}}{${f3(g)}} = ${W4.num(ns(S.check), 0)}$ ns – dieselbe Anzeige wie im Stationssystem ✓.`, sum: `Gegenprobe $${W4.num(ns(S.check), 0)}$ ns ✓` },
          { step: 5, type: 'mc', q: 'Die Station erklärt das Ergebnis mit „das Schiff ist kürzer“, die Besatzung mit „die Stationsuhr geht langsamer“. Ist das ein Widerspruch?',
            opts: [
              { t: 'Nein: Die Stationsuhr zeigt in beiden Systemen dieselbe Zeit an.', ok: true, why: 'Genau das ist die Gegenprobe. Station: Längenkontraktion. Schiff: Zeitdilatation. Die Anzeige der Stationsuhr ist ein Messwert und in beiden Systemen gleich. (Die Uhren an Bug und Heck sind nur im Schiffssystem synchron – darum misst das Schiff mit ihnen eine andere Dauer.)' },
              { t: 'Ja: Einer der beiden misst falsch, nur weiß man nicht, wer.', why: 'Beide messen richtig. Entscheidend ist, dass das messbare Ergebnis übereinstimmt – und das tut es.' },
              { t: 'Ja: Darum gilt hier nur das System der Station, die ruht.', why: 'Kein System ist ausgezeichnet. Die Gegenprobe zeigt ja, dass beide dasselbe liefern.' }
            ], hint: 'Messbare Ergebnisse (eine Uhrenanzeige) müssen in allen Systemen übereinstimmen.', sum: 'Kein Widerspruch' }
        ]
      };
    },

    /* C: Zwillinge */
    twins: rng => {
      const L = pick(rng, [3, 4, 5, 6, 8, 10, 12]);
      const b = pick(rng, [.6, .8]);
      const W = KKLink.twins({ L0: L, beta: b });
      const g = W.gamma, seenBoth = 2 * W.legEarthSeen, gap = W.tEarth - seenBoth;
      return {
        key: 'twins', title: 'Zwillinge', std: false,
        text: `Zweistein fliegt mit $v = ${f2(b)}\\,c$ zu einem Stern in $L = ${L}$ Lj Entfernung (gemessen im Erdsystem), kehrt dort sofort um und fliegt genauso schnell zurück. Sein Zwilling Einstein bleibt auf der Erde. Gesucht: Um wie viel ist Zweistein beim Wiedersehen jünger? Rechne in Lichtjahren und Jahren ($c = 1$ Lj pro Jahr).`,
        items: [
          { step: 0, type: 'mc', q: 'Welche Inertialsysteme kommen vor, und wer bleibt die ganze Zeit in **einem**?',
            opts: [
              { t: 'Einstein bleibt im Erdsystem. Zweistein wechselt vom Hin- ins Rückflugsystem.', ok: true, why: 'Genau das ist die Asymmetrie: Zweistein **wechselt** bei der Umkehr das Inertialsystem, Einstein nicht.' },
              { t: 'Erdsystem und Zweisteins System: beide gleichwertig, die Lage ist also symmetrisch.', why: 'Zweisteins „System“ ist nicht **ein** Inertialsystem: Bei der Umkehr wechselt er es. Darum ist die Lage nicht symmetrisch.' },
              { t: 'Nur das Erdsystem, denn Zweisteins Systeme sind wegen der Umkehr verboten.', why: 'Hin- und Rückflugphase sind jeweils Inertialsysteme. Man darf sie benutzen – nur nicht so tun, als wäre es ein einziges.' }
            ], hint: 'Wer spürt die Umkehr?', sum: 'Systeme: Erdsystem (Einstein), Hin- und Rückflugsystem (Zweistein)' },
          { step: 1, type: 'mc', q: 'Nimm den Hinflug, von „Abschied“ bis „Umkehr“. Welche Uhr ist bei **beiden** Ereignissen dabei und misst die **Eigenzeit**?',
            opts: [
              { t: 'Zweisteins Borduhr, sie ist bei Abschied und Umkehr dabei.', ok: true, why: 'Sie ist beim Abschied und bei der Umkehr dabei. Im Erdsystem ist sie die bewegte Uhr: $τ = t/γ$. Die Eigenlänge der Strecke ist $L$ im Erdsystem.' },
              { t: 'Einsteins Erduhr, denn Einstein ruht ja die ganze Zeit im Erdsystem.', why: 'Einstein ist bei der Umkehr am Stern nicht dabei. Für diesen Abschnitt braucht das Erdsystem zwei Uhren (Erde und Stern). Das ist der Fehler „Eigenzeit beim falschen Zwilling“.' },
              { t: 'Beide gleich, denn sie fliegen ja relativ zueinander.', why: 'Nur eine Uhr ist bei Abschied **und** Umkehr dabei: die Borduhr.' }
            ], hint: 'Eigenzeit: eine Uhr, beide Ereignisse am selben Ort.', sum: 'Eigenzeit: Zweisteins Borduhr' },
          gammaItem(b, g),
          { step: 3, type: 'num', q: '**Im Erdsystem:** Wie lange ist Zweistein insgesamt unterwegs, $t_{Erde} = \\frac{2L}{v}$?', unit: 'Jahre', answer: W.tEarth, tol: tolOf(W.tEarth),
            checks: [{ test: v => near(v, W.halfEarth), msg: 'Das ist nur der Hinflug. Zweistein muss auch zurück.' }, { test: v => Math.abs(v - 2 * L) < .02, msg: 'Bei $v < c$ dauert jede Strecke länger als $L$ Jahre: $L/v$.' }],
            hint: 'Hin und zurück: $2L/v$.', solution: `$t_{Erde} = \\frac{2·${L}}{${f2(b)}} = ${f2(W.tEarth)}$ J.`, sum: `$t_{Erde} = ${f2(W.tEarth)}$ J` },
          { step: 3, type: 'num', q: 'Was zeigt Zweisteins Borduhr für die ganze Reise, $τ = t_{Erde}/γ$?', unit: 'Jahre', answer: W.tau, tol: tolOf(W.tau),
            checks: [{ test: v => near(v, W.tEarth * g), msg: 'Die Borduhr ist im Erdsystem die bewegte Uhr: durch $γ$, nicht mal $γ$.' }, { test: v => near(v, W.tau / 2), msg: 'Das ist nur ein Flug. Gefragt ist die ganze Reise.' }],
            hint: 'Die Eigenzeit ist kürzer: durch $γ$ teilen.', solution: `$τ = \\frac{${f2(W.tEarth)}}{${f3(g)}} = ${f2(W.tau)}$ J.`, sum: `$τ = ${f2(W.tau)}$ J` },
          { step: 3, type: 'num', q: 'Um wie viele Jahre ist Zweistein beim Wiedersehen jünger als Einstein, $t_{Erde} − τ$?', unit: 'Jahre', answer: W.diff, tol: tolOf(W.diff),
            checks: [{ test: v => near(v, W.tEarth * (g - 1)), msg: 'Das ist $t_{Erde}·(γ − 1)$. Richtig ist $t_{Erde} − τ = t_{Erde}·(1 − 1/γ)$.' }, { test: v => near(v, W.tau), msg: 'Das ist Zweisteins Reisezeit. Gefragt ist der Unterschied.' }],
            hint: '$t_{Erde}·(1 − \\frac{1}{γ})$', solution: `$t_{Erde} − τ = ${f2(W.tEarth)} − ${f2(W.tau)} = ${f2(W.diff)}$ J.`, sum: `Unterschied: $${f2(W.diff)}$ J` },
          { step: 4, type: 'num', q: '**Gegenprobe aus Zweisteins Sicht:** Auf Hin- und Rückflug ist für ihn die Erduhr eine bewegte Uhr. Wie viel Zeit vergeht laut seiner Rechnung auf der Erde während der beiden Flugphasen zusammen? $\\frac{τ}{γ}$', unit: 'Jahre', answer: seenBoth, tol: tolOf(seenBoth),
            checks: [{ test: v => near(v, W.legEarthSeen), msg: 'Das ist nur ein Flug. Gefragt sind Hin- und Rückflug zusammen.' }, { test: v => near(v, W.tEarth), msg: 'Das wäre die Erdzeit im Erdsystem. Für Zweistein ist die Erduhr bewegt: $τ/γ$.' }],
            hint: 'Bewegte Uhr (hier die Erduhr): durch $γ$.', solution: `$\\frac{τ}{γ} = \\frac{${f2(W.tau)}}{${f3(g)}} = ${f2(seenBoth)}$ J – das passt nicht zu $t_{Erde} = ${f2(W.tEarth)}$ J!`,
            explain: 'Auf den Flügen stimmt diese Rechnung. Dass sie nicht auf $t_{Erde}$ kommt, ist kein Rechenfehler: Es fehlt die Umkehr (nächster Schritt).', sum: `Flüge zusammen: $${f2(seenBoth)}$ J Erdzeit` },
          { step: 5, type: 'num', q: 'Einstein ist beim Wiedersehen aber um $t_{Erde}$ gealtert. Wie viele Jahre Erdzeit fehlen in Zweisteins Rechnung?', unit: 'Jahre', answer: gap, tol: tolOf(gap),
            checks: [{ test: v => near(v, W.diff), msg: 'Das ist der Altersunterschied der Zwillinge. Gefragt ist $t_{Erde}$ minus Zweisteins Erdzeit für die beiden Flüge.' }, { test: v => near(v, gap / 2), msg: 'Bei der Umkehr fehlt der ganze Rest: $t_{Erde}$ minus die Erdzeit beider Flüge.' }, { test: v => near(v, seenBoth), msg: 'Das ist die Erdzeit der beiden Flüge. Gefragt ist, was davon bis $t_{Erde}$ fehlt.' }],
            hint: '$t_{Erde}$ minus die Erdzeit der beiden Flüge laut Zweistein.', solution: `$t_{Erde} − \\frac{τ}{γ} = ${f2(W.tEarth)} − ${f2(seenBoth)} = ${f2(gap)}$ J.`,
            explain: `Sie stecken in der Umkehr: Zweistein wechselt das Inertialsystem, sein „jetzt auf der Erde“ springt um diesen Betrag nach vorn (Relativität der Gleichzeitigkeit). **Bonus-Formel:** $\\frac{2·v·L}{c^2} = 2·${f2(b)}·${L} = ${f2(2 * b * L)}$ J ✓.`,
            sum: `Sprung bei der Umkehr: $${f2(gap)}$ J` },
          { step: 5, type: 'mc', q: 'Was zeigt diese Bilanz?',
            opts: [
              { t: 'Mit dem Sprung bei der Umkehr kommt auch Zweistein auf die Erdzeit.', ok: true, why: 'Genau. Das messbare Ergebnis (das Alter beim Wiedersehen) stimmt in allen Rechnungen überein: Zweistein ist jünger.' },
              { t: 'Die Beschleunigung bei der Umkehr hat Zweisteins Uhr verlangsamt.', why: 'Nein. Uhren hängen nur von $v$ ab. Die Umkehr ändert Zweisteins **Gleichzeitigkeit**, nicht den Gang seiner Uhr.' },
              { t: 'Zweistein hat recht: In Wirklichkeit ist Einstein der Jüngere.', why: 'Die Bilanz ergibt $t_{Erde}$ für die Erde, Einstein ist also älter. Ohne den Sprung käme Zweistein auf zu wenig.' }
            ], hint: 'Vergleiche die Summe mit $t_{Erde}$.', sum: 'Messbar: Zweistein ist jünger' }
        ]
      };
    },

    /* D: Garage (Standardbeispiel) */
    garage: rng => {
      const [Lg, Lc, b] = pick(rng, [[4, 5, .8], [3, 4, .8], [6, 8, .8], [5, 6, .8], [4, 6, .8], [8, 9, .6], [5, 6, .6], [10, 12, .6]]);
      const G = KKLink.garage({ Lg, Lc, beta: b });
      const g = G.gamma, ns = x => x * 1e9, ahead = -ns(G.dtCar);
      const vTxt = `${W4.num(b * 3, 2)}·10^8`;
      return {
        key: 'garage', title: 'Garagen-Paradoxon', std: true,
        text: `Eine Garage hat die Eigenlänge $${Lg}$ m, mit einem Tor vorne (Einfahrt) und einem hinten (Ausfahrt). Ein Auto mit der Eigenlänge $${Lc}$ m fährt mit $v = ${f2(b)}\\,c$ hinein. Die Einfahrt schließt, sobald das Heck drin ist (Ereignis E1); die Ausfahrt öffnet, sobald die Front sie erreicht (Ereignis E2). Gesucht: Passt das Auto hinein, und wer hat recht? $c = 3·10^8$ m/s.`,
        items: [
          { step: 0, type: 'mc', q: 'Welche zwei Systeme brauchst du, und was ruht in welchem?',
            opts: [
              { t: 'Garagensystem: die Garage ruht. Autosystem: das Auto ruht.', ok: true, why: 'Genau: zwei gleichberechtigte Inertialsysteme. Im Autosystem kommt die Garage dem Auto entgegen.' },
              { t: 'Garagensystem: das Auto ruht. Autosystem: die Garage ruht.', why: 'Vertauscht: Ein System heißt nach dem, was darin ruht.' },
              { t: 'Nur das Garagensystem, weil die Garage fest am Boden steht.', why: 'Für den Fahrer steht das Auto, und die Garage kommt ihm entgegen. Beide Systeme sind erlaubt und gleichberechtigt.' }
            ], hint: 'Ein System heißt nach dem, was darin ruht.', sum: 'Systeme: Garagensystem und Autosystem' },
          { step: 1, type: 'mc', q: 'Welche Längen sind die **Eigenlängen**?',
            opts: [
              { t: `Garage: $${Lg}$ m im Garagensystem. Auto: $${Lc}$ m im Autosystem.`, ok: true, why: 'Eigenlänge = im Ruhesystem des Objekts gemessen. Jedes Objekt hat seine Eigenlänge in seinem eigenen System.' },
              { t: `Beide im Garagensystem, denn die Garage ruht: Garage $${Lg}$ m und Auto $${Lc}$ m.`, why: `Im Garagensystem fährt das Auto. Dort ist es kontrahiert, also nicht $${Lc}$ m lang.` },
              { t: `Beide im Autosystem: Auto $${Lc}$ m und Garage $${Lg}$ m.`, why: 'Im Autosystem bewegt sich die Garage. Dort ist sie kontrahiert.' }
            ], hint: 'Eigenlänge: im Ruhesystem des Objekts.', sum: `Eigenlängen: Garage $${Lg}$ m, Auto $${Lc}$ m` },
          gammaItem(b, g),
          { step: 3, type: 'num', q: '**Im Garagensystem:** Wie lang ist das fahrende Auto, $L_{Auto}/γ$?', unit: 'm', answer: G.carLen, tol: tolOf(G.carLen),
            checks: [{ test: v => Math.abs(v - Lc) < .02, msg: 'Das ist die Eigenlänge. Für die Garage fährt das Auto, es ist kürzer.' }, { test: v => near(v, Lc * g), msg: 'Durch $γ$, nicht mal $γ$.' }],
            hint: 'Längenkontraktion des Autos.', solution: `$L_{Auto}/γ = \\frac{${Lc}\\,\\text{m}}{${f3(g)}} = ${f2(G.carLen)}$ m.`,
            explain: `$${f2(G.carLen)}$ m $≤ ${Lg}$ m: Im Garagensystem passt das Auto hinein.`, sum: `Auto im Garagensystem: $${f2(G.carLen)}$ m (passt)` },
          { step: 3, type: 'num', q: '**Im Garagensystem:** Wie lange sind beide Tore gleichzeitig zu, also von E1 bis E2? $(L_{Garage} − L_{Auto}/γ)/v$, in ns', unit: 'ns', answer: ns(G.dt), tol: tolOf(ns(G.dt), .03, .05),
            checks: [{ test: v => near(v, ahead, .03, .05), msg: 'Das ist der Vorsprung von E2 im **Autosystem**. Hier ist das Garagensystem gefragt.' }, { test: v => near(v, G.dt, .05, 0), msg: 'Das ist die Zeit in Sekunden ohne Einheit. Schreib „s“ dazu oder rechne in ns um (mal $10^9$).' }],
            hint: `$v = ${vTxt}$ m/s. Ergebnis in ns.`, solution: `$Δt = \\frac{${Lg}\\,\\text{m} − ${f2(G.carLen)}\\,\\text{m}}{${vTxt}\\,\\text{m/s}} = ${W4.num(ns(G.dt), 2)}$ ns.`, sum: `beide Tore zu: $${W4.num(ns(G.dt), 2)}$ ns` },
          { step: 4, type: 'num', q: '**Gegenprobe im Autosystem:** Wie lang ist die heranrasende Garage für den Fahrer, $L_{Garage}/γ$?', unit: 'm', answer: G.garLen, tol: tolOf(G.garLen),
            checks: [{ test: v => Math.abs(v - Lg) < .02, msg: 'Für den Fahrer bewegt sich die Garage – sie ist kontrahiert.' }, { test: v => near(v, Lg * g), msg: 'Durch $γ$, nicht mal $γ$.' }],
            hint: 'Längenkontraktion der Garage.', solution: `$L_{Garage}/γ = \\frac{${Lg}\\,\\text{m}}{${f3(g)}} = ${f2(G.garLen)}$ m.`,
            explain: `$${f2(G.garLen)}$ m $< ${Lc}$ m: Im Autosystem passt das Auto nie hinein.`, sum: `Garage im Autosystem: $${f2(G.garLen)}$ m (passt nie)` },
          { step: 4, type: 'num', q: 'Im Autosystem öffnet die Ausfahrt (E2), **bevor** die Einfahrt schließt (E1). Um wie viel früher? $(L_{Auto} − L_{Garage}/γ)/v$, in ns', unit: 'ns', answer: ahead, tol: tolOf(ahead, .03, .05),
            checks: [{ test: v => near(v, ns(G.dt), .03, .05), msg: 'Das ist die Zeit im Garagensystem.' }, { test: v => near(v, ahead * 1e-9, .05, 0), msg: 'Das ist die Zeit in Sekunden ohne Einheit. Schreib „s“ dazu oder rechne in ns um.' }],
            hint: 'Im Autosystem: Garage kurz, Auto lang.', solution: `$t′_{E1} − t′_{E2} = \\frac{${Lc}\\,\\text{m} − ${f2(G.garLen)}\\,\\text{m}}{${vTxt}\\,\\text{m/s}} = ${W4.num(ahead, 2)}$ ns.`, sum: `E2 $${W4.num(ahead, 2)}$ ns vor E1 (Autosystem)` },
          { step: 5, type: 'mc', q: 'Garage: „E1 vor E2, kurz sind beide Tore zu.“ Fahrer: „E2 vor E1, nie sind beide zu.“ Wer hat recht?',
            opts: [
              { t: 'Beide: „Beide Tore gleichzeitig zu“ gilt nur im Garagensystem.', ok: true, why: `Genau. Die Reihenfolge von E1 und E2 darf kippen: Im Garagensystem ist $Δx = ${Lg}$ m, aber $c·Δt = ${f2(G.cdt)}$ m. Kein Signal kommt von E1 rechtzeitig zu E2, also gibt es keine feste Reihenfolge. Messbar und in beiden Systemen gleich: Kein Tor trifft das Auto.` },
              { t: 'Die Garage, denn sie ruht, und nur ihr System ist richtig.', why: 'Kein Inertialsystem ist ausgezeichnet. Der Fahrer darf genauso rechnen.' },
              { t: 'Der Fahrer, denn nur das Auto hat seine volle Eigenlänge.', why: 'Die Garage hat ihre Eigenlänge auch, im Garagensystem. Beide Rechnungen stimmen.' }
            ], hint: 'Scheinbarer Widerspruch ⇒ such nach der Gleichzeitigkeit.', sum: 'Beide haben recht' }
        ]
      };
    }
  };
  const ORDER = ['trip', 'station', 'twins', 'garage'];
  /** Reihenfolge der vier Aufgaben aus dem Startwert */
  function orderFor(seed) {
    const rng = W4.rng(seed ^ 0x5bd1e995);
    const o = ORDER.slice();
    for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
    return o;
  }
  const build = (seed, ti) => TEMPLATES[orderFor(seed)[ti]](W4.rng(seed + ti * 7919));
  /** Frage i einer Aufgabe: Bekanntes (Ergebnisse der Fragen davor) und die ganze Aufgabe für Claude */
  function cardText(task, i) {
    const it = task.items[i];
    // Bekanntes: in der Karte eine Liste (ein Ergebnis pro Zeile), für Claude mit „;“ getrennt – nie mit „·“ (liest sich als Produkt)
    const known = task.items.slice(0, i).map(x => x.sum).filter(Boolean);
    const taskText = `${plain(task.text)}${known.length ? ' Bekannt: ' + known.map(x => plain(x)).join('; ') + '.' : ''} ${plain(it.q)}`;
    return { it, known, taskText };
  }

  /* ---------- Wiederholung (Welt 10): Rechenschritte als Zufallsaufgaben ----------
     Je Vorlage ein Generator: dieselbe Vorlage wie im Modus, jeder Aufruf mit neuen Zahlen. Gezogen wird
     einer der Rechenschritte unten (Index in items), mit Aufgabentext und Bekanntem wie auf der Karte. */
  const DRILL = { trip: [4, 5], station: [3, 4], twins: [4, 5], garage: [3, 4] };
  const drill = key => () => {
    const rng = W4.rng(Math.floor(Math.random() * 1e9));
    const task = TEMPLATES[key](rng);
    const list = DRILL[key];
    const { it, known, taskText } = cardText(task, list[Math.floor(rng() * list.length)]);
    return {
      q: `${task.text}<br>${known.length ? `**Bekannt:** ${known.join('; ')}.<br>` : ''}${it.q}`,
      label: task.std ? `${task.title} · Standardbeispiel` : task.title,
      unit: it.unit, answer: it.answer, tol: it.tol, checks: it.checks, hint: it.hint, solution: it.solution, explain: it.explain || '', task: taskText
    };
  };
  const REVIEW_NUM = Object.keys(DRILL).map(key => ({ m: 'rezept', key, gen: drill(key) }));
  W4.recipeTasks = { TEMPLATES, ORDER, orderFor, build, cardText, DRILL, REVIEW_NUM };

  const SITUATION = 'Verknüpfungsaufgaben der speziellen Relativitätstheorie nach einem Rezept: Systeme festlegen, Eigenzeit und Eigenlänge finden, γ berechnen, in einem System rechnen, im anderen System gegenprüfen, bei einem scheinbaren Widerspruch nach der Relativität der Gleichzeitigkeit suchen.';

  registerMode('w4', 'rezept', (root, ctx) => {
    const KEY = 'w4/rezept';
    const P0 = Store.data.parts[KEY] || {};
    // Altstand bis 1.4.0: { run, rN: { seed, t, s, i, m } } – Aufgabe und Fehler übernehmen, die Aufgabe beginnt neu.
    // Achtung: Den Schlüssel „t“ setzt Store.save als Zeitstempel, darum heißt die Aufgabe hier „task“.
    const old = Number.isInteger(P0.run) ? P0['r' + P0.run] : null;
    const sv = old && Number.isFinite(old.seed) ? { seed: old.seed, task: old.t, n: 0, m: old.m } : P0;
    const hasSaved = Number.isFinite(sv.seed);
    const int = x => (Number.isInteger(x) ? x : 0);
    let seed = hasSaved ? sv.seed : Math.floor(Math.random() * 1e9);
    let ti = clamp(int(sv.task), 0, ORDER.length - 1), n = Math.max(0, int(sv.n)), at = sv.at, mistakes = Math.max(0, int(sv.m));
    let finished = false, task = null, F = null;

    const card = h('aside', { class: 'note recipe-card', 'aria-label': 'Rezept' });
    const head = h('div', { class: 'w4-head' });
    const tally = h('span', { class: 'muted' });
    const box = h('div', { class: 'stack' });
    root.append(
      profSays('Jede Verknüpfungsaufgabe geht nach demselben **Rezept**. Ich prüfe jeden Schritt einzeln, eine Frage pro Seite. In jeder Karte stehen die Aufgabe und alles, was du schon herausgefunden hast. Rechne bei Reisen mit Lichtjahren und Jahren, dann ist $c = 1$.', { scale: 2 }),
      h('div', { class: 'recipe-layout' }, card, h('div', { class: 'stack' }, head, box)),
      why('**Warum ein Rezept?** Bei Verknüpfungsaufgaben verheddert man sich, wenn man zwischen den Systemen hin- und herspringt (zum Beispiel Erdzeit mit der kontrahierten Strecke). Darum: **ein** System komplett durchrechnen, dann im anderen gegenprüfen. Stimmen die messbaren Ergebnisse überein, ist die Rechnung richtig. Sieht es widersprüchlich aus, steckt fast immer die Relativität der Gleichzeitigkeit dahinter (Welt 3).', 'Warum ein Rezept?'));
    ctx.setHelp({ task: SITUATION, answer: '', feedback: '', values: {} });
    const showTally = () => W4.tally(tally, mistakes);

    function persist() {
      if (finished) return; // nach dem Abschluss leer: beim nächsten Mal neue Zahlen
      Store.data.parts[KEY] = { seed, task: ti, n, at: Number.isInteger(at) ? at : 0, m: mistakes };
      Store.save();
    }
    /** Rezeptkarte: Der Schritt der gezeigten Frage leuchtet, fertige Schritte sind abgehakt */
    function drawCard(shown, all = false) {
      const items = task ? task.items : [];
      const cur = !all && items[shown] ? items[shown].step : -1;
      card.innerHTML = '';
      card.append(h('h3', { class: 'ink' }, 'Rezept'),
        h('ol', { class: 'recipe-steps' }, ...W4.RECIPE.map((s, k) => {
          const mine = items.map((it, i) => (it.step === k ? i : -1)).filter(i => i >= 0);
          const done = all || (mine.length > 0 && mine.every(i => i < n));
          return h('li', { class: k === cur ? 'now' : done ? 'done' : '' }, h('span', { class: 'rn', 'aria-hidden': 'true' }, String(k + 1)), h('span', { class: 'rt', html: rich(s) }));
        })));
    }
    function drawHead() {
      head.innerHTML = '';
      head.append(h('span', { class: 'pixel' }, `Aufgabe ${ti + 1} von ${ORDER.length}`), h('h3', {}, task.title),
        ...(task.std ? [h('span', { class: 'std-badge' }, 'Standardbeispiel')] : []), tally);
    }
    /** Frage i der aktuellen Aufgabe: Situation + Bekanntes + Frage auf einer Karte */
    function make(i, done, next) {
      const { it, known, taskText } = cardText(task, i);
      const label = `Rezept-Schritt ${it.step + 1}: ${W4.RECIPE_LBL[it.step]}`;
      const onDone = () => next();
      const el = it.type === 'mc'
        ? mcq({ q: it.q, label, opts: it.opts, hint: it.hint, task: taskText, done, onDone })
        : numq({ q: it.q, label, unit: it.unit, answer: it.answer, tol: it.tol, checks: it.checks, hint: it.hint, solution: it.solution, explain: it.explain || '', task: taskText, done, onDone });
      W4.scene(el, task.title, task.text + (known.length ? `<span class="w4-known-h">Bekannt:</span><ul class="w4-known">${known.map(x => `<li>${x}</li>`).join('')}</ul>` : ''));
      askCtx(el, { lab: false }, false);
      // Fehlversuche sofort zählen und speichern: Neuladen vor dem Lösen löscht sie nicht
      if (!done) liveMiss(el, d => { mistakes += d; showTally(); persist(); });
      return el;
    }
    function startTask() {
      task = build(seed, ti);
      box.innerHTML = '';
      drawHead();
      F = qFlow({
        label: 'Frage', total: task.items.length, solved: n, at, make,
        save: o => { n = o.n; at = o.at; persist(); drawCard(o.at); },
        onAll: last => {
          drawCard(-1, true);
          const lastTask = ti === ORDER.length - 1;
          const btn = h('button', { class: 'btn primary', type: 'button' }, lastTask ? 'Fertig' : 'Nächste Aufgabe');
          btn.addEventListener('click', () => {
            if (finished) return;
            Sound.play('click');
            if (lastTask) { finish(); return; }
            ti++; n = 0; at = 0; persist();
            startTask();
            head.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
          });
          last.add(h('div', { class: 'note', html: rich(`**Aufgabe ${ti + 1} komplett!** Alle sechs Schritte erledigt, die Gegenprobe bestätigt das Ergebnis.`) }), h('div', { class: 'row' }, btn));
        }
      });
      box.append(F.el);
      drawCard(F.st.index);
      persist(); // Startwert sofort merken: gleiche Zahlen nach dem Neuladen
    }
    function finish() {
      finished = true;
      ctx.finish(starsFrom(mistakes, 2, 6), `Rezept-Trainer geschafft! ${mistakes ? (mistakes === 1 ? 'Insgesamt ein Fehlversuch.' : `Insgesamt ${mistakes} Fehlversuche.`) : 'Alle Schritte auf Anhieb.'} Das Rezept sitzt.`);
      Progress.clearPart('w4', 'rezept');
      doneScreen();
    }
    function doneScreen() {
      task = null;
      drawCard(-1, true);
      head.innerHTML = '';
      box.innerHTML = '';
      box.append(h('div', { class: 'sheet lined stack-s' },
        h('h2', { class: 'ink' }, 'Alle vier Aufgaben gelöst!'),
        h('p', {}, 'Mit neuen Zahlen geht es nochmal: Sternreise, Station, Zwillinge und Garage in neuer Reihenfolge.'),
        h('button', { class: 'btn primary', type: 'button', onclick: () => { Sound.play('click'); restart(); } }, 'Neu starten mit anderen Zahlen')));
    }
    function restart() {
      seed = Math.floor(Math.random() * 1e9);
      ti = 0; n = 0; at = 0; mistakes = 0; finished = false;
      persist(); showTally(); startTask();
      head.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
    }

    showTally();
    if (!hasSaved && ctx.done()) doneScreen(); else startTask();
  });

  if (typeof registerReview === 'function') registerReview('w4', { num: REVIEW_NUM });
})();
