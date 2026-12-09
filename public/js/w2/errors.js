'use strict';
/* =====================================================================
   Welt 2 · Modus 8: Fehlerjagd
   In jeder Karte ist genau eine Zeile falsch. Erst die Zeile markieren,
   dann begründen, warum sie falsch ist.
   ===================================================================== */
(() => {
  const ITEMS = [
    { title: 'Pythagoras in der Lichtuhr',
      scene: 'Lichtuhr, die an einem Beobachter vorbeifliegt: d ist der Spiegelabstand (quer zur Bewegung), s die Strecke, um die sich die Uhr während eines Ticks weiterbewegt, e der schräge Weg des Photons; e liegt dem rechten Winkel gegenüber.',
      lines: ['$s^2 + d^2 = e^2$', '$d^2 = e^2 − s^2$', '$d = e^2 − s^2$'], wrong: 2,
      hint: 'Achte auf die Quadrate. $d$ ist eine Länge, $e^2 − s^2$ eine Fläche.',
      reason: { q: 'Warum ist diese Zeile falsch?',
        opts: [
          { t: 'Weil $d$ quadriert sein muss: Aus $s^2 + d^2 = e^2$ folgt $d^2 = e^2 − s^2$.', ok: true, why: 'Genau. Die Mitschrift schreibt einmal „$d = e^2 − s^2$“ – das ist ein Schreibfehler. Richtig ist $d^2 = e^2 − s^2$, daraus $d = \\sqrt{e^2 − s^2}$.' },
          { t: 'Weil $e$ nicht die Hypotenuse ist – die längste Seite im Dreieck ist hier $d$.', why: '$e$ ist die schräge Photonenstrecke und liegt gegenüber dem rechten Winkel – also ist $e$ die Hypotenuse.' },
          { t: 'Weil man die Wurzel gliedweise ziehen muss: Richtig wäre $d = e − s$.', why: 'Gliedweise Wurzelziehen ist ein klassischer Fehler: $\\sqrt{e^2 − s^2}$ ist nicht $e − s$. Richtig ist $d^2 = e^2 − s^2$, also $d = \\sqrt{e^2 − s^2}$.' }
        ], hint: 'Pythagoras: Die Summe der Kathetenquadrate ist das Hypotenusenquadrat.' } },
    { title: 'Zeitdilatation',
      scene: 'Lichtuhr: Δt′ ist die Dauer eines Ticks im Ruhesystem der Uhr (Eigenzeit), Δt″ die Dauer eines Ticks für den Beobachter, an dem die Uhr vorbeifliegt; γ = 1/√(1 − v²/c²) ≥ 1.',
      lines: ['$Δt\'\' = Δt\'·γ$', '$Δt\' = Δt\'\'/γ$', '$Δt\'\' = Δt\'/γ$'], wrong: 2,
      hint: 'Die bewegte Uhr geht langsamer – sie braucht für denselben Vorgang mehr Zeit.',
      reason: { q: 'Warum ist $Δt\'\' = Δt\'/γ$ falsch?',
        opts: [
          { t: 'Weil die bewegte Uhr länger braucht: $Δt\'\' = γ·Δt\'$ mit $γ > 1$.', ok: true, why: 'Richtig. $Δt\'$ ist die Eigenzeit (kleinste Zeit), $Δt\'\'$ die Zeit des Beobachters, relativ zu dem sich die Uhr bewegt. Also $Δt\'\' = γ·Δt\'$.' },
          { t: 'Weil $γ$ immer kleiner als 1 ist, auch schon bei kleinen Geschwindigkeiten.', why: 'Nein, $γ ≥ 1$. Bei $v = 0$ ist $γ = 1$, sonst größer.' },
          { t: 'Weil $Δt\'$ die längere Zeit ist, denn die ruhende Uhr misst länger.', why: 'Umgekehrt: $Δt\'$ ist die Eigenzeit der Uhr in ihrem Ruhesystem und damit die **kürzere** Zeit. Länger ist die Zeit des Beobachters, relativ zu dem sich die Uhr bewegt.' }
        ], hint: 'Relativ zu wem bewegt sich die Uhr? Der misst die längere Zeit.' } },
    { title: 'Stolperfalle aus der Mitschrift (IMG_45849)',
      scene: 'Bezeichnungen der Lichtuhr-Herleitung: Δt′ ist die Eigenzeit der ruhenden Lichtuhr in Raumschiff RS1, Δt″ die Dauer eines Ticks in Raumschiff RS2, an dem die Uhr vorbeifliegt. Verglichen werden zwei Seiten der Mitschrift (die Seite mit der Herleitung und eine spätere Seite) und das Formelheft.',
      lines: ['Mitschrift IMG_45847: $Δt\'\' = Δt\'·γ$', 'Mitschrift IMG_45849: $Δt\'\' = Δt\'/γ$', 'Formelheft: $Δt = γ·Δt_0$'], wrong: 1,
      // dieselben Zeilen für Claude: ohne Foto-Nummern, aber unterscheidbar
      ask: ['Mitschrift, Seite mit der Herleitung: $Δt\'\' = Δt\'·γ$', 'Mitschrift, spätere Seite: $Δt\'\' = Δt\'/γ$', 'Formelheft: $Δt = γ·Δt_0$'],
      hint: 'Nimm die Bezeichnungen der Herleitung: $Δt\'$ ist die Eigenzeit der Lichtuhr in RS1. Welche Zeit muss dann länger sein?',
      reason: { q: 'Warum ist diese Zeile aus der Mitschrift hier falsch?',
        opts: [
          { t: 'Mit den Bezeichnungen der Herleitung ($Δt\'$ = Eigenzeit der Lichtuhr in RS1) steht $γ$ auf der falschen Seite. Richtig ist $Δt\'\' = γ·Δt\'$.', ok: true, why: 'Genau. Ob auf der zweiten Mitschrift-Seite die Striche anders vergeben wurden oder $γ$ verrutscht ist, sieht man nicht. Darum die Formel nie über die Striche merken, sondern über die Rolle: $Δt = γ·Δt_0$. Die Eigenzeit ist immer die kürzere.' },
          { t: 'Weil $γ$ dimensionslos ist und eine reine Zahl deshalb nie im Nenner einer Zeitformel stehen darf – nur im Zähler, sonst stimmen die Einheiten nicht.', why: 'Dimensionslose Zahlen dürfen überall stehen. Entscheidend ist die Rolle der Zeiten: Mit $Δt\'$ als Eigenzeit würde Division durch $γ$ die Zeit in RS2 **kürzer** machen – sie muss aber länger sein.' },
          { t: 'Weil die Lichtuhr-Herleitung nur für Lichtuhren gilt und das Formelheft jede andere Uhr meint.', why: 'Die Zeitdilatation gilt für jede Uhr, nicht nur für Lichtuhren: Herleitung und Formelheft meinen dieselbe Beziehung $Δt = γ·Δt_0$. Falsch ist hier, auf welcher Seite $γ$ steht.' }
        ], hint: 'Welche der beiden Zeiten ist die Eigenzeit? Die muss die kürzere sein.' } },
    { title: 'Gamma-Faktor',
      scene: 'Gamma-Faktor γ = 1/√(1 − v²/c²) für Geschwindigkeiten 0 ≤ v < c.',
      lines: ['$γ ≥ 1$ für $0 ≤ v < c$', '$γ < 1$ bei kleinen Geschwindigkeiten', '$γ = 1$ bei $v = 0$'], wrong: 1,
      hint: 'Rechne $γ = 1/\\sqrt{1 − v^2/c^2}$ für ein kleines $v$ aus.',
      reason: { q: 'Warum kann $γ$ nicht kleiner als 1 sein?',
        opts: [
          { t: 'Weil unter der Wurzel $1 − v^2/c^2 ≤ 1$ steht und der Kehrwert daher $≥ 1$ ist.', ok: true, why: 'Richtig. Für $0 ≤ v < c$ liegt $1 − v^2/c^2$ zwischen 0 und 1. Die Wurzel ist ≤ 1, der Kehrwert ≥ 1. Minimum $γ = 1$ bei $v = 0$.' },
          { t: 'Weil $γ$ eine Geschwindigkeit ist und Geschwindigkeiten im Alltag nie kleiner als 1 m/s sind.', why: 'Nein, $γ$ ist dimensionslos – eine reine Zahl.' },
          { t: 'Weil $γ$ ein Verhältnis zweier Zeiten ist und Zeiten nie negativ sind.', why: 'Dass Zeiten positiv sind, zeigt nur $γ > 0$, nicht $γ ≥ 1$. Der Grund steht in der Wurzel: $1 − v^2/c^2 ≤ 1$, ihr Kehrwert ist darum mindestens 1.' }
        ], hint: 'Was passiert mit $1/\\sqrt{x}$, wenn $0 < x ≤ 1$?' } },
    { title: 'Richtung der Längenkontraktion',
      scene: 'Längenkontraktion L = L0/γ für ein Objekt, das sich relativ zum Beobachter bewegt.',
      lines: ['Längenkontraktion nur in Bewegungsrichtung', 'Quer zur Bewegung bleibt die Länge gleich', 'Quer zur Bewegung ist der Gegenstand um den Faktor $γ$ verkürzt'], wrong: 2,
      hint: 'Denk an den Spiegelabstand $d$ in der Lichtuhr: Er ist quer zur Bewegung und bleibt in beiden Systemen gleich.',
      reason: { q: 'Warum ist diese Aussage falsch?',
        opts: [
          { t: 'Weil nur die Länge **längs** der Bewegung verkürzt wird, quer bleibt sie gleich.', ok: true, why: 'Richtig. Genau darum ist $d$ in beiden Lichtuhr-Systemen gleich. Quer zur Bewegung gibt es keine Kontraktion.' },
          { t: 'Weil sich bewegte Objekte quer zur Bewegung um den Faktor $γ$ ausdehnen, statt kürzer zu werden.', why: 'Nein: Quer zur Bewegung ändert sich gar nichts, und längs werden bewegte Objekte kürzer, nicht länger.' },
          { t: 'Weil sich quer zur Bewegung nur die Breite verkürzt, die Höhe aber gleich bleibt.', why: 'Quer zur Bewegung ändert sich gar nichts, weder die Breite noch die Höhe. Verkürzt wird nur die Länge in Bewegungsrichtung.' }
        ], hint: 'Der Spiegelabstand $d$ der Lichtuhr ist quer zur Bewegung.' } },
    { title: 'Längenkontraktion',
      scene: 'Längenkontraktion: L0 ist die Eigenlänge im Ruhesystem des Objekts, L die Länge, die ein Beobachter misst, an dem das Objekt vorbeifliegt; γ ≥ 1.',
      lines: ['$L = L_0/γ$', '$L_0 = L·γ$', '$L = L_0·γ$'], wrong: 2,
      hint: 'Die Eigenlänge $L_0$ ist die größte Länge. Bewegte Objekte sind kürzer.',
      reason: { q: 'Warum ist $L = L_0·γ$ falsch?',
        opts: [
          { t: 'Weil bewegte Längen kürzer sind: $L = L_0/γ$.', ok: true, why: 'Richtig. $L_0$ ist die Eigenlänge im Ruhesystem, $L$ die im bewegten System gemessene Länge. Wegen $γ > 1$ ist $L < L_0$.' },
          { t: 'Weil $γ$ nur für Zeiten gilt, nicht für Längen.', why: 'Derselbe Faktor $γ$ steckt in der Zeitdilatation und in der Längenkontraktion. Falsch ist nur die Richtung: $L = L_0/γ$.' },
          { t: 'Weil $L_0$ die bewegte Länge ist und $L$ die Länge im Ruhesystem.', why: 'Umgekehrt: $L_0$ ist die **Eigenlänge** im Ruhesystem des Objekts. Sie ist die größte Länge.' }
        ], hint: 'Bewegte Objekte schrumpfen – sie werden nicht länger.' } },
    { title: 'Licht und Inertialsystem',
      scene: 'Postulat 2 der speziellen Relativitätstheorie: Licht ist im Vakuum in jedem Inertialsystem mit c unterwegs.',
      lines: ['Licht hat kein Inertialsystem, in dem es ruht', 'Für Licht ist $c$ in jedem Inertialsystem gleich', 'Licht hat ein Inertialsystem, in dem es ruht'], wrong: 2,
      hint: 'Was würde im Ruhesystem eines Photons aus $c = 3·10^8$ m/s?',
      reason: { q: 'Warum gibt es kein Inertialsystem, in dem Licht ruht?',
        opts: [
          { t: 'Weil in einem solchen System $c = 0$ wäre – das widerspricht Postulat 2.', ok: true, why: 'Richtig. Licht ist in jedem Inertialsystem mit $c$ unterwegs. Ein System, in dem es ruht, kann es darum nicht geben – dort wäre $c = 0$.' },
          { t: 'Weil Licht in jedem Inertialsystem eine andere Geschwindigkeit hat, je nach Quelle.', why: 'Umgekehrt: Licht ist in jedem Inertialsystem mit $c$ unterwegs, egal wie schnell sich die Quelle bewegt (Postulat 2).' },
          { t: 'Weil Licht ohne ein Medium nicht ruhen kann, nur im Äther.', why: 'Einen Äther gibt es nicht, das hat das Michelson-Morley-Experiment gezeigt. Licht ruht in keinem Inertialsystem, weil es in jedem mit $c$ unterwegs ist.' }
        ], hint: 'In einem Ruhesystem des Lichts wäre die Lichtgeschwindigkeit 0.' } },
    { title: 'Schwarze Löcher',
      scene: 'Spezielle Relativitätstheorie (Inertialsysteme ohne Gravitation) und allgemeine Relativitätstheorie (Gravitation).',
      lines: ['Zeitdilatation durch Geschwindigkeit ist spezielle Relativitätstheorie', 'Gravitative Zeitdilatation ist allgemeine Relativitätstheorie', 'Uhren nahe schwarzen Löchern sind ein Beispiel für die spezielle Relativitätstheorie'], wrong: 2,
      hint: 'Die Mitschrift nennt bei $v → c$ „nahe schwarze Löcher“. Das ist ein anderer Effekt.',
      reason: { q: 'Warum gehören Uhren nahe schwarzen Löchern nicht zur speziellen Relativitätstheorie?',
        opts: [
          { t: 'Weil dort die Gravitation die Raumzeit krümmt – das ist allgemeine Relativitätstheorie.', ok: true, why: 'Richtig. Die spezielle Relativitätstheorie gilt für Inertialsysteme ohne Gravitation. Bei schwarzen Löchern ist die **gravitative** Zeitdilatation (aRT) der Effekt. Sauber trennen!' },
          { t: 'Weil schwarze Löcher nur in der Science-Fiction vorkommen und man dort nie eine Uhr hinbringen könnte.', why: 'Schwarze Löcher sind real beobachtet. Es geht um die Theorie, die sie beschreibt: die allgemeine Relativitätstheorie.' },
          { t: 'Weil die Uhren dort nur scheinbar langsamer gehen: Ihr Licht braucht so lange zu uns.', why: 'Die Laufzeit des Lichts ist da schon herausgerechnet: Uhren nahe einem schwarzen Loch gehen wirklich langsamer, wegen der Gravitation. Das beschreibt die allgemeine Relativitätstheorie.' }
        ], hint: 'Gravitation → allgemeine Relativitätstheorie.' } },
    { title: 'Überlichtgeschwindigkeit',
      scene: 'Gamma-Faktor γ = 1/√(1 − v²/c²) und Zeitdilatation Δt = γ·Δt0.',
      lines: ['Für $v > c$ wird $1 − v^2/c^2$ negativ', 'Dann ist $γ$ nicht reell', 'Man kann $v > c$ einsetzen und erhält eine endliche Zeitdilatation'], wrong: 2,
      hint: 'Was macht die Wurzel aus einer negativen Zahl?',
      reason: { q: 'Warum ist diese Aussage falsch?',
        opts: [
          { t: 'Weil unter der Wurzel eine negative Zahl steht – $γ$ ist nicht reell.', ok: true, why: 'Richtig. Für $v > c$ ist $1 − v^2/c^2 < 0$. Die Wurzel ist nicht reell, also gibt es keine sinnvolle Zeitdilatation. Überlichtgeschwindigkeit ist kein gültiges Inertialsystem.' },
          { t: 'Weil $γ$ dann kleiner als 1 wird und die bewegte Uhr deshalb schneller geht.', why: 'Nein, $γ$ wird nicht reell. „Kleiner als 1“ wäre noch etwas anderes.' },
          { t: 'Weil die Lichtgeschwindigkeit dann vom Bezugssystem abhängen würde.', why: 'Um die Konstanz von $c$ geht es in dieser Zeile nicht. Falsch ist sie, weil $1 − v^2/c^2$ für $v > c$ negativ wird und $γ$ dann nicht reell ist.' }
        ], hint: 'Unter der Wurzel steht $1 − v^2/c^2$.' } },
    { title: 'Eigenzeit beim falschen Beobachter',
      scene: 'Eigenzeit Δt0 und Zeitdilatation Δt = γ·Δt0 für eine Uhr, die sich relativ zu einem Beobachter bewegt.',
      lines: ['Die Eigenzeit misst die Uhr im eigenen Ruhesystem', 'Für wen sich die Uhr bewegt, der misst die längere Zeit', 'Die Eigenzeit misst der Beobachter, relativ zu dem sich die Uhr bewegt'], wrong: 2,
      hint: 'Eigenzeit: eine Uhr, beide Ereignisse am selben Ort.',
      reason: { q: 'Warum ist diese Aussage falsch?',
        opts: [
          { t: 'Weil die Uhr selbst die Eigenzeit misst – der andere Beobachter misst $γ·Δt_0$.', ok: true, why: 'Richtig. Die Uhr im eigenen Ruhesystem ist bei beiden Ereignissen am selben Ort. Der Beobachter, relativ zu dem sie sich bewegt, misst die längere Zeit $Δt = γ·Δt_0$.' },
          { t: 'Weil es gar keine Eigenzeit gibt, sondern nur die Zeit des Beobachters.', why: 'Doch: Jede Uhr misst in ihrem Ruhesystem eine Eigenzeit.' },
          { t: 'Weil beide Beobachter dieselbe Zeit messen, solange sie gleichförmig fliegen.', why: 'Nein: $Δt = γ·Δt_0$ – der Beobachter, relativ zu dem sich die Uhr bewegt, misst länger.' }
        ], hint: 'Relativ zu wem bewegt sich die Uhr? Der misst die längere Zeit.' } }
  ];

  /* Warum ist eine richtige Zeile richtig? Gleiche Reihenfolge wie ITEMS und deren lines; null = die falsche Zeile. */
  const LINE_OK = [
    ["Stimmt: $s$ und $d$ sind die Katheten, $e$ ist die Hypotenuse – das ist Pythagoras.",
      "Stimmt: Das ist $s^2 + d^2 = e^2$, nur nach $d^2$ umgestellt.", null],
    ["Stimmt: Das ist das Ergebnis der Herleitung (IMG_45847). $Δt'$ ist die Eigenzeit, $Δt''$ die längere Zeit.",
      "Stimmt: Das ist dieselbe Gleichung, nur nach $Δt'$ umgestellt (beide Seiten durch $γ$).", null],
    ["Stimmt: Das ist das Ergebnis der Lichtuhr-Herleitung mit $Δt'$ als Eigenzeit.", null,
      "Stimmt: Das ist die Schreibweise im Formelheft, $Δt_0$ ist die Eigenzeit."],
    ["Stimmt: $1 − v^2/c^2$ liegt zwischen 0 und 1, der Kehrwert der Wurzel ist darum mindestens 1.", null,
      "Stimmt: Bei $v = 0$ steht unter der Wurzel 1, also $γ = 1/1 = 1$."],
    ["Stimmt: Verkürzt ist nur die Länge längs der Bewegung.",
      "Stimmt: Darum ist der Spiegelabstand $d$ der Lichtuhr in beiden Systemen gleich.", null],
    ["Stimmt: Das ist die Längenkontraktion – wegen $γ > 1$ ist $L < L_0$.",
      "Stimmt: Das ist dieselbe Formel, nur nach $L_0$ umgestellt.", null],
    ["Stimmt: In jedem Inertialsystem ist Licht mit $c$ unterwegs, ruhen kann es nirgends.",
      "Stimmt: Das ist Postulat 2.", null],
    ["Stimmt: Die Lichtuhr-Herleitung braucht nur die beiden Postulate – das ist spezielle Relativitätstheorie.",
      "Stimmt: Gravitation und gekrümmte Raumzeit gehören zur allgemeinen Relativitätstheorie.", null],
    ["Stimmt: Für $v > c$ ist $v^2/c^2 > 1$, also $1 − v^2/c^2 < 0$.",
      "Stimmt: Die Wurzel aus einer negativen Zahl ist keine reelle Zahl.", null],
    ["Stimmt: Im Ruhesystem der Uhr passieren beide Ticks am selben Ort – das ist die Eigenzeit.",
      "Stimmt: Das ist der Merksatz zu $Δt = γ·Δt_0$ mit $γ > 1$.", null]
  ];
  (globalThis.W2Q = globalThis.W2Q || {}).errors = { ITEMS, LINE_OK }; // für die Tests

  registerMode('w2', 'errors', (root, ctx) => {
    const TOTAL = ITEMS.length * 2; // je Karte: falsche Zeile antippen, dann begründen
    const saved = Store.data.parts['w2/errors'] || {};
    // Zwischenstand: n = gelöste Fragen (bis 1.2.2: i = fertige Karten). Nach dem Abschluss leer: dann alles gelöst zum
    // Nachlesen (readOnly, dabei wird nichts gespeichert); „Nochmal von vorne“ startet eine echte Wiederholung.
    const hasSaved = Number.isInteger(saved.n) || Number.isInteger(saved.i);
    const readOnly = !hasSaved && ctx.done();
    let solvedN = clamp(Number.isInteger(saved.n) ? saved.n : Number.isInteger(saved.i) ? saved.i * 2 : (readOnly ? TOTAL : 0), 0, TOTAL);
    let mistakes = hasSaved ? (saved.mistakes || 0) : 0, at = saved.at, finished = false;
    const tally = h('p', { class: 'muted' });
    const showTally = () => { tally.textContent = readOnly ? 'Schon geschafft: alle Fehler gefunden.' : mistakes ? `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'}` : 'Noch kein Fehler.'; };
    ctx.setHelp({ task: 'Fehlersuche zur Zeitdilatation und Längenkontraktion: In jeder Karte ist genau eine Zeile falsch. Sie finden und begründen.', values: {} });

    function persist() {
      if (finished || readOnly) return; // nach dem Abschluss und beim Nachlesen nichts speichern
      if (!hasSaved && !solvedN && !mistakes) return; // noch nichts zu merken
      Store.data.parts['w2/errors'] = { n: solvedN, mistakes, at: Number.isInteger(at) ? at : 0 };
      Store.save();
    }
    const intro = I => `Fehlersuche zum Thema „${I.title}“. ${I.scene || ''}`;
    const askLine = (I, i) => (I.ask || I.lines)[i]; // Zeile, wie Claude sie bekommt
    // Begründungen: Fehlversuche zählen sofort (auch nach dem Neuladen), nicht erst beim Lösen
    const miss = d => { mistakes += d; showTally(); persist(); };

    /* Frage 1 je Karte: die falsche Zeile antippen (Zeilen gemischt) */
    function lineCard(k, done, next) {
      const I = ITEMS[k];
      const order = shuffle(I.lines.map((_, i) => i));
      const card = qcard({ q: 'Genau **eine** dieser Zeilen ist falsch. Tippe sie an.', label: I.title,
        ctx: { task: intro(I) + ' Genau eine der folgenden Zeilen ist falsch. Welche?', options: order.map(i => askLine(I, i)), optLabel: 'Zeilen', lab: false } });
      const list = h('div', { class: 'err-lines' });
      const fb = h('div', { class: 'stack-s' });
      const btns = {};
      let found = false;
      /* Deko: roter Kuli zeichnet sich auf die Zeile (Kringel = diese Zeile stimmt, Strich = hier steckt der Fehler) */
      const pen = (btn, kind) => {
        if (typeof Fx !== 'undefined' && !Fx.on()) return;
        const d = kind === 'ring' ? 'M3 17 C3 4 40 2 100 3 C160 2 197 5 197 16 C197 27 150 29 100 28 C45 29 3 28 3 17 Z' : 'M3 25 C50 29 120 22 197 27';
        btn.insertAdjacentHTML('beforeend', `<svg class="w2-pen ${kind}" viewBox="0 0 200 32" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" pathLength="1" class="kk-draw"/></svg>`);
      };
      const mark = () => {
        found = true;
        btns[I.wrong].classList.add('ok');
        pen(btns[I.wrong], 'line');
        Object.values(btns).forEach(x => { x.disabled = true; if (x !== btns[I.wrong]) x.classList.add('dim'); });
      };
      order.forEach(i => {
        const b = h('button', { class: 'err-line', type: 'button', html: rich(I.lines[i]) });
        btns[i] = b;
        b.addEventListener('click', () => {
          if (found) return;
          fb.innerHTML = '';
          if (i === I.wrong) {
            mark();
            stamp(card, true);
            askTry(card, askLine(I, i), true, { solved: true, feedback: 'Richtig markiert: Das ist die falsche Zeile.' });
            fb.append(feedback(true, { title: 'Richtig markiert!', body: 'Jetzt begründen: Warum ist diese Zeile falsch? (Weiter)' }));
            next();
          } else {
            mistakes++; showTally(); persist();
            b.classList.add('bad'); b.disabled = true; pen(b, 'ring');
            stamp(card, false);
            const okWhy = (LINE_OK[k] || [])[i] || '';
            askTry(card, askLine(I, i), false, { feedback: `Diese Zeile stimmt. ${okWhy} Tipp: ${I.hint}` });
            fb.append(feedback(false, { title: 'Diese Zeile stimmt.', reason: okWhy, hint: I.hint }));
          }
        });
        list.append(b);
      });
      card.add(h('div', { class: 'sheet stack-s' }, list), fb);
      if (done) {
        mark();
        askCtx(card, { solved: true, tries: [{ t: askLine(I, I.wrong), ok: true }], feedback: 'Das ist die falsche Zeile.' }, false);
        fb.append(feedback(true, { title: 'Schon gefunden.' }));
      }
      return card;
    }
    /* Frage 2 je Karte: begründen, warum die Zeile falsch ist (die Zeile steht in der Karte) */
    function reasonCard(k, done, next) {
      const I = ITEMS[k];
      const card = mcq({ q: I.reason.q, label: 'Begründung', opts: I.reason.opts, hint: I.reason.hint, done,
        task: `${intro(I)} Diese Zeile ist falsch: „${plain(askLine(I, I.wrong))}“. ${I.reason.q}`,
        onDone: () => next() });
      card.insertBefore(h('div', { class: 'q-scene' }, h('span', { class: 'q-scene-h' }, `${I.title}: die falsche Zeile`), h('span', { html: rich(I.lines[I.wrong]) })), card.firstChild);
      askCtx(card, { lab: false }, false);
      if (!done) liveMiss(card, miss);
      return card;
    }

    // Die Liste der Klassiker verrät die Fehler: erst nach der letzten Frage (und beim Nachlesen)
    const classics = why('**Fehler finden ist lernen.** Die häufigsten Stolperfallen: fehlende Quadrate ($d = e^2 − s^2$), falsche Richtung von $γ$ ($Δt\'\' = Δt\'/γ$), $L = L_0·γ$, Kontraktion quer zur Bewegung und die Eigenzeit beim falschen Beobachter. Wer diese fünf erkennt, hat viel gewonnen.', 'Die fünf Klassiker');
    classics.hidden = solvedN < TOTAL;
    const F = qFlow({
      label: 'Frage', total: TOTAL, solved: solvedN, at,
      make: (j, done, next) => (j % 2 ? reasonCard : lineCard)(Math.floor(j / 2), done, next),
      save: o => { solvedN = o.n; at = o.at; persist(); classics.hidden = solvedN < TOTAL; },
      onAll: (last, fresh) => {
        if (readOnly && !fresh) {
          last.add(h('div', { class: 'note stack-s' }, h('div', { html: rich('**Alle Fehler gefunden!** Die Stolperfallen kennst du jetzt.') }),
            h('div', { class: 'row' }, h('button', { class: 'btn small', type: 'button', onclick: () => { Sound.play('click'); Store.data.parts['w2/errors'] = { n: 0, mistakes: 0, at: 0 }; Store.save(); Router.render(); } }, 'Nochmal von vorne'))));
          return;
        }
        const fin = h('button', { class: 'btn primary', type: 'button' }, 'Fertig');
        fin.addEventListener('click', () => {
          if (finished) return;
          finished = true;
          fin.disabled = true;
          ctx.finish(starsFrom(mistakes, 1, 4), `Fehlerjagd geschafft! ${missText(mistakes, 'Alle Fehler auf Anhieb gefunden.')} Die Stolperfallen kennst du jetzt.`);
          Progress.clearPart('w2', 'errors');
        });
        last.add(h('div', { class: 'row' }, fin));
      }
    });
    root.append(
      profSays('In jeder Karte ist **genau eine** Zeile falsch. Tippe zuerst die falsche Zeile an – dann begründe, warum sie falsch ist. Manche Fehler stammen direkt aus der Mitschrift.', { scale: 2 }),
      tally, F.el,
      h('p', { class: 'muted', html: rich('Kontrollfrage: **Relativ zu wem bewegt sich die Uhr? Der misst die längere Zeit.**') }),
      classics
    );
    showTally();
  });

  /* Wiederholung (Welt 10), alles aus denselben Objekten:
     mcq: die Begründungsfragen, die ihre Aussage selbst nennen (sonst „Warum ist diese Zeile falsch?“ ohne die Zeile).
     statements: Zeilen, die man ohne die Szene der Karte beurteilen kann. Die falsche Zeile wird „stimmt nicht“,
     Begründung ist die richtige Antwort ihrer Begründungsfrage; eine richtige Zeile wird „stimmt“ mit ihrem LINE_OK.
     Nicht dabei: Lichtuhr-Zeilen mit Δt′, Δt″, d, e, s (Karten 1–3, Bezeichnungen nur aus der Szene), Zeilen mit Bezug
     („Dann …“, „dieselbe Formel“) und Zeilen, deren Begründung nur die Aussage wiederholt. */
  for (const I of ITEMS) I.reason.m = 'errors';
  const REASON_ALONE = [3, 5, 6, 7].map(k => ITEMS[k].reason);
  const say = ([k, i]) => {
    const I = ITEMS[k], ok = i !== I.wrong;
    return { m: 'errors', t: I.lines[i], ok, why: ok ? LINE_OK[k][i] : I.reason.opts.find(o => o.ok).t };
  };
  // [Karte, Zeile]
  const STATEMENTS = [[3, 0], [3, 1], [4, 1], [4, 2], [5, 0], [5, 2], [6, 0], [6, 2], [7, 0], [7, 1], [7, 2], [8, 0], [8, 2], [9, 0], [9, 1], [9, 2]].map(say);
  globalThis.W2Q.errors.STATEMENTS = STATEMENTS; // für die Tests
  if (typeof registerReview === 'function') registerReview('w2', { mcq: REASON_ALONE, statements: STATEMENTS });
})();
