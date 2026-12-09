'use strict';
/* =====================================================================
   Welt 6 · Modus 5: Herleitungs-Puzzle
   (a) v_schein = v/(1 − v/c) aus zwei Lichtblitzen (die beiden Ankunftszeiten dürfen tauschen)
   (b) Warum der quer anfliegende Stab gebogen aussieht (eine Kette)
   (c) drei Lückensätze: Foto, Bild, Formel
   ===================================================================== */
(() => {
  const K = W6Kit;
  const INTRO = 'So geht’s: am Griff ⋮⋮ ziehen, oder einen Schritt antippen (mit der Tastatur: Tab und Enter) und dann die Stelle, an die er soll.';

  const STAB = {
    title: 'Erklärung: Warum der Stab gebogen aussieht',
    task: 'Erklärung, warum ein gerader Stab, der quer zu seiner Länge direkt auf eine Kamera zufliegt, auf dem Foto nach hinten gebogen aussieht. Dabei ist $x$ die gemessene Entfernung des Stabs von der Kamera zur Fotozeit $T$ und $y$ der seitliche Abstand eines Stabpunkts von der Mitte. Die Schritte sollen in eine richtige Reihenfolge gebracht werden.',
    free: [],
    steps: [
      { t: 'Ein Foto zur Zeit $T$ sammelt Licht, das **gleichzeitig** bei der Kamera ankommt. Zu dieser Zeit ist der Stab gemessen $x$ von der Kamera entfernt.', need: 'Am Anfang steht, was ein Foto überhaupt einfängt.' },
      { t: 'Ein Punkt im seitlichen Abstand $y$ hat sein Licht um $τ$ früher losgeschickt. Damals war der Stab um $v·τ$ weiter weg: $X = x + v·τ$.', need: 'Zuerst muss klar sein, dass das Licht gleichzeitig **ankommen** muss. Erst dann fragt man, wann es losflog.' },
      { t: 'Lichtweg nach Pythagoras: $c·τ = \\sqrt{X^2 + y^2}$.', need: 'Der Lichtweg braucht den Ort $X$ beim Aussenden.' },
      { t: 'Je größer $|y|$, desto länger der Weg, desto größer $τ$, desto weiter weg war der Punkt beim Aussenden.', need: 'Diese Folgerung braucht den Lichtweg $c·τ = \\sqrt{X^2 + y^2}$.' },
      { t: 'Die Enden erscheinen darum **nach hinten gebogen**, exakt auf einer Hyperbel. Gemessen, alle Punkte zur selben Zeit markiert, liegt der Stab gerade.', need: 'Das Bild folgt erst, wenn klar ist, dass die Enden ihr Licht früher und von weiter weg geschickt haben.' }
    ]
  };

  const GAPS = [
    { label: 'Lückentext 1', q: 'Ergänze die Lücken: Was ein Foto einfängt.',
      task: 'Ein gerader Stab fliegt quer zu seiner Länge direkt auf eine Kamera zu.',
      text: 'Ein Foto sammelt Licht, das [0] bei der Kamera ankommt. Licht von den Stabenden hat einen [1] Weg als das Licht von der Mitte und wurde darum [2] losgeschickt, als der Stab noch [3] war.',
      gaps: [
        { opts: ['gleichzeitig', 'nacheinander'], ok: 0, why: 'Ein Foto ist ein Moment: Alles Licht darauf kommt gleichzeitig an.' },
        { opts: ['längeren', 'kürzeren', 'gleich langen'], ok: 0, why: 'Die Enden liegen seitlich. Ihr Weg zur Kamera ist schräg und damit länger.' },
        { opts: ['früher', 'später', 'gleichzeitig'], ok: 0, why: 'Längerer Weg bei gleicher Ankunft ⇒ früherer Start.' },
        { opts: ['weiter weg', 'näher', 'gleich weit weg'], ok: 0, why: 'Der Stab fliegt auf die Kamera zu, früher war er also weiter weg.' }
      ] },
    { label: 'Lückentext 2', q: 'Ergänze die Lücken: Wie das Bild aussieht, und wie der Stab gemessen liegt.',
      task: 'Ein gerader Stab fliegt quer zu seiner Länge direkt auf eine Kamera zu. Das Licht der Stabenden wurde früher losgeschickt als das der Mitte, als der Stab noch weiter weg war.',
      text: 'Auf dem Foto erscheinen die Enden darum nach [0] gebogen, exakt auf einer [1]. Gemessen, mit allen Punkten zur selben Zeit markiert, ist der Stab [2].',
      gaps: [
        { opts: ['hinten', 'vorne'], ok: 0, why: 'Weiter weg heißt von der Kamera aus: nach hinten.' },
        { opts: ['Hyperbel', 'Parabel', 'Kreisbogen'], ok: 0, why: 'Exakt gerechnet liegen die Lichtpunkte auf einer Hyperbel (Mitschrift: „hyperbolischer Stab: sehen“).' },
        { opts: ['gerade', 'gebogen', 'verkürzt'], ok: 0, why: 'Zur selben Zeit markiert liegen alle Punkte beim selben Abstand. Quer zur Bewegung wird nichts kontrahiert.' }
      ] },
    { label: 'Lückentext 3', q: 'Ergänze die Lücken: die scheinbare Geschwindigkeit.',
      task: 'Ein Objekt fliegt mit der Geschwindigkeit v direkt auf einen Beobachter zu und sendet in regelmäßigen Abständen Lichtsignale aus.',
      text: 'Die Ankunftszeiten der Signale sind um den Faktor [0] gestaucht. Damit ist $v_{schein} =$ [1]. Bei $v = 0{,}8\\,c$ sind das [2].',
      gaps: [
        { opts: ['$(1 − v/c)$', '$(1 + v/c)$', '$\\frac{1}{γ}$'], ok: 0, why: 'Jedes spätere Signal hat einen um $v·Δt$ kürzeren Weg: $Δt_{sehen} = Δt·(1 − v/c)$.' },
        { opts: ['$\\frac{v}{1 − v/c}$', '$\\frac{v}{1 + v/c}$', '$γ·v$'], ok: 0, why: '$v_{schein} = \\frac{s}{Δt_{sehen}} = \\frac{v·Δt}{Δt·(1 − v/c)} = \\frac{v}{1 − v/c}$.' },
        { opts: ['$4\\,c$', '$0{,}8\\,c$', '$1{,}33\\,c$'], ok: 0, why: '$\\frac{0{,}8\\,c}{0{,}2} = 4\\,c$. $0{,}8\\,c$ ist die echte Geschwindigkeit, $1{,}33\\,c = γ·v$ kommt aus einer falschen Formel.' }
      ] }
  ];

  /** Die beiden Reihenfolgen als orderq-Optionen (dieselben Objekte nutzt die Wiederholung, Welt 10) */
  const ORDERS = [K.DERIV_SCHEIN, STAB].map(P => ({ m: 'herleitung', q: `Bring die Schritte in eine richtige Reihenfolge: **${P.title}**`, steps: P.steps, free: P.free, task: P.task, intro: INTRO }));

  /* Fehlversuche zählt die Fragen-Folge (liveMiss: ein Fehlversuch je falscher Prüfung), darum finish(0) */
  const orderDef = (O, label, okText) => ({
    type: 'custom', q: O.q,
    // gelöst: orderq zeigt die fertige Reihenfolge (ohne alte Antworten: deren Buchstaben gehörten zur damaligen Mischung)
    done: () => orderq(Object.assign({}, O, { label, done: true })),
    make: finish => K.kbdSort(orderq(Object.assign({}, O, { label, okText, onSolved: () => finish(0) })))
  });
  const gapDef = G => ({
    type: 'custom', q: G.q,
    done: rec => K.withTries(gapq(Object.assign({}, G, { done: true })), rec),
    make: finish => gapq(Object.assign({}, G, { onSolved: () => finish(0) }))
  });

  registerMode('w6', 'herleitung', (root, ctx) => {
    const P = K.part('herleitung', ctx);
    const st = P.st;
    ctx.setHelp({ task: 'Herleitungen zur optischen Verzerrung: die scheinbare Geschwindigkeit v_schein = v/(1 − v/c) aus zwei Lichtblitzen und die Erklärung, warum ein quer anfliegender Stab gebogen aussieht.' });
    const defs = [
      orderDef(ORDERS[0], 'Herleitung', 'Von den zwei Blitzen über die gestauchten Ankünfte bis $v_{schein} = \\frac{v}{1 − v/c}$: Jeder Schritt folgt aus den vorherigen. Die beiden Ankunftszeiten dürfen tauschen.'),
      orderDef(ORDERS[1], 'Erklärung', 'Gleichzeitig ankommen ⇒ früher losgeschickt ⇒ weiter weg ⇒ Hyperbel. Gemessen bleibt der Stab gerade.'),
      ...GAPS.map(gapDef)
    ];
    root.append(
      profSays('Zwei Herleitungen, ein roter Faden: **Licht braucht Zeit.** Ordne die Schritte so, dass jeder nur das verwendet, was vorher schon dasteht. Danach drei Lückensätze.', { scale: 2 }),
      K.series({
        label: 'Teil', defs, P,
        onAll: () => {
          const m = K.mistakesOf(st);
          ctx.finish(starsFrom(m, 1, 4), `Herleitungen sitzen! ${missText(m)} Jetzt kannst du $v_{schein}$ in der Schularbeit selbst herleiten.`);
          P.end();
        }
      }).el,
      why('**Tipp zum Vorgehen:** Frag dich bei jedem Schritt: Woraus folgt er? Bei der Überlicht-Herleitung beginnt alles mit zwei Blitzen, dann kommen die Ankunftszeiten, dann ihr Abstand, zum Schluss $v_{schein}$. Die beiden Ankunftszeiten dürfen in beliebiger Reihenfolge stehen.', 'Warum? (Reihenfolge)'));
  });

  /* Wiederholung (Welt 10): beide Reihenfolgen (keine Herleitung für Teil C, die kommt aus Welt 1 und 2).
     Die Lückentexte bleiben im Modus: Sie setzen den Stab bzw. das anfliegende Objekt der Karte davor voraus. */
  if (typeof registerReview === 'function') registerReview('w6', { order: ORDERS });
})();
