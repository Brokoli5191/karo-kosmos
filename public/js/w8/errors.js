'use strict';
/* =====================================================================
   Welt 8 · Modus 8: Fehlerjagd
   Pro Karte genau eine falsche Zeile (Position gemischt). Erst die falsche
   Zeile antippen, dann begründen. Jede Zeile hat ihre eigene Begründung.
   ===================================================================== */
(() => {
  const ITEMS = [
    { title: 'Der Faden reißt', ctx: 'Eine Kugel kreist reibungsfrei an einem Faden (Draufsicht). Der Faden reißt.',
      lines: [
        { t: 'Solange der Faden hält, zieht er die Kugel zur Mitte.', ok: 'Stimmt: Die Fadenkraft ist hier die Zentripetalkraft.' },
        { t: 'Nach dem Reißen wirkt keine waagrechte Kraft mehr auf die Kugel.', ok: 'Stimmt: Der Faden war die einzige waagrechte Kraft, und es ist reibungsfrei.' },
        { t: 'Von außen betrachtet fliegt die Kugel dann radial nach außen, weg von der Mitte.' }
      ], wrong: 2,
      reason: { opts: [
        { t: 'Ohne Kraft fliegt sie geradeaus weiter, in Richtung der Tangente.', ok: true, why: 'Genau: Newton 1. Sie behält die Geschwindigkeit, die sie beim Reißen hatte – und die zeigt tangential.' },
        { t: 'Radial stimmt nur bei sehr schneller Drehung, sonst tangential.', why: 'Die Richtung hängt nicht vom Tempo ab. Es ist immer die Tangente, weil keine Kraft mehr wirkt.' },
        { t: 'Sie bleibt an Ort und Stelle liegen, weil keine Kraft mehr auf sie wirkt.', why: 'Ohne Kraft bleibt die **Geschwindigkeit** erhalten (Newton 1), nicht die Ruhe.' }
      ], hint: 'Newton 1: Was passiert mit der Geschwindigkeit, wenn keine Kraft wirkt?' } },
    { title: 'Zentrifugalkraft von außen?', ctx: 'Zweistein fährt Ringelspiel, Einstein steht daneben auf dem Boden.',
      lines: [
        { t: 'Im mitrotierenden System wirkt auf Zweistein eine Zentrifugalkraft nach außen.', ok: 'Stimmt: Im mitrotierenden System ruht Zweistein; dafür braucht man diese Scheinkraft.' },
        { t: 'Im Inertialsystem hält eine echte Kraft vom Sitz Zweistein auf der Kreisbahn.', ok: 'Stimmt: Sitz oder Kette liefern die Zentripetalkraft.' },
        { t: 'Im Inertialsystem wirkt auf Zweistein zusätzlich eine Zentrifugalkraft nach außen.' }
      ], wrong: 2,
      reason: { opts: [
        { t: 'Im Inertialsystem gibt es nur echte Kräfte; die Zentrifugalkraft gibt es nur mitrotierend.', ok: true, why: 'Genau. Von außen braucht Zweistein nur eine Kraft zur Mitte. Die Zentrifugalkraft ist eine Scheinkraft des mitrotierenden Systems.' },
        { t: 'Doch, sie wirkt dort auch, ist aber immer etwas kleiner als die Zentripetalkraft.', why: 'Im IS gibt es sie gar nicht. Gäbe es dort eine Kraft nach außen, wäre die resultierende Kraft kleiner als nötig.' },
        { t: 'Im Inertialsystem wirkt sie nur, solange das Ringelspiel beschleunigt.', why: 'Auch dann nicht: Im Inertialsystem gibt es überhaupt keine Scheinkräfte.' }
      ], hint: 'Welche Kräfte gibt es im Inertialsystem?' } },
    { title: 'Zentripetalkraft doppelt gezählt', ctx: 'Ein Auto fährt mit konstantem Tempo durch eine flache Kurve.',
      lines: [
        { t: 'Auf das Auto wirken Gewichtskraft, Normalkraft und Haftreibung.', ok: 'Stimmt: Das sind die echten Kräfte quer zur Fahrt (Antrieb und Luftwiderstand längs der Fahrt heben sich auf).' },
        { t: 'Die Haftreibung zeigt zur Kurvenmitte.', ok: 'Stimmt: Sie hält das Auto auf der Kurvenbahn.' },
        { t: 'Zusätzlich wirkt die Zentripetalkraft als vierte Kraft zur Kurvenmitte.' }
      ], wrong: 2,
      reason: { opts: [
        { t: 'Die Zentripetalkraft ist die Resultierende – hier die Haftreibung selbst.', ok: true, why: 'Genau. „Zentripetalkraft“ ist der Name für die resultierende Kraft zur Mitte, keine zusätzliche Kraft.' },
        { t: 'Die Zentripetalkraft zeigt nach außen und nicht zur Kurvenmitte.', why: 'Zentripetal heißt „zur Mitte strebend“. Der Fehler ist, sie zusätzlich zu zählen.' },
        { t: 'Eine vierte Kraft gibt es schon, aber das ist die Zentrifugalkraft.', why: 'Von außen (im Inertialsystem) gibt es keine Zentrifugalkraft.' }
      ], hint: 'Wer liefert hier die Kraft zur Mitte?' } },
    { title: 'Newton 3 und Scheinkraft', ctx: 'Eine Kugel kreist an einem Seil. Zweistein fährt Ringelspiel.',
      lines: [
        { t: 'Zur Seilkraft auf die Kugel gibt es eine Gegenkraft: Die Kugel zieht am Seil.', ok: 'Stimmt: Echte Kräfte kommen in Paaren (Newton 3); die Gegenkraft wirkt auf das Seil.' },
        { t: 'Zur Zentrifugalkraft auf Zweistein gibt es nach Newton 3 eine Gegenkraft auf einen anderen Körper.' },
        { t: 'Scheinkräfte haben keinen Verursacher.', ok: 'Stimmt: Darum heißen sie Scheinkräfte.' }
      ], wrong: 1,
      reason: { opts: [
        { t: 'Kein Körper übt die Zentrifugalkraft aus – ohne Partner keine Gegenkraft.', ok: true, why: 'Genau. Newton 3 gilt für Wechselwirkungen. Eine Scheinkraft hat keinen Wechselwirkungspartner.' },
        { t: 'Ihre Gegenkraft ist die Zentripetalkraft, die ebenfalls auf Zweistein wirkt.', why: 'Gegenkräfte wirken auf einen **anderen** Körper. Beide Kräfte greifen an Zweistein an – und gehören zu verschiedenen Beschreibungen.' },
        { t: 'Newton 3 gilt in einem Ringelspiel grundsätzlich nicht.', why: 'Für echte Kräfte gilt Newton 3 immer, auch im Ringelspiel. Nur Scheinkräfte haben keinen Partner.' }
      ], hint: 'Wer übt die Zentrifugalkraft aus?' } },
    { title: 'Badewannen-Wirbel', ctx: 'Wetter und Badewanne auf der Nordhalbkugel.',
      lines: [
        { t: 'Tiefdruckgebiete drehen auf der Nordhalbkugel gegen den Uhrzeigersinn.', ok: 'Stimmt: Coriolis lenkt die einströmende Luft nach rechts ab.' },
        { t: 'In der Badewanne ist die Coriolisbeschleunigung nur etwa $10^{−5}\\,\\text{m/s}^2$.', ok: 'Stimmt: $2·0{,}1\\,\\text{m/s}·7{,}3·10^{−5}\\,\\text{1/s} ≈ 1{,}5·10^{−5}\\,\\text{m/s}^2$.' },
        { t: 'Der Abflusswirbel in der Badewanne dreht auf der Nordhalbkugel wegen Coriolis immer gegen den Uhrzeigersinn.' }
      ], wrong: 2,
      reason: { opts: [
        { t: 'Coriolis ist dort viel zu schwach; Restströmung und Wannenform entscheiden.', ok: true, why: 'Genau. Bei Tiefs wirkt Coriolis über Hunderte Kilometer und Tage, in der Wanne nicht. Ein Mythos.' },
        { t: 'Er dreht auf der Nordhalbkugel immer im Uhrzeigersinn, nicht dagegen.', why: 'Auch das ist falsch: Der Drehsinn ist zufällig, je nach Restströmung und Form der Wanne.' },
        { t: 'In geschlossenen Gebäuden gibt es überhaupt keine Corioliskraft.', why: 'Die gibt es auch im Badezimmer, sie ist nur winzig.' }
      ], hint: 'Vergleich die Größe der Coriolisbeschleunigung mit anderen Effekten.' } },
    { title: 'Nord und Süd', ctx: 'Ablenkung durch die Corioliskraft auf der Erde.',
      lines: [
        { t: 'Auf der Nordhalbkugel lenkt die Corioliskraft bewegte Körper nach rechts ab.', ok: 'Stimmt: Von oben gesehen dreht sich die Erde dort gegen den Uhrzeigersinn.' },
        { t: 'Auf der Südhalbkugel lenkt die Corioliskraft bewegte Körper ebenfalls nach rechts ab.' },
        { t: 'Auf der Südhalbkugel drehen Tiefs im Uhrzeigersinn.', ok: 'Stimmt: Die einströmende Luft wird dort nach links abgelenkt.' }
      ], wrong: 1,
      reason: { opts: [
        { t: 'Im Süden ist die Ablenkung nach links (die Erde dreht dort im Uhrzeigersinn).', ok: true, why: 'Genau. Darum drehen Tiefs im Süden im Uhrzeigersinn.' },
        { t: 'Auf der Südhalbkugel gibt es gar keine Corioliskraft.', why: 'Doch – nur in die andere Richtung. Null ist der waagrechte Anteil nur am Äquator.' },
        { t: 'Die Richtung hängt nicht von der Halbkugel ab, sondern nur vom Wetter vor Ort.', why: 'Die Richtung folgt aus der Erddrehung: Nordhalbkugel rechts, Südhalbkugel links.' }
      ], hint: 'Wie dreht sich die Erde, von oben auf den Südpol gesehen?' } },
    { title: 'Coriolisformel blind angewendet', ctx: 'Ein Flugzeug fliegt genau am Äquator waagrecht nach Norden.',
      lines: [
        { t: 'Auf der Drehscheibe (Achse senkrecht, Bewegung waagrecht) gilt $F = 2·m·v·ω$.', ok: 'Stimmt: Dort ist $v ⟂ ω$.' },
        { t: 'Am Nordpol gilt für eine waagrechte Bewegung $F = 2·m·v·ω$.', ok: 'Stimmt: Am Pol steht die Erdachse senkrecht, jede waagrechte Bewegung ist $⟂ ω$.' },
        { t: 'Das Flugzeug am Äquator wird mit $F = 2·m·v·ω$ zur Seite abgelenkt.' }
      ], wrong: 2,
      reason: { opts: [
        { t: 'Nach Norden am Äquator heißt $v ∥ ω$: Die Corioliskraft ist null.', ok: true, why: 'Genau. Die Schulform $F = 2·m·v·ω$ gilt nur für $v ⟂ ω$. Parallel zur Erdachse gibt es keine Corioliskraft.' },
        { t: 'Am Äquator ist $ω$ doppelt so groß, also gilt dort $F = 4·m·v·ω$.', why: '$ω$ ist überall auf der Erde gleich. Es geht um die Richtung von $v$ zur Erdachse.' },
        { t: 'Die Formel stimmt hier, nur zeigt die Ablenkung nach links statt nach rechts.', why: 'Für $v ∥ ω$ gibt es gar keine Corioliskraft, weder nach links noch nach rechts.' }
      ], hint: 'In welche Richtung zeigt die Erdachse am Äquator, in welche das Flugzeug?' } },
    { title: 'Kettenkarussell gerechnet', ctx: 'Kettenkarussell: $m = 80\\,\\text{kg}$, $r = 5\\,\\text{m}$, eine Runde dauert $T = 5\\,\\text{s}$. Gesucht: die Zentripetalkraft.',
      lines: [
        { t: 'Passende Formel: $F = m·ω^2·r$.', ok: 'Stimmt: Mit $ω$ (aus $T$) und $r$ ist das die passende Form.' },
        { t: '$ω = \\frac{2π}{T} = \\frac{2π}{5\\,\\text{s}} ≈ 1{,}26\\,\\text{1/s}$', ok: 'Stimmt: $2π/5 ≈ 1{,}257$.' },
        { t: '$F = 80\\,\\text{kg}·1{,}26\\,\\text{1/s}·5\\,\\text{m} ≈ 504\\,\\text{N}$' }
      ], wrong: 2,
      reason: { opts: [
        { t: 'Das Quadrat fehlt: $F = m·ω^2·r ≈ 632\\,\\text{N}$.', ok: true, why: 'Genau: $80·1{,}257^2·5 ≈ 632\\,\\text{N}$. Auch die Einheit verrät es: $\\text{kg}·\\text{1/s}·\\text{m}$ ist keine Kraft.' },
        { t: 'Die Masse gehört in den Nenner: $F = \\frac{ω·r}{m}$.', why: 'Die Kraft wächst mit der Masse. Und die Einheit wäre keine Kraft.' },
        { t: 'Man muss $T$ in Minuten einsetzen, nicht in Sekunden.', why: 'Umgekehrt: In $ω = \\frac{2π}{T}$ steht $T$ in Sekunden, dann kommt $ω$ in 1/s heraus.' }
      ], hint: 'Vergleich die Rechnung mit der passenden Formel – und prüf die Einheit.' } },
    { title: 'Corioliskraft auf der Drehscheibe', ctx: 'Eine Kugel ($m = 0{,}2\\,\\text{kg}$) gleitet auf einer Drehscheibe ($ω = 2\\,\\text{1/s}$) mit $v = 0{,}5\\,\\text{m/s}$ relativ zur Scheibe waagrecht.',
      lines: [
        { t: 'Die Bewegung ist waagrecht, die Achse senkrecht: $v ⟂ ω$.', ok: 'Stimmt: Darum darf man die Schulform verwenden.' },
        { t: 'Also gilt die Schulform der Corioliskraft.', ok: 'Stimmt: Für $v ⟂ ω$ ist $F = 2·m·v·ω$.' },
        { t: '$F = m·v·ω = 0{,}2·0{,}5·2\\,\\text{N} = 0{,}2\\,\\text{N}$' }
      ], wrong: 2,
      reason: { opts: [
        { t: 'Der Faktor 2 fehlt: $F = 2·m·v·ω = 0{,}4\\,\\text{N}$.', ok: true, why: 'Genau. Die Corioliskraft hat einen Faktor 2: $2·0{,}2·0{,}5·2 = 0{,}4\\,\\text{N}$.' },
        { t: 'Die Kugel bewegt sich, also wirkt auf sie gar keine Corioliskraft.', why: 'Gerade **weil** sie sich im rotierenden System bewegt, wirkt die Corioliskraft.' },
        { t: 'Man muss $v^2$ statt $v$ einsetzen, wie bei der Zentripetalkraft.', why: 'Die Corioliskraft ist linear in $v$: $F = 2·m·v·ω$.' }
      ], hint: 'Vergleich mit der Schulform $F = 2·m·v·ω$.' } },
    { title: 'Inertialsystem und Bewegung', ctx: 'Drei Bezugssysteme, die Erdoberfläche gilt als Inertialsystem.',
      lines: [
        { t: 'Ein Zug, der gleichförmig geradeaus fährt, ist kein Inertialsystem, weil er sich bewegt.' },
        { t: 'Ein bremsender Zug ist kein Inertialsystem.', ok: 'Stimmt: Bremsen ist eine Beschleunigung.' },
        { t: 'Ein Ringelspiel, das sich gleichmäßig dreht, ist kein Inertialsystem.', ok: 'Stimmt: Drehung heißt dauernde Richtungsänderung, also Beschleunigung.' }
      ], wrong: 0,
      reason: { opts: [
        { t: 'Gleichförmig und ohne Drehung bewegt: Der Zug ist wieder ein Inertialsystem.', ok: true, why: 'Genau: Galilei. Jedes System, das sich relativ zu einem IS gleichförmig geradeaus bewegt, ist wieder eins.' },
        { t: 'Er ist kein Inertialsystem, weil er auf Schienen fährt und dadurch geführt wird.', why: 'Die Schienen führen ihn nur geradeaus; beschleunigt wird er nicht. Gleichförmig bewegt ist er ein IS.' },
        { t: 'Nur der ruhende Bahnsteig kann ein Inertialsystem sein, sonst nichts.', why: '„Ruhen“ ist relativ. Es gibt unendlich viele gleichberechtigte Inertialsysteme.' }
      ], hint: 'Stört eine konstante Geschwindigkeit Newton 1?' } }
  ];

  function render(root, ctx) {
    ctx.setHelp({ task: 'Fehlersuche zu Bezugssystemen, Scheinkräften und Corioliskraft: In jeder Karte ist genau eine Aussage falsch. Sie finden und begründen.', values: {} });
    const intro = I => `Fehlersuche zum Thema „${I.title}“. ${plain(I.ctx)}`;
    const okOf = (I, k) => I.lines[k].ok || '';

    /* Frage 1 je Karte: die falsche Zeile antippen (Zeilen gemischt) */
    function findCard(i, done, next) {
      const I = ITEMS[i];
      const order = done ? I.lines.map((_, k) => k) : shuffle(I.lines.map((_, k) => k));
      const card = qcard({ q: 'Genau **eine** dieser Zeilen ist falsch. Tipp sie an.', label: 'Falsche Zeile finden',
        ctx: { task: intro(I) + ' Genau eine der folgenden Aussagen ist falsch. Welche?', options: order.map(k => I.lines[k].t), optLabel: 'Aussagen', lab: false } });
      W8.scene(card, `Karte ${i + 1}: ${I.title}`, rich(I.ctx));
      const list = h('div', { class: 'err-lines' });
      const fb = h('div', { class: 'stack-s' });
      const btns = {};
      let found = false;
      const mark = () => {
        found = true;
        btns[I.wrong].classList.add('ok');
        Object.values(btns).forEach(x => { x.disabled = true; if (x !== btns[I.wrong]) x.classList.add('dim'); });
      };
      // Nach dem Finden: zu jeder richtigen Zeile, warum sie stimmt (die Begründung der falschen ist die nächste Frage)
      const rightWhy = () => why(I.lines.map((l, k) => (k === I.wrong ? null : `„${l.t}“ – ${okOf(I, k)}`)).filter(Boolean).join('<br>'), 'Warum die anderen Zeilen stimmen');
      order.forEach(k => {
        const b = h('button', { class: 'err-line', type: 'button', html: rich(I.lines[k].t) });
        btns[k] = b;
        b.addEventListener('click', () => {
          if (found) return;
          fb.innerHTML = '';
          if (k === I.wrong) {
            mark();
            askTry(card, plain(I.lines[k].t), true, { solved: true, feedback: 'Richtig erkannt: Diese Aussage ist falsch.' });
            fb.append(feedback(true, { title: 'Richtig markiert!', body: 'Jetzt begründen: Warum ist diese Zeile falsch? (Weiter)' }), rightWhy());
            stamp(card, true);
            next();
          } else {
            b.classList.add('bad'); b.disabled = true;
            askTry(card, plain(I.lines[k].t), false, { feedback: `Diese Aussage stimmt. ${plain(okOf(I, k))} Tipp: ${plain(I.reason.hint)}` });
            fb.append(feedback(false, { title: 'Diese Zeile stimmt.', reason: okOf(I, k), hint: I.reason.hint }));
            stamp(card, false);
          }
        });
        list.append(b);
      });
      card.add(h('div', { class: 'sheet stack-s' }, list), fb);
      if (done) {
        mark();
        askCtx(card, { solved: true, tries: [{ t: plain(I.lines[I.wrong].t), ok: true }], feedback: 'Diese Aussage ist die falsche.' }, false);
        fb.append(feedback(true, { title: 'Schon gefunden.' }), rightWhy());
      }
      return card;
    }
    /* Frage 2 je Karte: begründen, warum die Zeile falsch ist (die Zeile steht oben in der Karte) */
    function reasonCard(i, done, next) {
      const I = ITEMS[i];
      const q = 'Warum ist diese Zeile falsch?';
      const card = mcq({ q, label: 'Begründung', opts: I.reason.opts, hint: I.reason.hint, done,
        task: `${intro(I)} Diese Aussage ist falsch: „${plain(I.lines[I.wrong].t).replace(/\.$/, '')}“. Warum ist sie falsch?`,
        onDone: () => next() });
      W8.scene(card, `Karte ${i + 1}: die falsche Zeile`, rich(I.lines[I.wrong].t));
      return W8.own(card);
    }
    // Die Liste der Fallen verrät die Fehler: erst nach der letzten Frage (und beim Nachlesen)
    const classics = why('**Die fünf Fallen:** (1) Im Inertialsystem gibt es keine Zentrifugalkraft. (2) Die losgelassene Kugel fliegt tangential, nicht radial. (3) Den Badewannen-Wirbel bestimmt nicht Coriolis. (4) Nordhalbkugel rechts, Südhalbkugel links. (5) $F = 2·m·v·ω$ gilt nur für $v ⟂ ω$.', 'Die Fallen dieser Welt');
    const F = W8.flow({
      ctx, mode: 'errors', total: ITEMS.length * 2, label: 'Frage', stars: [1, 4],
      onShow: (at, F2) => { classics.hidden = !(F2.readOnly || F2.n >= ITEMS.length * 2); },
      make: (j, done, next) => (j % 2 ? reasonCard : findCard)(Math.floor(j / 2), done, next),
      msg: m => `Fehlerjagd geschafft! ${m ? `${m} Fehlversuch${m === 1 ? '' : 'e'}.` : 'Alle Fehler auf Anhieb gefunden.'} Die Fallen dieser Welt kennst du jetzt.`
    });
    root.append(
      W8.say(W8.PROF, 'In jeder Karte ist **genau eine** Zeile falsch. Tipp sie an – danach begründest du, warum sie falsch ist. Die typischen Fallen dieser Welt siehst du erst nach der letzten Karte.'),
      F.tally, F.el,
      classics
    );
  }
  render.data = { ITEMS };
  registerMode('w8', 'errors', render);

  /* Wiederholungs-Pool (Welt 10): Aussagen für „Stimmt's?“ aus den Zeilen der Karten, wörtlich.
     Richtige Zeile: why = ihre Begründung ohne das vorangestellte „Stimmt:“. Falsche Zeile: ok false,
     why = die richtige Begründung (die Korrektur). Nur Zeilen, die man ohne die Karte beurteilen kann:
     Rechenzeilen und Zeilen, die auf den Kartentext bauen („dann“, „das Auto“, „vierte Kraft“), bleiben weg. */
  const fix = i => ITEMS[i].reason.opts.find(o => o.ok).t;
  const line = (i, k) => {
    const I = ITEMS[i], l = I.lines[k];
    return k === I.wrong ? { m: 'errors', t: l.t, ok: false, why: fix(i) } : { m: 'errors', t: l.t, ok: true, why: l.ok.replace(/^Stimmt: /, '') };
  };
  const STATEMENTS = [
    line(3, 2), line(3, 0), line(4, 0), line(5, 0), line(5, 2), line(6, 0), line(6, 1), line(9, 1), line(9, 2),
    line(1, 2), line(3, 1), line(4, 2), line(5, 1), line(9, 0),
    // Zwei Fallen, deren falsche Zeile den Kartentext braucht: Situation und Zeile zu einem Satz zusammengezogen
    { m: 'errors', origin: 'abgeleitet', ok: false, why: fix(0),
      t: 'Kreist eine Kugel reibungsfrei an einem Faden und der Faden reißt, fliegt sie von außen betrachtet radial nach außen, weg von der Mitte.' },
    { m: 'errors', origin: 'abgeleitet', ok: false, why: fix(6),
      t: 'Ein Flugzeug, das genau am Äquator waagrecht nach Norden fliegt, wird mit $F = 2·m·v·ω$ zur Seite abgelenkt.' }
  ];
  if (typeof registerReview === 'function') registerReview('w8', { statements: STATEMENTS });
})();
