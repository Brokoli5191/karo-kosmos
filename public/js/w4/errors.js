'use strict';
/* =====================================================================
   Welt 4 · Modus 7: Fehlerjagd
   In jeder Karte ist genau eine Zeile falsch. Erst markieren, dann
   begründen. Pflicht-Fehler: Symmetrie, Beschleunigung, Garage „einer
   hat unrecht“, „optische Täuschung“, Eigenzeit beim falschen Zwilling,
   Strecke für die Besatzung nicht kontrahiert.
   ===================================================================== */
(() => {
  const ITEMS = [
    { title: 'Zwillinge: symmetrisch?',
      lines: ['Einstein bleibt die ganze Zeit in einem Inertialsystem.', 'Zweistein wechselt bei der Umkehr das Inertialsystem.', 'Beide altern gleich – die Lage ist ja symmetrisch.'], wrong: 2,
      hint: 'Wer spürt die Umkehr? Beschleunigung ist absolut.',
      reason: { q: 'Warum ist „beide altern gleich, ist ja symmetrisch“ falsch?', opts: [
        { t: 'Die Lage ist nicht symmetrisch: Nur Zweistein kehrt um und wechselt dabei das Inertialsystem. Er altert 12 J, Einstein 20 J.', ok: true, why: 'Genau. „Beschleunigung ist immer absolut und nicht relativ“ (Mitschrift). Wer das Inertialsystem wechselt, darf nicht so rechnen, als wäre er die ganze Zeit in einem.' },
        { t: 'Weil Bewegung absolut ist: Zweistein bewegt sich wirklich, Einstein nicht.', why: 'Gleichförmige Bewegung ist relativ. Absolut ist die **Beschleunigung** – und die erlebt nur Zweistein.' },
        { t: 'Weil die Erde viel schwerer ist als das Raumschiff.', why: 'Massen spielen hier keine Rolle. Entscheidend ist, wer das Inertialsystem wechselt.' }
      ], hint: 'Wer bleibt in einem Inertialsystem?' } },
    { title: 'Was bremst die Uhr?',
      lines: ['Bewegte Uhren gehen um $γ$ langsamer, und $γ$ hängt nur von $v$ ab.', 'Myonen im CERN-Speicherring leben trotz rund $10^{18}\\,g$ nur $γ$-mal länger.', 'Die Beschleunigung bei der Umkehr lässt Zweisteins Uhr langsamer gehen.'], wrong: 2,
      hint: 'Denk an die Myonen im Speicherring.',
      reason: { q: 'Warum ist die markierte Zeile falsch?', opts: [
        { t: 'Uhren hängen nur von $v$ ab. Die Beschleunigung wechselt nur das Inertialsystem – der Altersunterschied entsteht in den langen Flugphasen.', ok: true, why: 'Genau. Die Myonen im Speicherring beweisen es: riesige Beschleunigung, aber nur der $γ$-Faktor. Eine kurze Umkehr ändert das Ergebnis praktisch nicht.' },
        { t: 'Weil Beschleunigung die Uhr schneller gehen lässt.', why: 'Auch nicht. Die Beschleunigung ändert den Gang einer Uhr gar nicht.' },
        { t: 'Weil Zweistein bei der Umkehr gar nicht beschleunigt wird.', why: 'Doch – er bremst und wendet. Aber das bremst seine Uhr nicht.' }
      ], hint: 'Myonen im Speicherring: $10^{18}\\,g$, trotzdem nur $γ$.' } },
    { title: 'Garagen-Paradoxon',
      lines: ['Im Garagensystem ist das 5-m-Auto bei $0{,}8\\,c$ nur 3 m lang.', 'Im Autosystem ist die 4-m-Garage nur 2,4 m lang.', 'Einer von beiden hat unrecht – Garage und Fahrer können nicht beide recht haben.'], wrong: 2,
      hint: 'Wo steckt das Wort „gleichzeitig“?',
      reason: { q: 'Warum ist „einer hat unrecht“ falsch?', opts: [
        { t: 'Beide haben recht: „Beide Tore gleichzeitig zu“ gilt nur im Garagensystem. Im Autosystem öffnet die Ausfahrt (E2) vor dem Schließen der Einfahrt (E1).', ok: true, why: 'Genau. Die Reihenfolge von E1 und E2 darf kippen, weil $Δx = 4$ m $> c·Δt = 1{,}25$ m. Messbar und für alle gleich: kein Unfall.' },
        { t: 'Die Garage hat recht, weil sie ruht.', why: 'Kein Inertialsystem ist ausgezeichnet – auch nicht das der Garage.' },
        { t: 'Der Fahrer hat recht, weil das Auto seine Eigenlänge hat.', why: 'Auch die Garage hat ihre Eigenlänge – im Garagensystem.' }
      ], hint: 'Scheinbarer Widerspruch ⇒ nach der Gleichzeitigkeit suchen.' } },
    { title: 'Ist Längenkontraktion echt?',
      lines: ['Längenkontraktion ist ein Messergebnis: Anfang und Ende werden gleichzeitig markiert.', 'Die Eigenlänge ist die größte gemessene Länge.', 'Längenkontraktion ist nur eine optische Täuschung.'], wrong: 2,
      hint: 'Die Farbmarken am Bahnsteig (Welt 2) haben einen echten Abstand.',
      reason: { q: 'Warum ist „nur eine optische Täuschung“ falsch?', opts: [
        { t: 'Sie ist eine Messung: Die gleichzeitig gesetzten Marken haben wirklich den Abstand $L_0/γ$. Wie bewegte Dinge **aussehen** (Lichtlaufzeiten, Fotos), ist ein eigenes Thema – Welt 6.', ok: true, why: 'Genau. „Messen“ und „sehen“ sind zwei Paar Schuhe. Gemessen wird mit gleichzeitigen Markierungen im eigenen System, gesehen wird Licht, das zu verschiedenen Zeiten losgeschickt wurde.' },
        { t: 'Weil das Objekt sich wirklich zusammenquetscht und es Spannungen spürt.', why: 'Im eigenen Ruhesystem passiert mit dem Objekt gar nichts. Die Kontraktion ist eine Eigenschaft der Messung im anderen System, keine Kraft.' },
        { t: 'Weil man die Kontraktion fotografieren kann.', why: 'Ein Foto zeigt, wie etwas **aussieht** – das ist wegen der Lichtlaufzeiten komplizierter (Welt 6). Die Längenkontraktion ist eine Messung.' }
      ], hint: 'Messen ≠ sehen.' } },
    { title: 'Eigenzeit beim falschen Zwilling',
      lines: ['Im Erdsystem dauert die Reise $\\frac{2·8\\,\\text{Lj}}{0{,}8\\,c} = 20$ J.', 'Einsteins Uhr zeigt $\\frac{20\\,\\text{J}}{γ} = 12$ J.', 'Zweisteins Borduhr ist im Erdsystem die bewegte Uhr.'], wrong: 1,
      hint: 'Durch $γ$ teilt man nur bei der **bewegten** Uhr.',
      reason: { q: 'Warum ist die markierte Zeile falsch?', opts: [
        { t: 'Im Erdsystem ruht Einsteins Uhr: Sie zeigt die vollen 20 J. Die bewegte Borduhr zeigt $20/γ = 12$ J – das ist Zweisteins Alter.', ok: true, why: 'Genau: Eigenzeit beim falschen Zwilling. Erst fragen: Welche Uhr ist bei Abschied **und** Umkehr dabei, welche ist bewegt?' },
        { t: 'Weil man mal $γ$ rechnen muss: Einstein altert $33{,}3$ J.', why: 'Einstein ruht im Erdsystem – keine Umrechnung nötig. Er altert 20 J.' },
        { t: 'Weil $γ$ bei $0{,}8\\,c$ nicht $5/3$ ist.', why: '$γ = 1/\\sqrt{1 − 0{,}64} = 5/3$ stimmt. Der Fehler ist, wessen Zeit man durch $γ$ teilt.' }
      ], hint: 'Wer sieht die Uhr fliegen? Der misst die längere Zeit.' } },
    { title: 'Strecke für die Besatzung',
      lines: ['Erdsystem: Strecke 8 Lj, Flugdauer 10 J.', 'Besatzung: Strecke 8 Lj, also $8/0{,}8 = 10$ J Flugdauer.', 'Die Borduhr zeigt bei der Ankunft 6 J.'], wrong: 1,
      hint: 'Für die Besatzung bewegen sich Erde und Stern.',
      reason: { q: 'Warum ist die markierte Zeile falsch?', opts: [
        { t: 'Für die Besatzung ist die Strecke kontrahiert: $8/γ = 4{,}8$ Lj, also $4{,}8/0{,}8 = 6$ J – passt zur Borduhr.', ok: true, why: 'Genau. Die 8 Lj sind die Eigenlänge im Erdsystem. Wer mit ihnen im Schiffssystem rechnet, mischt zwei Systeme.' },
        { t: 'Weil die Besatzung schneller als $0{,}8\\,c$ fliegt.', why: 'Die Relativgeschwindigkeit ist in beiden Systemen $0{,}8\\,c$.' },
        { t: 'Weil für die Besatzung die Strecke länger ist: $8·γ$.', why: 'Bewegte Strecken sind kürzer, nicht länger.' }
      ], hint: 'Längenkontraktion: Wer sieht die Strecke fliegen?' } },
    { title: 'Altersunterschied',
      lines: ['$t_{Erde} = 20$ J und $γ = \\frac{5}{3}$.', 'Zweistein altert $τ = \\frac{t_{Erde}}{γ} = 12$ J.', 'Altersunterschied $= t_{Erde}·(γ − 1) ≈ 13{,}3$ J.'], wrong: 2,
      hint: 'Rechne einfach $20 − 12$.',
      reason: { q: 'Warum ist die markierte Zeile falsch?', opts: [
        { t: 'Unterschied $= t_{Erde} − τ = t_{Erde} − \\frac{t_{Erde}}{γ} = t_{Erde}·(1 − \\frac{1}{γ}) = 8$ J.', ok: true, why: 'Genau. $(γ − 1)$ statt $(1 − 1/γ)$ ist ein beliebter Umformungsfehler. Gegenprobe: $20 − 12 = 8$.' },
        { t: 'Weil der Unterschied immer $γ$ Jahre ist.', why: 'Nein, der Unterschied hängt auch von der Reisedauer ab.' },
        { t: 'Weil Zweistein älter ist.', why: 'Zweistein ist jünger.' }
      ], hint: 'Klammer ausmultiplizieren und mit $20 − 12$ vergleichen.' } },
    { title: 'Zweisteins Bilanz',
      lines: ['Hinflug: Die Erduhr läuft für Zweistein langsam, $+3{,}6$ J.', 'Umkehr: „jetzt auf der Erde“ springt um $\\frac{v·L}{c^2} = 6{,}4$ J.', 'Rückflug: wieder $+3{,}6$ J.'], wrong: 1,
      hint: 'Die Summe muss 20 J ergeben.',
      reason: { q: 'Warum ist die markierte Zeile falsch?', opts: [
        { t: 'Bei der Umkehr kippt die Gleichzeitigkeit von „Hinflug“ auf „Rückflug“: Der Sprung ist $\\frac{2·v·L}{c^2} = 12{,}8$ J. Gegenprobe: $3{,}6 + 12{,}8 + 3{,}6 = 20$ ✓.', ok: true, why: 'Genau. Mit 6,4 J käme nur $13{,}6$ J heraus – die Gegenprobe deckt den Fehler auf.' },
        { t: 'Weil es bei der Umkehr gar keinen Sprung gibt.', why: 'Ohne Sprung käme Zweistein auf 7,2 J statt 20 J – Widerspruch zum Wiedersehen.' },
        { t: 'Weil der Sprung $γ·6{,}4$ J beträgt.', why: 'In $v·L_0/c^2$ steckt kein $γ$. Der Sprung ist einfach doppelt so groß.' }
      ], hint: 'Rezept, Schritt 5: Gegenprobe – die Summe muss 20 sein.' } },
    { title: 'Gemischt gerechnet',
      lines: ['Erdsystem: $t_{Erde} = \\frac{8\\,\\text{Lj}}{0{,}8\\,c} = 10$ J.', 'Erdsystem: $t_{Erde} = \\frac{4{,}8\\,\\text{Lj}}{0{,}8\\,c} = 6$ J.', 'Schiffssystem: $τ = \\frac{4{,}8\\,\\text{Lj}}{0{,}8\\,c} = 6$ J.'], wrong: 1,
      hint: 'In welchem System gelten die 4,8 Lj?',
      reason: { q: 'Warum ist die markierte Zeile falsch?', opts: [
        { t: 'Die 4,8 Lj gelten nur im Schiffssystem. Rezept: in **einem** System durchrechnen, keine Größen aus zwei Systemen mischen.', ok: true, why: 'Genau. Erdzeit gehört zur Erdstrecke (8 Lj), Bordzeit zur Schiffsstrecke (4,8 Lj).' },
        { t: 'Weil man $4{,}8\\,\\text{Lj}·0{,}8\\,c$ rechnen muss.', why: 'Zeit ist Weg durch Geschwindigkeit. Das Problem ist die Strecke aus dem falschen System.' },
        { t: 'Weil 4,8 Lj falsch berechnet sind.', why: '$8/γ = 4{,}8$ Lj stimmt – nur nicht im Erdsystem.' }
      ], hint: 'Rezept, Schritt 4: in EINEM System.' } },
    { title: 'Reihenfolge von Ereignissen',
      lines: ['Garage: E1 und E2 liegen $Δx = 4$ m auseinander, aber $c·Δt = 1{,}25$ m.', 'Darum darf ihre Reihenfolge je nach System kippen.', 'Die Reihenfolge zweier Ereignisse kann immer kippen – auch Ursache und Wirkung.'], wrong: 2,
      hint: 'Kann ein Lichtsignal von einem Ereignis zum anderen kommen?',
      reason: { q: 'Warum ist die markierte Zeile falsch?', opts: [
        { t: 'Kippen kann die Reihenfolge nur, wenn $Δx > c·Δt$ – dann kann kein Signal das eine Ereignis mit dem anderen verbinden. Ursache und Wirkung bleiben in allen Systemen in derselben Reihenfolge.', ok: true, why: 'Genau. Wäre E1 die Ursache von E2, müsste ein Signal höchstens mit $c$ von E1 nach E2 laufen – dann wäre $Δx ≤ c·Δt$ und die Reihenfolge fest.' },
        { t: 'Weil die Reihenfolge nie kippen kann.', why: 'Doch – bei der Garage kippt sie: Garagensystem E1 vor E2, Autosystem E2 vor E1.' },
        { t: 'Weil das nur bei Lichtgeschwindigkeit geht.', why: 'Das Kippen hängt vom Abstand der Ereignisse ab ($Δx$ gegen $c·Δt$), nicht davon, dass etwas mit $c$ fliegt.' }
      ], hint: 'Rückbezug Welt 3: raumartig getrennte Ereignisse.' } },
    { title: 'Mindestgeschwindigkeit',
      lines: ['Bedingung fürs Garagensystem: $\\frac{5\\,\\text{m}}{γ} ≤ 4\\,\\text{m}$.', 'Also $γ_{min} = \\frac{5}{4}$.', 'Also $v_{min} = c·\\sqrt{1 − γ_{min}^2}$.'], wrong: 2,
      hint: 'Setz $γ_{min} = 1{,}25$ ein: Was steht dann unter der Wurzel?',
      reason: { q: 'Warum ist die markierte Zeile falsch?', opts: [
        { t: 'Die Umkehrformel lautet $v = c·\\sqrt{1 − 1/γ^2}$. Mit $γ = 5/4$: $v = c·\\sqrt{1 − 16/25} = 0{,}6\\,c$.', ok: true, why: 'Genau. Mit $1 − γ^2$ stünde eine negative Zahl unter der Wurzel – schon das zeigt, dass etwas nicht stimmt.' },
        { t: 'Weil $γ_{min} = 4/5$ sein muss.', why: '$γ$ ist immer mindestens 1. $γ = 5/4$ stimmt.' },
        { t: 'Weil die Bedingung $5\\,\\text{m}·γ ≤ 4$ m lauten muss.', why: 'Bewegte Längen sind kürzer: $5/γ$. Die Bedingung stimmt.' }
      ], hint: 'Umkehrung aus Welt 2: $v = c·\\sqrt{1 − 1/γ^2}$.' } }
  ];

  registerMode('w4', 'errors', (root, ctx) => {
    let idx = 0, mistakes = 0;
    const saved = Store.data.parts['w4/errors'] || {};
    if (!ctx.done() && Number.isInteger(saved.i)) { idx = Math.min(saved.i, ITEMS.length); mistakes = saved.mistakes || 0; }
    if (ctx.done()) idx = ITEMS.length;

    const head = h('div', { class: 'sheet lined stack-s' });
    const cardSlot = h('div');
    const reasonSlot = h('div');
    const nextSlot = h('div');
    root.append(
      profSays('In jeder Karte ist **genau eine** Zeile falsch. Tippe sie an – dann begründe, warum. Die Fehler sind die Klassiker bei Verknüpfungsaufgaben.', { scale: 2 }),
      head, cardSlot, reasonSlot, nextSlot,
      why('**Die sechs Klassiker von Welt 4:** „ist ja symmetrisch“, „die Beschleunigung bremst die Uhr“, „beim Garagen-Paradoxon hat einer unrecht“, „Längenkontraktion ist nur optisch“, Eigenzeit beim falschen Zwilling und die nicht kontrahierte Strecke für die Besatzung. Dazu: Größen aus zwei Systemen mischen. Gegen fast alle hilft das Rezept – vor allem die Gegenprobe.', 'Die Klassiker'));

    function persist() { Store.data.parts['w4/errors'] = { i: idx, mistakes }; Store.save(); }

    function show() {
      head.innerHTML = ''; cardSlot.innerHTML = ''; reasonSlot.innerHTML = ''; nextSlot.innerHTML = '';
      if (idx >= ITEMS.length) {
        head.append(h('div', { class: 'row' }, h('h2', { class: 'ink' }, 'Alle Fehler gefunden!'), h('span', { class: 'pixel' }, mistakes ? `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'}` : 'ohne Fehler')),
          h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => { idx = 0; mistakes = 0; persist(); show(); } }, 'Nochmal jagen')));
        ctx.setHelp({ task: 'Fehlerjagd Welt 4: alle Karten geschafft.', answer: '', feedback: '' });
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
              if (idx >= ITEMS.length) {
                ctx.finish(starsFrom(mistakes, 1, 4), `Fehlerjagd geschafft! ${mistakes ? mistakes + ' Fehlversuch(e).' : 'Alle Fehler auf Anhieb gefunden.'} Die Stolperfallen der Verknüpfungsaufgaben kennst du jetzt.`);
                Store.data.parts['w4/errors'] = {};
                Store.save();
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
