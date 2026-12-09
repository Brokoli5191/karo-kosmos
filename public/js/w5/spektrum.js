'use strict';
/* =====================================================================
   Welt 5 · Modus 6: Spektrallinien-Detektiv
   Verschobene Spektren lesen: Laborspektrum gegen Stern/Galaxie, mit Lupe.
   Fünf Fälle mit Zufallszahlen (physics.js): Stern, Galaxie (mehrere Linien,
   gleiches z), Doppelstern, Andromeda (echt: ca. 300 km/s auf uns zu),
   Zweisteins Laser bei großem v (exakte Formel statt z ≈ v/c).
   Ruhewellenlängen (Luft): Hα 656,3 · Hβ 486,1 · Hγ 434,0 · Na-D 589,0 ·
   Ca II K 393,4 · Ca II H 396,8 nm.
   ===================================================================== */
(() => {
  const D = KKDop, L = D.LINES, CK = D.C_KMS;
  const n2 = x => fmt(x, 2);

  /* ---------- Spektrograph (SVG) ---------- */
  let gid = 0;
  /** rows: [{ title, lines: [{ nm, name }] }] – Streifen untereinander, gleiche Skala */
  function specSvg({ lo, hi, rows, ticks = 50, unit = 'nm', zoom = false, arrows = [], band = null, note = '' }) {
    const x0 = 14, w = 292, hS = zoom ? 24 : 18, gap = zoom ? 30 : 26;
    let y = 22, out = '';
    const X = nm => x0 + (nm - lo) / (hi - lo) * w;
    for (const R of rows) {
      out += `<text x="${x0}" y="${y - 5}" class="cap" style="paint-order:stroke;stroke:var(--paper);stroke-width:3px;stroke-linejoin:round">${esc(R.title)}</text>`;
      const id = 'w5s' + (++gid);
      const strip = W5Kit.specStrip({ x: x0, y, w, hgt: hS, lo, hi, id, lines: R.lines, labels: !!R.labels });
      out += strip.svg;
      y += hS + gap + (R.labels ? 8 : 0);
    }
    // Skala
    const yT = y - gap + 4;
    const first = Math.ceil(lo / ticks) * ticks;
    for (let t = first; t <= hi + 1e-9; t += ticks) {
      const xx = X(t);
      out += `<line x1="${xx.toFixed(1)}" y1="${yT}" x2="${xx.toFixed(1)}" y2="${yT + 5}" class="st-text" stroke-width="1"/><text x="${xx.toFixed(1)}" y="${yT + 16}" class="svt tiny" text-anchor="middle">${fmt(t, ticks < 1 ? 1 : 0)}</text>`;
    }
    out += `<text x="${x0 + w}" y="${yT + 28}" class="svt tiny" text-anchor="end">Wellenlänge in ${unit}</text>`;
    if (band) out = `<rect x="${X(band[0]).toFixed(1)}" y="22" width="${(X(band[1]) - X(band[0])).toFixed(1)}" height="${yT - 22}" fill="none" class="st-acc" stroke-dasharray="4 3"/>` + out + `<text x="${((X(band[0]) + X(band[1])) / 2).toFixed(1)}" y="${yT + 28}" class="svt tiny acc" text-anchor="middle">sichtbar</text>`;
    for (const A of arrows) out += W5Kit.arrow(X(A.from), A.y, X(A.to), A.y, 'st-red');
    if (note) out += `<text x="${x0}" y="${yT + 28}" class="svt tiny">${note}</text>`;
    const H = yT + 36;
    return `<svg viewBox="0 0 320 ${H}" role="img" aria-hidden="true">${out}</svg>`;
  }
  const fig = (...svgs) => h('div', { class: 'w5-spec stack-s', html: svgs.join('') });
  /* Ca II K und H liegen nur 3,4 nm auseinander: ein gemeinsames Etikett */
  const LAB_LINES = [{ nm: L.CaK.nm, name: '' }, { nm: L.CaH.nm, name: 'Ca' }, { nm: L.Hg.nm, name: 'Hγ' }, { nm: L.Hb.nm, name: 'Hβ' }, { nm: L.NaD.nm, name: 'Na' }, { nm: L.Ha.nm, name: 'Hα' }];

  /* ---------- Fälle → Fragen ---------- */
  function dirOpts(away, ctxWho) {
    return [
      { t: `${ctxWho} entfernt sich von uns: Die Linie liegt bei größerer Wellenlänge als im Labor, das ist Rotverschiebung.`, ok: away, why: away ? 'Richtig: $λ\' > λ$, die Linie ist zum roten Ende verschoben – die Quelle entfernt sich.' : 'Bei Rotverschiebung wäre $λ\'$ größer als im Labor. Hier ist $λ\'$ kleiner.' },
      { t: `${ctxWho} kommt auf uns zu: Die Linie liegt bei kleinerer Wellenlänge als im Labor, das ist Blauverschiebung.`, ok: !away, why: !away ? 'Richtig: $λ\' < λ$, die Linie ist zum blauen Ende verschoben – die Quelle kommt näher.' : 'Bei Blauverschiebung wäre $λ\'$ kleiner als im Labor. Hier ist $λ\'$ größer.' },
      { t: `${ctxWho} ist heißer, und die höhere Temperatur verschiebt die Linie im Spektrum.`, why: 'Die Lage einer Linie hängt vom Atom ab (Wasserstoff bleibt Wasserstoff), nicht von der Temperatur. Verschoben wird sie durch die Bewegung in Blickrichtung.' }
    ];
  }

  /* Fall 4: Andromeda hat feste Zahlen (physics.js). Ihre beiden Karten liegen darum als Daten hier: build() nimmt dieselben
     Objekte, der Wiederholungs-Pool (Welt 10) auch (m = Quellmodus). */
  const ANDROMEDA = (() => {
    const S4 = D.andromedaCase();
    const t4 = `Im Spektrum der Andromeda-Galaxie liegt die Hα-Linie bei $λ' = ${n2(S4.lamObs)}$ nm, im Labor bei $656{,}3$ nm.`;
    const pre = () => fig(specSvg({ lo: 654.8, hi: 657.8, zoom: true, ticks: .5, rows: [{ title: 'Labor, Hα', lines: [{ nm: 656.3 }] }, { title: 'Andromeda, Hα', lines: [{ nm: S4.lamObs }] }], arrows: [{ from: 656.3, to: S4.lamObs, y: 56 }] }));
    return [
      { kind: 'mcq', m: 'spektrum', label: 'Fall 4 · Richtung', q: `${t4} Kommt Andromeda auf uns zu, oder entfernt sie sich?`, pre, opts: dirOpts(false, 'Andromeda'), hint: 'Ist $λ\'$ größer oder kleiner als im Labor?' },
      { kind: 'num', m: 'spektrum', label: 'Fall 4 · Geschwindigkeit', q: `${t4} Andromeda kommt auf uns zu. Wie schnell? Gib den Betrag in km/s an ($c = 3·10^5$ km/s).`, pre, unit: 'km/s', answer: S4.answer, rel: .02,
        checks: [
          { test: x => Math.abs(x + S4.answer) <= S4.answer * .02, msg: 'Gefragt ist der Betrag. Die Richtung (auf uns zu) steckt im negativen $Δλ$.' },
          { test: x => Math.abs(x - .66 * CK) <= 4000, msg: 'Die Division durch $λ = 656{,}3$ nm fehlt.' }
        ], hint: '$Δλ = λ\' − λ$, dann $|v| ≈ \\frac{|Δλ|}{λ}·c$.',
        solution: `$Δλ = 655{,}64\\,\\text{nm} − 656{,}3\\,\\text{nm} = −0{,}66$ nm. $|v| ≈ \\frac{|Δλ|}{λ}·c = \\frac{0{,}66}{656{,}3}·3·10^5\\,\\text{km/s} ≈ ${fmt(S4.answer, 0)}\\,\\text{km/s}$`,
        explain: 'Andromeda ist eine der wenigen Galaxien mit **Blauverschiebung**: Sie kommt mit rund 300 km/s auf uns zu. **Bonus:** In einigen Milliarden Jahren werden Milchstraße und Andromeda wohl verschmelzen.' }
    ];
  })();

  function build(cases) {
    const [S1, S2, S3, , S5] = cases; // Fall 4 (Andromeda) ist fest: ANDROMEDA
    const steps = [];
    /* Fall 1: Stern */
    {
      const lo = 654.3, hi = 658.3;
      const t1 = `Im Spektrum eines Sterns liegt die Wasserstofflinie Hα bei $λ' = ${n2(S1.lamObs)}$ nm. Im Labor (ruhende Quelle) liegt sie bei $λ = 656{,}3$ nm.`;
      const pre = () => fig(
        specSvg({ lo: 400, hi: 700, rows: [{ title: 'Labor (Quelle ruht)', lines: LAB_LINES.filter(l => l.nm > 400) }, { title: 'Stern (Übersicht)', lines: LAB_LINES.filter(l => l.nm > 400).map(l => ({ nm: l.nm * (1 + S1.dl / 656.3) })) }] }),
        specSvg({ lo, hi, zoom: true, ticks: 1, rows: [{ title: 'Lupe: Labor, Hα', lines: [{ nm: 656.3 }] }, { title: 'Lupe: Stern, Hα', lines: [{ nm: S1.lamObs }] }], arrows: [{ from: 656.3, to: S1.lamObs, y: 56 }] }));
      steps.push({ kind: 'mcq', label: 'Fall 1 · Richtung', q: `${t1} Kommt der Stern auf uns zu, oder entfernt er sich?`, pre, opts: dirOpts(S1.away, 'Der Stern'), hint: 'Rot = größere Wellenlänge, Blau = kleinere.' });
      steps.push({ kind: 'num', label: 'Fall 1 · Geschwindigkeit', q: `${t1} Wie schnell bewegt sich der Stern in Blickrichtung? Gib den Betrag in km/s an ($c = 3·10^5$ km/s).`, pre, unit: 'km/s', answer: S1.answer, rel: .02,
        checks: [
          { test: x => Math.abs(x + S1.answer) <= S1.answer * .02, msg: 'Gefragt ist der Betrag. Die Richtung hast du schon bestimmt.' },
          { test: x => Math.abs(x - Math.abs(S1.dl) * CK) <= Math.abs(S1.dl) * CK * .03, msg: 'Die Division durch $λ = 656{,}3$ nm fehlt: $z = \\frac{Δλ}{λ}$.' },
          { test: x => Math.abs(x - S1.answer * 1000) <= S1.answer * 20, msg: 'Das ist m/s. Gefragt ist km/s, oder schreib „m/s“ dazu.' }
        ], hint: '$|z| = \\frac{|Δλ|}{λ}$ mit $Δλ = λ\' − λ$, dann $|v| ≈ |z|·c$.',
        solution: `$Δλ = ${n2(S1.lamObs)}\\,\\text{nm} − 656{,}3\\,\\text{nm} = ${n2(S1.dl).replace('-', '−')}$ nm. $|v| ≈ \\frac{|Δλ|}{λ}·c = \\frac{${n2(Math.abs(S1.dl))}}{656{,}3}·3·10^5\\,\\text{km/s} ≈ ${fmt(S1.answer, 0)}\\,\\text{km/s}$` });
    }
    /* Fall 2: Galaxie */
    {
      const t2 = `Im Spektrum einer Galaxie liegt die Calciumlinie Ca II K bei $λ' = ${n2(S2.lamK)}$ nm, im Labor bei $λ = 393{,}4$ nm. Auch die anderen Linien sind verschoben.`;
      const pre = () => fig(specSvg({ lo: 380, hi: 700, rows: [
        { title: 'Labor (Quelle ruht)', lines: LAB_LINES, labels: true },
        { title: 'Galaxie', lines: LAB_LINES.map(l => ({ nm: l.nm * (1 + S2.z) })) }], ticks: 50 }));
      steps.push({ kind: 'num', label: 'Fall 2 · Rotverschiebung', q: `${t2} Berechne die Rotverschiebung $z = \\frac{Δλ}{λ}$ aus der Ca-II-K-Linie.`, pre, unit: '', answer: S2.z, rel: .02,
        checks: [
          { test: x => Math.abs(x - S2.dlK) <= S2.dlK * .03, msg: 'Das ist $Δλ$ in nm. $z$ ist $Δλ$ geteilt durch die Laborwellenlänge $393{,}4$ nm.' },
          { test: x => x < S2.z * .98 && Math.abs(x - S2.dlK / S2.lamK) <= S2.z * .015, msg: 'Fast: Geteilt wird durch die Laborwellenlänge $λ = 393{,}4$ nm, nicht durch $λ\'$.' },
          { test: x => x > 1, msg: 'Viel zu groß: $z = \\frac{Δλ}{λ}$ ist hier eine kleine Zahl.' }
        ], hint: '$Δλ = λ\' − λ$, dann durch die Laborwellenlänge $λ = 393{,}4$ nm teilen.',
        solution: `$Δλ = ${n2(S2.lamK)}\\,\\text{nm} − 393{,}4\\,\\text{nm} = ${n2(S2.dlK)}$ nm. $z = \\frac{Δλ}{λ} = \\frac{${n2(S2.dlK)}}{393{,}4} ≈ ${fmtSig(S2.z, 3)}$` });
      steps.push({ kind: 'num', label: 'Fall 2 · Andere Linie', q: `${t2} Die Rotverschiebung ist $z ≈ ${fmtSig(S2.z, 3)}$. Um wie viele nm ist die rote Wasserstofflinie Hα (Labor: $656{,}3$ nm) im Spektrum dieser Galaxie verschoben?`, pre, unit: 'nm', answer: S2.dlHa, rel: .02,
        checks: [
          { test: x => Math.abs(x - S2.dlK) <= .05, msg: 'Das ist die Verschiebung der Ca-Linie. Alle Linien werden um **denselben Faktor** $1 + z$ gestreckt, nicht um gleich viele nm: $Δλ = z·λ$, bei Hα also mehr.' },
          { test: x => Math.abs(x - (656.3 + S2.dlHa)) <= 1, msg: 'Das ist die neue Lage der Linie. Gefragt ist nur die Verschiebung $Δλ$.' }
        ], hint: '$Δλ = z·λ$ mit demselben $z$, aber $λ = 656{,}3$ nm.',
        solution: `$Δλ = z·λ ≈ ${fmtSig(S2.z, 3)}·656{,}3\\,\\text{nm} ≈ ${n2(S2.dlHa)}\\,\\text{nm}$`,
        explain: '**Alle Linien um denselben Faktor:** $λ\' = λ·(1 + z)$. Darum wandert eine rote Linie in nm weiter als eine blaue.' });
      steps.push({ kind: 'num', label: 'Fall 2 · Geschwindigkeit', q: `${t2} Die Rotverschiebung ist $z ≈ ${fmtSig(S2.z, 3)}$. Mit welcher Geschwindigkeit entfernt sich die Galaxie von uns? Rechne mit $v ≈ z·c$ ($c = 3·10^5$ km/s) und gib $v$ in km/s an.`, pre, unit: 'km/s', answer: S2.v, rel: .02,
        checks: [
          { test: x => Math.abs(x - S2.v * 1000) <= S2.v * 20, msg: 'Das ist m/s. Gefragt ist km/s, oder schreib „m/s“ dazu.' },
          { test: x => x > 0 && x < 1, msg: 'Das ist $z$. Gesucht ist $v ≈ z·c$.' }
        ], hint: '$v ≈ z·c$ mit $c = 3·10^5$ km/s.',
        solution: `$v ≈ z·c ≈ ${fmtSig(S2.z, 3)}·3·10^5\\,\\text{km/s} ≈ ${fmt(S2.v, 0)}\\,\\text{km/s}$`,
        explain: '**Bonus:** Bei Galaxien kommt die Rotverschiebung von der **Ausdehnung des Raums**: Während das Licht unterwegs ist, wird seine Wellenlänge mit dem Raum gestreckt. Für kleine $z$ rechnet man trotzdem $v ≈ z·c$ (Fluchtgeschwindigkeit, Hubble: $v = H_0·d$ mit $H_0 ≈ 70$ km/s pro Megaparsec).' });
    }
    /* Fall 3: Doppelstern */
    {
      const t3 = `Die Hα-Linie (Labor: $656{,}3$ nm) eines Sterns pendelt mit einer Periode von ${S3.P} Tagen hin und her, zwischen $${n2(S3.lmin)}$ nm und $${n2(S3.lmax)}$ nm.`;
      const pre = () => fig(specSvg({ lo: 654.8, hi: 657.8, zoom: true, ticks: .5, rows: [
        { title: 'Labor, Hα', lines: [{ nm: 656.3 }] },
        { title: 'Stern, Messung 1', lines: [{ nm: S3.lmax }] },
        { title: `Stern, ${fmt(S3.P / 2, 1)} Tage später`, lines: [{ nm: S3.lmin }] }] }));
      steps.push({ kind: 'mcq', label: 'Fall 3 · Deutung', q: `${t3} Was bedeutet das periodische Pendeln der Linie?`, pre,
        opts: [
          { t: 'Er umkreist einen Begleiter und kommt abwechselnd näher und weg.', ok: true, why: `Genau, ein spektroskopischer Doppelstern: Bei $${n2(S3.lmax)}$ nm entfernt er sich gerade, bei $${n2(S3.lmin)}$ nm kommt er näher. Die Periode ist die Umlaufzeit.` },
          { t: 'Er wird abwechselnd heißer und kühler, das verschiebt die Linie.', why: 'Die Temperatur verschiebt keine Spektrallinien. Die Linie pendelt, weil sich die Geschwindigkeit in Blickrichtung periodisch ändert.' },
          { t: 'Er fliegt immer schneller von uns weg, die Linie wandert davon.', why: 'Dann würde die Linie immer weiter nach Rot wandern, nicht hin und her pendeln.' }
        ], hint: 'Mal ist $λ\' > λ$, mal $λ\' < λ$. Was heißt das für die Bewegung?' });
      steps.push({ kind: 'num', label: 'Fall 3 · Geschwindigkeit in Blickrichtung', q: `${t3} Die Mitte des Pendelns liegt genau bei $656{,}3$ nm. Wie groß ist die größte Geschwindigkeit des Sterns in Blickrichtung? Gib sie in km/s an ($c = 3·10^5$ km/s).`, pre, unit: 'km/s', answer: S3.answer, rel: .02,
        checks: [
          { test: x => Math.abs(x - S3.full) <= S3.full * .02, msg: 'Das ist der Unterschied zwischen „ganz weg“ und „ganz her“, also $2·v$. Die größte Verschiebung von der Mitte ist nur die Hälfte.' },
          { test: x => Math.abs(x - S3.answer * 1000) <= S3.answer * 20, msg: 'Das ist m/s. Gefragt ist km/s.' }
        ], hint: 'Größte Verschiebung von der Mitte: $Δλ = λ_{max} − 656{,}3$ nm, dann $v ≈ \\frac{Δλ}{λ}·c$.',
        solution: `$Δλ = \\frac{λ_{max} − λ_{min}}{2} = \\frac{${n2(S3.lmax)} − ${n2(S3.lmin)}}{2}\\,\\text{nm} = ${fmt((S3.lmax - S3.lmin) / 2, 3)}$ nm. $v ≈ \\frac{Δλ}{λ}·c ≈ ${fmt(S3.answer, 0)}\\,\\text{km/s}$`,
        explain: '**Bonus:** Mit derselben Methode findet man Planeten bei anderen Sternen: Der Stern wackelt durch den Planeten nur mit einigen bis einigen zehn m/s hin und her. So wurde 1995 der erste Planet bei einem sonnenähnlichen Stern entdeckt (51 Pegasi b, Nobelpreis 2019 für Mayor und Queloz).' });
    }
    /* Fall 4: Andromeda (feste Karten, siehe ANDROMEDA) */
    steps.push(...ANDROMEDA);
    /* Fall 5: Zweisteins Laser, großes v */
    {
      const k = S5.k, lam = S5.lam0, lamO = S5.lamObs;
      const t5 = `Zweistein entfernt sich mit seinem Raumschiff (Gedankenexperiment) von der Erde und sendet Laserlicht, das im Raumschiff $λ = ${lam}$ nm hat. Einstein misst auf der Erde $λ' = ${fmt(lamO, 1)}$ nm.`;
      const hi5 = Math.max(1700, Math.ceil((lamO + 150) / 200) * 200);
      const pre = () => fig(specSvg({ lo: 300, hi: hi5, ticks: 200, band: [380, 750], rows: [{ title: 'Laserlinie im Raumschiff', lines: [{ nm: lam }] }, { title: 'bei Einstein gemessen', lines: [{ nm: lamO }] }], arrows: [{ from: lam, to: lamO, y: 48 }] }));
      steps.push({ kind: 'num', label: 'Fall 5 · Rotverschiebung', q: `${t5} Wie groß ist die Rotverschiebung $z = \\frac{Δλ}{λ}$?`, pre, unit: '', answer: S5.z, rel: .01,
        checks: [
          { test: x => Math.abs(x - k) <= k * .01, msg: 'Das ist $\\frac{λ\'}{λ} = 1 + z$. Gefragt ist $z = \\frac{λ\' − λ}{λ}$.' },
          { test: x => Math.abs(x - (lamO - lam)) <= 2, msg: 'Das ist $Δλ$ in nm. Noch durch $λ$ teilen.' }
        ], hint: '$z = \\frac{λ\' − λ}{λ}$.', solution: `$z = \\frac{λ' − λ}{λ} = \\frac{${fmt(lamO, 1)} − ${lam}}{${lam}} = ${fmt(S5.z, 2)}$` });
      steps.push({ kind: 'mcq', label: 'Fall 5 · Näherung?', q: `${t5} Die Rotverschiebung ist $z = ${fmt(S5.z, 2)}$. Darf man hier die Geschwindigkeit mit $v ≈ z·c$ ausrechnen?`, pre,
        opts: [
          { t: 'Nein, $z ≈ v/c$ gilt nur für $v ≪ c$, für große $v$ braucht man die exakte Formel.', ok: true, why: `Die Näherung $z ≈ v/c$ stammt aus kleinen Geschwindigkeiten. Hier gäbe sie $v ≈ ${fmt(S5.z, 2)}·c$${S5.z > 1 ? ', schneller als Licht' : S5.z === 1 ? ', also genau Lichtgeschwindigkeit, für ein Raumschiff unmöglich' : ''}. Exakt gilt $1 + z = \\sqrt{\\frac{1 + v/c}{1 − v/c}}$.` },
          { t: 'Ja, $z ≈ v/c$ gilt bei jeder Geschwindigkeit, auch nahe an der Lichtgeschwindigkeit.', why: 'Schon bei $v = 0{,}5·c$ ist exakt $z ≈ 0{,}73$, nicht $0{,}5$. Für große $v$ braucht man die exakte Formel.' },
          { t: 'Ja, aber nur, wenn sich die Quelle entfernt, beim Annähern gilt sie nicht.', why: 'Die Richtung ist nicht das Problem: Die Näherung gilt beim Nähern und beim Entfernen, aber nur für $v ≪ c$.' }
        ], hint: 'Wofür steht das „≈“ in $z ≈ v/c$?',
        after: 'Exakt gilt $1 + z = \\sqrt{\\frac{1 + v/c}{1 − v/c}}$. Für $v ≪ c$ ist das ungefähr $1 + \\frac{v}{c}$. Bei Sternen (einige 10 bis 100 km/s) ist der Unterschied winzig.' });
      steps.push({ kind: 'num', label: 'Fall 5 · Geschwindigkeit', q: `${t5} Umgestellt gilt für Licht exakt: $\\frac{v}{c} = \\frac{k^2 − 1}{k^2 + 1}$ mit $k = \\frac{λ'}{λ}$. Wie schnell entfernt sich Zweistein? Gib $v$ als Vielfaches von $c$ an.`, pre, unit: '$c$', answer: S5.beta, rel: .02,
        checks: [
          { test: x => Math.abs(x - S5.z) <= .01, msg: 'Das ist $z$, die Näherung $v ≈ z·c$ gilt hier nicht. Nimm die exakte Formel.' },
          { test: x => Math.abs(x - k) <= .01, msg: 'Das ist $k = \\frac{λ\'}{λ}$. Setz es in $\\frac{k^2 − 1}{k^2 + 1}$ ein.' },
          { test: x => Math.abs(x - (k - 1) / (k + 1)) <= .005, msg: 'Die Quadrate fehlen: $\\frac{k^2 − 1}{k^2 + 1}$.' }
        ], hint: 'Erst $k = \\frac{λ\'}{λ}$ ausrechnen, dann $k^2$ in $\\frac{k^2 − 1}{k^2 + 1}$ einsetzen.',
        solution: `$k = \\frac{λ'}{λ} = ${fmt(k, 2)}$. $\\frac{v}{c} = \\frac{k^2 − 1}{k^2 + 1} = \\frac{${fmt(k * k, 2)} − 1}{${fmt(k * k, 2)} + 1} ≈ ${fmt(S5.beta, 3)}$` });
    }
    return steps;
  }
  W5Data.spektrumBuild = build;

  /* Wiederholung (Welt 10): die Rechenfragen der Zufallsfälle als Generatoren (dieselben Fälle aus physics.js, dieselbe
     build(), gezogen wie im Modus), dazu die festen Andromeda-Karten. Die Auswahlfragen mit Zufallszahlen (Richtung bei
     Fall 1, Doppelstern, Näherung bei Fall 5) bleiben im Modus. */
  const GEN = { star: 'Fall 1 · Geschwindigkeit', galaxyZ: 'Fall 2 · Rotverschiebung', galaxyLine: 'Fall 2 · Andere Linie', galaxyV: 'Fall 2 · Geschwindigkeit',
    binary: 'Fall 3 · Geschwindigkeit in Blickrichtung', shipZ: 'Fall 5 · Rotverschiebung', shipV: 'Fall 5 · Geschwindigkeit' };
  const drawCase = label => () => build(D.spectrumCases(Math.floor(Math.random() * 1e9))).find(S => S.label === label);
  const POOL = W5Kit.poolOf(ANDROMEDA);
  POOL.num = POOL.num.concat(Object.entries(GEN).map(([key, label]) => ({ m: 'spektrum', key, gen: drawCase(label) })));
  if (typeof registerReview === 'function') registerReview('w5', POOL);

  registerMode('w5', 'spektrum', (root, ctx) => {
    const sv = Store.data.parts['w5/spektrum'] || {};
    const seed = Number.isInteger(sv.n) && Number.isInteger(sv.seed) ? sv.seed : Math.floor(Math.random() * 1e9);
    const again = !Number.isInteger(sv.n) && ctx.done();
    const steps = build(D.spectrumCases(seed));
    ctx.setHelp({ task: 'Verschobene Spektrallinien von Sternen und Galaxien lesen: Laborspektrum (ruhende Quelle) im Vergleich zum gemessenen Spektrum, z = Δλ/λ, für v ≪ c gilt z ≈ v/c (c = 3·10^5 km/s).' });
    const F = W5Kit.flow({
      ctx, mode: 'spektrum', steps, label: 'Frage', stars: [2, 5], review: false,
      extra: () => ({ seed }),
      msg: m => `Detektiv-Arbeit erledigt! ${missText(m)} Die Formel für die Rotverschiebung steht jetzt im Formelheft.`
    });
    root.append(...[
      W5Kit.say(W5Kit.WHO.prof, 'Jedes Atom hat seine eigenen Linien, wie ein Fingerabdruck: Wasserstoff zum Beispiel Hα bei **656,3 nm**. Vergleiche das Labor mit dem Stern: Wohin ist die Linie gewandert, und wie weit? Die **Lupe** zeigt kleine Verschiebungen. Für $v ≪ c$ gilt $z = \\frac{Δλ}{λ} ≈ \\frac{v}{c}$.'),
      again ? h('div', { class: 'note', html: rich('**Schon geschafft.** Hier sind neue Zahlen zum Üben.') }) : null,
      F.tally, F.el,
      why('**Ruhewellenlängen (in Luft):** Hα 656,3 nm · Hβ 486,1 nm · Hγ 434,0 nm (Wasserstoff), Na-D 589,0 nm (Natrium), Ca II K 393,4 nm und Ca II H 396,8 nm (Calcium).', 'Ruhewellenlängen'),
      why('**Kosmologische Rotverschiebung.** Weit entfernte Galaxien zeigen große $z$. Das ist keine Bewegung **durch** den Raum: Der Raum selbst dehnt sich aus, und die Wellenlänge des Lichts wird während der Reise mitgestreckt. Für kleine $z$ gilt näherungsweise das Hubble-Gesetz $v = H_0·d$ mit $H_0 ≈ 70$ km/s pro Megaparsec (gemessen werden je nach Methode etwa 67 bis 73). Freiwillig, zählt nicht für die Sterne.', 'Bonus: Kosmologie'),
      h('p', { class: 'muted', html: rich('Historisch: Christian Doppler (Salzburg) wollte 1842 die **Farben** von Doppelsternen mit Bewegung erklären. Das war falsch, die Farben kommen von der Temperatur. Die Verschiebung der **Linien** aber gibt es wirklich.') })].filter(Boolean));
  });
})();
