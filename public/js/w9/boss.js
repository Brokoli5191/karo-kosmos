'use strict';
/* =====================================================================
   Welt 9 · Modus 9: Boss – Schularbeit
   Teil A Multiple Choice (je 1 P), Teil B Rechnen (je 2 P),
   Teil C Herleitung Eratosthenes (6 P), Teil D Erklären (je 3 P).
   Wiederholung aus Welt 1 und 2: 3 MC + 2 Rechnungen = 7 von 37 Punkten (≈ 19 %).
   Eine Aufgabe pro Screen, frei blätterbar, beliebig oft wiederholbar (Durchgangszähler run).
   ===================================================================== */
(() => {
  const MC = [
    { world: 'w9', mode: 'beweise', q: 'Welche Beobachtung beweist, dass die Erdoberfläche gekrümmt ist?',
      opts: [
        { t: 'Bei jeder Mondfinsternis ist der Erdschatten auf dem Mond kreisrund.', ok: true, why: 'Genau. Nur eine Kugel wirft aus jeder Richtung einen runden Schatten.' },
        { t: 'Die Sonne geht jeden Morgen im Osten auf und abends im Westen unter.', why: 'Das zeigt nur eine Drehung von Erde oder Himmel, nichts über die Form.' },
        { t: 'Der Mond zeigt im Lauf eines Monats verschiedene Phasen.', why: 'Die Phasen zeigen, dass der Mond eine beleuchtete Kugel ist. Über die Erde sagen sie nichts.' }
      ], hint: 'Ein Beleg muss auf einer flachen Erde anders aussehen.' },
    { world: 'w9', mode: 'comic', q: 'Warum lehnten viele Astronomen die bewegte Erde lange ab – und was war die richtige Antwort darauf?',
      opts: [
        { t: 'Man sah keine Fixsternparallaxe – die Sterne sind dafür zu weit weg.', ok: true, why: 'Genau. Die Parallaxe ist winzig (61 Cygni: 0,3″) und wurde erst 1838 gemessen.' },
        { t: 'Man sah Planetenschleifen – die passen nicht zu einer bewegten Erde.', why: 'Im Gegenteil: Die bewegte Erde erklärt die Schleifen ganz einfach durch das Überholen.' },
        { t: 'Man sah keine Venusphasen – die müsste es bei bewegter Erde geben.', why: 'Venusphasen sah erst Galilei 1610 mit dem Fernrohr. Sie widerlegen Ptolemäus, nicht die bewegte Erde.' }
      ], hint: 'Was müsste man bei den Sternen sehen, wenn die Erde um die Sonne läuft?' },
    { world: 'w9', mode: 'kepler', q: 'Wo steht die Sonne in der Ellipsenbahn eines Planeten?',
      opts: [
        { t: 'In einem der beiden Brennpunkte.', ok: true, why: 'Genau: 1. Kepler’sches Gesetz. Der andere Brennpunkt bleibt leer.' },
        { t: 'Genau im Mittelpunkt der Ellipse.', why: 'Die klassische Falle: Dann käme der Planet der Sonne pro Umlauf zweimal am nächsten.' },
        { t: 'Auf der Ellipse, genau im Perihel.', why: 'Das Perihel ist der sonnennächste Punkt der Bahn, die Sonne selbst steht innerhalb der Bahn.' }
      ], hint: 'Denk an die Gärtnerkonstruktion mit zwei Nadeln.' },
    { world: 'w9', mode: 'kepler', q: 'Für die Planeten ist $T^2/a^3 ≈ 1\\,\\text{a}^2/\\text{AE}^3$. Welche Aussage über die Monde des Jupiter stimmt?',
      opts: [
        { t: 'Für alle Jupitermonde ist $T^2/a^3$ gleich, aber anders als bei den Planeten.', ok: true, why: 'Genau. Kepler 3 vergleicht nur Körper um denselben Zentralkörper. Für Jupitermonde ist die Konstante etwa 1050-mal so groß (in a²/AE³).' },
        { t: 'Auch für die Jupitermonde ist $T^2/a^3 ≈ 1\\,\\text{a}^2/\\text{AE}^3$.', why: 'Die Monde kreisen um Jupiter, nicht um die Sonne. Darum gilt eine andere Konstante.' },
        { t: 'Für Monde gilt Kepler 3 nicht, sie haben keine Ellipsenbahnen.', why: 'Kepler 3 gilt auch für Monde – aber mit einer eigenen Konstante für jeden Zentralkörper.' }
      ], hint: 'Worum kreisen die Jupitermonde?' },
    { world: 'w9', mode: 'comic', q: 'Galilei entdeckte im Jänner 1610 vier Monde des Jupiter. Warum war das ein wichtiges Argument im Streit der Weltbilder?',
      opts: [
        { t: 'Es zeigt: Nicht alles kreist um die Erde.', ok: true, why: 'Genau. Außerdem zeigen die Monde, dass ein bewegter Planet seine Monde nicht verliert.' },
        { t: 'Es beweist, dass die Erde um die Sonne läuft.', why: 'Die Monde zeigen nur, dass Körper um einen anderen Körper als die Erde kreisen. Die Bewegung der Erde beweisen sie nicht.' },
        { t: 'Es zeigt, dass Jupiter eine Ellipse fährt.', why: 'Über Jupiters Bahnform sagen die Monde nichts. Die Ellipsen fand Kepler aus Tychos Marsdaten.' }
      ], hint: 'Im geozentrischen Bild kreist alles um die Erde. Passt das zu Jupiters Monden?' },
    { world: 'w1', mode: 'comic', q: 'Michelson und Morley wollten 1887 einen „Ätherwind“ messen. Welche Bewegung der Erde sollte diesen Wind verursachen?',
      opts: [
        { t: 'Ihr Lauf um die Sonne mit etwa 30 km/s.', ok: true, why: 'Genau. Die Bahnbewegung der Erde sollte durch den ruhenden Äther führen. Gemessen wurde: nichts.' },
        { t: 'Ihre Drehung um die eigene Achse.', why: 'Die Drehung bringt am Äquator nur etwa 0,46 km/s. Gerechnet wurde mit den 30 km/s der Bahnbewegung.' },
        { t: 'Die Bewegung des Mondes um die Erde.', why: 'Der Mond hat damit nichts zu tun. Die Erde selbst sollte durch den Äther fliegen.' }
      ], hint: 'Welt 1: Wie schnell fliegt die Erde durch den Äther?' },
    { world: 'w1', mode: 'sorter', q: 'Ein altes Gegenargument gegen die bewegte Erde lautet: Man spürt die Bewegung nicht. Was antwortet man darauf mit dem Relativitätsprinzip (Postulat 1 aus Welt 1)?',
      opts: [
        { t: 'Kein Experiment im Inneren verrät eine gleichförmige Bewegung.', ok: true, why: 'Genau. Die Erde bewegt sich nahezu gleichförmig, wir mit ihr – das spürt man nicht, egal wie schnell. Galilei argumentierte schon so (Schiff-Beispiel).' },
        { t: 'Die Erde bewegt sich zu langsam, um es zu spüren.', why: '30 km/s ist sehr schnell. Entscheidend ist: Gleichförmige Bewegung spürt man grundsätzlich nicht, egal wie schnell.' },
        { t: 'Man spürt sie doch, als ständigen Wind.', why: 'Die Luft bewegt sich mit der Erde mit. Und auch Michelson und Morley fanden keinen „Ätherwind“.' }
      ], hint: 'Postulat 1: Die Naturgesetze sind in allen Inertialsystemen gleich.' },
    { world: 'w1', mode: 'labor', q: 'Michelson und Morley planten, ihr Experiment zu anderen Jahreszeiten zu wiederholen. Warum gerade zu anderen Jahreszeiten?',
      opts: [
        { t: 'Die Erde fliegt dann in eine andere Richtung um die Sonne.', ok: true, why: 'Genau. Falls die Erde zufällig gerade mit dem Äther mitlief, hätte sie ein halbes Jahr später die Gegenrichtung. Auch dann fand man keinen Ätherwind.' },
        { t: 'Im Winter ist die Erde weiter von der Sonne entfernt.', why: 'Im Winter ist die Erde der Sonne sogar am nächsten (Anfang Jänner). Es geht um die Richtung der Bewegung.' },
        { t: 'Im Sommer scheint die Sonne stärker auf das Gerät.', why: 'Das Experiment benutzt eine eigene Lampe. Es geht um die Richtung, in die die Erde fliegt.' }
      ], hint: 'Wie ändert sich die Bewegungsrichtung der Erde im Lauf eines Jahres?' }
  ];

  const CALC = [
    { world: 'w9', mode: 'eratos', q: 'Zwei Orte liegen auf demselben Längengrad, 555 km voneinander entfernt. Zur selben Mittagszeit unterscheiden sich die Schattenwinkel senkrechter Stäbe um $α = 5{,}0°$. Berechne den Erdumfang.', unit: 'km', answer: 360 / 5 * 555,
      checks: [
        { test: v => Math.abs(v - 2775) < 30, msg: 'Das ist $α·s$. Richtig: $U = \\frac{360°}{α}·s$.' },
        { test: v => Math.abs(v - 7.708) < .1, msg: 'Der Bruch ist umgedreht: $U = \\frac{360°}{α}·s$ ist viel größer als $s$.' },
        { test: v => Math.abs(v - 199800) < 2000, msg: 'Du musst noch durch $α = 5°$ teilen.' }
      ], hint: '$\\frac{360°}{5°} = 72$', solution: '$U = \\frac{360°}{5°}·555\\,\\text{km} = 72·555\\,\\text{km} = 39\\,960\\,\\text{km}$' },
    { world: 'w9', mode: 'rechnen', q: 'Ein Kleinplanet braucht 8,0 Jahre für einen Umlauf um die Sonne. Wie groß ist die große Halbachse $a$ seiner Bahn? (Erde: 1 AE, 1 a.)', unit: 'AE', answer: 4,
      checks: [
        { test: v => Math.abs(v - 8) < .1, msg: 'Das wäre $a ∼ T$. Kepler 3: $a^3 = T^2$.' },
        { test: v => Math.abs(v - 64) < .5, msg: 'Das ist $T^2 = a^3$. Jetzt noch die dritte Wurzel.' },
        { test: v => Math.abs(v - 22.63) < .3, msg: 'Die Hochzahlen sind vertauscht: $a = T^{2/3}$.' }
      ], hint: '$a^3 = T^2 = 64$', solution: '$a^3 = T^2 = 8^2 = 64$ ⇒ $a = (64)^{1/3} = 4\\,\\text{AE}$' },
    { world: 'w9', mode: 'rechnen', q: 'Der Jupitermond Io umkreist Jupiter in 1,769 Tagen im Abstand 421 700 km. Europa braucht 3,551 Tage. Wie weit ist Europa von Jupiter entfernt?', unit: 'km', answer: 421700 * Math.pow(3.551 / 1.769, 2 / 3),
      checks: [
        { test: v => Math.abs(v - 421700 * 3.551 / 1.769) < 8000, msg: 'Das wäre $a ∼ T$. Kepler 3: $a_2 = a_1·(T_2/T_1)^{2/3}$.' },
        { test: v => Math.abs(v - 421700 * Math.pow(3.551 / 1.769, 1.5)) < 12000, msg: 'Die Hochzahlen sind vertauscht: $a_2 = a_1·(T_2/T_1)^{2/3}$.' }
      ], hint: '$a_2 = a_1·(T_2/T_1)^{2/3}$', solution: '$a_2 = 421\\,700\\,\\text{km}·(\\frac{3{,}551}{1{,}769})^{2/3} ≈ 421\\,700\\,\\text{km}·1{,}591 ≈ 671\\,000\\,\\text{km}$' },
    { world: 'w9', mode: 'kepler', q: 'Mars ist im Perihel 206,6 Mio. km von der Sonne entfernt und läuft dort mit 26,5 km/s. Im Aphel ist er 249,2 Mio. km entfernt. Wie schnell ist er im Aphel? (In Perihel und Aphel gilt $r_P·v_P = r_A·v_A$.)', unit: 'km/s', answer: 26.5 * 206.6 / 249.2,
      checks: [
        { test: v => Math.abs(v - 26.5 * 249.2 / 206.6) < .2, msg: 'Umgekehrt: Im Aphel ist Mars weiter weg, also langsamer. $v_A = v_P·\\frac{r_P}{r_A}$.' },
        { test: v => Math.abs(v - 26.5) < .05, msg: 'Das ist die Geschwindigkeit im Perihel. Im Aphel ist Mars langsamer.' }
      ], hint: '$v_A = v_P·\\frac{r_P}{r_A}$', solution: '$v_A = 26{,}5\\,\\text{km/s}·\\frac{206{,}6}{249{,}2} ≈ 22{,}0\\,\\text{km/s}$' },
    { world: 'w9', mode: 'kepler', q: 'Die Erde läuft (vereinfacht auf einer Kreisbahn) mit dem Radius $r = 1$ AE $= 1{,}496·10^8$ km in 365,25 Tagen einmal um die Sonne. Wie groß ist ihre Bahngeschwindigkeit in km/s?', unit: 'km/s', answer: 2 * Math.PI * 1.496e8 / (365.25 * 86400),
      checks: [
        { test: v => Math.abs(v - 1.496e8 / (365.25 * 86400)) < .1, msg: 'Der Weg für einen Umlauf ist der Kreisumfang $2π·r$, nicht $r$.' },
        { test: v => Math.abs(v - 2 * Math.PI * 1.496e8 / 365.25) < 5e4, msg: 'Das sind km pro Tag. Gefragt ist km pro Sekunde: 1 Tag = 86 400 s.' }
      ], hint: '$v = \\frac{2π·r}{T}$, $T$ in Sekunden.', solution: '$v = \\frac{2π·1{,}496·10^8\\,\\text{km}}{365{,}25·86\\,400\\,\\text{s}} ≈ \\frac{9{,}40·10^8\\,\\text{km}}{3{,}156·10^7\\,\\text{s}} ≈ 29{,}8\\,\\text{km/s}$ – die „30 km/s“ aus Welt 1.' },
    { world: 'w1', mode: 'labor', q: 'Michelson-Morley: Berechne die erwartete Streifenverschiebung $N = \\frac{2d·v^2}{c^2·λ}$ mit $d = 11$ m, $v = 3·10^4$ m/s, $c = 3·10^8$ m/s und $λ = 500$ nm.', unit: 'Streifen', answer: 2 * 11 * 1e-8 / 5e-7,
      checks: [
        { test: v => Math.abs(v - .22) < .01, msg: 'Der Faktor 2 fehlt: Die Drehung um 90° vertauscht die Arme.' },
        { test: v => v > 0 && v < 1e-6, msg: 'Einheiten: $λ$ muss in Metern stehen, $500\\,\\text{nm} = 5·10^{−7}$ m.' }
      ], hint: '$(v/c)^2 = 10^{−8}$, $λ = 5·10^{−7}$ m.', solution: '$N = \\frac{2·11\\,\\text{m}·10^{−8}}{5·10^{−7}\\,\\text{m}} = 0{,}44$' },
    { world: 'w2', mode: 'gamma', q: 'Berechne den Gamma-Faktor $γ$ für $v = 0{,}8\\,c$.', unit: '', answer: 5 / 3,
      checks: [
        { test: v => Math.abs(v - .6) < .01, msg: '0,6 ist $\\sqrt{1 − v^2/c^2} = 1/γ$. Kehrwert nehmen.' },
        { test: v => Math.abs(v - 25 / 9) < .03, msg: 'Das ist $γ^2$. Noch die Wurzel ziehen.' }
      ], hint: '$1 − 0{,}64 = 0{,}36$', solution: '$γ = \\frac{1}{\\sqrt{1 − 0{,}64}} = \\frac{1}{0{,}6} = \\frac{5}{3} ≈ 1{,}67$' }
  ];

  const EXPLAIN = [
    { world: 'w9', mode: 'eratos', id: 'e1', q: 'Erkläre, wie Eratosthenes den Erdumfang bestimmt hat. Nenne auch seine Annahmen.',
      keys: ['Syene: Am Mittag der Sommersonnenwende steht die Sonne im Zenit, der Stab wirft keinen Schatten.', 'Alexandria (weiter nördlich), zur selben Zeit: Schattenwinkel $α = 7{,}2° = 360° : 50$.', 'Sonnenstrahlen parallel (Sonne sehr weit weg) ⇒ Schattenwinkel = Mittelpunktswinkel (Wechselwinkel).', '$s : U = α : 360°$ ⇒ $U = \\frac{360°}{α}·s = 50·5000$ Stadien $= 250\\,000$ Stadien, rund 40 000 km.', 'Annahmen und Unsicherheiten: Orte auf einem Längengrad, Entfernung geschätzt, Länge eines Stadions unsicher (etwa 39 000 bis 46 000 km).'] },
    { world: 'w9', mode: 'planetarium', id: 'e2', q: 'Erkläre die Schleifenbewegung des Mars im geozentrischen und im heliozentrischen Weltbild. Läuft Mars wirklich rückwärts?',
      keys: ['Beobachtung: Mars wandert meist nach Osten, etwa alle 26 Monate rund um die Opposition einige Wochen zurück nach Westen.', 'Geozentrisch (Ptolemäus): Mars läuft auf einem Epizykel, dessen Mittelpunkt auf dem Deferenten um die Erde zieht.', 'Heliozentrisch (Kopernikus): Die schnellere Erde überholt Mars auf der Innenbahn, die Blickrichtung schwenkt zurück.', 'Mars läuft nie wirklich rückwärts um die Sonne – die Schleife ist scheinbar.', 'Beide Modelle beschreiben die Richtung gleich gut. Entschieden haben Einfachheit, Venusphasen, Keplers genaue Gesetze und später die Parallaxe.'] },
    { world: 'w9', mode: 'kepler', id: 'e3', q: 'Formuliere die drei Kepler’schen Gesetze und erkläre, was jedes bedeutet.',
      keys: ['1. Gesetz: Die Planeten laufen auf Ellipsen, die Sonne steht in einem Brennpunkt (nicht in der Mitte).', '2. Gesetz: Der Fahrstrahl überstreicht in gleichen Zeiten gleiche Flächen ⇒ in Sonnennähe ist der Planet schneller.', '3. Gesetz: $\\frac{T_1^2}{T_2^2} = \\frac{a_1^3}{a_2^3}$, also ist $T^2/a^3$ für alle Planeten gleich (in Jahren und AE etwa 1).', 'Kepler 3 gilt nur für Körper um denselben Zentralkörper (der Mond oder die Jupitermonde haben eine andere Konstante).', 'Kepler fand die Gesetze aus Tychos genauen Messdaten (1609 und 1619). Kopernikus hatte noch Kreise.'] }
  ];

  const GRADES = [[87.5, 'Sehr gut (1)'], [75, 'Gut (2)'], [62.5, 'Befriedigend (3)'], [50, 'Genügend (4)'], [0, 'Nicht genügend (5)']];
  const TOTAL = MC.length * 1 + CALC.length * 2 + 6 + EXPLAIN.length * 3;
  const MIN_TEXT = 40;

  registerMode('w9', 'boss', (root, ctx) => {
    root.classList.add('w9-root');
    const P0 = Store.data.parts['w9/boss'] || {};
    const run = Number.isInteger(P0.run) ? P0.run : 0;
    const R0 = P0['r' + run] || {};
    const pts = Object.assign({}, R0.pts || {});
    let view = Number.isInteger(R0.view) ? R0.view : 0;
    const saveBoss = () => { Store.data.parts['w9/boss'] = { run, ['r' + run]: { pts: Object.assign({}, pts), view } }; Store.save(); };
    ctx.setHelp({ task: 'Schularbeit-Simulation zu Weltbildern und Kepler’schen Gesetzen (Kugelgestalt, Eratosthenes, geo- und heliozentrisch, Kepler 1–3) mit Wiederholung aus Welt 1 und 2.' });

    const max = {}, meta = {}, badges = {};
    const totalEl = h('b', { class: 'pts-total' }, '0');
    const paperHead = h('div', { class: 'test-paper sheet' },
      h('div', { class: 'test-head' },
        h('div', { class: 'pixel red' }, 'Schularbeit · Physik'),
        h('h2', {}, 'Weltbilder & Kepler’sche Gesetze'),
        h('div', { class: 'test-meta' }, h('span', {}, 'Name: ', h('span', { class: 'hand-line' }, 'ich')), h('span', {}, 'Punkte: ', totalEl, ' / ' + TOTAL))),
      h('p', { class: 'muted', html: rich('Eine Aufgabe pro Seite, blättern mit Zurück und Weiter. Falsche Antworten werden erklärt, du darfst nochmal: Beim 1. Versuch gibt es volle Punkte, danach weniger. Das Formelheft ist erlaubt (Knopf oben). Am Ende abgeben.') }));
    const st = qSteps({ label: 'Aufgabe', total: MC.length + CALC.length + 1 + EXPLAIN.length });
    const submit = h('button', { class: 'btn primary block', type: 'button', disabled: true }, 'Schularbeit abgeben');
    const status = h('p', { class: 'muted center' });
    const result = h('div');

    function update() {
      const got = Object.values(pts).reduce((a, b) => a + (b || 0), 0);
      totalEl.textContent = fmt(got, 2);
      const open = Object.keys(max).filter(k => pts[k] === undefined).length;
      submit.disabled = open > 0;
      status.textContent = open ? `Noch ${open} Aufgabe${open === 1 ? '' : 'n'} offen.` : 'Alles bearbeitet. Du kannst abgeben.';
    }
    let n = 0;
    function task(key, points, partLabel, card, info) {
      n++; max[key] = points; meta[key] = info;
      const badge = h('span', { class: 'pbox' }, `__ / ${fmt(points)} P`);
      badges[key] = badge;
      const wrapEl = h('section', { class: 'task' }, h('div', { class: 'task-h' }, h('span', { class: 'tnum pixel' }, n + '.'), h('span', { class: 'tlabel' }, partLabel), badge), card);
      const setPts = p => { pts[key] = p; saveBoss(); badge.textContent = `${fmt(p, 2)} / ${fmt(points)} P`; badge.classList.remove('full', 'part', 'zero'); badge.classList.add(p >= points ? 'full' : p > 0 ? 'part' : 'zero'); update(); };
      if (pts[key] !== undefined) setPts(pts[key]);
      st.add(wrapEl);
      return setPts;
    }
    const tag = w => (w === 'w9' ? '' : ` · Wiederholung Welt ${w.slice(1)}`);

    MC.forEach((m, i) => {
      const key = 'mc' + i;
      if (pts[key] !== undefined) { task(key, 1, 'Teil A · Multiple Choice' + tag(m.world), W9Draw.solvedMc(m), m); return; }
      let setP = null;
      const card = W9Draw.mc({ q: m.q, opts: m.opts, hint: m.hint, onDone: (f, mis) => setP(mis === 0 ? 1 : mis === 1 ? .5 : 0) });
      setP = task(key, 1, 'Teil A · Multiple Choice' + tag(m.world), card, m);
    });
    CALC.forEach((c, i) => {
      const key = 'r' + i;
      if (pts[key] !== undefined) { task(key, 2, 'Teil B · Rechnen' + tag(c.world), W9Draw.solvedCard({ q: c.q, answer: `${fmtSig(c.answer, 3)} ${c.unit}`, why: c.solution, task: c.q + (c.unit ? ` (Antwort in ${c.unit})` : '') }), c); return; }
      let setP = null;
      const card = numq(Object.assign({}, c, { countReveal: false, rel: .02, onDone: (f, mis, revealed) => setP(revealed ? 0 : mis === 0 ? 2 : mis === 1 ? 1 : .5) }));
      setP = task(key, 2, 'Teil B · Rechnen' + tag(c.world), card, c);
    });
    {
      const key = 'd0';
      const done = pts[key] !== undefined;
      let setP = null;
      const card = W9Draw.orderPuzzle({ q: 'Leite den Erdumfang nach Eratosthenes her: Bring die Schritte in die richtige Reihenfolge. (Die ersten drei Schritte sind unabhängig, ihre Reihenfolge ist egal.)', label: 'Herleitung', steps: W9Draw.ERATO_DERIV, free: [[0, 1, 2]], solvedNow: done,
        onDone: mis => setP(mis === 0 ? 6 : mis === 1 ? 4 : mis === 2 ? 2 : 1) });
      setP = task(key, 6, 'Teil C · Herleitung', card, { world: 'w9', mode: 'eratos' });
    }
    EXPLAIN.forEach((e, i) => {
      const key = 'e' + i;
      const card = qcard({ q: e.q, label: 'Erklären', ctx: { task: e.q } });
      const ta = h('textarea', { class: 'answer', id: 'boss9-' + e.id, placeholder: 'Schreib hier deine Erklärung (wie bei der Schularbeit) …' });
      ta.value = Progress.draft('w9-boss-' + e.id);
      const reveal = h('button', { class: 'btn small', type: 'button' }, 'Musterlösung zeigen');
      const needText = h('p', { class: 'muted' }, `Erst selbst erklären: Die Musterlösung kommt ab ${MIN_TEXT} Zeichen eigenem Text.`);
      const sol = h('div', { class: 'stack-s', hidden: true });
      const checks = e.keys.map((k, j) => { const id = `boss9-${e.id}-k${j}`; const cb = h('input', { type: 'checkbox', id }); return { cb, row: h('label', { class: 'key-row', for: id }, cb, h('span', { html: rich(k) })) }; });
      const rate = h('button', { class: 'btn small primary', type: 'button' }, 'Punkte übernehmen');
      sol.append(h('div', { class: 'pixel ink' }, 'Musterlösung: Diese Punkte sollten vorkommen'), ...checks.map(c => c.row), h('p', { class: 'muted' }, 'Hak ehrlich ab, was in deiner Erklärung steckt (sinngemäß reicht).'), rate);
      const gate = () => { const ok = ta.value.trim().length >= MIN_TEXT; reveal.disabled = !ok; needText.hidden = ok || !sol.hidden; };
      ta.addEventListener('input', () => { Progress.draft('w9-boss-' + e.id, ta.value); gate(); askCtx(card, { tries: [{ t: ta.value.trim().slice(0, 600), ok: null }] }); });
      reveal.addEventListener('click', () => { if (ta.value.trim().length < MIN_TEXT) return; sol.hidden = false; reveal.hidden = true; needText.hidden = true; Sound.play('click'); askCtx(card, { feedback: 'Musterlösung: ' + e.keys.map(plain).join(' | ') }); });
      let setP = null;
      rate.addEventListener('click', () => {
        const k = checks.filter(c => c.cb.checked).length;
        const p = Math.round(k / e.keys.length * 3 * 10) / 10;
        checks.forEach(c => c.cb.disabled = true); rate.disabled = true;
        setP(p);
        const missing = checks.filter(c => !c.cb.checked);
        askCtx(card, { solved: true, feedback: missing.length ? 'Gefehlt hat: ' + missing.map(c => c.row.textContent).join(' · ') : 'Alle Kernpunkte erklärt.' });
        sol.append(feedback(k === e.keys.length, { title: k === e.keys.length ? 'Vollständig!' : `${k} von ${e.keys.length} Punkten drin.`, body: missing.length ? 'Das fehlte noch: ' + missing.map(c => c.row.textContent).join(' · ') : 'Alle Kernpunkte erklärt.', hint: missing.length ? 'Lies die fehlenden Punkte nochmal und formuliere sie in eigenen Worten.' : '' }));
      });
      card.add(ta, h('div', { class: 'row' }, reveal), needText, sol);
      if (pts[key] !== undefined) { ta.disabled = true; reveal.hidden = true; needText.hidden = true; sol.hidden = false; checks.forEach(c => c.cb.disabled = true); rate.disabled = true; askCtx(card, { solved: true, tries: ta.value ? [{ t: ta.value.slice(0, 600), ok: null }] : [] }, false); }
      gate();
      setP = task(key, 3, 'Teil D · Erklären', card, e);
    });

    submit.addEventListener('click', () => {
      const got = Object.values(pts).reduce((a, b) => a + b, 0);
      const pct = 100 * got / TOTAL;
      const grade = GRADES.find(g => pct >= g[0])[1];
      const stars = pct >= 90 ? 3 : pct >= 70 ? 2 : 1;
      const weak = new Map();
      for (const key of Object.keys(max)) {
        if (pts[key] >= max[key]) continue;
        const info = meta[key] || {}, w = WORLDS[info.world];
        const m = w && w.modes.find(x => x.id === info.mode && x.render);
        if (m) weak.set(`${info.world}-${info.mode}`, `Welt ${w.num}: ${m.title}`);
      }
      result.innerHTML = '';
      const card = h('div', { class: 'sheet stack grade-card', style: { position: 'relative' } },
        h('h2', {}, 'Ergebnis'),
        h('div', { class: 'big-num' }, `${fmt(got, 2)} / ${TOTAL} Punkte · ${fmt(pct, 0)} %`),
        h('div', { class: 'grade pixel' }, grade),
        h('p', { class: 'muted' }, 'Notenschlüssel nur als Beispiel (87,5 / 75 / 62,5 / 50 %). Deine Lehrkraft legt ihren eigenen fest.'),
        weak.size ? h('div', { class: 'stack-s' }, h('span', { class: 'pixel' }, 'Zum Wiederholen:'),
          h('div', { class: 'row' }, ...[...weak].map(([go, label]) => h('button', { class: 'btn small', type: 'button', onclick: () => Router.go(go) }, label)))) : h('p', {}, 'Keine Schwachstellen. Stark!'),
        h('button', { class: 'btn', type: 'button', onclick: () => { Sound.play('click'); Router.render(); } }, 'Neue Schularbeit schreiben'));
      card.append(h('div', { class: 'stamp stay' + (pct >= 50 ? '' : ' no') }, pct >= 50 ? grade.split(' (')[0].toUpperCase() : 'NOCHMAL!'));
      result.append(card);
      submit.disabled = true;
      Store.data.parts['w9/boss'] = { run: run + 1 };
      Store.save();
      ctx.finish(stars, `Schularbeit abgegeben: ${fmt(got, 2)} von ${TOTAL} Punkten (${grade}). Der Spickzettel ist jetzt freigeschaltet.`);
      result.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
    });

    st.show(Math.max(0, Math.min(st.count - 1, view)), false);
    st.el.addEventListener('click', e => { if (e.target.closest('.qsteps-nav')) { view = st.index; saveBoss(); } });
    root.append(paperHead, st.el, status, submit, result);
    update();
  });
})();
