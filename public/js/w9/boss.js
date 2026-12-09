'use strict';
/* =====================================================================
   Welt 9 · Modus 9: Boss – Schularbeit
   Teil A Multiple Choice (je 1 P), Teil B Rechnen (je 2 P),
   Teil C Herleitung Eratosthenes ordnen (6 P), Teil D Erklären (je 3 P).
   Wiederholung aus Welt 1 und 2: 3 MC + 2 Rechnungen = 7 von 37 P (≈ 19 %).
   Eine Aufgabe pro Screen, freies Blättern, beliebig oft wiederholbar.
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
        { t: 'Man sah Sterne hin- und herrücken – das passt nur zu einer ruhenden Erde.', why: 'Genau das sah man nicht: Eine Verschiebung der Sterne wäre ein Zeichen der bewegten Erde. Gemessen wurde sie erst 1838.' }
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
        { t: 'Auch für die Jupitermonde ist $T^2/a^3 ≈ 1\\,\\text{a}^2/\\text{AE}^3$, genau wie für jeden Planeten.', why: 'Die Monde kreisen um Jupiter, nicht um die Sonne. Darum gilt eine andere Konstante.' },
        { t: 'Für Monde gilt Kepler 3 gar nicht, weil sie keine Ellipsenbahnen haben.', why: 'Kepler 3 gilt auch für Monde – aber mit einer eigenen Konstante für jeden Zentralkörper.' }
      ], hint: 'Worum kreisen die Jupitermonde?' },
    { world: 'w9', mode: 'comic', q: 'Galilei entdeckte im Jänner 1610 vier Monde des Jupiter. Warum war das ein wichtiges Argument im Streit der Weltbilder?',
      opts: [
        { t: 'Es zeigt: Nicht alles kreist um die Erde.', ok: true, why: 'Genau. Außerdem zeigen die Monde, dass ein bewegter Planet seine Monde nicht verliert.' },
        { t: 'Es beweist, dass die Erde um die Sonne läuft.', why: 'Die Monde zeigen nur, dass Körper um einen anderen Körper als die Erde kreisen. Die Bewegung der Erde beweisen sie nicht.' },
        { t: 'Es zeigt, dass Jupiter eine Ellipse fährt.', why: 'Über Jupiters Bahnform sagen die Monde nichts. Die Ellipsen fand Kepler aus Tychos Marsdaten.' }
      ], hint: 'Im geozentrischen Bild kreist alles um die Erde. Passt das zu Jupiters Monden?' },
    { world: 'w1', mode: 'comic', q: 'Michelson und Morley wollten 1887 einen „Ätherwind“ messen. Welche Bewegung der Erde sollte diesen Wind verursachen?',
      opts: [
        { t: 'Ihr Lauf um die Sonne mit etwa 30 km/s, über 100 000 km/h.', ok: true, why: 'Genau. Die Bahnbewegung der Erde sollte durch den ruhenden Äther führen. Gemessen wurde: nichts.' },
        { t: 'Ihre Drehung um die eigene Achse mit etwa 0,46 km/s.', why: 'Die Drehung bringt am Äquator nur etwa 0,46 km/s. Gerechnet wurde mit den 30 km/s der Bahnbewegung.' },
        { t: 'Ihr Weg um den Schwerpunkt von Erde und Mond, einmal im Monat.', why: 'Diese Bewegung gibt es, sie ist aber winzig (rund 12 m/s). Gerechnet wurde mit den 30 km/s der Bahnbewegung.' }
      ], hint: 'Welche Bewegung der Erde ist mit Abstand die schnellste?' },
    { world: 'w1', mode: 'sorter', q: 'Ein altes Gegenargument gegen die bewegte Erde lautet: Man spürt die Bewegung nicht. Was antwortet man darauf mit dem Relativitätsprinzip (Postulat 1)?',
      opts: [
        { t: 'Kein Experiment im Inneren verrät eine gleichförmige Bewegung.', ok: true, why: 'Genau. Die Erde bewegt sich nahezu gleichförmig, wir mit ihr – das spürt man nicht, egal wie schnell. Galilei argumentierte schon so (Schiff-Beispiel).' },
        { t: 'Die Erde bewegt sich viel zu langsam, als dass man es spüren könnte.', why: '30 km/s ist sehr schnell. Entscheidend ist: Gleichförmige Bewegung spürt man grundsätzlich nicht, egal wie schnell.' },
        { t: 'Man spürt sie doch: als Fahrtwind, der ständig über die Erde weht.', why: 'Die Luft bewegt sich mit der Erde mit, einen Fahrtwind gibt es nicht. Auch Michelson und Morley fanden keinen „Ätherwind“.' }
      ], hint: 'Postulat 1: Die Naturgesetze sind in allen Inertialsystemen gleich.' },
    { world: 'w1', mode: 'labor', q: 'Michelson und Morley planten, ihr Experiment zu anderen Jahreszeiten zu wiederholen. Warum gerade zu anderen Jahreszeiten?',
      opts: [
        { t: 'Die Erde fliegt dann in eine andere Richtung um die Sonne.', ok: true, why: 'Genau. Falls die Erde zufällig gerade mit dem Äther mitlief, hätte sie ein halbes Jahr später die Gegenrichtung. Auch dann fand man keinen Ätherwind.' },
        { t: 'Im Winter ist die Erde weiter von der Sonne entfernt und langsamer.', why: 'Umgekehrt: Anfang Jänner ist die Erde der Sonne am nächsten und am schnellsten. Es geht um die Richtung der Bewegung.' },
        { t: 'Im Sommer erwärmt die Sonne das Gerät, und die Arme dehnen sich aus.', why: 'Wärme stört zwar die Messung, war aber nicht der Grund. Ein halbes Jahr später fliegt die Erde in die Gegenrichtung.' }
      ], hint: 'Wie ändert sich die Bewegungsrichtung der Erde im Lauf eines Jahres?' }
  ];

  const CALC = [
    { world: 'w9', mode: 'eratos', q: 'Zwei Orte liegen auf demselben Längengrad, 555 km voneinander entfernt. Zur selben Mittagszeit unterscheiden sich die Schattenwinkel senkrechter Stäbe um $α = 5{,}0°$. Berechne den Erdumfang $U$.', unit: 'km', answer: 360 / 5 * 555,
      checks: [
        { test: v => Math.abs(v - 2775) < 30, msg: 'Das ist $α·s$. Der Winkel geht als Anteil des Vollkreises ein: $U = \\frac{360°}{α}·s$.' },
        { test: v => Math.abs(v - 7.708) < .1, msg: 'Der Bruch ist umgedreht: $U = \\frac{360°}{α}·s$ ist viel größer als $s$.' },
        { test: v => Math.abs(v - 199800) < 2000, msg: 'Du musst noch durch $α = 5°$ teilen.' }
      ], hint: 'Wie oft passt $5°$ in den Vollkreis? So oft passt $s$ in den Umfang.',
      solution: '$U = \\frac{360°}{α}·s = \\frac{360°}{5°}·555\\,\\text{km} = 72·555\\,\\text{km} = 39\\,960\\,\\text{km}$' },
    { world: 'w9', mode: 'rechnen', q: 'Ein Kleinplanet braucht 8,0 Jahre für einen Umlauf um die Sonne. Wie groß ist die große Halbachse $a$ seiner Bahn? (Erde: 1 AE, 1 Jahr)', unit: 'AE', answer: 4,
      checks: [
        { test: v => Math.abs(v - 8) < .1, msg: 'Das wäre $a ∼ T$. Kepler 3 mit Jahren und AE: $a^3 = T^2$.' },
        { test: v => Math.abs(v - 64) < .5, msg: 'Das ist $T^2 = a^3$. Jetzt noch die dritte Wurzel.' },
        { test: v => Math.abs(v - 22.63) < .3, msg: 'Die Hochzahlen sind vertauscht: $a = (T^2)^{1/3} = T^{2/3}$.' }
      ], hint: 'Mit Jahren und AE gilt für alle Planeten $a^3 = T^2$.',
      solution: '$a = (T^2)^{1/3} = (8^2)^{1/3}\\,\\text{AE} = 64^{1/3}\\,\\text{AE} = 4\\,\\text{AE}$' },
    { world: 'w9', mode: 'rechnen', q: 'Der Jupitermond Io umkreist Jupiter in 1,769 Tagen im Abstand 421 700 km. Europa braucht 3,551 Tage. Wie weit ist Europa von Jupiter entfernt?', unit: 'km', answer: 421700 * Math.pow(3.551 / 1.769, 2 / 3),
      checks: [
        { test: v => Math.abs(v - 421700 * 3.551 / 1.769) < 8000, msg: 'Das wäre $a ∼ T$. Kepler 3: $a_2 = a_1·(T_2/T_1)^{2/3}$.' },
        { test: v => Math.abs(v - 421700 * Math.pow(3.551 / 1.769, 1.5)) < 12000, msg: 'Die Hochzahlen sind vertauscht: $a_2 = a_1·(T_2/T_1)^{2/3}$.' }
      ], hint: 'Io und Europa kreisen beide um Jupiter: $\\frac{T_1^2}{T_2^2} = \\frac{a_1^3}{a_2^3}$ gilt.',
      solution: '$a_2 = a_1·(T_2/T_1)^{2/3} = 421\\,700\\,\\text{km}·(\\frac{3{,}551}{1{,}769})^{2/3} ≈ 421\\,700\\,\\text{km}·1{,}591 ≈ 671\\,000\\,\\text{km}$' },
    { world: 'w9', mode: 'kepler', q: 'Mars ist im Perihel 206,6 Mio. km von der Sonne entfernt und läuft dort mit 26,5 km/s. Im Aphel ist er 249,2 Mio. km entfernt. Wie schnell ist er im Aphel? (In Perihel und Aphel gilt $r_P·v_P = r_A·v_A$.)', unit: 'km/s', answer: 26.5 * 206.6 / 249.2,
      checks: [
        { test: v => Math.abs(v - 26.5 * 249.2 / 206.6) < .2, msg: 'Umgekehrt: Im Aphel ist Mars weiter weg, also langsamer. $v_A = v_P·\\frac{r_P}{r_A}$.' },
        { test: v => Math.abs(v - 26.5) < .05, msg: 'Das ist die Geschwindigkeit im Perihel. Im Aphel ist Mars langsamer.' }
      ], hint: 'Im Aphel ist der Abstand größer, also ist Mars dort langsamer.',
      solution: '$v_A = v_P·\\frac{r_P}{r_A} = 26{,}5\\,\\text{km/s}·\\frac{206{,}6}{249{,}2} ≈ 22{,}0\\,\\text{km/s}$' },
    { world: 'w9', mode: 'kepler', q: 'Die Erde läuft (vereinfacht auf einer Kreisbahn) mit dem Radius $r = 1\\,\\text{AE} = 1{,}496·10^8\\,\\text{km}$ in 365,25 Tagen einmal um die Sonne. Wie groß ist ihre Bahngeschwindigkeit in km/s?', unit: 'km/s', answer: 2 * Math.PI * 1.496e8 / (365.25 * 86400),
      checks: [
        { test: v => Math.abs(v - 1.496e8 / (365.25 * 86400)) < .1, msg: 'Der Weg für einen Umlauf ist der Kreisumfang $2π·r$, nicht $r$.' },
        { test: v => Math.abs(v - 2 * Math.PI * 1.496e8 / 365.25) < 5e4, msg: 'Das sind km pro Tag. Gefragt ist km pro Sekunde: 1 Tag = 86 400 s.' }
      ], hint: 'Weg pro Umlauf durch die Zeit pro Umlauf, die Zeit in Sekunden.',
      solution: '$v = \\frac{2π·r}{T} = \\frac{2π·1{,}496·10^8\\,\\text{km}}{365{,}25·86\\,400\\,\\text{s}} ≈ \\frac{9{,}40·10^8\\,\\text{km}}{3{,}156·10^7\\,\\text{s}} ≈ 29{,}8\\,\\text{km/s}$, also rund 30 km/s.' },
    { world: 'w1', mode: 'labor', q: 'Michelson-Morley mit Äther-Theorie: Berechne die erwartete Streifenverschiebung beim Drehen um 90°, $N = \\frac{2d·v^2}{c^2·λ}$, mit $d = 11$ m, $v = 3·10^4$ m/s, $c = 3·10^8$ m/s und $λ = 550$ nm.', unit: 'Streifen', answer: 2 * 11 * 1e-8 / 5.5e-7,
      checks: [
        { test: v => Math.abs(v - .2) < .01, msg: 'Der Faktor 2 fehlt: Die Drehung um 90° vertauscht die Arme.' },
        { test: v => v > 0 && v < 1e-6, msg: 'Einheiten: $λ$ muss in Metern stehen, $550\\,\\text{nm} = 5{,}5·10^{−7}$ m.' },
        { test: v => v > 1000, msg: 'Hast du $v$ und $c$ quadriert? $(v/c)^2 = 10^{−8}$.' }
      ], hint: '$(v/c)^2 = 10^{−8}$ und $λ = 5{,}5·10^{−7}$ m.',
      solution: '$N = \\frac{2d·v^2}{c^2·λ} = \\frac{2·11\\,\\text{m}·10^{−8}}{5{,}5·10^{−7}\\,\\text{m}} = 0{,}4$' },
    { world: 'w2', mode: 'gamma', q: 'Berechne den Gamma-Faktor $γ$ für $v = 0{,}8\\,c$.', unit: '', answer: 5 / 3,
      checks: [
        { test: v => Math.abs(v - .6) < .01, msg: '0,6 ist $\\sqrt{1 − v^2/c^2} = 1/γ$. Kehrwert nehmen.' },
        { test: v => Math.abs(v - 25 / 9) < .03, msg: 'Das ist $γ^2$. Noch die Wurzel ziehen.' }
      ], hint: '$v^2/c^2 = 0{,}64$', solution: '$γ = \\frac{1}{\\sqrt{1 − v^2/c^2}} = \\frac{1}{\\sqrt{1 − 0{,}64}} = \\frac{1}{0{,}6} ≈ 1{,}67$' }
  ];

  const DERIV_TASK = 'Herleitung des Erdumfangs nach Eratosthenes (Syene, Alexandria, Schattenwinkel α = 7,2°, Entfernung s = 5000 Stadien): Bring die Schritte in die richtige Reihenfolge. Die ersten drei Schritte sind unabhängige Voraussetzungen, ihre Reihenfolge untereinander ist egal.';
  const derivPts = m => (m === 0 ? 6 : m === 1 ? 4 : m === 2 ? 2 : 1);

  const EXPLAIN = [
    { world: 'w9', mode: 'eratos', id: 'e1', q: 'Erkläre, wie Eratosthenes den Erdumfang bestimmt hat. Nenne auch seine Annahmen.',
      keys: ['Syene: Am Mittag der Sommersonnenwende steht die Sonne im Zenit, der Stab wirft keinen Schatten.', 'Alexandria (weiter nördlich), zur selben Zeit: Schattenwinkel $α = 7{,}2° = 360° : 50$.', 'Sonnenstrahlen parallel (Sonne sehr weit weg) ⇒ Schattenwinkel = Mittelpunktswinkel (Wechselwinkel).', '$s : U = α : 360°$ ⇒ $U = \\frac{360°}{α}·s = 50·5000$ Stadien $= 250\\,000$ Stadien, rund 40 000 km.', 'Annahmen und Unsicherheiten: Orte auf einem Längengrad, Entfernung geschätzt, Länge eines Stadions unsicher (etwa 39 000 bis 46 000 km).'] },
    { world: 'w9', mode: 'planetarium', id: 'e2', q: 'Erkläre die Schleifenbewegung des Mars im geozentrischen und im heliozentrischen Weltbild. Läuft Mars wirklich rückwärts? Was hat am Ende zwischen den beiden Modellen entschieden?',
      keys: ['Beobachtung: Mars wandert meist nach Osten, etwa alle 26 Monate rund um die Opposition einige Wochen zurück nach Westen.', 'Geozentrisch (Ptolemäus): Mars läuft auf einem Epizykel, dessen Mittelpunkt auf dem Deferenten um die Erde zieht.', 'Heliozentrisch (Kopernikus): Die schnellere Erde überholt Mars auf der Innenbahn, die Blickrichtung schwenkt zurück.', 'Mars läuft nie wirklich rückwärts um die Sonne – die Schleife ist scheinbar.', 'Beide Modelle beschreiben die Richtung gleich gut. Entschieden haben Einfachheit, Venusphasen, Keplers genaue Gesetze und später die Parallaxe.'] },
    { world: 'w9', mode: 'kepler', id: 'e3', q: 'Formuliere die drei Kepler’schen Gesetze und erkläre, was jedes bedeutet. Woher hatte Kepler die Daten, und was war neu gegenüber Kopernikus?',
      keys: ['1. Gesetz: Die Planeten laufen auf Ellipsen, die Sonne steht in einem Brennpunkt (nicht in der Mitte).', '2. Gesetz: Der Fahrstrahl überstreicht in gleichen Zeiten gleiche Flächen ⇒ in Sonnennähe ist der Planet schneller.', '3. Gesetz: $\\frac{T_1^2}{T_2^2} = \\frac{a_1^3}{a_2^3}$, also ist $T^2/a^3$ für alle Planeten gleich (in Jahren und AE etwa 1).', 'Kepler 3 gilt nur für Körper um denselben Zentralkörper (der Mond oder die Jupitermonde haben eine andere Konstante).', 'Kepler fand die Gesetze aus Tychos genauen Messdaten (1609 und 1619). Kopernikus hatte noch Kreise.'] }
  ];

  const GRADES = [[87.5, 'Sehr gut (1)'], [75, 'Gut (2)'], [62.5, 'Befriedigend (3)'], [50, 'Genügend (4)'], [0, 'Nicht genügend (5)']];
  const TOTAL = MC.length * 1 + CALC.length * 2 + 6 + EXPLAIN.length * 3; // 37
  (globalThis.W9Q = globalThis.W9Q || {}).boss = { MC, CALC, EXPLAIN, GRADES, TOTAL, DERIV_TASK };

  registerMode('w9', 'boss', (root, ctx) => {
    root.classList.add('w9-root');
    const pts = {};
    const sv = Store.data.parts['w9/boss'] || {};
    const saved = sv.pts || {};
    const ek = Object.assign({}, sv.ek || {});
    // Fehlversuche je Aufgabe, sofort gespeichert: Nach dem Neuladen gibt es dafür nicht wieder volle Punkte
    const miss = Object.assign({}, sv.miss || {});
    const missOf = key => miss[key] || 0;
    const addMiss = key => d => { miss[key] = missOf(key) + d; persist(); };
    let ready = false, submitted = false;
    ctx.setHelp({ task: 'Übungsaufgaben zu Weltbildern und Kepler’schen Gesetzen (Kugelgestalt der Erde, Eratosthenes, Mars-Schleife im geo- und heliozentrischen Weltbild, Kepler 1–3), dazu Wiederholung von Michelson-Morley, Relativitätsprinzip und γ-Faktor.', values: {} });
    const TASKS = [];
    const st = qSteps({ label: 'Aufgabe', total: MC.length + CALC.length + 1 + EXPLAIN.length, onShow: () => { if (ready) persist(); update(); } });
    const paper = h('div', { class: 'test-paper sheet' });
    paper.append(
      h('div', { class: 'test-head' },
        h('div', { class: 'pixel red' }, 'Schularbeit · Physik'),
        h('h2', {}, 'Weltbilder & Kepler’sche Gesetze'),
        h('div', { class: 'test-meta' }, h('span', {}, 'Name: ', h('span', { class: 'hand-line' }, 'ich')), h('span', {}, 'Punkte: ', h('b', { class: 'pts-total' }, '0'), ' / ' + TOTAL))),
      h('p', { class: 'muted', html: rich('Eine Aufgabe pro Seite, blättern mit „Zurück“ und „Weiter“. Falsche Antworten werden erklärt, du darfst nochmal: Beim 1. Versuch gibt es volle Punkte, danach weniger. Am Ende abgeben.') }),
      st.el);
    const submit = h('button', { class: 'btn primary block', type: 'button', disabled: true }, 'Schularbeit abgeben');
    const status = h('p', { class: 'muted center' });
    const toOpen = h('button', { class: 'btn small', type: 'button', hidden: true }, 'Zur nächsten offenen Aufgabe');
    const result = h('div');

    function persist() {
      if (submitted) return; // nach der Abgabe ist der Zwischenstand leer (Wiederholung startet frisch)
      Store.data.parts['w9/boss'] = { pts: Object.assign({}, pts), ek: Object.assign({}, ek), miss: Object.assign({}, miss), at: Math.max(0, st.index) };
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
      toOpen.hidden = submitted || !open.length || (open.length === 1 && open[0].n - 1 === st.index);
    }
    toOpen.addEventListener('click', () => {
      for (let k = 1; k <= TASKS.length; k++) { const j = (st.index + k) % TASKS.length; if (pts[TASKS[j].key] === undefined) { Sound.play('click'); st.show(j); return; } }
    });
    const tag = w => (w === 'w9' ? '' : ` · Wiederholung Welt ${w.slice(1)}`);
    function task(key, points, partLabel, card, mode, world = 'w9') {
      const badge = h('span', { class: 'pbox' }, `__ / ${fmt(points)} P`);
      const wrap = h('section', { class: 'task' }, h('div', { class: 'task-h' }, h('span', { class: 'tlabel' }, partLabel + tag(world)), badge), card);
      TASKS.push({ key, points, n: TASKS.length + 1, mode, world, wrap });
      wrap.setPts = (p, fresh = true) => {
        pts[key] = p;
        badge.textContent = `${fmt(p, 2)} / ${fmt(points)} P`;
        badge.classList.remove('full', 'part', 'zero');
        badge.classList.add(p >= points ? 'full' : p > 0 ? 'part' : 'zero');
        if (fresh) { persist(); st.refresh(); Fx.pulse(badge, 'fx-snap', 240); }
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
      const card = W9Draw.mc({ q: m.q, opts: m.opts, hint: m.hint, done: was(key), onDone: () => t.setPts(missOf(key) === 0 ? 1 : missOf(key) === 1 ? .5 : 0) });
      askCtx(card, { lab: false }, false);
      if (!was(key)) liveMiss(card, addMiss(key));
      t = task(key, 1, 'Teil A · Multiple Choice', card, m.mode, m.world);
    });
    CALC.forEach((c, i) => {
      let t;
      const key = 'r' + i;
      const card = numq(Object.assign({}, c, { countReveal: false, done: was(key) ? (saved[key] === 0 ? 'shown' : true) : false,
        onDone: (first, mis, revealed) => t.setPts(revealed ? 0 : missOf(key) === 0 ? 2 : missOf(key) === 1 ? 1 : .5) }));
      askCtx(card, { lab: false }, false);
      if (!was(key)) liveMiss(card, addMiss(key));
      t = task(key, 2, 'Teil B · Rechnen', card, c.mode, c.world);
    });
    {
      let t;
      const card = orderq({
        q: 'Leite den Erdumfang nach Eratosthenes her: Bring die Schritte in die richtige Reihenfolge. Die ersten drei Schritte sind unabhängige Voraussetzungen, ihre Reihenfolge untereinander ist egal.',
        steps: W9Draw.ERATO_DERIV, free: [[0, 1, 2]], task: DERIV_TASK, done: was('d0'),
        okTitle: 'Herleitung vollständig!', okText: () => `Richtig geordnet. ${derivPts(missOf('d0'))} von 6 Punkten.`,
        needDefault: 'Jeder Schritt darf nur verwenden, was vorher schon dasteht. Erst die drei Voraussetzungen, dann die Wechselwinkel, das Verhältnis und das Umformen.',
        onMiss: () => addMiss('d0')(1),
        onSolved: () => t.setPts(derivPts(missOf('d0')))
      });
      askCtx(card, { lab: false }, false);
      t = task('d0', 6, 'Teil C · Herleitung', card, 'eratos', 'w9');
    }
    EXPLAIN.forEach((e, i) => {
      let t;
      const key = 'e' + i;
      const card = explainq({ q: e.q, keys: e.keys, id: 'w9-boss-' + e.id, score: (k, n) => Math.round(k / n * 3 * 10) / 10,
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
      const got = Math.round(Object.values(pts).reduce((a, b) => a + b, 0) * 100) / 100;
      // Rundungsrauschen weg, bevor abgerundet wird: 33,3 von 37 Punkten sind genau 90 %, nicht 89,99999…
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
            return h('button', { class: 'btn small', type: 'button', onclick: () => Router.go(w + '-' + m) }, `Welt ${world ? world.num : w.slice(1)}: ${mode ? mode.title : m}`);
          }))) : h('p', {}, 'Keine Schwachstellen. Stark!'),
        h('div', { class: 'row' }, h('button', { class: 'btn', type: 'button', onclick: () => { Sound.play('click'); Router.render(); } }, 'Neue Schularbeit schreiben'))));
      const stp = h('div', { class: 'stamp stay' + (pct >= 50 ? '' : ' no') }, h('span', { class: 'stamp-ink' }, pct >= 50 ? grade.split(' (')[0].toUpperCase() : 'NOCHMAL!'));
      $('.grade-card', result).append(stp);
      submitted = true;
      submit.disabled = true;
      toOpen.hidden = true;
      Progress.clearPart('w9', 'boss');
      ctx.finish(stars, `Schularbeit abgegeben: ${fmt(got, 2)} von ${TOTAL} Punkten (${grade}). Der Spickzettel ist jetzt freigeschaltet.`);
      result.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
    });

    root.append(paper, status, h('div', { class: 'row', style: { justifyContent: 'center' } }, toOpen), submit, result);
    update();
  });

  /* Wiederholung (Welt 10): Aufgaben der Schularbeit aus Welt 9 (dieselben Objekte, Quellmodus = ihr Feld mode).
     Die Wiederholung aus Welt 1 und 2 (world ≠ 'w9') melden diese Welten selbst. Die Herleitung steht schon im
     Eratosthenes-Experiment im Pool (dieselben Schritte; hier zählen Punkte), Teil C der Generalprobe kommt aus Welt 1 und 2. */
  const own = list => list.filter(t => t.world === 'w9');
  if (typeof registerReview === 'function') registerReview('w9', { mcq: own(MC), num: own(CALC), explain: own(EXPLAIN) });
})();
