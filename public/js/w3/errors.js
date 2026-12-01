'use strict';
/* =====================================================================
   Welt 3 · Modus 7: Fehlerjagd
   In jeder Karte ist genau eine Zeile falsch. Erst markieren, dann
   begründen. Beide Merksätze der Mitschrift (IMG_45846) kommen hier
   in ihrer Originalform vor – und werden korrigiert.
   ===================================================================== */
(() => {
  const ITEMS = [
    { title: 'Merksatz 1 der Mitschrift',
      lines: ['Mitschrift (IMG_45843): „Alles, was man sieht, ist in der Vergangenheit passiert.“', 'Gleichzeitig heißt: Synchronisierte Uhren dieses IS zeigen an beiden Orten dieselbe Zeit.', 'Mitschrift (IMG_45846): „Wenn 2 Ereignisse in einem IS gleichzeitig sind, dann sind sie in keinem anderen IS gleichzeitig.“'], wrong: 2,
      hint: 'Denk an zwei Ereignisse am selben Ort – und an ein IS, das sich quer zur Verbindungslinie bewegt.',
      reason: { q: 'Was ist an Merksatz 1 falsch?',
        opts: [
          { t: 'Er ist zu absolut: Er gilt nur für Ereignisse an **verschiedenen Orten** und ein IS, das sich **entlang ihrer Verbindungslinie** bewegt.', ok: true, why: 'Genau. Ausnahmen: Am **selben Ort** ist es dasselbe Ereignis – gleichzeitig in jedem IS. Bewegt sich das IS **quer** zur Verbindungslinie, bleiben die Ereignisse gleichzeitig. (Genauer: Schon ein Anteil der Bewegung entlang der Linie macht sie ungleichzeitig.)' },
          { t: 'Er ist falsch, weil Gleichzeitigkeit absolut ist.', why: 'Nein: Die Lampe im Zug zeigt es – im Zug gleichzeitig, am Bahnsteig nicht.' },
          { t: 'Er ist falsch, weil es nur ein einziges anderes IS gibt.', why: 'Es gibt unendlich viele IS – jede Geschwindigkeit unter $c$ ist eins.' }
        ], hint: 'Wann bleiben Ereignisse in jedem IS gleichzeitig?' } },
    { title: 'Merksatz 2 der Mitschrift',
      lines: ['Mitschrift (IMG_45848): „Vorne wurde früher markiert als hinten.“ (Sicht des Zuges, wenn der Bahnhof gleichzeitig markiert)', 'Mitschrift (IMG_45846): „Sind 2 Ereignisse in einem IS nicht gleichzeitig, dann sind sie in mind. einem IS gleichzeitig.“', 'Ist $Δx ≤ c·Δt$, ist die Reihenfolge in allen IS gleich.'], wrong: 1,
      hint: 'Schuss und Treffer sind nicht gleichzeitig. Gibt es ein IS, in dem sie es sind?',
      reason: { q: 'Was ist an Merksatz 2 falsch?',
        opts: [
          { t: 'Er gilt nur, wenn $Δx > c·Δt$ – wenn also kein Signal mit höchstens $c$ von einem Ereignis zum anderen kommt. Dann bewegt sich das passende IS mit $v = c^2·Δt/Δx$.', ok: true, why: 'Genau. Ist $Δx ≤ c·Δt$, ist die Reihenfolge in allen IS gleich, und kein IS macht die Ereignisse gleichzeitig. Ursache kommt immer vor Wirkung.' },
          { t: 'Er ist immer falsch: Ungleichzeitiges bleibt immer ungleichzeitig.', why: 'Für $Δx > c·Δt$ gibt es sehr wohl ein IS, in dem beide gleichzeitig sind (z. B. $300\\,\\text{m}$, $0{,}5\\,\\text{µs}$ ⇒ $v = 0{,}5\\,c$).' },
          { t: 'Er stimmt, man muss nur schneller als Licht fliegen.', why: 'Kein IS ist schneller als Licht. Genau deshalb gilt der Satz für $Δx ≤ c·Δt$ nicht.' }
        ], hint: 'Vergleich $Δx$ mit $c·Δt$.' } },
    { title: 'Laufzeit oder echt?',
      lines: ['Alles, was man sieht, ist in der Vergangenheit passiert.', 'Beide Beobachter rechnen die Signallaufzeit heraus.', 'Die Relativität der Gleichzeitigkeit ist nur ein Laufzeit-Effekt.'], wrong: 2,
      hint: 'Im Lampen-Labor stehen die Bahnsteig-Uhren direkt an den Wänden.',
      reason: { q: 'Warum ist „nur ein Laufzeit-Effekt“ falsch?',
        opts: [
          { t: 'Weil der Unterschied **nach** dem Herausrechnen der Laufzeit bleibt.', ok: true, why: 'Genau. Einstein und Zweistein rechnen beide korrekt die Laufzeit heraus – und urteilen trotzdem verschieden. Das ist ein echter Effekt der Raumzeit, kein Übertragungsfehler.' },
          { t: 'Weil Licht unendlich schnell ist.', why: 'Licht braucht Zeit ($0{,}3\\,\\text{m/ns}$). Gerade deshalb muss man die Laufzeit abziehen – und danach bleibt der Unterschied trotzdem.' },
          { t: 'Weil man Laufzeiten nicht berechnen kann.', why: 'Doch: $d/c$. Das haben wir in „Sehen oder Passieren?“ gemacht.' }
        ], hint: 'Was bleibt übrig, wenn die Laufzeit schon abgezogen ist?' } },
    { title: 'Ursache und Wirkung',
      lines: ['Bei Ursache und Wirkung gilt $Δx ≤ c·Δt$.', 'Schnell genug, und Ursache und Wirkung tauschen.', 'Kein IS ist schneller als Licht.'], wrong: 1,
      hint: 'Mit welchem $v$ müsste man fliegen, damit die Reihenfolge kippt?',
      reason: { q: 'Warum können Ursache und Wirkung in keinem IS tauschen?',
        opts: [
          { t: 'Weil dafür $Δx > c·Δt$ nötig wäre. Bei Ursache und Wirkung kommt aber ein Signal (höchstens $c$) an – dann ist die Reihenfolge in allen IS gleich.', ok: true, why: 'Genau. Zum Kippen bräuchte man ein IS mit $v > c^2·Δt/Δx ≥ c$. Das gibt es nicht. Ursache kommt immer vor Wirkung.' },
          { t: 'Weil sie am selben Ort passieren.', why: 'Nicht unbedingt: Schuss und Treffer sind an verschiedenen Orten. Entscheidend ist $Δx ≤ c·Δt$.' },
          { t: 'Weil die Zeit absolut ist.', why: 'Zeit ist nicht absolut – aber die Reihenfolge kausal verbundener Ereignisse ist es.' }
        ], hint: 'Kann ein Signal (höchstens $c$) von der Ursache zur Wirkung?' } },
    { title: 'Selber Ort',
      lines: ['Zwei Züge stoßen zusammen: Das ist ein einziges Ereignis.', 'Gleichzeitig am selben Ort kann woanders ungleichzeitig sein.', 'Relativ ist nur die Gleichzeitigkeit an verschiedenen Orten.'], wrong: 1,
      hint: 'Zwei Ereignisse am selben Ort zur selben Zeit – wie viele Ereignisse sind das?',
      reason: { q: 'Warum ist die markierte Aussage falsch?',
        opts: [
          { t: 'Gleichzeitig am selben Ort ist **dasselbe Ereignis** – gleichzeitig in jedem IS.', ok: true, why: 'Genau. Ein Zusammenstoß findet statt oder nicht – darüber sind sich alle IS einig. In $Δt\' = γ·(Δt − v·Δx/c^2)$ ist mit $Δt = 0$ und $Δx = 0$ auch $Δt\' = 0$.' },
          { t: 'Weil es am selben Ort keine Zeit gibt.', why: 'Es gibt dort Zeit – aber zwei Ereignisse am selben Ort zur selben Zeit fallen zusammen.' },
          { t: 'Weil nur Licht am selben Ort sein kann.', why: 'Das hat nichts mit Licht zu tun. Der Zusammenstoß zweier Züge ist ein Beispiel.' }
        ], hint: 'Setz $Δx = 0$ und $Δt = 0$ ein.' } },
    { title: 'Zuguhren',
      lines: ['Die Zuguhren sind im Zugsystem mit Licht synchronisiert.', 'Vom Bahnsteig aus zeigen die Zuguhren gleichzeitig verschiedene Werte.', 'Die Zug-Uhren sind falsch gestellt.'], wrong: 2,
      hint: 'Wer hat die Zuguhren synchronisiert – und mit welchem Licht?',
      reason: { q: 'Warum sind die Zuguhren **nicht** falsch gestellt?',
        opts: [
          { t: 'Weil sie im Zugsystem korrekt mit Licht synchronisiert sind. Für den Zug sind umgekehrt die Bahnsteig-Uhren „verstellt“.', ok: true, why: 'Genau. Jedes IS synchronisiert korrekt mit seinem eigenen Licht (Postulat 2). Keines ist falsch – sie verstehen „gleichzeitig“ verschieden.' },
          { t: 'Weil Zuguhren immer genauer sind.', why: 'Genauigkeit ist nicht das Thema. Beide Uhrensätze sind gleich gut.' },
          { t: 'Weil der Zug ruht.', why: 'Nur im Zugsystem. Für den Bahnsteig fährt er – auch das ist erlaubt.' }
        ], hint: 'Postulat 2 gilt in jedem IS.' } },
    { title: 'Welche Uhr geht vor?',
      lines: ['Vom Bahnsteig aus geht die vordere Zuguhr vor.', 'Vom Bahnsteig aus geht die hintere Zuguhr um $v·L_0/c^2$ vor.', 'Bei $100\\,\\text{m}$ und $0{,}6\\,c$ sind das $200\\,\\text{ns}$.'], wrong: 0,
      hint: 'Mitschrift: „Hintere Uhren gehen vor, vordere gehen nach.“',
      reason: { q: 'Warum geht vom Bahnsteig aus die **hintere** Uhr vor?',
        opts: [
          { t: 'Beim Synchronisieren läuft die hintere Uhr dem Licht entgegen und wird früher „angeworfen“ – sie zeigt vom Bahnsteig aus mehr an.', ok: true, why: 'Genau. Die vordere flieht vor dem Licht und wird später gestellt. Darum: **hintere Uhren gehen vor, vordere gehen nach.**' },
          { t: 'Weil die vordere Uhr schneller läuft.', why: 'Beide Zuguhren laufen gleich schnell (beide bewegt, beide um $γ$ langsamer). Der Unterschied ist ein fester Versatz, kein anderes Tempo.' },
          { t: 'Weil die hintere Uhr näher am Bahnsteig ist.', why: 'Die Entfernung zum Beobachter spielt keine Rolle. Es geht um die Synchronisation im Zug.' }
        ], hint: 'Wer kommt dem Synchronisier-Licht vom Bahnsteig aus entgegen?' } },
    { title: 'Quer zur Bewegung',
      lines: ['Gleichzeitigkeit kippt nur bei Bewegung entlang der Verbindungslinie.', 'Quer zur Bewegung wird Gleichzeitigkeit auch relativ.', 'Quer zur Bewegung gibt es auch keine Längenkontraktion.'], wrong: 1,
      hint: 'In $Δt\' = γ·(Δt − v·Δx/c^2)$ steht nur der Abstand **entlang** der Bewegung.',
      reason: { q: 'Warum bleibt Gleichzeitigkeit quer zur Bewegung erhalten?',
        opts: [
          { t: 'Weil nur der Abstand entlang der Bewegung zählt: Liegen die Orte quer, ist dieser Abstand $0$, also $Δt\' = γ·Δt = 0$.', ok: true, why: 'Genau. Zwei Lampen links und rechts am Gleis, die gleichzeitig blitzen, blitzen auch für den Zug gleichzeitig. Genau wie die Längenkontraktion wirkt der Effekt nur in Bewegungsrichtung.' },
          { t: 'Weil quer zur Bewegung kein Licht läuft.', why: 'Licht läuft in jede Richtung. Entscheidend ist der Abstand **entlang** der Bewegung.' },
          { t: 'Weil quer zur Bewegung die Zeit stillsteht.', why: 'Die Zeit steht nirgends still. Quer gibt es nur keinen Versatz $v·Δx/c^2$.' }
        ], hint: 'Welcher Abstand steckt in $v·Δx/c^2$?' } },
    { title: 'Lampe am Bahnsteig',
      lines: ['Am Bahnsteig ist der Zug $80\\,\\text{m}$ lang.', 'Hinten trifft das Licht nach $83{,}3\\,\\text{ns}$, vorne nach $333{,}3\\,\\text{ns}$.', 'Der Unterschied ist $v·L_0/c^2 = 200\\,\\text{ns}$.'], wrong: 2,
      hint: 'Rechne $333{,}3 − 83{,}3$ nach.',
      reason: { q: 'Was ist an der markierten Zeile falsch?',
        opts: [
          { t: 'Der Unterschied am Bahnsteig ist $250\\,\\text{ns} = γ·v·L_0/c^2$. Die $200\\,\\text{ns}$ sind der Vorsprung der hinteren Zuguhr.', ok: true, why: 'Genau. $333{,}3 − 83{,}3 = 250\\,\\text{ns}$. Profi-Check: In diesen $250\\,\\text{ns}$ läuft die bewegte vordere Uhr $200\\,\\text{ns}$ weiter – genau ihr Rückstand.' },
          { t: 'Der Unterschied ist $0$, weil das Licht aus der Mitte kommt.', why: 'Das gilt nur im Zugsystem. Am Bahnsteig laufen die Wände mit.' },
          { t: 'Der Unterschied ist $416{,}6\\,\\text{ns}$ (Summe).', why: 'Gefragt ist die Differenz, nicht die Summe.' }
        ], hint: '$333{,}3 − 83{,}3$' } },
    { title: 'Licht und Wand',
      lines: ['Am Bahnsteig läuft das Licht nach hinten mit $c$.', 'Am Bahnsteig läuft das Licht nach hinten mit $1{,}6\\,c$.', 'Licht und hintere Wand nähern sich mit $1{,}6\\,c$ an.'], wrong: 1,
      hint: 'Postulat 2. Was ist $1{,}6\\,c$ dann?',
      reason: { q: 'Was bedeuten die $1{,}6\\,c$ in $40\\,\\text{m}/(1{,}6\\,c)$?',
        opts: [
          { t: 'Die Annäherungsrate von Licht ($c$) und Wand ($0{,}6\\,c$) im selben System – keine Geschwindigkeit eines Körpers oder des Lichts.', ok: true, why: 'Genau. Im Bahnsteigsystem hat das Licht $c$, die Wand $0{,}6\\,c$ entgegen. Der Abstand schrumpft mit $1{,}6\\,c$. Das verletzt Postulat 2 nicht.' },
          { t: 'Die Lichtgeschwindigkeit im Zug.', why: 'Im Zug hat Licht $c$. Und überhaupt hat Licht in jedem IS $c$.' },
          { t: 'Einen Rechenfehler: Es müsste $0{,}4\\,c$ sein.', why: '$0{,}4\\,c$ gehört nach vorne (Wand flieht). Nach hinten kommen sich Licht und Wand mit $1{,}6\\,c$ näher.' }
        ], hint: 'Zwei Dinge bewegen sich aufeinander zu.' } }
  ];

  registerMode('w3', 'errors', (root, ctx) => {
    let idx = 0, mistakes = 0;
    const saved = Store.data.parts['w3/errors'] || {};
    if (!ctx.done() && Number.isInteger(saved.i)) { idx = Math.min(saved.i, ITEMS.length); mistakes = saved.mistakes || 0; }
    if (ctx.done()) idx = ITEMS.length;

    const head = h('div', { class: 'sheet lined stack-s' });
    const cardSlot = h('div');
    const reasonSlot = h('div');
    const nextSlot = h('div');
    root.append(
      profSays('In jeder Karte ist **genau eine** Zeile falsch. Tippe sie an und begründe. Achtung: Beide **Merksätze aus der Mitschrift** stehen hier in Originalform – sie sind zu absolut.', { scale: 2 }),
      head, cardSlot, reasonSlot, nextSlot,
      why('**Die Klassiker:** Merksatz 1 zu absolut (selber Ort, quer), Merksatz 2 nur für $Δx > c·Δt$, „nur ein Laufzeit-Effekt“, „Ursache und Wirkung tauschen“, „Zuguhren falsch gestellt“, „die vordere Uhr geht vor“ und „quer wird es auch relativ“.', 'Die Stolperfallen'));

    function persist() { Store.data.parts['w3/errors'] = { i: idx, mistakes }; Store.save(); }

    function show() {
      head.innerHTML = ''; cardSlot.innerHTML = ''; reasonSlot.innerHTML = ''; nextSlot.innerHTML = '';
      if (idx >= ITEMS.length) {
        head.append(h('div', { class: 'row' }, h('h2', { class: 'ink' }, 'Alle Fehler gefunden!'), h('span', { class: 'pixel' }, mistakes ? `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'}` : 'ohne Fehler')),
          h('p', { html: rich('**Merksatz 1, korrigiert:** Sind zwei Ereignisse an verschiedenen Orten in einem IS gleichzeitig, dann sind sie in keinem IS gleichzeitig, das sich (auch nur teilweise) entlang ihrer Verbindungslinie bewegt.<br>**Merksatz 2, korrigiert:** Sind zwei Ereignisse nicht gleichzeitig und ist $Δx > c·Δt$, dann sind sie in einem IS mit $v = c^2·Δt/Δx$ gleichzeitig. Ist $Δx ≤ c·Δt$, ist die Reihenfolge in allen IS gleich.') }));
        ctx.setHelp({ task: 'Fehlerjagd Welt 3: alle Karten geschafft.', answer: '', feedback: '' });
        return;
      }
      const I = ITEMS[idx];
      head.append(h('div', { class: 'row' }, h('span', { class: 'pixel red' }, `Karte ${idx + 1}/${ITEMS.length}`), h('h3', {}, I.title)),
        h('p', { class: 'muted' }, 'Wo steckt der Fehler? Tippe die falsche Zeile an.'));
      ctx.setHelp({ task: `Fehlerjagd: ${I.title}. Welche Zeile ist falsch? ${I.lines.map(plain).join(' / ')}`, answer: '', feedback: '' });
      const list = h('div', { class: 'err-lines' });
      let found = false;
      I.lines.forEach((line, i) => {
        const b = h('button', { class: 'err-line', type: 'button', html: rich(line) });
        b.addEventListener('click', () => {
          if (found) return;
          if (i === I.wrong) {
            found = true;
            b.classList.add('ok');
            $$('.err-line', list).forEach((x, k) => { x.disabled = true; if (k !== i) x.classList.add('dim'); });
            Sound.play('ok');
            showReason(I);
          } else {
            mistakes++; persist();
            b.classList.add('bad'); b.disabled = true;
            Sound.play('no');
            ctx.setHelp({ answer: plain(line), feedback: `Diese Zeile ist richtig. ${plain(I.hint)}` });
            reasonSlot.innerHTML = '';
            reasonSlot.append(h('div', { class: 'fb bad' }, h('div', { class: 'fb-h' }, 'Diese Zeile stimmt.'), h('div', { html: rich(I.hint) }),
              h('div', { class: 'row' }, h('button', { class: 'btn small ghost ask-btn', type: 'button', onclick: () => openAsk() }, 'Frag Claude'))));
          }
        });
        list.append(b);
      });
      cardSlot.append(h('div', { class: 'sheet stack-s' }, list));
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
                ctx.finish(starsFrom(mistakes, 1, 4), `Fehlerjagd geschafft! ${mistakes ? mistakes + ' Fehlversuch(e).' : 'Alle Fehler auf Anhieb gefunden.'} Beide Merksätze kennst du jetzt in der korrigierten Form.`);
                Store.data.parts['w3/errors'] = {};
                Store.save();
              }
              show();
              head.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
            }
          }, idx === ITEMS.length - 1 ? 'Fertig' : 'Nächste Karte'));
          nextSlot.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
        }
      }));
    }

    show();
  });
})();
