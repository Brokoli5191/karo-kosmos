'use strict';
/* =====================================================================
   Welt 7: Wien'sches Verschiebungsgesetz, Hertzsprung-Russell-Diagramm,
   Lebenszyklen der Sterne (Mitschrift IMG_45844 und IMG_45845).
   Diese Datei meldet die Welt an (Modi + Formeln). Jeder Modus hängt
   sich in seiner eigenen Datei per registerMode('w7', id, render) ein.
   Figuren: Einstein, Zweistein, Prof. Gamma und Schmiedin Resi.
   ===================================================================== */
registerWorld({
  id: 'w7',
  intro: 'Das Licht eines Sterns verrät seine **Temperatur** – das sagt das Wien’sche Verschiebungsgesetz. Temperatur und **Leuchtkraft** zusammen ordnen die Sterne im **Hertzsprung-Russell-Diagramm** (HRD). Die Lage im HRD erzählt, in welchem **Lebensabschnitt** ein Stern steckt, und seine **Masse** bestimmt, wie sein Leben weitergeht. Los geht’s in der Schmiede mit der Frage: **Warum glüht Eisen erst rot, dann weiß?**',
  modes: [
    { id: 'comic', title: 'Comic: Warum glüht Eisen?', icon: 'iComic', stars: true,
      desc: 'Warum glüht Eisen erst rot, dann weiß? In Resis Schmiede: Strahlungskurve, Glühfarben, das Wien’sche Gesetz und warum es keine grünen Sterne gibt – mit Vorhersage-Fragen.' },
    { id: 'labor', title: 'Schwarzer-Strahler-Labor', icon: 'w7glow', stars: true,
      desc: 'Temperaturregler, Strahlungskurve mit sichtbarem Bereich, Lage des Maximums und berechneter Farbeindruck – mit Aufträgen.' },
    { id: 'wien', title: 'Wien-Rechner', icon: 'w7wien', stars: true,
      desc: '$λ_{max}$ aus $T$ und $T$ aus $λ_{max}$: Sterne, Glühbirne, Herdplatte, Mensch. Mit Zufallszahlen und Einheiten-Fallen (nm, m, °C, K).' },
    { id: 'hrd', title: 'HRD-Sortierspiel', icon: 'w7hrd', stars: true,
      desc: 'Sterne mit Steckbrief ins Hertzsprung-Russell-Diagramm setzen, Gruppen erkennen und begründen: gleich heiß, aber heller heißt größer.' },
    { id: 'leben', title: 'Sternleben-Zeitreise', icon: 'w7life', stars: true,
      desc: 'Masse wählen und den Lebensweg im HRD verfolgen: Protostern, Hauptreihe, Riese oder Überriese – bis zum Weißen Zwerg, Neutronenstern oder Schwarzen Loch.' },
    { id: 'sonne', title: 'Zukunft der Sonne', icon: 'w7redgiant', stars: true,
      desc: 'Die Lebensabschnitte der Sonne und eines massereichen Sterns ordnen, Lückentext, und was aus der Erde wird.' },
    { id: 'detektiv', title: 'Stern-Detektiv', icon: 'detective', stars: true,
      desc: 'Zufalls-Sterne: aus dem Spektrum die Temperatur, dann die Lage im HRD, dann der Lebensabschnitt – die ganze Schlusskette.' },
    { id: 'errors', title: 'Fehlerjagd', icon: 'error', stars: true,
      desc: '„Rote Sterne sind heißer“, die Temperaturachse verkehrt, „die Sonne wird eine Supernova“, nm gegen m, °C gegen K – finde die Fehler und begründe.' },
    { id: 'boss', title: 'Boss: Schularbeit', icon: 'iBoss', stars: true,
      desc: 'Multiple Choice, Rechnen mit Einheiten, eine Schlusskette ordnen und Erklärungen – mit ca. 20 % Wiederholung aus Welt 1, 2 und 4.' },
    { id: 'spick', title: 'Spickzettel', icon: 'iSpick', stars: false, requires: 'boss',
      lockedText: 'Wird freigeschaltet, sobald du den Boss (Schularbeit) abgegeben hast.',
      desc: 'Die ganze Welt auf einem Zettel: Wien mit Beispielen, HRD lesen, Sternleben, Zukunft der Sonne und die typischen Fallen.' }
  ],
  formulas: [
    { id: 'w7-wien', unlock: 'wien', title: 'Wien’sches Verschiebungsgesetz',
      tex: 'λ_{max}·T = 2{,}9·10^{−3}\\,\\text{m·K}',
      note: '$λ_{max}$ = Wellenlänge des Strahlungsmaximums **in Metern**, $T$ = Oberflächentemperatur **in Kelvin** ($T$ in K = Temperatur in °C + 273,15, meist gerundet + 273). Je heißer, desto kürzer $λ_{max}$. Sonne: $T ≈ 5800\\,\\text{K}$ ⇒ $λ_{max} ≈ 5·10^{−7}\\,\\text{m} = 500\\,\\text{nm}$. Wien liefert die Lage des Maximums, nicht allein den Farbeindruck. (Genauerer Wert der Konstante: $2{,}898·10^{−3}\\,\\text{m·K}$.)' }
  ]
});

/* Klang (Spielerei, im Labor gekennzeichnet): Knistern beim Glühen */
if (typeof Sound !== 'undefined') {
Sound.register('w7Crackle', K => { for (let i = 0; i < 4; i++) K.noise(Math.random() * .1, .008, { type: 'highpass', f: 2200 + Math.random() * 2500, v: .5 + Math.random() * .5, a: .001 }); }, { cls: 'phys' });
}
