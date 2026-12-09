'use strict';
/* =====================================================================
   Welt 9 · Modus 1: Comic „Zeitreise durch die Weltbilder“
   Panels zum Durchtippen, dazwischen Vorhersage-Fragen.
   Szenen mit Rechnung (Epizykel, Schleife, Ellipse, Flächen, Venus) aus KKKepler.
   ===================================================================== */
(() => {
  const K = KKKepler;
  const { spr, txt, arrow, wrap, sunSvg } = W9Draw;
  const ZWO = { h: '#ffd43b', H: '#dfa000' };
  const f = x => x.toFixed(1);
  const pts = arr => arr.map(p => `${f(p[0])},${f(p[1])}`).join(' ');

  /* Schiff (Rumpf, Mast, Segel) mit Fußpunkt (0,0), nach oben */
  const ship = () => `<polygon points="-11,0 11,0 14,-7 -14,-7" class="fl-sheet st-text" stroke-width="1.4"/><line x1="0" y1="-7" x2="0" y2="-40" class="st-text" stroke-width="1.6"/><polygon points="1,-38 1,-12 14,-14" class="w9-fl-parch st-text" stroke-width="1.2"/><polygon points="-1,-36 -1,-13 -11,-15" class="w9-fl-parch st-text" stroke-width="1.2"/><polygon points="0,-40 7,-37 0,-35" class="fl-red"/>`;

  /* Venus mit Phase: beleuchtete Seite zeigt zur Sonne (Richtung sx, sy), k = beleuchteter Anteil */
  function phaseDisc(cx, cy, r, toSun, k) {
    // Terminator als halbe Ellipse; Drehung so, dass die helle Hälfte zur Sonne zeigt
    const rot = Math.atan2(toSun[1], toSun[0]) * 180 / Math.PI;
    const tx = r * Math.abs(2 * k - 1);
    const lit = k >= .5
      ? `M0 ${-r} A${r} ${r} 0 0 1 0 ${r} A${f(tx)} ${r} 0 0 1 0 ${-r} Z`
      : `M0 ${-r} A${r} ${r} 0 0 1 0 ${r} A${f(tx)} ${r} 0 0 0 0 ${-r} Z`;
    return `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${f(rot)})"><circle r="${r}" class="w9-fl-night st-text" stroke-width="1"/><path d="${lit}" class="w9-fl-venus"/></g>`;
  }

  /* Beschriftung für Screenreader: vor der Antwort neutral, danach das Ergebnis */
  const lab = (rv, solved, neutral) => (rv ? solved : neutral);

  const SCENES = {
    title: () => wrap(`
      <path d="M30 140 Q160 -20 290 140" class="st-beam dash" fill="none"/>
      ${arrow(262, 112, 279, 128, 'st-beam')}
      ${sunSvg(69, 99, 8)}${sunSvg(160, 60, 11)}${sunSvg(251, 99, 8)}
      <line x1="0" y1="150" x2="320" y2="150" class="st-text" stroke-width="2.2"/>
      ${Array.from({ length: 19 }, (_, k) => `<line x1="${6 + k * 17}" y1="152" x2="${11 + k * 17}" y2="158" class="w9-st-grass"/>`).join('')}
      ${spr('prof', 104, 102, 2, '', ZWO)}
      ${spr('einstein', 184, 99, 3)}
      ${txt(8, 172, 'Osten', 'svt tiny')}${txt(276, 172, 'Westen', 'svt tiny')}
      ${txt(96, 172, 'Wer kreist um wen?', 'svt ink')}
    `, '0 0 320 180', 'Die Sonne zieht scheinbar von Osten nach Westen über den Himmel'),

    eclipse: rv => wrap(`
      ${sunSvg(24, 58, 14)}
      <line x1="38" y1="44" x2="300" y2="44" class="st-beam thin dash"/>
      <line x1="38" y1="72" x2="300" y2="72" class="st-beam thin dash"/>
      <circle cx="246" cy="58" r="9" class="w9-fl-moon st-text" stroke-width="1.2"/>
      <polygon points="128,39 306,52 306,64 128,77" class="w9-fl-shadow"/>
      <circle cx="128" cy="58" r="19" class="w9-fl-earth st-text" stroke-width="1.4"/>
      ${txt(112, 92, 'Erde', 'svt tiny')}${txt(236, 84, 'Mond', 'svt tiny')}${txt(196, 34, 'Erdschatten', 'svt tiny')}
      ${rv ? `<clipPath id="w9c-m1"><circle cx="78" cy="136" r="23"/></clipPath>
      <circle cx="78" cy="136" r="23" class="w9-fl-moon st-text" stroke-width="1.2"/>
      <circle cx="40" cy="136" r="42" class="w9-fl-shadow2" clip-path="url(#w9c-m1)"/>
      ${txt(24, 174, 'Kugel: immer ein Kreisbogen', 'svt tiny ink')}
      <clipPath id="w9c-m2"><circle cx="238" cy="136" r="23"/></clipPath>
      <circle cx="238" cy="136" r="23" class="w9-fl-moon st-text" stroke-width="1.2"/>
      <ellipse cx="214" cy="136" rx="16" ry="44" class="w9-fl-shadow2" clip-path="url(#w9c-m2)" transform="rotate(25 214 136)"/>
      <line x1="210" y1="110" x2="266" y2="162" class="st-red"/><line x1="266" y1="110" x2="210" y2="162" class="st-red"/>
      ${txt(176, 174, 'Scheibe schräg: Ellipse', 'svt tiny red')}` : ''}
    `, '0 0 320 180', lab(rv, 'Mondfinsternis: der Erdschatten auf dem Mond ist immer kreisrund', 'Mondfinsternis: Sonne, Erde und Mond stehen auf einer Linie, der Erdschatten fällt auf den Mond')),

    ship: rv => {
      // Stark übertriebene Wölbung: Kreis um C mit Radius R, Auge bei P, Tangente PT verdeckt alles darunter
      const C = [160, 520], R = 390, P = [22, 143];
      const dx = P[0] - C[0], dy = P[1] - C[1], d = Math.hypot(dx, dy);
      const th = Math.acos(R / d), base = Math.atan2(dy, dx);
      const T = [C[0] + R * Math.cos(base + th), C[1] + R * Math.sin(base + th)];
      const m = (T[1] - P[1]) / (T[0] - P[0]);
      const lineY = x => P[1] + m * (x - P[0]);
      const surf = x => C[1] - Math.sqrt(R * R - (x - C[0]) ** 2);
      const shipAt = (x, id) => {
        const y = surf(x), tilt = Math.asin((x - C[0]) / R) * 180 / Math.PI;
        const g = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(tilt)})">${ship()}</g>`;
        if (x < T[0]) return g;
        return `<g opacity=".25">${g}</g><clipPath id="${id}"><polygon points="0,0 320,0 320,${f(lineY(320))} ${f(P[0])},${f(P[1])}"/></clipPath><g clip-path="url(#${id})">${g}</g>`;
      };
      const sea = [];
      for (let x = 0; x <= 320; x += 8) sea.push([x, surf(x)]);
      return wrap(`
        <polygon points="${pts(sea)} 320,180 0,180" class="w9-fl-sea"/>
        <polyline points="${pts(sea)}" class="st-ink" fill="none"/>
        ${rv ? shipAt(80, 'w9c-s1') + shipAt(190, 'w9c-s2') + shipAt(266, 'w9c-s3') : shipAt(80, 'w9c-s1')}
        ${rv ? `<line x1="${P[0]}" y1="${P[1]}" x2="320" y2="${f(lineY(320))}" class="st-red dash thin"/>` : ''}
        <circle cx="${P[0]}" cy="${P[1]}" r="4" class="fl-ink"/>
        ${txt(6, 132, 'Auge', 'svt tiny')}
        ${rv ? txt(54, 92, 'ganz', 'svt tiny') + txt(168, 74, 'Rumpf weg', 'svt tiny red') + txt(222, 94, 'nur Mastspitze', 'svt tiny red') : txt(60, 92, 'Hafen', 'svt tiny') + txt(190, 74, 'offenes Meer', 'svt tiny')}
        ${txt(8, 18, 'Wölbung stark übertrieben gezeichnet', 'svt tiny')}
      `, '0 0 320 180', lab(rv, 'Schiff verschwindet von unten her hinter dem gewölbten Horizont', 'Ein Beobachter am Ufer blickt auf das Meer, ein Schiff liegt im Hafen'));
    },

    aristarch: rv => wrap(`
      ${Array.from({ length: 22 }, (_, k) => `<circle cx="${8 + k * 14.5}" cy="${10 + (k * 7) % 9}" r="1.5" class="w9-fl-dot"/>`).join('')}
      <circle cx="160" cy="112" r="42" class="st-ink2 dash" fill="none"/>
      ${sunSvg(160, 112, 9)}
      <circle cx="118" cy="112" r="6" class="w9-fl-earth st-text" stroke-width="1.2"/>
      <circle cx="202" cy="112" r="6" class="w9-fl-earth st-text" stroke-width="1.2"/>
      <line x1="118" y1="112" x2="186" y2="12" class="st-red thin"/>
      <line x1="202" y1="112" x2="134" y2="12" class="st-red thin"/>
      <polygon points="160,43 163,49 169,50 164,54 166,60 160,57 154,60 156,54 151,50 157,49" class="fl-beam st-text" stroke-width="1"/>
      ${txt(172, 56, 'naher Stern', 'svt tiny')}
      ${txt(80, 132, 'Jänner', 'svt tiny')}${txt(206, 132, 'Juli', 'svt tiny')}
      ${txt(6, 30, 'ferne Sterne', 'svt tiny')}
      ${txt(114, 164, 'Erdbahn', 'svt tiny ink')}
      ${rv ? txt(6, 177, 'Parallaxe stark übertrieben – in echt winzig', 'svt tiny red') : ''}
    `, '0 0 320 180', lab(rv, 'Fixsternparallaxe: Ein naher Stern verschiebt sich vor den fernen Sternen', 'Die Erde im Jänner und im Juli, ein naher Stern und viele ferne Sterne')),

    erato: () => {
      // Winkel übertrieben (20° statt 7,2°), damit man ihn sieht
      const C = [140, 172], R = 118, aS = 90, aA = 110;
      const P = a => [C[0] + R * Math.cos(a * Math.PI / 180), C[1] - R * Math.sin(a * Math.PI / 180)];
      const S = P(aS), A = P(aA);
      const out = (pt, a, L) => [pt[0] + L * Math.cos(a * Math.PI / 180), pt[1] - L * Math.sin(a * Math.PI / 180)];
      const sTop = out(S, aS, 20), aTop = out(A, aA, 20);
      // Schatten fällt vom Fußpunkt nach Norden (weg von der Sonne), Länge = Stab · tan α
      const sl = 20 * Math.tan((aA - aS) * Math.PI / 180);
      const shadowEnd = [A[0] - sl * Math.cos((aA - 90) * Math.PI / 180), A[1] + sl * Math.sin((aA - 90) * Math.PI / 180)];
      return wrap(`
        <path d="M${f(P(150)[0])} ${f(P(150)[1])} A${R} ${R} 0 0 1 ${f(P(30)[0])} ${f(P(30)[1])}" class="st-text" fill="none" stroke-width="2.4"/>
        ${[50, 140, 186, 222].map(x => arrow(x, 0, x, 34, 'st-beam thin', 6)).join('')}
        <line x1="${f(aTop[0])}" y1="${f(aTop[1]) - 30}" x2="${f(aTop[0])}" y2="${f(aTop[1])}" class="st-beam"/>
        <line x1="${f(S[0])}" y1="${f(S[1])}" x2="${f(C[0])}" y2="${f(C[1])}" class="st-ink dash thin"/>
        <line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(C[0])}" y2="${f(C[1])}" class="st-ink dash thin"/>
        <line x1="${f(S[0])}" y1="${f(S[1])}" x2="${f(sTop[0])}" y2="${f(sTop[1])}" class="st-text" stroke-width="3"/>
        <line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(aTop[0])}" y2="${f(aTop[1])}" class="st-text" stroke-width="3"/>
        <line x1="${f(A[0])}" y1="${f(A[1])}" x2="${f(shadowEnd[0])}" y2="${f(shadowEnd[1])}" class="w9-st-shadow"/>
        <path d="${W9Draw.arcPath(C[0], C[1], 26, aS, aA)}" class="st-red" fill="none"/>
        ${txt(118, 140, 'α', 'svm red')}
        <path d="M${f(aTop[0])} ${f(aTop[1] - 12)} A12 12 0 0 0 ${f(aTop[0] + 12 * Math.cos(110 * Math.PI / 180))} ${f(aTop[1] - 12 * Math.sin(110 * Math.PI / 180))}" class="st-red" fill="none"/>
        ${txt(f(aTop[0] - 18), f(aTop[1] - 16), 'α', 'svm red')}
        ${txt(146, 46, 'Syene', 'svt tiny')}${txt(20, 64, 'Alexandria', 'svt tiny')}
        ${txt(112, 42, 's', 'svm ink')}
        ${spr('w9erato', 238, 70, 3)}
        ${txt(196, 48, 'parallele Sonnenstrahlen', 'svt tiny')}
        ${txt(182, 168, 'Winkel übertrieben', 'svt tiny')}
      `, '0 0 320 180', 'Eratosthenes: Schattenwinkel in Alexandria gleich Mittelpunktswinkel');
    },

    ptolemy: rv => {
      // Erde in der Mitte, Deferent 1,524, Epizykel 1 (Maßstab 1 AE = 30 px). Bahnspur über zwei Oppositionen.
      const s = 26, E = [86, 100];
      const tr = [];
      for (let t = -1.3; t <= 1.3; t += 0.01) { const q = K.epicycle(t).planet; tr.push([E[0] + s * q.x, E[1] - s * q.y]); }
      const now = K.epicycle(-0.32), D = [E[0] + s * now.def.x, E[1] - s * now.def.y], Pp = [D[0] + s * now.epi.x, D[1] - s * now.epi.y];
      const Sun = [E[0] + s * now.sun.x, E[1] - s * now.sun.y];
      // Beobachtete Schleife am Himmel (mit Bahnneigung), Breite 3-fach überhöht
      const sky = [];
      for (let d = -110; d <= 110; d += 4) { const q = K.sky(d / 365.25, { lambda0: 100 }); sky.push([253 - 2.6 * K.wrap180(q.lam - 100), 108 - 3 * 2.6 * q.beta]); }
      return wrap(`
        ${rv ? `<polyline points="${pts(tr)}" class="w9-st-mars thin" fill="none"/>` : ''}
        <circle cx="${E[0]}" cy="${E[1]}" r="${f(s * 1.524)}" class="st-ink2 dash" fill="none"/>
        <circle cx="${f(D[0])}" cy="${f(D[1])}" r="${s}" class="st-ink thin" fill="none"/>
        <line x1="${E[0]}" y1="${E[1]}" x2="${f(D[0])}" y2="${f(D[1])}" class="st-ink thin"/>
        <line x1="${f(D[0])}" y1="${f(D[1])}" x2="${f(Pp[0])}" y2="${f(Pp[1])}" class="st-ink thin"/>
        ${sunSvg(f(Sun[0]), f(Sun[1]), 5, false)}
        <circle cx="${f(Pp[0])}" cy="${f(Pp[1])}" r="4.5" class="w9-fl-mars st-text" stroke-width="1"/>
        <circle cx="${E[0]}" cy="${E[1]}" r="6" class="w9-fl-earth st-text" stroke-width="1.2"/>
        ${txt(E[0] - 34, E[1] - 10, 'Erde', 'svt tiny')}
        ${txt(f(Pp[0] + 6), f(Pp[1] - 4), 'Mars', 'svt tiny red')}
        ${txt(4, 16, 'Deferent + Epizykel', 'svt tiny ink')}
        <rect x="186" y="40" width="130" height="104" rx="4" class="w9-fl-skybox"/>
        ${[[198, 56], [232, 120], [300, 60], [276, 132], [210, 100], [292, 104], [250, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" class="fl-star"/>`).join('')}
        ${rv ? `<polyline points="${pts(sky)}" class="w9-st-loop" fill="none"/>` : ''}
        ${txt(192, 36, 'Mars am Himmel', 'svt tiny')}
        ${txt(190, 158, 'Osten', 'svt tiny')}${txt(276, 158, 'Westen', 'svt tiny')}
        ${txt(186, 174, 'Höhe 3-fach überhöht', 'svt tiny')}
      `, '0 0 320 180', lab(rv, 'Geozentrisches Modell mit Epizykel und die beobachtete Schleife', 'Geozentrisches Modell: Deferent, Epizykel und Mars; daneben ein Himmelsausschnitt mit Sternen'));
    },

    myth: () => wrap(`
      <g filter="url(#wobble2)">
        <rect x="14" y="22" width="122" height="120" class="w9-fl-parch st-text" stroke-width="1.6"/>
        <rect x="136" y="22" width="122" height="120" class="w9-fl-parch st-text" stroke-width="1.6"/>
      </g>
      <circle cx="75" cy="80" r="34" class="st-ink" fill="none"/>
      <ellipse cx="75" cy="80" rx="14" ry="34" class="st-ink thin" fill="none"/>
      <ellipse cx="75" cy="80" rx="34" ry="10" class="st-ink thin" fill="none"/>
      ${txt(36, 40, 'De sphaera', 'svt tiny ink')}${txt(48, 134, 'um 1230', 'svt tiny')}
      ${[52, 64, 76, 88, 100, 112].map(y => `<line x1="148" y1="${y}" x2="${y % 24 ? 244 : 226}" y2="${y}" class="st-ink2 thin"/>`).join('')}
      <g transform="rotate(-12 196 128)"><text x="150" y="134" class="svt stampy red" font-size="22">MYTHOS!</text></g>
      <ellipse cx="292" cy="56" rx="22" ry="6" class="fl-note st-text" stroke-width="1.2"/>
      <line x1="270" y1="40" x2="314" y2="72" class="st-red"/><line x1="314" y1="40" x2="270" y2="72" class="st-red"/>
      ${txt(270, 92, 'Scheibe?', 'svt tiny red')}
      ${txt(14, 170, 'Gebildete wussten: Die Erde ist eine Kugel.', 'svt tiny')}
    `, '0 0 320 180', 'Mittelalterliches Lehrbuch De sphaera zeigt die Erde als Kugel'),

    copernicus: rv => {
      // Sonne unten, Opposition nach oben, sieben Zeitpunkte im Abstand von 20 Tagen.
      // Pfeile: echte Blickrichtung Erde → Mars. Oben: dieselben Richtungen als Himmelsausschnitt (Winkel vergrößert).
      const s = 26, Sx = 160, Sy = 136;
      const P = [-3, -2, -1, 0, 1, 2, 3].map((k, i) => {
        const q = K.sky(k * 20 / 365.25, { lambda0: 90, incl: false });
        const E = [Sx + s * q.E.x, Sy - s * q.E.y], M = [Sx + s * q.M.x, Sy - s * q.M.y];
        const d = Math.hypot(M[0] - E[0], M[1] - E[1]);
        const A = [M[0] + (M[0] - E[0]) / d * 30, M[1] + (M[1] - E[1]) / d * 30];
        return { E, M, A, B: [160 - 9 * K.wrap180(q.lam - 90), 12 + 4 * i] };
      });
      return wrap(`
        <rect x="0" y="0" width="320" height="50" class="w9-fl-skybox"/>
        ${[[14, 8], [52, 30], [94, 14], [126, 40], [206, 10], [248, 38], [288, 18], [306, 42], [30, 42], [270, 6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.2" class="fl-star"/>`).join('')}
        <polyline points="${pts(P.map(p => p.B))}" class="w9-st-loop" fill="none"/>
        ${P.map((p, i) => `<circle cx="${f(p.B[0])}" cy="${f(p.B[1])}" r="3" class="w9-fl-mars"/>${txt(f(p.B[0] - 3), f(p.B[1] + (i % 2 ? -6 : 13)), i + 1, 'svt tiny w9-sky-text')}`).join('')}
        ${txt(4, 62, 'Mars vor den Sternen (vergrößert)', 'svt tiny')}
        ${txt(4, 76, 'Osten', 'svt tiny')}${txt(276, 76, 'Westen', 'svt tiny')}
        <circle cx="${Sx}" cy="${Sy}" r="${s}" class="st-ink2 dash" fill="none"/>
        <circle cx="${Sx}" cy="${Sy}" r="${f(s * 1.524)}" class="st-ink2 dash" fill="none"/>
        ${sunSvg(Sx, Sy, 5, false)}
        ${rv ? P.map((p, i) => arrow(f(p.E[0]), f(p.E[1]), f(p.A[0]), f(p.A[1]), i === 3 ? 'st-red thin' : 'st-ink thin', 5)).join('') : ''}
        ${P.map(p => `<circle cx="${f(p.E[0])}" cy="${f(p.E[1])}" r="2.6" class="w9-fl-earth"/><circle cx="${f(p.M[0])}" cy="${f(p.M[1])}" r="2.6" class="w9-fl-mars"/>`).join('')}
        ${txt(f(P[0].E[0] + 6), f(P[0].E[1] + 4), '1', 'svt tiny')}${txt(f(P[6].E[0] - 12), f(P[6].E[1] + 4), '7', 'svt tiny')}
        ${txt(6, 128, 'Erde innen,', 'svt tiny ink')}${txt(6, 142, 'Mars außen,', 'svt tiny red')}${txt(6, 156, 'je 20 Tage', 'svt tiny')}
        ${rv ? txt(222, 128, 'von 2 bis 6:', 'svt tiny red') + txt(222, 142, 'scheinbar zurück', 'svt tiny red') : ''}
      `, '0 0 320 180', lab(rv, 'Heliozentrisch: Die Erde überholt Mars, die Blickrichtung schwenkt zurück', 'Sonne in der Mitte, Erde innen und Mars außen auf Kreisbahnen, oben der Weg von Mars vor den Sternen'));
    },

    tycho: () => wrap(`
      <path d="M36 150 L36 40 A110 110 0 0 1 146 150 Z" class="w9-fl-parch st-text" stroke-width="1.6"/>
      ${Array.from({ length: 10 }, (_, k) => { const a = k * 10 * Math.PI / 180; return `<line x1="${f(36 + 100 * Math.sin(a))}" y1="${f(150 - 100 * Math.cos(a))}" x2="${f(36 + 110 * Math.sin(a))}" y2="${f(150 - 110 * Math.cos(a))}" class="st-text thin"/>`; }).join('')}
      <line x1="36" y1="150" x2="${f(36 + 110 * Math.sin(0.6))}" y2="${f(150 - 110 * Math.cos(0.6))}" class="st-red"/>
      ${spr('w9tycho', 92, 106, 3)}
      ${txt(8, 172, 'Mauerquadrant, Uraniborg (Hven)', 'svt tiny')}
      <circle cx="250" cy="76" r="5" class="w9-fl-earth st-text" stroke-width="1"/>
      <circle cx="250" cy="76" r="30" class="st-ink2 dash" fill="none"/>
      ${sunSvg(274, 58, 5, false)}
      <circle cx="274" cy="58" r="46" class="w9-st-mars thin dash" fill="none"/>
      <circle cx="274" cy="58" r="12" class="st-ink thin dash" fill="none"/>
      ${txt(196, 128, 'Tychos Modell:', 'svt tiny ink')}
      ${txt(196, 142, 'Sonne um die Erde,', 'svt tiny')}${txt(196, 156, 'Planeten um die Sonne', 'svt tiny')}
      ${txt(232, 92, 'Erde', 'svt tiny')}
    `, '0 0 320 180', 'Tycho Brahe mit Mauerquadrant und sein Weltmodell'),

    kepler1: rv => {
      const cx = 172, cy = 92, a = 100, e = 0.6, b = a * Math.sqrt(1 - e * e), c = a * e;
      const F1 = [cx - c, cy], F2 = [cx + c, cy];
      const tP = 1.15, Pp = [cx + a * Math.cos(tP), cy - b * Math.sin(tP)];
      return wrap(`
        <ellipse cx="${cx}" cy="${cy}" rx="${a}" ry="${f(b)}" class="st-ink" fill="none"/>
        <line x1="${F1[0]}" y1="${F1[1]}" x2="${f(Pp[0])}" y2="${f(Pp[1])}" class="w9-st-string"/>
        <line x1="${F2[0]}" y1="${F2[1]}" x2="${f(Pp[0])}" y2="${f(Pp[1])}" class="w9-st-string"/>
        <circle cx="${f(Pp[0])}" cy="${f(Pp[1])}" r="4" class="fl-red"/>
        ${rv ? sunSvg(F1[0], F1[1], 9) : `<circle cx="${F1[0]}" cy="${F1[1]}" r="3.5" class="fl-ink"/>`}
        <circle cx="${F2[0]}" cy="${F2[1]}" r="3.5" class="fl-ink"/>
        <circle cx="${cx}" cy="${cy}" r="2" class="fl-pencil"/>
        ${rv ? txt(F1[0] - 24, F1[1] + 34, 'Sonne im Brennpunkt', 'svt tiny ink') + txt(F2[0] - 10, F2[1] + 20, 'leerer Brennpunkt', 'svt tiny', 'text-anchor="middle"')
          : txt(F1[0], F1[1] + 20, 'Nadel', 'svt tiny', 'text-anchor="middle"') + txt(F2[0], F2[1] + 20, 'Nadel', 'svt tiny', 'text-anchor="middle"')}
        ${txt(cx, cy - 8, 'Mitte', 'svt tiny', 'text-anchor="middle"')}
        ${txt(f(Pp[0] + 8), f(Pp[1] - 6), 'r₁ + r₂ = 2a', 'svm red')}
        ${spr('w9kepler', 6, 120, 3)}
        ${txt(4, 16, 'Tycho: 8′ zu viel für Kreise', 'svt tiny red')}
      `, '0 0 320 180', lab(rv, 'Erstes Kepler-Gesetz: Ellipse, Sonne in einem Brennpunkt', 'Eine Ellipse mit zwei Nadeln, einem Faden und einem Stift'));
    },

    kepler2: rv => {
      const a = 96, e = 0.6, Fx = 112, Fy = 86;
      const P = (fr) => { const o = K.orbitAt(a, e, fr); return [Fx - o.x, Fy - o.y]; };
      const sector = (f1, f2) => { const arr = [[Fx, Fy]]; for (let k = 0; k <= 24; k++) arr.push(P(f1 + (f2 - f1) * k / 24)); return pts(arr); };
      const orbit = []; for (let k = 0; k <= 120; k++) orbit.push(P(k / 120));
      return wrap(`
        <polygon points="${pts(orbit)}" class="st-ink" fill="none"/>
        <polygon points="${sector(-0.045, 0.045)}" class="w9-fl-sector"/>
        <polygon points="${sector(0.455, 0.545)}" class="w9-fl-sector"/>
        ${sunSvg(Fx, Fy, 8)}
        ${arrow(f(P(0.03)[0]), f(P(0.03)[1]), f(P(0.06)[0]), f(P(0.06)[1]), 'st-red')}
        ${rv ? txt(8, 40, 'schnell', 'svt red') + txt(272, 40, 'langsam', 'svt ink') : ''}
        ${txt(f(P(0)[0] - 8), 90, 'Perihel', 'svt tiny', 'text-anchor="end"')}${txt(f(P(0.5)[0] + 8), 90, 'Aphel', 'svt tiny')}
        ${txt(84, 176, 'gleiche Zeit ⇒ gleiche Fläche', 'svt ink')}
      `, '0 0 320 180', lab(rv, 'Zweites Kepler-Gesetz: gleiche Flächen in gleichen Zeiten', 'Eine Ellipsenbahn mit der Sonne und zwei gleich großen Flächenstücken'));
    },

    galilei: rv => {
      // Venus auf ihrer Bahn um die Sonne, Erde darunter (Abstände maßstäblich: 0,723 : 1)
      const S = [250, 62], Ea = [250, 132], rE = Ea[1] - S[1], rV = 0.723 * rE;
      const disc = [-60, -20, 30, 90].map(ang => {
        const V = [S[0] + rV * Math.cos(ang * Math.PI / 180), S[1] - rV * Math.sin(ang * Math.PI / 180)];
        const toS = [S[0] - V[0], S[1] - V[1]], toE = [Ea[0] - V[0], Ea[1] - V[1]];
        const cosPhi = (toS[0] * toE[0] + toS[1] * toE[1]) / (Math.hypot(...toS) * Math.hypot(...toE));
        // beleuchteter Anteil k, scheinbare Größe ∝ 1/Abstand; die helle Seite zeigt (von der Erde aus) zur Sonne
        return { V, k: (1 + cosPhi) / 2, r: 520 / Math.hypot(...toE), toSun: [V[0] > S[0] + .5 ? -1 : 1, 0] };
      });
      return wrap(`
        ${rv ? `<circle cx="${S[0]}" cy="${S[1]}" r="${f(rV)}" class="st-ink2 dash" fill="none"/>
        ${sunSvg(S[0], S[1], 7, false)}
        <circle cx="${Ea[0]}" cy="${Ea[1]}" r="5" class="w9-fl-earth st-text" stroke-width="1"/>
        ${txt(Ea[0] + 9, Ea[1] + 4, 'Erde', 'svt tiny')}
        ${disc.map((d, i) => `<circle cx="${f(d.V[0])}" cy="${f(d.V[1])}" r="3" class="w9-fl-venus st-text" stroke-width=".8"/>${txt(f(d.V[0] + 5), f(d.V[1] - 4), i + 1, 'svt tiny')}`).join('')}
        ${disc.map((d, i) => phaseDisc(112 + i * 36, 156, Math.max(4, Math.min(15, d.r)), d.toSun, d.k) + txt(108 + i * 36, 178, i + 1, 'svt tiny')).join('')}
        ${txt(104, 136, 'im Fernrohr:', 'svt tiny')}` : ''}
        <circle cx="46" cy="34" r="9" class="w9-fl-jupiter st-text" stroke-width="1"/>
        ${[[14, 34], [26, 35], [70, 33], [88, 34]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" class="fl-ink"/>`).join('')}
        ${txt(4, 16, 'Jupiter + 4 Monde', 'svt tiny ink')}
        ${spr('w9galilei', 14, 98, 3)}
        <line x1="50" y1="116" x2="88" y2="90" class="w9-st-scope"/>
        ${rv ? txt(150, 14, 'Venus-Bahn', 'svt tiny ink') : ''}
      `, '0 0 320 180', lab(rv, 'Galilei: Jupitermonde und Venusphasen', 'Galilei mit Fernrohr, daneben Jupiter mit vier Monden'));
    },

    kepler3: rv => {
      const rows = K.PLANETS.filter(p => ['erde', 'mars', 'jupiter', 'saturn'].includes(p.id));
      return wrap(`
        <rect x="96" y="14" width="216" height="118" rx="3" class="w9-fl-parch st-text" stroke-width="1.4"/>
        ${txt(104, 34, 'Planet', 'svt tiny ink')}${txt(166, 34, 'a in AE', 'svt tiny ink')}${txt(214, 34, 'T in a', 'svt tiny ink')}${txt(262, 34, 'T²/a³', 'svt tiny ink')}
        <line x1="100" y1="40" x2="308" y2="40" class="st-text thin"/>
        ${rows.map((p, i) => { const hide = !rv && p.id === 'jupiter'; return `${txt(104, 60 + i * 20, p.name, 'svt tiny')}${txt(168, 60 + i * 20, fmt(p.a, 3), 'svm')}${txt(214, 60 + i * 20, hide ? '?' : fmt(p.T, 2), 'svm')}${txt(266, 60 + i * 20, hide ? '?' : fmtFix(K.keplerConst(p.T, p.a), 2), 'svm red')}`; }).join('')}
        ${spr('w9kepler', 20, 70, 3)}
        ${txt(8, 160, 'Graz · Prag · Linz: 3. Gesetz 1618 entdeckt,', 'svt tiny')}
        ${txt(8, 174, '1619 in „Harmonices mundi“ gedruckt', 'svt tiny')}
      `, '0 0 320 180', lab(rv, 'Drittes Kepler-Gesetz: T²/a³ ist für alle Planeten gleich', 'Tabelle mit Halbachse und Umlaufzeit einiger Planeten, die Umlaufzeit von Jupiter fehlt'));
    },

    outlook: () => wrap(`
      <g filter="url(#wobble2)">
        <rect x="6" y="18" width="98" height="124" rx="4" class="fl-note"/>
        <rect x="111" y="18" width="98" height="124" rx="4" class="fl-note"/>
        <rect x="216" y="18" width="98" height="124" rx="4" class="fl-note"/>
      </g>
      ${txt(14, 36, '1687 Newton', 'svt tiny ink')}${txt(14, 50, 'Bonus', 'svt tiny red')}
      <circle cx="55" cy="104" r="14" class="w9-fl-earth st-text" stroke-width="1"/>
      <circle cx="86" cy="70" r="5" class="w9-fl-moon st-text" stroke-width="1"/>
      ${arrow(82, 74, 66, 92, 'st-red')}
      <circle cx="24" cy="74" r="4" class="fl-red"/>${arrow(26, 79, 42, 94, 'st-red')}
      ${txt(14, 134, 'Gravitation', 'svt tiny')}
      ${txt(119, 36, '1838 Bessel', 'svt tiny ink')}${txt(119, 50, 'Bonus', 'svt tiny red')}
      <line x1="140" y1="122" x2="160" y2="66" class="st-ink thin"/><line x1="180" y1="122" x2="160" y2="66" class="st-ink thin"/>
      <circle cx="160" cy="64" r="2.4" class="fl-beam st-text" stroke-width=".6"/>
      ${txt(166, 72, '0,3″', 'svm red')}
      ${txt(119, 134, 'Parallaxe', 'svt tiny')}
      ${txt(224, 36, '1851 Foucault', 'svt tiny ink')}${txt(224, 50, 'Welt 8', 'svt tiny')}
      <line x1="265" y1="58" x2="258" y2="108" class="st-text thin"/><circle cx="258" cy="110" r="4" class="fl-ink"/>
      <line x1="236" y1="120" x2="294" y2="100" class="st-red thin"/><line x1="240" y1="104" x2="290" y2="122" class="st-ink2 thin"/>
      ${txt(224, 134, 'Erde dreht sich', 'svt tiny')}
      ${txt(8, 168, 'Die Sterne sind sehr weit weg – darum dauerte es so lange.', 'svt tiny')}
    `, '0 0 320 180', 'Ausblick: Newton, Bessel und Foucault')
  };

  const PANELS = [
    { s: 'title', date: 'heute', cap: 'Zweistein liegt im Gras und schaut der Sonne zu: Sie geht im Osten auf, zieht über den Himmel und geht im Westen unter. **Leitfrage:** Woher wissen wir, dass die Erde eine **Kugel** ist und **um die Sonne** läuft, obwohl wir jeden Tag etwas anderes sehen? Einstein schlägt eine Zeitreise vor.',
      say: { w: 'ZW', html: 'Ist doch klar: Die Sonne läuft um uns herum!' } },
    { s: 'eclipse', date: 'um 350 v. Chr.', cap: '**Aristoteles** beobachtet Mondfinsternisse. Dabei steht die Erde zwischen Sonne und Mond, und ihr Schatten wandert über den Mond.',
      q: { q: 'Bei jeder Mondfinsternis ist der Rand des Erdschattens auf dem Mond ein Kreisbogen, egal ob der Mond gerade tief im Osten, hoch im Süden oder tief im Westen steht. Welche Form der Erde erklärt das?',
        opts: [
          { t: 'Eine Kugel: Ihr Umriss ist aus jeder Richtung betrachtet ein Kreis.', ok: true, why: 'Genau, das ist das Argument von Aristoteles (in „Über den Himmel“). Nur eine Kugel hat aus jeder Richtung einen kreisförmigen Umriss.' },
          { t: 'Eine runde Scheibe: Ihr Rand ist ein Kreis, also auch ihr Schatten.', why: 'Eine Scheibe wirft nur dann einen runden Schatten, wenn das Licht genau von vorne kommt. Schräg beleuchtet wird ihr Schatten zur Ellipse, von der Seite zum Strich. Bei Finsternissen zu verschiedenen Uhrzeiten müsste man das sehen.' },
          { t: 'Jede Form: Der runde Mond macht jeden Schatten auf ihm rund.', why: 'Ein Schatten hat den Umriss des Körpers, der ihn wirft. Ein Würfel würde einen Schatten mit geraden Kanten auf den Mond werfen.' }
        ],
        hint: 'Welche Form hat aus jeder Blickrichtung einen kreisförmigen Umriss?' } },
    { s: 'ship', date: 'Antike', cap: 'Seefahrer kennen es seit der Antike: Ein Schiff, das aufs Meer hinausfährt, wird nicht einfach nur kleiner. Und Aristoteles berichtet: Wer nach Süden reist, etwa nach Ägypten, sieht Sterne, die weiter im Norden nie über den Horizont kommen.',
      q: { q: 'Ein Segelschiff fährt bei klarer Sicht vom Hafen geradeaus aufs offene Meer hinaus. Du schaust ihm mit einem Fernglas nach. Was verschwindet zuerst hinter dem Horizont?',
        opts: [
          { t: 'Zuerst der Rumpf, zuletzt die Mastspitze.', ok: true, why: 'Genau. Die gewölbte Wasseroberfläche schiebt sich zwischen dich und das Schiff und verdeckt es von unten her. Das passiert in jeder Richtung gleich: Die Oberfläche ist überall gekrümmt.' },
          { t: 'Zuerst die Mastspitze, zuletzt der Rumpf.', why: 'Umgekehrt: Die Wölbung liegt unten zwischen dir und dem Schiff. Sie verdeckt zuerst den untersten Teil, also den Rumpf.' },
          { t: 'Alles zugleich: Es wird kleiner, bis es ein Punkt ist.', why: 'So wäre es auf einer flachen Erde, und mit dem Fernglas sähe man dann wieder das ganze Schiff. Tatsächlich bleibt der Rumpf weg: Er ist verdeckt, nicht nur klein.' }
        ],
        hint: 'Was liegt zwischen dir und dem Schiff, wenn die Wasseroberfläche gewölbt ist?' } },
    { s: 'aristarch', date: 'um 280 v. Chr.', cap: '**Aristarch von Samos** schlägt vor: Die **Sonne** steht in der Mitte, die Erde läuft in einem Jahr um sie herum. (Wir kennen das vor allem aus einer Schrift von Archimedes.) Ein starkes Gegenargument: Dann müssten nahe Sterne im Lauf des Jahres ein wenig hin- und herrücken, die **Fixsternparallaxe**. Man sah aber keine.',
      q: { q: 'Läuft die Erde um die Sonne, blickt man im Jänner und im Juli von zwei verschiedenen Orten auf einen nahen Stern. Er müsste sich vor den fernen Sternen ein wenig verschieben. Man sah aber keine Verschiebung. Wie erklärte Aristarch das?',
        opts: [
          { t: 'Die Sterne sind so weit weg, dass die Verschiebung winzig ist.', ok: true, why: 'Genau. Aristarch nahm an, dass die Fixsterne extrem weit entfernt sind. Er hatte recht: Die Parallaxe ist kleiner als eine Bogensekunde und wurde erst 1838 gemessen.' },
          { t: 'Die Sterne laufen im Jahr genau so mit, dass sich die Verschiebung aufhebt.', why: 'Dafür gäbe es keinen Grund, und es müsste für jeden Stern anders passen. Die einfache Erklärung ist die große Entfernung.' },
          { t: 'Die Erde steht doch still, darum gibt es keine Verschiebung.', why: 'So argumentierten die Gegner. Aristarch blieb bei seinem Modell: Eine Verschiebung kann auch zu klein sein, um sie mit bloßem Auge zu sehen.' }
        ],
        hint: 'Halte einen Daumen vor das Gesicht und blinzle abwechselnd: Ein ferner Baum springt kaum, der Daumen schon.' } },
    { s: 'erato', date: 'um 240 v. Chr.', cap: '**Eratosthenes**, Leiter der Bibliothek von Alexandria, vermisst die Erde. In **Syene** (heute Assuan) steht die Sonne am Mittag der Sommersonnenwende senkrecht: Ein Stab wirft keinen Schatten. Zur selben Zeit misst er in **Alexandria**, weiter nördlich, einen Schattenwinkel von **7,2°**, ein Fünfzigstel des Vollkreises.',
      say: { w: 'ERA', html: 'Syene und Alexandria liegen etwa 5000 Stadien auseinander. Den Rest erledigt die Geometrie!' },
      q: { q: 'Der Schattenwinkel in Alexandria ist genauso groß wie der Winkel am Erdmittelpunkt zwischen Syene und Alexandria: 7,2°, also ein Fünfzigstel von 360°. Syene und Alexandria liegen 5000 Stadien auseinander. Wie groß ist der Erdumfang?',
        opts: [
          { t: '250 000 Stadien', ok: true, why: 'Genau: 7,2° sind ein Fünfzigstel des Vollkreises, also sind auch die 5000 Stadien ein Fünfzigstel des Umfangs: $U = 50·5000 = 250\\,000$ Stadien. Mit etwa 160 m pro Stadion sind das rund 40 000 km.' },
          { t: '36 000 Stadien', why: 'Das ist $7{,}2·5000$. Der Winkel ist aber ein **Bruchteil** des Vollkreises: Man rechnet $\\frac{360°}{7{,}2°}·5000$.' },
          { t: '100 Stadien', why: 'Das ist $\\frac{7{,}2°}{360°}·5000$, also die falsche Richtung: Die 5000 Stadien sind der kleine Teil, der Umfang muss 50-mal so groß sein.' },
          { t: '1 800 000 Stadien', why: 'Das ist $360·5000$. Der gemessene Winkel fehlt noch: Man teilt den Vollkreis durch $7{,}2°$, also $\\frac{360°}{7{,}2°}·5000$.' }
        ],
        hint: 'Wenn 7,2° ein Fünfzigstel von 360° sind: Welcher Teil des Umfangs sind dann die 5000 Stadien?' } },
    { s: 'ptolemy', date: 'um 150 n. Chr.', cap: '**Aristoteles** und später **Ptolemäus** (Almagest, um 150 n. Chr.) setzen die Erde in die Mitte. Sonne, Mond, Planeten und Sterne kreisen um sie: das **geozentrische Weltbild**. Ein Rätsel: Mars wandert meist von Nacht zu Nacht nach Osten durch die Sternbilder, aber etwa alle 26 Monate läuft er rund zwei Monate lang zurück nach Westen, eine **Schleife**. Ptolemäus’ Werkzeug: der **Epizykel**.',
      q: { q: 'Im Modell von Ptolemäus läuft Mars auf einem kleinen Kreis (Epizykel). Dessen Mittelpunkt zieht auf einem großen Kreis (Deferent) um die Erde, beide im selben Drehsinn. Was sieht man von der Erde aus, während Mars auf der Innenseite des Epizykels ist, also nahe bei der Erde?',
        opts: [
          { t: 'Mars wandert eine Weile scheinbar rückwärts nach Westen.', ok: true, why: 'Genau. Innen läuft der Punkt auf dem Epizykel entgegen der Bewegung des Mittelpunkts. Ist er dort schneller, wandert Mars von der Erde aus gesehen zurück. So erklärt Ptolemäus die Schleifen.' },
          { t: 'Mars läuft dort besonders schnell vorwärts.', why: 'Das passiert auf der Außenseite des Epizykels: Dort addieren sich beide Bewegungen. Innen arbeiten sie gegeneinander.' },
          { t: 'Mars bleibt die ganze Zeit an einer Stelle vor den Sternen stehen.', why: 'Stillstand gibt es nur kurz an den beiden Wendepunkten der Schleife. Dazwischen läuft Mars scheinbar rückwärts.' }
        ],
        hint: 'Auf der Innenseite zeigt die Bewegung auf dem kleinen Kreis in die Gegenrichtung.' } },
    { s: 'myth', date: 'um 1230', cap: '**Mittelalter.** Zweistein ist sicher: Damals dachten doch alle, die Erde sei eine Scheibe! Falsch, das ist ein **Mythos**. Gebildete Menschen wussten seit der Antike, dass die Erde eine Kugel ist. Im Mittelalter lernten Studenten das zum Beispiel aus dem Lehrbuch **„De sphaera“** von Sacrobosco (um 1230).',
      say: { w: 'EIN', html: 'Der Mythos von der flachen Erde kam erst im 19. Jahrhundert auf, zum Beispiel durch eine romanhafte Kolumbus-Biografie von Washington Irving (1828).' },
      q: { q: 'Kolumbus wollte 1492 nach Westen segeln, um Asien zu erreichen. Gelehrte hielten den Plan für unsinnig. Worum ging der Streit wirklich?',
        opts: [
          { t: 'Um die Größe der Erde: Er rechnete den Weg viel zu kurz.', ok: true, why: 'Genau. Die Gelehrten kannten den Erdumfang recht gut und hatten recht: Asien war viel zu weit weg. Kolumbus kam nur an, weil Amerika dazwischen lag.' },
          { t: 'Um die Form der Erde: Man fürchtete, er falle über ihren Rand.', why: 'Das ist der Mythos aus dem 19. Jahrhundert. Dass die Erde eine Kugel ist, war unter Gelehrten unbestritten.' },
          { t: 'Um das Weltbild: ob die Erde um die Sonne läuft oder stillsteht.', why: 'Darum ging es 1492 nicht. Kopernikus veröffentlichte sein Weltbild erst 1543.' }
        ],
        hint: 'Die Gelehrten kannten die Kugelgestalt. Was konnte man dann noch falsch einschätzen?' } },
    { s: 'copernicus', date: '1543', cap: '**Nikolaus Kopernikus** veröffentlicht „De revolutionibus“: Die **Sonne** steht in der Mitte, die Erde ist ein Planet unter anderen und dreht sich täglich um ihre Achse, das **heliozentrische Weltbild**. Die Bahnen sind bei ihm aber noch **Kreise** (mit kleinen Hilfskreisen).',
      q: { q: 'Im Bild von Kopernikus laufen Erde und Mars um die Sonne. Die Erde ist innen und braucht 1 Jahr, Mars ist außen und braucht 1,9 Jahre. Wie entsteht die Schleife des Mars?',
        opts: [
          { t: 'Die Erde überholt Mars, die Blickrichtung schwenkt zurück.', ok: true, why: 'Genau, wie beim Überholen auf der Autobahn: Das langsamere Auto scheint vor den fernen Bergen zurückzufallen. Mars selbst läuft dabei immer vorwärts um die Sonne.' },
          { t: 'Mars kehrt auf seiner Bahn kurz um.', why: 'Mars läuft immer in dieselbe Richtung um die Sonne. Rückwärts schwenkt nur die Blickrichtung von der Erde aus.' },
          { t: 'Mars läuft auf einem großen Epizykel, dessen Mitte um die Erde kreist.', why: 'Das ist die Erklärung von Ptolemäus im geozentrischen Bild. Bei Kopernikus entsteht die Schleife durch die Bewegung der Erde selbst.' }
        ],
        hint: 'Denk an zwei Läufer auf einer Rundbahn: Der innere ist schneller und überholt.' } },
    { s: 'tycho', date: '1576–1601', cap: '**Tycho Brahe** baut ab 1576 auf der Insel **Hven** die Sternwarte Uraniborg. Ohne Fernrohr (das gibt es noch nicht) misst er Sterne und Planeten genauer als alle vor ihm, auf etwa 2 Bogenminuten (1/30 Grad). Sein eigenes Modell: Die Sonne kreist um die Erde, die Planeten kreisen um die Sonne. 1600 holt er **Kepler** als Mitarbeiter nach Prag, 1601 stirbt er.',
      say: { w: 'TYC', html: 'Messen, messen, messen. Zwanzig Jahre lang, Nacht für Nacht.' },
      q: { q: 'Kepler arbeitete jahrelang mit Tychos Marsdaten. Warum waren sie für ihn so wertvoll?',
        opts: [
          { t: 'Sie waren so genau, dass schon kleine Abweichungen vom Kreismodell auffielen.', ok: true, why: 'Genau. Keplers bestes Kreismodell lag bei Mars bis zu 8′ daneben. Tycho maß auf etwa 2′ genau, also musste das Modell falsch sein, nicht die Daten.' },
          { t: 'Sie waren die ersten Messungen mit einem Fernrohr.', why: 'Tycho beobachtete ohne Fernrohr. Galilei richtete das Fernrohr erst 1609/1610 an den Himmel.' },
          { t: 'Tycho hatte darin schon vermerkt, dass die Bahnen Ellipsen sind.', why: 'Die Daten waren nur Messwerte. Tycho hielt an Kreisen fest, die Ellipse hat erst Kepler aus seinen Daten errechnet.' }
        ],
        hint: 'Wie genau muss man messen, um zu merken, dass ein Modell ein wenig danebenliegt?' } },
    { s: 'kepler1', date: '1609', cap: '**Johannes Kepler** veröffentlicht die „Astronomia nova“. Nach jahrelangem Rechnen mit Tychos Marsdaten steht fest: Die Bahn ist eine **Ellipse**. Zeichnen kann man eine Ellipse mit einem Faden, der an zwei Nadeln befestigt ist.',
      post: '**1. Kepler’sches Gesetz:** Die Planeten laufen auf Ellipsen, die Sonne steht in **einem der beiden Brennpunkte**.',
      q: { q: 'Eine Ellipse hat einen Mittelpunkt und zwei Brennpunkte. Wo steht die Sonne in Keplers Planetenbahn?',
        opts: [
          { t: 'In einem Brennpunkt; der andere bleibt leer.', ok: true, why: 'Genau, der andere Brennpunkt bleibt leer. Darum hat jede Bahn genau einen sonnennächsten Punkt (Perihel) und einen sonnenfernsten (Aphel).' },
          { t: 'Genau im Mittelpunkt, gleich weit von beiden Brennpunkten.', why: 'Das ist die klassische Falle. Mit der Sonne in der Mitte käme der Planet der Sonne pro Umlauf zweimal am nächsten. Beobachtet wird genau ein Perihel pro Umlauf.' },
          { t: 'Auf der Bahn selbst, wie ein Planet.', why: 'Dann liefe der Planet einmal pro Umlauf durch die Sonne. Die Sonne steht innerhalb der Bahn, in einem Brennpunkt.' }
        ],
        hint: 'Die Ellipse zeichnet man mit einem Faden, der an zwei Nadeln befestigt ist. An einer der Nadeln steht die Sonne.' } },
    { s: 'kepler2', date: '1609', cap: 'Im selben Buch steht das **2. Kepler’sche Gesetz (Flächensatz):** Die Verbindungslinie Sonne–Planet, der **Fahrstrahl**, überstreicht in gleichen Zeiten gleiche Flächen.',
      q: { q: 'Der Fahrstrahl eines Planeten überstreicht in jedem Monat die gleiche Fläche. Wo auf seiner Ellipsenbahn läuft der Planet am schnellsten?',
        opts: [
          { t: 'In Sonnennähe (Perihel), wo der Fahrstrahl am kürzesten ist.', ok: true, why: 'Genau, im Perihel. Mit kurzem Fahrstrahl wird die Fläche nur gleich groß, wenn der Planet einen längeren Bogen zurücklegt. Die Erde ist Anfang Jänner am schnellsten.' },
          { t: 'In Sonnenferne, wo er den längsten Anlauf genommen hat.', why: 'Umgekehrt: Im Aphel ist der Fahrstrahl lang, schon ein kurzer Bogen ergibt die gleiche Fläche. Der Planet ist dort am langsamsten.' },
          { t: 'Überall gleich schnell, weil die Flächen ja gleich groß sind.', why: 'Gleich schnell wäre er nur auf einem Kreis mit der Sonne in der Mitte. Auf der Ellipse ändert sich der Abstand, also auch das Tempo.' }
        ],
        hint: 'Gleiche Fläche, aber kürzerer Fahrstrahl: Wie lang muss dann das Bahnstück sein?' } },
    { s: 'galilei', date: '1610', cap: '**Galileo Galilei** richtet als einer der Ersten ein Fernrohr an den Himmel. Im **Jänner 1610** entdeckt er **vier Monde des Jupiter**: Es kreist also nicht alles um die Erde. **Ende 1610** sieht er, dass **Venus Phasen** zeigt wie der Mond.',
      say: { w: 'GAL', html: 'Mit dem Fernrohr sieht man, was kein Auge vorher sah.' },
      q: { q: 'Galilei sieht Venus im Fernrohr manchmal fast voll beleuchtet und dabei klein, manchmal als große, schmale Sichel. Was folgt daraus?',
        opts: [
          { t: 'Venus läuft um die Sonne und steht manchmal hinter ihr.', ok: true, why: 'Genau. Fast voll und klein ist Venus, wenn sie hinter der Sonne steht, also weit weg. Im Modell von Ptolemäus bliebe Venus immer zwischen Erde und Sonne und wäre nie fast voll. Tychos Mischmodell erklärt die Phasen allerdings auch.' },
          { t: 'Venus leuchtet selbst, wie ein Stern.', why: 'Phasen entstehen, weil Venus von der Sonne beleuchtet wird und wir ihre beleuchtete Hälfte aus verschiedenen Richtungen sehen.' },
          { t: 'Venus kreist um die Erde und bleibt immer zwischen Erde und Sonne.', why: 'Dann sähe man immer nur Sicheln, nie eine fast volle Venus. Genau das widerlegt Galileis Beobachtung.' }
        ],
        hint: 'Fast voll beleuchtet sieht man eine Kugel, wenn das Licht von deiner Seite kommt: die Lampe hinter dir oder zwischen dir und der Kugel. Wo muss Venus dann im Vergleich zur Sonne stehen?' } },
    { s: 'kepler3', date: '1619', cap: '**In Linz** schreibt Kepler „Harmonices mundi“ mit dem **3. Kepler’schen Gesetz**: $\\frac{T_1^2}{T_2^2} = \\frac{a_1^3}{a_2^3}$. $T$ ist die Umlaufzeit, $a$ die große Halbachse. Für alle Planeten ist $T^2/a^3$ gleich, in Jahren und AE etwa 1. Kepler hat übrigens lange in Österreich gelebt: in Graz (1594–1600) und in Linz (1612–1626). Dazwischen war er in Prag (1600–1612) Tychos Mitarbeiter und kaiserlicher Mathematiker.',
      say: { w: 'KEP', html: 'Gefunden am 15. Mai 1618 – nach Jahren voller Irrwege.' },
      q: { q: 'Jupiter ist etwa 5,2-mal so weit von der Sonne entfernt wie die Erde ($a = 5{,}2$ AE). Wie lange braucht Jupiter für einen Umlauf um die Sonne, wenn die Erde 1 Jahr braucht?',
        opts: [
          { t: 'Etwa 12 Jahre', ok: true, why: 'Genau: $T^2 = a^3 = 5{,}2^3 ≈ 141$, also $T ≈ \\sqrt{141} ≈ 11{,}9$ Jahre.' },
          { t: 'Etwa 5 Jahre', why: 'Das wäre $T ∼ a$. Kepler 3 sagt aber $T^2 ∼ a^3$: Weiter außen dauert ein Umlauf überproportional länger.' },
          { t: 'Etwa 140 Jahre', why: '$a^3 ≈ 141$ ist erst $T^2$. Du musst noch die Wurzel ziehen.' }
        ],
        hint: 'In Jahren und AE gilt $T^2 = a^3$. Erst hoch 3, dann die Wurzel.' } },
    { s: 'outlook', date: 'danach', cap: 'Der Rest der Geschichte: **1687** erklärt Isaac Newton die drei Gesetze mit der **Gravitation** (Bonus). **1838** misst Friedrich Wilhelm Bessel endlich eine Fixsternparallaxe: 0,3 Bogensekunden beim Stern 61 Cygni (Bonus). Und **1851** zeigt Léon Foucault mit einem Pendel in Paris, dass sich die Erde dreht (Welt 8).' }
  ];

  (globalThis.W9Q = globalThis.W9Q || {}).comic = PANELS;

  registerMode('w9', 'comic', (root, ctx) => {
    root.classList.add('w9-root');
    let idx = 0, mistakes = 0, ended = false; // nach dem Abschluss nichts mehr speichern: beim nächsten Mal geht es vorne los
    const solved = new Set();
    const saved = Store.data.parts['w9/comic'] || {};
    // Zwischenstand (auch bei einer Wiederholung). Nach dem Abschluss ist er leer.
    if (Number.isInteger(saved.page) && saved.page > 0 && saved.page < PANELS.length) idx = saved.page;
    if (Number.isFinite(saved.mistakes)) mistakes = saved.mistakes;
    if (Array.isArray(saved.solved)) saved.solved.forEach(i => solved.add(i));

    const stage = h('div', { class: 'comic' });
    const prev = h('button', { class: 'btn', 'aria-label': 'Vorheriges Bild' }, '←');
    const next = h('button', { class: 'btn primary' }, 'Weiter →');
    const count = h('div', { class: 'comic-count pixel' });
    root.append(stage, h('div', { class: 'comic-nav' }, prev, count, next), h('p', { class: 'kbd-hint center' }, 'Tippen oder Pfeiltasten.'));

    function persist() {
      if (ended) return;
      Store.data.parts['w9/comic'] = { page: idx, solved: [...solved], mistakes };
      Store.save();
    }
    const sayEl = s => (s ? W9Draw.say(W9Draw[s.w], s.html) : null);
    /* Panels zeichnen sich: Striche per .kk-draw (Umriss zuerst, gestaffelt), Füllungen folgen mit .kk-fill.
       Gestrichelte Linien bleiben unberührt (sonst kollidiert die Strichelung mit dem Zeichnen). Reine Deko an fertigem SVG. */
    const inkScene = scene => {
      let i = 0;
      scene.querySelectorAll('svg line, svg path, svg polyline, svg circle, svg ellipse').forEach(el => {
        const cl = el.getAttribute('class') || '';
        if (/dash/.test(cl) || el.closest('defs, clipPath, mask')) return;
        const d = Math.min(900, i++ * 35) + 'ms';
        el.style.setProperty('--d', d);
        if (/w9-fl-/.test(cl)) { el.classList.add('kk-fill'); return; }
        if (el.getAttribute('fill') && el.getAttribute('fill') !== 'none') return;
        el.setAttribute('pathLength', '1');
        el.classList.add('kk-draw');
      });
    };
    /* Hintergrundkritzel (Bahnen, Sterne): laufen beim Blättern mit halber Geschwindigkeit des Vordergrunds (Parallaxe) */
    const doodles = dir => h('div', { class: 'w9-doodles' + (dir ? (dir > 0 ? ' dr' : ' dl') : ''), 'aria-hidden': 'true', html: `<svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid slice"><ellipse cx="270" cy="150" rx="170" ry="70" transform="rotate(-14 270 150)" class="dd"/><ellipse cx="270" cy="150" rx="105" ry="42" transform="rotate(-14 270 150)" class="dd"/><circle cx="330" cy="120" r="5" class="df"/><circle cx="96" cy="200" r="3" class="df"/><path d="M60 40 v10 M55 45 h10 M360 30 v8 M356 34 h8 M200 215 v8 M196 219 h8" class="dd"/></svg>` });

    function show(dir = 0) {
      const P = PANELS[idx], here = idx, isSolved = !P.q || solved.has(idx);
      // Ohne Frage-Karte bekommt Claude nur den Bildtext (mit Zeitangabe, ohne Bildnummer)
      ctx.setHelp({ task: (/\d/.test(P.date) ? P.date + ': ' : '') + plain(P.cap), answer: '', feedback: '', values: {} });
      stage.innerHTML = '';
      // Vor der Antwort zeigt die Szene nur den Aufbau, erst danach das Ergebnis
      const scene = h('div', { class: 'scene', html: SCENES[P.s](isSolved) });
      const after = h('div', { class: 'w9-after' });
      const post = () => { after.innerHTML = ''; if (P.post) after.append(h('div', { class: 'note', html: rich(P.post) })); };
      const panel = h('article', { class: 'panel w9-panel' + (dir ? (dir > 0 ? ' in-r' : ' in-l') : '') },
        h('span', { class: 'w9-date pixel' }, P.date),
        h('div', { class: 'cap', html: rich(P.cap) }),
        scene, sayEl(P.say));
      panel.prepend(doodles(dir));
      inkScene(scene);
      if (isSolved) post();
      if (P.q) {
        // Gelöste Fragen bleiben als gelöste Karte stehen (auch nach dem Neuladen), mit eigenem Kontext
        const card = W9Draw.mc({ q: P.q.q, label: 'Vorhersage', opts: P.q.opts, hint: P.q.hint, compact: true,
          task: P.q.task || P.q.q, done: solved.has(idx),
          onDone: () => { solved.add(here); persist(); updateNav(); scene.innerHTML = SCENES[P.s](true); inkScene(scene); post(); } });
        W9Draw.own(card);
        if (!solved.has(idx)) liveMiss(card, d => { mistakes += d; persist(); });
        panel.append(h('div', { class: 'cq' }, card));
      }
      panel.append(after);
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
      next.textContent = blocked ? 'Erst Frage lösen' : (idx === PANELS.length - 1 ? 'Comic abschließen' : 'Weiter →');
    }
    function go(d) {
      if (d > 0) {
        if (next.disabled) return; // auch nach dem Abschluss („Hier bleiben“) weiter blättern bzw. erneut abschließen
        if (idx === PANELS.length - 1) {
          ended = true;
          ctx.finish(starsFrom(mistakes, 1, 3), `Comic geschafft! ${mistakes === 0 ? 'Alle Vorhersagen auf Anhieb richtig.' : `${mistakes === 1 ? 'Ein Fehlversuch' : `${mistakes} Fehlversuche`} bei den Vorhersagen.`} Weiter geht’s mit den Belegen für die Kugelgestalt.`);
          Progress.clearPart('w9', 'comic');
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

  /* Wiederholung (Welt 10): Alle Vorhersage-Fragen sind ohne Bild verständlich. Dieselben Objekte, Quellmodus m. */
  const POOL = PANELS.filter(p => p.q).map(p => p.q);
  POOL.forEach(q => { q.m = 'comic'; });
  if (typeof registerReview === 'function') registerReview('w9', { mcq: POOL });
})();
