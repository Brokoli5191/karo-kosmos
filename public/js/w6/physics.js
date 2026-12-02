'use strict';
/* =====================================================================
   Welt 6 · Physik der optischen Verzerrung (reine Funktionen, ohne DOM)
   Alles exakt aus der Lichtlaufzeit berechnet, nichts skizziert.
   Läuft im Browser und in Node (globalThis.KKSeen).
   Einheiten meist mit c = 1: Lichtsekunden (Ls) und Sekunden oder
   Lichtjahre (Lj) und Jahre. Dann ist v = β.
   ===================================================================== */
(function (root) {
  const C = 3e8; // m/s
  const DEG = Math.PI / 180;

  const isBeta = b => Number.isFinite(b) && b >= 0 && b < 1;
  const gammaBeta = b => (isBeta(b) ? 1 / Math.sqrt(1 - b * b) : (b === 1 ? Infinity : NaN));

  /* ---------- Quer anfliegender Stab ----------
     Beobachter O ruht im Ursprung. Der Stab steht quer zu seiner Geschwindigkeit und fliegt
     längs −x direkt auf O zu. xNow = gemessene Entfernung zur Fotozeit T (alle Punkte gleich:
     gemessen gerade), y = seitlicher Abstand eines Punktes.
     Licht, das genau zur Zeit T bei O ankommt, war τ unterwegs. Damals war der Stab um v·τ
     weiter weg: c·τ = √((xNow + v·τ)² + y²)
       ⇒ τ = [β·xNow + √(xNow² + (1 − β²)·y²)] / (c·(1 − β²)). */
  function lightTime(xNow, y, beta, c = 1) {
    if (!isBeta(beta)) return NaN;
    const k = 1 - beta * beta;
    return (beta * xNow + Math.sqrt(xNow * xNow + k * y * y)) / (c * k);
  }
  /** Ort beim Aussenden (gesehene Lage): X = xNow + v·τ (c = 1) */
  const seenX = (xNow, y, beta) => xNow + beta * lightTime(xNow, y, beta);
  /** Gesehene Lage der Stabmitte (y = 0): X = xNow/(1 − β) */
  const seenCenter = (xNow, beta) => (isBeta(beta) ? xNow / (1 - beta) : NaN);
  /** Gesehene Punkte des Stabs von −half bis +half */
  function seenCurve(xNow, beta, half, n = 41) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const y = -half + 2 * half * i / (n - 1);
      pts.push({ y, X: seenX(xNow, y, beta), tau: lightTime(xNow, y, beta) });
    }
    return pts;
  }
  /**
   * Die gesehenen Punkte liegen auf einer Hyperbel (rechter Ast, X ≥ xNow):
   * (X − X₀)²/a² − y²/b² = 1 mit X₀ = xNow/(1 − β²), a = β·xNow/(1 − β²), b = γ·xNow.
   * Scheitel = gesehene Mitte xNow/(1 − β), Asymptoten X − X₀ = ±β·γ·y.
   */
  function hyperbola(xNow, beta) {
    const k = 1 - beta * beta, g = gammaBeta(beta);
    return { vertex: xNow / (1 - beta), center: xNow / k, a: beta * xNow / k, b: g * xNow, wing: beta * g, D: beta > 0 ? xNow / beta : Infinity };
  }
  /** Form der Mitschrift: X²(1/β² − 1) − 2·D·X/β + D² − y² = 0 mit D = xNow/β (0 = Punkt liegt auf der Hyperbel) */
  function hyperbolaResidual(X, y, xNow, beta) {
    const D = xNow / beta;
    return X * X * (1 / (beta * beta) - 1) - 2 * D * X / beta + D * D - y * y;
  }
  /**
   * Laufzeit-Kamera: Licht wird dt vor dem Foto ausgesandt. Wo war der Punkt, und wann kommt es an?
   * offset > 0: kommt erst nach dem Foto an (zu spät losgeschickt), offset < 0: war schon vorher da.
   */
  function emission(xNow, y, beta, dt) {
    const X = xNow + beta * dt;
    const dist = Math.hypot(X, y);
    return { X, dist, offset: dist - dt };
  }

  /* ---------- Scheinbare Geschwindigkeit ----------
     Objekt fliegt mit v direkt auf den Beobachter zu (away: direkt weg). Zwei Ereignisse:
     bei d1 (Zeit t1) und nach der Strecke s (Zeit t2 = t1 + s/v). Licht kommt an bei t + d/c.
     c = 1 (Lj und Jahre). */
  function race({ beta, d1, s, t1 = 0, away = false }) {
    const dt = s / beta;
    const d2 = away ? d1 + s : d1 - s;
    const t2 = t1 + dt;
    const a1 = t1 + d1, a2 = t2 + d2;
    return { beta, d1, d2, s, t1, t2, dt, a1, a2, dtSeen: a2 - a1, vSeen: s / (a2 - a1), away };
  }
  /** Annäherung: v_schein = v/(1 − v/c) (in Vielfachen von c) */
  const apparentApproach = b => b / (1 - b);
  /** Wegflug (Ergänzung): v/(1 + v/c), nie mehr als c/2 */
  const apparentRecede = b => b / (1 + b);
  /** Umkehrung: aus v_schein (in c) die echte Geschwindigkeit β = v_schein/(1 + v_schein) */
  const betaFromApparent = vs => vs / (1 + vs);
  /** Gesehene Dauer bei einem anfliegenden Objekt: gemessene Dauer mal (1 − β) */
  const seenDuration = (dt, beta, away = false) => dt * (away ? 1 + beta : 1 - beta);
  /** Uhr im Anflug: gemessen γ·Δt₀ (Zeitdilatation), gesehen γ·(1 − β)·Δt₀ = √((1 − β)/(1 + β))·Δt₀ */
  const seenTick = (dt0, beta, away = false) => gammaBeta(beta) * (away ? 1 + beta : 1 - beta) * dt0;
  /** Bonus: schräger Anflug (Jets): v_schein = v·sin θ/(1 − β·cos θ), θ = Winkel zur Sichtlinie */
  const apparentTransverse = (beta, thetaDeg) => beta * Math.sin(thetaDeg * DEG) / (1 - beta * Math.cos(thetaDeg * DEG));
  /** Bonus: größte schräge Scheingeschwindigkeit β·γ bei cos θ = β */
  const transverseMax = beta => ({ thetaDeg: Math.acos(beta) / DEG, vSeen: beta * gammaBeta(beta) });

  /* ---------- Lichtlaufzeit ---------- */
  /** Laufzeit in s für eine Strecke in m */
  const travelTime = meters => meters / C;

  /* ---------- Bonus: Aberration und Doppler im Bullauge ----------
     θ = Winkel zwischen Flugrichtung und Richtung zum Stern im Ruhesystem der Sterne,
     θ' = derselbe Winkel im Raumschiff: cos θ' = (cos θ + β)/(1 + β·cos θ). */
  const aberrCos = (cosT, beta) => (cosT + beta) / (1 + beta * cosT);
  const aberrDeg = (thetaDeg, beta) => Math.acos(Math.max(-1, Math.min(1, aberrCos(Math.cos(thetaDeg * DEG), beta)))) / DEG;
  /** Dopplerfaktor für das Licht eines ruhenden Sterns im Raumschiff: D = γ·(1 + β·cos θ) = 1/(γ·(1 − β·cos θ')) */
  const dopplerStar = (cosT, beta) => gammaBeta(beta) * (1 + beta * cosT);
  /** Bonus Terrell: Würfel (Kante L) fliegt quer zur Blickrichtung. Vorderseite L/γ, sichtbare Rückseite β·L – wie um arcsin β gedreht. */
  function terrellCube(L, beta) {
    return { front: L / gammaBeta(beta), side: beta * L, angleDeg: Math.asin(beta) / DEG };
  }

  /* ---------- Reihenfolgen in Herleitungen ----------
     deps[i] = Schritte, die vor Schritt i stehen müssen. Jede Reihenfolge, die das einhält,
     ist richtig (unabhängige Schritte dürfen tauschen). → erste falsche Stelle oder −1. */
  function firstBadOrder(order, deps) {
    const seen = new Set();
    for (let k = 0; k < order.length; k++) {
      const s = order[k];
      if ((deps[s] || []).some(d => !seen.has(d))) return k;
      seen.add(s);
    }
    return -1;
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
  const r2 = x => Math.round(x * 100) / 100;

  /** Überlicht-Rätsel, Fall 1: glatte Zahlen (Δt ganzzahlig, s = β·Δt mit höchstens 2 Nachkommastellen) */
  function genRace(rng) {
    const beta = pick(rng, [0.6, 0.7, 0.75, 0.8, 0.9]);
    const dt = pick(rng, [4, 5, 6, 8, 10, 12]);
    const s = r2(beta * dt);
    const d2 = pick(rng, [1, 2, 3, 4, 5]);
    return race({ beta, d1: r2(d2 + s), s });
  }
  /** Fall 2: nur die Formel (andere Geschwindigkeiten als in Fall 1) */
  const genFormula = rng => ({ beta: pick(rng, [0.55, 0.65, 0.85, 0.95]) });
  /** Fall 3: Umkehrung aus dem Teleskopbild */
  const genInverse = rng => { const vs = pick(rng, [1.5, 2, 3, 4, 5, 9]); return { vs, beta: betaFromApparent(vs) }; };
  /** Fall 4: Uhr im Anflug, Borduhr blinkt jede Stunde (60 min Eigenzeit) */
  const genClock = rng => { const beta = pick(rng, [0.5, 0.6, 0.75, 0.8, 0.9]); return { beta, dt0: 60, gamma: gammaBeta(beta), measured: 60 * gammaBeta(beta), seen: seenTick(60, beta) }; };

  /** Sehen-oder-Messen-Detektiv: Zahlen je Falltyp */
  const DETECTIVE_TYPES = ['photo', 'marks', 'telescope', 'clocks', 'jupiter', 'blink'];
  function genDetective(type, rng) {
    switch (type) {
      case 'photo': { // Foto vom quer anfliegenden Stab: Mitte erscheint bei x/(1 − β)
        const beta = pick(rng, [0.5, 0.6, 0.75, 0.8]);
        const x = pick(rng, [3e5, 6e5, 9e5, 1.2e6]); // km
        return { type, beta, x, answer: x / (1 - beta) };
      }
      case 'marks': { // gleichzeitig gesetzte Marken: L = L0/γ
        const beta = pick(rng, [0.6, 0.8, 0.9]);
        const L0 = pick(rng, [100, 150, 200, 300]);
        return { type, beta, L0, gamma: gammaBeta(beta), answer: L0 / gammaBeta(beta) };
      }
      case 'telescope': { // gesehen v_schein ⇒ echtes v
        const vs = pick(rng, [1.5, 2, 3, 4, 9]);
        return { type, vs, answer: betaFromApparent(vs) };
      }
      case 'clocks': { // Borduhr gegen synchronisierte Erduhren: Δt = γ·Δt0
        const beta = pick(rng, [0.6, 0.8, 0.9]);
        const dt0 = pick(rng, [2, 3, 4, 6]); // h
        return { type, beta, dt0, gamma: gammaBeta(beta), answer: gammaBeta(beta) * dt0 };
      }
      case 'jupiter': { // Lichtlaufzeit vom Jupiter (588,5 bis 968,5 Mio. km)
        const dkm = pick(rng, [6.3e8, 6.9e8, 7.5e8, 8.1e8, 9.0e8]);
        return { type, dkm, answer: travelTime(dkm * 1e3) / 60 }; // min
      }
      case 'blink': { // Uhr im Anflug: gesehen γ·(1 − β)·60 min
        const beta = pick(rng, [0.5, 0.6, 0.75, 0.8, 0.9]);
        return { type, beta, gamma: gammaBeta(beta), measured: 60 * gammaBeta(beta), answer: seenTick(60, beta) };
      }
      default: return null;
    }
  }

  root.KKSeen = {
    C, DEG, isBeta, gammaBeta,
    lightTime, seenX, seenCenter, seenCurve, hyperbola, hyperbolaResidual, emission,
    race, apparentApproach, apparentRecede, betaFromApparent, seenDuration, seenTick, apparentTransverse, transverseMax,
    travelTime, aberrCos, aberrDeg, dopplerStar, terrellCube,
    firstBadOrder, mulberry32, pick,
    genRace, genFormula, genInverse, genClock, DETECTIVE_TYPES, genDetective
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
