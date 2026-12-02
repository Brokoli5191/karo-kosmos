'use strict';
/* =====================================================================
   Welt 3 · Physik der Gleichzeitigkeit (reine Funktionen, ohne DOM)
   Bahnsteigsystem S: Koordinaten (t, x). Zugsystem S′ fährt mit v = β·c
   in +x-Richtung. Bei t = t′ = 0 liegen beide Ursprünge übereinander.
   Läuft im Browser und in Node (Tests).
   ===================================================================== */
(function (root) {
  const C = 3e8;                 // m/s
  const C_NS = 0.3;              // m/ns – praktisch für Zahlen in ns

  const gammaBeta = b => (Number.isFinite(b) && b >= 0 && b < 1 ? 1 / Math.sqrt(1 - b * b) : (b === 1 ? Infinity : NaN));

  /** Ereignis aus dem Bahnsteigsystem ins Zugsystem (t in s, x in m). */
  function toTrain({ t, x }, beta) {
    const g = gammaBeta(beta);
    return { t: g * (t - beta * x / C), x: g * (x - beta * C * t) };
  }
  /** Ereignis aus dem Zugsystem ins Bahnsteigsystem. */
  function toPlatform({ t, x }, beta) {
    const g = gammaBeta(beta);
    return { t: g * (t + beta * x / C), x: g * (x + beta * C * t) };
  }

  /** Zeitabstand zweier Ereignisse (Δx entlang der Bewegung) in einem IS mit β: Δt′ = γ·(Δt − v·Δx/c²) */
  const dtIn = (dx, dt, beta) => gammaBeta(beta) * (dt - beta * dx / C);

  /** Vorsprung der hinteren Zuguhr, vom Bahnsteig aus: Δt = v·L₀/c² (L₀ = Abstand der Uhren im Zugsystem) */
  const clockLead = (L0, beta) => beta * L0 / C;

  /** Anzeige einer Zuguhr am Zug-Ort x′ zur Bahnsteigzeit t (Zuguhren im Zugsystem synchronisiert, x′ = 0 zeigt bei t = 0 null). */
  const trainClock = (xTrain, t, beta) => t / gammaBeta(beta) - beta * xTrain / C;

  /** Lampe in der Zugmitte: Eintreffen hinten und vorne in beiden Systemen (Sekunden). */
  function lamp(L0, beta) {
    const g = gammaBeta(beta);
    const L = L0 / g;
    const half = L / 2;
    const train = (L0 / 2) / C;
    const back = half / (C * (1 + beta));     // hintere Wand läuft dem Licht entgegen
    const front = half / (C * (1 - beta));    // vordere Wand flieht
    return {
      gamma: g, L, trainBack: train, trainFront: train,
      back, front, diff: front - back,
      diffFormula: g * beta * L0 / C,          // = γ·v·L₀/c²
      clockBackAtArrival: trainClock(-L0 / 2, back, beta),
      clockFrontAtArrival: trainClock(L0 / 2, front, beta)
    };
  }

  /** Profi-Check: passt die Lampe zum Uhrenvorsprung? */
  function proCheck(L0, beta) {
    const l = lamp(L0, beta);
    const lead = clockLead(L0, beta);
    const frontRuns = l.diff / l.gamma;        // so viel läuft die bewegte vordere Uhr weiter
    return { back: l.back, front: l.front, platformGap: l.diff, frontRuns, lead, catchUp: frontRuns - lead };
  }

  /** Blitz-Variante: Blitze bei t = 0 an beiden Zugenden (Bahnsteig-gleichzeitig). Einstein steht in der Bahnsteigmitte, Zweistein in der Zugmitte. */
  function bolts(L0, beta) {
    const g = gammaBeta(beta);
    const L = L0 / g, half = L / 2;
    const front = toTrain({ t: 0, x: half }, beta);
    const back = toTrain({ t: 0, x: -half }, beta);
    const d0 = L0 / 2;
    return {
      gamma: g, L,
      einstein: { dist: half, emitFront: 0, emitBack: 0, recvFront: half / C, recvBack: half / C },
      zweistein: { dist: d0, emitFront: front.t, emitBack: back.t, recvFront: front.t + d0 / C, recvBack: back.t + d0 / C },
      platformRecvFront: half / (C * (1 + beta)),
      platformRecvBack: half / (C * (1 - beta))
    };
  }

  /** Kausalität: 'space' (Δx > c·Δt), 'light' (Δx = c·Δt), 'time' (Δx < c·Δt) */
  function classify(dx, dt, eps = 1e-9) {
    const a = Math.abs(dx), b = C * Math.abs(dt);
    if (Math.abs(a - b) <= eps * Math.max(1, a, b)) return 'light';
    return a > b ? 'space' : 'time';
  }
  /** v/c des IS (entlang der Verbindungslinie), in dem die Ereignisse gleichzeitig sind: v = c²·Δt/Δx. Nur für 'space' sinnvoll. */
  const simultaneousBeta = (dx, dt) => (classify(dx, dt) === 'space' ? C * dt / dx : NaN);

  /** Zuglänge, Version 1: Bahnhof markiert gleichzeitig (Bahnhofs-IS). Marken liegen am Bahnsteig. */
  function lengthV1(L0, beta) {
    const g = gammaBeta(beta), L = L0 / g;
    const dtTrain = beta * L0 / C;             // im Zug: vorne früher
    const drift = beta * C * dtTrain;          // so weit wandert die vordere Marke nach hinten
    return { gamma: g, station: L, dtTrain, drift, sepTrain: L0 - drift };
  }
  /** Zuglänge, Version 2: Zug feuert gleichzeitig (Zug-IS). Flecken landen am Bahnsteig. */
  function lengthV2(L0, beta) {
    const g = gammaBeta(beta), L = L0 / g;
    const dtStation = g * beta * L0 / C;       // im Bahnhof: vorne später
    const drift = beta * C * dtStation;        // so weit fährt der Zug in dieser Zeit
    return { gamma: g, train: L0, L, dtStation, drift, sepStation: L + drift };
  }

  /* ---------- Zufall (reproduzierbar) ---------- */
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const pick = (rng, arr) => arr[Math.floor(rng() * arr.length)];
  function shuffled(rng, arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  /** Reihenfolge-Richter: n Ereignis-Paare. Δx in m, Δt in µs (B nach A im Bahnsteigsystem). Immer mindestens ein Lichtfall. */
  function orderCases(rng, n = 8) {
    const kinds = ['light'];
    while (kinds.length < n) kinds.push(kinds.length % 2 ? 'space' : 'time');
    const out = [];
    const usedSpace = new Set();
    for (const kind of shuffled(rng, kinds)) {
      const k = pick(rng, [1, 2, 3, 4]);
      const dx = 300 * k;                       // m
      let ratio;                                 // c·Δt / Δx
      if (kind === 'light') ratio = 1;
      else if (kind === 'time') ratio = pick(rng, [1.5, 2, 3, 4]);
      else {
        const pool = [0.25, 0.4, 0.5, 0.6, 0.75, 0.8].filter(r => !usedSpace.has(r));
        ratio = pick(rng, pool.length ? pool : [0.5]);
        usedSpace.add(ratio);
      }
      const dtUs = Math.round(ratio * k * 1000) / 1000; // c = 300 m/µs ⇒ Δt = ratio·Δx/300
      out.push({ kind, dx, dtUs, beta: kind === 'space' ? ratio : NaN });
    }
    return out;
  }

  /** Sehen oder Passieren: Beobachter am Bahnsteig, zwei Lampen. Zeiten in ns, Abstände in m (Vielfache von 30 m ⇒ glatte Laufzeiten). */
  const runNs = d => d * 10 / 3; // Laufzeit in ns für d in m (exakt für Vielfache von 3 m)
  function signalCase(rng, type) {
    const t = type || pick(rng, ['same', 'flip', 'seenSame']);
    const dists = [30, 60, 90, 120, 150, 180, 210, 240];
    const base = pick(rng, [0, 100, 200, 300]);
    let dA, dB, eA, eB;
    if (t === 'same') {
      [dA, dB] = shuffled(rng, dists).slice(0, 2);
      eA = eB = base;
    } else if (t === 'flip') {
      // der Nähere wird zuerst gesehen, hat aber später ausgesendet
      dA = pick(rng, [30, 60, 90]); dB = dA + pick(rng, [90, 120, 150]);
      const lag = pick(rng, [100, 200]);
      eB = base; eA = base + lag;
    } else {
      // gleichzeitig gesehen, aber nicht gleichzeitig passiert
      dA = pick(rng, [30, 60]); dB = dA + pick(rng, [60, 90, 120, 150]);
      eA = base + runNs(dB - dA); eB = base;
    }
    if (rng() < .5) { [dA, dB] = [dB, dA]; [eA, eB] = [eB, eA]; }
    const rA = eA + runNs(dA), rB = eB + runNs(dB);
    const verdict = Math.abs(eA - eB) < 1e-6 ? 'same' : (eA < eB ? 'A' : 'B');
    return { type: t, dA, dB, rA, rB, eA, eB, verdict };
  }

  root.KKSim = {
    C, C_NS, gammaBeta, toTrain, toPlatform, dtIn, clockLead, trainClock,
    lamp, proCheck, bolts, classify, simultaneousBeta, lengthV1, lengthV2,
    mulberry32, pick, shuffled, orderCases, signalCase, runNs
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
