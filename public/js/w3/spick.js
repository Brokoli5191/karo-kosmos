'use strict';
/* =====================================================================
   Welt 3 · Modus 9: Spickzettel (nach dem Boss freigeschaltet)
   ===================================================================== */
(() => {
  const NOTES = [
    { h: 'Was heißt „gleichzeitig“?', b: [
      'Zwei Ereignisse an verschiedenen Orten sind **in einem IS** gleichzeitig, wenn **synchronisierte Uhren dieses IS** an beiden Orten dieselbe Zeit zeigen.',
      '**Synchronisieren nach Einstein:** Lichtblitz aus der **Mitte** zwischen zwei Uhren. Beim Eintreffen beide auf denselben Wert stellen.',
      'Licht aus der Mitte kommt **gleichzeitig** an $⇔$ Ereignisse **gleichzeitig** (in diesem IS).',
      'Wegen Postulat 2 synchronisiert **jedes** IS mit seinem eigenen Licht korrekt – trotzdem kommen verschiedene IS zu verschiedenen Ergebnissen. **Keines hat falsch synchronisiert.**'] },
    { h: 'Sehen ≠ Stattfinden', b: [
      'Mitschrift IMG_45843: „Alles, was man sieht, ist in der Vergangenheit passiert.“',
      '**Erst die Laufzeit abziehen, dann urteilen:** $t_{Ereignis} = t_{an} − \\frac{d}{c}$. Licht: $0{,}3\\,\\text{m/ns}$, also $30\\,\\text{m}$ in $100\\,\\text{ns}$.',
      'Nach dem Herausrechnen **bleibt** der Unterschied zwischen den Systemen – die Relativität der Gleichzeitigkeit ist **kein** Laufzeit-Effekt.'] },
    { h: 'Lampe in der Zugmitte', b: [
      '**Zugsystem:** Licht läuft nach vorne und hinten gleich weit mit $c$ ⇒ trifft beide Enden **gleichzeitig**.',
      '**Bahnsteigsystem:** Die hintere Wand läuft dem Licht entgegen, die vordere flieht ⇒ hinten trifft es **früher**.',
      'Zahlen: $L_0 = 100\\,\\text{m}$, $v = 0{,}6\\,c$, $γ = 1{,}25$ ⇒ am Bahnsteig $80\\,\\text{m}$.',
      'Hinten: $40\\,\\text{m}/(1{,}6\\,c) ≈ 83{,}3\\,\\text{ns}$. Vorne: $40\\,\\text{m}/(0{,}4\\,c) ≈ 333{,}3\\,\\text{ns}$.',
      'Unterschied: $333{,}3\\,\\text{ns} − 83{,}3\\,\\text{ns} = 250\\,\\text{ns}$. Allgemein (Bonus-Formel): $$Δt = γ·\\frac{v·L_0}{c^2}$$',
      '$1{,}6\\,c$ und $0{,}4\\,c$ sind Annäherungsraten im selben System, keine Geschwindigkeiten. Licht hat immer $c$.'] },
    { h: 'Blitz-Variante (Einstein)', b: [
      'Zwei Blitze schlagen vorne und hinten ein. **Einstein** steht am Bahnsteig in der Mitte und empfängt beide gleichzeitig ⇒ **für den Bahnsteig gleichzeitig**.',
      '**Zweistein** sitzt in der Zugmitte. Im Bahnsteigsystem fährt er dem vorderen Licht entgegen und empfängt es zuerst – das passiert an **einem** Ort, darüber sind sich alle IS einig.',
      'In seinem System ruht er in der Mitte, $c$ ist in beide Richtungen gleich ⇒ **der vordere Blitz war früher** (um $200\\,\\text{ns}$).',
      'Beide haben recht. Einig sind sich alle nur über Ereignisse **am selben Ort**.'] },
    { h: 'Hintere Uhren gehen vor', b: [
      'Zuguhren sind im **Zugsystem** synchronisiert. Liest man sie im Bahnsteigsystem im selben Moment ab, zeigt die hintere mehr an als die vordere (Mitschrift: „hintere Uhren gehen vor, vordere gehen nach“).',
      '**Warum?** Beim Synchronisieren fährt die hintere Uhr dem Licht aus der Mitte entgegen und wird im Bahnsteigsystem früher gestellt ($83{,}3\\,\\text{ns}$ statt $333{,}3\\,\\text{ns}$). In den $250\\,\\text{ns}$ dazwischen läuft sie als bewegte Uhr $250/1{,}25 = 200\\,\\text{ns}$ weiter – das ist ihr Vorsprung.',
      '**Bonus:** $$Δt = \\frac{v·L_0}{c^2}$$ $L_0$ = Abstand der Uhren im Zugsystem. $100\\,\\text{m}$, $0{,}6\\,c$ ⇒ $200\\,\\text{ns}$.',
      '**Profi-Check:** Licht trifft hinten bei $83{,}3\\,\\text{ns}$, vorne bei $333{,}3\\,\\text{ns}$ ⇒ $250\\,\\text{ns}$ dazwischen. Die bewegte vordere Uhr läuft nur $250/1{,}25 = 200\\,\\text{ns}$ weiter – genau ihr Rückstand ⇒ beide zeigen beim Eintreffen denselben Wert ($166{,}7\\,\\text{ns}$) ⇒ im Zug gleichzeitig.',
      'Die Zuguhren sind **nicht** falsch gestellt.'] },
    { h: 'Kausalität', b: [
      '$Δx > c·Δt$: Kein Signal schafft es. Reihenfolge **hängt vom IS ab**; gleichzeitig in einem IS mit $$v = \\frac{c^2·Δt}{Δx}$$ Beispiel: $300\\,\\text{m}$, $0{,}5\\,\\text{µs}$ ⇒ $v = 0{,}5\\,c$.',
      '$Δx = c·Δt$ (z. B. $300\\,\\text{m}$, $1\\,\\text{µs}$): Nur Licht verbindet die beiden. Reihenfolge fix.',
      '$Δx < c·Δt$ (z. B. $300\\,\\text{m}$, $2\\,\\text{µs}$): Ursache-Wirkung möglich, Reihenfolge in **jedem** IS gleich.',
      '**Ursache kommt immer vor Wirkung.** Zum Kippen bräuchte man ein IS mit $v ≥ c$.'] },
    { h: 'Merksätze (korrigiert)', b: [
      '**Mitschrift 1:** „Wenn 2 Ereignisse in einem IS gleichzeitig sind, dann sind sie in keinem anderen IS gleichzeitig.“ – **zu absolut.**',
      '**Richtig:** Gilt nur für Ereignisse an **verschiedenen Orten** und ein IS, dessen Bewegung einen Anteil **entlang ihrer Verbindungslinie** hat (auch schräg). Selber Ort ⇒ dasselbe Ereignis, gleichzeitig in jedem IS. Bewegung **genau quer** zur Verbindungslinie ⇒ bleibt gleichzeitig.',
      '**Mitschrift 2:** „Sind 2 Ereignisse in einem IS nicht gleichzeitig, dann sind sie in mind. einem IS gleichzeitig.“ – **nur wenn $Δx > c·Δt$.**',
      '**Richtig:** Das passende IS bewegt sich mit $v = c^2·Δt/Δx$ entlang der Verbindungslinie. Ist $Δx ≤ c·Δt$, ist die Reihenfolge in allen IS gleich.'] },
    { h: 'Zuglänge aufgelöst (IMG_45848/49)', b: [
      '**Version 1:** Bahnhof markiert gleichzeitig (Bahnhofs-IS) ⇒ $80\\,\\text{m}$. Zug: vorne $200\\,\\text{ns}$ **früher** markiert (Mitschrift ✓). Die vordere Marke wandert $36\\,\\text{m}$ zurück ⇒ im Zug $64\\,\\text{m} = 80\\,\\text{m}/γ$.',
      '**Version 2:** Zug spritzt gleichzeitig (Zug-IS) ⇒ $100\\,\\text{m}$. Bahnhof: vorne $250\\,\\text{ns}$ **später** („Zuganfang zu spät, Zugende zu früh“, Mitschrift ✓). Der Zug fährt $45\\,\\text{m}$ weiter ⇒ $80 + 45 = 125\\,\\text{m} = γ·L_0$.',
      '**Fazit:** Beide messen die Länge des anderen kürzer – ohne Widerspruch, weil sie „gleichzeitig markiert“ verschieden verstehen.'] },
    { h: 'Häufige Fehler', b: [
      '„Nur ein Laufzeit-Effekt“ ✗ → Unterschied bleibt nach dem Herausrechnen ✓',
      '„Schnell genug, und Ursache und Wirkung tauschen“ ✗ → nur bei $Δx > c·Δt$ kippt etwas, und das sind nie Ursache und Wirkung ✓',
      '„Was am selben Ort gleichzeitig passiert, kann in einem anderen IS ungleichzeitig sein“ ✗ → dasselbe Ereignis, gleichzeitig in jedem IS ✓',
      '„Die Zuguhren sind falsch gestellt“ ✗ → im Zugsystem korrekt synchronisiert ✓',
      '„Die vordere Uhr geht vor“ ✗ → die **hintere** geht vor ✓',
      '„Quer zur Bewegung wird Gleichzeitigkeit auch relativ“ ✗ → nur ein Abstand entlang der Bewegung zählt ✓',
      'Lampe, Unterschied am Bahnsteig $200\\,\\text{ns}$ ✗ → $250\\,\\text{ns}$ ✓ ($200\\,\\text{ns}$ ist der Vorsprung der hinteren Zuguhr)'] },
    { h: 'Formelheft', b: [
      'Gleichzeitigkeit: Licht aus der Mitte kommt gleichzeitig an $⇔$ gleichzeitig (in diesem IS).',
      'Hintere Uhr geht vor um (Bonus): $$Δt = \\frac{v·L_0}{c^2}$$',
      'Reihenfolge kann nur kippen, wenn: $$Δx > c·Δt$$',
      'Beide gleichzeitig im IS mit (nur bei $Δx > c·Δt$): $$v = \\frac{c^2·Δt}{Δx}$$'] }
  ];

  registerMode('w3', 'spick', (root, ctx) => {
    ctx.setHelp({ task: 'Zusammenfassung zur Relativität der Gleichzeitigkeit: Definition, Lampe, Blitze, hintere Uhren, Kausalität, korrigierte Merksätze, Zuglänge.' });
    root.append(
      h('div', { class: 'w3-rail', 'aria-hidden': 'true' }),
      profSays('Dein Spickzettel für Welt 3. Alles auf einen Blick – mit den korrigierten Merksätzen aus der Mitschrift. (Nur zum Lernen, nicht für die echte Schularbeit!)', { scale: 2 }),
      h('div', { class: 'spick-grid' }, ...NOTES.map((n, i) => h('section', { class: `note spick ${i % 2 ? 'tilt-r' : ''} ${i % 3 === 0 ? 'tape' : ''}` },
        h('h3', { class: 'ink' }, n.h),
        h('ul', {}, ...n.b.map(t => t.startsWith('$$') ? h('li', { class: 'fx-li', html: rich(t) }) : h('li', { html: rich(t) })))))),
      h('div', { class: 'row', style: { justifyContent: 'center' } },
        h('button', { class: 'btn', onclick: () => Router.go('formelheft') }, 'Zum Formelheft'),
        h('button', { class: 'btn ghost', onclick: () => Router.go('w3') }, 'Zurück zu Welt 3')));
  });
})();
