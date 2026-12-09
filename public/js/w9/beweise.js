'use strict';
/* =====================================================================
   Welt 9 · Modus 2: Beweis-Sammler „Ist die Erde eine Kugel?“
   Indizien prüfen: Beleg für die Krümmung oder nicht – und warum?
   Dazu zwei Polarstern-Rechnungen mit Zufallszahlen. Eine Frage pro Screen.
   ===================================================================== */
(() => {
  const K = KKKepler;
  const { txt, wrap, sunSvg } = W9Draw;
  const f = x => x.toFixed(1);
  const Q = 'Was folgt aus dieser Beobachtung für die Form der Erde?';

  /* ---------- kleine Szenen ---------- */
  const SC = {
    eclipse: () => wrap(`
      <clipPath id="w9b-m1"><circle cx="80" cy="55" r="34"/></clipPath>
      <circle cx="80" cy="55" r="34" class="w9-fl-moon st-text" stroke-width="1.2"/>
      <circle cx="28" cy="55" r="62" class="w9-fl-shadow2" clip-path="url(#w9b-m1)"/>
      ${txt(40, 104, 'Abend', 'svt tiny')}
      <clipPath id="w9b-m2"><circle cx="230" cy="55" r="34"/></clipPath>
      <circle cx="230" cy="55" r="34" class="w9-fl-moon st-text" stroke-width="1.2"/>
      <circle cx="262" cy="20" r="62" class="w9-fl-shadow2" clip-path="url(#w9b-m2)"/>
      ${txt(190, 104, 'Morgen', 'svt tiny')}
      ${txt(122, 60, 'immer rund', 'svt tiny ink')}
    `, '0 0 320 110', 'Erdschatten auf dem Mond: am Abend und am Morgen kreisrund'),
    ship: () => {
      const C = [160, 560], R = 470, surf = x => C[1] - Math.sqrt(R * R - (x - C[0]) ** 2);
      const sea = []; for (let x = 0; x <= 320; x += 10) sea.push(`${x},${f(surf(x))}`);
      const ship = (x, op) => { const y = surf(x), t = Math.asin((x - C[0]) / R) * 180 / Math.PI; return `<g transform="translate(${x} ${f(y)}) rotate(${f(t)})" opacity="${op}"><polygon points="-9,0 9,0 11,-6 -11,-6" class="fl-sheet st-text" stroke-width="1.2"/><line x1="0" y1="-6" x2="0" y2="-34" class="st-text" stroke-width="1.4"/><polygon points="1,-32 1,-10 12,-12" class="w9-fl-parch st-text" stroke-width="1"/></g>`; };
      return wrap(`
        <polygon points="${sea.join(' ')} 320,110 0,110" class="w9-fl-sea"/>
        <polyline points="${sea.join(' ')}" class="st-ink" fill="none"/>
        ${ship(70, 1)}${ship(170, .85)}${ship(262, .5)}
        <line x1="12" y1="${f(surf(12) - 10)}" x2="320" y2="${f(surf(12) - 10 - 0.115 * 308)}" class="st-red dash thin"/>
        ${txt(6, 16, 'Wölbung übertrieben', 'svt tiny')}
      `, '0 0 320 110', 'Schiff verschwindet von unten her');
    },
    polaris: () => {
      // Erde als Kreis, zwei Beobachter bei 42° und 71° Breite; Polarstern in Richtung der Erdachse (sehr weit weg)
      const C = [98, 118], R = 74;
      const obs = (lat, lab, side) => {
        const a = lat * Math.PI / 180, P = [C[0] + R * Math.cos(a), C[1] - R * Math.sin(a)];
        const tx = -Math.sin(a), ty = -Math.cos(a); // Horizont (Tangente) in Richtung Norden
        const H1 = [P[0] - 38 * tx, P[1] - 38 * ty], H2 = [P[0] + 30 * tx, P[1] + 30 * ty];
        const ang = Math.atan2(-ty, tx) * 180 / Math.PI; // Richtung „nach Norden am Horizont“
        return `<line x1="${f(H1[0])}" y1="${f(H1[1])}" x2="${f(H2[0])}" y2="${f(H2[1])}" class="st-text thin"/>
          <line x1="${f(P[0])}" y1="${f(P[1])}" x2="${f(P[0])}" y2="${f(P[1] - 44)}" class="st-beam"/>
          <path d="${W9Draw.arcPath(P[0], P[1], 16, 90, ang)}" class="st-red" fill="none"/>
          <circle cx="${f(P[0])}" cy="${f(P[1])}" r="3.5" class="fl-ink"/>
          ${side === 'left' ? txt(f(P[0] - 36), f(P[1] - 14), lab, 'svt tiny', 'text-anchor="end"') : txt(f(P[0] + 14), f(P[1] + 4), lab, 'svt tiny')}`;
      };
      return wrap(`
        <path d="${W9Draw.arcPath(C[0], C[1], R, -10, 120)}" class="st-ink" fill="none"/>
        <line x1="${C[0]}" y1="${C[1]}" x2="${C[0]}" y2="${C[1] - R - 10}" class="st-ink2 dash thin"/>
        ${obs(42, 'Rom 42°', 'right')}${obs(71, 'Nordkap 71°', 'left')}
        <polygon points="276,10 279,16 285,17 280,21 282,27 276,24 270,27 272,21 267,17 273,16" class="fl-beam st-text" stroke-width="1"/>
        ${txt(208, 40, 'Polarstern (sehr weit,', 'svt tiny')}${txt(208, 54, 'Licht kommt parallel)', 'svt tiny')}
        ${txt(176, 128, 'roter Winkel = Höhe', 'svt tiny red')}
      `, '0 0 320 140', 'Polarsternhöhe an zwei Orten auf der gekrümmten Erde');
    },
    sticks: () => {
      const C = [160, 280], R = 240;
      const P = a => [C[0] + R * Math.cos(a * Math.PI / 180), C[1] - R * Math.sin(a * Math.PI / 180)];
      const stick = (a, lab, side) => { const p = P(a), q = [p[0] + 22 * Math.cos(a * Math.PI / 180), p[1] - 22 * Math.sin(a * Math.PI / 180)]; return `<line x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(q[0])}" y2="${f(q[1])}" class="st-text" stroke-width="3"/>${side === 'left' ? txt(f(p[0] - 8), f(p[1] - 4), lab, 'svt tiny', 'text-anchor="end"') : txt(f(p[0] + 8), f(p[1] - 4), lab, 'svt tiny')}`; };
      return wrap(`
        <path d="M${f(P(120)[0])} ${f(P(120)[1])} A${R} ${R} 0 0 1 ${f(P(60)[0])} ${f(P(60)[1])}" class="st-ink" fill="none" stroke-width="2.2"/>
        ${[70, 130, 190, 250].map(x => `<line x1="${x}" y1="0" x2="${x}" y2="26" class="st-beam thin"/>`).join('')}
        ${stick(90, 'Syene', 'right')}${stick(98, 'Alexandria', 'left')}
        ${txt(160, 86, 'gleiche Mittagszeit', 'svt tiny', 'text-anchor="middle"')}${txt(4, 16, 'parallele Strahlen', 'svt tiny')}
      `, '0 0 320 100', 'Zwei senkrechte Stäbe auf der gekrümmten Erde zur selben Zeit');
    }
  };

  /* ---------- Indizien ---------- */
  const CLUES = [
    { id: 'eclipse', short: 'Mondfinsternis', yes: true, scene: 'eclipse',
      text: 'Bei jeder Mondfinsternis ist der Rand des Erdschattens auf dem Mond ein Kreisbogen, egal ob die Finsternis am Abend, um Mitternacht oder am Morgen stattfindet.',
      opts: [
        { t: 'Beleg: Nur eine Kugel wirft aus jeder Richtung einen runden Schatten.', ok: true, why: 'Genau. Zu verschiedenen Uhrzeiten beleuchtet die Sonne die Erde aus verschiedenen Richtungen, und immer ist der Schatten rund. Das schafft nur eine Kugel.' },
        { t: 'Beleg: Der Mond ist rund, darum ist jeder Schatten auf ihm rund.', why: 'Der Mond ist rund, aber die Schattenkante hängt vom Körper ab, der den Schatten wirft. Ein eckiger Körper würde eine gerade Kante auf den Mond werfen.' },
        { t: 'Kein Beleg: Auch eine flache Scheibe wirft immer einen runden Schatten.', why: 'Nur, wenn das Licht genau senkrecht auf die Scheibe fällt. Schräg beleuchtet wird ihr Schatten zur Ellipse, von der Seite zum Strich.' }
      ], hint: 'Denk an verschiedene Uhrzeiten: Die Sonne beleuchtet die Erde dann aus verschiedenen Richtungen.' },
    { id: 'ship', short: 'Schiff am Horizont', yes: true, scene: 'ship',
      text: 'Ein Schiff fährt aufs Meer hinaus. Mit dem Fernglas sieht man: Zuerst verschwindet der Rumpf, dann die Segel, zuletzt die Mastspitze. Das passiert in jeder Richtung, in die ein Schiff fährt.',
      opts: [
        { t: 'Beleg: Die gewölbte Wasserfläche verdeckt das Schiff von unten her.', ok: true, why: 'Genau. Zwischen dir und dem Schiff wölbt sich das Meer. Weil es in jeder Richtung so ist, ist die Oberfläche überall gekrümmt.' },
        { t: 'Beleg: Das Schiff sinkt mit wachsender Entfernung tiefer ins Wasser.', why: 'Ein Schiff schwimmt überall gleich tief. Es wird nicht tiefer, sondern vom Wasser dazwischen verdeckt.' },
        { t: 'Kein Beleg: Ferne Dinge werden nur kleiner, bis man sie nicht mehr sieht.', why: 'Kleiner werden würde das ganze Schiff gleichmäßig betreffen, und mit dem Fernglas sähe man es wieder ganz. Es verschwindet aber von unten nach oben.' }
      ], hint: 'Ein Fernglas macht kleine Dinge wieder groß. Holt es den Rumpf zurück?' },
    { id: 'polaris', short: 'Höhe des Polarsterns', yes: true, scene: 'polaris',
      text: 'In Rom steht der Polarstern etwa 42° über dem Horizont, in Wien etwa 48°, am Nordkap etwa 71°. Gemessen wird in derselben Nacht.',
      opts: [
        { t: 'Beleg: Auf der Kugel kippt der Horizont, wenn man nach Norden reist.', ok: true, why: 'Genau. Jeder Ort hat seinen eigenen Horizont, und auf der Kugel kippt er mit der geografischen Breite. Pro Grad Breite (etwa 111 km nach Norden) steigt der Polarstern um 1°. Seine Höhe ist ungefähr die geografische Breite.' },
        { t: 'Beleg: Der Polarstern ist von nördlichen Orten aus viel näher an der Erde.', why: 'Der Polarstern ist für alle Orte auf der Erde praktisch gleich weit weg (über 400 Lichtjahre). Anders ist nur die Neigung des Horizonts.' },
        { t: 'Kein Beleg: Im Norden ist die Luft klarer, darum erscheint er höher.', why: 'Klare Luft macht Sterne heller, aber nicht höher. Die Höhe über dem Horizont hängt von der geografischen Breite ab.' }
      ], hint: 'Stell dir an jedem Ort einen eigenen, flachen Horizont vor. Wie liegen diese Horizonte auf einer Kugel zueinander?' },
    { id: 'south', short: 'Neue Sterne im Süden', yes: true,
      text: 'Wer von Griechenland nach Ägypten reist, sieht tief im Süden Sterne aufgehen, die in Griechenland in keiner Nacht des Jahres über den Horizont kommen.',
      opts: [
        { t: 'Beleg: Weiter südlich zeigt der Horizont auf einen anderen Himmelsteil.', ok: true, why: 'Genau, schon Aristoteles nannte das: Auf einer Kugel blickt man von einem südlicheren Ort aus auf einen anderen Ausschnitt des Himmels.' },
        { t: 'Beleg: In Ägypten sind die Sterne näher an der Erde als in Griechenland.', why: 'Die Sterne sind für alle Orte auf der Erde praktisch gleich weit weg. Anders ist nur die Richtung des Horizonts.' },
        { t: 'Kein Beleg: Diese Sterne gehen in Griechenland nur zu später Stunde auf.', why: 'Es geht nicht um die Uhrzeit: Diese Sterne kommen in Griechenland in keiner Nacht des Jahres über den Horizont.' }
      ], hint: 'Auf einer flachen Erde sähen alle denselben Himmel. Was ändert sich auf einer Kugel beim Reisen?' },
    { id: 'sticks', short: 'Schatten an zwei Orten', yes: true, scene: 'sticks',
      text: 'Am selben Tag, zur selben Mittagszeit, wirft ein senkrechter Stab in Syene keinen Schatten, ein gleicher Stab in Alexandria (weiter nördlich) aber schon. Die Sonne ist so weit weg, dass ihre Strahlen an beiden Orten parallel ankommen.',
      opts: [
        { t: 'Beleg: Bei parallelen Strahlen zeigen die Stäbe in verschiedene Richtungen.', ok: true, why: 'Genau. Die Sonne ist so weit weg, dass ihre Strahlen an beiden Orten parallel einfallen. Wenn die Schatten trotzdem verschieden sind, zeigen die beiden senkrechten Stäbe in verschiedene Richtungen: Die Oberfläche ist gekrümmt. Eratosthenes hat damit sogar den Erdumfang bestimmt.' },
        { t: 'Beleg: Die Sonne ist von Syene aus deutlich näher als von Alexandria aus.', why: 'Die Entfernung zur Sonne ist an beiden Orten praktisch gleich (rund 150 Millionen km). Der Unterschied liegt in der Neigung des Bodens.' },
        { t: 'Kein Beleg: Mittagsschatten sind an verschiedenen Orten sowieso verschieden lang.', why: 'Zur selben Zeit am selben Tag hängt der Unterschied nur von der Lage der Orte ab. Auf einer flachen Erde wären die Schatten bei parallelen Strahlen überall gleich lang.' }
      ], hint: 'Wie lang wären die beiden Schatten auf einer flachen Erde bei parallelen Sonnenstrahlen?' },
    { id: 'sunrise', short: 'Sonnenauf- und -untergang', yes: false,
      text: 'Die Sonne geht jeden Morgen im Osten auf und am Abend im Westen unter.',
      opts: [
        { t: 'Kein Beleg: Das zeigt eine Drehung, aber nichts über die Form selbst.', ok: true, why: 'Genau. Auf- und Untergang zeigen eine Drehung, aber über die Krümmung der Oberfläche sagen sie allein nichts.' },
        { t: 'Beleg: Die Sonne läuft um die Kugel herum und taucht dabei auf und ab.', why: 'Das setzt die Kugel schon voraus. Die Beobachtung allein zeigt nur eine Drehung, egal welche Form die Erde hat.' },
        { t: 'Beleg: Nur auf einer Kugel gibt es die Richtungen Osten und Westen.', why: 'Himmelsrichtungen gibt es auf jeder Oberfläche, auch auf einer flachen Landkarte.' }
      ], hint: 'Würde das Gleiche nicht auch bei anderer Erdform passieren, solange sich etwas dreht?' },
    { id: 'phases', short: 'Mondphasen', yes: false,
      text: 'Der Mond zeigt im Lauf eines Monats Phasen: Sichel, Halbmond, Vollmond.',
      opts: [
        { t: 'Kein Beleg: Die Phasen zeigen nur, dass der Mond eine Kugel ist.', ok: true, why: 'Genau. Die Phasen zeigen, dass der Mond eine von der Sonne beleuchtete Kugel ist. Über die Form der Erde sagen sie nichts.' },
        { t: 'Beleg: Die Phasen sind der runde Schatten, den die Erde auf den Mond wirft.', why: 'Eine häufige Verwechslung. Den Erdschatten sieht man nur bei einer Mondfinsternis. Die Phasen entstehen, weil wir die beleuchtete Mondhälfte von der Seite sehen.' },
        { t: 'Beleg: Was für den Mond gilt, gilt auch für die Erde.', why: 'Aus der Form eines Körpers folgt nicht die Form eines anderen. Das ist kein Beweis.' }
      ], hint: 'Wessen Form zeigen die Phasen: die des Mondes oder die der Erde?' },
    { id: 'seasons', short: 'Sommer- und Winterschatten', yes: false,
      text: 'In Wien ist der Mittagsschatten eines senkrechten Stabs im Sommer kurz und im Winter lang.',
      opts: [
        { t: 'Kein Beleg: Gleicher Ort, andere Jahreszeit, anderer Sonnenstand.', ok: true, why: 'Genau. Hier misst du am selben Ort zu verschiedenen Zeiten. Der Unterschied kommt vom Sonnenstand im Lauf des Jahres, weil die Erdachse geneigt ist. Bei Eratosthenes war es umgekehrt: gleiche Zeit, verschiedene Orte.' },
        { t: 'Beleg: Im Winter liegt Wien weiter vom Äquator weg als im Sommer.', why: 'Wien bleibt das ganze Jahr bei etwa 48° nördlicher Breite. Es ändert sich nur der Sonnenstand.' },
        { t: 'Beleg: Im Winter ist die Erde weiter von der Sonne weg als im Sommer.', why: 'Im Gegenteil: Anfang Jänner ist die Erde der Sonne am nächsten. Die Jahreszeiten kommen von der geneigten Erdachse, und mit der Form der Erde hat das nichts zu tun.' }
      ], hint: 'Vergleiche mit Eratosthenes: Dort war es dieselbe Zeit an zwei Orten. Und hier?' },
    { id: 'flat', short: 'Flaches Meer', yes: false,
      text: 'Vom Strand aus sieht das Meer bis zum Horizont völlig flach aus. Ein Freund meint: Also ist die Erde flach.',
      opts: [
        { t: 'Kein Gegenbeleg: Auf 5 km senkt sich die Oberfläche nur etwa 2 m ab.', ok: true, why: 'Genau. Die Erde ist riesig (Radius 6371 km). Auf 5 km Entfernung senkt sich die Oberfläche nur um etwa 2 m ab, das sieht man mit bloßem Auge nicht. Erst aus großer Höhe wird die Krümmung sichtbar.' },
        { t: 'Gegenbeleg: Wenn man die Krümmung nicht sieht, gibt es sie nicht.', why: 'Dass man die Krümmung vom Strand aus kaum sieht, heißt nicht, dass es sie nicht gibt. Sie ist auf kurzen Strecken nur sehr klein, aber Schiffe am Horizont zeigen sie.' },
        { t: 'Beleg für die Kugel: Am Horizont biegt sich das Meer sichtbar nach unten.', why: 'Vom Strand aus sieht man die Biegung nicht. Erst aus großer Höhe (Flugzeug, Raumstation) wird sie sichtbar.' }
      ], hint: 'Wie groß ist die Erde im Vergleich zu den paar Kilometern bis zum Horizont?' }
  ];

  /* Polarstern-Rechnungen (Zufallszahlen) */
  function polarisNum(rng, kind) {
    const t = K.polarisTask(rng, kind);
    if (kind === 'dist') {
      const dLat = Math.abs(t.alt2 - t.alt1);
      return { kind, t, short: 'Rechnung: Abstand aus der Sternhöhe',
        q: `In ${t.from.name} steht der Polarstern $${fmt(t.alt1, 1)}°$ über dem Horizont, in ${t.to.name} $${fmt(t.alt2, 1)}°$. Wie weit liegen die beiden Orte in Nord-Süd-Richtung auseinander? (1° Breitenunterschied entspricht etwa 111 km.)`,
        unit: 'km', answer: t.answer,
        checks: [
          { test: v => Math.abs(v - dLat) < .05 * dLat + .05, msg: 'Das ist der Unterschied in Grad. Gefragt ist die Entfernung: Jeder Grad sind etwa 111 km.' },
          { test: v => Math.abs(v - (t.alt1 + t.alt2) * 111) < 30, msg: 'Du hast die beiden Höhen addiert. Für den Abstand zählt der Unterschied der Höhen.' }
        ],
        hint: 'Unterschied der Höhen in Grad, dann mal 111 km.',
        solution: `Unterschied der Breiten: $Δφ = ${fmt(Math.max(t.alt1, t.alt2), 1)}° − ${fmt(Math.min(t.alt1, t.alt2), 1)}° = ${fmt(dLat, 1)}°$. Abstand: $d = ${fmt(dLat, 1)}·111\\,\\text{km} ≈ ${fmt(t.answer, 0)}\\,\\text{km}$.` };
    }
    const dir = kind === 'north' ? 'Norden' : 'Süden';
    const dLat = t.d / K.KM_PER_DEG;
    return { kind, t, short: 'Rechnung: Sternhöhe nach der Reise',
      q: `Du stehst in ${t.from.name} auf $${fmt(t.alt1, 1)}°$ nördlicher Breite. Dort steht der Polarstern etwa $${fmt(t.alt1, 1)}°$ über dem Horizont. Du reist ${fmt(t.d, 0)} km genau nach ${dir}. Wie hoch steht der Polarstern dann über dem Horizont? (1° Breite entspricht etwa 111 km.)`,
      unit: '°', answer: t.answer,
      checks: [
        { test: v => Math.abs(v - t.alt1) < .3, msg: 'Das ist die Höhe am Startort. Auf der Kugel ändert sich die Höhe mit der Breite: um 1° pro 111 km.' },
        { test: v => Math.abs(v - (2 * t.alt1 - t.answer)) < .3, msg: `Falsche Richtung: Nach ${dir} ${kind === 'north' ? 'steigt' : 'sinkt'} der Polarstern.` },
        { test: v => Math.abs(v - dLat) < .3, msg: 'Das ist nur die Änderung. Gefragt ist die neue Höhe: Startwert plus oder minus Änderung.' }
      ],
      hint: `Änderung in Grad = Strecke : 111 km. Nach ${dir} ${kind === 'north' ? 'steigt' : 'sinkt'} der Polarstern.`,
      solution: `Änderung der Breite: $Δφ = \\frac{${fmt(t.d, 0)}\\,\\text{km}}{111\\,\\text{km}}·1° ≈ ${fmt(dLat, 2)}°$. Neue Höhe: $h = ${fmt(t.alt1, 1)}° ${kind === 'north' ? '+' : '−'} ${fmt(dLat, 2)}° ≈ ${fmt(t.answer, 1)}°$.` };
  }

  /** Reihenfolge eines Durchgangs: Indizien gemischt, die Rechnungen direkt nach dem Polarstern */
  function plan(seed) {
    const rng = K.mulberry32(seed);
    const order = CLUES.map((_, i) => i);
    for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const steps = [];
    for (const i of order) {
      steps.push({ type: 'clue', c: CLUES[i] });
      if (CLUES[i].id === 'polaris') {
        steps.push({ type: 'num', n: polarisNum(rng, rng() < .5 ? 'south' : 'north') });
        steps.push({ type: 'num', n: polarisNum(rng, 'dist') });
      }
    }
    return steps;
  }

  /* Fragen zu den Indizien und Rechnungen als Optionen für mcq/numq: gemeinsam für den Modus und die Wiederholung (Welt 10) */
  const CLUE_Q = CLUES.map(c => ({ m: 'beweise', q: `**Indiz:** ${c.text} ${Q}`, label: 'Indiz', opts: c.opts, hint: c.hint }));
  const polarisQ = n => ({ q: n.q, label: 'Rechnen', unit: n.unit, answer: n.answer, rel: 0.02, checks: n.checks, hint: n.hint, solution: n.solution });

  (globalThis.W9Q = globalThis.W9Q || {}).beweise = { CLUES, CLUE_Q, polarisNum, polarisQ, plan, Q };

  registerMode('w9', 'beweise', (root, ctx) => {
    root.classList.add('w9-root');
    const P0 = Store.data.parts['w9/beweise'] || {};
    // Zufallsreihenfolge gehört zum Zwischenstand; ohne Zwischenstand (neu oder nach dem Abschluss) eine neue
    const seed = Number.isInteger(P0.n) && Number.isInteger(P0.seed) ? P0.seed : 1 + Math.floor(Math.random() * 1e9);
    const steps = plan(seed);
    const folder = h('div', { class: 'w9-folder', 'aria-label': 'Beweismappe' });
    const count = h('span', { class: 'muted' });
    let F = null;

    // Mappe: gelöste Indizien mit Urteil; ohne Gesamtzahlen (die würden das Urteil der letzten Karten verraten)
    function drawFolder(fresh = false) {
      folder.innerHTML = '';
      let yes = 0, no = 0;
      const solvedN = F ? F.n : 0;
      steps.forEach((s, k) => {
        if (s.type !== 'clue') return;
        if (k < solvedN) {
          if (s.c.yes) yes++; else no++;
          const isNew = fresh && k === solvedN - 1;
          const pin = h('span', { class: 'w9-pin ' + (s.c.yes ? 'yes' : 'no') + (isNew ? ' w9-pin-in' : '') }, h('b', {}, s.c.yes ? 'BELEG' : 'KEIN BELEG'), s.c.short);
          folder.append(pin);
          if (isNew) { Sound.play(s.c.yes ? 'w9Pin' : 'w9Fake', { el: pin }); if (typeof Particles !== 'undefined') Particles.at(pin, s.c.yes ? 'spark' : 'dust', s.c.yes ? 6 : 4); }
        } else folder.append(h('span', { class: 'w9-pin open' }, '?'));
      });
      count.textContent = yes + no ? `${yes} Beleg${yes === 1 ? '' : 'e'} gesammelt, ${no} Scheinbeleg${no === 1 ? '' : 'e'} entlarvt.` : 'Noch leer.';
    }

    const sceneEl = c => (c.scene ? h('div', { class: 'w9-scene', html: SC[c.scene]() }) : null);
    function make(j, done, next) {
      const s = steps[j];
      const onDone = () => { next(); drawFolder(true); };
      if (s.type === 'clue') {
        const c = s.c;
        // Die Zeichnung zeigt schon, was die richtige Antwort sagt: erst nach der Antwort einblenden
        let card = null;
        const showScene = () => { const sc = sceneEl(c); if (sc) card.add(sc); };
        const M = CLUE_Q[CLUES.indexOf(c)];
        card = mcq({ q: M.q, label: M.label, opts: M.opts, hint: M.hint, done, onDone: () => { showScene(); onDone(); } });
        if (done) showScene();
        return W9Draw.own(card);
      }
      const n = s.n;
      return W9Draw.own(numq(Object.assign(polarisQ(n), { done, doneValue: fmt(n.answer, n.unit === 'km' ? 0 : 1), onDone })));
    }
    F = W9Draw.flow({
      ctx, mode: 'beweise', total: steps.length, label: 'Frage', make, stars: [1, 4],
      extra: () => ({ seed }),
      msg: m => `Beweismappe komplett! ${W9Draw.missText(m)} Fünf echte Belege für die Kugelgestalt und vier Scheinbelege entlarvt.`
    });

    root.append(
      W9Draw.say(W9Draw.ERA, 'Ich bin Eratosthenes. Für jedes Indiz entscheidest du: Beweist es, dass die Erdoberfläche **gekrümmt** ist, oder nicht? Und vor allem: **warum**. Ein guter Beleg zeigt die Krümmung. Ein Scheinbeleg sagt nichts über die Form oder etwas über einen anderen Körper.'),
      h('div', { class: 'w9-parch stack-s' }, h('h3', {}, 'Beweismappe'), folder, count));
    root.append(F.tally, F.el,
      why('**Ein Beleg für die Krümmung** ist eine Beobachtung, die auf einer flachen Erde anders aussehen müsste. Frag dich bei jedem Indiz: Was würde man auf einer flachen Scheibe sehen?<br>**Kein Beleg** ist eine Beobachtung, die bei jeder Erdform gleich wäre oder nur etwas über einen anderen Körper sagt.<br>**Bonus:** Weitere Belege der Neuzeit sind Weltumsegelungen (Magellan und Elcano, 1519–1522), Zeitzonen und Fotos aus dem All.', 'Was ist ein Beleg?'));
    ctx.setHelp({ task: 'Indizien für die Kugelgestalt der Erde prüfen: Welche Beobachtung zeigt, dass die Erdoberfläche gekrümmt ist, welche nicht, und warum? Dazu Rechnungen mit der Höhe des Polarsterns (1° Breite entspricht etwa 111 km).', values: {} });
    drawFolder();
  });

  /* Wiederholung (Welt 10): alle Indizien (ohne Zeichnung verständlich) und die beiden Polarstern-Rechnungen als Generatoren
     (polarisNum + polarisQ wie im Modus, Sternhöhe nach Norden oder Süden wie in plan). */
  if (typeof registerReview === 'function') registerReview('w9', {
    mcq: CLUE_Q,
    num: [
      { m: 'beweise', key: 'polarstern-hoehe', gen: () => polarisQ(polarisNum(Math.random, Math.random() < .5 ? 'south' : 'north')) },
      { m: 'beweise', key: 'polarstern-abstand', gen: () => polarisQ(polarisNum(Math.random, 'dist')) }
    ]
  });
})();
