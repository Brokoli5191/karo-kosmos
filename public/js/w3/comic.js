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
      ${trainSvg(70, 88, 180, 40, { speed: true })}
      ${spr('prof', 150, 89, 1, '', ZW_OVER)}
      ${boltSvg(58, 36, 1.5)}
      ${boltSvg(240, 36, 1.5)}
      ${platform(140)}
      ${spr('einstein', 146, 141, 2)}
      ${txt(180, 166, 'Einstein', 'svt ink')}
      ${txt(122, 80, 'Zweistein', 'svt ink')}
      ${spr('w3bhf', 8, 64, 3)}
      <line x1="27.5" y1="110" x2="27.5" y2="140" class="st-text"/>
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
      ${trainSvg(46, 70, 200, 50, { win: false, speed: true })}
      <line x1="146" y1="58" x2="146" y2="140" class="st-red dash thin"/>
      ${flashSvg(146, 72, 9)}
      ${arrow(140, 100, 96, 100, 'st-beam thick')}
      ${arrow(152, 100, 196, 100, 'st-beam thick')}
      ${arrow(48, 132, 82, 132, 'st-red')}
      ${arrow(244, 132, 278, 132, 'st-red')}
      ${txt(30, 62, 'hintere Wand', 'svt tiny')}
      ${txt(206, 62, 'vordere Wand', 'svt tiny')}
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
      ${txt(26, 158, '1,6·c und 0,4·c: Annäherungsraten, kein Tempo', 'svt tiny')}
    `),
    notRuntime: () => wrap(`
      ${trackSvg(120)}
      ${trainSvg(70, 70, 160, 46, { win: false, speed: true })}
      ${spr('lamp', 140, 74, 2)}
      ${clockSvg(64, 36, '83,3 ns', { red: true, w: 70 })}
      ${clockSvg(240, 36, '333,3 ns', { red: true, w: 74 })}
      <line x1="64" y1="48" x2="70" y2="70" class="st-red thin"/>
      <line x1="236" y1="48" x2="230" y2="70" class="st-red thin"/>
      ${txt(20, 18, 'Bahnsteig-Uhren direkt an den Treffpunkten', 'svt tiny')}
      ${platform(136)}
      ${txt(14, 160, 'Bahnsteigsystem, Zug mit 0,6 c', 'svt tiny ink')}
      ${txt(14, 176, 'Laufzeit abziehen – ja oder nein?', 'svt red')}
    `),
    nobodyWrong: () => wrap(`
      <g filter="url(#wobble2)">
        <rect x="12" y="16" width="140" height="96" class="fl-note" rx="3" transform="rotate(-2 82 64)"/>
        <rect x="168" y="16" width="140" height="96" class="fl-note" rx="3" transform="rotate(1.5 238 64)"/>
      </g>
      ${txt(24, 40, 'Zug:', 'svt ink')}
      ${txt(24, 60, 'eigene Uhren, eigenes', 'svt tiny')}
      ${txt(24, 76, 'Licht ⇒ gleichzeitig', 'svt tiny')}
      ${txt(24, 98, 'beide zugleich', 'svt ink')}
      ${txt(180, 40, 'Bahnsteig:', 'svt ink')}
      ${txt(180, 60, 'eigene Uhren, eigenes', 'svt tiny')}
      ${txt(180, 76, 'Licht ⇒ hinten früher', 'svt tiny')}
      ${txt(180, 98, '250 ns Unterschied', 'svt ink')}
      ${txt(48, 138, 'Postulat 2: c in jedem IS', 'svt')}
      ${stampSvg(160, 168, 'WER HAT RECHT?', { red: true, rot: -4, size: 17 })}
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
      ${trainSvg(70, 70, 180, 50, { speed: true })}
      ${spr('prof', 150, 76, 1, '', ZW_OVER)}
      ${arrow(244, 92, 176, 92, 'st-beam thick')}
      ${arrow(76, 100, 104, 100, 'st-beam')}
      ${arrow(256, 108, 300, 108, 'st-red thick')}
      ${txt(282, 100, 'v', 'svm red')}
      ${txt(176, 62, 'Licht von vorne', 'svt tiny')}
      ${txt(54, 62, 'Licht von hinten', 'svt tiny')}
      ${platform(138)}
      ${txt(14, 24, 'Bahnsteigsystem: Der Zug fährt weiter,', 'svt ink')}
      ${txt(14, 40, 'während das Licht unterwegs ist.', 'svt ink')}
      ${txt(14, 162, 'Welches Licht erreicht Zweistein zuerst?', 'svt tiny')}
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
      ${trackSvg(114)}
      ${trainSvg(34, 66, 252, 44)}
      ${clockSvg(56, 44, '+100 ns', { red: true, w: 70 })}
      ${clockSvg(160, 44, '0 ns', { w: 56 })}
      ${clockSvg(264, 44, '−100 ns', { w: 70 })}
      ${txt(30, 24, 'hinten', 'svt red')}
      ${txt(146, 24, 'Mitte', 'svt')}
      ${txt(248, 24, 'vorne', 'svt')}
      ${arrow(260, 126, 300, 126, 'st-red')}
      ${platform(136)}
      ${txt(12, 156, 'Ein Bahnsteig-Moment: alle Bahnsteig-Uhren zeigen 0', 'svt tiny')}
      ${txt(12, 170, '„Hintere Uhren gehen vor, vordere gehen nach.“', 'svt tiny ink')}
    `),
    merksatz: () => wrap(`
      <g filter="url(#wobble2)"><rect x="10" y="8" width="300" height="164" class="fl-sheet st-text" stroke-width="2" rx="3"/></g>
      ${txt(22, 30, 'Mitschrift (IMG_45846):', 'svt tiny')}
      ${txt(22, 52, '„…gleichzeitig, dann in keinem', 'svt')}
      ${txt(22, 70, 'anderen IS gleichzeitig.“', 'svt')}
      ${txt(22, 102, 'Stimmt das immer?', 'svt red')}
      ${txt(22, 128, 'Zwei Ereignisse A und B –', 'svt tiny ink')}
      ${txt(22, 146, 'und ein zweites IS', 'svt tiny ink')}
      ${stampSvg(262, 156, '?', { red: true, rot: 8, size: 30 })}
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
      ${txt(16, 24, 'Schuss bei A, Treffer bei B', 'svt ink')}
      ${txt(16, 172, 'Kann ein IS die Reihenfolge umdrehen?', 'svt red')}
    `)
  };

  /* 14 Bilder. Bildtexte verraten die Antwort der Frage nicht; task = eigenständige Aufgabe für „Frag Claude“.
     m = Quellmodus: Die Frage ist auch ohne Bild und Bildtext verständlich und steht im Wiederholungs-Pool (Welt 10). */
  const TRAIN = 'Ein Zug mit der Eigenlänge L0 = 100 m fährt mit v = 0,6c (γ = 1,25) an einem Bahnsteig vorbei.';
  const PANELS = [
    { s: 'title', cap: 'Zweistein sitzt in der Mitte seines Zuges, Einstein steht am Bahnsteig. Heute geht es um ein einziges Wort: **gleichzeitig**.',
      say: { ...ZW, html: 'Gleichzeitig ist gleichzeitig. Was soll daran bitte relativ sein?' } },
    { s: 'seen', cap: 'Erst eine Warnung aus der Mitschrift (IMG_45843): „Alles, was man sieht, ist in der Vergangenheit passiert.“ Die Sonne siehst du so, wie sie vor etwa 8 Minuten war. **Sehen ≠ Stattfinden.**',
      q: { m: 'comic', label: 'Rechnen', q: 'Du stehst still. Blitz A schlägt $30\\,\\text{m}$ von dir entfernt ein, Blitz B $120\\,\\text{m}$ entfernt. Deine Uhr zeigt $100\\,\\text{ns}$, als du A siehst, und $400\\,\\text{ns}$, als du B siehst. Licht braucht für $30\\,\\text{m}$ genau $100\\,\\text{ns}$. Schlugen die beiden Blitze (für dich) gleichzeitig ein?',
        opts: [
          { t: 'Ja: Zieht man die Laufzeiten ($100\\,\\text{ns}$ und $400\\,\\text{ns}$) ab, schlugen beide bei $t = 0$ ein.', ok: true, why: 'Genau. Erst die Laufzeit abziehen, dann urteilen: $100 − 100 = 0$ und $400 − 400 = 0$.' },
          { t: 'Nein: Du hast A um $300\\,\\text{ns}$ früher gesehen, also schlug Blitz A auch um diese $300\\,\\text{ns}$ früher ein.', why: 'Das ist nur das **Sehen**. Das Licht von B war länger unterwegs, weil B weiter weg ist. Zieh zuerst die Laufzeiten ab.' },
          { t: 'Nein: B schlug früher ein, weil sein Licht den viermal so langen Weg zu dir hatte.', why: 'Ein längerer Weg allein sagt nichts über den Zeitpunkt. Rechne: Uhrzeit beim Sehen minus Laufzeit – dann schlugen beide bei $t = 0$ ein.' }
        ],
        hint: 'Einschlagzeit = Uhrzeit beim Sehen minus Laufzeit des Lichts.' } },
    { s: 'einsteinSync', cap: 'Was heißt also **gleichzeitig**? Zwei Ereignisse an verschiedenen Orten sind in einem **Inertialsystem (IS)** gleichzeitig, wenn **synchronisierte Uhren dieses IS** an beiden Orten dieselbe Zeit zeigen. **Synchronisieren nach Einstein:** Ein Lichtblitz startet genau in der **Mitte** zwischen zwei Uhren; beim Eintreffen werden beide auf denselben Wert gestellt.',
      say: { ...EIN, html: 'Mehr brauche ich nicht – nur Licht und die Mitte.' },
      q: { m: 'comic', label: 'Warum?', q: 'Warum muss der Lichtblitz zum Synchronisieren genau aus der **Mitte** zwischen den beiden Uhren kommen?',
        task: 'Zwei ruhende Uhren an verschiedenen Orten sollen synchronisiert werden (Einstein-Synchronisation): Ein Lichtblitz startet genau in der Mitte zwischen den beiden Uhren; wenn das Licht eintrifft, wird jede Uhr auf denselben Wert gestellt. Warum muss der Lichtblitz genau aus der Mitte kommen?',
        opts: [
          { t: 'Dann sind beide Wege gleich lang, und Licht hat in beide Richtungen $c$: Es kommt gleichzeitig an.', ok: true, why: 'Genau. Gleicher Weg, gleiche Geschwindigkeit $c$ (Postulat 2) ⇒ gleiche Laufzeit. Darum dürfen beide Uhren beim Eintreffen denselben Wert bekommen.' },
          { t: 'Weil der Blitz in der Mitte am hellsten ist und beide Uhren ihn dann sicher und deutlich erkennen.', why: 'Die Helligkeit spielt keine Rolle. Entscheidend sind gleich lange Wege bei gleicher Geschwindigkeit $c$.' },
          { t: 'Das ist egal: Licht ist so schnell, dass seine Laufzeit beim Stellen von Uhren keine Rolle spielt.', why: 'Licht ist schnell, aber nicht unendlich schnell: $c = 3·10^8\\,\\text{m/s}$, also $30\\,\\text{cm}$ pro Nanosekunde. Auf $100\\,\\text{m}$ sind das schon über $300\\,\\text{ns}$.' }
        ],
        hint: 'Postulat 2: $c$ ist in jede Richtung gleich.' } },
    { s: 'lampTrain', cap: 'Im Zug ($L_0 = 100\\,\\text{m}$) hängt eine **Lampe genau in der Mitte**. Sie blitzt einmal. Zuerst schauen wir aus dem **Zugsystem**: Der Zug ruht, der Bahnsteig fährt nach hinten.',
      q: { label: 'Vorhersage', q: 'Wann trifft das Licht **im Zugsystem** die hintere und wann die vordere Zugwand?',
        task: 'Ein Zug (Eigenlänge 100 m) fährt an einem Bahnsteig vorbei. Genau in der Zugmitte blitzt eine Lampe einmal. Betrachtet im Zugsystem (dort ruht der Zug): Wann trifft das Licht die hintere und wann die vordere Zugwand?',
        opts: [
          { t: 'Gleichzeitig: Beide Wege sind $50\\,\\text{m}$ lang, und Licht hat in beide Richtungen $c$.', ok: true, why: 'Im Zugsystem ruht der Zug. Das Licht läuft nach vorne und nach hinten je $50\\,\\text{m}$ mit $c$ ⇒ es trifft beide Enden gleichzeitig (nach $166{,}7\\,\\text{ns}$).' },
          { t: 'Vorne später, weil der Zug fährt und die vordere Wand dem Licht davonläuft.', why: 'Im **Zugsystem** fährt der Zug nicht – er ruht. Dort läuft keine Wand irgendwohin.' },
          { t: 'Hinten später, weil das Licht nach hinten gegen den Fahrtwind des Zuges anlaufen muss.', why: 'Für Licht gibt es keinen „Fahrtwind“, denn es gibt keinen Äther (Welt 1). In jedem IS läuft Licht in jede Richtung mit $c$.' }
        ],
        hint: 'Im Zugsystem ruht der Zug. Gleiche Wege, gleiche Geschwindigkeit.' } },
    { s: 'lampPlatform', cap: 'Jetzt dasselbe vom **Bahnsteig** aus: Der Zug fährt mit $v = 0{,}6\\,c$ nach rechts. Auch hier hat das Licht nach vorne und nach hinten die Geschwindigkeit $c$ (Postulat 2).',
      q: { label: 'Vorhersage', q: 'Welche Zugwand trifft das Licht **im Bahnsteigsystem** zuerst?',
        task: TRAIN + ' Genau in der Zugmitte blitzt eine Lampe einmal. Im Bahnsteigsystem hat das Licht nach vorne und nach hinten die Geschwindigkeit c. Welche Zugwand trifft das Licht im Bahnsteigsystem zuerst, die hintere oder die vordere?',
        opts: [
          { t: 'Die hintere: Sie fährt dem Licht entgegen, die vordere fährt ihm davon.', ok: true, why: 'Genau. Das Licht ist in beide Richtungen gleich schnell, aber die hintere Wand kommt ihm entgegen, die vordere läuft davon. Hinten trifft es **früher**.' },
          { t: 'Beide gleichzeitig, weil das Licht nach vorne die Zuggeschwindigkeit dazubekommt.', why: 'Das wäre $c + v$. Postulat 2 verbietet das: Auch am Bahnsteig läuft das Licht nach vorne nur mit $c$.' },
          { t: 'Die vordere, weil das Licht in Fahrtrichtung schneller unterwegs ist als nach hinten.', why: 'Licht ist in jede Richtung gleich schnell ($c$). Der Unterschied kommt von der Bewegung der Wände.' }
        ],
        hint: 'Licht hat am Bahnsteig in beide Richtungen $c$. Welche Wand kommt ihm entgegen?' } },
    { s: 'numbers', cap: 'Mit Zahlen: $L_0 = 100\\,\\text{m}$, $v = 0{,}6\\,c$, $γ = 1{,}25$. Im Bahnsteigsystem ist der Zug $L = L_0/γ = 80\\,\\text{m}$ lang, die Lampe also je $40\\,\\text{m}$ von den Wänden entfernt. Nach hinten: $40\\,\\text{m}/(1{,}6\\,c) ≈ 83{,}3\\,\\text{ns}$. Nach vorne: $40\\,\\text{m}/(0{,}4\\,c) ≈ 333{,}3\\,\\text{ns}$.',
      q: { label: 'Rechnen', grid: true, q: 'Um wie viel später trifft das Licht im Bahnsteigsystem die vordere Wand als die hintere?',
        task: TRAIN + ' In der Zugmitte blitzt eine Lampe. Im Bahnsteigsystem ist der Zug 80 m lang; das Licht trifft die hintere Wand nach 40 m/(1,6c) ≈ 83,3 ns und die vordere Wand nach 40 m/(0,4c) ≈ 333,3 ns (1,6c und 0,4c sind die Annäherungsraten von Licht und Wand). Um wie viel später trifft es die vordere Wand als die hintere?',
        opts: [
          { t: '$250\\,\\text{ns}$', ok: true, why: '$333{,}3 − 83{,}3 = 250\\,\\text{ns}$. Allgemein (Bonus-Formel): $Δt = γ·\\frac{v·L_0}{c^2} = 1{,}25·\\frac{0{,}6·100\\,\\text{m}}{3·10^8\\,\\text{m/s}} = 250\\,\\text{ns}$.' },
          { t: '$0\\,\\text{ns}$', why: 'Das gilt im **Zugsystem**. Am Bahnsteig kommt das Licht hinten deutlich früher an.' },
          { t: '$200\\,\\text{ns}$', why: '$200\\,\\text{ns}$ ist ein anderer Wert: der Vorsprung der hinteren Zuguhr (dazu später mehr). Hier zählt nur der Unterschied der Zeitstempel: $333{,}3 − 83{,}3$.' },
          { t: '$416{,}7\\,\\text{ns}$', why: 'Das ist die Summe $333{,}3 + 83{,}3$. Gefragt ist der Unterschied.' }
        ],
        hint: 'Zeitstempel vorne minus Zeitstempel hinten.' } },
    { s: 'notRuntime', cap: 'Ist das nur ein **Signallaufzeit-Effekt**? Am Bahnsteig stehen synchronisierte Bahnsteig-Uhren **direkt an den beiden Stellen**, an denen das Licht die Wände trifft. Sie notieren $83{,}3\\,\\text{ns}$ und $333{,}3\\,\\text{ns}$.',
      q: { label: 'Urteil', q: 'Muss man von diesen beiden Zeitstempeln noch eine Signallaufzeit abziehen, bevor man urteilt?',
        task: TRAIN + ' In der Zugmitte blitzt eine Lampe. Synchronisierte Bahnsteig-Uhren stehen direkt an den Stellen, an denen das Licht die hintere und die vordere Zugwand trifft; sie zeigen beim Treffer 83,3 ns und 333,3 ns. Muss man von diesen Zeitstempeln noch eine Signallaufzeit abziehen, bevor man urteilt, ob die beiden Treffer gleichzeitig waren?',
        opts: [
          { t: 'Nein: Jede Uhr steht direkt am Treffpunkt, es gibt keine Laufzeit. Der Unterschied bleibt.', ok: true, why: 'Genau. Die Relativität der Gleichzeitigkeit ist das, was **nach** dem Herausrechnen jeder Laufzeit übrig bleibt. Hier gibt es gar nichts herauszurechnen.' },
          { t: 'Ja: Zieht man die Laufzeit bis zu einem Beobachter ab, sind beide Treffer wieder gleichzeitig.', why: 'Es gibt keinen Weg bis zu einem Beobachter: Die Uhren stehen direkt an den Treffpunkten. Ihre Zeitstempel sind schon die Zeiten der Ereignisse.' },
          { t: 'Ja: Das Licht muss erst zurück zur Lampe laufen, und das dauert noch einmal $250\\,\\text{ns}$.', why: 'Nichts muss zurücklaufen. Die Bahnsteig-Uhr direkt am Treffpunkt notiert den Treffer ohne Verzögerung.' }
        ],
        hint: 'Wo stehen die Uhren, die die Zeitstempel notieren?' } },
    { s: 'nobodyWrong', cap: 'Zug: „Das Licht trifft beide Wände gleichzeitig.“ Bahnsteig: „Hinten $250\\,\\text{ns}$ früher.“ Beide haben ihre Uhren nach Einstein mit Licht aus der Mitte synchronisiert, jeder in seinem eigenen IS.',
      say: { ...ZW, html: 'Einer von uns beiden muss sich doch verrechnet haben!' },
      q: { label: 'Urteil', q: 'Wer hat seine Uhren falsch synchronisiert?',
        task: TRAIN + ' In der Zugmitte blitzt eine Lampe. Im Zugsystem trifft das Licht beide Zugwände gleichzeitig, im Bahnsteigsystem trifft es die hintere Wand 250 ns früher als die vordere. Zug und Bahnsteig haben ihre Uhren jeweils mit Licht aus der Mitte synchronisiert (Einstein-Synchronisation, jeder in seinem eigenen Inertialsystem). Wer hat seine Uhren falsch synchronisiert?',
        opts: [
          { t: 'Keiner: Jedes IS verwendet sein eigenes Licht mit $c$ – beide Synchronisationen sind korrekt.', ok: true, why: 'Genau. Es gibt kein „richtiges“ IS. Gleichzeitigkeit an verschiedenen Orten ist **relativ**: Ohne Angabe des IS ist „gleichzeitig“ unvollständig.' },
          { t: 'Der Zug, denn er bewegt sich, und bewegte Uhren kann man gar nicht korrekt synchronisieren.', why: '„Bewegt“ ist relativ: Für den Zug bewegt sich der Bahnsteig. Postulat 1: Kein IS ist ausgezeichnet.' },
          { t: 'Der Bahnsteig, denn die Lampe hängt im Zug und nicht in der Mitte des Bahnsteigs.', why: 'Der Bahnsteig synchronisiert mit einem Blitz aus der Mitte seiner eigenen Uhren, nicht mit der Lampe im Zug. Wo die Zuglampe hängt, spielt für die Bahnsteig-Uhren keine Rolle.' }
        ],
        hint: 'Postulat 1 und 2 gelten in jedem IS.' } },
    { s: 'bolts', cap: 'Einsteins eigene Version: **Zwei Blitze** schlagen vorne und hinten am Zug ein und hinterlassen Brandspuren am Zug und am Bahnsteig. Einstein steht am Bahnsteig **genau in der Mitte** zwischen den Einschlagstellen (je $40\\,\\text{m}$) und empfängt beide Lichtsignale im selben Moment.',
      q: { label: 'Folgerung', q: 'Was folgert Einstein über die beiden Einschläge in seinem System (Bahnsteig)?',
        task: TRAIN + ' Zwei Blitze schlagen an den beiden Zugenden ein. Einstein steht am Bahnsteig genau in der Mitte zwischen den beiden Einschlagstellen (je 40 m entfernt) und empfängt das Licht beider Blitze im selben Moment. Was folgert Einstein über die beiden Einschläge in seinem System, dem Bahnsteigsystem?',
        opts: [
          { t: 'Gleiche Wege, gleiches $c$, gleichzeitig angekommen ⇒ die Einschläge waren gleichzeitig.', ok: true, why: 'Genau. Er rechnet die Laufzeit heraus: beide $40\\,\\text{m}$, beide mit $c$ ⇒ gleiche Aussendezeit. **Für den Bahnsteig waren die Einschläge gleichzeitig.**' },
          { t: 'Der vordere Einschlag war früher, weil der Zug nach vorne fährt und dem Licht entgegenkommt.', why: 'So wird gleich Zweistein im Zug urteilen. Einstein steht in der Mitte zwischen den Einschlagstellen und empfängt beide gleichzeitig.' },
          { t: 'Er kann gar nichts folgern, weil das Licht bis zu ihm eine Laufzeit braucht.', why: 'Doch: Die Laufzeit ist bekannt ($40\\,\\text{m}/c$ für beide). Man muss sie nur herausrechnen.' }
        ],
        hint: 'Einstein steht genau in der Mitte zwischen den Einschlagstellen.' } },
    { s: 'zweistein', cap: 'Zweistein sitzt in der **Zugmitte**. Im Moment der Einschläge ist er genau auf der Höhe von Einstein. Während das Licht unterwegs ist, fährt der Zug mit $0{,}6\\,c$ weiter.',
      say: { ...ZW, html: 'Ich passe genau auf, welches Licht zuerst bei mir ankommt!' },
      q: { label: 'Vorhersage', q: 'Welches Lichtsignal erreicht Zweistein zuerst?',
        task: TRAIN + ' Im Bahnsteigsystem schlagen gleichzeitig zwei Blitze an den beiden Zugenden ein. Zweistein sitzt in der Zugmitte und ist im Moment der Einschläge genau auf der Höhe von Einstein, der am Bahnsteig in der Mitte zwischen den Einschlagstellen steht. Während das Licht unterwegs ist, fährt der Zug weiter. Welches Lichtsignal erreicht Zweistein zuerst?',
        opts: [
          { t: 'Das Licht vom vorderen Einschlag, weil Zweistein ihm entgegenfährt.', ok: true, why: 'Genau. Im Bahnsteigsystem: Empfang vorne bei $83{,}3\\,\\text{ns}$, hinten erst bei $333{,}3\\,\\text{ns}$. Dass er das vordere Licht zuerst bekommt, passiert an **einem** Ort (bei Zweistein) – darüber sind sich alle IS einig.' },
          { t: 'Beide gleichzeitig, weil er genau in der Mitte des Zuges sitzt.', why: 'In der Mitte des **Zuges**, ja. Aber während das Licht unterwegs ist, fährt er weiter – dem vorderen Licht entgegen, vom hinteren weg.' },
          { t: 'Das Licht vom hinteren Einschlag, weil der fahrende Zug es mitschiebt.', why: 'Licht wird nicht geschoben, es hat immer $c$. Zweistein fährt vom hinteren Licht weg.' }
        ],
        hint: 'Er fährt einem der beiden Lichtsignale entgegen.' } },
    { s: 'zweisteinLogic', cap: 'Jetzt denkt Zweistein **in seinem System**: Er ruht in der Zugmitte, die Brandspuren am Zug sind je $L_0/2 = 50\\,\\text{m}$ entfernt, und Licht hat in beide Richtungen $c$. Bei ihm kam das vordere Licht zuerst an.',
      q: { label: 'Folgerung', q: 'Was folgert Zweistein über die beiden Einschläge in seinem System (Zug)?',
        task: 'Ein Zug (Eigenlänge 100 m) fährt mit 0,6c an einem Bahnsteig vorbei; an beiden Zugenden schlagen Blitze ein und hinterlassen Brandspuren am Zug. Zweistein sitzt in der Zugmitte. In seinem System (Zugsystem) ruht er, die beiden Brandspuren am Zug sind je 50 m von ihm entfernt, und Licht hat in beide Richtungen c. Das Licht vom vorderen Einschlag kam bei ihm zuerst an. Was folgert Zweistein über die beiden Einschläge in seinem System?',
        opts: [
          { t: 'Der vordere Blitz schlug früher ein als der hintere.', ok: true, why: 'Gleiche Wege, gleiche Geschwindigkeit, früher angekommen ⇒ früher ausgesendet. Für den Zug war vorne **früher** (um $200\\,\\text{ns}$), für den Bahnsteig waren beide gleichzeitig. Beide haben recht.' },
          { t: 'Gleichzeitig – er ist dem vorderen Licht ja nur entgegengefahren.', why: 'So argumentiert der **Bahnsteig**. In seinem eigenen System ruht Zweistein und fährt nirgendwohin. Mit $c$ in beide Richtungen und gleichen Wegen bleibt nur: vorne war früher.' },
          { t: 'Das Licht von vorne war schneller unterwegs als das von hinten.', why: 'Postulat 2: In Zweisteins System ist Licht in beide Richtungen gleich schnell.' }
        ],
        hint: 'In seinem System ruht er. Gleiche Wege, gleiches $c$.' } },
    { s: 'clocksAhead', cap: 'Die Zuguhren wurden **im Zug** nach Einstein synchronisiert. Helfer am Bahnsteig lesen im selben Bahnsteig-Moment (alle Bahnsteig-Uhren zeigen $0$) jeweils die Zuguhr vor sich ab: hinten $+100\\,\\text{ns}$, Mitte $0$, vorne $−100\\,\\text{ns}$ ($L_0 = 100\\,\\text{m}$, $v = 0{,}6\\,c$). In der Mitschrift steht dazu: „**Hintere Uhren gehen vor, vordere gehen nach.**“',
      q: { label: 'Urteil', q: 'Sind die Zuguhren damit falsch gestellt?',
        task: TRAIN + ' Drei Uhren im Zug (hinten, Mitte, vorne, je 50 m auseinander) wurden im Zugsystem mit Licht aus der Mitte synchronisiert. Helfer am Bahnsteig lesen im selben Moment des Bahnsteigsystems (alle Bahnsteig-Uhren zeigen 0) jeweils die Zuguhr vor sich ab: hinten +100 ns, Mitte 0 ns, vorne −100 ns. Sind die Zuguhren damit falsch gestellt?',
        opts: [
          { t: 'Nein: Im Zug zeigen sie gleichzeitig dasselbe – der Bahnsteig liest sie nur zu verschiedenen Zugzeiten ab.', ok: true, why: 'Genau. Für den Zug gehen umgekehrt die **Bahnsteig**-Uhren auseinander. Keiner ist falsch – sie verstehen „gleichzeitig“ verschieden.' },
          { t: 'Ja: Die hintere Uhr wurde um $200\\,\\text{ns}$ zu weit vorgestellt und müsste deshalb nachträglich korrigiert werden.', why: 'Im Zugsystem zeigen alle Zuguhren gleichzeitig dasselbe. Die Ablesung im selben **Bahnsteig**-Moment erwischt sie zu verschiedenen **Zug**zeiten.' },
          { t: 'Ja: Die vordere Uhr geht vor und müsste um $200\\,\\text{ns}$ zurückgestellt werden.', why: 'Doppelt falsch: Im Bahnsteigsystem geht die **hintere** vor. Und falsch gestellt ist keine.' }
        ],
        hint: 'Welches IS hat die Zuguhren synchronisiert – und mit welchem Licht?' } },
    { s: 'merksatz', cap: 'Die Mitschrift (IMG_45846) sagt: „Wenn 2 Ereignisse in einem IS gleichzeitig sind, dann sind sie in keinem anderen IS gleichzeitig.“ Stimmt das immer?',
      q: { label: 'Urteil', q: 'Für welche Ereignisse und welche anderen IS stimmt dieser Merksatz?',
        task: 'Merksatz aus einer Physik-Mitschrift: „Wenn 2 Ereignisse in einem Inertialsystem (IS) gleichzeitig sind, dann sind sie in keinem anderen IS gleichzeitig.“ Für welche Ereignisse und für welche anderen IS stimmt dieser Merksatz?',
        opts: [
          { t: 'Für Ereignisse an verschiedenen Orten, wenn die Bewegung des anderen IS einen Anteil entlang ihrer Verbindungslinie hat.', ok: true, why: 'Genau. Ausnahmen: **Selber Ort** (dann ist es dasselbe Ereignis, gleichzeitig in jedem IS) und Bewegung **genau quer** zur Verbindungslinie (bleibt gleichzeitig). Schon ein Anteil der Bewegung entlang der Linie reicht, damit es kippt – auch bei schräger Bewegung.' },
          { t: 'Für alle Ereignisse und für jedes andere IS – der Merksatz gilt ganz ohne Ausnahme, auch für Ereignisse am selben Ort.', why: 'Zwei Züge stoßen zusammen: Zwei Ereignisse am selben Ort zur selben Zeit sind ein Ereignis – gleichzeitig in jedem IS. Und bei Bewegung quer zur Verbindungslinie bleibt es auch gleichzeitig.' },
          { t: 'Für gar keine Ereignisse, denn was in einem IS gleichzeitig ist, ist in Wahrheit in allen IS gleichzeitig.', why: 'Die Lampe im Zug zeigt das Gegenteil: im Zug gleichzeitig, am Bahnsteig nicht.' }
        ],
        hint: 'Denk an den Fall „selber Ort“ und an Bewegung quer zur Verbindungslinie.' } },
    { s: 'causality', cap: 'Wenn Gleichzeitigkeit relativ ist – kann dann auch die **Reihenfolge** zweier Ereignisse kippen? Zweistein denkt an einen Schuss (A) und den Treffer der Kugel (B) ein Stück weiter vorne.',
      say: { ...ZW, html: 'Wenn ich schnell genug fahre, trifft die Kugel dann, bevor geschossen wird?' },
      q: { label: 'Urteil', q: 'Gibt es ein IS, in dem der Treffer (B) vor dem Schuss (A) passiert?',
        task: 'Ein Schuss (Ereignis A) und der Treffer der Kugel (Ereignis B) ein Stück weiter vorne: Die Kugel fliegt langsamer als Licht. Gibt es ein Inertialsystem (IS), in dem der Treffer vor dem Schuss passiert?',
        opts: [
          { t: 'Nein: Die Kugel ist langsamer als Licht, also $Δx < c·Δt$ – die Reihenfolge ist fix.', ok: true, why: 'Genau. Ursache und Wirkung sind durch ein Signal mit höchstens $c$ verbunden: $Δx ≤ c·Δt$. Kippen kann die Reihenfolge nur, wenn $Δx > c·Δt$. **Ursache kommt immer vor Wirkung.**' },
          { t: 'Ja, in einem IS, das sich schnell genug in Flugrichtung der Kugel hinter ihr her bewegt.', why: 'Dafür bräuchte es $Δx > c·Δt$. Bei Ursache und Wirkung ist aber $Δx ≤ c·Δt$, und ein IS mit $v ≥ c$ gibt es nicht.' },
          { t: 'Ja, aber nur dann, wenn die Kugel schneller als der Schall fliegt.', why: 'Der Schall spielt keine Rolle. Entscheidend ist, ob ein Signal mit höchstens $c$ von A nach B kommt – bei der Kugel ja.' }
        ],
        hint: 'Kann ein Signal (höchstens $c$) von A nach B kommen?' } }
  ];
  (globalThis.W3Q = globalThis.W3Q || {}).comic = PANELS;

  /* Hintergrundkritzel (je Bild anders): Blitze, Uhren, Gleis. Liegen hinter dem Inhalt. */
  const DOODLE = [
    (x, y, s) => `<polyline points="${x},${y} ${x + 6 * s},${y + 10 * s} ${x + 1 * s},${y + 10 * s} ${x + 8 * s},${y + 22 * s}" class="st-ink2"/>`,
    (x, y, s) => `<circle cx="${x}" cy="${y}" r="${9 * s}" class="st-ink2"/><polyline points="${x},${y - 6 * s} ${x},${y} ${x + 5 * s},${y + 2 * s}" class="st-ink2"/>`,
    (x, y, s) => `<line x1="${x}" y1="${y}" x2="${x + 30 * s}" y2="${y}" class="st-ink2"/>${[0, 1, 2, 3, 4].map(i => `<line x1="${x + i * 7 * s}" y1="${y + 2}" x2="${x + i * 7 * s + 3 * s}" y2="${y + 6 * s}" class="st-ink2"/>`).join('')}`,
    (x, y, s) => `<path d="M${x} ${y} l${5 * s} ${-5 * s} l${5 * s} ${5 * s} l${5 * s} ${-5 * s}" class="st-ink2"/>`
  ];
  function doodles(i) {
    let out = '';
    for (let n = 0; n < 9; n++) {
      const a = (i * 7 + n * 13) % 100, b = (i * 11 + n * 29) % 100;
      out += `<svg x="${a}%" y="${b}%" width="48" height="40" overflow="visible">${DOODLE[(i + n) % DOODLE.length](6, 6, 1.1)}</svg>`;
    }
    return `<svg width="100%" height="100%" aria-hidden="true">${out}</svg>`;
  }

  registerMode('w3', 'comic', (root, ctx) => {
    let idx = 0, mistakes = 0, ended = false; // nach dem Abschluss nichts mehr speichern: beim nächsten Mal geht es vorne los
    const solved = new Set();
    const saved = Store.data.parts['w3/comic'] || {};
    // Zwischenstand (auch bei einer Wiederholung). Nach dem Abschluss ist er leer.
    if (Number.isInteger(saved.page) && saved.page > 0 && saved.page < PANELS.length) idx = saved.page;
    if (Number.isFinite(saved.mistakes)) mistakes = saved.mistakes;
    if (Array.isArray(saved.solved)) saved.solved.forEach(i => solved.add(i));

    const stage = h('div', { class: 'comic' });
    const nav = h('div', { class: 'comic-nav' });
    const prev = h('button', { class: 'btn', 'aria-label': 'Vorheriges Bild' }, '←');
    const next = h('button', { class: 'btn primary' }, 'Weiter →');
    const count = h('div', { class: 'comic-count pixel' });
    nav.append(prev, count, next);
    root.append(h('div', { class: 'w3-rail', 'aria-hidden': 'true' }), stage, nav, h('p', { class: 'kbd-hint center' }, 'Tippen oder Pfeiltasten.'));

    function persist() {
      if (ended) return;
      Store.data.parts['w3/comic'] = { page: idx, solved: [...solved], mistakes };
      Store.save();
    }
    function sayEl(say) {
      if (!say) return null;
      const box = profSays(say.html, { scale: 2, who: say.who, sprite: say.sprite, over: say.over });
      box.classList.add('kk-pop'); box.style.setProperty('--d', '420ms'); // Blase poppt nach dem Zeichnen des Rahmens, dann tippt sie
      return box;
    }
    /* Rahmen zeichnet sich Strich für Strich (Umriss, dann leichte Füllung); der eigene Rand des Panels ist solange unsichtbar */
    function drawFrame(panel) {
      // Größe über CSS (w3.css): wächst die Karte (gelöste Frage), wächst der Rahmen mit
      panel.insertAdjacentHTML('afterbegin', '<svg class="w3-frame" width="100%" height="100%" aria-hidden="true"><rect class="kk-fill" x="4" y="4" style="--d:60ms"/><rect class="kk-draw" pathLength="1" x="2" y="2"/></svg>');
    }
    /* Parallaxe: Hintergrundkritzel wandern beim Scrollen langsamer als der Vordergrund (nur Deko, Stufe aus: starr) */
    const doodleLayers = () => $$('.w3-doodles', stage);
    function parallax() {
      if (typeof Fx !== 'undefined' && !Fx.full()) return;
      for (const el of doodleLayers()) {
        const r = el.parentNode.getBoundingClientRect();
        el.style.transform = `translate3d(0, ${Math.round(-r.top * .3)}px, 0)`;
      }
    }
    window.addEventListener('scroll', parallax, { passive: true });
    function show(dir = 0) {
      const P = PANELS[idx];
      // Ohne Frage-Karte bekommt Claude nur den Bildtext (keine Bildnummer: Claude kennt das Spiel nicht)
      ctx.setHelp({ task: plain(P.cap), answer: '', feedback: '', values: {} });
      stage.innerHTML = '';
      const panel = h('article', { class: 'panel w3-panel' + (dir ? (dir > 0 ? ' in-r' : ' in-l') : '') },
        h('div', { class: 'w3-doodles', 'aria-hidden': 'true', html: doodles(idx) }),
        h('div', { class: 'cap', html: rich(P.cap) }),
        h('div', { class: 'scene', html: SCENES[P.s]() }),
        sayEl(P.say));
      if (P.q) {
        // Gelöste Fragen bleiben als gelöste Karte stehen (auch nach dem Neuladen), mit eigenem Kontext
        const card = mcq({
          q: P.q.q, label: P.q.label || 'Vorhersage', opts: P.q.opts, hint: P.q.hint, compact: true,
          task: P.q.task || P.q.q, done: solved.has(idx), grid: !!P.q.grid,
          onDone: () => { solved.add(idx); persist(); updateNav(); }
        });
        askCtx(card, { lab: false });
        if (!solved.has(idx)) W3Draw.liveMiss(card, d => { mistakes += d; persist(); });
        panel.append(h('div', { class: 'cq' }, card));
      }
      stage.append(panel);
      drawFrame(panel);
      Sound.play('pop', { when: .42, vol: .5 });
      updateNav();
      persist();
    }
    function updateNav() {
      const P = PANELS[idx];
      count.textContent = `${idx + 1} / ${PANELS.length}`;
      prev.disabled = idx === 0;
      const blocked = P.q && !solved.has(idx);
      next.disabled = blocked;
      next.textContent = blocked ? 'Erst Frage lösen' : (idx === PANELS.length - 1 ? 'Comic abschließen' : 'Weiter →');
    }
    function go(d) {
      if (d > 0) {
        if (next.disabled) return; // auch nach dem Abschluss („Hier bleiben“) weiter blättern bzw. erneut abschließen
        if (idx === PANELS.length - 1) {
          ended = true;
          ctx.finish(starsFrom(mistakes, 1, 3), `Comic geschafft! ${mistakes === 0 ? 'Alle Fragen auf Anhieb richtig.' : `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'} bei den Fragen.`} Im Lampen-Labor kannst du alles selbst auslösen.`);
          Progress.clearPart('w3', 'comic');
          return;
        }
        idx++;
      } else {
        if (idx === 0) return;
        idx--;
      }
      show(d);
      stage.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
    }
    prev.addEventListener('click', () => go(-1));
    next.addEventListener('click', () => go(1));
    const onKey = e => {
      if (Overlay.stack.length) return; // Dialog offen (Frag Claude, Formelheft …): dahinter nicht blättern
      if (e.target.closest && e.target.closest('input, textarea')) return;
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    show(0);
    return () => { document.removeEventListener('keydown', onKey); window.removeEventListener('scroll', parallax); };
  });

  /* Wiederholung (Welt 10): nur Fragen, die man ohne Bild und Bildtext versteht (sie tragen m) */
  if (typeof registerReview === 'function') registerReview('w3', { mcq: PANELS.map(P => P.q).filter(q => q && q.m) });
})();
