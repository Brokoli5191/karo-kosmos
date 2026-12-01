'use strict';
/* =====================================================================
   Welt 4 · Modus 9: Spickzettel (nach dem Boss freigeschaltet)
   ===================================================================== */
(() => {
  const NOTES = [
    { h: 'Das Rezept', b: [
      '**1. Systeme benennen:** Wer ruht wo?',
      '**2. Eigenzeit** = die Uhr, die bei beiden Ereignissen am selben Ort ist. **Eigenlänge** = im Ruhesystem des Objekts gemessen.',
      '**3.** $γ$ berechnen.',
      '**4.** In **einem** System durchrechnen.',
      '**5. Gegenprobe** im anderen System: Messbare Ergebnisse (Alter beim Wiedersehen, Ankunft, Flecken, Treffer) müssen übereinstimmen.',
      '**6. Scheinbarer Widerspruch** ⇒ nach der Gleichzeitigkeit suchen (Welt 3).'] },
    { h: 'Garagen-Paradoxon (Standardbeispiel)', b: [
      'Garage 4 m (Eigenlänge), Auto 5 m (Eigenlänge), $v = 0{,}8\\,c$, $γ = \\frac{5}{3}$.',
      'E1 = Heck passiert die Einfahrt (Einfahrt schließt). E2 = Front erreicht die Ausfahrt (Ausfahrt öffnet).',
      '**Garagensystem:** Auto $5/γ = 3$ m ⇒ passt. E1 kommt $4{,}2$ ns **vor** E2 ⇒ dazwischen beide Tore zu.',
      '**Autosystem:** Garage $4/γ = 2{,}4$ m ⇒ passt nie. E2 kommt $10{,}8$ ns **vor** E1. Gegenprobe: $\\frac{5 − 2{,}4}{0{,}8\\,c} = 10{,}8$ ns.',
      'Reihenfolge darf kippen: $Δx = 4$ m $> c·Δt = 1{,}25$ m.',
      '$v_{min}$: $γ = \\frac{5}{4}$ ⇒ $v = 0{,}6\\,c$.',
      '**Fazit:** Beide haben recht. „Beide Tore gleichzeitig zu“ gilt nur im Garagensystem.'] },
    { h: 'Sternreise (Standardbeispiel)', b: [
      '8 Lj (Erdsystem), $0{,}8\\,c$, $γ = \\frac{5}{3}$.',
      '**Erde:** Flugzeit $10$ J, Bordzeit (Eigenzeit) $10/γ = 6$ J – Zeitdilatation.',
      '**Besatzung:** Strecke $8/γ = 4{,}8$ Lj, bei $0{,}8\\,c$ also $6$ J – Längenkontraktion.',
      '„Wie spät ist es auf der Erde, wenn ich ankomme?“ Schiffssicht: Erduhr „jetzt“ $6/γ = 3{,}6$ J. Sternuhr zeigt $10$ J: Sie geht vom Schiff aus um $\\frac{v·L_0}{c^2} = 6{,}4$ J vor („hintere Uhr geht vor“). $3{,}6 + 6{,}4 = 10$ ✓'] },
    { h: 'Zwillingsparadoxon', b: [
      'Einstein bleibt, Zweistein fliegt 8 Lj mit $0{,}8\\,c$ hin und zurück.',
      'Erde: $20$ J. Zweistein: $12$ J ⇒ **8 Jahre jünger**.',
      'Paradoxon: Für Zweistein bewegt sich die Erde – müsste nicht Einstein jünger sein?',
      '**Auflösung:** nicht symmetrisch. „Beschleunigung ist immer absolut und nicht relativ.“ Einstein bleibt in **einem** IS, Zweistein **wechselt** bei der Umkehr das IS.',
      'Zweisteins Bilanz: Hinflug $+3{,}6$ J, Umkehr: Sprung $\\frac{2·v·L}{c^2} = 12{,}8$ J, Rückflug $+3{,}6$ J ⇒ **20 J** ✓',
      'Mitschrift: „Während Zweistein beschleunigt, altert für ihn Einstein schneller. Fliegt er mit konstanter Geschwindigkeit, vergeht die Zeit auf der Erde langsamer.“'] },
    { h: 'Formeln', b: [
      'Reise: $$t_{Erde} = \\frac{s}{v} \\;\\; τ = \\frac{t_{Erde}}{γ} \\;\\; s_{Schiff} = \\frac{s}{γ}$$',
      'Zwillinge: $$t_{Erde} − τ = t_{Erde}·(1 − \\frac{1}{γ})$$',
      'Gleichzeitigkeitssprung (Bonus): $$Δt_{Sprung} = \\frac{2·v·L}{c^2}$$',
      'Vorlauf der hinteren Uhr: $\\frac{v·L_0}{c^2}$. Mit Lj und Jahren ist $c = 1$.'] },
    { h: 'Beschleunigung bremst keine Uhr', b: [
      'Uhren hängen nur von $v$ ab (über $γ$).',
      'Beweis: Myonen im CERN-Speicherring – rund $10^{18}\\,g$, aber nur $γ$-mal längeres Leben.',
      'Die Dauer einer kurzen Umkehr ändert das Ergebnis praktisch nicht. Die Beschleunigung zeigt nur, **wer das System wechselt**.'] },
    { h: 'Bonus: Geburtstagsgrüße (Teaser Welt 5)', b: [
      'Jeder sendet einmal pro **eigenem** Jahr einen Lichtgruß. Dopplerfaktor bei $0{,}8\\,c$: $k = 3$.',
      'Zweistein empfängt: Hinflug alle 3 J einen (2 Stück in 6 J), Rückflug 3 pro Jahr (18 Stück) ⇒ **20** ✓',
      'Einstein empfängt: 18 J lang alle 3 J einen (6), dann 3 pro Jahr für 2 J (6) ⇒ **12** ✓',
      'Asymmetrie direkt sichtbar: Zweistein bemerkt die Umkehr nach der Hälfte seiner Reise, Einstein erst nach 18 von 20 Jahren.'] },
    { h: 'Bonus: Hafele-Keating 1971', b: [
      'Cäsium-Atomuhren in Linienflugzeugen um die Erde, ost- und westwärts.',
      'Gemessen: ostwärts etwa $−59$ ns, westwärts etwa $+273$ ns gegenüber der Bodenuhr.',
      'Vorhersage aus Bewegung (sRT) **und** Gravitation (aRT) zusammen – bestätigt.'] },
    { h: 'Häufige Fehler', b: [
      '„Beide altern gleich, ist ja symmetrisch“ ❌ → Zweistein wechselt das IS ✓',
      '„Die Beschleunigung lässt die Uhr langsamer gehen“ ❌ → nur $v$ zählt ✓',
      '„Beim Garagen-Paradoxon hat einer unrecht“ ❌ → beide haben recht ✓',
      '„Längenkontraktion ist nur eine optische Täuschung“ ❌ → sie ist eine Messung; wie Dinge **aussehen**, ist Welt 6 ✓',
      'Eigenzeit beim falschen Zwilling ❌ → durch $γ$ nur bei der **bewegten** Uhr ✓',
      'Strecke für die Besatzung nicht kontrahiert ❌ → $s/γ$ ✓',
      'Größen aus zwei Systemen gemischt ❌ → in **einem** System rechnen ✓',
      'Sprung nur $v·L/c^2$ ❌ → bei der Umkehr $2·v·L/c^2$ ✓'] },
    { h: 'Ausblick', b: [
      '**Welt 5:** Dopplereffekt – warum die Grüße mal alle 3 Jahre, mal 3 pro Jahr ankommen.',
      '**Welt 6:** Wie bewegte Dinge **aussehen** (optische Verzerrung) – nicht dasselbe wie Längenkontraktion.'] }
  ];

  registerMode('w4', 'spick', (root, ctx) => {
    ctx.setHelp({ task: 'Spickzettel zu Welt 4: Rezept für Verknüpfungsaufgaben, Garagen-Paradoxon, Sternreise, Zwillingsparadoxon.' });
    root.append(
      profSays('Dein Spickzettel für Welt 4: das Rezept, die drei Klassiker und alle Zahlen. (Nur zum Lernen, nicht für die echte Schularbeit!) Garage und Sternreise sind **Standardbeispiele** – im Schulbuch können die Zahlen anders sein.', { scale: 2 }),
      h('div', { class: 'spick-grid' }, ...NOTES.map((n, i) => h('section', { class: `note spick ${i % 2 ? 'tilt-r' : ''} ${i % 3 === 0 ? 'tape' : ''}` },
        h('h3', { class: 'ink' }, n.h),
        h('ul', {}, ...n.b.map(t => /^\$\$/.test(t) ? h('li', { class: 'fx-li', html: rich(t) }) : h('li', { html: rich(t) })))))),
      h('div', { class: 'row', style: { justifyContent: 'center' } },
        h('button', { class: 'btn', onclick: () => Router.go('formelheft') }, 'Zum Formelheft'),
        h('button', { class: 'btn ghost', onclick: () => Router.go('w4') }, 'Zurück zu Welt 4')));
  });
})();
