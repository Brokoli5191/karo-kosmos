'use strict';
/* =====================================================================
   Welt 2 · Modus 1: Comic „Zweistein hat’s eilig“
   Panels zum Durchtippen, dazwischen Vorhersage-Fragen.
   ===================================================================== */
(() => {
  const spr = (name, x, y, s = 3, extra = '', over = null) => {
    const i = Sprites.info(name, over);
    return `<image href="${i.url}" x="${x}" y="${y}" width="${i.w * s}" height="${i.h * s}" class="pxi" ${extra}/>`;
  };
  const txt = (x, y, t, cls = 'svt', extra = '') => `<text x="${x}" y="${y}" class="${cls}" ${extra}>${t}</text>`;
  const arrow = (x1, y1, x2, y2, cls = 'st-ink') => {
    const a = Math.atan2(y2 - y1, x2 - x1), L = 8;
    const p1 = [x2 - L * Math.cos(a - .45), y2 - L * Math.sin(a - .45)], p2 = [x2 - L * Math.cos(a + .45), y2 - L * Math.sin(a + .45)];
    return `<g class="${cls}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><polyline points="${p1} ${x2},${y2} ${p2}"/></g>`;
  };
  /* Hintergrundkritzel (Zahnräder, Uhren): eigene Ebene, bewegt sich langsamer als der Vordergrund (Parallaxe) */
  const doodles = k => {
    const gear = (x, y, r) => `<g transform="translate(${x} ${y})"><circle r="${r}" stroke-width="${Math.round(r / 3)}" stroke-dasharray="${(r * .5).toFixed(1)} ${(r * .5).toFixed(1)}" fill="none"/><circle r="${r * .6}" fill="none" stroke-width="1.4"/></g>`;
    const clock = (x, y, r) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="none" stroke-width="1.6"/><path d="M0 0V${-r * .6}M0 0L${r * .45} ${r * .2}" stroke-width="1.6" fill="none"/></g>`;
    const set = [[gear, 292, 22, 14, 4, 26, 11], [clock, 300, 150, 12, 20, 150, 10], [clock, 22, 26, 11, 296, 160, 12], [gear, 24, 156, 13, 290, 28, 12]][k % 4];
    return `<g class="w2-bg" aria-hidden="true">${set[0](set[1], set[2], set[3])}${(k % 2 ? gear : clock)(set[4] + 8, set[5], set[6])}</g>`;
  };
  let sceneNo = 0;
  const wrap = inner => `<svg viewBox="0 0 320 180" class="scene-svg" role="img" aria-hidden="true">${doodles(sceneNo++)}<g class="w2-fg">${inner}</g>` +
    `<rect x="1.5" y="1.5" width="317" height="177" rx="3" pathLength="1" class="kk-draw st-ink w2-frame" fill="none"/></svg>`;
  /* Speedlines hinter einem schnellen Objekt (reine Deko, fließen nach links) */
  const speed = (x, y, n = 3, len = 26) => `<g class="w2-speed st-ink2 thin">${Array.from({ length: n }, (_, i) => `<line x1="${x}" y1="${y + i * 9}" x2="${x - len + i * 5}" y2="${y + i * 9}" style="--i:${i}"/>`).join('')}</g>`;

  /* Lichtuhr: Spiegel oben/unten, Photon dazwischen */
  const lightClock = (x, y, w, hgt, { phase = .35, tilt = 0, beams = false, animate = false } = {}) => {
    const cx = x + w / 2;
    const py = y + hgt * (1 - phase);
    let out = `<g transform="rotate(${tilt} ${cx} ${y + hgt / 2})">
      <rect x="${x}" y="${y}" width="${w}" height="${hgt}" rx="4" class="fl-sheet st-text" stroke-width="2"/>
      <line x1="${x + 6}" y1="${y}" x2="${x + w - 6}" y2="${y}" class="st-ink thick"/>
      <line x1="${x + 6}" y1="${y + hgt}" x2="${x + w - 6}" y2="${y + hgt}" class="st-ink thick"/>`;
    if (beams) {
      out += `<line x1="${cx}" y1="${y}" x2="${cx}" y2="${y + hgt}" class="st-beam dash thin"/>`;
    }
    if (animate) {
      // Deko: Photon läuft zwischen den Spiegeln hin und her, drei verblassende Kopien als Schweif
      const a = (y + hgt - 6) - py, b = (y + 6) - py;
      for (let i = 3; i >= 1; i--) out += `<circle cx="${cx}" cy="${py}" r="${4.5 - i * .8}" class="fl-beam w2-photon" style="--a:${a}px;--b:${b}px;--i:${i};opacity:${(.5 - i * .1).toFixed(2)}"/>`;
      out += `<circle cx="${cx}" cy="${py}" r="4.5" class="fl-beam st-text w2-photon" style="--a:${a}px;--b:${b}px;--i:0" stroke-width="1.4"/>`;
    } else out += `<circle cx="${cx}" cy="${py}" r="4.5" class="fl-beam st-text" stroke-width="1.4"/>`;
    out += `</g>`;
    return out;
  };

  const SCENES = {
    title: () => wrap(`
      <g filter="url(#wobble2)">
        <path d="M20 130 q30 -18 60 0 t60 0 t60 0" class="st-ink2 dash" fill="none"/>
        ${arrow(22, 150, 120, 150, 'st-red thick')}
      </g>
      ${speed(176, 52, 3, 30)}<g transform="rotate(8 205 82)">${spr('rocket', 176, 40, 4)}</g>
      ${lightClock(238, 46, 34, 58, { phase: .6, tilt: -8, beams: true })}
      ${spr('einstein', 12, 72, 4)}
      ${spr('prof', 82, 92, 3, '', { h: '#ffd43b', H: '#dfa000' })}
      ${txt(20, 62, 'Einstein', 'svt ink')}
      ${txt(86, 86, 'Zweistein', 'svt ink')}
      ${txt(20, 170, 'Eine Uhr aus Licht. Und eine Menge Ärger.', 'svt tiny')}
    `),
    constc: () => wrap(`
      ${spr('lamp', 12, 82, 3)}
      ${arrow(74, 108, 142, 108, 'st-beam thick')}
      ${txt(78, 96, 'c', 'svm big')}
      <g transform="rotate(0 210 80)">${spr('rocket', 204, 44, 3)}</g>
      ${arrow(246, 80, 306, 80, 'st-beam thick')}
      ${txt(256, 68, 'c', 'svm big')}
      ${txt(18, 40, 'Lampe ruht', 'svt')}
      ${txt(210, 34, 'Rakete 0,5 c', 'svt')}
      ${txt(20, 152, 'Beide messen für dasselbe Licht: c = 3·10⁸ m/s.', 'svt')}
      ${txt(20, 170, 'Nicht c + v, nicht c − v. Postulat 2.', 'svt tiny red')}
    `),
    clock: () => wrap(`
      ${lightClock(112, 18, 96, 132, { phase: .52, beams: true, animate: true })}
      <line x1="222" y1="18" x2="222" y2="150" class="st-red"/>
      <line x1="226" y1="24" x2="226" y2="144" class="st-red thin"/>
      ${txt(232, 88, 'd', 'svm big red')}
      ${txt(20, 40, 'Spiegel', 'svt')}
      ${txt(20, 146, 'Spiegel', 'svt')}
      ${txt(48, 172, '1 Tick = einmal d', 'svt ink')}
      ${txt(122, 172, 'Photon', 'svt tiny')}
      ${arrow(160, 172, 160, 120, 'st-beam')}
    `),
    rs1: () => wrap(`
      ${lightClock(26, 26, 76, 116, { phase: .45, beams: true, animate: true })}
      ${txt(12, 162, 'Zweisteins System: Uhr ruht', 'svt')}
      <circle cx="222" cy="80" r="34" class="fl-sheet st-ink" fill="none" stroke-width="3"/>
      <line x1="222" y1="80" x2="222" y2="56" class="st-ink thick"/>
      <line x1="222" y1="80" x2="242" y2="92" class="st-ink thick"/>
      ${txt(206, 148, 'Δt′ = d / c', 'svm big')}
      ${txt(180, 172, 'beide Ticks am selben Ort', 'svt tiny ink')}
      ${arrow(112, 84, 180, 84, 'st-red')}
    `),
    rs2: () => wrap(`
      <rect x="10" y="30" width="300" height="110" class="fl-paper-veil"/>
      <line x1="18" y1="132" x2="302" y2="132" class="st-text dash"/>
      <g transform="translate(86 0)">
        ${lightClock(76, 36, 58, 96, { phase: .55, tilt: 0 })}
      </g>
      <g opacity=".35">
        ${lightClock(220, 36, 58, 96, { phase: .55 })}
      </g>
      <line x1="105" y1="132" x2="249" y2="132" class="st-red thick"/>
      ${txt(168, 150, 's = v·Δt″', 'svm red')}
      <line x1="134" y1="36" x2="278" y2="84" pathLength="1" class="st-beam thick kk-draw" style="--d:300ms"/>
      <line x1="134" y1="36" x2="134" y2="132" class="st-ink dash thin"/>
      ${txt(106, 96, 'd', 'svm')}
      ${txt(214, 70, 'e = c·Δt″', 'svm')}
      ${txt(18, 24, 'Für Einstein fliegt die Uhr vorbei', 'svt ink')}
      ${arrow(280, 112, 250, 112, 'st-text')}
      ${txt(268, 108, 'v', 'svm')}
    `),
    pyth: () => wrap(`
      <polygon points="46,146 258,146 46,38" class="fl-water" opacity=".28"/>
      <line x1="46" y1="146" x2="258" y2="146" pathLength="1" class="st-red thick kk-draw" style="--d:300ms"/>
      <line x1="46" y1="146" x2="46" y2="38" pathLength="1" class="st-ink thick kk-draw" style="--d:700ms"/>
      <line x1="46" y1="38" x2="258" y2="146" pathLength="1" class="st-beam thick kk-draw" style="--d:1100ms"/>
      <rect x="46" y="132" width="14" height="14" class="st-text" fill="none"/>
      ${txt(146, 168, 's = v·Δt″', 'svm red')}
      ${txt(18, 96, 'd', 'svm big')}
      ${txt(150, 78, 'e = c·Δt″', 'svm big')}
      ${txt(84, 30, 'd² = e² − s²', 'svm big ink')}
      ${txt(88, 52, 'Nicht d = e² − s²!', 'svt tiny red')}
    `),
    algebra: () => wrap(`
      <rect x="18" y="16" width="284" height="148" class="fl-note st-text" stroke-width="2"/>
      ${txt(30, 44, '(c·Δt′)² = (c·Δt″)² − (v·Δt″)²', 'svm')}
      ${txt(30, 76, 'c²·Δt′² = Δt″²·(c² − v²)', 'svm')}
      ${txt(248, 78, '| : c²', 'svt red')}
      ${txt(30, 108, 'Δt′² = Δt″²·(1 − v²/c²)', 'svm')}
      ${txt(248, 110, '| √', 'svt red')}
      ${txt(30, 140, 'Δt′ = Δt″·√(1 − v²/c²)', 'svm ink')}
      ${txt(30, 158, 'Die Schritte stehen auch im Herleitungs-Puzzle.', 'svt tiny')}
    `),
    result: () => wrap(`
      <g filter="url(#wobble2)">
        <rect x="16" y="30" width="288" height="62" class="fl-sheet st-ink" fill="none" stroke-width="3" rx="4"/>
        <rect x="16" y="104" width="288" height="48" class="fl-note" rx="4"/>
      </g>
      ${txt(30, 58, 'Δt″ = Δt′ ·', 'svm big')}
      ${txt(218, 56, '1', 'svm big')}
      <line x1="214" y1="64" x2="252" y2="64" class="st-text"/>
      ${txt(204, 86, '√(1 − v²/c²)', 'svm')}
      ${txt(30, 134, 'Δt″ = Δt′ · γ', 'svm big ink')}
      ${txt(30, 158, 'Die bewegte Uhr tickt langsamer.', 'svt ink')}
      ${spr('prof', 246, 108, 2, '', { h: '#ffd43b', H: '#dfa000' })}
      ${txt(170, 62, '= γ', 'svm big red')}
    `),
    bridge: () => wrap(`
      ${txt(20, 28, 'Mitschrift', 'svt tiny')}
      ${txt(20, 58, 'Δt″ = Δt′·γ', 'svm big')}
      ${arrow(156, 58, 188, 58, 'st-text')}
      ${txt(196, 28, 'Formelheft', 'svt tiny')}
      ${txt(196, 58, 'Δt = γ·Δt₀', 'svm big')}
      <rect x="24" y="86" width="272" height="66" class="fl-note" rx="3" transform="rotate(-1 160 119)"/>
      ${txt(34, 112, 'Δt₀ = Δt′ = Eigenzeit', 'svm ink')}
      ${txt(34, 136, 'Uhr im eigenen Ruhesystem, beide Ticks am selben Ort.', 'svt tiny')}
      ${txt(34, 150, 'Sie ist immer die kleinste gemessene Zeit.', 'svt tiny red')}
      ${txt(14, 174, 'Für wen sich die Uhr bewegt, der misst länger.', 'svt ink')}
    `),
    limits: () => {
      // Maßstäblich: x = 40 + 200·(v/c), y = 144 − 38·(γ − 1); Asymptote bei v/c = 1 (x = 240)
      const X = b => 40 + b * 200, Y = g => 144 - (g - 1) * 38;
      const pts = [];
      for (let b = 0; b <= .9685; b += .0055) pts.push(`${X(b).toFixed(1)},${Y(1 / Math.sqrt(1 - b * b)).toFixed(1)}`);
      return wrap(`
      <line x1="40" y1="144" x2="286" y2="144" class="st-text"/>
      <line x1="40" y1="144" x2="40" y2="22" class="st-text"/>
      <line x1="240" y1="22" x2="240" y2="144" class="st-red dash thin"/>
      <line x1="${X(.6)}" y1="141" x2="${X(.6)}" y2="148" class="st-text"/>
      <polyline points="${pts.join(' ')}" pathLength="1" fill="none" class="st-red thick kk-draw" style="--d:300ms"/>
      ${txt(20, 20, 'γ', 'svm big')}
      ${txt(266, 160, 'v/c', 'svt')}
      ${txt(36, 160, '0', 'svt')}
      ${txt(X(.6) - 9, 160, '0,6', 'svt')}
      ${txt(236, 160, '1', 'svt')}
      ${txt(48, 134, 'γ = 1', 'svm')}
      ${txt(96, 122, 'γ = 1,25', 'svm')}
      ${txt(246, 40, 'γ → ∞', 'svm red')}
      ${txt(16, 174, 'γ ≥ 1. Bei v = c Division durch 0; für v > c keine reelle Zahl.', 'svt tiny')}
      <circle cx="40" cy="144" r="4" class="fl-ink"/>
      <circle cx="${X(.6)}" cy="${Y(1.25)}" r="4" class="fl-ink"/>
      <circle cx="240" cy="144" r="4" class="fl-red"/>
    `);
    },
    everyclock: () => wrap(`
      <g filter="url(#wobble2)">
        <circle cx="66" cy="82" r="34" class="fl-red" opacity=".85"/>
        <path d="M66 106 q-18 -18 -8 -30 q8 -10 8 2 q0 -12 8 -2 q10 12 -8 30z" class="fl-sheet"/>
      </g>
      <circle cx="166" cy="82" r="38" class="st-ink" fill="none" stroke-width="2"/>
      <circle cx="166" cy="82" r="19" class="st-ink" fill="none" stroke-width="2"/>
      <circle cx="166" cy="82" r="5" class="fl-red"/>
      ${[0, 60, 120, 180, 240, 300].map((a, k) => {
        const r1 = 24, r2 = 31, rad = a * Math.PI / 180;
        return `<line x1="${166 + r1 * Math.cos(rad)}" y1="${82 + r1 * Math.sin(rad)}" x2="${166 + r2 * Math.cos(rad)}" y2="${82 + r2 * Math.sin(rad)}" class="st-ink"/>`;
      }).join('')}
      ${spr('muon', 250, 52, 4)}
      ${txt(38, 142, 'Herz', 'svt')}
      ${txt(140, 142, 'Atomuhr', 'svt')}
      ${txt(238, 142, 'Myon', 'svt')}
      ${txt(20, 170, 'Alle Uhren gleich? Sonst könnte man die eigene Bewegung feststellen.', 'svt tiny')}
    `),
    symmetry: () => wrap(`
      <rect x="0" y="0" width="320" height="180" class="fl-space"/>
      ${Array.from({ length: 26 }, (_, k) => `<rect x="${(k * 67) % 320}" y="${(k * 41) % 180}" width="2" height="2" class="fl-star"/>`).join('')}
      <g transform="rotate(90 70 90)">${spr('rocket', 54, 40, 3)}</g>
      <g transform="rotate(-90 250 90)">${spr('rocket', 234, 40, 3)}</g>
      <g filter="url(#wobble2)">
        <rect x="104" y="56" width="112" height="68" class="fl-note" rx="4"/>
        <line x1="160" y1="64" x2="160" y2="116" class="st-text"/>
      </g>
      ${txt(112, 78, 'A: B ist langsam', 'svt')}
      ${txt(112, 104, 'B: A ist langsam', 'svt')}
      ${txt(112, 120, 'Beide haben recht.', 'svt tiny red')}
      ${txt(20, 162, 'Aufgelöst in Welt 3 (Gleichzeitigkeit) und Welt 4 (Zwillinge).', 'svt light tiny')}
    `),
    length: () => wrap(`
      <line x1="10" y1="126" x2="310" y2="126" class="st-text thick"/>
      ${speed(26, 80, 4, 20)}
      <g filter="url(#wobble2)">
        <rect x="26" y="76" width="236" height="38" rx="6" class="fl-sheet st-ink" fill="none" stroke-width="2.6"/>
        <rect x="34" y="86" width="52" height="18" rx="2" class="fl-water"/>
        <rect x="94" y="86" width="52" height="18" rx="2" class="fl-water"/>
        <rect x="154" y="86" width="52" height="18" rx="2" class="fl-water"/>
        <rect x="214" y="86" width="30" height="18" rx="2" class="fl-water"/>
        ${[50, 120, 190, 260].map(x => `<circle cx="${x}" cy="118" r="7" class="fl-ink"/>`).join('')}
        <rect x="190" y="44" width="68" height="24" rx="4" class="fl-sheet st-red" fill="none" stroke-width="2.4"/>
      </g>
      ${txt(26, 62, 'L₀ (eigen) = 300 m', 'svm')}
      ${txt(188, 36, 'L = L₀/γ', 'svm red')}
      ${txt(16, 156, 'Für den Bahnsteig ist der Zug in Bewegungsrichtung kürzer.', 'svt')}
      ${txt(16, 172, 'Quer zur Bewegung ändert sich nichts.', 'svt tiny')}
      ${arrow(276, 110, 302, 110, 'st-red')}
    `)
  };

  const PANELS = [
    { s: 'title', cap: 'Zweistein hat eine **Lichtuhr** gebaut. Damit will er beweisen: Zeit vergeht für alle gleich – egal wie schnell man fliegt.',
      say: { who: 'Zweistein', sprite: 'prof', over: { h: '#ffd43b', H: '#dfa000' }, html: 'Eine Uhr, die nur aus Licht und Spiegeln besteht. Perfekter geht’s nicht!' } },
    { s: 'constc', cap: 'Erinnerung aus Welt 1: **Postulat 2**. Licht ist im Vakuum immer mit $c$ unterwegs – unabhängig von Quelle und Beobachter.',
      q: { q: 'Zweistein fliegt mit $0{,}5\\,c$ auf Einstein zu und leuchtet mit einer Lampe nach vorne, also zu Einstein. Mit welcher Geschwindigkeit misst Einstein das ankommende Licht?',
        opts: [
          { t: '$c$', ok: true, why: 'Genau: Die Geschwindigkeit der Quelle addiert sich nicht. Postulat 2.' },
          { t: '$1{,}5\\,c$', why: 'Das wäre klassische Addition $c + v$. Sie gilt für Licht nicht.' },
          { t: '$0{,}5\\,c$', why: 'Die Raketengeschwindigkeit überträgt sich nicht aufs Licht.' }
        ],
        hint: 'Lies Postulat 2 nochmal: unabhängig von der Bewegung der Quelle.' } },
    { s: 'clock', cap: 'Die **Lichtuhr**: Ein Photon läuft zwischen zwei Spiegeln im Abstand $d$ hin und her. Jedes Auftreffen auf einen Spiegel ist ein **Tick**. 1 Tick = einmal die Strecke $d$.',
      q: { q: 'Die Uhr ruht. Wie lange dauert **ein** Tick? (Diese Zeit heißt $Δt\'$.)',
        task: 'Lichtuhr: Ein Photon läuft zwischen zwei Spiegeln im Abstand d hin und her. Jedes Auftreffen auf einen Spiegel ist ein Tick, ein Tick ist also einmal die Strecke d. Die Uhr ruht. Wie lange dauert ein Tick (diese Zeit heißt Δt′)?',
        opts: [
          { t: '$Δt\' = \\frac{d}{c}$', ok: true, why: 'Ein Weg $d$ mit Geschwindigkeit $c$: $Δt = \\frac{\\text{Weg}}{\\text{Geschwindigkeit}} = \\frac{d}{c}$.' },
          { t: '$Δt\' = \\frac{2d}{c}$', why: 'Das wäre ein **ganzer** Hin-und-Rück-Weg. Ein Tick ist nur einmal $d$.' },
          { t: '$Δt\' = \\frac{c}{d}$', why: 'Gestürzt: Zeit ist Weg durch Geschwindigkeit, nicht Geschwindigkeit durch Weg.' }
        ],
        hint: 'Ein Tick = einmal von einem Spiegel zum anderen.' } },
    { s: 'rs1', cap: 'Wie in der Mitschrift: **RS1** und **RS2** sind zwei Raumschiffe, jedes ist ein eigenes Bezugssystem. Zweistein reist **mit** der Uhr in **RS1**. In seinem System (dem **Ruhesystem** der Uhr) ruht die Uhr, zwei aufeinanderfolgende Ticks passieren am **selben Ort**. Diese Zeit heißt **Eigenzeit** $Δt\' = \\frac{d}{c}$.',
      say: { who: 'Einstein', sprite: 'einstein', html: 'Wenn du die Uhr fliegen siehst, misst du etwas anderes.' },
      q: { q: 'Warum ist $Δt\' = \\frac{d}{c}$ die Eigenzeit?',
        task: 'Lichtuhr mit Spiegelabstand d (ein Tick: Das Photon läuft einmal von einem Spiegel zum anderen). Zweistein reist mit der Uhr in seinem Raumschiff RS1. In seinem System ruht die Uhr, ein Tick dauert Δt′ = d/c. Warum ist Δt′ die Eigenzeit?',
        opts: [
          { t: 'Weil beide Ticks am selben Ort in Zweisteins System passieren.', ok: true, why: 'Eigenzeit misst die Uhr in ihrem eigenen Ruhesystem. Beide Ereignisse (Tick 1, Tick 2) haben denselben Ort.' },
          { t: 'Weil die Uhr aus Licht besteht und Licht immer mit $c$ läuft.', why: 'Das ist zwar richtig, aber nicht der Grund. Entscheidend ist: Die Uhr ruht im eigenen System, beide Ticks am selben Ort.' },
          { t: 'Weil Zweistein sich schneller bewegt als Einstein und deshalb genauer misst.', why: 'Zweistein bewegt sich relativ zu Einstein, aber **nicht** relativ zu seiner Uhr. In seinem System ruht sie.' }
        ],
        hint: 'Eigenzeit = Zeit der Uhr in ihrem eigenen Ruhesystem.' } },
    { s: 'rs2', cap: 'Einstein sitzt in **RS2**. Für ihn fliegt die Uhr **vorbei**. Während $Δt\'\'$ legt die Uhr die Strecke $s = v·Δt\'\'$ zurück. Das Photon muss schräg laufen: $e = c·Δt\'\'$.',
      say: { who: 'Zweistein', sprite: 'prof', over: { h: '#ffd43b', H: '#dfa000' }, html: 'Aber das Photon muss doch in der Uhr bleiben!' },
      q: { q: 'Warum ist der Photonenweg $e$ länger als $d$?',
        task: 'Lichtuhr mit Spiegelabstand d in Zweisteins Raumschiff RS1. Einstein sitzt in RS2, für ihn fliegt die Uhr mit v vorbei. Während eines Ticks (Dauer Δt″, gemessen in RS2) bewegt sich die Uhr um s = v·Δt″ weiter, das Photon läuft schräg die Strecke e = c·Δt″. Warum ist der Photonenweg e länger als d?',
        opts: [
          { t: 'Weil die Uhr sich seitlich weiterbewegt, während das Photon unterwegs ist.', ok: true, why: 'Das Photon muss dem oberen Spiegel „nachlaufen“. Es fliegt schräg, also weiter als $d$.' },
          { t: 'Weil sich die Lichtgeschwindigkeit und die Geschwindigkeit der Uhr addieren.', why: 'Nein: $c$ ist konstant. Der **Weg** wird länger, nicht die Geschwindigkeit.' },
          { t: 'Weil die Uhr in Bewegungsrichtung verkürzt ist und der Spiegel dadurch verrutscht.', why: 'Die Verkürzung betrifft die Länge in Bewegungsrichtung. Hier ist $d$ **quer** zur Bewegung, darum bleibt $d$ gleich.' }
        ],
        hint: 'Der obere Spiegel ist inzwischen ein Stück weitergezogen.' } },
    { s: 'pyth', cap: 'Ein rechtwinkliges Dreieck: Die schräge Photonenstrecke $e$ liegt dem rechten Winkel gegenüber. Die beiden anderen Seiten sind der Spiegelabstand $d$ und die Strecke $s$, um die sich die Uhr weiterbewegt.',
      q: { q: 'Welche Gleichung folgt daraus mit Pythagoras?',
        task: 'Eine Lichtuhr fliegt an einem Beobachter vorbei: Das Photon läuft schräg die Strecke e, während sich die Uhr um s weiterbewegt; d ist der Spiegelabstand (senkrecht zur Bewegung). e, s und d bilden ein rechtwinkliges Dreieck, e liegt dem rechten Winkel gegenüber. Welche Gleichung folgt daraus mit Pythagoras?',
        opts: [
          { t: '$d^2 = e^2 − s^2$', ok: true, why: 'Pythagoras: $s^2 + d^2 = e^2$, umgestellt $d^2 = e^2 − s^2$. **Achtung:** In der Mitschrift steht einmal $d = e^2 − s^2$ – dort fehlt das Quadrat bei $d$.' },
          { t: '$d = e^2 − s^2$', why: 'Hier fehlt das Quadrat bei $d$. Längen quadrieren sich im Pythagoras – die Einheiten müssen stimmen.' },
          { t: '$d^2 = s^2 − e^2$', why: 'Hier sind $e$ und $s$ vertauscht. $e$ ist die längste Seite, $s^2 − e^2$ wäre also negativ, und es gäbe gar kein $d$. Richtig ist $d^2 = e^2 − s^2$.' }
        ],
        hint: 'Die längste Seite liegt gegenüber dem rechten Winkel.' } },
    { s: 'algebra', cap: 'Einsetzen von $d = c·Δt\'$, $e = c·Δt\'\'$ und $s = v·Δt\'\'$: $(c·Δt\')^2 = (c·Δt\'\')^2 − (v·Δt\'\')^2$. Rechts $Δt\'\'^2$ herausheben: $c^2·Δt\'^2 = Δt\'\'^2·(c^2 − v^2)$. Jetzt beide Seiten durch $c^2$ teilen.',
      q: { q: 'Was steht nach dem Teilen durch $c^2$ rechts in der Klammer, also in $Δt\'^2 = Δt\'\'^2·(\\,…\\,)$?',
        task: 'Herleitung der Zeitdilatation mit der Lichtuhr: c²·Δt′² = Δt″²·(c² − v²). Beide Seiten werden durch c² geteilt. Was steht danach rechts in der Klammer, also in Δt′² = Δt″²·( … )?',
        opts: [
          { t: '$1 − \\frac{v^2}{c^2}$', ok: true, why: '$c^2·Δt\'\'^2 − v^2·Δt\'\'^2 = Δt\'\'^2·(c^2 − v^2)$. Durch $c^2$ geteilt: $1 − v^2/c^2$.' },
          { t: '$c^2 − v^2$', why: 'Das steht vor dem Teilen durch $c^2$ in der Klammer. Danach muss jeder Summand durch $c^2$.' },
          { t: '$1 − \\frac{v}{c}$', why: 'Beim Teilen von $v^2$ durch $c^2$ bleibt $v^2/c^2$, nicht $v/c$.' },
          { t: '$c^2 − \\frac{v^2}{c^2}$', why: 'Durch $c^2$ teilen heißt: **jeden** Summanden teilen. Hier wurde nur $v^2$ geteilt, aus $c^2/c^2$ wird aber 1.' }
        ],
        hint: 'Zähler und Nenner beide durch $c^2$ teilen.' } },
    { s: 'result', cap: 'Wurzel ziehen und umstellen: $Δt\' = Δt\'\'·\\sqrt{1 − v^2/c^2}$ ⇒ $Δt\'\' = Δt\'·\\frac{1}{\\sqrt{1 − v^2/c^2}} = Δt\'·γ$, mit $γ ≥ 1$.',
      q: { q: 'Für einen Tick misst Zweistein (er fliegt mit der Uhr) die Zeit $Δt\'$, Einstein (an ihm fliegt die Uhr vorbei) die Zeit $Δt\'\' = Δt\'·γ$. Wer misst die längere Zeit?',
        task: 'Lichtuhr: Zweistein fliegt mit der Uhr mit, für ihn ruht sie. An Einstein fliegt die Uhr mit v vorbei. Für einen Tick misst Zweistein Δt′ = d/c, Einstein misst Δt″ = Δt′·γ mit γ = 1/√(1 − v²/c²). Wer misst die längere Zeit für einen Tick?',
        opts: [
          { t: 'Einstein, an dem die Uhr vorbeifliegt.', ok: true, why: 'Kontrollfrage: **Relativ zu wem bewegt sich die Uhr? Der misst die längere Zeit.** Das ist Einstein (RS2). Für ihn tickt die Uhr langsamer.' },
          { t: 'Zweistein, der mit der Uhr fliegt.', why: 'Zweistein ruht relativ zur Uhr. Er misst die **Eigenzeit** $Δt\'$ – die kürzere Zeit.' },
          { t: 'Beide gleich lang, denn Zeit ist absolut.', why: 'Genau das ist die klassische Annahme, die hier scheitert: $Δt\'\' = γ·Δt\' > Δt\'$ für $v > 0$.' }
        ],
        hint: 'Relativ zu wem bewegt sich die Uhr?' } },
    { s: 'bridge', cap: 'Zwei Schreibweisen für dasselbe: Mitschrift **$Δt\'\' = Δt\'·γ$**, Formelheft **$Δt = γ·Δt_0$**. Die Brücke: $Δt_0 = Δt\'$.',
      say: { who: 'Einstein', sprite: 'einstein', html: 'Für wen sich die Uhr bewegt, der misst die längere Zeit.' },
      q: { q: 'Welche Zeit ist die **Eigenzeit** $Δt_0$?',
        task: 'Zeitdilatation: Δt = γ·Δt0 (in der Mitschrift Δt″ = Δt′·γ, also Δt0 = Δt′). Welche Zeit ist die Eigenzeit Δt0?',
        opts: [
          { t: 'Die Zeit, die die Uhr selbst misst – in ihrem Ruhesystem.', ok: true, why: 'Richtig. Beide Ticks passieren bei der Uhr, also am selben Ort. Das ist die Eigenzeit, und sie ist immer die **kleinste** gemessene Zeit.' },
          { t: 'Die Zeit, die der Beobachter misst, relativ zu dem sich die Uhr bewegt.', why: 'Für ihn bewegt sich die Uhr, er misst die **längere** Zeit $Δt = γ·Δt_0$.' },
          { t: 'Immer die größere der beiden gemessenen Zeiten.', why: 'Umgekehrt: Die Eigenzeit ist immer die **kleinste** gemessene Zeit.' }
        ],
        hint: 'Eigenzeit = Zeit der Uhr in ihrem eigenen Ruhesystem.' } },
    { s: 'limits', cap: '$γ = \\frac{1}{\\sqrt{1 − v^2/c^2}}$ ist dimensionslos und immer $γ ≥ 1$. Bei $v = 0$ ist $γ = 1$, bei $v = 0{,}8\\,c$ ist $γ = \\frac{5}{3}$.',
      q: { q: 'Eine Uhr fliegt an dir vorbei, und ihre Geschwindigkeit $v$ kommt immer näher an $c$. Was misst du für diese Uhr?',
        task: 'Zeitdilatation Δt = γ·Δt0 mit γ = 1/√(1 − v²/c²). Eine Uhr fliegt an einem Beobachter vorbei, ihre Geschwindigkeit v kommt immer näher an c (v → c). Was misst der Beobachter für diese Uhr?',
        opts: [
          { t: 'Sie tickt fast nicht mehr: $γ → ∞$.', ok: true, why: '$1 − v^2/c^2 → 0$, also $γ → ∞$ und $Δt = γ·Δt_0 → ∞$: Ein Tick dauert für dich fast unendlich lange.' },
          { t: '$γ → 0$: Die Uhr tickt immer schneller.', why: '$γ$ wächst, nicht schrumpft. Unter der Wurzel steht etwas Kleines, der Kehrwert wird groß.' },
          { t: 'Die Uhr läuft ab $v = c$ rückwärts.', why: 'Für $v < c$ bleibt $γ$ positiv, rückwärts läuft nichts. Und $v = c$ erreicht eine Uhr nie.' }
        ],
        hint: 'Schau auf den Nenner: Was passiert mit $\\sqrt{1 − v^2/c^2}$?' } },
    { s: 'everyclock', cap: 'Das gilt für **jede** Uhr: Herzschlag, Myonen-Zerfall, Atomuhr – nicht nur für die Lichtuhr.',
      q: { q: 'Warum muss die Zeitdilatation für alle Uhrtypen gelten?',
        task: 'Die Zeitdilatation Δt = γ·Δt0 wurde mit einer Lichtuhr hergeleitet. Sie gilt aber für jede Uhr (Herzschlag, Myonen-Zerfall, Atomuhr). Warum muss die Zeitdilatation für alle Uhrtypen gelten?',
        opts: [
          { t: 'Sonst könnte man mit zwei verschiedenen Uhren eine absolute Bewegung nachweisen.', ok: true, why: 'Wenn eine Uhr langsamer ginge und eine andere nicht, wäre das ein Experiment, das ein „absolut ruhendes“ System verrät. Postulat 1 verbietet das.' },
          { t: 'Weil alle Uhren im Inneren letztlich mit Licht funktionieren, auch Herz und Atomuhr.', why: 'Eine mechanische Uhr oder ein Herz funktioniert nicht mit Licht. Der Effekt muss trotzdem für alle gelten.' },
          { t: 'Weil nur Atomuhren genau genug sind, um die Zeitdilatation zu messen.', why: 'Genauigkeit ist eine praktische Frage. Das Prinzip gilt für jede Uhr.' }
        ],
        hint: 'Wenn zwei Uhrentypen unterschiedlich altern würden, könnte man die eigene Bewegung messen.' } },
    { s: 'symmetry', cap: 'Verwirrend: Zweistein misst Einsteins Uhr als langsamer – und Einstein misst Zweisteins Uhr als langsamer. Beide fliegen gleichförmig, keiner dreht um.',
      q: { q: 'Wer hat recht?',
        task: 'Einstein und Zweistein fliegen gleichförmig (ohne Beschleunigung) aneinander vorbei, keiner dreht um. Zweistein misst Einsteins Uhr als langsamer, Einstein misst Zweisteins Uhr als langsamer. Wer hat recht?',
        opts: [
          { t: 'Beide: In jedem Inertialsystem geht die Uhr des anderen langsamer.', ok: true, why: 'Die Situation ist symmetrisch. Solange beide gleichförmig fliegen, misst jeder die andere Uhr als langsamer. Das ist kein Widerspruch – sie vergleichen nur unterschiedliche Ereignisse. Aufgelöst wird das in Welt 3 (Gleichzeitigkeit) und Welt 4 (Zwillinge).' },
          { t: 'Nur Einstein, weil in Wirklichkeit Zweistein fliegt und Einstein ruht.', why: '„In Wirklichkeit ruhen“ gibt es nicht: Für Zweistein fliegt Einstein genauso schnell. Kein Inertialsystem ist ausgezeichnet.' },
          { t: 'Nur Zweistein, weil er seine Uhr direkt bei sich hat und darum genauer misst.', why: 'Die Uhr bei sich zu haben macht ihn nicht zum absoluten Beobachter, und genauer misst er dadurch nicht. Beide Systeme sind gleichberechtigt.' }
        ],
        hint: 'Es gibt kein ausgezeichnetes Ruhesystem (Postulat 1).' } },
    { s: 'length', cap: 'Bewegte Objekte sind außerdem verkürzt: $L = \\frac{L_0}{γ}$. Dabei ist $L_0$ die **Eigenlänge**, also die Länge im Ruhesystem des Objekts.',
      say: { who: 'Zweistein', sprite: 'prof', over: { h: '#ffd43b', H: '#dfa000' }, html: 'Mein Zug ist doch nicht kürzer!' },
      q: { q: 'Ein Zug fährt an dir vorbei. In welcher Richtung misst du ihn verkürzt?',
        task: 'Längenkontraktion L = L0/γ (L0: Eigenlänge im Ruhesystem des Objekts). Ein Zug fährt an einem Beobachter vorbei. In welcher Richtung misst der Beobachter den Zug verkürzt?',
        opts: [
          { t: 'Nur in Bewegungsrichtung, also nur seine Länge.', ok: true, why: 'Die Längenkontraktion wirkt nur längs. Quer zur Bewegung bleiben Höhe und Breite gleich.' },
          { t: 'In Bewegungsrichtung und quer dazu, also auch Höhe und Breite.', why: 'Quer passiert nichts. Wäre auch quer verkürzt, könnte man daran ablesen, wer sich „wirklich“ bewegt. Das verbietet Postulat 1. Eine bewegte Kugel ist deshalb gemessen ein abgeplattetes Ellipsoid. (Gesehen wirkt sie trotzdem rund, das kommt in Welt 6.)' },
          { t: 'Gar nicht, die Verkürzung ist nur ein Messfehler.', why: 'Nein: $L = L_0/γ$ ist ein echter Effekt. Beide Beobachter messen unterschiedliche Längen, weil sie unterschiedliche Gleichzeitigkeit benutzen.' }
        ],
        hint: 'Nur die Richtung, in die sich der Zug bewegt.' } }
  ];

  registerMode('w2', 'comic', (root, ctx) => {
    let idx = 0;
    let mistakes = 0;
    const solved = new Set();
    const saved = Store.data.parts['w2/comic'] || {};
    // Zwischenstand (auch bei einer Wiederholung): Nach dem Abschluss ist er leer, dann geht es vorne los.
    if (Number.isInteger(saved.page) && saved.page > 0 && saved.page < PANELS.length) idx = saved.page;
    if (Number.isFinite(saved.mistakes)) mistakes = saved.mistakes; // Fehlversuche überleben das Zurück
    if (Array.isArray(saved.solved)) saved.solved.forEach(i => solved.add(i));

    const stage = h('div', { class: 'comic' });
    const nav = h('div', { class: 'comic-nav' });
    const prev = h('button', { class: 'btn', 'aria-label': 'Vorheriges Bild' }, '←');
    const next = h('button', { class: 'btn primary', 'aria-label': 'Nächstes Bild' }, 'Weiter →');
    const count = h('div', { class: 'comic-count pixel' });
    nav.append(prev, count, next);
    root.append(stage, nav, h('p', { class: 'kbd-hint center' }, 'Tippen oder Pfeiltasten.'));

    let ended = false; // nach dem Abschluss nichts mehr speichern: beim nächsten Mal geht es vorne los
    function persist() {
      if (ended) return;
      Store.data.parts['w2/comic'] = { page: idx, solved: [...solved], mistakes };
      Store.save();
    }

    /* Sprechblase: erst zeichnet sich das Bild, dann poppt die Blase auf und tippt; die Figur reagiert (Zweistein stampft, Einstein nickt) */
    let sayTimer = 0, popTimer = 0, lastWho = null;
    function sayEl(say) {
      clearTimeout(sayTimer); clearTimeout(popTimer);
      if (!say) return null;
      const html = typeof say === 'string' ? say : say.html;
      const box = profSays(html, { scale: 2, who: say.who, sprite: say.sprite, over: say.over, type: false });
      const bubble = box.querySelector('.bubble'), fig = box.querySelector('img');
      const delay = typeof Motion !== 'undefined' ? Motion.dur('l') : 0;
      if (!delay) return box; // Stufe „aus“: sofort, ohne Pop und Tippen
      bubble.classList.add('kk-pop');
      bubble.style.setProperty('--d', delay + 'ms');
      popTimer = setTimeout(() => { if (typeof Typewriter !== 'undefined' && bubble.isConnected) Typewriter.run(bubble, { fig }); }, delay);
      return box;
    }
    function speakerReact(say) {
      if (!say || !say.who || say.who === lastWho) { lastWho = say && say.who; return; }
      lastWho = say.who;
      sayTimer = setTimeout(() => {
        const fig = stage.querySelector('.prof img');
        if (!fig) return;
        const zw = say.who === 'Zweistein';
        if (typeof Anim !== 'undefined' && fig) Anim.play(fig, zw ? 'prof.jump' : 'einstein.ponder');
        if (typeof Sound !== 'undefined') Sound.play(zw ? 'w2SpeakZ' : 'w2SpeakE', { pan: zw ? -.3 : .3 });
      }, typeof Motion !== 'undefined' ? Motion.dur('l') : 0);
    }

    function show(dir = 0) {
      const P = PANELS[idx];
      // Ohne Frage-Karte bekommt Claude nur den Bildtext (keine Bildnummer: Claude kennt das Spiel nicht)
      ctx.setHelp({ task: plain(P.cap), answer: '', feedback: '', values: {} });
      stage.innerHTML = '';
      const panel = h('article', { class: 'panel' + (dir ? (dir > 0 ? ' in-r' : ' in-l') : '') },
        h('div', { class: 'cap', html: rich(P.cap) }),
        h('div', { class: 'scene', html: SCENES[P.s]() }),
        sayEl(P.say)
      );
      if (P.q) {
        // Gelöste Fragen bleiben als gelöste Karte stehen (auch nach dem Neuladen), mit eigenem Kontext
        const card = mcq({
          q: P.q.q, label: 'Vorhersage', opts: P.q.opts, hint: P.q.hint, compact: true,
          task: P.q.task || P.q.q, done: solved.has(idx),
          onDone: () => { solved.add(idx); persist(); updateNav(); }
        });
        askCtx(card, { lab: false });
        // Fehlversuche zählen sofort (auch nach dem Neuladen), nicht erst beim Lösen
        if (!solved.has(idx)) liveMiss(card, d => { mistakes += d; persist(); });
        panel.append(h('div', { class: 'cq' }, card));
      }
      stage.append(panel);
      speakerReact(P.say);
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
          ended = true;
          ctx.finish(starsFrom(mistakes, 1, 3), `Comic geschafft! ${mistakes === 0 ? 'Alle Vorhersagen auf Anhieb richtig.' : `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'} bei den Vorhersagen.`}`);
          Progress.clearPart('w2', 'comic');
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
    return () => { document.removeEventListener('keydown', onKey); clearTimeout(sayTimer); clearTimeout(popTimer); };
  });

  /* Wiederholung (Welt 10): die Vorhersage-Fragen, die ohne Bild und Bildtext verständlich sind (dieselben Objekte
     wie im Comic). Die übrigen beziehen sich auf die Bildunterschrift davor („Die Uhr ruht“, „daraus“, „Wer hat recht?“). */
  const ALONE = ['constc', 'result', 'bridge', 'limits', 'everyclock', 'length'];
  for (const P of PANELS) if (P.q) P.q.m = 'comic';
  (globalThis.W2Q = globalThis.W2Q || {}).comic = { PANELS }; // für die Tests
  if (typeof registerReview === 'function') registerReview('w2', { mcq: PANELS.filter(P => P.q && ALONE.includes(P.s)).map(P => P.q) });
})();
