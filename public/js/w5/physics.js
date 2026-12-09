'use strict';
/* =====================================================================
   Welt 5 · Dopplereffekt (reine Funktionen, ohne DOM)
   Schall: Medium Luft ruht, c = Schallgeschwindigkeit ≈ 343 m/s.
   Licht: kein Medium, nur die Relativgeschwindigkeit zählt, c = 3·10⁸ m/s.
   Wellenfronten exakt: Wellenberg k startet zur Zeit t_k = k·T am Ort der
   Quelle und ist ein Kreis mit Radius c·(t − t_k) um diesen Punkt.
   Läuft im Browser und in Node (Tests).
   ===================================================================== */
(function (root) {
  const C_LIGHT = 3e8;   // m/s
  const C_SOUND = 343;   // m/s, Luft bei 20 °C
  const C_KMS = 3e5;     // km/s

  /* Ruhewellenlängen in nm (Luft), wie im Spiel verwendet */
  const LINES = {
    Ha: { id: 'Ha', name: 'Hα', nm: 656.3, what: 'Wasserstoff (rot)' },
    Hb: { id: 'Hb', name: 'Hβ', nm: 486.1, what: 'Wasserstoff (türkis)' },
    Hg: { id: 'Hg', name: 'Hγ', nm: 434.0, what: 'Wasserstoff (blauviolett)' },
    NaD: { id: 'NaD', name: 'Na-D', nm: 589.0, what: 'Natrium (gelb)' },
    CaK: { id: 'CaK', name: 'Ca II K', nm: 393.4, what: 'Calcium (violett)' },
    CaH: { id: 'CaH', name: 'Ca II H', nm: 396.8, what: 'Calcium (violett)' }
  };

  /* ---------------- Schall (Luft ruht) ---------------- */
  /** Allgemein: vo > 0 = Beobachter auf die Quelle zu, vs > 0 = Quelle auf den Beobachter zu (gegenüber der Luft) */
  const sound = (f, vo, vs, c = C_SOUND) => (c - vs > 0 && c + vo >= 0 ? f * (c + vo) / (c - vs) : NaN);
  const srcApproach = (f, v, c = C_SOUND) => f * c / (c - v);
  const srcRecede = (f, v, c = C_SOUND) => f * c / (c + v);
  const obsApproach = (f, v, c = C_SOUND) => f * (c + v) / c;
  const obsRecede = (f, v, c = C_SOUND) => f * (c - v) / c;
  /** Wellenlänge vor bzw. hinter der Quelle, die sich mit v bewegt */
  const lambdaFront = (f, v, c = C_SOUND) => (c - v) / f;
  const lambdaBack = (f, v, c = C_SOUND) => (c + v) / f;
  const FORMULA = { srcA: srcApproach, srcR: srcRecede, obsA: obsApproach, obsR: obsRecede };

  /* ---------------- Wellenfronten ---------------- */
  /**
   * Wellenberge einer Quelle mit Bahn src(t) → {x, y}, Frequenz f, zur Zeit t.
   * Nur Wellenberge mit 0 ≤ r ≤ rMax. Rückgabe [{ k, t0, x, y, r }].
   */
  function crests({ f, c = C_SOUND, src, t, rMax = Infinity, kMin = -Infinity }) {
    const T = 1 / f;
    const out = [];
    const kTop = Math.floor(t / T + 1e-9);
    const kLow = Math.max(kMin, Math.ceil((t - rMax / c) / T - 1e-9));
    for (let k = kTop; k >= kLow; k--) {
      const t0 = k * T, p = src(t0), r = c * (t - t0);
      if (r < 0) continue;
      out.push({ k, t0, x: p.x, y: p.y || 0, r });
    }
    return out;
  }
  /**
   * Ankunft eines Wellenbergs (Start t0 am Ort S, Luft ruht) bei einem Ohr, das sich
   * gleichförmig bewegt: P(t) = P0 + u·t. Gesucht t ≥ t0 mit |P(t) − S| = c·(t − t0).
   * Für |u| < c gibt es genau eine Lösung.
   */
  function arrival({ S, t0, P0, u = { x: 0, y: 0 }, c = C_SOUND }) {
    const dx = P0.x - S.x, dy = (P0.y || 0) - (S.y || 0), ux = u.x || 0, uy = u.y || 0;
    const a = ux * ux + uy * uy - c * c;            // < 0
    const b = 2 * (dx * ux + dy * uy + c * c * t0);
    const cc = dx * dx + dy * dy - c * c * t0 * t0;
    const disc = b * b - 4 * a * cc;
    if (!(a < 0) || disc < 0) return NaN;
    const s = Math.sqrt(disc);
    const r1 = (-b + s) / (2 * a), r2 = (-b - s) / (2 * a);
    const ok = [r1, r2].filter(t => t >= t0 - 1e-12 && Math.abs(Math.hypot(dx + ux * t, dy + uy * t) - c * (t - t0)) <= 1e-6 * Math.max(1, c * Math.abs(t - t0)));
    return ok.length ? Math.min(...ok) : NaN;
  }
  /** Frequenz am Ohr aus zwei aufeinanderfolgenden Ankunftszeiten */
  const measured = (t1, t2) => (t2 > t1 ? 1 / (t2 - t1) : NaN);

  /**
   * Vorbeifahrt: Quelle auf der x-Achse, x = v·t (bei t = 0 am nächsten), Ohr bei (0, d).
   * Zur Empfangszeit tr: Sendezeit te, Ort, Abstand r beim Senden, cos θ (Anteil zum Ohr hin)
   * und die empfangene Frequenz f' = f / (1 − (v/c)·cos θ).
   */
  function passAt({ f, v, d, tr, c = C_SOUND }) {
    const te = (c * c * tr - Math.sqrt(c * c * v * v * tr * tr + d * d * (c * c - v * v))) / (c * c - v * v);
    const xs = v * te;
    const r = Math.hypot(xs, d);
    const cos = r > 0 ? -xs / r : (tr < 0 ? 1 : -1);
    return { te, xs, r, cos, f: f / (1 - (v / c) * cos), vRad: v * cos };
  }

  /* ---------------- Licht (kein Medium) ---------------- */
  const gammaB = b => (Math.abs(b) < 1 ? 1 / Math.sqrt(1 - b * b) : NaN);
  /** Dopplerfaktor k = √((1 + β)/(1 − β)); β > 0 entfernt sich, β < 0 nähert sich */
  const kFactor = b => (Math.abs(b) < 1 ? Math.sqrt((1 + b) / (1 - b)) : NaN);
  /** Formelheft: Quelle entfernt sich λ' = λ·√((1 + v/c)/(1 − v/c)), nähert sich λ' = λ·√((1 − v/c)/(1 + v/c)) */
  const lightRecede = (lam, b) => lam * kFactor(b);
  const lightApproach = (lam, b) => lam * kFactor(-b);
  const lightFreqRecede = (f, b) => f / kFactor(b);
  const lightFreqApproach = (f, b) => f * kFactor(b);
  /** Herleitung mit Zeitdilatation (Quelle entfernt sich mit β):
      im Beobachtersystem: klassische Quellformel, Quelluhr um den Faktor γ langsamer */
  const viaSource = (f, b) => f / (gammaB(b) * (1 + b));
  /** im Quellsystem: klassische Beobachterformel, Beobachteruhr um den Faktor γ langsamer */
  const viaObserver = (f, b) => gammaB(b) * f * (1 - b);
  /** Bonus: transversaler Dopplereffekt (Licht kommt im Beobachtersystem senkrecht zur Bewegung an) */
  const transverse = (f, b) => f / gammaB(b);

  /* ---------------- Rotverschiebung ---------------- */
  const zOf = (lam0, lam) => (lam - lam0) / lam0;
  const zExact = b => kFactor(b) - 1;
  const zApprox = b => b;
  const betaFromZ = z => { const q = (1 + z) * (1 + z); return (q - 1) / (q + 1); };
  const betaFromK = k => (k * k - 1) / (k * k + 1);

  /* ---------------- Radar ----------------
     Ziel nähert sich mit v: empfängt als Beobachter, sendet als Quelle zurück.
     Klassisch zweimal = f·(c + v)/(c − v) – für Licht exakt dasselbe wie k². */
  const radarReflect = (f, v, c = C_LIGHT) => f * (c + v) / (c - v);
  const radarShift = (f, v, c = C_LIGHT) => radarReflect(f, v, c) - f;
  const radarShiftApprox = (f, v, c = C_LIGHT) => 2 * v * f / c;

  /* ---------------- Zwillinge: Geburtstagsgrüße (wie Welt 4) ----------------
     Erde bei x = 0, Stern bei x = L (Lj), c = 1 Lj/Jahr. Zweistein fliegt mit β hin
     und sofort zurück. Jeder sendet einmal pro EIGENEM Jahr einen Lichtgruß. */
  function twins({ L = 8, beta = .8 } = {}) {
    const g = gammaB(beta), half = L / beta, tEarth = 2 * half;
    return { gamma: g, k: kFactor(beta), beta, L, half, tEarth, tau: tEarth / g, seeTurn: half + L };
  }
  const zwPos = (tw, t) => (t <= tw.half ? tw.beta * t : tw.L - tw.beta * (t - tw.half));
  function greetings({ L = 8, beta = .8 } = {}) {
    const tw = twins({ L, beta });
    const eps = 1e-9;
    const toZweistein = [];   // Einsteins Grüße (gesendet zur Erdzeit n), Empfang bei Zweistein
    for (let n = 1; n <= Math.floor(tw.tEarth + eps); n++) {
      let tr = n / (1 - beta);                                   // holt ihn auf dem Hinflug ein
      if (tr > tw.half + eps) tr = (L + beta * tw.half + n) / (1 + beta); // Rückflug
      tr = Math.min(tr, tw.tEarth);
      toZweistein.push({ n, sent: n, recvEarthTime: tr, recvTau: tr / tw.gamma, x: zwPos(tw, tr) });
    }
    const toEinstein = [];    // Zweisteins Grüße (gesendet zur Bordzeit n), Empfang bei Einstein
    for (let n = 1; n <= Math.floor(tw.tau + eps); n++) {
      const ts = n * tw.gamma, xs = zwPos(tw, ts);
      toEinstein.push({ n, sentTau: n, sentEarthTime: ts, x: xs, recvEarthTime: ts + xs });
    }
    const count = (arr, T) => arr.filter(e => e.recvEarthTime <= T + eps).length;
    return {
      tw, k: tw.k, toZweistein, toEinstein, seeTurn: tw.seeTurn,
      zweisteinOut: count(toZweistein, tw.half),
      zweisteinBack: toZweistein.length - count(toZweistein, tw.half),
      einsteinBefore: count(toEinstein, tw.seeTurn),
      einsteinAfter: toEinstein.length - count(toEinstein, tw.seeTurn),
      receivedByZweistein: T => count(toZweistein, T),
      receivedByEinstein: T => count(toEinstein, T)
    };
  }
  /** Reisen, bei denen alle Zählungen ganzzahlig sind (Transferaufgabe) */
  const TWIN_TRIPS = [
    { beta: 3 / 5, k: 2, L: 3, bt: '0,6' }, { beta: 3 / 5, k: 2, L: 6, bt: '0,6' },
    { beta: 4 / 5, k: 3, L: 4, bt: '0,8' }, { beta: 5 / 13, k: 1.5, L: 5, bt: '5/13' },
    { beta: 15 / 17, k: 4, L: 15, bt: '15/17' }, { beta: 12 / 13, k: 5, L: 12, bt: '12/13' }
  ];

  /* ---------------- Zufall und Runden ---------------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
  const roundTo = (x, d) => { const p = Math.pow(10, d); return Math.round(x * p) / p; };
  /** gleichverteilt in [a, b] mit Schritt s */
  const stepIn = (rng, a, b, s) => a + s * Math.floor(rng() * (Math.round((b - a) / s) + 1));

  /* ---------------- Aufgaben-Generatoren (nur Zahlen; Texte baut der Modus) ----------------
     Jede Aufgabe: { type, kind, given…, answer, unit, rel, wrong: [{ id, value }] }.
     Angezeigte Werte sind schon gerundet; answer wird aus genau diesen Werten gerechnet. */
  /* Schall: Toleranz 1 %. Quell- und Beobachterformel unterscheiden sich um den Faktor 1/(1 − (v/c)²);
     mit v ≥ 60 m/s sind das mindestens 3,2 %, die falsche Formel liegt also sicher außerhalb (eigene Rückmeldung). */
  const REL_SOUND = 0.01;
  /** Schnelle Züge: km/h-Werte mit ganzzahligem m/s-Wert (216 km/h = 60 m/s … 324 km/h = 90 m/s) */
  const FAST_KMH = [216, 234, 252, 270, 288, 306, 324];
  const msOf = kmh => Math.round(kmh / 3.6);

  /** Neu ziehen, wenn die Lösung nahe an c = 343 liegt (sonst könnte man die Konstante aus dem Text eintippen). */
  const notC = gen => rng => { for (;;) { const t = gen(rng); if (Math.abs(t.answer - C_SOUND) > 0.03 * t.answer) return t; } };
  function genSoundSource1(rng) {
    const kind = rng() < .5 ? 'srcA' : 'srcR';
    const f = stepIn(rng, 300, 700, 20);
    const kmh = pick(rng, FAST_KMH);
    const v = msOf(kmh);
    const answer = FORMULA[kind](f, v);
    const other = kind === 'srcA' ? 'srcR' : 'srcA';
    return {
      type: 'soundSrc', kind, f, kmh, v, answer, unit: 'Hz', rel: REL_SOUND,
      wrong: [
        { id: 'light', value: FORMULA[kind](f, v, C_LIGHT) },
        { id: 'sign', value: FORMULA[other](f, v) },
        { id: 'obs', value: FORMULA[kind === 'srcA' ? 'obsA' : 'obsR'](f, v) },
        { id: 'kmh', value: FORMULA[kind](f, kmh) }
      ]
    };
  }
  const genSoundSource = notC(genSoundSource1);
  function genSoundObserver1(rng) {
    const kind = rng() < .5 ? 'obsA' : 'obsR';
    const f = stepIn(rng, 300, 700, 50);
    const kmh = pick(rng, FAST_KMH);
    const v = msOf(kmh);
    const answer = FORMULA[kind](f, v);
    return {
      type: 'soundObs', kind, f, kmh, v, answer, unit: 'Hz', rel: REL_SOUND,
      wrong: [
        { id: 'light', value: FORMULA[kind](f, v, C_LIGHT) },
        { id: 'sign', value: FORMULA[kind === 'obsA' ? 'obsR' : 'obsA'](f, v) },
        { id: 'src', value: FORMULA[kind === 'obsA' ? 'srcA' : 'srcR'](f, v) },
        { id: 'kmh', value: FORMULA[kind](f, kmh) }
      ]
    };
  }
  const genSoundObserver = notC(genSoundObserver1);
  function genSoundInverse(rng) {
    const f = stepIn(rng, 400, 600, 20);
    const vTrue = stepIn(rng, 20, 40, .5); // Beobachterformel gäbe hier ≥ 6 % mehr
    const fHeard = roundTo(srcApproach(f, vTrue), 1); // angezeigt mit einer Nachkommastelle
    const answer = C_SOUND * (1 - f / fHeard);
    // v = c·(1 − f/f′) ist eine kleine Differenz: Wer f/f′ auf 3 Stellen rundet, liegt bis zu 0,9 % daneben. Darum 1,5 %;
    // die Beobachterformel liegt um den Faktor f′/f ≥ 1,06 daneben und bleibt sicher außerhalb.
    return {
      type: 'soundInv', kind: 'srcA', f, fHeard, answer, unit: 'm/s', rel: .015,
      wrong: [
        { id: 'obs', value: C_SOUND * (fHeard / f - 1) },
        { id: 'light', value: C_LIGHT * (1 - f / fHeard) },
        { id: 'flip', value: C_SOUND * (f / fHeard - 1) }
      ]
    };
  }
  function genLight(rng) {
    const kind = rng() < .5 ? 'lightR' : 'lightA';
    const beta = pick(rng, [.3, .4, .5, .6, .7, .75, .8]);
    const lam = pick(rng, [405, 450, 532, 633]);
    const k = kFactor(beta);
    const answer = kind === 'lightR' ? lam * k : lam / k;
    return {
      type: 'light', kind, beta, lam, answer, unit: 'nm', rel: .01,
      wrong: kind === 'lightR'
        ? [{ id: 'classSrc', value: lam * (1 + beta) }, { id: 'classObs', value: lam / (1 - beta) }, { id: 'noRoot', value: lam * (1 + beta) / (1 - beta) }, { id: 'swap', value: lam / k }]
        : [{ id: 'classSrc', value: lam * (1 - beta) }, { id: 'classObs', value: lam / (1 + beta) }, { id: 'noRoot', value: lam * (1 - beta) / (1 + beta) }, { id: 'swap', value: lam * k }]
    };
  }
  function genRedshift(rng) {
    const galaxy = rng() < .4;
    let vKms;
    if (galaxy) vKms = stepIn(rng, 900, 9000, 100);
    else vKms = stepIn(rng, 60, 400, 5) * (rng() < .5 ? -1 : 1);
    const lam0 = LINES.Ha.nm;
    const lamObs = roundTo(lam0 * (1 + vKms / C_KMS), 2);
    const dl = roundTo(lamObs - lam0, 2);
    const answer = Math.abs(C_KMS * dl / lam0);
    return {
      type: 'redshift', kind: galaxy ? 'galaxy' : 'star', lam0, lamObs, dl, away: dl > 0, answer, unit: 'km/s', rel: .02,
      wrong: [
        { id: 'noDiv', value: Math.abs(C_KMS * dl) },
        { id: 'ms', value: answer * 1000 },
        { id: 'sound', value: Math.abs(.343 * dl / lam0) }
      ]
    };
  }
  function genRadar(rng) {
    const fGHz = pick(rng, [24, 34]);
    const kmh = stepIn(rng, 50, 160, 5);
    const v = kmh / 3.6, f = fGHz * 1e9;
    const answer = radarShiftApprox(f, v);
    return {
      type: 'radar', kind: 'radar', fGHz, kmh, v, answer, unit: 'Hz', rel: .01,
      wrong: [
        { id: 'half', value: answer / 2 },
        { id: 'kmh', value: radarShiftApprox(f, kmh) },
        { id: 'sound', value: radarShiftApprox(f, v, C_SOUND) },
        { id: 'fprime', value: f + answer }
      ]
    };
  }
  /** Rechen-Trainer: sechs Aufgaben in fester Reihenfolge der Typen */
  function trainerTasks(seed) {
    const rng = mulberry32(seed);
    return [genSoundSource(rng), genSoundObserver(rng), genSoundInverse(rng), genLight(rng), genRedshift(rng), genRadar(rng)];
  }

  /** Andromeda (echt: kommt mit rund 300 km/s auf uns zu): feste Zahlen, in jedem Durchgang gleich */
  function andromedaCase() {
    const Ha = LINES.Ha.nm;
    const a = { type: 'andromeda', lam0: Ha, lamObs: 655.64, dl: roundTo(655.64 - Ha, 2), away: false };
    a.answer = Math.abs(C_KMS * a.dl / Ha);
    return a;
  }

  /** Spektrallinien-Detektiv: fünf Fälle */
  function spectrumCases(seed) {
    const rng = mulberry32(seed);
    const Ha = LINES.Ha.nm, K = LINES.CaK.nm;
    // 1 Stern, eine Linie
    const v1 = stepIn(rng, 60, 400, 5) * (rng() < .5 ? -1 : 1);
    const lam1 = roundTo(Ha * (1 + v1 / C_KMS), 2);
    const star = { type: 'star', lam0: Ha, lamObs: lam1, dl: roundTo(lam1 - Ha, 2), away: lam1 > Ha };
    star.answer = Math.abs(C_KMS * star.dl / Ha);
    // 2 Galaxie, mehrere Linien, gleiches z
    const z2 = stepIn(rng, 40, 300, 5) / 10000;
    const lamK = roundTo(K * (1 + z2), 2);
    const zAns = (lamK - K) / K;
    const galaxy = { type: 'galaxy', zTrue: z2, lamK, dlK: roundTo(lamK - K, 2), z: zAns, dlHa: zAns * Ha, v: zAns * C_KMS, wrongDlHa: roundTo(lamK - K, 2) };
    // 3 Doppelstern: Linie pendelt symmetrisch um Hα
    const vb = stepIn(rng, 40, 150, 5), P = stepIn(rng, 2, 20, 1);
    const lmax = roundTo(Ha * (1 + vb / C_KMS), 2), lmin = roundTo(Ha * (1 - vb / C_KMS), 2);
    const binary = { type: 'binary', P, lmax, lmin, answer: C_KMS * (lmax - lmin) / (2 * Ha), full: C_KMS * (lmax - lmin) / Ha };
    // 4 Andromeda (feste Zahlen, ohne Zufall)
    const andromeda = andromedaCase();
    // 5 Raumschiff mit großem v: exakte Formel nötig
    const k5 = pick(rng, [1.5, 2, 3, 4]), lam5 = pick(rng, [405, 450, 532]);
    const ship = { type: 'ship', k: k5, lam0: lam5, lamObs: lam5 * k5, z: k5 - 1, beta: betaFromK(k5) };
    return [star, galaxy, binary, andromeda, ship];
  }

  root.KKDop = {
    C_LIGHT, C_SOUND, C_KMS, LINES, REL_SOUND, FAST_KMH,
    sound, srcApproach, srcRecede, obsApproach, obsRecede, FORMULA, lambdaFront, lambdaBack,
    crests, arrival, measured, passAt,
    gammaB, kFactor, lightRecede, lightApproach, lightFreqRecede, lightFreqApproach, viaSource, viaObserver, transverse,
    zOf, zExact, zApprox, betaFromZ, betaFromK,
    radarReflect, radarShift, radarShiftApprox,
    twins, zwPos, greetings, TWIN_TRIPS,
    mulberry32, pick, roundTo, stepIn,
    gen: { soundSource: genSoundSource, soundObserver: genSoundObserver, soundInverse: genSoundInverse, light: genLight, redshift: genRedshift, radar: genRadar },
    trainerTasks, spectrumCases, andromedaCase
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
