'use strict';
/* =====================================================================
   Welt 4 · Modus 1: Comic „Zweistein reist, Einstein wartet“
   Abschied, Reise, Umkehr, Wiedersehen – mit Vorhersage-Fragen.
   Zahlen: 8 Lj, 0,8 c, γ = 5/3 ⇒ Erde 20 J, Zweistein 12 J.
   ===================================================================== */
(() => {
  const ZW = { h: '#ffd43b', H: '#dfa000' };   // Zweistein: gelbe Haare
  const OLD = { q: '#c3c8d3' };                // Einstein mit 40: grau
  const spr = (name, x, y, s = 3, over = null) => {
    const i = Sprites.info(name, over);
    return `<image href="${i.url}" x="${x}" y="${y}" width="${i.w * s}" height="${i.h * s}" class="pxi"/>`;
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
    return `<g transform="rotate(${dir > 0 ? 90 : -90} ${x + c} ${y + c})">${spr('rocket', x, y, s)}</g>`;
  };
  const clockFace = (cx, cy, r, ang = -60, cls = 'st-ink') => {
    const a = ang * Math.PI / 180;
    return `<circle cx="${cx}" cy="${cy}" r="${r}" class="fl-sheet ${cls}" stroke-width="2.4"/>
      <line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy - r * .62}" class="${cls}"/>
      <line x1="${cx}" y1="${cy}" x2="${cx + r * .7 * Math.cos(a)}" y2="${cy + r * .7 * Math.sin(a)}" class="${cls}"/>`;
  };

  const SCENES = {
    farewell: () => wrap(`
      <line x1="6" y1="150" x2="314" y2="150" class="st-text"/>
      <g filter="url(#wobble2)"><path d="M196 150 l14 -18 h40 l14 18" class="st-ink" fill="none"/></g>
      ${spr('rocket', 206, 64, 4)}
      ${spr('einstein', 22, 98, 3)}
      ${spr('prof', 86, 102, 2, ZW)}
      ${txt(10, 92, 'Einstein, 20', 'svt ink')}
      ${txt(84, 74, 'Zweistein, 20', 'svt ink')}
      ${arrow(140, 96, 196, 76, 'st-red')}
      ${txt(150, 34, 'Stern: 8 Lj', 'svt red')}
      ${txt(150, 54, 'v = 0,8 c', 'svm red')}
      ${txt(16, 172, 'Einer bleibt, einer reist. Wer ist beim Wiedersehen älter?', 'svt tiny')}
    `),
    systems: () => wrap(`
      <rect x="6" y="6" width="308" height="78" rx="4" class="fl-paper-veil"/>
      <rect x="6" y="96" width="308" height="78" rx="4" class="fl-paper-veil"/>
      ${txt(14, 22, 'Erdsystem: Erde und Stern ruhen', 'svt ink')}
      ${spr('earth', 18, 34, 3)}
      ${spr('sun', 266, 32, 3)}
      <line x1="58" y1="76" x2="266" y2="76" class="st-ink dash"/>
      ${txt(122, 72, 'L₀ = 8 Lj (Eigenlänge)', 'svt tiny ink')}
      ${rocket(130, 34, 2, 1)}
      ${arrow(158, 46, 196, 46, 'st-red')}
      ${txt(14, 112, 'Schiffssystem (Hinflug): Zweistein ruht', 'svt red')}
      ${rocket(124, 122, 2, 1)}
      ${spr('earth', 70, 120, 3)}
      ${spr('sun', 196, 118, 3)}
      ${arrow(66, 138, 40, 138, 'st-red')}
      ${arrow(192, 138, 166, 138, 'st-red')}
      <line x1="88" y1="166" x2="217" y2="166" class="st-red dash"/>
      ${txt(226, 170, '4,8 Lj', 'svt tiny red')}
    `),
    earthclock: () => wrap(`
      ${spr('einstein', 18, 76, 4)}
      ${clockFace(112, 58, 30, -30)}
      <g filter="url(#wobble2)"><rect x="150" y="22" width="156" height="118" rx="4" class="fl-note"/></g>
      ${txt(160, 46, 't = L₀ / v', 'svm big')}
      ${txt(160, 72, '= 8 Lj / 0,8 c = 10 J', 'svm')}
      ${txt(160, 100, 'hin + zurück:', 'svt')}
      ${txt(160, 126, 't<tspan baseline-shift="sub" font-size="13">Erde</tspan> = 20 J', 'svm big ink')}
      ${txt(16, 170, 'Einsteins Uhr bleibt in einem Inertialsystem.', 'svt tiny')}
    `),
    shipclock: () => wrap(`
      ${space(22)}
      ${spr('earth', 14, 70, 3)}
      ${spr('sun', 264, 68, 3)}
      <line x1="54" y1="88" x2="262" y2="88" class="st-light dash"/>
      ${rocket(126, 54, 3, 1)}
      <g transform="translate(0 0)">${clockFace(144, 128, 18, 30, 'st-red')}</g>
      ${txt(20, 30, 'Zweisteins Uhr ist bei Start UND Umkehr dabei', 'svt light')}
      ${txt(20, 48, '⇒ Eigenzeit τ', 'svt light')}
      ${txt(178, 134, 'τ = 10 J / γ', 'svm light')}
      ${txt(178, 156, '= 10 J · 3/5 = 6 J', 'svm light')}
    `),
    contracted: () => wrap(`
      ${space(24)}
      ${txt(14, 24, 'Zweisteins Sicht: Erde und Stern fliegen vorbei', 'svt light')}
      ${rocket(130, 64, 3, 1)}
      ${spr('earth', 46, 70, 3)}
      ${spr('sun', 228, 68, 3)}
      ${arrow(40, 120, 14, 120, 'st-red')}
      ${arrow(270, 120, 244, 120, 'st-red')}
      <line x1="82" y1="136" x2="232" y2="136" class="st-beam"/>
      ${txt(108, 152, 's<tspan baseline-shift="sub" font-size="11">Schiff</tspan>&#160; = 8 Lj / γ = 4,8 Lj', 'svm light')}
      ${txt(108, 172, '4,8 Lj / 0,8 c = 6 J  ✓', 'svm light')}
    `),
    turn: () => wrap(`
      ${space(26)}
      ${spr('sun', 262, 30, 3)}
      <path d="M40 60 H236 C280 60 280 120 236 120 H40" class="st-beam dash" fill="none"/>
      ${rocket(214, 34, 2, 1)}
      ${rocket(196, 102, 2, -1)}
      ${spr('prof', 248, 112, 2, ZW)}
      ${txt(238, 106, 'uff!', 'svt light')}
      ${spr('earth', 8, 74, 3)}
      ${txt(14, 174, 'Einstein: merkt nichts', 'svt light tiny')}
      ${txt(130, 174, 'Zweistein: spürt die Umkehr', 'svt light tiny')}
      ${txt(40, 26, 'Beschleunigung ist absolut, nicht relativ.', 'svt light')}
    `),
    paradox: () => wrap(`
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
      ${txt(174, 52, 'Einstein: 1 IS', 'svt')}
      ${txt(174, 72, 'Zweistein: wechselt', 'svt')}
      ${txt(174, 90, 'bei der Umkehr das IS', 'svt')}
      ${txt(174, 112, '⇒ nicht symmetrisch', 'svt red')}
      ${txt(16, 150, 'Wer bremst und umdreht, spürt es.', 'svt ink')}
      ${txt(16, 170, 'Die Rollen lassen sich nicht einfach tauschen.', 'svt tiny')}
    `),
    jump: () => {
      const X = y => 26 + y * 13.4;
      return wrap(`
        ${txt(14, 22, 'Zweisteins Bilanz: „Wie spät ist es jetzt auf der Erde?“', 'svt ink')}
        <line x1="${X(0)}" y1="120" x2="${X(20)}" y2="120" class="st-text"/>
        ${[0, 5, 10, 15, 20].map(y => `<line x1="${X(y)}" y1="114" x2="${X(y)}" y2="126" class="st-text"/>${txt(X(y) - 6, 142, y, 'svt tiny')}`).join('')}
        <rect x="${X(0)}" y="100" width="${X(3.6) - X(0)}" height="14" class="fl-water"/>
        <rect x="${X(16.4)}" y="100" width="${X(20) - X(16.4)}" height="14" class="fl-water"/>
        <path d="M${X(3.6)} 96 C ${X(7)} 52, ${X(13)} 52, ${X(16.4)} 96" class="st-red dash" fill="none"/>
        ${arrow(X(15.6), 84, X(16.4), 97, 'st-red')}
        ${txt(X(6.2), 58, 'Sprung 12,8 J', 'svt red')}
        ${txt(X(0), 92, '+3,6', 'svm')}
        ${txt(X(16.6), 92, '+3,6', 'svm')}
        ${txt(14, 162, 'Hinflug + Umkehr + Rückflug = 3,6 + 12,8 + 3,6 = 20 J ✓', 'svt ink')}
        ${txt(14, 176, 'Erdjahre', 'svt tiny')}
      `);
    },
    reunion: () => wrap(`
      <line x1="6" y1="150" x2="314" y2="150" class="st-text"/>
      ${spr('rocket', 250, 92, 4)}
      ${spr('einstein', 36, 96, 3, OLD)}
      ${spr('prof', 132, 102, 2, ZW)}
      <g filter="url(#wobble2)">
        <rect x="16" y="22" width="92" height="52" rx="6" class="fl-note"/>
        <rect x="118" y="22" width="104" height="52" rx="6" class="fl-note"/>
      </g>
      ${txt(24, 44, 'Einstein', 'svt')}
      ${txt(24, 66, '20 + 20 = 40', 'svm ink')}
      ${txt(126, 44, 'Zweistein', 'svt')}
      ${txt(126, 66, '20 + 12 = 32', 'svm ink')}
      ${txt(16, 172, 'Messbares Ergebnis: Zweistein ist 8 Jahre jünger.', 'svt red')}
    `),
    notacc: () => wrap(`
      <circle cx="96" cy="88" r="58" class="st-ink" fill="none" stroke-width="7" opacity=".25"/>
      <circle cx="96" cy="88" r="58" class="st-ink dash" fill="none"/>
      ${spr('muon', 144, 54, 3)}
      ${arrow(150, 98, 136, 124, 'st-red')}
      ${txt(58, 92, 'Speicherring', 'svt tiny')}
      <g filter="url(#wobble2)"><rect x="170" y="20" width="140" height="120" rx="4" class="fl-note"/></g>
      ${txt(180, 42, 'a ≈ 10¹⁸ g', 'svm red')}
      ${txt(180, 66, 'γ ≈ 29', 'svm')}
      ${txt(180, 90, 'lebt γ-mal länger,', 'svt')}
      ${txt(180, 110, 'nicht mehr:', 'svt')}
      ${txt(180, 132, '≈ 64 µs statt 2,2 µs', 'svm ink')}
      ${txt(14, 170, 'Uhren hängen nur von v ab, nicht von der Beschleunigung.', 'svt tiny')}
    `),
    greetings: () => {
      const env = (x, y, cls = 'fl-sheet') => `<g><rect x="${x}" y="${y}" width="22" height="15" class="${cls} st-text" stroke-width="1.6"/><polyline points="${x},${y} ${x + 11},${y + 8} ${x + 22},${y}" class="st-text" fill="none" stroke-width="1.4"/></g>`;
      return wrap(`
        ${space(18)}
        ${spr('earth', 10, 70, 3)}
        ${spr('sun', 272, 68, 3)}
        ${env(70, 40, 'fl-note')}${arrow(96, 48, 130, 48, 'st-beam')}
        ${env(210, 116, 'fl-note')}${arrow(206, 124, 172, 124, 'st-beam')}
        ${txt(14, 24, 'Jeder schickt pro eigenem Jahr einen Gruß – per Licht.', 'svt light')}
        ${txt(70, 76, 'Zweistein empfängt 2 + 18 = 20', 'svt light tiny')}
        ${txt(110, 150, 'Einstein empfängt 6 + 6 = 12', 'svt light tiny')}
        ${txt(14, 172, 'Einstein sieht die Umkehr erst nach 18 von 20 Jahren.', 'svt light tiny')}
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

  const PANELS = [
    { s: 'farewell', cap: '**Einstein** und **Zweistein** sind Zwillinge, beide 20. Zweistein fliegt mit $v = 0{,}8\\,c$ zu einem Stern in **8 Lichtjahren** Entfernung und kehrt sofort um. Einstein bleibt auf der Erde.',
      say: { who: 'Zweistein', sprite: 'prof', over: ZW, html: 'Bis bald! Bewegung ist doch relativ – wir altern sicher gleich.' },
      q: { q: 'Was sagst du voraus: Wer ist beim Wiedersehen älter?',
        opts: [
          { t: 'Einstein, der auf der Erde bleibt.', ok: true, why: 'Genau das kommt heraus: Einstein altert 20 Jahre, Zweistein nur 12. Der Comic zeigt, warum das kein Widerspruch ist.' },
          { t: 'Beide gleich alt – Bewegung ist ja relativ.', why: 'Klingt fair, stimmt aber nicht: Die Lage ist **nicht symmetrisch**. Zweistein kehrt um und wechselt dabei das Inertialsystem. Mehr dazu gleich.' },
          { t: 'Zweistein, weil er so viel erlebt.', why: 'Für die Uhren zählt nicht, was man erlebt, sondern der Weg durch die Raumzeit. Der Reisende altert weniger.' }
        ], hint: 'Denk an Welt 2: Wer sieht die Uhr fliegen? Und wer bleibt die ganze Zeit in einem Inertialsystem?' } },
    { s: 'systems', cap: '**Rezept, Schritt 1: Systeme benennen.** Im **Erdsystem** ruhen Erde und Stern, ihr Abstand ist $L_0 = 8$ Lj. Im **Schiffssystem** (Hinflug) ruht Zweistein, Erde und Stern fliegen mit $0{,}8\\,c$ an ihm vorbei.',
      q: { q: 'In welchem System sind die 8 Lichtjahre die **Eigenlänge**?',
        opts: [
          { t: 'Im Erdsystem – dort ruhen Erde und Stern.', ok: true, why: 'Eigenlänge = im Ruhesystem des Objekts gemessen. Die „Strecke Erde–Stern“ ruht im Erdsystem. Im Schiffssystem ist sie kontrahiert.' },
          { t: 'Im Schiffssystem – Zweistein misst ja selbst.', why: 'Für Zweistein bewegen sich Erde und Stern. Bewegte Strecken sind kürzer: Er misst $8/γ = 4{,}8$ Lj.' },
          { t: 'In beiden – Abstände sind absolut.', why: 'Genau das hat Welt 2 widerlegt: $L = L_0/γ$. Nur ein System misst die Eigenlänge.' }
        ], hint: 'Eigenlänge = im Ruhesystem des Objekts gemessen. Welches „Objekt“ ist die Strecke Erde–Stern?' } },
    { s: 'earthclock', cap: 'Einstein rechnet **in einem System** – seinem: $t = \\frac{L_0}{v} = \\frac{8\\,\\text{Lj}}{0{,}8\\,c} = 10$ Jahre bis zum Stern. Mit Lichtjahren und Jahren ist $c = 1$ Lj pro Jahr, das macht das Rechnen leicht.',
      q: { q: 'Wie lange dauert die **ganze** Reise im Erdsystem?',
        opts: [
          { t: '20 Jahre', ok: true, why: '10 Jahre hin, 10 Jahre zurück. Einstein altert 20 Jahre.' },
          { t: '10 Jahre', why: 'Das ist nur der Hinflug. Zweistein muss ja auch zurück.' },
          { t: '12 Jahre', why: '12 Jahre zeigt Zweisteins Uhr – das ist seine Eigenzeit, nicht die Erdzeit.' }
        ], hint: '$t = \\frac{s}{v}$, und die Strecke wird zweimal geflogen.' } },
    { s: 'shipclock', cap: '**Schritt 2: Eigenzeit finden.** Eigenzeit misst die Uhr, die bei **beiden** Ereignissen am selben Ort ist. Start und Ankunft am Stern passieren beide bei Zweisteins Borduhr – also misst sie die Eigenzeit $τ$. **Schritt 3:** $γ = \\frac{1}{\\sqrt{1 − 0{,}64}} = \\frac{5}{3}$.',
      say: { who: 'Einstein', sprite: 'einstein', html: 'Ich sehe deine Uhr fliegen – also misst du die kürzere Zeit.' },
      q: { q: 'Was zeigt Zweisteins Uhr bei der Ankunft am Stern?',
        opts: [
          { t: '6 Jahre', ok: true, why: '$τ = \\frac{t_{Erde}}{γ} = 10\\,\\text{J}·\\frac{3}{5} = 6$ J. Die Bordzeit ist die Eigenzeit und damit die kürzere Zeit.' },
          { t: '$16{,}7$ Jahre', why: 'Das wäre $10·γ$ – falsche Richtung. Die Eigenzeit ist immer die **kleinste** Zeit.' },
          { t: '10 Jahre', why: '10 Jahre vergehen im Erdsystem. Zweisteins Uhr ist die bewegte Uhr und zeigt weniger.' }
        ], hint: 'Die Eigenzeit ist die kleinste gemessene Zeit: $τ = t/γ$.' } },
    { s: 'contracted', cap: '**Schritt 5: Gegenprobe im anderen System.** Zweistein rechnet in **seinem** System. Für ihn ist die Strecke kontrahiert: $s_{Schiff} = \\frac{8\\,\\text{Lj}}{γ} = 4{,}8$ Lj. Bei $0{,}8\\,c$ dauert das $\\frac{4{,}8}{0{,}8} = 6$ Jahre. Zeitdilatation (Erdsicht) und Längenkontraktion (Schiffssicht) liefern **dasselbe**.',
      q: { q: 'Welche Strecke muss Zweistein in seinem System für den Hinflug ansetzen?',
        opts: [
          { t: '$4{,}8$ Lj – die Strecke ist für ihn kontrahiert.', ok: true, why: 'Für Zweistein bewegt sich die Strecke Erde–Stern. $L = L_0/γ = 8·\\frac{3}{5} = 4{,}8$ Lj. Gegenprobe: $4{,}8/0{,}8 = 6$ J ✓.' },
          { t: '8 Lj – Strecke ist Strecke.', why: 'Das ist der häufigste Fehler: Strecke für die Besatzung nicht kontrahiert. Dann käme $8/0{,}8 = 10$ J heraus – im Widerspruch zu den 6 J seiner Uhr.' },
          { t: '$13{,}3$ Lj', why: 'Das wäre $8·γ$. Bewegte Längen werden **kürzer**, nicht länger.' }
        ], hint: 'Im Schiffssystem fliegen Erde und Stern. Bewegte Längen schrumpfen.' } },
    { s: 'turn', cap: 'Am Stern bremst Zweistein, wendet und beschleunigt Richtung Erde. Er wird in den Sitz gepresst. Einstein auf der Erde spürt **nichts**. Mitschrift: „**Beschleunigung ist immer absolut und nicht relativ.**“',
      q: { q: 'Wer spürt die Umkehr?',
        opts: [
          { t: 'Nur Zweistein.', ok: true, why: 'Beschleunigung kann man messen (Beschleunigungsmesser, Sitz drückt). Darum ist sie absolut: Zweistein beschleunigt, Einstein nicht.' },
          { t: 'Beide – für Zweistein kehrt ja die Erde um.', why: 'Bewegung ist relativ, Beschleunigung nicht. Einsteins Beschleunigungsmesser zeigt null. Die Erde „kehrt“ nur in Zweisteins wechselnden Systemen um.' },
          { t: 'Keiner – im Weltall gibt es kein oben und unten.', why: 'Eine Kursumkehr braucht eine Kraft. Die spürt Zweistein, egal wo er ist.' }
        ], hint: 'Kann man Beschleunigung messen, ohne aus dem Fenster zu schauen?' } },
    { s: 'paradox', cap: 'Jetzt das **Paradoxon**: Für Zweistein ist doch die Erde die bewegte. Dann müssten **Einsteins** Uhren langsamer gehen – und Einstein müsste jünger sein. Was stimmt hier nicht?',
      say: { who: 'Zweistein', sprite: 'prof', over: ZW, html: 'Relativ ist relativ. Warum soll ausgerechnet ich jünger sein?' },
      q: { q: 'Warum darf Zweistein die Rollen nicht einfach tauschen?',
        opts: [
          { t: 'Weil Einstein die ganze Zeit in **einem** Inertialsystem bleibt, Zweistein bei der Umkehr aber das Inertialsystem wechselt.', ok: true, why: 'Genau: Die Lage ist nicht symmetrisch. Die einfache Formel $τ = t/γ$ darf nur benutzen, wer die ganze Zeit in einem Inertialsystem bleibt – das ist Einstein.' },
          { t: 'Weil die Beschleunigung Zweisteins Uhr langsamer macht.', why: 'Nein: Uhren hängen nur von $v$ ab. Die Beschleunigung **wechselt** das System, sie bremst keine Uhr. Das zeigen Myonen im Speicherring.' },
          { t: 'Weil die Erde viel schwerer ist als das Raumschiff.', why: 'Masse spielt in der speziellen Relativitätstheorie hier keine Rolle. Es geht um Inertialsysteme.' }
        ], hint: 'Wer bleibt in einem Inertialsystem, wer nicht?' } },
    { s: 'jump', cap: '**Schritt 6: Scheinbarer Widerspruch ⇒ such nach der Gleichzeitigkeit** (Welt 3). Auf dem Hinflug läuft für Zweistein die Erduhr langsam: In seinen 6 Jahren vergehen „jetzt auf der Erde“ nur $6/γ = 3{,}6$ Jahre. Bei der Umkehr **kippt seine Gleichzeitigkeit**: „jetzt auf der Erde“ springt um $\\frac{2·v·L}{c^2} = 2·0{,}8·8 = 12{,}8$ Jahre. Rückflug wieder $+3{,}6$. Summe: **20 Jahre** ✓',
      say: { who: 'Einstein', sprite: 'einstein', html: 'Mitschrift: „Während Zweistein beschleunigt, altert für ihn Einstein schneller. Fliegt er mit konstanter Geschwindigkeit, vergeht die Zeit auf der Erde langsamer.“' },
      q: { q: 'Um wie viel springt „jetzt auf der Erde“ für Zweistein bei der Umkehr?',
        opts: [
          { t: '$12{,}8$ Jahre', ok: true, why: 'Vor der Umkehr ist für ihn „jetzt auf der Erde“ 3,6 J, danach 16,4 J. Sprung $2·v·L/c^2 = 12{,}8$ J. Bilanz $3{,}6 + 12{,}8 + 3{,}6 = 20$ ✓.' },
          { t: '$6{,}4$ Jahre', why: '$v·L/c^2 = 6{,}4$ J ist der Vorlauf in **einem** System. Bei der Umkehr wechselt er von „Hin“ auf „Zurück“: Der Vorlauf kippt von einer Seite auf die andere – also doppelt.' },
          { t: '8 Jahre', why: '8 Jahre ist der Altersunterschied am Ende, nicht der Sprung. Rechne nach: $3{,}6 + 8 + 3{,}6 ≠ 20$.' }
        ], hint: 'Die Bilanz muss 20 ergeben: $3{,}6 + \\text{Sprung} + 3{,}6 = 20$.' } },
    { s: 'reunion', cap: '**Wiedersehen.** Einstein ist $20 + 20 = 40$, Zweistein $20 + 12 = 32$. Das ist ein **messbares Ergebnis** – darin müssen alle Systeme übereinstimmen, und das tun sie. Altersunterschied: $t_{Erde}·(1 − \\frac{1}{γ}) = 20·\\frac{2}{5} = 8$ Jahre.',
      say: { who: 'Einstein', sprite: 'einstein', over: OLD, html: 'Du siehst jung aus, Bruderherz.' },
      q: { q: 'Wie alt ist Zweistein beim Wiedersehen?',
        opts: [
          { t: '32 Jahre', ok: true, why: '$20 + 12 = 32$. Seine Borduhr zeigt 12 Jahre Eigenzeit für die ganze Reise.' },
          { t: '40 Jahre', why: '40 ist Einstein. Zweisteins Uhr zeigt nur 12 Jahre.' },
          { t: '28 Jahre', why: '$20 + 8$ – aber 8 Jahre ist der Unterschied, nicht Zweisteins Reisezeit.' }
        ], hint: 'Startalter plus Bordzeit (Eigenzeit) der ganzen Reise.' } },
    { s: 'notacc', cap: '**Wichtig:** Nicht die Beschleunigung selbst bremst Uhren. Uhren hängen **nur von $v$** ab. Beweis: Myonen im CERN-Speicherring werden mit rund $10^{18}\\,g$ auf die Kreisbahn gezwungen – und leben trotzdem nur um $γ$ länger. Eine kurze Umkehr ändert das Ergebnis darum praktisch nicht.',
      q: { q: 'Was bestimmt, wie schnell Zweisteins Uhr im Erdsystem geht?',
        opts: [
          { t: 'Nur seine Geschwindigkeit $v$ (über $γ$).', ok: true, why: 'Richtig. Die Umkehr dauert kurz und trägt fast nichts zur Bordzeit bei. Die 8 Jahre Unterschied sammeln sich in den langen Flugphasen mit konstantem $v$.' },
          { t: 'Die Beschleunigung bei der Umkehr.', why: 'Das ist der klassische Fehler. Die Myonen im Speicherring erfahren eine riesige Beschleunigung und leben trotzdem genau $γ$-mal länger.' },
          { t: 'Die Entfernung zur Erde.', why: 'Die Entfernung bestimmt, wie **lange** er fliegt, nicht wie schnell seine Uhr geht.' }
        ], hint: 'Denk an die Myonen im Speicherring.' } },
    { s: 'greetings', cap: '**Teaser für Welt 5:** Beide schicken einmal pro **eigenem** Jahr einen Geburtstagsgruß per Licht. Zweistein empfängt auf dem Hinflug nur alle 3 Jahre einen (2 Stück), auf dem Rückflug 3 pro Jahr (18 Stück): **20** ✓. Einstein empfängt 18 Jahre lang alle 3 Jahre einen (6), dann 3 pro Jahr für 2 Jahre (6): **12** ✓.',
      q: { q: 'Wann **sieht** Einstein, dass Zweistein umgekehrt ist?',
        opts: [
          { t: 'Nach 18 Jahren – das Licht vom Stern braucht noch 8 Jahre.', ok: true, why: 'Umkehr bei $t = 10$ J, dazu 8 J Lichtlaufzeit: 18 J. Zweistein bemerkt seine Umkehr nach der Hälfte seiner Reise, Einstein erst nach 18 von 20 Jahren. Hier ist die Asymmetrie direkt sichtbar.' },
          { t: 'Nach 10 Jahren, genau bei der Umkehr.', why: 'Bei 10 J kehrt Zweistein um – aber das Licht davon ist noch 8 Jahre zur Erde unterwegs.' },
          { t: 'Erst nach 20 Jahren beim Wiedersehen.', why: 'Die Grüße vom Rückflug kommen schon ab Jahr 18 dichter an. Ab da sieht Einstein die Umkehr.' }
        ], hint: 'Umkehrzeitpunkt plus Lichtlaufzeit vom Stern.' } },
    { s: 'hafele', cap: '**Bonus: Hafele-Keating 1971.** Cäsium-Atomuhren flogen in Linienflugzeugen einmal ostwärts und einmal westwärts um die Erde. Gemessen: ostwärts etwa $−59$ ns, westwärts etwa $+273$ ns gegenüber der Uhr am Boden. Vorhergesagt hatten Hafele und Keating das aus Bewegung (sRT) **und** Gravitation (aRT) zusammen – bestätigt.',
      q: { q: 'Was zeigt das Experiment von Hafele und Keating?',
        opts: [
          { t: 'Bewegte Uhren gehen messbar anders – Nanosekunden, wie von der Relativitätstheorie vorhergesagt.', ok: true, why: 'Richtig. Der Effekt ist winzig, aber mit Atomuhren eindeutig messbar. Der Gravitationsanteil (aRT) gehört mit hinein.' },
          { t: 'Uhren gehen im Flugzeug falsch, weil es wackelt.', why: 'Atomuhren reagieren nicht auf Wackeln. Und der Unterschied hängt davon ab, ob man ost- oder westwärts fliegt – genau wie die Theorie sagt.' },
          { t: 'Die Uhren lagen nach dem Flug Sekunden auseinander.', why: 'Nein, nur Nanosekunden. Flugzeuge sind viel langsamer als $c$.' }
        ], hint: 'Größenordnung: Nanosekunden.' } }
  ];

  registerMode('w4', 'comic', (root, ctx) => {
    let idx = 0;
    let mistakes = 0;
    const solved = new Set();
    const saved = Store.data.parts['w4/comic'] || {};
    if (Number.isInteger(saved.page) && saved.page > 0 && saved.page < PANELS.length && !ctx.done()) idx = saved.page;
    if (Array.isArray(saved.solved)) saved.solved.forEach(i => solved.add(i));
    if (Number.isInteger(saved.mistakes) && !ctx.done()) mistakes = saved.mistakes;

    const stage = h('div', { class: 'comic' });
    const nav = h('div', { class: 'comic-nav' });
    const prev = h('button', { class: 'btn', 'aria-label': 'Vorheriges Bild' }, '←');
    const next = h('button', { class: 'btn primary', 'aria-label': 'Nächstes Bild' }, 'Weiter →');
    const count = h('div', { class: 'comic-count pixel' });
    nav.append(prev, count, next);
    root.append(stage, nav, h('p', { class: 'kbd-hint center' }, 'Tippen oder Pfeiltasten.'));

    function persist() {
      Store.data.parts['w4/comic'] = { page: idx, solved: [...solved], mistakes };
      Store.save();
    }
    function sayEl(say) {
      if (!say) return null;
      return profSays(say.html, { scale: 2, who: say.who, sprite: say.sprite, over: say.over });
    }
    function show(dir = 0) {
      const P = PANELS[idx];
      ctx.setHelp({ task: P.cap + (P.q ? ' Frage: ' + P.q.q : ''), answer: '', feedback: '', values: { Bild: `${idx + 1} von ${PANELS.length}`, 'L₀': '8 Lj', v: '0,8 c', γ: '5/3' } });
      stage.innerHTML = '';
      const panel = h('article', { class: 'panel' + (dir ? (dir > 0 ? ' in-r' : ' in-l') : '') },
        h('div', { class: 'cap', html: rich(P.cap) }),
        h('div', { class: 'scene', html: SCENES[P.s]() }),
        sayEl(P.say));
      if (P.q) {
        const qWrap = h('div', { class: 'cq' });
        if (solved.has(idx)) {
          const right = P.q.opts.find(o => o.ok);
          qWrap.append(h('div', { class: 'q-text', html: rich(P.q.q) }), feedback(true, { title: 'Schon gelöst: ' + plain(right.t), body: right.why }));
        } else {
          qWrap.append(mcq({
            q: P.q.q, label: 'Vorhersage', opts: P.q.opts, hint: P.q.hint, compact: true,
            onDone: (first, m) => { mistakes += m; solved.add(idx); persist(); updateNav(); }
          }));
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
          ctx.finish(starsFrom(mistakes, 1, 3), `Comic geschafft! ${mistakes === 0 ? 'Alle Vorhersagen auf Anhieb richtig.' : `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'} bei den Vorhersagen.`} Zweistein ist 8 Jahre jünger – und niemand hat sich verrechnet.`);
          Store.data.parts['w4/comic'] = { page: 0, solved: [], mistakes: 0 };
          Store.save();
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
