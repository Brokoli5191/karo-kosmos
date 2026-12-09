'use strict';
/* =====================================================================
   Welt 7 · Modus 1: Comic „Warum glüht Eisen erst rot, dann weiß?“
   In Resis Schmiede. Panels zum Durchtippen, dazwischen Vorhersage-
   Fragen, die das Weiterblättern sperren, bis sie gelöst sind.
   Erst die Vorhersage, dann das Experiment: Bild und Text zeigen die
   Auflösung (after, Szene „gelöst“) erst nach der richtigen Antwort.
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
  function peakMark(T, lamMax, norm, label, cls = 'st-ink', above = false) {
    const lam = S.B_EXACT / T, x = xOf(lam, lamMax);
    const v = S.peakHeight(T) / (norm || S.peakHeight(T));
    const y = BOX.y0 + BOX.h * (1 - v);
    return `<line x1="${x}" y1="${y}" x2="${x}" y2="${BOX.y0 + BOX.h}" class="${cls} dash thin"/>` + (label ? txt(above ? x : x + 4, above ? y - 6 : Math.max(BOX.y0 + 10, y - 4), label, 'svm', `font-size="13"${above ? ' text-anchor="middle"' : ''}`) : '');
  }
  /** glühender Stab: berechnete Farbe, dazu ein heller Kern, der mit der Helligkeit wächst (Blendung) */
  function bar(x, y, w, hgt, T, glare = 0) {
    const c = T < 700 ? '#5a6070' : S.color(T).hex;
    return `<rect x="${x}" y="${y}" width="${w}" height="${hgt}" rx="2" fill="${c}" class="st-text" stroke-width="1"/>` +
      (glare > 0 ? `<rect x="${x + 2}" y="${y + hgt * .3}" width="${w - 4}" height="${hgt * .4}" rx="1" fill="#fffbe8" class="w7-core" style="--g:${glare.toFixed(2)}"/>` : '');
  }
  const disc = (cx, cy, r, T) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${S.color(T).hex}" class="st-text" stroke-width="1.2"/>`;
  const ZW = W7.ZW_OVER;
  /* λ_max in SVG-Text: tiefgestelltes „max“ */
  const lmax = rest => `λ<tspan dy="4" font-size=".72em" font-style="normal">max</tspan><tspan dy="-4">${rest}</tspan>`;
  const anvil = (dx = 0) => `<path d="M${188 + dx} 150 l8 -22 h-14 q-6 -8 2 -10 h76 q10 0 10 8 l-22 4 l6 20z" class="w7-anvil st-text" stroke-width="2"/>`;

  /* Szenen: d = Frage dieses Bildes schon gelöst (erst dann zeigt das Bild die Auflösung) */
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
      ${anvil()}
      ${bar(196, 110, 62, 7, 1100, .1)}
      ${spr('w7resi', 262, 88, 3)}
      ${spr('prof', 136, 102, 2, '', ZW)}
      ${txt(14, 50, 'Resis Schmiede', 'svt ink')}
      ${txt(134, 94, 'Zweistein', 'svt tiny ink')}
      ${txt(14, 172, 'Erst rot, dann orange, gelb – am Ende fast weiß.', 'svt tiny')}
    `),
    thermal: d => wrap(`
      <rect x="12" y="16" width="140" height="132" rx="8" class="fl-space"/>
      ${d ? `<circle cx="82" cy="52" r="17" fill="#ffd34d"/>
      <circle cx="82" cy="52" r="11" fill="#fff2b0"/>
      <path d="M50 146 q0 -56 32 -60 q32 4 32 60z" fill="#e8502c"/>
      <path d="M62 146 q0 -44 20 -48 q20 4 20 48z" fill="#ffb02e"/>
      <rect x="22" y="124" width="22" height="6" rx="1" fill="#3b6fd6"/>` : txt(82, 100, '?', 'svm big light', 'text-anchor="middle" font-size="44"')}
      ${txt(20, 34, 'Wärmebild', 'svt tiny light')}
      ${txt(14, 166, d ? 'Du strahlst bei ca. 9 µm (Infrarot).' : 'Was zeigt eine Wärmebildkamera?', 'svt tiny')}
      <line x1="176" y1="122" x2="306" y2="122" class="st-text thick"/>
      ${bar(196, 110, 88, 10, 293)}
      ${txt(176, 62, 'Eisen bei 293 K:', 'svt')}
      ${d ? txt(176, 82, 'strahlt auch –', 'svt') + txt(176, 100, 'nur unsichtbar (IR).', 'svt red') + arrow(240, 108, 252, 88, 'st-red thin')
        : txt(176, 84, 'kein Leuchten zu sehen.', 'svt') + txt(176, 102, 'Strahlt es trotzdem?', 'svt red')}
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
    redglow: d => {
      const lm = 8e-6, T = 800;
      return wrap(`
        ${axes(lm, [1, 2, 3, 4, 5, 6])}
        ${curve(T, lm)}
        ${peakMark(T, lm, null, '3,6 µm', 'st-ink', true)}
        ${d ? `<circle cx="${xOf(700e-9, lm)}" cy="${BOX.y0 + BOX.h - 3}" r="13" class="st-red" fill="none"/>
        <rect x="${xOf(640e-9, lm)}" y="${BOX.y0 + BOX.h - 3}" width="${xOf(780e-9, lm) - xOf(640e-9, lm)}" height="3" class="fl-red"/>
        ${arrow(xOf(1.6e-6, lm), BOX.y0 + 72, xOf(820e-9, lm) + 8, BOX.y0 + BOX.h - 12, 'st-red thin')}
        ${txt(xOf(1.6e-6, lm) - 4, BOX.y0 + 66, 'winziger Rest im Roten', 'svt tiny red')}` : ''}
        ${bar(236, 18, 64, 8, 800, 0)}
        ${txt(14, 172, 'ca. 800 K: Das Eisen beginnt rot zu glühen.', 'svt tiny')}
      `);
    },
    shift: d => {
      const lm = 5e-6, norm = S.peakHeight(1600);
      if (!d) return wrap(`
        ${axes(lm, [1, 2, 3, 4])}
        ${curve(1000, lm, norm, 'st-ink')}
        ${peakMark(1000, lm, norm, '', 'st-ink')}
        ${txt(xOf(3.0e-6, lm), BOX.y0 + 100, '1000 K', 'svm', 'font-size="13"')}
        ${txt(14, 172, 'Jetzt kommen 1300 K und 1600 K dazu …', 'svt tiny')}
      `);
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
    wien: d => wrap(`
      <g filter="url(#wobble2)">
        <rect x="18" y="14" width="284" height="64" rx="4" class="fl-sheet st-ink" fill="none" stroke-width="3"/>
      </g>
      ${txt(160, 54, lmax(' · T = 2,9·10⁻³ m·K'), 'svm big', 'text-anchor="middle"')}
      ${txt(22, 104, '1000 K', 'svm')}${arrow(80, 99, 112, 99, 'st-text')}${txt(118, 104, lmax(' = 2,9 µm'), 'svm')}
      ${txt(22, 130, '2000 K', 'svm')}${arrow(80, 125, 112, 125, 'st-text')}${txt(118, 130, lmax(d ? ' = 1,45 µm' : ' = ?'), 'svm red')}
      ${d ? txt(22, 158, 'doppelt so heiß ⇒ halbe Wellenlänge', 'svt ink') : ''}
      ${txt(22, 174, 'λ in m, T in K einsetzen!', 'svt tiny red')}
    `),
    white: d => {
      const lm = 4e-6, T = 1600;
      if (!d) return wrap(`
        <line x1="6" y1="150" x2="314" y2="150" class="st-text thick"/>
        ${anvil(-40)}
        ${bar(70, 96, 190, 14, 1600, .75)}
        ${spr('w7resi', 262, 88, 3)}
        ${txt(160, 40, 'Weißglut, ca. 1600 K', 'svt', 'text-anchor="middle"')}
        ${txt(14, 172, 'Wo liegt jetzt das Maximum der Kurve?', 'svt tiny')}
      `);
      return wrap(`
        ${axes(lm, [1, 2, 3])}
        ${rainbow(T, lm)}
        ${curve(T, lm)}
        ${peakMark(T, lm, null, '1,8 µm (IR)')}
        ${bar(236, 18, 64, 8, 1600, .7)}
        ${txt(14, 172, 'Weißglut, ca. 1600 K', 'svt tiny')}
      `);
    },
    sun: d => {
      const lm = 2e-6, T = 5800;
      return wrap(`
        ${axes(lm, [0.5, 1, 1.5])}
        ${rainbow(T, lm)}
        ${curve(T, lm)}
        ${peakMark(T, lm, null, '500 nm')}
        ${d ? disc(270, 46, 18, 5800) + txt(248, 80, 'Sonne', 'svt tiny') : ''}
        ${txt(14, 172, 'Sonne, ca. 5800 K: Maximum im Blaugrünen', 'svt tiny')}
      `);
    },
    stars: d => {
      if (!d) return wrap(`
        <rect x="0" y="0" width="320" height="180" class="fl-space"/>
        ${Array.from({ length: 26 }, (_, k) => `<rect x="${(k * 73) % 320}" y="${(k * 47) % 110}" width="2" height="2" class="fl-star"/>`).join('')}
        ${disc(86, 66, 16, 3600)}${txt(86, 102, 'Beteigeuze', 'svt tiny light', 'text-anchor="middle"')}
        ${disc(232, 66, 16, 12100)}${txt(232, 102, 'Rigel', 'svt tiny light', 'text-anchor="middle"')}
        <circle cx="160" cy="150" r="9" fill="#55b04f" opacity=".55"/>
        <line x1="148" y1="160" x2="172" y2="140" class="st-red thick"/>
        ${txt(178, 156, 'grüne Sterne? Gibt es nicht.', 'svt tiny light')}
      `);
      const L = [[3000, 'ca. 3000 K'], [4500, '4500 K'], [5800, '5800 K'], [9000, '9000 K'], [20000, '20 000 K']];
      return wrap(`
        <rect x="0" y="0" width="320" height="180" class="fl-space"/>
        ${L.map(([T, t], i) => disc(36 + i * 62, 64, 20, T) + txt(36 + i * 62, 104, t, 'svt tiny light', 'text-anchor="middle"')).join('')}
        ${arrow(30, 128, 290, 128, 'st-light')}
        ${txt(30, 146, 'kühl', 'svt light')}${txt(290, 146, 'heiß', 'svt light', 'text-anchor="end"')}
        ${txt(160, 170, 'Farben aus der Strahlungskurve berechnet', 'svt tiny light', 'text-anchor="middle"')}
      `);
    },
    units: d => wrap(`
      <rect x="40" y="16" width="26" height="122" rx="13" class="fl-sheet st-text" stroke-width="2"/>
      <circle cx="53" cy="146" r="18" class="fl-red st-text" stroke-width="2"/>
      <rect x="48" y="40" width="10" height="100" class="fl-red"/>
      ${[[40, '1227 °C', d ? '1500 K' : '? K'], [128, '0 °C', '273 K']].map(([y, a, b]) => `<line x1="66" y1="${y}" x2="80" y2="${y}" class="st-text"/>` + txt(86, y + 5, a, 'svm') + txt(166, y + 5, b, 'svm red')).join('')}
      ${txt(86, 84, '+ 273', 'svt ink')}${arrow(134, 78, 160, 78, 'st-ink')}
      ${txt(204, 68, '500 nm', 'svm')}
      ${txt(204, 88, '= 5·10⁻⁷ m', 'svm red')}
      ${txt(204, 106, 'nano = 10⁻⁹', 'svt tiny')}
    `),
    hrd: d => {
      const ids = ['sonne', 'beteigeuze', 'rigel', 'proxima'].concat(d ? ['siriusB'] : []);
      return `<div class="w7-hrd-mini">${W7.hrdSvg({ compact: true, inner: ids.map(id => { const s = S.STARS.find(x => x.id === id); return W7.hrdStar(s.T, s.L, { r: 5, label: s.name, anchor: id === 'beteigeuze' || id === 'proxima' || id === 'sonne' ? 'end' : 'start' }); }).join('') })}</div>`;
    },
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

  /* cap = Text vor der Frage, after = Auflösung (erscheint erst nach der richtigen Antwort), ctx = Text für Claude, falls cap Spielbezüge hat */
  const PANELS = [
    { s: 'forge', cap: 'Schmiedin **Resi** erhitzt einen Eisenstab in der Esse. Zweistein schaut zu: Das Eisen wird erst dunkelrot, dann **rot**, **orange**, **gelb** – und am Ende fast **weiß**.',
      say: { who: 'Zweistein', sprite: 'prof', over: ZW, html: 'Warum genau diese Reihenfolge? Und warum glüht nie etwas grün?' } },
    { s: 'thermal', cap: 'Fangen wir kalt an: Ein Eisenstab liegt bei Zimmertemperatur (ca. 293 K) auf dem Amboss. Man sieht ihn nicht leuchten.',
      after: 'Überraschung: **Jeder** Körper strahlt – auch kaltes Eisen und auch du. Bei Zimmertemperatur ist das aber nur **Infrarot** (Wärmestrahlung), das das Auge nicht sieht. Eine Wärmebildkamera macht es sichtbar.',
      q: { m: 'comic', q: 'Strahlt ein Eisenstab bei Zimmertemperatur (ca. 293 K) überhaupt etwas ab?',
        opts: [
          { t: 'Ja, aber nur unsichtbares Infrarot.', ok: true, why: 'Jeder Körper mit einer Temperatur über 0 K strahlt. Bei 293 K liegt praktisch die ganze Strahlung im Infrarot – sichtbar ist davon nichts.' },
          { t: 'Nein, nur glühende Körper strahlen.', why: 'Auch kalte Körper strahlen, nur nicht sichtbar. Genau diese Strahlung misst eine Wärmebildkamera.' },
          { t: 'Ja, schwach rot, man übersieht es bei Tag.', why: 'Bei 293 K ist der sichtbare Anteil verschwindend klein. Sichtbares Glühen beginnt erst bei etwa 800 K, auch im Dunkeln.' }
        ],
        hint: 'Woran erkennt eine Wärmebildkamera einen Menschen im Dunkeln?' } },
    { s: 'spectrum', cap: 'Die Strahlung verteilt sich auf viele **Wellenlängen** $λ$. Trägt man auf, wie viel bei jeder Wellenlänge herauskommt, entsteht eine **Strahlungskurve** mit einem **Maximum**. Sichtbar ist nur das Stück von **380 nm bis 780 nm**: links Violett und Blau, rechts Rot. Kürzere Wellenlängen heißen Ultraviolett (UV), längere Infrarot (IR).',
      say: { who: 'Prof. Gamma', sprite: 'prof', html: 'Merk dir: 1 µm = 1000 nm. Das Sichtbare ist ein schmales Fenster.' } },
    { s: 'redglow', cap: 'Ab etwa **800 K** (ca. 525 °C) beginnt Eisen im Dunkeln sichtbar zu glühen – und zwar **rot**. Das Maximum seiner Strahlungskurve liegt dann noch weit im Infrarot, bei ca. 3,6 µm.',
      after: 'Die Kurve kommt von rechts, vom Infrarot, ins Sichtbare. Am langwelligen Rand liegt Rot – dort ist zuerst genug Strahlung. Nur ein **winziger Ausläufer** reicht ins Sichtbare.',
      q: { m: 'comic', q: 'Warum glüht das Eisen zuerst **rot** und nicht blau?',
        opts: [
          { t: 'Rot grenzt ans Infrarot: Dort reicht die Kurve zuerst ins Sichtbare.', ok: true, why: 'Genau. Das Maximum liegt im Infrarot, rechts vom Sichtbaren. Am langwelligen, roten Rand kommt deshalb zuerst genug Strahlung an.' },
          { t: 'Rotes Licht ist am energiereichsten und wird darum zuerst abgegeben.', why: 'Umgekehrt: Blau liegt am kurzwelligen Ende, am weitesten weg vom Maximum im Infrarot. Dort kommt bei 800 K am wenigsten an.' },
          { t: 'Eisen gibt nur rotes Licht ab, die übrigen Farben kommen vom Feuer.', why: 'Das Glühen ist die Temperaturstrahlung des Eisens selbst. Wird es heißer, kommen Orange, Gelb und Weiß dazu – auch ganz ohne Feuer, etwa bei einer Herdplatte.' }
        ],
        hint: 'Von welcher Seite reicht die Kurve ins sichtbare Fenster?' } },
    { s: 'shift', cap: 'Resi macht das Eisen heißer: von 1000 K auf 1300 K und dann auf 1600 K. Zu sehen ist erst die Kurve bei 1000 K.',
      after: 'Die **ganze Kurve** steigt an: Bei **jeder** Wellenlänge kommt mehr heraus. Gleichzeitig wandert das **Maximum nach links**, zu kürzeren Wellenlängen.',
      q: { m: 'comic', q: 'Was passiert mit dem **Maximum** der Strahlungskurve, wenn die Temperatur steigt?',
        opts: [
          { t: 'Es wird höher und wandert zu kürzeren Wellenlängen.', ok: true, why: 'Genau das zeigen die drei Kurven: Heißer heißt höher und weiter links.' },
          { t: 'Es wird höher und wandert zu längeren Wellenlängen.', why: 'Umgekehrt: Je heißer, desto kürzer die Wellenlänge des Maximums. Darum kommt mit der Temperatur immer mehr Blau dazu.' },
          { t: 'Es wird nur höher und bleibt an derselben Stelle.', why: 'Die Kurve wird höher, aber das Maximum bleibt nicht stehen – es wandert nach links.' }
        ],
        hint: 'Wenn das Eisen heißer wird, kommt Gelb und später Weiß dazu. Was heißt das für die kurzen Wellenlängen?' } },
    { s: 'wien', cap: 'Wilhelm Wien fand 1893 das Gesetz dazu: **Wellenlänge des Maximums mal Temperatur ist konstant.** $λ_{max}·T = 2{,}9·10^{−3}\\,\\text{m·K}$. Je heißer, desto kürzer die Wellenlänge des Maximums.',
      say: { who: 'Einstein', sprite: 'einstein', html: 'Beim Einsetzen: $λ_{max}$ in **Metern**, $T$ in **Kelvin**.' },
      q: { m: 'comic', q: 'Ein Körper wird von 1000 K auf 2000 K erhitzt. Was passiert mit der Wellenlänge $λ_{max}$ seines Strahlungsmaximums?',
        opts: [
          { t: 'Sie halbiert sich, von 2,9 µm auf 1,45 µm.', ok: true, why: '$λ_{max}·T$ ist konstant. Wird $T$ doppelt so groß, muss $λ_{max}$ halb so groß werden: $\\frac{2{,}9·10^{−3}\\,\\text{m·K}}{2000\\,\\text{K}} = 1{,}45·10^{−6}\\,\\text{m}$.' },
          { t: 'Sie verdoppelt sich, von 2,9 µm auf 5,8 µm.', why: 'Das Produkt $λ_{max}·T$ bleibt gleich. Steigt $T$, muss $λ_{max}$ kleiner werden, nicht größer.' },
          { t: 'Sie bleibt gleich, nur die Kurve wird höher.', why: 'Die Kurve wird höher, aber das Maximum wandert auch: $λ_{max} = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{T}$ hängt von $T$ ab.' }
        ],
        hint: 'Produkt konstant: Was passiert mit dem einen Faktor, wenn der andere doppelt so groß wird?' } },
    { s: 'white', cap: 'Bei **Weißglut** (ca. 1300 °C, das sind ca. 1600 K) ist das Eisen so hell, dass es fast weiß wirkt. Kurz darauf (bei ca. 1800 K) schmilzt es.',
      after: 'Das Maximum liegt immer noch im **Infrarot**. Den Farbeindruck macht nur das **sichtbare Stück** der Kurve. Fast weiß wirkt das Eisen, weil es so hell ist: In der dunklen Schmiede gewöhnt sich das Auge an das grelle Glühen.',
      q: { m: 'comic', q: 'Weißglühendes Eisen hat etwa 1600 K. Wo liegt das Maximum seiner Strahlungskurve?',
        opts: [
          { t: 'Immer noch im Infrarot, bei ca. 1,8 µm.', ok: true, why: '$λ_{max} = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{1600\\,\\text{K}} ≈ 1{,}8·10^{−6}\\,\\text{m}$ – Infrarot. Den Farbeindruck macht nur das **sichtbare Stück** der Kurve, nicht das Maximum.' },
          { t: 'Im Gelben, bei ca. 580 nm – darum gelblich.', why: 'Für ein Maximum bei 580 nm bräuchte man $T = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{5{,}8·10^{−7}\\,\\text{m}} = 5000\\,\\text{K}$. Eisen ist da längst geschmolzen.' },
          { t: 'Im Blauen, bei ca. 450 nm – darum weißlich.', why: 'Das bräuchte rund 6400 K. Bei 1600 K liegt das Maximum noch weit rechts vom Sichtbaren, im Infrarot.' }
        ],
        hint: 'Rechne: $λ_{max} = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{T}$.' } },
    { s: 'sun', cap: 'Die Sonne hat an der Oberfläche etwa **5800 K**. Ihr Maximum liegt bei $λ_{max} = \\frac{2{,}9·10^{−3}\\,\\text{m·K}}{5800\\,\\text{K}} = 5·10^{−7}\\,\\text{m} = 500\\,\\text{nm}$, also im Blaugrünen.',
      after: 'Im Weltall ist Sonnenlicht **weiß**: Rot, Grün und Blau kommen alle kräftig an. Neben der Sonne wirkt sogar weißglühendes Eisen noch orange – ihm fehlt viel Blau.',
      q: { m: 'comic', q: 'Das Strahlungsmaximum der Sonne liegt bei 500 nm (blaugrün). Welche Farbe hat ihr Licht, im Weltall gesehen?',
        opts: [
          { t: 'Weiß – alle sichtbaren Farben sind kräftig vertreten.', ok: true, why: 'Die Kurve ist um das Maximum herum breit: Rot, Grün und Blau kommen alle kräftig an, die Mischung ist Weiß. Gelblich wirkt die Sonne bei uns, weil die Luft Blau herausstreut.' },
          { t: 'Blaugrün – genau dort liegt ja das Maximum der Kurve.', why: 'Das ist die Falle „Wien sagt die Farbe“. Das Maximum ist nur ein Punkt der Kurve; links und rechts davon ist fast genauso viel Strahlung.' },
          { t: 'Gelb – die Sonne ist schließlich ein gelber Stern.', why: 'Im Weltall ist Sonnenlicht weiß. Gelblich wirkt die Sonne erst durch die Atmosphäre, die blaues Licht herausstreut.' }
        ],
        hint: 'Schau, wie viel Strahlung im ganzen sichtbaren Fenster ankommt – nicht nur am Maximum.' } },
    { s: 'stars', cap: 'Darum gibt es **keine grünen Sterne**: Liegt das Maximum im Grünen, strahlt ein Stern auch Rot und Blau kräftig ab – das Auge sieht Weiß. Am Nachthimmel gibt es aber rötliche und bläuliche Sterne, zum Beispiel im Orion.',
      after: 'Kühle Sterne wirken **rötlich**, heiße **bläulich-weiß**. Die Farben im Bild sind aus der Strahlungskurve berechnet.',
      q: { m: 'comic', q: 'Beteigeuze leuchtet rötlich, Rigel bläulich-weiß. Welcher der beiden Sterne hat die heißere Oberfläche?',
        opts: [
          { t: 'Rigel, der bläulich-weiße.', ok: true, why: 'Bläulich heißt: Das Maximum liegt bei kurzen Wellenlängen, also ist $T$ hoch. Rigel hat ca. 12 000 K, Beteigeuze ca. 3600 K.' },
          { t: 'Beteigeuze, der rötliche.', why: 'Das ist die Falle „rote Sterne sind heißer“: Im Alltag steht Rot für heiß (Wasserhahn). Bei glühenden Körpern ist Rot aber die kühlste Glühfarbe.' },
          { t: 'Beide gleich, die Farbe sagt nichts über $T$.', why: 'Die Farbe hängt direkt an der Temperatur: Je heißer, desto weiter links liegt das Maximum und desto bläulicher wirkt die Mischung.' }
        ],
        hint: 'Rot ist die erste, kühlste Glühfarbe.' } },
    { s: 'units', cap: 'Rechnen mit Wien: $λ_{max}$ immer in **m**, $T$ immer in **K**. Resi misst die Temperatur ihres Eisens aber in °C. Kelvin und Celsius haben gleich große Schritte, aber verschiedene Nullpunkte: **0 °C = 273 K** (genau 273,15 K).',
      q: { m: 'comic', q: 'Resis Eisen hat 1227 °C. Welche Temperatur setzt du in das Wien’sche Gesetz ein?',
        opts: [
          { t: '1500 K', ok: true, why: '$T$ in K = Temperatur in °C + 273: $1227 + 273 = 1500\\,\\text{K}$.' },
          { t: '1227 K', why: 'Ohne Umrechnen wäre $λ_{max}$ um gut 20 % zu groß. Wien braucht die absolute Temperatur in Kelvin: 1227 °C + 273 = 1500 K.' },
          { t: '954 K', why: 'Das wäre 1227 − 273, die falsche Richtung. In Kelvin ist die Zahl immer größer als in °C.' }
        ],
        hint: '0 °C = 273 K.' } },
    { s: 'hrd', cap: 'Die Farbe verrät die **Temperatur**. Aber zwei gleich heiße Sterne können völlig verschieden hell sein! Darum tragen Astronominnen und Astronomen **Temperatur** und **Leuchtkraft** gemeinsam auf: im **Hertzsprung-Russell-Diagramm** (HRD). Achtung, die Temperatur nimmt dort nach **rechts ab**.',
      after: 'Sirius B steht **links unten**: heiß, aber sehr lichtschwach. Solche Sterne heißen **Weiße Zwerge**.',
      q: { m: 'comic', q: 'Sirius B ist sehr heiß (ca. 25 000 K), hat aber nur etwa 1/40 der Leuchtkraft der Sonne. Wo steht er im HRD?',
        opts: [
          { t: 'Links unten: heiß, aber sehr lichtschwach.', ok: true, why: 'Heiß heißt im HRD links, lichtschwach heißt unten. Sirius B ist ein Weißer Zwerg.' },
          { t: 'Rechts unten: lichtschwache Sterne sind kühl.', why: 'Rechts stehen die kühlen Sterne. Sirius B ist mit ca. 25 000 K aber viel heißer als die Sonne – er gehört nach links.' },
          { t: 'Links oben: so heiße Sterne leuchten stark.', why: 'Oben stehen die leuchtkräftigsten Sterne. Sirius B hat nur 1/40 der Leuchtkraft der Sonne – er steht weit unten.' }
        ],
        hint: 'Heiß: links oder rechts? Lichtschwächer als die Sonne: oben oder unten?' } },
    { s: 'night', cap: 'Zum Mitnehmen: **Je heißer, desto kürzer die Wellenlänge des Strahlungsmaximums.** Die Farbe kommt vom sichtbaren Stück der Kurve. Und erinnerst du dich an Welt 1? Egal ob rot oder blau: Jedes Sternlicht kommt mit $c$ bei uns an. Was wir sehen, ist dabei Vergangenheit – das Licht von Beteigeuze ist rund 550 Jahre alt (die Entfernung ist unsicher: grob 500 bis 650 Lichtjahre).',
      ctx: 'Zusammenfassung: Je heißer ein Körper, desto kürzer die Wellenlänge seines Strahlungsmaximums. Die Farbe kommt vom sichtbaren Stück der Strahlungskurve. Jedes Sternlicht, ob rot oder blau, kommt mit der Lichtgeschwindigkeit c bei uns an; das Licht von Beteigeuze ist rund 550 Jahre alt (Entfernung grob 500 bis 650 Lichtjahre).',
      say: { who: 'Einstein', sprite: 'einstein', html: 'Die Farbe verrät die Temperatur. Wie schnell sich ein Stern bewegt, verraten dagegen die verschobenen Spektrallinien – Rot- und Blauverschiebung, Welt 5.' } }
  ];

  registerMode('w7', 'comic', (root, ctx) => {
    let idx = 0, mistakes = 0, ended = false; // nach dem Abschluss nichts mehr speichern
    const solved = new Set();
    const saved = Store.data.parts['w7/comic'] || {};
    const triesLog = saved.tries && typeof saved.tries === 'object' ? Object.assign({}, saved.tries) : {};
    // Zwischenstand (auch bei einer Wiederholung). Nach dem Abschluss ist er leer.
    if (Number.isInteger(saved.page) && saved.page > 0 && saved.page < PANELS.length) idx = saved.page;
    if (Number.isFinite(saved.mistakes)) mistakes = Math.max(0, saved.mistakes);
    if (Array.isArray(saved.solved)) saved.solved.forEach(i => { if (PANELS[i] && PANELS[i].q) solved.add(i); });

    const stage = h('div', { class: 'comic' });
    const nav = h('div', { class: 'comic-nav' });
    const prev = h('button', { class: 'btn', 'aria-label': 'Vorheriges Bild' }, '←');
    const next = h('button', { class: 'btn primary' }, 'Weiter →');
    const count = h('div', { class: 'comic-count pixel' });
    nav.append(prev, count, next);
    root.append(stage, nav, h('p', { class: 'kbd-hint center' }, 'Tippen oder Pfeiltasten.'));

    function persist() {
      if (ended) return;
      Store.data.parts['w7/comic'] = { page: idx, solved: [...solved], mistakes, tries: triesLog };
      Store.save();
    }
    const sayEl = say => (say ? profSays(say.html, { scale: 2, who: say.who, sprite: say.sprite, over: say.over }) : null);

    /* Szene zeichnet sich: erst Umrisse (kk-draw, gestaffelt), dann Füllflächen (kk-fill). Reine Deko auf den vorhandenen Elementen. */
    function drawIn(scene) {
      if (typeof Fx !== 'undefined' && !Fx.on()) return;
      let i = 0;
      for (const el of scene.querySelectorAll('svg path, svg line, svg polyline, svg polygon, svg circle, svg rect')) {
        const c = el.getAttribute('class') || '', tag = el.tagName.toLowerCase();
        if (/fl-star|fl-space|w7-visband|w7-core|\bkk-/.test(c) || el.closest('.w7-hrd-mini, defs, pattern, filter, clipPath')) continue;
        if (/\bst-/.test(c) && tag !== 'rect') {
          el.setAttribute('pathLength', '1'); el.classList.add('kk-draw'); el.style.setProperty('--d', Math.min(i++, 14) * 70 + 'ms');
        } else if (/\bfl-/.test(c) || el.hasAttribute('fill')) { el.classList.add('kk-fill'); el.style.setProperty('--d', Math.min(i, 14) * 40 + 'ms'); }
      }
    }
    function show(dir = 0) {
      const P = PANELS[idx];
      const d = solved.has(idx);
      // Ohne Frage-Karte bekommt Claude nur den Bildtext (keine Bildnummer: Claude kennt das Spiel nicht)
      ctx.setHelp({ task: P.ctx || plain(P.cap) + (P.after && d ? ' ' + plain(P.after) : ''), answer: '', feedback: '', values: {} });
      stage.innerHTML = '';
      const after = h('div', { class: 'cap w7-after', html: rich(P.after || ''), hidden: !(P.after && d) });
      const scene = h('div', { class: 'scene', html: SCENES[P.s](d) });
      const panel = h('article', { class: 'panel' + (dir ? (dir > 0 ? ' in-r' : ' in-l') : '') },
        h('div', { class: 'cap', html: rich(P.cap) }), scene, after, sayEl(P.say));
      if (P.q) {
        // Die Aufgabe für Claude: Bildtext vor der Frage (Situation) und die Frage selbst
        const task = plain(P.cap) + ' Frage: ' + plain(P.q.q);
        const card = mcq({
          q: P.q.q, label: 'Vorhersage', opts: P.q.opts, hint: P.q.hint, compact: true, task, done: d,
          onDone: () => {
            solved.add(idx);
            triesLog[idx] = W7.triesOf(card);
            persist();
            // Jetzt erst die Auflösung: Bild und Text danach
            scene.innerHTML = SCENES[P.s](true);
            drawIn(scene); W7.fit(scene.querySelector('.w7-hrd-mini'));
            if (P.after) { after.hidden = false; after.classList.add('w7-unfold'); }
            Sound.play('w7Aha');
            ctx.setHelp({ task: plain(P.cap) + (P.after ? ' ' + plain(P.after) : '') });
            updateNav();
          }
        });
        askCtx(card, { lab: false }, false);
        if (d && Array.isArray(triesLog[idx]) && triesLog[idx].length) askCtx(card, { tries: triesLog[idx] }, false);
        if (!d) liveMiss(card, m => { mistakes += m; persist(); });
        panel.append(h('div', { class: 'cq' }, card));
      }
      stage.append(panel);
      if (!d) drawIn(scene);
      W7.fit(scene.querySelector('.w7-hrd-mini'));
      updateNav();
      persist();
    }
    function updateNav() {
      const P = PANELS[idx];
      count.textContent = `${idx + 1} / ${PANELS.length}`;
      prev.disabled = idx === 0;
      const blocked = P.q && !solved.has(idx);
      next.disabled = !!blocked;
      next.textContent = blocked ? 'Erst Frage lösen' : (idx === PANELS.length - 1 ? 'Comic abschließen' : 'Weiter →');
    }
    function go(d) {
      if (d > 0) {
        if (next.disabled) return; // auch nach dem Abschluss („Hier bleiben“) weiter blättern bzw. erneut abschließen
        if (idx === PANELS.length - 1) {
          ended = true;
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
      if (Overlay.stack.length) return; // Dialog offen (Frag Claude, Formelheft …): dahinter nicht blättern
      if (e.target.closest && e.target.closest('input, textarea')) return;
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    show(0);
    return () => document.removeEventListener('keydown', onKey);
  });

  W7.data.comic = PANELS;
  W7.data.comicScenes = SCENES;

  /* Wiederholung (Welt 10): die Vorhersage-Fragen, die man ohne das Bild versteht.
     Nicht dabei: shift („Genau das zeigen die drei Kurven“ verweist auf das Bild). */
  const NOT_ALONE = new Set(['shift']);
  if (typeof registerReview === 'function') registerReview('w7', { mcq: PANELS.filter(p => p.q && !NOT_ALONE.has(p.s)).map(p => p.q) });
})();
