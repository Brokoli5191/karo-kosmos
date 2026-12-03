'use strict';
/* =====================================================================
   Welt 7 · Physik der Sterne (reine Funktionen, ohne DOM)
   Planck-Kurve, Wien, Farbe eines Schwarzen Strahlers (CIE 1931 → sRGB),
   Hilfen fürs HRD, Sterndaten und schematische Lebenswege.
   Läuft im Browser und in Node (globalThis.KKStar).
   ===================================================================== */
(function (root) {
  /* Naturkonstanten (SI, seit 2019 exakt) */
  const H = 6.62607015e-34;        // J·s
  const C = 299792458;             // m/s
  const KB = 1.380649e-23;         // J/K
  const SIGMA = 5.670374419e-8;    // W/(m²·K⁴), Bonus: Stefan-Boltzmann
  const B_HEFT = 2.9e-3;           // m·K, Wien-Konstante wie im Formelheft
  const B_EXACT = 2.897771955e-3;  // m·K, genauer Wert (CODATA)
  const T_SUN = 5772;              // K, IAU-Nennwert (im Heft: ca. 5800 K)
  const VIS = [380e-9, 780e-9];    // sichtbarer Bereich in m

  /* ---------------- Planck und Wien ---------------- */
  /** Spektrale Strahldichte B(λ,T) in W/(m²·sr·m) – Bonus-Formel: 2hc²/λ⁵ · 1/(e^{hc/(λkT)} − 1) */
  function planck(lam, T) {
    if (!(lam > 0) || !(T > 0)) return 0;
    const x = H * C / (lam * KB * T);
    if (x > 700) return 0;
    return 2 * H * C * C / Math.pow(lam, 5) / Math.expm1(x);
  }
  /** Wien: λ_max = b / T (Standard: Heft-Konstante) */
  const wienPeak = (T, b = B_HEFT) => (T > 0 ? b / T : NaN);
  /** Wien umgestellt: T = b / λ_max */
  const wienT = (lam, b = B_HEFT) => (lam > 0 ? b / lam : NaN);
  /** Höhe des Maximums der Planck-Kurve (wächst mit T⁵) */
  const peakHeight = T => planck(B_EXACT / T, T);
  /** Gesamte Strahldichte (über alle λ) = σT⁴/π */
  const totalRadiance = T => SIGMA * Math.pow(T, 4) / Math.PI;

  /** Simpson-Integral */
  function simpson(f, a, b, n = 400) {
    if (n % 2) n++;
    const h = (b - a) / n;
    let s = f(a) + f(b);
    for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
    return s * h / 3;
  }
  /** Anteil der Strahlung im sichtbaren Bereich (380–780 nm), 0…1 */
  const visibleFraction = T => (T > 0 ? simpson(l => planck(l, T), VIS[0], VIS[1], 400) / totalRadiance(T) : 0);

  /** Bereich einer Wellenlänge (in m) */
  const band = lam => (lam < VIS[0] ? 'uv' : lam > VIS[1] ? 'ir' : 'vis');
  const BAND_NAME = { uv: 'Ultraviolett', vis: 'sichtbar', ir: 'Infrarot' };

  /* ---------------- Farbe: CIE 1931 → sRGB ----------------
     Normspektralwerte als Gauß-Fit nach Wyman, Sloan & Shirley (2013, JCGT 2(2)),
     λ in nm. Abweichung von der CIE-Tabelle < 0,015. */
  const g = (x, mu, a, b) => { const t = (x - mu) * (x < mu ? a : b); return Math.exp(-0.5 * t * t); };
  function cmf(nm) {
    return [
      0.362 * g(nm, 442.0, 0.0624, 0.0374) + 1.056 * g(nm, 599.8, 0.0264, 0.0323) - 0.065 * g(nm, 501.1, 0.0490, 0.0382),
      0.821 * g(nm, 568.8, 0.0213, 0.0247) + 0.286 * g(nm, 530.9, 0.0613, 0.0322),
      1.217 * g(nm, 437.0, 0.0845, 0.0278) + 0.681 * g(nm, 459.0, 0.0385, 0.0725)
    ];
  }
  /** XYZ eines Schwarzen Strahlers (unnormiert), Summe in 1-nm-Schritten 360–830 nm */
  function xyzOf(T) {
    let X = 0, Y = 0, Z = 0;
    for (let nm = 360; nm <= 830; nm++) {
      const b = planck(nm * 1e-9, T), f = cmf(nm);
      X += b * f[0]; Y += b * f[1]; Z += b * f[2];
    }
    return [X, Y, Z];
  }
  /* XYZ → lineares sRGB (D65) */
  const M = [[3.2404542, -1.5371385, -0.4985314], [-0.9692660, 1.8760108, 0.0415560], [0.0556434, -0.2040259, 1.0572252]];
  const gam = c => (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055);
  /** Lineares sRGB → 0…255 mit Gamma (normiert: hellster Kanal = 1, außerhalb des Farbraums Weiß zumischen) */
  function toRgb([X, Y, Z]) {
    let r = M[0][0] * X + M[0][1] * Y + M[0][2] * Z;
    let gg = M[1][0] * X + M[1][1] * Y + M[1][2] * Z;
    let b = M[2][0] * X + M[2][1] * Y + M[2][2] * Z;
    const mn = Math.min(r, gg, b);
    if (mn < 0) { r -= mn; gg -= mn; b -= mn; }
    const mx = Math.max(r, gg, b) || 1;
    return [r, gg, b].map(c => Math.round(255 * gam(Math.max(0, c / mx))));
  }
  const cache = new Map();
  /** Farbeindruck eines Schwarzen Strahlers der Temperatur T (Helligkeit angeglichen, Weiß = D65) */
  function color(T) {
    const key = Math.round(T);
    if (cache.has(key)) return cache.get(key);
    const rgb = toRgb(xyzOf(key));
    const hex = '#' + rgb.map(c => c.toString(16).padStart(2, '0')).join('');
    const out = { rgb, hex, css: `rgb(${rgb.join(',')})` };
    if (cache.size > 4000) cache.clear();
    cache.set(key, out);
    return out;
  }
  /** Farbe einer einzelnen Wellenlänge (für den Regenbogen im Diagramm). Der Farbton ist unter ca. 410 nm
      und über ca. 660 nm praktisch konstant; dort sind die Ausläufer des Gauß-Fits ungenau, darum begrenzt. */
  function spectralColor(nm) {
    const rgb = toRgb(cmf(Math.min(660, Math.max(410, nm))));
    return `rgb(${rgb.join(',')})`;
  }
  /** Wort für den Farbeindruck (beschreibt die berechnete Farbe; Grenzen gerundet) */
  function colorWord(T) {
    if (T < 800) return 'kein sichtbares Glühen';
    if (T < 1200) return 'rot';
    if (T < 2200) return 'orange';
    if (T < 3500) return 'gelblich-orange';
    if (T < 5000) return 'gelblich';
    if (T < 6200) return 'weiß (leicht gelblich)';
    if (T < 7500) return 'weiß';
    if (T < 12000) return 'bläulich-weiß';
    return 'blau-weiß';
  }

  /* ---------------- HRD ----------------
     x: log T von 50 000 K (links) bis 2 500 K (rechts) – Temperatur nimmt nach rechts AB.
     y: log L/L☉ von −4 bis +6. */
  const HRD = { tHot: 50000, tCool: 2500, lMin: -4, lMax: 6 };
  /** Spektralklassen mit ungefähren Grenzen in K (die Literatur schwankt um einige 100 K) */
  const CLASSES = [['O', 50000, 30000], ['B', 30000, 10000], ['A', 10000, 7500], ['F', 7500, 6000], ['G', 6000, 5200], ['K', 5200, 3700], ['M', 3700, 2500]];
  const specClass = T => { for (const [k, hi, lo] of CLASSES) if (T >= lo && (T < hi || k === 'O')) return k; return T < 2500 ? 'M' : 'O'; };
  /* Hauptreihe (gerundete Mittelwerte für Zwergsterne, T in K → log L/L☉) */
  const MS = [[45000, 5.8], [40000, 5.35], [35000, 4.95], [31600, 4.5], [25000, 3.65], [20000, 3.05], [15800, 2.4], [12600, 1.9], [10000, 1.45], [8900, 1.15], [7900, 0.85], [7100, 0.55], [6300, 0.22], [5750, 0], [5250, -0.33], [4800, -0.62], [4400, -0.9], [4000, -1.2], [3650, -1.55], [3300, -2.1], [3000, -2.75], [2750, -3.2], [2500, -3.6]]
    .map(([T, l]) => [Math.log10(T), l]);
  /** log L der Hauptreihe bei log T (lineare Interpolation, außen fortgesetzt) */
  function msLogL(lt) {
    const P = MS;
    if (lt >= P[0][0]) { const [a, b] = [P[0], P[1]]; return a[1] + (lt - a[0]) * (a[1] - b[1]) / (a[0] - b[0]); }
    for (let i = 1; i < P.length; i++) {
      const a = P[i - 1], b = P[i];
      if (lt >= b[0]) return b[1] + (lt - b[0]) * (a[1] - b[1]) / (a[0] - b[0]);
    }
    const [a, b] = [P[P.length - 2], P[P.length - 1]];
    return b[1] + (lt - b[0]) * (a[1] - b[1]) / (a[0] - b[0]);
  }
  /** Bonus Stefan-Boltzmann: Radius in Sonnenradien aus L = R²·T⁴ (in Sonneneinheiten) */
  const radius = (T, L) => Math.sqrt(L) * Math.pow(T_SUN / T, 2);
  /** Leuchtkraft eines Sterns mit Radius R (in R☉) und Temperatur T */
  const lumOf = (T, R) => R * R * Math.pow(T / T_SUN, 4);
  /** Gruppe im HRD: 'ms' Hauptreihe, 'giant' Riesen, 'super' Überriesen, 'wd' Weiße Zwerge, 'below' sonst unterhalb */
  function classify(T, L) {
    const lt = Math.log10(T), ll = Math.log10(L), dl = ll - msLogL(lt);
    if (Math.abs(dl) <= 0.6) return 'ms';
    if (dl < -0.6) return (T >= 5000 && ll < -0.5) ? 'wd' : 'below';
    return ll >= 3.9 ? 'super' : 'giant';
  }
  const GROUP = { ms: 'Hauptreihe', giant: 'Riesen', super: 'Überriesen', wd: 'Weiße Zwerge' };

  /* ---------------- Sterne mit Steckbrief ----------------
     Gerundete Literaturwerte („ca.“). Wo die Literatur stark streut, steht es in note.
     pre = Notiz vor der Gruppen-Frage (verrät die Gruppe nicht), sonst gilt note. */
  const STARS = [
    { id: 'sonne', name: 'Sonne', T: 5800, L: 1, cls: 'G2 V', group: 'ms', note: 'Genauer: 5772 K.' },
    { id: 'siriusA', name: 'Sirius A', T: 9900, L: 25, cls: 'A1 V', group: 'ms', note: 'Hellster Stern am Nachthimmel, 8,6 Lichtjahre entfernt.' },
    { id: 'wega', name: 'Wega', T: 9600, L: 40, cls: 'A0 V', group: 'ms', note: 'Dreht sich sehr schnell; je nach Messung 40 bis 47 L☉.' },
    { id: 'proxima', name: 'Proxima Centauri', T: 3000, L: 0.0016, cls: 'M5,5 V', group: 'ms', pre: 'Nächster Stern nach der Sonne, 4,2 Lichtjahre entfernt.', note: 'Nächster Stern nach der Sonne (4,2 Lichtjahre), ein Roter Zwerg.' },
    { id: 'barnard', name: 'Barnards Pfeilstern', T: 3200, L: 0.0034, cls: 'M4 V', group: 'ms', pre: 'Einer der nächsten Sterne, 6 Lichtjahre entfernt.', note: 'Ein Roter Zwerg, 6 Lichtjahre entfernt.' },
    { id: 'siriusB', name: 'Sirius B', T: 25000, L: 0.025, cls: 'DA2', group: 'wd', pre: 'Begleiter von Sirius A, dem hellsten Stern am Nachthimmel.', note: 'Begleiter von Sirius A, etwa so groß wie die Erde.' },
    { id: 'procyonB', name: 'Procyon B', T: 7700, L: 0.0005, cls: 'DQZ', group: 'wd', pre: 'Begleiter des hellen Sterns Procyon.', note: 'Begleiter von Procyon, ein kühlerer, älterer Weißer Zwerg.' },
    { id: 'aldebaran', name: 'Aldebaran', T: 3900, L: 440, cls: 'K5 III', group: 'giant', note: 'Das rötliche „Auge“ im Sternbild Stier.' },
    { id: 'arktur', name: 'Arktur', T: 4300, L: 170, cls: 'K1,5 III', group: 'giant', note: 'Hellster Stern im Bärenhüter, orange.' },
    { id: 'beteigeuze', name: 'Beteigeuze', T: 3600, L: 100000, cls: 'M1–2 Ia', group: 'super', note: 'Leuchtkraft unsicher (grob 60 000 bis 150 000 L☉). Entfernung rund 550 Lichtjahre, ebenfalls unsicher.' },
    { id: 'antares', name: 'Antares', T: 3600, L: 75000, cls: 'M1,5 Iab', group: 'super', note: 'Leuchtkraft unsicher (grob 45 000 bis 130 000 L☉).' },
    { id: 'rigel', name: 'Rigel', T: 12100, L: 120000, cls: 'B8 Ia', group: 'super', note: 'Leuchtkraft hängt an der unsicheren Entfernung (rund 100 000 bis 200 000 L☉).' },
    { id: 'deneb', name: 'Deneb', T: 8500, L: 100000, cls: 'A2 Ia', group: 'super', note: 'Entfernung sehr unsicher, darum auch die Leuchtkraft (rund 55 000 bis 200 000 L☉).' }
  ];

  /* ---------------- Lebenswege (schematisch) ----------------
     Knoten: T in K, L in L☉, st = Lebensabschnitt, age = Jahre seit Beginn der Protostern-Phase.
     Positionen sind gerundete Werte typischer Entwicklungswege (Sonne nach Schröder & Smith 2008:
     Roter Riese mit bis zu ca. 250 Sonnenradien ≈ 1,2 AE). Außerhalb des HRD: T > 50 000 K, L > 10⁶. */
  const wd = (R, T) => lumOf(T, R);
  const TRACKS = [
    { id: 'm03', M: 0.3, title: '0,3 Sonnenmassen', short: 'Roter Zwerg', fate: 'none',
      life: 'weit über 100 Mrd. Jahre – viel länger, als das Universum (13,8 Mrd. Jahre) alt ist',
      nodes: [
        { T: 3200, L: 0.3, st: 'proto', age: 0 },
        { T: 3300, L: 0.03, st: 'proto', age: 1e8 },
        { T: 3350, L: 0.011, st: 'ms', age: 2e8 },
        { T: 3370, L: 0.012, st: 'ms', age: 1.38e10, mark: 'heute möglich' },
        { T: 3400, L: 0.014, st: 'ms', age: 1e11 }
      ] },
    { id: 'm1', M: 1, title: '1 Sonnenmasse (Sonne)', short: 'Sonne', fate: 'wd',
      life: 'rund 10 Mrd. Jahre auf der Hauptreihe, danach noch gut 2 Mrd. Jahre als Riese',
      nodes: [
        { T: 4300, L: 5, st: 'proto', age: 0 },
        { T: 4400, L: 1.5, st: 'proto', age: 1e7 },
        { T: 4600, L: 0.8, st: 'proto', age: 2.5e7 },
        { T: 5600, L: 0.7, st: 'ms', age: 4e7 },
        { T: 5772, L: 1, st: 'ms', age: 4.6e9, mark: 'heute' },
        { T: 5800, L: 1.8, st: 'ms', age: 1.0e10 },
        { T: 5000, L: 2.5, st: 'rg', age: 1.07e10 },
        { T: 4500, L: 10, st: 'rg', age: 1.12e10 },
        { T: 4000, L: 100, st: 'rg', age: 1.18e10 },
        { T: 3100, L: 2500, st: 'rg', age: 1.222e10, mark: 'Merkur und Venus verschluckt' },
        { T: 4700, L: 45, st: 'he', age: 1.2221e10 },
        { T: 4800, L: 50, st: 'he', age: 1.232e10 },
        { T: 4200, L: 150, st: 'agb', age: 1.2325e10 },
        { T: 3100, L: 4000, st: 'agb', age: 1.2335e10 },
        { T: 100000, L: 4000, st: 'pn', age: 1.23351e10 },
        { T: 100000, L: wd(0.013, 100000), st: 'wd', age: 1.23352e10 },
        { T: 50000, L: wd(0.013, 50000), st: 'wd', age: 1.2337e10 },
        { T: 25000, L: wd(0.013, 25000), st: 'wd', age: 1.242e10 },
        { T: 12000, L: wd(0.013, 12000), st: 'wd', age: 1.28e10 },
        { T: 8000, L: wd(0.013, 8000), st: 'wd', age: 1.36e10 }
      ] },
    { id: 'm3', M: 3, title: '3 Sonnenmassen', short: 'mittelschwer', fate: 'wd',
      life: 'einige 100 Mio. Jahre',
      nodes: [
        { T: 4800, L: 60, st: 'proto', age: 0 },
        { T: 12500, L: 80, st: 'ms', age: 2.5e6 },
        { T: 11000, L: 180, st: 'ms', age: 3.5e8 },
        { T: 6000, L: 150, st: 'rg', age: 3.52e8 },
        { T: 4500, L: 120, st: 'rg', age: 3.53e8 },
        { T: 4200, L: 400, st: 'rg', age: 3.56e8 },
        { T: 6500, L: 250, st: 'he', age: 3.7e8 },
        { T: 4600, L: 300, st: 'he', age: 4.4e8 },
        { T: 3500, L: 2000, st: 'agb', age: 4.45e8 },
        { T: 3200, L: 6000, st: 'agb', age: 4.47e8 },
        { T: 100000, L: 6000, st: 'pn', age: 4.4701e8 },
        { T: 100000, L: wd(0.010, 100000), st: 'wd', age: 4.4702e8 },
        { T: 50000, L: wd(0.010, 50000), st: 'wd', age: 4.49e8 },
        { T: 25000, L: wd(0.010, 25000), st: 'wd', age: 5.3e8 },
        { T: 12000, L: wd(0.010, 12000), st: 'wd', age: 9.5e8 },
        { T: 8000, L: wd(0.010, 8000), st: 'wd', age: 1.8e9 }
      ] },
    { id: 'm12', M: 12, title: '12 Sonnenmassen', short: 'massereich', fate: 'ns',
      life: 'rund 20 Mio. Jahre',
      nodes: [
        { T: 8000, L: 8000, st: 'proto', age: 0 },
        { T: 27000, L: 12000, st: 'ms', age: 1e5 },
        { T: 22000, L: 28000, st: 'ms', age: 1.8e7 },
        { T: 10000, L: 40000, st: 'sg', age: 1.81e7 },
        { T: 5000, L: 45000, st: 'sg', age: 1.82e7 },
        { T: 3600, L: 50000, st: 'sg', age: 1.83e7 },
        { T: 3500, L: 60000, st: 'sg', age: 2.0e7 },
        { T: 3500, L: 1e9, st: 'sn', age: 2.0e7 }
      ] },
    { id: 'm40', M: 40, title: '40 Sonnenmassen', short: 'sehr massereich', fate: 'bh',
      life: 'nur einige Mio. Jahre',
      nodes: [
        { T: 12000, L: 150000, st: 'proto', age: 0 },
        { T: 43000, L: 250000, st: 'ms', age: 5e4 },
        { T: 33000, L: 400000, st: 'ms', age: 4.8e6 },
        { T: 15000, L: 500000, st: 'sg', age: 4.9e6 },
        { T: 8000, L: 500000, st: 'sg', age: 5.0e6 },
        { T: 8000, L: 1e9, st: 'sn', age: 5.0e6 }
      ] }
  ];
  const STAGE = {
    cloud: 'Gaswolke', proto: 'Protostern', ms: 'Hauptreihe (Wasserstoffbrennen)', rg: 'Roter Riese', he: 'Heliumbrennen',
    agb: 'wieder Roter Riese (noch größer)', pn: 'Planetarischer Nebel', wd: 'Weißer Zwerg', sg: 'Überriese', sn: 'Supernova',
    ns: 'Neutronenstern', bh: 'Schwarzes Loch'
  };
  /** Bonus-Faustformel: Lebensdauer auf der Hauptreihe t ≈ 10¹⁰ a · (M/M☉)^−2,5 */
  const lifetime = M => 1e10 * Math.pow(M, -2.5);
  /** Abschnitt eines Wegstücks: Ziel-Abschnitt, außer der Protostern ist noch unterwegs zur Hauptreihe */
  const segStage = (a, b) => (a.st === 'proto' ? 'proto' : b.st);
  /** Lage auf einem Lebensweg bei Fortschritt u (0 … Knotenzahl − 1), in log T und log L interpoliert */
  function trackAt(tr, u) {
    const N = tr.nodes.length;
    u = Math.max(0, Math.min(N - 1, u));
    const i = Math.min(N - 2, Math.floor(u)), f = u - i;
    const a = tr.nodes[i], b = tr.nodes[i + 1];
    const lt = Math.log10(a.T) + f * (Math.log10(b.T) - Math.log10(a.T));
    const ll = Math.log10(a.L) + f * (Math.log10(b.L) - Math.log10(a.L));
    const st = f <= 1e-9 ? a.st : f >= 1 - 1e-9 ? b.st : segStage(a, b);
    return { T: Math.pow(10, lt), L: Math.pow(10, ll), age: a.age + f * (b.age - a.age), st, i, f, end: u >= N - 1 - 1e-9 };
  }
  /** Dauer der Abschnitte (ohne Abkühlen des Weißen Zwergs): [{ st, from, to }] in Jahren */
  function phases(tr) {
    const out = [];
    for (let i = 0; i < tr.nodes.length - 1; i++) {
      const a = tr.nodes[i], b = tr.nodes[i + 1], st = segStage(a, b);
      if (st === 'wd') break;
      const last = out[out.length - 1];
      if (last && last.st === st) last.to = b.age; else out.push({ st, from: a.age, to: b.age });
    }
    return out;
  }

  root.KKStar = {
    H, C, KB, SIGMA, B_HEFT, B_EXACT, T_SUN, VIS,
    planck, wienPeak, wienT, peakHeight, totalRadiance, simpson, visibleFraction, band, BAND_NAME,
    cmf, xyzOf, color, spectralColor, colorWord,
    HRD, CLASSES, specClass, MS, msLogL, radius, lumOf, classify, GROUP,
    STARS, TRACKS, STAGE, lifetime, segStage, trackAt, phases
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
