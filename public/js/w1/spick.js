'use strict';
/* =====================================================================
   Welt 1 · Modus 7: Spickzettel (nach dem Boss freigeschaltet)
   ===================================================================== */
(() => {
  const NOTES = [
    { h: 'Ausgangslage', b: [
      'Licht ist eine **Welle** (Interferenz).',
      'Wellen brauchten nach damaliger Vorstellung ein **Medium** (Schall braucht Luft) ⇒ Hypothese: ruhender **Äther** füllt den Raum.',
      'Erde fliegt mit ca. **30 km/s** um die Sonne, durch den Äther ⇒ „**Ätherwind**“ ⇒ $c$ relativ zur Erde müsste richtungsabhängig sein (klassisch: $u\' = u − v$).'] },
    { h: 'Boot-Analogie', b: [
      'Fluss = Äther, Strömung $v$ = Ätherwind, Boot fährt mit $c$ relativ zum Wasser, Strecke $d$ hin und zurück.',
      '$$γ = \\frac{1}{\\sqrt{1 − v^2/c^2}}$$',
      'Quer: schräg halten, $c^2 = v^2 + c_{eff}^2$ ⇒ $c_{eff} = \\sqrt{c^2 − v^2}$',
      '$$Δt_{quer} = \\frac{2d}{\\sqrt{c^2 − v^2}} = \\frac{2d}{c}·γ$$',
      'Längs: hin $c + v$, zurück $c − v$',
      '$$Δt_{längs} = \\frac{d}{c+v} + \\frac{d}{c−v} = \\frac{2dc}{c^2 − v^2} = \\frac{2d}{c}·γ^2$$',
      '$$\\frac{Δt_{quer}}{Δt_{längs}} = \\sqrt{1 − v^2/c^2} < 1$$',
      'Quer ist schneller: Der Rückweg gegen die Strömung kostet mehr Zeit, als der Hinweg spart.',
      'Grenzfälle: $v = c$ ⇒ längs nie zurück (Division durch 0). $v > c$ ⇒ Wurzel aus negativer Zahl.'] },
    { h: 'Interferometer', b: [
      'Lichtquelle → **Strahlteiler** (halbdurchlässiger Spiegel, 45°) → zwei senkrechte Arme → Spiegel → zurück zum Strahlteiler → Überlagerung am Schirm: **Interferenzstreifen**.',
      'Gangunterschied $Δs = k·λ$ ⇒ hell, $Δs = (k + ½)·λ$ ⇒ dunkel.',
      'Spiegel um $λ/2$ verschieben ⇒ Weg ändert sich um $λ$ ⇒ **1 Streifen** wandert durch ⇒ extrem empfindlich.'] },
    { h: 'Erwartung mit Äther', b: [
      'Laufzeitunterschied $Δt ≈ \\frac{d}{c}·\\frac{v^2}{c^2}$, Gangunterschied $Δs ≈ d·\\frac{v^2}{c^2}$',
      'Drehung um 90° tauscht die Rollen der Arme:',
      '$$N = \\frac{2d·v^2}{c^2·λ}$$',
      '**Warum drehen?** Arme nie exakt gleich lang ⇒ Vergleich vor/nach der Drehung hebt den Fehler auf.',
      '1887: $d ≈ 11$ m (Mehrfachreflexion), $v = 30$ km/s, $λ ≈ 550$ nm ⇒ 110 nm pro Stellung, 220 nm ≈ 0,4 λ ⇒ **≈ 0,4 Streifen** erwartet.'] },
    { h: 'Durchführung 1887', b: [
      '**Cleveland, Juli 1887**, mittags und abends gemessen.',
      'Steinplatte (ca. 1,5 m) schwimmt auf **Quecksilber**: langsam drehbar, kaum Erschütterungen.',
      'Licht einer **Lampe**, kein Laser (den gibt es erst ab 1960). Schulversuche heute: Laser = kohärentes Licht.',
      'Idee für Wiederholungen: andere Jahreszeiten, falls die Erde gerade zufällig mit dem Äther mitläuft.'] },
    { h: 'Ergebnis', b: [
      'Beobachtet: max. ca. **0,02 Streifen**, im Mittel deutlich unter 0,01 ⇒ weit unter 0,4 ⇒ **Nullresultat**.',
      'Seitdem immer genauer wiederholt: immer null.'] },
    { h: 'Rettungsversuche', b: [
      '**Äthermitführung** (Erde zieht den Äther mit): widerlegt.',
      '**Lorentz-FitzGerald-Kontraktion**: Arm in Bewegungsrichtung schrumpft auf $d/γ$ ($L = L_0/γ$). Rettet den Äther **ad hoc**. ⇒ Welt 2'] },
    { h: 'Einstein 1905', b: [
      'Es gibt **keinen Äther** und **kein ausgezeichnetes Ruhesystem**.',
      '**Postulat 1 – Relativitätsprinzip:** Die Naturgesetze sind in allen Inertialsystemen gleich. Kein Experiment kann eine „absolute“ Geschwindigkeit messen.',
      '**Postulat 2 – Konstanz der Lichtgeschwindigkeit:** $c$ im Vakuum ($≈ 3·10^8$ m/s) ist in allen Inertialsystemen gleich, unabhängig von der Bewegung von Quelle und Beobachter.'] },
    { h: 'Folgen', b: [
      'Die klassische Addition $u\' = u − v$ gilt für Licht **nicht**.',
      'Zeit und Länge können nicht mehr absolut sein ⇒ Welt 2: $Δt = γ·Δt_0$, $L = L_0/γ$.'] }
  ];

  registerMode('w1', 'spick', (root, ctx) => {
    ctx.setHelp({ task: 'Zusammenfassung zum Michelson-Morley-Experiment und zu den Postulaten der speziellen Relativitätstheorie: Äther und Ätherwind, Boot-Analogie mit den Laufzeiten quer und längs, Interferometer, Erwartung und Nullresultat 1887, Rettungsversuche, Einsteins Postulate.' });
    root.append(
      profSays('Dein Spickzettel für Welt 1. Alles Wichtige auf einen Blick. (Nur zum Lernen, nicht für die echte Schularbeit!)', { scale: 2 }),
      h('div', { class: 'spick-grid' }, ...NOTES.map((n, i) => h('section', { class: `note spick ${i % 2 ? 'tilt-r' : ''} ${i % 3 === 0 ? 'tape' : ''}` },
        h('h3', { class: 'ink' }, n.h),
        h('ul', {}, ...n.b.map(t => t.startsWith('$$') ? h('li', { class: 'fx-li', html: rich(t) }) : h('li', { html: rich(t) })))))),
      h('div', { class: 'row', style: { justifyContent: 'center' } },
        h('button', { class: 'btn', onclick: () => Router.go('formelheft') }, 'Zum Formelheft'),
        h('button', { class: 'btn ghost', onclick: () => Router.back('w1') }, 'Zurück zu Welt 1')));
  });
})();
