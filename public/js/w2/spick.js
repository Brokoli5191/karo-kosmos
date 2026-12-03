'use strict';
/* =====================================================================
   Welt 2 · Modus 10: Spickzettel (nach dem Boss freigeschaltet)
   ===================================================================== */
(() => {
  const NOTES = [
    { h: 'Grundidee', b: [
      'Aus Welt 1: $c$ ist in allen Inertialsystemen gleich (Postulat 2).',
      'Daraus folgt: **Zeit und Länge sind nicht absolut**. Bewegte Uhren gehen langsamer, bewegte Längen sind in Bewegungsrichtung kürzer.',
      '**Kontrollfrage für jede Aufgabe:** Relativ zu wem bewegt sich die Uhr? **Der misst die längere Zeit.**'] },
    { h: 'Gamma-Faktor', b: [
      '$$γ = \\frac{1}{\\sqrt{1 − v^2/c^2}}$$',
      '$γ$ ist dimensionslos und immer $γ ≥ 1$. Bei $v = 0$ ist $γ = 1$; für $v → c$ geht $γ → ∞$.',
      'Umkehrung: $$v = c·\\sqrt{1 − 1/γ^2}$$',
      'Wertetabelle: $0{,}1c → 1{,}005$ · $0{,}5c → 1{,}155$ · $0{,}6c → 1{,}25$ · $0{,}8c → 1{,}667$ · $0{,}866c → 2$ · $0{,}9c → 2{,}294$ · $0{,}95c → 3{,}203$ · $0{,}99c → 7{,}089$ · $0{,}999c → 22{,}37$'] },
    { h: 'Zeitdilatation', b: [
      'Formelheft: $$Δt = γ·Δt_0$$',
      'Mitschrift: $$Δt\'\' = Δt\'·γ$$',
      'Brücke: $Δt_0 = Δt\'$ ist die **Eigenzeit**. Das ist die Zeit der Uhr in ihrem eigenen Ruhesystem – beide Ticks am selben Ort. Sie ist **immer die kleinste** gemessene Zeit.',
      'Merksatz der Mitschrift: „Relativ zu einem Beobachter bewegte Uhren gehen um den Gamma-Faktor langsamer als Uhren, die bezüglich zum Beobachter ruhen.“',
      'Gilt für **jede** Uhr: Herzschlag, Zerfall, Atomuhr. Sonst könnte man mit zwei Uhrentypen die eigene Bewegung feststellen – Widerspruch zu Postulat 1.'] },
    { h: 'Herleitung Zeitdilatation', b: [
      '1. RS1: $Δt\' = d/c$ ⇒ $d = c·Δt\'$ (Eigenzeit, beide Ticks am selben Ort).',
      '2. RS2: $s = v·Δt\'\'$, $e = c·Δt\'\'$.',
      '3. Pythagoras: $s^2 + d^2 = e^2$ ⇒ $d^2 = e^2 − s^2$. ($d$ ist quer zur Bewegung und bleibt gleich.)',
      '4. $(c·Δt\')^2 = (c·Δt\'\')^2 − (v·Δt\'\')^2$.',
      '5. $c^2·Δt\'^2 = Δt\'\'^2·(c^2 − v^2)$ **| : c²**.',
      '6. $Δt\'^2 = Δt\'\'^2·(1 − v^2/c^2)$ **| √**.',
      '7. $Δt\' = Δt\'\'·\\sqrt{1 − v^2/c^2}$ ⇒ $Δt\'\' = Δt\'·\\frac{1}{\\sqrt{1 − v^2/c^2}} = Δt\'·γ$.',
      '**Stolperfalle:** $d = e^2 − s^2$ ist falsch. Richtig ist $d^2 = e^2 − s^2$.'] },
    { h: 'Längenkontraktion', b: [
      '$$L = \\frac{L_0}{γ}$$',
      '$L_0$ = **Eigenlänge** (im Ruhesystem des Objekts gemessen) = immer die **größte** Länge.',
      'Nur in **Bewegungsrichtung**; quer zur Bewegung bleibt alles gleich.',
      'Merksätze: „Aus der Sicht eines ruhenden Beobachters erscheint ein bewegter Gegenstand in seiner Bewegungsrichtung verkürzt, und zwar umso mehr, je größer seine Geschwindigkeit ist.“ (erscheint = wird gemessen, nicht gesehen) – „Bewegte Uhren gehen langsamer, bewegte Objekte schrumpfen.“',
      'Gedankenexperiment: Anfang und Ende **gleichzeitig** markieren (Idee 1: Kette synchronisierter Uhren am Bahnhof; Idee 2: Spritzpistolen vorne und hinten im Zug). Zwei Ereignisse an verschiedenen Orten längs der Fahrtrichtung, die im Bahnhof gleichzeitig sind, sind im Zug nicht gleichzeitig.'] },
    { h: 'Herleitung Längenkontraktion', b: [
      '1. Zug mit Eigenlänge $L_0$ fährt mit $v$ an B vorbei.',
      '2. Im Zugsystem saust B mit $v$ am Zug entlang: $Δt = L_0/v$. Das messen **zwei Uhren** im Zug – keine Eigenzeit.',
      '3. B erlebt Anfang und Ende am selben Ort: Ihre Uhr misst die Eigenzeit $Δt_0 = Δt/γ$.',
      '4. Für B: $L = v·Δt_0 = v·\\frac{L_0/v}{γ} = \\frac{L_0}{γ}$.'] },
    { h: 'Bonus: Lorentz-FitzGerald', b: [
      'Im Äther-Bild: Längsarm auf $d/γ$ verkürzt (ad hoc von Lorentz und FitzGerald angenommen).',
      '$$Δt_{längs} = \\frac{d/γ}{c+v} + \\frac{d/γ}{c−v} = \\frac{2d}{c}·\\frac{1}{γ}·γ^2 = \\frac{2d}{c}·γ = Δt_{quer}$$',
      'Damit wäre das Nullresultat erklärt – aber die Verkürzung bleibt eine **ad-hoc-Annahme**. Einstein braucht keinen Äther: Bei ihm folgt $L = L_0/γ$ aus den Postulaten.'] },
    { h: 'Myonen', b: [
      'Entstehen in ca. **10 km** Höhe. $τ_0 = 2{,}2\\,\\text{µs}$ (Eigenzeit), $v = 0{,}999\\,c$ ⇒ $γ ≈ 22{,}4$.',
      'Klassisch: Reichweite $v·τ_0 ≈ 659$ m ⇒ fast keine kommen an.',
      'Erdsystem (Zeitdilatation): $τ = γ·τ_0 ≈ 49\\,\\text{µs}$ ⇒ Reichweite $≈ 14{,}7$ km $> 10$ km.',
      'Myonsystem (Längenkontraktion): Atmosphäre $L = 10\\,\\text{km}/γ ≈ 447$ m $< 659$ m.',
      '**Kernaussage:** Beide Systeme sagen dasselbe Messergebnis voraus – nur die Erklärung ist anders.',
      'Bonus: $N = N_0·e^{−t/τ_0}$ (t = Eigenzeit). Bei $0{,}995\\,c$ aus 10 km relativistisch $≈ 22\\,\\%$, klassisch $≈ 2·10^{−7}$.'] },
    { h: 'Rechenbeispiele', b: [
      '$v = 0{,}6\\,c$ ⇒ $γ = 1{,}25$: Myon $2\\,\\text{µs} → 2{,}5\\,\\text{µs}$; Stab $100\\,\\text{m} → 80\\,\\text{m}$.',
      '$v = 0{,}8\\,c$ ⇒ $γ = \\frac{5}{3}$: 3 Jahre Bordzeit ⇒ 5 Jahre Erdzeit; Raumschiff $100\\,\\text{m} → 60\\,\\text{m}$.',
      'Umkehrung: $γ = 2$ ⇒ $v ≈ 0{,}866\\,c$.'] },
    { h: 'Grenzfälle', b: [
      '$v = 0$: $γ = 1$, $Δt\'\' = Δt\'$ – ruhende Uhren gehen gleich.',
      '$v ≪ c$: $γ ≈ 1$ – Alltag klassisch. ($γ − 1 ≈ \\frac{v^2}{2c^2}$.)',
      '$0 < v < c$: $γ > 1$ – bewegte Uhr langsamer, klassische Physik stimmt nicht mehr.',
      '$v → c$: $γ → ∞$, $Δt\'\' → ∞$ – fast Stillstand. **Nicht** mit schwarzen Löchern verwechseln: Das ist gravitative Zeitdilatation (aRT).',
      '$v = c$: Division durch 0 – für Körper mit Masse unmöglich; Licht hat kein Inertialsystem.',
      '$v > c$: negative Zahl unter der Wurzel – nicht reell, nicht möglich.'] },
    { h: 'Alltag (Bonus)', b: [
      'Nur der sRT-Anteil, Näherung $γ − 1 ≈ \\frac{v^2}{2c^2}$.',
      'Flugzeug $250$ m/s: $≈ 30$ ns pro Tag.',
      'ISS $7{,}66$ km/s: $≈ 28\\,\\text{µs}$ pro Tag, $≈ 0{,}01$ s pro Jahr.',
      'GPS-Satellit $3{,}87$ km/s: $≈ 7\\,\\text{µs}$ pro Tag langsamer. Die aRT wirkt mit $≈ +45\\,\\text{µs}$ pro Tag dagegen, netto $≈ +38\\,\\text{µs}$ pro Tag. Ohne Korrektur wäre GPS nach einem Tag um $≈ 10$ km daneben.'] },
    { h: 'Häufige Fehler', b: [
      '$d = e^2 − s^2$ ✗ → $d^2 = e^2 − s^2$ ✓',
      '$Δt\'\' = Δt\'/γ$ ✗ → $Δt\'\' = Δt\'·γ$ ✓ (IMG_45849 nicht übernehmen. Nicht über die Striche merken, sondern über die Rolle: $Δt = γ·Δt_0$, die Eigenzeit ist die kürzere.)',
      '$γ < 1$ ✗ → $γ ≥ 1$ ✓',
      'Kontraktion quer zur Bewegung ✗ → nur längs ✓',
      '$L = L_0·γ$ ✗ → $L = L_0/γ$ ✓',
      '„Licht hat ein Inertialsystem, in dem es ruht“ ✗',
      '„Uhren bei schwarzen Löchern sind sRT“ ✗ → aRT, gravitative Zeitdilatation.',
      'Eigenzeit beim falschen Beobachter ✗ → die Uhr selbst misst $Δt_0$.'] },
    { h: 'Ausblick', b: [
      'Symmetrie: Für RS1 geht die Uhr von RS2 langsamer – und umgekehrt. Beide haben recht, solange keiner umdreht.',
      'Aufgelöst wird das in **Welt 3** (Relativität der Gleichzeitigkeit) und **Welt 4** (Zwillinge).',
      'Der Zug misst die Markierungen nicht als gleichzeitig – genau darum ist die Länge relativ.'] }
  ];

  registerMode('w2', 'spick', (root, ctx) => {
    ctx.setHelp({ task: 'Zusammenfassung zu Gamma-Faktor, Zeitdilatation und Längenkontraktion: Formeln, Herleitung, Grenzfälle, Myonen und häufige Fehler.' });
    root.append(
      profSays('Dein Spickzettel für Welt 2. Alles Wichtige auf einen Blick – Formeln, Herleitung, Grenzfälle, Myonen. (Nur zum Lernen, nicht für die echte Schularbeit!)', { scale: 2 }),
      h('div', { class: 'spick-grid' }, ...NOTES.map((n, i) => h('section', { class: `note spick ${i % 2 ? 'tilt-r' : ''} ${i % 3 === 0 ? 'tape' : ''}` },
        h('h3', { class: 'ink' }, n.h),
        h('ul', {}, ...n.b.map(t => t.startsWith('$$') ? h('li', { class: 'fx-li', html: rich(t) }) : h('li', { html: rich(t) })))))),
      h('div', { class: 'row', style: { justifyContent: 'center' } },
        h('button', { class: 'btn', onclick: () => Router.go('formelheft') }, 'Zum Formelheft'),
        h('button', { class: 'btn ghost', onclick: () => Router.back('w2') }, 'Zurück zu Welt 2')));
  });
})();
