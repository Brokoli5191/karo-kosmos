'use strict';
/* =====================================================================
   Welt 6 · Modus 6: Sehen-oder-Messen-Detektiv
   Sechs Falltypen mit Zufallszahlen: Foto, Marken, Teleskop, Uhrenkette,
   Jupitermond, blinkende Borduhr. Erst zuordnen (gesehen oder gemessen,
   welcher Effekt?), dann rechnen. Gegen die vier Fallen der Welt.
   ===================================================================== */
(() => {
  const K = W6Kit, S = KKSeen;
  const tx = (x, d = 2) => fmt(x, d).replace(',', '{,}');
  const big = x => fmtSig(x, 3); // 750 000 · 2,4·10⁶

  const CASES = {
    photo: c => {
      const text = `Ein Stab steht quer zu seiner Flugrichtung und fliegt mit $v = ${tx(c.beta)}\\,c$ direkt auf eine Kamera zu. Im Moment des Fotos ist seine Mitte (gemessen im System der Kamera) $${big(c.x)}$ km entfernt. Auf dem Foto wirkt der Stab nach hinten gebogen.`;
      return {
        title: 'Das gebogene Foto',
        cls: { q: `${text} Was zeigt das Foto?`, opts: [
          { t: 'Gesehen: einen Laufzeiteffekt, das Licht der Enden flog früher los.', ok: true, why: 'Ein Foto zeigt Licht, das gleichzeitig ankommt. Von den Enden flog es früher los, als der Stab noch weiter weg war. Gemessen ist der Stab gerade.' },
          { t: 'Gemessen: die Längenkontraktion des Stabs in Bewegungsrichtung.', why: 'Der Stab steht quer zur Bewegung, da gibt es keine Kontraktion. Und ein Foto ist keine Messung mit gleichzeitigen Markierungen.' },
          { t: 'Gesehen: Die Kameralinse verzerrt schnelle Objekte, je schneller, desto stärker.', why: 'Die Linse hat damit nichts zu tun. Gesehen wird Licht, das gleichzeitig ankommt: Von den Enden flog es früher los, als der Stab noch weiter weg war.' }
        ], hint: 'Ein Foto zeigt Licht, das gleichzeitig ankommt.' },
        calc: { q: `${text} In welcher Entfernung erscheint die Stabmitte auf dem Foto? (in km)`, unit: 'km', answer: c.answer, rel: .02,
          checks: [
            { test: v => Math.abs(v - c.x) < c.x * .02, msg: 'Das ist die **gemessene** Entfernung. Gesehen wird Licht, das losflog, als der Stab weiter weg war: $\\frac{x}{1 − v/c}$.' },
            { test: v => Math.abs(v - c.x / (1 + c.beta)) < c.x * .02, msg: '$\\frac{x}{1 + v/c}$ passt nicht: Beim Anflug war die Mitte beim Aussenden **weiter** weg, also $\\frac{x}{1 − v/c}$.' },
            { test: v => Math.abs(v - c.x * S.gammaBeta(c.beta)) < c.x * .02, msg: '$γ$ hat mit der gesehenen Lage nichts zu tun. Für die Mitte gilt $c·τ = x + v·τ$, also gesehen bei $\\frac{x}{1 − v/c}$.' }
          ],
          hint: 'Für die Mitte: $c·τ = x + v·τ$ ⇒ gesehen bei $x + v·τ = \\frac{x}{1 − v/c}$.',
          solution: `$x_{gesehen} = \\frac{x}{1 − v/c} = \\frac{${big(c.x)}\\,\\text{km}}{1 − ${tx(c.beta)}} = \\frac{${big(c.x)}\\,\\text{km}}{${tx(1 - c.beta)}} ≈ ${big(c.answer)}\\,\\text{km}$.`,
          explain: 'Gesehen weiter weg als gemessen: ein reiner Laufzeiteffekt.' }
      };
    },
    marks: c => {
      const text = `Ein Zug (in Ruhe $L_0 = ${c.L0}$ m lang) fährt mit $v = ${tx(c.beta)}\\,c$ an einem Bahnsteig vorbei. Zwei Helfer am Bahnsteig markieren **gleichzeitig** (nach synchronisierten Bahnsteiguhren) Anfang und Ende des Zugs am Bahnsteig und messen danach den Abstand der Marken.`;
      return {
        title: 'Zwei Marken am Bahnsteig',
        cls: { q: `${text} Was ist das?`, opts: [
          { t: 'Gemessen: Längenkontraktion, die Marken liegen $\\frac{L_0}{γ}$ auseinander.', ok: true, why: 'Gleichzeitige Markierungen im eigenen Inertialsystem: eine Messung. Ergebnis: $L = \\frac{L_0}{γ}$.' },
          { t: 'Gesehen: ein Laufzeiteffekt, weil das Licht vom Zugende länger zum Bahnsteig braucht.', why: 'Hier schaut niemand auf das Licht: Die Marken werden direkt am Zug gesetzt, zur selben Bahnsteigzeit. Das ist eine Messung.' },
          { t: 'Gemessen: keine Kontraktion, die Marken liegen genau $L_0$ auseinander.', why: 'Für den Bahnsteig bewegt sich der Zug. Gleichzeitig markiert ist er dort kürzer: $L = \\frac{L_0}{γ}$. Die Länge $L_0$ misst nur, wer mit dem Zug mitfährt.' }
        ], hint: 'Gleichzeitig markiert, direkt vor Ort: messen oder sehen?' },
        calc: { q: `${text} Welchen Abstand haben die beiden Marken? (in m)`, unit: 'm', answer: c.answer, rel: .02,
          checks: [
            { test: v => Math.abs(v - c.L0) < c.L0 * .01, msg: 'Das ist die Eigenlänge $L_0$ (im Zugsystem). Für den Bahnsteig ist der Zug bewegt und gemessen kürzer.' },
            { test: v => Math.abs(v - c.L0 * c.gamma) < c.L0 * c.gamma * .02, msg: 'Mal $γ$ ist falsch herum. Bewegte Längen sind kürzer: $L = \\frac{L_0}{γ}$.' }
          ],
          hint: '$γ = \\frac{1}{\\sqrt{1 − v^2/c^2}}$, dann $L = \\frac{L_0}{γ}$.',
          solution: `$γ = \\frac{1}{\\sqrt{1 − ${tx(c.beta)}^2}} ≈ ${tx(c.gamma, 3)}$, $L = \\frac{${c.L0}\\,\\text{m}}{${tx(c.gamma, 3)}} ≈ ${tx(c.answer, 1)}\\,\\text{m}$.`,
          explain: 'Eine echte Messung, keine Täuschung: Die Marken liegen wirklich so weit auseinander.' }
      };
    },
    telescope: c => {
      const text = `Ein Teleskop fotografiert ein Raumschiff, das direkt auf die Erde zufliegt. Die Entfernungen sind bekannt. Aus den Bildern ergibt sich: Das Schiff kommt scheinbar mit $v_{schein} = ${tx(c.vs)}\\,c$ näher.`;
      return {
        title: 'Überlicht im Teleskop',
        cls: { q: `${text} Was steckt hinter dieser Überlicht-Geschwindigkeit?`, opts: [
          { t: 'Gesehen: Die Bilder kommen gestaucht an, das Schiff ist langsamer als Licht.', ok: true, why: 'Beim Anflug hat jedes spätere Bild einen kürzeren Lichtweg. Darum $v_{schein} = \\frac{v}{1 − v/c}$, obwohl $v < c$.' },
          { t: 'Gemessen: Das Raumschiff fliegt tatsächlich schneller als Licht.', why: 'Kein Körper erreicht $c$: Für $v → c$ wächst $γ$ über alle Grenzen. Die Überlicht-Geschwindigkeit ist nur gesehen.' },
          { t: 'Gesehen: Das Licht des Schiffs ist schneller als $c$, darum kommen die Bilder früher an.', why: 'Licht ist immer gleich schnell, $c$, egal wie schnell die Quelle fliegt. Die Bilder kommen dichter an, weil jedes spätere Bild einen kürzeren Weg hat.' }
        ], hint: 'Was passiert mit den Lichtwegen beim Anflug?' },
        calc: { q: `${text} Wie schnell fliegt es wirklich? (in Vielfachen von $c$)`, unit: '$c$', answer: c.answer, rel: .02,
          checks: [
            { test: v => Math.abs(v - c.vs) < .01, msg: 'Das ist die **scheinbare** Geschwindigkeit. Echt ist sie kleiner als $c$.' },
            { test: v => Math.abs(v - 1 / c.vs) < .01, msg: 'Nur der Kehrwert reicht nicht. Forme $v_{schein}·(1 − \\frac{v}{c}) = v$ nach $v$ um.' },
            { test: v => v >= 1 || v < 0, msg: 'Das kann keine echte Geschwindigkeit sein. Aus $v_{schein} = \\frac{v}{1 − v/c}$ folgt $\\frac{v}{c} = \\frac{v_{schein}/c}{1 + v_{schein}/c}$.' }
          ],
          hint: '$v_{schein}·(1 − \\frac{v}{c}) = v$ nach $v$ auflösen.',
          solution: `$\\frac{v}{c} = \\frac{v_{schein}/c}{1 + v_{schein}/c} = \\frac{${tx(c.vs)}}{1 + ${tx(c.vs)}} ≈ ${tx(c.answer, 3)}$, also $v ≈ ${tx(c.answer, 3)}\\,c$.`,
          explain: 'Echt langsamer als Licht, gesehen schneller: ein Laufzeiteffekt.' }
      };
    },
    clocks: c => {
      const text = `Eine Raumsonde fliegt mit $v = ${tx(c.beta)}\\,c$ an einer langen Kette von Uhren vorbei, die im Sonnensystem ruhen und dort synchronisiert sind. Die Sonde sendet zwei Funksignale, ihre Borduhr zeigt dazwischen $Δt_0 = ${c.dt0}$ h. Jedes Senden wird direkt von der Uhr der Kette gestempelt, an der die Sonde gerade vorbeifliegt.`;
      return {
        title: 'Die Uhrenkette',
        cls: { q: `${text} Was zeigen die beiden Stempel der Kette?`, opts: [
          { t: 'Gemessen: Zeitdilatation, die Stempel liegen $γ·Δt_0$ auseinander.', ok: true, why: 'Uhren direkt vor Ort, im eigenen System synchronisiert, keine Laufzeit: eine Messung. Die Borduhr misst die Eigenzeit $Δt_0$, die Kette die längere Zeit $γ·Δt_0$.' },
          { t: 'Gesehen: einen Laufzeiteffekt, weil die Funksignale verschieden weit fliegen.', why: 'Gestempelt wird direkt am Ort der Sonde, es gibt keine Laufzeit herauszurechnen.' },
          { t: 'Gemessen: genau $Δt_0$ wie an Bord, denn beide Uhren gehen gleich schnell.', why: 'Zeit ist nicht absolut: Für die Kette bewegt sich die Borduhr, also misst die Kette die längere Zeit $γ·Δt_0$.' }
        ], hint: 'Uhren direkt vor Ort: messen oder sehen?' },
        calc: { q: `${text} Wie viele Stunden liegen laut den Uhren der Kette zwischen den beiden Signalen?`, unit: 'h', answer: c.answer, rel: .02,
          checks: [
            { test: v => Math.abs(v - c.dt0) < c.dt0 * .01, msg: 'Das ist die Eigenzeit der Borduhr. Die Kette misst die längere Zeit $γ·Δt_0$.' },
            { test: v => Math.abs(v - c.dt0 / c.gamma) < c.dt0 / c.gamma * .02, msg: 'Durch $γ$ ist falsch herum: Für wen sich die Uhr bewegt, der misst die längere Zeit, also $γ·Δt_0$.' },
            { test: v => Math.abs(v - S.seenTick(c.dt0, c.beta)) < c.dt0 * .02, msg: 'Das wäre der **gesehene** Abstand bei einem Anflug. Hier stempeln Uhren direkt vor Ort: $γ·Δt_0$.' }
          ],
          hint: '$Δt = γ·Δt_0$ mit $γ = \\frac{1}{\\sqrt{1 − v^2/c^2}}$.',
          solution: `$γ ≈ ${tx(c.gamma, 3)}$, $Δt = γ·Δt_0 ≈ ${tx(c.gamma, 3)}·${c.dt0}\\,\\text{h} ≈ ${tx(c.answer, 2)}\\,\\text{h}$.`,
          explain: 'Gemessen mit Uhren vor Ort: Zeitdilatation, kein Laufzeiteffekt.' }
      };
    },
    jupiter: c => {
      const text = `Jupiter ist gerade $${tx(c.dkm / 1e8, 1)}·10^{8}$ km von der Erde entfernt. Durch ein Teleskop siehst du, wie sein Mond Io im Schatten des Jupiters verschwindet. ($c = 3·10^{8}$ m/s)`;
      return {
        title: 'Der Jupitermond',
        cls: { q: `${text} Wann ist das wirklich passiert?`, opts: [
          { t: 'Früher: Das Licht war $t = \\frac{s}{c}$ unterwegs, das Bild ist schon alt.', ok: true, why: 'Alles, was man sieht, ist in der Vergangenheit passiert (IMG_45843). Ole Rømer schloss 1676 aus solchen Verspätungen der Io-Verfinsterungen, dass Licht Zeit braucht.' },
          { t: 'Genau jetzt, denn ich sehe es ja in diesem Moment durch das Teleskop passieren.', why: 'Du siehst Licht, das jetzt ankommt. Losgeschickt wurde es vor $\\frac{s}{c}$, also viele Minuten früher.' },
          { t: 'Später: Das Licht des Ereignisses braucht ja erst noch Zeit bis zu mir.', why: 'Das Licht ist schon da, sonst würdest du nichts sehen. Es war unterwegs, also ist das Ereignis **früher** passiert.' }
        ], hint: 'Was ich sehe, ist Licht, das schon unterwegs war.' },
        calc: { q: `${text} Wie viele Minuten bevor du es siehst, ist es passiert?`, unit: 'min', answer: c.answer, rel: .02,
          checks: [
            { test: v => Math.abs(v - c.answer * 60) < c.answer * 60 * .02, msg: 'Das sind Sekunden. Gefragt ist in Minuten: durch 60.' },
            { test: v => Math.abs(v - c.answer / 1000) < c.answer / 1000 * .05 || Math.abs(v - c.answer * 60 / 1000) < c.answer * 60 / 1000 * .05, msg: 'Einheiten: km in m umrechnen (mal 1000), bevor du durch $c = 3·10^8$ m/s teilst.' }
          ],
          hint: '$t = \\frac{s}{c}$ mit $s$ in m, dann Sekunden in Minuten.',
          solution: `$t = \\frac{s}{c} = \\frac{${tx(c.dkm / 1e8, 1)}·10^{11}\\,\\text{m}}{3·10^{8}\\,\\text{m/s}} = ${tx(c.answer * 60, 0)}\\,\\text{s} ≈ ${tx(c.answer, 1)}\\,\\text{min}$.`,
          explain: 'Je weiter weg, desto weiter in der Vergangenheit: Jupiter sehen wir immer mit einer guten halben bis knapp einer Stunde Verspätung.' }
      };
    },
    blink: c => {
      const text = `Zweistein fliegt mit $v = ${tx(c.beta)}\\,c$ ($γ ≈ ${tx(c.gamma, 3)}$) direkt auf Einstein zu. An Bord blinkt jede Stunde eine Lampe (Eigenzeit $Δt_0 = 60$ min). Einstein schaut mit einem Teleskop zu und stoppt die Zeit zwischen zwei Blitzen, die bei ihm ankommen.`;
      return {
        title: 'Die blinkende Borduhr',
        cls: { q: `${text} Welche Aussage stimmt?`, opts: [
          { t: 'Gemessen liegen die Blitze $γ·60$ min auseinander, gesehen weniger.', ok: true, why: 'Zwei Effekte: Gemessen (Zeitdilatation) $γ·60$ min, gesehen kommen die Blitze beim Anflug gestaucht an: mal $(1 − v/c)$.' },
          { t: 'Einstein sieht die Blitze genau im gemessenen Abstand $γ·60$ min.', why: 'So liegen sie **gemessen** auseinander. Beim Anflug hat jeder Blitz einen kürzeren Weg, darum kommen sie dichter an.' },
          { t: 'Gemessen und gesehen liegen die Blitze $\\frac{60}{γ}$ min auseinander.', why: 'Durch $γ$ ist die falsche Richtung: Gemessen geht die bewegte Uhr langsamer ($γ·60$ min). Gesehen kommt dann der Faktor $(1 − v/c)$ dazu.' }
        ], hint: 'Erst messen (Zeitdilatation), dann sehen (Laufzeit).' },
        calc: { q: `${text} Wie viele Minuten liegen zwischen zwei Blitzen, die Einstein **sieht**?`, unit: 'min', answer: c.answer, rel: .02,
          checks: [
            { test: v => Math.abs(v - c.measured) < c.measured * .02, msg: 'Das ist der **gemessene** Abstand $γ·60$ min. Beim Anflug kommen die Blitze gestaucht an: mal $(1 − v/c)$.' },
            { test: v => Math.abs(v - 60 * (1 - c.beta)) < 60 * (1 - c.beta) * .02, msg: 'Die Zeitdilatation fehlt: erst $γ·60$ min, dann mal $(1 − v/c)$.' },
            { test: v => Math.abs(v - 60) < .3, msg: '60 min ist die Eigenzeit an Bord. Gefragt ist, was Einstein sieht.' }
          ],
          hint: '$γ·60\\,\\text{min}·(1 − v/c)$.',
          solution: `$Δt_{sehen} = γ·60\\,\\text{min}·(1 − ${tx(c.beta)}) ≈ ${tx(c.measured, 2)}\\,\\text{min}·${tx(1 - c.beta)} ≈ ${tx(c.answer, 2)}\\,\\text{min}$.`,
          explain: 'Gesehen geht die Borduhr beim Anflug schneller, obwohl sie gemessen langsamer geht.' }
      };
    }
  };

  registerMode('w6', 'detektiv', (root, ctx) => {
    let seed = 0;
    // Zufallsfälle: Nach dem Abschluss beginnt immer ein frischer Durchgang mit neuen Zahlen
    const P = K.part('detektiv', ctx, { review: false, extra: () => ({ seed }) });
    const st = P.st;
    seed = P.has && Number.isInteger(P.sv.seed) ? P.sv.seed : Math.floor(Math.random() * 1e9);
    // Reihenfolge der Falltypen und alle Zahlen hängen nur am gespeicherten seed (Neuladen ändert nichts)
    const rng = S.mulberry32(seed);
    const types = S.DETECTIVE_TYPES.slice();
    for (let i = types.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [types[i], types[j]] = [types[j], types[i]]; }
    const cases = types.map(t => CASES[t](S.genDetective(t, rng)));
    const defs = [];
    cases.forEach((c, k) => {
      defs.push(Object.assign({ type: 'mcq', label: `Fall ${k + 1}: ${c.title} · zuordnen` }, c.cls));
      defs.push(Object.assign({ type: 'numq', label: `Fall ${k + 1}: ${c.title} · rechnen` }, c.calc));
    });
    ctx.setHelp({ task: 'Fälle zur Frage „gesehen oder gemessen?“: zuerst zuordnen, ob eine Beobachtung gesehen ist (Lichtlaufzeit) oder gemessen (Relativitätseffekt), dann rechnen.' });
    root.append(
      profSays('Sechs Fälle, eine Frage: **gesehen oder gemessen?** Gesehen ist Licht, das gleichzeitig beim Auge ankommt. Gemessen wird mit Uhren und Marken direkt vor Ort, gleichzeitig im eigenen Inertialsystem. Erst zuordnen, dann rechnen.', { scale: 2, who: 'Einstein', sprite: 'einstein' }),
      K.series({
        label: 'Frage', defs, P, again: 'Neue Fälle mit anderen Zahlen',
        onAll: () => {
          const m = K.mistakesOf(st);
          ctx.finish(starsFrom(m, 2, 5), `Detektiv-Arbeit geschafft! ${missText(m)} Du trennst jetzt sauber: gesehen oder gemessen?`);
          P.end();
        }
      }).el,
      why('**Gesehen** (Laufzeiteffekte): Fotos, Teleskopbilder, was beim Auge ankommt. Typisch: gebogener Stab, scheinbare Überlichtgeschwindigkeit, „das Bild ist alt“, die beim Anflug schneller tickende Uhr.<br>**Gemessen** (Relativität): gleichzeitige Marken, Uhren vor Ort. Typisch: Längenkontraktion $L = \\frac{L_0}{γ}$, Zeitdilatation $Δt = γ·Δt_0$.<br>Beides kann zusammenkommen: Die blinkende Borduhr geht gemessen langsamer und wird beim Anflug trotzdem schneller gesehen.', 'Gesehen oder gemessen?'));
    P.save();
  });

  /* Wiederholung (Welt 10): die Rechenaufgabe jedes Falltyps als Generator (dieselben CASES, dieselbe Ziehung
     KKSeen.genDetective, je Aufruf neue Zahlen). Die Zuordnungsfragen tragen Zufallszahlen im Text; für mcq gibt es
     keinen Generator, darum bleiben sie im Modus. */
  if (typeof registerReview === 'function') registerReview('w6', {
    num: S.DETECTIVE_TYPES.map(t => ({ m: 'detektiv', key: t, gen: () => CASES[t](S.genDetective(t, Math.random)).calc }))
  });
})();
