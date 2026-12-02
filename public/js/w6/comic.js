'use strict';
/* =====================================================================
   Welt 6 · Modus 1: Comic „Ein Foto aus der Vergangenheit“
   Einstein fotografiert Zweisteins Lampenstab im Anflug. Panels zum
   Durchtippen, dazwischen Vorhersage-Fragen (blockieren das Weiterblättern).
   Hyperbel, Geisterstäbe, vier Stufen und Zeitstrahl sind exakt berechnet.
   ===================================================================== */
(() => {
  const K = W6Kit, S = KKSeen;
  const { spr, txt, arrow, wrap } = K;
  const ZWO = K.ZW_OVER;
  const B = 0.6, X0 = 2; // Lampenstab: 0,6 c, beim Foto gemessen 2 Ls entfernt

  /* Sternenhimmel (in beiden Themes dunkel, wie in Welt 2) */
  const space = (n = 28) => `<rect x="0" y="0" width="320" height="180" class="fl-space"/>` +
    Array.from({ length: n }, (_, k) => `<rect x="${(k * 71 + 13) % 320}" y="${(k * 43 + 7) % 180}" width="2" height="2" class="fl-star"/>`).join('');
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
      ${vArrow(232, 170, 'v = 0,6 c')}
      ${txt(314, 18, 'Zweisteins Lampenstab (4 Ls)', 'svt light', 'text-anchor="end"')}
    `),
    past: () => wrap(`
      ${spr('einstein', 10, 64, 3)}
      <circle cx="112" cy="34" r="12" class="fl-mercury st-text" stroke-width="1.5"/>
      ${spr('sun', 140, 64, 2)}
      ${spr('star', 104, 122, 2)}
      <g class="st-beam dash thin"><line x1="100" y1="40" x2="56" y2="86"/><line x1="140" y1="78" x2="56" y2="90"/><line x1="104" y1="132" x2="56" y2="94"/></g>
      ${txt(130, 38, 'Mond: vor 1,3 s', 'svt')}
      ${txt(172, 82, 'Sonne: vor 8 min 19 s', 'svt')}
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
        ${txt(120, 104, 'kurzer Weg', 'svt tiny ink')}
        ${txt(96, 40, 'langer Weg', 'svt tiny red')}
        ${vArrow(300, 172, 'v')}
        ${txt(8, 172, 'Foto = was gleichzeitig ankommt', 'svt tiny ink')}
      `);
    },
    ghosts: () => {
      // exakt: Mitte vor τ_Mitte, Enden vor τ_Ende ausgesandt; damals war der Stab um v·τ weiter weg
      const ox = 32, oy = 90, k = 34;
      const tc = S.lightTime(X0, 0, B), te = S.lightTime(X0, 2, B);
      const xc = X0 + B * tc, xe = X0 + B * te;
      const px = X => ox + k * X;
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
    hyper: () => {
      const ox = 32, oy = 90, k = 34;
      return wrap(`
        ${spr('w6cam', 2, 78, 2)}
        ${K.rodSvg({ xNow: X0, beta: B, ox, oy, k, rays: true })}
        ${txt(ox + k * X0, 14, 'gemessen: gerade', 'svt tiny ink', 'text-anchor="middle"')}
        ${txt(316, 14, 'gesehen: Hyperbel', 'svt tiny w6-tx-see', 'text-anchor="end"')}
        ${txt(8, 176, 'exakt: v = 0,6 c, beim Foto 2 Ls entfernt', 'svt tiny')}
      `);
    },
    stages: () => K.stagesSvg(B).svg,
    notLC: () => wrap(`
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
      ${txt(60, 170, 'Quer zur Bewegung: keine Kontraktion.', 'svt tiny red')}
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
    race: () => K.raceSvg(RACE, { dt: true }) + K.raceTable(RACE, { dt: true }, { compact: true }),
    fourc: () => K.raceSvg(RACE, { dt: true, a1: true, a2: true, seen: true, v: true }) + K.raceTable(RACE, { dt: true, seen: true, v: true }, { compact: true }),
    clock: () => wrap(`
      ${clockFace(76, 78, 40, 2.1)}
      ${clockFace(238, 78, 40, 5.3, 'w6-st-see')}
      ${txt(76, 18, 'gemessen', 'svt ink', 'text-anchor="middle"')}
      ${txt(238, 18, 'gesehen', 'svt', 'text-anchor="middle" style="fill:var(--w-accent)"')}
      ${txt(76, 138, '1 Bordjahr = 5/3 Erdjahre', 'svt tiny', 'text-anchor="middle"')}
      ${txt(76, 154, 'langsamer (Faktor γ)', 'svt tiny ink', 'text-anchor="middle"')}
      ${txt(238, 138, '1 Bordjahr in 1/3 Jahr', 'svt tiny', 'text-anchor="middle"')}
      ${txt(238, 154, '3-mal so schnell', 'svt tiny', 'text-anchor="middle" style="fill:var(--w-accent)"')}
      ${txt(160, 176, 'beim Anflug mit 0,8 c', 'svt tiny', 'text-anchor="middle"')}
    `),
    summary: () => wrap(`
      <g filter="url(#wobble2)"><rect x="20" y="18" width="280" height="118" rx="3" class="fl-note" transform="rotate(-1.2 160 77)"/></g>
      ${txt(160, 52, 'SEHEN ≠ MESSEN', 'svt stampy red', 'text-anchor="middle" font-size="22"')}
      ${txt(34, 86, 'Sehen: Licht, das gleichzeitig ankommt', 'svt')}
      ${txt(34, 110, 'Messen: gleichzeitig vor Ort markiert', 'svt ink')}
      ${spr('w6photo', 264, 24, 2)}
      ${txt(20, 164, 'Bonus: Kugel wirkt rund, Sterne rücken nach vorne.', 'svt tiny')}
    `)
  };

  const PANELS = [
    { s: 'title', cap: 'Einstein hat eine neue **Kamera**. Zweistein fliegt mit seinem **Lampenstab** direkt auf ihn zu: $v = 0{,}6\\,c$, der Stab ist 4 Lichtsekunden (Ls) lang, steht **quer** zur Flugrichtung und trägt fünf Lampen.',
      say: { who: 'Zweistein', sprite: 'prof', over: ZWO, html: 'Mach ein Foto, Einstein! Dann sieht man endlich die Längenkontraktion!' } },
    { s: 'past', cap: 'Mitschrift (IMG_45843): „Alles, was man sieht, ist in der Vergangenheit passiert. Je weiter etwas weg ist, desto weiter in der Vergangenheit.“ Licht braucht für die Strecke $s$ die Zeit $t = \\frac{s}{c}$.',
      q: { q: 'Die Sonne ist etwa $1{,}5·10^{8}\\,\\text{km}$ von der Erde entfernt, Licht legt $3·10^{5}\\,\\text{km}$ pro Sekunde zurück. Wie alt ist das Bild der Sonne, das du gerade siehst?',
        opts: [
          { t: 'Etwa 8 min 20 s, so lange war ihr Licht unterwegs.', ok: true, why: '$t = \\frac{s}{c} = \\frac{1{,}5·10^{8}\\,\\text{km}}{3·10^{5}\\,\\text{km/s}} = 500\\,\\text{s} ≈ 8\\,\\text{min}\\,20\\,\\text{s}$. Du siehst die Sonne so, wie sie vor gut 8 Minuten war.' },
          { t: 'Es ist ganz aktuell, Licht braucht ja praktisch keine Zeit.', why: 'Licht ist schnell, aber nicht unendlich schnell. Für $1{,}5·10^{8}$ km braucht es $500$ s.' },
          { t: 'Etwa 1,3 Sekunden, genauso wie beim Licht vom Mond.', why: '1,3 s braucht das Licht vom **Mond** (rund $384\\,000$ km). Die Sonne ist ungefähr 400-mal weiter weg.' }
        ], hint: 'Zeit = Weg durch Geschwindigkeit: $t = s/c$.' } },
    { s: 'photo', cap: 'Ein Foto sammelt Licht, das **im selben Moment** bei der Kamera ankommt. Von den Enden des Stabs ist der Weg zur Kamera länger als von der Mitte.',
      q: { q: 'Einsteins Foto enthält Licht von der Mitte und von einem Ende des Stabs, das **gleichzeitig** bei der Kamera ankommt. Der Weg vom Ende zur Kamera ist länger als der von der Mitte. Welches Licht wurde früher losgeschickt?',
        opts: [
          { t: 'Das Licht vom Ende, weil es für den längeren Weg länger braucht.', ok: true, why: 'Gleiche Ankunft, längerer Weg ⇒ früherer Start. Auf einem Foto stammen die Lichtpunkte aus **verschiedenen Zeiten**.' },
          { t: 'Das Licht von der Mitte, weil die Mitte näher bei der Kamera ist.', why: 'Gerade weil die Mitte näher ist, braucht ihr Licht weniger Zeit. Es darf später losfliegen und kommt trotzdem gleichzeitig an.' },
          { t: 'Beide zugleich, denn sie kommen ja auch zugleich an.', why: 'Gleichzeitig ankommen heißt nicht gleichzeitig losfliegen: Die Wege sind verschieden lang.' }
        ], hint: 'Gleiche Ankunftszeit, verschieden lange Wege.' } },
    { s: 'ghosts', cap: 'Als das Licht losflog, war der Stab **weiter weg**, er fliegt ja auf Einstein zu. Exakt gerechnet: Das Licht der Mitte flog vor $5{,}0$ s los, das der Enden schon vor $5{,}9$ s, als der Stab noch weiter hinten war.',
      q: { q: 'Zweisteins Stab fliegt quer zu seiner Länge direkt auf die Kamera zu. Das Licht von den Stabenden wurde früher losgeschickt als das Licht von der Mitte. Wo erscheinen die Enden deshalb auf dem Foto?',
        opts: [
          { t: 'Weiter weg als die Mitte: Damals war der Stab weiter hinten.', ok: true, why: 'Der Stab kommt näher. Je früher ein Lichtpunkt losflog, desto weiter weg war der Stab da. Die Enden erscheinen **nach hinten gebogen**.' },
          { t: 'Näher als die Mitte, weil ihr Licht schon länger zur Kamera unterwegs ist.', why: 'Länger unterwegs heißt früher losgeschickt, also zu einer Zeit, als der Stab **weiter weg** war, nicht näher.' },
          { t: 'Auf einer geraden Linie mit der Mitte, der Stab ist ja gerade.', why: 'Gemessen ist er gerade. Das Foto zeigt aber, wo die Lampen **beim Aussenden** waren, und das war für die Enden weiter hinten.' }
        ], hint: 'Wo war ein Stab, der auf dich zufliegt, vor ein paar Sekunden?' } },
    { s: 'hyper', cap: 'Für alle Punkte exakt ausgerechnet, liegen die Lichtpunkte auf einer **Hyperbel**. Die Mitschrift nennt das „hyperbolischer Stab: sehen“ und stellt „Stab: beobachten“ gegenüber. **Beobachten** heißt hier **messen**.',
      q: { q: 'Das Foto zeigt Zweisteins quer anfliegenden Stab als Hyperbel. Wie liegt der Stab **gemessen** in Einsteins Inertialsystem im Moment des Fotos, wenn man alle Lampenorte zur selben Zeit markiert?',
        opts: [
          { t: 'Gerade: Alle fünf Lampen sind in diesem Moment 2 Ls entfernt.', ok: true, why: 'Gemessen heißt: alle Orte zur selben Zeit im eigenen System markieren. Dann liegen alle Punkte beim selben Abstand: gerade.' },
          { t: 'Genauso gebogen wie auf dem Foto, nur etwas schwächer.', why: 'Die Biegung kommt nur von den verschiedenen Aussendezeiten. Markiert man alle Punkte zur selben Zeit, gibt es keine Biegung.' },
          { t: 'Gerade, aber kürzer als 4 Ls, weil er sich ja bewegt.', why: 'Kontrahiert wird nur in Bewegungsrichtung. Der Stab steht quer dazu und bleibt gemessen 4 Ls lang.' }
        ], hint: 'Messen heißt: alle Orte zur selben Zeit im eigenen System markieren.' } },
    { s: 'stages', cap: 'Vier Stufen beim Anflug, exakt berechnet (Vorbild ist die Skizze der Mitschrift): Gemessen bleibt der Stab immer gerade (blau). Das gesehene Bild (violett) biegt sich von Stufe zu Stufe stärker.',
      q: { q: 'Zweisteins Stab fliegt mit $0{,}6\\,c$ immer näher an die Kamera heran: gemessen erst 2 Ls, dann 1 Ls, 0,5 Ls und 0,2 Ls entfernt. Was passiert dabei mit der Biegung des gesehenen Bildes?',
        opts: [
          { t: 'Sie wird stärker: Die Enden bleiben immer weiter zurück.', ok: true, why: 'Genau. Je näher der Stab, desto größer ist der Umweg zu den Enden im Vergleich zum Weg zur Mitte. Ganz nah wird die Hyperbel fast zu einem Knick.' },
          { t: 'Sie wird schwächer, bis der Stab ganz nah wieder gerade aussieht.', why: 'Umgekehrt: Ganz nah ist der Unterschied zwischen dem Weg zur Mitte und dem Weg zu den Enden am größten.' },
          { t: 'Sie bleibt gleich, nur das ganze Bild rückt näher heran.', why: 'Schau auf die vier Stufen: Die Biegung wächst von Stufe zu Stufe (exakt berechnet).' }
        ], hint: 'Vergleich die Stufen 1 und 4 im Bild.' } },
    { s: 'notLC', cap: 'Zweistein jubelt: „Na bitte, die Längenkontraktion!“ Prof. Gamma bremst ihn: Der Stab steht **quer** zur Flugrichtung, und Längenkontraktion gibt es nur **in Bewegungsrichtung** (Welt 2).',
      say: { who: 'Prof. Gamma', sprite: 'prof', html: 'Die Biegung kommt vom Licht, nicht vom Stab.' },
      q: { q: 'Zweistein behauptet: „Die Biegung auf dem Foto ist die Längenkontraktion!“ Sein Stab steht quer zur Flugrichtung. Hat er recht?',
        opts: [
          { t: 'Nein: Quer zu $v$ wird nicht kontrahiert; die Biegung ist ein Laufzeiteffekt.', ok: true, why: 'Genau. Längenkontraktion gibt es nur in Bewegungsrichtung (Welt 2). Die Biegung entsteht, weil das Licht von den Enden früher losgeflogen ist.' },
          { t: 'Ja: Die Enden werden in Flugrichtung kontrahiert und biegen sich deshalb nach hinten.', why: 'Kontraktion verkürzt längs der Bewegung, sie biegt nichts. Und der Stab selbst steht quer zur Bewegung, er wird gar nicht kontrahiert.' },
          { t: 'Ja: Auf einem Foto sieht man die Längenkontraktion direkt.', why: 'Ein Foto zeigt Licht aus verschiedenen Zeiten. Die Längenkontraktion ist eine Messung mit gleichzeitigen Markierungen und ist auf Fotos nicht direkt zu sehen.' }
        ], hint: 'In welche Richtung wirkt die Längenkontraktion?' } },
    { s: 'measure', cap: '**Messen** heißt: Orte **gleichzeitig** im eigenen Inertialsystem markieren, mit synchronisierten Uhren direkt vor Ort (Welt 2 und 3). **Sehen** heißt: Licht, das **gleichzeitig ankommt**. Zwei verschiedene „gleichzeitig“!',
      q: { q: 'Was stimmt über die Längenkontraktion aus Welt 2?',
        opts: [
          { t: 'Sie ist eine Messung, keine Täuschung. Das Aussehen ist ein zusätzlicher Effekt.', ok: true, why: 'Genau. Gemessen wird mit gleichzeitigen Markierungen im eigenen Inertialsystem. Wie etwas aussieht, hängt zusätzlich von den Lichtlaufzeiten ab.' },
          { t: 'Sie ist nur eine optische Täuschung, die durch die verschiedenen Lichtlaufzeiten entsteht.', why: 'Nein: Gleichzeitig gesetzte Marken haben wirklich den Abstand $L_0/γ$ (Welt 4: „Messen ≠ sehen“). Die Laufzeiteffekte kommen erst beim Sehen dazu.' },
          { t: 'Man sieht sie auf jedem Foto direkt, ganz ohne Rechnung.', why: 'Ein Foto mischt Licht aus verschiedenen Zeiten. Was man sieht, ist nicht direkt die gemessene Länge.' }
        ], hint: 'Messen: gleichzeitig markiert. Sehen: gleichzeitig angekommen.' } },
    { s: 'race', cap: 'Neues Rennen: Zweistein fliegt mit $0{,}8\\,c$ direkt auf Einstein zu, von **Boje 1** (10 Lichtjahre entfernt) bis **Boje 2** (2 Lj entfernt). Gemessen braucht er $\\frac{8\\,\\text{Lj}}{0{,}8\\,c} = 10$ Jahre. Bei jeder Boje blitzt seine Lampe.',
      q: { q: 'Zweistein fliegt mit $0{,}8\\,c$ direkt auf Einstein zu, von Boje 1 (10 Lj entfernt, Blitz bei $t = 0$) bis Boje 2 (2 Lj entfernt). Für die 8 Lj braucht er gemessen 10 Jahre, bei Boje 2 blitzt es wieder. Wie viel Zeit liegt zwischen den **Ankünften** der beiden Blitze bei Einstein?',
        opts: [
          { t: '2 Jahre', ok: true, why: 'Blitz 1 startet bei $t = 0$ und braucht 10 Jahre: Ankunft bei 10 J. Blitz 2 startet bei 10 J und braucht nur 2 Jahre: Ankunft bei 12 J. Dazwischen liegen 2 Jahre.' },
          { t: '10 Jahre, die Flugdauer', why: 'Gemessen dauert der Flug 10 Jahre. Aber der zweite Blitz hat einen 8 Lj kürzeren Weg und kommt darum 8 Jahre früher an, als man denkt.' },
          { t: '12 Jahre', why: '12 Jahre ist die Ankunftszeit des zweiten Blitzes. Gefragt ist der Abstand der beiden Ankünfte: $12 − 10 = 2$ Jahre.' }
        ], hint: 'Ankunft = Zeitpunkt des Blitzes + Laufzeit des Lichts.' } },
    { s: 'fourc', cap: 'Einstein **sieht** Zweistein in 2 Jahren 8 Lj näher kommen: scheinbar $4\\,c$! Allgemein gilt bei Annäherung $v_{schein} = \\frac{v}{1 − v/c} = \\frac{0{,}8\\,c}{0{,}2} = 4\\,c$.',
      say: { who: 'Einstein', sprite: 'einstein', html: 'Gesehen $4\\,c$, gemessen $0{,}8\\,c$. Ich glaube meinen Bojen, nicht meinen Augen.' },
      q: { q: 'Einstein sieht Zweistein in 2 Jahren 8 Lichtjahre näher kommen, also scheinbar mit $4\\,c$. Gemessen fliegt Zweistein mit $0{,}8\\,c$. Ist er schneller als das Licht?',
        opts: [
          { t: 'Nein: Nur die Ankunftszeiten sind gestaucht, ein Laufzeiteffekt.', ok: true, why: '$v_{schein} = \\frac{v}{1 − v/c} = \\frac{0{,}8\\,c}{0{,}2} = 4\\,c$. Jeder Blitz hat einen kürzeren Weg als der vorige, darum kommen sie dichter an. Nichts bewegt sich schneller als Licht.' },
          { t: 'Ja: Er legt 8 Lj in 2 Jahren zurück, also ist er schneller als Licht.', why: 'Die 2 Jahre sind nur die **gesehene** Dauer. Gemessen braucht er für die 8 Lj 10 Jahre, also $0{,}8\\,c$. Die $4\\,c$ sind scheinbar, die Relativitätstheorie ist nicht widerlegt.' },
          { t: 'Ja, aber nur so lange, wie Einstein ihm zusieht.', why: 'Schneller als Licht ist er nie. Einstein sieht nur gestauchte Ankunftszeiten.' }
        ], hint: 'Vergleich gesehene und gemessene Dauer.' } },
    { s: 'clock', cap: 'Und Zweisteins Borduhr? **Gemessen** geht sie langsamer: $γ = \\frac{5}{3}$ (Welt 2). **Gesehen** kommen ihre Ticks gestaucht an, Faktor $1 − 0{,}8 = 0{,}2$. Zusammen: $\\frac{5}{3}·0{,}2 = \\frac{1}{3}$. Kennst du aus Welt 4: Im Anflug kommen 3 Geburtstagsgrüße pro Jahr an.',
      q: { q: 'Zweistein fliegt mit $0{,}8\\,c$ ($γ = \\frac{5}{3}$) direkt auf Einstein zu. Gemessen geht seine Borduhr langsamer. Wie **sieht** Einstein die Borduhr gehen, verglichen mit seiner eigenen Uhr?',
        opts: [
          { t: '3-mal so schnell wie seine eigene', ok: true, why: 'Gemessen dauert ein Bordjahr $\\frac{5}{3}$ Erdjahre. Beim Anflug kommen die Bilder um den Faktor $1 − 0{,}8 = 0{,}2$ gestaucht an: $\\frac{5}{3}·0{,}2 = \\frac{1}{3}$ Jahr. Einstein sieht ein Bordjahr in 4 Monaten vergehen.' },
          { t: 'Langsamer, um den Faktor $γ$', why: 'So läuft sie **gemessen** (Zeitdilatation). Beim Sehen kommt die Laufzeit dazu: Beim Anflug werden die Ankünfte gestaucht, und das überwiegt.' },
          { t: 'Genau gleich schnell wie seine eigene', why: 'Weder gemessen noch gesehen: Gemessen geht sie langsamer, gesehen beim Anflug schneller.' }
        ], hint: 'Erst messen ($γ$), dann sehen (mal $1 − v/c$).' } },
    { s: 'summary', cap: 'Der rote Faden dieser Welt: **Sehen ≠ Messen.** Und als Bonus wartet noch mehr: Eine Kugel wirkt trotz Kontraktion rund, und durchs Bullauge rücken die Sterne nach vorne.',
      say: { who: 'Einstein', sprite: 'einstein', html: 'Mein Foto ist ein Foto aus der Vergangenheit. Jeder Lichtpunkt aus einer anderen.' },
      q: { q: 'Welcher Satz fasst „Sehen ≠ Messen“ richtig zusammen?',
        opts: [
          { t: 'Gemessen wird gleichzeitig markiert, gesehen wird gleichzeitig Angekommenes.', ok: true, why: 'Genau. Zwei verschiedene „gleichzeitig“: gleichzeitig vor Ort markiert (Messung) gegen gleichzeitig beim Auge angekommen (Sehen).' },
          { t: 'Was ich sehe, passiert genau jetzt, darum ist Sehen dasselbe wie Messen.', why: 'Was du siehst, ist in der Vergangenheit passiert (IMG_45843): je weiter weg, desto früher.' },
          { t: 'Sehen und Messen unterscheiden sich nur bei Sternen in Lichtjahren Entfernung.', why: 'Auch Zweisteins Stab, nur Lichtsekunden entfernt, sieht gebogen aus. Entscheidend ist, dass das Licht verschieden lange unterwegs ist, während sich das Objekt bewegt.' }
        ], hint: 'Welches „gleichzeitig“ gehört zum Messen, welches zum Sehen?' } }
  ];

  registerMode('w6', 'comic', (root, ctx) => {
    let idx = 0, mistakes = 0;
    const solved = new Set();
    const tries = {};
    const saved = Store.data.parts['w6/comic'] || {};
    if (Number.isInteger(saved.page) && saved.page > 0 && saved.page < PANELS.length && !ctx.done()) idx = saved.page;
    if (Number.isFinite(saved.mistakes)) mistakes = saved.mistakes;
    if (Array.isArray(saved.solved)) saved.solved.forEach(i => { if (Number.isInteger(i) && i >= 0 && i < PANELS.length) solved.add(i); });
    if (saved.tries && typeof saved.tries === 'object') Object.assign(tries, saved.tries);

    const stage = h('div', { class: 'comic w6-comic' });
    const nav = h('div', { class: 'comic-nav' });
    const prev = h('button', { class: 'btn', 'aria-label': 'Vorheriges Bild' }, '←');
    const next = h('button', { class: 'btn primary', 'aria-label': 'Nächstes Bild' }, 'Weiter →');
    const count = h('div', { class: 'comic-count pixel' });
    nav.append(prev, count, next);
    root.append(stage, nav, h('p', { class: 'kbd-hint center' }, 'Tippen oder Pfeiltasten.'));

    function persist() {
      Store.data.parts['w6/comic'] = { page: idx, solved: [...solved], mistakes, tries };
      Store.save();
    }
    const sayEl = say => (say ? profSays(say.html, { scale: 2, who: say.who, sprite: say.sprite, over: say.over }) : null);

    function show(dir = 0) {
      const P = PANELS[idx];
      ctx.setHelp({ task: plain(P.cap), answer: '', feedback: '', values: { Bild: `${idx + 1} von ${PANELS.length}` } });
      stage.innerHTML = '';
      const panel = h('article', { class: 'panel' + (dir ? (dir > 0 ? ' in-r' : ' in-l') : '') },
        h('div', { class: 'cap', html: rich(P.cap) }),
        h('div', { class: 'scene', html: SCENES[P.s]() }),
        sayEl(P.say));
      if (P.q) {
        const qWrap = h('div', { class: 'cq' });
        const def = Object.assign({ type: 'mcq', label: 'Vorhersage' }, P.q);
        if (solved.has(idx)) qWrap.append(K.doneCard(def, { tries: tries[idx] || [] }));
        else {
          let card = null;
          card = mcq(Object.assign({}, def, {
            compact: true,
            onDone: (first, m) => {
              mistakes += m; solved.add(idx);
              tries[idx] = card && card._ask ? card._ask.tries.map(t => ({ t: plain(t.t).slice(0, 160), ok: t.ok })) : [];
              persist(); updateNav();
            }
          }));
          qWrap.append(card);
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
      next.disabled = !!blocked;
      next.textContent = idx === PANELS.length - 1 ? 'Comic abschließen' : (blocked ? 'Erst Frage lösen' : 'Weiter →');
    }
    function go(d) {
      if (d > 0) {
        if (next.disabled) return;
        if (idx === PANELS.length - 1) {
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
      if (e.target.closest && e.target.closest('input, textarea')) return;
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    document.addEventListener('keydown', onKey);
    show(0);
    return () => document.removeEventListener('keydown', onKey);
  });
})();
