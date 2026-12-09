'use strict';
/* =====================================================================
   Welt 6: Optische Verzerrung bei hohen Geschwindigkeiten
   Diese Datei meldet die Welt an (Modi + Formeln). Jeder Modus hängt
   sich in seiner eigenen Datei per registerMode('w6', id, render) ein.
   Roter Faden: Sehen ≠ Messen. Einstein fotografiert, Zweistein fliegt.
   ===================================================================== */
registerWorld({
  id: 'w6',
  intro: 'Bis jetzt haben wir **gemessen**: bewegte Uhren gehen langsamer, bewegte Längen sind kürzer. Jetzt geht es ums **Sehen**. Was du siehst, ist Licht, das **gleichzeitig** bei deinem Auge **ankommt** – losgeschickt wurde es aber zu **verschiedenen Zeiten**. Darum sieht ein schnelles Objekt anders aus, als es gemessen ist: Ein gerader Stab erscheint gebogen, ein Raumschiff scheint schneller als Licht. Der rote Faden dieser Welt: **Sehen ≠ Messen.**',
  warn: { title: 'Achtung: „beobachten“ heißt hier „messen“', text: 'In der Mitschrift (IMG_45843) steht „hyperbolischer Stab: **sehen**“ gegenüber „Stab: **beobachten**“. Beobachten meint dort das **Messen** im eigenen Inertialsystem (alle Orte zur selben Zeit markieren), nicht das Anschauen. Gesehen ist der Stab gebogen, gemessen ist er gerade.' },
  modes: [
    { id: 'comic', title: 'Comic: Ein Foto aus der Vergangenheit', icon: 'iComic', stars: true,
      desc: 'Einstein fotografiert Zweisteins Lampenstab im Anflug. Warum sieht das Foto anders aus als der gemessene Stab – und warum scheint Zweistein schneller als Licht?' },
    { id: 'kamera', title: 'Laufzeit-Kamera', icon: 'w6cam', stars: true,
      desc: 'Setz ein Foto aus Lichtpunkten zusammen, die **gleichzeitig** ankommen: Wann hat jede Lampe ihr Licht losgeschickt, und wo war sie da?' },
    { id: 'stab', title: 'Stab-Labor', icon: 'w6rod', stars: true,
      desc: 'Regler für $v$ und Entfernung, Umschalter **sehen / messen**: Die Hyperbel entsteht live, exakt aus der Lichtlaufzeit. Dazu die vier Stufen beim Anflug.' },
    { id: 'ueberlicht', title: 'Überlicht-Rätsel', icon: 'w6race', stars: true,
      desc: 'Zeitstrahl: Wann passiert etwas, wann kommt das Licht an? Mit $0{,}8\\,c$ scheinbar $4\\,c$ schnell. Rechnen mit Zufallszahlen.' },
    { id: 'herleitung', title: 'Herleitungs-Puzzle', icon: 'iPuzzle', stars: true,
      desc: 'Die Herleitung von $v_{schein} = \\frac{v}{1 − v/c}$ und die Erklärung des gebogenen Stabs Schritt für Schritt ordnen, dazu ein Lückentext.' },
    { id: 'detektiv', title: 'Sehen-oder-Messen-Detektiv', icon: 'w6eye', stars: true,
      desc: 'Fotos, Teleskope, Marken und Uhren: Ist das gesehen oder gemessen? Erst zuordnen, dann rechnen, mit Zufallszahlen.' },
    { id: 'bullauge', title: 'Bonus: Blick durchs Bullauge', icon: 'w6port', stars: false,
      desc: '**Bonus**, für nichts Pflicht und ohne Sterne: Sternenhimmel bei hoher Geschwindigkeit. Aberration, Doppler-Farben und die Terrell-Drehung.' },
    { id: 'errors', title: 'Fehlerjagd', icon: 'error', stars: true,
      desc: '„Wir sehen die Längenkontraktion“, „Überlicht widerlegt die Relativitätstheorie“, „Was ich sehe, passiert jetzt“: Fehler finden und begründen.' },
    { id: 'boss', title: 'Boss: Schularbeit', icon: 'iBoss', stars: true,
      desc: 'Multiple Choice, Rechnen mit Einheiten, die Herleitung von $v_{schein}$ und Erklärungen, dazu ca. 20 % Wiederholung aus Welt 2 bis 4.' },
    { id: 'spick', title: 'Spickzettel', icon: 'iSpick', stars: false, requires: 'boss',
      lockedText: 'Wird freigeschaltet, sobald du den Boss (Schularbeit) abgegeben hast.',
      desc: 'Die ganze Welt auf einem Zettel: Sehen ≠ Messen, Hyperbel-Stab, scheinbare Überlichtgeschwindigkeit, typische Fallen.' }
  ],
  formulas: [
    { id: 'w6-laufzeit', unlock: 'kamera', title: 'Lichtlaufzeit',
      tex: 't = \\frac{s}{c}',
      note: 'Was du siehst, wurde vor $t = s/c$ ausgesandt: Mond ≈ 1,3 s, Sonne ≈ 8 min 19 s. Ein Foto sammelt Licht, das **gleichzeitig ankommt**, ausgesandt zu **verschiedenen** Zeiten.' },
    { id: 'w6-sehen', unlock: 'stab', title: 'Sehen ≠ Messen',
      text: '**Gesehen:** Licht, das gleichzeitig beim Auge ankommt. **Gemessen:** Orte gleichzeitig im eigenen Inertialsystem markiert.',
      note: 'Quer anfliegender Stab: gemessen gerade und volle Länge (quer zur Bewegung keine Kontraktion), gesehen nach hinten gebogen (Hyperbel). Die Längenkontraktion ist eine Messung, keine Täuschung – das Aussehen ist ein zusätzlicher Effekt.' },
    { id: 'w6-schein', unlock: 'ueberlicht', title: 'Scheinbare Geschwindigkeit bei Annäherung',
      tex: 'v_{schein} = \\frac{v}{1 − v/c}',
      note: 'Für ein Objekt, das direkt auf dich zufliegt. Beispiel: $v = 0{,}8\\,c$ ⇒ $v_{schein} = 4\\,c$. Reiner Laufzeiteffekt: Die Ankunftszeiten sind um den Faktor $(1 − v/c)$ gestaucht. Nichts ist schneller als Licht.' }
  ]
});

/* Klang: Kamera-Auslöser (Atmosphäre), wenn ein Bildpunkt aus ankommendem Licht entsteht */
if (typeof Sound !== 'undefined') {
Sound.register('w6Shutter', K => { K.noise(0, .02, { type: 'highpass', f: 2500, v: 1, a: .001 }); K.noise(.05, .03, { f: 1800, q: 2, v: .8, a: .001 }); K.tone(120, .05, .03, { type: 'square', v: .15 }); }, { cls: 'phys' });
}

/* Textkorrekturen 2.0 (API §12): erreichen auch Fehlerheft-Einträge, die vor der Korrektur gespeichert wurden */
if (typeof Fehlerheft !== 'undefined' && Fehlerheft.correct) {
  Fehlerheft.correct('w6', [
    ['Ein Teleskop beobachtet ein Raumschiff', 'Ein Teleskop fotografiert ein Raumschiff'],
    ['ist genau der Dopplerfaktor (Welt 5), wie bei den 3 Geburtstagsgrüßen pro Jahr im Anflug bei $0{,}8\\,c$ (Welt 4).',
     'ist genau der Kehrwert $\\frac{1}{k}$ des Dopplerfaktors $k$ (Welt 5). Bei $0{,}8\\,c$ ist $k = 3$, wie bei den 3 Geburtstagsgrüßen pro Jahr im Anflug (Welt 4).']
  ]);
}
