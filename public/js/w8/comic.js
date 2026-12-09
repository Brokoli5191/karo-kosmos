'use strict';
/* =====================================================================
   Welt 8 · Modus 1: Comic „Ballwerfen am Ringelspiel“
   14 Panels zum Durchtippen, dazwischen Vorhersage-Fragen. Erst raten,
   dann zeigt die Szene, was passiert (Bahnen exakt aus KKRot gerechnet).
   ===================================================================== */
(() => {
  const { spr, txt, fsub, arrow, wrap, pts, spin, diskSvg, carouselSvg, weatherSvg, airPaths, pathArrow } = W8;
  const ZWO = W8.ZW_OVER;

  /* Wurf am Ringelspiel: Es zählt nur ω·R/u = 0,5 (z. B. R = 4 m, ω = 0,5 1/s, Wurf mit u = 4 m/s) */
  const THROW = { w: .5, u: 1, R: 1 };
  function throwPaths(cx, cy, Rpx, frame) {
    const s = KKRot.diskStart('throw', THROW);
    const tEnd = KKRot.exitTime(s, THROW.R);
    const line = [];
    for (let k = 0; k <= 40; k++) {
      const t = tEnd * k / 40, p = KKRot.diskPos(s, THROW.w, t)[frame];
      line.push([cx + p.x * Rpx, cy - p.y * Rpx]);
    }
    return { line, tEnd };
  }
  /* Kettenkarussell (Seitenansicht): Sitz bei (sx, sy), Kette unter dem Winkel α zur Senkrechten */
  function chainScene(rot) {
    const al = 35 * Math.PI / 180, sx = 196, sy = 112, Lk = 82;
    const tx = sx - Lk * Math.sin(al), ty = sy - Lk * Math.cos(al);
    const g = 40, k = g / Math.cos(al), zp = g * Math.tan(al);
    let s = `<line x1="58" y1="20" x2="58" y2="160" class="st-text" stroke-width="5"/>
      <line x1="58" y1="${ty}" x2="${tx}" y2="${ty}" class="st-text" stroke-width="4"/>
      <line x1="${tx}" y1="${ty}" x2="${sx}" y2="${sy}" class="st-text" stroke-width="2"/>
      <line x1="58" y1="10" x2="58" y2="170" class="st-ink2 dash"/>
      <rect x="${sx - 12}" y="${sy - 4}" width="24" height="12" rx="3" class="w8-seat"/>
      ${spr('prof', sx - 9, sy - 26, 1, '', ZWO)}
      ${arrow(sx, sy + 2, sx, sy + 2 + g, 'st-ink')}
      ${fsub(sx + 5, sy + g, 'F', 'G')}
      ${arrow(sx, sy + 2, sx - k * Math.sin(al), sy + 2 - k * Math.cos(al), 'st-ink')}
      ${fsub(sx - k * Math.sin(al) + 8, sy - k * Math.cos(al) + 2, 'F', 'K')}
      ${txt(64, 172, 'Achse', 'svt tiny')}`;
    if (!rot) {
      s += `${arrow(sx, sy + 2, sx - zp, sy + 2, 'st-ink dash')}${fsub(sx - zp - 6, sy + 22, 'F', 'ZP')}
        ${txt(222, 30, 'von außen (IS):', 'svt ink')}${txt(222, 48, 'Kette + Gewicht', 'svt tiny')}${txt(222, 62, 'ergeben eine Kraft', 'svt tiny')}${txt(222, 76, 'zur Achse', 'svt tiny')}
        ${spin(58, 150, 46, 200, 340, 'st-red', 9)}`;
    } else {
      s += `${arrow(sx, sy + 2, sx + zp, sy + 2, 'st-red dash')}${fsub(sx + zp + 3, sy - 4, 'F', 'ZF', 'svm red')}
        ${txt(222, 30, 'mitrotierend:', 'svt red')}${txt(222, 48, 'Zweistein ruht,', 'svt tiny')}${txt(222, 62, 'Summe der Kräfte = 0', 'svt tiny')}`;
    }
    return s;
  }

  /** Bewegungslinien hinter einem schnellen Objekt (reine Deko): drei Striche von x nach links, Länge ∝ Tempo */
  const speedLines = (x, y, len, gap = 8) => [0, 1, 2].map(k => `<line x1="${x - 4 - k * 5}" y1="${y + (k - 1) * gap}" x2="${x - 4 - k * 5 - len * (k === 1 ? 1 : .65)}" y2="${y + (k - 1) * gap}" class="st-text w8-speed" pathLength="1" style="--d:${400 + k * 90}ms"/>`).join('');

  const SCENES = {
    title: () => wrap(`
      <line x1="6" y1="150" x2="314" y2="150" class="st-text"/>
      ${carouselSvg(200, 22, 160)}
      ${spin(200, 121, 82, 205, 335, 'st-red thick', 13)}
      ${spr('prof', 232, 64, 2, '', ZWO)}
      ${spr('einstein', 26, 114, 2)}
      ${txt(14, 26, 'Prater, Wien', 'svt ink')}
      ${txt(60, 128, 'Einstein', 'svt tiny')}
      ${txt(244, 172, 'Zweistein', 'svt tiny')}
      ${txt(14, 172, 'Wer bewegt sich – und wogegen?', 'svt tiny')}`),
    ref: solved => wrap(`
      ${diskSvg(96, 92, 66, 20)}
      ${spin(96, 92, 76, 300, 400, 'st-red', 76)}
      ${spr('prof', 128, 54, 1, '', ZWO)}
      ${txt(176, 46, 'relativ zum Sitz:', 'svt ink')}
      ${txt(176, 66, solved ? 'v = 0' : 'v = ?', 'svm big')}
      ${txt(176, 104, 'relativ zum Boden:', 'svt red')}
      ${txt(176, 124, solved ? 'v ≠ 0 (Kreisbahn)' : 'v = ?', 'svm big red')}
      ${txt(176, 168, 'Draufsicht', 'svt tiny')}`),
    galilei: solved => wrap(`
      <line x1="6" y1="78" x2="314" y2="78" class="st-text"/>
      <line x1="6" y1="132" x2="314" y2="132" class="st-text"/>
      <rect x="40" y="40" width="150" height="32" rx="6" class="fl-sheet st-text" stroke-width="2.2"/>
      ${[0, 1, 2, 3].map(k => `<rect x="${48 + k * 36}" y="46" width="26" height="12" rx="2" class="fl-water"/>`).join('')}
      ${speedLines(40, 56, 26)}
      ${arrow(196, 56, 244, 56, 'st-ink thick')}${txt(250, 60, 'v = 30 m/s', 'svm')}
      <rect x="70" y="104" width="54" height="22" rx="8" class="fl-red"/>
      <circle cx="82" cy="128" r="5" class="fl-ink"/><circle cx="112" cy="128" r="5" class="fl-ink"/>
      ${speedLines(70, 115, 30, 6)}
      ${arrow(130, 112, 190, 112, 'st-red thick')}${txt(196, 116, 'u = 35 m/s', 'svm red')}
      ${txt(14, 22, 'Zug und Auto, beide relativ zum Boden', 'svt')}
      ${txt(14, 160, solved ? 'u′ = u − v = 35 − 30 = 5 m/s' : 'u′ = u − v = ?', 'svm big ink')}`),
    is: () => wrap(`
      <rect x="14" y="20" width="140" height="80" rx="6" class="fl-sheet st-text" stroke-width="2"/>
      <line x1="30" y1="76" x2="138" y2="76" class="st-text"/>
      <circle cx="84" cy="70" r="6" class="fl-red"/>
      ${txt(22, 38, 'Kräftefreier Ball:', 'svt tiny')}
      ${txt(22, 52, 'bleibt in Ruhe …', 'svt tiny')}
      ${arrow(22, 120, 140, 120, 'st-ink')}
      <circle cx="40" cy="120" r="6" class="fl-red"/>
      ${txt(22, 142, '… oder bewegt sich gerade', 'svt tiny')}
      ${txt(22, 156, 'und gleichförmig.', 'svt tiny')}
      ${txt(176, 40, 'Inertialsystem (IS):', 'svt ink')}
      ${txt(176, 60, 'unbeschleunigt,', 'svt')}
      ${txt(176, 78, 'ohne Drehung.', 'svt')}
      ${txt(176, 104, 'Newton 1 gilt.', 'svt ink')}
      ${txt(176, 140, 'Zug? Ringelspiel?', 'svt tiny')}
      ${txt(176, 156, 'Bremsender Bus?', 'svt tiny')}`),
    bus: () => wrap(`
      <line x1="6" y1="150" x2="314" y2="150" class="st-text"/>
      <rect x="40" y="56" width="220" height="80" rx="10" class="fl-sheet st-text" stroke-width="2.4"/>
      ${[0, 1, 2, 3].map(k => `<rect x="${52 + k * 50}" y="66" width="38" height="26" rx="3" class="fl-water"/>`).join('')}
      <circle cx="80" cy="140" r="10" class="fl-ink"/><circle cx="220" cy="140" r="10" class="fl-ink"/>
      <g transform="rotate(14 150 132)">${spr('prof', 130, 78, 2, '', ZWO)}</g>
      ${speedLines(40, 96, 22, 10)}
      ${arrow(270, 70, 300, 70, 'st-ink')}${txt(270, 60, 'Fahrt', 'svt tiny')}
      ${arrow(150, 40, 110, 40, 'st-ink thick')}${txt(60, 34, 'a (Bremsen)', 'svm')}
      ${arrow(152, 112, 196, 112, 'st-red dash')}${txt(172, 106, 'Scheinkraft', 'svt tiny red')}
      ${txt(14, 22, 'Der Bus bremst: Alle kippen nach vorne.', 'svt')}
      ${txt(14, 172, 'Von außen: Trägheit. Im Bus: Scheinkraft F = m·a.', 'svt tiny')}`),
    string: solved => {
      const cx = 100, cy = 92, R = 56, a = -30 * Math.PI / 180;
      const bx = cx + R * Math.cos(a), by = cy - R * Math.sin(a);
      const tx = -Math.sin(a), ty = -Math.cos(a); // Tangente (gegen den Uhrzeigersinn) am Bildschirm
      let s = `<circle cx="${cx}" cy="${cy}" r="${R}" class="st-ink2 dash" fill="none"/>
        ${spin(cx, cy, R + 12, 100, 170, 'st-ink')}
        <circle cx="${cx}" cy="${cy}" r="3.5" class="fl-ink"/>
        <line x1="${cx}" y1="${cy}" x2="${bx - 6}" y2="${by - 3}" class="st-text" stroke-width="1.6"/>
        <polyline points="${pts([[bx - 26, by - 18], [bx - 20, by - 9], [bx - 30, by - 8], [bx - 22, by + 1]])}" class="st-red" fill="none"/>
        <circle cx="${bx}" cy="${by}" r="7" class="fl-red"/>
        ${txt(208, 40, 'Draufsicht,', 'svt')}
        ${txt(208, 58, 'gegen den', 'svt')}
        ${txt(208, 76, 'Uhrzeigersinn', 'svt')}
        ${txt(36, 172, 'Die Schnur reißt!', 'svt red')}`;
      if (solved) {
        s += `${arrow(bx, by, bx + 92 * tx, by + 92 * ty, 'st-ink thick')}
          ${txt(208, 112, 'tangential:', 'svt ink')}${txt(208, 128, 'richtig', 'svt ink')}
          <line x1="${bx}" y1="${by}" x2="${bx + 40 * Math.cos(a)}" y2="${by - 40 * Math.sin(a)}" class="st-red dash"/>
          ${txt(208, 152, 'radial: falsch', 'svt red')}`;
      }
      return wrap(s);
    },
    zentripetal: () => wrap(chainScene(false)),
    zentrifugal: () => wrap(chainScene(true)),
    throwOut: solved => {
      const cx = 104, cy = 92, R = 68;
      let s = `${diskSvg(cx, cy, R, 0)}${spin(cx, cy, R + 10, 30, 80, 'st-red')}
        ${spr('prof', cx + R - 10, cy - 13, 1, '', ZWO)}
        <circle cx="${cx - R}" cy="${cy}" r="6" class="fl-ink"/>
        ${txt(cx - R - 4, cy + 22, 'Partnerin', 'svt tiny')}
        ${txt(196, 30, 'Einstein filmt', 'svt')}${txt(196, 48, 'von oben (IS)', 'svt')}`;
      if (!solved) s += `${arrow(cx + R - 12, cy, cx + 8, cy, 'st-ink dash')}${txt(196, 92, 'Wurf genau', 'svt tiny')}${txt(196, 106, 'zur Mitte', 'svt tiny')}`;
      else {
        const { line, tEnd } = throwPaths(cx, cy, R, 'is');
        const pa = Math.PI + THROW.w * tEnd; // Partnerin nach der Flugzeit
        s += `${pathArrow(line, 'st-ink thick')}
          ${spin(cx, cy, R - 8, 180, 180 + THROW.w * tEnd * 180 / Math.PI, 'st-red thin')}
          <circle cx="${cx + R * Math.cos(pa)}" cy="${cy - R * Math.sin(pa)}" r="6" class="fl-red"/>
          ${txt(196, 92, 'Ball: gerade,', 'svt ink')}${txt(196, 108, 'schräg an der', 'svt ink')}${txt(196, 124, 'Mitte vorbei', 'svt ink')}
          ${txt(196, 152, 'Partnerin dreht', 'svt tiny red')}${txt(196, 166, 'sich weg', 'svt tiny red')}`;
      }
      return wrap(s);
    },
    throwIn: solved => {
      const cx = 104, cy = 92, R = 68;
      let s = `${diskSvg(cx, cy, R, 0)}
        ${spr('prof', cx + R - 10, cy - 13, 1, '', ZWO)}
        <circle cx="${cx - R}" cy="${cy}" r="6" class="fl-ink"/>
        ${txt(cx - R - 4, cy + 22, 'Partnerin', 'svt tiny')}
        ${txt(196, 30, 'Zweisteins Sicht:', 'svt')}${txt(196, 48, 'dreht sich mit', 'svt')}`;
      if (!solved) s += `${arrow(cx + R - 12, cy, cx + 8, cy, 'st-ink dash')}${txt(196, 92, 'Wurf genau', 'svt tiny')}${txt(196, 106, 'zur Mitte', 'svt tiny')}`;
      else {
        const { line } = throwPaths(cx, cy, R, 'rot');
        s += `<line x1="${cx + R - 12}" y1="${cy}" x2="${cx - R + 10}" y2="${cy}" class="st-ink2 dash"/>
          ${pathArrow(line, 'w8-st-acc thick')}
          ${txt(196, 92, 'Ball: Kurve', 'svt w8-acc')}${txt(196, 108, 'nach rechts', 'svt w8-acc')}
          ${txt(196, 140, 'Corioliskraft', 'svt red')}${txt(196, 156, '(Scheinkraft)', 'svt tiny red')}`;
      }
      return wrap(s);
    },
    coriolis: solved => {
      const draw = (cx, cy, R, w, show) => {
        const s0 = KKRot.diskStart('center', { u: 1 }), line = [];
        for (let k = 0; k <= 30; k++) { const t = .95 * k / 30, p = KKRot.diskPos(s0, w, t).rot; line.push([cx + p.x * R, cy - p.y * R]); }
        return `${diskSvg(cx, cy, R, 0, { spokes: 2 })}${spin(cx, cy, R + 9, w > 0 ? 40 : 140, w > 0 ? 140 : 40, 'st-red')}
          ${show ? pathArrow(line, 'w8-st-acc thick') : `${arrow(cx, cy, cx + R * .9, cy, 'st-ink dash')}${txt(cx + R * .25, cy + 26, '?', 'svt big red')}`}`;
      };
      return wrap(`${draw(84, 96, 54, 1.2, true)}${draw(236, 96, 54, -1.2, solved)}
        ${txt(22, 22, 'gegen den Uhrzeigersinn', 'svt tiny')}${txt(186, 22, 'im Uhrzeigersinn', 'svt tiny')}
        ${txt(40, 172, '→ nach rechts', 'svt w8-acc')}${txt(196, 172, solved ? '→ nach links' : '→ ?', 'svt w8-acc')}`);
    },
    tief: solved => {
      const sc = 6.2e-5;
      const nh = airPaths(82, 98, sc, { low: true, phi: 50, n: 5 }).map(l => pathArrow(l, 'w8-st-acc')).join('');
      const sh = solved ? airPaths(238, 98, sc, { low: true, phi: -50, n: 5 }).map(l => pathArrow(l, 'w8-st-acc')).join('') : '';
      return wrap(`${weatherSvg(82, 98, sc, { labels: false })}${nh}
        ${weatherSvg(238, 98, sc, { labels: false })}${sh}
        ${txt(30, 22, 'Nordhalbkugel', 'svt ink')}${txt(190, 22, 'Südhalbkugel', 'svt ink')}
        ${txt(22, 172, 'gegen den Uhrzeigersinn', 'svt tiny')}${txt(190, 172, solved ? 'im Uhrzeigersinn' : '?', 'svt tiny red')}`);
    },
    tub: solved => wrap(`
      <path d="M40 70 h220 v40 q0 34 -40 34 h-140 q-40 0 -40 -34 z" class="fl-sheet st-text" stroke-width="2.4"/>
      <path d="M46 84 h208 v26 q0 28 -34 28 h-140 q-34 0 -34 -28 z" class="fl-water" opacity=".55"/>
      <circle cx="210" cy="136" r="5" class="fl-ink"/>
      ${spin(210, 112, 18, 30, 300, 'st-ink', 7)}
      ${txt(236, 100, '↺ oder ↻?', 'svt')}
      ${txt(20, 30, 'a = 2·v·ω ≈ 2 · 0,1 m/s · 7,3·10⁻⁵ 1/s', 'svm')}
      ${txt(20, 52, '≈ 1,5·10⁻⁵ m/s² – ein Millionstel von g', 'svt red')}
      ${solved ? txt(20, 172, 'Restströmung und Form der Wanne entscheiden.', 'svt tiny') : ''}`),
    foucault: () => wrap(`
      <path d="M70 52 q90 -60 180 0" class="st-text" fill="none" stroke-width="2.4"/>
      <line x1="60" y1="52" x2="260" y2="52" class="st-text"/>
      <line x1="160" y1="22" x2="150" y2="132" class="st-text" stroke-width="1.4"/>
      <circle cx="150" cy="134" r="7" class="fl-beam st-text" stroke-width="1.4"/>
      <ellipse cx="160" cy="150" rx="98" ry="18" class="w8-floor"/>
      ${[0, 18, 36].map(a => { const r = a * Math.PI / 180; return `<line x1="${160 - 80 * Math.cos(r)}" y1="${150 - 14 * Math.sin(r)}" x2="${160 + 80 * Math.cos(r)}" y2="${150 + 14 * Math.sin(r)}" class="st-ink2"/>`; }).join('')}
      ${spin(160, 150, 92, 320, 220, 'st-red', 17)}
      ${spr('w8foucault', 266, 96, 2)}
      ${txt(14, 26, 'Paris 1851: Panthéon, 67 m', 'svt tiny')}
      ${txt(14, 176, 'Nordhalbkugel: Schwingungsebene dreht im Uhrzeigersinn', 'svt tiny')}`)
  };

  const ZW = W8.ZW, EIN = W8.EIN, FOU = W8.FOU;
  const PANELS = [
    { s: 'title', cap: '**Prater, Wien.** Zweistein fährt Ringelspiel, Einstein steht daneben. Zweistein will Einstein einen Ball zuwerfen. **Leitfrage:** **Kann ein Ball „um die Kurve“ fliegen, obwohl ihn niemand ablenkt?**',
      say: { p: ZW, html: 'Ich dreh mich, du stehst. Aber wer von uns bewegt sich eigentlich?' } },
    { s: 'ref', cap: 'Ein Satz aus der Mitschrift: **Geschwindigkeit braucht ein Bezugssystem.** Ein Bezugssystem ist der Standpunkt (mit Maßstab und Uhr), von dem aus man Orte und Geschwindigkeiten misst.',
      q: { m: 'comic', label: 'Nachgedacht', q: 'Zweistein sitzt fest auf seinem Sitz auf dem drehenden Ringelspiel. Einstein steht daneben auf dem Boden. Wie schnell bewegt sich Zweistein?',
        opts: [
          { t: 'Das hängt vom Bezugssystem ab: relativ zum Sitz gar nicht, relativ zum Boden schon.', ok: true, why: 'Genau. Eine Geschwindigkeit ohne Angabe, wogegen sie gemessen wird, ist keine vollständige Angabe.' },
          { t: 'Gar nicht, denn er sitzt ja die ganze Zeit fest und unbewegt auf seinem Sitz.', why: 'Relativ zum Sitz stimmt das. Relativ zum Boden fährt er im Kreis. Ohne Bezugssystem ist die Frage nicht beantwortbar.' },
          { t: 'Für alle gleich schnell, weil sich ja nur das Ringelspiel dreht.', why: 'Für Einstein bewegt er sich, für den Sitznachbarn nicht. Geschwindigkeit ist relativ.' }
        ], hint: 'Wogegen wird die Geschwindigkeit gemessen?' } },
    { s: 'galilei', cap: 'Rückblick Welt 1 – erinnerst du dich an den Ätherwind? Für Systeme, die sich geradlinig gegeneinander bewegen, gilt die **Galilei-Addition** $u′ = u − v$: $u$ relativ zum Boden, $v$ = Geschwindigkeit des Zugs, $u′$ relativ zum Zug. Für Licht gilt sie nicht (Postulat 2), für Autos, Bälle und Züge ($v ≪ c$) sehr gut.',
      q: { m: 'comic', label: 'Nachgerechnet', q: 'Ein Zug fährt mit $v = 30\\,\\text{m/s}$. Auf der Straße daneben fährt ein Auto in dieselbe Richtung mit $u = 35\\,\\text{m/s}$ (beides relativ zum Boden). Wie schnell ist das Auto relativ zum Zug?',
        opts: [
          { t: '$5\\,\\text{m/s}$', ok: true, why: '$u′ = u − v = 35\\,\\text{m/s} − 30\\,\\text{m/s} = 5\\,\\text{m/s}$. Aus dem Zug sieht man das Auto langsam vorbeiziehen.' },
          { t: '$65\\,\\text{m/s}$', why: 'Addieren passt bei Gegenverkehr. In dieselbe Richtung gilt $u′ = u − v$.' },
          { t: '$35\\,\\text{m/s}$', why: 'Das ist die Geschwindigkeit relativ zum Boden. Relativ zum Zug zieht man $v$ ab.' }
        ], hint: 'Setz in $u′ = u − v$ ein.' } },
    { s: 'is', cap: 'Aus Welt 1 kennst du das **Inertialsystem (IS)**: ein unbeschleunigtes Bezugssystem. Dort gilt **Newtons erstes Gesetz**: Ein Körper ohne Kraft bleibt in Ruhe oder bewegt sich geradlinig gleichförmig. Jedes System, das sich relativ zu einem IS gleichförmig geradeaus bewegt und nicht dreht, ist wieder ein IS.',
      q: { m: 'comic', label: 'Nachgedacht', q: 'Welches dieser Systeme ist ein Inertialsystem? (Die Erdoberfläche gilt hier als Inertialsystem.)',
        opts: [
          { t: 'Ein Zug, der mit konstant 100 km/h geradeaus fährt.', ok: true, why: 'Genau: gleichförmig, geradeaus, ohne Drehung. Ein Ball am Boden bleibt dort einfach liegen.' },
          { t: 'Ein Ringelspiel, das sich ganz gleichmäßig und ohne jedes Ruckeln dreht.', why: 'Drehung heißt: Die Bewegungsrichtung ändert sich dauernd. Das ist eine Beschleunigung – kein IS.' },
          { t: 'Ein Bus, der gerade an der Haltestelle bremst.', why: 'Bremsen ist eine Beschleunigung. Die Fahrgäste kippen nach vorne, ohne dass jemand schiebt – kein IS.' }
        ], hint: 'Unbeschleunigt heißt: Betrag und Richtung der Geschwindigkeit bleiben gleich.' } },
    { s: 'bus', cap: 'Im **bremsenden Bus** kippen alle nach vorne, obwohl niemand schiebt. Von außen (IS) ist das Trägheit: Die Fahrgäste bewegen sich weiter, der Bus wird langsamer. Im Bus braucht man dafür eine **Scheinkraft** $F = m·a$ entgegen der Beschleunigung. Scheinkraft heißt sie, weil kein anderer Körper sie ausübt.',
      say: { p: EIN, html: 'Scheinkräfte haben keinen Verursacher – darum gibt es zu ihnen auch keine Gegenkraft.' },
      q: { m: 'comic', label: 'Nachgedacht', q: 'Ein Bus fährt an der Haltestelle los und wird schneller. In welche Richtung zeigt die Scheinkraft, mit der man im Bus erklärt, wie sich die stehenden Fahrgäste bewegen?',
        opts: [
          { t: 'Nach hinten, entgegen der Beschleunigung des Busses.', ok: true, why: 'Genau: $F = m·a$ entgegen der Beschleunigung. Von außen ist es Trägheit: Die Fahrgäste bleiben zurück, der Bus fährt los.' },
          { t: 'Nach vorne, in die Richtung der Beschleunigung.', why: 'Nach vorne zeigt sie beim Bremsen. Beim Anfahren kippt man nach hinten.' },
          { t: 'Nach unten, weil der Bus beim Anfahren schwerer wird.', why: 'Die Masse des Busses ändert sich nicht. Die Scheinkraft zeigt entgegen der Beschleunigung, also nach hinten.' }
        ], hint: 'Scheinkraft: immer entgegen der Beschleunigung des Systems.' } },
    { s: 'string', cap: 'Zurück zum Ringelspiel. Zweistein lässt einen Ball an einer Schnur kreisen – Draufsicht, Drehung gegen den Uhrzeigersinn. Dann **reißt die Schnur**.',
      q: { m: 'comic', q: 'Ein Ball kreist an einer Schnur (Draufsicht, gegen den Uhrzeigersinn). Die Schnur reißt. Wie fliegt der Ball weiter, von außen (aus dem Inertialsystem) betrachtet?',
        opts: [
          { t: 'Geradeaus in die Richtung, in die er gerade fliegt (tangential).', ok: true, why: 'Genau: Ohne Schnur wirkt keine Kraft mehr zur Mitte. Nach Newton 1 fliegt der Ball geradeaus weiter – tangential zum Kreis.' },
          { t: 'Schnurgerade nach außen, also radial weg vom Mittelpunkt der Kreisbahn.', why: 'Nach außen zieht ihn nichts. Der Ball behält die Geschwindigkeit, die er im Moment des Reißens hatte – und die zeigt tangential.' },
          { t: 'Weiter auf der Kreisbahn, nur immer langsamer.', why: 'Für eine Kreisbahn braucht es eine Kraft zur Mitte. Ohne Schnur gibt es die nicht.' }
        ], hint: 'Newton 1: Ohne Kraft bleibt die Geschwindigkeit, wie sie im letzten Moment war.' } },
    { s: 'zentripetal', cap: 'Solange die Schnur hält, zieht sie den Ball zur Mitte: die **Zentripetalkraft** $F = \\frac{m·v^2}{r}$. Mit der **Winkelgeschwindigkeit** $ω = \\frac{2π}{T}$ (Winkel pro Zeit, eine Runde = $2π$ in der Umlaufdauer $T$) und $v = ω·r$ wird daraus $F = m·ω^2·r$. Sie ist eine **echte** Kraft, im Inertialsystem die resultierende Kraft zur Mitte. Beim Kettenkarussell: Kette plus Gewicht.',
      q: { m: 'comic', label: 'Nachgedacht', q: 'Ein Auto fährt mit konstantem Tempo durch eine flache Kurve. Welche Kraft hält es – von außen (im Inertialsystem) betrachtet – auf der Kurvenbahn?',
        opts: [
          { t: 'Die Haftreibung zwischen Reifen und Straße, die zur Kurvenmitte zeigt.', ok: true, why: 'Genau: Die Straße übt sie aus, sie ist hier die Zentripetalkraft. Auf Glatteis fehlt sie – dann rutscht das Auto geradeaus weiter.' },
          { t: 'Die Zentrifugalkraft, die das Auto nach außen in die Kurve drückt.', why: 'Von außen gibt es keine Zentrifugalkraft. Und eine Kraft nach außen könnte das Auto nicht auf der Kurvenbahn halten.' },
          { t: 'Gar keine, denn bei konstantem Tempo ist die Summe aller Kräfte auf das Auto null.', why: 'Der Betrag bleibt gleich, aber die Richtung der Geschwindigkeit ändert sich dauernd. Dafür braucht es eine Kraft zur Kurvenmitte.' }
        ], hint: 'Kurvenfahrt im Inertialsystem braucht eine echte Kraft zur Mitte. Wer übt sie hier aus?' } },
    { s: 'zentrifugal', cap: 'In **seinem** mitrotierenden System ruht Zweistein. Damit die Kräfte dort im Gleichgewicht sind, braucht er eine Kraft nach außen: die **Zentrifugalkraft** $F = m·ω^2·r$ – gleich groß wie die Zentripetalkraft, aber eine **Scheinkraft**. Im Inertialsystem gibt es sie nicht.',
      say: { p: ZW, html: 'Aber ich spür doch, wie es mich nach außen zieht!' },
      q: { m: 'comic', label: 'Nachgedacht', q: 'Warum heißt die Zentrifugalkraft, die Zweistein in seinem mitrotierenden System beschreibt, eine Scheinkraft?',
        opts: [
          { t: 'Kein Körper übt sie aus: keine Wechselwirkung, keine Gegenkraft.', ok: true, why: 'Genau. Sie tritt nur auf, weil Zweistein im rotierenden System beschreibt. Von außen (IS) gibt es sie nicht.' },
          { t: 'Weil sie so klein ist, dass man sie im Alltag kaum spürt.', why: 'Spüren kann man sie sehr wohl – im Kettenkarussell deutlich. Scheinkraft heißt: kein Verursacher.' },
          { t: 'Weil sie die Gegenkraft (Newton 3) zur Zentripetalkraft auf Zweistein ist.', why: 'Gegenkräfte wirken auf einen **anderen** Körper. Die Gegenkraft zur Sitzkraft auf Zweistein ist die Kraft von Zweistein auf den Sitz. Die Zentrifugalkraft wirkt auf Zweistein selbst und hat keinen Partner.' }
        ], hint: 'Wer übt die Kraft aus?' } },
    { s: 'throwOut', cap: 'Jetzt der Wurf: Zweistein sitzt am Rand und wirft den Ball **genau zur Mitte** (aus seiner Sicht), wo dahinter seine Partnerin sitzt. Einstein filmt von oben, also aus dem Inertialsystem.',
      q: { m: 'comic', q: 'Zweistein sitzt am Rand des drehenden Ringelspiels und wirft einen Ball aus seiner Sicht genau auf die Mitte zu. Welche Bahn hat der Ball von oben, für Einstein, der neben dem Ringelspiel steht?',
        opts: [
          { t: 'Eine gerade Linie, die schräg an der Mitte vorbeiführt.', ok: true, why: 'Genau: Nach dem Abwurf wirkt waagrecht keine Kraft, also geradeaus. Der Ball hat aber zusätzlich Zweisteins Bahngeschwindigkeit $ω·r$ quer zur Wurfrichtung mitbekommen – darum schräg.' },
          { t: 'Eine gerade Linie, die genau durch die Mitte führt.', why: 'Zweistein bewegt sich beim Abwurf mit $ω·r$ quer zur Wurfrichtung. Diese Geschwindigkeit nimmt der Ball mit, er fliegt schräg.' },
          { t: 'Eine Kurve, die sich langsam mit dem drehenden Ringelspiel mitdreht.', why: 'Von außen wirkt nach dem Abwurf keine waagrechte Kraft. Ohne Kraft gibt es keine Kurve, nur eine Gerade (Newton 1).' }
        ], hint: 'Welche Geschwindigkeit hatte der Ball beim Abwurf schon, bevor Zweistein warf?' } },
    { s: 'throwIn', cap: 'Dieselbe Bewegung aus **Zweisteins** Sicht: Er dreht sich mit. In seinem System steht das Ringelspiel still.',
      q: { m: 'comic', q: 'Das Ringelspiel dreht sich gegen den Uhrzeigersinn (von oben). Wie sieht Zweistein, der sich mitdreht, den Ball fliegen, den er genau zur Mitte geworfen hat?',
        opts: [
          { t: 'Auf einer Kurve, in Wurfrichtung gesehen nach rechts abgelenkt.', ok: true, why: 'Genau: Dieselbe gerade Bahn, aus dem drehenden System betrachtet, ist gekrümmt. Im rotierenden System erklärt man die Ablenkung mit der **Corioliskraft**.' },
          { t: 'Auf einer Kurve, in Wurfrichtung gesehen nach links abgelenkt.', why: 'Bei Drehung gegen den Uhrzeigersinn dreht sich das Ringelspiel unter dem Ball nach links weg – relativ dazu weicht der Ball nach rechts ab.' },
          { t: 'Genau geradeaus durch die Mitte, so wie er ihn absichtlich geworfen hat.', why: 'Gerade ist die Bahn nur von außen. Zweistein dreht sich mit – für ihn krümmt sich die Bahn.' }
        ], hint: 'Das Ringelspiel dreht sich unter dem fliegenden Ball weiter.' } },
    { s: 'coriolis', cap: 'Im rotierenden System wird ein **bewegter** Körper seitlich abgelenkt (außer er bewegt sich parallel zur Drehachse): die **Corioliskraft**, ebenfalls eine Scheinkraft. Dreht sich das System gegen den Uhrzeigersinn (von oben), lenkt sie nach **rechts** ab. Ihr Betrag in der Schulform (für $v ⟂ ω$): $F = 2·m·v·ω$.',
      q: { m: 'comic', q: 'Ein Ringelspiel dreht sich im Uhrzeigersinn (von oben). Zweistein rollt eine Kugel über den Boden des Ringelspiels. Wohin lenkt die Corioliskraft sie in seinem mitrotierenden System ab, in Bewegungsrichtung gesehen?',
        opts: [
          { t: 'Nach links, es dreht im Uhrzeigersinn.', ok: true, why: 'Genau: umgekehrter Drehsinn, umgekehrte Ablenkung. Gegen den Uhrzeigersinn nach rechts, im Uhrzeigersinn nach links.' },
          { t: 'Nach rechts, das ist immer so.', why: 'Nach rechts gilt für Drehung gegen den Uhrzeigersinn (wie auf der Nordhalbkugel). Hier dreht es sich andersrum.' },
          { t: 'Gar nicht, das gibt es nur auf der Erde.', why: 'Coriolis gibt es in jedem rotierenden System, auch auf dem Ringelspiel.' }
        ], hint: 'Gegen den Uhrzeigersinn lenkt sie nach rechts ab – hier ist der Drehsinn umgekehrt.' } },
    { s: 'tief', cap: 'Auch die **Erde** dreht sich: einmal pro Tag, also $ω_{Erde} = \\frac{2π}{24\\,\\text{h}} = 7{,}27·10^{−5}\\,\\text{1/s}$. Darum ist die Erdoberfläche nur **näherungsweise** ein Inertialsystem. Auf der Wetterkarte strömt Luft vom Hoch zum **Tief**; auf der Nordhalbkugel lenkt Coriolis sie nach rechts ab. Ergebnis: **Tiefs drehen auf der Nordhalbkugel gegen den Uhrzeigersinn.**',
      q: { m: 'comic', q: 'Auf der Nordhalbkugel drehen Tiefdruckgebiete gegen den Uhrzeigersinn. Wie drehen sie sich auf der Südhalbkugel, von oben auf die Wetterkarte gesehen?',
        opts: [
          { t: 'Im Uhrzeigersinn, weil Coriolis dort nach links ablenkt.', ok: true, why: 'Genau. Von oben auf die Südhalbkugel gesehen dreht sich die Erde im Uhrzeigersinn – die Ablenkung ist nach links, der Wirbel dreht andersrum.' },
          { t: 'Auch gegen den Uhrzeigersinn, Coriolis wirkt überall gleich.', why: 'Auf der Südhalbkugel lenkt Coriolis nach links ab. Darum drehen Tiefs dort im Uhrzeigersinn.' },
          { t: 'Gar nicht, auf der Südhalbkugel gibt es keine Corioliskraft.', why: 'Die gibt es dort auch, nur in die andere Richtung. Null ist ihr waagrechter Anteil nur am Äquator.' }
        ], hint: 'Auf der Südhalbkugel ist die Ablenkung umgekehrt.' } },
    { s: 'tub', cap: 'Zweistein: „Dann dreht mein Badewannen-Wirbel auch wegen Coriolis!“ Stimmt das? Erst abschätzen: $a = 2·v·ω ≈ 1{,}5·10^{−5}\\,\\text{m/s}^2$ – rund ein Millionstel der Fallbeschleunigung.',
      q: { m: 'comic', label: 'Nachgedacht', q: 'In einer Badewanne strömt Wasser mit etwa $0{,}1\\,\\text{m/s}$ zum Abfluss. Die Coriolisbeschleunigung ist dabei nur rund $1{,}5·10^{−5}\\,\\text{m/s}^2$. Bestimmt die Corioliskraft, in welche Richtung der Abflusswirbel dreht?',
        opts: [
          { t: 'Nein: Sie ist viel zu schwach, Restströmungen und die Form der Wanne entscheiden.', ok: true, why: 'Genau – der Badewannen-Wirbel ist ein **Mythos**. Beim Tief wirkt Coriolis über Hunderte Kilometer und Tage. In der Wanne gewinnen Restströmungen; nur in sorgfältig beruhigten Laborversuchen sieht man den Effekt.' },
          { t: 'Ja: Auf der Nordhalbkugel dreht jeder Abflusswirbel wegen Coriolis gegen den Uhrzeigersinn.', why: 'So erzählt es der Mythos. Die Coriolisbeschleunigung ist aber rund ein Millionstel von $g$, Restströmungen sind viel stärker. Auch auf der Nordhalbkugel drehen Wannen mal so, mal so.' },
          { t: 'Nein, denn in geschlossenen Räumen gibt es überhaupt keine Corioliskraft.', why: 'Das Badezimmer dreht sich mit der Erde mit. Die Corioliskraft gibt es dort – sie ist nur winzig.' }
        ], hint: 'Vergleich $1{,}5·10^{−5}\\,\\text{m/s}^2$ mit $g = 9{,}81\\,\\text{m/s}^2$.' } },
    { s: 'foucault', cap: '**1851, Paris:** Léon Foucault hängt im **Panthéon** ein 67 m langes Pendel auf. Seine Schwingungsebene dreht sich langsam gegenüber dem Boden – auf der Nordhalbkugel im Uhrzeigersinn (von oben). Wie lange die Menschen über die Erddrehung gestritten haben, kommt in **Welt 9**.',
      sayAfter: { p: FOU, html: 'Ihr seid eingeladen, der Erde beim Drehen zuzusehen!' },
      q: { m: 'comic', label: 'Nachgedacht', q: 'Foucault ließ 1851 in Paris ein langes Pendel schwingen. Seine Schwingungsebene drehte sich langsam gegenüber dem Boden. Was zeigt das?',
        opts: [
          { t: 'Dass sich die Erde dreht – ganz ohne Blick zum Himmel.', ok: true, why: 'Genau. Das Pendel behält seine Schwingungsebene, der Boden dreht sich mit der Erde darunter weg. Ein Nachweis der Erdrotation im Gebäude.' },
          { t: 'Dass die Erde keine Scheibe, sondern eine Kugel ist.', why: 'Die Kugelgestalt war längst bekannt (mehr dazu in Welt 9). Das Pendel zeigt die Drehung.' },
          { t: 'Dass jedes Pendel mit der Zeit immer langsamer schwingt und stehen bleibt.', why: 'Gedämpft wird jedes Pendel. Hier dreht sich aber die Richtung, in die es schwingt.' }
        ], hint: 'Was dreht sich unter dem Pendel?' } }
  ];

  function render(root, ctx) {
    // Zwischenstand (auch bei einer Wiederholung). Nach dem Abschluss ist er leer: Dann beginnt der Comic frisch.
    let idx = 0, mistakes = 0, ended = false;
    const solved = new Set();
    const saved = Store.data.parts['w8/comic'] || {};
    if (Number.isInteger(saved.page) && saved.page > 0 && saved.page < PANELS.length) idx = saved.page;
    if (Number.isFinite(saved.mistakes)) mistakes = Math.max(0, Math.floor(saved.mistakes));
    if (Array.isArray(saved.solved)) saved.solved.forEach(i => { if (Number.isInteger(i) && PANELS[i] && PANELS[i].q) solved.add(i); });

    const stage = h('div', { class: 'comic' });
    const prev = h('button', { class: 'btn', type: 'button', 'aria-label': 'Vorheriges Bild' }, '←');
    const next = h('button', { class: 'btn primary', type: 'button' }, 'Weiter →');
    const count = h('div', { class: 'comic-count pixel' });
    root.append(stage, h('div', { class: 'comic-nav' }, prev, count, next), h('p', { class: 'kbd-hint center' }, 'Tippen oder Pfeiltasten.'));

    /* ---- Deko: Strich-für-Strich-Zeichnen, poppende Blasen, Parallaxe (nur Darstellung) ---- */
    const decoOn = () => Fx.level() !== 'aus';
    function drawIn(sc) {
      const els = [...sc.querySelectorAll('line.st-text, line.st-ink, polyline.st-ink, polyline.st-red, path.st-ink, path.st-red, circle.st-ink2, g.st-ink > *, g.st-red > *')]
        .filter(e => !/\bdash\b/.test(e.getAttribute('class') || '') && !(e.parentNode.getAttribute && /\bdash\b/.test(e.parentNode.getAttribute('class') || '')));
      els.slice(0, 24).forEach((e, i) => {
        e.setAttribute('pathLength', '1');
        e.classList.add('kk-draw');
        if (!e.style.getPropertyValue('--d')) e.style.setProperty('--d', (i * 60) + 'ms');
      });
      sc.querySelectorAll('.w8-speed').forEach(e => e.classList.add('kk-draw'));
    }
    function popBubbles(panel) {
      panel.querySelectorAll('.prof .bubble').forEach((b, i) => { b.classList.add('kk-pop'); b.style.setProperty('--d', (350 + i * 250) + 'ms'); });
    }
    function parallax() {
      const el = h('div', { class: 'w8-par', 'aria-hidden': 'true', html: W8.doodles() });
      parEls.push(el);
      return el;
    }
    const parEls = [];
    function parNow() {
      const sc = stage.querySelector('.scene');
      const par = parEls[parEls.length - 1];
      if (!sc || !par) return;
      if (!decoOn()) { par.style.transform = ''; return; }
      // Kritzel wandern mit 25 % des Scrollwegs: langsamer als der Vordergrund
      par.style.transform = `translateY(${Math.round(sc.getBoundingClientRect().top * .25)}px)`;
    }
    window.addEventListener('scroll', parNow, { passive: true });

    function persist() {
      if (ended) return; // nach dem Abschluss nichts mehr speichern
      Store.data.parts['w8/comic'] = { page: idx, solved: [...solved], mistakes };
      Store.save();
    }
    function show(dir = 0) {
      const P = PANELS[idx], here = idx, isSolved = solved.has(idx);
      // Ohne Frage-Karte bekommt Claude den Bildtext (ohne Bildnummer: Claude kennt das Spiel nicht)
      ctx.setHelp({ task: plain(P.cap), answer: '', feedback: '', values: {} });
      stage.innerHTML = '';
      const scene = h('div', { class: 'scene' });
      const par = parallax();
      const setScene = (solvedNow, animate) => {
        scene.innerHTML = SCENES[P.s](solvedNow);
        if (animate) drawIn(scene);
        scene.prepend(par);
      };
      setScene(isSolved, true);
      const after = h('div');
      const sayAfter = () => { after.innerHTML = ''; if (P.sayAfter) after.append(W8.say(P.sayAfter.p, P.sayAfter.html)); };
      const panel = h('article', { class: 'panel' + (dir ? (dir > 0 ? ' in-r' : ' in-l') : '') },
        h('div', { class: 'cap', html: rich(P.cap) }), scene,
        P.say ? W8.say(P.say.p, P.say.html) : null, after);
      if (isSolved) sayAfter();
      if (P.q) {
        // Gelöste Fragen bleiben als gelöste Karte stehen (auch nach dem Neuladen), mit eigenem Kontext
        const card = mcq({
          q: P.q.q, label: P.q.label || 'Vorhersage', opts: P.q.opts, hint: P.q.hint, compact: true, done: isSolved,
          onDone: () => {
            solved.add(here); persist(); updateNav();
            Sound.play('w8Reveal', { when: .3 }); setScene(true, false); // erst jetzt zeigt die Szene, was passiert
            sayAfter();
          }
        });
        W8.own(card);
        if (!isSolved) liveMiss(card, d => { mistakes += d; persist(); });
        panel.append(h('div', { class: 'cq' }, card));
      }
      popBubbles(panel);
      stage.append(panel);
      parNow();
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
          ctx.finish(starsFrom(mistakes, 1, 3), `Comic geschafft! ${mistakes === 0 ? 'Alle Fragen auf Anhieb richtig.' : `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'} bei den Fragen.`} Die Galilei-Addition steht jetzt im Formelheft.`);
          Progress.clearPart('w8', 'comic');
          return;
        }
        idx++;
      } else {
        if (idx === 0) return;
        idx--;
      }
      Sound.play('w8Turn');
      show(d);
      stage.scrollIntoView({ block: 'start', behavior: reduceMotion() ? 'auto' : 'smooth' });
    }
    prev.addEventListener('click', () => go(-1));
    next.addEventListener('click', () => go(1));
    const onKey = e => {
      if (Overlay.stack.length) return; // Dialog offen (Frag Claude, Formelheft, Abschluss …): dahinter nicht blättern
      if (e.target.closest && e.target.closest('input, textarea')) return;
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    show(0);
    return () => { document.removeEventListener('keydown', onKey); window.removeEventListener('scroll', parNow); };
  }
  render.data = { PANELS }; // für die Tests (Node, ohne DOM)
  registerMode('w8', 'comic', render);

  /* Wiederholungs-Pool (Welt 10): die Vorhersage-Fragen (jede nennt ihre Situation selbst) */
  if (typeof registerReview === 'function') registerReview('w8', { mcq: PANELS.filter(P => P.q).map(P => P.q) });
})();
