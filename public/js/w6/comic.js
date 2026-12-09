'use strict';
/* =====================================================================
   Welt 6 · Modus 1: Comic „Ein Foto aus der Vergangenheit“
   Einstein fotografiert Zweisteins Lampenstab im Anflug. Panels zum
   Durchtippen, dazwischen Vorhersage-Fragen (blockieren das Weiterblättern).
   Bild und Text eines Panels verraten die Antwort nie vorher: Was die Frage
   klärt, erscheint erst, wenn sie gelöst ist (pre = Fassung davor).
   Hyperbel, Geisterstäbe, vier Stufen und Zeitstrahl sind exakt berechnet.
   ===================================================================== */
(() => {
  const K = W6Kit, S = KKSeen;
  const { spr, txt, arrow, wrap } = K;
  const ZWO = K.ZW_OVER;
  const B = 0.6, X0 = 2; // Lampenstab: 0,6 c, beim Foto gemessen 2 Ls entfernt

  /* Sternenhimmel (in beiden Themes dunkel, wie in Welt 2) */
  const space = (n = 28) => {
    const stars = (from, to) => Array.from({ length: to - from }, (_, j) => { const k = from + j; return `<rect x="${(k * 71 + 13) % 320}" y="${(k * 43 + 7) % 180}" width="2" height="2" class="fl-star"/>`; }).join('');
    // zwei Ebenen: Kritzel-Sterne hinten driften langsamer als die vorderen (Parallaxe, nur Deko, CSS)
    return `<rect x="0" y="0" width="320" height="180" class="fl-space"/><g class="w6-plx-b">${stars(0, n >> 1)}</g><g class="w6-plx-f">${stars(n >> 1, n)}</g>`;
  };
  /* Speedlines hinter einem schnellen Objekt (Flug nach links: Linien rechts davon), reine Deko */
  const speed = (x, y, n = 4) => `<g class="st-red thin w6-speed">${Array.from({ length: n }, (_, i) => { const yy = y + (i - (n - 1) / 2) * 12, len = 14 + (i % 2) * 10; return `<line x1="${x}" y1="${yy}" x2="${x + len}" y2="${yy}" style="--i:${i}"/>`; }).join('')}</g>`;
  /* Lampenstab senkrecht mit fünf Lampen */
  const rodShip = (x, yc, len, zw = true) => {
    let out = `<rect x="${x - 3}" y="${yc - len / 2}" width="6" height="${len}" rx="2" class="fl-sheet st-text" stroke-width="1.6"/>`;
    for (let i = 0; i < 5; i++) out += `<circle cx="${x}" cy="${yc - len / 2 + 5 + i * (len - 10) / 4}" r="5" class="fl-beam st-text" stroke-width="1.2"/>`;
    if (zw) out += spr('prof', x + 8, yc - 22, 2, '', ZWO);
    return out;
  };
  const clockFace = (cx, cy, r, ang, cls = 'st-ink') => `<circle cx="${cx}" cy="${cy}" r="${r}" class="fl-sheet ${cls}" stroke-width="2.4"/>` +
    `<line x1="${cx}" y1="${cy}" x2="${(cx + r * .72 * Math.sin(ang)).toFixed(1)}" y2="${(cy - r * .72 * Math.cos(ang)).toFixed(1)}" class="${cls} thick"/><circle cx="${cx}" cy="${cy}" r="3" class="fl-red"/>`;
  /* Geschwindigkeits-Pfeil nach links */
  const vArrow = (x, y, label, light = false) => arrow(x, y, x - 42, y, 'st-red thick') + txt(x - 38, y - 7, label, `svm red${light ? '' : ''}`);

  const RACE = S.race({ beta: 0.8, d1: 10, s: 8 });

  const SCENES = {
    title: () => wrap(`
      ${space()}
      <rect x="0" y="128" width="104" height="10" class="fl-pencil"/>
      ${spr('einstein', 12, 75, 3)}
      ${spr('w6cam', 58, 98, 2)}
      ${txt(8, 156, 'Einstein mit Kamera', 'svt light')}
      ${rodShip(244, 92, 128)}
      ${vArrow(220, 112, 'v = 0,6 c')}
      ${speed(292, 92)}
      ${txt(314, 18, 'Zweisteins Lampenstab (4 Ls)', 'svt light halo', 'text-anchor="end"')}
    `),
    past: done => wrap(`
      ${spr('einstein', 10, 64, 3)}
      <circle cx="112" cy="34" r="12" class="fl-mercury st-text" stroke-width="1.5"/>
      ${spr('sun', 140, 64, 2)}
      ${spr('star', 104, 122, 2)}
      <g class="st-beam dash thin"><line x1="100" y1="40" x2="56" y2="86"/><line x1="140" y1="78" x2="56" y2="90"/><line x1="104" y1="132" x2="56" y2="94"/></g>
      ${txt(130, 38, 'Mond: vor 1,3 s', 'svt')}
      ${txt(172, 82, done ? 'Sonne: vor ≈ 8 min 20 s' : 'Sonne: vor ?', 'svt')}
      ${txt(130, 138, 'Proxima Centauri: vor 4,2 Jahren', 'svt')}
      ${txt(10, 172, 'Je weiter weg, desto weiter in der Vergangenheit.', 'svt tiny ink')}
    `),
    photo: () => {
      const O = [40, 90];
      const ys = [20, 55, 90, 125, 160];
      return wrap(`
        ${spr('w6cam', 8, 78, 2)}
        <g class="st-beam">${ys.map(y => `<line x1="232" y1="${y}" x2="${O[0]}" y2="${O[1]}"/>`).join('')}</g>
        ${rodShip(232, 90, 150, false)}
        ${txt(244, 94, 'Mitte', 'svt')}
        ${txt(244, 24, 'Ende', 'svt')}
        ${txt(120, 86, 'kurzer Weg', 'svt tiny ink')}
        ${txt(96, 40, 'langer Weg', 'svt tiny red')}
        ${vArrow(300, 172, 'v')}
        ${txt(8, 172, 'Foto = was gleichzeitig ankommt', 'svt tiny ink')}
      `);
    },
    ghosts: done => {
      // exakt: Mitte vor τ_Mitte, Enden vor τ_Ende ausgesandt; damals war der Stab um v·τ weiter weg
      const ox = 32, oy = 90, k = 34;
      const tc = S.lightTime(X0, 0, B), te = S.lightTime(X0, 2, B);
      const xc = X0 + B * tc, xe = X0 + B * te;
      const px = X => ox + k * X;
      if (!done) return wrap(`
        ${spr('w6cam', 2, 78, 2)}
        <line x1="${px(X0)}" y1="${oy - 2 * k}" x2="${px(X0)}" y2="${oy + 2 * k}" class="st-ink thick"/>
        ${[2, 0, -2].map(y => `<circle cx="${px(X0)}" cy="${oy - y * k}" r="5" class="fl-beam st-text" stroke-width="1.2"/>`).join('')}
        ${arrow(px(X0) + 52, oy + 2 * k + 8, px(X0) + 12, oy + 2 * k + 8, 'st-red thick')}
        ${txt(px(X0) + 56, oy + 2 * k + 12, 'v', 'svm red')}
        ${txt(px(X0), 14, 'jetzt (Foto)', 'svt tiny ink', 'text-anchor="middle"')}
        ${txt(px(X0) + 14, oy + 4, `Mitte: Licht vor ${fmtFix(tc, 1)} s los`, 'svt tiny')}
        ${txt(px(X0) + 14, oy - 2 * k + 4, `Enden: Licht vor ${fmtFix(te, 1)} s los`, 'svt tiny')}
        ${txt(px(X0), 176, '2 Ls', 'svt tiny ink', 'text-anchor="middle"')}
        ${txt(316, 176, 'Wo war der Stab damals?', 'svt tiny red', 'text-anchor="end"')}
      `);
      return wrap(`
        ${spr('w6cam', 2, 78, 2)}
        <line x1="${px(X0)}" y1="${oy - 2 * k}" x2="${px(X0)}" y2="${oy + 2 * k}" class="st-ink thick"/>
        <line x1="${px(xc).toFixed(1)}" y1="${oy - 2 * k}" x2="${px(xc).toFixed(1)}" y2="${oy + 2 * k}" class="st-text dash thin" opacity=".55"/>
        <line x1="${px(xe).toFixed(1)}" y1="${oy - 2 * k}" x2="${px(xe).toFixed(1)}" y2="${oy + 2 * k}" class="st-text dash thin" opacity=".55"/>
        <g class="st-beam thin"><line x1="${px(xc).toFixed(1)}" y1="${oy}" x2="${ox}" y2="${oy}"/><line x1="${px(xe).toFixed(1)}" y1="${oy - 2 * k}" x2="${ox}" y2="${oy}"/><line x1="${px(xe).toFixed(1)}" y1="${oy + 2 * k}" x2="${ox}" y2="${oy}"/></g>
        <circle cx="${px(xc).toFixed(1)}" cy="${oy}" r="5" class="fl-beam st-text" stroke-width="1.2"/>
        <circle cx="${px(xe).toFixed(1)}" cy="${oy - 2 * k}" r="5" class="fl-beam st-text" stroke-width="1.2"/>
        <circle cx="${px(xe).toFixed(1)}" cy="${oy + 2 * k}" r="5" class="fl-beam st-text" stroke-width="1.2"/>
        ${txt(px(X0), 14, 'jetzt (Foto)', 'svt tiny ink', 'text-anchor="middle"')}
        ${txt(px(xc) - 8, oy + 18, `Mitte: vor ${fmtFix(tc, 1)} s`, 'svt tiny', 'text-anchor="end"')}
        ${txt(px(xe) + 8, oy - 2 * k + 14, `Enden: vor ${fmtFix(te, 1)} s`, 'svt tiny')}
        ${txt(px(X0), 176, '2 Ls', 'svt tiny ink', 'text-anchor="middle"')}
        ${txt(px(xc) - 4, 176, `${fmtFix(xc, 1)} Ls`, 'svt tiny', 'text-anchor="end"')}
        ${txt(px(xe) + 4, 176, `${fmt(xe, 2)} Ls`, 'svt tiny')}
      `);
    },
    hyper: done => {
      const ox = 32, oy = 90, k = 34;
      return wrap(`
        ${spr('w6cam', 2, 78, 2)}
        ${K.rodSvg({ xNow: X0, beta: B, ox, oy, k, rays: true, meas: !!done })}
        ${done ? txt(ox + k * X0, 14, 'gemessen: gerade', 'svt tiny ink', 'text-anchor="middle"') : ''}
        ${txt(316, 14, 'gesehen: Hyperbel', 'svt tiny w6-tx-see', 'text-anchor="end"')}
        ${txt(8, 176, 'exakt: v = 0,6 c, beim Foto 2 Ls entfernt', 'svt tiny')}
      `);
    },
    stages: done => K.stagesSvg(B, done ? [2, 1, 0.5, 0.2] : [2]).svg,
    notLC: done => wrap(`
      ${spr('prof', 8, 70, 3, '', ZWO)}
      ${spr('prof', 258, 70, 3)}
      <rect x="152" y="34" width="8" height="110" rx="3" class="fl-sheet st-text" stroke-width="1.6"/>
      ${arrow(146, 89, 102, 89, 'st-red thick')}
      ${txt(108, 80, 'v', 'svm red')}
      <g class="st-ink"><line x1="176" y1="38" x2="176" y2="140"/><polyline points="171,46 176,38 181,46"/><polyline points="171,132 176,140 181,132"/></g>
      ${txt(184, 86, '4 Ls', 'svm')}
      ${txt(184, 104, 'quer zu v', 'svt tiny')}
      ${txt(10, 20, 'Zweistein', 'svt ink')}
      ${txt(314, 20, 'Prof. Gamma', 'svt ink', 'text-anchor="end"')}
      ${done ? txt(60, 170, 'Quer zur Bewegung: keine Kontraktion.', 'svt tiny red') : ''}
    `),
    measure: () => {
      let clocks = '';
      for (let i = 0; i < 5; i++) {
        const y = 36 + i * 26;
        clocks += `<rect x="20" y="${y - 9}" width="30" height="18" rx="4" class="fl-sheet st-ink" stroke-width="1.6"/>${txt(35, y + 5, 'T', 'svm', 'text-anchor="middle" font-size="13"')}<line x1="50" y1="${y}" x2="74" y2="${y}" class="st-ink thin dash"/>`;
      }
      return wrap(`
        ${clocks}
        <line x1="80" y1="30" x2="80" y2="146" class="st-ink thick"/>
        ${txt(8, 162, 'Messen:', 'svt tiny ink')}
        ${txt(8, 175, 'alle Uhren zeigen T', 'svt tiny ink')}
        <line x1="150" y1="14" x2="150" y2="150" class="st-text dash thin"/>
        ${spr('w6cam', 154, 80, 1)}
        ${K.rodSvg({ xNow: X0, beta: B, ox: 172, oy: 86, k: 24, rays: true })}
        ${txt(162, 162, 'Sehen:', 'svt tiny w6-tx-see')}
        ${txt(162, 175, 'kommt gleichzeitig an', 'svt tiny w6-tx-see')}
      `);
    },
    race: done => K.raceSvg(RACE, { dt: true, a1: !!done, a2: !!done, seen: !!done }) + K.raceTable(RACE, { dt: true, seen: !!done }, { compact: true }),
    fourc: () => K.raceSvg(RACE, { dt: true, a1: true, a2: true, seen: true, v: true }) + K.raceTable(RACE, { dt: true, seen: true, v: true }, { compact: true }),
    clock: done => wrap(`
      ${clockFace(76, 78, 40, 2.1)}
      ${clockFace(238, 78, 40, done ? 5.3 : 0, 'w6-st-see')}
      ${txt(76, 18, 'gemessen', 'svt ink', 'text-anchor="middle"')}
      ${txt(238, 18, 'gesehen', 'svt', 'text-anchor="middle" style="fill:var(--w-accent)"')}
      ${txt(76, 138, '1 Bordjahr = 5/3 Erdjahre', 'svt tiny', 'text-anchor="middle"')}
      ${txt(76, 154, 'langsamer (Faktor γ)', 'svt tiny ink', 'text-anchor="middle"')}
      ${done ? txt(238, 138, '1 Bordjahr in 1/3 Jahr', 'svt tiny', 'text-anchor="middle"') : txt(238, 138, 'Wie schnell?', 'svt tiny', 'text-anchor="middle"')}
      ${done ? txt(238, 154, '3-mal so schnell', 'svt tiny', 'text-anchor="middle" style="fill:var(--w-accent)"') : ''}
      ${txt(160, 176, 'beim Anflug mit 0,8 c', 'svt tiny', 'text-anchor="middle"')}
    `),
    summary: done => wrap(`
      <g filter="url(#wobble2)"><rect x="20" y="18" width="280" height="118" rx="3" class="fl-note" transform="rotate(-1.2 160 77)"/></g>
      ${txt(160, 52, 'SEHEN ≠ MESSEN', 'svt stampy red', 'text-anchor="middle" font-size="22"')}
      ${done ? txt(34, 86, 'Sehen: Licht, das gleichzeitig ankommt', 'svt') : txt(34, 86, 'Sehen: … ?', 'svt')}
      ${done ? txt(34, 110, 'Messen: gleichzeitig vor Ort markiert', 'svt ink') : txt(34, 110, 'Messen: … ?', 'svt ink')}
      ${spr('w6photo', 264, 24, 2)}
      ${txt(20, 164, 'Bonus: Kugel wirkt rund, Sterne rücken nach vorne.', 'svt tiny')}
    `)
  };

  /*
   * Panels: cap/say gelten, sobald die Frage gelöst ist (oder wenn es keine gibt).
   * pre = Text davor, sayPre = Sprechblase davor (null = keine), damit nichts die Antwort vorwegnimmt.
   */
  const PANELS = [
    { s: 'title', cap: 'Einstein hat eine neue **Kamera**. Zweistein fliegt mit seinem **Lampenstab** direkt auf ihn zu: $v = 0{,}6\\,c$, der Stab ist 4 Lichtsekunden (Ls) lang, steht **quer** zur Flugrichtung und trägt fünf Lampen.',
      say: { who: 'Zweistein', sprite: 'prof', over: ZWO, html: 'Mach ein Foto, Einstein! Dann sieht man endlich die Längenkontraktion!' } },
    { s: 'past', cap: 'Mitschrift (IMG_45843): „Alles, was man sieht, ist in der Vergangenheit passiert. Je weiter etwas weg ist, desto weiter in der Vergangenheit.“ Licht braucht für die Strecke $s$ die Zeit $t = \\frac{s}{c}$.',
      q: { m: 'comic', q: 'Die Sonne ist etwa $1{,}5·10^{8}\\,\\text{km}$ von der Erde entfernt, Licht legt $3·10^{5}\\,\\text{km}$ pro Sekunde zurück. Wie alt ist das Bild der Sonne, das du gerade siehst?',
        opts: [
          { t: 'Etwa 8 min 20 s, so lange war ihr Licht unterwegs.', ok: true, why: '$t = \\frac{s}{c} = \\frac{1{,}5·10^{8}\\,\\text{km}}{3·10^{5}\\,\\text{km/s}} = 500\\,\\text{s} ≈ 8\\,\\text{min}\\,20\\,\\text{s}$. Du siehst die Sonne so, wie sie vor gut 8 Minuten war. Mit der genauen Entfernung ($1{,}496·10^{8}$ km) sind es 8 min 19 s.' },
          { t: 'Es ist ganz aktuell, Licht braucht ja praktisch keine Zeit.', why: 'Licht ist schnell, aber nicht unendlich schnell. Für $1{,}5·10^{8}$ km braucht es $500$ s.' },
          { t: 'Etwa 1,3 Sekunden, genauso wie beim Licht vom Mond.', why: '1,3 s braucht das Licht vom **Mond** (rund $384\\,000$ km). Die Sonne ist ungefähr 400-mal weiter weg.' }
        ], hint: 'Zeit = Weg durch Geschwindigkeit: $t = s/c$.' } },
    { s: 'photo', cap: 'Ein Foto sammelt Licht, das **im selben Moment** bei der Kamera ankommt. Von den Enden des Stabs ist der Weg zur Kamera länger als von der Mitte.',
      q: { m: 'comic', q: 'Einsteins Foto enthält Licht von der Mitte und von einem Ende des Stabs, das **gleichzeitig** bei der Kamera ankommt. Der Weg vom Ende zur Kamera ist länger als der von der Mitte. Welches Licht wurde früher losgeschickt?',
        opts: [
          { t: 'Das Licht vom Ende, weil es für den längeren Weg länger braucht.', ok: true, why: 'Gleiche Ankunft, längerer Weg ⇒ früherer Start. Auf einem Foto stammen die Lichtpunkte aus **verschiedenen Zeiten**.' },
          { t: 'Das Licht von der Mitte, weil die Mitte näher bei der Kamera ist.', why: 'Gerade weil die Mitte näher ist, braucht ihr Licht weniger Zeit. Es darf später losfliegen und kommt trotzdem gleichzeitig an.' },
          { t: 'Beide zugleich, denn sie kommen ja auch zugleich bei der Kamera an.', why: 'Gleichzeitig ankommen heißt nicht gleichzeitig losfliegen: Die Wege sind verschieden lang.' }
        ], hint: 'Gleiche Ankunftszeit, verschieden lange Wege.' } },
    { s: 'ghosts', pre: 'Das Licht der Stabenden flog also **früher** los als das Licht der Mitte. Exakt gerechnet: Das Licht der Mitte flog $5{,}0$ s vor dem Foto los, das der Enden schon $5{,}9$ s vorher. Und der Stab fliegt die ganze Zeit auf Einstein zu …',
      cap: 'Als das Licht losflog, war der Stab **weiter weg**, er fliegt ja auf Einstein zu. Exakt gerechnet: Das Licht der Mitte flog vor $5{,}0$ s los, das der Enden schon vor $5{,}9$ s, als der Stab noch weiter hinten war.',
      q: { m: 'comic', q: 'Zweisteins Stab fliegt quer zu seiner Länge direkt auf die Kamera zu. Das Licht von den Stabenden wurde früher losgeschickt als das Licht von der Mitte. Wo erscheinen die Enden deshalb auf dem Foto?',
        opts: [
          { t: 'Weiter weg als die Mitte: Damals war der Stab weiter hinten.', ok: true, why: 'Der Stab kommt näher. Je früher ein Lichtpunkt losflog, desto weiter weg war der Stab da. Die Enden erscheinen **nach hinten gebogen**.' },
          { t: 'Näher als die Mitte, weil ihr Licht schon länger zur Kamera unterwegs ist.', why: 'Länger unterwegs heißt früher losgeschickt, also zu einer Zeit, als der Stab **weiter weg** war, nicht näher.' },
          { t: 'Auf einer geraden Linie mit der Mitte, der Stab ist ja gerade.', why: 'Gemessen ist er gerade. Das Foto zeigt aber, wo die Lampen **beim Aussenden** waren, und das war für die Enden weiter hinten.' }
        ], hint: 'Wo war ein Stab, der auf dich zufliegt, vor ein paar Sekunden?' } },
    { s: 'hyper', cap: 'Für alle Punkte exakt ausgerechnet, liegen die Lichtpunkte auf einer **Hyperbel**. Die Mitschrift nennt das „hyperbolischer Stab: sehen“ und stellt „Stab: beobachten“ gegenüber. **Beobachten** heißt hier **messen**.',
      q: { m: 'comic', q: 'Das Foto zeigt Zweisteins quer anfliegenden Stab (4 Ls lang, fünf Lampen, $v = 0{,}6\\,c$) als Hyperbel, die Stabmitte ist beim Foto gemessen 2 Ls von der Kamera entfernt. Wie liegt der Stab **gemessen** in Einsteins Inertialsystem im Moment des Fotos, wenn man alle Lampenorte zur selben Zeit markiert?',
        task: 'Ein Stab (4 Lichtsekunden lang, quer zur Flugrichtung, fünf Lampen) fliegt mit v = 0,6 c direkt auf eine Kamera zu. Beim Foto ist die Stabmitte gemessen 2 Ls von der Kamera entfernt (Abstand in Flugrichtung); auf dem Foto liegen die Lichtpunkte auf einer Hyperbel. Wie liegt der Stab gemessen im Inertialsystem der Kamera im Moment des Fotos, wenn man alle Lampenorte zur selben Zeit markiert?',
        opts: [
          { t: 'Gerade: Alle Lampen liegen auf einer Linie quer zur Flugrichtung.', ok: true, why: 'Gemessen heißt: alle Orte zur selben Zeit im eigenen System markieren. Dann liegen alle Punkte im selben Abstand in Flugrichtung: gerade.' },
          { t: 'Genauso gebogen wie auf dem Foto, nur etwas schwächer.', why: 'Die Biegung kommt nur von den verschiedenen Aussendezeiten. Markiert man alle Punkte zur selben Zeit, gibt es keine Biegung.' },
          { t: 'Gerade, aber kürzer als 4 Ls, weil er sich ja bewegt.', why: 'Kontrahiert wird nur in Bewegungsrichtung. Der Stab steht quer dazu und bleibt gemessen 4 Ls lang.' }
        ], hint: 'Messen heißt: alle Orte zur selben Zeit im eigenen System markieren.' } },
    { s: 'stages', pre: 'Zweistein fliegt weiter auf Einstein zu. Hier die **erste Stufe**, exakt berechnet: Der Stab ist gemessen 2 Ls entfernt, gemessen gerade (blau), gesehen gebogen (violett). Wie sieht das Foto bei 1 Ls, 0,5 Ls und 0,2 Ls aus?',
      cap: 'Vier Stufen beim Anflug, exakt berechnet (Vorbild ist die Skizze der Mitschrift): Gemessen bleibt der Stab immer gerade (blau). Das gesehene Bild (violett) biegt sich von Stufe zu Stufe stärker.',
      q: { m: 'comic', q: 'Zweisteins Stab fliegt mit $0{,}6\\,c$ immer näher an die Kamera heran: gemessen erst 2 Ls, dann 1 Ls, 0,5 Ls und 0,2 Ls entfernt. Was passiert dabei mit der Biegung des gesehenen Bildes?',
        opts: [
          { t: 'Sie wird stärker: Die Enden bleiben immer weiter zurück.', ok: true, why: 'Genau. Je näher der Stab, desto größer ist der Umweg zu den Enden im Vergleich zum Weg zur Mitte. Ganz nah wird die Hyperbel fast zu einem Knick.' },
          { t: 'Sie wird schwächer, bis der Stab ganz nah wieder gerade aussieht.', why: 'Umgekehrt: Ganz nah ist der Unterschied zwischen dem Weg zur Mitte und dem Weg zu den Enden am größten.' },
          { t: 'Sie bleibt gleich, nur das ganze Bild rückt näher heran.', why: 'Die Biegung hängt davon ab, wie viel länger der Weg zu den Enden ist als der Weg zur Mitte. Dieser Unterschied wächst, je näher der Stab kommt.' }
        ], hint: 'Wie ändert sich der Umweg zu den Enden im Vergleich zum Weg zur Mitte, wenn der Stab näher kommt?' } },
    { s: 'notLC', pre: 'Zweistein jubelt: „Na bitte, die Längenkontraktion!“ Sein Stab steht **quer** zur Flugrichtung, das Foto zeigt ihn gebogen. Prof. Gamma runzelt die Stirn.',
      cap: 'Zweistein jubelt: „Na bitte, die Längenkontraktion!“ Prof. Gamma bremst ihn: Der Stab steht **quer** zur Flugrichtung, und Längenkontraktion gibt es nur **in Bewegungsrichtung** (Welt 2).',
      say: { who: 'Prof. Gamma', sprite: 'prof', html: 'Die Biegung kommt vom Licht, nicht vom Stab.' }, sayPre: null,
      q: { m: 'comic', q: 'Zweistein behauptet: „Die Biegung auf dem Foto ist die Längenkontraktion!“ Sein Stab steht quer zur Flugrichtung. Hat er recht?',
        opts: [
          { t: 'Nein: Quer zu $v$ wird nicht kontrahiert; die Biegung ist ein Laufzeiteffekt.', ok: true, why: 'Genau. Längenkontraktion gibt es nur in Bewegungsrichtung (Welt 2). Die Biegung entsteht, weil das Licht von den Enden früher losgeflogen ist.' },
          { t: 'Ja: Die Enden werden in Flugrichtung kontrahiert und biegen sich deshalb nach hinten.', why: 'Kontraktion verkürzt längs der Bewegung, sie biegt nichts. Und der Stab selbst steht quer zur Bewegung, er wird gar nicht kontrahiert.' },
          { t: 'Ja: Auf einem Foto sieht man die Längenkontraktion eines Stabs immer direkt.', why: 'Ein Foto zeigt Licht aus verschiedenen Zeiten. Die Längenkontraktion ist eine Messung mit gleichzeitigen Markierungen und ist auf Fotos nicht direkt zu sehen.' }
        ], hint: 'In welche Richtung wirkt die Längenkontraktion?' } },
    { s: 'measure', cap: '**Messen** heißt: Orte **gleichzeitig** im eigenen Inertialsystem markieren, mit synchronisierten Uhren direkt vor Ort (Welt 2 und 3). **Sehen** heißt: Licht, das **gleichzeitig ankommt**. Zwei verschiedene „gleichzeitig“!',
      q: { m: 'comic', q: 'Ein Körper fliegt schnell an dir vorbei. Was stimmt über seine Längenkontraktion?',
        opts: [
          { t: 'Sie ist eine Messung, keine Täuschung. Das Aussehen ist ein zusätzlicher Effekt.', ok: true, why: 'Genau. Gemessen wird mit gleichzeitigen Markierungen im eigenen Inertialsystem. Wie etwas aussieht, hängt zusätzlich von den Lichtlaufzeiten ab.' },
          { t: 'Sie ist nur eine optische Täuschung, die durch die verschiedenen Lichtlaufzeiten entsteht.', why: 'Nein: Gleichzeitig gesetzte Marken haben wirklich den Abstand $L_0/γ$. Die Laufzeiteffekte kommen erst beim Sehen dazu.' },
          { t: 'Man sieht sie auf jedem Foto direkt, ganz ohne Rechnung und ohne Marken.', why: 'Ein Foto mischt Licht aus verschiedenen Zeiten. Was man sieht, ist nicht direkt die gemessene Länge.' }
        ], hint: 'Messen: gleichzeitig markiert. Sehen: gleichzeitig angekommen.' } },
    { s: 'race', cap: 'Neues Rennen: Zweistein fliegt mit $0{,}8\\,c$ direkt auf Einstein zu, von **Boje 1** (10 Lichtjahre entfernt) bis **Boje 2** (2 Lj entfernt). Gemessen braucht er $\\frac{8\\,\\text{Lj}}{0{,}8\\,c} = 10$ Jahre. Bei jeder Boje blitzt seine Lampe.',
      q: { m: 'comic', q: 'Zweistein fliegt mit $0{,}8\\,c$ direkt auf Einstein zu, von Boje 1 (10 Lj entfernt, Blitz bei $t = 0$) bis Boje 2 (2 Lj entfernt). Für die 8 Lj braucht er gemessen 10 Jahre, bei Boje 2 blitzt es wieder. Wie viel Zeit liegt zwischen den **Ankünften** der beiden Blitze bei Einstein?',
        opts: [
          { t: '2 Jahre', ok: true, why: 'Blitz 1 startet bei $t = 0$ und braucht 10 Jahre: Ankunft bei 10 J. Blitz 2 startet bei 10 J und braucht nur 2 Jahre: Ankunft bei 12 J. Dazwischen liegen 2 Jahre.' },
          { t: '10 Jahre', why: 'Gemessen dauert der Flug 10 Jahre. Aber der zweite Blitz hat einen 8 Lj kürzeren Weg und kommt darum 8 Jahre früher an, als man denkt.' },
          { t: '12 Jahre', why: '12 Jahre ist die Ankunftszeit des zweiten Blitzes. Gefragt ist der Abstand der beiden Ankünfte: $12 − 10 = 2$ Jahre.' }
        ], hint: 'Ankunft = Zeitpunkt des Blitzes + Laufzeit des Lichts.' } },
    { s: 'fourc', cap: 'Einstein **sieht** Zweistein in 2 Jahren 8 Lj näher kommen: scheinbar $4\\,c$! Allgemein gilt bei Annäherung $v_{schein} = \\frac{v}{1 − v/c} = \\frac{0{,}8\\,c}{0{,}2} = 4\\,c$.',
      say: { who: 'Einstein', sprite: 'einstein', html: 'Gesehen $4\\,c$, gemessen $0{,}8\\,c$. Ich glaube meinen Bojen, nicht meinen Augen.' }, sayPre: null,
      q: { m: 'comic', q: 'Einstein sieht Zweistein in 2 Jahren 8 Lichtjahre näher kommen, also scheinbar mit $4\\,c$. Gemessen fliegt Zweistein mit $0{,}8\\,c$. Ist er schneller als das Licht?',
        opts: [
          { t: 'Nein: Nur die Ankunftszeiten sind gestaucht, ein Laufzeiteffekt.', ok: true, why: '$v_{schein} = \\frac{v}{1 − v/c} = \\frac{0{,}8\\,c}{0{,}2} = 4\\,c$. Jeder Blitz hat einen kürzeren Weg als der vorige, darum kommen sie dichter an. Nichts bewegt sich schneller als Licht.' },
          { t: 'Ja: Er legt 8 Lj in 2 Jahren zurück, also ist er schneller als Licht.', why: 'Die 2 Jahre sind nur die **gesehene** Dauer. Gemessen braucht er für die 8 Lj 10 Jahre, also $0{,}8\\,c$. Die $4\\,c$ sind scheinbar, die Relativitätstheorie ist nicht widerlegt.' },
          { t: 'Ja, aber nur so lange, wie Einstein ihm dabei zusieht.', why: 'Schneller als Licht ist er nie. Einstein sieht nur gestauchte Ankunftszeiten.' }
        ], hint: 'Vergleich gesehene und gemessene Dauer.' } },
    { s: 'clock', pre: 'Und Zweisteins Borduhr? **Gemessen** geht sie langsamer: $γ = \\frac{5}{3}$ (Welt 2). Beim **Sehen** kommt die Laufzeit dazu: Jeder Tick startet näher bei Einstein als der vorige.',
      cap: 'Und Zweisteins Borduhr? **Gemessen** geht sie langsamer: $γ = \\frac{5}{3}$ (Welt 2). **Gesehen** kommen ihre Ticks gestaucht an, Faktor $1 − 0{,}8 = 0{,}2$. Zusammen: $\\frac{5}{3}·0{,}2 = \\frac{1}{3}$. Kennst du aus Welt 4: Im Anflug kommen 3 Geburtstagsgrüße pro Jahr an.',
      q: { m: 'comic', q: 'Zweistein fliegt mit $0{,}8\\,c$ ($γ = \\frac{5}{3}$) direkt auf Einstein zu. Gemessen geht seine Borduhr langsamer. Wie **sieht** Einstein die Borduhr gehen, verglichen mit seiner eigenen Uhr?',
        opts: [
          { t: '3-mal so schnell wie seine eigene', ok: true, why: 'Gemessen dauert ein Bordjahr $\\frac{5}{3}$ Erdjahre. Beim Anflug kommen die Bilder um den Faktor $1 − 0{,}8 = 0{,}2$ gestaucht an: $\\frac{5}{3}·0{,}2 = \\frac{1}{3}$ Jahr. Einstein sieht ein Bordjahr in 4 Monaten vergehen.' },
          { t: 'Langsamer, um den Faktor $γ$', why: 'So läuft sie **gemessen** (Zeitdilatation). Beim Sehen kommt die Laufzeit dazu: Beim Anflug werden die Ankünfte gestaucht, und das überwiegt.' },
          { t: 'Genau gleich schnell wie seine', why: 'Weder gemessen noch gesehen: Gemessen geht sie langsamer, gesehen beim Anflug schneller.' }
        ], hint: 'Erst messen ($γ$), dann sehen (mal $1 − v/c$).' } },
    { s: 'summary', cap: 'Der rote Faden: **Sehen ≠ Messen.** Und es geht noch weiter: Eine schnell bewegte Kugel wirkt trotz Kontraktion rund, und aus einem sehr schnellen Raumschiff gesehen rücken die Sterne nach vorne.',
      say: { who: 'Einstein', sprite: 'einstein', html: 'Mein Foto ist ein Foto aus der Vergangenheit. Jeder Lichtpunkt aus einer anderen.' },
      q: { m: 'comic', q: 'Welcher Satz fasst „Sehen ≠ Messen“ richtig zusammen?',
        opts: [
          { t: 'Gemessen wird gleichzeitig markiert, gesehen wird gleichzeitig Angekommenes.', ok: true, why: 'Genau. Zwei verschiedene „gleichzeitig“: gleichzeitig vor Ort markiert (Messung) gegen gleichzeitig beim Auge angekommen (Sehen).' },
          { t: 'Was ich sehe, passiert genau jetzt, darum ist Sehen dasselbe wie Messen.', why: 'Was du siehst, ist in der Vergangenheit passiert (IMG_45843): je weiter weg, desto früher.' },
          { t: 'Sehen und Messen unterscheiden sich nur bei Sternen in Lichtjahren Entfernung.', why: 'Auch Zweisteins Stab, nur Lichtsekunden entfernt, sieht gebogen aus. Entscheidend ist, dass das Licht verschieden lange unterwegs ist, während sich das Objekt bewegt.' }
        ], hint: 'Welches „gleichzeitig“ gehört zum Messen, welches zum Sehen?' } }
  ];

  registerMode('w6', 'comic', (root, ctx) => {
    // Zwischenstand (auch bei einer Wiederholung). Nach dem Abschluss ist er leer: Das nächste Mal geht es vorne los.
    let idx = 0, mistakes = 0, ended = false;
    const solved = new Set();
    const tries = {};
    const saved = Store.data.parts['w6/comic'] || {};
    if (Number.isInteger(saved.page) && saved.page > 0 && saved.page < PANELS.length) idx = saved.page;
    if (Number.isFinite(saved.mistakes)) mistakes = saved.mistakes;
    if (Array.isArray(saved.solved)) saved.solved.forEach(i => { if (Number.isInteger(i) && i >= 0 && i < PANELS.length) solved.add(i); });
    if (saved.tries && typeof saved.tries === 'object') Object.assign(tries, saved.tries);

    const stage = h('div', { class: 'comic w6-comic' });
    const nav = h('div', { class: 'comic-nav' });
    const prev = h('button', { class: 'btn', 'aria-label': 'Vorheriges Bild' }, '←');
    const next = h('button', { class: 'btn primary' }, 'Weiter →');
    const count = h('div', { class: 'comic-count pixel' });
    nav.append(prev, count, next);
    root.append(stage, nav, h('p', { class: 'kbd-hint center' }, 'Tippen oder Pfeiltasten.'));

    function persist() {
      if (ended) return; // nach dem Abschluss nichts mehr speichern
      Store.data.parts['w6/comic'] = { page: idx, solved: [...solved], mistakes, tries };
      Store.save();
    }
    let twTimer = 0;
    /* Blase poppt nach dem Bild auf, dann tippt sie (Tipp zeigt alles); ohne Animation sofort wie bisher */
    const sayEl = (say, anim) => {
      if (!say) return null;
      if (!anim || !Fx.on()) return profSays(say.html, { scale: 2, who: say.who, sprite: say.sprite, over: say.over });
      const box = profSays(say.html, { scale: 2, who: say.who, sprite: say.sprite, over: say.over, type: false });
      const bubble = box.querySelector('.bubble'), fig = box.querySelector('.prof-fig');
      bubble.classList.add('kk-pop'); bubble.style.setProperty('--d', '500ms');
      clearTimeout(twTimer);
      twTimer = setTimeout(() => { if (bubble.isConnected) Typewriter.run(bubble, { fig }); }, 560);
      return box;
    };
    /* Panel zeichnet sich: Striche zuerst (kk-draw), Füllungen, Bilder und Text folgen (kk-fill). Sterne bleiben für die Parallaxe */
    const drawIn = svg => {
      let i = 0;
      svg.querySelectorAll('line, polyline, path, circle, rect, image, text').forEach(el => {
        if (el.matches('.fl-space, .fl-star, .w6-speed *')) return;
        const cl = el.getAttribute('class') || '';
        el.style.setProperty('--d', Math.min(i++ * 30, 500) + 'ms');
        if (el.tagName === 'image' || el.tagName === 'text' || /\bfl-/.test(cl) || el.closest('.dash')) el.classList.add('kk-fill');
        else { el.setAttribute('pathLength', '1'); el.classList.add('kk-draw'); }
      });
    };

    function show(dir = 0) {
      const P = PANELS[idx];
      const capEl = h('div', { class: 'cap' });
      const sceneEl = h('div', { class: 'scene' });
      const sayBox = h('div', { class: 'prof-slot' });
      // Bild, Text und Sprechblase passend zum Stand der Frage: vorher nichts verraten
      const fill = (done, anim = false) => {
        const cap = done || !P.pre ? P.cap : P.pre;
        capEl.innerHTML = rich(cap);
        sceneEl.innerHTML = SCENES[P.s](done);
        if (anim) sceneEl.querySelectorAll('svg').forEach(drawIn);
        sayBox.innerHTML = '';
        const se = sayEl(done || P.sayPre === undefined ? P.say : P.sayPre, anim);
        if (se) sayBox.append(se);
        sayBox.hidden = !se;
        // Ohne Frage-Karte bekommt Claude nur den Bildtext (keine Bildnummer: Claude kennt das Spiel nicht)
        ctx.setHelp({ task: plain(cap), answer: '', feedback: '', values: {} });
      };
      stage.innerHTML = '';
      clearTimeout(twTimer);
      const panel = h('article', { class: 'panel' + (dir ? (dir > 0 ? ' in-r' : ' in-l') : '') }, capEl, sceneEl, sayBox);
      const isDone = !P.q || solved.has(idx);
      fill(isDone, true);
      if (P.q) {
        const here = idx;
        let card = null;
        card = mcq({
          q: P.q.q, label: P.q.label || 'Vorhersage', opts: P.q.opts, hint: P.q.hint, compact: true, task: P.q.task || P.q.q, done: isDone,
          onDone: () => {
            if (ended) return;
            solved.add(here);
            tries[here] = card && card._ask ? card._ask.tries.slice(-8).map(t => ({ t: plain(t.t).slice(0, 160), ok: t.ok })) : [];
            persist(); updateNav(); fill(true);
          }
        });
        askCtx(card, { lab: false }, false);
        if (isDone) K.withTries(card, { tries: tries[here] });
        else liveMiss(card, d => { if (ended) return; mistakes += d; persist(); });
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
      const blocked = !!(P.q && !solved.has(idx));
      next.disabled = blocked;
      next.setAttribute('aria-label', blocked ? 'Erst Frage lösen' : (idx === PANELS.length - 1 ? 'Comic abschließen' : 'Nächstes Bild'));
      next.textContent = blocked ? 'Erst Frage lösen' : (idx === PANELS.length - 1 ? 'Comic abschließen' : 'Weiter →');
    }
    function go(d) {
      if (d > 0) {
        if (next.disabled) return; // auch nach dem Abschluss („Hier bleiben“) weiter blättern bzw. erneut abschließen
        if (idx === PANELS.length - 1) {
          ended = true;
          ctx.finish(starsFrom(mistakes, 1, 3), `Comic geschafft! ${mistakes === 0 ? 'Alle Vorhersagen auf Anhieb richtig.' : `${mistakes} Fehlversuch${mistakes === 1 ? '' : 'e'} bei den Vorhersagen.`} In der Laufzeit-Kamera baust du das Foto selbst zusammen.`);
          Progress.clearPart('w6', 'comic');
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
    return () => { document.removeEventListener('keydown', onKey); clearTimeout(twTimer); };
  });

  /* Wiederholung (Welt 10): alle Vorhersage-Fragen, dieselben Objekte wie in den Panels (jede ohne Bild verständlich) */
  if (typeof registerReview === 'function') registerReview('w6', { mcq: PANELS.filter(P => P.q).map(P => P.q) });
})();
