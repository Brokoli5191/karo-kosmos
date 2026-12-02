'use strict';
/* =====================================================================
   Welt 7 · Modus 8: Fehlerjagd
   Pro Karte ist genau eine Zeile falsch (Position gemischt). Erst die
   falsche Zeile antippen, dann begründen. Jede richtige Zeile hat ihre
   eigene Begründung. Die Fallen aus der Angabe sind alle dabei.
   ===================================================================== */
(() => {
  const B = '\\frac{2{,}9·10^{−3}\\,\\text{m·K}}';
  const ITEMS = [
    { title: 'Rote und blaue Sterne',
      lines: ['Je heißer ein Stern, desto kürzer ist die Wellenlänge seines Strahlungsmaximums.', 'Blaue Sterne haben heißere Oberflächen als rote Sterne.', 'Beteigeuze leuchtet rötlich und ist deshalb heißer als der bläulich-weiße Rigel.'],
      ok: [`Stimmt: Das ist Wien, $λ_{max} = ${B}{T}$ – großes $T$, kleines $λ_{max}$.`, 'Stimmt: Bläulich heißt Maximum bei kurzen Wellenlängen, also hohe Temperatur.', null],
      reason: { q: 'Warum ist die Aussage „Beteigeuze leuchtet rötlich und ist deshalb heißer als der bläulich-weiße Rigel“ falsch?',
        opts: [
          { t: 'Rot heißt kühl: Beteigeuze hat ca. 3600 K, Rigel ca. 12 000 K.', ok: true, why: 'Genau. Rot ist die kühlste Glühfarbe. Die Falle „rote Sterne sind heißer“ kommt aus dem Alltag, wo Rot für heiß steht (Wasserhahn).' },
          { t: 'An der Farbe eines Sterns kann man seine Temperatur nicht ablesen.', why: 'Doch: Die Farbe hängt direkt an der Temperatur. Je heißer, desto weiter links das Maximum und desto bläulicher die Mischung.' },
          { t: 'Beteigeuze ist weiter entfernt und wirkt darum rötlicher.', why: 'Die Farbe kommt von der Temperatur, nicht von der Entfernung. Rigel ist sogar weiter weg als Beteigeuze.' }
        ], hint: 'Welche Farbe glüht ein Körper zuerst, wenn er heiß wird?' } },
    { title: 'Die Achsen im HRD',
      lines: ['Im HRD nimmt die Temperatur nach rechts ab.', 'Weiße Zwerge stehen im HRD links unten: heiß, aber lichtschwach.', 'Rote Zwerge stehen im HRD links unten, weil sie kühl und lichtschwach sind.'],
      ok: ['Stimmt: Links stehen die heißen O- und B-Sterne, rechts die kühlen M-Sterne.', 'Stimmt: Weiße Zwerge sind heiß (links), aber wegen ihrer winzigen Oberfläche sehr lichtschwach (unten).', null],
      reason: { q: 'Warum ist die Aussage „Rote Zwerge stehen im HRD links unten, weil sie kühl und lichtschwach sind“ falsch?',
        opts: [
          { t: 'Kühl heißt im HRD rechts – Rote Zwerge stehen rechts unten.', ok: true, why: 'Genau. Die Temperaturachse verkehrt herum zu lesen ist eine typische Falle: heiß links, kühl rechts.' },
          { t: 'Rote Zwerge stehen ganz oben, weil sie rot leuchten.', why: 'Oben stehen die hellsten Sterne. Rote Zwerge sind sehr lichtschwach – sie stehen unten, und zwar rechts.' },
          { t: 'Rote Zwerge kommen im HRD gar nicht vor, sie sind zu dunkel.', why: 'Sie kommen vor: am unteren rechten Ende der Hauptreihe. Proxima Centauri ist so einer.' }
        ], hint: 'Lies die Temperaturachse: Wo stehen die kleinen Zahlen?' } },
    { title: 'Das Ende der Sonne',
      lines: ['Die Sonne wird in rund 5 Mrd. Jahren zum Roten Riesen.', 'Danach stößt sie ihre Hülle als planetarischen Nebel ab.', 'Am Ende explodiert die Sonne als Supernova.'],
      ok: ['Stimmt: Nach rund 10 Mrd. Jahren auf der Hauptreihe – 4,6 davon sind vorbei – bläht sie sich zum Roten Riesen auf.', 'Stimmt: Sonnenähnliche Sterne stoßen am Ende ihre Hülle ab; zurück bleibt ein Weißer Zwerg.', null],
      reason: { q: 'Warum ist die Aussage „Am Ende explodiert die Sonne als Supernova“ falsch?',
        opts: [
          { t: 'Ihre Masse ist zu klein: Nötig sind mehr als etwa 8 Sonnenmassen.', ok: true, why: 'Genau. Die Sonne endet als Weißer Zwerg. Supernovae (Kernkollaps) gibt es nur bei viel massereicheren Sternen.' },
          { t: 'Sie ist zu heiß: Explodieren können nur kühle, rote Sterne.', why: 'Nicht die Temperatur entscheidet, sondern die Masse. Massereiche Sterne explodieren als rote oder als blaue Überriesen.' },
          { t: 'Sie ist zu jung: Supernovae gibt es erst nach 100 Mrd. Jahren.', why: 'Massereiche Sterne explodieren schon nach wenigen Millionen Jahren. Entscheidend ist die Masse, nicht das Alter.' }
        ], hint: 'Was bestimmt den Lebensweg eines Sterns?' } },
    { title: 'Masse und Lebensdauer',
      lines: ['Massereiche Sterne strahlen viel heller als massearme.', 'Ein Stern mit 10 Sonnenmassen hat mehr Brennstoff und lebt deshalb länger als die Sonne.', 'Rote Zwerge leben länger, als das Universum alt ist.'],
      ok: ['Stimmt: Schon ein Hauptreihenstern mit 10 Sonnenmassen ist tausende Male heller als die Sonne.', null, 'Stimmt: Sie verbrennen ihren Wasserstoff extrem sparsam; ihre Lebensdauer liegt weit über 100 Mrd. Jahren.'],
      reason: { q: 'Warum ist die Aussage „Ein Stern mit 10 Sonnenmassen hat mehr Brennstoff und lebt deshalb länger als die Sonne“ falsch?',
        opts: [
          { t: 'Er hat mehr Brennstoff, verbraucht ihn aber viel schneller.', ok: true, why: 'Genau: 10-mal so viel Wasserstoff, aber tausendfache Leuchtkraft. Er lebt nur einige 10 Mio. Jahre, die Sonne rund 10 Mrd. Jahre.' },
          { t: 'Er hat sogar weniger Wasserstoff als die Sonne.', why: 'Er hat mehr Wasserstoff – sonst wäre er nicht so massereich. Er verbraucht ihn nur viel schneller.' },
          { t: 'Er lebt gleich lang, nur seine Farbe ist anders.', why: 'Die Masse bestimmt die Lebensdauer: Massereiche Sterne leben viel kürzer.' }
        ], hint: 'Vergleich Vorrat und Verbrauch.' } },
    { title: 'Rechnung: Sonne',
      lines: ['$T = 5800\\,\\text{K}$', `$λ_{max} = ${B}{5800\\,\\text{K}}$`, '$λ_{max} = 5·10^{−7}\\,\\text{nm}$'],
      ok: ['Stimmt: Das ist die Oberflächentemperatur der Sonne in Kelvin.', 'Stimmt: Wien richtig umgestellt und eingesetzt.', null],
      reason: { q: 'Die Sonne hat $T = 5800\\,\\text{K}$. Was ist am Ergebnis $λ_{max} = 5·10^{−7}\\,\\text{nm}$ falsch?',
        opts: [
          { t: 'Die Einheit: Es sind $5·10^{−7}\\,\\text{m} = 500\\,\\text{nm}$.', ok: true, why: 'Genau. Die Konstante hat m·K, also kommt $λ_{max}$ in Metern heraus. Umgerechnet: $5·10^{−7}\\,\\text{m} = 500\\,\\text{nm}$.' },
          { t: 'Die Rechnung: Man muss mit 5800 multiplizieren.', why: 'Nein: Wien umgestellt heißt dividieren, $λ_{max} = b/T$. Das Teilen war richtig – nur die Einheit stimmt nicht.' },
          { t: 'Die Konstante: Sie hat die Einheit nm·K.', why: 'Die Konstante ist $2{,}9·10^{−3}\\,\\text{m·K}$. Darum kommt $λ_{max}$ in Metern heraus.' }
        ], hint: 'Welche Längeneinheit steckt in $2{,}9·10^{−3}\\,\\text{m·K}$?' } },
    { title: 'Rechnung: Heizspirale',
      lines: ['Die Heizspirale einer Herdplatte glüht bei 800 °C.', 'Also setzt man $T = 800\\,\\text{K}$ in das Wien’sche Gesetz ein.', `Mit $T ≈ 1073\\,\\text{K}$ liegt $λ_{max}$ bei etwa 2,7 µm.`],
      ok: ['Stimmt: Hellrot glühende Heizspiralen haben etwa 800 bis 900 °C.', null, `Stimmt: $${B}{1073\\,\\text{K}} ≈ 2{,}7·10^{−6}\\,\\text{m}$ – Infrarot.`],
      reason: { q: 'Eine Heizspirale hat 800 °C. Was ist an „$T = 800\\,\\text{K}$ einsetzen“ falsch?',
        opts: [
          { t: 'Man muss 273 addieren: $T = 800 + 273 = 1073\\,\\text{K}$.', ok: true, why: 'Genau. Wien braucht die absolute Temperatur: $T$ in K = Temperatur in °C + 273.' },
          { t: 'Man muss 273 abziehen: $T = 800 − 273 = 527\\,\\text{K}$.', why: 'Falsche Richtung: In Kelvin ist die Zahl immer größer als in °C, denn 0 °C = 273 K.' },
          { t: 'Nichts – bei Wien sind °C und K austauschbar.', why: 'Nur Temperaturdifferenzen sind in °C und K gleich. Wien braucht die absolute Temperatur in Kelvin.' }
        ], hint: '0 °C = 273 K.' } },
    { title: 'Wien und die Farbe',
      lines: ['Die Sonne hat ihr Strahlungsmaximum bei etwa 500 nm, also im Blaugrünen.', 'Deshalb leuchtet die Sonne grün.', 'Den Farbeindruck macht die Strahlung im ganzen sichtbaren Bereich.'],
      ok: [`Stimmt: $λ_{max} = ${B}{5800\\,\\text{K}} = 5·10^{−7}\\,\\text{m} = 500\\,\\text{nm}$.`, null, 'Stimmt: Das Auge mischt alle sichtbaren Wellenlängen; bei der Sonne ergibt das Weiß.'],
      reason: { q: 'Das Maximum der Sonne liegt bei 500 nm. Warum ist „Deshalb leuchtet die Sonne grün“ falsch?',
        opts: [
          { t: 'Alle sichtbaren Farben kommen kräftig an, die Mischung ist Weiß.', ok: true, why: 'Genau. Wien liefert die Lage des Maximums, nicht allein den Farbeindruck. Darum gibt es auch keine grünen Sterne.' },
          { t: 'Das Grün wird auf dem Weg zur Erde vom Staub verschluckt.', why: 'Das Sonnenlicht ist schon an der Quelle weiß. Staub spielt dafür keine Rolle.' },
          { t: 'Das Maximum liegt in Wahrheit im Gelben, nicht im Grünen.', why: 'Das Maximum liegt wirklich bei rund 500 nm. Entscheidend ist aber das ganze sichtbare Stück der Kurve, nicht das Maximum.' }
        ], hint: 'Wie breit ist die Kurve um das Maximum herum?' } },
    { title: 'Helligkeit und Größe',
      lines: ['Überriesen sind so hell, weil sie riesig sind.', 'Weiße Zwerge sind lichtschwach, weil sie kühl sind.', 'Gleich heiß, aber heller heißt: größer.'],
      ok: ['Stimmt: Riesige Oberfläche, darum enorme Leuchtkraft – selbst bei kühlen roten Überriesen.', null, 'Stimmt: Bei gleicher Temperatur strahlt jeder Quadratmeter gleich viel ab; mehr Leuchtkraft heißt mehr Fläche.'],
      reason: { q: 'Warum ist die Aussage „Weiße Zwerge sind lichtschwach, weil sie kühl sind“ falsch?',
        opts: [
          { t: 'Sie sind heiß, aber winzig – etwa so groß wie die Erde.', ok: true, why: 'Genau. Sirius B hat rund 25 000 K. Lichtschwach ist er, weil seine Oberfläche so klein ist.' },
          { t: 'Sie sind gar nicht lichtschwach, nur sehr weit weg.', why: 'Die Leuchtkraft hängt nicht von der Entfernung ab. Weiße Zwerge sind wirklich lichtschwach – wegen ihrer winzigen Oberfläche.' },
          { t: 'Sie sind kühl, aber trotzdem riesengroß.', why: 'Beides falsch: Weiße Zwerge sind heiß (links im HRD) und winzig.' }
        ], hint: 'Wo stehen Weiße Zwerge im HRD – links oder rechts?' } },
    { title: 'Die Hauptreihe',
      lines: ['Auf der Hauptreihe verschmilzt ein Stern im Kern Wasserstoff zu Helium.', 'Dort verbringt ein Stern den weitaus größten Teil seines Lebens.', 'Jeder Stern wandert im Laufe seines Lebens die Hauptreihe von links oben nach rechts unten entlang.'],
      ok: ['Stimmt: Das Wasserstoffbrennen im Kern ist das Kennzeichen der Hauptreihe.', 'Stimmt: Die Hauptreihe ist die längste Phase, grob 80 bis 90 % der Lebenszeit.', null],
      reason: { q: 'Warum ist die Aussage „Jeder Stern wandert im Laufe seines Lebens die Hauptreihe von links oben nach rechts unten entlang“ falsch?',
        opts: [
          { t: 'Die Masse legt fest, wo er auf der Hauptreihe sitzt; dort bleibt er fast stehen.', ok: true, why: 'Genau. Die Hauptreihe ist kein Weg, sondern eine Reihe von Sternen verschiedener Masse. Weg geht ein Stern erst am Ende – zum Riesen oder Überriesen.' },
          { t: 'Er wandert schon, aber von rechts unten nach links oben.', why: 'Auch in diese Richtung wandert er nicht: Während des Wasserstoffbrennens bleibt er fast an derselben Stelle.' },
          { t: 'Auf der Hauptreihe gibt es keine Sterne, nur Gaswolken.', why: 'Die Hauptreihe ist voller Sterne – rund 90 % aller Sterne stehen dort, auch die Sonne.' }
        ], hint: 'Was bestimmt die Lage eines Sterns auf der Hauptreihe?' } }
  ];

  registerMode('w7', 'errors', (root, ctx) => {
    const N = ITEMS.length;
    const P = Store.data.parts['w7/errors'] || {};
    const state = Number.isInteger(P.i) && P.seed && P.i < 2 * N ? { seed: P.seed, i: P.i, mistakes: P.mistakes || 0, log: P.log || [] } : { seed: W7.newSeed(), i: 0, mistakes: 0, log: [] };
    const save = () => { Store.data.parts['w7/errors'] = { seed: state.seed, i: state.i, mistakes: state.mistakes, log: state.log }; Store.save(); };
    save();
    /* Zeilen pro Karte gemischt, aber nach dem Neuladen gleich */
    const orderOf = k => { const r = W7.rng(state.seed * 13 + k * 7 + 1), a = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const wrongIdx = I => I.ok.indexOf(null);

    root.append(profSays('In jeder Karte ist **genau eine** Zeile falsch. Tippe zuerst die falsche Zeile an – dann begründe, warum sie falsch ist. Darunter sind alle typischen Fallen dieser Welt.', { scale: 2 }));
    const qMount = h('div', { class: 'stack' });
    root.append(qMount, why('**Die Klassiker:** „Rote Sterne sind heißer“, die Temperaturachse im HRD verkehrt lesen, „die Sonne wird eine Supernova“, „größere Masse heißt längeres Leben“, nm statt m und °C statt K beim Einsetzen, und „Wien sagt die Farbe“. Wer diese Fallen kennt, rechnet und begründet sicher.', 'Die Fallen dieser Welt'));

    const listText = (I, k) => orderOf(k).map((li, n) => `${n + 1}) ${plain(I.lines[li])}`).join(' ');
    function makeFind(k, done) {
      const I = ITEMS[k];
      const card = qcard({ q: `**${I.title}:** Welche Zeile ist falsch? Tippe sie an.`, label: `Karte ${k + 1}`, ctx: { task: `Genau eine der folgenden Aussagen ist falsch. Welche? ${listText(I, k)}` } });
      const list = h('div', { class: 'err-lines' });
      const fb = h('div', { class: 'stack-s' });
      let mis = 0, found = false;
      orderOf(k).forEach(li => {
        const b = h('button', { class: 'err-line', type: 'button', html: rich(I.lines[li]) });
        b.addEventListener('click', () => {
          if (found || b.disabled) return;
          fb.innerHTML = '';
          card._ask.tries.push({ t: plain(I.lines[li]), ok: li === wrongIdx(I) });
          if (li === wrongIdx(I)) {
            found = true;
            b.classList.add('ok');
            $$('.err-line', list).forEach(x => { x.disabled = true; if (x !== b) x.classList.add('dim'); });
            askCtx(card, { solved: true, feedback: 'Diese Zeile ist die falsche. Als Nächstes wird begründet, warum.' });
            fb.append(feedback(true, { title: mis ? 'Jetzt gefunden!' : 'Richtig markiert!', body: 'Weiter zur Begründung: Warum ist diese Zeile falsch?' }));
            stamp(card, true); Sound.play('ok');
            done(mis, { tries: W7.triesOf(card) });
          } else {
            mis++;
            b.classList.add('bad'); b.disabled = true;
            askCtx(card, { feedback: `Diese Zeile stimmt: ${plain(I.ok[li])}` });
            fb.append(feedback(false, { title: 'Diese Zeile stimmt.', reason: I.ok[li], hint: 'Eine der anderen Zeilen enthält den Fehler.' }));
            stamp(card, false); Sound.play('no');
          }
        });
        list.append(b);
      });
      card.add(list, fb);
      return card;
    }
    function makeReason(k, done) {
      const R = ITEMS[k].reason;
      const card = mcq({ q: R.q, label: `Karte ${k + 1} · Begründung`, opts: R.opts, hint: R.hint, onDone: (f, m) => done(m, { tries: W7.triesOf(card) }) });
      return card;
    }
    W7.seq({ mount: qMount, label: 'Schritt', total: 2 * N, state, save,
      make: (i, done) => (i % 2 ? makeReason((i - 1) / 2, done) : makeFind(i / 2, done)),
      solved: (i, rec) => {
        const k = Math.floor(i / 2), I = ITEMS[k];
        if (i % 2 === 0) return W7.solvedCard({ q: `**${I.title}:** Welche Zeile ist falsch?`, label: `Karte ${k + 1}`, answer: plain(I.lines[wrongIdx(I)]), why: '', tries: rec.tries, task: `Genau eine der folgenden Aussagen ist falsch. Welche? ${listText(I, k)}` });
        const right = I.reason.opts.find(o => o.ok);
        return W7.solvedCard({ q: I.reason.q, label: `Karte ${k + 1} · Begründung`, answer: right.t, why: right.why, tries: rec.tries });
      },
      onAll: () => {
        ctx.finish(starsFrom(state.mistakes, 2, 5), `Fehlerjagd geschafft! ${state.mistakes ? state.mistakes + ' Fehlversuch(e).' : 'Alle Fehler auf Anhieb gefunden.'} Die Fallen dieser Welt kennst du jetzt.`);
        Progress.clearPart('w7', 'errors');
      } });
    ctx.setHelp({ task: 'Fehlerjagd: In jeder Karte ist genau eine Aussage falsch – finden und begründen.' });
  });

  W7.data.errors = ITEMS;
})();
