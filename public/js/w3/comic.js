'use strict';
/* =====================================================================
   Welt 3 · Modus 1: Comic „Zwei Blitze, ein Zug“
   Vom Synchronisieren über die Lampe in der Zugmitte bis zur
   Blitz-Variante. Panels zum Durchtippen, dazwischen Vorhersage-Fragen.
   ===================================================================== */
(() => {
  const { spr, txt, arrow, wrap, trainSvg, trackSvg, boltSvg, flashSvg, clockSvg, stampSvg, ZW, EIN, ZW_OVER } = W3Draw;
  const platform = (y = 140) => `<rect x="0" y="${y}" width="320" height="${180 - y}" class="fl-paper-veil"/><line x1="0" y1="${y}" x2="320" y2="${y}" class="st-text" stroke-width="2"/>`;
  const bracket = (x1, x2, y, label, cls = 'st-ink', tcls = 'svm') => `<g class="${cls}"><line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}"/><line x1="${x1}" y1="${y - 5}" x2="${x1}" y2="${y + 5}"/><line x1="${x2}" y1="${y - 5}" x2="${x2}" y2="${y + 5}"/></g>${txt((x1 + x2) / 2, y - 6, label, tcls, 'text-anchor="middle"')}`;

  const SCENES = {
    title: () => wrap(`
      ${trackSvg(132)}
      ${trainSvg(70, 88, 180, 40)}
      ${spr('prof', 150, 89, 1, '', ZW_OVER)}
      ${boltSvg(58, 36, 1.5)}
      ${boltSvg(240, 36, 1.5)}
      ${platform(140)}
      ${spr('einstein', 146, 141, 2)}
      ${txt(180, 166, 'Einstein', 'svt ink')}
      ${txt(122, 80, 'Zweistein', 'svt ink')}
      ${arrow(256, 108, 300, 108, 'st-red thick')}
      ${txt(282, 100, 'v', 'svm red')}
      ${txt(12, 24, 'Zwei Blitze, ein Zug', 'svt big ink')}
    `),
    seen: () => wrap(`
      ${spr('sun', 232, 14, 4)}
      ${spr('eye', 22, 46, 4)}
      <line x1="232" y1="44" x2="84" y2="64" class="st-beam dash"/>
      ${txt(96, 90, 'Licht: ca. 8 min unterwegs', 'svt')}
      <g filter="url(#wobble2)"><rect x="14" y="104" width="292" height="62" class="fl-note" rx="3" transform="rotate(-1 160 135)"/></g>
      ${txt(26, 126, '„Alles, was man sieht, ist in der', 'svt ink')}
      ${txt(26, 144, 'Vergangenheit passiert.“ (IMG_45843)', 'svt ink')}
      ${txt(26, 160, 'Sehen ≠ Stattfinden', 'svt red')}
    `),
    sync: () => wrap(`
      <line x1="20" y1="124" x2="300" y2="124" class="st-text"/>
      ${clockSvg(70, 40, '12:00:00', { hl: true, w: 74 })}
      ${clockSvg(250, 40, '12:00:00', { hl: true, w: 74 })}
      <line x1="70" y1="52" x2="70" y2="104" class="st-text thin"/>
      <line x1="250" y1="52" x2="250" y2="104" class="st-text thin"/>
      ${flashSvg(70, 112, 12)}
      ${flashSvg(250, 112, 12)}
      ${txt(64, 146, 'Ort A', 'svt')}
      ${txt(244, 146, 'Ort B', 'svt')}
      ${bracket(92, 228, 104, 'verschiedene Orte', 'st-ink2', 'svt')}
      ${txt(20, 172, 'Gleiche Anzeige synchroner Uhren ⇒ gleichzeitig (in diesem IS)', 'svt tiny ink')}
    `),
    einsteinSync: () => wrap(`
      <line x1="20" y1="132" x2="300" y2="132" class="st-text"/>
      ${clockSvg(46, 40, '? → t₀', { w: 64 })}
      ${clockSvg(274, 40, '? → t₀', { w: 64 })}
      <line x1="46" y1="52" x2="46" y2="132" class="st-text thin"/>
      <line x1="274" y1="52" x2="274" y2="132" class="st-text thin"/>
      ${spr('lamp', 145, 88, 3)}
      ${arrow(140, 104, 58, 104, 'st-beam thick')}
      ${arrow(180, 104, 262, 104, 'st-beam thick')}
      ${bracket(46, 160, 150, 'd')}
      ${bracket(160, 274, 150, 'd')}
      ${txt(124, 80, 'Mitte', 'svt')}
      ${txt(18, 174, 'Beim Eintreffen beide auf denselben Wert stellen.', 'svt tiny ink')}
    `),
    lampTrain: () => wrap(`
      ${trackSvg(124)}
      ${trainSvg(34, 70, 252, 50, { win: false })}
      ${spr('lamp', 150, 76, 2)}
      ${flashSvg(160, 72, 9)}
      ${arrow(146, 100, 44, 100, 'st-beam thick')}
      ${arrow(174, 100, 276, 100, 'st-beam thick')}
      ${txt(92, 94, 'c', 'svm')}
      ${txt(224, 94, 'c', 'svm')}
      ${txt(30, 64, 'hinten ?', 'svt red')}
      ${txt(236, 64, 'vorne ?', 'svt red')}
      ${platform(140)}
      ${arrow(200, 160, 120, 160, 'st-ink2')}
      ${txt(14, 24, 'Zugsystem: Zug ruht', 'svt ink')}
      ${txt(14, 174, 'Bahnsteig fährt nach hinten', 'svt tiny')}
    `),
    lampPlatform: () => wrap(`
      ${trackSvg(124)}
      ${trainSvg(46, 70, 200, 50, { win: false })}
      <line x1="146" y1="58" x2="146" y2="140" class="st-red dash thin"/>
      ${flashSvg(146, 72, 9)}
      ${arrow(140, 100, 96, 100, 'st-beam thick')}
      ${arrow(152, 100, 196, 100, 'st-beam thick')}
      ${arrow(48, 132, 82, 132, 'st-red')}
      ${arrow(244, 132, 278, 132, 'st-red')}
      ${txt(16, 54, 'Wand läuft entgegen', 'svt tiny')}
      ${txt(206, 54, 'Wand flieht', 'svt tiny')}
      ${platform(140)}
      ${txt(112, 156, 'Blitzort', 'svt tiny red')}
      ${txt(14, 24, 'Bahnsteigsystem: Zug fährt mit v = 0,6 c', 'svt ink')}
      ${txt(14, 174, 'Licht läuft auch hier mit c in beide Richtungen.', 'svt tiny')}
    `),
    numbers: () => wrap(`
      <g filter="url(#wobble2)"><rect x="12" y="10" width="296" height="160" class="fl-sheet st-text" stroke-width="2" rx="4"/></g>
      ${txt(26, 34, 'L₀ = 100 m, v = 0,6 c, γ = 1,25', 'svm')}
      ${txt(26, 58, 'Zug am Bahnsteig: L = 100 m / 1,25 = 80 m', 'svm')}
      ${txt(26, 84, 'hinten: 40 m / (1,6·c) ≈ 83,3 ns', 'svm ink')}
      ${txt(26, 108, 'vorne: 40 m / (0,4·c) ≈ 333,3 ns', 'svm ink')}
      ${txt(26, 136, 'Unterschied: ? ns', 'svm big red')}
      ${txt(26, 158, '1,6·c und 0,4·c: Annäherung von Licht und Wand, keine Geschwindigkeit.', 'svt tiny')}
    `),
    notRuntime: () => wrap(`
      ${trackSvg(120)}
      ${trainSvg(70, 70, 160, 46, { win: false })}
      ${spr('lamp', 140, 74, 2)}
      ${clockSvg(64, 36, '83,3 ns', { red: true, w: 70 })}
      ${clockSvg(240, 36, '333,3 ns', { red: true, w: 74 })}
      <line x1="64" y1="48" x2="70" y2="70" class="st-red thin"/>
      <line x1="236" y1="48" x2="230" y2="70" class="st-red thin"/>
      ${txt(20, 18, 'Bahnsteig-Uhren direkt an der Stelle des Eintreffens', 'svt tiny')}
      ${platform(136)}
      ${txt(14, 158, 'Keine Laufzeit zu einem Beobachter: schon herausgerechnet.', 'svt tiny ink')}
      ${txt(14, 174, 'Der Unterschied von 250 ns bleibt.', 'svt red')}
    `),
    nobodyWrong: () => wrap(`
      <g filter="url(#wobble2)">
        <rect x="12" y="16" width="140" height="96" class="fl-note" rx="3" transform="rotate(-2 82 64)"/>
        <rect x="168" y="16" width="140" height="96" class="fl-note" rx="3" transform="rotate(1.5 238 64)"/>
      </g>
      ${txt(24, 40, 'Zug:', 'svt ink')}
      ${txt(24, 60, 'eigene Uhren, eigenes', 'svt tiny')}
      ${txt(24, 76, 'Licht ⇒ gleichzeitig', 'svt tiny')}
      ${txt(24, 98, 'korrekt ✓', 'svt ink')}
      ${txt(180, 40, 'Bahnsteig:', 'svt ink')}
      ${txt(180, 60, 'eigene Uhren, eigenes', 'svt tiny')}
      ${txt(180, 76, 'Licht ⇒ nicht gleichz.', 'svt tiny')}
      ${txt(180, 98, 'korrekt ✓', 'svt ink')}
      ${txt(48, 138, 'Postulat 2: c in jedem IS', 'svt')}
      ${stampSvg(160, 168, 'KEINER FALSCH', { red: true, rot: -4, size: 17 })}
    `),
    bolts: () => wrap(`
      ${trackSvg(120)}
      ${trainSvg(70, 76, 180, 40)}
      ${spr('prof', 150, 77, 1, '', ZW_OVER)}
      ${boltSvg(56, 30, 1.4)}
      ${boltSvg(242, 30, 1.4)}
      ${platform(132)}
      ${spr('einstein', 146, 140, 2)}
      <line x1="70" y1="128" x2="140" y2="150" class="st-beam thick"/>
      <line x1="250" y1="128" x2="180" y2="150" class="st-beam thick"/>
      ${bracket(70, 160, 172, '40 m', 'st-ink2', 'svt tiny')}
      ${bracket(160, 250, 172, '40 m', 'st-ink2', 'svt tiny')}
      ${txt(12, 24, 'Einstein in der Bahnsteigmitte', 'svt ink')}
    `),
    zweistein: () => wrap(`
      ${trackSvg(124)}
      ${trainSvg(70, 70, 180, 50)}
      ${spr('prof', 150, 76, 1, '', ZW_OVER)}
      ${arrow(244, 92, 176, 92, 'st-beam thick')}
      ${arrow(76, 100, 104, 100, 'st-beam')}
      ${arrow(256, 108, 300, 108, 'st-red thick')}
      ${txt(282, 100, 'v', 'svm red')}
      ${txt(176, 62, 'Licht von vorne', 'svt tiny')}
      ${txt(54, 62, 'Licht von hinten', 'svt tiny')}
      ${platform(138)}
      ${txt(14, 24, 'Bahnsteigsystem: Zweistein fährt dem', 'svt ink')}
      ${txt(14, 40, 'vorderen Licht entgegen.', 'svt ink')}
      ${txt(14, 162, 'Wessen Licht erreicht ihn zuerst?', 'svt tiny')}
    `),
    zweisteinLogic: () => wrap(`
      ${trackSvg(118)}
      ${trainSvg(40, 66, 240, 48)}
      ${spr('prof', 150, 70, 1, '', ZW_OVER)}
      ${bracket(40, 160, 54, 'L₀/2 = 50 m')}
      ${bracket(160, 280, 54, 'L₀/2 = 50 m')}
      ${arrow(276, 136, 168, 136, 'st-beam thick')}
      ${arrow(44, 156, 152, 156, 'st-beam')}
      ${txt(226, 152, 'c', 'svm')}
      ${txt(94, 150, 'c', 'svm')}
      ${txt(14, 24, 'Zugsystem: Zweistein ruht in der Mitte', 'svt ink')}
      ${txt(176, 174, 'vorne zuerst empfangen', 'svt tiny red')}
    `),
    clocksAhead: () => wrap(`
      ${trackSvg(124)}
      ${trainSvg(34, 76, 252, 44)}
      ${clockSvg(56, 54, '+100 ns', { red: true, w: 70 })}
      ${clockSvg(160, 54, '0 ns', { w: 56 })}
      ${clockSvg(264, 54, '−100 ns', { w: 70 })}
      ${txt(30, 34, 'hinten', 'svt red')}
      ${txt(146, 34, 'Mitte', 'svt')}
      ${txt(248, 34, 'vorne', 'svt')}
      ${arrow(260, 136, 300, 136, 'st-red')}
      ${platform(146)}
      ${txt(12, 166, 'Foto vom Bahnsteig, alle Bahnsteig-Uhren zeigen 0', 'svt tiny')}
      ${txt(12, 178, '„Hintere Uhren gehen vor, vordere gehen nach.“', 'svt tiny ink')}
    `),
    merksatz: () => wrap(`
      <g filter="url(#wobble2)"><rect x="10" y="8" width="300" height="164" class="fl-sheet st-text" stroke-width="2" rx="3"/></g>
      ${txt(22, 30, 'Mitschrift (IMG_45846):', 'svt tiny')}
      ${txt(22, 52, '„…gleichzeitig, dann in keinem', 'svt')}
      ${txt(22, 70, 'anderen IS gleichzeitig.“', 'svt')}
      <line x1="150" y1="50" x2="212" y2="46" class="st-red thick"/>
      ${txt(22, 100, 'nur: verschiedene Orte und Bewegung', 'svt red')}
      ${txt(22, 118, 'entlang ihrer Verbindungslinie', 'svt red')}
      ${txt(22, 144, 'selber Ort ⇒ dasselbe Ereignis', 'svt tiny ink')}
      ${txt(22, 160, 'quer zur Verbindungslinie ⇒ bleibt gleichzeitig', 'svt tiny ink')}
    `),
    causality: () => wrap(`
      <line x1="20" y1="120" x2="300" y2="120" class="st-text"/>
      ${flashSvg(46, 110, 12)}
      <circle cx="270" cy="108" r="12" class="fl-sheet st-red" stroke-width="2.4"/>
      <circle cx="270" cy="108" r="5" class="fl-red"/>
      ${txt(36, 148, 'A: Schuss', 'svt')}
      ${txt(240, 148, 'B: Treffer', 'svt')}
      <rect x="46" y="64" width="250" height="10" class="fl-beam" opacity=".85"/>
      ${txt(48, 58, 'Licht schafft in Δt den Weg c·Δt', 'svt tiny')}
      ${bracket(46, 270, 90, 'Δx', 'st-ink', 'svm')}
      ${txt(16, 24, 'Δx < c·Δt: ein Signal kann A mit B verbinden', 'svt ink')}
      ${txt(16, 172, '⇒ Reihenfolge in jedem IS gleich', 'svt red')}
    `)
  };

  const PANELS = [
    { s: 'title', cap: 'Zweistein sitzt in der Mitte seines Zuges, Einstein steht am Bahnsteig. Heute geht es um ein einziges Wort: **gleichzeitig**.',
      say: { ...ZW, html: 'Gleichzeitig ist gleichzeitig. Was soll daran bitte relativ sein?' } },
    { s: 'seen', cap: 'Erst eine Warnung aus der Mitschrift (IMG_45843): „Alles, was man sieht, ist in der Vergangenheit passiert.“ Die Sonne siehst du so, wie sie vor etwa 8 Minuten war. **Sehen ≠ Stattfinden.**',
      q: { q: 'Du siehst Blitz A nach $100\\,\\text{ns}$ und Blitz B nach $400\\,\\text{ns}$. A ist $30\\,\\text{m}$ entfernt, B $120\\,\\text{m}$. Licht braucht für $30\\,\\text{m}$ genau $100\\,\\text{ns}$. Waren die Blitze gleichzeitig?',
        opts: [
          { t: 'Ja: Nach Abzug der Laufzeit ($100\\,\\text{ns}$ und $400\\,\\text{ns}$) passierten beide bei $t = 0$.', ok: true, why: 'Genau. Erst die Laufzeit abziehen, dann urteilen. $100 − 100 = 0$ und $400 − 400 = 0$.' },
          { t: 'Nein: A kam $300\\,\\text{ns}$ früher an, also war A früher.', why: 'Das ist nur das **Sehen**. B ist weiter weg, sein Licht war länger unterwegs. Zieh die Laufzeit ab.' },
          { t: 'Nein: B war früher, weil es weiter weg ist.', why: 'Die Entfernung sagt allein nichts über den Zeitpunkt. Rechne: Empfangszeit minus Laufzeit.' }
        ],
        hint: 'Aussendezeit = Empfangszeit − Laufzeit.' } },
    { s: 'sync', cap: 'Was heißt also **gleichzeitig**? Zwei Ereignisse an verschiedenen Orten sind in einem IS gleichzeitig, wenn **synchronisierte Uhren dieses IS** an beiden Orten **dieselbe Zeit** zeigen.',
      q: { q: 'Woran erkennst du, dass zwei Ereignisse an verschiedenen Orten in einem IS gleichzeitig sind?',
        opts: [
          { t: 'Synchronisierte Uhren dieses IS zeigen an beiden Orten dieselbe Zeit.', ok: true, why: 'Das ist die Definition. Jede Uhr steht direkt am Ereignis, also gibt es keine Laufzeit.' },
          { t: 'Ich sehe beide im selben Moment.', why: 'Sehen ist Vergangenheit. Wer näher an einem Ereignis steht, sieht es früher – das sagt nichts über Gleichzeitigkeit.' },
          { t: 'Eine einzige Uhr in der Mitte zeigt beim Hinsehen dieselbe Zeit.', why: 'Eine Uhr an einem Ort misst nur, wann das Licht **bei ihr** ankommt. Für Ereignisse an zwei Orten braucht man zwei synchronisierte Uhren – oder muss die Laufzeit herausrechnen.' }
        ],
        hint: 'Gleichzeitigkeit braucht Uhren an beiden Orten.' } },
    { s: 'einsteinSync', cap: '**Synchronisieren nach Einstein:** Ein Lichtblitz geht von der **Mitte** zwischen zwei Uhren aus. Beim Eintreffen werden beide auf **denselben Wert** gestellt.',
      say: { ...EIN, html: 'Mehr brauche ich nicht – nur Licht und die Mitte.' },
      q: { q: 'Warum muss der Blitz genau aus der Mitte kommen?',
        opts: [
          { t: 'Dann läuft das Licht nach beiden Seiten gleich weit und – wegen Postulat 2 – gleich schnell. Es kommt gleichzeitig an.', ok: true, why: 'Genau. Gleicher Weg, gleiche Geschwindigkeit $c$ ⇒ gleiche Laufzeit. Darum dürfen beide Uhren beim Eintreffen denselben Wert bekommen.' },
          { t: 'Weil Licht in der Mitte heller ist.', why: 'Die Helligkeit spielt keine Rolle. Entscheidend sind gleich lange Wege bei gleicher Geschwindigkeit.' },
          { t: 'Das ist egal, Licht ist unendlich schnell.', why: 'Licht ist schnell, aber nicht unendlich schnell: $c ≈ 3·10^8\\,\\text{m/s}$, also $30\\,\\text{cm}$ pro Nanosekunde.' }
        ],
        hint: 'Postulat 2: $c$ ist in jede Richtung gleich.' } },
    { s: 'lampTrain', cap: 'Im Zug hängt eine **Lampe genau in der Mitte**. Sie blitzt einmal. Wir schauen zuerst aus dem **Zugsystem**: Der Zug ruht, der Bahnsteig fährt nach hinten.',
      q: { q: 'Vorhersage: Wann trifft das Licht im Zugsystem die hintere und die vordere Wand?',
        opts: [
          { t: 'Gleichzeitig: gleich weite Wege, in beide Richtungen $c$.', ok: true, why: 'Im Zugsystem ruht der Zug. Das Licht läuft nach vorne und hinten gleich weit mit $c$ ⇒ es trifft beide Enden gleichzeitig.' },
          { t: 'Vorne später, weil der Zug fährt.', why: 'Im **Zugsystem** fährt der Zug nicht – er ruht. Und $c$ hängt nicht von der Bewegung der Quelle ab.' },
          { t: 'Hinten später, weil das Licht nach hinten gegen den Fahrtwind muss.', why: 'Es gibt keinen „Fahrtwind“ für Licht (kein Äther, Welt 1). In jedem IS läuft Licht mit $c$.' }
        ],
        hint: 'Im Zugsystem ruht der Zug. Gleiche Wege, gleiche Geschwindigkeit.' } },
    { s: 'lampPlatform', cap: 'Jetzt dasselbe vom **Bahnsteig** aus. Der Zug fährt mit $0{,}6\\,c$. Auch hier läuft das Licht mit $c$ nach vorne und hinten – aber die Wände bewegen sich mit.',
      q: { q: 'Vorhersage: Welche Wand trifft das Licht im Bahnsteigsystem zuerst?',
        opts: [
          { t: 'Die hintere: Sie läuft dem Licht entgegen, die vordere flieht.', ok: true, why: 'Genau. Das Licht ist in beide Richtungen gleich schnell, aber die hintere Wand kommt ihm entgegen, die vordere läuft davon. Hinten trifft es **früher**.' },
          { t: 'Beide gleichzeitig – das Licht bekommt nach vorne die Zuggeschwindigkeit dazu.', why: 'Das wäre $c + v$. Postulat 2 verbietet das: Auch am Bahnsteig läuft das Licht nach vorne nur mit $c$.' },
          { t: 'Die vordere, weil das Licht nach vorne schneller ist.', why: 'Licht ist in jede Richtung gleich schnell ($c$). Der Unterschied kommt von der Bewegung der Wände.' }
        ],
        hint: 'Licht hat am Bahnsteig in beide Richtungen $c$. Wer kommt ihm entgegen?' } },
    { s: 'numbers', cap: 'Mit Zahlen: $L_0 = 100\\,\\text{m}$, $v = 0{,}6\\,c$, $γ = 1{,}25$. Am Bahnsteig ist der Zug $80\\,\\text{m}$ lang. Nach hinten: $40\\,\\text{m}/(1{,}6\\,c) ≈ 83{,}3\\,\\text{ns}$. Nach vorne: $40\\,\\text{m}/(0{,}4\\,c) ≈ 333{,}3\\,\\text{ns}$.',
      q: { q: 'Wie groß ist der Unterschied am Bahnsteig?',
        opts: [
          { t: '$250\\,\\text{ns} = γ·v·L_0/c^2$', ok: true, why: '$333{,}3 − 83{,}3 = 250\\,\\text{ns}$. Allgemein: $Δt = γ·\\frac{v·L_0}{c^2} = 1{,}25·\\frac{0{,}6·100\\,\\text{m}}{3·10^8\\,\\text{m/s}} = 250\\,\\text{ns}$.' },
          { t: '$0\\,\\text{ns}$, das Licht kommt gleichzeitig an.', why: 'Das gilt im **Zugsystem**. Am Bahnsteig kommt es hinten deutlich früher an.' },
          { t: '$200\\,\\text{ns}$', why: '$200\\,\\text{ns} = v·L_0/c^2$ ist der Vorsprung der hinteren Zuguhr (kommt gleich). Die Bahnsteig-Differenz ist um $γ$ größer: $250\\,\\text{ns}$.' }
        ],
        hint: '$333{,}3\\,\\text{ns} − 83{,}3\\,\\text{ns}$.' } },
    { s: 'notRuntime', cap: 'Wichtig: Das ist **kein Signallaufzeit-Effekt**. Am Bahnsteig stehen Uhren direkt dort, wo das Licht eintrifft. Es gibt keinen Umweg zu einem Beobachter – die Laufzeit ist schon herausgerechnet. Und trotzdem bleibt der Unterschied.',
      q: { q: 'Was bleibt, wenn beide Beobachter die Signallaufzeit sauber herausrechnen?',
        opts: [
          { t: 'Der Unterschied: Im Zug gleichzeitig, am Bahnsteig hinten $250\\,\\text{ns}$ früher.', ok: true, why: 'Genau. Die Relativität der Gleichzeitigkeit ist das, was **nach** dem Herausrechnen übrig bleibt.' },
          { t: 'Nichts – dann sind sich beide einig.', why: 'Das wäre ein Laufzeit-Effekt. Hier rechnen beide schon korrekt und kommen trotzdem zu verschiedenen Ergebnissen.' },
          { t: 'Nur ein Messfehler der Bahnsteig-Uhren.', why: 'Die Bahnsteig-Uhren sind mit Licht korrekt synchronisiert. Es gibt keinen Fehler.' }
        ],
        hint: 'Die Uhren stehen direkt am Ort des Eintreffens.' } },
    { s: 'nobodyWrong', cap: 'Jedes IS synchronisiert mit **seinem eigenen Licht** – wegen Postulat 2 ist das in jedem IS korrekt. Trotzdem kommen Zug und Bahnsteig zu verschiedenen Ergebnissen.',
      say: { ...EIN, html: 'Gleichzeitig gibt es nur „in einem IS“. Ohne Angabe des IS ist die Frage unvollständig.' },
      q: { q: 'Wer hat falsch synchronisiert?',
        opts: [
          { t: 'Keiner. Beide verwenden Licht mit $c$ – jedes IS für sich korrekt.', ok: true, why: 'Genau. Es gibt kein „richtiges“ IS. Gleichzeitigkeit an verschiedenen Orten ist **relativ**.' },
          { t: 'Der Zug, weil er sich bewegt.', why: '„Bewegt“ ist relativ. Für den Zug bewegt sich der Bahnsteig. Postulat 1: kein IS ist ausgezeichnet.' },
          { t: 'Der Bahnsteig, weil er die Lampe nicht in der Mitte hat.', why: 'Die Lampe ist auch am Bahnsteig im Moment des Blitzes in der Zugmitte. Aber die Wände bewegen sich – das ist kein Fehler, sondern Physik.' }
        ],
        hint: 'Postulat 1 und 2 gelten in jedem IS.' } },
    { s: 'bolts', cap: 'Einsteins eigene Version: **Zwei Blitze** schlagen vorne und hinten am Zug ein. Einstein steht am Bahnsteig **genau in der Mitte** zwischen den Einschlägen und empfängt beide Lichtsignale gleichzeitig.',
      q: { q: 'Was folgert Einstein?',
        opts: [
          { t: 'Gleicher Weg, gleiche Geschwindigkeit, gleichzeitig angekommen ⇒ für den Bahnsteig waren die Einschläge gleichzeitig.', ok: true, why: 'Genau. Er rechnet die Laufzeit heraus: beide $40\\,\\text{m}$, beide mit $c$ ⇒ gleiche Aussendezeit.' },
          { t: 'Der vordere Blitz war früher.', why: 'Das folgert Zweistein im Zug. Einstein steht in der Mitte und empfängt beide gleichzeitig.' },
          { t: 'Man kann nichts sagen, weil Licht Zeit braucht.', why: 'Doch: Die Laufzeit ist bekannt ($40\\,\\text{m}/c$ für beide). Man muss sie nur herausrechnen.' }
        ],
        hint: 'Einstein steht in der Mitte.' } },
    { s: 'zweistein', cap: 'Zweistein sitzt in der **Zugmitte**. Vom Bahnsteig aus fährt er dem vorderen Licht entgegen und dem hinteren davon.',
      say: { ...ZW, html: 'Moment – bei mir kommt vorne zuerst Licht an!' },
      q: { q: 'Welches Licht empfängt Zweistein zuerst?',
        opts: [
          { t: 'Das vordere.', ok: true, why: 'Vom Bahnsteig aus: Er fährt dem vorderen Licht entgegen. Empfang vorne bei $83{,}3\\,\\text{ns}$, hinten erst bei $333{,}3\\,\\text{ns}$ (Bahnsteigzeit). Dass er das vordere zuerst bekommt, ist ein Ereignis an **einem** Ort – darüber sind sich alle IS einig.' },
          { t: 'Beide gleichzeitig, er sitzt ja in der Mitte.', why: 'In der Mitte des **Zuges**, ja. Aber während das Licht unterwegs ist, fährt er weiter – dem vorderen Licht entgegen.' },
          { t: 'Das hintere, weil der Zug es nach vorne schiebt.', why: 'Licht wird nicht geschoben, es hat immer $c$. Zweistein fährt vom hinteren Licht weg.' }
        ],
        hint: 'Er fährt einem der beiden Lichtsignale entgegen.' } },
    { s: 'zweisteinLogic', cap: 'Jetzt denkt Zweistein **in seinem System**: Er ruht in der Zugmitte, beide Einschlagstellen sind je $L_0/2 = 50\\,\\text{m}$ entfernt, und das Licht hat in beide Richtungen $c$. Trotzdem kam das vordere Licht zuerst.',
      q: { q: 'Was folgert Zweistein?',
        opts: [
          { t: 'Der vordere Blitz war früher.', ok: true, why: 'Gleiche Wege, gleiche Geschwindigkeit, früher angekommen ⇒ früher ausgesendet. Für den Zug war vorne **früher**, für den Bahnsteig waren beide gleichzeitig. Beide haben recht.' },
          { t: 'Gleichzeitig – er ist ja nur dem Licht entgegengefahren.', why: 'So argumentiert der **Bahnsteig**. In seinem eigenen System ruht Zweistein und fährt nirgendwohin. Mit $c$ in beide Richtungen und gleichen Wegen bleibt nur: vorne war früher.' },
          { t: 'Das Licht von vorne war schneller.', why: 'Postulat 2: In Zweisteins System ist Licht in beide Richtungen gleich schnell.' }
        ],
        hint: 'In seinem System ruht er. Gleiche Wege, gleiches $c$.' } },
    { s: 'clocksAhead', cap: 'Die Zuguhren sind **im Zugsystem** korrekt synchronisiert. Ein „Foto“ vom Bahnsteig, in dem alle Bahnsteig-Uhren $0$ zeigen, erwischt sie mit verschiedenen Anzeigen: **Hintere Uhren gehen vor, vordere gehen nach** (Mitschrift). Bei $100\\,\\text{m}$ und $0{,}6\\,c$ beträgt der Vorsprung $v·L_0/c^2 = 200\\,\\text{ns}$.',
      q: { q: 'Sind die Zuguhren damit falsch gestellt?',
        opts: [
          { t: 'Nein. Im Zugsystem sind sie korrekt synchronisiert. „Gleichzeitig ablesen“ heißt am Bahnsteig nur etwas anderes.', ok: true, why: 'Genau. Für den Zug gehen umgekehrt die **Bahnsteig**-Uhren auseinander. Keiner ist falsch – sie verstehen „gleichzeitig“ verschieden.' },
          { t: 'Ja, die hintere Uhr ist $200\\,\\text{ns}$ zu weit vorgestellt.', why: 'Im Zugsystem zeigen alle Zuguhren gleichzeitig dasselbe. Nur das „Foto“ des Bahnsteigs erwischt sie zu verschiedenen Zugzeiten.' },
          { t: 'Ja, die vordere Uhr geht vor.', why: 'Doppelt falsch: Vom Bahnsteig aus geht die **hintere** vor. Und falsch gestellt ist keine.' }
        ],
        hint: 'Welches IS hat die Zuguhren synchronisiert?' } },
    { s: 'merksatz', cap: 'Die Mitschrift sagt: „Wenn 2 Ereignisse in einem IS gleichzeitig sind, dann sind sie in keinem anderen IS gleichzeitig.“ Das ist **zu absolut**.',
      q: { q: 'Wann stimmt der Merksatz wirklich?',
        opts: [
          { t: 'Nur für Ereignisse an verschiedenen Orten und ein IS, das sich entlang ihrer Verbindungslinie bewegt.', ok: true, why: 'Genau. Ausnahmen: **Selber Ort** (dann ist es dasselbe Ereignis, gleichzeitig in jedem IS) und Bewegung **quer** zur Verbindungslinie (bleibt gleichzeitig). Genauer: Schon ein Anteil der Bewegung entlang der Linie reicht, damit es kippt.' },
          { t: 'Immer, ohne Ausnahme.', why: 'Zwei Züge stoßen zusammen: zwei Ereignisse am selben Ort zur selben Zeit sind ein Ereignis – gleichzeitig in jedem IS. Und quer zur Verbindungslinie bleibt es auch gleichzeitig.' },
          { t: 'Nie, Gleichzeitigkeit ist absolut.', why: 'Die Lampe im Zug zeigt das Gegenteil: im Zug gleichzeitig, am Bahnsteig nicht.' }
        ],
        hint: 'Denk an den Fall „selber Ort“ und an Bewegung quer zur Verbindungslinie.' } },
    { s: 'causality', cap: 'Kann die Reihenfolge also immer kippen? **Nein.** Nur wenn $Δx > c·Δt$ – also wenn kein Signal mit höchstens $c$ von einem Ereignis zum anderen kommt. Ist $Δx ≤ c·Δt$, ist die Reihenfolge in **allen** IS gleich.',
      say: { ...ZW, html: 'Dann kann ich mit genug Tempo nicht sehen, wie der Treffer vor dem Schuss passiert?' },
      q: { q: 'Ein Schuss (A) und der Treffer (B): Gibt es ein IS, in dem der Treffer vor dem Schuss passiert?',
        opts: [
          { t: 'Nein: Die Kugel ist langsamer als Licht, also $Δx < c·Δt$ – die Reihenfolge ist fix.', ok: true, why: 'Genau. Ursache und Wirkung sind durch ein Signal mit höchstens $c$ verbunden. Dann ist die Reihenfolge in jedem IS gleich. Ursache kommt immer vor Wirkung.' },
          { t: 'Ja, wenn das IS schnell genug ist.', why: 'Dafür bräuchte es $Δx > c·Δt$. Bei Ursache und Wirkung ist aber $Δx ≤ c·Δt$. Ein IS mit $v ≥ c$ gibt es nicht.' },
          { t: 'Ja, aber nur für Licht als Kugel.', why: 'Auch der Grenzfall Licht ($Δx = c·Δt$) hat eine feste Reihenfolge.' }
        ],
        hint: 'Kann ein Signal (höchstens $c$) von A nach B kommen?' } }
  ];

  registerMode('w3', 'comic', (root, ctx) => {
    let idx = 0;
    let mistakes = 0;
    const solved = new Set();
    const saved = Store.data.parts['w3/comic'] || {};
    if (Number.isInteger(saved.page) && saved.page > 0 && saved.page < PANELS.length && !ctx.done()) { idx = saved.page; mistakes = saved.mistakes || 0; }
    if (Array.isArray(saved.solved)) saved.solved.forEach(i => solved.add(i));

    const stage = h('div', { class: 'comic' });
    const nav = h('div', { class: 'comic-nav' });
    const prev = h('button', { class: 'btn', 'aria-label': 'Vorheriges Bild' }, '←');
    const next = h('button', { class: 'btn primary', 'aria-label': 'Nächstes Bild' }, 'Weiter →');
    const count = h('div', { class: 'comic-count pixel' });
    nav.append(prev, count, next);
    root.append(stage, nav, h('p', { class: 'kbd-hint center' }, 'Tippen oder Pfeiltasten.'));

    function persist() {
      Store.data.parts['w3/comic'] = { page: idx, solved: [...solved], mistakes };
      Store.save();
    }
    function sayEl(say) {
      if (!say) return null;
      return profSays(say.html, { scale: 2, who: say.who, sprite: say.sprite, over: say.over });
    }
    function show(dir = 0) {
      const P = PANELS[idx];
      ctx.setHelp({ task: plain(P.cap) + (P.q ? ' Frage: ' + plain(P.q.q) : ''), answer: '', feedback: '', values: { Bild: `${idx + 1} von ${PANELS.length}` } });
      stage.innerHTML = '';
      const panel = h('article', { class: 'panel' + (dir ? (dir > 0 ? ' in-r' : ' in-l') : '') },
        h('div', { class: 'cap', html: rich(P.cap) }),
        h('div', { class: 'scene', html: SCENES[P.s]() }),
        sayEl(P.say)
      );
      if (P.q) {
        const qWrap = h('div', { class: 'cq' });
        if (solved.has(idx)) {
          const right = P.q.opts.find(o => o.ok);
          qWrap.append(h('div', { class: 'q-text', html: rich(P.q.q) }), feedback(true, { title: 'Schon gelöst: ' + plain(right.t), body: right.why }));
        } else {
          qWrap.append(mcq({
            q: P.q.q, label: 'Vorhersage', opts: P.q.opts, hint: P.q.hint, compact: true,
            onDone: (first, m) => { mistakes += m; solved.add(idx); persist(); updateNav(); }
          }));
        }
        panel.append(qWrap);
      }
      stage.append(panel);
      updateNav();
      persist();
    }
    function updateNav() {
      const P = PANELS[idx];
      count.textContent = `${idx + 1} / ${PANELS.length}`;
      prev.disabled = idx === 0;
      const blocked = P.q && !solved.has(idx);
      next.disabled = blocked;
      next.textContent = idx === PANELS.length - 1 ? 'Comic abschließen' : (blocked ? 'Erst Frage lösen' : 'Weiter →');
    }
    function go(d) {
      if (d > 0) {
        if (next.disabled) return;
        if (idx === PANELS.length - 1) {
          ctx.finish(starsFrom(mistakes, 1, 3), `Comic geschafft! ${mistakes === 0 ? 'Alle Vorhersagen auf Anhieb richtig.' : `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'} bei den Vorhersagen.`} Im Lampen-Labor kannst du alles selbst auslösen.`);
          Store.data.parts['w3/comic'] = { page: 0, solved: [] };
          Store.save();
          return;
        }
        idx++;
      } else {
        if (idx === 0) return;
        idx--;
      }
      Sound.play('click');
      show(d);
      stage.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
    }
    prev.addEventListener('click', () => go(-1));
    next.addEventListener('click', () => go(1));
    const onKey = e => {
      if (e.target.closest && e.target.closest('input, textarea')) return;
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    show(0);
    return () => document.removeEventListener('keydown', onKey);
  });
})();
