'use strict';
/* =====================================================================
   Welt 9 · Eratosthenes-Experiment
   Schattenwinkel einstellen (maßstäblich), Mittelpunktswinkel als Wechselwinkel,
   Umfang berechnen, Stadion-Unsicherheit, Herleitung, Lückentext, Zufallsaufgabe.
   ===================================================================== */
(() => {
  const K = KKKepler;
  const { txt, arrow, wrap } = W9Draw;
  const f = x => x.toFixed(1);
  const DEG = Math.PI / 180;

  const DERIV = W9Draw.ERATO_DERIV;
  const GAPS = {
    text: 'Am Mittag der Sommersonnenwende steht die Sonne in Syene [0]. Weil die Sonne sehr weit weg ist, fallen ihre Strahlen an beiden Orten [1] ein. Der Schattenwinkel in Alexandria ist deshalb gleich dem [2] zwischen Syene und Alexandria. Der Bogen $s$ verhält sich zum Umfang $U$ wie $α$ zu [3]. Daraus folgt $U =$ [4]. Mit $α = 7{,}2°$ und $s = 5000$ Stadien ergibt das [5] Stadien.',
    gaps: [
      { opts: ['im Zenit (senkrecht)', 'tief im Süden', 'unter 7,2° zur Senkrechten'], ok: 0, why: 'In Syene wirft ein senkrechter Stab mittags keinen Schatten: Die Sonne steht senkrecht über dem Kopf, im Zenit. Die 7,2° misst man in Alexandria.' },
      { opts: ['parallel', 'fächerförmig', 'senkrecht'], ok: 0, why: 'Die Sonne ist rund 150 Millionen km weit weg. Ihre Strahlen kommen an beiden Orten parallel an (senkrecht nur in Syene).' },
      { opts: ['Mittelpunktswinkel', 'Breitengrad von Syene', 'Höhenwinkel der Sonne in Syene'], ok: 0, why: 'Wechselwinkel an parallelen Strahlen: Der Schattenwinkel ist gleich dem Winkel am Erdmittelpunkt zwischen den beiden Orten.' },
      { opts: ['$360°$', '$180°$', '$90°$'], ok: 0, why: 'Der ganze Umfang gehört zum Vollkreis, also zu 360°.' },
      { opts: ['$\\frac{360°}{α}·s$', '$α·s$', '$\\frac{α}{360°}·s$'], ok: 0, why: 'Aus $s : U = α : 360°$ folgt $U = \\frac{360°}{α}·s$.' },
      { opts: ['250 000', '36 000', '100'], ok: 0, why: '$U = \\frac{360°}{7{,}2°}·5000 = 50·5000 = 250\\,000$ Stadien.' }
    ]
  };

  /* Feste Aufträge. task = eigenständige Aufgabe für „Frag Claude“ (ohne Bedienung des Experiments). */
  const TASKS = [
    { kind: 'set', q: 'Stell den Schattenwinkel $α$ so ein, wie ihn Eratosthenes in Alexandria gemessen hat: **ein Fünfzigstel des Vollkreises**. Dann „Einstellung prüfen“.',
      task: 'Eratosthenes maß in Alexandria am Mittag der Sommersonnenwende den Winkel α zwischen einem senkrechten Stab und dem Sonnenstrahl. Der Winkel war ein Fünfzigstel des Vollkreises. Wie groß ist α in Grad?',
      why: 'Ein Fünfzigstel von 360° ist $α = 360° : 50 = 7{,}2°$. Der Bogen von Syene nach Alexandria ist also nur ein Fünfzigstel des ganzen Erdumfangs.',
      hint: 'Ein Fünfzigstel des Vollkreises: $α = 360° : 50$.' },
    { kind: 'mc', q: 'In der Zeichnung sind zwei Winkel $α$ rot markiert: in Alexandria zwischen Stab und Sonnenstrahl, und am Erdmittelpunkt zwischen den Richtungen nach Syene und nach Alexandria. Warum sind die beiden Winkel gleich groß?',
      task: 'Eratosthenes: In Syene steht die Sonne mittags im Zenit, ein senkrechter Stab wirft keinen Schatten. In Alexandria wirft ein senkrechter Stab zur selben Zeit einen Schatten, zwischen Stab und Sonnenstrahl liegt der Winkel α. Warum ist der Winkel am Erdmittelpunkt zwischen den Richtungen nach Syene und nach Alexandria genauso groß wie α?',
      opts: [
        { t: 'Die Sonnenstrahlen sind parallel, die Winkel sind Wechselwinkel.', ok: true, why: 'Genau. Der Strahl in Syene geht genau durch den Erdmittelpunkt. Der Strahl in Alexandria ist parallel dazu. Der Stab in Alexandria (verlängert bis zum Mittelpunkt) schneidet beide: Wechselwinkel an Parallelen sind gleich groß.' },
        { t: 'Die beiden Winkel sind Scheitelwinkel am Stab von Alexandria.', why: 'Scheitelwinkel liegen am selben Schnittpunkt einander gegenüber. Diese beiden Winkel liegen an verschiedenen Punkten: in Alexandria und am Erdmittelpunkt. Gleich groß sind sie als Wechselwinkel an den parallelen Sonnenstrahlen.' },
        { t: 'Syene liegt genau am Äquator, und dort sind alle diese Winkel gleich.', why: 'Syene liegt bei etwa 24° nördlicher Breite, nahe dem nördlichen Wendekreis. Wichtig ist nur, dass die Sonne dort mittags im Zenit steht.' }
      ], hint: 'Zeichne die beiden Sonnenstrahlen als parallele Geraden und den Stab von Alexandria als Gerade, die beide schneidet.' },
    { kind: 'num', m: 'eratos', q: 'Eratosthenes maß $α = 7{,}2°$ und schätzte die Entfernung Syene–Alexandria auf $s = 5000$ Stadien. Wie groß ist der Erdumfang $U$ in Stadien?',
      unit: 'Stadien', answer: 250000,
      checks: [
        { test: v => Math.abs(v - 36000) < 400, msg: 'Das ist $7{,}2·5000$. Der Winkel ist ein Bruchteil des Vollkreises: $U = \\frac{360°}{α}·s$.' },
        { test: v => Math.abs(v - 100) < 2, msg: 'Das ist $\\frac{7{,}2}{360}·5000$, also umgedreht. Der Umfang muss viel größer sein als die 5000 Stadien.' },
        { test: v => Math.abs(v - 1.8e6) < 2e4, msg: 'Das ist $360·5000$. Du musst noch durch $α = 7{,}2$ teilen.' }
      ], hint: 'Der Bogen $s$ ist derselbe Bruchteil des Umfangs wie $α$ vom Vollkreis.', solution: '$U = \\frac{360°}{7{,}2°}·5000\\,\\text{Stadien} = 50·5000\\,\\text{Stadien} = 250\\,000\\,\\text{Stadien}$' },
    { kind: 'num', m: 'eratos', q: 'Ein Stadion war vermutlich etwa 160 m lang. Wie groß ist Eratosthenes’ Erdumfang von 250 000 Stadien in Kilometern?',
      unit: 'km', answer: 40000,
      checks: [
        { test: v => Math.abs(v - 1562.5) < 20, msg: 'Du hast durch 160 geteilt. Ein Stadion ist 160 m lang, also mal 160 m.' },
        { test: v => Math.abs(v - 4e7) < 4e5, msg: 'Das sind Meter. Gefragt ist km: durch 1000.' },
        { test: v => Math.abs(v - 250000) < 300, msg: 'Das ist noch der Umfang in Stadien. Jedes Stadion ist 160 m lang: erst mal 160 m, dann in km umrechnen.' }
      ], hint: 'Erst in Meter: $250\\,000·160\\,\\text{m}$, dann in km umrechnen.', solution: '$U = 250\\,000·160\\,\\text{m} = 40\\,000\\,000\\,\\text{m} = 40\\,000\\,\\text{km}$' },
    { kind: 'mc', q: 'Wie lang ein Stadion genau war, ist unsicher: vermutlich zwischen 157,5 m und 185 m. Welcher Bereich ergibt sich damit für Eratosthenes’ Erdumfang von 250 000 Stadien? (Probier es mit dem Regler „Länge eines Stadions“ aus.)',
      task: 'Eratosthenes kam auf einen Erdumfang von 250 000 Stadien. Wie lang ein Stadion genau war, ist unsicher: vermutlich zwischen 157,5 m und 185 m. Welcher Bereich ergibt sich damit für den Erdumfang in km?',
      opts: [
        { t: 'Etwa 39 000 km bis 46 000 km', ok: true, why: 'Genau: $250\\,000·157{,}5\\,\\text{m} ≈ 39\\,400\\,\\text{km}$ und $250\\,000·185\\,\\text{m} ≈ 46\\,300\\,\\text{km}$. Der heutige Wert (rund 40 000 km) liegt in diesem Bereich: Die Methode war richtig, nur die Einheit ist unsicher.' },
        { t: 'Genau 40 000 km, egal wie lang ein Stadion war', why: 'Das Ergebnis in km hängt direkt von der Stadionlänge ab: längeres Stadion, größerer Umfang.' },
        { t: 'Etwa 3900 km bis 4600 km', why: 'Hier ist eine Zehnerpotenz verloren gegangen: $250\\,000·157{,}5\\,\\text{m} ≈ 39\\,400\\,\\text{km}$.' }
      ], hint: 'Rechne beide Grenzen aus: $250\\,000·157{,}5\\,\\text{m}$ und $250\\,000·185\\,\\text{m}$.' },
    { kind: 'mc', m: 'eratos', q: 'Welche Annahme steckt in Eratosthenes’ Rechnung?',
      task: 'Eratosthenes berechnete den Erdumfang aus dem Schattenwinkel in Alexandria (7,2°, während die Sonne in Syene im Zenit stand) und der Entfernung Syene–Alexandria. Welche Annahme steckt in seiner Rechnung?',
      opts: [
        { t: 'Die Sonne ist so weit weg, dass ihre Strahlen an beiden Orten parallel einfallen.', ok: true, why: 'Genau. Nur dann sind Schattenwinkel und Mittelpunktswinkel gleich. Dazu kommt: Die beiden Orte liegen ungefähr nord-südlich, auf demselben Längengrad.' },
        { t: 'Die Sonne ist nah, ihre Strahlen fächern zu den Orten auseinander.', why: 'Dann wären Schattenwinkel und Mittelpunktswinkel verschieden, und die Rechnung ginge nicht. Die Sonne ist rund 150 Millionen km weit weg.' },
        { t: 'Alexandria liegt genau östlich von Syene, auf demselben Breitengrad.', why: 'Für die Rechnung müssen die Orte nord-südlich liegen. Alexandria liegt ungefähr nördlich von Syene (nur etwa 3 Längengrade weiter westlich).' }
      ], hint: 'Wann sind Wechselwinkel gleich groß?' },
    { kind: 'order', m: 'eratos', q: 'Bring die Herleitung des Erdumfangs nach Eratosthenes in die richtige Reihenfolge. Die ersten drei Schritte sind unabhängige Zutaten, ihre Reihenfolge untereinander ist egal.',
      task: 'Herleitung des Erdumfangs nach Eratosthenes: Bring die Schritte in die richtige Reihenfolge. Die ersten drei Schritte sind unabhängige Voraussetzungen, ihre Reihenfolge untereinander ist egal.',
      label: 'Herleitung', steps: DERIV, free: [[0, 1, 2]],
      okText: 'Erst die drei Zutaten (Zenit in Syene, parallele Strahlen, Winkel in Alexandria), dann die Wechselwinkel, das Verhältnis und das Umformen.' },
    { kind: 'gap', m: 'eratos', q: 'Fasse die Methode des Eratosthenes zusammen. In jede Lücke passt genau eine Möglichkeit.',
      task: 'Lückentext zur Methode, mit der Eratosthenes den Erdumfang bestimmte.', label: 'Lückentext', text: GAPS.text, gaps: GAPS.gaps }
  ];

  /* Zufallsaufgabe: Umfang, Winkel oder Strecke (vorwärts und rückwärts) */
  const WHY_WRONG = {
    eU: { noFull: 'Der Winkel gehört als Anteil des Vollkreises in die Rechnung: $\\frac{α}{360°} = \\frac{s}{U}$, also $U = \\frac{360°}{α}·s$.',
      inverse: 'Du hast den Bruch umgedreht. Der Umfang muss viel größer sein als die Strecke $s$.',
      noAlpha: 'Du hast $360·s$ gerechnet. Es fehlt noch: durch $α$ teilen.' },
    eAlpha: { noFull: 'Das ist erst der Anteil $\\frac{s}{U}$. Der Winkel ist derselbe Anteil von 360°.',
      inverse: 'Du hast den Bruch umgedreht: $\\frac{s}{U}$ ist kleiner als 1, der Winkel nur ein kleiner Teil von 360°.',
      rad: 'Das ist im Bogenmaß. Gefragt ist der Winkel in Grad: Anteil mal 360°.' },
    eS: { noFull: 'Der Winkel gehört als Anteil des Vollkreises in die Rechnung: $s = \\frac{α}{360°}·U$.',
      inverse: 'Du hast den Bruch umgedreht. Die Strecke ist nur ein kleiner Teil des Umfangs.' }
  };
  function randTask(rng) {
    const type = K.pick(rng, ['eU', 'eAlpha', 'eS']);
    const R = K.eratoTask(rng, type);
    const A = fmt(R.alpha, 1), Sk = fmt(R.s, 0);
    const T = type === 'eU'
      ? { q: `Zwei Orte liegen auf demselben Längengrad, ${Sk} km voneinander entfernt. Zur selben Mittagszeit unterscheiden sich die Schattenwinkel senkrechter Stäbe um $${A}°$. Welchen Erdumfang ergibt das?`,
        solution: `$U = \\frac{360°}{${A}°}·${Sk}\\,\\text{km} ≈ ${fmtSig(R.answer, 3)}\\,\\text{km}$` }
      : type === 'eAlpha'
        ? { q: `Der Erdumfang ist $U = 40\\,000$ km. Zwei Orte liegen auf demselben Längengrad, ${Sk} km voneinander entfernt. Um wie viel Grad unterscheiden sich die Schattenwinkel senkrechter Stäbe zur selben Mittagszeit?`,
          solution: `$α = \\frac{${Sk}\\,\\text{km}}{40\\,000\\,\\text{km}}·360° ≈ ${fmtSig(R.answer, 3)}°$` }
        : { q: `Der Erdumfang ist $U = 40\\,000$ km. Zur selben Mittagszeit unterscheiden sich die Schattenwinkel an zwei Orten auf demselben Längengrad um $${A}°$. Wie weit sind die Orte voneinander entfernt?`,
          solution: `$s = \\frac{${A}°}{360°}·40\\,000\\,\\text{km} ≈ ${fmtSig(R.answer, 3)}\\,\\text{km}$` };
    return Object.assign(T, {
      kind: 'num', random: true, type, unit: R.unit, answer: R.answer,
      checks: R.wrong.map(w => ({ test: v => Math.abs(v - w.v) <= Math.abs(w.v) * .02, msg: WHY_WRONG[type][w.why] || 'Der Winkel ist derselbe Bruchteil des Vollkreises wie die Strecke vom Umfang.' })),
      hint: 'Der Winkel ist derselbe Bruchteil des Vollkreises wie die Strecke vom Umfang: $\\frac{α}{360°} = \\frac{s}{U}$.'
    });
  }
  /** Rechenauftrag (fest oder zufällig) als Optionen für numq: gemeinsam für den Modus und die Wiederholung (Welt 10) */
  const numOpts = T => ({ q: T.q, label: T.random ? 'Neue Zahlen' : 'Rechnen', unit: T.unit, answer: T.answer, rel: .02, checks: T.checks, hint: T.hint, solution: T.solution, task: T.task });

  /* Zeichnung: Erdausschnitt (maßstäblich) + Zoom auf Alexandria */
  function scene(alpha) {
    const C = [112, 218], R = 150, stick = 26;
    const P = a => [C[0] + R * Math.cos(a * DEG), C[1] - R * Math.sin(a * DEG)];
    const S = P(90), A = P(90 + alpha);
    const out = (p, a, L) => [p[0] + L * Math.cos(a * DEG), p[1] - L * Math.sin(a * DEG)];
    const sTop = out(S, 90, stick), aTop = out(A, 90 + alpha, stick);
    const sl = stick * Math.tan(alpha * DEG); // Schatten in Alexandria, Richtung Norden (links)
    const shEnd = [A[0] - sl * Math.cos(alpha * DEG), A[1] + sl * Math.sin(alpha * DEG)];
    // Sonnenstrahlen: senkrecht, enden an der Oberfläche
    const rays = [];
    for (let x = 14; x <= 214; x += 25) {
      const dx = x - C[0];
      if (Math.abs(dx) >= R) continue;
      rays.push(`<line x1="${x}" y1="4" x2="${x}" y2="${f(C[1] - Math.sqrt(R * R - dx * dx))}" class="st-beam thin" opacity=".55"/>`);
    }
    // Zoom: Stab der Höhe 70 px, Strahl unter α zur Senkrechten von rechts oben (Süden)
    const zx = 268, zg = 150, zh = 70, zs = zh * Math.tan(alpha * DEG);
    const zTop = [zx, zg - zh], zFrom = [zx + 44 * Math.sin(alpha * DEG), zg - zh - 44 * Math.cos(alpha * DEG)];
    const arcA = Math.min(alpha, 60);
    // Beschriftung „Alexandria“ im Erdinneren: unter dem Bogen (links liegt er am tiefsten) und links der Linie zum Mittelpunkt
    const yArc = x => C[1] - Math.sqrt(Math.max(0, R * R - (x - C[0]) ** 2));
    const xL = Math.max(2, A[0] - 62), xR = xL + 55;
    let yAl = Math.max(A[1] + 18, yArc(xL) + 12);
    if (A[0] < xR + 3) yAl = Math.max(yAl, A[1] + (xR + 3 - A[0]) * (C[1] - A[1]) / (C[0] - A[0]) + 9);
    return wrap(`
      ${rays.join('')}
      <line x1="${f(aTop[0])}" y1="4" x2="${f(aTop[0])}" y2="${f(aTop[1])}" class="st-beam"/>
      <line x1="${f(S[0])}" y1="4" x2="${f(sTop[0])}" y2="${f(sTop[1])}" class="st-beam"/>
      <path d="M${f(P(150)[0])} ${f(P(150)[1])} A${R} ${R} 0 0 1 ${f(P(30)[0])} ${f(P(30)[1])}" class="st-text" fill="none" stroke-width="2.4"/>
      <path d="M${f(A[0])} ${f(A[1])} A${R} ${R} 0 0 1 ${f(S[0])} ${f(S[1])}" class="st-red" fill="none" stroke-width="4"/>
      <line x1="${f(S[0])}" y1="${f(S[1])}" x2="${C[0]}" y2="${C[1]}" class="st-ink dash thin"/>
      <line x1="${f(A[0])}" y1="${f(A[1])}" x2="${C[0]}" y2="${C[1]}" class="st-ink dash thin"/>
      <path d="${W9Draw.arcPath(C[0], C[1], 34, 90, 90 + alpha)}" class="st-red" fill="none"/>
      ${txt(C[0] - 30, C[1] - 38, 'α', 'svm red')}
      <circle cx="${C[0]}" cy="${C[1]}" r="3" class="fl-ink"/>
      ${txt(C[0] + 8, C[1] - 2, 'Erdmittelpunkt', 'svt tiny')}
      <line x1="${f(S[0])}" y1="${f(S[1])}" x2="${f(sTop[0])}" y2="${f(sTop[1])}" class="st-text" stroke-width="3"/>
      <line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(aTop[0])}" y2="${f(aTop[1])}" class="st-text" stroke-width="3"/>
      <line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(shEnd[0])}" y2="${f(shEnd[1])}" class="w9-st-shadow"/>
      <path d="${W9Draw.arcPath(aTop[0], aTop[1], 13, 270 - 0.001, 270 + 0.001 + Math.max(0, alpha))}" class="st-red" fill="none"/>
      ${txt(f(S[0] + 6), f(S[1] + 16), 'Syene', 'svt tiny')}
      ${txt(f(xL), f(yAl), 'Alexandria', 'svt tiny')}
      ${txt(f(alpha < 3 ? S[0] + 9 : (A[0] + S[0]) / 2 - 4), f(Math.min(A[1], S[1]) - 8), 's', 'svm red')}
      <rect x="216" y="8" width="118" height="168" rx="4" class="fl-sheet st-text" stroke-width="1.2" opacity=".96"/>
      ${txt(224, 26, 'Zoom: Alexandria', 'svt tiny ink')}
      <line x1="${f(zFrom[0])}" y1="${f(zFrom[1])}" x2="${f(zx - zs)}" y2="${zg}" class="st-beam"/>
      ${arrow(f(zFrom[0]), f(zFrom[1]), f(zFrom[0] + (zTop[0] - zFrom[0]) * .45), f(zFrom[1] + (zTop[1] - zFrom[1]) * .45), 'st-beam thin', 6)}
      <line x1="222" y1="${zg}" x2="328" y2="${zg}" class="st-text" stroke-width="2"/>
      <line x1="${zx}" y1="${zg}" x2="${zx}" y2="${zg - zh}" class="st-text" stroke-width="3.4"/>
      <line x1="${zx}" y1="${zg}" x2="${f(zx - Math.min(zs, 46))}" y2="${zg}" class="w9-st-shadow"/>
      <path d="${W9Draw.arcPath(zx, zg - zh, 16, 90 - arcA, 90)}" class="st-red" fill="none"/>
      ${txt(zx + 6, zg - zh - 18, 'α', 'svm red')}
      ${txt(224, zg + 16, 'Schatten', 'svt tiny')}
      ${txt(zx + 6, zg - zh / 2, 'Stab', 'svt tiny')}
      ${txt(4, 14, 'Sonnenstrahlen', 'svt tiny')}
      ${txt(224, 196, 'Maßstab: echt', 'svt tiny')}
    `, '0 0 340 222', `Erdausschnitt mit Syene und Alexandria: Schattenwinkel ${fmt(alpha, 1)} Grad`);
  }

  (globalThis.W9Q = globalThis.W9Q || {}).eratos = { TASKS, GAPS, DERIV, randTask, numOpts };

  registerMode('w9', 'eratos', (root, ctx) => {
    root.classList.add('w9-root');
    const P0 = Store.data.parts['w9/eratos'] || {};
    const has = Number.isInteger(P0.n);
    const num = (v, lo, hi, d) => (has && Number.isFinite(v) && v >= lo && v <= hi ? v : d);
    const S = {
      seed: has && Number.isInteger(P0.seed) ? P0.seed : 1 + Math.floor(Math.random() * 1e9),
      alpha: num(P0.alpha, 0.5, 30, 15), s: num(P0.s, 1000, 10000, 5000), L: num(P0.L, 150, 200, 160)
    };
    const ALL = TASKS.concat(randTask(K.mulberry32(S.seed)));
    let F = null, geo = null;
    // Die Erklärung beantwortet die Fragen: erst zeigen, wenn alle Aufträge gelöst sind
    function showGeo() { if (geo && F) geo.hidden = F.n < ALL.length; }
    // Was erst nach dem eigenen Versuch in der Tabelle steht: Anteil (nach Auftrag 1), U (nach 3), U in km und heutiger Wert (nach 4)
    const solvedN = () => (F ? F.n : 0);

    const stage = h('div', { class: 'w9-stage w9-erato-svg' });
    const vals = h('div', { class: 'w9-vals' });
    let saveT = 0;
    const later = () => { clearTimeout(saveT); saveT = setTimeout(() => F && F.persist(), 400); };
    const aSl = W9Draw.fineSlider({ id: 'w9e-a', label: 'Schattenwinkel $α$ in Alexandria', min: 0.5, max: 30, step: 0.1, value: S.alpha, show: v => `${fmt(v, 1)}°`, oninput: v => { S.alpha = v; upd(); later(); lock(v); } });
    const sSl = slider({ id: 'w9e-s', label: 'Entfernung $s$ Syene–Alexandria', min: 1000, max: 10000, step: 100, value: S.s, show: v => `${fmt(v, 0)} Stadien`, oninput: v => { S.s = v; upd(); later(); } });
    const lSl = slider({ id: 'w9e-l', label: 'Länge eines Stadions', min: 150, max: 200, step: 0.5, value: S.L, show: v => `${fmt(v, 1)} m`, oninput: v => { S.L = v; upd(); later(); } });
    // Einrasten auf 7,2° (Eratosthenes' Wert): einmaliger Klang, solange man im Fenster bleibt (Deko, ändert nichts am Wert)
    let atEra = false;
    function lock(v) {
      const on = Math.abs(v - 7.2) < .05;
      if (on && !atEra) { Sound.play('snap'); Particles.at(stage, 'spark', 6); }
      atEra = on;
    }
    function upd(fresh = false) {
      stage.innerHTML = scene(S.alpha);
      const n = solvedN();
      const frac = 360 / S.alpha, U = K.circumference(S.alpha, S.s), Ukm = U * S.L / 1000;
      const rows = [
        ['Schattenwinkel $α$', `${fmt(S.alpha, 1)}°`],
        ['Anteil am Vollkreis $\\frac{α}{360°}$', n >= 1 ? `1 : ${fmt(frac, 1)}` : 'erst selbst rechnen'],
        ['Entfernung $s$', `${fmt(S.s, 0)} Stadien = ${fmt(S.s * S.L / 1000, 0)} km`],
        ['Schatten eines 1-m-Stabs', `${fmt(100 * Math.tan(S.alpha * DEG), 1)} cm`],
        ['Erdumfang $U = \\frac{360°}{α}·s$', n >= 3 ? `${fmt(U, 0)} Stadien` : 'erst selbst rechnen'],
        ['$U$ in km', n >= 4 ? `${fmt(Ukm, 0)} km` : '–'],
        ['heutiger Wert', n >= 4 ? 'rund 40 000 km' : '–']
      ];
      vals.innerHTML = `<div class="tbl-wrap"><table class="vals"><tbody>${rows.map(([k, v]) => `<tr><td>${rich(k)}</td><td class="v">${v}</td></tr>`).join('')}</tbody></table></div>`;
      if (fresh && typeof Fx !== 'undefined') {
        const cell = r => vals.querySelectorAll('td.v')[r];
        if (n === 3 && cell(4)) Fx.countUp(cell(4), 0, U, { ms: 400, fmt: x => `${fmt(x, 0)} Stadien` });
        if (n === 4 && cell(5)) Fx.countUp(cell(5), 0, Ukm, { ms: 400, fmt: x => `${fmt(x, 0)} km` });
      }
      ctx.setHelp({ values: { 'Schattenwinkel α': `${fmt(S.alpha, 1)}°`, 'Entfernung s': `${fmt(S.s, 0)} Stadien`, 'Länge eines Stadions': `${fmt(S.L, 1)} m` } });
    }

    function make(j, done, next) {
      const T = ALL[j];
      const onDone = () => { next(); upd(true); showGeo(); };
      if (T.kind === 'set') {
        return W9Draw.checkCard({
          q: T.q, task: T.task, why: T.why, hint: T.hint, done, doneTry: 'α = 7,2°', doneValues: {},
          check: () => {
            const said = `α = ${fmt(S.alpha, 1)}°`;
            if (Math.abs(S.alpha - 7.2) <= 0.2) return { ok: true, said, values: {} };
            return { ok: false, said, msg: `Bei $α = ${fmt(S.alpha, 1)}°$ ist der Anteil am Vollkreis $1 : ${fmt(360 / S.alpha, 1)}$, nicht $1 : 50$.` };
          },
          onSolved: () => { S.alpha = 7.2; aSl.set(7.2); onDone(); }
        });
      }
      if (T.kind === 'mc') return W9Draw.own(W9Draw.mc({ q: T.q, label: 'Auftrag', opts: T.opts, hint: T.hint, task: T.task, done, onDone }));
      if (T.kind === 'num') return W9Draw.own(numq(Object.assign(numOpts(T), { done, doneValue: T.unit === '°' ? fmt(T.answer, 2) : fmt(T.answer, 0), onDone })));
      if (T.kind === 'order') {
        return W9Draw.own(orderq({ q: T.q, label: T.label, steps: T.steps, free: T.free, task: T.task, done, onSolved: onDone, okText: T.okText }));
      }
      return W9Draw.own(gapq({ q: T.q, label: T.label, text: T.text, gaps: T.gaps, task: T.task, done, onSolved: onDone }));
    }

    F = W9Draw.flow({
      ctx, mode: 'eratos', total: ALL.length, label: 'Auftrag', make, stars: [1, 4],
      extra: () => ({ seed: S.seed, alpha: S.alpha, s: S.s, L: S.L }),
      msg: m => `Erdumfang vermessen! ${W9Draw.missText(m)} $U = \\frac{360°}{α}·s$ steht jetzt im Formelheft.`
    });

    geo = why('**Warum Wechselwinkel?** Der Sonnenstrahl in Syene zeigt genau zum Erdmittelpunkt (die Sonne steht dort im Zenit). Der Strahl in Alexandria ist dazu parallel. Die Gerade durch den Stab in Alexandria geht ebenfalls durch den Erdmittelpunkt und schneidet beide Parallelen: Der Winkel beim Stab (zwischen Stab und Strahl) und der Winkel am Mittelpunkt sind **Wechselwinkel** und damit gleich groß.<br>**Annahmen:** Sonne sehr weit weg (parallele Strahlen), beide Orte ungefähr auf demselben Längengrad, die Entfernung $s$ ist richtig geschätzt.<br>**Unsicher** ist vor allem die Länge eines Stadions: Je nach Annahme (etwa 157,5 m bis 185 m) kommt man auf etwa 39 000 bis 46 000 km.', 'Warum? (Geometrie und Annahmen)');

    const controls = h('div', { class: 'w9-controls sheet' }, aSl, sSl, lSl, vals);
    root.append(
      W9Draw.say(W9Draw.ERA, 'Mein Experiment: In **Syene** wirft ein Stab am Mittag der Sommersonnenwende keinen Schatten, in **Alexandria** zur selben Zeit schon. Stell den Schattenwinkel ein und schau, was am Erdmittelpunkt passiert. Das Bild ist **maßstäblich**: So klein ist der Winkel wirklich.'),
      labSplit([stage, controls], [F.tally, F.el], [F.tally, F.el, stage, controls]),
      geo);
    ctx.setHelp({ task: 'Eratosthenes bestimmt den Erdumfang: In Syene steht die Sonne am Mittag der Sommersonnenwende im Zenit. In Alexandria wirft ein senkrechter Stab zur selben Zeit einen Schatten, der Winkel zwischen Stab und Sonnenstrahl ist α. Mit der Entfernung s der beiden Orte gilt U = (360°/α)·s.' });
    upd();
    showGeo();
    return () => { clearTimeout(saveT); if (F) F.persist(); };
  });

  /* Wiederholung (Welt 10): Aufträge mit m (dieselben Objekte), dazu die Zufallsaufgabe als Generator (randTask + numOpts wie im Modus).
     Nicht im Pool: Winkel einstellen (Regler), die Wechselwinkel in der Zeichnung, der Stadion-Bereich (verweist auf den Regler).
     Die Herleitung ist eine Ordnungsaufgabe ohne derivation (Teil C der Generalprobe kommt nur aus Welt 1 und 2). */
  const POOL = TASKS.filter(T => T.m);
  if (typeof registerReview === 'function') registerReview('w9', {
    mcq: POOL.filter(T => T.kind === 'mc'),
    num: POOL.filter(T => T.kind === 'num').concat({ m: 'eratos', key: 'zufall', gen: () => numOpts(randTask(Math.random)) }),
    order: POOL.filter(T => T.kind === 'order'),
    gap: POOL.filter(T => T.kind === 'gap')
  });
})();
