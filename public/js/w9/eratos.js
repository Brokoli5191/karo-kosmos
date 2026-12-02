'use strict';
/* =====================================================================
   Welt 9 · Modus 3: Eratosthenes-Experiment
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
      { opts: ['im Zenit (senkrecht)', 'tief im Süden', 'genau im Westen'], ok: 0, why: 'In Syene wirft ein senkrechter Stab mittags keinen Schatten: Die Sonne steht senkrecht über dem Kopf, im Zenit.' },
      { opts: ['parallel', 'fächerförmig', 'senkrecht'], ok: 0, why: 'Die Sonne ist 150 Millionen km weit weg. Ihre Strahlen kommen an beiden Orten parallel an (senkrecht nur in Syene).' },
      { opts: ['Mittelpunktswinkel', 'Breitengrad von Syene', 'Höhenwinkel der Sonne in Syene'], ok: 0, why: 'Wechselwinkel an parallelen Strahlen: Der Schattenwinkel ist gleich dem Winkel am Erdmittelpunkt zwischen den beiden Orten.' },
      { opts: ['$360°$', '$180°$', '$90°$'], ok: 0, why: 'Der ganze Umfang gehört zum Vollkreis, also zu 360°.' },
      { opts: ['$\\frac{360°}{α}·s$', '$α·s$', '$\\frac{α}{360°}·s$'], ok: 0, why: 'Aus $s : U = α : 360°$ folgt $U = \\frac{360°}{α}·s$.' },
      { opts: ['250 000', '36 000', '100'], ok: 0, why: '$\\frac{360°}{7{,}2°} = 50$, also $U = 50·5000 = 250\\,000$ Stadien.' }
    ]
  };

  /* Lab-Zeichnung: Erdausschnitt (maßstäblich) + Zoom auf Alexandria */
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
    const zTop = [zx, zg - zh], zFrom = [zx + 60 * Math.sin(alpha * DEG), zg - zh - 60 * Math.cos(alpha * DEG)];
    const arcA = Math.min(alpha, 60);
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
      ${txt(f(Math.max(2, A[0] - 62)), f(A[1] + 18), 'Alexandria', 'svt tiny')}
      ${txt(f((A[0] + S[0]) / 2 - 4), f(Math.min(A[1], S[1]) - 8), 's', 'svm red')}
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
      ${txt(4, 14, 'Sonnenstrahlen (parallel)', 'svt tiny')}
      ${txt(224, 196, 'Maßstab: echt', 'svt tiny')}
    `, '0 0 340 222', `Eratosthenes-Labor: Schattenwinkel ${fmt(alpha, 1)} Grad`);
  }

  registerMode('w9', 'eratos', (root, ctx) => {
    root.classList.add('w9-root');
    const P0 = Store.data.parts['w9/eratos'] || {};
    const S = { seed: P0.seed || (1 + Math.floor(Math.random() * 1e9)), n: P0.n || 0, view: P0.view, mistakes: P0.mistakes || 0, alpha: P0.alpha || 15, s: P0.s || 5000, L: P0.L || 160 };
    const save = () => { Store.data.parts['w9/eratos'] = { seed: S.seed, n: S.n, view: S.view, mistakes: S.mistakes, alpha: S.alpha, s: S.s, L: S.L }; Store.save(); };
    const uOpen = () => S.n >= 4; // U erscheint erst, wenn du ihn selbst gerechnet hast

    const stage = h('div', { class: 'w9-stage w9-erato-svg' });
    const vals = h('div', { class: 'w9-vals' });
    const aSl = slider({ id: 'w9e-a', label: 'Schattenwinkel $α$ in Alexandria', min: 0.5, max: 30, step: 0.1, value: S.alpha, show: v => `${fmt(v, 1)}°`, oninput: v => { S.alpha = v; upd(); } });
    const sSl = slider({ id: 'w9e-s', label: 'Entfernung $s$ Syene–Alexandria', min: 1000, max: 10000, step: 100, value: S.s, show: v => `${fmt(v, 0)} Stadien`, oninput: v => { S.s = v; upd(); } });
    const lSl = slider({ id: 'w9e-l', label: 'Länge eines Stadions', min: 150, max: 200, step: 0.5, value: S.L, show: v => `${fmt(v, 1)} m`, oninput: v => { S.L = v; upd(); } });
    let saveT = 0;
    function upd() {
      stage.innerHTML = scene(S.alpha);
      const frac = 360 / S.alpha, U = K.circumference(S.alpha, S.s), Ukm = U * S.L / 1000;
      const rows = [
        ['Schattenwinkel $α$', `${fmt(S.alpha, 1)}°`],
        ['Anteil am Vollkreis $\\frac{α}{360°}$', `1 : ${fmt(frac, 1)}`],
        ['Entfernung $s$', `${fmt(S.s, 0)} Stadien = ${fmt(S.s * S.L / 1000, 0)} km`],
        ['Schatten eines 1-m-Stabs', `${fmt(100 * Math.tan(S.alpha * Math.PI / 180), 1)} cm`],
        ['Erdumfang $U = \\frac{360°}{α}·s$', uOpen() ? `${fmt(U, 0)} Stadien` : 'erst selbst rechnen'],
        ['$U$ in km', uOpen() ? `${fmt(Ukm, 0)} km` : '–'],
        ['heutiger Wert', 'rund 40 000 km']
      ];
      vals.innerHTML = `<div class="tbl-wrap"><table class="vals"><tbody>${rows.map(([k, v]) => `<tr><td>${rich(k)}</td><td class="v">${v}</td></tr>`).join('')}</tbody></table></div>`;
      ctx.setHelp({ values: { α: `${fmt(S.alpha, 1)}°`, s: `${fmt(S.s, 0)} Stadien`, Stadion: `${fmt(S.L, 1)} m` } });
      clearTimeout(saveT); saveT = setTimeout(save, 400);
    }

    /* ---------- Aufträge ---------- */
    const rng = K.mulberry32(S.seed);
    const rType = K.pick(rng, ['eU', 'eAlpha', 'eS']);
    const R = K.eratoTask(rng, rType);
    const randQ = rType === 'eU'
      ? { q: `Zwei Orte liegen auf demselben Längengrad, ${fmt(R.s, 0)} km voneinander entfernt. Zur selben Mittagszeit unterscheiden sich die Schattenwinkel senkrechter Stäbe um $${fmt(R.alpha, 1)}°$. Welchen Erdumfang ergibt das?`,
        unit: 'km', solution: `$U = \\frac{360°}{${fmt(R.alpha, 1)}°}·${fmt(R.s, 0)}\\,\\text{km} ≈ ${fmt(R.answer, 0)}\\,\\text{km}$` }
      : rType === 'eAlpha'
        ? { q: `Der Erdumfang ist $U = 40\\,000$ km. Zwei Orte liegen auf demselben Längengrad, ${fmt(R.s, 0)} km voneinander entfernt. Um wie viel Grad unterscheiden sich die Schattenwinkel senkrechter Stäbe zur selben Mittagszeit?`,
          unit: '°', solution: `$α = \\frac{s}{U}·360° = \\frac{${fmt(R.s, 0)}}{40\\,000}·360° ≈ ${fmt(R.answer, 2)}°$` }
        : { q: `Der Erdumfang ist $U = 40\\,000$ km. Zur selben Mittagszeit unterscheiden sich die Schattenwinkel an zwei Orten auf demselben Längengrad um $${fmt(R.alpha, 1)}°$. Wie weit sind die Orte voneinander entfernt?`,
          unit: 'km', solution: `$s = \\frac{α}{360°}·U = \\frac{${fmt(R.alpha, 1)}°}{360°}·40\\,000\\,\\text{km} ≈ ${fmt(R.answer, 0)}\\,\\text{km}$` };
    const WHY_WRONG = { noFull: 'Der Winkel muss als Anteil des Vollkreises in die Rechnung: $U = \\frac{360°}{α}·s$.', inverse: 'Du hast den Bruch umgedreht. Prüf mit Eratosthenes: $\\frac{360°}{7{,}2°} = 50$, der Umfang ist größer als $s$.', noAlpha: 'Der Winkel $α$ fehlt in deiner Rechnung.', rad: 'Das ist im Bogenmaß. Gefragt ist der Winkel in Grad.' };
    const randChecks = R.wrong.map(w => ({ test: v => Math.abs(v - w.v) <= Math.abs(w.v) * .02, msg: WHY_WRONG[w.why] || 'So rechnet man nicht: $U = \\frac{360°}{α}·s$.' }));

    const TASKS = [
      { kind: 'set', q: 'Stell den Schattenwinkel $α$ so ein, wie ihn Eratosthenes in Alexandria gemessen hat: **ein Fünfzigstel des Vollkreises**. Dann „Einstellung prüfen“.',
        task: 'Im Eratosthenes-Labor soll der Schattenwinkel α in Alexandria auf ein Fünfzigstel des Vollkreises (360°) eingestellt werden.',
        test: () => Math.abs(S.alpha - 7.2) < 0.051, answer: '7,2°', why: 'Ein Fünfzigstel von 360° ist $360° : 50 = 7{,}2°$. So klein ist der Winkel – im Bild siehst du, wie kurz der Bogen $s$ im Vergleich zum ganzen Kreis ist.',
        hint: 'Rechne $360° : 50$.' },
      { kind: 'mc', q: 'Im Labor siehst du zwei rote Winkel $α$: oben in Alexandria (zwischen Stab und Sonnenstrahl) und unten am Erdmittelpunkt (zwischen den Richtungen nach Syene und nach Alexandria). Warum sind die beiden Winkel gleich groß?',
        opts: [
          { t: 'Die Strahlen sind parallel, die Winkel sind Wechselwinkel (Z-Winkel).', ok: true, why: 'Genau. Der Strahl in Syene geht genau durch den Erdmittelpunkt. Der Strahl in Alexandria ist parallel dazu. Der Stab in Alexandria (verlängert bis zum Mittelpunkt) schneidet beide: Wechselwinkel an Parallelen sind gleich groß.' },
          { t: 'Syene liegt genau am Äquator, dort sind alle Winkel gleich.', why: 'Syene liegt bei etwa 24° nördlicher Breite, nahe dem nördlichen Wendekreis. Wichtig ist nur, dass die Sonne dort mittags im Zenit steht.' },
          { t: 'Die Sonne steht zu Mittag genau über Alexandria.', why: 'In Alexandria wirft der Stab ja einen Schatten. Senkrecht über dem Kopf stand die Sonne in Syene.' }
        ], hint: 'Zeichne die beiden Sonnenstrahlen als parallele Geraden und den Stab von Alexandria als Gerade, die beide schneidet.' },
      { kind: 'num', q: 'Eratosthenes maß $α = 7{,}2°$ und schätzte die Entfernung Syene–Alexandria auf $s = 5000$ Stadien. Wie groß ist der Erdumfang $U$ in Stadien?',
        unit: 'Stadien', answer: 250000,
        checks: [
          { test: v => Math.abs(v - 36000) < 400, msg: 'Das ist $7{,}2·5000$. Der Winkel ist ein Bruchteil des Vollkreises: $U = \\frac{360°}{α}·s$.' },
          { test: v => Math.abs(v - 100) < 2, msg: 'Das ist $\\frac{7{,}2}{360}·5000$, also umgedreht. Der Umfang muss viel größer sein als die 5000 Stadien.' },
          { test: v => Math.abs(v - 1.8e6) < 2e4, msg: 'Das ist $360·5000$. Du musst noch durch $α = 7{,}2$ teilen.' }
        ], hint: '$\\frac{360°}{7{,}2°} = 50$: Der Umfang ist 50-mal so lang wie $s$.', solution: '$U = \\frac{360°}{7{,}2°}·5000\\,\\text{Stadien} = 50·5000\\,\\text{Stadien} = 250\\,000\\,\\text{Stadien}$' },
      { kind: 'num', q: 'Ein Stadion war vermutlich etwa 160 m lang. Wie groß ist Eratosthenes’ Erdumfang von 250 000 Stadien in Kilometern?',
        unit: 'km', answer: 40000,
        checks: [
          { test: v => Math.abs(v - 1562.5) < 20, msg: 'Du hast durch 160 geteilt. Ein Stadion ist 160 m lang, also mal 160 m.' },
          { test: v => Math.abs(v - 4e7) < 4e5, msg: 'Das sind Meter. Gefragt ist km: durch 1000.' },
          { test: v => Math.abs(v - 4e4 * 1000 / 160) < 300, msg: 'So rechnet man nicht. Zuerst in Meter: $250\\,000·160\\,\\text{m}$, dann in km.' }
        ], hint: '$250\\,000·160\\,\\text{m}$, dann in km umrechnen.', solution: '$250\\,000·160\\,\\text{m} = 40\\,000\\,000\\,\\text{m} = 40\\,000\\,\\text{km}$' },
      { kind: 'mc', q: 'Wie lang ein Stadion genau war, ist unsicher: vermutlich zwischen 157,5 m und 185 m. Welcher Bereich ergibt sich damit für Eratosthenes’ Erdumfang von 250 000 Stadien? (Probier es mit dem Regler „Länge eines Stadions“ aus.)',
        opts: [
          { t: 'Etwa 39 000 km bis 46 000 km', ok: true, why: 'Genau: $250\\,000·157{,}5\\,\\text{m} ≈ 39\\,400\\,\\text{km}$ und $250\\,000·185\\,\\text{m} ≈ 46\\,300\\,\\text{km}$. Der heutige Wert (rund 40 000 km) liegt in diesem Bereich – die Methode war richtig, nur die Einheit ist unsicher.' },
          { t: 'Genau 40 000 km, egal wie lang ein Stadion war', why: 'Das Ergebnis in km hängt direkt von der Stadionlänge ab: längeres Stadion, größerer Umfang.' },
          { t: 'Etwa 3 900 km bis 4 600 km', why: 'Hier ist eine Zehnerpotenz verloren gegangen: $250\\,000·157{,}5\\,\\text{m} ≈ 39\\,400\\,\\text{km}$.' }
        ], hint: 'Rechne beide Grenzen aus: $250\\,000·157{,}5\\,\\text{m}$ und $250\\,000·185\\,\\text{m}$.' },
      { kind: 'mc', q: 'Welche Annahme steckt in Eratosthenes’ Rechnung?',
        opts: [
          { t: 'Die Sonne ist so weit weg, dass ihre Strahlen parallel einfallen.', ok: true, why: 'Genau. Nur dann sind Schattenwinkel und Mittelpunktswinkel gleich. Dazu kommt: Die beiden Orte liegen ungefähr nord-südlich, auf demselben Längengrad.' },
          { t: 'Die Sonne ist nah, ihre Strahlen fächern zu den Orten auseinander.', why: 'Dann wären Schattenwinkel und Mittelpunktswinkel verschieden, und die Rechnung ginge nicht. Die Sonne ist rund 150 Millionen km weit weg.' },
          { t: 'Alexandria liegt genau östlich von Syene.', why: 'Für die Rechnung müssen die Orte nord-südlich liegen. Alexandria liegt ungefähr nördlich von Syene (nur etwa 3 Längengrade weiter westlich).' }
        ], hint: 'Wann sind Wechselwinkel gleich groß?' },
      { kind: 'order' },
      { kind: 'gap' },
      { kind: 'num', q: randQ.q, unit: randQ.unit, answer: R.answer, checks: randChecks, hint: 'Der Winkel ist derselbe Bruchteil des Vollkreises wie die Strecke vom Umfang: $\\frac{α}{360°} = \\frac{s}{U}$.', solution: randQ.solution, random: true }
    ];

    function setCard(T, k, done) {
      const btn = h('button', { class: 'btn primary', type: 'button' }, 'Einstellung prüfen');
      const fb = h('div', { class: 'stack-s' });
      const card = qcard({ q: T.q, label: 'Einstellen', ctx: { task: T.task } });
      card.add(h('div', { class: 'row' }, btn), fb);
      let mis = 0;
      btn.addEventListener('click', () => {
        fb.innerHTML = '';
        const now = `α = ${fmt(S.alpha, 1)}°`;
        if (T.test()) {
          btn.disabled = true;
          card._ask.tries.push({ t: now, ok: true });
          askCtx(card, { solved: true, feedback: plain(T.why) });
          fb.append(feedback(true, { title: mis ? 'Jetzt stimmt’s!' : 'Richtig eingestellt!', reason: T.why, reasonOpen: true }));
          stamp(card, true); Sound.play('ok');
          done(mis);
        } else {
          mis++;
          card._ask.tries.push({ t: now, ok: false });
          const msg = `Bei ${now} ist der Anteil am Vollkreis 1 : ${fmt(360 / S.alpha, 1)}, nicht 1 : 50.`;
          askCtx(card, { feedback: msg + ' Tipp: ' + plain(T.hint) });
          fb.append(feedback(false, { title: 'Noch nicht.', reason: msg, hint: T.hint }));
          stamp(card, false); Sound.play('no');
        }
      });
      return card;
    }
    function build(k, done) {
      const T = TASKS[k];
      if (T.kind === 'set') return setCard(T, k, done);
      if (T.kind === 'mc') return W9Draw.mc({ q: T.q, label: 'Auftrag', opts: T.opts, hint: T.hint, onDone: (first, m) => done(m) });
      if (T.kind === 'num') return numq({ q: T.q, label: T.random ? 'Neue Zahlen' : 'Rechnen', unit: T.unit, answer: T.answer, rel: .02, checks: T.checks, hint: T.hint, solution: T.solution,
        onDone: (first, m) => { done(m); if (k === 3) upd(); } });
      if (T.kind === 'order') return W9Draw.orderPuzzle({ q: 'Bring die Herleitung des Erdumfangs nach Eratosthenes in die richtige Reihenfolge. Die ersten drei Schritte sind unabhängige Zutaten, ihre Reihenfolge ist egal.', steps: DERIV, free: [[0, 1, 2]], onDone: m => done(m) });
      return W9Draw.gapText({ q: 'Lückentext: Fasse die Methode des Eratosthenes zusammen. In jeder Lücke passt genau eine Möglichkeit.', text: GAPS.text, gaps: GAPS.gaps, onDone: m => done(m) });
    }
    function solved(k) {
      const T = TASKS[k];
      if (T.kind === 'set') return W9Draw.solvedCard({ q: T.q, label: 'Einstellen', answer: T.answer, why: T.why, task: T.task });
      if (T.kind === 'mc') return W9Draw.solvedMc(T, 'Auftrag');
      if (T.kind === 'num') return W9Draw.solvedCard({ q: T.q, label: 'Rechnen', answer: `${fmt(T.answer, T.unit === '°' ? 2 : 0)} ${T.unit}`, why: T.solution, task: T.q + ` (Antwort in ${T.unit})` });
      if (T.kind === 'order') return W9Draw.orderPuzzle({ q: 'Herleitung des Erdumfangs nach Eratosthenes (geordnet).', steps: DERIV, free: [[0, 1, 2]], solvedNow: true });
      return W9Draw.gapText({ q: 'Lückentext zur Methode des Eratosthenes.', text: GAPS.text, gaps: GAPS.gaps, solvedNow: true });
    }

    const lab = h('div', { class: 'w9-lab' }, stage, h('div', { class: 'w9-controls sheet' }, aSl, sSl, lSl, vals));
    root.append(
      W9Draw.say(W9Draw.ERA, 'Mein Experiment: In **Syene** wirft ein Stab am Mittag der Sommersonnenwende keinen Schatten, in **Alexandria** zur selben Zeit schon. Stell den Schattenwinkel ein und schau, was am Erdmittelpunkt passiert. Das Bild ist **maßstäblich**: So klein ist der Winkel wirklich.'),
      lab);
    const st = W9Draw.seq({
      label: 'Auftrag', total: TASKS.length, state: S, save, build, solved,
      onFinish: () => {
        upd();
        ctx.finish(starsFrom(S.mistakes, 1, 4), `Erdumfang vermessen! ${S.mistakes ? S.mistakes + ' Fehlversuch(e).' : 'Alles auf Anhieb richtig.'} $U = \\frac{360°}{α}·s$ steht jetzt im Formelheft.`);
        Progress.clearPart('w9', 'eratos');
      }
    });
    root.append(st.el,
      why('**Warum Wechselwinkel?** Der Sonnenstrahl in Syene zeigt genau zum Erdmittelpunkt (die Sonne steht dort im Zenit). Der Strahl in Alexandria ist dazu parallel. Die Gerade durch den Stab in Alexandria geht ebenfalls durch den Erdmittelpunkt und schneidet beide Parallelen: Der Winkel oben (zwischen Stab und Strahl) und der Winkel unten (am Mittelpunkt) sind **Wechselwinkel** und damit gleich groß.<br>**Annahmen:** Sonne sehr weit weg (parallele Strahlen), beide Orte ungefähr auf demselben Längengrad, die Entfernung $s$ ist richtig geschätzt.<br>**Unsicher** ist vor allem die Länge eines Stadions: Je nach Annahme (etwa 157,5 m bis 185 m) kommt man auf etwa 39 000 bis 46 000 km.', 'Warum? (Geometrie und Annahmen)'));
    upd();
    return () => { clearTimeout(saveT); save(); };
  });
})();
