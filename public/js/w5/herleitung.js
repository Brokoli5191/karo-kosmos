'use strict';
/* =====================================================================
   Welt 5 · Modus 3: Herleitungs-Puzzle
   (a) Quelle nähert sich: λ' = λ − v·T = (c − v)/f ⇒ f' = f·c/(c − v)
   (b) Beobachter nähert sich: Wellenberge relativ zum Ohr mit c + v
   (c) drei kurze Lückentexte. Die Mitschrift hat zu Doppler keine Herleitung:
   Standardherleitung, Schritte mit Umformungshinweisen. Eine Aufgabe pro Screen.
   ===================================================================== */
(() => {
  const SRC = [
    { t: 'Die Sirene sendet mit der Frequenz $f$: Alle $T = \\frac{1}{f}$ startet ein Wellenberg. In ruhender Luft läuft er mit $c$, der Abstand wäre $λ = c·T$.', need: '' },
    { t: 'Die Sirene fährt mit $v$ auf das Ohr zu. In der Zeit $T$ läuft ein Wellenberg um $c·T$ weiter, die Sirene fährt ihm um $v·T$ hinterher.', need: 'Erst die Ausgangslage: Was passiert in einer Periode $T$ mit dem Wellenberg und mit der Sirene?' },
    { t: 'Der nächste Wellenberg startet also nur $c·T − v·T$ hinter dem vorigen. Vor der Sirene ist $λ\' = (c − v)·T$.', need: 'Den Abstand vor der Sirene kannst du erst angeben, wenn feststeht, wie weit Wellenberg und Sirene in der Zeit $T$ kommen.' },
    { t: 'Mit $T = \\frac{1}{f}$ wird daraus $λ\' = \\frac{c − v}{f}$. **| T = 1/f einsetzen**', need: 'Einsetzen geht erst, wenn $λ\' = (c − v)·T$ dasteht.' },
    { t: 'Beim ruhenden Ohr kommen die Wellenberge weiter mit $c$ an. Es zählt pro Sekunde $f\' = \\frac{c}{λ\'}$ Wellenberge.', need: 'Dass das Ohr $f\' = c/λ\'$ zählt, hilft erst, wenn klar ist, wie die Wellenberge vor der Sirene liegen.' },
    { t: 'Einsetzen: $f\' = \\frac{c}{(c − v)/f} = f·\\frac{c}{c − v}$. **| Doppelbruch auflösen**', need: 'Das Ergebnis kommt ganz am Ende: Dafür brauchst du $λ\' = \\frac{c − v}{f}$ und $f\' = \\frac{c}{λ\'}$.' }
  ];
  const OBS = [
    { t: 'Die Sirene ruht in der Luft. Die Wellenberge haben überall den Abstand $λ = \\frac{c}{f}$ und laufen mit $c$.', need: '' },
    { t: 'Das Ohr fährt mit $v$ auf die Sirene zu, den Wellenbergen entgegen. Relativ zum Ohr kommen sie darum mit $c + v$ an.', need: 'Erst die Ausgangslage in der Luft: Abstand $λ$ und Geschwindigkeit $c$ der Wellenberge.' },
    { t: 'Zwischen zwei Wellenbergen vergeht für das Ohr die Zeit $T\' = \\frac{λ}{c + v}$.', need: 'Die Zeit zwischen zwei Wellenbergen folgt erst aus der Geschwindigkeit $c + v$ relativ zum Ohr.' },
    { t: 'Also $f\' = \\frac{1}{T\'} = \\frac{c + v}{λ}$. **| Kehrwert**', need: 'Den Kehrwert bildest du, wenn $T\'$ dasteht.' },
    { t: 'Mit $λ = \\frac{c}{f}$: $f\' = f·\\frac{c + v}{c}$. **| λ = c/f einsetzen**', need: 'Das Einsetzen von $λ = c/f$ kommt zum Schluss.' }
  ];
  const GAP_INFO = '(Luft ruht, Schallgeschwindigkeit $c$, Frequenz der Quelle $f$, Periode $T = \\frac{1}{f}$, Geschwindigkeit $v$)';
  const STEPS = [
    { kind: 'order', label: 'Herleitung', m: 'herleitung', steps: SRC, free: [[3, 4]],
      q: 'Bring die Schritte in die richtige Reihenfolge: Eine Sirene (Frequenz $f$) fährt mit $v$ durch ruhende Luft (Schallgeschwindigkeit $c$) auf ein ruhendes Ohr zu. Gesucht ist die Frequenz $f\'$, die das Ohr misst.',
      task: 'Herleitung ordnen: Eine Sirene (Frequenz f) fährt mit der Geschwindigkeit v durch ruhende Luft (Schallgeschwindigkeit c) auf ein ruhendes Ohr zu. Gesucht ist die Frequenz f′, die das Ohr misst. Die Schritte der Herleitung sollen in die richtige Reihenfolge gebracht werden.',
      okText: 'Jeder Schritt folgt aus dem vorherigen: $f\' = f·\\frac{c}{c − v}$.',
      after: '**Und umgekehrt?** Entfernt sich die Sirene, liegen die Wellenberge hinter ihr weiter auseinander: $λ\' = (c + v)·T$ und $f\' = f·\\frac{c}{c + v}$.' },
    { kind: 'order', label: 'Herleitung', m: 'herleitung', steps: OBS,
      q: 'Bring die Schritte in die richtige Reihenfolge: Eine Sirene (Frequenz $f$) ruht in ruhender Luft (Schallgeschwindigkeit $c$), ein Ohr fährt mit $v$ auf sie zu. Gesucht ist die Frequenz $f\'$, die das Ohr misst.',
      task: 'Herleitung ordnen: Eine Sirene (Frequenz f) ruht in ruhender Luft (Schallgeschwindigkeit c). Ein Ohr fährt mit der Geschwindigkeit v auf sie zu. Gesucht ist die Frequenz f′, die das Ohr misst. Die Schritte der Herleitung sollen in die richtige Reihenfolge gebracht werden.',
      okText: 'Jeder Schritt folgt aus dem vorherigen: $f\' = f·\\frac{c + v}{c}$.',
      after: '**Und umgekehrt?** Fährt das Ohr von der Sirene weg, kommen die Wellenberge relativ zu ihm nur mit $c − v$ an: $f\' = f·\\frac{c − v}{c}$.' },
    { kind: 'gap', label: 'Lückentext', m: 'herleitung',
      q: `Die **Quelle** fährt ${GAP_INFO}. Wähl für jede Lücke die Option, die einen wahren Satz ergibt.`,
      task: 'Lückentext zum Dopplereffekt beim Schall: Die Quelle fährt mit der Geschwindigkeit v auf ein ruhendes Ohr zu. Die Luft ruht, Schallgeschwindigkeit c, Frequenz der Quelle f, Periode T = 1/f.',
      text: 'Fährt die Quelle mit $v$ auf das Ohr zu, startet jeder Wellenberg um [0] näher am vorigen, vor ihr ist also $λ\' =$ [1]. Der Schall kommt beim ruhenden Ohr weiter mit [2] an, darum misst es $f\' =$ [3].',
      gaps: [
        { opts: ['$v·T$', '$c·T$', '$(c + v)·T$'], ok: 0, why: 'In einer Periode fährt die Quelle $v·T$ weit: Um so viel näher startet der nächste Wellenberg.' },
        { opts: ['$\\frac{c − v}{f}$', '$\\frac{c + v}{f}$', '$\\frac{c}{f}$'], ok: 0, why: '$λ\' = (c − v)·T = \\frac{c − v}{f}$.' },
        { opts: ['$c$', '$c + v$', '$c − v$'], ok: 0, why: 'Die Quelle ändert nicht, wie schnell der Schall in der Luft läuft: Beim ruhenden Ohr kommt er mit $c$ an.' },
        { opts: ['$f·\\frac{c}{c − v}$', '$f·\\frac{c + v}{c}$', '$f·\\frac{c − v}{c}$'], ok: 0, why: '$f\' = \\frac{c}{λ\'} = f·\\frac{c}{c − v}$.' }
      ] },
    { kind: 'gap', label: 'Lückentext', m: 'herleitung',
      q: `Jetzt fährt das **Ohr** ${GAP_INFO}. Wähl für jede Lücke die Option, die einen wahren Satz ergibt.`,
      task: 'Lückentext zum Dopplereffekt beim Schall: Ein Ohr fährt mit der Geschwindigkeit v auf eine ruhende Quelle zu. Die Luft ruht, Schallgeschwindigkeit c, Frequenz der Quelle f.',
      text: 'Fährt das Ohr mit $v$ auf die ruhende Quelle zu, bleibt der Abstand der Wellenberge in der Luft [0]. Die Wellenberge kommen aber relativ zum Ohr mit [1] an, darum misst es $f\' =$ [2].',
      gaps: [
        { opts: ['$λ = \\frac{c}{f}$', '$λ\' = \\frac{c − v}{f}$', '$λ\' = \\frac{c + v}{f}$'], ok: 0, why: 'Die Quelle ruht in der Luft, alle Wellenberge starten am selben Ort: Der Abstand bleibt $λ = \\frac{c}{f}$.' },
        { opts: ['$c + v$', '$c$', '$c − v$'], ok: 0, why: 'Das Ohr fährt den Wellenbergen entgegen: Relativ zu ihm sind sie mit $c + v$ unterwegs.' },
        { opts: ['$f·\\frac{c + v}{c}$', '$f·\\frac{c}{c − v}$', '$f·\\frac{c}{c + v}$'], ok: 0, why: '$f\' = \\frac{c + v}{λ} = f·\\frac{c + v}{c}$.' }
      ] },
    { kind: 'gap', label: 'Lückentext', m: 'herleitung',
      q: 'Zum Schluss der Vergleich. Wähl für jede Lücke die Option, die einen wahren Satz ergibt.',
      task: 'Lückentext zum Vergleich der Schallformeln des Dopplereffekts (Luft ruht). Verglichen wird: Einmal fährt nur die Quelle mit v auf das ruhende Ohr zu, einmal fährt nur das Ohr mit demselben v auf die ruhende Quelle zu.',
      text: 'In allen vier Schallformeln ist $c$ die [0]. Nähern sich Quelle und Ohr mit gleichem $v$ (einmal fährt nur die Quelle, einmal nur das Ohr), dann ist der Ton [1].',
      gaps: [
        { opts: ['Schallgeschwindigkeit in Luft', 'Lichtgeschwindigkeit im Vakuum', 'Geschwindigkeit der Quelle'], ok: 0, why: 'Schall läuft in Luft mit rund 343 m/s: Das ist das $c$ in den Schallformeln.' },
        { opts: ['höher, wenn die Quelle fährt', 'höher, wenn das Ohr fährt', 'in beiden Fällen gleich hoch'], ok: 0, why: '$\\frac{c}{c − v} > \\frac{c + v}{c}$, weil $c^2 > (c + v)(c − v) = c^2 − v^2$. Fährt die Quelle, ist der Ton etwas höher. Gleich wäre es nur beim Licht.' }
      ] }
  ];
  W5Data.herleitung = STEPS;
  /* Wiederholung (Welt 10): Jede Karte nennt Situation und Größen selbst (m = Quellmodus), alle kommen in den Pool.
     Keine Herleitung für Teil C der Generalprobe (derivation), die kommen aus Welt 1 und 2. */
  if (typeof registerReview === 'function') registerReview('w5', W5Kit.poolOf(STEPS));

  registerMode('w5', 'herleitung', (root, ctx) => {
    ctx.setHelp({ task: 'Herleitung der Schallformeln des Dopplereffekts: Eine Quelle mit der Frequenz f und ein Ohr, die Luft ruht (Schallgeschwindigkeit c). Einmal bewegt sich die Quelle mit v, einmal das Ohr.' });
    const F = W5Kit.flow({
      ctx, mode: 'herleitung', steps: STEPS, label: 'Aufgabe', stars: [1, 4],
      msg: m => `Herleitungen sitzen! ${missText(m)} Du kannst jetzt alle vier Schallformeln begründen.`
    });
    root.append(
      W5Kit.say(W5Kit.WHO.prof, 'Die Mitschrift hat zum Dopplereffekt keine Herleitung, also bauen wir sie selbst: Jeder Schritt darf nur verwenden, was vorher schon dasteht. Die grauen Hinweise **| …** sagen dir, was umgeformt wird.'),
      F.tally, F.el);
  });
})();
