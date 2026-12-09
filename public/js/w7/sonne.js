'use strict';
/* =====================================================================
   Welt 7 · Modus 6: Zukunft der Sonne
   Lebensabschnitte ordnen (Sonne und massereicher Stern), zwei Fragen
   (keine Supernova; was wird aus den inneren Planeten – danach die
   maßstäbliche Skizze) und ein Lückentext zum Zusammenfassen.
   Eine Frage pro Bildschirm.
   ===================================================================== */
(() => {
  const ORDERS = [
    { key: 'sun', q: 'Bring die Lebensabschnitte der **Sonne** in die richtige Reihenfolge, vom Anfang bis zum Ende.',
      task: 'Die Lebensabschnitte der Sonne sollen in die richtige Reihenfolge gebracht werden, vom Anfang bis zum Ende.',
      ok: 'Gaswolke → Protostern → Hauptreihe → Roter Riese → Heliumbrennen → planetarischer Nebel → Weißer Zwerg.',
      steps: [
        { t: '**Gaswolke:** Eine kalte Molekülwolke zieht sich unter ihrer eigenen Schwerkraft zusammen.', need: '' },
        { t: '**Protostern:** Die Gaskugel heizt sich beim Zusammenziehen auf und leuchtet, noch ohne Kernfusion.', need: 'Der Protostern entsteht erst aus der Gaswolke, wenn sie sich zusammenzieht.' },
        { t: '**Hauptreihe:** Im Kern verschmilzt Wasserstoff zu Helium. Hier steht die Sonne heute.', need: 'Wasserstoffbrennen beginnt erst, wenn der Kern des Protosterns heiß genug geworden ist.' },
        { t: '**Roter Riese:** Der Wasserstoff im Kern ist aufgebraucht, die Hülle bläht sich riesig auf und kühlt ab.', need: 'Zum Roten Riesen wird die Sonne erst, wenn der Wasserstoff im Kern aufgebraucht ist – also nach der Hauptreihe.' },
        { t: '**Heliumbrennen:** Im Kern verschmilzt jetzt Helium zu Kohlenstoff und Sauerstoff.', need: 'Helium zündet erst, wenn der Kern im Roten Riesen weiter geschrumpft und noch heißer geworden ist.' },
        { t: '**Planetarischer Nebel:** Die Sonne stößt ihre äußere Hülle ab, die als leuchtender Nebel davonzieht.', need: 'Die Hülle wird erst ganz am Ende abgestoßen, wenn auch das Heliumbrennen vorbei ist.' },
        { t: '**Weißer Zwerg:** Zurück bleibt der heiße Kern, etwa so groß wie die Erde. Er kühlt über Milliarden Jahre langsam ab.', need: 'Der Weiße Zwerg ist der Rest, der nach dem Abstoßen der Hülle übrig bleibt – ganz am Ende.' }
      ] },
    { key: 'big', q: 'Und ein **massereicher Stern** mit 15 Sonnenmassen? Bring seine Lebensabschnitte in die richtige Reihenfolge.',
      task: 'Die Lebensabschnitte eines massereichen Sterns mit 15 Sonnenmassen sollen in die richtige Reihenfolge gebracht werden, vom Anfang bis zum Ende.',
      ok: 'Gaswolke → Protostern → Hauptreihe → Überriese → Supernova → Neutronenstern oder Schwarzes Loch.',
      steps: [
        { t: '**Gaswolke:** Eine Molekülwolke zieht sich zusammen.', need: '' },
        { t: '**Protostern:** Die Gaskugel heizt sich auf, noch ohne Kernfusion.', need: 'Auch ein massereicher Stern beginnt als Gaswolke, aus der sich der Protostern bildet.' },
        { t: '**Hauptreihe:** Wasserstoffbrennen – bei 15 Sonnenmassen nur rund 10 Mio. Jahre lang.', need: 'Wasserstoffbrennen setzt erst ein, wenn der Protostern heiß genug ist.' },
        { t: '**Überriese:** Im Kern verschmelzen immer schwerere Elemente, bis zum Eisen.', need: 'Zum Überriesen wird der Stern erst nach der Hauptreihe, wenn der Wasserstoff im Kern verbraucht ist.' },
        { t: '**Supernova:** Der Eisenkern bricht zusammen, die Hülle wird weggesprengt.', need: 'Die Supernova ist das Ende des Überriesen: Erst muss sich der Eisenkern gebildet haben.' },
        { t: '**Neutronenstern** (bei den massereichsten Sternen ein **Schwarzes Loch**) bleibt übrig.', need: 'Der Neutronenstern ist der Rest, der nach der Supernova übrig bleibt – ganz am Ende.' }
      ] }
  ];

  const MCS = [
    { m: 'sonne', q: 'Warum wird die Sonne am Ende ihres Lebens **keine** Supernova?',
      opts: [
        { t: 'Ihre Masse ist dafür zu klein.', ok: true, why: 'Genau. Sterne bis etwa 8 Sonnenmassen enden als Roter Riese, planetarischer Nebel und Weißer Zwerg. Nur massereichere Sterne explodieren.' },
        { t: 'Ihre Oberfläche ist dafür zu kühl.', why: 'Auch rote, kühle Überriesen wie Beteigeuze explodieren einmal. Entscheidend ist nicht die Farbe, sondern die Masse.' },
        { t: 'Sie ist dafür schon zu alt.', why: 'Massereiche Sterne explodieren zwar jung, aber weil sie so schnell leben. Der Grund ist ihre Masse, nicht ihr Alter.' }
      ], hint: 'Vergleich den Lebensweg der Sonne mit dem eines Sterns mit 15 Sonnenmassen: Was unterscheidet die beiden?' },
    { m: 'sonne', q: 'Als Roter Riese erreicht die Sonne einen Radius von etwa **1 AE**. Was passiert mit den inneren Planeten? (Bahnradien: Merkur 0,39 AE, Venus 0,72 AE, Erde 1 AE, Mars 1,5 AE)',
      opts: [
        { t: 'Merkur und Venus werden verschluckt, die Erde vielleicht.', ok: true, why: 'Merkur (0,39 AE) und Venus (0,72 AE) liegen innerhalb. Die Erde (1 AE) liegt am Rand; weil die Sonne Masse verliert, rücken die Bahnen etwas nach außen – darum ist ihr Schicksal unsicher. Bewohnbar ist sie lange vorher nicht mehr: In rund 1 Mrd. Jahren ist die Sonne so viel heller, dass die Ozeane verdampfen.' },
        { t: 'Nur Merkur wird verschluckt, alle anderen Planeten bleiben.', why: 'Auch die Venus (0,72 AE) liegt deutlich innerhalb von 1 AE. Vergleich jeden Bahnradius mit dem Radius des Roten Riesen.' },
        { t: 'Merkur, Venus, Erde und Mars werden alle verschluckt.', why: 'Der Mars (1,5 AE) liegt außerhalb: Der Rote Riese reicht bis etwa 1 AE, höchstens etwa 1,2 AE.' }
      ], hint: 'Vergleich jeden Bahnradius mit 1 AE.' }
  ];

  const GAPS = {
    m: 'sonne',
    q: 'Fass zusammen: Wähle für jede Lücke das Wort, das einen **wahren** Satz ergibt. Tipp eine Lücke an und wähl darunter.',
    task: 'Lückentext darüber, wie sich die Sonne weiterentwickelt; für jede Lücke ist genau eine Möglichkeit richtig.',
    text: 'Die Sonne ist heute etwa [0] Milliarden Jahre alt. Noch rund [1] Milliarden Jahre verschmilzt sie im Kern [2] zu Helium und wird dabei langsam [3]. Danach bläht sie sich zum [4] auf, bis etwa zur [5]. Am Ende bleibt ein [6] übrig, etwa so groß wie [7]. Eine Supernova wird die Sonne [8], denn dafür braucht ein Stern mehr als etwa [9] Sonnenmassen.',
    gaps: [
      { opts: ['4,6', '10', '13,8'], ok: 0, why: 'Die Sonne ist rund 4,6 Mrd. Jahre alt. 10 Mrd. Jahre ist ihre ganze Zeit auf der Hauptreihe, 13,8 Mrd. Jahre das Alter des Universums.' },
      { opts: ['5', '10', '0,5'], ok: 0, why: 'Insgesamt rund 10 Mrd. Jahre Hauptreihe, davon sind 4,6 vorbei: Es bleiben rund 5 Mrd. Jahre.' },
      { opts: ['Wasserstoff', 'Kohlenstoff', 'Eisen'], ok: 0, why: 'Auf der Hauptreihe verschmilzt im Kern Wasserstoff zu Helium. Kohlenstoff entsteht erst später aus Helium, Eisen nur in massereichen Sternen.' },
      { opts: ['heller', 'lichtschwächer', 'kleiner'], ok: 0, why: 'Auf der Hauptreihe wird die Sonne langsam heller (grob 10 % pro Milliarde Jahre) und dabei ein wenig größer.' },
      { opts: ['Roten Riesen', 'Überriesen', 'Protostern'], ok: 0, why: 'Sonnenähnliche Sterne werden Rote Riesen. Überriesen werden nur Sterne mit viel mehr Masse, und der Protostern war ganz am Anfang.' },
      { opts: ['Erdbahn', 'Jupiterbahn', 'Mondbahn'], ok: 0, why: 'Bis zu ca. 250 Sonnenradien, also etwa 1 AE – rund bis zur Erdbahn. Die Jupiterbahn (5 AE) erreicht sie nicht; die Mondbahn ist sogar kleiner als die Sonne heute.' },
      { opts: ['Weißer Zwerg', 'Neutronenstern', 'Schwarzes Loch'], ok: 0, why: 'Nach dem planetarischen Nebel bleibt der heiße Kern als Weißer Zwerg übrig.' },
      { opts: ['die Erde', 'die Sonne heute', 'eine Großstadt'], ok: 0, why: 'Ein Weißer Zwerg ist etwa so groß wie die Erde. Etwa so groß wie eine Großstadt (ca. 20 km) ist ein Neutronenstern.' },
      { opts: ['nicht', 'ganz sicher', 'vielleicht'], ok: 0, why: 'Die Sonne hat dafür sicher zu wenig Masse. Sie wird keine Supernova.' },
      { opts: ['8', '1,5', '100'], ok: 0, why: 'Erst ab etwa 8 Sonnenmassen endet ein Stern als Supernova. Mit 1,5 Sonnenmassen wird ein Stern ein Weißer Zwerg; 100 wäre viel zu hoch angesetzt.' }
    ]
  };

  /* Maßstäbliche Skizze: Mittelpunkt links unten, 1 AE = 220 Einheiten (erst nach der Planeten-Frage gezeigt) */
  function orbitSvg() {
    const cx = 18, cy = 168, AU = 220;
    const arc = (r, cls, extra = '') => `<path d="M${cx} ${cy - r} A${r} ${r} 0 0 1 ${cx + r} ${cy}" class="${cls}" fill="none" ${extra}/>`;
    const at = (r, deg) => [cx + r * Math.cos(deg * Math.PI / 180), cy - r * Math.sin(deg * Math.PI / 180)];
    const pl = (r, deg, col, name, lab) => { const [x, y] = at(r, deg); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="${col}" class="st-text" stroke-width="1"/>` + W7.txt(x + 7, y - 4, name, 'svt tiny', '') + (lab ? W7.txt(x + 7, y + 10, lab, 'svt tiny red') : ''); };
    const rg = 1.0 * AU, rgMax = 1.2 * AU;
    return W7.wrap(`
      <path d="M${cx} ${cy} L${cx} ${cy - rg} A${rg} ${rg} 0 0 1 ${cx + rg} ${cy} Z" fill="${KKStar.color(3100).hex}" opacity=".55"/>
      ${arc(rgMax, 'st-red dash')}
      ${arc(0.39 * AU, 'st-ink2')}${arc(0.72 * AU, 'st-ink2')}${arc(AU, 'st-ink')}
      <circle cx="${cx}" cy="${cy}" r="2.5" class="fl-beam st-text" stroke-width="1"/>
      ${pl(0.39 * AU, 62, '#9aa3b5', 'Merkur', 'verschluckt')}
      ${pl(0.72 * AU, 48, '#e8cf92', 'Venus', 'verschluckt')}
      ${pl(AU, 34, '#3f8bcc', 'Erde', 'unsicher')}
      ${W7.txt(cx + 6, cy - 6, 'Sonne heute (winzig)', 'svt tiny')}
      ${W7.txt(cx, 194, 'Roter Riese: bis ca. 1,2 AE (≈ 250 Sonnenradien)', 'svt tiny red')}
      ${W7.txt(200, 162, 'maßstäblich: 1 AE', 'svt tiny')}
      <line x1="${cx}" y1="${cy + 4}" x2="${cx + AU}" y2="${cy + 4}" class="st-text thin"/>
    `, '0 0 320 202');
  }
  const figure = () => h('figure', { class: 'w7-fig' }, h('div', { html: orbitSvg() }), h('figcaption', { class: 'muted', html: rich('Maßstäblich: Die Sonne heute (Radius 0,005 AE) ist nur ein Pünktchen. Als Roter Riese reicht sie bis etwa zur Erdbahn (Schröder & Smith 2008: bis ca. 1,2 AE). Weil sie dabei Masse verliert, rücken die Planetenbahnen etwas nach außen.') }));

  /* Reihenfolge mit der gemeinsamen orderq; Hinweise passend zu Lebensabschnitten statt Rechenschritten */
  function orderCard(O, done, api) {
    const card = orderq({ q: O.q, label: 'Ordnen', steps: O.steps, task: O.task,
      intro: 'Am Griff ⋮⋮ ziehen, oder einen Abschnitt antippen und dann die Stelle, an die er soll.',
      okTitle: 'Richtig geordnet!', okText: O.ok, needDefault: 'Ganz am Anfang steht die kalte Gaswolke, aus der alles entsteht.',
      listLabel: 'Lebensabschnitte',
      hintFirst: 'Womit fängt alles an? Mit dem Stoff, aus dem ein Stern entsteht.',
      hintLater: 'Welcher Abschnitt braucht **nur** das, was in den grün markierten Abschnitten schon passiert ist?',
      done, onSolved: () => api.solved(card) });
    return card;
  }

  registerMode('w7', 'sonne', (root, ctx) => {
    root.append(profSays('Wie geht es mit unserer Sonne weiter – und was wird aus der Erde? Ordne die Lebensabschnitte, beantworte zwei Fragen und fass zum Schluss alles in einem Lückentext zusammen.', { scale: 2, who: 'Einstein', sprite: 'einstein' }));
    ctx.setHelp({ task: 'Wie sich die Sonne weiterentwickelt: Lebensabschnitte der Sonne und eines massereichen Sterns, ihr Ende und das Schicksal der Erde.' });

    const F = W7.flow({
      ctx, mode: 'sonne', total: 5, label: 'Aufgabe', stars: [2, 4],
      msg: m => `Zukunft der Sonne geschafft! ${m ? `${m} Fehlversuch${m === 1 ? '' : 'e'}.` : 'Alles auf Anhieb.'} Die Sonne wird ein Weißer Zwerg – keine Supernova.`,
      make: (i, done, api) => {
        if (i < 2) return orderCard(ORDERS[i], done, api);
        if (i < 4) {
          const Q = MCS[i - 2], planets = i === 3;
          const card = mcq({ q: Q.q, label: 'Frage', opts: Q.opts, hint: Q.hint, done,
            onDone: () => { if (planets) { card.add(figure()); Sound.play('w7Fade'); } api.solved(card); } });
          if (done && planets) card.add(figure());
          return card;
        }
        const card = gapq({ q: GAPS.q, label: 'Lückentext', text: GAPS.text, gaps: GAPS.gaps, task: GAPS.task,
          done, onSolved: () => api.solved(card) });
        return card;
      }
    });
    root.append(F.tally, F.el);
  });

  W7.data.sonne = { ORDERS, GAPS, MCS };

  /* Wiederholung (Welt 10): beide Fragen und der Lückentext. ORDERS nicht: keine Herleitung (Teil C nur Welt 1/2), und ihre
     Bedientexte (listLabel „Lebensabschnitte“, hintFirst …) stehen in orderCard, nicht in den Daten. */
  if (typeof registerReview === 'function') registerReview('w7', { mcq: MCS, gap: [GAPS] });
})();
