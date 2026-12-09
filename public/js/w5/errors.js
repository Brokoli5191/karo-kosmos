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
        { t: 'Für Schall ist $c ≈ 343$ m/s, richtig wäre $f\' ≈ 482$ Hz.', ok: true, why: '$f\' = 440\\,\\text{Hz}·\\frac{343}{313} ≈ 482{,}2$ Hz. Mit der Lichtgeschwindigkeit verschwindet der Effekt fast ganz: der häufigste Fehler.' },
        { t: '$v = 30$ m/s ist für eine Rettung im Einsatz viel zu schnell.', why: '30 m/s sind 108 km/h, für die Rettung auf der Autobahn ganz normal. Der Fehler ist das $c$.' },
        { t: 'Das stimmt, der Effekt ist beim Schall eben winzig.', why: 'Beim Schall ist der Effekt gut hörbar, hier fast 10 %. Winzig wird er nur, wenn man fälschlich die Lichtgeschwindigkeit einsetzt.' }
      ], hint: 'Welche Welle ist unterwegs, und wie schnell ist sie?' } },
    { title: 'Vorzeichen',
      lines: [
        { t: 'Quelle nähert sich: $f\' = f·\\frac{c}{c − v}$', ok: 'Stimmt: Beim Nähern wird der Nenner kleiner, der Ton höher.' },
        { t: 'Quelle entfernt sich: $f\' = f·\\frac{c}{c − v}$', wrong: true },
        { t: 'Beobachter nähert sich: $f\' = f·\\frac{c + v}{c}$', ok: 'Stimmt: Der Beobachter fährt den Wellenbergen entgegen, sie kommen relativ zu ihm mit $c + v$ an.' }
      ],
      reason: { opts: [
        { t: 'Entfernen macht den Ton tiefer: $f\' = f·\\frac{c}{c + v}$.', ok: true, why: 'Mit $c − v$ im Nenner würde der Ton höher, das passt nur zum Nähern. Kontrolle: Entfernen ⇒ tiefer.' },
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
        { t: 'Bei konstantem $v$ bleibt $λ\'$ gleich, also auch der Ton.', ok: true, why: 'Genau. Was beim Näherkommen zunimmt, ist die Lautstärke, nicht die Tonhöhe.' },
        { t: 'Der Ton wird immer tiefer, je näher die Rettung kommt.', why: 'Beim Nähern ist der Ton höher als der Originalton, und er bleibt so, solange $v$ gleich bleibt.' },
        { t: 'Der Ton wird höher, aber erst nach dem Vorbeifahren.', why: 'Nach dem Vorbeifahren entfernt sich die Rettung: Der Ton ist dann tiefer.' }
      ], hint: 'Hängt $λ\' = \\frac{c − v}{f}$ vom Abstand ab?' } },
    { title: 'Lauter oder höher?',
      lines: [
        { t: 'Je näher die Rettung kommt, desto lauter wird sie.', ok: 'Stimmt: Die Amplitude wächst, wenn der Abstand kleiner wird.' },
        { t: 'Weil sie lauter wird, wird ihr Ton beim Näherkommen auch höher.', wrong: true },
        { t: 'Die Tonhöhe ist die Frequenz, die Lautstärke die Amplitude.', ok: 'Stimmt: zwei verschiedene Eigenschaften einer Schallwelle.' }
      ],
      reason: { opts: [
        { t: 'Lauter heißt nicht höher: zwei verschiedene Größen.', ok: true, why: 'Die Lautstärke hängt vom Abstand ab, die Tonhöhe von der Geschwindigkeit zu dir hin. Bei konstantem $v$ wird es lauter, aber nicht höher.' },
        { t: 'Der Ton wird beim Näherkommen leiser, nicht lauter.', why: 'Lauter wird er schon, das hat aber mit der Tonhöhe nichts zu tun.' },
        { t: 'Lauter wird der Ton erst nach dem Vorbeifahren.', why: 'Am lautesten ist es beim Vorbeifahren, danach wird es wieder leiser.' }
      ], hint: 'Was misst die Frequenz, was die Amplitude?' } },
    { title: 'Licht mit der Schallformel',
      lines: [
        { t: 'Licht hat kein Medium, es zählt nur die Relativgeschwindigkeit.', ok: 'Stimmt: Das zeigt das Michelson-Morley-Experiment.' },
        { t: 'Stern entfernt sich mit $0{,}6·c$: $λ\' = λ·\\frac{c + v}{c} = 1{,}6·λ$.', wrong: true },
        { t: 'Für Licht gilt $λ\' = λ·\\sqrt{\\frac{1 + v/c}{1 − v/c}}$, hier also $2·λ$.', ok: 'Stimmt: $\\sqrt{\\frac{1{,}6}{0{,}4}} = \\sqrt{4} = 2$.' }
      ],
      reason: { opts: [
        { t: 'Licht braucht die Wurzelformel mit der Zeitdilatation.', ok: true, why: 'Die Schallformel kennt keine Zeitdilatation und unterscheidet Quelle und Beobachter. Für Licht: $λ\' = λ·\\sqrt{\\frac{1{,}6}{0{,}4}} = 2·λ$.' },
        { t: '$c$ müsste hier die Schallgeschwindigkeit 343 m/s sein.', why: 'Es geht um Licht: $c = 3·10^8$ m/s. Der Fehler ist die Schallformel.' },
        { t: 'Beim Entfernen wird $λ$ kürzer, nicht länger als im Labor.', why: 'Entfernen heißt Rotverschiebung: $λ$ wird länger. Der Fehler ist die falsche Formel.' }
      ], hint: 'Welche Formel gilt für Licht?' } },
    { title: 'Medium beim Licht',
      lines: [
        { t: 'Licht braucht kein Medium, einen Äther gibt es nicht.', ok: 'Stimmt: Michelson und Morley fanden keinen Ätherwind.' },
        { t: 'Beim Licht kommt es darauf an, ob sich Quelle oder Beobachter gegenüber dem Äther bewegt.', wrong: true },
        { t: 'Die Lichtformel ist symmetrisch, nur die Relativgeschwindigkeit zählt.', ok: 'Stimmt: Quell- und Beobachterformel mit Zeitdilatation geben dasselbe.' }
      ],
      reason: { opts: [
        { t: 'Ohne Äther zählt nur die Relativgeschwindigkeit der beiden.', ok: true, why: 'Ohne Medium gibt es kein „gegenüber dem Medium“. Kein Experiment kann eine absolute Bewegung messen (Postulat 1).' },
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
        { t: '$z ≈ v/c$ gilt nur für $v ≪ c$, exakt ist hier $v = 0{,}8·c$.', ok: true, why: '$1 + z = 3 = \\sqrt{\\frac{1 + v/c}{1 − v/c}}$ ⇒ $9·(1 − β) = 1 + β$ ⇒ $β = 0{,}8$. Schneller als das Licht geht es nicht.' },
        { t: 'Die Formel $z = \\frac{Δλ}{λ}$ gilt nur für Schall, nicht für Licht.', why: '$z = Δλ/λ$ ist gerade die Definition der Rotverschiebung beim Licht.' },
        { t: 'Bei $z = 2$ kommt das Raumschiff mit $2·c$ auf uns zu.', why: '$z > 0$ heißt Rotverschiebung, es entfernt sich. Und $2·c$ ist ohnehin unmöglich.' }
      ], hint: 'Wofür steht das „≈“?' } },
    { title: 'Rot und Blau',
      lines: [
        { t: 'Rotverschiebung heißt: Der Stern kommt auf uns zu.', wrong: true },
        { t: 'Rotverschiebung heißt: Die Wellenlängen werden größer.', ok: 'Stimmt: Rot liegt am langwelligen Ende des sichtbaren Spektrums.' },
        { t: 'Kommt ein Stern näher, sind seine Linien blauverschoben.', ok: 'Stimmt: Beim Nähern werden die Wellenlängen kürzer.' }
      ],
      reason: { opts: [
        { t: 'Rot heißt längere Wellen: Der Stern entfernt sich.', ok: true, why: 'Beim Entfernen werden die Wellenberge auseinandergezogen, die Wellenlänge wird größer, die Linien wandern Richtung Rot.' },
        { t: 'Rotverschiebung heißt, dass der Stern besonders heiß ist.', why: 'Die Farbe eines Sterns hängt von seiner Temperatur ab. Die Verschiebung der Linien kommt von der Bewegung.' },
        { t: 'Rot oder blau hängt nur von der Entfernung des Sterns ab.', why: 'Die Entfernung allein verschiebt keine Linien. Es zählt die Geschwindigkeit in Blickrichtung.' }
      ], hint: 'Rot = große Wellenlänge. Wann werden Wellenberge auseinandergezogen?' } },
    { title: 'Alle Linien gleich?',
      lines: [
        { t: 'Alle Linien werden um denselben Faktor $1 + z$ gestreckt.', ok: 'Stimmt: $λ\' = λ·(1 + z)$ für jede Linie.' },
        { t: 'Alle Linien verschieben sich um gleich viele Nanometer.', wrong: true },
        { t: 'Bei $z = 0{,}01$ wandert Hα (656,3 nm) um 6,56 nm, Hγ (434,0 nm) um 4,34 nm.', ok: 'Stimmt: $Δλ = z·λ$, also $0{,}01·656{,}3 ≈ 6{,}56$ nm und $0{,}01·434{,}0 = 4{,}34$ nm.' }
      ],
      reason: { opts: [
        { t: 'Gleiches $z$: $Δλ = z·λ$, rote Linien wandern in nm weiter.', ok: true, why: 'Gleiches $z$, aber verschiedenes $λ$: Hα wandert weiter als Hγ.' },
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
        { t: 'Es sind zwei Verschiebungen hintereinander: $Δf ≈ 2·\\frac{v}{c}·f$.', ok: true, why: 'Beim Empfangen und beim Zurückwerfen je etwa $\\frac{v}{c}·f$, zusammen das Doppelte.' },
        { t: 'Radar arbeitet mit Schall, also mit $c = 343$ m/s.', why: 'Radar sendet Mikrowellen (elektromagnetische Wellen), $c = 3·10^8$ m/s.' },
        { t: 'Die zwei Verschiebungen heben sich gegenseitig auf.', why: 'Beide erhöhen die Frequenz, weil sich das Auto nähert. Sie addieren sich.' }
      ], hint: 'Wie oft wird die Welle am Auto verschoben?' } }
  ];
  W5Data.errors = ITEMS;

  const lead = I => /[?!]$/.test(I.title) ? I.title : I.title + ':';

  /** Karte „Welche Zeile ist falsch?“: Zeilen gemischt, jede falsche Wahl erklärt. done = schon gelöst. */
  function lineCard(I, done, onSolved) {
    const q = `**${lead(I)}** Genau eine dieser Zeilen ist falsch. Tippe sie an.`;
    const card = qcard({ q, label: 'Fehler finden', ctx: {
      task: `Genau eine dieser Aussagen zum Dopplereffekt ist falsch. Welche? ${I.lines.map((l, k) => `(${k + 1}) ${plain(l.t)}`).join(' ')}`,
      options: I.lines.map(l => plain(l.t)), optLabel: 'Aussagen'
    } });
    const list = h('div', { class: 'w5-lines' });
    const fb = h('div', { class: 'stack-s' });
    let mistakes = 0, found = false;
    const btns = [];
    shuffle(I.lines.map((_, i) => i)).forEach(i => {
      const L = I.lines[i];
      const b = h('button', { class: 'err-line', type: 'button', html: rich(L.t) });
      btns.push({ b, L });
      b.addEventListener('click', () => {
        if (found || b.disabled) return;
        Sound.play('pen', { el: b });
        fb.innerHTML = '';
        if (L.wrong) {
          found = true;
          b.classList.add('ok');
          btns.forEach(x => { x.b.disabled = true; if (x.b !== b) x.b.classList.add('dim'); });
          askTry(card, plain(L.t), true, { solved: true, feedback: 'Diese Aussage ist die falsche.' });
          fb.append(feedback(true, { title: 'Richtig markiert!', body: 'Jetzt begründen: Warum ist diese Zeile falsch? (Weiter)' }));
          stamp(card, true);
          if (onSolved) onSolved(mistakes);
        } else {
          mistakes++;
          b.classList.add('bad'); b.disabled = true;
          askTry(card, plain(L.t), false, { feedback: 'Diese Aussage stimmt. ' + plain(L.ok) });
          fb.append(feedback(false, { title: 'Diese Zeile stimmt.', reason: L.ok, hint: I.reason.hint }));
          stamp(card, false);
        }
      });
      list.append(b);
    });
    if (done) {
      found = true;
      const w = I.lines.find(l => l.wrong);
      btns.forEach(x => { x.b.disabled = true; x.b.classList.add(x.L.wrong ? 'ok' : 'dim'); });
      askCtx(card, { tries: [{ t: plain(w.t), ok: true }], solved: true, feedback: 'Diese Aussage ist die falsche.' }, false);
      fb.append(feedback(true, { title: 'Gefunden.', body: 'Die markierte Zeile ist falsch.' }));
    }
    card.add(list, fb);
    return card;
  }

  const STEPS = ITEMS.flatMap(I => {
    const wrong = I.lines.find(l => l.wrong);
    return [
      { kind: 'custom', make: (done, solved) => lineCard(I, done, solved) },
      { kind: 'mcq', label: 'Begründung', m: 'errors', q: `**${lead(I)}** Diese Zeile ist falsch: „${wrong.t}“ Warum?`,
        task: `Diese Aussage zum Dopplereffekt ist falsch: „${plain(wrong.t)}“ Warum ist sie falsch?`,
        opts: I.reason.opts, hint: I.reason.hint }
    ];
  });

  /* ---------- Wiederholung (Welt 10) ----------
     Begründungs-Fragen: alle außer „Welches c?“. Deren falsche Zeile nennt keine Situation (dass es um die Rettung, also um
     Schall geht, steht nur in Zeile 1); mit Lichtgeschwindigkeit wäre die Rechnung für Licht sogar richtig.
     Aussagen für „Stimmt's?“, wörtlich aus den Zeilen: Eine richtige Zeile stimmt, Begründung = ihr „Stimmt: …“.
     Eine falsche Zeile stimmt nicht, Begründung = die richtige Begründung der Karte. Nur Zeilen, die man ohne die
     anderen Zeilen ihrer Karte beurteilen kann. */
  const card = title => ITEMS.find(I => I.title === title);
  const reasonOk = I => I.reason.opts.find(o => o.ok).t;
  const WITHOUT = new Set(['Welches c?']);
  const REASONS = STEPS.filter((S, j) => S.kind === 'mcq' && !WITHOUT.has(ITEMS[(j - 1) / 2].title));
  /** [Kartentitel, Zeile] der richtigen Zeilen, die für sich stehen */
  const TRUE_LINES = [['Welches c?', 0], ['Welches c?', 1], ['Konstante Annäherung', 1], ['Konstante Annäherung', 2],
    ['Lauter oder höher?', 2], ['Licht mit der Schallformel', 0], ['Näherung z ≈ v/c', 1], ['Rot und Blau', 1]];
  /** Karten, deren falsche Zeile für sich steht */
  const FALSE_LINES = ['Vorzeichen', 'Konstante Annäherung', 'Licht mit der Schallformel', 'Medium beim Licht', 'Näherung z ≈ v/c', 'Rot und Blau'];
  const STATEMENTS = [
    ...TRUE_LINES.map(([title, j]) => { const L = card(title).lines[j]; return { m: 'errors', t: L.t, ok: true, why: L.ok }; }),
    ...FALSE_LINES.map(title => { const I = card(title); return { m: 'errors', t: I.lines.find(l => l.wrong).t, ok: false, why: reasonOk(I) }; }),
    /* Zusammengezogen (origin 'abgeleitet'): Die falsche Zeile braucht ihre Karte („sie“ = die Rettung aus Zeile 1 bzw.
       „Darum“ nach den Radar-Zeilen). Begründung wörtlich die richtige Begründung der Karte. */
    { m: 'errors', origin: 'abgeleitet', t: 'Weil die Rettung beim Näherkommen lauter wird, wird ihr Ton auch höher.', ok: false, why: reasonOk(card('Lauter oder höher?')) },
    { m: 'errors', origin: 'abgeleitet', t: 'Beim Radar gilt für die Frequenzänderung $Δf ≈ \\frac{v}{c}·f$.', ok: false, why: reasonOk(card('Radar')) }
  ];
  W5Data.errorStatements = STATEMENTS;
  if (typeof registerReview === 'function') registerReview('w5', { mcq: REASONS, statements: STATEMENTS });

  registerMode('w5', 'errors', (root, ctx) => {
    ctx.setHelp({ task: 'Typische Fehler beim Dopplereffekt (Schall und Licht): In mehreren Aussagen ist jeweils genau eine falsch. Erst die falsche finden, dann begründen, warum sie falsch ist.' });
    const classics = why('**Die Klassiker beim Dopplereffekt:** Lichtgeschwindigkeit in der Schallformel · Formel für Quelle und Beobachter verwechselt · Vorzeichen (Kontrolle: nähern ⇒ höher) · „der Ton wird immer höher“ · „lauter ist höher“ · Licht mit der Schallformel · $z ≈ v/c$ bei großem $v$ · beim Radar den Faktor 2 vergessen.', 'Die Klassiker');
    const F = W5Kit.flow({
      ctx, mode: 'errors', steps: STEPS, label: 'Schritt', stars: [2, 5],
      msg: m => `Fehlerjagd geschafft! ${missText(m, 'Alle Fehler auf Anhieb gefunden.')} Die Stolperfallen kennst du jetzt.`,
      onShow: (at, F2) => { classics.hidden = !(F2.readOnly || F2.n >= STEPS.length); }
    });
    root.append(
      W5Kit.say(W5Kit.WHO.prof, 'In jeder Karte ist **genau eine** Zeile falsch. Tippe zuerst die falsche Zeile an, dann begründe, warum sie falsch ist.'),
      F.tally, F.el, classics);
  });
})();
