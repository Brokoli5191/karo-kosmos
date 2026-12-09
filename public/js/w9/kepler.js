'use strict';
/* =====================================================================
   Welt 9 · Kepler-Labor
   Station 1: Ellipse mit Faden und zwei Nadeln (Kepler 1, Sonne in EINEM Brennpunkt)
   Station 2: Flächensatz mit exakten Orten aus M = E − e·sin E (Kepler 2)
   Station 3: T²/a³-Tabelle, dazu die Falle mit Mond und Io (Kepler 3)
   Was eine Frage beantwortet (Gesetz, Werte in der Tabelle), steht erst nach dem eigenen Versuch da.
   ===================================================================== */
(() => {
  const K = KKKepler;
  const f = x => x.toFixed(1);
  const NS = 'http://www.w3.org/2000/svg';
  const A1 = 112, CM = 6 / A1;   // Zeichnung: a = 112 Einheiten entspricht 6 cm (Fadenlänge 12 cm)
  const VB_H = 262;              // Bühnenhöhe: auch der Kreis (e = 0) samt Stiftring passt ganz hinein
  const BINS = 36;
  const SUN_NAMES = ['Mitte der Ellipse', 'Brennpunkt F₁', 'Brennpunkt F₂', 'Scheitel'];

  const STATIONS = { faden: 'Faden & Nadeln', flaeche: 'Flächensatz', tabelle: 'T²/a³-Tabelle' };
  const IDS = Object.keys(STATIONS);
  /** Text zur Station; n = Zahl der gelösten Aufträge (das Gesetz steht erst nach der passenden Frage da) */
  function stationText(id, n) {
    if (id === 'faden') return '**Gärtnerkonstruktion:** Ein Faden der Länge $2a$ ist an zwei Nadeln befestigt. Spann ihn mit dem Stift und führ den Stift einmal ganz herum. Die **Exzentrizität** $e$ sagt, wie weit die Nadeln aus der Mitte gerückt sind (Erde: $e = 0{,}017$, fast ein Kreis).'
      + (n >= 2 ? ' Für jeden Punkt gilt $r_1 + r_2 = 2a$: Das ist eine **Ellipse**, die Nadeln sind ihre **Brennpunkte**.' : '')
      + (n >= 3 ? '<br>**1. Kepler’sches Gesetz:** Die Planeten laufen auf Ellipsen, die Sonne steht in **einem** der beiden Brennpunkte.' : '');
    if (id === 'flaeche') return '**2. Kepler’sches Gesetz (Flächensatz):** Der Fahrstrahl Sonne–Planet überstreicht in gleichen Zeiten gleiche Flächen. Die 12 Flächenstücke gehören zu je einem Zwölftel der Umlaufzeit und sind alle gleich groß.'
      + (n >= 5 ? ' Im Perihel und im Aphel steht die Geschwindigkeit senkrecht auf dem Fahrstrahl. Das in der kurzen Zeit $Δt$ überstrichene Dreieck hat die Fläche $\\frac{1}{2}·r·v·Δt$. Gleiche Flächen ⇒ $r_P·v_P = r_A·v_A$.' : '')
      + (n >= 6 ? ' Die Erde ist Anfang Jänner im Perihel: Darum dauert auf der Nordhalbkugel das Winterhalbjahr (Herbst- bis Frühlingsbeginn) nur etwa 179 Tage, das Sommerhalbjahr etwa 186 Tage.' : '');
    return '**3. Kepler’sches Gesetz:** $\\frac{T_1^2}{T_2^2} = \\frac{a_1^3}{a_2^3}$ ($T$ = Umlaufzeit, $a$ = große Halbachse, also der mittlere Abstand). Für die Planeten hat $T^2/a^3$ also immer denselben Wert.'
      + (n >= 7 ? ' Mit $a$ in AE und $T$ in Jahren ist er etwa 1. Dann gilt einfach $T = a^{3/2}$ und $a = T^{2/3}$.' : ' Wie groß ist er? Rechne es mit Jupiter nach.')
      + (n >= 8 ? '<br>**Aber nur um denselben Zentralkörper:** Alle Planeten kreisen um die Sonne, alle Jupitermonde um Jupiter, der Mond um die Erde. Jeder Zentralkörper hat seine eigene Konstante.' : '');
  }

  /* Aufträge. task = eigenständige Aufgabe für „Frag Claude“ (ohne Bedienung des Labors) */
  const TASKS = [
    { st: 'faden', kind: 'draw', q: 'Zieh den Stift (roter Punkt) einmal ganz um die beiden Nadeln herum. Der Faden bleibt dabei gespannt. Am Handy: mit dem Finger ziehen, sonst die Knöpfe ◀ ▶.',
      task: 'Gärtnerkonstruktion: Ein Faden der Länge 2a ist an zwei Nadeln befestigt. Ein Stift spannt den Faden und wird einmal ganz herumgeführt. Welche Kurve entsteht dabei?',
      why: 'Fertig: Das ist eine **Ellipse**. Die beiden Nadeln sind ihre **Brennpunkte**.' },
    { st: 'faden', kind: 'mc', q: 'Du zeichnest eine Ellipse mit einem Faden, der an zwei Nadeln befestigt ist. Was ist für jeden Punkt der Ellipse gleich?',
      task: 'Gärtnerkonstruktion: Ein Faden der Länge 2a ist an zwei Nadeln befestigt. Ein Stift spannt den Faden und zeichnet beim Herumführen eine Ellipse. Was ist für jeden Punkt der Ellipse gleich?',
      opts: [
        { t: 'Die Summe der Abstände zu den beiden Nadeln, die Fadenlänge.', ok: true, why: 'Genau. Der Faden hat immer dieselbe Länge $2a$, also ist $r_1 + r_2 = 2a$ für jeden Punkt gleich. Das ist die Definition der Ellipse.' },
        { t: 'Der Abstand zum Mittelpunkt, also zur Mitte zwischen den Nadeln.', why: 'Das wäre ein Kreis. Bei der Ellipse ändert sich der Abstand zur Mitte, gleich bleibt die Fadenlänge $r_1 + r_2$.' },
        { t: 'Der Unterschied der Abstände zu den beiden Nadeln.', why: 'Der Unterschied $r_1 − r_2$ ändert sich beim Zeichnen ständig (gleich bliebe er bei einer Hyperbel). Gleich bleibt die Summe $r_1 + r_2 = 2a$, die Fadenlänge.' }
      ], hint: 'Denk an den Faden: Welche Länge ändert sich beim Herumführen nie?' },
    { st: 'faden', kind: 'sun', q: 'Die Ellipse ist jetzt eine Planetenbahn. Tipp in der Zeichnung auf den Punkt, an dem die **Sonne** steht.',
      task: 'Ein Planet läuft auf einer Ellipsenbahn um die Sonne. Wo steht die Sonne: in der Mitte der Ellipse, in einem der beiden Brennpunkte F₁ oder F₂ oder im Scheitel (am Ende der großen Achse)?',
      why: 'Genau: Die Sonne steht in **einem** Brennpunkt, der andere bleibt leer (1. Kepler’sches Gesetz). Welchen der beiden Brennpunkte man nimmt, ist egal: Die Ellipse ist symmetrisch.',
      wrong: {
        0: 'Das ist die klassische Falle. Mit der Sonne in der Mitte hätte der Planet pro Umlauf **zweimal** den kleinsten Abstand (an beiden Enden der kleinen Achse). Beobachtet wird genau **ein** Perihel pro Umlauf: Die Erde ist Anfang Jänner der Sonne am nächsten.',
        3: 'Dann läge die Sonne auf der Bahn, und der Planet würde einmal pro Umlauf durch sie hindurchlaufen. Die Sonne steht innerhalb der Bahn.'
      }, hint: 'Wie oft pro Umlauf ist ein Planet der Sonne am nächsten?' },
    { st: 'flaeche', kind: 'speed', q: 'Stell die Exzentrizität $e$ so ein, dass der Planet im Perihel **etwa doppelt so schnell** ist wie im Aphel. Dann „Einstellung prüfen“.',
      task: 'Ein Planet läuft auf einer Ellipse mit der Exzentrizität e um die Sonne. Für das Tempo im Perihel und im Aphel gilt v_P : v_A = (1 + e) : (1 − e). Welche Exzentrizität braucht die Bahn, damit der Planet im Perihel doppelt so schnell ist wie im Aphel?',
      why: 'Genau: $\\frac{1 + e}{1 − e} = 2$ ⇒ $e = \\frac{1}{3} ≈ 0{,}33$. Dann ist der Abstand im Aphel doppelt so groß wie im Perihel: $r_A : r_P = (1 + e) : (1 − e) = 2 : 1$. Wegen $r_P·v_P = r_A·v_A$ ist es beim Tempo umgekehrt.',
      hint: 'Für das Tempo gilt $v_P : v_A = (1 + e) : (1 − e)$.' },
    { st: 'flaeche', kind: 'mc', q: 'Nach dem Flächensatz überstreicht der Fahrstrahl in gleichen Zeiten gleiche Flächen. Warum ist ein Planet deshalb in Sonnennähe schneller als in Sonnenferne?',
      opts: [
        { t: 'Der Fahrstrahl ist kürzer, für gleiche Fläche braucht es mehr Bogen.', ok: true, why: 'Genau. Das Flächenstück ist ungefähr ein Dreieck mit der Fläche $\\frac{1}{2}·r·\\text{Bogen}$. Ist $r$ kleiner, muss der Bogen länger sein, in derselben Zeit. Also ist der Planet schneller.' },
        { t: 'Die Bahn ist dort stärker gekrümmt, und durch Kurven fährt man schneller.', why: 'Die Krümmung allein macht nicht schneller. Entscheidend ist der Flächensatz: kurzer Fahrstrahl, also längerer Bogen in gleicher Zeit.' },
        { t: 'In Sonnennähe vergeht die Zeit schneller, darum wirkt der Planet schneller.', why: 'Die Uhren gehen dort praktisch gleich schnell (nach der Relativitätstheorie sogar eine Spur langsamer, nicht schneller), und das hat mit dem Flächensatz nichts zu tun. Der Planet legt in derselben Zeit wirklich einen längeren Weg zurück.' }
      ], hint: 'Ein Flächenstück ist ungefähr ein Dreieck: Fläche = ½ · Fahrstrahl · Bogen.' },
    { st: 'flaeche', kind: 'num', q: 'Die Erde ist im Perihel (Anfang Jänner) 147,1 Mio. km von der Sonne entfernt, im Aphel (Anfang Juli) 152,1 Mio. km. Im Aphel läuft sie mit 29,3 km/s. Wie schnell ist sie im Perihel? (An diesen beiden Punkten gilt $r_P·v_P = r_A·v_A$.)',
      unit: 'km/s', answer: 29.3 * 152.1 / 147.1,
      checks: [
        { test: v => Math.abs(v - 29.3 * 147.1 / 152.1) < .05, msg: 'Umgekehrt: Im Perihel ist der Abstand kleiner, also muss das Tempo größer sein. $v_P = v_A·\\frac{r_A}{r_P}$.' },
        { test: v => Math.abs(v - 29.3) < .03, msg: 'Das ist die Geschwindigkeit im Aphel. Im Perihel ist die Erde schneller.' }
      ], hint: 'Stell $r_P·v_P = r_A·v_A$ nach $v_P$ um.', solution: '$v_P = 29{,}3\\,\\text{km/s}·\\frac{152{,}1\\,\\text{Mio. km}}{147{,}1\\,\\text{Mio. km}} ≈ 30{,}3\\,\\text{km/s}$' },
    { st: 'tabelle', kind: 'num', q: 'Jupiter hat die große Halbachse $a = 5{,}203$ AE und die Umlaufzeit $T = 11{,}86$ a. Berechne $T^2/a^3$ in $\\text{a}^2/\\text{AE}^3$ (nur die Zahl).',
      unit: '', answer: K.keplerConst(11.86, 5.203),
      checks: [
        { test: v => Math.abs(v - 11.86 / 5.203) < .02, msg: 'Das ist $T/a$. Gefragt ist $T^2/a^3$: $T$ zum Quadrat, $a$ hoch 3.' },
        { test: v => Math.abs(v - 11.86 ** 2 / 5.203 ** 2) < .05, msg: 'Fast: $a$ muss hoch 3, nicht zum Quadrat.' },
        { test: v => Math.abs(v - 11.86 ** 2) < 1, msg: 'Das ist erst $T^2$. Jetzt noch durch $a^3$ teilen.' }
      ], hint: 'Rechne erst $T^2$ und $a^3$ getrennt aus, dann teilen.', solution: '$\\frac{T^2}{a^3} = \\frac{11{,}86^2}{5{,}203^3} = \\frac{140{,}66}{140{,}85} ≈ 1{,}00\\,\\text{a}^2/\\text{AE}^3$, wie bei der Erde.' },
    { st: 'tabelle', kind: 'mc', q: 'Der Mond braucht 27,3 Tage (0,0747 a) für einen Umlauf um die Erde, sein Abstand ist 384 400 km (0,00257 AE). Ein Mitschüler will mit $T^2/a^3 = 1\\,\\text{a}^2/\\text{AE}^3$ (wie bei den Planeten) aus der Umlaufzeit den Mondabstand ausrechnen. Was ist das Problem?',
      opts: [
        { t: 'Kepler 3 vergleicht nur Körper um denselben Zentralkörper.', ok: true, why: 'Genau. Der Mond kreist um die **Erde**, die Planeten um die **Sonne**. Für den Mond ist $T^2/a^3 ≈ 330\\,000\\,\\text{a}^2/\\text{AE}^3$. Die Konstante hängt vom Zentralkörper ab, genauer von seiner Masse.' },
        { t: 'Er muss Abstand und Umlaufzeit zuerst in km und Tage umrechnen.', why: 'Die Einheit ist nicht das Problem. Auch in km und Tagen ist die Konstante für den Mond eine ganz andere als für die Planeten, weil er um die Erde kreist.' },
        { t: 'Es gibt kein Problem, für den Mond ist $T^2/a^3$ auch etwa 1.', why: 'Für den Mond ist $T^2/a^3 ≈ 330\\,000\\,\\text{a}^2/\\text{AE}^3$. Mit der Planeten-Konstante käme ein Abstand von etwa 27 Millionen km heraus statt 384 400 km.' }
      ], hint: 'Worum kreisen die Planeten, worum der Mond?' },
    { st: 'tabelle', kind: 'num', q: 'Der Halleysche Komet umläuft die Sonne auf einer langgestreckten Ellipse mit der großen Halbachse $a = 17{,}8$ AE. Wie lange dauert ein Umlauf? (Vergleich mit der Erde: $a = 1$ AE, $T = 1$ a.)',
      unit: 'Jahre', answer: K.periodFrom(17.8),
      checks: [
        { test: v => Math.abs(v - 17.8) < .2, msg: 'Das wäre $T ∼ a$. Nach Kepler 3 gilt aber $T^2 ∼ a^3$, also $T = a^{3/2}$.' },
        { test: v => Math.abs(v - 17.8 ** 3) < 20, msg: 'Das ist $a^3 = T^2$. Du musst noch die Wurzel ziehen.' },
        { test: v => Math.abs(v - Math.pow(17.8, 2 / 3)) < .1, msg: 'Die Hochzahlen sind vertauscht: $T = a^{3/2}$, nicht $a^{2/3}$.' }
      ], hint: 'Mit $a$ in AE und $T$ in Jahren gilt $T^2 = a^3$.', solution: '$T = \\sqrt{17{,}8^3}\\,\\text{a} = \\sqrt{5640}\\,\\text{a} ≈ 75\\,\\text{a}$. Halley war zuletzt 1986 da und kommt 2061 wieder.' }
  ];

  (globalThis.W9Q = globalThis.W9Q || {}).kepler = { TASKS, stationText };

  registerMode('w9', 'kepler', (root, ctx) => {
    root.classList.add('w9-root');
    const P0 = Store.data.parts['w9/kepler'] || {};
    const has = Number.isInteger(P0.n);
    const num = (v, lo, hi, d) => (has && Number.isFinite(v) && v >= lo && v <= hi ? v : d);
    const S = {
      e1: num(P0.e1, 0, 0.85, 0.6), e2: num(P0.e2, 0, 0.9, 0.5), th: num(P0.th, -100, 100, 1.2),
      bins: has && Array.isArray(P0.bins) ? P0.bins.filter(b => Number.isInteger(b) && b >= 0 && b < BINS) : [],
      station: has && IDS.includes(P0.station) ? P0.station : 'faden'
    };
    let F = null, whyBox = null;
    let sunPick = null, sunMode = null;  // Auftrag „Sonne setzen“: Antippen in der Zeichnung, nur solange er am Schirm steht
    let onPen = null;                    // Auftrag „Ellipse zeichnen“: Prüfung nach jedem Stiftschritt
    const solvedN = () => (F ? F.n : 0);
    let saveT = 0;
    const persist = () => { clearTimeout(saveT); if (F) F.persist(); };
    const later = () => { clearTimeout(saveT); saveT = setTimeout(persist, 400); };

    const head = h('div', { class: 'w9-parch' });
    const stage = h('div', { class: 'w9-stage' });
    const side = h('div', { class: 'w9-controls sheet' });
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', `0 0 340 ${VB_H}`); svg.setAttribute('class', 'scene-svg');
    svg.setAttribute('role', 'img');
    stage.append(svg);
    const cap = h('p', { class: 'w9-cap' });   // Bedienhinweis unter der Bühne, nicht in der Zeichnung
    const tabBar = tabs(IDS.map(id => ({ label: STATIONS[id] })), i => setStation(IDS[i], true), IDS.indexOf(S.station));

    /* ---------- Station 1: Faden und Nadeln ---------- */
    const e1Sl = slider({ id: 'w9k-e1', label: 'Abstand der Nadeln: $e$', min: 0, max: 0.85, step: 0.01, value: S.e1, show: v => fmt(v, 2), oninput: v => { S.e1 = v; S.bins = []; drawFaden(); later(); } });
    const out1 = h('div', { class: 'w9-vals' });
    const penL = h('button', { class: 'btn small', type: 'button', 'aria-label': 'Stift zurück' }, '◀ Stift');
    const penR = h('button', { class: 'btn small', type: 'button', 'aria-label': 'Stift weiter' }, 'Stift ▶');
    function geom1() { const a = A1, e = S.e1, b = a * Math.sqrt(1 - e * e), c = a * e; return { cx: 170, cy: VB_H / 2 - 3, a, b, c, e }; }
    function markBins(th0, th1) {
      const d = Math.atan2(Math.sin(th1 - th0), Math.cos(th1 - th0));
      const n = Math.max(1, Math.ceil(Math.abs(d) / (Math.PI / 90)));
      for (let k = 0; k <= n; k++) { const t = th0 + d * k / n; const bi = ((Math.floor((t / (2 * Math.PI)) * BINS) % BINS) + BINS) % BINS; if (!S.bins.includes(bi)) S.bins.push(bi); }
    }
    /** Beschriftung einer Fadenhälfte: neben der Mitte, quer zum Faden, von der anderen Hälfte weg */
    function rTag(name, A, B, P) {
      const mA = [(A[0] + P[0]) / 2, (A[1] + P[1]) / 2], mB = [(B[0] + P[0]) / 2, (B[1] + P[1]) / 2];
      const dx = P[0] - A[0], dy = P[1] - A[1], L = Math.hypot(dx, dy) || 1;
      let nx = -dy / L, ny = dx / L;
      if (nx * (mA[0] - mB[0]) + ny * (mA[1] - mB[1]) < 0 || (Math.abs(nx * (mA[0] - mB[0]) + ny * (mA[1] - mB[1])) < 1e-6 && nx < 0)) { nx = -nx; ny = -ny; }
      return `<text x="${f(mA[0] + nx * 12)}" y="${f(mA[1] + ny * 12 + 4)}" text-anchor="middle" class="svm red">${name}</text>`;
    }
    function drawFaden() {
      if (S.station !== 'faden') return;
      const G = geom1();
      const P = [G.cx + G.a * Math.cos(S.th), G.cy - G.b * Math.sin(S.th)];
      const F1 = [G.cx - G.c, G.cy], F2 = [G.cx + G.c, G.cy];
      const r1 = Math.hypot(P[0] - F1[0], P[1] - F1[1]), r2 = Math.hypot(P[0] - F2[0], P[1] - F2[1]);
      let arcs = '';
      for (let bi = 0; bi < BINS; bi++) {
        const t0 = bi / BINS * 2 * Math.PI, t1 = (bi + 1) / BINS * 2 * Math.PI, pts = [];
        for (let k = 0; k <= 6; k++) { const t = t0 + (t1 - t0) * k / 6; pts.push(`${f(G.cx + G.a * Math.cos(t))},${f(G.cy - G.b * Math.sin(t))}`); }
        arcs += `<polyline points="${pts.join(' ')}" class="${S.bins.includes(bi) ? 'st-ink' : 'st-ink2 dash thin'}" fill="none"/>`;
      }
      const targets = sunMode ? [[G.cx, G.cy], [F1[0], F1[1]], [F2[0], F2[1]], [G.cx + G.a, G.cy]].map(([x, y], i) =>
        `<g class="w9-target" data-t="${i}" tabindex="0" role="button" aria-label="Sonne hierher: ${SUN_NAMES[i]}"><circle cx="${f(x)}" cy="${f(y)}" r="23" fill="transparent" pointer-events="all"/><circle cx="${f(x)}" cy="${f(y)}" r="15" class="w9-fl-target"/><circle cx="${f(x)}" cy="${f(y)}" r="4" class="fl-ink"/></g>`).join('') : '';
      svg.innerHTML = `${arcs}
        <line x1="${f(F1[0])}" y1="${f(F1[1])}" x2="${f(P[0])}" y2="${f(P[1])}" class="w9-st-string"/>
        <line x1="${f(F2[0])}" y1="${f(F2[1])}" x2="${f(P[0])}" y2="${f(P[1])}" class="w9-st-string"/>
        <circle cx="${f(F1[0])}" cy="${f(F1[1])}" r="4.5" class="fl-ink"/><circle cx="${f(F2[0])}" cy="${f(F2[1])}" r="4.5" class="fl-ink"/>
        <circle cx="${G.cx}" cy="${G.cy}" r="2" class="fl-pencil"/>
        ${G.c < 10 ? `<text x="${f(G.cx)}" y="${G.cy + 4}" text-anchor="middle" class="svt tiny" dy="-9">F₁ = F₂</text>` : `<text x="${f(F1[0] - 9)}" y="${G.cy + 4}" text-anchor="end" class="svt tiny">F₁</text><text x="${f(F2[0] + 9)}" y="${G.cy + 4}" class="svt tiny">F₂</text>`}
        ${rTag('r₁', F1, F2, P)}${rTag('r₂', F2, F1, P)}
        <g class="w9-pen"><circle cx="${f(P[0])}" cy="${f(P[1])}" r="16" class="w9-fl-target"/><circle cx="${f(P[0])}" cy="${f(P[1])}" r="5" class="fl-red"/></g>
        ${targets}
        <text x="8" y="${VB_H - 6}" class="svt tiny">gezeichnet: ${Math.round(100 * S.bins.length / BINS)} %</text>`;
      svg.classList.toggle('w9-draw', !sunMode);
      cap.textContent = sunMode ? 'Tipp auf den Punkt, an dem die Sonne steht. (Die Nadeln stehen dafür fest bei e = 0,5.)' : 'Stift ziehen (oder ◀ ▶): Der Faden bleibt gespannt.';
      svg.setAttribute('aria-label', `Ellipse mit Faden: r₁ = ${fmt(r1 * CM, 1)} cm, r₂ = ${fmt(r2 * CM, 1)} cm`);
      out1.innerHTML = `<div class="tbl-wrap"><table class="vals"><tbody>
        <tr><td>Abstand zur Nadel F₁: $r_1$</td><td class="v">${fmt(r1 * CM, 1)} cm</td></tr>
        <tr><td>Abstand zur Nadel F₂: $r_2$</td><td class="v">${fmt(r2 * CM, 1)} cm</td></tr>
        <tr><td>$r_1 + r_2$</td><td class="v">${fmt((r1 + r2) * CM, 1)} cm</td></tr>
        <tr><td>Fadenlänge $2a$</td><td class="v">${fmt(2 * G.a * CM, 1)} cm</td></tr>
        <tr><td>Exzentrizität $e = c/a$</td><td class="v">${fmt(G.e, 2)}</td></tr></tbody></table></div>`.replace(/\$([^$]+)\$/g, (_, x) => TeX.inline(x));
      ctx.setHelp({ values: { 'Exzentrizität e': fmt(G.e, 2), r1: `${fmt(r1 * CM, 1)} cm`, r2: `${fmt(r2 * CM, 1)} cm`, 'Fadenlänge 2a': `${fmt(2 * G.a * CM, 1)} cm` } });
      if (onPen) onPen();
    }
    /* Beim Auftrag „Sonne setzen“ stehen die Nadeln fest bei e = 0,5: Dann liegen Mitte, F₁, F₂ und Scheitel weit genug
       auseinander, dass sich die 44-px-Tippflächen nicht überlappen und „Mitte“ nie als Brennpunkt zählt. */
    function lockE(on) {
      e1Sl.input.disabled = on;
      if (on && S.e1 !== 0.5) { S.e1 = 0.5; S.bins = []; e1Sl.set(0.5); }
    }
    let dragging = false;
    function toSvg(ev) {
      const r = svg.getBoundingClientRect();
      return [(ev.clientX - r.left) * 340 / r.width, (ev.clientY - r.top) * VB_H / r.height];
    }
    function penTo(ev) {
      const G = geom1(), [x, y] = toSvg(ev);
      const th = Math.atan2((G.cy - y) / Math.max(1, G.b), (x - G.cx) / G.a);
      if (Math.abs(th - S.th) > .02) Sound.play('w9Scratch'); // Zirkel-/Stiftkratzen beim Ellipsenzeichnen
      markBins(S.th, th); S.th = th; drawFaden();
    }
    svg.addEventListener('pointerdown', ev => {
      if (S.station !== 'faden') return;
      const t = ev.target.closest && ev.target.closest('.w9-target[data-t]');
      if (t) { if (sunMode) sunMode(+t.dataset.t); return; }
      if (sunMode) return;
      dragging = true; try { svg.setPointerCapture(ev.pointerId); } catch (_) { /* egal */ }
      penTo(ev); ev.preventDefault();
    });
    svg.addEventListener('pointermove', ev => { if (dragging) { penTo(ev); ev.preventDefault(); } });
    const endDrag = () => { if (dragging) { dragging = false; persist(); } };
    svg.addEventListener('pointerup', endDrag); svg.addEventListener('pointercancel', endDrag);
    svg.addEventListener('keydown', ev => { const t = ev.target.closest && ev.target.closest('.w9-target[data-t]'); if (t && sunMode && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); sunMode(+t.dataset.t); } });
    const nudge = d => { const th = S.th + d; markBins(S.th, th); S.th = th; drawFaden(); later(); Sound.play('click'); };
    penL.addEventListener('click', () => nudge(Math.PI / 18)); penR.addEventListener('click', () => nudge(-Math.PI / 18));

    /* ---------- Station 2: Flächensatz ---------- */
    const e2Sl = W9Draw.fineSlider({ id: 'w9k-e2', label: 'Exzentrizität $e$', min: 0, max: 0.9, step: 0.01, value: S.e2, show: v => fmt(v, 2), oninput: v => { S.e2 = v; drawFlaeche(); later(); } });
    const presets = h('div', { class: 'seg', role: 'group', 'aria-label': 'Beispiele' });
    [['Erde', 0.017], ['Mars', 0.093], ['Merkur', 0.206], ['Halley', 0.967]].forEach(([nm, e]) => {
      const b = h('button', { class: 'chip', type: 'button' }, `${nm} ${fmt(e, 3)}`);
      b.addEventListener('click', () => { S.e2 = Math.min(0.9, e); e2Sl.set(S.e2); drawFlaeche(); later(); Sound.play('click'); if (e > 0.9) toast('Halley: e = 0,967. Hier geht die Einstellung nur bis 0,9.'); });
      presets.append(b);
    });
    const out2 = h('div', { class: 'w9-vals' });
    let frac = 0, dyn = null;
    function geom2() { const a = A1, e = S.e2, b = a * Math.sqrt(1 - e * e), c = a * e; return { a, e, b, c, Fx: 170 - c, Fy: VB_H / 2 - 3 }; }
    const at = (G, fr) => { const o = K.orbitAt(G.a, G.e, fr); return [G.Fx - o.x, G.Fy - o.y, o]; };
    function sectorPts(G, f1, f2) { const p = [[G.Fx, G.Fy]]; for (let k = 0; k <= 20; k++) p.push(at(G, f1 + (f2 - f1) * k / 20)); return p.map(q => `${f(q[0])},${f(q[1])}`).join(' '); }
    function drawFlaeche() {
      if (S.station !== 'flaeche') return;
      const G = geom2();
      let sec = '';
      for (let k = 0; k < 12; k++) sec += `<polygon points="${sectorPts(G, k / 12, (k + 1) / 12)}" class="${k % 2 ? 'w9-fl-sector2' : 'w9-fl-sector'} w9-sec"/>`;
      const orbit = []; for (let k = 0; k <= 120; k++) { const q = at(G, k / 120); orbit.push(`${f(q[0])},${f(q[1])}`); }
      svg.innerHTML = `${sec}<polygon points="${orbit.join(' ')}" class="st-ink" fill="none"/>
        <polygon class="w9-fl-live" points=""/>
        <circle cx="${f(G.Fx)}" cy="${G.Fy}" r="8" class="w9-fl-sun st-text" stroke-width="1"/>
        <circle cx="${f(G.Fx + 2 * G.c)}" cy="${G.Fy}" r="2.5" class="fl-pencil"/>
        <line class="w9-fstrahl st-red" x1="${f(G.Fx)}" y1="${G.Fy}" x2="0" y2="0"/>
        <polyline class="w9-trail" points=""/>
        <circle class="w9-planet w9-fl-earth st-text" r="6" stroke-width="1" cx="0" cy="0"/>
        <text x="${f(170 - G.a - 5)}" y="${G.Fy + 4}" text-anchor="end" class="svt tiny">Perihel</text>
        <text x="${f(170 + G.a + 5)}" y="${G.Fy + 4}" class="svt tiny">Aphel</text>`;
      cap.textContent = 'Jede der 12 Flächen gehört zu 1/12 der Umlaufzeit.';
      svg.setAttribute('aria-label', `Flächensatz mit Exzentrizität ${fmt(G.e, 2)}`);
      dyn = { secs: [...svg.querySelectorAll('.w9-sec')], shown: -1, tr: [], trail: svg.querySelector('.w9-trail'), live: svg.querySelector('.w9-fl-live'), line: svg.querySelector('.w9-fstrahl'), pl: svg.querySelector('.w9-planet') };
      out2.innerHTML = `<div class="tbl-wrap"><table class="vals"><tbody>
        <tr><td>Exzentrizität $e$</td><td class="v">${fmt(G.e, 2)}</td></tr>
        <tr><td>Abstand im Perihel : Aphel</td><td class="v">${fmt(1 - G.e, 2)} : ${fmt(1 + G.e, 2)}</td></tr>
        <tr><td>$v_P : v_A = \\frac{1 + e}{1 − e}$</td><td class="v">${fmt(K.speedRatio(G.e), 2)} : 1</td></tr>
        <tr><td>Tempo jetzt (1 = Tempo einer Kreisbahn mit Radius $a$)</td><td class="v w9-vnow">–</td></tr></tbody></table></div>`.replace(/\$([^$]+)\$/g, (_, x) => TeX.inline(x));
      ctx.setHelp({ values: { 'Exzentrizität e': fmt(G.e, 2), 'v_P : v_A': fmt(K.speedRatio(G.e), 2) + ' : 1' } });
    }
    let way = 0;
    function tickFlaeche(dt) {
      if (!dyn) return;
      const G = geom2();
      frac = (frac + dt / 12) % 1;
      const [x, y, o] = at(G, frac);
      // Kepler 2 zum Hören: ein Tick pro gleichem Wegstück → Tickrate ∝ Bahngeschwindigkeit (im Perihel schneller)
      way += o.speed * dt / 12;
      const stepLen = 2 * Math.PI * G.a / 24; // im Mittel 2 Ticks/s
      if (way >= stepLen) { way %= stepLen; Sound.play('w9Tick', { force: true }); }
      dyn.pl.setAttribute('cx', f(x)); dyn.pl.setAttribute('cy', f(y));
      dyn.line.setAttribute('x2', f(x)); dyn.line.setAttribute('y2', f(y));
      dyn.live.setAttribute('points', sectorPts(G, frac - 1 / 12, frac));
      // Deko (liest nur frac): Sektoren füllen sich der Reihe nach mit dem Umlauf, der Planet zieht einen Schweif
      const nSec = typeof Fx !== 'undefined' && Fx.level() === 'aus' ? 12 : Math.floor(frac * 12);
      if (nSec !== dyn.shown) { dyn.shown = nSec; dyn.secs.forEach((s, k) => s.classList.toggle('w9-sec-hide', k >= nSec)); }
      if (typeof Fx === 'undefined' || Fx.level() !== 'aus') {
        dyn.tr.push(f(x) + ',' + f(y)); if (dyn.tr.length > 16) dyn.tr.shift();
        dyn.trail.setAttribute('points', dyn.tr.join(' '));
      }
      const v = out2.querySelector('.w9-vnow');
      if (v) v.textContent = fmt(o.speed / (2 * Math.PI * G.a), 2);
    }

    /* ---------- Station 3: Tabelle (T²/a³ erst nach der eigenen Rechnung mit Jupiter, Monde erst nach der Mond-Frage) ---------- */
    const tabBox = h('div', { class: 'stack-s' });
    function drawTabelle() {
      if (S.station !== 'tabelle') return;
      const n = solvedN(), open = n >= 7, moons = n >= 8;
      const q = '<td class="v">?</td>';
      const row = p => {
        const hide = !open && p.id === 'jupiter';
        return `<tr class="${p.id === 'erde' ? 'hl' : ''}"><td>${p.name}</td><td class="v">${fmt(p.a, 3)}</td><td class="v">${fmt(p.T, (String(p.T).split('.')[1] || '').length)}</td>${hide ? q + q : `<td class="v">${fmtSig(p.T * p.T, 4)}</td><td class="v">${fmtSig(p.a ** 3, 4)}</td>`}${open ? `<td class="v">${fmtFix(K.keplerConst(p.T, p.a), 3)}</td>` : q}</tr>`;
      };
      const head2 = '<tr><th></th><th>a in AE</th><th>T in a</th><th>T²</th><th>a³</th><th>T²/a³</th></tr>';
      const mo = K.MOONS.erde[0], io = K.MOONS.jupiter[0];
      // Monde: kurze Tabelle ohne T² und a³, damit sie am Handy ganz sichtbar bleibt (a und T sind winzig, T² und a³ nur in Zehnerpotenzen)
      const headM = '<tr><th></th><th>a in AE</th><th>T in a</th><th>T²/a³</th></tr>';
      const moonRows = [{ name: 'Mond (Erde)', a: mo.a / K.AU_KM, T: mo.T / K.YEAR_D }, { name: 'Io (Jupiter)', a: io.a / K.AU_KM, T: io.T / K.YEAR_D }]
        .map(p => `<tr class="${moons ? 'trap' : ''}"><td>${p.name}</td><td class="v">${fmtSig(p.a, 3)}</td><td class="v">${fmtSig(p.T, 3)}</td>${moons ? `<td class="v">${fmtSig(K.keplerConst(p.T, p.a), 3)}</td>` : q}</tr>`).join('');
      tabBox.innerHTML = `<h3>Planeten um die Sonne</h3><div class="tbl-wrap"><table class="w9-tab">${head2}${K.PLANETS.map(row).join('')}</table></div>
        <h3>${moons ? 'Andere Zentralkörper' : 'Zwei Monde'}</h3><div class="tbl-wrap"><table class="w9-tab">${headM}${moonRows}</table></div>
        <p class="muted">${moons ? 'Planeten: immer etwa 1. Mond und Io: ganz andere Werte, sie kreisen nicht um die Sonne.' : open ? 'Planeten: immer etwa 1. Und die Monde?' : 'Die Fragezeichen füllen sich, sobald du selbst gerechnet hast.'}</p>`;
      ctx.setHelp({ values: {} });
    }

    /* ---------- Stationen wechseln ---------- */
    let stopAnim = null;
    function setStation(id, user) {
      S.station = id;
      tabBar.select(IDS.indexOf(id));
      head.innerHTML = rich(stationText(id, solvedN()));
      side.innerHTML = '';
      if (stopAnim) { stopAnim(); stopAnim = null; }
      dyn = null;
      svg.classList.remove('w9-draw');
      stage.hidden = cap.hidden = id === 'tabelle';
      if (id === 'faden') { side.append(e1Sl, h('div', { class: 'w9-tools' }, penL, penR), out1); drawFaden(); }
      if (id === 'flaeche') { side.append(e2Sl, presets, out2); drawFlaeche(); stopAnim = loop(dt => tickFlaeche(dt)); }
      if (id === 'tabelle') { side.append(tabBox); drawTabelle(); }
      if (user) persist();
    }
    /** Nach jedem gelösten Auftrag: Stationstext und Tabelle nachziehen */
    function refresh() {
      head.innerHTML = rich(stationText(S.station, solvedN()));
      if (S.station === 'tabelle') drawTabelle();
      if (whyBox) whyBox.hidden = solvedN() < TASKS.length;
    }

    /* ---------- Aufträge ---------- */
    function make(j, done, next, Fl) {
      const T = TASKS[j];
      const onDone = () => { next(); refresh(); };
      if (T.kind === 'draw') {
        const card = W9Draw.taskCard({ q: T.q, label: 'Zeichnen', task: T.task, done, doneTry: 'Ellipse ganz gezeichnet', doneFb: T.why });
        if (!done) {
          const check = () => {
            if (S.bins.length < BINS - 1 || card._ask.solved) return;
            onPen = null;
            if (card.solve('Ellipse ganz gezeichnet', T.why, true, {}, 'Ellipse gezeichnet!')) onDone();
          };
          onPen = check;
          setTimeout(check, 0); // schon fertig gezeichnet (gespeicherter Stand)?
        }
        return card;
      }
      if (T.kind === 'sun') {
        const card = W9Draw.taskCard({ q: T.q, label: 'Sonne setzen', task: T.task, done, doneTry: 'in einem Brennpunkt', doneFb: T.why });
        askCtx(card, { options: SUN_NAMES.slice(), lab: false }, false);
        if (!done) {
          card.ownMiss = true; // Antippen in der Zeichnung liegt außerhalb der Karte: Fehlversuche selbst zählen
          sunPick = i => {
            if (S.station !== 'faden' || card._ask.solved) return;
            card.fb.innerHTML = '';
            if (i === 1 || i === 2) {
              sunPick = sunMode = null;
              lockE(false);
              drawFaden();
              if (card.solve(SUN_NAMES[i], T.why, true, {}, 'Richtig!')) onDone();
              return;
            }
            askTry(card, SUN_NAMES[i], false, { feedback: plain(T.wrong[i]) + ' Tipp: ' + plain(T.hint) });
            card.fb.append(feedback(false, { title: `Nicht „${SUN_NAMES[i]}“.`, reason: T.wrong[i], hint: T.hint }));
            stamp(card, false);
            Fl.miss(1);
          };
        }
        return card;
      }
      if (T.kind === 'speed') {
        return W9Draw.checkCard({
          q: T.q, task: T.task, why: T.why, hint: T.hint, done, doneTry: 'e ≈ 0,33', doneValues: {},
          check: () => {
            const r = K.speedRatio(S.e2), said = `e = ${fmt(S.e2, 2)} (v_P : v_A = ${fmt(r, 2)} : 1)`;
            if (Math.abs(r - 2) <= 0.08) return { ok: true, said, values: {} };
            return { ok: false, said, msg: `Bei $e = ${fmt(S.e2, 2)}$ ist $v_P : v_A = ${fmt(r, 2)} : 1$, nicht $2 : 1$.` };
          },
          onSolved: () => { S.e2 = 1 / 3; e2Sl.set(1 / 3); drawFlaeche(); onDone(); }
        });
      }
      if (T.kind === 'num') {
        return W9Draw.own(numq({ q: T.q, label: 'Rechnen', unit: T.unit, answer: T.answer, rel: .02, checks: T.checks, hint: T.hint, solution: T.solution, task: T.task,
          done, doneValue: fmt(T.answer, T.unit === 'Jahre' ? 0 : 2), onDone }));
      }
      return W9Draw.own(W9Draw.mc({ q: T.q, label: 'Auftrag', opts: T.opts, hint: T.hint, task: T.task, done, onDone }));
    }
    // Die Station folgt dem Auftrag am Schirm; „Sonne setzen“ nimmt nur Antippen an, solange der Auftrag dasteht
    function onShow(i) {
      const k = clamp(Number.isInteger(i) ? i : 0, 0, TASKS.length - 1);
      const T = TASKS[k];
      const want = k === 2 && sunPick ? sunPick : null;
      const changed = want !== sunMode;
      sunMode = want;
      lockE(!!want);
      if (T && T.st !== S.station && solvedN() < TASKS.length) setStation(T.st, false);
      else if (changed) drawFaden();
    }
    F = W9Draw.flow({
      ctx, mode: 'kepler', total: TASKS.length, label: 'Auftrag', make, stars: [1, 3],
      extra: () => ({ e1: S.e1, e2: S.e2, th: S.th, bins: S.bins.slice(), station: S.station }),
      onShow,
      msg: m => `Kepler-Labor geschafft! ${W9Draw.missText(m)} Das 3. Kepler’sche Gesetz steht jetzt im Formelheft.`
    });

    whyBox = why('**Warum steht die Sonne nicht in der Mitte?** Stünde sie im Mittelpunkt der Ellipse, käme der Planet ihr pro Umlauf zweimal am nächsten. Beobachtet wird bei jedem Planeten genau ein Perihel pro Umlauf.<br>**Woher kommen die Gesetze?** Kepler fand sie aus Tychos Messdaten (1609: Gesetz 1 und 2, 1619: Gesetz 3). Erklärt hat sie erst Newton 1687 mit der Gravitation.<br>**Bonus:** Die Konstante $T^2/a^3$ hängt von der Masse des Zentralkörpers ab: $\\frac{T^2}{a^3} = \\frac{4π^2}{G·M}$. Darum ist sie für Jupitermonde etwa 1050-mal so groß wie für die Planeten: Die Sonne hat etwa 1050-mal so viel Masse wie Jupiter.', 'Warum? (Kepler-Gesetze)');
    root.append(
      W9Draw.say(W9Draw.KEP, 'Willkommen in meiner Werkstatt! Drei Stationen, drei Gesetze. Die Aufträge führen dich durch, du kannst aber jederzeit selbst ausprobieren.'),
      labSplit([tabBar, stage, cap, side], [head, F.tally, F.el], [tabBar, head, stage, cap, side, F.tally, F.el]),
      whyBox);
    ctx.setHelp({ task: 'Kepler’sche Gesetze: Planetenbahnen als Ellipsen (Gärtnerkonstruktion mit Faden und zwei Nadeln), Flächensatz (gleiche Flächen in gleichen Zeiten) und T²/a³ für Körper um denselben Zentralkörper.' });
    setStation(S.station, false);
    onShow(F.st.index);
    refresh();
    return () => { if (stopAnim) stopAnim(); persist(); };
  });

  /* Wiederholung (Welt 10): Auswahl- und Rechenaufträge sind ohne Labor verständlich (dieselben Objekte).
     Nicht im Pool: Ellipse zeichnen, Sonne in der Zeichnung setzen, Exzentrizität einstellen (Bedienung des Labors). */
  const POOL = TASKS.filter(T => T.kind === 'mc' || T.kind === 'num');
  POOL.forEach(T => { T.m = 'kepler'; });
  if (typeof registerReview === 'function') registerReview('w9', { mcq: POOL.filter(T => T.kind === 'mc'), num: POOL.filter(T => T.kind === 'num') });
})();
