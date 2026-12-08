'use strict';
/* =====================================================================
   Welt 2: Gamma-Faktor, Zeitdilatation, Längenkontraktion
   Diese Datei meldet die Welt an (Modi + Formeln). Jeder Modus hängt
   sich in seiner eigenen Datei per registerMode('w2', id, render) ein.
   ===================================================================== */
registerWorld({
  id: 'w2',
  intro: 'In Welt 1 war $c$ für alle gleich. Jetzt ziehen wir die Konsequenz: **Zeit und Länge sind nicht absolut**. Zuerst die Lichtuhr als Denkwerkzeug, dann $γ$, die Zeitdilatation und die Längenkontraktion – beide mit Herleitung. Merksatz für alles: **Für wen sich die Uhr bewegt, der misst die längere Zeit.** Die Uhr selbst misst die **Eigenzeit** $Δt_0$ – sie ist immer die kleinste.',
  warn: { title: 'Achtung: Die Striche bedeuten jetzt etwas anderes!', text: 'In Welt 1 (Boot, Michelson-Morley) steht in der Mitschrift $Δt\'$ für **quer** und $Δt\'\'$ für **längs** (IMG_45842). Ab jetzt, bei der Lichtuhr (IMG_45847), ist $Δt\'$ die **Eigenzeit** der ruhenden Uhr in RS1 und $Δt\'\'$ die Zeit in RS2, für die die Uhr vorbeifliegt. Gleiche Striche, andere Bedeutung: Merk dir die **Rolle**, nicht den Strich – $Δt = γ·Δt_0$.' },
  modes: [
    { id: 'comic', title: 'Comic: Zweistein hat’s eilig', icon: 'iComic', stars: true,
      desc: 'Zweistein will mit der Lichtuhr beweisen, dass Zeit absolut ist. Einstein rechnet mit – inklusive $γ$.' },
    { id: 'lightclock', title: 'Lichtuhr-Simulator', icon: 'clock', stars: true,
      desc: 'Ruhende und bewegte Lichtuhr, Regler bis $0{,}999\\,c$, Tick-Zähler, Dreieck mit $d$, $s$, $e$ und beide Sichten.' },
    { id: 'gamma', title: 'γ-Werkstatt', icon: 'gamma', stars: true,
      desc: 'Die $γ(v)$-Kurve, Wertetabelle, Umkehrung $v(γ)$ und alle Grenzfälle – Alltagszahlen als Bonus.' },
    { id: 'derive', title: 'Herleitungs-Puzzle', icon: 'iPuzzle', stars: true,
      desc: 'Die 7 Schritte der Zeitdilatation, die Zug-Herleitung der Längenkontraktion und Lorentz-FitzGerald als Bonus.' },
    { id: 'myon', title: 'Myon-Mission', icon: 'muon', stars: true,
      desc: 'Myonen regnen aus 10 km. Klassisch, Erdsystem oder Myonsystem – beide relativistischen Sichten liefern dasselbe.' },
    { id: 'eigenzeit', title: 'Eigenzeit-Detektiv', icon: 'detective', stars: true,
      desc: 'Wer misst $Δt_0$, wer $L_0$? Viele Zufalls-Szenarien mit Rechnung – gegen den häufigsten Schularbeiten-Fehler.' },
    { id: 'train', title: 'Zuglänge messen', icon: 'train', stars: true,
      desc: 'Männchen-Kette mit synchronisierten Uhren (Idee 1) und Spritzpistolen im Zug (Idee 2): Wie misst man eine bewegte Länge? (Rätsel für Welt 3.)' },
    { id: 'errors', title: 'Fehlerjagd', icon: 'error', stars: true,
      desc: 'Falsche Rechnungen und Aussagen finden und begründen – inklusive der Stolperfalle aus der Mitschrift.' },
    { id: 'boss', title: 'Boss: Schularbeit', icon: 'iBoss', stars: true,
      desc: 'Herleitung, Rechnungen mit Einheiten, Erklärungen – und ca. 20 % Wiederholung aus Welt 1.' },
    { id: 'spick', title: 'Spickzettel', icon: 'iSpick', stars: false, requires: 'boss',
      lockedText: 'Wird freigeschaltet, sobald du den Boss (Schularbeit) geschafft hast.',
      desc: 'Die ganze Welt auf einem Zettel: Formeln, Herleitung, Grenzfälle, Myonen.' }
  ],
  formulas: [
    { id: 'w2-gamma', unlock: 'gamma', title: 'Gamma-Faktor',
      tex: 'γ = \\frac{1}{\\sqrt{1 − v^2/c^2}}',
      note: 'Dimensionslos, immer $γ ≥ 1$. Bei $v = 0$ ist $γ = 1$; für $v → c$ wächst $γ$ über alle Grenzen. Für $γ = 2$ ist $v ≈ 0{,}866\\,c$.' },
    { id: 'w2-v', unlock: 'gamma', title: 'Geschwindigkeit aus γ',
      tex: 'v = c·\\sqrt{1 − 1/γ^2}',
      note: 'Die Umkehrung von $γ(v)$. Beispiel: $γ = 2$ ⇒ $v = c·\\sqrt{1 − 1/4} ≈ 0{,}866\\,c$.' },
    { id: 'w2-td', unlock: 'lightclock', title: 'Zeitdilatation',
      tex: 'Δt = γ·Δt_0',
      note: 'Mitschrift: $Δt\'\' = Δt\'·γ$. Dabei ist $Δt_0 = Δt\'$ die **Eigenzeit**: die Zeit der Uhr in ihrem eigenen Ruhesystem, beide Ticks am selben Ort. Sie ist immer die kleinste gemessene Zeit.' },
    { id: 'w2-lc', unlock: 'derive', title: 'Längenkontraktion',
      tex: 'L = \\frac{L_0}{γ}',
      note: '$L_0$ = Eigenlänge (im Ruhesystem des Objekts gemessen) = immer die größte Länge. Nur in Bewegungsrichtung; quer zur Bewegung bleibt alles gleich.' }
  ]
});

/**
 * Labor-Layout der Welt 2: labSplit mit der bisherigen Handy-Reihenfolge.
 * sim = Bühne und ihre Anzeigen (Laptop links), side = Umschalter, Regler und Fragen (Laptop rechts),
 * phone = dieselben Teile in der Reihenfolge, in der sie am Handy untereinander stehen (wie bisher, Abstand 18 px).
 */
function w2Lab(sim, side, phone) {
  phone.forEach((el, i) => el.style.setProperty('--ph', i));
  const el = labSplit(sim, side);
  el.classList.add('w2-split');
  return el;
}

/**
 * Canvas-Farben der Welt-2-Labore: const pal = w2Palette(); in jedem draw() cols = pal().
 * Neu gelesen wird nur, wenn das Farbschema wechselt (auch „wie System“, wenn das Gerät hell/dunkel umschaltet).
 */
function w2Palette() {
  const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  let key = '', cols = null;
  return () => {
    const k = (document.documentElement.getAttribute('data-theme') || '') + (mq && mq.matches ? '|dunkel' : '|hell');
    if (!cols || k !== key) {
      key = k;
      cols = {};
      for (const n of ['text', 'ink', 'red', 'pencil', 'sheet', 'paper', 'grid', 'ok', 'beam', 'water']) cols[n] = cssVar('--' + n);
    }
    return cols;
  };
}

/* Klänge: Lichtuhr-Tick (Tonhöhe fest, Zeitpunkt exakt) und Geigerzähler-Knacks beim Myon-Zerfall */
if (typeof Sound !== 'undefined') {
Sound.register('w2Tick', K => { K.tone(2093, 0, .025, { type: 'square', v: .3, exact: true }); K.noise(0, .01, { type: 'highpass', f: 6000, v: .3 }); }, { cls: 'phys', vary: false });
Sound.register('w2Geiger', K => { K.noise(0, .006, { type: 'highpass', f: 2500, v: 1.2, a: .0005 }); K.tone(3200, 0, .004, { type: 'square', v: .25, exact: true }); }, { cls: 'phys', vary: false });
}
