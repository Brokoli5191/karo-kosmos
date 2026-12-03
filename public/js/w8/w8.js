'use strict';
/* =====================================================================
   Welt 8: Bezugssysteme, Inertialsysteme, Scheinkräfte, Corioliskraft
   Diese Datei meldet die Welt an (Modi + Formeln). Jeder Modus hängt
   sich in seiner eigenen Datei per registerMode('w8', id, render) ein.
   ===================================================================== */
registerWorld({
  id: 'w8',
  intro: 'Bewegung lässt sich nur **relativ zu einem Bezugssystem** beschreiben. In einem **Inertialsystem** (unbeschleunigt, ohne Drehung) gilt Newtons erstes Gesetz. In beschleunigten und besonders in **rotierenden** Systemen braucht man zusätzlich **Scheinkräfte**, um Bewegungen zu erklären – Kräfte ohne Wechselwirkung: Zentrifugalkraft und Corioliskraft. Einstein steht neben dem Ringelspiel, Zweistein fährt mit. Themen der Mitschrift (IMG_45840, IMG_45841): Kugel auf der Drehplatte, Zentrifugal- gegen Zentripetalkraft, ruhende gegen rotierende Scheibe, Tiefdruckgebiet, Geschwindigkeit braucht ein Bezugssystem.',
  modes: [
    { id: 'comic', title: 'Comic: Ballwerfen', icon: 'iComic', stars: true,
      desc: 'Zweistein fährt im Prater Ringelspiel und wirft einen Ball. Fliegt der Ball um die Kurve? Von Galilei bis zum Tief und zum Foucault-Pendel.' },
    { id: 'drehscheibe', title: 'Drehscheiben-Labor', icon: 'w8disc', stars: true,
      desc: 'Kugel loslassen, aus der Mitte rollen, zum Partner werfen – von außen oder mitrotierend. Die Bahn wird gezeichnet, $v = ω·r$ live.' },
    { id: 'kreis', title: 'Kreis-Puzzle', icon: 'iPuzzle', stars: true,
      desc: 'Herleitung zum Ordnen: von $T$ über $ω$ zu $v = ω·r$ und $F = m·ω^2·r$, dazu ein Lückentext.' },
    { id: 'kraefte', title: 'Kräfte-Zeichner', icon: 'w8force', stars: true,
      desc: 'Kraftpfeile setzen – einmal von außen (Inertialsystem), einmal mitrotierend. Welche Kraft ist echt, welche Schein?' },
    { id: 'is', title: 'IS-Detektiv', icon: 'detective', stars: true,
      desc: 'Zug, Lift, Bus, Raumschiff, Labor: Ist das ein Inertialsystem? Mit Galilei-Rechnung und Scheinkräften.' },
    { id: 'wetter', title: 'Coriolis-Wetterkarte', icon: 'w8low', stars: true,
      desc: 'Luft strömt ins Tief und wird abgelenkt: Drehsinn auf Nord- und Südhalbkugel, Äquator, Badewannen-Mythos und das Foucault-Pendel.' },
    { id: 'rechnen', title: 'Rechen-Trainer', icon: 'w8calc', stars: true,
      desc: 'Erst die passende Formel wählen, dann rechnen: $ω$, $v$, Galilei, Zentripetal- und Corioliskraft – mit Einheiten und Zufallszahlen.' },
    { id: 'errors', title: 'Fehlerjagd', icon: 'error', stars: true,
      desc: 'Falsche Aussagen und Rechnungen finden und begründen: Zentrifugalkraft im Inertialsystem, Badewanne, Nord und Süd, Faktor 2.' },
    { id: 'boss', title: 'Boss: Schularbeit', icon: 'iBoss', stars: true,
      desc: 'Multiple Choice, Rechnen, Herleitung, Erklären – mit Punkten und Note, ca. 20 % Wiederholung aus Welt 1 und 2.' },
    { id: 'spick', title: 'Spickzettel', icon: 'iSpick', stars: false, requires: 'boss',
      lockedText: 'Wird freigeschaltet, sobald du den Boss (Schularbeit) abgegeben hast.',
      desc: 'Die ganze Welt auf einem Zettel: Bezugssysteme, Kreisformeln, Scheinkräfte, Coriolis, Foucault.' }
  ],
  formulas: [
    { id: 'w8-gal', unlock: 'comic', title: 'Galilei: Geschwindigkeit im anderen System',
      tex: "u' = u − v",
      note: '$u$ = Geschwindigkeit eines Körpers im System S (z. B. Boden), $v$ = Geschwindigkeit des Systems S′ (z. B. Zug) relativ zu S, $u′$ = Geschwindigkeit des Körpers relativ zu S′. Richtungen über das Vorzeichen. Gilt für $v ≪ c$, für Licht nicht (Welt 1).' },
    { id: 'w8-omega', unlock: 'drehscheibe', title: 'Winkelgeschwindigkeit',
      tex: 'ω = \\frac{2π}{T}',
      note: '$T$ = Umlaufdauer in s, $ω$ in 1/s. In der Zeit $T$ überstreicht der Radius den vollen Winkel $2π$.' },
    { id: 'w8-v', unlock: 'drehscheibe', title: 'Bahngeschwindigkeit',
      tex: 'v = ω·r',
      note: 'Auch $v = \\frac{2π·r}{T}$. Je weiter außen, desto schneller; in der Mitte ($r = 0$) ist $v = 0$.' },
    { id: 'w8-zp', unlock: 'kreis', title: 'Zentripetalkraft',
      tex: 'F = \\frac{m·v^2}{r} = m·ω^2·r',
      note: 'Im Inertialsystem die **resultierende** Kraft zur Mitte, geliefert von einer echten Kraft (Seil, Reibung, Normalkraft, Gravitation). Gleich groß, aber nach außen: die **Zentrifugalkraft** – eine Scheinkraft, nur im mitrotierenden System.' },
    { id: 'w8-cor', unlock: 'wetter', title: 'Corioliskraft (optional)',
      tex: 'F = 2·m·v·ω',
      note: 'Schulform, gilt nur für $v ⟂ ω$ (z. B. waagrecht auf der Drehscheibe oder am Pol). Lenkt im rotierenden System bewegte Körper ab: auf der Nordhalbkugel nach rechts, auf der Südhalbkugel nach links.' },
    { id: 'w8-erde', unlock: 'wetter', title: 'Winkelgeschwindigkeit der Erde',
      tex: 'ω_{Erde} = 7{,}27·10^{−5}\\;\\text{1/s}',
      note: '$ω = \\frac{2π}{24\\,\\text{h}} = \\frac{2π}{86\\,400\\,\\text{s}}$. Bonus: Gegenüber den Sternen dauert eine Drehung 23 h 56 min (Sterntag), damit $7{,}29·10^{−5}$ 1/s.' }
  ]
});
