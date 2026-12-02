'use strict';
/* =====================================================================
   Welt 5 · Modus 8: Fehlerjagd
   In jeder Karte ist genau eine Zeile falsch (Position gemischt). Erst die
   falsche Zeile antippen, dann begründen. Jede Zeile hat ihre eigene
   Begründung. Fallen: c beim Schall, Vorzeichen, „immer höher“,
   „lauter = höher“, Licht mit der Schallformel, z ≈ v/c bei großem v …
   ===================================================================== */
(() => {
  const ITEMS = [
    { title: 'Welches c?',
      lines: [
        { t: 'Rettung nähert sich: $f\' = f·\\frac{c}{c − v}$', ok: 'Stimmt: Die Quelle nähert sich, $c − v$ steht im Nenner, der Ton wird höher.' },
        { t: 'In der Schallformel ist $c$ die Schallgeschwindigkeit, rund 343 m/s.', ok: 'Stimmt: Schall breitet sich in Luft (20 °C) mit etwa 343 m/s aus.' },
        { t: 'Mit $f = 440$ Hz, $v = 30$ m/s und $c = 3·10^8$ m/s: $f\' ≈ 440{,}00004$ Hz.', wrong: true }
      ],
      reason: { opts: [
        { t: 'Für Schall ist $c ≈ 343$ m/s, richtig wäre $f\' ≈ 482$ Hz.', ok: true, why: '$f\' = 440\\,\\text{Hz}·\\frac{343}{313} ≈ 482{,}2$ Hz. Mit der Lichtgeschwindigkeit verschwindet der Effekt fast ganz – der häufigste Fehler.' },
        { t: '$v = 30$ m/s ist für eine Rettung viel zu schnell.', why: '30 m/s sind 108 km/h – für die Rettung auf der Autobahn ganz normal. Der Fehler ist das $c$.' },
        { t: 'Das stimmt, der Effekt ist beim Schall eben winzig.', why: 'Beim Schall ist der Effekt gut hörbar, hier fast 10 %. Winzig wird er nur, wenn man fälschlich die Lichtgeschwindigkeit einsetzt.' }
      ], hint: 'Welche Welle ist unterwegs, und wie schnell ist sie?' } },
    { title: 'Vorzeichen',
      lines: [
        { t: 'Quelle nähert sich: $f\' = f·\\frac{c}{c − v}$', ok: 'Stimmt: Beim Nähern wird der Nenner kleiner, der Ton höher.' },
        { t: 'Quelle entfernt sich: $f\' = f·\\frac{c}{c − v}$', wrong: true },
        { t: 'Beobachter nähert sich: $f\' = f·\\frac{c + v}{c}$', ok: 'Stimmt: Der Beobachter fährt den Wellenbergen entgegen, sie kommen relativ zu ihm mit $c + v$ an.' }
      ],
      reason: { opts: [
        { t: 'Beim Entfernen wird der Ton tiefer: richtig ist $f\' = f·\\frac{c}{c + v}$.', ok: true, why: 'Mit $c − v$ im Nenner würde der Ton höher – das passt nur zum Nähern. Kontrolle: Entfernen ⇒ tiefer.' },
        { t: 'Beim Entfernen gilt die Formel $f\' = f·\\frac{c − v}{c}$.', why: 'Das ist die Formel, wenn sich der **Beobachter** entfernt. Hier entfernt sich die Quelle: $f\' = f·\\frac{c}{c + v}$.' },
        { t: 'Beim Entfernen ändert sich die Frequenz überhaupt nicht.', why: 'Doch: Hinter der Quelle sind die Wellenberge auseinandergezogen, der Ton ist tiefer.' }
      ], hint: 'Entfernen ⇒ tiefer. Welcher Nenner macht $f\'$ kleiner?' } },
    { title: 'Konstante Annäherung',
      lines: [
        { t: 'Fährt die Rettung mit konstanter Geschwindigkeit auf mich zu, wird der Ton immer höher.', wrong: true },
        { t: 'Beim Vorbeifahren fällt der Ton von höher auf tiefer als der Originalton.', ok: 'Stimmt: Vorher nähert sich die Quelle ($\\frac{c}{c − v}$), nachher entfernt sie sich ($\\frac{c}{c + v}$).' },
        { t: 'Die Tonhöhe hängt davon ab, wie schnell die Quelle auf mich zukommt.', ok: 'Stimmt: $f\' = f·\\frac{c}{c − v}$ enthält nur $v$, nicht den Abstand.' }
      ],
      reason: { opts: [
        { t: 'Bei konstantem $v$ bleibt $λ\'$ gleich: Der Ton bleibt gleichbleibend höher.', ok: true, why: 'Genau. Was beim Näherkommen zunimmt, ist die Lautstärke, nicht die Tonhöhe.' },
        { t: 'Der Ton wird immer tiefer, je näher die Rettung kommt.', why: 'Beim Nähern ist der Ton höher als der Originalton – und er bleibt so, solange $v$ gleich bleibt.' },
        { t: 'Der Ton wird höher, aber erst nach dem Vorbeifahren.', why: 'Nach dem Vorbeifahren entfernt sich die Rettung: Der Ton ist dann tiefer.' }
      ], hint: 'Hängt $λ\' = \\frac{c − v}{f}$ vom Abstand ab?' } },
    { title: 'Lauter oder höher?',
      lines: [
        { t: 'Je näher die Rettung kommt, desto lauter wird sie.', ok: 'Stimmt: Die Amplitude wächst, wenn der Abstand kleiner wird.' },
        { t: 'Weil sie lauter wird, wird ihr Ton beim Näherkommen auch höher.', wrong: true },
        { t: 'Die Tonhöhe ist die Frequenz, die Lautstärke die Amplitude.', ok: 'Stimmt: zwei verschiedene Eigenschaften einer Schallwelle.' }
      ],
      reason: { opts: [
        { t: 'Lautstärke und Tonhöhe sind verschiedene Größen: lauter heißt nicht höher.', ok: true, why: 'Die Lautstärke hängt vom Abstand ab, die Tonhöhe von der Geschwindigkeit zu dir hin. Bei konstantem $v$ wird es lauter, aber nicht höher.' },
        { t: 'Der Ton wird beim Näherkommen leiser, nicht lauter.', why: 'Lauter wird er schon – das hat aber mit der Tonhöhe nichts zu tun.' },
        { t: 'Lauter wird der Ton erst nach dem Vorbeifahren.', why: 'Am lautesten ist es beim Vorbeifahren, danach wird es wieder leiser.' }
      ], hint: 'Was misst die Frequenz, was die Amplitude?' } },
    { title: 'Licht mit der Schallformel',
      lines: [
        { t: 'Licht hat kein Medium, es zählt nur die Relativgeschwindigkeit.', ok: 'Stimmt: Das zeigt das Michelson-Morley-Experiment (Welt 1).' },
        { t: 'Stern entfernt sich mit $0{,}6·c$: $λ\' = λ·\\frac{c + v}{c} = 1{,}6·λ$.', wrong: true },
        { t: 'Für Licht gilt $λ\' = λ·\\sqrt{\\frac{1 + v/c}{1 − v/c}}$, hier also $2·λ$.', ok: 'Stimmt: $\\sqrt{\\frac{1{,}6}{0{,}4}} = \\sqrt{4} = 2$.' }
      ],
      reason: { opts: [
        { t: 'Für Licht gilt die Formel mit Wurzel, sie enthält die Zeitdilatation.', ok: true, why: 'Die Schallformel kennt keine Zeitdilatation und unterscheidet Quelle und Beobachter. Für Licht: $λ\' = λ·\\sqrt{\\frac{1{,}6}{0{,}4}} = 2·λ$.' },
        { t: '$c$ müsste hier die Schallgeschwindigkeit 343 m/s sein.', why: 'Es geht um Licht: $c = 3·10^8$ m/s. Der Fehler ist die Schallformel.' },
        { t: 'Beim Entfernen wird $λ$ kürzer, nicht länger.', why: 'Entfernen heißt Rotverschiebung: $λ$ wird länger. Der Fehler ist die falsche Formel.' }
      ], hint: 'Welche Formel gilt für Licht?' } },
    { title: 'Medium beim Licht',
      lines: [
        { t: 'Licht braucht kein Medium, einen Äther gibt es nicht.', ok: 'Stimmt: Michelson und Morley fanden keinen Ätherwind (Welt 1).' },
        { t: 'Beim Licht kommt es darauf an, ob sich Quelle oder Beobachter gegenüber dem Äther bewegt.', wrong: true },
        { t: 'Die Lichtformel ist symmetrisch, nur die Relativgeschwindigkeit zählt.', ok: 'Stimmt: Quell- und Beobachterformel mit Zeitdilatation geben dasselbe.' }
      ],
      reason: { opts: [
        { t: 'Es gibt keinen Äther, also zählt nur die Relativgeschwindigkeit.', ok: true, why: 'Ohne Medium gibt es kein „gegenüber dem Medium“. Kein Experiment kann eine absolute Bewegung messen (Postulat 1).' },
        { t: 'Beim Licht zählt nur die Geschwindigkeit des Beobachters.', why: 'Quelle und Beobachter sind gleichberechtigt. Es zählt nur ihre Relativgeschwindigkeit.' },
        { t: 'Den Äther gibt es, er ist nur zu dünn, um ihn zu messen.', why: 'Das war einer der Rettungsversuche. Mit Einsteins Postulaten braucht es keinen Äther.' }
      ], hint: 'Erinnere dich an Michelson-Morley.' } },
    { title: 'Näherung z ≈ v/c',
      lines: [
        { t: '$z = \\frac{Δλ}{λ}$ ist positiv bei Rotverschiebung.', ok: 'Stimmt: $Δλ = λ\' − λ > 0$, wenn die Linien zu größeren Wellenlängen wandern.' },
        { t: 'Für $v ≪ c$ gilt $z ≈ \\frac{v}{c}$.', ok: 'Stimmt: Für kleine $v$ ist $\\sqrt{\\frac{1 + v/c}{1 − v/c}} ≈ 1 + \\frac{v}{c}$.' },
        { t: 'Ein Raumschiff zeigt $z = 2$, also entfernt es sich mit $v = z·c = 2·c$.', wrong: true }
      ],
      reason: { opts: [
        { t: '$z ≈ v/c$ gilt nur für $v ≪ c$; exakt folgt aus $z = 2$ nur $v = 0{,}8·c$.', ok: true, why: '$1 + z = 3 = \\sqrt{\\frac{1 + v/c}{1 − v/c}}$ ⇒ $9·(1 − β) = 1 + β$ ⇒ $β = 0{,}8$. Schneller als das Licht geht es nicht.' },
        { t: 'Die Formel $z = Δλ/λ$ gilt nur für Schall.', why: '$z = Δλ/λ$ ist gerade die Definition der Rotverschiebung beim Licht.' },
        { t: 'Bei $z = 2$ kommt das Raumschiff mit $2·c$ auf uns zu.', why: '$z > 0$ heißt Rotverschiebung, es entfernt sich. Und $2·c$ ist ohnehin unmöglich.' }
      ], hint: 'Wofür steht das „≈“?' } },
    { title: 'Rot und Blau',
      lines: [
        { t: 'Rotverschiebung heißt: Der Stern kommt auf uns zu.', wrong: true },
        { t: 'Rotverschiebung heißt: Die Wellenlängen werden größer.', ok: 'Stimmt: Rot liegt am langwelligen Ende des sichtbaren Spektrums.' },
        { t: 'Kommt ein Stern näher, sind seine Linien blauverschoben.', ok: 'Stimmt: Beim Nähern werden die Wellenlängen kürzer.' }
      ],
      reason: { opts: [
        { t: 'Rotverschiebung heißt längere Wellenlänge: Der Stern entfernt sich.', ok: true, why: 'Beim Entfernen werden die Wellenberge auseinandergezogen, die Wellenlänge wird größer, die Linien wandern Richtung Rot.' },
        { t: 'Rotverschiebung heißt, dass der Stern besonders heiß ist.', why: 'Die Farbe eines Sterns hängt von seiner Temperatur ab (Welt 7). Die Verschiebung der Linien kommt von der Bewegung.' },
        { t: 'Rot oder blau hängt nur von der Entfernung des Sterns ab.', why: 'Die Entfernung allein verschiebt keine Linien. Es zählt die Geschwindigkeit in Blickrichtung.' }
      ], hint: 'Rot = große Wellenlänge. Wann werden Wellenberge auseinandergezogen?' } },
    { title: 'Alle Linien gleich?',
      lines: [
        { t: 'Alle Linien werden um denselben Faktor $1 + z$ gestreckt.', ok: 'Stimmt: $λ\' = λ·(1 + z)$ für jede Linie.' },
        { t: 'Alle Linien verschieben sich um gleich viele Nanometer.', wrong: true },
        { t: 'Bei $z = 0{,}01$ wandert Hα (656,3 nm) um 6,56 nm, Hγ (434,0 nm) um 4,34 nm.', ok: 'Stimmt: $Δλ = z·λ$, also $0{,}01·656{,}3 ≈ 6{,}56$ nm und $0{,}01·434{,}0 = 4{,}34$ nm.' }
      ],
      reason: { opts: [
        { t: '$Δλ = z·λ$: Lange Wellenlängen verschieben sich in nm stärker.', ok: true, why: 'Gleiches $z$, aber verschiedenes $λ$: Hα wandert weiter als Hγ.' },
        { t: 'Nur die Hα-Linie wird verschoben, die anderen nicht.', why: 'Alle Linien desselben Sterns werden verschoben, alle um den Faktor $1 + z$.' },
        { t: 'Blaue Linien verschieben sich in nm stärker als rote.', why: 'Umgekehrt: $Δλ = z·λ$, rote (lange) Wellenlängen wandern in nm weiter.' }
      ], hint: '$λ\' = λ·(1 + z)$ ⇒ $Δλ = ?$' } },
    { title: 'Radar',
      lines: [
        { t: 'Das Auto empfängt die Welle als Beobachter, der sich auf das Gerät zubewegt.', ok: 'Stimmt: die erste Verschiebung.' },
        { t: 'Es wirft die Welle als Quelle zurück, die sich auf das Gerät zubewegt.', ok: 'Stimmt: die zweite Verschiebung.' },
        { t: 'Darum gilt für die Frequenzänderung $Δf ≈ \\frac{v}{c}·f$.', wrong: true }
      ],
      reason: { opts: [
        { t: 'Es sind zwei Verschiebungen: $Δf ≈ 2·\\frac{v}{c}·f$.', ok: true, why: 'Beim Empfangen und beim Zurückwerfen je etwa $\\frac{v}{c}·f$ – zusammen das Doppelte.' },
        { t: 'Radar arbeitet mit Schall, also mit $c = 343$ m/s.', why: 'Radar sendet Mikrowellen (elektromagnetische Wellen), $c = 3·10^8$ m/s.' },
        { t: 'Die zwei Verschiebungen heben sich gegenseitig auf.', why: 'Beide erhöhen die Frequenz, weil sich das Auto nähert. Sie addieren sich.' }
      ], hint: 'Wie oft wird die Welle am Auto verschoben?' } }
  ];
  W5Data.errors = ITEMS;

  /** Karte „Welche Zeile ist falsch?“ – Zeilen gemischt, jede falsche Wahl erklärt */
  function lineCard(I, done, solved = false) {
    const q = `**${I.title}:** Genau eine dieser Zeilen ist falsch. Tippe sie an.`;
    const card = qcard({ q, label: 'Fehler finden' });
    askCtx(card, { task: `Genau eine Zeile ist falsch – welche? ${I.lines.map((l, k) => `(${k + 1}) ${plain(l.t)}`).join(' ')}` }, false);
    const list = h('div', { class: 'w5-lines' });
    const fb = h('div', { class: 'stack-s' });
    let mistakes = 0, found = false;
    const order = shuffle(I.lines.map((_, i) => i));
    const btns = [];
    order.forEach(i => {
      const L = I.lines[i];
      const b = h('button', { class: 'err-line', type: 'button', html: rich(L.t) });
      btns.push({ b, L });
      b.addEventListener('click', () => {
        if (found || b.disabled) return;
        fb.innerHTML = '';
        if (L.wrong) {
          found = true;
          b.classList.add('ok');
          btns.forEach(x => { x.b.disabled = true; if (x.b !== b) x.b.classList.add('dim'); });
          card._ask.tries.push({ t: plain(L.t), ok: true });
          askCtx(card, { solved: true, feedback: 'Richtig markiert. Jetzt folgt die Begründung.' });
          fb.append(feedback(true, { title: 'Richtig markiert!', body: 'Jetzt begründen: Warum ist diese Zeile falsch?' }));
          stamp(card, true); Sound.play('ok');
          if (done) done(mistakes);
        } else {
          mistakes++;
          b.classList.add('bad'); b.disabled = true;
          card._ask.tries.push({ t: plain(L.t), ok: false });
          askCtx(card, { feedback: 'Diese Zeile stimmt. ' + plain(L.ok) });
          fb.append(feedback(false, { title: 'Diese Zeile stimmt.', reason: L.ok, hint: I.reason.hint }));
          stamp(card, false); Sound.play('no');
        }
      });
      list.append(b);
    });
    if (solved) {
      found = true;
      btns.forEach(x => { x.b.disabled = true; x.b.classList.add(x.L.wrong ? 'ok' : 'dim'); });
      fb.append(feedback(true, { title: 'Gefunden.', body: 'Die markierte Zeile ist falsch.' }));
    }
    card.add(list, fb);
    return card;
  }

  registerMode('w5', 'errors', (root, ctx) => {
    const P0 = Store.data.parts['w5/errors'] || {};
    const state = { i: P0.i || 0, m: P0.m || 0, view: P0.view };
    const save = () => { Store.data.parts['w5/errors'] = { i: state.i, m: state.m, view: state.view }; Store.save(); };
    const steps = ITEMS.flatMap(I => {
      const wrong = I.lines.find(l => l.wrong);
      return [
        { kind: 'custom', q: `**${I.title}:** Genau eine dieser Zeilen ist falsch. Tippe sie an.`, autoNext: true, answerText: plain(wrong.t),
          make: done => lineCard(I, done), solvedCard: () => lineCard(I, null, true) },
        { kind: 'mcq', label: 'Begründung', q: `${I.title}: Diese Zeile ist falsch: „${wrong.t}“ Warum?`, opts: I.reason.opts, hint: I.reason.hint }
      ];
    });
    ctx.setHelp({ task: 'Fehlerjagd zum Dopplereffekt: In jeder Karte ist genau eine Zeile falsch. Erst finden, dann begründen.' });
    const st = W5Kit.sequence({ label: 'Schritt', steps, state, save,
      onComplete: () => {
        ctx.finish(starsFrom(state.m, 1, 4), `Fehlerjagd geschafft! ${state.m ? state.m + ' Fehlversuch(e).' : 'Alle Fehler auf Anhieb gefunden.'} Die Stolperfallen kennst du jetzt.`);
        Progress.clearPart('w5', 'errors');
      } });
    root.append(
      W5Kit.say(W5Kit.WHO.prof, 'In jeder Karte ist **genau eine** Zeile falsch. Tippe zuerst die falsche Zeile an, dann begründe, warum sie falsch ist. Achte besonders auf das $c$, auf Vorzeichen und auf „lauter“ gegen „höher“.'),
      st.el,
      why('**Die Klassiker beim Dopplereffekt:** Lichtgeschwindigkeit in der Schallformel · Formel für Quelle und Beobachter verwechselt · Vorzeichen (Kontrolle: nähern ⇒ höher) · „der Ton wird immer höher“ · „lauter ist höher“ · Licht mit der Schallformel · $z ≈ v/c$ bei großem $v$ · beim Radar den Faktor 2 vergessen.', 'Die Klassiker'));
  });
})();
