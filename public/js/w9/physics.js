'use strict';
/* =====================================================================
   Welt 9 · gemeinsame Physik (reine Funktionen, ohne DOM)
   Eratosthenes, Kepler 1–3, Planetarium (Kreisbahnen), Polarstern,
   Zufallsaufgaben. Läuft im Browser und in Node (Tests).
   ===================================================================== */
(function (root) {
  const DEG = Math.PI / 180;
  const TAU = 2 * Math.PI;
  const AU_KM = 149597870.7;      // 1 AE in km
  const YEAR_D = 365.25;          // 1 a in Tagen
  const DAY_S = 86400;
  const R_EARTH_KM = 6371;        // mittlerer Erdradius
  const U_EARTH_KM = 40000;       // Meridianumfang, gerundet (genau ≈ 40 008 km)
  const KM_PER_DEG = 111;         // 40 000 km / 360° ≈ 111 km pro Grad Breite

  /* ---------------- Eratosthenes: U = (360°/α)·s ---------------- */
  const circumference = (alphaDeg, s) => (alphaDeg > 0 ? 360 / alphaDeg * s : NaN);
  const angleFrom = (U, s) => (U > 0 ? 360 * s / U : NaN);
  const arcFrom = (U, alphaDeg) => U * alphaDeg / 360;
  /** Schattenlänge eines senkrechten Stabs der Höhe h bei Schattenwinkel α (Stab–Sonnenstrahl) */
  const shadowLength = (h, alphaDeg) => h * Math.tan(alphaDeg * DEG);
  const shadowAngle = (h, L) => Math.atan2(L, h) / DEG;
  /** Stadion-Spanne (unsicher): ca. 157,5 m bis 185 m */
  const STADION = { min: 157.5, max: 185, typ: 160 };
  const ERATO = { alpha: 7.2, s: 5000, U: 250000, U2: 252000 };

  /* ---------------- Kepler 3: T₁²/T₂² = a₁³/a₂³ ---------------- */
  const periodFrom = (a, aRef = 1, TRef = 1) => TRef * Math.pow(a / aRef, 1.5);
  const axisFrom = (T, aRef = 1, TRef = 1) => aRef * Math.pow(T / TRef, 2 / 3);
  const keplerConst = (T, a) => T * T / (a * a * a);

  /** Planeten (a in AE, T in Jahren): gerundete Standardwerte, T²/a³ ≈ 1 */
  const PLANETS = [
    { id: 'merkur', name: 'Merkur', a: 0.387, T: 0.241, e: 0.206 },
    { id: 'venus', name: 'Venus', a: 0.723, T: 0.615, e: 0.007 },
    { id: 'erde', name: 'Erde', a: 1, T: 1, e: 0.017 },
    { id: 'mars', name: 'Mars', a: 1.524, T: 1.881, e: 0.093 },
    { id: 'jupiter', name: 'Jupiter', a: 5.203, T: 11.86, e: 0.049 },
    { id: 'saturn', name: 'Saturn', a: 9.54, T: 29.46, e: 0.057 },
    { id: 'uranus', name: 'Uranus', a: 19.19, T: 84.0, e: 0.046 },
    { id: 'neptun', name: 'Neptun', a: 30.07, T: 164.8, e: 0.010 }
  ];
  const HALLEY = { a: 17.8, e: 0.967 }; // T = 17,8^1,5 ≈ 75 a
  /** Monde (a in km, T in Tagen): andere Zentralkörper, andere Konstante */
  const MOONS = {
    jupiter: [
      { id: 'io', name: 'Io', a: 421700, T: 1.769 },
      { id: 'europa', name: 'Europa', a: 671100, T: 3.551 },
      { id: 'ganymed', name: 'Ganymed', a: 1070400, T: 7.155 },
      { id: 'kallisto', name: 'Kallisto', a: 1882700, T: 16.689 }
    ],
    erde: [
      { id: 'mond', name: 'Mond', a: 384400, T: 27.32 }
    ]
  };

  /* ---------------- Ellipse (Kepler 1) und Flächensatz (Kepler 2) ----------------
     Sonne im Brennpunkt (Ursprung), Perihel auf der +x-Achse.
     Exzentrische Anomalie E, mittlere Anomalie M = E − e·sin E (Kepler-Gleichung). */
  function ellipse(a, e) {
    const b = a * Math.sqrt(1 - e * e), c = a * e;
    return { a, e, b, c, rP: a * (1 - e), rA: a * (1 + e), area: Math.PI * a * b };
  }
  /** Kepler-Gleichung M = E − e·sin E nach E lösen (Newton, auch für e bis 0,99) */
  function solveKepler(M, e) {
    const m = ((M % TAU) + TAU) % TAU;
    let E = e < 0.8 ? m : Math.PI;
    for (let k = 0; k < 60; k++) {
      const f = E - e * Math.sin(E) - m;
      const d = f / (1 - e * Math.cos(E));
      E -= d;
      if (Math.abs(d) < 1e-14) break;
    }
    return E;
  }
  /** Ort zur Zeit t (Bruchteil des Umlaufs, 0 = Perihel). */
  function orbitAt(a, e, frac) {
    const M = TAU * frac;
    const E = solveKepler(M, e);
    const b = a * Math.sqrt(1 - e * e);
    const x = a * (Math.cos(E) - e), y = b * Math.sin(E);
    const r = a * (1 - e * Math.cos(E));
    const nu = Math.atan2(y, x);
    // Betrag der Geschwindigkeit aus der Bahnbewegung (n = 2π pro Umlauf): rein kinematisch aus Kepler 1 + 2
    const speed = TAU * a * Math.sqrt(1 - e * e * Math.cos(E) ** 2) / (1 - e * Math.cos(E));
    return { M, E, x, y, r, nu, speed };
  }
  /** Fläche, die der Fahrstrahl zwischen den Zeiten frac1 und frac2 überstreicht (Brennpunkt-Sektor) */
  const sweptArea = (a, e, frac1, frac2) => 0.5 * a * a * Math.sqrt(1 - e * e) * TAU * (frac2 - frac1);
  /** Sektorfläche direkt aus E1 und E2 (Kontrolle des Flächensatzes) */
  const sectorAreaE = (a, e, E1, E2) => 0.5 * a * a * Math.sqrt(1 - e * e) * ((E2 - E1) - e * (Math.sin(E2) - Math.sin(E1)));
  /** Geschwindigkeit Perihel : Aphel = (1 + e)/(1 − e) (aus r·v = konstant an den Scheiteln) */
  const speedRatio = e => (1 + e) / (1 - e);
  const eForSpeedRatio = q => (q - 1) / (q + 1);
  /** Gärtnerkonstruktion: Abstände zu den Brennpunkten (Mittelpunkt im Ursprung) */
  function strings(a, e, px, py) {
    const c = a * e;
    return { r1: Math.hypot(px - c, py), r2: Math.hypot(px + c, py) };
  }
  /** Punkt der Ellipse (Mittelpunkt im Ursprung) zum Parameterwinkel t */
  const ellipsePoint = (a, e, t) => ({ x: a * Math.cos(t), y: a * Math.sqrt(1 - e * e) * Math.sin(t) });

  /* ---------------- Planetarium: Erde und Mars auf Kreisbahnen ----------------
     Zeit t in Jahren. Zum Zeitpunkt tOpp steht Mars in Opposition (gleiche Länge λ0).
     Optional: Marsbahn um i = 1,85° geneigt, aufsteigender Knoten Ω = 49,6° (für die Breite am Himmel). */
  const EARTH = { a: 1, T: 1 }, MARS = { a: 1.524, T: 1.881, i: 1.85, node: 49.6 };
  const synodic = (T1 = EARTH.T, T2 = MARS.T) => 1 / Math.abs(1 / T1 - 1 / T2);
  function sky(t, { lambda0 = 0, tOpp = 0, incl = true } = {}) {
    const lE = lambda0 * DEG + TAU * (t - tOpp) / EARTH.T;
    const lM = lambda0 * DEG + TAU * (t - tOpp) / MARS.T;
    const E = { x: Math.cos(lE), y: Math.sin(lE), z: 0 };
    let M;
    if (incl) {
      const i = MARS.i * DEG, O = MARS.node * DEG;
      const u = lM - O; // Winkel in der Bahnebene ab dem Knoten
      M = {
        x: MARS.a * (Math.cos(O) * Math.cos(u) - Math.sin(O) * Math.sin(u) * Math.cos(i)),
        y: MARS.a * (Math.sin(O) * Math.cos(u) + Math.cos(O) * Math.sin(u) * Math.cos(i)),
        z: MARS.a * Math.sin(u) * Math.sin(i)
      };
    } else M = { x: MARS.a * Math.cos(lM), y: MARS.a * Math.sin(lM), z: 0 };
    const d = { x: M.x - E.x, y: M.y - E.y, z: M.z - E.z };
    const dist = Math.hypot(d.x, d.y, d.z);
    return {
      E, M, d, dist,
      lam: Math.atan2(d.y, d.x) / DEG,                       // geozentrische ekliptikale Länge in °
      beta: Math.atan2(d.z, Math.hypot(d.x, d.y)) / DEG,      // geozentrische Breite in °
      helioE: lE / DEG, helioM: Math.atan2(M.y, M.x) / DEG
    };
  }
  /** Geozentrisches Ersatzmodell: Deferent (Radius 1,524, Tempo des Mars) + Epizykel (Radius 1, Tempo der Erde).
      Epizykel-Vektor = −(Ort der Erde) = Richtung Erde → Sonne. Summe = Mars − Erde, also exakt dieselbe Richtung. */
  function epicycle(t, opts = {}) {
    const s = sky(t, Object.assign({}, opts, { incl: false }));
    const def = { x: s.M.x, y: s.M.y };         // Mittelpunkt des Epizykels (von der Erde aus)
    const epi = { x: -s.E.x, y: -s.E.y };       // Epizykel-Radius, parallel zur Linie Erde → Sonne
    const sun = { x: -s.E.x, y: -s.E.y };       // die Sonne läuft im geozentrischen Bild um die Erde
    return { def, epi, planet: { x: def.x + epi.x, y: def.y + epi.y }, sun };
  }
  const wrap180 = x => ((x + 540) % 360) - 180;
  /** Änderung der Länge pro Tag (°/d); negativ = rückläufig (nach Westen) */
  function lamRate(t, opts = {}) {
    const h = 0.25 / YEAR_D;
    return wrap180(sky(t + h, opts).lam - sky(t - h, opts).lam) / (2 * h * YEAR_D);
  }
  const isRetro = (t, opts) => lamRate(t, opts) < 0;
  /** Stillstände um eine Opposition: Beginn und Ende der Rückläufigkeit (Jahre), Dauer (Tage), Bogen (°) */
  function retroWindow(opts = {}) {
    const tOpp = opts.tOpp || 0;
    const find = (lo, hi) => {
      let a = lo, b = hi;
      const fa = lamRate(a, opts);
      for (let k = 0; k < 80; k++) {
        const m = (a + b) / 2, fm = lamRate(m, opts);
        if ((fm < 0) === (fa < 0)) a = m; else b = m;
      }
      return (a + b) / 2;
    };
    const t1 = find(tOpp - 0.3, tOpp), t2 = find(tOpp + 0.3, tOpp);
    return { t1, t2, days: (t2 - t1) * YEAR_D, arc: Math.abs(wrap180(sky(t2, opts).lam - sky(t1, opts).lam)) };
  }

  /* ---------------- Polarstern und Horizont ---------------- */
  /** Höhe des Polarsterns ≈ geografische Breite (er steht weniger als 1° neben dem Himmelspol) */
  const polarisAltitude = lat => lat;
  /** Wie tief „taucht“ ein Gegenstand in d km Entfernung hinter die Wölbung? h ≈ d²/(2R) */
  const hiddenDrop = (dKm, R = R_EARTH_KM) => dKm * dKm / (2 * R);

  /* ---------------- Zufall ---------------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
  const between = (rng, lo, hi, step) => lo + step * Math.floor(rng() * (Math.round((hi - lo) / step) + 1));
  const roundTo = (x, step) => Math.round(x / step) * step;
  const rel = (x, y) => Math.abs(x - y) / Math.abs(y);

  const CITIES = [
    { name: 'Wien', lat: 48.2 }, { name: 'Graz', lat: 47.1 }, { name: 'Linz', lat: 48.3 },
    { name: 'Salzburg', lat: 47.8 }, { name: 'Innsbruck', lat: 47.3 }, { name: 'Klagenfurt', lat: 46.6 }
  ];

  /* Ortspaare, die ungefähr nord-südlich voneinander liegen (Breiten in °) */
  const PAIRS = [
    [{ name: 'Linz', lat: 48.3 }, { name: 'Neapel', lat: 40.9 }],
    [{ name: 'Salzburg', lat: 47.8 }, { name: 'Kopenhagen', lat: 55.7 }],
    [{ name: 'Innsbruck', lat: 47.3 }, { name: 'Oslo', lat: 59.9 }],
    [{ name: 'Innsbruck', lat: 47.3 }, { name: 'Tunis', lat: 36.8 }],
    [{ name: 'Wien', lat: 48.2 }, { name: 'Tromsø', lat: 69.6 }],
    [{ name: 'Graz', lat: 47.1 }, { name: 'Tripolis', lat: 32.9 }]
  ];
  /** Polarstern-Aufgaben für den Beweis-Sammler. kind: 'south' | 'north' | 'dist' */
  function polarisTask(rng, kind) {
    if (kind === 'dist') {
      // zwei Orte: Höhen des Polarsterns ablesen, Nord-Süd-Abstand rechnen
      const [a, b] = pick(rng, PAIRS);
      const [from, to] = rng() < .5 ? [a, b] : [b, a];
      return { kind, from, to, alt1: from.lat, alt2: to.lat, answer: Math.abs(to.lat - from.lat) * KM_PER_DEG, unit: 'km' };
    }
    const c = pick(rng, CITIES);
    // nach Süden höchstens 1800 km: Die neue Höhe soll nie fast gleich der Änderung sein (sonst wäre beides „richtig“)
    const d = between(rng, 400, kind === 'south' ? 1800 : 2600, 10);
    const sign = kind === 'north' ? 1 : -1;
    return { kind, from: c, d, alt1: c.lat, answer: c.lat + sign * d / KM_PER_DEG, unit: '°' };
  }

  /* ---------------- Rechen-Trainer: Zufallsaufgaben ----------------
     Jede Aufgabe: { type, given (Anzeige-Werte), answer, unit, wrong: [{ v, why }] }.
     Alle Antworten werden aus den angezeigten (gerundeten) Werten berechnet. */
  /** Kleinplaneten mit ihren echten großen Halbachsen (AE, gerundet) */
  const ASTEROIDS = [{ n: 'Ceres', a: 2.77 }, { n: 'Vesta', a: 2.36 }, { n: 'Pallas', a: 2.77 }, { n: 'Juno', a: 2.67 }, { n: 'Hygiea', a: 3.14 }, { n: 'Eunomia', a: 2.64 }];
  const KEPLER_TYPES = ['kT', 'ka', 'kRef', 'moonT', 'moonA', 'sat'];
  const ERATO_TYPES = ['eU', 'eAlpha', 'eS', 'eStadien', 'eMars'];

  function keplerTask(rng, type) {
    if (type === 'kT') {
      // Umlaufzeit aus a, Vergleich mit der Erde
      let a; do { a = roundTo(1.4 + rng() * 40, rng() < .5 ? 0.1 : 0.5); } while (Math.abs(a - 1) < 0.35 || Math.abs(Math.sqrt(a) - Math.round(Math.sqrt(a))) < 1e-9 && a < 2);
      a = +a.toFixed(1);
      const T = periodFrom(a);
      return { type, a, answer: T, unit: 'a', wrong: [
        { v: a, why: 'lin' }, { v: a * a * a, why: 'noRoot' }, { v: Math.pow(a, 2 / 3), why: 'swap' }, { v: a * a, why: 'square' }] };
    }
    if (type === 'ka') {
      // große Halbachse aus T
      let T; do { T = roundTo(1.6 + rng() * 120, rng() < .5 ? 0.1 : 1); } while (Math.abs(T - 1) < 0.5);
      T = +T.toFixed(1);
      const a = axisFrom(T);
      return { type, T, answer: a, unit: 'AE', wrong: [
        { v: T, why: 'lin' }, { v: T * T, why: 'noRoot' }, { v: Math.pow(T, 1.5), why: 'swap' }, { v: Math.sqrt(T), why: 'sqrt' }] };
    }
    if (type === 'kRef') {
      // Bezug auf einen anderen Planeten (z. B. Mars), Asteroid gesucht
      // Name und Halbachse gehören zusammen (echte Werte). Das Ergebnis soll keiner der angegebenen Zahlen gleichen.
      const refs = PLANETS.filter(p => ['mars', 'jupiter', 'venus'].includes(p.id));
      let ref, ast, a2, T2;
      do { ref = pick(rng, refs); ast = pick(rng, ASTEROIDS); a2 = ast.a; T2 = periodFrom(a2, ref.a, ref.T); } while (Math.abs(a2 / ref.a - 1) < 0.2 || [ref.a, ref.T, a2].some(x => Math.abs(x / T2 - 1) < .04));
      return { type, ref, name: ast.n, a2, answer: T2, unit: 'a', wrong: [
        { v: ref.T * a2 / ref.a, why: 'lin' }, { v: ref.T * Math.pow(a2 / ref.a, 2 / 3), why: 'swap' }, { v: ref.T * Math.pow(a2 / ref.a, 3), why: 'noRoot' }] };
    }
    if (type === 'moonT' || type === 'moonA') {
      const ref = pick(rng, MOONS.jupiter.slice(0, 3));
      // erfundener „neuer Mond“ zwischen 1,5 und 6 Mio. km, nicht zu nah am Bezugsmond
      let a2; do { a2 = roundTo(1.5e6 + rng() * 4.5e6, 1e4); } while (Math.abs(a2 / ref.a - 1) < 0.3);
      const T2 = +periodFrom(a2, ref.a, ref.T).toFixed(type === 'moonA' ? 1 : 3);
      if (type === 'moonT') return { type, ref, a2, answer: periodFrom(a2, ref.a, ref.T), unit: 'd', wrong: [
        { v: ref.T * a2 / ref.a, why: 'lin' }, { v: ref.T * Math.pow(a2 / ref.a, 2 / 3), why: 'swap' }, { v: Math.pow(a2 / AU_KM, 1.5) * YEAR_D, why: 'sunConst' }] };
      return { type, ref, T2, answer: axisFrom(T2, ref.a, ref.T), unit: 'km', wrong: [
        { v: ref.a * T2 / ref.T, why: 'lin' }, { v: ref.a * Math.pow(T2 / ref.T, 1.5), why: 'swap' }, { v: axisFrom(T2 / YEAR_D) * AU_KM, why: 'sunConst' }] };
    }
    if (type === 'sat') {
      // Erdsatellit, Bezug: der Mond (384 400 km, 27,32 d); Ergebnis in Stunden
      const ref = MOONS.erde[0];
      // nicht genau geostationär, und das Ergebnis in Stunden nie fast gleich den 27,32 Tagen des Mondes
      let r2, Th;
      do { r2 = roundTo(8000 + rng() * 40000, 100); Th = periodFrom(r2, ref.a, ref.T) * 24; } while (Math.abs(r2 - 42200) < 300 || Math.abs(Th / ref.T - 1) < .06);
      return { type, ref, a2: r2, answer: Th, unit: 'h', wrong: [
        { v: ref.T * 24 * r2 / ref.a, why: 'lin' }, { v: periodFrom(r2, ref.a, ref.T), why: 'days' }, { v: Math.pow(r2 / AU_KM, 1.5) * YEAR_D * 24, why: 'sunConst' }] };
    }
    return null;
  }

  function eratoTask(rng, type) {
    if (type === 'eU') {
      const alpha = +(roundTo(3 + rng() * 12, 0.1)).toFixed(1);
      const s = roundTo(arcFrom(U_EARTH_KM, alpha) * (0.96 + rng() * 0.08), 10);
      return { type, alpha, s, answer: circumference(alpha, s), unit: 'km', wrong: [
        { v: alpha * s, why: 'noFull' }, { v: s * alpha / 360, why: 'inverse' }, { v: 360 * s, why: 'noAlpha' }, { v: s / alpha, why: 'noFull' }] };
    }
    if (type === 'eAlpha') {
      const s = roundTo(250 + rng() * 1500, 10);
      const U = 40000;
      return { type, s, U, answer: angleFrom(U, s), unit: '°', wrong: [
        { v: s / U, why: 'noFull' }, { v: U / s, why: 'inverse' }, { v: s / U * 2 * Math.PI, why: 'rad' }] };
    }
    if (type === 'eS') {
      // nie s ≈ 360 km: sonst wäre das Abschreiben der 360° „richtig“
      const U = 40000;
      let alpha; do { alpha = +(roundTo(2 + rng() * 14, 0.1)).toFixed(1); } while (Math.abs(arcFrom(U, alpha) / 360 - 1) < .04);
      return { type, alpha, U, answer: arcFrom(U, alpha), unit: 'km', wrong: [
        { v: U / alpha, why: 'noFull' }, { v: U * 360 / alpha, why: 'inverse' }, { v: U * alpha, why: 'noFull' }] };
    }
    if (type === 'eStadien') {
      // Eratosthenes mit anderer Stadionlänge: Umfang in km
      const L = pick(rng, [157.5, 160, 165, 176.4, 184.8]);
      const alpha = 7.2, s = 5000;
      return { type, alpha, s, L, answer: circumference(alpha, s) * L / 1000, unit: 'km', wrong: [
        { v: circumference(alpha, s) * L, why: 'meter' }, { v: s * L / 1000, why: 'noFull' }, { v: circumference(alpha, s), why: 'stadien' }] };
    }
    if (type === 'eMars') {
      // Gedankenexperiment auf dem Mars (Umfang ≈ 21 300 km)
      const alpha = +(roundTo(4 + rng() * 10, 0.5)).toFixed(1);
      const s = roundTo(arcFrom(21300, alpha), 10);
      return { type, alpha, s, answer: circumference(alpha, s), unit: 'km', wrong: [
        { v: alpha * s, why: 'noFull' }, { v: s * alpha / 360, why: 'inverse' }, { v: 360 * s, why: 'noAlpha' }] };
    }
    return null;
  }

  /** Eine Aufgabe des Rechen-Trainers zum Typ (Kepler 3 oder Eratosthenes); auch die Generatoren der Wiederholung (Welt 10) */
  const trainerTask = (rng, t) => (KEPLER_TYPES.includes(t) ? keplerTask(rng, t) : eratoTask(rng, t));
  /** Ein Durchgang des Rechen-Trainers: 4 Kepler- und 3 Eratosthenes-Aufgaben in fester Reihenfolge */
  function trainerSet(rng) {
    const k = [pick(rng, ['kT', 'ka']), 'kRef', pick(rng, ['moonT', 'moonA']), 'sat'];
    const e = ['eU', pick(rng, ['eAlpha', 'eS']), pick(rng, ['eStadien', 'eMars'])];
    return [k[0], e[0], k[1], e[1], k[2], e[2], k[3]].map(t => trainerTask(rng, t));
  }

  root.KKKepler = {
    DEG, TAU, AU_KM, YEAR_D, DAY_S, R_EARTH_KM, U_EARTH_KM, KM_PER_DEG, STADION, ERATO,
    circumference, angleFrom, arcFrom, shadowLength, shadowAngle,
    periodFrom, axisFrom, keplerConst, PLANETS, HALLEY, MOONS,
    ellipse, solveKepler, orbitAt, sweptArea, sectorAreaE, speedRatio, eForSpeedRatio, strings, ellipsePoint,
    EARTH, MARS, synodic, sky, epicycle, lamRate, isRetro, retroWindow, wrap180,
    polarisAltitude, hiddenDrop, CITIES, PAIRS, polarisTask,
    mulberry32, pick, between, roundTo, rel,
    KEPLER_TYPES, ERATO_TYPES, keplerTask, eratoTask, trainerTask, trainerSet
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
