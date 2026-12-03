'use strict';
/* =====================================================================
   Welt 4 · Verknüpfung relativistischer Effekte (reine Funktionen, ohne DOM)
   Garage, Sternreise, Zwillinge, Geburtstagsgrüße. Läuft im Browser und
   in Node. Einheiten:
     Garage:  Meter, Sekunden, c = 3·10⁸ m/s
     Reisen:  Lichtjahre und Jahre, also c = 1 Lj/Jahr
   ===================================================================== */
(function (root) {
  const C = 3e8; // m/s, wie im Schulbuch

  const gammaBeta = b => (Number.isFinite(b) && b >= 0 && b < 1 ? 1 / Math.sqrt(1 - b * b) : (b === 1 ? Infinity : NaN));
  const betaFromGamma = g => (Number.isFinite(g) && g >= 1 ? Math.sqrt(1 - 1 / (g * g)) : NaN);

  /* ---------------- Garagen-Paradoxon ----------------
     Garagensystem S: Einfahrt bei x = 0, Ausfahrt bei x = Lg.
     Autosystem S′: Heck bei x′ = 0, Front bei x′ = Lc.
     Gemeinsamer Nullpunkt E0: Front passiert die Einfahrt (t = t′ = 0).
     Transformation: x′ = γ(x − vt) + Lc, t′ = γ(t − vx/c²). */
  function garage({ Lg = 4, Lc = 5, beta = .8 } = {}) {
    const g = gammaBeta(beta), v = beta * C;
    const carLen = Lc / g;      // Auto im Garagensystem
    const garLen = Lg / g;      // Garage im Autosystem
    // Ereignisse im Garagensystem (x in m, t in s)
    const ev = {
      E0: { x: 0, t: 0, what: 'Front passiert die Einfahrt' },
      E1: { x: 0, t: carLen / v, what: 'Heck passiert die Einfahrt (Einfahrt schließt)' },
      E2: { x: Lg, t: Lg / v, what: 'Front erreicht die Ausfahrt (Ausfahrt öffnet)' },
      E3: { x: Lg, t: (Lg + carLen) / v, what: 'Heck passiert die Ausfahrt' }
    };
    const toCar = e => ({ x: g * (e.x - v * e.t) + Lc, t: g * (e.t - v * e.x / (C * C)) });
    const car = {};
    for (const k of Object.keys(ev)) car[k] = Object.assign({ what: ev[k].what }, toCar(ev[k]));
    const dt = ev.E2.t - ev.E1.t;            // > 0: E1 vor E2 (beide Tore kurz zu)
    const dtCar = car.E2.t - car.E1.t;       // < 0: E2 vor E1
    const dx = ev.E2.x - ev.E1.x;            // = Lg
    const ratio = Lc / Lg;
    return {
      gamma: g, beta, v, Lg, Lc, carLen, garLen,
      fitsGarageFrame: carLen <= Lg + 1e-12,
      fitsCarFrame: Lc <= garLen + 1e-12,
      garageFrame: ev, carFrame: car,
      dt, dtCar, dx, cdt: C * Math.abs(dt),
      bothClosed: Math.max(0, dt),            // Dauer „beide Tore zu“ im Garagensystem
      spacelike: dx > C * Math.abs(dt),
      flipped: Math.sign(dt) !== Math.sign(dtCar) && dt !== 0,
      gammaMin: ratio > 1 ? ratio : 1,
      betaMin: ratio > 1 ? betaFromGamma(ratio) : 0,
      /** Uhrenstand einer Garagenuhr am Ort x (Garagensystem) zur Autozeit t′ */
      garageClockAtCarTime: (x, tCar) => tCar / g + v * x / (C * C),
      /** Uhrenstand einer Autouhr am Ort x′ (Autosystem) zur Garagenzeit t */
      carClockAtGarageTime: (xc, t) => t / g - v * (xc - Lc) / (C * C)
    };
  }

  /* ---------------- Sternreise (einfach) ----------------
     L0 in Lichtjahren (Erdsystem, Eigenlänge), beta = v/c. */
  function trip({ L0 = 8, beta = .8 } = {}) {
    const g = gammaBeta(beta);
    const tEarth = L0 / beta;          // Flugzeit im Erdsystem
    const tau = tEarth / g;            // Bordzeit (Eigenzeit)
    const sShip = L0 / g;              // Strecke für die Besatzung
    const earthNowShip = tau / g;      // Erduhr „jetzt“ laut Schiff bei Ankunft
    const lead = beta * L0;            // Vorlauf der Sternuhr im Schiffssystem: v·L0/c²
    return { gamma: g, beta, L0, tEarth, tau, sShip, tauShip: sShip / beta, earthNowShip, lead, starClock: earthNowShip + lead };
  }

  /* ---------------- Zwillinge ----------------
     Einstein bleibt, Zweistein fliegt L0 hin und zurück (Umkehr ohne Dauer). */
  function twins({ L0 = 8, beta = .8 } = {}) {
    const g = gammaBeta(beta);
    const half = L0 / beta;
    const tEarth = 2 * half;
    const tau = tEarth / g;
    const legEarthSeen = (tau / 2) / g;       // Erdzeit, die laut Zweistein pro Strecke vergeht (er misst die Erduhr als bewegte Uhr)
    const jump = 2 * beta * L0;               // Gleichzeitigkeitssprung 2·v·L/c²
    return {
      gamma: g, beta, L0, tEarth, tau, diff: tEarth - tau, diffFormula: tEarth * (1 - 1 / g),
      halfEarth: half, halfTau: tau / 2, legEarthSeen, jump,
      nowBefore: legEarthSeen, nowAfter: legEarthSeen + jump,
      balance: legEarthSeen + jump + legEarthSeen
    };
  }

  /** Zweisteins Lage zur Erdzeit T: Ort x (Lj), Bordzeit τ, Erdzeit „jetzt“ laut Zweistein. */
  function twinState({ L0 = 8, beta = .8 } = {}, T) {
    const tw = twins({ L0, beta });
    const t = Math.max(0, Math.min(tw.tEarth, T));
    const out = t <= tw.halfEarth;
    const x = out ? beta * t : L0 - beta * (t - tw.halfEarth);
    const tau = t / tw.gamma;
    // Gleichzeitigkeitslinie durch (x, t): t_E = t − β·x (hin) bzw. t + β·x (zurück)
    const nowEarth = out ? t - beta * x : t + beta * x;
    return { t, x, tau, out, nowEarth, phase: t < tw.halfEarth ? 'hin' : (t < tw.tEarth ? 'zurück' : 'da') };
  }

  /* ---------------- Geburtstagsgrüße (Lichtsignale) ----------------
     Jeder sendet einmal pro eigenem Jahr (n = 1, 2, …) bis zum Wiedersehen.
     Rückgabe: Empfangszeiten (Erdzeit) beider Richtungen. */
  function greetings({ L0 = 8, beta = .8 } = {}) {
    const tw = twins({ L0, beta });
    const k = Math.sqrt((1 + beta) / (1 - beta)); // Dopplerfaktor (Welt 5)
    const eps = 1e-9;
    const toZweistein = []; // Einsteins Grüße, Empfang bei Zweistein
    for (let n = 1; n <= Math.floor(tw.tEarth + eps); n++) {
      let tr = n / (1 - beta);                                  // holt ihn auf dem Hinflug ein
      if (tr > tw.halfEarth + eps) tr = (L0 + beta * tw.halfEarth + n) / (1 + beta); // Rückflug
      toZweistein.push({ n, sent: n, recvEarthTime: Math.min(tr, tw.tEarth), recvTau: Math.min(tr, tw.tEarth) / tw.gamma });
    }
    const toEinstein = []; // Zweisteins Grüße, Empfang bei Einstein
    for (let n = 1; n <= Math.floor(tw.tau + eps); n++) {
      const tSend = n * tw.gamma;                               // Erdzeit des Sendens
      const st = twinState({ L0, beta }, tSend);
      toEinstein.push({ n, sentTau: n, sentEarthTime: tSend, recvEarthTime: tSend + st.x });
    }
    const seeTurn = tw.halfEarth + L0; // Einstein sieht die Umkehr
    const count = (arr, T) => arr.filter(g => g.recvEarthTime <= T + eps).length;
    return {
      k, toZweistein, toEinstein, seeTurn,
      zweisteinOut: count(toZweistein, tw.halfEarth),
      zweisteinBack: toZweistein.length - count(toZweistein, tw.halfEarth),
      einsteinBefore: count(toEinstein, seeTurn),
      einsteinAfter: toEinstein.length - count(toEinstein, seeTurn),
      receivedByZweistein: T => count(toZweistein, T),
      receivedByEinstein: T => count(toEinstein, T)
    };
  }

  /* ---------------- Station passieren (Rezept-Trainer) ----------------
     Raumschiff mit Eigenlänge L0 (m) fliegt an einer Station vorbei. Die Stationsuhr
     misst Bug → Heck an einem Ort: Eigenzeit. */
  function station({ L0 = 300, beta = .6 } = {}) {
    const g = gammaBeta(beta), v = beta * C;
    const lenStation = L0 / g;               // Schiff im Stationssystem
    const tStation = lenStation / v;         // Eigenzeit (eine Uhr)
    const tShip = L0 / v;                    // Schiffssystem: zwei Uhren
    return { gamma: g, beta, L0, lenStation, tStation, tShip, check: tShip / g };
  }

  root.KKLink = { C, gammaBeta, betaFromGamma, garage, trip, twins, twinState, greetings, station };
})(typeof globalThis !== 'undefined' ? globalThis : this);
