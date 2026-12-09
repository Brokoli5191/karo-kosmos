'use strict';
/* =====================================================================
   Welt 5 · Modus 10: Spickzettel (nach der Abgabe des Boss freigeschaltet)
   ===================================================================== */
(() => {
  const NOTES = [
    { h: 'Welches c?', b: [
      '**Schall:** $c ≈ 343$ m/s (Luft, 20 °C). Es gibt ein Medium, die Luft.',
      '**Licht:** $c = 3·10^8$ m/s $= 3·10^5$ km/s. Kein Medium, kein Äther.',
      'Geschwindigkeiten immer zuerst in m/s: $v = \\frac{\\text{km/h}}{3{,}6}$.'] },
    { h: 'Schall: die vier Formeln', b: [
      'Quelle nähert sich: $$f\' = f·\\frac{c}{c − v}$$',
      'Quelle entfernt sich: $$f\' = f·\\frac{c}{c + v}$$',
      'Beobachter nähert sich: $$f\' = f·\\frac{c + v}{c}$$',
      'Beobachter entfernt sich: $$f\' = f·\\frac{c − v}{c}$$',
      '**Merkregel:** Quelle bewegt sich ⇒ $v$ im Nenner, Beobachter bewegt sich ⇒ $v$ im Zähler. **Kontrolle:** nähern ⇒ höher, entfernen ⇒ tiefer.'] },
    { h: 'Warum zwei Sorten?', b: [
      'Es zählt, **wer sich gegenüber der Luft bewegt**.',
      'Fährt die Quelle, startet jeder Wellenberg näher am vorigen: vorne $λ\' = \\frac{c − v}{f}$, hinten $λ\' = \\frac{c + v}{f}$.',
      'Fährt das Ohr, bleibt $λ = \\frac{c}{f}$, aber die Wellenberge kommen relativ zum Ohr mit $c ± v$ an.',
      'Bei gleichem $v$ ist der Ton höher, wenn die Quelle fährt: $\\frac{c}{c − v} > \\frac{c + v}{c}$.',
      'Beispiel: $v = \\frac{c}{2}$ ⇒ Quelle fährt: $f\' = 2·f$, Ohr fährt: $f\' = 1{,}5·f$.'] },
    { h: 'Die Vorbeifahrt', b: [
      'Bei konstantem $v$ ist der Ton beim Näherkommen **konstant höher**, nach dem Vorbeifahren konstant tiefer.',
      '**Lauter ist nicht höher:** Die Lautstärke hängt vom Abstand ab, die Tonhöhe von $v$.',
      'Mit seitlichem Abstand zählt nur $v·\\cos θ$ (zum Ohr hin): Der Ton fällt rasch, aber ohne Sprung.'] },
    { h: 'Licht', b: [
      'Nur die **Relativgeschwindigkeit** zählt, die Formel ist symmetrisch.',
      'Entfernen (Rotverschiebung): $$λ\' = λ·\\sqrt{\\frac{1 + v/c}{1 − v/c}}$$',
      'Nähern (Blauverschiebung): $$λ\' = λ·\\sqrt{\\frac{1 − v/c}{1 + v/c}}$$',
      'Darin steckt die Zeitdilatation: $\\frac{f}{γ·(1 + β)} = γ·f·(1 − β) = f·\\sqrt{\\frac{1 − β}{1 + β}}$.',
      'Beispiel: $v = 0{,}6\\,c$ ⇒ $λ\' = 2·λ$ (entfernen). Für $v ≪ c$ geben alle Formeln fast dasselbe: $f\' ≈ f·(1 ± \\frac{v}{c})$.'] },
    { h: 'Rot- und Blauverschiebung', b: [
      '$$z = \\frac{Δλ}{λ} ≈ \\frac{v}{c} \\;\\; (v ≪ c)$$',
      '$Δλ = λ\' − λ$, $λ$ = Laborwellenlänge, z. B. Hα 656,3 nm. Rot ($z > 0$): entfernt sich. Blau ($z < 0$): kommt näher.',
      'Alle Linien um denselben **Faktor** $1 + z$, rote Linien wandern in nm weiter.',
      'Großes $v$: exakt $1 + z = k = \\sqrt{\\frac{1 + v/c}{1 − v/c}}$, umgestellt $\\frac{v}{c} = \\frac{k^2 − 1}{k^2 + 1}$.',
      'Doppelstern: Die Linie pendelt, die halbe Spannweite gibt die größte Geschwindigkeit in Blickrichtung (die volle Bahngeschwindigkeit nur, wenn wir genau von der Seite auf die Bahn schauen, also in ihrer Ebene). Andromeda: Blauverschiebung, rund 300 km/s auf uns zu.'] },
    { h: 'Geburtstagsgrüße', b: [
      'Ein Gruß pro eigenem Jahr ist eine Frequenz. Bei $0{,}8\\,c$: $k = 3$.',
      'Zweistein: Hinflug alle 3 J einer (2 in 6 J), Rückflug 3 pro Jahr (18 in 6 J) ⇒ **20** ✓',
      'Einstein: 18 J lang alle 3 J einer (6), dann 2 J lang 3 pro Jahr (6) ⇒ **12** ✓',
      'Einstein **sieht** die Umkehr erst nach $10 + 8 = 18$ Jahren: Das Licht braucht 8 Jahre.'] },
    { h: 'Radar', b: [
      'Zwei Verschiebungen: Das Auto empfängt (Beobachter nähert sich) und wirft zurück (Quelle nähert sich).',
      '$$Δf ≈ 2·\\frac{v}{c}·f$$',
      'Beispiel: 24 GHz, 90 km/h $= 25$ m/s ⇒ $Δf ≈ 4000$ Hz.'] },
    { h: 'Bonus: Überschall und Wind', b: [
      'Für $v → c$ drängen sich die Wellenberge vorne zusammen („Schallmauer“). Schneller als der Schall: Machscher Kegel, Überschallknall. Die Formel gilt dann nicht mehr.',
      'Wind allein (Quelle und Ohr ruhen am Boden) ändert die Frequenz nicht.'] },
    { h: 'Bonus: Astronomie', b: [
      'Kosmologische Rotverschiebung: Der Raum dehnt sich, die Wellenlänge wird mitgestreckt. Hubble: $v = H_0·d$, $H_0 ≈ 70$ km/s pro Megaparsec.',
      'Exoplaneten: Der Stern wackelt mit einigen bis einigen zehn m/s, entdeckt 1995 bei 51 Pegasi.',
      'Quer zur Blickrichtung bleibt beim Licht nur die Zeitdilatation: $f\' = \\frac{f}{γ}$ (Ives und Stilwell, 1938).'] },
    { h: 'Häufige Fehler', b: [
      'Lichtgeschwindigkeit in der Schallformel ✗ → $c ≈ 343$ m/s ✓',
      'km/h eingesetzt ✗ → erst durch 3,6 ✓',
      'Quell- und Beobachterformel verwechselt ✗ → Wer bewegt sich gegenüber der Luft? ✓',
      '„Der Ton wird beim Näherkommen immer höher“ ✗ → konstant höher, nur lauter ✓',
      'Licht mit der Schallformel ✗ → Wurzelformel mit Zeitdilatation ✓',
      '$v = z·c$ bei großem $z$ ✗ → exakte Formel ✓',
      'Radar mit nur einer Verschiebung ✗ → Faktor 2 ✓'] }
  ];
  W5Data.spick = NOTES;

  registerMode('w5', 'spick', (root, ctx) => {
    ctx.setHelp({ task: 'Zusammenfassung zum Dopplereffekt: Schallformeln (bewegte Quelle oder bewegter Beobachter gegenüber der Luft), relativistische Dopplerformel für Licht, Rot- und Blauverschiebung, Radar.' });
    root.append(
      W5Kit.say(W5Kit.WHO.prof, 'Dein Spickzettel: alle Formeln, die wichtigsten Zahlen und die typischen Fallen. (Nur zum Lernen, nicht für die echte Schularbeit!)'),
      h('div', { class: 'row w5-spick-motif', 'aria-hidden': 'true', html: Sprites.img('w5amb', 3) + Sprites.img('w5siren', 3) + Sprites.img('w5ear', 3) + Sprites.img('w5spec', 3) }),
      h('div', { class: 'spick-grid' }, ...NOTES.map((n, i) => h('section', { class: `note spick ${i % 2 ? 'tilt-r' : ''} ${i % 3 === 0 ? 'tape' : ''}` },
        /^Bonus/.test(n.h) ? W5Kit.bonus() : null,
        h('h3', { class: 'ink' }, n.h.replace(/^Bonus: /, '')),
        h('ul', {}, ...n.b.map(t => /\$\$/.test(t) ? h('li', { class: 'fx-li', html: rich(t) }) : h('li', { html: rich(t) })))))),
      h('div', { class: 'row', style: { justifyContent: 'center' } },
        h('button', { class: 'btn', type: 'button', onclick: () => Router.go('formelheft') }, 'Zum Formelheft'),
        h('button', { class: 'btn ghost', type: 'button', onclick: () => Router.go('w5') }, 'Zurück zu Welt 5')));
  });
})();
