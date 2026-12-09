'use strict';
/* =====================================================================
   Welt 6 · Modus 10: Spickzettel (nach dem Abgeben der Schularbeit)
   ===================================================================== */
(() => {
  const K = W6Kit;
  const NOTES = [
    { h: 'Der rote Faden: Sehen ≠ Messen', b: [
      '**Gesehen** wird Licht, das **gleichzeitig beim Auge ankommt**. Losgeschickt wurde es zu **verschiedenen** Zeiten.',
      '**Gemessen** wird mit Marken und Uhren direkt vor Ort: Orte **gleichzeitig im eigenen Inertialsystem** markiert (Welt 2, Welt 3).',
      'Längenkontraktion und Zeitdilatation sind Messungen, keine Täuschung. Das Aussehen ist ein **zusätzlicher** Effekt.',
      'Mitschrift (IMG_45843): „hyperbolischer Stab: sehen“ gegenüber „Stab: beobachten“. **Beobachten** heißt hier **messen**.'] },
    { h: 'Lichtlaufzeit', b: [
      '$$t = \\frac{s}{c}$$',
      'Mitschrift (IMG_45843): „Alles, was man sieht, ist in der Vergangenheit passiert. Je weiter etwas weg ist, desto weiter in der Vergangenheit.“',
      'Mond ≈ 1,3 s · Sonne ≈ 8 min 19 s · Proxima Centauri ≈ 4,2 Jahre · Jupiter je nach Stellung etwa 33 bis 54 min.',
      'Ole Rømer schloss 1676 aus den Verspätungen der Verfinsterungen des Jupitermonds Io, dass Licht Zeit braucht.',
      'Rezept: **Ankunft = Aussendezeit + Laufzeit.** Umgekehrt: Aussendezeit = Ankunft − Laufzeit.'] },
    { h: 'Der hyperbolische Stab', b: [
      'Gerader Stab, **quer** zu seiner Flugrichtung, fliegt mit $v$ direkt auf die Kamera zu. Beim Foto ist er gemessen $x$ entfernt.',
      'Licht eines Punkts im seitlichen Abstand $y$ war $τ$ unterwegs; damals war der Stab weiter weg: $X = x + v·τ$ und $c·τ = \\sqrt{X^2 + y^2}$.',
      'Stabmitte gesehen bei $$X = \\frac{x}{1 − v/c}$$',
      'Die Enden erscheinen **nach hinten gebogen** (früher losgeschickt, als der Stab weiter weg war). Die Lichtpunkte liegen **exakt auf einer Hyperbel**.',
      'Je näher der Stab kommt, desto stärker die Biegung (vier Stufen unten).',
      '**Gemessen**: gerade und volle Länge, denn quer zur Bewegung gibt es keine Kontraktion.',
      'Bei $v = 0$: kein Effekt, gesehen = gemessen (der Stab war beim Aussenden schon dort).'] },
    { h: 'Scheinbare Überlichtgeschwindigkeit', b: [
      'Objekt fliegt mit $v$ direkt auf dich zu. Zwei Blitze im Abstand $Δt$: Der zweite startet um $v·Δt$ näher.',
      'Ankünfte gestaucht: $Δt_{sehen} = Δt·(1 − \\frac{v}{c})$',
      '$$v_{schein} = \\frac{v}{1 − v/c}$$',
      '$0{,}5\\,c → 1\\,c$ · $0{,}6\\,c → 1{,}5\\,c$ · $0{,}75\\,c → 3\\,c$ · $0{,}8\\,c → 4\\,c$ · $0{,}9\\,c → 9\\,c$',
      'Umkehrung: $\\frac{v}{c} = \\frac{v_{schein}/c}{1 + v_{schein}/c}$, z. B. $4\\,c → 0{,}8\\,c$.',
      '**Kein Widerspruch:** Gemessen ist das Objekt langsamer als Licht. Nur die Ankünfte sind gestaucht, ein Laufzeiteffekt.',
      'Das gesehene Bild der **Stabmitte** nähert sich genau mit $v_{schein}$ (die Enden etwas langsamer).'] },
    { h: 'Die Uhr im Anflug', b: [
      '**Gemessen** (Zeitdilatation, Welt 2): Die Borduhr geht um den Faktor $γ$ langsamer, $Δt = γ·Δt_0$.',
      '**Gesehen** (zusätzlich die Laufzeit): $Δt_{sehen} = γ·(1 − \\frac{v}{c})·Δt_0$, beim Anflug **kürzer** als $Δt_0$.',
      'Bei $0{,}8\\,c$: $\\frac{5}{3}·0{,}2 = \\frac{1}{3}$. Die Uhr scheint 3-mal so schnell zu gehen, passend zu den 3 Geburtstagsgrüßen pro Jahr im Anflug (Welt 4).',
      'Der Faktor $γ·(1 − v/c) = \\sqrt{\\frac{1 − v/c}{1 + v/c}} = \\frac{1}{k}$ ist der Kehrwert des relativistischen Dopplerfaktors $k$ (Welt 5).'] },
    { h: 'Ergänzung (Bonus): Wegflug', b: [
      'Fliegt das Objekt direkt weg, hat jeder Blitz einen **längeren** Weg: $Δt_{sehen} = Δt·(1 + \\frac{v}{c})$.',
      '$v_{schein} = \\frac{v}{1 + v/c}$, nie mehr als $\\frac{c}{2}$.'] },
    { h: 'Bonus: Bullauge, Terrell, Jets', b: [
      '**Aberration:** $\\cos θ\' = \\frac{\\cos θ + v/c}{1 + v/c·\\cos θ}$. Sterne rücken in Flugrichtung zusammen; ein Stern, der in Ruhe seitlich ($90°$) steht, erscheint unter $\\cos θ\' = \\frac{v}{c}$. Entdeckt von James Bradley um 1728 (bis etwa 20″ durch die Erdbahn).',
      '**Doppler-Farben:** vorne blauer und heller, hinten röter und dunkler (Welt 5).',
      '**Terrell-Drehung** (Terrell und Penrose 1959): Ein quer vorbeifliegender Würfel wirkt gedreht statt gestaucht (zugewandte Seite $\\frac{L}{γ}$, hintere Fläche $\\frac{v}{c}·L$ sichtbar), eine Kugel wirkt trotz Kontraktion rund. 2025 an TU Wien und Universität Wien im Labor nachgestellt.',
      '**Jets:** In Quasaren (seit 1971, z. B. 3C 273) und im Jet von M87 ($4\\,c$ bis $6\\,c$, Hubble) sieht man scheinbare Überlichtgeschwindigkeit bei schrägem Anflug: $v_{schein} = \\frac{v·\\sin θ}{1 − v/c·\\cos θ}$.'] },
    { h: 'Häufige Fehler', b: [
      '„Wir sehen die Längenkontraktion direkt.“ ✗ → Sie ist eine Messung; ein Foto mischt Licht aus verschiedenen Zeiten ✓',
      '„Scheinbare Überlichtgeschwindigkeit widerlegt die Relativitätstheorie.“ ✗ → Laufzeiteffekt, gemessen $v < c$ ✓',
      '„Was ich sehe, passiert jetzt.“ ✗ → Es ist um $\\frac{s}{c}$ früher passiert ✓',
      '„Die Verzerrung ist die Längenkontraktion.“ ✗ → Quer zur Bewegung gibt es keine Kontraktion; die Biegung kommt von der Laufzeit ✓',
      'Enden „nach vorne“ gebogen ✗ → nach hinten (früher war der Stab weiter weg) ✓',
      'Anflug mit $\\frac{v}{1 + v/c}$ ✗ → $\\frac{v}{1 − v/c}$ ✓',
      'Ankunft = Aussendezeit **minus** Laufzeit ✗ → **plus** ✓',
      '„Beobachten“ = anschauen ✗ → in der Physik: messen ✓'] },
    { h: 'Ausblick', b: [
      '**Welt 7:** Was uns das Licht der Sterne über sie verrät – Farbe, Temperatur und Lebenslauf.',
      'Auch dort gilt: Was wir sehen, ist altes Licht.'] }
  ];

  registerMode('w6', 'spick', (root, ctx) => {
    ctx.setHelp({ task: 'Zusammenfassung zur optischen Verzerrung bei hohen Geschwindigkeiten: Sehen ≠ Messen, Lichtlaufzeit, hyperbolischer Stab, scheinbare Überlichtgeschwindigkeit, typische Fehler.', values: {} });
    const fig = K.stagesSvg(.6);
    const notes = NOTES.map((n, i) => {
      const sec = h('section', { class: `note spick ${i % 2 ? 'tilt-r' : ''} ${i % 3 === 0 ? 'tape' : ''}` },
        h('h3', { class: 'ink' }, n.h),
        h('ul', {}, ...n.b.map(t => (t.startsWith('$$') ? h('li', { class: 'fx-li', html: rich(t) }) : h('li', { html: rich(t) })))));
      if (i === 2) sec.append(h('div', { class: 'w6-fig w6-spick-fig', html: fig.svg }), h('p', { class: 'muted', html: rich('Vier Stufen bei $0{,}6\\,c$, exakt berechnet: blau gemessen, violett gesehen.') }));
      return sec;
    });
    root.append(
      profSays('Dein Spickzettel für Welt 6: der rote Faden, alle Formeln, die vier Stufen und die Fallen. (Nur zum Lernen, nicht für die echte Schularbeit!)', { scale: 2 }),
      h('div', { class: 'spick-grid' }, ...notes),
      h('div', { class: 'row', style: { justifyContent: 'center' } },
        h('button', { class: 'btn', type: 'button', onclick: () => Router.go('formelheft') }, 'Zum Formelheft'),
        h('button', { class: 'btn ghost', type: 'button', onclick: () => Router.back('w6') }, 'Zurück zu Welt 6')));
    return () => {};
  });

  /* Wiederholung (Welt 10), „Stimmt's?“: wörtlich aus diesem Zettel. Zwei Merksätze aus je zwei Sätzen (Aussage und
     Begründung) und zwei „Häufige Fehler“ („Aussage“ ✗ → Korrektur ✓; die Korrektur bekommt nur einen Schlusspunkt).
     Quellmodus ist, wo man es übt (Spickzettel ist erst nach dem Boss offen). */
  const pair = (m, s) => { const [t, why] = s.split(/(?<=\.) /); return { m, t, ok: true, why }; };
  const fault = s => { const [, t, why] = /^„(.+)“ ✗ → (.+) ✓$/.exec(s); return { m: 'errors', t, ok: false, why: why + '.' }; };
  if (typeof registerReview === 'function') registerReview('w6', {
    statements: [
      pair('detektiv', NOTES[0].b[2]),                                       // Messungen, keine Täuschung
      pair('kamera', NOTES[1].b[1].replace(/^Mitschrift \(IMG_45843\): „|“$/g, '')),   // Alles, was man sieht …
      fault(NOTES[7].b[1]),                                                  // Überlicht widerlegt die RT
      fault(NOTES[7].b[3])                                                   // Verzerrung = Längenkontraktion
    ]
  });
})();
