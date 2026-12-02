'use strict';
/* =====================================================================
   Welt 6 · Modus 8: Fehlerjagd
   In jeder Karte ist genau eine Zeile falsch (Position gemischt). Erst die
   Zeile antippen, dann begründen. Jede Zeile hat ihre eigene Begründung.
   Enthält die vier Fallen der Welt und typische Rechenfehler.
   ===================================================================== */
(() => {
  const K = W6Kit;

  const ITEMS = [
    { title: 'Längenkontraktion auf dem Foto?',
      lines: ['Die Längenkontraktion misst man mit gleichzeitig gesetzten Marken.', 'Ein Foto zeigt Licht, das zu verschiedenen Zeiten losgeschickt wurde.', 'Auf einem Foto sieht man die Längenkontraktion direkt.'], wrong: 2,
      ok: ['Stimmt: Messen heißt, Anfang und Ende gleichzeitig im eigenen Inertialsystem zu markieren (Welt 2).', 'Stimmt: Gleichzeitig angekommen heißt nicht gleichzeitig losgeschickt.'],
      hint: 'Messen = gleichzeitig markieren. Sehen = gleichzeitig ankommen.',
      opts: [
        { t: 'Ein Foto mischt Licht aus verschiedenen Zeiten, es zeigt nicht die gemessene Länge.', ok: true, why: 'Genau. Die Längenkontraktion ist eine Messung. Auf dem Foto kommen Laufzeiteffekte dazu: Ein quer anfliegender Stab wirkt gebogen, ein vorbeifliegender Würfel gedreht (Bonus).' },
        { t: 'Weil es die Längenkontraktion in Wirklichkeit gar nicht gibt, sie ist nur gerechnet.', why: 'Doch: Gleichzeitig gesetzte Marken haben wirklich den Abstand $\\frac{L_0}{γ}$. Sie ist nur nicht direkt auf Fotos zu sehen.' },
        { t: 'Weil Kameras für so schnelle Objekte zu langsam sind.', why: 'Es geht nicht um Technik: Auch eine perfekte Kamera sammelt Licht, das zu verschiedenen Zeiten losgeschickt wurde.' }
      ] },
    { title: 'Widerlegt Überlicht die Relativität?',
      lines: ['$v = 0{,}8\\,c$ ⇒ $v_{schein} = \\frac{0{,}8\\,c}{0{,}2} = 4\\,c$', 'Das Objekt selbst ist langsamer als Licht.', 'Also widerlegt $v_{schein} = 4\\,c$ die Relativitätstheorie.'], wrong: 2,
      ok: ['Stimmt: Bei Annäherung ist $v_{schein} = \\frac{v}{1 − v/c}$.', 'Stimmt: $0{,}8\\,c < c$, gemessen ist es langsamer als Licht.'],
      hint: 'Wodurch teilt man, um auf $4\\,c$ zu kommen?',
      opts: [
        { t: 'Die $4\\,c$ sind nur gesehen, weil die Ankünfte gestaucht sind.', ok: true, why: 'Genau. Man teilt die Strecke durch die **gesehene** Dauer $Δt·(1 − v/c)$. Gemessen fliegt das Objekt mit $0{,}8\\,c$, nichts ist schneller als Licht.' },
        { t: 'Weil $4\\,c$ falsch gerechnet ist, richtig wären nämlich $0{,}8\\,c$.', why: 'Gerechnet ist richtig: $v_{schein} = 4\\,c$. Falsch ist nur der Schluss, denn es ist ein Laufzeiteffekt.' },
        { t: 'Weil die Relativitätstheorie Überlicht ausdrücklich erlaubt.', why: 'Kein Körper erreicht $c$. Hier ist aber auch nichts schneller als Licht: Es ist ein Laufzeiteffekt.' }
      ] },
    { title: 'Was ich sehe, passiert jetzt?',
      lines: ['Licht vom Mond braucht etwa 1,3 s bis zu uns.', 'Die Sonne sehen wir so, wie sie vor etwa 8 min 19 s war.', 'Was ich sehe, passiert genau in diesem Moment.'], wrong: 2,
      ok: ['Stimmt: $\\frac{3{,}84·10^{8}\\,\\text{m}}{3·10^{8}\\,\\text{m/s}} ≈ 1{,}3$ s.', 'Stimmt: $\\frac{1{,}496·10^{11}\\,\\text{m}}{3·10^{8}\\,\\text{m/s}} ≈ 499$ s $≈ 8$ min 19 s.'],
      hint: 'Licht braucht für die Strecke $s$ die Zeit $\\frac{s}{c}$.',
      opts: [
        { t: 'Licht braucht Zeit: Je weiter weg etwas ist, desto älter ist sein Bild.', ok: true, why: 'Mitschrift (IMG_45843): „Alles, was man sieht, ist in der Vergangenheit passiert. Je weiter etwas weg ist, desto weiter in der Vergangenheit.“' },
        { t: 'Weil das Auge selbst eine kurze Reaktionszeit hat.', why: 'Die kommt noch dazu, ist aber nicht der Punkt: Schon das Licht war $\\frac{s}{c}$ unterwegs.' },
        { t: 'Weil Licht auf dem Weg zu uns immer langsamer wird.', why: 'Im Vakuum ist Licht immer $c$ schnell (Postulat 2). Es braucht einfach Zeit für die Strecke.' }
      ] },
    { title: 'Biegung = Längenkontraktion?',
      lines: ['Der Stab fliegt quer zu seiner Länge direkt auf die Kamera zu.', 'Gemessen ist er gerade und nicht kontrahiert.', 'Die Biegung auf dem Foto ist seine Längenkontraktion.'], wrong: 2,
      ok: ['Stimmt: Das ist die Situation beim hyperbolischen Stab.', 'Stimmt: Kontraktion gibt es nur in Bewegungsrichtung, quer dazu bleibt er 4 Ls lang.'],
      hint: 'In welche Richtung wirkt die Längenkontraktion, und woher kommt die Biegung?',
      opts: [
        { t: 'Quer zur Bewegung gibt es keine Kontraktion, die Biegung ist ein Laufzeiteffekt.', ok: true, why: 'Genau. Die Biegung entsteht, weil das Licht von den Enden früher losflog, als der Stab weiter weg war. Die Verzerrung ist ein zusätzlicher Effekt, nicht die Kontraktion.' },
        { t: 'Weil die Längenkontraktion Gegenstände in Bewegungsrichtung verlängert statt verkürzt.', why: 'Längenkontraktion verkürzt, aber nur längs der Bewegung. Mit der Biegung hat sie nichts zu tun.' },
        { t: 'Weil die Biegung in Wahrheit von der Zeitdilatation kommt.', why: 'Auch nicht: Die Biegung entsteht allein durch die verschiedenen Lichtlaufzeiten zu den Stabpunkten.' }
      ] },
    { title: 'Nach vorne oder nach hinten?',
      lines: ['Licht von den Stabenden hat den längeren Weg zur Kamera.', 'Es wurde also früher losgeschickt als das Licht der Mitte.', 'Damals war der Stab näher, darum erscheinen die Enden nach vorne gebogen.'], wrong: 2,
      ok: ['Stimmt: Die Enden liegen seitlich, ihr Weg ist schräg und länger.', 'Stimmt: Gleiche Ankunft, längerer Weg ⇒ früherer Start.'],
      hint: 'Der Stab fliegt auf die Kamera zu. Wo war er früher?',
      opts: [
        { t: 'Damals war der anfliegende Stab weiter weg, also Biegung nach hinten.', ok: true, why: 'Genau. Je früher ein Lichtpunkt losflog, desto weiter weg war der Stab da. Das Bild biegt sich nach hinten, exakt zu einer Hyperbel.' },
        { t: 'Weil das Licht von den Enden in Wahrheit später losgeschickt wurde als das der Mitte.', why: 'Nein, früher (längerer Weg). Der Fehler steckt im letzten Schritt: Früher war der Stab weiter weg, nicht näher.' },
        { t: 'Weil die Enden gemessen vor der Mitte liegen.', why: 'Gemessen liegen alle Punkte gleich weit weg. Der Fehler: Früher war der anfliegende Stab weiter weg.' }
      ] },
    { title: 'Die Formel bei Annäherung',
      lines: ['Annäherung: $Δt_{sehen} = Δt·(1 − \\frac{v}{c})$', '$v_{schein} = \\frac{s}{Δt_{sehen}}$ mit $s = v·Δt$', 'Also bei Annäherung $v_{schein} = \\frac{v}{1 + v/c}$'], wrong: 2,
      ok: ['Stimmt: Jeder spätere Blitz hat einen um $v·Δt$ kürzeren Weg.', 'Stimmt: Strecke durch gesehene Dauer.'],
      hint: 'Setz $Δt_{sehen}$ aus der ersten Zeile ein.',
      opts: [
        { t: 'Einsetzen gibt $\\frac{v}{1 − v/c}$; $1 + v/c$ gehört zum Wegflug.', ok: true, why: '$v_{schein} = \\frac{v·Δt}{Δt·(1 − v/c)} = \\frac{v}{1 − v/c}$. Mit $1 + v/c$ im Nenner rechnet man beim **Wegflug** (Bonus).' },
        { t: 'Weil richtig $v_{schein} = v·(1 − \\frac{v}{c})$ wäre.', why: '$(1 − v/c)$ steht im Nenner, weil man durch $Δt_{sehen}$ teilt: $\\frac{v·Δt}{Δt·(1 − v/c)}$.' },
        { t: 'Weil richtig $v_{schein} = γ·v$ wäre, mit dem Gammafaktor aus Welt 2.', why: '$γ$ kommt hier gar nicht vor, es ist ein reiner Laufzeiteffekt. Richtig: $\\frac{v}{1 − v/c}$.' }
      ] },
    { title: 'Ankunft eines Blitzes',
      lines: ['Ein Blitz wird bei $t = 10$ J ausgesandt, 2 Lj von Einstein entfernt.', 'Das Licht braucht für die 2 Lj genau 2 Jahre.', 'Es kommt also bei $t = 10 − 2 = 8$ J bei Einstein an.'], wrong: 2,
      ok: ['Stimmt: Das sind die gegebenen Daten des Blitzes.', 'Stimmt: Licht schafft 1 Lj pro Jahr.'],
      hint: 'Kommt das Licht vor oder nach dem Aussenden an?',
      opts: [
        { t: 'Ankunft = Aussendezeit **plus** Laufzeit, also $10 + 2 = 12$ J.', ok: true, why: 'Genau. Das Licht kommt nach dem Aussenden an: $t_{an} = t_{aus} + \\frac{d}{c}$.' },
        { t: 'Weil Licht für 2 Lj nur ein einziges Jahr braucht.', why: 'Doch 2 Jahre: Licht schafft 1 Lj pro Jahr. Der Fehler ist das Minus.' },
        { t: 'Weil man die Laufzeit hier gar nicht berücksichtigen muss.', why: 'Doch: Genau die Laufzeit macht den Unterschied zwischen Sehen und Messen. Sie wird aber addiert.' }
      ] },
    { title: '„beobachten“ in der Mitschrift',
      lines: ['Mitschrift: „hyperbolischer Stab: sehen“', 'Mitschrift: „Stab: beobachten“, gemeint ist das Messen.', '„Beobachten“ heißt anschauen, also ist auch der beobachtete Stab gebogen.'], wrong: 2,
      ok: ['Stimmt: Das gesehene Bild ist eine Hyperbel.', 'Stimmt: Beobachten heißt in der Physik, im eigenen Inertialsystem zu messen.'],
      hint: 'Was meint die Physik mit „beobachten“?',
      opts: [
        { t: 'In der Physik heißt beobachten: messen. Gemessen ist der Stab gerade.', ok: true, why: 'Genau. Die Mitschrift stellt Sehen (Hyperbel) und Beobachten (Messung: gerade) gegenüber.' },
        { t: 'Weil der Stab weder gesehen noch gemessen gebogen ist.', why: 'Gesehen ist er sehr wohl gebogen (Laufzeiteffekt). Nur gemessen ist er gerade.' },
        { t: 'Weil man einen so schnellen Stab gar nicht beobachten kann, nur fotografieren.', why: 'Man kann ihn messen (Marken, Uhren vor Ort) und sehen (Licht). Beides geht, liefert aber Verschiedenes.' }
      ] },
    { title: 'Die Uhr im Anflug',
      lines: ['Gemessen geht die Borduhr eines anfliegenden Schiffs um den Faktor $γ$ langsamer.', 'Gesehen kommen ihre Ticks beim Anflug gestaucht an.', 'Darum sieht man die Uhr beim Anflug langsamer gehen.'], wrong: 2,
      ok: ['Stimmt: Zeitdilatation (Welt 2).', 'Stimmt: Jeder spätere Tick hat einen kürzeren Lichtweg.'],
      hint: 'Was überwiegt beim Anflug: $γ$ oder $(1 − v/c)$?',
      opts: [
        { t: 'Die Stauchung überwiegt: Gesehen geht die Uhr beim Anflug schneller.', ok: true, why: '$γ·(1 − v/c) = \\sqrt{\\frac{1 − v/c}{1 + v/c}} < 1$. Bei $0{,}8\\,c$: $\\frac{5}{3}·0{,}2 = \\frac{1}{3}$, die Uhr scheint 3-mal so schnell zu gehen (Welt 4: 3 Grüße pro Jahr im Anflug).' },
        { t: 'Weil die Borduhr gemessen gar nicht langsamer geht, sondern gleich schnell.', why: 'Gemessen geht sie langsamer, die Zeitdilatation stimmt. Falsch ist der Schluss über das Sehen.' },
        { t: 'Weil man eine Uhr im Anflug gar nicht sehen kann.', why: 'Durchs Teleskop kann man sie sehen. Beim Anflug tickt sie gesehen schneller.' }
      ] }
  ];

  function markDef(I, k) {
    const q = `**${I.title}** Genau eine der drei Zeilen ist falsch. Tippe sie an.`;
    const task = `Fehlerjagd „${I.title}“: Genau eine dieser Zeilen ist falsch: ${I.lines.map((l, i) => `(${i + 1}) ${plain(l)}`).join(' ')}`;
    const okWhy = i => (i === I.wrong ? '' : I.ok[i < I.wrong ? i : i - 1]);
    return {
      type: 'custom', q,
      done: rec => {
        const card = qcard({ q, label: `Karte ${k + 1}: finden`, ctx: { task, tries: rec.tries || [], solved: true, feedback: `Falsch ist: ${plain(I.lines[I.wrong])}` } });
        card.add(h('div', { class: 'err-lines' }, ...I.lines.map((l, i) => h('button', { class: 'err-line' + (i === I.wrong ? ' ok' : ' dim'), type: 'button', disabled: true, html: rich(l) }))),
          feedback(true, { title: 'Schon gefunden', body: 'Die markierte Zeile ist falsch. Die Begründung steht auf der nächsten Karte.' }));
        return card;
      },
      make: finish => {
        const card = qcard({ q, label: `Karte ${k + 1}: finden`, ctx: { task } });
        const list = h('div', { class: 'err-lines' });
        const fb = h('div', { class: 'stack-s' });
        let m = 0, found = false;
        shuffle(I.lines.map((_, i) => i)).forEach(i => {
          const b = h('button', { class: 'err-line', type: 'button', html: rich(I.lines[i]) });
          b.addEventListener('click', () => {
            if (found || b.disabled) return;
            fb.innerHTML = '';
            if (i === I.wrong) {
              found = true;
              b.classList.add('ok');
              $$('.err-line', list).forEach(x => { x.disabled = true; if (x !== b) x.classList.add('dim'); });
              askCtx(card, { tries: card._ask.tries.concat({ t: plain(I.lines[i]), ok: true }), solved: true, feedback: 'Diese Zeile ist falsch. Begründung auf der nächsten Karte.' });
              fb.append(feedback(true, { title: 'Richtig markiert!', body: 'Jetzt begründen: Warum ist diese Zeile falsch? (Weiter)' }));
              stamp(card, true); Sound.play('ok');
              finish(m);
              return;
            }
            m++;
            b.classList.add('bad'); b.disabled = true;
            askCtx(card, { tries: card._ask.tries.concat({ t: plain(I.lines[i]), ok: false }), feedback: 'Diese Zeile stimmt: ' + plain(okWhy(i)) });
            fb.append(feedback(false, { title: 'Diese Zeile stimmt.', reason: okWhy(i), hint: I.hint }));
            stamp(card, false); Sound.play('no');
          });
          list.append(b);
        });
        card.add(list, fb);
        return card;
      }
    };
  }
  const reasonDef = (I, k) => ({ type: 'mcq', label: `Karte ${k + 1}: begründen`, q: `„${I.title}“: Diese Zeile ist falsch: „${I.lines[I.wrong]}“. Warum?`, opts: I.opts, hint: I.hint });

  registerMode('w6', 'errors', (root, ctx) => {
    const sv = Store.data.parts['w6/errors'] || {};
    const st = { i: sv.i, pos: sv.pos, rec: sv.rec };
    const save = () => { Store.data.parts['w6/errors'] = { i: st.i, pos: st.pos, rec: st.rec }; Store.save(); };
    ctx.setHelp({ task: 'Fehlerjagd zur optischen Verzerrung: In jeder Karte ist genau eine Zeile falsch. Erst finden, dann begründen.' });
    const defs = ITEMS.flatMap((I, k) => [markDef(I, k), reasonDef(I, k)]);
    const series = K.series({
      label: 'Schritt', defs, st, save,
      onAll: () => {
        const m = K.mistakesOf(st);
        ctx.finish(starsFrom(m, 2, 5), `Fehlerjagd geschafft! ${m ? m + ' Fehlversuch(e).' : 'Alle Fehler auf Anhieb gefunden.'} Die vier Fallen dieser Welt kennst du jetzt.`);
        Progress.clearPart('w6', 'errors');
      }
    });
    root.append(
      profSays('In jeder Karte ist **genau eine** Zeile falsch. Tippe sie an, dann begründe auf der nächsten Karte, warum. Dabei sind die vier großen Fallen dieser Welt.', { scale: 2 }),
      series.el,
      why('**Die vier Fallen:** „Wir sehen die Längenkontraktion direkt.“ – „Scheinbare Überlichtgeschwindigkeit widerlegt die Relativitätstheorie.“ – „Was ich sehe, passiert jetzt.“ – „Die Verzerrung ist die Längenkontraktion.“ Gegen alle hilft derselbe Satz: **Sehen ≠ Messen.**', 'Die vier Fallen'));
    return () => {};
  });
})();
