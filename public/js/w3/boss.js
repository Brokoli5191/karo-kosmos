'use strict';
/* =====================================================================
   Welt 3 · Modus 8: Boss – Schularbeit
   Teil A Multiple Choice (je 1 P), Teil B Rechnen (je 2 P),
   Teil C Profi-Check ordnen (6 P), Teil D Erklären (je 3 P).
   Wiederholung aus Welt 1–2: 3 MC + 2 Rechnungen = 7 von 35 P (20 %).
   Eine Aufgabe pro Screen, freies Blättern, beliebig oft wiederholbar.
   ===================================================================== */
(() => {
  const MC = [
    { world: 'w3', mode: 'comic', q: 'Wann sind zwei Ereignisse an verschiedenen Orten in einem Inertialsystem (IS) **gleichzeitig**?',
      opts: [
        { t: 'Wenn synchronisierte Uhren dieses IS an beiden Orten dieselbe Zeit zeigen.', ok: true, why: 'Das ist die Definition. Jede Uhr steht direkt beim Ereignis, es gibt keine Laufzeit.' },
        { t: 'Wenn ein Beobachter das Licht beider Ereignisse im selben Moment sieht.', why: 'Sehen ist Vergangenheit: Wer näher dran ist, sieht früher. Erst die Laufzeit abziehen.' },
        { t: 'Wenn sie in jedem beliebigen IS gleichzeitig sind, egal wie schnell es fliegt.', why: 'Das gilt nur für Ereignisse am selben Ort. An verschiedenen Orten ist Gleichzeitigkeit relativ.' }
      ], hint: 'Gleichzeitigkeit braucht Uhren an beiden Orten.' },
    { world: 'w3', mode: 'lamp', q: 'Eine Lampe in der Mitte eines fahrenden Zuges blitzt einmal. Welche Zugwand trifft das Licht **im Bahnsteigsystem** zuerst?',
      opts: [
        { t: 'Die hintere – sie fährt dem Licht entgegen, die vordere fährt ihm davon.', ok: true, why: 'Licht hat in beide Richtungen $c$, die hintere Wand kommt ihm entgegen, die vordere flieht.' },
        { t: 'Beide gleichzeitig, denn die Lampe hängt genau in der Mitte des ganzen Zuges.', why: 'Das gilt im Zugsystem. Im Bahnsteigsystem bewegen sich die Wände, während das Licht unterwegs ist.' },
        { t: 'Die vordere – das Licht bekommt nach vorne die Zuggeschwindigkeit dazu.', why: 'Postulat 2: Licht hat in jedem IS $c$, es gibt kein $c + v$.' }
      ], hint: 'Welche Wand kommt dem Licht entgegen?' },
    { world: 'w3', mode: 'comic', q: 'Zwei Blitze schlagen an den beiden Enden eines fahrenden Zuges ein, im Bahnsteigsystem gleichzeitig. Was gilt **im Zugsystem**?',
      opts: [
        { t: 'Der vordere Blitz schlug früher ein als der hintere.', ok: true, why: 'Zweistein in der Zugmitte empfängt das vordere Licht zuerst. In seinem System ruht er, die Wege sind gleich lang ($L_0/2$), Licht hat in beide Richtungen $c$ ⇒ vorne früher.' },
        { t: 'Beide schlugen gleichzeitig ein, man fährt nur dem Licht entgegen.', why: 'Das ist die Bahnsteig-Sicht. Im Zugsystem ruht der Zug und fährt nirgendwohin.' },
        { t: 'Der hintere Blitz schlug früher ein als der vordere.', why: 'Das vordere Licht kommt in der Zugmitte zuerst an – bei gleichen Wegen war vorne früher.' }
      ], hint: 'Im Zugsystem ruht der Zug; welches Licht kommt in der Mitte zuerst an?' },
    { world: 'w3', mode: 'clocks', q: 'Uhren in einem fahrenden Zug sind im Zugsystem synchronisiert. Welche zeigt **im Bahnsteigsystem** (im selben Bahnsteig-Moment abgelesen) mehr an?',
      opts: [
        { t: 'Die hintere Uhr: Hintere Uhren gehen vor, vordere gehen nach.', ok: true, why: 'Mitschrift: „Hintere Uhren gehen vor, vordere gehen nach.“ Der Vorsprung beträgt $v·L_0/c^2$ (Bonus-Formel).' },
        { t: 'Die vordere Uhr, weil sie in Fahrtrichtung ganz vorne im Zug mitfährt.', why: 'Umgekehrt: Die vordere fährt dem Synchronisier-Licht davon und geht nach.' },
        { t: 'Keine, denn im Zug sind sie ja korrekt synchronisiert.', why: 'Synchron **im Zugsystem**. Im Bahnsteigsystem nicht – und trotzdem ist keine falsch gestellt.' }
      ], hint: 'Mitschrift: hintere Uhren …' },
    { world: 'w3', mode: 'order', q: 'Zwei Ereignisse haben den Abstand $Δx$ und den Zeitabstand $Δt$. Wann kann ihre Reihenfolge vom IS abhängen?',
      opts: [
        { t: 'Nur wenn $Δx > c·Δt$, also kein Signal rechtzeitig ankommt.', ok: true, why: 'Dann kann kein Signal von einem zum anderen. Bei $Δx ≤ c·Δt$ ist die Reihenfolge fix.' },
        { t: 'Bei allen Paaren, wenn das IS nur schnell genug unterwegs ist.', why: 'Ursache und Wirkung können nie tauschen. Dafür bräuchte man ein IS mit $v ≥ c$.' },
        { t: 'Nur wenn $Δx < c·Δt$, also ein Signal rechtzeitig ankommt.', why: 'Das ist der Fall, in dem Ursache-Wirkung möglich ist – die Reihenfolge ist fix.' }
      ], hint: 'Kann ein Signal mit höchstens $c$ von A nach B?' },
    { world: 'w1', mode: 'sorter', q: 'Welche Aussage sorgt dafür, dass in **jedem** IS ein Lichtblitz aus der Mitte zwei Uhren, die in diesem IS ruhen, gleichzeitig erreicht?',
      opts: [
        { t: 'Licht hat in jedem IS in jede Richtung dieselbe Geschwindigkeit $c$ (Postulat 2).', ok: true, why: 'Genau. Gleich lange Wege und in jede Richtung dieselbe Geschwindigkeit $c$ ⇒ gleiche Laufzeit. Darum funktioniert die Einstein-Synchronisation in jedem IS.' },
        { t: 'Die Naturgesetze gelten in allen Inertialsystemen genau gleich (Postulat 1).', why: 'Das stimmt, sagt aber allein nichts darüber, wie schnell Licht in jede Richtung läuft. Das legt erst Postulat 2 fest.' },
        { t: 'Licht breitet sich in einem ruhenden Äther aus, der alle Inertialsysteme durchdringt.', why: 'Einen Äther gibt es nicht, das zeigt der Michelson-Morley-Versuch (Welt 1). Gäbe es ihn, wäre Licht nur in seinem Ruhesystem in jede Richtung gleich schnell.' }
      ], hint: 'Was muss für die Lichtgeschwindigkeit gelten, damit gleich lange Wege gleich lange dauern?' },
    { world: 'w2', mode: 'eigenzeit', q: 'Eine Uhr fliegt an einer Beobachterin vorbei. Wer misst die **Eigenzeit** dieser Uhr?',
      opts: [
        { t: 'Die Uhr selbst in ihrem Ruhesystem – beide Ticks am selben Ort.', ok: true, why: 'Eigenzeit ist immer die kleinste gemessene Zeit.' },
        { t: 'Die Beobachterin, relativ zu der sich die Uhr bewegt.', why: 'Sie misst $Δt = γ·Δt_0$ – die längere Zeit.' },
        { t: 'Beide messen dieselbe Zeit, weil die Uhr ja gleichförmig vorbeifliegt.', why: '$Δt = γ·Δt_0$ mit $γ > 1$, sobald sich die Uhr bewegt.' }
      ], hint: 'Relativ zu wem bewegt sich die Uhr? Der misst die längere Zeit.' },
    { world: 'w2', mode: 'train', q: 'Warum braucht man zum Messen der Länge eines **fahrenden** Zuges den Begriff „gleichzeitig“?',
      opts: [
        { t: 'Anfang und Ende müssen zur selben Zeit markiert werden – und „gleichzeitig“ hängt vom IS ab.', ok: true, why: 'Genau. Darum messen Bahnhof und Zug verschiedene Längen, beide richtig.' },
        { t: 'Weil ein fahrender Zug auf Fotos verschwimmt und man nur Gleichzeitiges wirklich scharf sieht.', why: 'Kein optisches Problem: Es geht um die Zeitpunkte der Markierungen.' },
        { t: 'Braucht man nicht: Man legt einfach ein Lineal an den Zug, während er vorbeifährt.', why: 'Auch ein Lineal am Bahnsteig muss Anfang und Ende **gleichzeitig** ablesen – sonst ist der Zug inzwischen weitergefahren.' }
      ], hint: 'Der Zug fährt weiter, während man misst.' }
  ];

  const CALC = [
    { world: 'w3', mode: 'lamp', q: 'Ein Zug mit der Eigenlänge $L_0 = 150\\,\\text{m}$ fährt mit $v = 0{,}6\\,c$ ($γ = 1{,}25$) an einem Bahnsteig vorbei. In der Zugmitte blitzt eine Lampe. Um wie viele Nanosekunden trifft das Licht **im Bahnsteigsystem** die vordere Wand später als die hintere? ($c = 0{,}3\\,\\text{m/ns}$)', unit: 'ns', answer: 375, tol: 3,
      checks: [
        { test: v => Math.abs(v - 300) < 3, msg: '$300\\,\\text{ns}$ wäre der Vorsprung der hinteren Zuguhr, nicht der Unterschied der Treffer. Rechne die beiden Treffer im Bahnsteigsystem aus: Dort ist der Zug $L_0/γ$ lang.' },
        { test: v => Math.abs(v) < 1, msg: 'Null gilt im Zugsystem. Im Bahnsteigsystem fährt die hintere Wand dem Licht entgegen.' },
        { test: v => Math.abs(v - 500) < 3 || Math.abs(v - 125) < 2, msg: 'Das ist nur **ein** Zeitpunkt. Gefragt ist der Unterschied: vorne minus hinten.' },
        { test: v => Math.abs(v - 625) < 4, msg: 'Das ist die Summe. Gefragt ist der Unterschied.' }
      ], hint: 'Im Bahnsteigsystem ist der Zug $L = L_0/γ$ lang. Hinten: $\\frac{L/2}{c + v}$, vorne: $\\frac{L/2}{c − v}$.',
      solution: '$L = \\frac{150\\,\\text{m}}{1{,}25} = 120\\,\\text{m}$. Hinten: $\\frac{60\\,\\text{m}}{1{,}6·0{,}3\\,\\text{m/ns}} = 125\\,\\text{ns}$, vorne: $\\frac{60\\,\\text{m}}{0{,}4·0{,}3\\,\\text{m/ns}} = 500\\,\\text{ns}$. Unterschied: $500 − 125 = 375\\,\\text{ns}$ (Bonus-Formel: $γ·v·L_0/c^2$).' },
    { world: 'w3', mode: 'signal', q: 'Du stehst still am Bahnsteig. Ein Blitz schlägt $240\\,\\text{m}$ von dir entfernt ein. Deine Uhr zeigt $1000\\,\\text{ns}$, als du ihn siehst. Wann (Zeit auf deiner Uhr) schlug er ein? ($c = 0{,}3\\,\\text{m/ns}$)', unit: 'ns', answer: 200, tol: 2,
      checks: [
        { test: v => Math.abs(v - 1000) < 2, msg: 'Das ist die Zeit, zu der du den Blitz **siehst**. Zieh die Laufzeit des Lichts ab.' },
        { test: v => Math.abs(v - 1800) < 2, msg: 'Laufzeit **addiert** statt abgezogen: Das Licht war schon unterwegs, bevor du es gesehen hast.' },
        { test: v => Math.abs(v - 800) < 2, msg: 'Das ist nur die Laufzeit. Gefragt ist der Zeitpunkt des Einschlags: Uhrzeit beim Sehen minus Laufzeit.' }
      ], hint: 'Zeitpunkt des Einschlags = Uhrzeit beim Sehen minus Laufzeit $d/c$.',
      solution: '$t_L = \\frac{240\\,\\text{m}}{0{,}3\\,\\text{m/ns}} = 800\\,\\text{ns}$ (Laufzeit). Einschlag: $t_E = 1000\\,\\text{ns} − 800\\,\\text{ns} = 200\\,\\text{ns}$.' },
    { world: 'w3', mode: 'order', q: 'Zwei Ereignisse haben im Bahnsteigsystem den Abstand $Δx = 1200\\,\\text{m}$ und den Zeitabstand $Δt = 3\\,\\text{µs}$. Die Reihenfolge hängt vom IS ab. Mit welchem $v/c$ muss sich ein IS entlang der Verbindungslinie bewegen, damit beide darin gleichzeitig sind?', unit: '$c$', answer: .75, tol: .005,
      checks: [
        { test: v => Math.abs(v - 4 / 3) < .01, msg: 'Gestürzt: $\\frac{v}{c} = \\frac{c·Δt}{Δx}$. Außerdem muss $v < c$ sein.' },
        { test: v => Math.abs(v - 3) < .01, msg: 'Das ist $Δt$ in µs. Rechne erst $c·Δt = 900\\,\\text{m}$.' }
      ], hint: '$\\frac{v}{c} = \\frac{c·Δt}{Δx}$ mit $c = 300\\,\\text{m/µs}$.', solution: '$\\frac{v}{c} = \\frac{300\\,\\text{m/µs}·3\\,\\text{µs}}{1200\\,\\text{m}} = \\frac{900}{1200} = 0{,}75$' },
    { world: 'w3', mode: 'length', q: 'Ein Zug mit der Eigenlänge $L_0 = 200\\,\\text{m}$ fährt mit $v = 0{,}6\\,c$ ($γ = 1{,}25$) an einem Bahnhof vorbei. Der Bahnhof markiert Zuganfang und Zugende gleichzeitig (Bahnhofssystem) auf dem Bahnsteig. Wie weit liegen die beiden Markierungen **im Zugsystem** auseinander?', unit: 'm', answer: 128, tol: .5,
      checks: [
        { test: v => Math.abs(v - 160) < .5, msg: '$160\\,\\text{m}$ ist der Abstand im Bahnhofssystem. Für den Zug ist diese Bahnsteig-Strecke noch einmal um den Faktor $γ$ verkürzt.' },
        { test: v => Math.abs(v - 200) < .5, msg: 'Das ist die Eigenlänge des Zuges, nicht der Abstand der Marken.' }
      ], hint: 'Im Bahnhofssystem: $L = L_0/γ$. Für den Zug ist diese Bahnsteig-Strecke verkürzt: noch einmal durch $γ$.', solution: '$L = 200/1{,}25 = 160\\,\\text{m}$ (Bahnhof). Zug: $d = 160/1{,}25 = 128\\,\\text{m}$ (vorne $400\\,\\text{ns}$ früher markiert, die Marke wandert $72\\,\\text{m}$ zurück: $200 − 72 = 128$).' },
    { world: 'w2', mode: 'eigenzeit', q: 'Ein Raumschiff hat die Eigenlänge $60\\,\\text{m}$ und fliegt mit $0{,}8\\,c$ ($γ = 5/3$) an der Erde vorbei. Welche Länge misst man im Erdsystem?', unit: 'm', answer: 36, tol: .3,
      checks: [
        { test: v => Math.abs(v - 100) < .5, msg: 'Mal $γ$ ist die falsche Richtung: $L = L_0/γ$.' },
        { test: v => Math.abs(v - 60) < .3, msg: 'Das ist die Eigenlänge. Im Erdsystem bewegt sich das Schiff.' }
      ], hint: '$L = L_0/γ = 60·\\frac{3}{5}$', solution: '$L = 60\\,\\text{m}·\\frac{3}{5} = 36\\,\\text{m}$' },
    { world: 'w1', mode: 'comic', q: 'Klassisch (Galilei): Ein Zug fährt mit $v = 30\\,\\text{m/s}$, ein Ball wird mit $u\' = 10\\,\\text{m/s}$ relativ zum Zug nach vorne geworfen. Wie groß ist $u$, die Geschwindigkeit des Balls im Bahnsteigsystem?', unit: 'm/s', answer: 40, tol: .1,
      checks: [
        { test: v => Math.abs(v - 20) < .1, msg: 'Nach vorne geworfen: Die Geschwindigkeiten addieren sich, $u = u\' + v$.' }
      ], hint: '$u = u\' + v$', solution: '$u = 10\\,\\text{m/s} + 30\\,\\text{m/s} = 40\\,\\text{m/s}$. Für Licht gilt das **nicht** (Postulat 2).' }
  ];

  const PRO = [
    { t: '**Start:** Die Zuguhren sind im Zugsystem synchronisiert. Im Bahnsteigsystem geht die hintere um $200\\,\\text{ns}$ vor.', need: '' },
    { t: 'Bahnsteigsystem: Das Licht der Lampe trifft zuerst die hintere Wand, nach $83{,}3\\,\\text{ns}$.', need: 'Erst den Ausgangszustand der Uhren festhalten, dann die Treffer in zeitlicher Reihenfolge.' },
    { t: 'Danach trifft es die vordere Wand, nach $333{,}3\\,\\text{ns}$ – also $250\\,\\text{ns}$ später.', need: 'Der zweite Treffer kommt nach dem ersten.' },
    { t: 'In diesen $250\\,\\text{ns}$ läuft die bewegte vordere Uhr nur $250/1{,}25 = 200\\,\\text{ns}$ weiter.', need: 'Das Weiterlaufen der vorderen Uhr braucht die $250\\,\\text{ns}$ zwischen den beiden Treffern.' },
    { t: 'Damit holt sie genau ihren Rückstand von $200\\,\\text{ns}$ auf.', need: 'Aufholen kann sie erst, wenn klar ist, wie viel sie weiterläuft.' },
    { t: '**Ergebnis:** Beim Eintreffen zeigen beide Zuguhren denselben Wert ⇒ im Zug gleichzeitig.', need: 'Das Ergebnis steht am Schluss.' }
  ];
  const PRO_TASK = 'Ein Zug (Eigenlänge L0 = 100 m) fährt mit v = 0,6c (γ = 1,25) an einem Bahnsteig vorbei; in der Zugmitte blitzt eine Lampe. Im Zugsystem trifft das Licht beide Wände gleichzeitig, im Bahnsteigsystem hinten nach 83,3 ns und vorne nach 333,3 ns. Die Zuguhren an beiden Enden sind im Zugsystem synchronisiert. Bring die Schritte der Erklärung, warum „hinten früher“ (Bahnsteig) und „gleichzeitig“ (Zug) zusammenpassen, in die richtige Reihenfolge.';
  /* Teil C als Daten (Optionen für orderq): die Schularbeit und die Wiederholung (Welt 10) benutzen dasselbe Objekt */
  const PRO_Q = { world: 'w3', mode: 'clocks',
    q: 'Lampe in der Zugmitte, $L_0 = 100\\,\\text{m}$, $v = 0{,}6\\,c$: Bring den **Profi-Check** in die richtige Reihenfolge. Warum passen „hinten früher“ (Bahnsteigsystem) und „gleichzeitig“ (Zugsystem) zusammen?',
    steps: PRO, task: PRO_TASK, okTitle: 'Profi-Check vollständig!',
    needDefault: 'Jeder Schritt darf nur verwenden, was vorher schon dasteht. Beginn mit dem Uhrenvorsprung, dann die beiden Treffer in zeitlicher Reihenfolge.' };
  const proPts = m => (m === 0 ? 6 : m === 1 ? 4 : m === 2 ? 2 : 1);

  const EXPLAIN = [
    { world: 'w3', mode: 'lamp', id: 'e1', q: 'Erkläre mit einer Lampe in der Mitte eines fahrenden Zuges, warum Gleichzeitigkeit relativ ist.',
      keys: ['Zugsystem: Das Licht läuft nach vorne und hinten gleich weit mit $c$ ⇒ es trifft beide Enden gleichzeitig.', 'Bahnsteigsystem: Auch dort hat das Licht in beide Richtungen $c$ (Postulat 2).', 'Die hintere Wand fährt dem Licht entgegen, die vordere fährt ihm davon ⇒ hinten trifft es früher.', 'Beide IS synchronisieren mit ihrem eigenen Licht korrekt – keines hat falsch synchronisiert.', 'Also: Ob zwei Ereignisse an verschiedenen Orten gleichzeitig sind, hängt vom IS ab.'] },
    { world: 'w3', mode: 'signal', id: 'e2', q: 'Erkläre, warum die Relativität der Gleichzeitigkeit **kein** Laufzeit-Effekt ist.',
      keys: ['Was man sieht, ist schon vergangen – darum zieht man zuerst die Laufzeit $d/c$ ab.', 'Einstein (Bahnsteig) rechnet heraus: Beide Blitze waren gleichzeitig.', 'Zweistein (Zug) rechnet in seinem System ebenso korrekt: Der vordere Blitz war früher.', 'Der Unterschied bleibt also **nach** dem Herausrechnen bestehen.', 'Auch Uhren direkt am Ort der Ereignisse (keine Laufzeit) zeigen den Unterschied.'] },
    { world: 'w3', mode: 'order', id: 'e3', q: 'Kann ein schnelles IS die Reihenfolge von Ursache und Wirkung umdrehen? Begründe.',
      keys: ['Ursache und Wirkung sind durch ein Signal mit höchstens $c$ verbunden: $Δx ≤ c·Δt$.', 'Die Reihenfolge kann nur kippen, wenn $Δx > c·Δt$.', 'Dazu bräuchte es ein IS mit $v > c^2·Δt/Δx ≥ c$ – das gibt es nicht.', 'Also ist die Reihenfolge von Ursache und Wirkung in allen IS gleich.', 'Merksatz 2 der Mitschrift gilt deshalb nur für $Δx > c·Δt$.'] }
  ];

  const GRADES = [[87.5, 'Sehr gut (1)'], [75, 'Gut (2)'], [62.5, 'Befriedigend (3)'], [50, 'Genügend (4)'], [0, 'Nicht genügend (5)']];
  const TOTAL = MC.length * 1 + CALC.length * 2 + 6 + EXPLAIN.length * 3; // 35
  (globalThis.W3Q = globalThis.W3Q || {}).boss = { MC, CALC, PRO, PRO_Q, EXPLAIN, GRADES, TOTAL };

  registerMode('w3', 'boss', (root, ctx) => {
    const pts = {};
    const sv = Store.data.parts['w3/boss'] || {};
    const saved = sv.pts || {};
    const ek = Object.assign({}, sv.ek || {});
    // Fehlversuche je Aufgabe, sofort gespeichert: Nach dem Neuladen gibt es dafür nicht wieder volle Punkte
    const miss = Object.assign({}, sv.miss || {});
    const missOf = key => miss[key] || 0;
    const addMiss = key => d => { miss[key] = missOf(key) + d; persist(); };
    let ready = false, submitted = false;
    ctx.setHelp({ task: 'Übungsaufgaben zur Relativität der Gleichzeitigkeit (Lampe im Zug, Blitze, hintere Uhren gehen vor, Kausalität, Zuglänge), dazu Wiederholung von Postulaten, Eigenzeit und Längenkontraktion.', values: {} });
    const TASKS = [];
    const st = qSteps({ label: 'Aufgabe', total: MC.length + CALC.length + 1 + EXPLAIN.length, onShow: () => { if (ready) persist(); update(); } });
    const paper = h('div', { class: 'test-paper sheet' });
    paper.append(
      h('div', { class: 'test-head' },
        h('div', { class: 'pixel red' }, 'Schularbeit · Physik'),
        h('h2', {}, 'Relativität der Gleichzeitigkeit'),
        h('div', { class: 'test-meta' }, h('span', {}, 'Name: ', h('span', { class: 'hand-line' }, 'ich')), h('span', {}, 'Punkte: ', h('b', { class: 'pts-total' }, '0'), ' / ' + TOTAL))),
      h('p', { class: 'muted', html: rich('Eine Aufgabe pro Seite, blättern mit „Zurück“ und „Weiter“. Falsche Antworten werden erklärt, du darfst nochmal: Beim 1. Versuch gibt es volle Punkte, danach weniger. Am Ende abgeben.') }),
      st.el);
    const submit = h('button', { class: 'btn primary block', disabled: true }, 'Schularbeit abgeben');
    const status = h('p', { class: 'muted center' });
    const toOpen = h('button', { class: 'btn small', type: 'button', hidden: true }, 'Zur nächsten offenen Aufgabe');
    const result = h('div');

    function persist() {
      if (submitted) return; // nach der Abgabe ist der Zwischenstand leer (Wiederholung startet frisch)
      Store.data.parts['w3/boss'] = { pts: Object.assign({}, pts), ek: Object.assign({}, ek), miss: Object.assign({}, miss), at: Math.max(0, st.index) };
      Store.save();
    }
    function update() {
      const got = Object.values(pts).reduce((a, b) => a + (b || 0), 0);
      $('.pts-total', paper).textContent = fmt(got, 2);
      const open = TASKS.filter(t => pts[t.key] === undefined);
      submit.disabled = open.length > 0 || submitted;
      status.textContent = open.length
        ? `Noch ${open.length} Aufgabe${open.length === 1 ? '' : 'n'} offen${open.length <= 6 ? ': ' + open.map(t => t.n).join(', ') : ''}.`
        : 'Alles bearbeitet. Du kannst abgeben.';
      toOpen.hidden = !open.length || (open.length === 1 && open[0].n - 1 === st.index);
    }
    toOpen.addEventListener('click', () => {
      for (let k = 1; k <= TASKS.length; k++) { const j = (st.index + k) % TASKS.length; if (pts[TASKS[j].key] === undefined) { st.show(j); return; } }
    });
    function task(key, points, partLabel, card, mode, world = 'w3') {
      const badge = h('span', { class: 'pbox' }, `__ / ${fmt(points)} P`);
      const wrap = h('section', { class: 'task' }, h('div', { class: 'task-h' }, h('span', { class: 'tlabel' }, partLabel), badge), card);
      TASKS.push({ key, points, n: TASKS.length + 1, mode, world, wrap });
      wrap.setPts = (p, fresh = true) => {
        pts[key] = p;
        badge.textContent = `${fmt(p, 2)} / ${fmt(points)} P`;
        badge.classList.remove('full', 'part', 'zero');
        badge.classList.add(p >= points ? 'full' : p > 0 ? 'part' : 'zero');
        if (fresh) { persist(); st.refresh(); }
        update();
      };
      st.add(wrap);
      if (saved[key] !== undefined) wrap.setPts(saved[key], false);
      return wrap;
    }
    const was = key => saved[key] !== undefined;

    MC.forEach((m, i) => {
      let t;
      const key = 'mc' + i;
      const card = mcq({ q: m.q, opts: m.opts, hint: m.hint, done: was(key), onDone: () => t.setPts(missOf(key) === 0 ? 1 : missOf(key) === 1 ? .5 : 0) });
      askCtx(card, { lab: false }, false);
      if (!was(key)) W3Draw.liveMiss(card, addMiss(key));
      t = task('mc' + i, 1, 'Teil A · Multiple Choice', card, m.mode, m.world);
    });
    CALC.forEach((c, i) => {
      let t;
      const key = 'r' + i;
      const card = numq(Object.assign({}, c, { countReveal: false, done: was(key) ? (saved[key] === 0 ? 'shown' : true) : false,
        onDone: (first, mis, revealed) => t.setPts(revealed ? 0 : missOf(key) === 0 ? 2 : missOf(key) === 1 ? 1 : .5) }));
      askCtx(card, { lab: false }, false);
      if (!was(key)) W3Draw.liveMiss(card, addMiss(key));
      t = task('r' + i, 2, 'Teil B · Rechnen', card, c.mode, c.world);
    });
    {
      let t;
      const card = orderq({
        q: PRO_Q.q, steps: PRO_Q.steps, task: PRO_Q.task, done: was('p0'),
        okTitle: PRO_Q.okTitle, okText: () => `Richtig geordnet. ${proPts(missOf('p0'))} von 6 Punkten.`,
        needDefault: PRO_Q.needDefault,
        onMiss: () => addMiss('p0')(1),
        onSolved: () => t.setPts(proPts(missOf('p0')))
      });
      askCtx(card, { lab: false }, false);
      t = task('p0', 6, 'Teil C · Profi-Check ordnen', card, 'clocks', 'w3');
    }
    EXPLAIN.forEach((e, i) => {
      let t;
      const key = 'e' + i;
      const card = explainq({ q: e.q, keys: e.keys, id: 'w3-boss-' + e.id, score: (k, n) => Math.round(k / n * 3 * 10) / 10,
        done: was(key) ? { checked: ek[key] } : null,
        onRated: (p, sel) => { ek[key] = sel; t.setPts(p); } });
      askCtx(card, { lab: false }, false);
      t = task(key, 3, 'Teil D · Erklären', card, e.mode, e.world);
    });
    if (Number.isInteger(sv.at)) st.show(clamp(sv.at, 0, TASKS.length - 1), false);
    else { const firstOpen = TASKS.findIndex(t => pts[t.key] === undefined); st.show(firstOpen >= 0 ? firstOpen : 0, false); }
    ready = true;

    submit.addEventListener('click', () => {
      if (submitted) return;
      const got = Object.values(pts).reduce((a, b) => a + b, 0);
      const pct = bossPct(got, TOTAL);
      const grade = GRADES.find(g => pct >= g[0])[1];
      const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : 1;
      const weak = {};
      TASKS.forEach(T => { if (pts[T.key] < T.points) weak[T.world + '/' + T.mode] = (weak[T.world + '/' + T.mode] || 0) + 1; });
      result.innerHTML = '';
      result.append(h('div', { class: 'sheet stack grade-card', style: { position: 'relative' } },
        h('h2', {}, 'Ergebnis'),
        h('div', { class: 'big-num' }, `${fmt(got, 2)} / ${TOTAL} Punkte · ${bossPctText(pct)} %`),
        h('div', { class: 'grade pixel' }, grade),
        h('p', { class: 'muted' }, 'Notenschlüssel nur als Beispiel (87,5 / 75 / 62,5 / 50 %). Deine Lehrkraft legt ihren eigenen fest.'),
        Object.keys(weak).length ? h('div', { class: 'stack-s' }, h('span', { class: 'pixel' }, 'Zum Wiederholen:'),
          h('div', { class: 'row' }, ...Object.keys(weak).map(k => {
            const [w, m] = k.split('/');
            const world = WORLDS[w];
            const mode = world && world.modes.find(x => x.id === m);
            return h('button', { class: 'btn small', onclick: () => Router.go(w + '-' + m) }, `Welt ${world ? world.num : w.slice(1)}: ${mode ? mode.title : m}`);
          }))) : h('p', {}, 'Keine Schwachstellen. Stark!')));
      const stp = h('div', { class: 'stamp stay' + (pct >= 50 ? '' : ' no') }, h('span', { class: 'stamp-ink' }, pct >= 50 ? grade.split(' (')[0].toUpperCase() : 'NOCHMAL!'));
      $('.grade-card', result).append(stp);
      submitted = true;
      submit.disabled = true;
      toOpen.hidden = true;
      Progress.clearPart('w3', 'boss');
      ctx.finish(stars, `Schularbeit abgegeben: ${fmt(got, 2)} von ${TOTAL} Punkten (${grade}). Der Spickzettel ist jetzt freigeschaltet.`);
      result.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
    });

    root.append(h('div', { class: 'w3-rail', 'aria-hidden': 'true' }), paper, status, h('div', { class: 'row', style: { justifyContent: 'center' } }, toOpen), submit, result);
    update();
  });

  /* Wiederholung (Welt 10): Stoff der Welt 3 (world/mode bleiben); die Wiederholung aus Welt 1 und 2 melden diese Welten selbst */
  const own = x => x.world === 'w3';
  if (typeof registerReview === 'function') registerReview('w3', { mcq: MC.filter(own), num: CALC.filter(own), order: [PRO_Q], explain: EXPLAIN.filter(own) });
})();
