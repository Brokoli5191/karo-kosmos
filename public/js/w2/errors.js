'use strict';
/* =====================================================================
   Welt 2 · Modus 8: Fehlerjagd
   In jeder Karte ist genau eine Zeile falsch. Erst die Zeile markieren,
   dann begründen, warum sie falsch ist.
   ===================================================================== */
(() => {
  const ITEMS = [
    { title: 'Pythagoras in der Lichtuhr',
      lines: ['$s^2 + d^2 = e^2$', '$d^2 = e^2 − s^2$', '$d = e^2 − s^2$'], wrong: 2,
      hint: 'Achte auf die Quadrate. $d$ ist eine Länge, $e^2 − s^2$ eine Fläche.',
      reason: { q: 'Warum ist die markierte Zeile falsch?',
        opts: [
          { t: 'Weil $d$ quadriert sein muss: Aus $s^2 + d^2 = e^2$ folgt $d^2 = e^2 − s^2$.', ok: true, why: 'Genau. Die Mitschrift schreibt einmal „$d = e^2 − s^2$“ – das ist ein Schreibfehler. Richtig ist $d^2 = e^2 − s^2$, daraus $d = \\sqrt{e^2 − s^2}$.' },
          { t: 'Weil $e$ nicht die Hypotenuse ist – die längste Seite im Dreieck ist hier $d$.', why: '$e$ ist die schräge Photonenstrecke und liegt gegenüber dem rechten Winkel – also ist $e$ die Hypotenuse.' },
          { t: 'Weil $s$ und $d$ vertauscht sind.', why: 'Die Rollen stimmen: $s$ ist die Strecke der Uhr, $d$ der Spiegelabstand. Es fehlt nur das Quadrat bei $d$.' }
        ], hint: 'Pythagoras: Die Summe der Kathetenquadrate ist das Hypotenusenquadrat.' } },
    { title: 'Zeitdilatation',
      lines: ['$Δt\'\' = Δt\'·γ$', '$Δt\' = Δt\'\'/γ$', '$Δt\'\' = Δt\'/γ$'], wrong: 2,
      hint: 'Die bewegte Uhr geht langsamer – sie braucht für denselben Vorgang mehr Zeit.',
      reason: { q: 'Warum ist $Δt\'\' = Δt\'/γ$ falsch?',
        opts: [
          { t: 'Weil die bewegte Uhr länger braucht: $Δt\'\' = γ·Δt\'$ mit $γ > 1$.', ok: true, why: 'Richtig. $Δt\'$ ist die Eigenzeit (kleinste Zeit), $Δt\'\'$ die Zeit des Beobachters, relativ zu dem sich die Uhr bewegt. Also $Δt\'\' = γ·Δt\'$.' },
          { t: 'Weil $γ$ immer kleiner als 1 ist, auch schon bei kleinen Geschwindigkeiten.', why: 'Nein, $γ ≥ 1$. Bei $v = 0$ ist $γ = 1$, sonst größer.' },
          { t: 'Weil $Δt\'$ die längere Zeit ist.', why: 'Umgekehrt: $Δt\'$ ist die Eigenzeit und damit die **kürzere** Zeit.' }
        ], hint: 'Relativ zu wem bewegt sich die Uhr? Der misst die längere Zeit.' } },
    { title: 'Stolperfalle aus der Mitschrift (IMG_45849)',
      lines: ['Mitschrift IMG_45847: $Δt\'\' = Δt\'·γ$', 'Mitschrift IMG_45849: $Δt\'\' = Δt\'/γ$', 'Formelheft: $Δt = γ·Δt_0$'], wrong: 1,
      hint: 'Nimm die Bezeichnungen der Herleitung: $Δt\'$ ist die Eigenzeit der Lichtuhr in RS1. Welche Zeit muss dann länger sein?',
      reason: { q: 'Warum ist die Zeile aus IMG_45849 hier falsch?',
        opts: [
          { t: 'Mit den Bezeichnungen der Herleitung (IMG_45847: $Δt\'$ = Eigenzeit der Lichtuhr in RS1) steht $γ$ auf der falschen Seite. Richtig ist $Δt\'\' = γ·Δt\'$.', ok: true, why: 'Genau. Ob auf IMG_45849 die Striche anders vergeben wurden oder $γ$ verrutscht ist, sieht man nicht. Darum die Formel nie über die Striche merken, sondern über die Rolle: $Δt = γ·Δt_0$. Die Eigenzeit ist immer die kürzere.' },
          { t: 'Weil $γ$ dimensionslos ist und eine reine Zahl deshalb nie im Nenner einer Zeitformel stehen darf – nur im Zähler, sonst stimmen die Einheiten nicht.', why: 'Dimensionslose Zahlen dürfen überall stehen. Entscheidend ist die Rolle der Zeiten: Mit $Δt\'$ als Eigenzeit würde Division durch $γ$ die Zeit in RS2 **kürzer** machen – sie muss aber länger sein.' },
          { t: 'Weil die Lichtuhr-Herleitung nur für Lichtuhren gilt.', why: 'Die Zeitdilatation gilt für jede Uhr, nicht nur für Lichtuhren. Am Ergebnis $Δt = γ·Δt_0$ ändert das nichts.' }
        ], hint: 'Welche der beiden Zeiten ist die Eigenzeit? Die muss die kürzere sein.' } },
    { title: 'Gamma-Faktor',
      lines: ['$γ ≥ 1$ für $0 ≤ v < c$', '$γ < 1$ bei kleinen Geschwindigkeiten', '$γ = 1$ bei $v = 0$'], wrong: 1,
      hint: 'Rechne $γ = 1/\\sqrt{1 − v^2/c^2}$ für ein kleines $v$ aus.',
      reason: { q: 'Warum kann $γ$ nicht kleiner als 1 sein?',
        opts: [
          { t: 'Weil unter der Wurzel $1 − v^2/c^2 ≤ 1$ steht und der Kehrwert daher $≥ 1$ ist.', ok: true, why: 'Richtig. Für $0 ≤ v < c$ liegt $1 − v^2/c^2$ zwischen 0 und 1. Die Wurzel ist ≤ 1, der Kehrwert ≥ 1. Minimum $γ = 1$ bei $v = 0$.' },
          { t: 'Weil $γ$ eine Geschwindigkeit ist und Geschwindigkeiten im Alltag nie kleiner als 1 m/s sind.', why: 'Nein, $γ$ ist dimensionslos – eine reine Zahl.' },
          { t: 'Weil $c$ die höchste Geschwindigkeit ist.', why: 'Das ist zwar richtig, erklärt aber nicht direkt, warum $γ ≥ 1$. Der Grund steht in der Wurzel.' }
        ], hint: 'Was passiert mit $1/\\sqrt{x}$, wenn $0 < x ≤ 1$?' } },
    { title: 'Richtung der Längenkontraktion',
      lines: ['Längenkontraktion nur in Bewegungsrichtung', 'Quer zur Bewegung bleibt die Länge gleich', 'Quer zur Bewegung ist der Gegenstand um den Faktor $γ$ verkürzt'], wrong: 2,
      hint: 'Denk an den Spiegelabstand $d$ in der Lichtuhr: Er ist quer zur Bewegung und bleibt in beiden Systemen gleich.',
      reason: { q: 'Warum ist die markierte Aussage falsch?',
        opts: [
          { t: 'Weil nur die Länge **längs** der Bewegung verkürzt wird, quer bleibt sie gleich.', ok: true, why: 'Richtig. Genau darum ist $d$ in beiden Lichtuhr-Systemen gleich. Quer zur Bewegung gibt es keine Kontraktion.' },
          { t: 'Weil sich bewegte Objekte quer zur Bewegung um den Faktor $γ$ ausdehnen, statt kürzer zu werden.', why: 'Nein: Quer zur Bewegung ändert sich gar nichts, und längs werden bewegte Objekte kürzer, nicht länger.' },
          { t: 'Weil die Längenkontraktion nur für Züge gilt.', why: 'Sie gilt für jedes Objekt – auch für die Atmosphäre im Myonensystem.' }
        ], hint: 'Der Spiegelabstand $d$ der Lichtuhr ist quer zur Bewegung.' } },
    { title: 'Längenkontraktion',
      lines: ['$L = L_0/γ$', '$L_0 = L·γ$', '$L = L_0·γ$'], wrong: 2,
      hint: 'Die Eigenlänge $L_0$ ist die größte Länge. Bewegte Objekte sind kürzer.',
      reason: { q: 'Warum ist $L = L_0·γ$ falsch?',
        opts: [
          { t: 'Weil bewegte Längen kürzer sind: $L = L_0/γ$.', ok: true, why: 'Richtig. $L_0$ ist die Eigenlänge im Ruhesystem, $L$ die im bewegten System gemessene Länge. Wegen $γ > 1$ ist $L < L_0$.' },
          { t: 'Weil $γ$ immer 1 ist.', why: 'Nur bei $v = 0$. Sonst ist $γ > 1$.' },
          { t: 'Weil $L_0$ die bewegte Länge ist.', why: 'Umgekehrt: $L_0$ ist die **Eigenlänge** im Ruhesystem des Objekts. Sie ist die größte Länge.' }
        ], hint: 'Bewegte Objekte schrumpfen – sie werden nicht länger.' } },
    { title: 'Licht und Inertialsystem',
      lines: ['Licht hat kein Inertialsystem, in dem es ruht', 'Für Licht ist $c$ in jedem Inertialsystem gleich', 'Licht hat ein Inertialsystem, in dem es ruht'], wrong: 2,
      hint: 'Was würde im Ruhesystem eines Photons aus $c = 3·10^8$ m/s?',
      reason: { q: 'Warum gibt es kein Inertialsystem, in dem Licht ruht?',
        opts: [
          { t: 'Weil in einem solchen System $c = 0$ wäre – das widerspricht Postulat 2.', ok: true, why: 'Richtig. Licht ist in jedem Inertialsystem mit $c$ unterwegs. Ein System, in dem es ruht, kann es darum nicht geben – dort wäre $c = 0$.' },
          { t: 'Weil Licht in jedem Inertialsystem eine andere Geschwindigkeit hat.', why: 'Umgekehrt: Licht ist in jedem Inertialsystem mit $c$ unterwegs (Postulat 2). Ein System, in dem es ruht, kann es darum nicht geben.' },
          { t: 'Weil man Licht nicht sehen kann.', why: 'Man kann Licht sehr wohl messen. Es geht um die Geschwindigkeit $c$ in jedem System.' }
        ], hint: 'In einem Ruhesystem des Lichts wäre die Lichtgeschwindigkeit 0.' } },
    { title: 'Schwarze Löcher',
      lines: ['Zeitdilatation durch Geschwindigkeit ist spezielle Relativitätstheorie', 'Gravitative Zeitdilatation ist allgemeine Relativitätstheorie', 'Uhren nahe schwarzen Löchern sind ein Beispiel für die spezielle Relativitätstheorie'], wrong: 2,
      hint: 'Die Mitschrift nennt bei $v → c$ „nahe schwarze Löcher“. Das ist ein anderer Effekt.',
      reason: { q: 'Warum gehört das schwarze Loch nicht zur speziellen Relativitätstheorie?',
        opts: [
          { t: 'Weil dort die Gravitation die Raumzeit krümmt – das ist allgemeine Relativitätstheorie.', ok: true, why: 'Richtig. Die spezielle Relativitätstheorie gilt für Inertialsysteme ohne Gravitation. Bei schwarzen Löchern ist die **gravitative** Zeitdilatation (aRT) der Effekt. Sauber trennen!' },
          { t: 'Weil schwarze Löcher nur in der Science-Fiction vorkommen und man dort nie eine Uhr hinbringen könnte.', why: 'Schwarze Löcher sind real beobachtet. Es geht um die Theorie, die sie beschreibt: die allgemeine Relativitätstheorie.' },
          { t: 'Weil Uhren dort nicht funktionieren.', why: 'Uhren funktionieren dort – sie gehen nur anders, wegen der Gravitation.' }
        ], hint: 'Gravitation → allgemeine Relativitätstheorie.' } },
    { title: 'Überlichtgeschwindigkeit',
      lines: ['Für $v > c$ wird $1 − v^2/c^2$ negativ', 'Dann ist $γ$ nicht reell', 'Man kann $v > c$ einsetzen und erhält eine endliche Zeitdilatation'], wrong: 2,
      hint: 'Was macht die Wurzel aus einer negativen Zahl?',
      reason: { q: 'Warum ist die markierte Aussage falsch?',
        opts: [
          { t: 'Weil unter der Wurzel eine negative Zahl steht – $γ$ ist nicht reell.', ok: true, why: 'Richtig. Für $v > c$ ist $1 − v^2/c^2 < 0$. Die Wurzel ist nicht reell, also gibt es keine sinnvolle Zeitdilatation. Überlichtgeschwindigkeit ist kein gültiges Inertialsystem.' },
          { t: 'Weil $γ$ dann kleiner als 1 wird und die bewegte Uhr deshalb schneller geht.', why: 'Nein, $γ$ wird nicht reell. „Kleiner als 1“ wäre noch etwas anderes.' },
          { t: 'Weil $c$ dann größer wird.', why: '$c$ ist eine Naturkonstante und bleibt $3·10^8$ m/s.' }
        ], hint: 'Unter der Wurzel steht $1 − v^2/c^2$.' } },
    { title: 'Eigenzeit beim falschen Beobachter',
      lines: ['Die Eigenzeit misst die Uhr im eigenen Ruhesystem', 'Für wen sich die Uhr bewegt, der misst die längere Zeit', 'Die Eigenzeit misst der Beobachter, relativ zu dem sich die Uhr bewegt'], wrong: 2,
      hint: 'Eigenzeit: eine Uhr, beide Ereignisse am selben Ort.',
      reason: { q: 'Warum ist die markierte Aussage falsch?',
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

  registerMode('w2', 'errors', (root, ctx) => {
    let idx = 0, mistakes = 0;
    const saved = Store.data.parts['w2/errors'] || {};
    if (!ctx.done() && Number.isInteger(saved.i)) { idx = Math.min(saved.i, ITEMS.length); mistakes = saved.mistakes || 0; }
    if (ctx.done()) idx = ITEMS.length;

    const head = h('div', { class: 'sheet lined stack-s' });
    const cardSlot = h('div');
    const reasonSlot = h('div');
    const nextSlot = h('div');
    root.append(
      profSays('In jeder Karte ist **genau eine** Zeile falsch. Tippe zuerst die falsche Zeile an – dann begründe, warum sie falsch ist. Manche Fehler stammen direkt aus der Mitschrift.', { scale: 2 }),
      head, cardSlot, reasonSlot, nextSlot,
      why('**Fehler finden ist lernen.** Die häufigsten Stolperfallen: fehlende Quadrate ($d = e^2 − s^2$), falsche Richtung von $γ$ ($Δt\'\' = Δt\'/γ$), $L = L_0·γ$, Kontraktion quer zur Bewegung und die Eigenzeit beim falschen Beobachter. Wer diese fünf erkennt, hat viel gewonnen.', 'Die fünf Klassiker')
    );

    function persist() {
      Store.data.parts['w2/errors'] = { i: idx, mistakes };
      Store.save();
    }

    function show() {
      head.innerHTML = ''; cardSlot.innerHTML = ''; reasonSlot.innerHTML = ''; nextSlot.innerHTML = '';
      if (idx >= ITEMS.length) {
        head.append(h('div', { class: 'row' }, h('h2', { class: 'ink' }, 'Alle Fehler gefunden!'), h('span', { class: 'pixel' }, mistakes ? `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'}` : 'ohne Fehler')));
        ctx.setHelp({ task: 'Fehlerjagd: alle Karten geschafft.', answer: '', feedback: '' });
        return;
      }
      const I = ITEMS[idx];
      head.append(h('div', { class: 'row' }, h('span', { class: 'pixel red' }, `Karte ${idx + 1}/${ITEMS.length}`), h('h3', {}, I.title)),
        h('p', { class: 'muted' }, 'Wo steckt der Fehler? Tippe die falsche Zeile an.'));
      ctx.setHelp({ task: `Fehlerjagd: ${I.title}. Welche Zeile ist falsch? ${I.lines.map(plain).join(' / ')}`, answer: '', feedback: '' });
      const list = h('div', { class: 'err-lines' });
      let found = false;
      // Zeilen gemischt anzeigen, damit die falsche nicht immer an derselben Stelle steht
      shuffle(I.lines.map((_, i) => i)).forEach(i => {
        const line = I.lines[i];
        const b = h('button', { class: 'err-line', type: 'button', html: rich(line) });
        b.addEventListener('click', () => {
          if (found) return;
          if (i === I.wrong) {
            found = true;
            b.classList.add('ok');
            $$('.err-line', list).forEach(x => { x.disabled = true; if (x !== b) x.classList.add('dim'); });
            Sound.play('ok');
            reasonSlot.innerHTML = '';
            reasonSlot.append(h('div', { class: 'fb' }, h('div', { class: 'fb-h' }, 'Richtig markiert!'), h('div', { html: rich('Jetzt begründen: Warum ist diese Zeile falsch?') })));
            showReason(I);
          } else {
            mistakes++; persist();
            b.classList.add('bad'); b.disabled = true;
            Sound.play('no');
            const okWhy = (LINE_OK[ITEMS.indexOf(I)] || [])[i] || '';
            ctx.setHelp({ answer: plain(line), feedback: `Diese Zeile ist richtig. ${plain(okWhy)} ${plain(I.hint)}` });
            const fb = feedback(false, { title: 'Diese Zeile stimmt.', reason: okWhy, hint: I.hint });
            reasonSlot.innerHTML = '';
            reasonSlot.append(fb);
          }
        });
        list.append(b);
      });
      cardSlot.append(h('div', { class: 'sheet stack-s' }, list));
      cardSlot.append(h('p', { class: 'muted', html: rich('Kontrollfrage: **Relativ zu wem bewegt sich die Uhr? Der misst die längere Zeit.**') }));
    }

    function showReason(I) {
      reasonSlot.innerHTML = '';
      reasonSlot.append(mcq({
        q: I.reason.q, label: 'Begründung', opts: I.reason.opts, hint: I.reason.hint,
        onDone: (first, m) => {
          mistakes += m; persist();
          nextSlot.innerHTML = '';
          nextSlot.append(h('button', {
            class: 'btn primary', onclick: () => {
              idx++; persist();
              if (idx >= ITEMS.length && !ctx.done()) {
                ctx.finish(starsFrom(mistakes, 1, 4), `Fehlerjagd geschafft! ${mistakes ? mistakes + ' Fehlversuch(e).' : 'Alle Fehler auf Anhieb gefunden.'} Die Stolperfallen kennst du jetzt.`);
                Progress.clearPart('w2', 'errors');
              }
              show();
            }
          }, idx === ITEMS.length - 1 ? 'Fertig' : 'Nächste Karte'));
          nextSlot.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
        }
      }));
    }

    show();
  });
})();
