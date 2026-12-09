'use strict';
/* =====================================================================
   Welt 7 · Modus 10: Spickzettel (nach dem Boss freigeschaltet)
   ===================================================================== */
(() => {
  const NOTES = [
    { h: 'Wien’sches Verschiebungsgesetz', b: [
      '$$λ_{max}·T = 2{,}9·10^{−3}\\,\\text{m·K}$$',
      'Je **heißer** ein Körper, desto **kürzer** die Wellenlänge $λ_{max}$ seines Strahlungsmaximums.',
      'Umgestellt: $λ_{max} = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{T}$ oder $T = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{λ_{max}}$.',
      'Einsetzen immer mit $λ_{max}$ in **Metern** und $T$ in **Kelvin**.',
      'Sonne: $T ≈ 5800\\,\\text{K}$ ⇒ $λ_{max} ≈ 5·10^{−7}\\,\\text{m} = 500\\,\\text{nm}$.'] },
    { h: 'Umrechnen', b: [
      '$1\\,\\text{nm} = 10^{−9}\\,\\text{m}$ und $1\\,\\text{µm} = 10^{−6}\\,\\text{m}$.',
      '$T$ in K = Temperatur in °C + 273 (genau: 273,15). 0 K ist der absolute Nullpunkt.',
      'Verhältnis zweier Sterne: $\\frac{T_A}{T_B} = \\frac{λ_B}{λ_A}$ – hier kürzen sich die Einheiten.'] },
    { h: 'Beispiele', b: [
      'Mensch (ca. 33 °C = 306 K): $λ_{max} ≈ 9{,}5\\,\\text{µm}$ – Infrarot, darum sieht man Menschen nur mit der Wärmebildkamera.',
      'Hellrote Herdplatte (ca. 850 °C ≈ 1120 K): $λ_{max} ≈ 2{,}6\\,\\text{µm}$ – Infrarot; nur der kurzwellige Ausläufer glüht rot.',
      'Glühfaden (ca. 2500 °C ≈ 2800 K): $λ_{max} ≈ 1\\,\\text{µm}$ – auch noch Infrarot. Darum sind Glühbirnen so ineffizient.',
      'Heiße blaue Sterne (20 000 bis 30 000 K): $λ_{max} ≈ 100$ bis $150\\,\\text{nm}$ – Ultraviolett.'] },
    { h: 'Farbe und Maximum', b: [
      'Glühfarben mit steigender Temperatur: rot → orange → gelb → weiß → bläulich-weiß. **Rot = kühl, blau = heiß.**',
      'Den Farbeindruck macht das **ganze sichtbare Stück** der Kurve, nicht allein das Maximum.',
      'Sonne: Maximum im Blaugrünen, trotzdem weiß – alle sichtbaren Farben kommen kräftig an. **Grüne Sterne gibt es nicht.**',
      'Weißglühendes Eisen (ca. 1600 K) hat sein Maximum noch im Infrarot, bei ca. 1,8 µm.'] },
    { h: 'HRD lesen', b: [
      '**Waagrecht:** Temperatur, nach **rechts abnehmend** – oben die Spektralklassen O B A F G K M.',
      '**Senkrecht:** Leuchtkraft $L$ in Sonnen-Leuchtkräften $L_☉$, logarithmisch (von etwa $10^{−4}$ bis $10^6$).',
      '**Hauptreihe:** Band von links oben (heiß, hell) nach rechts unten (kühl, lichtschwach) – Wasserstoffbrennen, die längste Phase.',
      '**Riesen** rechts über der Hauptreihe: kühl, aber hell. **Überriesen** ganz oben, kühl wie Beteigeuze oder heiß wie Rigel. **Weiße Zwerge** unten links: heiß, aber lichtschwach.',
      '**Gleich heiß, aber heller ⇒ größer.** (Bonus: $L ∼ R^2·T^4$, also gleich heiß und 100-mal so hell ⇒ 10-facher Radius.)'] },
    { h: 'Sternleben', b: [
      'Gaswolke → Protostern → **Hauptreihe** (Wasserstoff verschmilzt zu Helium).',
      'Bis etwa 8 Sonnenmassen: **Roter Riese** → planetarischer Nebel → **Weißer Zwerg** (etwa so groß wie die Erde).',
      'Darüber: **Überriese** → **Supernova** → **Neutronenstern**, bei den massereichsten Sternen ein **Schwarzes Loch**.',
      'Massereicher ⇒ **kürzeres** Leben: viel heller, der Vorrat ist schneller verbraucht. Sonne rund 10 Mrd. Jahre, 10 Sonnenmassen einige 10 Mio. Jahre, Rote Zwerge weit über 100 Mrd. Jahre.'] },
    { h: 'Die Zukunft der Sonne', b: [
      'Heute rund 4,6 Mrd. Jahre alt, noch rund 5 Mrd. Jahre auf der Hauptreihe (dabei langsam heller).',
      'Dann **Roter Riese** bis etwa zur Erdbahn: Merkur und Venus werden verschluckt, das Schicksal der Erde ist unsicher.',
      'Heliumbrennen, planetarischer Nebel, **Weißer Zwerg**, der langsam abkühlt.',
      '**Keine Supernova** – dafür hat die Sonne zu wenig Masse.'] },
    { h: 'Die Schlusskette', b: [
      'Spektrum → $λ_{max}$ ablesen → in Meter umrechnen → Wien: $T$ → mit $L$ ins HRD → Gruppe → Lebensabschnitt.',
      'Auf der Hauptreihe verrät die Lage die Masse: links oben massereich, in der Mitte sonnenähnlich, rechts unten Rote Zwerge.'] },
    { h: 'Häufige Fehler', b: [
      '„Rote Sterne sind heißer“ ✗ → rot = kühl ✓',
      'Temperaturachse im HRD verkehrt gelesen ✗ → heiß links, kühl rechts ✓',
      '„Die Sonne wird eine Supernova“ ✗ → Roter Riese, planetarischer Nebel, Weißer Zwerg ✓',
      '„Größere Masse heißt längeres Leben“ ✗ → kürzeres Leben ✓',
      '$λ_{max}$ in nm eingesetzt ✗ → in m ✓ · °C eingesetzt ✗ → K = °C + 273 ✓',
      '„Wien sagt die Farbe“ ✗ → Wien sagt die Lage des Maximums ✓'] },
    { h: 'Formelheft', b: [
      'Wien’sches Verschiebungsgesetz: $$λ_{max}·T = 2{,}9·10^{−3}\\,\\text{m·K}$$'] }
  ];

  registerMode('w7', 'spick', (root, ctx) => {
    ctx.setHelp({ task: 'Zusammenfassung: Wien’sches Verschiebungsgesetz mit Beispielen, Hertzsprung-Russell-Diagramm lesen, Lebenswege der Sterne, wie es mit der Sonne weitergeht, und typische Fehler.', values: {} });
    root.append(
      profSays('Dein Spickzettel für Welt 7. Alles auf einen Blick: Wien mit Beispielen, das HRD und das Leben der Sterne. (Nur zum Lernen, nicht für die echte Schularbeit!)', { scale: 2 }),
      h('div', { class: 'spick-grid' }, ...NOTES.map((n, i) => h('section', { class: `note spick ${i % 2 ? 'tilt-r' : ''} ${i % 3 === 0 ? 'tape' : ''}` },
        h('h3', { class: 'ink' }, n.h),
        h('ul', {}, ...n.b.map(t => t.startsWith('$$') ? h('li', { class: 'fx-li', html: rich(t) }) : h('li', { html: rich(t) })))))),
      h('div', { class: 'row', style: { justifyContent: 'center' } },
        h('button', { class: 'btn', onclick: () => Router.go('formelheft') }, 'Zum Formelheft'),
        h('button', { class: 'btn ghost', onclick: () => Router.go('w7') }, 'Zurück zu Welt 7')));
  });

  W7.data.spick = NOTES;
})();
