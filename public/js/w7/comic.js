'use strict';
/* =====================================================================
   Welt 7 · Modus 1: Comic „Warum glüht Eisen erst rot, dann weiß?“
   In Resis Schmiede. Panels zum Durchtippen, dazwischen Vorhersage-
   Fragen, die das Weiterblättern sperren, bis sie gelöst sind.
   Kurven und Farben kommen aus KKStar (Planck, CIE → sRGB).
   ===================================================================== */
(() => {
  const S = KKStar;
  const { spr, txt, arrow, wrap } = W7;

  /* ---------- Bausteine für Kurven ---------- */
  const BOX = { x0: 34, y0: 22, w: 272, h: 112 };
  const xOf = (lam, lamMax) => BOX.x0 + BOX.w * lam / lamMax;
  function curve(T, lamMax, norm, cls = 'st-red') {
    return `<path d="${W7.curvePath(T, { x0: BOX.x0, y0: BOX.y0, w: BOX.w, hgt: BOX.h, lamMax, norm })}" class="${cls}" fill="none"/>`;
  }
  /** Regenbogen unter der Kurve im sichtbaren Bereich (schmale Streifen, keine IDs nötig) */
  function rainbow(T, lamMax, norm) {
    let s = '';
    const bmax = norm || S.peakHeight(T);
    for (let nm = 380; nm < 780; nm += 8) {
      const v = Math.min(1.08, S.planck((nm + 4) * 1e-9, T) / bmax);
      const hh = BOX.h * v;
      if (hh < .4) continue;
      const x = xOf(nm * 1e-9, lamMax), ww = BOX.w * 8e-9 / lamMax;
      s += `<rect x="${x.toFixed(2)}" y="${(BOX.y0 + BOX.h - hh).toFixed(2)}" width="${(ww + .35).toFixed(2)}" height="${hh.toFixed(2)}" fill="${S.spectralColor(nm + 4)}"/>`;
    }
    return s;
  }
  /** Achsen mit µm-Strichen, sichtbares Band markiert */
  function axes(lamMax, ticks, { band = true } = {}) {
    const yb = BOX.y0 + BOX.h;
    let s = '';
    if (band) {
      const a = xOf(380e-9, lamMax), b = xOf(780e-9, lamMax);
      s += `<rect x="${a}" y="${BOX.y0 - 6}" width="${b - a}" height="${BOX.h + 6}" class="w7-visband"/>`;
      s += txt((a + b) / 2, BOX.y0 - 9, 'sichtbar', 'svt tiny', 'text-anchor="middle"');
    }
    s += `<line x1="${BOX.x0}" y1="${yb}" x2="${BOX.x0 + BOX.w + 6}" y2="${yb}" class="st-text"/>`;
    s += `<line x1="${BOX.x0}" y1="${yb}" x2="${BOX.x0}" y2="${BOX.y0 - 8}" class="st-text"/>`;
    for (const t of ticks) {
      const x = xOf(t * 1e-6, lamMax);
      s += `<line x1="${x}" y1="${yb}" x2="${x}" y2="${yb + 4}" class="st-text"/>` + txt(x, yb + 16, fmt(t, 1), 'svt tiny', 'text-anchor="middle"');
    }
    s += txt(BOX.x0 + BOX.w + 4, yb + 16, 'λ in µm', 'svt tiny', 'text-anchor="end"');
    s += `<text class="svt tiny" text-anchor="middle" transform="translate(${BOX.x0 - 12} ${BOX.y0 + BOX.h / 2}) rotate(-90)">Strahlung</text>`;
    return s;
  }
  /** Markierung des Maximums */
  function peakMark(T, lamMax, norm, label, cls = 'st-ink') {
    const lam = S.B_EXACT / T, x = xOf(lam, lamMax);
    const v = S.peakHeight(T) / (norm || S.peakHeight(T));
    const y = BOX.y0 + BOX.h * (1 - v);
    return `<line x1="${x}" y1="${y}" x2="${x}" y2="${BOX.y0 + BOX.h}" class="${cls} dash thin"/>` + (label ? txt(x + 4, Math.max(BOX.y0 + 10, y - 4), label, 'svm', 'font-size="13"') : '');
  }
  /** glühender Stab: berechnete Farbe, dazu ein heller Kern, der mit der Helligkeit wächst (Blendung) */
  function bar(x, y, w, hgt, T, glare = 0) {
    const c = S.color(T).hex;
    return `<rect x="${x}" y="${y}" width="${w}" height="${hgt}" rx="2" fill="${c}" class="st-text" stroke-width="1"/>` +
      (glare > 0 ? `<rect x="${x + 2}" y="${y + hgt * .3}" width="${w - 4}" height="${hgt * .4}" rx="1" fill="#fffbe8" opacity="${glare.toFixed(2)}"/>` : '');
  }
  const disc = (cx, cy, r, T) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${S.color(T).hex}" class="st-text" stroke-width="1.2"/>`;
  const ZW = W7.ZW_OVER;
  /* λ_max in SVG-Text: tiefgestelltes „max“ */
  const lmax = rest => `λ<tspan dy="4" font-size=".72em" font-style="normal">max</tspan><tspan dy="-4">${rest}</tspan>`;

  const SCENES = {
    forge: () => wrap(`
      <line x1="6" y1="150" x2="314" y2="150" class="st-text thick"/>
      <g filter="url(#wobble2)">
        <rect x="12" y="62" width="104" height="88" rx="3" class="w7-brick st-text" stroke-width="2"/>
        <rect x="26" y="78" width="76" height="40" rx="4" class="fl-space"/>
      </g>
      <path d="M34 118 q8 -30 16 -8 q6 -26 14 -4 q8 -30 16 -2 q6 -20 14 12z" class="fl-red"/>
      <path d="M44 118 q6 -18 12 -4 q6 -18 12 0 q6 -16 12 4z" class="fl-beam"/>
      ${bar(54, 104, 74, 7, 1500, .55)}
      <path d="M188 150 l8 -22 h-14 q-6 -8 2 -10 h76 q10 0 10 8 l-22 4 l6 20z" class="w7-anvil st-text" stroke-width="2"/>
      ${bar(196, 110, 62, 7, 1100, .1)}
      ${spr('w7resi', 262, 88, 3)}
      ${spr('prof', 136, 102, 2, '', ZW)}
      ${txt(14, 50, 'Resis Schmiede', 'svt ink')}
      ${txt(134, 94, 'Zweistein', 'svt tiny ink')}
      ${txt(14, 172, 'Erst rot, dann orange, gelb – am Ende fast weiß.', 'svt tiny')}
    `),
    thermal: () => wrap(`
      <rect x="12" y="16" width="140" height="132" rx="8" class="fl-space"/>
      <circle cx="82" cy="52" r="17" fill="#ffd34d"/>
      <circle cx="82" cy="52" r="11" fill="#fff2b0"/>
      <path d="M50 146 q0 -56 32 -60 q32 4 32 60z" fill="#e8502c"/>
      <path d="M62 146 q0 -44 20 -48 q20 4 20 48z" fill="#ffb02e"/>
      ${txt(20, 34, 'Wärmebild', 'svt tiny light')}
      ${txt(14, 166, 'Du strahlst bei ca. 9 µm (Infrarot).', 'svt tiny')}
      <line x1="176" y1="122" x2="306" y2="122" class="st-text thick"/>
      <rect x="196" y="110" width="88" height="10" rx="2" class="fl-pencil"/>
      ${txt(176, 62, 'Eisen bei 293 K:', 'svt')}
      ${txt(176, 82, 'strahlt auch –', 'svt')}
      ${txt(176, 100, 'nur unsichtbar (IR).', 'svt red')}
      ${arrow(240, 108, 252, 88, 'st-red thin')}
    `),
    spectrum: () => {
      const lm = 3e-6, T = 3000;
      return wrap(`
        ${axes(lm, [0.5, 1, 1.5, 2, 2.5])}
        ${rainbow(T, lm)}
        ${curve(T, lm)}
        ${peakMark(T, lm, null, 'Maximum')}
        ${txt(BOX.x0 + 4, BOX.y0 + 22, 'UV', 'svt tiny')}
        ${txt(xOf(1.9e-6, lm), BOX.y0 + 50, 'Infrarot', 'svt tiny')}
        ${txt(14, 172, 'Beispiel: Strahlungskurve bei 3000 K', 'svt tiny')}
      `);
    },
    redglow: () => {
      const lm = 8e-6, T = 800;
      return wrap(`
        ${axes(lm, [1, 2, 3, 4, 5, 6, 7])}
        ${curve(T, lm)}
        ${peakMark(T, lm, null, '3,6 µm')}
        <circle cx="${xOf(700e-9, lm)}" cy="${BOX.y0 + BOX.h - 3}" r="13" class="st-red" fill="none"/>
        <rect x="${xOf(640e-9, lm)}" y="${BOX.y0 + BOX.h - 3}" width="${xOf(780e-9, lm) - xOf(640e-9, lm)}" height="3" class="fl-red"/>
        ${arrow(xOf(1.6e-6, lm), BOX.y0 + 72, xOf(820e-9, lm) + 8, BOX.y0 + BOX.h - 12, 'st-red thin')}
        ${txt(xOf(1.6e-6, lm) - 4, BOX.y0 + 66, 'winziger Rest im Roten', 'svt tiny red')}
        ${bar(236, 18, 64, 8, 800, 0)}
        ${txt(14, 172, 'ca. 800 K: dunkle Rotglut', 'svt tiny')}
      `);
    },
    shift: () => {
      const lm = 5e-6, norm = S.peakHeight(1600);
      return wrap(`
        ${axes(lm, [1, 2, 3, 4])}
        ${curve(1000, lm, norm, 'st-ink2')}
        ${curve(1300, lm, norm, 'st-ink')}
        ${curve(1600, lm, norm, 'st-red')}
        ${peakMark(1600, lm, norm, '1600 K', 'st-red')}
        ${peakMark(1300, lm, norm, '', 'st-ink')}
        ${peakMark(1000, lm, norm, '', 'st-ink')}
        ${txt(xOf(2.3e-6, lm), BOX.y0 + 66, '1300 K', 'svm', 'font-size="13"')}
        ${txt(xOf(3.0e-6, lm), BOX.y0 + 100, '1000 K', 'svm', 'font-size="13"')}
        ${arrow(xOf(3.3e-6, lm), BOX.y0 + 18, xOf(2.1e-6, lm), BOX.y0 + 18, 'st-red')}
        ${txt(xOf(3.4e-6, lm), BOX.y0 + 22, 'Maximum wandert', 'svt tiny red')}
        ${txt(14, 172, 'Heißer: ganze Kurve höher, Maximum weiter links.', 'svt tiny')}
      `);
    },
    wien: () => wrap(`
      <g filter="url(#wobble2)">
        <rect x="18" y="14" width="284" height="64" rx="4" class="fl-sheet st-ink" fill="none" stroke-width="3"/>
      </g>
      ${txt(160, 54, lmax(' · T = 2,9·10⁻³ m·K'), 'svm big', 'text-anchor="middle"')}
      ${txt(22, 104, '1000 K', 'svm')}${arrow(80, 99, 112, 99, 'st-text')}${txt(118, 104, lmax(' = 2,9 µm'), 'svm')}
      ${txt(22, 130, '2000 K', 'svm')}${arrow(80, 125, 112, 125, 'st-text')}${txt(118, 130, lmax(' = 1,45 µm'), 'svm red')}
      ${txt(22, 158, 'doppelt so heiß ⇒ halbe Wellenlänge', 'svt ink')}
      ${txt(22, 174, 'λ in m, T in K einsetzen!', 'svt tiny red')}
    `),
    white: () => {
      const lm = 4e-6, T = 1600;
      return wrap(`
        ${axes(lm, [1, 2, 3])}
        ${rainbow(T, lm)}
        ${curve(T, lm)}
        ${peakMark(T, lm, null, '1,8 µm (IR)')}
        ${bar(236, 18, 64, 8, 1600, .7)}
        ${txt(14, 172, 'Weißglut, ca. 1600 K', 'svt tiny')}
      `);
    },
    sun: () => {
      const lm = 2e-6, T = 5800;
      return wrap(`
        ${axes(lm, [0.5, 1, 1.5])}
        ${rainbow(T, lm)}
        ${curve(T, lm)}
        ${peakMark(T, lm, null, '500 nm')}
        ${disc(270, 46, 18, 5800)}
        ${txt(248, 80, 'Sonne', 'svt tiny')}
        ${txt(14, 172, 'Sonne, ca. 5800 K: Maximum im Blaugrünen', 'svt tiny')}
      `);
    },
    stars: () => {
      const L = [[3000, 'ca. 3000 K'], [4500, '4500 K'], [5800, '5800 K'], [9000, '9000 K'], [20000, '20 000 K']];
      return wrap(`
        <rect x="0" y="0" width="320" height="180" class="fl-space"/>
        ${L.map(([T, t], i) => disc(36 + i * 62, 64, 20, T) + txt(36 + i * 62, 104, t, 'svt tiny light', 'text-anchor="middle"')).join('')}
        ${arrow(30, 128, 290, 128, 'st-light')}
        ${txt(30, 146, 'kühl', 'svt light')}${txt(290, 146, 'heiß', 'svt light', 'text-anchor="end"')}
        <circle cx="160" cy="164" r="9" fill="#55b04f" opacity=".55"/>
        <line x1="148" y1="174" x2="172" y2="154" class="st-red thick"/>
        ${txt(178, 170, 'grüne Sterne? Gibt es nicht.', 'svt tiny light')}
      `);
    },
    units: () => wrap(`
      <rect x="40" y="16" width="26" height="122" rx="13" class="fl-sheet st-text" stroke-width="2"/>
      <circle cx="53" cy="146" r="18" class="fl-red st-text" stroke-width="2"/>
      <rect x="48" y="40" width="10" height="100" class="fl-red"/>
      ${[[40, '1227 °C', '1500 K'], [128, '0 °C', '273 K']].map(([y, a, b]) => `<line x1="66" y1="${y}" x2="80" y2="${y}" class="st-text"/>` + txt(86, y + 5, a, 'svm') + txt(166, y + 5, b, 'svm red')).join('')}
      ${txt(86, 84, '+ 273', 'svt ink')}${arrow(134, 78, 160, 78, 'st-ink')}
      ${txt(196, 110, '500 nm', 'svm')}
      ${txt(196, 132, '= 5·10⁻⁷ m', 'svm red')}
      ${txt(196, 158, 'nano = 10⁻⁹', 'svt tiny')}
    `),
    hrd: () => `<div class="w7-hrd-mini">${W7.hrdSvg({ compact: true, inner: ['sonne', 'beteigeuze', 'rigel', 'siriusB', 'proxima'].map(id => { const s = S.STARS.find(x => x.id === id); return W7.hrdStar(s.T, s.L, { r: 5, label: s.name, anchor: id === 'beteigeuze' || id === 'proxima' ? 'end' : 'start' }); }).join('') })}</div>`,
    night: () => wrap(`
      <rect x="0" y="0" width="320" height="180" class="fl-space"/>
      ${Array.from({ length: 34 }, (_, k) => `<rect x="${(k * 73) % 320}" y="${(k * 47) % 120}" width="2" height="2" class="fl-star"/>`).join('')}
      ${disc(92, 40, 7, 3600)}${txt(104, 44, 'Beteigeuze', 'svt tiny light')}
      ${disc(214, 104, 6, 12100)}${txt(226, 108, 'Rigel', 'svt tiny light')}
      <rect x="140" y="64" width="3" height="3" class="fl-star"/><rect x="154" y="68" width="3" height="3" class="fl-star"/><rect x="168" y="72" width="3" height="3" class="fl-star"/>
      ${spr('einstein', 18, 116, 3)}
      ${txt(64, 150, 'Licht von Beteigeuze: rund 550 Jahre alt.', 'svt tiny light')}
      ${txt(64, 168, 'Ob rot oder blau: Es kommt mit c an.', 'svt tiny light')}
    `)
  };

  const PANELS = [
    { s: 'forge', cap: 'Schmiedin **Resi** erhitzt einen Eisenstab in der Esse. Zweistein schaut zu: Das Eisen wird erst dunkelrot, dann **rot**, **orange**, **gelb** – und am Ende fast **weiß**.',
      say: { who: 'Zweistein', sprite: 'prof', over: ZW, html: 'Warum genau diese Reihenfolge? Und warum glüht nie etwas grün?' } },
    { s: 'thermal', cap: 'Erste Überraschung: **Jeder** Körper strahlt – auch kaltes Eisen und auch du. Bei Zimmertemperatur ist das aber nur **Infrarot** (Wärmestrahlung), das das Auge nicht sieht. Eine Wärmebildkamera macht es sichtbar.',
      q: { q: 'Strahlt ein Eisenstab bei Zimmertemperatur (ca. 293 K) überhaupt etwas ab?',
        opts: [
          { t: 'Ja, aber nur unsichtbares Infrarot.', ok: true, why: 'Jeder Körper mit einer Temperatur über 0 K strahlt. Bei 293 K liegt praktisch die ganze Strahlung im Infrarot – sichtbar ist davon nichts.' },
          { t: 'Nein, nur glühende Körper strahlen.', why: 'Auch kalte Körper strahlen, nur nicht sichtbar. Genau diese Strahlung misst eine Wärmebildkamera.' },
          { t: 'Ja, schwach rot, man übersieht es bei Tag.', why: 'Bei 293 K ist der sichtbare Anteil verschwindend klein. Sichtbares Glühen beginnt erst bei etwa 800 K, auch im Dunkeln.' }
        ],
        hint: 'Denk an die Wärmebildkamera.' } },
    { s: 'spectrum', cap: 'Die Strahlung verteilt sich auf viele **Wellenlängen** $λ$. Trägt man auf, wie viel bei jeder Wellenlänge herauskommt, entsteht eine **Strahlungskurve** mit einem **Maximum**. Sichtbar ist nur das Stück von **380 nm bis 780 nm**: links Violett und Blau, rechts Rot. Kürzere Wellenlängen heißen Ultraviolett (UV), längere Infrarot (IR).',
      say: { who: 'Prof. Gamma', sprite: 'prof', html: 'Merk dir: 1 µm = 1000 nm. Das Sichtbare ist ein schmales Fenster.' } },
    { s: 'redglow', cap: 'Ab etwa **800 K** (ca. 525 °C) beginnt Eisen im Dunkeln zu glühen. Das Maximum der Kurve liegt dann noch weit im Infrarot, bei ca. 3,6 µm. Nur ein winziger Ausläufer reicht ins Sichtbare.',
      q: { q: 'Ein Eisenstab wird langsam heißer. Welche Farbe sieht man zuerst, wenn er bei etwa 800 K zu glühen beginnt?',
        opts: [
          { t: 'Rot – dort reicht die Kurve zuerst ins Sichtbare.', ok: true, why: 'Die Kurve kommt von rechts, vom Infrarot, ins Sichtbare. Am langwelligen Rand liegt Rot – dort ist zuerst genug Strahlung.' },
          { t: 'Blau – heiße Dinge leuchten zuerst blau.', why: 'Blau liegt am kurzwelligen Rand, am weitesten weg vom Maximum im Infrarot. Dort kommt am wenigsten an.' },
          { t: 'Weiß – alle Farben kommen gleich stark.', why: 'Bei 800 K steigt die Kurve im Sichtbaren steil von Blau nach Rot an. Rot überwiegt bei Weitem.' }
        ],
        hint: 'Von welcher Seite reicht die Kurve ins sichtbare Fenster?' } },
    { s: 'shift', cap: 'Wird das Eisen heißer, steigt die **ganze Kurve** an: Bei **jeder** Wellenlänge kommt mehr heraus. Gleichzeitig wandert das **Maximum nach links**, zu kürzeren Wellenlängen.',
      q: { q: 'Was passiert mit dem Maximum der Strahlungskurve, wenn die Temperatur eines Körpers steigt?',
        opts: [
          { t: 'Es wird höher und wandert zu kürzeren Wellenlängen.', ok: true, why: 'Genau das zeigen die drei Kurven: Heißer heißt höher und weiter links.' },
          { t: 'Es wird höher und wandert zu längeren Wellenlängen.', why: 'Umgekehrt: Je heißer, desto kürzer die Wellenlänge des Maximums.' },
          { t: 'Es wird nur höher und bleibt an derselben Stelle.', why: 'Die Kurve wird höher, aber das Maximum bleibt nicht stehen – es wandert nach links.' }
        ],
        hint: 'Vergleich die drei gestrichelten Linien.' } },
    { s: 'wien', cap: 'Wilhelm Wien fand 1893 das Gesetz dazu: **Wellenlänge des Maximums mal Temperatur ist konstant.** $λ_{max}·T = 2{,}9·10^{−3}\\,\\text{m·K}$. Je heißer, desto kürzer die Wellenlänge des Maximums.',
      say: { who: 'Einstein', sprite: 'einstein', html: 'Beim Einsetzen: $λ_{max}$ in **Metern**, $T$ in **Kelvin**.' },
      q: { q: 'Ein Körper wird von 1000 K auf 2000 K erhitzt. Was passiert mit der Wellenlänge $λ_{max}$ seines Strahlungsmaximums?',
        opts: [
          { t: 'Sie halbiert sich, von 2,9 µm auf 1,45 µm.', ok: true, why: '$λ_{max}·T$ ist konstant. Wird $T$ doppelt so groß, muss $λ_{max}$ halb so groß werden: $\\frac{2{,}9·10^{−3}\\,\\text{m·K}}{2000\\,\\text{K}} = 1{,}45·10^{−6}\\,\\text{m}$.' },
          { t: 'Sie verdoppelt sich, von 2,9 µm auf 5,8 µm.', why: 'Das Produkt $λ_{max}·T$ bleibt gleich. Steigt $T$, muss $λ_{max}$ kleiner werden, nicht größer.' },
          { t: 'Sie bleibt gleich, nur die Kurve wird höher.', why: 'Die Kurve wird höher, aber das Maximum wandert auch: $λ_{max} = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{T}$ hängt von $T$ ab.' }
        ],
        hint: 'Produkt konstant: Was passiert mit dem einen Faktor, wenn der andere doppelt so groß wird?' } },
    { s: 'white', cap: 'Bei **Weißglut** (ca. 1300 °C, das sind ca. 1600 K) ist das Eisen so hell, dass es fast weiß wirkt. Kurz darauf (bei ca. 1800 K) schmilzt es.',
      q: { q: 'Weißglühendes Eisen hat etwa 1600 K. Wo liegt das Maximum seiner Strahlungskurve?',
        opts: [
          { t: 'Immer noch im Infrarot, bei ca. 1,8 µm.', ok: true, why: '$λ_{max} = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{1600\\,\\text{K}} ≈ 1{,}8·10^{−6}\\,\\text{m}$ – Infrarot. Den Farbeindruck macht nur das **sichtbare Stück** der Kurve, nicht das Maximum.' },
          { t: 'Im Gelben, bei ca. 580 nm – darum gelblich.', why: 'Für ein Maximum bei 580 nm bräuchte man $T = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{5{,}8·10^{−7}\\,\\text{m}} = 5000\\,\\text{K}$. Eisen ist da längst geschmolzen.' },
          { t: 'Im Blauen, bei ca. 450 nm – darum weißlich.', why: 'Das bräuchte rund 6400 K. Bei 1600 K liegt das Maximum noch weit rechts vom Sichtbaren, im Infrarot.' }
        ],
        hint: 'Rechne: $λ_{max} = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{T}$.' } },
    { s: 'sun', cap: 'Die Sonne hat an der Oberfläche etwa **5800 K**. Ihr Maximum liegt bei $λ_{max} = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{5800\\,\\text{K}} = 5·10^{−7}\\,\\text{m} = 500\\,\\text{nm}$, also im Blaugrünen. Neben ihr wirkt sogar weißglühendes Eisen noch orange: Es fehlt ihm viel Blau.',
      q: { q: 'Das Strahlungsmaximum der Sonne liegt bei 500 nm (blaugrün). Welche Farbe hat ihr Licht, im Weltall gesehen?',
        opts: [
          { t: 'Weiß – alle sichtbaren Farben sind kräftig vertreten.', ok: true, why: 'Die Kurve ist um das Maximum herum breit: Rot, Grün und Blau kommen alle kräftig an, die Mischung ist Weiß. Gelblich wirkt die Sonne bei uns, weil die Luft Blau herausstreut.' },
          { t: 'Blaugrün – dort liegt ja das Maximum der Kurve.', why: 'Das ist die Falle „Wien sagt die Farbe“. Das Maximum ist nur ein Punkt der Kurve; links und rechts davon ist fast genauso viel Strahlung.' },
          { t: 'Gelb – die Sonne ist schließlich ein gelber Stern.', why: 'Im Weltall ist Sonnenlicht weiß. Gelblich wirkt die Sonne erst durch die Atmosphäre, die blaues Licht herausstreut.' }
        ],
        hint: 'Schau, wie viel Strahlung im ganzen sichtbaren Fenster ankommt – nicht nur am Maximum.' } },
    { s: 'stars', cap: 'Darum gibt es **keine grünen Sterne**: Liegt das Maximum im Grünen, strahlt ein Stern auch Rot und Blau kräftig ab – das Auge sieht Weiß. Kühle Sterne wirken **rötlich**, heiße **bläulich-weiß**. (Die Farben hier sind aus der Strahlungskurve berechnet.)',
      q: { q: 'Beteigeuze leuchtet rötlich, Rigel bläulich-weiß. Welcher der beiden Sterne hat die heißere Oberfläche?',
        opts: [
          { t: 'Rigel, der bläulich-weiße.', ok: true, why: 'Bläulich heißt: Das Maximum liegt bei kurzen Wellenlängen, also ist $T$ hoch. Rigel hat ca. 12 000 K, Beteigeuze ca. 3600 K.' },
          { t: 'Beteigeuze, der rötliche.', why: 'Das ist die Falle „rote Sterne sind heißer“: Im Alltag steht Rot für heiß (Wasserhahn). Bei glühenden Körpern ist Rot aber die kühlste Glühfarbe.' },
          { t: 'Beide gleich, die Farbe sagt nichts über $T$.', why: 'Die Farbe hängt direkt an der Temperatur: Je heißer, desto weiter links liegt das Maximum und desto bläulicher wirkt die Mischung.' }
        ],
        hint: 'Rot ist die erste, kühlste Glühfarbe.' } },
    { s: 'units', cap: 'Rechnen mit Wien: $λ_{max}$ immer in **m**, $T$ immer in **K**. Resi misst die Temperatur ihres Eisens aber in °C. Kelvin und Celsius haben gleich große Schritte, aber verschiedene Nullpunkte: **0 °C = 273 K** (genau 273,15 K).',
      q: { q: 'Resis Eisen hat 1227 °C. Welche Temperatur setzt du in das Wien’sche Gesetz ein?',
        opts: [
          { t: '1500 K', ok: true, why: '$T$ in K = Temperatur in °C + 273: $1227 + 273 = 1500\\,\\text{K}$.' },
          { t: '1227 K', why: 'Ohne Umrechnen wäre $λ_{max}$ um gut 20 % zu groß. Wien braucht die absolute Temperatur in Kelvin: 1227 °C + 273 = 1500 K.' },
          { t: '954 K', why: 'Das wäre 1227 − 273, die falsche Richtung. In Kelvin ist die Zahl immer größer als in °C.' }
        ],
        hint: '0 °C = 273 K.' } },
    { s: 'hrd', cap: 'Die Farbe verrät die **Temperatur**. Aber zwei gleich heiße Sterne können völlig verschieden hell sein! Darum tragen Astronominnen und Astronomen **Temperatur** und **Leuchtkraft** gemeinsam auf: im **Hertzsprung-Russell-Diagramm** (HRD). Achtung, die Temperatur nimmt dort nach **rechts ab**.',
      q: { q: 'Im HRD steht die Temperatur auf der waagrechten Achse, aber heiß links und kühl rechts. Wo findest du dort die heißen, bläulichen Sterne?',
        opts: [
          { t: 'Links.', ok: true, why: 'Die Temperatur nimmt nach rechts ab. Heiße, bläuliche Sterne stehen also links, kühle, rötliche rechts.' },
          { t: 'Rechts.', why: 'Das wäre die Achse verkehrt herum gelesen – eine typische Falle. Im HRD steht heiß links.' },
          { t: 'Ganz unten.', why: 'Oben und unten geht es um die Leuchtkraft, nicht um die Temperatur.' }
        ],
        hint: 'Lies die Zahlen auf der Temperaturachse von links nach rechts.' } },
    { s: 'night', cap: 'Zum Mitnehmen: **Je heißer, desto kürzer die Wellenlänge des Strahlungsmaximums.** Die Farbe kommt vom sichtbaren Stück der Kurve. Und erinnerst du dich an Welt 1? Egal ob rot oder blau: Jedes Sternlicht kommt mit $c$ bei uns an. Was wir sehen, ist dabei Vergangenheit – das Licht von Beteigeuze ist rund 550 Jahre alt (die Entfernung ist unsicher: grob 500 bis 650 Lichtjahre).',
      say: { who: 'Einstein', sprite: 'einstein', html: 'Die Farbe verrät die Temperatur. Wie schnell sich ein Stern bewegt, verraten dagegen die verschobenen Spektrallinien – Rot- und Blauverschiebung, Welt 5.' } }
  ];

  registerMode('w7', 'comic', (root, ctx) => {
    let idx = 0, mistakes = 0;
    const solved = new Set();
    const saved = Store.data.parts['w7/comic'] || {};
    let triesLog = saved.tries && typeof saved.tries === 'object' ? Object.assign({}, saved.tries) : {};
    if (Number.isInteger(saved.page) && saved.page > 0 && saved.page < PANELS.length && !ctx.done()) idx = saved.page;
    if (Number.isFinite(saved.mistakes)) mistakes = saved.mistakes;
    if (Array.isArray(saved.solved)) saved.solved.forEach(i => solved.add(i));

    const stage = h('div', { class: 'comic' });
    const nav = h('div', { class: 'comic-nav' });
    const prev = h('button', { class: 'btn', 'aria-label': 'Vorheriges Bild' }, '←');
    const next = h('button', { class: 'btn primary', 'aria-label': 'Nächstes Bild' }, 'Weiter →');
    const count = h('div', { class: 'comic-count pixel' });
    nav.append(prev, count, next);
    root.append(stage, nav, h('p', { class: 'kbd-hint center' }, 'Tippen oder Pfeiltasten.'));

    function persist() {
      Store.data.parts['w7/comic'] = { page: idx, solved: [...solved], mistakes, tries: triesLog };
      Store.save();
    }
    const sayEl = say => (say ? profSays(say.html, { scale: 2, who: say.who, sprite: say.sprite, over: say.over }) : null);

    function show(dir = 0) {
      const P = PANELS[idx];
      ctx.setHelp({ task: plain(P.cap), answer: '', feedback: '', values: { Bild: `${idx + 1} von ${PANELS.length}` } });
      stage.innerHTML = '';
      const panel = h('article', { class: 'panel' + (dir ? (dir > 0 ? ' in-r' : ' in-l') : '') },
        h('div', { class: 'cap', html: rich(P.cap) }),
        h('div', { class: 'scene', html: SCENES[P.s]() }),
        sayEl(P.say));
      if (P.q) {
        const qWrap = h('div', { class: 'cq' });
        const task = plain(P.cap) + ' Frage: ' + plain(P.q.q);
        if (solved.has(idx)) {
          const right = P.q.opts.find(o => o.ok);
          qWrap.append(W7.solvedCard({ q: P.q.q, label: 'Vorhersage', answer: right.t, why: right.why, tries: triesLog[idx] || [], task }));
        } else {
          const card = mcq({
            q: P.q.q, label: 'Vorhersage', opts: P.q.opts, hint: P.q.hint, compact: true,
            onDone: (first, m) => { mistakes += m; solved.add(idx); triesLog[idx] = W7.triesOf(card); persist(); updateNav(); }
          });
          askCtx(card, { task }, false);
          qWrap.append(card);
        }
        panel.append(qWrap);
      }
      stage.append(panel);
      updateNav();
      persist();
    }
    function updateNav() {
      const P = PANELS[idx];
      count.textContent = `${idx + 1} / ${PANELS.length}`;
      prev.disabled = idx === 0;
      const blocked = P.q && !solved.has(idx);
      next.disabled = blocked;
      next.textContent = idx === PANELS.length - 1 ? 'Comic abschließen' : (blocked ? 'Erst Frage lösen' : 'Weiter →');
    }
    function go(d) {
      if (d > 0) {
        if (next.disabled) return;
        if (idx === PANELS.length - 1) {
          ctx.finish(starsFrom(mistakes, 1, 3), `Comic geschafft! ${mistakes === 0 ? 'Alle Vorhersagen auf Anhieb richtig.' : `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'} bei den Vorhersagen.`} Im Labor kannst du die Kurven jetzt selbst verschieben.`);
          Progress.clearPart('w7', 'comic');
          return;
        }
        idx++;
      } else {
        if (idx === 0) return;
        idx--;
      }
      Sound.play('click');
      show(d);
      stage.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
    }
    prev.addEventListener('click', () => go(-1));
    next.addEventListener('click', () => go(1));
    const onKey = e => {
      if (e.target.closest && e.target.closest('input, textarea')) return;
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    show(0);
    return () => document.removeEventListener('keydown', onKey);
  });

  W7.data.comic = PANELS;
})();
