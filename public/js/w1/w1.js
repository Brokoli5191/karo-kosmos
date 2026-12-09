'use strict';
/* =====================================================================
   Welt 1: Michelson-Morley-Experiment & Postulate der sRT
   Diese Datei meldet die Welt an (Modi + Formeln). Jeder Modus hängt
   sich in seiner eigenen Datei per registerMode('w1', id, render) ein.
   ===================================================================== */
registerWorld({
  id: 'w1',
  intro: 'Willkommen in Welt 1! Im 19. Jahrhundert war man sich sicher: Licht ist eine Welle, also braucht es ein Medium, den **Äther**. 1887 wollten Michelson und Morley den „Ätherwind“ messen und fanden: nichts. Genau dieses Nichts hat die Physik umgekrempelt. Tipp: Spiel die Modi der Reihe nach.',
  modes: [
    { id: 'comic', title: 'Die Jagd nach dem Äther', icon: 'iComic', stars: true,
      desc: 'Comic zum Durchtippen: von der Äther-Idee bis zu Einsteins Postulaten, mit Vorhersage-Fragen.' },
    { id: 'boot', title: 'Boot-Rennen', icon: 'boat', stars: true,
      desc: 'Quer gegen längs: Wer ist zuerst zurück? Regler für $c$ und $v$, dazu $γ$ und $γ^2$ live.' },
    { id: 'labor', title: 'Interferometer-Labor', icon: 'iW1', stars: true,
      desc: 'Aufbauen, Spiegel verschieben, Apparat drehen: Welt mit Äther gegen echte Messung.' },
    { id: 'puzzle', title: 'Herleitungs-Puzzle', icon: 'iPuzzle', stars: true,
      desc: 'Rechenschritte für $Δt_{quer}$, $Δt_{längs}$ und ihr Verhältnis ordnen, dazu ein Lückentext.' },
    { id: 'sorter', title: 'Postulate-Sortierer', icon: 'iSort', stars: true,
      desc: 'Aussagen zuordnen: Postulat 1, Postulat 2 oder „klassisch, aber falsch“?' },
    { id: 'boss', title: 'Boss: Schularbeit', icon: 'iBoss', stars: true,
      desc: 'Gemischte Aufgaben wie bei der Schularbeit: Multiple Choice, Rechnen, eine Herleitung, Erklären. Mit Punkten und Note.' },
    { id: 'spick', title: 'Spickzettel', icon: 'iSpick', stars: false, requires: 'boss',
      lockedText: 'Wird freigeschaltet, sobald du den Boss (Schularbeit) geschafft hast.',
      desc: 'Die ganze Welt auf einem Zettel.' }
  ],
  formulas: [
    { id: 'w1-add', unlock: 'comic', title: 'Klassische Geschwindigkeitsaddition',
      tex: "u' = u − v",
      note: 'Galt im Äther-Bild auch für Licht. Für Licht ist sie **falsch** (Postulat 2).' },
    { id: 'w1-nums', unlock: 'comic', title: 'Wichtige Zahlen',
      text: '$c ≈ 3·10^8\\,\\text{m/s}$<br>$v_{Erde} ≈ 30\\,\\text{km/s} = 3·10^4\\,\\text{m/s}$<br>$v/c ≈ 10^{−4}$, also $v^2/c^2 ≈ 10^{−8}$' },
    { id: 'w1-gamma', unlock: 'boot', title: 'Gamma-Faktor',
      tex: 'γ = \\frac{1}{\\sqrt{1 − v^2/c^2}}',
      note: 'Immer $γ ≥ 1$. Bei $v = 0$ ist $γ = 1$, für $v → c$ wächst $γ$ über alle Grenzen.' },
    { id: 'w1-vl', unlock: 'boot', title: 'Eff. Geschwindigkeit längs',
      tex: 'c + v \\;\\;\\text{bzw.}\\;\\; c − v',
      note: 'Hinweg mit der Strömung, Rückweg gegen die Strömung.' },
    { id: 'w1-vq', unlock: 'boot', title: 'Eff. Geschwindigkeit quer',
      tex: '\\sqrt{c^2 − v^2}',
      note: 'Pythagoras: $c^2 = v^2 + c_{eff}^2$, weil das Boot schräg gegen die Strömung hält.' },
    { id: 'w1-hd', unlock: 'labor', title: 'Interferenz: hell und dunkel',
      tex: 'Δs = k·λ \\;\\;\\text{(hell)}\\\\Δs = (k + ½)·λ \\;\\;\\text{(dunkel)}',
      note: '$Δs$ = Gangunterschied, $k$ = 0, 1, 2, …' },
    { id: 'w1-l2', unlock: 'labor', title: 'Spiegel verschieben',
      text: 'Spiegel um $λ/2$ verschieben ⇒ Weg ändert sich um $λ$ ⇒ genau **ein Streifen** wandert durch.' },
    { id: 'w1-ds', unlock: 'labor', title: 'Erwarteter Unterschied (Äther)',
      tex: 'Δt ≈ \\frac{d}{c}·\\frac{v^2}{c^2} \\;\\;\\;\\; Δs ≈ d·\\frac{v^2}{c^2}',
      note: 'Pro Stellung des Apparats. 1887: $Δs ≈ 110\\,\\text{nm}$.' },
    { id: 'w1-N', unlock: 'labor', title: 'Erwartete Streifenverschiebung',
      tex: 'N = \\frac{2d·v^2}{c^2·λ}',
      note: 'Drehung um 90° tauscht die Arme, daher der Faktor 2. 1887: $N ≈ 0{,}4$. Gemessen: fast nichts.' },
    { id: 'w1-tq', unlock: 'puzzle', title: 'Laufzeit quer',
      tex: 'Δt_{quer} = \\frac{2d}{\\sqrt{c^2 − v^2}} = \\frac{2d}{c}·γ',
      note: 'Im Heft (IMG_45842) heißt diese Zeit $Δt\'$ (Boot 1, quer). **Achtung:** In Welt 2 (Lichtuhr) bedeutet $Δt\'$ etwas anderes – dort ist es die Eigenzeit.' },
    { id: 'w1-tl', unlock: 'puzzle', title: 'Laufzeit längs',
      tex: 'Δt_{längs} = \\frac{d}{c + v} + \\frac{d}{c − v} = \\frac{2d}{c}·γ^2',
      note: 'Im Heft (IMG_45842) heißt diese Zeit $Δt\'\'$ (Boot 2, längs). **Achtung:** In Welt 2 (Lichtuhr) ist $Δt\'\'$ die Zeit der vorbeifliegenden Uhr.' },
    { id: 'w1-ratio', unlock: 'puzzle', title: 'Verhältnis quer : längs',
      tex: '\\frac{Δt_{quer}}{Δt_{längs}} = \\sqrt{1 − v^2/c^2} < 1',
      note: 'Quer ist schneller zurück.' },
    { id: 'w1-p1', unlock: 'sorter', title: 'Postulat 1: Relativitätsprinzip',
      text: 'Die Naturgesetze sind in allen Inertialsystemen gleich. Kein Experiment kann eine „absolute“ Geschwindigkeit messen.' },
    { id: 'w1-p2', unlock: 'sorter', title: 'Postulat 2: Konstanz von c',
      text: 'Die Lichtgeschwindigkeit im Vakuum $c ≈ 3·10^8\\,\\text{m/s}$ ist in allen Inertialsystemen gleich, unabhängig von der Bewegung von Quelle und Beobachter.' },
    { id: 'w1-lf', unlock: 'boss', title: 'Vorschau Welt 2: Längenkontraktion',
      tex: 'L = \\frac{L_0}{γ}',
      note: 'Lorentz und FitzGerald nahmen das ad hoc für den Arm in Bewegungsrichtung an, um den Äther zu retten. Einstein liefert in Welt 2 die echte Begründung.' }
  ]
});

/**
 * Labor-Layout der Welt 1: labSplit mit der bisherigen Handy-Reihenfolge.
 * sim = Bühne und ihre Anzeigen (Laptop links), side = Regler und Fragen (Laptop rechts),
 * phone = dieselben Teile in der Reihenfolge, in der sie am Handy untereinander stehen (wie bisher).
 * gap18: Das Labor steht direkt im Modus-Rahmen, dort sind die Abstände 18 px (sonst 14 px wie in .stack).
 */
function w1Lab(sim, side, phone, { gap18 = false } = {}) {
  phone.forEach((el, i) => { if (el) el.style.setProperty('--ph', i); });
  const el = labSplit(sim, side);
  el.classList.add('w1-split');
  if (gap18) el.classList.add('w1-g18');
  /**
   * Später gebautes Teil in die rechte Spalte, ph = sein Platz in der Handy-Reihenfolge.
   * first: ganz oben (Fragen-Stepper über den Reglern: Nach „Weiter“ springt die Seite dann nicht von der Bühne weg).
   */
  el.addQ = (x, ph, first = false) => { x.style.setProperty('--ph', ph); el.querySelector('.lab-q')[first ? 'prepend' : 'append'](x); };
  /**
   * Höchste Bühnenhöhe für makeCanvas: nebeneinander (Laptop) niedriger, damit Bühne und Anzeigen ganz auf den Schirm
   * passen (die Spalte bleibt beim Scrollen stehen), untereinander wie bisher. makeCanvas rechnet bei jeder
   * Größenänderung neu und liest dabei den Wert (Math.min ruft valueOf auf).
   */
  el.maxH = (side, single) => ({ valueOf: () => (getComputedStyle(el.firstElementChild).display === 'grid' ? side : single) });
  return el;
}

/* Klänge (Physik zum Hören): Streifen-Tick, Plätschern beim Start, Glocke bei der Ankunft */
if (typeof Sound !== 'undefined') {
Sound.register('w1Fringe', K => { K.tone(1760, 0, .02, { type: 'square', v: .35, exact: true }); K.noise(0, .012, { type: 'highpass', f: 5000, v: .4 }); }, { cls: 'phys', vary: false });
Sound.register('w1Splash', K => { K.noise(0, .32, { type: 'lowpass', f: 1400, f2: 300, v: .8, a: .02 }); K.noise(.06, .2, { f: 2400, f2: 900, q: 2, v: .35 }); }, { cls: 'phys' });
Sound.register('w1Arrive', K => { K.tone(784, 0, .6, { type: 'sine', v: .5 }); K.tone(784 * 2.76, 0, .25, { type: 'sine', v: .12 }); }, { cls: 'phys', vary: false });
}

/* Textkorrekturen für schon gespeicherte Fehlerheft-Einträge (API §12) */
if (typeof Fehlerheft !== 'undefined') Fehlerheft.correct('w1', [
  ['Kein Körper und kein Signal erreicht oder überschreitet die Geschwindigkeit $c$.', 'Kein Signal ist schneller als $c$, und kein Körper mit Masse erreicht $c$.']
]);
