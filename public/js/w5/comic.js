'use strict';
/* =====================================================================
   Welt 5 · Modus 1: Comic „Die Sirene“
   Die Rettung fährt vorbei. Panels zum Durchtippen, dazwischen
   Vorhersage-Fragen (offene Frage blockiert „Weiter“). Wellenberge
   sind exakt gezeichnet (Wellenberg k startet bei t_k = k·T am Ort der Quelle).
   Vor dem Lösen verrät kein Bildtext, keine Beschriftung und keine Sprechblase
   die Antwort: Die Erklärung (post), Beschriftungen der Szene (SCENES[s](gelöst))
   und manche Sprechblasen (sayPost) erscheinen erst nach dem Lösen.
   ===================================================================== */
(() => {
  const { spr, txt, arrow, wrap, crestsSvg, ZW_OVER, WHO } = W5Kit;

  /* ---------- Bausteine ---------- */
  const road = (y = 96, hgt = 34) => `<rect x="0" y="${y}" width="320" height="${hgt}" class="fl-road"/><line x1="0" y1="${y + hgt / 2}" x2="320" y2="${y + hgt / 2}" class="st-lane"/><line x1="0" y1="${y + hgt}" x2="320" y2="${y + hgt}" class="st-text" stroke-width="2"/>`;
  /** Speedlines hinter einem schnellen Wagen (reine Deko, Bewegung nur in „voll“, in „aus“ ausgeblendet) */
  const speed = (x1, x2, ys) => `<g class="w5-speed">${ys.map((y, i) => `<line x1="${x1 + (i % 2) * 6}" y1="${y}" x2="${x2 - ((i + 1) % 2) * 4}" y2="${y}"/>`).join('')}</g>`;
  /** Rettungsauto (26×13 Pixel) */
  const amb = (x, y, s = 3) => spr('w5amb', x, y, s);
  /** Wellenberge einer Quelle, die jetzt bei (xNow, y) ist und sich mit beta·c nach rechts bewegt (c = 1 px pro Zeiteinheit) */
  const waves = (xNow, y, beta, T = 14, rMax = 330, cls = 'w5-crest') => crestsSvg({ x0: xNow - beta * 1000, y0: y, vx: beta, c: 1, T, t: 1000, rMax, cls });
  const air = (x0, y0, w, hgt, n = 26, seed = 3) => Array.from({ length: n }, (_, k) => {
    const x = x0 + ((k * 73 + seed * 37) % 997) / 997 * w, y = y0 + ((k * 151 + seed * 59) % 991) / 991 * hgt;
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.4" class="fl-air"/>`;
  }).join('');
  const space = (n = 26) => `<rect x="0" y="0" width="320" height="180" class="fl-space"/>` +
    Array.from({ length: n }, (_, k) => `<rect x="${(k * 67 + 13) % 320}" y="${(k * 41 + 7) % 180}" width="2" height="2" class="fl-star"/>`).join('');
  const dbl = (x1, x2, y, cls = 'st-red') => `${arrow((x1 + x2) / 2, y, x1, y, cls)}${arrow((x1 + x2) / 2, y, x2, y, cls)}`;
  /** Tonhöhe (Hz) → y im Diagramm: 400 Hz unten (150), 480 Hz oben (30) */
  const FY = fq => 150 - (fq - 400) * 1.5;
  const F_UP = KKDop.srcApproach(440, 20), F_DN = KKDop.srcRecede(440, 20);
  const hz = x => fmt(x, 1) + ' Hz';

  /** Hintergrundkritzel: Wellenlinien, Noten, Spiralen (doppelt so breit wie die Bühne, damit sie wandern können) */
  const DOODLE = (() => {
    const sine = (x, y, w, a) => { let d = `M${x} ${y}`; for (let i = 1; i <= 12; i++) d += ` L${x + w * i / 12} ${(y + Math.sin(i * Math.PI / 3) * a).toFixed(1)}`; return `<path d="${d}"/>`; };
    const ring = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}"/><circle cx="${x}" cy="${y}" r="${r * 1.7}"/>`;
    const note = (x, y) => `<path d="M${x} ${y} v-14 l7 2 M${x} ${y} m-4 1 a4 3 0 1 0 .1 0"/>`;
    return `<svg viewBox="0 0 1000 700" preserveAspectRatio="xMinYMin slice" class="w5-doodle-svg">${sine(6, 40, 70, 8)}${ring(110, 30, 7)}${note(190, 60)}${sine(250, 25, 90, 9)}${ring(380, 70, 6)}${note(20, 130)}${ring(60, 200, 8)}${sine(120, 230, 80, 7)}${note(300, 150)}${ring(430, 210, 7)}${sine(360, 260, 90, 9)}${sine(20, 330, 90, 8)}${ring(200, 400, 9)}${note(70, 480)}${sine(160, 560, 110, 8)}${ring(60, 640, 8)}${note(250, 360)}${ring(300, 620, 7)}</svg>`;
  })();

  const SCENES = {
    title: () => wrap(`
      ${road(92, 36)}
      ${waves(64, 78, .45, 13, 340, 'w5-crest faint')}
      ${speed(0, 12, [88, 96, 104])}
      ${amb(14, 76, 3)}
      ${arrow(98, 140, 140, 140, 'st-red thick')}
      ${txt(150, 44, 'TATÜTATA!', 'svt siren', 'font-size="19" transform="rotate(-6 150 44)"')}
      ${spr('einstein', 198, 128, 3)}
      ${spr('prof', 252, 132, 2, '', ZW_OVER)}
      ${txt(8, 20, 'Die Rettung kommt. Und dann kippt der Ton.', 'svt tiny halo')}
    `),
    sani: ok => wrap(`
      ${road(100, 36)}
      ${waves(106, 70, .3, 15, 330, 'w5-crest faint')}
      ${speed(2, 36, [76, 88, 100])}
      ${amb(40, 64, 4)}
      ${txt(10, 166, 'Sirene auf dem Dach, Toni vorne im Fahrerhaus', 'svt tiny')}
      ${ok ? `${dbl(106, 132, 52, 'st-acc')}${txt(90, 42, 'Abstand bleibt gleich', 'svt acc halo')}` : ''}
    `),
    wave: ok => wrap(`
      ${air(0, 0, 320, 180, 40, 5)}
      ${waves(56, 84, 0, 22, 330)}
      ${spr('w5siren', 41, 71, 3)}
      ${dbl(109, 131, 116)}
      ${txt(104, 134, ok ? 'λ = 1 m' : 'λ = ?', 'svm red halo')}
      ${txt(176, 26, 'f = 343 Hz', 'svm')}
      ${txt(176, 46, 'c = 343 m/s', 'svm')}
      ${txt(176, 64, '(relativ zur Luft)', 'svt tiny')}
      ${txt(196, 166, 'Luft = Medium', 'svt ink')}
    `),
    front: ok => {
      // vor dem Lösen: nur die Orte, an denen die Rettung die letzten Wellenberge ausgesendet hat
      const dots = Array.from({ length: 7 }, (_, k) => `<circle cx="${(150 - .4 * 16 * (k + 1)).toFixed(1)}" cy="86" r="2.6" class="fl-acc"/>`).join('');
      return wrap(`
        ${road(96, 34)}
        ${ok ? waves(150, 86, .4, 16, 340) : dots}
        ${speed(66, 112, [90, 97, 104])}
        ${amb(117, 84, 2)}
        ${arrow(150, 140, 196, 140, 'st-red thick')}
        ${txt(176, 158, 'v', 'svm red halo')}
        ${ok ? `${txt(232, 30, 'vorne: eng', 'svt acc bold halo')}${txt(14, 30, 'hinten: weit', 'svt acc bold halo')}` : txt(14, 30, 'Punkte: hier wurde ausgesendet', 'svt acc halo')}
        ${spr('einstein', 282, 130, 2)}
        ${spr('prof', 6, 128, 1.5, '', ZW_OVER)}
        ${txt(70, 176, 'übertrieben schnell gezeichnet', 'svt tiny halo')}
      `);
    },
    pitch: ok => wrap(`
      <line x1="40" y1="150" x2="306" y2="150" class="st-text"/>
      <line x1="40" y1="150" x2="40" y2="22" class="st-text"/>
      <line x1="40" y1="${FY(440)}" x2="306" y2="${FY(440)}" class="st-ink dash thin"/>
      ${ok ? `<line x1="40" y1="${FY(F_UP).toFixed(1)}" x2="172" y2="${FY(F_UP).toFixed(1)}" class="st-red thick"/>${txt(46, FY(F_UP) - 8, 'Rettung kommt: 467 Hz', 'svt red')}`
        : txt(90, FY(F_UP) - 4, '?', 'svt red bold', 'font-size="26"')}
      ${txt(236, FY(440) - 6, 'f = 440 Hz', 'svt ink tiny')}
      ${txt(150, 166, 'vorbei', 'svt tiny')}
      <line x1="172" y1="146" x2="172" y2="154" class="st-text"/>
      ${txt(270, 166, 'Zeit', 'svt tiny')}
      ${txt(6, 20, 'Tonhöhe', 'svt tiny')}
      ${txt(46, 176, 'f = 440 Hz, v = 20 m/s, Ohr direkt am Straßenrand', 'svt tiny')}
    `),
    loud: ok => {
      const pts = [];
      for (let x = 40; x <= 306; x += 3) { const u = (x - 172) / 30; pts.push(`${x},${(78 - 52 / Math.sqrt(1 + u * u)).toFixed(1)}`); }
      return wrap(`
        <line x1="40" y1="80" x2="306" y2="80" class="st-text"/>
        <polyline points="${pts.join(' ')}" class="st-ink thick" fill="none"/>
        ${txt(46, 20, 'Lautstärke', 'svt ink')}
        <line x1="40" y1="160" x2="306" y2="160" class="st-text"/>
        <line x1="40" y1="128" x2="306" y2="128" class="st-ink dash thin"/>
        ${ok ? '<polyline points="40,104 172,104 172,152 306,152" class="st-red thick" fill="none"/>'
          : `<polyline points="40,104 172,104" class="st-red thick" fill="none"/>${txt(228, 120, '?', 'svt red bold', 'font-size="24"')}`}
        ${txt(46, 98, 'Tonhöhe', 'svt red')}
        ${txt(110, 122, 'f', 'svm ink')}
        <line x1="172" y1="16" x2="172" y2="166" class="st-text dash thin"/>
        ${txt(178, 176, 'vorbei', 'svt tiny')}
        ${ok ? txt(200, 34, 'lauter ≠ höher', 'svt red bold', 'font-size="16"') : ''}
      `);
    },
    formula: ok => wrap(`
      <g filter="url(#wobble2)"><rect x="14" y="12" width="292" height="156" rx="4" class="fl-note"/></g>
      ${txt(28, 42, 'nähert sich:   f′ = f · c / (c − v)', 'svm')}
      ${txt(28, 70, 'entfernt sich: f′ = f · c / (c + v)', 'svm')}
      ${ok ? `${txt(28, 100, 'c = Schallgeschwindigkeit ≈ 343 m/s', 'svt red bold')}
        ${txt(28, 128, 'f = 440 Hz, v = 20 m/s:', 'svt')}
        ${txt(28, 152, `kommt: ${hz(F_UP)} · fährt weg: ${hz(F_DN)}`, 'svm ink')}` : txt(28, 112, 'c = ?', 'svm red', 'font-size="22"')}
    `),
    bike: ok => wrap(`
      ${road(100, 34)}
      ${air(0, 0, 320, 96, 24, 8)}
      ${waves(46, 84, 0, 18, 320)}
      ${amb(8, 82, 2)}
      <g class="st-text" fill="none" stroke-width="2.4">
        <circle cx="236" cy="122" r="11"/><circle cx="276" cy="122" r="11"/>
        <polyline points="236,122 252,104 268,122 276,122"/><line x1="252" y1="104" x2="250" y2="98"/><line x1="268" y1="104" x2="276" y2="122"/>
      </g>
      ${spr('prof', 236, 50, 2, '', ZW_OVER)}
      ${arrow(232, 150, 196, 150, 'st-red thick')}
      ${txt(212, 168, 'v', 'svm red')}
      ${ok ? `${txt(150, 26, 'λ bleibt gleich', 'svt acc bold halo')}${txt(150, 44, 'relativ zu Zweistein: c + v', 'svt ink halo')}` : txt(150, 26, 'Rettung steht, Luft ruht', 'svt ink halo')}
    `),
    compare: ok => wrap(`
      <defs><clipPath id="w5c-l"><rect x="0" y="0" width="156" height="180"/></clipPath><clipPath id="w5c-r"><rect x="164" y="0" width="156" height="180"/></clipPath></defs>
      <g clip-path="url(#w5c-l)">${air(0, 0, 156, 180, 18, 2)}${waves(56, 92, .5, 22, 300)}${spr('w5siren', 46, 82, 2)}${spr('w5ear', 130, 80, 2)}${arrow(48, 124, 88, 124, 'st-red')}</g>
      <g clip-path="url(#w5c-r)">${air(164, 0, 156, 180, 18, 9)}${waves(210, 92, 0, 22, 300)}${spr('w5siren', 200, 82, 2)}${spr('w5ear', 286, 80, 2)}${arrow(304, 124, 264, 124, 'st-red')}</g>
      <line x1="160" y1="0" x2="160" y2="160" class="st-text" stroke-width="3"/>
      ${txt(8, 18, 'Fall 1: Quelle fährt', 'svt ink bold halo')}
      ${txt(170, 18, 'Fall 2: Ohr fährt', 'svt ink bold halo')}
      ${txt(8, 150, ok ? 'f′ = 686 Hz' : 'f′ = ?', 'svm red halo')}
      ${txt(170, 150, ok ? 'f′ = 514,5 Hz' : 'f′ = ?', 'svm red halo')}
      <rect x="0" y="160" width="320" height="20" class="fl-sheet"/>
      ${txt(8, 175, 'f = 343 Hz, v = 171,5 m/s (halbe Schallgeschw.), Luft ruht', 'svt tiny')}
    `),
    light: ok => wrap(`
      ${space(30)}
      ${spr('sun', 18, 66, 3)}
      ${waves(39, 86, 0, 20, 300, 'st-light')}
      ${spr('rocket', 250, 70, 3, 'transform="rotate(90 268 88)"')}
      ${arrow(270, 132, 306, 132, 'st-red thick')}
      ${txt(272, 150, 'v', 'svm red')}
      ${ok ? `<g transform="rotate(-8 110 34)">${txt(84, 38, 'Äther', 'svt light', 'font-size="18"')}<line x1="80" y1="34" x2="138" y2="30" class="st-red thick"/></g>
        ${txt(150, 34, 'kein Medium', 'svt light')}` : txt(84, 34, 'Wer bewegt sich hier?', 'svt light')}
      ${txt(12, 166, 'es zählt nur die Relativgeschwindigkeit v', 'svt light')}
    `),
    redshift: ok => {
      const lab = W5Kit.specStrip({ x: 20, y: 34, w: 280, hgt: 26, lo: 400, hi: 700, id: 'w5g1', lines: [{ nm: 434, name: 'Hγ' }, { nm: 486.1, name: 'Hβ' }, { nm: 656.3, name: 'Hα' }] });
      const z = .035;
      const st = W5Kit.specStrip({ x: 20, y: 104, w: 280, hgt: 26, lo: 400, hi: 700, id: 'w5g2', lines: [{ nm: 434 * (1 + z), name: '' }, { nm: 486.1 * (1 + z), name: '' }, { nm: 656.3 * (1 + z), name: '' }] });
      return wrap(`
        ${txt(20, 26, 'Labor (Quelle ruht)', 'svt ink')}
        ${lab.svg}
        ${txt(20, 96, ok ? 'Stern, der sich entfernt' : 'Stern', 'svt red')}
        ${st.svg}
        ${[434, 486.1].map(nm => arrow(lab.X(nm), 84, st.X(nm * (1 + z)), 100, 'st-red')).join('')}
        ${txt(20, 152, '← blau', 'svt tiny')}${txt(262, 152, 'rot →', 'svt tiny')}
        ${txt(20, 172, ok ? 'Rotverschiebung (hier stark übertrieben)' : 'Verschiebung hier stark übertrieben', 'svt red')}
      `);
    },
    twins: ok => {
      const env = (x, y) => `<g><rect x="${x}" y="${y}" width="20" height="14" class="fl-note st-text" stroke-width="1.6"/><polyline points="${x},${y} ${x + 10},${y + 7} ${x + 20},${y}" class="st-text" fill="none" stroke-width="1.4"/></g>`;
      return wrap(`
        ${space(18)}
        ${spr('earth', 8, 68, 3)}
        ${spr('sun', 272, 66, 3)}
        ${env(64, 40)}${arrow(90, 47, 126, 47, 'st-beam')}
        ${env(186, 118)}${arrow(182, 125, 146, 125, 'st-beam')}${env(214, 118)}${env(242, 118)}
        ${txt(12, 24, 'Je ein Gruß pro eigenem Jahr – per Licht', 'svt light')}
        ${ok ? `${txt(60, 76, 'Hinflug: alle 3 Jahre einer', 'svt light tiny')}${txt(96, 156, 'Rückflug: 3 pro Jahr', 'svt light tiny')}${txt(12, 174, 'v = 0,8 c ⇒ Dopplerfaktor k = 3', 'svt light')}`
          : txt(12, 174, 'v = 0,8 c ⇒ Dopplerfaktor k = ?', 'svt light')}
      `);
    },
    radar: ok => wrap(`
      ${road(104, 34)}
      <g class="st-text" stroke-width="2"><line x1="30" y1="96" x2="20" y2="136"/><line x1="30" y1="96" x2="40" y2="136"/></g>
      <rect x="14" y="76" width="34" height="22" rx="3" class="fl-sheet st-text" stroke-width="2"/>
      ${txt(18, 92, 'Radar', 'svt tiny')}
      <g filter="url(#wobble2)"><path d="M224 96 h56 l10 12 v10 h-80 v-10 z" class="fl-ink"/><rect x="236" y="98" width="30" height="9" class="fl-water"/></g>
      <circle cx="226" cy="120" r="7" class="fl-dark"/><circle cx="276" cy="120" r="7" class="fl-dark"/>
      ${arrow(232, 146, 194, 146, 'st-red thick')}${txt(206, 164, 'v', 'svm red')}
      ${[0, 1, 2, 3, 4].map(k => `<path d="M${60 + k * 30} 70 q 8 16 0 32" class="st-ink" fill="none"/>`).join('')}
      ${[0, 1, 2, 3, 4].map(k => `<path d="M${200 - k * 22} 44 q -7 14 0 28" class="st-red" fill="none"/>`).join('')}
      ${txt(60, 66, 'hin: f', 'svt ink')}
      ${txt(96, 30, ok ? 'zurück: zweimal verschoben' : 'zurück: verschoben', 'svt red')}
      ${ok ? txt(20, 170, 'Δf ≈ 2 · v/c · f   (c = 3·10⁸ m/s)', 'svm') : txt(20, 170, 'c = 3·10⁸ m/s', 'svm')}
    `)
  };

  const ZW = WHO.zw, EIN = WHO.ein, TONI = WHO.toni, PROF = WHO.prof;
  /* cap = Situation (verrät die Antwort nicht), q.task = eigenständige Aufgabe für Claude, q.m = Quellmodus (Wiederholung),
     post = Erklärung nach dem Lösen, say = Sprechblase, sayPost = Sprechblase erst nach dem Lösen */
  const PANELS = [
    { s: 'title', cap: 'Einstein und Zweistein stehen am Gehsteig. Da kommt die **Rettung** mit Folgetonhorn: **Tatütata!** Genau beim Vorbeifahren klingt die Sirene plötzlich tiefer. **Leitfrage:** Warum ändert sich der Ton, obwohl niemand an der Sirene dreht?',
      say: { w: ZW, html: 'Hast du das gehört? Der Sanitäter hat einen tieferen Ton eingeschaltet!' } },
    { s: 'sani', cap: 'Sanitäter **Toni** fährt in der Rettung mit. Er sitzt vorne im Fahrerhaus, das Folgetonhorn ist auf dem Dach desselben Autos montiert. Umgeschaltet hat er nichts.',
      sayPost: { w: TONI, html: 'Ich drück nur einen Knopf. Bei mir vorne klingt das Horn die ganze Fahrt gleich.' },
      post: 'Sirene und Tonis Ohr fahren gemeinsam, ihr Abstand bleibt gleich. Jeder Wellenberg braucht bis zu seinem Ohr gleich lang: Toni hört immer den Originalton. Die Änderung hören nur Leute, an denen die Rettung vorbeifährt.',
      q: { m: 'comic', q: 'Toni sitzt in der fahrenden Rettung, die Sirene ist auf dem Dach desselben Autos. Welchen Ton hört Toni während der Fahrt?',
        task: 'Ein Rettungsauto fährt mit eingeschaltetem Folgetonhorn (Sirene) eine Straße entlang. Sanitäter Toni sitzt vorne im Fahrerhaus, die Sirene ist auf dem Dach desselben Autos montiert. Welchen Ton hört Toni während der Fahrt, verglichen mit dem Ton im Stand?',
        opts: [
          { t: 'Immer denselben Ton wie im Stand: Abstand bleibt gleich.', ok: true, why: 'Genau. Sirene und Ohr fahren gemeinsam, ihr Abstand ändert sich nicht. Jeder Wellenberg braucht gleich lang zu Toni, also kommen sie im selben Takt an, in dem sie starten.' },
          { t: 'Einen höheren Ton, weil die Rettung schnell fährt.', why: 'Höher wird der Ton nur, wenn sich der Abstand zwischen Quelle und Ohr verkleinert. Toni fährt mit der Sirene mit, ihr Abstand bleibt gleich.' },
          { t: 'Vorher einen höheren, nach dem Vorbeifahren einen tieferen.', why: 'Das hören die Leute am Gehsteig. Toni fährt nie an der Sirene vorbei, er fährt mit ihr.' }
        ], hint: 'Ändert sich der Abstand zwischen Sirene und Tonis Ohr?' } },
    { s: 'wave', cap: 'Schall ist eine Welle in der **Luft**: Verdichtungen (**Wellenberge**) laufen mit $c ≈ 343$ m/s **relativ zur Luft** davon. **Schall braucht ein Medium.** Die **Frequenz** $f$ zählt die Wellenberge pro Sekunde, die **Wellenlänge** $λ$ ist ihr Abstand. Es gilt $c = λ·f$.',
      q: { m: 'comic', q: 'Eine stehende Sirene sendet $f = 343$ Hz, der Schall läuft mit $c = 343$ m/s durch ruhende Luft. Wie groß ist der Abstand $λ$ zweier Wellenberge?',
        task: 'Eine stehende Sirene sendet einen Ton mit der Frequenz f = 343 Hz. Der Schall läuft mit c = 343 m/s durch ruhende Luft. Wie groß ist die Wellenlänge λ, also der Abstand zweier Wellenberge?',
        opts: [
          { t: '$λ = 1$ m', ok: true, why: '$λ = \\frac{c}{f} = \\frac{343\\,\\text{m/s}}{343\\,\\text{Hz}} = 1$ m.' },
          { t: '$λ = 343$ m', why: '343 m legt der Schall in einer Sekunde zurück. In dieser Sekunde starten aber 343 Wellenberge, zwischen zwei liegt also nur 1 m.' },
          { t: '$λ = 0{,}5$ m', why: '0,5 m wäre der Abstand von einem Wellenberg zum nächsten Wellental. $λ$ misst von Wellenberg zu Wellenberg: $λ = c/f = 1$ m.' }
        ], hint: '$c = λ·f$, nach $λ$ umstellen.' } },
    { s: 'front', cap: 'Jetzt fährt die Rettung mit $v$ nach rechts. In einer Periode $T = 1/f$ läuft ein Wellenberg um $c·T$ weiter, die Rettung fährt in derselben Zeit um $v·T$ weiter. Jeder Wellenberg ist ein Kreis um den Punkt, an dem er ausgesendet wurde.',
      post: '**Vorne drängen sich die Wellenberge zusammen:** Der nächste startet um $v·T$ näher am vorigen, $λ\' = (c − v)·T$. **Hinten ziehen sie sich auseinander:** $λ\' = (c + v)·T$.',
      q: { m: 'comic', q: 'Die Rettung fährt nach rechts und sendet dabei ständig Wellenberge aus. Wo liegen die Wellenberge enger beisammen?',
        task: 'Ein Rettungsauto fährt mit der Geschwindigkeit v (kleiner als die Schallgeschwindigkeit c) nach rechts und sendet mit seiner Sirene ständig Wellenberge aus. Die Luft ruht. Wo liegen die Wellenberge enger beisammen: vor dem Auto, hinter dem Auto oder überall gleich?',
        opts: [
          { t: 'Vor der Rettung, also in Fahrtrichtung, enger.', ok: true, why: 'Richtig: Vorne startet jeder Wellenberg um $v·T$ näher am vorigen, der Abstand ist $λ\' = (c − v)·T$. Hinten ist er $λ\' = (c + v)·T$.' },
          { t: 'Hinter der Rettung, also gegen die Fahrtrichtung.', why: 'Hinten fährt die Rettung von jedem Wellenberg weg, bevor sie den nächsten aussendet. Dort ist der Abstand größer: $λ\' = (c + v)·T$.' },
          { t: 'Nirgends, weil der Schall überall mit $c$ läuft.', why: 'Die Geschwindigkeit ist überall $c$, aber die Startpunkte wandern mit der Rettung mit. Darum ändern sich die Abstände.' }
        ], hint: 'Wo startet der nächste Wellenberg, wenn die Rettung inzwischen weitergefahren ist?' } },
    { s: 'pitch', cap: 'Vor der Rettung ist $λ\' = λ − v·T$ kleiner als in ruhender Luft. Der Schall kommt trotzdem mit $c$ bei Einstein an, also treffen pro Sekunde **mehr** Wellenberge ein: Er hört einen **höheren** Ton, $f\' = c/λ\'$. Im Diagramm: $f = 440$ Hz und $v = 20$ m/s (72 km/h).',
      post: 'Solange die Rettung mit gleicher Geschwindigkeit auf Einstein zufährt, bleibt $λ\'$ gleich: Der Ton bleibt **gleichbleibend höher**, hier konstant 467 Hz.',
      q: { m: 'comic', q: 'Die Rettung fährt mit konstanter Geschwindigkeit geradlinig genau auf Einstein zu (er steht direkt am Straßenrand). Wie verändert sich der Ton, den er hört, während sie näher kommt?',
        task: 'Ein Rettungsauto mit Sirene (f = 440 Hz) fährt mit konstanter Geschwindigkeit v = 20 m/s geradlinig genau auf Einstein zu, der direkt am Straßenrand steht. Die Luft ruht, c = 343 m/s. Wie verändert sich die Tonhöhe, die Einstein hört, während das Auto näher kommt?',
        opts: [
          { t: 'Er bleibt konstant und liegt höher als das Original.', ok: true, why: 'Die Tonhöhe hängt nur davon ab, wie schnell die Quelle auf ihn zukommt. Das bleibt gleich, also bleibt auch $f\'$ gleich: bei 440 Hz und 20 m/s konstant 467 Hz.' },
          { t: 'Er wird immer höher, je näher die Rettung kommt.', why: 'Der Abstand bestimmt nicht die Tonhöhe. Bei konstanter Geschwindigkeit bleibt $λ\'$ gleich und damit auch $f\'$. Was mit der Nähe zunimmt, ist die **Lautstärke**.' },
          { t: 'Weit weg klingt er normal, erst in der Nähe höher.', why: 'Auch weit weg liegen die Wellenberge vor der Rettung zusammengedrängt: $λ\' = (c − v)·T$ hängt nicht vom Abstand ab. Der Ton ist von Anfang an höher.' }
        ], hint: 'Hängt $λ\' = (c − v)·T$ vom Abstand ab?' } },
    { s: 'loud', cap: 'Was beim Näherkommen zunimmt, ist die **Lautstärke**: Die Amplitude wird größer, weil der Abstand kleiner wird. Die **Tonhöhe** (die Frequenz) bleibt dabei gleich. **Lauter ist nicht höher!**',
      post: 'Ab dem Vorbeifahren fährt die Rettung weg, hinten sind die Wellenberge auseinandergezogen: Der Ton **springt** von 467 Hz auf 416 Hz. Steht man ein Stück neben der Straße, fällt er nicht schlagartig, aber rasch: Dann zählt nur der Teil der Geschwindigkeit, der auf dich zu zeigt.',
      q: { m: 'comic', q: 'Die Rettung fährt geradlinig und ohne seitlichen Abstand an Einstein vorbei. Was passiert mit dem Ton in dem Moment, in dem sie an ihm vorbeifährt?',
        task: 'Ein Rettungsauto mit Sirene fährt mit konstanter Geschwindigkeit geradlinig und ohne seitlichen Abstand an Einstein vorbei. Was passiert mit der Tonhöhe, die er hört, genau in dem Moment, in dem es an ihm vorbeifährt?',
        opts: [
          { t: 'Er springt von höher auf tiefer als das Original.', ok: true, why: 'Vorher $f\' = f·\\frac{c}{c − v}$, nachher $f\' = f·\\frac{c}{c + v}$. Bei 440 Hz und 20 m/s springt er von 467 Hz auf 416 Hz.' },
          { t: 'Er wird lauter, die Tonhöhe bleibt aber gleich.', why: 'Die Tonhöhe springt sehr wohl: Ab dem Vorbeifahren entfernt sich die Rettung, $λ\'$ wird größer, der Ton tiefer. Die Lautstärke ist beim Vorbeifahren am größten und nimmt danach ab.' },
          { t: 'Er fällt langsam, schon lange vor dem Vorbeifahren.', why: 'Bei konstanter Geschwindigkeit sind die Abstände vor und hinter der Rettung jeweils konstant. Die Änderung passiert genau beim Vorbeifahren.' }
        ], hint: 'Vorher kommt sie auf ihn zu, nachher fährt sie weg.' } },
    { s: 'formula', cap: 'Aus $λ\' = \\frac{c − v}{f}$ und $f\' = \\frac{c}{λ\'}$ folgt die Formel für eine Quelle, die sich nähert: $f\' = f·\\frac{c}{c − v}$. Entfernt sie sich: $f\' = f·\\frac{c}{c + v}$.',
      sayPost: { w: PROF, html: 'In der Schallformel steckt die Schallgeschwindigkeit, nicht die Lichtgeschwindigkeit. Das ist der häufigste Fehler!' },
      post: `**Achtung:** $c$ ist hier die **Schallgeschwindigkeit** $≈ 343$ m/s. Mit 440 Hz und 20 m/s: Die Rettung kommt mit ${hz(F_UP)}, sie fährt weg mit ${hz(F_DN)}.`,
      q: { m: 'comic', q: 'Die Rettung (Ton $f = 440$ Hz) fährt mit $v = 20$ m/s auf dich zu. Welchen Wert setzt du in $f\' = f·\\frac{c}{c − v}$ für $c$ ein?',
        task: 'Ein Rettungsauto mit Sirene (f = 440 Hz) fährt mit v = 20 m/s auf dich zu. Für die Frequenz, die du hörst, gilt f′ = f·c/(c − v). Welchen Wert setzt du für c ein?',
        opts: [
          { t: '343 m/s, die Schallgeschwindigkeit', ok: true, why: 'Genau: $f\' = 440\\,\\text{Hz}·\\frac{343}{323} ≈ 467$ Hz.' },
          { t: '3·10⁸ m/s, die Lichtgeschwindigkeit', why: 'Es geht um Schall. $c$ ist die Geschwindigkeit der Welle in ihrem Medium. Mit $3·10^8$ m/s käme fast genau 440 Hz heraus – ein Effekt, den niemand hört.' },
          { t: '20 m/s, die Geschwindigkeit der Rettung', why: '20 m/s ist $v$. $c$ ist die Geschwindigkeit, mit der sich der Schall in der Luft ausbreitet.' }
        ], hint: 'Welche Welle ist hier unterwegs, und wie schnell ist sie?' } },
    { s: 'bike', cap: 'Jetzt steht die Rettung, ihre Sirene läuft weiter. Zweistein radelt mit $v$ auf sie zu, die Luft ruht.',
      post: 'In der Luft haben die Wellenberge ihren normalen Abstand $λ = c/f$. Aber Zweistein fährt ihnen entgegen: Relativ zu ihm kommen sie mit $c + v$ an, wie bei einem Boot, das gegen die Strömung fährt. Also $f\' = \\frac{c + v}{λ} = f·\\frac{c + v}{c}$. Fährt er weg: $f\' = f·\\frac{c − v}{c}$.',
      q: { m: 'comic', q: 'Zweistein radelt mit $v = 10$ m/s auf die stehende Rettung zu, deren Sirene läuft. Ändert sich dadurch der Abstand der Wellenberge in der Luft?',
        task: 'Ein Rettungsauto steht, seine Sirene läuft. Zweistein radelt mit v = 10 m/s auf das Auto zu, die Luft ruht. Ändert sich dadurch der Abstand der Wellenberge (die Wellenlänge) in der Luft?',
        opts: [
          { t: 'Nein, $λ$ bleibt gleich, er trifft die Wellen nur öfter.', ok: true, why: 'Die Wellenberge starten alle am selben Punkt, ihr Abstand in der Luft hängt nur von der Quelle ab. Zweistein fährt schneller durch sie durch: $f\' = f·\\frac{c + v}{c}$.' },
          { t: 'Ja, $λ$ wird kürzer, weil er sich der Sirene nähert.', why: 'Der Abstand der Wellenberge in der Luft entsteht bei der Quelle, und die steht. Zweisteins Fahrt ändert nur, wie oft er auf einen Wellenberg trifft.' },
          { t: 'Ja, $λ$ wird kürzer, weil der Schall jetzt mit $c + v$ läuft.', why: '$c + v$ ist die Geschwindigkeit der Wellenberge **relativ zu Zweistein**, nicht relativ zur Luft. In der Luft bleiben Geschwindigkeit $c$ und Abstand $λ$ gleich.' }
        ], hint: 'Wo entsteht der Abstand zwischen zwei Wellenbergen?' } },
    { s: 'compare', cap: 'Gleiche Geschwindigkeit, zwei Fälle: Einmal fährt die Sirene ($f = 343$ Hz) mit halber Schallgeschwindigkeit auf dich zu, und du stehst. Einmal steht die Sirene, und du fährst gleich schnell auf sie zu. Die Luft ruht.',
      post: 'Fall 1: $f\' = 343\\,\\text{Hz}·\\frac{343}{171{,}5} = 686$ Hz. Fall 2: $f\' = 343\\,\\text{Hz}·\\frac{514{,}5}{343} = 514{,}5$ Hz. **Beim Schall kommt es darauf an, wer sich gegenüber der Luft bewegt.**',
      q: { m: 'comic', q: 'Fall 1: Eine Sirene ($f = 343$ Hz) fährt mit $171{,}5$ m/s auf dich zu, du stehst. Fall 2: Die Sirene steht, du fährst mit $171{,}5$ m/s auf sie zu. Die Luft ruht. In welchem Fall hörst du den höheren Ton?',
        task: 'Fall 1: Eine Sirene (f = 343 Hz) fährt mit 171,5 m/s (halbe Schallgeschwindigkeit) auf dich zu, du stehst. Fall 2: Die Sirene steht, du fährst mit 171,5 m/s auf sie zu. Die Luft ruht, c = 343 m/s. In welchem Fall hörst du den höheren Ton?',
        opts: [
          { t: 'In Fall 1: 686 Hz statt 514,5 Hz.', ok: true, why: 'Fall 1: $f\' = 343\\,\\text{Hz}·\\frac{343}{171{,}5} = 686$ Hz. Fall 2: $f\' = 343\\,\\text{Hz}·\\frac{514{,}5}{343} = 514{,}5$ Hz.' },
          { t: 'In Fall 2: 686 Hz statt 514,5 Hz.', why: 'Vertauscht. Die Quelle, die sich nähert, drängt die Wellenberge zusammen: Faktor $\\frac{c}{c − v} = 2$. Der Beobachter, der sich nähert, bekommt nur $\\frac{c + v}{c} = 1{,}5$.' },
          { t: 'Gleich hoch, es zählt nur die Relativgeschwindigkeit.', why: 'Das gilt beim Licht, nicht beim Schall. Schall breitet sich in der Luft aus, darum zählt, wer sich gegenüber der Luft bewegt.' }
        ], hint: 'Rechne beide Fälle mit den Formeln für Quelle und Beobachter.' } },
    { s: 'light', cap: 'Und Licht? Beim Licht zählt **nur die Relativgeschwindigkeit** $v$ von Quelle und Beobachter. Ob die Sonne steht und die Rakete fliegt oder umgekehrt, ändert nichts an der gemessenen Wellenlänge.',
      sayPost: { w: EIN, html: 'Kein Äther, also kein „wer bewegt sich wirklich?“. Nur die Relativgeschwindigkeit ist messbar.' },
      post: 'Licht braucht **kein Medium**, das hat das Michelson-Morley-Experiment gezeigt. Ohne Äther gibt es kein „gegenüber dem Medium“. Die Lichtformel ist **symmetrisch** und enthält die **Zeitdilatation**. Entfernt sich die Quelle: $λ\' = λ·\\sqrt{\\frac{1 + v/c}{1 − v/c}}$ mit $c = 3·10^8$ m/s.',
      q: { m: 'comic', q: 'Beim Schall hängt der Dopplereffekt davon ab, ob sich die Quelle oder der Beobachter gegenüber der Luft bewegt. Warum kann es beim Licht nicht darauf ankommen, wer von beiden sich bewegt?',
        task: 'Beim Schall hängt der Dopplereffekt davon ab, ob sich die Quelle oder der Beobachter gegenüber der Luft bewegt. Beim Licht zählt nur die Relativgeschwindigkeit von Quelle und Beobachter. Warum kann es beim Licht nicht darauf ankommen, wer von beiden sich bewegt?',
        opts: [
          { t: 'Weil es kein Medium gibt, gegenüber dem man sich bewegt.', ok: true, why: 'Genau. Ohne Äther gibt es kein ausgezeichnetes Ruhesystem (Postulat 1). Messbar ist nur die Relativgeschwindigkeit von Quelle und Beobachter.' },
          { t: 'Weil Licht so schnell ist, dass der Unterschied winzig wird.', why: 'Die Lichtformel ist **exakt** symmetrisch, bei jeder Geschwindigkeit – nicht nur ungefähr.' },
          { t: 'Weil Licht relativ zu jeder Quelle mit $c + v$ unterwegs ist.', why: 'Nein: Postulat 2 sagt, Licht ist für alle mit $c$ unterwegs, nie mit $c + v$.' }
        ], hint: 'Wogegen bewegt sich beim Schall die Quelle oder der Beobachter? Gibt es das beim Licht?' } },
    { s: 'redshift', cap: 'In der Astronomie: Sterne und Galaxien zeigen **Spektrallinien** bei festen Wellenlängen, z. B. die rote Wasserstofflinie Hα bei 656,3 nm im Labor. Rot liegt am langwelligen Ende des sichtbaren Spektrums, Blau am kurzwelligen.',
      post: 'Entfernt sich ein Stern, sind alle Linien zu größeren Wellenlängen verschoben: **Rotverschiebung**. Kommt er näher: **Blauverschiebung**. Für $v ≪ c$ gilt $z = \\frac{Δλ}{λ} ≈ \\frac{v}{c}$, hier $z = \\frac{0{,}2}{656{,}3} ≈ 3·10^{−4}$, also $v ≈ 91$ km/s.',
      q: { m: 'comic', q: 'Im Spektrum eines Sterns liegt die Wasserstofflinie Hα bei 656,5 nm, im Labor (ruhende Quelle) bei 656,3 nm. Was folgt daraus?',
        task: 'Im Spektrum eines Sterns liegt die Wasserstofflinie Hα bei 656,5 nm. Im Labor, bei ruhender Quelle, liegt sie bei 656,3 nm. Was folgt daraus für die Bewegung des Sterns?',
        opts: [
          { t: 'Der Stern entfernt sich von uns (Rotverschiebung).', ok: true, why: 'Größere Wellenlänge heißt: zum roten Ende verschoben, er entfernt sich. $z = \\frac{0{,}2}{656{,}3} ≈ 3·10^{−4}$, also $v ≈ z·c ≈ 91$ km/s.' },
          { t: 'Der Stern kommt auf uns zu (Blauverschiebung).', why: 'Umgekehrt: Kommt er näher, werden die Wellenlängen kürzer (Richtung Blau). Hier ist $λ$ größer geworden.' },
          { t: 'Der Stern ist kühler als ein Stern mit Hα bei 656,3 nm.', why: 'Die Temperatur bestimmt, welche Farbe am hellsten leuchtet, aber nicht, wo die Linien liegen. Verschoben werden die Linien durch die Bewegung.' }
        ], hint: 'Ist die Linie Richtung Rot oder Richtung Blau gewandert? Und was macht Entfernen mit den Wellenbergen?' } },
    { s: 'twins', cap: 'Erinnerst du dich an die **Geburtstagsgrüße** der Zwillinge? Zweistein fliegt mit $0{,}8\\,c$ zu einem Stern und zurück, Einstein bleibt auf der Erde. Jeder schickt pro **eigenem** Jahr einen Gruß per Licht. Wie oft die Grüße ankommen, bestimmt der Dopplerfaktor des Lichts $k = \\sqrt{\\frac{1 + v/c}{1 − v/c}}$.',
      post: 'Bei $0{,}8\\,c$ ist $k = 3$: Auf dem Hinflug kommt bei Zweistein nur **alle 3 Jahre** ein Gruß an, auf dem Rückflug **3 pro Jahr**. Im Grußkarten-Zähler zählst du alles nach.',
      q: { m: 'comic', q: 'Bei $v = 0{,}8\\,c$: Wie groß ist der Dopplerfaktor $k = \\sqrt{\\frac{1 + v/c}{1 − v/c}}$?',
        task: 'Zwillingsparadoxon mit Licht-Grüßen: Zweistein fliegt mit v = 0,8 c zu einem Stern und zurück. Wie groß ist der Dopplerfaktor k = √((1 + v/c)/(1 − v/c)) bei dieser Geschwindigkeit?',
        opts: [
          { t: '$k = 3$', ok: true, why: '$k = \\sqrt{\\frac{1{,}8}{0{,}2}} = \\sqrt{9} = 3$.' },
          { t: '$k = 9$', why: '9 ist erst $\\frac{1{,}8}{0{,}2}$ – die Wurzel fehlt noch: $\\sqrt{9} = 3$.' },
          { t: '$k = 1{,}8$', why: '1,8 ist nur der Zähler $1 + 0{,}8$. Teil noch durch $1 − 0{,}8 = 0{,}2$ und zieh die Wurzel.' }
        ], hint: 'Erst den Bruch ausrechnen, dann die Wurzel ziehen.' } },
    { s: 'radar', cap: 'Und die Polizei? Ein **Radargerät** sendet Mikrowellen (elektromagnetische Wellen wie Licht, also $c = 3·10^8$ m/s) zu einem Auto, das auf das Gerät zufährt. Das Auto wirft die Welle zurück, das Gerät misst die Frequenzverschiebung. Sie ist etwa doppelt so groß wie bei einer Quelle, die sich einfach nähert.',
      sayPost: { w: ZW, html: 'Doppelt erwischt. Na super.' },
      post: 'Das Auto empfängt die Welle als Beobachter, der sich auf das Gerät zubewegt (**1. Verschiebung**), und wirft sie als Quelle zurück, die sich auf das Gerät zubewegt (**2. Verschiebung**): $Δf ≈ 2·\\frac{v}{c}·f$ für $v ≪ c$.',
      q: { m: 'comic', q: 'Ein Radargerät misst die Geschwindigkeit eines Autos mit der Frequenzverschiebung der reflektierten Welle. Warum ist diese Verschiebung ungefähr doppelt so groß wie bei einer Quelle, die sich einfach nähert?',
        task: 'Ein Radargerät der Polizei sendet Mikrowellen (c = 3·10^8 m/s) zu einem Auto, das direkt auf das Gerät zufährt. Das Auto wirft die Welle zurück, das Gerät misst die Frequenzverschiebung. Warum ist diese Verschiebung ungefähr doppelt so groß wie bei einer Quelle, die sich einfach nähert?',
        opts: [
          { t: 'Weil das Auto die Welle erst empfängt und dann zurückwirft.', ok: true, why: 'Genau, zweimal Doppler: empfangen als Beobachter, der sich nähert, zurückgeworfen als Quelle, die sich nähert. $f\'\' ≈ f·(1 + \\frac{v}{c})^2 ≈ f·(1 + 2\\frac{v}{c})$.' },
          { t: 'Weil die Welle hin und zurück doppelt so lang unterwegs ist.', why: 'Die Laufzeit ändert die Frequenz nicht. Verschoben wird die Frequenz am Auto – und das passiert zweimal.' },
          { t: 'Weil Radarwellen doppelt so schnell sind wie Licht.', why: 'Radarwellen sind elektromagnetische Wellen und genau so schnell wie Licht: $c$.' }
        ], hint: 'Was macht das Auto mit der Welle? Zähl die Verschiebungen.' } }
  ];
  W5Data.comic = PANELS;
  W5Data.comicScenes = SCENES;

  /* Wiederholung (Welt 10): Jede Vorhersage-Frage nennt ihre Situation selbst (ohne Bild, ohne „oben“) und kommt in den Pool,
     dieselben Objekte wie im Comic. Die Bildtexte (cap, post) bleiben im Comic. */
  if (typeof registerReview === 'function') registerReview('w5', { mcq: PANELS.filter(P => P.q).map(P => P.q) });

  registerMode('w5', 'comic', (root, ctx) => {
    let idx = 0, mistakes = 0, ended = false; // nach dem Abschluss nichts mehr speichern: beim nächsten Mal geht es vorne los
    const solved = new Set();
    const saved = Store.data.parts['w5/comic'] || {};
    // Zwischenstand (auch bei einer Wiederholung). Nach dem Abschluss ist er leer.
    if (Number.isInteger(saved.page) && saved.page > 0 && saved.page < PANELS.length) idx = saved.page;
    if (Number.isFinite(saved.mistakes)) mistakes = Math.max(0, saved.mistakes);
    if (Array.isArray(saved.solved)) saved.solved.forEach(i => { if (Number.isInteger(i) && i >= 0 && i < PANELS.length) solved.add(i); });

    const stage = h('div', { class: 'comic' });
    // Parallaxe: Kritzel im Hintergrund wandern beim Blättern langsamer als die Bilder davor
    let lastIdx = 0;
    const prev = h('button', { class: 'btn', type: 'button', 'aria-label': 'Vorheriges Bild' }, '←');
    const next = h('button', { class: 'btn primary', type: 'button' }, 'Weiter →');
    const count = h('div', { class: 'comic-count pixel' });
    root.append(stage, h('div', { class: 'comic-nav' }, prev, count, next), h('p', { class: 'kbd-hint center' }, 'Tippen oder Pfeiltasten.'));

    function persist() {
      if (ended) return;
      Store.data.parts['w5/comic'] = { page: idx, solved: [...solved], mistakes };
      Store.save();
    }
    const sayEl = s => {
      if (!s) return null;
      const box = W5Kit.say(s.w, s.html), b = box.querySelector('.bubble');
      if (b) { b.classList.add('kk-pop'); b.style.setProperty('--d', '160ms'); b.style.setProperty('--pop-origin', '8% 50%'); }
      return box;
    };
    /* Panel zeichnet sich: erst Umriss (Wellenberge, Pfeile, Kurven), dann die Füllung (Straße, Zettel). Nur Deko:
       Elemente und Maße der Szene bleiben, es kommen nur Klassen dazu. */
    const DRAW = 'circle.w5-crest, polyline.st-ink.thick, polyline.st-red, line.st-red:not(.dash), g.st-red > *, g.st-acc > *, line.st-acc';
    function decorate(el, had) {
      const svg = el.querySelector('svg');
      if (!svg) return;
      if (had) {
        // nach dem Lösen: nur das Neue (Beschriftungen, Werte) poppt, der Rest bleibt stehen
        let n = 0;
        svg.querySelectorAll('text, line, polyline, circle, g.st-acc, g.st-red').forEach(e => {
          if (had.has(e.outerHTML)) return;
          e.classList.add('kk-pop'); e.style.setProperty('--d', Math.min(n++, 6) * 60 + 'ms');
        });
        return;
      }
      let i = 0;
      svg.querySelectorAll(DRAW).forEach(e => { e.setAttribute('pathLength', '1'); e.classList.add('kk-draw'); e.style.setProperty('--d', Math.min(i++, 20) * 40 + 'ms'); });
      svg.querySelectorAll('.fl-road, .fl-note').forEach(e => { e.classList.add('kk-fill'); e.style.setProperty('--d', '120ms'); });
    }
    const postEl = P => (P.post ? h('div', { class: 'note w5-after', html: rich(P.post) }) : null);

    function show(dir = 0) {
      const P = PANELS[idx];
      // Ohne Frage-Karte bekommt Claude nur den Bildtext (keine Bildnummer: Claude kennt das Spiel nicht)
      ctx.setHelp({ task: plain(P.cap), answer: '', feedback: '', values: {} });
      stage.innerHTML = '';
      const isSolved = solved.has(idx);
      const sceneEl = h('div', { class: 'w5-scene-body', html: SCENES[P.s](isSolved || !P.q) });
      // Kritzel liegen hinter der Szene und wandern beim Blättern langsamer (Hintergrund 14 px je Bild)
      const doodle = h('div', { class: 'w5-doodle', 'aria-hidden': 'true', html: DOODLE });
      const dsvg = doodle.firstElementChild;
      dsvg.style.setProperty('--px', (-lastIdx * 14) + 'px');
      requestAnimationFrame(() => requestAnimationFrame(() => dsvg.style.setProperty('--px', (-idx * 14) + 'px')));
      lastIdx = idx;
      const sceneWrap = h('div', { class: 'scene' }, doodle, sceneEl);
      decorate(sceneEl, null);
      const panel = h('article', { class: 'panel' + (dir ? (dir > 0 ? ' in-r' : ' in-l') : '') },
        h('div', { class: 'cap', html: rich(P.cap) }),
        sceneWrap,
        sayEl(P.say),
        isSolved ? sayEl(P.sayPost) : null);
      if (P.q) {
        const cq = h('div', { class: 'cq' });
        const k = idx;
        // Gelöste Fragen bleiben als gelöste Karte stehen (auch nach dem Neuladen), mit eigenem Kontext
        const card = mcq({
          q: P.q.q, label: P.q.label || 'Vorhersage', opts: P.q.opts, hint: P.q.hint, compact: true,
          task: P.q.task || P.q.q, done: isSolved,
          onDone: () => {
            solved.add(k);
            persist(); updateNav();
            if (k !== idx) return;
            // Jetzt erst: Beschriftungen der Szene, Sprechblase danach und die Erklärung
            const had = new Set([...sceneEl.querySelectorAll('svg *')].map(e => e.outerHTML));
            sceneEl.innerHTML = SCENES[P.s](true);
            decorate(sceneEl, had);
            const b = sayEl(P.sayPost);
            if (b) sceneWrap.after(b);
            const p = postEl(P);
            if (p) cq.append(p);
          }
        });
        askCtx(card, { lab: false });
        if (!isSolved) liveMiss(card, d => { if (ended) return; mistakes += d; persist(); });
        cq.append(card);
        if (isSolved) { const p = postEl(P); if (p) cq.append(p); }
        panel.append(cq);
      }
      stage.append(panel);
      updateNav();
      persist();
    }
    function updateNav() {
      const P = PANELS[idx];
      count.textContent = `${idx + 1} / ${PANELS.length}`;
      prev.disabled = idx === 0;
      const blocked = !!P.q && !solved.has(idx);
      next.disabled = blocked;
      next.textContent = blocked ? 'Erst Frage lösen' : (idx === PANELS.length - 1 ? 'Comic abschließen' : 'Weiter →');
      next.setAttribute('aria-label', blocked ? 'Erst die Frage lösen' : idx === PANELS.length - 1 ? 'Comic abschließen' : 'Nächstes Bild');
    }
    function go(d) {
      if (d > 0) {
        if (next.disabled) return; // auch nach dem Abschluss („Hier bleiben“) weiter blättern bzw. erneut abschließen
        if (idx === PANELS.length - 1) {
          ended = true;
          ctx.finish(starsFrom(mistakes, 1, 3), `Comic geschafft! ${mistakes === 0 ? 'Alle Vorhersagen auf Anhieb richtig.' : `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'} bei den Vorhersagen.`} Im Wellenfronten-Labor kannst du alles selbst ausprobieren.`);
          Progress.clearPart('w5', 'comic');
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
})();
