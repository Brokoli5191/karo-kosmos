'use strict';
/* =====================================================================
   Welt 3 · Modus 7: Fehlerjagd
   In jeder Karte ist genau eine Zeile falsch (an gemischter Stelle).
   Erst die Zeile antippen, dann begründen. Jede Zeile hat ihre eigene
   Begründung. Beide Merksätze der Mitschrift (IMG_45846) kommen hier in
   ihrer Originalform vor – und werden korrigiert.
   ===================================================================== */
(() => {
  const D = W3Draw;
  const LAMP = 'Eine Lampe hängt genau in der Mitte eines Zuges (Eigenlänge L0 = 100 m), der mit v = 0,6c (γ = 1,25) an einem Bahnsteig vorbeifährt; sie blitzt einmal. Betrachtet im Bahnsteigsystem.';
  const ITEMS = [
    { title: 'Merksatz 1 der Mitschrift',
      scene: 'Aussagen zur Gleichzeitigkeit zweier Ereignisse in verschiedenen Inertialsystemen (IS), teils aus einer Physik-Mitschrift.',
      lines: ['Mitschrift (IMG_45843): „Alles, was man sieht, ist in der Vergangenheit passiert.“', 'Gleichzeitig heißt: Synchronisierte Uhren dieses IS zeigen an beiden Orten dieselbe Zeit.', 'Mitschrift (IMG_45846): „Wenn 2 Ereignisse in einem IS gleichzeitig sind, dann sind sie in keinem anderen IS gleichzeitig.“'], wrong: 2,
      ok: ['Stimmt: Licht braucht Zeit. Was beim Auge ankommt, ist schon passiert – darum zieht man zuerst die Laufzeit ab.', 'Stimmt: Das ist die Definition der Gleichzeitigkeit in einem IS. Jede Uhr steht direkt beim Ereignis.', null],
      hint: 'Denk an zwei Ereignisse am selben Ort – und an ein IS, das sich quer zur Verbindungslinie bewegt.',
      reason: { q: 'Was ist an diesem Merksatz falsch?',
        opts: [
          { t: 'Zu absolut: Er gilt nur für **verschiedene Orte** und ein IS, dessen Bewegung einen Anteil **entlang ihrer Verbindungslinie** hat.', ok: true, why: 'Genau. Ausnahmen: Am **selben Ort** ist es dasselbe Ereignis – gleichzeitig in jedem IS. Bewegt sich das IS **genau quer** zur Verbindungslinie, bleiben die Ereignisse gleichzeitig. Schon ein Anteil der Bewegung entlang der Linie macht sie ungleichzeitig, auch bei schräger Bewegung.' },
          { t: 'Er ist falsch, weil Gleichzeitigkeit absolut ist: Was in einem IS gleichzeitig ist, ist es auch in jedem anderen.', why: 'Nein: Die Lampe im Zug zeigt es – im Zug gleichzeitig, am Bahnsteig nicht.' },
          { t: 'Er gilt nur für Lichtsignale; für Blitze oder Schüsse stimmt er nicht, weil die keine Lichtgeschwindigkeit haben.', why: 'Es geht um **Ereignisse** (wo und wann etwas passiert), egal welche. Entscheidend sind Ort und Bewegungsrichtung, nicht die Art des Ereignisses.' }
        ], hint: 'Wann bleiben Ereignisse in jedem IS gleichzeitig?' } },
    { title: 'Merksatz 2 der Mitschrift',
      scene: 'Aussagen zur Gleichzeitigkeit und zur Reihenfolge zweier Ereignisse (Abstand Δx, Zeitabstand Δt) in verschiedenen Inertialsystemen (IS), teils aus einer Physik-Mitschrift.',
      lines: ['Mitschrift (IMG_45848): „Vorne wurde früher markiert als hinten.“ (im Zugsystem, wenn der Bahnhof gleichzeitig markiert)', 'Mitschrift (IMG_45846): „Sind 2 Ereignisse in einem IS nicht gleichzeitig, dann sind sie in mind. einem IS gleichzeitig.“', 'Ist $Δx ≤ c·Δt$, ist die Reihenfolge in allen IS gleich.'], wrong: 1,
      ok: ['Stimmt: Markiert der Bahnhof gleichzeitig, passiert die Markierung vorne in Zugzeit früher (hintere Uhren gehen vor).', null, 'Stimmt: Dann kann ein Signal mit höchstens $c$ das eine Ereignis mit dem anderen verbinden – kein IS kippt die Reihenfolge.'],
      hint: 'Schuss und Treffer sind nicht gleichzeitig. Gibt es ein IS, in dem sie es sind?',
      reason: { q: 'Was ist an diesem Merksatz falsch?',
        opts: [
          { t: 'Er gilt nur, wenn $Δx > c·Δt$ – wenn also kein Signal mit höchstens $c$ von einem Ereignis zum anderen kommt.', ok: true, why: 'Genau. Dann bewegt sich das passende IS mit $v = c^2·Δt/Δx$. Ist $Δx ≤ c·Δt$, ist die Reihenfolge in allen IS gleich, und kein IS macht die Ereignisse gleichzeitig. Ursache kommt immer vor Wirkung.' },
          { t: 'Er ist immer falsch: Was in einem einzigen IS nicht gleichzeitig ist, ist auch in keinem anderen IS gleichzeitig.', why: 'Für $Δx > c·Δt$ gibt es sehr wohl ein IS, in dem beide gleichzeitig sind (z. B. $300\\,\\text{m}$, $0{,}5\\,\\text{µs}$ ⇒ $v = 0{,}5\\,c$).' },
          { t: 'Er stimmt immer – man muss nur schnell genug fliegen, notfalls auch schneller als das Licht.', why: 'Kein IS ist so schnell wie Licht oder schneller. Genau deshalb gilt der Satz für $Δx ≤ c·Δt$ nicht.' }
        ], hint: 'Vergleich $Δx$ mit $c·Δt$.' } },
    { title: 'Laufzeit oder echt?',
      scene: 'Zwei Beobachter in verschiedenen Inertialsystemen (am Bahnsteig und im Zug) beurteilen, ob zwei Blitzeinschläge gleichzeitig waren, und rechnen dabei die Laufzeit des Lichts heraus.',
      lines: ['Alles, was man sieht, ist in der Vergangenheit passiert.', 'Beide Beobachter rechnen die Signallaufzeit heraus und urteilen trotzdem verschieden.', 'Die Relativität der Gleichzeitigkeit ist nur ein Laufzeit-Effekt.'], wrong: 2,
      ok: ['Stimmt: Licht braucht Zeit bis zum Auge. Was man sieht, ist schon passiert.', 'Stimmt: Einstein und Zweistein rechnen beide korrekt heraus – der Unterschied bleibt.', null],
      hint: 'Uhren direkt am Ort der Ereignisse brauchen keine Laufzeitkorrektur.',
      reason: { q: 'Warum ist „nur ein Laufzeit-Effekt“ falsch?',
        opts: [
          { t: 'Weil der Unterschied **nach** dem Herausrechnen der Laufzeit bestehen bleibt.', ok: true, why: 'Genau. Einstein und Zweistein rechnen beide korrekt die Laufzeit heraus – und urteilen trotzdem verschieden. Und Uhren direkt am Ort der Ereignisse zeigen den Unterschied auch ohne jede Laufzeit.' },
          { t: 'Weil Licht unendlich schnell ist und es deshalb gar keine Laufzeit gibt.', why: 'Licht braucht Zeit ($0{,}3\\,\\text{m/ns}$). Gerade deshalb muss man die Laufzeit abziehen – und danach bleibt der Unterschied trotzdem.' },
          { t: 'Weil man Laufzeiten nie genau berechnen kann und das Urteil deshalb offen bleibt.', why: 'Doch: Laufzeit $= d/c$, man rechnet sie heraus – danach ist das Urteil eindeutig, nur eben je IS verschieden.' }
        ], hint: 'Was bleibt übrig, wenn die Laufzeit schon abgezogen ist?' } },
    { title: 'Ursache und Wirkung',
      scene: 'Ursache und Wirkung (z. B. Schuss und Treffer) sind zwei Ereignisse mit Abstand Δx und Zeitabstand Δt, verbunden durch ein Signal, das höchstens mit Lichtgeschwindigkeit c läuft.',
      lines: ['Bei Ursache und Wirkung gilt $Δx ≤ c·Δt$.', '„Schnell genug, und Ursache und Wirkung tauschen.“', 'Kein IS ist so schnell wie Licht.'], wrong: 1,
      ok: ['Stimmt: Ein Signal mit höchstens $c$ legt in $Δt$ höchstens $c·Δt$ zurück – und es muss $Δx$ schaffen.', null, 'Stimmt: Jedes IS hat $v < c$. Zum Kippen der Reihenfolge bräuchte man $v ≥ c$.'],
      hint: 'Mit welchem $v$ müsste man fliegen, damit die Reihenfolge kippt?',
      reason: { m: 'errors', q: 'Warum können Ursache und Wirkung in keinem IS tauschen?',
        opts: [
          { t: 'Dafür bräuchte es $Δx > c·Δt$. Ursache und Wirkung verbindet aber ein Signal mit höchstens $c$.', ok: true, why: 'Genau. Zum Kippen bräuchte man ein IS mit $v > c^2·Δt/Δx ≥ c$. Das gibt es nicht. Ursache kommt immer vor Wirkung.' },
          { t: 'Weil Ursache und Wirkung immer am selben Ort passieren und dann einfach gar nichts kippen kann.', why: 'Nicht unbedingt: Schuss und Treffer sind an verschiedenen Orten. Entscheidend ist $Δx ≤ c·Δt$.' },
          { t: 'Weil die Zeit absolut ist und für alle Beobachter in derselben Reihenfolge abläuft.', why: 'Zeit ist nicht absolut – aber die Reihenfolge von Ereignissen, die ein Signal verbinden kann, ist es.' }
        ], hint: 'Kann ein Signal (höchstens $c$) von der Ursache zur Wirkung?' } },
    { title: 'Selber Ort',
      scene: 'Gleichzeitigkeit von Ereignissen am selben Ort und an verschiedenen Orten, betrachtet in verschiedenen Inertialsystemen (IS).',
      lines: ['Zwei Züge stoßen zusammen: Das ist ein einziges Ereignis.', 'Zwei Ereignisse, die am selben Ort gleichzeitig passieren, können in einem anderen IS ungleichzeitig sein.', 'Relativ ist nur die Gleichzeitigkeit von Ereignissen an verschiedenen Orten.'], wrong: 1,
      ok: ['Stimmt: Der Zusammenstoß findet statt oder nicht – darüber sind sich alle IS einig.', null, 'Stimmt: Einen Zeitversatz zwischen zwei IS gibt es nur, wenn die Ereignisse entlang der Bewegung auseinanderliegen; am selben Ort gibt es keinen.'],
      hint: 'Zwei Ereignisse am selben Ort zur selben Zeit – wie viele Ereignisse sind das?',
      reason: { q: 'Warum ist diese Aussage falsch?',
        opts: [
          { t: 'Am selben Ort zur selben Zeit ist **dasselbe Ereignis** – gleichzeitig in jedem IS.', ok: true, why: 'Genau. Ein Zusammenstoß findet statt oder nicht – darüber sind sich alle IS einig. Ein Zeitversatz zwischen zwei IS entsteht nur zwischen Ereignissen an verschiedenen Orten.' },
          { t: 'Weil es an einem einzigen Ort gar keine Zeit gibt, die man messen könnte.', why: 'Es gibt dort Zeit – aber zwei Ereignisse am selben Ort zur selben Zeit fallen zusammen.' },
          { t: 'Weil zwei Dinge nie am selben Ort sein können, auch nicht für einen Augenblick.', why: 'Doch: Beim Zusammenstoß sind beide Züge am selben Ort. Das ist dann ein einziges Ereignis.' }
        ], hint: 'Kann ein anderes IS einen Zusammenstoß in zwei getrennte Ereignisse zerlegen?' } },
    { title: 'Zuguhren',
      scene: 'Uhren in einem fahrenden Zug wurden im Zugsystem nach Einstein (Lichtblitz aus der Mitte) synchronisiert und werden im Bahnsteigsystem beurteilt.',
      lines: ['Die Zuguhren sind im Zugsystem mit Licht aus der Mitte synchronisiert.', 'Im Bahnsteigsystem zeigen die Zuguhren gleichzeitig verschiedene Werte.', 'Die Zuguhren sind falsch gestellt.'], wrong: 2,
      ok: ['Stimmt: So werden Uhren in einem IS gestellt (Einstein-Synchronisation).', 'Stimmt: Hintere Uhren gehen vor, vordere gehen nach – im selben Bahnsteig-Moment abgelesen.', null],
      hint: 'Wer hat die Zuguhren synchronisiert – und mit welchem Licht?',
      reason: { q: 'Warum sind die Zuguhren **richtig** gestellt?',
        opts: [
          { t: 'Im Zug sind sie korrekt synchron; für den Zug sind dafür die Bahnsteig-Uhren versetzt.', ok: true, why: 'Genau. Jedes IS synchronisiert korrekt mit seinem eigenen Licht (Postulat 2). Keines ist falsch – sie verstehen „gleichzeitig“ verschieden.' },
          { t: 'Weil Zuguhren moderner und genauer sind als die Uhren, die am Bahnsteig hängen.', why: 'Genauigkeit ist nicht das Thema. Beide Uhrensätze sind gleich gut.' },
          { t: 'Weil der Zug in Wahrheit ruht und sich nur der Bahnsteig mit allen Uhren an ihm vorbeibewegt.', why: 'Nur im Zugsystem ruht der Zug. Im Bahnsteigsystem fährt er – beide Beschreibungen sind gleichberechtigt (Postulat 1).' }
        ], hint: 'Postulat 2 gilt in jedem IS.' } },
    { title: 'Welche Uhr geht vor?',
      scene: 'Zuguhren (Abstand L0 im Zugsystem), im Zugsystem synchronisiert, werden im Bahnsteigsystem im selben Moment abgelesen; der Zug fährt mit v.',
      lines: ['Im Bahnsteigsystem geht die vordere Zuguhr vor.', 'Im Bahnsteigsystem geht die hintere Zuguhr um $v·L_0/c^2$ vor (Bonus-Formel).', 'Bei $100\\,\\text{m}$ Abstand und $0{,}6\\,c$ sind das $200\\,\\text{ns}$.'], wrong: 0,
      ok: [null, 'Stimmt: Das ist der Vorsprung der hinteren Uhr (Bonus-Formel, $L_0$ = Abstand im Zugsystem).', 'Stimmt: $\\frac{0{,}6·100\\,\\text{m}}{3·10^8\\,\\text{m/s}} = 2·10^{−7}\\,\\text{s} = 200\\,\\text{ns}$.'],
      hint: 'Mitschrift: „Hintere Uhren gehen vor, vordere gehen nach.“',
      reason: { q: 'Warum geht im Bahnsteigsystem die **hintere** Uhr vor?',
        opts: [
          { t: 'Sie fährt dem Synchronisier-Licht entgegen, wird früher gestellt und läuft danach schon weiter.', ok: true, why: 'Genau. Die vordere flieht vor dem Licht und wird später gestellt. Darum: **hintere Uhren gehen vor, vordere gehen nach.**' },
          { t: 'Weil das Licht der hinteren Uhr den Bahnsteig früher erreicht und man sie deshalb früher sieht.', why: 'Das wäre Sehen, nicht Messen. Hier liest man direkt neben jeder Uhr ab, ohne Laufzeit – und trotzdem geht die hintere vor.' },
          { t: 'Weil die hintere Uhr schneller läuft als die vordere, solange der Zug gleichmäßig fährt.', why: 'Beide Zuguhren laufen gleich schnell (beide im Bahnsteigsystem um den Faktor $γ$ langsamer). Der Unterschied ist ein fester Versatz aus der Synchronisation.' }
        ], hint: 'Welche Uhr kommt dem Synchronisier-Licht im Bahnsteigsystem entgegen?' } },
    { title: 'Quer zur Bewegung',
      scene: 'Zwei Ereignisse sind in einem IS gleichzeitig; ein anderes IS bewegt sich entweder entlang oder quer zur Verbindungslinie der beiden Ereignisorte.',
      lines: ['Gleichzeitigkeit kippt nur, wenn die Bewegung des anderen IS einen Anteil entlang der Verbindungslinie hat.', 'Quer zur Bewegung wird Gleichzeitigkeit auch relativ.', 'Quer zur Bewegung gibt es auch keine Längenkontraktion.'], wrong: 1,
      ok: ['Stimmt: Nur ein Abstand entlang der Bewegung erzeugt einen Zeitversatz – schon ein Anteil der Bewegung entlang der Linie reicht.', null, 'Stimmt: Wie die Gleichzeitigkeit betrifft auch die Längenkontraktion nur die Richtung der Bewegung.'],
      hint: 'Zwei Lampen links und rechts vom Gleis, genau quer zur Fahrtrichtung, blitzen gleichzeitig. Gilt das auch im Zugsystem?',
      reason: { m: 'errors', q: 'Warum bleibt Gleichzeitigkeit bei Bewegung quer zur Verbindungslinie erhalten?',
        opts: [
          { t: 'Nur der Abstand entlang der Bewegung zählt – und der ist bei quer liegenden Orten null.', ok: true, why: 'Genau. Zwei Lampen links und rechts am Gleis, die gleichzeitig blitzen, blitzen auch für den Zug gleichzeitig. Genau wie die Längenkontraktion wirkt der Effekt nur in Bewegungsrichtung.' },
          { t: 'Weil quer zur Bewegung kein Licht laufen kann und man dort deshalb nichts synchronisieren muss.', why: 'Licht läuft in jede Richtung. Entscheidend ist der Abstand **entlang** der Bewegung.' },
          { t: 'Weil quer zur Bewegung die Zeit stillsteht und sich deshalb an der Reihenfolge nichts ändert.', why: 'Die Zeit steht nirgends still. Quer zur Bewegung entsteht nur kein Zeitversatz.' }
        ], hint: 'Welcher Abstand erzeugt den Zeitversatz: der entlang oder der quer zur Bewegung?' } },
    { title: 'Lampe am Bahnsteig',
      scene: LAMP,
      lines: ['Im Bahnsteigsystem ist der Zug $80\\,\\text{m}$ lang.', 'Hinten trifft das Licht nach $83{,}3\\,\\text{ns}$, vorne nach $333{,}3\\,\\text{ns}$.', 'Der Unterschied ist $200\\,\\text{ns}$.'], wrong: 2,
      ok: ['Stimmt: $L = L_0/γ = 100\\,\\text{m}/1{,}25 = 80\\,\\text{m}$.', 'Stimmt: $40\\,\\text{m}/(1{,}6\\,c) ≈ 83{,}3\\,\\text{ns}$ und $40\\,\\text{m}/(0{,}4\\,c) ≈ 333{,}3\\,\\text{ns}$.', null],
      hint: 'Rechne $333{,}3 − 83{,}3$ nach.',
      reason: { q: 'Was ist an dieser Zeile falsch?',
        opts: [
          { t: 'Der Unterschied ist $250\\,\\text{ns}$; $200\\,\\text{ns}$ ist der Vorsprung der hinteren Zuguhr im Bahnsteigsystem.', ok: true, why: 'Genau. $333{,}3 − 83{,}3 = 250\\,\\text{ns}$. Zum Vergleich: In diesen $250\\,\\text{ns}$ läuft die bewegte vordere Uhr $200\\,\\text{ns}$ weiter – genau ihr Rückstand.' },
          { t: 'Der Unterschied ist $0\\,\\text{ns}$, weil das Licht aus der Mitte kommt und nach beiden Seiten gleich weit läuft.', why: 'Das gilt nur im Zugsystem. Im Bahnsteigsystem laufen die Wände mit.' },
          { t: 'Der Unterschied ist $416{,}7\\,\\text{ns}$, weil man die beiden Zeitstempel addieren muss.', why: 'Gefragt ist die Differenz der Zeitstempel, nicht die Summe.' }
        ], hint: '$333{,}3 − 83{,}3$' } },
    { title: 'Licht und Wand',
      scene: LAMP + ' Die hintere Wand ist 40 m von der Lampe entfernt und fährt dem Licht mit 0,6c entgegen; das Licht trifft sie nach 40 m/(1,6c) ≈ 83,3 ns.',
      lines: ['Im Bahnsteigsystem läuft das Licht nach hinten mit $c$.', 'Im Bahnsteigsystem läuft das Licht nach hinten mit $1{,}6\\,c$.', 'Licht und hintere Wand nähern sich mit $1{,}6\\,c$ an.'], wrong: 1,
      ok: ['Stimmt: Postulat 2 – Licht hat in jedem IS in jede Richtung $c$.', null, 'Stimmt: Das ist eine Annäherungsrate zweier Dinge im selben System, keine Geschwindigkeit eines Körpers.'],
      hint: 'Postulat 2. Was sind die $1{,}6\\,c$ dann?',
      reason: { q: 'Was bedeuten die $1{,}6\\,c$ in $40\\,\\text{m}/(1{,}6\\,c)$?',
        opts: [
          { t: 'Wie schnell der Abstand zwischen Licht ($c$) und Wand ($0{,}6\\,c$) im selben System schrumpft.', ok: true, why: 'Genau. Im Bahnsteigsystem hat das Licht $c$, die Wand fährt ihm mit $0{,}6\\,c$ entgegen. Der Abstand schrumpft mit $1{,}6\\,c$. Das verletzt Postulat 2 nicht.' },
          { t: 'Die Geschwindigkeit des Lichts relativ zur Wand, so wie man sie im Zugsystem misst.', why: 'Im Zugsystem hat das Licht relativ zur Wand $c$ – Licht hat in jedem IS $c$.' },
          { t: 'Einen Rechenfehler: Nach hinten müsste es $0{,}4\\,c$ heißen, die $1{,}6\\,c$ gehören eigentlich nach vorne.', why: 'Umgekehrt: $0{,}4\\,c$ gehört nach vorne (Wand flieht). Nach hinten kommen sich Licht und Wand mit $1{,}6\\,c$ näher.' }
        ], hint: 'Zwei Dinge bewegen sich aufeinander zu.' } }
  ];
  (globalThis.W3Q = globalThis.W3Q || {}).errors = ITEMS;

  /* Wiederholung (Welt 10), „Stimmt's?“: Zeilen, die man ohne die Situation der Karte beurteilen kann.
     Die falsche Zeile wird ok: false, ihr why ist die Korrektur der Karte (richtige Begründung bzw. Tipp);
     eine richtige Zeile begründet ihre Bestätigung. Ist die Quelle länger als ein Satz, steht eine gekürzte
     Fassung aus derselben Karte da (origin: 'abgeleitet').
     Nicht dabei: Zeilen, die die Situation brauchen (Zahlen der Lampe, „die Zuguhren“, „beide Beobachter“,
     „sind das“, Licht und Wand), die Zuglängen-Zeile aus der Mitschrift, die Doppelung „Alles, was man sieht …“ mit Fotonummer,
     die Zeile zur Bonus-Formel, „Kein IS ist so schnell wie Licht“ (Begründung nur zweisätzig) und „Relativ ist nur die Gleichzeitigkeit …“ (allein missverständlich:
     auch Zeitspannen und Längen hängen vom IS ab). */
  const line = (k, i) => ({ m: 'errors', t: ITEMS[k].lines[i], ok: i !== ITEMS[k].wrong });
  const fix = k => ITEMS[k].reason.opts.find(o => o.ok).t;
  const STATEMENTS = [
    { ...line(0, 1), why: 'Stimmt: Das ist die Definition der Gleichzeitigkeit in einem IS.', origin: 'abgeleitet' },
    { ...line(0, 2), why: fix(0) },
    { ...line(1, 1), why: fix(1) },
    { ...line(1, 2), why: ITEMS[1].ok[2] },
    { ...line(2, 0), why: 'Stimmt: Licht braucht Zeit bis zum Auge.', origin: 'abgeleitet' },
    { ...line(2, 2), why: fix(2) },
    { ...line(3, 0), why: ITEMS[3].ok[0] },
    { ...line(3, 1), why: 'Dafür bräuchte es $Δx > c·Δt$; Ursache und Wirkung verbindet aber ein Signal mit höchstens $c$.', origin: 'abgeleitet' },
    { ...line(4, 0), why: ITEMS[4].ok[0] },
    { ...line(4, 1), why: fix(4) },
    { ...line(6, 0), why: ITEMS[6].hint },
    { ...line(7, 0), why: ITEMS[7].ok[0] },
    { ...line(7, 1), why: fix(7) },
    { ...line(7, 2), why: ITEMS[7].ok[2] }
  ];

  registerMode('w3', 'errors', (root, ctx) => {
    const intro = I => `Fehlersuche zum Thema „${I.title}“. ${I.scene}`;

    /* Frage 1 je Karte: die falsche Zeile antippen (Zeilen gemischt). Fehlversuche zählt D.flow (liveMiss). */
    function lineCard(k, done, next, F) {
      const I = ITEMS[k];
      const order = shuffle(I.lines.map((_, i) => i));
      const card = qcard({ q: 'Genau **eine** dieser Zeilen ist falsch. Tippe sie an.', label: I.title,
        ctx: { task: intro(I) + ' Genau eine der folgenden Aussagen ist falsch. Welche?', options: order.map(i => I.lines[i]), optLabel: 'Aussagen', lab: false } });
      D.scene(card, 'Worum es geht', `<p>${esc(I.scene)}</p>`);
      const list = h('div', { class: 'err-lines' });
      const fb = h('div', { class: 'stack-s' });
      const btns = {};
      let found = false;
      const mark = () => {
        found = true;
        btns[I.wrong].classList.add('ok');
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
            askTry(card, askClean(I.lines[i]), true, { solved: true, feedback: 'Richtig erkannt: Diese Aussage ist falsch.' });
            fb.append(feedback(true, { title: 'Richtig markiert!', body: 'Jetzt begründen: Warum ist diese Zeile falsch? (Weiter)' }));
            next();
          } else {
            b.classList.add('bad'); b.disabled = true;
            stamp(card, false);
            const okWhy = I.ok[i] || '';
            askTry(card, askClean(I.lines[i]), false, { feedback: `Diese Aussage stimmt. ${plain(okWhy)} Tipp: ${plain(I.hint)}` });
            fb.append(feedback(false, { title: 'Diese Zeile stimmt.', reason: okWhy, hint: I.hint }));
          }
        });
        list.append(b);
      });
      card.add(h('div', { class: 'sheet stack-s' }, list), fb);
      if (done) {
        mark();
        askCtx(card, { solved: true, tries: [{ t: askClean(I.lines[I.wrong]), ok: true }], feedback: 'Diese Aussage ist falsch.' }, false);
        fb.append(feedback(true, { title: 'Schon gefunden.' }));
      }
      return card;
    }
    /* Frage 2 je Karte: begründen, warum die Zeile falsch ist (die Zeile steht in der Karte) */
    function reasonCard(k, done, next, F) {
      const I = ITEMS[k];
      const card = mcq({ q: I.reason.q, label: 'Begründung', opts: I.reason.opts, hint: I.reason.hint, done,
        task: `${intro(I)} Diese Aussage ist falsch: „${plain(I.lines[I.wrong])}“. ${plain(I.reason.q)}`,
        onDone: () => next() });
      D.scene(card, `${I.title}: die falsche Zeile`, rich(I.lines[I.wrong]));
      return D.own(card);
    }

    // Merksätze und Klassiker verraten die Fehler: erst nach der letzten Frage (und beim Nachlesen)
    const classics = [
      why('**Merksatz 1, korrigiert:** Sind zwei Ereignisse an verschiedenen Orten in einem IS gleichzeitig, dann sind sie in keinem IS gleichzeitig, dessen Bewegung einen Anteil entlang ihrer Verbindungslinie hat.<br>**Merksatz 2, korrigiert:** Sind zwei Ereignisse nicht gleichzeitig und ist $Δx > c·Δt$, dann sind sie in einem IS mit $v = c^2·Δt/Δx$ gleichzeitig. Ist $Δx ≤ c·Δt$, ist die Reihenfolge in allen IS gleich.', 'Die Merksätze, korrigiert'),
      why('**Die Klassiker:** Merksatz 1 zu absolut (selber Ort, quer), Merksatz 2 nur für $Δx > c·Δt$, „nur ein Laufzeit-Effekt“, „Ursache und Wirkung tauschen“, „Zuguhren falsch gestellt“, „die vordere Uhr geht vor“, „quer wird es auch relativ“ und $200\\,\\text{ns}$ statt $250\\,\\text{ns}$ beim Lampen-Unterschied.', 'Die Stolperfallen')
    ];
    const F = D.flow({
      ctx, mode: 'errors', total: ITEMS.length * 2, label: 'Frage', stars: [1, 4],
      make: (j, done, next, F) => (j % 2 ? reasonCard : lineCard)(Math.floor(j / 2), done, next, F),
      onShow: (at, F2) => classics.forEach(c => { c.hidden = !(F2.readOnly || F2.n >= ITEMS.length * 2); }),
      msg: m => `Fehlerjagd geschafft! ${missText(m, 'Alle Fehler auf Anhieb gefunden.')} Beide Merksätze kennst du jetzt in der korrigierten Form.`
    });
    ctx.setHelp({ task: 'Fehlersuche zur Relativität der Gleichzeitigkeit: Von je drei Aussagen ist genau eine falsch. Sie finden und begründen, warum sie falsch ist.', values: {} });
    root.append(
      h('div', { class: 'w3-rail', 'aria-hidden': 'true' }),
      profSays('In jeder Karte ist **genau eine** Zeile falsch. Tippe sie an – dann begründe, warum sie falsch ist. Achtung: Auch Sätze aus der Mitschrift können zu ungenau sein.', { scale: 2 }),
      F.tally, F.el,
      ...classics
    );
  });

  /* Wiederholung (Welt 10): Begründungsfragen, die ohne die falsche Zeile verständlich sind (sie tragen m), und die Aussagen */
  if (typeof registerReview === 'function') registerReview('w3', { mcq: ITEMS.map(I => I.reason).filter(r => r.m), statements: STATEMENTS });
})();
