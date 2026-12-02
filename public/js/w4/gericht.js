'use strict';
/* =====================================================================
   Welt 4 · Modus 6: Paradox-Gericht
   Paradox-Behauptungen vor Gericht. Ich bin Richter: Welcher Effekt löst
   sie auf (Zeitdilatation, Längenkontraktion, Gleichzeitigkeit), und
   welche Annahme war falsch? Danach das Urteil mit Begründung.
   ===================================================================== */
(() => {
  const EFFECTS = {
    td: 'Zeitdilatation',
    lc: 'Längenkontraktion',
    sim: 'Relativität der Gleichzeitigkeit'
  };

  const CASES = [
    { who: 'Herr Klassisch', title: 'Die Garage, die gleichzeitig passt und nicht passt',
      claim: 'Die Garage sagt: Das 5-m-Auto ist bei $0{,}8\\,c$ nur 3 m lang und passt in die 4-m-Garage. Der Fahrer sagt: Die Garage ist nur 2,4 m lang, es passt nie. **Die Relativitätstheorie widerspricht sich!**',
      effect: 'sim', effectWhy: {
        td: 'Uhrengänge spielen hier keine Hauptrolle. Der Knackpunkt ist das Wort „gleichzeitig“ in „beide Tore gleichzeitig zu“.',
        lc: 'Die Längenkontraktion **erzeugt** das Paradoxon (3 m bzw. 2,4 m) – sie löst es nicht auf. Aufgelöst wird es durch die Gleichzeitigkeit.' },
      assume: { q: 'Welche Annahme des Klägers ist falsch?', opts: [
        { t: '„Beide Tore sind gleichzeitig zu“ gilt in jedem System.', ok: true, why: 'Genau. Im Garagensystem schließt die Einfahrt (E1) 4,2 ns vor dem Öffnen der Ausfahrt (E2). Im Autosystem öffnet die Ausfahrt 10,8 ns **vor** dem Schließen der Einfahrt.' },
        { t: 'Das Auto ist im Garagensystem 3 m lang.', why: 'Das stimmt: $5\\,\\text{m}/γ = 3$ m.' },
        { t: 'Die Garage ist im Autosystem 2,4 m lang.', why: 'Das stimmt: $4\\,\\text{m}/γ = 2{,}4$ m.' }
      ] },
      verdict: 'Klage abgewiesen. Beide Rechnungen sind richtig. „Passt hinein“ heißt „beide Tore gleichzeitig zu“ – und Gleichzeitigkeit an verschiedenen Orten ist relativ. Messbar und für alle gleich: kein Tor trifft das Auto.' },

    { who: 'Zweistein', title: 'Wer ist hier eigentlich der Jüngere?',
      claim: 'Für mich bewegt sich doch die Erde mit $0{,}8\\,c$ – erst weg, dann zurück. Also gehen **Einsteins** Uhren langsamer. **Einstein muss beim Wiedersehen jünger sein als ich!**',
      effect: 'sim', effectWhy: {
        td: 'Die Zeitdilatation ist der Grund für den Altersunterschied – aber sie erklärt nicht, warum Zweisteins Gegenrechnung falsch ist. Die fehlende Zutat ist der Gleichzeitigkeitssprung bei der Umkehr.',
        lc: 'Längenkontraktion steckt in Zweisteins Rechnung schon drin (4,8 Lj). Was fehlt, ist der Sprung der Gleichzeitigkeit bei der Umkehr.' },
      assume: { q: 'Welche Annahme des Klägers ist falsch?', opts: [
        { t: 'Die Lage ist symmetrisch – Zweistein bleibt die ganze Zeit in einem Inertialsystem.', ok: true, why: 'Genau. Zweistein wechselt bei der Umkehr das Inertialsystem, Einstein nicht. Dabei springt Zweisteins „jetzt auf der Erde“ um $2·v·L/c^2 = 12{,}8$ J. Bilanz: $3{,}6 + 12{,}8 + 3{,}6 = 20$.' },
        { t: 'Während des Fluges gehen Einsteins Uhren für Zweistein langsamer.', why: 'Das stimmt sogar – auf jedem geraden Teilstück. Das Problem ist der Wechsel des Systems bei der Umkehr.' },
        { t: 'Die Erde ist 8 Lj vom Stern entfernt.', why: 'Das stimmt im Erdsystem.' }
      ] },
      verdict: 'Klage abgewiesen. Einstein bleibt in einem Inertialsystem, Zweistein wechselt es bei der Umkehr („Beschleunigung ist absolut“). Mit dem Gleichzeitigkeitssprung kommt auch Zweistein auf 20 Erdjahre. Zweistein ist 8 Jahre jünger.' },

    { who: 'Frau Schnellrechner', title: 'Die Besatzung muss lügen',
      claim: 'Der Stern ist 8 Lj entfernt, das Schiff fliegt $0{,}8\\,c$. Das dauert **mindestens 10 Jahre**. Wenn die Borduhr 6 Jahre zeigt, rechnet die Besatzung falsch!',
      effect: 'lc', effectWhy: {
        td: 'Aus Erdsicht stimmt das: Die Borduhr geht langsam. Aber die Besatzung argumentiert in **ihrem** System – dort ruht ihre Uhr. Ihr Argument ist die kürzere Strecke.',
        sim: 'Für die Ankunftszeit an Bord braucht man keine Gleichzeitigkeit – nur die Strecke im Schiffssystem.' },
      assume: { q: 'Welche Annahme der Klägerin ist falsch?', opts: [
        { t: 'Die Strecke ist auch für die Besatzung 8 Lj lang.', ok: true, why: 'Genau. Für die Besatzung fliegen Erde und Stern, die Strecke ist auf $8/γ = 4{,}8$ Lj kontrahiert. $4{,}8 / 0{,}8 = 6$ Jahre.' },
        { t: 'Das Schiff fliegt mit $0{,}8\\,c$.', why: 'Das stimmt in beiden Systemen (Relativgeschwindigkeit).' },
        { t: 'Im Erdsystem dauert der Flug 10 Jahre.', why: 'Das stimmt: $8/0{,}8 = 10$.' }
      ] },
      verdict: 'Klage abgewiesen. Die Erde rechnet mit Zeitdilatation ($10/γ = 6$), die Besatzung mit Längenkontraktion ($4{,}8/0{,}8 = 6$). Dasselbe messbare Ergebnis: Die Borduhr zeigt 6 Jahre.' },

    { who: 'Herr Myonski', title: 'Myonen ohne Zeitdilatation',
      claim: 'Im Ruhesystem des Myons läuft seine Uhr ganz normal: $τ_0 = 2{,}2\\,\\text{µs}$. Damit schafft es nur ca. 660 m. **Im Myonsystem dürfte also kein Myon den Boden erreichen!**',
      effect: 'lc', effectWhy: {
        td: 'Im Myonsystem ruht das Myon – seine eigene Uhr ist nicht gedehnt. Dort erklärt etwas anderes, warum es ankommt.',
        sim: 'Die Gleichzeitigkeit braucht man hier nicht. Im Myonsystem ist einfach die Atmosphäre kürzer.' },
      assume: { q: 'Welche Annahme des Klägers ist falsch?', opts: [
        { t: 'Die Atmosphäre ist auch im Myonsystem 10 km dick.', ok: true, why: 'Genau. Im Myonsystem rast die Atmosphäre heran und ist auf $10\\,\\text{km}/γ ≈ 447$ m kontrahiert (bei $0{,}999\\,c$). Das schafft das Myon locker.' },
        { t: 'Im Myonsystem lebt das Myon $2{,}2\\,\\text{µs}$.', why: 'Das stimmt – das ist seine Eigenzeit.' },
        { t: 'Das Myon fliegt fast mit $c$.', why: 'Das stimmt: $0{,}999\\,c$.' }
      ] },
      verdict: 'Klage abgewiesen. Erdsystem: Zeitdilatation ($τ = γ·τ_0$). Myonsystem: Längenkontraktion der Atmosphäre. Gleiches messbares Ergebnis: Viele Myonen kommen am Boden an.' },

    { who: 'Frau Symmetrie', title: 'Zwei langsame Uhren',
      claim: 'Die Erde sagt: Die Schiffsuhr geht langsamer. Das Schiff sagt: Die Erduhr geht langsamer. **Beide Uhren können nicht gleichzeitig die langsamere sein!**',
      effect: 'sim', effectWhy: {
        td: 'Die Zeitdilatation ist ja gerade die Behauptung. Aufgelöst wird der scheinbare Widerspruch durch das, was „gleichzeitig“ beim Uhrenvergleich bedeutet.',
        lc: 'Längen spielen hier keine Rolle – es geht um den Vergleich zweier Uhren an verschiedenen Orten.' },
      assume: { q: 'Welche Annahme der Klägerin ist falsch?', opts: [
        { t: 'Beide vergleichen dieselben Uhrenstände „zur selben Zeit“.', ok: true, why: 'Genau. Wer zwei entfernte Uhren vergleicht, braucht „gleichzeitig“ – und das ist in jedem System anders. Jeder vergleicht andere Ereignispaare, darum gibt es keinen Widerspruch.' },
        { t: 'Für die Erde geht die Schiffsuhr langsamer.', why: 'Das stimmt.' },
        { t: 'Für das Schiff geht die Erduhr langsamer.', why: 'Das stimmt auch.' }
      ] },
      verdict: 'Klage abgewiesen. Solange keiner umkehrt, sieht jeder die Uhr des anderen langsamer – beide haben recht. Erst ein Treffpunkt (Umkehr, Wiedersehen) liefert ein messbares Ergebnis, und das ist eindeutig.' },

    { who: 'Herr Blitz', title: 'Der Zug im Tunnel',
      claim: 'Ein 100-m-Zug fährt mit $0{,}6\\,c$ durch einen 90-m-Tunnel. Im Tunnelsystem ist der Zug nur 80 m lang und ganz im Tunnel, als an beiden Enden **gleichzeitig** ein Blitz einschlägt. Im Zugsystem ist aber der Tunnel nur 72 m lang – **der Zug ragt raus und wird getroffen!**',
      effect: 'sim', effectWhy: {
        td: 'Uhrengänge erklären nicht, warum der Zug im Zugsystem verschont bleibt. Es geht um die Reihenfolge der Blitze.',
        lc: 'Die Längenkontraktion steckt in der Behauptung (80 m bzw. 72 m). Sie löst den Widerspruch nicht auf.' },
      assume: { q: 'Welche Annahme des Klägers ist falsch?', opts: [
        { t: 'Die Blitze schlagen auch im Zugsystem gleichzeitig ein.', ok: true, why: 'Genau. Im Zugsystem schlägt der Blitz am Ausgang **früher** ein – da liegt der heranrückende Tunnelausgang noch vor der Zugspitze – und der Blitz am Eingang **später** – da ist der Tunneleingang schon hinter dem Zugende vorbei. Kein Treffer, in beiden Systemen.' },
        { t: 'Der Tunnel ist im Zugsystem 72 m lang.', why: 'Das stimmt: $90\\,\\text{m}/1{,}25 = 72$ m.' },
        { t: 'Der Zug ist im Tunnelsystem 80 m lang.', why: 'Das stimmt: $100\\,\\text{m}/1{,}25 = 80$ m.' }
      ] },
      verdict: 'Klage abgewiesen. Messbares Ergebnis (Treffer ja oder nein) ist in beiden Systemen gleich: kein Treffer. Die Blitze sind nur im Tunnelsystem gleichzeitig.' },

    { who: 'Frau Sternuhr', title: 'Die Uhr am Stern lügt',
      claim: 'Bei der Ankunft sagt die Besatzung: Auf der Erde ist es jetzt 3,6 Jahre nach dem Start. Die Uhr am Stern zeigt aber 10 Jahre – und die ist mit der Erduhr synchronisiert! **Eine der beiden Uhren geht falsch.**',
      effect: 'sim', effectWhy: {
        td: 'Die 3,6 J kommen aus der Zeitdilatation – aber warum die Sternuhr 10 J zeigt, erklärt erst die Gleichzeitigkeit.',
        lc: 'Die Strecke ist für die Frage, was die Sternuhr anzeigt, nicht entscheidend.' },
      assume: { q: 'Welche Annahme der Klägerin ist falsch?', opts: [
        { t: 'Erd- und Sternuhr sind auch für die Besatzung synchron.', ok: true, why: 'Genau. Synchron sind sie nur im Erdsystem. Vom Schiff aus geht die „hintere“ Sternuhr um $v·L_0/c^2 = 6{,}4$ J vor: $3{,}6 + 6{,}4 = 10$ ✓.' },
        { t: 'Die Sternuhr zeigt bei der Ankunft 10 Jahre.', why: 'Das stimmt – das kann man direkt ablesen, in jedem System.' },
        { t: 'Für die Besatzung laufen die Erduhren langsam.', why: 'Das stimmt: $6/γ = 3{,}6$ J.' }
      ] },
      verdict: 'Klage abgewiesen. Beide Uhren gehen richtig. „Jetzt auf der Erde“ ist eine Gleichzeitigkeitsaussage und damit relativ.' },

    { who: 'Herr Bremser', title: 'Die gebremste Uhr',
      claim: 'Klar ist Zweistein jünger: Bei der Umkehr wird er heftig beschleunigt, und **Beschleunigung bremst die Uhr**. Ohne Beschleunigung gäbe es keinen Altersunterschied.',
      effect: 'td', effectWhy: {
        lc: 'Die Längenkontraktion ist eine Sicht, aber die Frage ist, **wodurch** Uhren langsamer gehen.',
        sim: 'Die Gleichzeitigkeit erklärt Zweisteins Bilanz. Hier geht es aber darum, was den Gang einer Uhr bestimmt: nur $v$.' },
      assume: { q: 'Welche Annahme des Klägers ist falsch?', opts: [
        { t: 'Beschleunigung lässt Uhren langsamer gehen.', ok: true, why: 'Genau. Uhren hängen nur von $v$ ab (Zeitdilatation mit $γ$). Myonen im CERN-Speicherring erfahren rund $10^{18}\\,g$ und leben trotzdem nur $γ$-mal länger. Eine kurze Umkehr ändert das Ergebnis praktisch nicht.' },
        { t: 'Zweistein wird bei der Umkehr beschleunigt.', why: 'Das stimmt – und darum wechselt er das Inertialsystem.' },
        { t: 'Zweistein ist am Ende jünger.', why: 'Das stimmt: 8 Jahre.' }
      ] },
      verdict: 'Klage abgewiesen. Der Altersunterschied entsteht in den langen Flugphasen durch die Zeitdilatation. Die Beschleunigung zeigt nur an, wer das Inertialsystem wechselt – sie bremst keine Uhr.' },

    { who: 'Herr Schaffner', title: 'Einer misst falsch',
      claim: 'Ich habe meinen Zug im Stehen vermessen: 100 m. Die Bahnsteigaufsicht misst beim Vorbeifahren mit $0{,}8\\,c$ nur 60 m. **Sie misst falsch!**',
      effect: 'lc', effectWhy: {
        td: 'Gemessen wird eine Länge, keine Zeitdauer.',
        sim: 'Die Gleichzeitigkeit steckt in der Messmethode (Anfang und Ende gleichzeitig markieren). Der Effekt selbst ist aber die Längenkontraktion.' },
      assume: { q: 'Welche Annahme des Klägers ist falsch?', opts: [
        { t: 'Es gibt nur eine „wahre“ Länge des Zuges.', ok: true, why: 'Genau. $L_0 = 100$ m ist die Eigenlänge im Zugsystem. Im Bahnsteigsystem ist der Zug $L_0/γ = 60$ m lang. Beide messen richtig – mit ihrer jeweiligen Gleichzeitigkeit.' },
        { t: 'Die Eigenlänge des Zuges ist 100 m.', why: 'Das stimmt.' },
        { t: 'Der Zug fährt mit $0{,}8\\,c$.', why: 'Das stimmt.' }
      ] },
      verdict: 'Klage abgewiesen. Längenkontraktion ist eine echte Messung, keine Täuschung. Wie der Zug dabei **aussieht** (Fotos, Lichtlaufzeiten), ist ein eigenes Thema – Welt 6.' }
  ];

  registerMode('w4', 'gericht', (root, ctx) => {
    const sv = Store.data.parts['w4/gericht'] || {};
    let idx = !ctx.done() && Number.isInteger(sv.i) ? Math.min(sv.i, CASES.length) : 0;
    let phase = !ctx.done() && Number.isInteger(sv.p) ? sv.p : 0;    // 0 Effekt, 1 Annahme, 2 Urteil
    let mistakes = !ctx.done() && Number.isInteger(sv.m) ? sv.m : 0;
    if (ctx.done()) idx = CASES.length;

    const head = h('div', { class: 'sheet lined stack-s court-case' });
    const slot = h('div', { class: 'stack' });
    root.append(
      profSays('Willkommen im **Paradox-Gericht**. Du bist Richter. Jede Klage behauptet, die Relativitätstheorie widerspreche sich. Du entscheidest: **Welcher Effekt löst das auf** – und **welche Annahme** des Klägers war falsch?', { scale: 2 }),
      head, slot,
      why('**Die drei Werkzeuge des Gerichts:**<br>**Zeitdilatation:** Bewegte Uhren gehen langsamer, $Δt = γ·Δt_0$.<br>**Längenkontraktion:** Bewegte Längen sind kürzer, $L = L_0/γ$.<br>**Relativität der Gleichzeitigkeit:** Was in einem System gleichzeitig ist, ist es in einem anderen nicht (Welt 3). Faustregel: Wenn zwei Systeme Widersprüchliches über **gleichzeitige** Dinge an **verschiedenen Orten** sagen – Garage, Tunnel, „jetzt auf der Erde“ – ist es fast immer die Gleichzeitigkeit.', 'Werkzeugkasten'));

    function persist() { Store.data.parts['w4/gericht'] = { i: idx, p: phase, m: mistakes }; Store.save(); }

    function show() {
      head.innerHTML = ''; slot.innerHTML = '';
      if (idx >= CASES.length) {
        head.append(h('h2', { class: 'ink' }, 'Alle Klagen verhandelt!'), h('p', {}, 'Keine einzige hat gehalten – die Relativitätstheorie widerspricht sich nicht. Du kannst den Modus jederzeit wieder spielen.'),
          h('div', { class: 'row' }, h('button', { class: 'btn', onclick: () => { idx = 0; phase = 0; mistakes = 0; persist(); show(); } }, 'Nochmal verhandeln')));
        ctx.setHelp({ task: 'Paradox-Gericht: alle Fälle verhandelt.', answer: '', feedback: '' });
        return;
      }
      const K = CASES[idx];
      head.append(
        h('div', { class: 'row' }, h('span', { class: 'pixel red' }, `Fall ${idx + 1}/${CASES.length}`), h('h3', {}, K.title),
          h('span', { class: 'muted' }, mistakes ? `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'}` : '')),
        h('div', { class: 'court-claim', html: `<span class="who">Kläger: ${esc(K.who)}</span>${rich(K.claim)}` }));
      ctx.setHelp({ task: `Paradox-Gericht, Fall ${idx + 1}: ${K.title}. Behauptung von ${K.who}: ${plain(K.claim)}`, answer: '', feedback: '' });

      if (phase >= 1) slot.append(feedback(true, { title: 'Effekt: ' + EFFECTS[K.effect], body: '' }));
      if (phase === 0) {
        const opts = Object.entries(EFFECTS).map(([k, t]) => ({ t, ok: k === K.effect, why: k === K.effect ? 'Richtig erkannt. Jetzt die falsche Annahme.' : K.effectWhy[k] }));
        slot.append(mcq({ q: '**Frage 1 an das Gericht:** Welcher Effekt löst diesen Fall auf?', label: 'Effekt wählen', opts, mix: false,
          hint: 'Geht es um eine Dauer, eine Länge oder um „gleichzeitig an verschiedenen Orten“?',
          onDone: (f, m) => { mistakes += m; phase = 1; persist(); setTimeout(show, 900); } }));
        return;
      }
      if (phase === 1) {
        slot.append(mcq({ q: '**Frage 2:** ' + K.assume.q, label: 'Falsche Annahme finden', opts: K.assume.opts,
          hint: 'Zwei der drei Aussagen stimmen. Welche schmuggelt etwas Absolutes ein?',
          onDone: (f, m) => { mistakes += m; phase = 2; persist(); setTimeout(show, 900); } }));
        return;
      }
      const right = K.assume.opts.find(o => o.ok);
      slot.append(feedback(true, { title: 'Falsche Annahme: ' + plain(right.t), body: right.why }));
      const verdictBox = h('div', { class: 'note court-verdict stack-s' },
        h('span', { class: 'pixel ink' }, 'Urteil'), h('div', { html: rich(K.verdict) }));
      slot.append(verdictBox);
      setTimeout(() => stamp(verdictBox, true, 'ABGEWIESEN'), 120);
      const last = idx === CASES.length - 1;
      slot.append(h('div', { class: 'row' }, h('button', { class: 'btn primary', onclick: () => {
        idx++; phase = 0; persist();
        if (idx >= CASES.length) {
          ctx.finish(starsFrom(mistakes, 1, 4), `Alle Paradoxa abgewiesen! ${mistakes ? mistakes + ' Fehlversuch(e).' : 'Kein einziges Fehlurteil.'}`);
          Store.data.parts['w4/gericht'] = {}; Store.save();
        }
        show();
        head.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
      } }, last ? 'Sitzung schließen' : 'Nächster Fall')));
      ctx.setHelp({ feedback: 'Urteil: ' + plain(K.verdict) });
    }
    show();
  });
})();
