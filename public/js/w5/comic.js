'use strict';
/* =====================================================================
   Welt 5 · Modus 1: Comic „Die Sirene“
   Die Rettung fährt vorbei. Panels zum Durchtippen, dazwischen
   Vorhersage-Fragen (offene Frage blockiert „Weiter“). Wellenberge
   sind exakt gezeichnet (Wellenberg k startet bei t_k = k·T am Ort der Quelle).
   ===================================================================== */
(() => {
  const { spr, txt, arrow, wrap, crestsSvg, ZW_OVER, WHO } = W5Kit;

  /* ---------- Bausteine ---------- */
  const road = (y = 96, hgt = 34) => `<rect x="0" y="${y}" width="320" height="${hgt}" class="fl-road"/><line x1="0" y1="${y + hgt / 2}" x2="320" y2="${y + hgt / 2}" class="st-lane"/><line x1="0" y1="${y + hgt}" x2="320" y2="${y + hgt}" class="st-text" stroke-width="2"/>`;
  /** Rettungsauto (26×13 Pixel), flip = fährt nach links */
  const amb = (x, y, s = 3, flip = false) => flip ? `<g transform="translate(${x + 26 * s} 0) scale(-1 1)">${spr('w5amb', 0, y, s)}</g>` : spr('w5amb', x, y, s);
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

  const SCENES = {
    title: () => wrap(`
      ${road(92, 36)}
      ${waves(64, 78, .45, 13, 340, 'w5-crest faint')}
      ${amb(14, 76, 3)}
      ${arrow(98, 140, 140, 140, 'st-red thick')}
      ${txt(150, 44, 'TATÜTATA!', 'svt siren', 'font-size="19" transform="rotate(-6 150 44)"')}
      ${spr('einstein', 198, 128, 3)}
      ${spr('prof', 252, 132, 2, '', ZW_OVER)}
      ${txt(8, 20, 'Die Rettung kommt. Und dann kippt der Ton.', 'svt tiny halo')}
    `),
    sani: () => wrap(`
      ${road(100, 36)}
      ${waves(106, 70, .3, 15, 330, 'w5-crest faint')}
      ${amb(40, 64, 4)}
      ${dbl(106, 132, 52, 'st-acc')}
      ${txt(90, 42, 'Abstand bleibt gleich', 'svt acc halo')}
      ${txt(10, 160, 'Sirene (Dach) und Tonis Ohr (Fahrerhaus) fahren gemeinsam:', 'svt tiny')}
      ${txt(10, 174, 'jeder Wellenberg braucht gleich lang zu Toni.', 'svt tiny')}
    `),
    wave: () => wrap(`
      ${air(0, 0, 320, 180, 40, 5)}
      ${waves(56, 84, 0, 22, 330)}
      ${spr('w5siren', 41, 71, 3)}
      ${dbl(109, 131, 116)}
      ${txt(104, 134, 'λ = 1 m', 'svm red halo')}
      ${txt(176, 26, 'f = 343 Hz', 'svm')}
      ${txt(176, 46, 'c = 343 m/s', 'svm')}
      ${txt(176, 64, '(relativ zur Luft)', 'svt tiny')}
      ${txt(196, 166, 'Luft = Medium', 'svt ink')}
    `),
    front: () => wrap(`
      ${road(96, 34)}
      ${waves(150, 86, .4, 16, 340)}
      ${amb(117, 84, 2)}
      ${arrow(150, 140, 196, 140, 'st-red thick')}
      ${txt(176, 158, 'v', 'svm red halo')}
      ${txt(232, 30, 'vorne: eng', 'svt acc bold halo')}
      ${txt(14, 30, 'hinten: weit', 'svt acc bold halo')}
      ${spr('einstein', 282, 130, 2)}
      ${spr('prof', 6, 128, 1.5, '', ZW_OVER)}
      ${txt(70, 176, 'übertrieben schnell gezeichnet', 'svt tiny halo')}
    `),
    pitch: () => wrap(`
      <line x1="40" y1="150" x2="306" y2="150" class="st-text"/>
      <line x1="40" y1="150" x2="40" y2="22" class="st-text"/>
      <line x1="40" y1="${FY(440)}" x2="306" y2="${FY(440)}" class="st-ink dash thin"/>
      <polyline points="40,${FY(F_UP).toFixed(1)} 172,${FY(F_UP).toFixed(1)} 172,${FY(F_DN).toFixed(1)} 306,${FY(F_DN).toFixed(1)}" class="st-red thick" fill="none"/>
      ${txt(46, FY(F_UP) - 8, 'Rettung kommt: 467 Hz', 'svt red')}
      ${txt(178, FY(F_DN) + 16, 'fährt weg: 416 Hz', 'svt red')}
      ${txt(236, FY(440) - 6, 'f = 440 Hz', 'svt ink tiny')}
      ${txt(150, 166, 'vorbei', 'svt tiny')}
      <line x1="172" y1="146" x2="172" y2="154" class="st-text"/>
      ${txt(270, 166, 'Zeit', 'svt tiny')}
      ${txt(6, 20, 'Tonhöhe', 'svt tiny')}
      ${txt(46, 176, 'f = 440 Hz, v = 20 m/s, Ohr direkt am Straßenrand', 'svt tiny')}
    `),
    loud: () => {
      const pts = [];
      for (let x = 40; x <= 306; x += 3) { const u = (x - 172) / 30; pts.push(`${x},${(78 - 52 / Math.sqrt(1 + u * u)).toFixed(1)}`); }
      return wrap(`
        <line x1="40" y1="80" x2="306" y2="80" class="st-text"/>
        <polyline points="${pts.join(' ')}" class="st-ink thick" fill="none"/>
        ${txt(46, 20, 'Lautstärke', 'svt ink')}
        <line x1="40" y1="160" x2="306" y2="160" class="st-text"/>
        <line x1="40" y1="128" x2="306" y2="128" class="st-ink dash thin"/>
        <polyline points="40,104 172,104 172,152 306,152" class="st-red thick" fill="none"/>
        ${txt(46, 98, 'Tonhöhe', 'svt red')}
        ${txt(236, 122, 'f', 'svm ink')}
        <line x1="172" y1="16" x2="172" y2="166" class="st-text dash thin"/>
        ${txt(178, 176, 'vorbei', 'svt tiny')}
        ${txt(200, 34, 'lauter ≠ höher', 'svt red bold', 'font-size="16"')}
      `);
    },
    formula: () => wrap(`
      <g filter="url(#wobble2)"><rect x="14" y="12" width="292" height="156" rx="4" class="fl-note"/></g>
      ${txt(28, 42, "nähert sich:   f′ = f · c / (c − v)", 'svm')}
      ${txt(28, 70, "entfernt sich: f′ = f · c / (c + v)", 'svm')}
      ${txt(28, 100, 'c = Schallgeschwindigkeit ≈ 343 m/s', 'svt red bold')}
      ${txt(28, 128, 'f = 440 Hz, v = 20 m/s:', 'svt')}
      ${txt(28, 152, `kommt: ${fmt(F_UP, 1)} Hz · fährt weg: ${fmt(F_DN, 1)} Hz`, 'svm ink')}
    `),
    bike: () => wrap(`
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
      ${txt(150, 26, 'λ bleibt gleich', 'svt acc bold halo')}
      ${txt(150, 44, 'relativ zu Zweistein: c + v', 'svt ink halo')}
    `),
    compare: () => wrap(`
      <defs><clipPath id="w5c-l"><rect x="0" y="0" width="156" height="180"/></clipPath><clipPath id="w5c-r"><rect x="164" y="0" width="156" height="180"/></clipPath></defs>
      <g clip-path="url(#w5c-l)">${air(0, 0, 156, 180, 18, 2)}${waves(56, 92, .5, 22, 300)}${spr('w5siren', 46, 82, 2)}${spr('w5ear', 130, 80, 2)}${arrow(48, 124, 88, 124, 'st-red')}</g>
      <g clip-path="url(#w5c-r)">${air(164, 0, 156, 180, 18, 9)}${waves(210, 92, 0, 22, 300)}${spr('w5siren', 200, 82, 2)}${spr('w5ear', 286, 80, 2)}${arrow(304, 124, 264, 124, 'st-red')}</g>
      <line x1="160" y1="0" x2="160" y2="160" class="st-text" stroke-width="3"/>
      ${txt(8, 18, 'Fall 1: Quelle fährt', 'svt ink bold halo')}
      ${txt(170, 18, 'Fall 2: Ohr fährt', 'svt ink bold halo')}
      ${txt(8, 150, 'f′ = 686 Hz', 'svm red halo')}
      ${txt(170, 150, 'f′ = 514,5 Hz', 'svm red halo')}
      <rect x="0" y="160" width="320" height="20" class="fl-sheet"/>
      ${txt(8, 175, 'f = 343 Hz, v = 171,5 m/s (halbe Schallgeschw.), Luft ruht', 'svt tiny')}
    `),
    light: () => wrap(`
      ${space(30)}
      ${spr('sun', 18, 66, 3)}
      ${waves(39, 86, 0, 20, 300, 'st-light')}
      ${spr('rocket', 250, 70, 3, 'transform="rotate(90 268 88)"')}
      ${arrow(270, 132, 306, 132, 'st-red thick')}
      ${txt(272, 150, 'v', 'svm red')}
      <g transform="rotate(-8 110 34)">${txt(84, 38, 'Äther', 'svt light', 'font-size="18"')}<line x1="80" y1="34" x2="138" y2="30" class="st-red thick"/></g>
      ${txt(150, 34, 'kein Medium', 'svt light')}
      ${txt(12, 166, 'nur die Relativgeschwindigkeit v zählt', 'svt light')}
    `),
    redshift: () => {
      const lab = W5Kit.specStrip({ x: 20, y: 34, w: 280, hgt: 26, lo: 400, hi: 700, id: 'w5g1', lines: [{ nm: 434, name: 'Hγ' }, { nm: 486.1, name: 'Hβ' }, { nm: 656.3, name: 'Hα' }] });
      const z = .035;
      const st = W5Kit.specStrip({ x: 20, y: 104, w: 280, hgt: 26, lo: 400, hi: 700, id: 'w5g2', lines: [{ nm: 434 * (1 + z), name: '' }, { nm: 486.1 * (1 + z), name: '' }, { nm: 656.3 * (1 + z), name: '' }] });
      return wrap(`
        ${txt(20, 26, 'Labor (Quelle ruht)', 'svt ink')}
        ${lab.svg}
        ${txt(140, 96, 'Stern, der sich entfernt', 'svt red')}
        ${st.svg}
        ${[434, 486.1].map(nm => arrow(lab.X(nm), 84, st.X(nm * (1 + z)), 100, 'st-red')).join('')}
        ${txt(20, 152, '← blau', 'svt tiny')}${txt(262, 152, 'rot →', 'svt tiny')}
        ${txt(20, 172, 'Rotverschiebung (hier stark übertrieben)', 'svt red')}
      `);
    },
    twins: () => {
      const env = (x, y) => `<g><rect x="${x}" y="${y}" width="20" height="14" class="fl-note st-text" stroke-width="1.6"/><polyline points="${x},${y} ${x + 10},${y + 7} ${x + 20},${y}" class="st-text" fill="none" stroke-width="1.4"/></g>`;
      return wrap(`
        ${space(18)}
        ${spr('earth', 8, 68, 3)}
        ${spr('sun', 272, 66, 3)}
        ${env(64, 40)}${arrow(90, 47, 126, 47, 'st-beam')}
        ${env(186, 118)}${arrow(182, 125, 146, 125, 'st-beam')}${env(214, 118)}${env(242, 118)}
        ${txt(12, 24, 'Je ein Gruß pro eigenem Jahr – per Licht', 'svt light')}
        ${txt(60, 76, 'Hinflug: alle 3 Jahre einer', 'svt light tiny')}
        ${txt(96, 156, 'Rückflug: 3 pro Jahr', 'svt light tiny')}
        ${txt(12, 174, 'v = 0,8 c ⇒ Dopplerfaktor k = 3', 'svt light')}
      `);
    },
    radar: () => wrap(`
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
      ${txt(96, 30, 'zurück: zweimal verschoben', 'svt red')}
      ${txt(20, 170, 'Δf ≈ 2 · v/c · f   (c = 3·10⁸ m/s)', 'svm')}
    `)
  };

  const ZW = WHO.zw, EIN = WHO.ein, TONI = WHO.toni, PROF = WHO.prof;
  const PANELS = [
    { s: 'title', cap: 'Einstein und Zweistein stehen am Gehsteig. Da kommt die **Rettung** mit Folgetonhorn: **Tatütata!** Genau beim Vorbeifahren klingt die Sirene plötzlich tiefer. **Leitfrage:** Warum ändert sich der Ton, obwohl niemand an der Sirene dreht?',
      say: { w: ZW, html: 'Hast du das gehört? Der Sanitäter hat einen tieferen Ton eingeschaltet!' } },
    { s: 'sani', cap: 'Sanitäter **Toni** fährt in der Rettung mit. Für ihn klingt das Folgetonhorn die ganze Fahrt über gleich: Sirene und Toni bewegen sich gemeinsam, ihr Abstand bleibt gleich. Jeder Wellenberg braucht bis zu seinem Ohr gleich lang.',
      say: { w: TONI, html: 'Ich drück nur einen Knopf. Bei mir vorne klingt das Horn immer gleich.' },
      q: { q: 'Sanitäter Toni sitzt in der fahrenden Rettung, die Sirene ist auf dem Dach desselben Autos. Welchen Ton hört Toni während der Fahrt?',
        opts: [
          { t: 'Immer denselben Ton wie im Stand: Sirene und Ohr fahren gemeinsam.', ok: true, why: 'Genau. Der Abstand zwischen Sirene und Ohr ändert sich nicht. Jeder Wellenberg braucht gleich lang zu Toni, also kommen sie im selben Takt an, in dem sie starten.' },
          { t: 'Einen höheren Ton, weil die Rettung so schnell fährt.', why: 'Höher wird der Ton nur, wenn sich der Abstand zwischen Quelle und Ohr verkleinert. Toni fährt mit der Sirene mit, ihr Abstand bleibt gleich.' },
          { t: 'Erst einen höheren, nach dem Vorbeifahren einen tieferen Ton.', why: 'Das hören die Leute am Gehsteig. Toni fährt nie an der Sirene vorbei, er fährt mit ihr.' }
        ], hint: 'Ändert sich der Abstand zwischen Sirene und Tonis Ohr?' } },
    { s: 'wave', cap: 'Schall ist eine Welle in der **Luft**: Verdichtungen (**Wellenberge**) laufen mit $c ≈ 343$ m/s **relativ zur Luft** davon. Erinnerst du dich an Welt 1? **Schall braucht ein Medium.** Die **Frequenz** $f$ zählt die Wellenberge pro Sekunde, die **Wellenlänge** $λ$ ist ihr Abstand. Es gilt $c = λ·f$.',
      q: { q: 'Eine stehende Sirene sendet $f = 343$ Hz, der Schall läuft mit $c = 343$ m/s durch ruhende Luft. Wie groß ist der Abstand $λ$ zweier Wellenberge?',
        opts: [
          { t: '$λ = 1$ m', ok: true, why: '$λ = \\frac{c}{f} = \\frac{343\\,\\text{m/s}}{343\\,\\text{Hz}} = 1$ m.' },
          { t: '$λ = 343$ m', why: '343 m legt der Schall in einer Sekunde zurück. In dieser Sekunde starten aber 343 Wellenberge, zwischen zwei liegt also nur 1 m.' },
          { t: '$λ = 0{,}5$ m', why: '0,5 m wäre der Abstand von einem Wellenberg zum nächsten Wellental. $λ$ misst von Wellenberg zu Wellenberg: $λ = c/f = 1$ m.' }
        ], hint: '$c = λ·f$, nach $λ$ umstellen.' } },
    { s: 'front', cap: 'Jetzt fährt die Rettung mit $v$. In einer Periode $T = 1/f$ läuft ein Wellenberg um $c·T$ weiter, die Rettung fährt ihm um $v·T$ hinterher. Der nächste Wellenberg startet also näher am vorigen: **Vorne drängen sich die Wellenberge zusammen, hinten ziehen sie sich auseinander.**',
      q: { q: 'Die Rettung fährt nach rechts und sendet dabei ständig Wellenberge aus. Wo liegen die Wellenberge enger beisammen?',
        opts: [
          { t: 'Vor der Rettung, also rechts in Fahrtrichtung.', ok: true, why: 'Richtig: Vorne ist der Abstand $λ\' = (c − v)·T$, hinten $λ\' = (c + v)·T$.' },
          { t: 'Hinter der Rettung, also links davon.', why: 'Hinten fährt die Rettung von jedem Wellenberg weg, bevor sie den nächsten aussendet. Dort ist der Abstand größer: $λ\' = (c + v)·T$.' },
          { t: 'Nirgends, weil der Schall überall mit $c$ läuft.', why: 'Die Geschwindigkeit ist überall $c$, aber die Startpunkte wandern mit der Rettung mit. Darum ändern sich die Abstände.' }
        ], hint: 'Wo startet der nächste Wellenberg, wenn die Rettung inzwischen weitergefahren ist?' } },
    { s: 'pitch', cap: 'Vorne ist $λ\' = λ − v·T$ kleiner. Der Schall kommt trotzdem mit $c$ an, also treffen pro Sekunde **mehr** Wellenberge ein: Einstein hört einen **höheren** Ton, $f\' = c/λ\'$. Solange die Rettung mit gleicher Geschwindigkeit auf ihn zufährt, bleibt $λ\'$ gleich – der Ton bleibt **gleichbleibend höher**. Das Diagramm gilt für $f = 440$ Hz und $v = 20$ m/s (72 km/h).',
      q: { q: 'Die Rettung fährt mit konstanter Geschwindigkeit geradlinig genau auf Einstein zu (er steht direkt am Straßenrand). Wie verändert sich der Ton, den er hört, während sie näher kommt?',
        opts: [
          { t: 'Er bleibt gleich hoch, aber höher als der Originalton.', ok: true, why: 'Die Tonhöhe hängt nur davon ab, wie schnell sich die Quelle auf ihn zubewegt. Das bleibt gleich, also bleibt auch $f\'$ gleich.' },
          { t: 'Er wird immer höher, je näher die Rettung kommt.', why: 'Der Abstand bestimmt nicht die Tonhöhe. Bei konstanter Geschwindigkeit bleibt $λ\'$ gleich und damit auch $f\'$. Was mit der Nähe zunimmt, ist die **Lautstärke**.' },
          { t: 'Er klingt wie der Originalton, erst beim Vorbeifahren ändert er sich.', why: 'Die Wellenberge sind die ganze Zeit vor der Rettung zusammengedrängt, nicht erst beim Vorbeifahren. Der Ton ist schon beim Kommen höher.' }
        ], hint: 'Hängt $λ\' = (c − v)/f$ vom Abstand ab?' } },
    { s: 'loud', cap: 'Was beim Näherkommen zunimmt, ist die **Lautstärke** (die Amplitude wird größer, weil der Abstand kleiner wird), nicht die **Tonhöhe** (die Frequenz). **Lauter ist nicht höher!** Beim Vorbeifahren **springt** der Ton nach unten: Ab jetzt fährt die Rettung weg, hinten sind die Wellenberge auseinandergezogen. Steht man ein Stück neben der Straße, fällt der Ton nicht schlagartig, aber rasch: Dann zählt nur der Teil der Geschwindigkeit, der auf dich zu zeigt.',
      q: { q: 'Die Rettung fährt geradlinig und ohne seitlichen Abstand an Einstein vorbei. Was passiert mit dem Ton in dem Moment, in dem sie an ihm vorbeifährt?',
        opts: [
          { t: 'Er springt von höher auf tiefer als der Originalton.', ok: true, why: 'Vorher $f\' = f·\\frac{c}{c − v}$, nachher $f\' = f·\\frac{c}{c + v}$. Bei 440 Hz und 20 m/s springt er von 467 Hz auf 416 Hz.' },
          { t: 'Er wird lauter, die Tonhöhe bleibt dabei gleich.', why: 'Die Tonhöhe springt sehr wohl: Ab dem Vorbeifahren entfernt sich die Rettung, $λ\'$ wird größer, der Ton tiefer. Die Lautstärke ist beim Vorbeifahren am größten und nimmt danach ab.' },
          { t: 'Nichts Besonderes, er fällt während der ganzen Fahrt langsam.', why: 'Bei konstanter Geschwindigkeit sind die Abstände vor und hinter der Rettung jeweils konstant. Die Änderung passiert genau beim Vorbeifahren.' }
        ], hint: 'Vorher kommt sie auf ihn zu, nachher fährt sie weg.' } },
    { s: 'formula', cap: 'Aus $λ\' = \\frac{c − v}{f}$ und $f\' = \\frac{c}{λ\'}$ folgt die Formel für eine Quelle, die sich nähert: $f\' = f·\\frac{c}{c − v}$. Entfernt sie sich: $f\' = f·\\frac{c}{c + v}$. **Achtung:** $c$ ist hier die **Schallgeschwindigkeit** $≈ 343$ m/s.',
      say: { w: PROF, html: 'In der Schallformel steckt die Schallgeschwindigkeit, nicht die Lichtgeschwindigkeit. Das ist der häufigste Fehler!' },
      q: { q: 'Die Rettung (Ton $f = 440$ Hz) fährt mit $v = 20$ m/s auf dich zu. Welchen Wert setzt du in $f\' = f·\\frac{c}{c − v}$ für $c$ ein?',
        opts: [
          { t: '343 m/s, die Schallgeschwindigkeit in Luft', ok: true, why: 'Genau: $f\' = 440\\,\\text{Hz}·\\frac{343}{323} ≈ 467$ Hz.' },
          { t: '3·10⁸ m/s, die Lichtgeschwindigkeit', why: 'Es geht um Schall. $c$ ist die Geschwindigkeit der Welle in ihrem Medium. Mit $3·10^8$ m/s käme fast genau 440 Hz heraus – ein Effekt, den niemand hört.' },
          { t: '20 m/s, die Geschwindigkeit der Rettung', why: '20 m/s ist $v$. $c$ ist die Geschwindigkeit, mit der sich der Schall in der Luft ausbreitet.' }
        ], hint: 'Welche Welle ist hier unterwegs, und wie schnell ist sie?' } },
    { s: 'bike', cap: 'Jetzt steht die Rettung, und Zweistein radelt auf sie zu. In der Luft haben die Wellenberge ihren normalen Abstand $λ = c/f$. Aber Zweistein fährt ihnen entgegen: Relativ zu ihm kommen sie mit $c + v$ an, wie das Boot gegen die Strömung in Welt 1. Also $f\' = \\frac{c + v}{λ} = f·\\frac{c + v}{c}$. Fährt er weg: $f\' = f·\\frac{c − v}{c}$.',
      q: { q: 'Zweistein radelt mit $v = 10$ m/s auf die stehende Rettung zu, deren Sirene läuft. Ändert sich dadurch der Abstand der Wellenberge in der Luft?',
        opts: [
          { t: 'Nein, $λ$ bleibt gleich – er trifft die Wellenberge nur öfter.', ok: true, why: 'Die Wellenberge starten alle am selben Punkt, ihr Abstand in der Luft hängt nur von der Quelle ab. Zweistein fährt schneller durch sie durch: $f\' = f·\\frac{c + v}{c}$.' },
          { t: 'Ja, $λ$ wird kürzer, weil er sich der Sirene nähert.', why: 'Der Abstand der Wellenberge in der Luft entsteht bei der Quelle, und die steht. Zweisteins Fahrt ändert nur, wie oft er auf einen Wellenberg trifft.' },
          { t: 'Ja, $λ$ wird kürzer, weil der Schall jetzt mit $c + v$ läuft.', why: '$c + v$ ist die Geschwindigkeit der Wellenberge **relativ zu Zweistein**, nicht relativ zur Luft. In der Luft bleiben Geschwindigkeit $c$ und Abstand $λ$ gleich.' }
        ], hint: 'Wo entsteht der Abstand zwischen zwei Wellenbergen?' } },
    { s: 'compare', cap: 'Gleiche Relativgeschwindigkeit, verschiedene Töne! Fährt die Sirene ($f = 343$ Hz) mit halber Schallgeschwindigkeit auf dich zu, hörst du 686 Hz. Fährst du gleich schnell auf die stehende Sirene zu, sind es nur 514,5 Hz. **Beim Schall kommt es darauf an, wer sich gegenüber der Luft bewegt.**',
      q: { q: 'Fall 1: Eine Sirene ($f = 343$ Hz) fährt mit $171{,}5$ m/s (halbe Schallgeschwindigkeit) auf dich zu, du stehst. Fall 2: Die Sirene steht, du fährst mit $171{,}5$ m/s auf sie zu. Die Luft ruht. In welchem Fall hörst du den höheren Ton?',
        opts: [
          { t: 'In Fall 1: 686 Hz statt 514,5 Hz.', ok: true, why: 'Fall 1: $f\' = 343\\,\\text{Hz}·\\frac{343}{171{,}5} = 686$ Hz. Fall 2: $f\' = 343\\,\\text{Hz}·\\frac{514{,}5}{343} = 514{,}5$ Hz.' },
          { t: 'In Fall 2: 686 Hz statt 514,5 Hz.', why: 'Vertauscht. Die Quelle, die sich nähert, drängt die Wellenberge zusammen: Faktor $\\frac{c}{c − v} = 2$. Der Beobachter, der sich nähert, bekommt nur $\\frac{c + v}{c} = 1{,}5$.' },
          { t: 'Gleich hoch, es zählt nur die Relativgeschwindigkeit.', why: 'Das gilt beim Licht, nicht beim Schall. Schall breitet sich in der Luft aus, darum zählt, wer sich gegenüber der Luft bewegt.' }
        ], hint: 'Rechne beide Fälle mit den Formeln aus den letzten Bildern.' } },
    { s: 'light', cap: 'Und Licht? **Licht braucht kein Medium** – das hat das Michelson-Morley-Experiment gezeigt (Welt 1). Dann kann es nicht darauf ankommen, ob sich Quelle oder Beobachter „gegenüber dem Medium“ bewegt. Es zählt **nur die Relativgeschwindigkeit** $v$. Die Formel ist **symmetrisch** und enthält die **Zeitdilatation** aus Welt 2. Entfernt sich die Quelle: $λ\' = λ·\\sqrt{\\frac{1 + v/c}{1 − v/c}}$ mit $c = 3·10^8$ m/s.',
      say: { w: EIN, html: 'Kein Äther, also kein „wer bewegt sich wirklich?“. Nur die Relativgeschwindigkeit ist messbar.' },
      q: { q: 'Beim Schall hängt der Dopplereffekt davon ab, ob sich die Quelle oder der Beobachter gegenüber der Luft bewegt. Warum kann es beim Licht nicht darauf ankommen, wer von beiden sich bewegt?',
        opts: [
          { t: 'Weil es kein Medium gibt, gegenüber dem man sich bewegen könnte.', ok: true, why: 'Genau. Ohne Äther gibt es kein ausgezeichnetes Ruhesystem (Postulat 1). Messbar ist nur die Relativgeschwindigkeit von Quelle und Beobachter.' },
          { t: 'Weil Licht so schnell ist, dass der Unterschied winzig wird.', why: 'Die Lichtformel ist **exakt** symmetrisch, bei jeder Geschwindigkeit – nicht nur ungefähr.' },
          { t: 'Weil Licht relativ zu jeder Quelle mit $c + v$ unterwegs ist.', why: 'Nein: Postulat 2 sagt, Licht ist für alle mit $c$ unterwegs, nie mit $c + v$.' }
        ], hint: 'Erinnere dich an den Äther aus Welt 1.' } },
    { s: 'redshift', cap: 'In der Astronomie: Sterne und Galaxien zeigen **Spektrallinien** bei festen Wellenlängen, z. B. die rote Wasserstofflinie Hα bei 656,3 nm. Entfernt sich ein Stern, sind alle Linien zu größeren Wellenlängen verschoben: **Rotverschiebung**. Kommt er näher: **Blauverschiebung**. Für $v ≪ c$ gilt $z = \\frac{Δλ}{λ} ≈ \\frac{v}{c}$.',
      q: { q: 'Im Spektrum eines Sterns liegt die Wasserstofflinie Hα bei 656,5 nm, im Labor (ruhende Quelle) bei 656,3 nm. Was folgt daraus?',
        opts: [
          { t: 'Der Stern entfernt sich von uns (Rotverschiebung).', ok: true, why: 'Größere Wellenlänge heißt: zum roten Ende verschoben, er entfernt sich. $z = \\frac{0{,}2}{656{,}3} ≈ 3·10^{−4}$, also $v ≈ z·c ≈ 91$ km/s.' },
          { t: 'Der Stern kommt auf uns zu (Blauverschiebung).', why: 'Umgekehrt: Kommt er näher, werden die Wellenlängen kürzer (Richtung Blau). Hier ist $λ$ größer geworden.' },
          { t: 'Der Stern ist kühler als ein Stern mit Hα bei 656,3 nm.', why: 'Die Temperatur bestimmt, welche Farbe am hellsten leuchtet (Welt 7), aber nicht, wo die Linien liegen. Verschoben werden die Linien durch die Bewegung.' }
        ], hint: 'Rot hat die größeren Wellenlängen.' } },
    { s: 'twins', cap: 'Erinnerst du dich an die **Geburtstagsgrüße** der Zwillinge aus Welt 4? Bei $0{,}8\\,c$ kommt bei Zweistein auf dem Hinflug nur **alle 3 Jahre** ein Gruß an, auf dem Rückflug **3 pro Jahr**. Das ist der Dopplereffekt des Lichts: Der Faktor $k = \\sqrt{\\frac{1 + v/c}{1 − v/c}}$ ist bei $0{,}8\\,c$ genau 3. Im Grußkarten-Zähler zählst du alles nach.',
      q: { q: 'Bei $v = 0{,}8\\,c$: Wie groß ist der Dopplerfaktor $k = \\sqrt{\\frac{1 + v/c}{1 − v/c}}$?',
        opts: [
          { t: '$k = 3$', ok: true, why: '$k = \\sqrt{\\frac{1{,}8}{0{,}2}} = \\sqrt{9} = 3$.' },
          { t: '$k = 9$', why: '9 ist erst $\\frac{1{,}8}{0{,}2}$ – die Wurzel fehlt noch: $\\sqrt{9} = 3$.' },
          { t: '$k = 1{,}8$', why: '1,8 ist nur der Zähler $1 + 0{,}8$. Teil noch durch $1 − 0{,}8 = 0{,}2$ und zieh die Wurzel.' }
        ], hint: 'Erst den Bruch ausrechnen, dann die Wurzel ziehen.' } },
    { s: 'radar', cap: 'Und die Polizei? Ein **Radargerät** sendet Mikrowellen (elektromagnetische Wellen wie Licht, also $c = 3·10^8$ m/s) zum Auto. Das Auto empfängt sie als Beobachter, der sich auf das Gerät zubewegt (**1. Verschiebung**), und wirft sie als Quelle, die sich auf das Gerät zubewegt, zurück (**2. Verschiebung**). Darum ist die Verschiebung doppelt so groß: $Δf ≈ 2·\\frac{v}{c}·f$ für $v ≪ c$.',
      say: { w: ZW, html: 'Doppelt erwischt. Na super.' },
      q: { q: 'Ein Radargerät misst die Geschwindigkeit eines Autos mit der Frequenzverschiebung der reflektierten Welle. Warum ist diese Verschiebung ungefähr doppelt so groß wie bei einer Quelle, die sich einfach nähert?',
        opts: [
          { t: 'Weil das Auto die Welle erst empfängt und dann selbst zurückwirft.', ok: true, why: 'Genau, zweimal Doppler: empfangen als Beobachter, der sich nähert, zurückgeworfen als Quelle, die sich nähert. $f\'\' ≈ f·(1 + \\frac{v}{c})^2 ≈ f·(1 + 2\\frac{v}{c})$.' },
          { t: 'Weil die Welle hin und zurück doppelt so lang unterwegs ist.', why: 'Die Laufzeit ändert die Frequenz nicht. Verschoben wird die Frequenz am Auto – und das passiert zweimal.' },
          { t: 'Weil Radarwellen doppelt so schnell sind wie Licht.', why: 'Radarwellen sind elektromagnetische Wellen und genau so schnell wie Licht: $c$.' }
        ], hint: 'Was macht das Auto mit der Welle? Zähl die Verschiebungen.' } }
  ];
  W5Data.comic = PANELS;

  registerMode('w5', 'comic', (root, ctx) => {
    let idx = 0, mistakes = 0;
    const solved = new Set();
    const saved = Store.data.parts['w5/comic'] || {};
    if (Number.isInteger(saved.page) && saved.page > 0 && saved.page < PANELS.length) idx = saved.page;
    if (Number.isFinite(saved.mistakes)) mistakes = saved.mistakes;
    if (Array.isArray(saved.solved)) saved.solved.forEach(i => solved.add(i));

    const stage = h('div', { class: 'comic' });
    const prev = h('button', { class: 'btn', 'aria-label': 'Vorheriges Bild' }, '←');
    const next = h('button', { class: 'btn primary', 'aria-label': 'Nächstes Bild' }, 'Weiter →');
    const count = h('div', { class: 'comic-count pixel' });
    root.append(stage, h('div', { class: 'comic-nav' }, prev, count, next), h('p', { class: 'kbd-hint center' }, 'Tippen oder Pfeiltasten.'));

    const persist = () => { Store.data.parts['w5/comic'] = { page: idx, solved: [...solved], mistakes }; Store.save(); };
    const sayEl = s => (s ? W5Kit.say(s.w, s.html) : null);

    function show(dir = 0) {
      const P = PANELS[idx];
      ctx.setHelp({ task: plain(P.cap), values: { Bild: `${idx + 1} von ${PANELS.length}` } });
      stage.innerHTML = '';
      const panel = h('article', { class: 'panel' + (dir ? (dir > 0 ? ' in-r' : ' in-l') : '') },
        h('div', { class: 'cap', html: rich(P.cap) }),
        h('div', { class: 'scene', html: SCENES[P.s]() }),
        sayEl(P.say));
      if (P.q) {
        const def = { kind: 'mcq', label: 'Vorhersage', compact: true, q: P.q.q, opts: P.q.opts, hint: P.q.hint, task: plain(P.cap) + ' Frage: ' + plain(P.q.q) };
        const card = solved.has(idx) ? W5Kit.solvedView(def)
          : W5Kit.liveCard(def, m => { mistakes += m; solved.add(idx); persist(); updateNav(); });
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
          ctx.finish(starsFrom(mistakes, 1, 3), `Comic geschafft! ${mistakes === 0 ? 'Alle Vorhersagen auf Anhieb richtig.' : `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'} bei den Vorhersagen.`}`);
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
      if (e.target.closest && e.target.closest('input, textarea')) return;
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    show(0);
    return () => document.removeEventListener('keydown', onKey);
  });
})();
