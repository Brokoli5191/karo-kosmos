'use strict';
/* =====================================================================
   Welt 8 · Modus 10: Spickzettel (nach dem Abgeben der Schularbeit)
   ===================================================================== */
(() => {
  const NOTES = [
    { h: 'Bezugssystem und Inertialsystem', b: [
      '**Geschwindigkeit braucht ein Bezugssystem:** Zweistein ruht relativ zu seinem Sitz, fährt aber relativ zum Boden im Kreis.',
      '**Inertialsystem (IS):** unbeschleunigt und ohne Drehung. Dort gilt Newton 1: Ohne Kraft bleibt ein Körper in Ruhe oder bewegt sich geradlinig gleichförmig.',
      'Jedes System, das sich relativ zu einem IS gleichförmig geradeaus bewegt, ist wieder ein IS (gleichförmig fahrender Zug, ruhig fliegendes Flugzeug).',
      'Kein IS: bremsender oder anfahrender Zug, Lift beim Anfahren, Bus in der Kurve, Ringelspiel.',
      'Die Erdoberfläche ist nur **näherungsweise** ein IS: Sie dreht sich (Foucault-Pendel, Wetter).'] },
    { h: 'Galilei', b: [
      '$$u′ = u − v$$',
      '$u$ = Geschwindigkeit im System S (z. B. Boden), $v$ = Geschwindigkeit des Systems S′ (z. B. Zug) relativ zu S, $u′$ = Geschwindigkeit relativ zu S′. Richtungen über das Vorzeichen.',
      'Rückbezug Welt 1: Im Äther-Bild hätte Licht relativ zur Erde $c − v$ haben müssen. Gemessen wurde $c$ (Postulat 2). Für Alltagsgeschwindigkeiten stimmt Galilei sehr gut.'] },
    { h: 'Kreisbewegung', b: [
      '$$ω = \\frac{2π}{T}$$',
      '$$v = ω·r = \\frac{2π·r}{T}$$',
      '$T$ in Sekunden, $ω$ in 1/s, $r$ = **Radius** (nicht Durchmesser).',
      'Herleitung: Ein Umlauf ist der Weg $2π·r$ in der Zeit $T$, der volle Winkel ist $2π$.'] },
    { h: 'Zentripetalkraft (echt)', b: [
      '$$F = \\frac{m·v^2}{r} = m·ω^2·r$$',
      'Im Inertialsystem die **resultierende** Kraft zur Mitte. Geliefert von einer echten Kraft: Seil/Faden, Haftreibung (Auto in der Kurve), Normalkraft (Rotor), Kette + Gewicht (Kettenkarussell), Gravitation (Mond).',
      'Keine zusätzliche vierte Kraft – sie ist der Name für die Resultierende.',
      'Herleitung: $F = \\frac{m·(ω·r)^2}{r} = m·ω^2·r$.'] },
    { h: 'Scheinkräfte', b: [
      'Kein Verursacher, keine Wechselwirkung, **keine Gegenkraft** (Newton 3). Man braucht sie nur in beschleunigten Systemen.',
      'Linear beschleunigt (Bus, Lift): Scheinkraft $F = m·a$ entgegen der Beschleunigung.',
      '**Zentrifugalkraft:** nach außen, $m·ω^2·r$, nur im mitrotierenden System. Im Inertialsystem gibt es sie nicht.',
      '**Corioliskraft:** wirkt nur auf Körper, die sich im rotierenden System **bewegen**.'] },
    { h: 'Kugel auf der Drehscheibe', b: [
      'Von außen (IS): Die losgelassene Kugel fliegt **tangential** geradeaus mit $v = ω·r$ – nicht radial nach außen!',
      'Mitrotierend: Dieselbe Bewegung ist eine gekrümmte Bahn: Die Kugel driftet nach außen und bleibt hinter der Drehung zurück (Zentrifugal- und Corioliskraft).',
      'Aus der Mitte gerollt: von außen gerade, mitrotierend nach rechts gekrümmt (Scheibe dreht gegen den Uhrzeigersinn).',
      'Wurf zum Partner: Die Kugel bekommt die Bahngeschwindigkeit des Werfers dazu (Galilei) und verfehlt.'] },
    { h: 'Corioliskraft', b: [
      '$$F = 2·m·v·ω$$',
      'Schulform (im Heft optional), gilt nur für $v ⟂ ω$: waagrecht auf der Drehscheibe, waagrecht am Pol.',
      'Drehung gegen den Uhrzeigersinn (Nordhalbkugel): Ablenkung nach **rechts**. Im Uhrzeigersinn (Südhalbkugel): nach **links**.',
      'Bonus: Auf der Erde ist der waagrechte Anteil $2·m·v·ω·\\sin φ$ – am Äquator null.',
      'Benannt nach Gaspard-Gustave de Coriolis (1835).'] },
    { h: 'Wetterkarte', b: [
      'Luft strömt vom hohen zum tiefen Druck, also zum **Tief** hin, und wird abgelenkt.',
      '**Tief:** Nordhalbkugel gegen den Uhrzeigersinn, Südhalbkugel im Uhrzeigersinn. **Hoch:** umgekehrt.',
      'Am Äquator keine waagrechte Ablenkung: In einem Streifen von etwa 5° um den Äquator entstehen kaum Wirbelstürme.',
      'Badewanne: $a = 2·v·ω ≈ 2·0{,}1\\,\\text{m/s}·7{,}3·10^{−5}\\,\\text{1/s}$',
      'Also $a ≈ 1{,}5·10^{−5}\\,\\text{m/s}^2$ – viel zu schwach. Den Drehsinn bestimmen Restströmungen und die Wannenform (Mythos).'] },
    { h: 'Erde und Foucault-Pendel', b: [
      '$$ω_{Erde} = \\frac{2π}{24\\,\\text{h}} = 7{,}27·10^{−5}\\,\\text{1/s}$$',
      '**Foucault, Paris 1851** (Panthéon, Pendel 67 m lang, Kugel 28 kg): Die Schwingungsebene dreht sich langsam gegenüber dem Boden – Nachweis der Erddrehung ohne Blick zum Himmel.',
      'Nordhalbkugel: im Uhrzeigersinn (von oben). Am Pol eine volle Drehung in etwa 24 h, am Äquator gar keine.',
      'Bonus: Bei der Breite $φ$ dauert eine volle Drehung $T ≈ \\frac{24\\,\\text{h}}{\\sin φ}$ (Wien: etwa 32 h). Genauer mit dem Sterntag 23 h 56 min, dann $ω = 7{,}29·10^{−5}$ 1/s.'] },
    { h: 'Rechenbeispiele', b: [
      'Plattenspieler, 45 Umdrehungen pro Minute: $T ≈ 1{,}33\\,\\text{s}$, $ω ≈ 4{,}71\\,\\text{1/s}$.',
      'Wiener Riesenrad: $d ≈ 61\\,\\text{m}$, $T ≈ 255\\,\\text{s}$ ⇒ $v ≈ 0{,}75\\,\\text{m/s} = 2{,}7\\,\\text{km/h}$.',
      'Kurve: $m = 1200\\,\\text{kg}$, $54\\,\\text{km/h} = 15\\,\\text{m/s}$, $r = 75\\,\\text{m}$ ⇒ $F = 3600\\,\\text{N}$.',
      'Coriolis am Pol: Zug $400\\,\\text{t}$, $72\\,\\text{km/h}$ ⇒ $F = 2·m·v·ω$ mit $400\\,000\\,\\text{kg}$, $20\\,\\text{m/s}$, also $F ≈ 1160\\,\\text{N}$.'] },
    { h: 'Typische Fallen', b: [
      '**Falsch:** „Im Inertialsystem wirkt eine Zentrifugalkraft nach außen.“ **Richtig:** nur im mitrotierenden System.',
      '**Falsch:** „Die losgelassene Kugel fliegt nach außen.“ **Richtig:** von außen tangential geradeaus.',
      '**Falsch:** „Der Badewannen-Wirbel dreht wegen Coriolis.“ **Richtig:** viel zu schwach, Mythos.',
      '**Falsch:** „Auf der Südhalbkugel lenkt Coriolis auch nach rechts ab.“ **Richtig:** nach links.',
      '**Falsch:** $F = 2·m·v·ω$ blind einsetzen. **Richtig:** nur für $v ⟂ ω$ (am Äquator nach Norden: null).',
      '**Rechenfehler:** $T$ in Minuten, km/h nicht umgerechnet, Durchmesser statt Radius, Faktor 2 vergessen, $ω$ statt $ω^2$.'] },
    { h: 'Ausblick', b: [
      'Themen der Mitschrift (IMG_45840, IMG_45841): Kugel auf der Drehplatte, Zentrifugal- gegen Zentripetalkraft, ruhende gegen rotierende Scheibe, Tiefdruckgebiet, Geschwindigkeit braucht ein Bezugssystem.',
      '**Welt 9:** Weltbilder und Kepler – wie lange gestritten wurde, ob sich die Erde dreht und bewegt.'] }
  ];

  function render(root, ctx) {
    ctx.setHelp({ task: 'Zusammenfassung zu Bezugssystemen und Inertialsystemen, Galilei-Transformation, Kreisbewegung, Zentripetalkraft, Scheinkräften (Zentrifugal- und Corioliskraft), Wetter und Foucault-Pendel.', values: {} });
    root.append(
      W8.say(W8.PROF, 'Dein Spickzettel für Welt 8 – alles Wichtige auf einen Blick. (Zum Lernen, nicht für die echte Schularbeit!)'),
      h('div', { class: 'spick-grid' }, ...NOTES.map((n, i) => h('section', { class: `note spick ${i % 2 ? 'tilt-r' : ''} ${i % 3 === 0 ? 'tape' : ''}` },
        h('h3', { class: 'ink' }, n.h),
        h('ul', {}, ...n.b.map(t => (t.startsWith('$$') ? h('li', { class: 'fx-li', html: rich(t) }) : h('li', { html: rich(t) }))))))),
      h('div', { class: 'row', style: { justifyContent: 'center' } },
        h('button', { class: 'btn', type: 'button', onclick: () => Router.go('formelheft') }, 'Zum Formelheft'),
        h('button', { class: 'btn ghost', type: 'button', onclick: () => Router.back('w8') }, 'Zurück zu Welt 8')));
  }
  render.data = { NOTES };
  registerMode('w8', 'spick', render);
})();
