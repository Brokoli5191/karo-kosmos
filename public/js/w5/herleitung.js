'use strict';
/* =====================================================================
   Welt 5 · Modus 3: Herleitungs-Puzzle
   (a) Quelle nähert sich: λ' = λ − v·T = (c − v)/f ⇒ f' = f·c/(c − v)
   (b) Beobachter nähert sich: Wellenberge relativ zum Ohr mit c + v
   (c) Lückentext. Die Mitschrift hat zu Doppler keine Herleitung:
   Standardherleitung, Schritte mit Umformungshinweisen.
   ===================================================================== */
(() => {
  const PUZZLES = [
    { key: 'src', label: 'Quelle bewegt sich', title: 'Quelle nähert sich: $f\' = f·\\frac{c}{c − v}$',
      q: 'Bring die Schritte in die richtige Reihenfolge: Eine Sirene (Frequenz $f$) fährt mit $v$ durch ruhende Luft (Schallgeschwindigkeit $c$) auf ein ruhendes Ohr zu. Gesucht ist die Frequenz $f\'$, die das Ohr misst.',
      free: [[3, 4]],
      after: 'Entfernt sich die Sirene, liegen die Wellenberge hinter ihr weiter auseinander: $λ\' = (c + v)·T$ und $f\' = f·\\frac{c}{c + v}$.',
      steps: [
        { t: 'Die Sirene sendet mit der Frequenz $f$: Alle $T = \\frac{1}{f}$ startet ein Wellenberg. In ruhender Luft läuft er mit $c$, der Abstand wäre $λ = c·T$.', need: '' },
        { t: 'Die Sirene fährt mit $v$ auf das Ohr zu. In der Zeit $T$ läuft ein Wellenberg um $c·T$ weiter, die Sirene fährt ihm um $v·T$ hinterher.', need: 'Erst die Ausgangslage: Was passiert in einer Periode $T$ mit dem Wellenberg und mit der Sirene?' },
        { t: 'Der nächste Wellenberg startet also nur $c·T − v·T$ hinter dem vorigen. Vor der Sirene ist $λ\' = (c − v)·T$.', need: 'Den Abstand vor der Sirene kannst du erst angeben, wenn feststeht, wie weit Wellenberg und Sirene in der Zeit $T$ kommen.' },
        { t: 'Mit $T = \\frac{1}{f}$ wird daraus $λ\' = \\frac{c − v}{f}$. **| T = 1/f einsetzen**', need: 'Einsetzen geht erst, wenn $λ\' = (c − v)·T$ dasteht.' },
        { t: 'Beim ruhenden Ohr kommen die Wellenberge weiter mit $c$ an. Es zählt pro Sekunde $f\' = \\frac{c}{λ\'}$ Wellenberge.', need: 'Dass das Ohr $f\' = c/λ\'$ zählt, hilft erst, wenn klar ist, wie die Wellenberge vor der Sirene liegen.' },
        { t: 'Einsetzen: $f\' = \\frac{c}{(c − v)/f} = f·\\frac{c}{c − v}$. **| Doppelbruch auflösen**', need: 'Das Ergebnis kommt ganz am Ende: Dafür brauchst du $λ\' = \\frac{c − v}{f}$ und $f\' = \\frac{c}{λ\'}$.' }
      ] },
    { key: 'obs', label: 'Beobachter bewegt sich', title: 'Beobachter nähert sich: $f\' = f·\\frac{c + v}{c}$',
      q: 'Bring die Schritte in die richtige Reihenfolge: Eine Sirene (Frequenz $f$) ruht in ruhender Luft (Schallgeschwindigkeit $c$), ein Ohr fährt mit $v$ auf sie zu. Gesucht ist die Frequenz $f\'$, die das Ohr misst.',
      after: 'Fährt das Ohr von der Sirene weg, kommen die Wellenberge relativ zu ihm nur mit $c − v$ an: $f\' = f·\\frac{c − v}{c}$.',
      steps: [
        { t: 'Die Sirene ruht in der Luft. Die Wellenberge haben überall den Abstand $λ = \\frac{c}{f}$ und laufen mit $c$.', need: '' },
        { t: 'Das Ohr fährt mit $v$ auf die Sirene zu. Relativ zum Ohr kommen die Wellenberge mit $c + v$ an – wie das Boot gegen die Strömung in Welt 1.', need: 'Erst die Ausgangslage in der Luft: Abstand $λ$ und Geschwindigkeit $c$ der Wellenberge.' },
        { t: 'Zwischen zwei Wellenbergen vergeht für das Ohr die Zeit $T\' = \\frac{λ}{c + v}$.', need: 'Die Zeit zwischen zwei Wellenbergen folgt erst aus der Geschwindigkeit $c + v$ relativ zum Ohr.' },
        { t: 'Also $f\' = \\frac{1}{T\'} = \\frac{c + v}{λ}$. **| Kehrwert**', need: 'Den Kehrwert bildest du, wenn $T\'$ dasteht.' },
        { t: 'Mit $λ = \\frac{c}{f}$: $f\' = f·\\frac{c + v}{c}$. **| λ = c/f einsetzen**', need: 'Das Einsetzen von $λ = c/f$ kommt zum Schluss.' }
      ] }
  ];
  const GAPS = {
    q: 'Lückentext zum Dopplereffekt beim Schall (Luft ruht, Schallgeschwindigkeit $c$, Frequenz der Quelle $f$, Geschwindigkeit $v$). Wähl für jede Lücke die Option, die einen wahren Satz ergibt.',
    text: 'Fährt die Quelle mit $v$ auf das Ohr zu, startet jeder Wellenberg um [0] näher am vorigen, vor ihr ist also $λ\' =$ [1]. Der Schall kommt beim ruhenden Ohr weiter mit [2] an, darum ist $f\' =$ [3]. Fährt dagegen das Ohr mit $v$ auf die ruhende Quelle zu, bleibt in der Luft [4], aber die Wellenberge kommen relativ zum Ohr mit [5] an: $f\' =$ [6]. In allen vier Schallformeln ist $c$ die [7]. Nähern sich beide gleich schnell, ist der Ton höher, wenn sich [8] bewegt.',
    gaps: [
      { opts: ['$v·T$', '$c·T$', '$(c + v)·T$'], ok: 0, why: 'In einer Periode fährt die Quelle $v·T$ weit – um so viel näher startet der nächste Wellenberg.' },
      { opts: ['$\\frac{c − v}{f}$', '$\\frac{c + v}{f}$', '$\\frac{c}{f}$'], ok: 0, why: '$λ\' = (c − v)·T = \\frac{c − v}{f}$.' },
      { opts: ['$c$', '$c + v$', '$c − v$'], ok: 0, why: 'Die Quelle ändert nicht, wie schnell der Schall in der Luft läuft: Beim ruhenden Ohr kommt er mit $c$ an.' },
      { opts: ['$f·\\frac{c}{c − v}$', '$f·\\frac{c + v}{c}$', '$f·\\frac{c − v}{c}$'], ok: 0, why: '$f\' = \\frac{c}{λ\'} = f·\\frac{c}{c − v}$.' },
      { opts: ['$λ = \\frac{c}{f}$', '$λ\' = \\frac{c − v}{f}$', '$λ\' = \\frac{c + v}{f}$'], ok: 0, why: 'Die Quelle ruht in der Luft, alle Wellenberge starten am selben Ort: Der Abstand bleibt $λ = c/f$.' },
      { opts: ['$c + v$', '$c$', '$c − v$'], ok: 0, why: 'Das Ohr fährt den Wellenbergen entgegen: Relativ zu ihm sind sie mit $c + v$ unterwegs.' },
      { opts: ['$f·\\frac{c + v}{c}$', '$f·\\frac{c}{c − v}$', '$f·\\frac{c}{c + v}$'], ok: 0, why: '$f\' = \\frac{c + v}{λ} = f·\\frac{c + v}{c}$.' },
      { opts: ['Schallgeschwindigkeit ≈ 343 m/s', 'Lichtgeschwindigkeit 3·10⁸ m/s', 'Geschwindigkeit der Quelle'], ok: 0, why: 'Schall läuft in Luft mit rund 343 m/s – das ist das $c$ in den Schallformeln.' },
      { opts: ['die Quelle', 'das Ohr', 'egal wer'], ok: 0, why: '$\\frac{c}{c − v} > \\frac{c + v}{c}$, weil $c^2 > (c + v)(c − v) = c^2 − v^2$. Fährt die Quelle, ist der Ton etwas höher. „Egal wer“ gilt nur beim Licht.' }
    ]
  };
  W5Data.herleitung = { PUZZLES, GAPS };

  registerMode('w5', 'herleitung', (root, ctx) => {
    const P0 = Store.data.parts['w5/herleitung'] || {};
    const st = { src: !!P0.src, obs: !!P0.obs, gaps: !!P0.gaps, m: P0.m || 0 };
    let tab = Number.isInteger(P0.tab) ? clamp(P0.tab, 0, 2) : 0;
    const save = () => { Store.data.parts['w5/herleitung'] = Object.assign({}, st, { tab }); Store.save(); };
    const keys = ['src', 'obs', 'gaps'];
    const tabBar = tabs([...PUZZLES.map(p => ({ label: p.label, done: st[p.key] })), { label: 'Lückentext', done: st.gaps }], i => { tab = i; save(); show(); }, tab);
    const body = h('div', { class: 'stack' });
    root.append(
      W5Kit.say(W5Kit.WHO.prof, 'Die Mitschrift hat zum Dopplereffekt keine Herleitung, also bauen wir sie selbst: Jeder Schritt darf nur verwenden, was vorher schon dasteht. Die grauen Hinweise **| …** sagen dir, was umgeformt wird.'),
      tabBar, body);

    function markDone(k) {
      st[k] = true; save();
      tabBar.markDone(keys.indexOf(k));
      if (keys.every(x => st[x])) {
        ctx.finish(starsFrom(st.m, 1, 4), `Herleitungen sitzen! ${st.m ? st.m + ' Fehlversuch(e).' : 'Alles auf Anhieb.'} Du kannst jetzt alle vier Schallformeln begründen.`);
        Progress.clearPart('w5', 'herleitung');
      }
    }
    function nextBtn(i) {
      const n = i + 1;
      if (n > 2) return null;
      return h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { tab = n; tabBar.select(n); save(); show(); } }, 'Weiter: ' + (n < PUZZLES.length ? PUZZLES[n].label : 'Lückentext')));
    }
    function show() {
      body.innerHTML = '';
      if (tab < PUZZLES.length) {
        const P = PUZZLES[tab], i = tab;
        ctx.setHelp({ task: 'Herleitungs-Puzzle: ' + plain(P.title) });
        const afterBox = h('div', { class: 'stack-s' });
        const card = W5Kit.orderCard({ q: P.q, label: P.label, steps: P.steps, free: P.free || [], done: st[P.key],
          onDone: m => { st.m += m; save(); afterBox.append(feedback(true, { title: 'Und umgekehrt?', body: P.after }), nextBtn(i)); markDone(P.key); } });
        if (st[P.key]) afterBox.append(feedback(true, { title: 'Und umgekehrt?', body: P.after }), nextBtn(i));
        body.append(h('div', { class: 'sheet lined stack' }, h('h2', { class: 'ink', html: rich(P.title) }), card, afterBox));
      } else {
        ctx.setHelp({ task: 'Lückentext zu den Schallformeln des Dopplereffekts.' });
        const card = W5Kit.gapCard({ q: GAPS.q, label: 'Lückentext', text: GAPS.text, gaps: GAPS.gaps, done: st.gaps,
          onDone: m => { st.m += m; save(); markDone('gaps'); } });
        body.append(h('div', { class: 'sheet lined stack' }, h('h2', { class: 'ink' }, 'Lückentext'), card));
      }
    }
    show();
  });
})();
