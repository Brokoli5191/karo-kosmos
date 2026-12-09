'use strict';
/* =====================================================================
   Welt 4 · Modus 1: Comic „Zweistein reist, Einstein wartet“
   Abschied, Reise, Umkehr, Wiedersehen – mit Vorhersage-Fragen.
   Erst raten, dann zeigt das Bild, was passiert (Szene mit done = gelöst).
   Zahlen: 8 Lj, 0,8 c, γ = 5/3 ⇒ Erde 20 J, Zweistein 12 J.
   Bonus-Bilder (Grüße, Hafele-Keating) blockieren nichts und zählen nicht.
   ===================================================================== */
(() => {
  const ZW = W4.ZW;                            // Zweistein: gelbe Haare
  const OLD = { q: '#c3c8d3' };                // Einstein mit 40: grau
  const spr = (name, x, y, s = 3, over = null) => {
    const i = Sprites.info(name, over);
    return i ? `<image href="${i.url}" x="${x}" y="${y}" width="${i.w * s}" height="${i.h * s}" class="pxi"/>` : '';
  };
  const txt = (x, y, t, cls = 'svt', extra = '') => `<text x="${x}" y="${y}" class="${cls}" ${extra}>${t}</text>`;
  const arrow = (x1, y1, x2, y2, cls = 'st-ink') => {
    const a = Math.atan2(y2 - y1, x2 - x1), L = 8;
    const p1 = [x2 - L * Math.cos(a - .45), y2 - L * Math.sin(a - .45)], p2 = [x2 - L * Math.cos(a + .45), y2 - L * Math.sin(a + .45)];
    return `<g class="${cls}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><polyline points="${p1} ${x2},${y2} ${p2}"/></g>`;
  };
  const wrap = inner => `<svg viewBox="0 0 320 180" class="scene-svg" role="img" aria-hidden="true">${inner}</svg>`;
  const space = (n = 30) => `<rect x="0" y="0" width="320" height="180" class="fl-space"/>` +
    Array.from({ length: n }, (_, k) => `<rect x="${(k * 67 + 13) % 320}" y="${(k * 41 + 7) % 180}" width="2" height="2" class="fl-star"/>`).join('');
  /** Rakete waagrecht: dir = 1 nach rechts, −1 nach links (Sprite 12×12) */
  const rocket = (x, y, s = 3, dir = 1) => {
    const c = 6 * s;
    // Speedlines hinter dem fliegenden Schiff (reine Deko, stehen in ganzen Pixeln); Rütteln über eine äußere Gruppe
    const bx = dir > 0 ? x - 4 : x + 12 * s + 4, sx = -dir;
    const lines = [-.55, 0, .55].map((k, i) => { const yy = Math.round(y + c + k * c * 1.2), len = 14 + (i === 1 ? 10 : 0); return `<line x1="${bx}" y1="${yy}" x2="${bx + sx * len}" y2="${yy}" class="w4-speed"/>`; }).join('');
    return `<g class="w4-rumble">${lines}<g transform="rotate(${dir > 0 ? 90 : -90} ${x + c} ${y + c})">${spr('rocket', x, y, s)}</g></g>`;
  };
  /** Panel „zeichnet sich“: erst die Striche (Umriss), dann Sprites, Texte und gestrichelte Linien als Füllung */
  const drawScene = el => {
    const svg = el.querySelector('svg');
    if (!svg) return;
    let i = 0;
    svg.querySelectorAll('line:not(.dash):not(.w4-speed), polyline, path, circle').forEach(n => {
      n.setAttribute('pathLength', '1'); n.classList.add('kk-draw'); n.style.setProperty('--d', Math.min(i++ * 40, 400) + 'ms');
    });
    svg.querySelectorAll('image, text, .dash').forEach((n, k) => { n.classList.add('kk-fill'); n.style.setProperty('--d', Math.min(k * 25, 250) + 'ms'); });
  };
  const clockFace = (cx, cy, r, ang = -60, cls = 'st-ink') => {
    const a = ang * Math.PI / 180;
    return `<circle cx="${cx}" cy="${cy}" r="${r}" class="fl-sheet ${cls}" stroke-width="2.4"/>
      <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r * .62}" class="${cls}"/>
      <line x1="${cx}" y1="${cy}" x2="${cx + r * .7 * Math.cos(a)}" y2="${cy + r * .7 * Math.sin(a)}" class="${cls}"/>`;
  };

  /* Szenen: done = Vorhersage gelöst. Erst dann zeigt das Bild die Antwort. */
  const SCENES = {
    farewell: () => wrap(`
      <line x1="6" y1="150" x2="314" y2="150" class="st-text"/>
      <g filter="url(#wobble2)"><path d="M196 150 l14 -18 h40 l14 18" class="st-ink" fill="none"/></g>
      ${spr('rocket', 206, 64, 4)}
      ${spr('einstein', 22, 98, 3)}
      ${spr('prof', 86, 102, 2, ZW)}
      ${spr('w4cal', 268, 10, 3)}
      ${txt(10, 92, 'Einstein, 20', 'svt ink')}
      ${txt(84, 74, 'Zweistein, 20', 'svt ink')}
      ${arrow(140, 96, 196, 76, 'st-red')}
      ${txt(150, 34, 'Stern: 8 Lj', 'svt red')}
      ${txt(150, 54, 'v = 0,8 c', 'svm red')}
      ${txt(16, 172, 'Einer bleibt, einer reist. Wer ist beim Wiedersehen älter?', 'svt tiny')}
    `),
    systems: done => wrap(`
      <rect x="6" y="6" width="308" height="78" rx="4" class="fl-paper-veil"/>
      <rect x="6" y="96" width="308" height="78" rx="4" class="fl-paper-veil"/>
      ${txt(14, 22, 'Erdsystem: Erde und Stern ruhen', 'svt ink')}
      ${spr('earth', 18, 34, 3)}
      ${spr('sun', 266, 32, 3)}
      <line x1="58" y1="76" x2="266" y2="76" class="st-ink dash"/>
      ${txt(112, 72, done ? '8 Lj = Eigenlänge' : '8 Lj', 'svt tiny ink')}
      ${rocket(130, 34, 2, 1)}
      ${arrow(158, 46, 196, 46, 'st-red')}
      ${txt(14, 112, 'Schiffssystem (Hinflug): Zweistein ruht', 'svt red')}
      ${rocket(124, 122, 2, 1)}
      ${spr('earth', 70, 120, 3)}
      ${spr('sun', 196, 118, 3)}
      ${arrow(66, 138, 40, 138, 'st-red')}
      ${arrow(192, 138, 166, 138, 'st-red')}
      <line x1="88" y1="166" x2="217" y2="166" class="st-red dash"/>
      ${txt(226, 170, done ? 'kontrahiert' : '? Lj', 'svt tiny red')}
    `),
    proper: done => wrap(`
      ${space(20)}
      ${spr('earth', 14, 62, 3)}
      ${spr('sun', 262, 60, 3)}
      <line x1="54" y1="80" x2="260" y2="80" class="st-light dash"/>
      ${rocket(30, 26, 2, 1)}
      ${rocket(226, 26, 2, 1)}
      ${txt(14, 22, 'Abflug', 'svt light')}
      ${txt(196, 22, 'Ankunft', 'svt light')}
      ${clockFace(40, 126, 16, -20, 'st-ink')}
      ${txt(62, 132, 'Erduhr', 'svt light tiny')}
      ${clockFace(160, 126, 16, 40, 'st-red')}
      ${txt(182, 132, 'Borduhr', 'svt light tiny')}
      ${txt(14, 170, done ? 'Die Borduhr ist bei Abflug UND Ankunft dabei ⇒ Eigenzeit τ' : 'Welche Uhr ist bei beiden Ereignissen dabei?', 'svt light tiny')}
    `),
    shipclock: done => wrap(`
      ${space(22)}
      ${spr('earth', 14, 70, 3)}
      ${spr('sun', 264, 68, 3)}
      <line x1="54" y1="88" x2="262" y2="88" class="st-light dash"/>
      ${rocket(126, 54, 3, 1)}
      ${clockFace(144, 136, 18, 30, 'st-red')}
      ${txt(20, 30, 'Erdsystem: 8 Lj / 0,8 c = 10 J bis zum Stern', 'svt light')}
      ${txt(20, 50, 'γ = 5/3', 'svm light')}
      ${done ? txt(176, 134, 'τ = 10 J / γ', 'svm light') + txt(176, 158, '= 10 J · 3/5 = 6 J', 'svm light') : txt(176, 142, 'τ = ?', 'svm light')}
    `),
    contracted: done => wrap(`
      ${space(24)}
      ${txt(14, 24, 'Zweisteins Sicht: Erde und Stern fliegen vorbei', 'svt light')}
      ${rocket(130, 64, 3, 1)}
      ${spr('earth', 46, 70, 3)}
      ${spr('sun', 228, 68, 3)}
      ${arrow(40, 120, 14, 120, 'st-red')}
      ${arrow(270, 120, 244, 120, 'st-red')}
      <line x1="82" y1="136" x2="232" y2="136" class="st-beam"/>
      ${done
        ? txt(90, 154, 's<tspan baseline-shift="sub" font-size="11">Schiff</tspan>&#160; = 8 Lj / γ = 4,8 Lj', 'svm light') + txt(90, 174, '4,8 Lj / 0,8 c = 6 J ✓', 'svm light')
        : txt(132, 160, 's = ? Lj', 'svm light')}
    `),
    turn: done => wrap(`
      ${space(26)}
      ${spr('sun', 262, 30, 3)}
      <path d="M40 60 H236 C280 60 280 120 236 120 H40" class="st-beam dash" fill="none"/>
      ${rocket(214, 34, 2, 1)}
      ${rocket(196, 102, 2, -1)}
      ${spr('prof', 248, 112, 2, ZW)}
      ${spr('earth', 8, 74, 3)}
      ${done
        ? txt(238, 106, 'uff!', 'svt light') + txt(14, 174, 'Einstein: merkt nichts', 'svt light tiny') + txt(136, 174, 'Zweistein: spürt die Umkehr', 'svt light tiny') + txt(30, 26, 'Beschleunigung ist absolut, nicht relativ.', 'svt light')
        : txt(30, 26, 'Bremsen, wenden, beschleunigen …', 'svt light') + txt(14, 174, 'Wer spürt das?', 'svt light tiny')}
    `),
    paradox: done => wrap(`
      <g filter="url(#wobble2)">
        <rect x="8" y="10" width="146" height="112" rx="4" class="fl-note"/>
        <rect x="166" y="10" width="146" height="112" rx="4" class="fl-paper-veil"/>
      </g>
      ${txt(16, 30, 'Zweistein denkt:', 'svt ink')}
      ${spr('prof', 18, 40, 2, ZW)}
      ${txt(66, 58, '„Für mich', 'svt tiny')}
      ${txt(66, 74, 'fliegt die Erde!', 'svt tiny')}
      ${txt(66, 90, 'Einstein müsste', 'svt tiny')}
      ${txt(66, 106, 'jünger sein.“', 'svt tiny')}
      ${txt(174, 30, 'Aber:', 'svt red')}
      ${done
        ? txt(174, 52, 'Einstein: 1 IS', 'svt') + txt(174, 72, 'Zweistein: wechselt', 'svt') + txt(174, 90, 'bei der Umkehr das IS', 'svt') + txt(174, 112, '⇒ nicht symmetrisch', 'svt red')
        : txt(174, 60, 'Wer bleibt die ganze', 'svt') + txt(174, 80, 'Zeit in einem', 'svt') + txt(174, 100, 'Inertialsystem?', 'svt')}
      ${txt(16, 150, 'IS = Inertialsystem (ohne Beschleunigung)', 'svt ink')}
      ${txt(16, 170, 'Darf Zweistein die Rollen einfach tauschen?', 'svt tiny')}
    `),
    jump: done => {
      const X = y => 26 + y * 13.4;
      return wrap(`
        ${txt(14, 22, 'Zweisteins Bilanz: „Wie spät ist es jetzt auf der Erde?“', 'svt ink')}
        <line x1="${X(0)}" y1="120" x2="${X(20)}" y2="120" class="st-text"/>
        ${[0, 5, 10, 15, 20].map(y => `<line x1="${X(y)}" y1="114" x2="${X(y)}" y2="126" class="st-text"/>${txt(X(y) - 6, 142, y, 'svt tiny')}`).join('')}
        <rect x="${X(0)}" y="100" width="${X(3.6) - X(0)}" height="14" class="fl-water"/>
        <rect x="${X(16.4)}" y="100" width="${X(20) - X(16.4)}" height="14" class="fl-water"/>
        ${txt(X(0), 92, '+3,6', 'svm')}
        ${txt(X(16.6), 92, '+3,6', 'svm')}
        ${done
          ? `<path d="M${X(3.6)} 96 C ${X(7)} 52, ${X(13)} 52, ${X(16.4)} 96" class="st-red dash" fill="none"/>${arrow(X(15.6), 84, X(16.4), 97, 'st-red')}${txt(X(4.6), 56, 'Sprung bei der Umkehr: 12,8 J', 'svt red')}${txt(14, 162, 'Hinflug + Umkehr + Rückflug = 3,6 + 12,8 + 3,6 = 20 J ✓', 'svt ink')}`
          : `${txt(X(8.6), 92, '? ? ?', 'svt red')}${txt(14, 162, '3,6 + 3,6 = 7,2 J – Einstein ist aber 20 J älter!', 'svt ink')}`}
        ${txt(14, 176, 'Erdjahre', 'svt tiny')}
      `);
    },
    reunion: done => wrap(`
      <line x1="6" y1="150" x2="314" y2="150" class="st-text"/>
      ${spr('rocket', 254, 92, 4)}
      ${spr('einstein', 30, 96, 3, OLD)}
      ${spr('prof', 112, 102, 2, ZW)}
      ${spr('w4cake', 186, 112, 3)}
      <g filter="url(#wobble2)">
        <rect x="12" y="22" width="92" height="52" rx="6" class="fl-note"/>
        <rect x="114" y="22" width="104" height="52" rx="6" class="fl-note"/>
      </g>
      ${txt(20, 44, 'Einstein', 'svt')}
      ${txt(20, 66, '20 + 20 = 40', 'svm ink')}
      ${txt(122, 44, 'Zweistein', 'svt')}
      ${txt(122, 66, done ? '20 + 12 = 32' : '20 + ? = ?', 'svm ink')}
      ${txt(16, 172, done ? 'Messbares Ergebnis: Zweistein ist 8 Jahre jünger.' : 'Geburtstagskuchen – aber wie viele Kerzen für wen?', 'svt red')}
    `),
    notacc: done => wrap(`
      <circle cx="96" cy="88" r="58" class="st-ink" fill="none" stroke-width="7" opacity=".25"/>
      <circle cx="96" cy="88" r="58" class="st-ink dash" fill="none"/>
      ${spr('muon', 144, 54, 3)}
      ${arrow(150, 98, 136, 124, 'st-red')}
      ${txt(58, 92, 'Speicherring', 'svt tiny')}
      <g filter="url(#wobble2)"><rect x="170" y="20" width="140" height="120" rx="4" class="fl-note"/></g>
      ${txt(180, 42, 'a ≈ 10¹⁸ g', 'svm red')}
      ${txt(180, 66, 'γ ≈ 29,3', 'svm')}
      ${txt(180, 90, '2,2 µs · 29,3', 'svm')}
      ${txt(180, 114, '≈ 64 µs', 'svm ink')}
      ${txt(180, 132, done ? 'gemessen: 64 µs ✓' : 'gemessen: 64 µs', 'svt tiny')}
      ${txt(14, 170, done ? 'Uhren hängen nur von v ab, nicht von der Beschleunigung.' : 'Riesige Beschleunigung – und die Lebensdauer?', 'svt tiny')}
    `),
    greetings: done => {
      const env = (x, y, cls = 'fl-sheet') => `<g><rect x="${x}" y="${y}" width="22" height="15" class="${cls} st-text" stroke-width="1.6"/><polyline points="${x},${y} ${x + 11},${y + 8} ${x + 22},${y}" class="st-text" fill="none" stroke-width="1.4"/></g>`;
      return wrap(`
        ${space(18)}
        ${spr('earth', 10, 70, 3)}
        ${spr('sun', 272, 68, 3)}
        ${env(70, 40, 'fl-note')}${arrow(96, 48, 130, 48, 'st-beam')}
        ${env(210, 116, 'fl-note')}${arrow(206, 124, 172, 124, 'st-beam')}
        ${txt(14, 24, 'Jeder schickt pro eigenem Jahr einen Gruß per Licht.', 'svt light')}
        ${txt(70, 76, 'Zweistein empfängt 2 + 18 = 20', 'svt light tiny')}
        ${txt(110, 150, 'Einstein empfängt 6 + 6 = 12', 'svt light tiny')}
        ${txt(14, 172, done ? 'Einstein sieht die Umkehr erst nach 18 von 20 Jahren.' : 'Wann sieht Einstein die Umkehr?', 'svt light tiny')}
      `);
    },
    hafele: () => wrap(`
      <circle cx="92" cy="92" r="52" class="fl-water" opacity=".55"/>
      <circle cx="92" cy="92" r="52" class="st-text" fill="none"/>
      <ellipse cx="92" cy="92" rx="72" ry="24" class="st-red dash" fill="none"/>
      <path d="M160 86 l12 -4 l-4 6 l8 0 l-8 6 l4 6 l-12 -4 z" class="fl-ink"/>
      ${arrow(40, 118, 20, 104, 'st-red')}
      ${txt(54, 30, '1971 · Cäsium-Atomuhren', 'svt')}
      <g filter="url(#wobble2)"><rect x="182" y="40" width="130" height="96" rx="4" class="fl-note"/></g>
      ${txt(190, 62, 'ostwärts ≈ −59 ns', 'svt')}
      ${txt(190, 86, 'westwärts ≈ +273 ns', 'svt')}
      ${txt(190, 110, 'Bewegung + Gravitation', 'svt tiny')}
      ${txt(190, 126, '(aRT) zusammen ✓', 'svt tiny')}
      ${txt(14, 172, 'Nanosekunden – aber messbar. Die Theorie stimmt.', 'svt tiny')}
    `)
  };

  /* Situation, die eine Frage für „Frag Claude“ mitbringt (Feld task der Frage, wie bei mcq();
     m = Quellmodus: Diese Frage geht auch in die Wiederholung, Welt 10) */
  const TRIP = 'Zwillinge Einstein und Zweistein, beide 20 Jahre alt: Zweistein fliegt mit v = 0,8 c (γ = 5/3) zu einem Stern, der von der Erde 8 Lichtjahre entfernt ist (gemessen im Erdsystem, in dem Erde und Stern ruhen), kehrt dort sofort um und fliegt mit 0,8 c zurück. Einstein bleibt auf der Erde.';

  const PANELS = [
    { s: 'farewell', cap: '**Einstein** und **Zweistein** sind Zwillinge, beide 20 Jahre alt. Zweistein fliegt mit $v = 0,8\\,c$ zu einem Stern, der von der Erde **8 Lichtjahre** entfernt ist, kehrt dort sofort um und fliegt genauso schnell zurück. Einstein bleibt auf der Erde.',
      say: { who: 'Zweistein', sprite: 'prof', over: ZW, html: 'Bis bald! Bewegung ist doch relativ – wir altern sicher gleich.' },
      q: { q: 'Was sagst du voraus: Wer von beiden ist beim Wiedersehen älter?',
        task: 'Zwillinge Einstein und Zweistein, beide 20 Jahre alt: Zweistein fliegt mit v = 0,8 c zu einem Stern, der von der Erde 8 Lichtjahre entfernt ist (gemessen im Erdsystem), kehrt dort sofort um und fliegt mit 0,8 c zurück. Einstein bleibt auf der Erde. Wer von beiden ist beim Wiedersehen älter?',
        opts: [
          { t: 'Einstein, der die ganze Zeit auf der Erde bleibt.', ok: true, why: 'Genau das kommt heraus: Einstein altert 20 Jahre, Zweistein nur 12. Der Comic zeigt Schritt für Schritt, warum das kein Widerspruch ist.' },
          { t: 'Beide gleich alt, denn Bewegung ist ja immer relativ.', why: 'Klingt fair, stimmt aber nicht: Die Lage ist **nicht symmetrisch**. Zweistein kehrt um und wechselt dabei das Inertialsystem, Einstein nicht. Mehr dazu gleich.' },
          { t: 'Zweistein, denn für ihn fliegt ja Einsteins Uhr.', why: 'Das ist genau das Paradoxon, um das es hier geht. Es löst sich auf, sobald man beachtet, wer das Inertialsystem wechselt: Am Ende ist Zweistein der Jüngere.' }
        ], hint: 'Wer bleibt die ganze Zeit in **einem** Inertialsystem, wer nicht?' } },
    { s: 'systems', cap: '**Rezept, Schritt 1: Systeme festlegen.** Im **Erdsystem** ruhen Erde und Stern, das Schiff fliegt. Im **Schiffssystem** (Hinflug) ruht Zweistein, und Erde und Stern fliegen mit $0,8\\,c$ an ihm vorbei. **Schritt 2:** Eigenzeit und Eigenlänge finden.',
      q: { m: 'comic', q: 'Die Strecke Erde–Stern ist im Erdsystem 8 Lichtjahre lang. In welchem System ist das ihre **Eigenlänge**?',
        task: 'Raumschiff-Reise: Ein Stern ist von der Erde 8 Lichtjahre entfernt, gemessen im Erdsystem, in dem Erde und Stern ruhen. Zweistein fliegt mit 0,8 c von der Erde zum Stern; in seinem Schiffssystem ruht er, und Erde und Stern fliegen an ihm vorbei. Eigenlänge = Länge im Ruhesystem des Objekts. In welchem System sind die 8 Lichtjahre die Eigenlänge der Strecke Erde–Stern?',
        opts: [
          { t: 'Im Erdsystem, denn dort ruhen Erde und Stern.', ok: true, why: 'Eigenlänge = im Ruhesystem des Objekts gemessen. Die Strecke Erde–Stern ruht im Erdsystem. Im Schiffssystem bewegt sie sich und ist kontrahiert.' },
          { t: 'Im Schiffssystem, denn Zweistein misst ja selbst.', why: 'Für Zweistein bewegen sich Erde und Stern. Bewegte Strecken sind kürzer: Er misst **weniger** als 8 Lj – das ist gerade nicht die Eigenlänge.' },
          { t: 'In beiden Systemen, denn Abstände sind absolut.', why: 'Genau das hat Welt 2 widerlegt: $L = L_0/γ$. Nur im Ruhesystem der Strecke misst man die Eigenlänge.' }
        ], hint: 'Eigenlänge = Länge im Ruhesystem des Objekts. Wo ruht die Strecke Erde–Stern?' } },
    { s: 'proper', cap: '**Schritt 2, zweiter Teil: Eigenzeit finden.** Die **Eigenzeit** misst eine Uhr, die bei **beiden** Ereignissen dabei ist – hier „Abflug von der Erde“ und „Ankunft am Stern“. Einstein hat seine Uhr auf der Erde, Zweistein seine Borduhr im Schiff.',
      q: { m: 'comic', q: 'Welche Uhr misst die **Eigenzeit** für den Hinflug von der Erde zum Stern?',
        task: 'Raumschiff-Reise: Zweistein fliegt mit 0,8 c von der Erde zu einem Stern in 8 Lichtjahren Entfernung (Erdsystem). Einstein bleibt mit seiner Uhr auf der Erde, Zweistein hat eine Borduhr im Schiff. Die Eigenzeit misst eine Uhr, die bei beiden Ereignissen (Abflug von der Erde, Ankunft am Stern) dabei ist. Welche Uhr misst die Eigenzeit für den Hinflug?',
        opts: [
          { t: 'Zweisteins Borduhr, sie ist bei Abflug und Ankunft dabei.', ok: true, why: 'Genau: Abflug und Ankunft passieren beide bei der Borduhr, also am selben Ort im Schiffssystem. Im Erdsystem ist sie die bewegte Uhr und misst die **kürzere** Zeit.' },
          { t: 'Einsteins Uhr auf der Erde, denn die Erde ruht ja.', why: 'Einsteins Uhr ist bei der Ankunft am Stern nicht dabei. Im Erdsystem braucht man für diese Zeit zwei Uhren (Erde und Stern) – das ist keine Eigenzeit.' },
          { t: 'Beide gleich, denn beide Uhren gehen ja richtig.', why: 'Beide Uhren gehen richtig, aber nur eine ist bei beiden Ereignissen dabei: die Borduhr. Nur sie misst die Eigenzeit.' }
        ], hint: 'Eigenzeit: eine Uhr, beide Ereignisse am selben Ort.' } },
    { s: 'shipclock', cap: '**Schritt 3:** $γ = \\frac{1}{\\sqrt{1 − 0,8^2}} = \\frac{5}{3}$. **Schritt 4: in einem System rechnen,** hier im Erdsystem: Bis zum Stern braucht Zweistein $t = \\frac{8\\,\\text{Lj}}{0,8\\,c} = 10$ Jahre. (Mit Lichtjahren und Jahren ist $c = 1$ Lj pro Jahr.)',
      say: { who: 'Einstein', sprite: 'einstein', html: 'Merksatz aus Welt 2: Für wen sich die Uhr bewegt, der misst die längere Zeit.' },
      q: { q: 'Was zeigt Zweisteins Borduhr bei der Ankunft am Stern, wenn sie beim Abflug auf 0 stand?',
        task: 'Raumschiff-Reise: Zweistein fliegt mit v = 0,8 c (γ = 5/3) von der Erde zu einem Stern in 8 Lichtjahren Entfernung (Erdsystem). Im Erdsystem dauert der Hinflug 10 Jahre. Seine Borduhr ist bei Abflug und Ankunft dabei und misst die Eigenzeit. Was zeigt die Borduhr bei der Ankunft am Stern, wenn sie beim Abflug auf 0 stand?',
        opts: [
          { t: '6 Jahre', ok: true, why: '$τ = \\frac{t}{γ} = 10\\,\\text{J}·\\frac{3}{5} = 6$ J. Die Borduhr ist im Erdsystem die bewegte Uhr: Sie misst die kürzere Zeit, die Eigenzeit.' },
          { t: '$16,7$ Jahre', why: 'Das wäre $10·γ$, also die falsche Richtung. Die Eigenzeit ist immer die **kürzeste** gemessene Zeit.' },
          { t: '10 Jahre', why: '10 Jahre vergehen im Erdsystem. Zweisteins Uhr ist dort die bewegte Uhr und zeigt weniger.' }
        ], hint: 'Die Eigenzeit ist die kürzeste gemessene Zeit: $τ = t/γ$.' } },
    { s: 'contracted', cap: '**Schritt 5: Gegenprobe im anderen System.** Zweistein rechnet in **seinem** System. Dort ruht er, und Erde und Stern fliegen mit $0,8\\,c$ an ihm vorbei.',
      q: { q: 'Wie lang ist die Strecke Erde–Stern **in Zweisteins System**?',
        task: 'Raumschiff-Reise: Ein Stern ist von der Erde 8 Lichtjahre entfernt (Erdsystem: Erde und Stern ruhen). Zweistein fliegt mit v = 0,8 c (γ = 5/3) hin; seine Borduhr zeigt bei der Ankunft 6 Jahre. In seinem Schiffssystem ruht er, Erde und Stern fliegen mit 0,8 c an ihm vorbei. Wie lang ist die Strecke Erde–Stern in Zweisteins System?',
        opts: [
          { t: '$4,8$ Lj, denn für ihn ist die Strecke kontrahiert.', ok: true, why: 'Für Zweistein bewegt sich die Strecke Erde–Stern: $L = \\frac{L_0}{γ} = 8·\\frac{3}{5} = 4,8$ Lj. Gegenprobe: $\\frac{4,8}{0,8} = 6$ J, genau was seine Borduhr zeigt.' },
          { t: '8 Lj, denn eine Strecke ist nun einmal eine Strecke.', why: 'Der häufigste Fehler: Strecke für die Besatzung nicht kontrahiert. Dann käme $8/0,8 = 10$ J heraus, im Widerspruch zu den 6 J seiner Uhr.' },
          { t: '$13,3$ Lj, denn für ihn ist die Strecke gedehnt.', why: 'Das wäre $8·γ$. Bewegte Längen werden **kürzer**, nicht länger.' }
        ], hint: 'Im Schiffssystem bewegen sich Erde und Stern. Bewegte Längen sind kürzer.' } },
    { s: 'turn', cap: 'Am Stern bremst Zweistein, wendet und beschleunigt wieder, jetzt Richtung Erde. Einstein bleibt die ganze Zeit auf der Erde.',
      q: { q: 'Wer von beiden spürt die Umkehr, zum Beispiel an einem Beschleunigungsmesser?',
        task: 'Zwillingsparadoxon: Zweistein fliegt mit 0,8 c zu einem Stern, bremst dort, wendet und beschleunigt wieder Richtung Erde. Einstein bleibt die ganze Zeit auf der Erde (als Inertialsystem betrachtet). Wer von beiden spürt die Umkehr, zum Beispiel an einem Beschleunigungsmesser?',
        opts: [
          { t: 'Nur Zweistein, denn nur er wird beschleunigt.', ok: true, why: 'Beschleunigung kann man messen, ohne aus dem Fenster zu schauen: Der Beschleunigungsmesser schlägt aus, man wird in den Sitz gepresst. Darum ist sie absolut: Zweistein beschleunigt, Einstein nicht. Mitschrift: „Beschleunigung ist immer absolut und nicht relativ.“' },
          { t: 'Beide, denn für Zweistein kehrt ja die Erde um.', why: 'Bewegung ist relativ, Beschleunigung nicht. Einsteins Beschleunigungsmesser zeigt die ganze Zeit null.' },
          { t: 'Keiner, denn im Weltall gibt es kein Oben und Unten.', why: 'Für eine Kursumkehr braucht es eine Kraft. Die spürt Zweistein, egal wo er ist.' }
        ], hint: 'Kann man Beschleunigung messen, ohne aus dem Fenster zu schauen?' } },
    { s: 'paradox', cap: 'Jetzt das **Paradoxon:** Für Zweistein ist doch die Erde die bewegte. Dann müssten **Einsteins** Uhren langsamer gehen, und Einstein müsste jünger sein. Was stimmt hier nicht?',
      say: { who: 'Zweistein', sprite: 'prof', over: ZW, html: 'Relativ ist relativ. Warum soll ausgerechnet ich jünger sein?' },
      q: { q: 'Warum darf Zweistein die Rollen nicht einfach tauschen?',
        task: TRIP + ' Im Erdsystem ist Zweistein beim Wiedersehen jünger. Zweistein argumentiert: Für mich bewegt sich die Erde, also müsste Einstein jünger sein. Warum darf Zweistein die Rollen nicht einfach tauschen?',
        opts: [
          { t: 'Nur Zweistein wechselt bei der Umkehr das Inertialsystem.', ok: true, why: 'Genau: Die Lage ist nicht symmetrisch. Die einfache Formel $τ = t/γ$ für die ganze Reise darf nur verwenden, wer die ganze Zeit in **einem** Inertialsystem bleibt – und das ist Einstein.' },
          { t: 'Die Beschleunigung bei der Umkehr bremst Zweisteins Borduhr.', why: 'Nein: Wie schnell eine Uhr geht, hängt nur von $v$ ab. Die Beschleunigung zeigt nur an, dass Zweistein das System **wechselt**; sie bremst keine Uhr. Den Beweis gibt es gleich.' },
          { t: 'Die Erde ist viel schwerer als Zweisteins Raumschiff.', why: 'Die Masse spielt in der speziellen Relativitätstheorie hier keine Rolle. Es geht darum, wer in einem Inertialsystem bleibt.' }
        ], hint: 'Wer bleibt die ganze Zeit in einem Inertialsystem, wer nicht?' } },
    { s: 'jump', cap: '**Schritt 6: Widerspruch? ⇒ nach der Gleichzeitigkeit suchen** (Welt 3). Zweistein rechnet in seinen Systemen: Auf dem Hinflug geht für ihn die Erduhr langsam. In seinen 6 Jahren vergehen „jetzt auf der Erde“ nur $\\frac{6}{γ} = 3,6$ Jahre, auf dem Rückflug wieder $3,6$. Zusammen $7,2$ Jahre – Einstein ist aber um 20 Jahre älter geworden.',
      say: { who: 'Einstein', sprite: 'einstein', html: 'Mitschrift: „Während Zweistein beschleunigt, altert für ihn Einstein schneller. Fliegt er mit konstanter Geschwindigkeit, vergeht die Zeit auf der Erde langsamer.“' }, sayAfter: true,
      q: { q: 'Wo stecken die fehlenden $12,8$ Jahre in Zweisteins Rechnung?',
        task: TRIP + ' Zweisteins Borduhr zählt 6 Jahre pro Strecke, im Erdsystem vergehen insgesamt 20 Jahre. Zweistein rechnet in seinem jeweiligen Inertialsystem: Auf Hin- und Rückflug geht für ihn die Erduhr langsam, in seinen 6 Jahren vergehen auf der Erde jeweils nur 6/γ = 3,6 Jahre, zusammen 7,2 Jahre. Wo stecken die fehlenden 12,8 Jahre?',
        opts: [
          { t: 'In der Umkehr: Sein „jetzt auf der Erde“ springt nach vorn.', ok: true, why: 'Bei der Umkehr wechselt Zweistein vom Hinflug- ins Rückflug-System, und damit kippt, was für ihn „gleichzeitig auf der Erde“ ist: vorher 3,6 J, danach 16,4 J. Bilanz: $3,6 + 12,8 + 3,6 = 20$ ✓. **Bonus-Formel:** Sprung $= \\frac{2·v·L}{c^2} = 2·0,8·8 = 12,8$ J (mit Lj und Jahren ist $c = 1$).' },
          { t: 'Nirgends: Zweistein hat sich verrechnet, es sind nur 7,2 J.', why: 'Das Wiedersehen ist ein messbares Ereignis: Einstein ist dann 40. Darin müssen alle Systeme übereinstimmen. Zweisteins Rechnung stimmt auf den Flügen, ihr fehlt nur die Umkehr.' },
          { t: 'In seiner Borduhr: Sie steht bei der Umkehr 12,8 J still.', why: 'Uhren bleiben nicht stehen, und Zweisteins Uhr zählt die ganze Zeit richtig 12 Jahre. Was sich bei der Umkehr ändert, ist seine **Gleichzeitigkeit**, nicht der Gang seiner Uhr.' }
        ], hint: 'Was passiert bei der Umkehr mit Zweisteins Inertialsystem – und damit mit „gleichzeitig“?' } },
    { s: 'reunion', cap: '**Wiedersehen** auf der Erde. Für Einstein sind 20 Jahre vergangen, er ist jetzt 40. Zweisteins Borduhr hat auf Hin- und Rückflug je 6 Jahre gezählt.',
      say: { who: 'Einstein', sprite: 'einstein', over: OLD, html: 'Du siehst jung aus, Bruderherz.' },
      q: { q: 'Wie alt ist Zweistein beim Wiedersehen?',
        task: TRIP + ' Zweisteins Borduhr zählt auf Hin- und Rückflug je 6 Jahre. Für Einstein auf der Erde vergehen 20 Jahre. Wie alt ist Zweistein beim Wiedersehen?',
        opts: [
          { t: '32 Jahre', ok: true, why: '$20 + 2·6 = 32$. Altersunterschied: $t_{Erde}·(1 − \\frac{1}{γ}) = 20·\\frac{2}{5} = 8$ Jahre. Das ist ein **messbares** Ergebnis, darin stimmen alle Systeme überein.' },
          { t: '40 Jahre', why: '40 ist Einstein. Zweisteins Uhr zählt nur 12 Jahre.' },
          { t: '26 Jahre', why: '$20 + 6$ ist nur der Hinflug. Zurück kommen noch einmal 6 Jahre dazu.' }
        ], hint: 'Startalter plus Bordzeit (Eigenzeit) der ganzen Reise.' } },
    { s: 'notacc', cap: '**Bremst die Beschleunigung die Uhr?** Ein Experiment am CERN (1977): Myonen kreisen in einem Speicherring mit $v ≈ 0,9994\\,c$ ($γ ≈ 29,3$). Auf der Kreisbahn spüren sie eine Beschleunigung von rund $10^{18}\\,g$. Gemessen wird eine mittlere Lebensdauer von etwa $64\\,\\text{µs}$ statt $2,2\\,\\text{µs}$ in Ruhe.',
      q: { q: 'Was folgt daraus für Zweisteins Uhr bei der Umkehr?', label: 'Frage',
        task: 'Myonen-Speicherring am CERN (1977): Myonen (mittlere Lebensdauer in Ruhe 2,2 µs) kreisen mit v ≈ 0,9994 c (γ ≈ 29,3) und spüren auf der Kreisbahn eine Beschleunigung von rund 10^18 g. Gemessen wird eine mittlere Lebensdauer von etwa 64 µs, also 2,2 µs·γ. Was folgt daraus für eine Uhr, die wie Zweistein beim Zwillingsparadoxon bei der Umkehr stark beschleunigt wird?',
        opts: [
          { t: 'Ihr Gang hängt nur von $v$ ab, nicht von der Beschleunigung.', ok: true, why: 'Richtig: $2,2\\,\\text{µs}·29,3 ≈ 64\\,\\text{µs}$, also genau um den Faktor $γ$ länger – trotz der riesigen Beschleunigung. Die kurze Umkehr trägt darum praktisch nichts bei: Die 8 Jahre Unterschied sammeln sich in den langen Flugphasen mit konstantem $v$.' },
          { t: 'Die Beschleunigung bei der Umkehr bremst sie stark ab.', why: 'Dann müssten die Myonen bei $10^{18}\\,g$ noch viel länger leben als $γ·2,2\\,\\text{µs}$. Gemessen wurde genau der $γ$-Wert.' },
          { t: 'Uhren auf Kreisbahnen gehen anders als auf geraden.', why: 'Gemessen wurde genau das, was $γ$ aus der Geschwindigkeit vorhersagt. Die Kreisbahn ändert daran nichts.' }
        ], hint: 'Vergleiche $2,2\\,\\text{µs}·γ$ mit den gemessenen 64 µs.' } },
    { s: 'greetings', bonus: 'Bonus · Teaser Welt 5', cap: 'Beide schicken einmal pro **eigenem** Jahr einen Geburtstagsgruß per Licht. Zweistein bekommt auf dem Hinflug nur alle 3 Jahre einen Gruß (2 Stück), auf dem Rückflug 3 pro Jahr (18 Stück): 20 – so viele Geburtstage hatte Einstein. Einstein bekommt lange nur alle 3 Jahre einen, ganz am Schluss 3 pro Jahr: 12 – so viele hatte Zweistein. Warum, klärt Welt 5 (Dopplereffekt).',
      q: { q: 'Wann **sieht** Einstein, dass Zweistein umgekehrt ist?', label: 'Bonus-Frage',
        task: 'Zwillingsparadoxon: Zweistein fliegt mit 0,8 c zu einem Stern in 8 Lichtjahren Entfernung (Erdsystem), kehrt dort nach 10 Jahren Erdzeit um und ist nach 20 Jahren zurück. Einstein auf der Erde erfährt von der Umkehr nur durch Licht, das vom Umkehrpunkt zur Erde läuft (8 Lichtjahre). Nach wie vielen Jahren Erdzeit sieht Einstein die Umkehr?',
        opts: [
          { t: 'Nach 18 Jahren: Das Licht vom Stern braucht noch 8 Jahre.', ok: true, why: 'Umkehr bei $t = 10$ J, dazu 8 J Lichtlaufzeit: 18 J. Zweistein bemerkt seine Umkehr nach der Hälfte seiner Reise, Einstein erst nach 18 von 20 Jahren. Hier ist die Asymmetrie direkt sichtbar.' },
          { t: 'Nach 10 Jahren, genau im Moment der Umkehr.', why: 'Bei 10 J kehrt Zweistein um – aber das Licht davon ist noch 8 Jahre zur Erde unterwegs.' },
          { t: 'Erst nach 20 Jahren, beim Wiedersehen.', why: 'Das Licht vom Umkehrpunkt kommt schon nach $10 + 8 = 18$ Jahren an. Ab da kommen die Grüße dichter.' }
        ], hint: 'Umkehrzeitpunkt plus Lichtlaufzeit vom Stern zur Erde.' } },
    { s: 'hafele', bonus: 'Bonus', cap: '**Hafele-Keating 1971:** Cäsium-Atomuhren flogen in Linienflugzeugen einmal ostwärts und einmal westwärts um die Erde. Gemessen gegenüber der Uhr am Boden: ostwärts etwa $−59$ ns, westwärts etwa $+273$ ns. Vorhergesagt war das aus Bewegung (spezielle Relativitätstheorie) **und** Gravitation (allgemeine Relativitätstheorie) zusammen.',
      q: { q: 'Was zeigt das Experiment von Hafele und Keating?', label: 'Bonus-Frage',
        task: 'Hafele-Keating-Experiment 1971: Cäsium-Atomuhren flogen in Linienflugzeugen einmal ostwärts und einmal westwärts um die Erde und wurden danach mit einer Uhr am Boden verglichen. Gemessen: ostwärts etwa −59 ns, westwärts etwa +273 ns. Vorhergesagt war das aus Bewegung (spezielle Relativitätstheorie) und Gravitation (allgemeine Relativitätstheorie) zusammen. Was zeigt das Experiment?',
        opts: [
          { t: 'Bewegte Uhren gehen messbar anders, wie vorhergesagt.', ok: true, why: 'Richtig. Der Effekt ist winzig (Nanosekunden), aber mit Atomuhren eindeutig messbar und passt zur Vorhersage. Der Gravitationsanteil (allgemeine Relativitätstheorie) gehört mit hinein.' },
          { t: 'Atomuhren gehen im Flugzeug falsch, weil es so stark wackelt.', why: 'Atomuhren reagieren nicht auf Wackeln. Und der Unterschied hängt davon ab, ob man ost- oder westwärts fliegt – genau wie die Theorie sagt.' },
          { t: 'Die Uhren lagen danach Sekunden auseinander.', why: 'Nein, nur Nanosekunden. Flugzeuge sind viel langsamer als $c$.' }
        ], hint: 'Größenordnung: Nanosekunden.' } }
  ];

  (W4.data = W4.data || {}).comic = PANELS; // für die Tests (Antwortqualität)

  registerMode('w4', 'comic', (root, ctx) => {
    let idx = 0, mistakes = 0, ended = false;
    const solved = new Set();
    const saved = Store.data.parts['w4/comic'] || {};
    // Zwischenstand (auch bei einer Wiederholung): Nach dem Abschluss ist er leer, dann geht es vorne los.
    if (Number.isInteger(saved.page) && saved.page > 0 && saved.page < PANELS.length) idx = saved.page;
    if (Number.isFinite(saved.mistakes)) mistakes = saved.mistakes;
    if (Array.isArray(saved.solved)) saved.solved.forEach(i => { if (Number.isInteger(i) && i >= 0 && i < PANELS.length) solved.add(i); });

    const stage = h('div', { class: 'comic' });
    const nav = h('div', { class: 'comic-nav' });
    const prev = h('button', { class: 'btn', type: 'button', 'aria-label': 'Vorheriges Bild' }, '←');
    const next = h('button', { class: 'btn primary', type: 'button', 'aria-label': 'Nächstes Bild' }, 'Weiter →');
    const count = h('div', { class: 'comic-count pixel' });
    nav.append(prev, count, next);
    root.append(stage, nav, h('p', { class: 'kbd-hint center' }, 'Tippen oder Pfeiltasten.'));

    function persist() {
      if (ended) return; // nach dem Abschluss nichts mehr speichern: beim nächsten Mal geht es vorne los
      Store.data.parts['w4/comic'] = { page: idx, solved: [...solved], mistakes };
      Store.save();
    }
    // Für Claude ohne die Spiel-Etiketten „Rezept, Schritt n“ (Claude kennt die sechs Schritte nicht); im Comic bleiben sie sichtbar
    const askCap = cap => plain(cap).replace(/(?:Rezept, )?Schritte? \d+(?: und \d+)?(?:, \S+ Teil)?(?:: |, )(\S)/g, (m, c) => (/[a-zäöü]/.test(c) ? c.toUpperCase() : c));
    const sayEl = say => {
      if (!say) return null;
      const box = profSays(say.html, { scale: 2, who: say.who, sprite: say.sprite, over: say.over });
      const b = box.querySelector('.bubble');
      if (b) { b.classList.add('kk-pop'); b.style.setProperty('--d', '420ms'); }   // Blase poppt nach dem gezeichneten Bild
      return box;
    };

    function show(dir = 0) {
      const P = PANELS[idx];
      if (dir) Sound.play('rustleOpen');   // Umblättern: Papierrascheln
      // Ohne Frage-Karte bekommt Claude nur den Bildtext (keine Bildnummer: Claude kennt das Spiel nicht)
      ctx.setHelp({ task: askCap(P.cap), answer: '', feedback: '', values: {} });
      stage.innerHTML = '';
      const sceneEl = h('div', { class: 'scene', html: SCENES[P.s](solved.has(idx)) });
      drawScene(sceneEl);
      // sayAfter: Die Sprechblase verrät die Antwort der Vorhersage – sie erscheint erst, wenn die Frage gelöst ist
      let sayLater = !!P.sayAfter && !!P.q && !solved.has(idx);
      const panel = h('article', { class: 'panel' + (dir ? (dir > 0 ? ' in-r' : ' in-l') : '') },
        h('div', { class: 'w4-doodle', 'aria-hidden': 'true' }),
        P.bonus ? W4.bonus(P.bonus) : null,
        h('div', { class: 'cap', html: rich(P.cap) }),
        sceneEl,
        sayLater ? null : sayEl(P.say));
      if (P.q) {
        // Gelöste Fragen bleiben als gelöste Karte stehen (auch nach dem Neuladen), mit eigenem Kontext
        const card = mcq({
          q: P.q.q, label: P.q.label || 'Vorhersage', opts: P.q.opts, hint: P.q.hint, compact: true,
          task: askCap(P.q.task || P.q.q), done: solved.has(idx),
          onDone: () => {
            solved.add(idx);
            sceneEl.innerHTML = SCENES[P.s](true);
            if (sayLater) { sayLater = false; const b = sayEl(P.say); if (b) sceneEl.after(b); }
            persist(); updateNav();
          }
        });
        askCtx(card, { lab: false });
        // Fehlversuche sofort zählen und speichern (Bonus zählt nicht für die Sterne): Neuladen vor dem Lösen löscht sie nicht
        if (!solved.has(idx) && !P.bonus) liveMiss(card, d => { mistakes += d; persist(); });
        panel.append(h('div', { class: 'cq' }, P.bonus ? h('p', { class: 'muted' }, 'Freiwillig: Diese Frage blockiert nichts und zählt nicht für die Sterne.') : null, card));
      }
      stage.append(panel);
      updateNav();
      persist();
    }
    function updateNav() {
      const P = PANELS[idx];
      count.textContent = `${idx + 1} / ${PANELS.length}`;
      prev.disabled = idx === 0;
      const blocked = !!P.q && !P.bonus && !solved.has(idx);
      next.disabled = blocked;
      next.textContent = idx === PANELS.length - 1 ? 'Comic abschließen' : (blocked ? 'Erst Frage lösen' : 'Weiter →');
    }
    function go(d) {
      if (d > 0) {
        if (next.disabled) return;
        if (idx === PANELS.length - 1) {
          ended = true;
          ctx.finish(starsFrom(mistakes, 1, 3), `Comic geschafft! ${mistakes === 0 ? 'Alle Vorhersagen auf Anhieb richtig.' : `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'} bei den Vorhersagen.`} Zweistein ist 8 Jahre jünger – und niemand hat sich verrechnet.`);
          Progress.clearPart('w4', 'comic');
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

  /* Wiederholung (Welt 10): Fragen mit m sind ohne Bild verständlich (Rezept-Schritte 1 und 2).
     Dazu der Merksatz zur Umkehr als Aussage; why = erster Satz der Begründung bei „turn“ (origin 'abgeleitet'). */
  if (typeof registerReview === 'function') registerReview('w4', {
    mcq: PANELS.map(P => P.q).filter(q => q && q.m),
    statements: [
      { m: 'comic', t: 'Beschleunigung ist immer absolut und nicht relativ.', ok: true, origin: 'abgeleitet',
        why: 'Beschleunigung kann man messen, ohne aus dem Fenster zu schauen: Der Beschleunigungsmesser schlägt aus, man wird in den Sitz gepresst.' }
    ]
  });
})();
