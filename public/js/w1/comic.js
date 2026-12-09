'use strict';
/* =====================================================================
   Welt 1 · Modus 1: Comic „Die Jagd nach dem Äther“
   Panels zum Durchtippen (Knöpfe oder Pfeiltasten), dazwischen
   Vorhersage-Fragen, die erst gelöst werden müssen.
   ===================================================================== */
(() => {
  /* ---------- Szenen-Bausteine (SVG, viewBox 320 x 180) ---------- */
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
  const fringes = (x, y, w, hgt, shift = 0, n = 6) => {
    let out = `<rect x="${x}" y="${y}" width="${w}" height="${hgt}" class="fl-dark"/>`;
    const p = w / n;
    for (let k = -1; k <= n; k++) {
      const fx = x + (k + shift) * p;
      const x0 = Math.max(x, fx), x1 = Math.min(x + w, fx + p * .5);
      if (x1 > x0) out += `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="${hgt}" class="fl-fringe"/>`;
    }
    return out + `<rect x="${x}" y="${y}" width="${w}" height="${hgt}" class="st-text" fill="none"/>`;
  };
  /* Speedlines (reine Deko, CSS-Animation .w1-speed): n Linien ab (x, y), Länge len, Abstand gap */
  const speed = (x, y, n, len = 26, gap = 14) => `<g class="w1-speed st-light" aria-hidden="true">${Array.from({ length: n }, (_, k) => `<line x1="${x - (k % 2) * 8}" y1="${y + k * gap}" x2="${x - (k % 2) * 8 + len}" y2="${y + k * gap}"/>`).join('')}</g>`;
  /* Kritzel-Ebenen hinter der Szene: fern = Spiralen (langsam), nah = Wellen (schneller). Zwei gleiche Kacheln, Schleife um eine Kachel */
  const tile = fn => [0, 320].map(dx => `<g transform="translate(${dx} 0)">${fn()}</g>`).join('');
  const DOODLE_FAR = tile(() => [[50, 44], [150, 124], [250, 56]].map(([x, y]) => `<path d="M${x} ${y} m0 0 a4 4 0 1 1 8 0 a8 8 0 1 1 -16 0 a12 12 0 1 1 24 0 a16 16 0 1 1 -32 0"/>`).join(''));
  const DOODLE_NEAR = tile(() => [30, 96, 150].map(y => `<path d="M0 ${y} ${'q10 -9 20 0 t20 0 '.repeat(8)}"/>`).join(''));
  const doodle = (cls, inner) => `<svg class="w1-doodle ${cls}" viewBox="0 0 640 180" preserveAspectRatio="none" aria-hidden="true">${inner}</svg>`;
  const FRAME = '<svg class="w1-frame" viewBox="0 0 320 180" preserveAspectRatio="none" aria-hidden="true"><rect x="1" y="1" width="318" height="178" pathLength="1" class="kk-draw"/></svg>';
  const wrap = inner => `<svg viewBox="0 0 320 180" class="scene-svg kk-fill" role="img" aria-hidden="true">${inner}</svg>`;

  const SCENES = {
    title: () => wrap(`
      <g filter="url(#wobble)">
        <circle cx="236" cy="78" r="34" class="st-ink" fill="none" stroke-width="4"/>
        <line x1="260" y1="102" x2="292" y2="140" class="st-ink" stroke-width="7"/>
        <path d="M150 40 q10 -12 20 0 t20 0 t20 0" class="st-beam" fill="none"/>
        <path d="M150 120 q10 -12 20 0 t20 0 t20 0" class="st-beam" fill="none"/>
      </g>
      ${txt(222, 90, '?', 'svt big ink')}
      ${txt(120, 80, '?', 'svt big red')}
      ${spr('prof', 18, 60, 4)}
    `),
    wave: () => wrap(`
      ${spr('lamp', 6, 70, 3)}
      <g filter="url(#wobble2)">
        <line x1="110" y1="10" x2="110" y2="70" class="st-text" stroke-width="5"/>
        <line x1="110" y1="80" x2="110" y2="100" class="st-text" stroke-width="5"/>
        <line x1="110" y1="110" x2="110" y2="170" class="st-text" stroke-width="5"/>
        ${[20, 40, 60, 80, 100].map(r => `<path d="M110 ${75 - r} A${r} ${r} 0 0 1 110 ${75 + r}" class="st-ink thin w1-flow" fill="none" transform="translate(0,0)"/><path d="M110 ${105 - r} A${r} ${r} 0 0 1 110 ${105 + r}" class="st-ink2 thin w1-flow" fill="none"/>`).join('')}
        ${[45, 65].map(x => `<line x1="${x}" y1="70" x2="${x}" y2="110" class="st-beam thin"/>`).join('')}
      </g>
      ${fringes(262, 20, 28, 140, 0, 1).replace(/width="(\d+\.?\d*)" height="140" class="fl-fringe"/g, 'width="$1" height="140" class="fl-fringe"')}
      ${Array.from({ length: 7 }, (_, k) => `<rect x="262" y="${22 + k * 20}" width="28" height="10" class="fl-fringe"/>`).join('')}
      ${txt(218, 176, 'Streifen am Schirm', 'svt tiny')}
    `),
    medium: () => wrap(`
      <g filter="url(#wobble2)">
        <rect x="14" y="70" width="24" height="40" class="st-text fl-sheet"/>
        <polygon points="38,70 62,52 62,128 38,110" class="st-text fl-sheet"/>
        ${[16, 30, 44].map(r => `<path d="M${70 + r * .3} ${90 - r} q${r * .7} ${r} 0 ${2 * r}" class="st-ink" fill="none"/>`).join('')}
        ${Array.from({ length: 24 }, (_, k) => `<circle cx="${80 + (k % 6) * 13 + (k % 2) * 4}" cy="${58 + Math.floor(k / 6) * 18}" r="1.8" class="fl-pencil"/>`).join('')}
        <path d="M176 112 q12 -14 24 0 t24 0 t24 0 t24 0 t24 0 t24 0" class="st-water" fill="none" stroke-width="4"/>
        <rect x="176" y="114" width="144" height="56" class="fl-water" opacity=".55"/>
        <circle cx="236" cy="99" r="9" class="fl-red st-text"/>
      </g>
      ${txt(66, 160, 'Schall: Luft', 'svt')}
      ${txt(200, 160, 'Wellen: Wasser', 'svt')}
      ${txt(150, 40, 'Licht: ???', 'svt big red')}
    `),
    ether: () => wrap(`
      <rect x="0" y="0" width="320" height="180" class="fl-space"/>
      ${Array.from({ length: 60 }, (_, k) => `<rect x="${(k * 53) % 320}" y="${(k * 37) % 180}" width="2" height="2" class="fl-star"/>`).join('')}
      ${Array.from({ length: 140 }, (_, k) => `<circle cx="${(k % 20) * 16 + 8}" cy="${Math.floor(k / 20) * 26 + 12}" r="1.6" class="fl-ether"/>`).join('')}
      ${spr('sun', 130, 62, 4)}
      ${txt(14, 26, 'Äther: ruht, füllt alles', 'svt light')}
    `),
    orbit: () => wrap(`
      <rect x="0" y="0" width="320" height="180" class="fl-space"/>
      ${Array.from({ length: 40 }, (_, k) => `<rect x="${(k * 71) % 320}" y="${(k * 29) % 180}" width="2" height="2" class="fl-star"/>`).join('')}
      <g filter="url(#wobble2)"><ellipse cx="160" cy="92" rx="118" ry="62" class="st-light dash w1-flow" fill="none"/></g>
      ${spr('sun', 139, 71, 3)}
      <g class="w1-earth">${spr('earth', 258, 112, 3)}</g>
      ${arrow(276, 112, 232, 56, 'st-red thick')}
      ${txt(196, 50, '30 km/s', 'svt light')}
      ${[0, 1, 2].map(k => arrow(60 + k * 22, 150 - k * 8, 30 + k * 22, 165 - k * 8, 'st-ether')).join('')}
      ${txt(14, 26, '„Ätherwind“?', 'svt light')}
    `),
    addition: () => wrap(`
      <g filter="url(#wobble2)">
        <rect x="132" y="70" width="56" height="40" rx="6" class="st-text fl-sheet"/>
      </g>
      ${txt(141, 95, 'Labor', 'svt')}
      ${arrow(188, 90, 296, 90, 'st-beam thick')}
      ${arrow(132, 90, 24, 90, 'st-beam thick')}
      ${arrow(160, 70, 160, 14, 'st-beam thick')}
      ${txt(236, 82, 'c − v', 'svm')}
      ${txt(48, 82, 'c + v', 'svm')}
      ${txt(168, 34, '√(c² − v²)', 'svm')}
      ${arrow(188, 90, 220, 90, 'st-red thick')}
      ${txt(196, 116, 'Erde: v', 'svt red')}
      ${[0, 1, 2].map(k => arrow(250 - k * 70, 150, 214 - k * 70, 150, 'st-ether2')).join('')}
      ${txt(100, 172, 'Ätherwind (relativ zur Erde)', 'svt tiny')}
    `),
    tiny: () => wrap(`
      ${txt(20, 46, 'v / c = 30 km/s : 300 000 km/s', 'svm')}
      ${txt(20, 76, '      = 10⁻⁴', 'svm big')}
      ${txt(20, 116, '(v / c)² = 10⁻⁸', 'svm big red')}
      ${txt(20, 146, '= 0,000 000 01', 'svm')}
      ${spr('prof', 248, 74, 3)}
      <g class="fl-water"><path d="M244 80 q-4 8 0 10 q4 -2 0 -10z"/><path d="M304 86 q-4 8 0 10 q4 -2 0 -10z"/></g>
    `),
    boats: () => wrap(`
      <rect x="0" y="22" width="320" height="136" class="fl-water"/>
      <rect x="0" y="0" width="320" height="22" class="fl-grass"/><rect x="0" y="158" width="320" height="22" class="fl-grass"/>
      ${Array.from({ length: 12 }, (_, k) => `<line x1="${(k * 61) % 300}" y1="${36 + (k * 23) % 110}" x2="${(k * 61) % 300 + 22}" y2="${36 + (k * 23) % 110}" class="st-flow w1-stream"/>`).join('')}
      ${arrow(120, 40, 170, 40, 'st-text thick')}
      ${txt(178, 45, 'Strömung v', 'svt')}
      <g class="w1-bob"><g transform="rotate(-25 54 90)">${spr('boat', 40, 68, 3)}</g></g>
      <line x1="54" y1="150" x2="54" y2="30" class="st-text dash"/>
      ${txt(18, 176, 'quer', 'svt')}
      ${speed(150, 100, 3, 24, 12)}<g class="w1-bob"><g transform="rotate(90 200 112)">${spr('boat', 186, 90, 3, '', { b: '#d8343a', B: '#ff9a9a' })}</g></g>
      <line x1="130" y1="112" x2="300" y2="112" class="st-red dash"/>
      ${txt(240, 140, 'längs', 'svt red')}
    `),
    interferometer: () => wrap(`
      <g filter="url(#wobble2)">
        <line x1="40" y1="100" x2="270" y2="100" class="st-beam thick"/>
        <line x1="150" y1="22" x2="150" y2="160" class="st-beam thick"/>
        <line x1="135" y1="115" x2="165" y2="85" class="st-ink" stroke-width="5"/>
        <rect x="270" y="80" width="8" height="40" class="fl-ink"/>
        <rect x="130" y="14" width="40" height="8" class="fl-ink"/>
      </g>
      ${spr('lamp', 8, 80, 3)}
      ${fringes(128, 160, 44, 14, 0, 4)}
      ${txt(176, 96, 'Strahlteiler', 'svt tiny')}
      ${txt(240, 140, 'Spiegel 1', 'svt tiny')}
      ${txt(176, 22, 'Spiegel 2', 'svt tiny')}
      ${txt(182, 172, 'Schirm', 'svt tiny')}
    `),
    cleveland: () => wrap(`
      <g filter="url(#wobble2)">
        <path d="M40 120 h240 v34 q-120 16 -240 0 z" class="fl-mercury st-text"/>
        <rect x="60" y="100" width="200" height="22" class="fl-stone st-text"/>
        <line x1="90" y1="96" x2="230" y2="96" class="st-beam"/>
        ${[96, 132, 168, 204].map(x => `<rect x="${x}" y="86" width="8" height="12" class="fl-ink"/>`).join('')}
      </g>
      ${spr('michelson', 6, 102, 3)}
      ${spr('morley', 278, 102, 3)}
      ${txt(64, 172, 'Quecksilber', 'svt tiny')}
      ${txt(196, 172, 'Steinplatte ≈ 1,5 m', 'svt tiny')}
      ${txt(80, 40, 'Cleveland, Juli 1887', 'svt big')}
    `),
    predict: () => wrap(`
      ${txt(30, 30, '0°', 'svt')}
      ${fringes(30, 40, 110, 70, 0, 4)}
      <line x1="85" y1="34" x2="85" y2="116" class="st-red"/>
      ${txt(180, 30, '90° gedreht', 'svt')}
      ${fringes(180, 40, 110, 70, 0, 4)}
      <rect x="180" y="40" width="110" height="70" class="fl-paper-veil"/>
      ${txt(222, 88, '?', 'svt huge red')}
      ${txt(30, 150, 'Erwartung: Verschiebung um 0,4 Streifen', 'svt')}
    `),
    nullres: () => wrap(`
      ${txt(30, 30, '0°', 'svt')}
      ${fringes(30, 40, 110, 70, 0, 4)}
      <line x1="85" y1="34" x2="85" y2="116" class="st-red"/>
      ${txt(180, 30, '90° gedreht', 'svt')}
      ${fringes(180, 40, 110, 70, 0, 4)}
      <line x1="235" y1="34" x2="235" y2="116" class="st-red"/>
      <line x1="245.5" y1="44" x2="245.5" y2="106" class="st-red dash"/>
      ${txt(30, 150, 'erwartet 0,4 · gemessen < 0,02', 'svt')}
      <g transform="rotate(-10 250 150)">${txt(206, 160, 'NULL', 'svt huge red stampy')}</g>
    `),
    rescue: () => wrap(`
      ${spr('earth', 40, 60, 4)}
      <g filter="url(#wobble2)">
        <ellipse cx="64" cy="84" rx="50" ry="44" class="st-ether dash" fill="none"/>
        <line x1="10" y1="30" x2="120" y2="140" class="st-red" stroke-width="5"/>
        <line x1="120" y1="30" x2="10" y2="140" class="st-red" stroke-width="5"/>
        <rect x="170" y="60" width="130" height="14" class="fl-ink"/>
        <rect x="170" y="110" width="100" height="14" class="fl-red"/>
      </g>
      ${arrow(300, 92, 274, 92, 'st-text')}
      ${txt(22, 168, 'Mitführung: widerlegt', 'svt tiny')}
      ${txt(176, 52, 'L₀', 'svm')}
      ${txt(176, 146, 'L₀ / γ', 'svm red')}
      ${txt(170, 168, 'ad hoc!', 'svt red')}
    `),
    einstein: () => wrap(`
      ${spr('einstein', 18, 60, 5)}
      <g transform="rotate(-3 180 50)"><rect x="110" y="18" width="190" height="62" class="fl-note"/>${txt(120, 44, '1. Naturgesetze überall', 'svt')}${txt(136, 66, 'gleich', 'svt')}</g>
      <g transform="rotate(2 180 120)"><rect x="110" y="96" width="190" height="62" class="fl-note"/>${txt(120, 122, '2. c ist für alle gleich', 'svt')}${txt(136, 144, '(Quelle egal)', 'svt')}</g>
      ${txt(22, 176, '1905', 'svt big ink')}
    `),
    rocket: () => wrap(`
      <rect x="0" y="0" width="320" height="180" class="fl-space"/>
      ${Array.from({ length: 30 }, (_, k) => `<rect x="${(k * 67) % 320}" y="${(k * 41) % 180}" width="2" height="2" class="fl-star"/>`).join('')}
      ${speed(2, 70, 5, 20, 10)}<g transform="rotate(90 40 90)">${spr('rocket', 22, 72, 3)}</g>
      ${arrow(70, 128, 120, 128, 'st-light thick')}
      ${txt(76, 152, '0,5 c', 'svm light')}
      <polygon points="76,90 250,70 250,110" class="fl-beam" opacity=".55"/>
      ${spr('prof', 262, 70, 2)}
      ${txt(150, 40, 'c ? 1,5 c ? 0,5 c ?', 'svm light')}
    `),
    teaser: () => wrap(`
      ${spr('iW2', 30, 40, 6)}
      <g filter="url(#wobble2)">
        <rect x="140" y="80" width="150" height="20" class="fl-stone st-text"/>
        ${Array.from({ length: 11 }, (_, k) => `<line x1="${145 + k * 14}" y1="80" x2="${145 + k * 14}" y2="${k % 5 ? 88 : 94}" class="st-text"/>`).join('')}
      </g>
      ${txt(68, 148, '?', 'svt huge red')}
      ${txt(206, 136, '?', 'svt huge red')}
      ${txt(150, 40, 'Weiter in Welt 2 …', 'svt big ink')}
    `)
  };

  /* ---------- Panels ----------
     Vorhersage-Fragen mit m (Quellmodus) gehen auch in die Wiederholung (Welt 10). Die übrigen bauen auf Bild und
     Bildtext auf („daraus“, „dann“, „nach dieser Rechnung“, „beide Boote“, „tatsächlich“) und bleiben im Comic. */
  const PANELS = [
    { s: 'title', cap: 'Ende des 19. Jahrhunderts. Eine Frage beschäftigt die Physik:',
      say: 'Worin schwingt eigentlich Licht? Komm mit auf die **Jagd nach dem Äther**!' },
    { s: 'wave', cap: 'Licht zeigt **Interferenz**: Zwei Lichtwellen können sich verstärken (hell) oder auslöschen (dunkel). Das können nur Wellen.',
      say: 'Licht ist also eine Welle. So weit, so gut …' },
    { s: 'medium', cap: 'Alle bekannten Wellen brauchen ein **Medium**: Schall braucht Luft, Wasserwellen brauchen Wasser.',
      q: { q: 'Was folgerte man damals daraus für Licht?',
        ctx: 'Ende des 19. Jahrhunderts wusste man: Licht ist eine Welle, denn es zeigt Interferenz. Alle bekannten Wellen brauchen ein Medium, in dem sie schwingen: Schall braucht Luft, Wasserwellen brauchen Wasser. Was folgerte man damals daraus für Licht?',
        opts: [
          { t: 'Licht braucht auch ein Medium: den unsichtbaren „Äther“.', ok: true, why: 'Genau so dachte man: Wenn jede Welle ein Medium braucht, dann auch Licht. Dieses Medium nannte man **Äther**.' },
          { t: 'Licht breitet sich in Luft aus, so wie Schall – im Weltraum also gar nicht.', why: 'Licht kommt auch durch den luftleeren Weltraum von der Sonne zu uns. Luft kann also nicht das Medium sein.' },
          { t: 'Licht braucht gar kein Medium und läuft einfach durchs Vakuum.', why: 'Das ist die **heutige** Sicht! Damals war das undenkbar, weil jede bekannte Welle ein Medium brauchte.' }
        ],
        hint: 'Denk wie jemand um 1880: Welle ⇒ Medium. Und durch den Weltraum muss Licht ja auch kommen.' } },
    { s: 'ether', cap: 'Die **Äther-Hypothese**: Ein ruhender Äther füllt den ganzen Raum, auch das Vakuum. Licht läuft mit $c$ relativ zum Äther.',
      say: 'Der Äther wäre damit ein ausgezeichnetes, „absolut ruhendes“ Bezugssystem.' },
    { s: 'orbit', cap: 'Die Erde fliegt mit etwa **30 km/s** um die Sonne, also mitten durch den ruhenden Äther.',
      q: { q: 'Was müsste man dann auf der Erde messen können?',
        ctx: 'Äther-Hypothese: Ein ruhender Äther füllt den ganzen Raum, Licht läuft mit c relativ zum Äther. Die Erde fliegt mit etwa 30 km/s um die Sonne, also mitten durch diesen ruhenden Äther. Was müsste man dann auf der Erde messen können?',
        opts: [
          { t: 'Einen „Ätherwind“, so wie den Fahrtwind beim Radfahren.', ok: true, why: 'Genau: Wer bei Windstille radelt, spürt Gegenwind. Wer durch ruhenden Äther fliegt, hätte einen **Ätherwind**. Und damit wäre $c$ relativ zur Erde richtungsabhängig.' },
          { t: 'Nichts, denn der Äther ruht ja und weht deshalb nirgends.', why: 'Gerade weil der Äther ruht und die Erde sich bewegt, gibt es eine **Relativbewegung**. Die würde man als Wind messen, so wie Fahrtwind auf dem Rad bei Windstille.' },
          { t: 'Dass die Erde durch Reibung am Äther langsamer wird.', why: 'Der Äther sollte gerade **keine** Reibung haben, sonst wäre die Erde längst abgebremst. Entscheidend ist die **Relativbewegung**: Die Erde bewegt sich, der Äther ruht, also weht relativ zur Erde ein Ätherwind.' }
        ],
        hint: 'Stell dir vor, du radelst bei völliger Windstille. Was spürst du im Gesicht?' } },
    { s: 'addition', cap: 'Mit Ätherwind gilt die klassische Geschwindigkeitsaddition $u\' = u − v$. Dabei ist $u$ die Geschwindigkeit des Lichts relativ zum Äther (also $c$), $v$ die Geschwindigkeit der Erde relativ zum Äther und $u\'$ die Geschwindigkeit des Lichts relativ zur Erde. Licht wäre damit relativ zur Erde je nach Richtung verschieden schnell.',
      q: { q: 'Ein Lichtstrahl läuft **in Bewegungsrichtung der Erde**, also gegen den Ätherwind. Wie schnell wäre er nach dieser Rechnung relativ zur Erde?',
        ctx: 'Äther-Bild: Licht läuft mit c relativ zum ruhenden Äther, die Erde bewegt sich mit v relativ zum Äther. Klassische Geschwindigkeitsaddition: u′ = u − v (u: Geschwindigkeit des Lichts relativ zum Äther, u′: Geschwindigkeit des Lichts relativ zur Erde). Ein Lichtstrahl läuft in Bewegungsrichtung der Erde, also gegen den Ätherwind. Wie schnell wäre er nach dieser Rechnung relativ zur Erde?',
        opts: [
          { t: '$c − v$', ok: true, why: 'Richtig: Relativ zum Äther läuft das Licht mit $c$, die Erde „fährt mit $v$ hinterher“. Also $u\' = c − v$.' },
          { t: '$c + v$', why: '$c + v$ gilt für Licht, das **entgegen** der Bewegungsrichtung der Erde läuft (mit dem Ätherwind). Hier läuft es in Bewegungsrichtung: Die Erde holt ein Stück auf.' },
          { t: '$c$', why: 'Das ist die richtige Antwort nach **Einstein**, aber nicht nach der Äther-Theorie. Mit $u\' = u − v$ kommt etwas anderes heraus.' },
          { t: '$\\sqrt{c^2 − v^2}$', why: 'Diesen Wert bekommt man **quer** zum Ätherwind (Pythagoras). Hier geht es um die Richtung längs.' }
        ],
        hint: 'Setz in $u\' = u − v$ für $u$ die Lichtgeschwindigkeit $c$ ein.' } },
    { s: 'tiny', cap: 'Das Problem: $v/c = 30\\,\\text{km/s} : 300\\,000\\,\\text{km/s} = 10^{−4}$. Der erwartete Effekt hat sogar nur die Größenordnung $(v/c)^2 = 10^{−8}$.',
      say: 'Ein Hundertmillionstel! Dafür braucht es ein irre empfindliches Messgerät …' },
    { s: 'boats', cap: 'Eine Analogie: Ein Fluss (= Äther) strömt mit $v$. Zwei Boote fahren mit $c$ relativ zum Wasser je die Strecke $d$ hin und zurück: eines **quer** über den Fluss (es hält dabei schräg gegen die Strömung, damit es genau gegenüber ankommt), eines **längs** zum Fluss.',
      q: { q: 'Beide Boote starten gleichzeitig, und die Strömung ist langsamer als die Boote ($v < c$). Welches Boot ist zuerst wieder am Start?',
        ctx: 'Boot-Analogie zum Michelson-Morley-Experiment: Ein Fluss strömt mit v. Zwei Boote fahren mit derselben Geschwindigkeit c relativ zum Wasser (v < c) je die Strecke d hin und zurück: eines quer über den Fluss (es hält schräg gegen die Strömung, um genau gegenüber anzukommen), eines längs zum Fluss (hin mit der Strömung, zurück gegen die Strömung). Beide starten gleichzeitig. Welches Boot ist zuerst wieder am Start?',
        opts: [
          { t: 'Das Quer-Boot', ok: true, why: 'Richtig! Das Längs-Boot verliert auf dem Rückweg gegen die Strömung mehr Zeit, als es auf dem Hinweg gewinnt. Das Quer-Boot verliert durch das Schräghalten auch etwas Zeit, aber weniger.' },
          { t: 'Das Längs-Boot', why: 'Klingt fair (hin schneller, zurück langsamer). Aber gegen die Strömung ist das Boot **länger** unterwegs, also wirkt die langsame Geschwindigkeit länger als die schnelle. Insgesamt verliert es Zeit.' },
          { t: 'Beide gleichzeitig', why: 'Das stimmt nur ohne Strömung ($v = 0$). Mit Strömung werden beide langsamer, das Längs-Boot aber stärker.' }
        ],
        hint: 'Rechne ein Beispiel: $d = 100$ m, $c = 5$ m/s, $v = 3$ m/s. Längs: hin mit 8 m/s, zurück mit 2 m/s. Wie lange dauert das?' } },
    { s: 'interferometer', cap: 'Michelson baute dafür ein **Interferometer**: Ein Strahlteiler teilt das Licht auf zwei senkrechte Arme, Spiegel werfen es zurück, am Schirm überlagern sich beide Teile zu Interferenzstreifen.',
      say: 'Ändert sich die Laufzeit in einem Arm, wandern die Streifen. Schon $λ/2$ Spiegelverschiebung schiebt einen ganzen Streifen weiter!' },
    { s: 'cleveland', cap: '**Cleveland, Juli 1887.** Michelson und Morley bauen alles auf eine Steinplatte (ca. 1,5 m), die auf **Quecksilber** schwimmt: langsam drehbar, kaum Erschütterungen. Durch Mehrfachreflexion ist der Lichtweg effektiv $d ≈ 11$ m lang.',
      say: 'Das Licht kommt aus einer **Lampe**. Laser gibt es erst ab 1960!' },
    { s: 'predict', cap: 'Erwartung mit Äther ($d ≈ 11$ m, $v = 30$ km/s, $λ ≈ 550$ nm): Beim Drehen um 90° sollten die Streifen um $N = \\frac{2d·v^2}{c^2·λ} ≈ 0{,}4$ wandern. Gemessen wird mittags und abends.',
      q: { q: 'Was haben Michelson und Morley beim Drehen tatsächlich gemessen?',
        ctx: 'Michelson-Morley-Experiment 1887: Gäbe es einen ruhenden Äther (Ätherwind v = 30 km/s, Lichtweg pro Arm d ≈ 11 m, Wellenlänge λ ≈ 550 nm), müssten die Interferenzstreifen beim Drehen des Apparats um 90° um N = 2d·v²/(c²·λ) ≈ 0,4 Streifen wandern. Was haben Michelson und Morley beim Drehen tatsächlich gemessen?',
        opts: [
          { t: 'Etwa 0,4 Streifen: Der Äther ist damit bewiesen.', why: 'Das wäre die **Erwartung** gewesen. Tatsächlich war es viel weniger.' },
          { t: 'Viel mehr: etwa 4 Streifen, zehnmal so viel.', why: 'Eher das Gegenteil: Die Verschiebung war viel **kleiner** als erwartet.' },
          { t: 'Fast nichts: höchstens etwa 0,02 Streifen.', ok: true, why: 'Genau: höchstens ca. 0,02 Streifen, im Mittel deutlich unter 0,01. Das ist weit unter 0,4, also ein **Nullresultat**.' }
        ],
        hint: 'Das Experiment ist berühmt, weil es **nicht** das erwartete Ergebnis brachte.' } },
    { s: 'nullres', cap: 'Das **Nullresultat**: maximal ca. 0,02 Streifen, im Mittel deutlich unter 0,01, erwartet waren 0,4. Idee für spätere Wiederholungen: zu anderen Jahreszeiten messen, falls die Erde gerade zufällig mit dem Äther mitläuft. Seitdem wurde immer genauer gemessen: immer null.',
      say: { who: 'Michelson', sprite: 'michelson', html: 'Kein Ätherwind. Nirgends.' } },
    { s: 'rescue', cap: 'Rettungsversuche: Die **Äthermitführung** (die Erde zieht den Äther mit) wurde widerlegt. **Lorentz und FitzGerald**: Der Arm in Bewegungsrichtung schrumpft auf $d/γ$. Das erklärt das Nullresultat, ist aber **ad hoc**, also nur für diesen Zweck angenommen.',
      say: 'Merk dir die Schrumpfung! In Welt 2 kommt sie als **Längenkontraktion** zurück, dann aber gut begründet.' },
    { s: 'einstein', cap: '**1905: Albert Einstein** (26, Patentamt Bern). Es gibt keinen Äther und kein ausgezeichnetes Ruhesystem. Stattdessen zwei **Postulate**. Dafür ein Begriff aus der Mitschrift: Ein **Inertialsystem (IS)** ist ein unbeschleunigtes Bezugssystem. Darin bewegt sich ein Körper ohne Kraft geradlinig mit konstanter Geschwindigkeit.',
      say: { who: 'Einstein', sprite: 'einstein', html: 'Kein Äther nötig: Zwei Postulate genügen.' },
      list: ['**1. Relativitätsprinzip:** Die Naturgesetze sind in allen Inertialsystemen gleich. Kein Experiment kann eine „absolute“ Geschwindigkeit messen.',
        '**2. Konstanz der Lichtgeschwindigkeit:** $c$ im Vakuum ($≈ 3·10^8$ m/s) ist in allen Inertialsystemen gleich, unabhängig von der Bewegung von Quelle und Beobachter.'] },
    { s: 'rocket', cap: 'Teste Postulat 2!',
      q: { m: 'comic', q: 'Ein Raumschiff fliegt mit $0{,}5\\,c$ auf dich zu und schaltet seinen Scheinwerfer ein. Mit welcher Geschwindigkeit misst du das Licht, das bei dir ankommt?',
        opts: [
          { t: '$1{,}5\\,c$', why: 'Das wäre klassische Addition ($c + v$). Genau die gilt für Licht **nicht**: Postulat 2.' },
          { t: '$c$', ok: true, why: 'Richtig: Licht ist im Vakuum immer mit $c$ unterwegs, egal wie schnell sich die Quelle bewegt.' },
          { t: '$0{,}5\\,c$', why: 'Die Geschwindigkeit des Raumschiffs überträgt sich nicht aufs Licht, weder addiert noch abgezogen. Licht hat immer $c$.' }
        ],
        hint: 'Lies Postulat 2 nochmal: „unabhängig von der Bewegung von Quelle und Beobachter“.' } },
    { s: 'teaser', cap: 'Die Folgen: Die klassische Addition $u\' = u − v$ gilt für Licht nicht. Und wenn $c$ für alle gleich ist, dann können **Zeit und Länge nicht mehr absolut** sein.',
      say: 'Wie das genau geht? Das ist Welt 2: Zeitdilatation und Längenkontraktion!' }
  ];

  registerMode('w1', 'comic', (root, ctx) => {
    let idx = 0;
    let mistakes = 0;
    const solved = new Set();
    const saved = Store.data.parts['w1/comic'] || {};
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

    const timers = []; // Blasen-Start nach dem Panel-Umriss, endet mit dem Modus
    let ended = false; // nach dem Abschluss nichts mehr speichern: beim nächsten Mal geht es vorne los
    function persist() {
      if (ended) return;
      Store.data.parts['w1/comic'] = { page: idx, solved: [...solved], mistakes };
      Store.save();
    }

    /* Sprecher: Text oder { who, sprite, html }. Die Blase poppt nach dem Panel-Umriss auf (Schreibmaschine macht profSays) */
    function sayEl(say) {
      if (!say) return null;
      const late = typeof Fx !== 'undefined' && Fx.level() === 'voll' && typeof Typewriter !== 'undefined';
      const o = typeof say === 'string' ? { html: say } : say;
      const box = profSays(o.html, { scale: 2, who: o.who, sprite: o.sprite, over: o.over, type: !late });
      const b = box.querySelector('.bubble');
      if (b && late) {
        // erst Umriss, dann poppt die Blase, danach tippt sie
        b.classList.add('kk-pop'); b.style.setProperty('--d', '450ms');
        const fig = box.querySelector('.prof-fig');
        timers.push(setTimeout(() => { if (b.isConnected) Typewriter.run(b, { fig }); }, 450));
      }
      return h('div', { class: 'say' }, box);
    }

    function show(dir = 0) {
      timers.forEach(clearTimeout); timers.length = 0;
      const P = PANELS[idx];
      // Ohne Frage-Karte bekommt Claude nur den Bildtext (keine Bildnummer: Claude kennt das Spiel nicht)
      ctx.setHelp({ task: plain(P.cap + (P.list ? ' ' + P.list.join(' ') : '')), answer: '', feedback: '', values: {} });
      stage.innerHTML = '';
      const panel = h('article', { class: 'panel' + (dir ? (dir > 0 ? ' in-r' : ' in-l') : '') },
        h('div', { class: 'cap', html: rich(P.cap) }),
        h('div', { class: 'scene', html: doodle('far', DOODLE_FAR) + doodle('near', DOODLE_NEAR) + SCENES[P.s]() + FRAME }),
        sayEl(P.say),
        P.list ? h('div', { class: 'post-list' }, ...P.list.map((t, k) => h('div', { class: 'note ' + (k ? 'tilt-r' : ''), html: rich(t) }))) : null
      );
      if (P.q) {
        // Gelöste Fragen bleiben als gelöste Karte stehen (auch nach dem Neuladen), mit eigenem Kontext
        const card = mcq({
          q: P.q.q, label: 'Vorhersage', opts: P.q.opts, hint: P.q.hint, compact: true,
          task: P.q.ctx || P.q.q, done: solved.has(idx),
          onDone: () => { solved.add(idx); persist(); updateNav(); }
        });
        askCtx(card, { lab: false });
        // Fehlversuche sofort zählen und speichern: Neuladen vor dem Lösen löscht sie nicht
        if (!solved.has(idx)) liveMiss(card, d => { mistakes += d; persist(); });
        panel.append(h('div', { class: 'cq' }, card));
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
          ended = true;
          ctx.finish(starsFrom(mistakes, 1, 3), `Comic geschafft! ${mistakes === 0 ? 'Alle Vorhersagen auf Anhieb richtig.' : `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'} bei den Vorhersagen.`}`);
          Progress.clearPart('w1', 'comic');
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
    return () => { document.removeEventListener('keydown', onKey); timers.forEach(clearTimeout); };
  });

  /* Wiederholung (Welt 10): dieselben Frage-Objekte wie im Comic */
  if (typeof registerReview === 'function') registerReview('w1', { mcq: PANELS.filter(P => P.q && P.q.m).map(P => P.q) });
})();
