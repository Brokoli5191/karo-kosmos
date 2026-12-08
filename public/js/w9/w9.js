'use strict';
/* =====================================================================
   Welt 9: Weltbilder und Kepler'sche Gesetze
   Diese Datei meldet die Welt an (Modi + Formeln). Jeder Modus hängt
   sich in seiner eigenen Datei per registerMode('w9', id, render) ein.
   Quelle Mitschrift: Kepler (IMG_45846); alles andere ergänzt das Spiel.
   ===================================================================== */
registerWorld({
  id: 'w9',
  intro: 'In Welt 1 flog die Erde ganz selbstverständlich mit 30 km/s um die Sonne. Aber **woher wissen wir das eigentlich?** Wir sehen doch jeden Tag, wie die Sonne über den Himmel zieht. In dieser Welt reist du von Aristoteles bis Kepler: Warum die Erde eine **Kugel** ist, wie **Eratosthenes** sie vermessen hat, warum Planeten **Schleifen** fahren und wie **Kepler** aus genauen Messdaten seine drei Gesetze fand. Schwerpunkte: Versuche, Mathematisches, kugelförmige Erde. Die Kepler’schen Gesetze stehen in deiner Mitschrift (IMG_45846), den Rest ergänzt dieses Heft.',
  modes: [
    { id: 'comic', title: 'Comic: Zeitreise durch die Weltbilder', icon: 'iComic', stars: true,
      desc: 'Von Aristoteles bis Kepler: Erdschatten, Schiffe, Eratosthenes, Epizyklen, Kopernikus, Tycho, Galilei und Kepler – mit Vorhersage-Fragen.' },
    { id: 'beweise', title: 'Beweis-Sammler: Ist die Erde eine Kugel?', icon: 'w9iBeweis', stars: true,
      desc: 'Indizien prüfen: Welche Beobachtung beweist die Krümmung der Erde, welche nicht – und warum? Dazu Polarstern-Rechnungen mit Zufallszahlen.' },
    { id: 'eratos', title: 'Eratosthenes-Experiment', icon: 'w9iErato', stars: true,
      desc: 'Schattenwinkel einstellen, Mittelpunktswinkel verstehen, Erdumfang berechnen – mit Herleitung, Lückentext und der Frage, wie lang ein Stadion war.' },
    { id: 'planetarium', title: 'Planetarium: Die Mars-Schleife', icon: 'w9iLoop', stars: true,
      desc: 'Mars vor den Sternen, Sonne in der Mitte und Erde in der Mitte nebeneinander: Wann wird Mars rückläufig, und welches Modell erklärt die Schleife?' },
    { id: 'kepler', title: 'Kepler-Labor', icon: 'w9iKepler', stars: true,
      desc: 'Ellipse mit Faden und Nadeln, Flächen gleicher Zeit, die $T^2/a^3$-Tabelle – und die Falle mit dem Mond.' },
    { id: 'zeitstrahl', title: 'Zeitstrahl-Sortierer', icon: 'w9iTime', stars: true,
      desc: 'Wer, wann, was? Entdeckungen ordnen, Personen zuordnen und Argumente für und gegen die Weltbilder sortieren.' },
    { id: 'rechnen', title: 'Rechen-Trainer', icon: 'w9iCalc', stars: true,
      desc: 'Kepler 3 mit Planeten, Monden und Satelliten, Eratosthenes vorwärts und rückwärts – immer neue Zufallszahlen.' },
    { id: 'errors', title: 'Fehlerjagd', icon: 'error', stars: true,
      desc: 'Falsche Aussagen und Rechnungen zu Weltbildern, Eratosthenes und Kepler finden und begründen – mit den bekanntesten Mythen und Rechenfallen.' },
    { id: 'boss', title: 'Boss: Schularbeit', icon: 'iBoss', stars: true,
      desc: 'Multiple Choice, Rechnen mit Einheiten, die Eratosthenes-Herleitung und Erklärungen – mit ca. 20 % Wiederholung aus Welt 1 und 2 (Michelson-Morley, Relativitätsprinzip, γ).' },
    { id: 'spick', title: 'Spickzettel', icon: 'iSpick', stars: false, requires: 'boss',
      lockedText: 'Wird freigeschaltet, sobald du den Boss (Schularbeit) abgegeben hast.',
      desc: 'Kugel-Belege, Eratosthenes, Weltbilder, Kepler 1–3, Zahlen und Fallen auf einem Zettel.' }
  ],
  formulas: [
    { id: 'w9-kepler3', unlock: 'kepler', title: '3. Kepler’sches Gesetz',
      tex: '\\frac{T_1^2}{T_2^2} = \\frac{a_1^3}{a_2^3}',
      note: '$T$ = Umlaufzeit, $a$ = große Halbachse der Ellipse. Gilt nur für Körper um **denselben Zentralkörper** (alle Planeten um die Sonne, alle Jupitermonde um Jupiter). Mit $a$ in AE und $T$ in Jahren ist für die Planeten $T^2/a^3 ≈ 1$. Dazu: **1.** Die Bahnen sind Ellipsen, die Sonne steht in **einem** Brennpunkt. **2.** Der Fahrstrahl überstreicht in gleichen Zeiten gleiche Flächen, in Sonnennähe ist der Planet also schneller.' },
    { id: 'w9-erato', unlock: 'eratos', title: 'Erdumfang nach Eratosthenes (optional)',
      tex: 'U = \\frac{360°}{α}·s',
      note: '$α$ = Schattenwinkel zur selben Mittagszeit (= Mittelpunktswinkel), $s$ = Entfernung der beiden Orte in Nord-Süd-Richtung. Eratosthenes: $α = 7{,}2° = \\frac{360°}{50}$, $s = 5000$ Stadien ⇒ $U = 250\\,000$ Stadien ≈ 40 000 km (je nach Stadionlänge etwa 39 000 bis 46 000 km).' }
  ]
});

/* Klänge: Stiftkratzen beim Ellipsenzeichnen, Planeten-Tick (Rate ∝ Bahngeschwindigkeit, Kepler 2) */
if (typeof Sound !== 'undefined') {
Sound.register('w9Scratch', K => { K.noise(0, .07, { f: 3200, f2: 4200, q: 1.5, v: .5, a: .01 }); }, { cls: 'ui' });
Sound.register('w9Tick', K => { K.tone(1046.5, 0, .03, { type: 'square', v: .3, exact: true }); }, { cls: 'phys', vary: false });
}
