'use strict';
/* =====================================================================
   Welt 2 · gemeinsame Physik (reine Funktionen, ohne DOM)
   Dieselben Formeln wie in der Mitschrift. Läuft im Browser und in Node.
   ===================================================================== */
(function (root) {
  const C = 3e8; // m/s

  const isBeta = b => Number.isFinite(b) && b >= 0 && b < 1;
  const gammaBeta = b => (isBeta(b) ? 1 / Math.sqrt(1 - b * b) : (b === 1 ? Infinity : NaN));
  const gamma = v => gammaBeta(v / C);
  const betaFromGamma = g => (Number.isFinite(g) && g >= 1 ? Math.sqrt(1 - 1 / (g * g)) : NaN);
  const velocityFromGamma = g => C * betaFromGamma(g);

  const timeDilation = (dt0, b) => gammaBeta(b) * dt0;
  const properTime = (dt, b) => dt / gammaBeta(b);
  const lengthContraction = (L0, b) => L0 / gammaBeta(b);
  const properLength = (L, b) => L * gammaBeta(b);

  /** Überlebensanteil nach Eigenzeit t bei mittlerer Lebensdauer tau0 */
  const survival = (t, tau0 = 2.2e-6) => (t >= 0 ? Math.exp(-t / tau0) : NaN);

  /** Myon: Anteil, der aus Höhe h (im jeweiligen System) den Boden erreicht. */
  function muonFraction({ h = 10000, beta = 0.999, frame = 'earth', tau0 = 2.2e-6 } = {}) {
    const g = gammaBeta(beta);
    if (frame === 'classic') {
      const t = h / (beta * C); // Flugzeit, mit klassischer Lebensdauer tau0
      return { gamma: 1, tau: tau0, h, t, fraction: Math.exp(-t / tau0), range: beta * C * tau0 };
    }
    if (frame === 'muon') {
      const L = h / g;             // kontrahierte Atmosphäre
      const t = L / (beta * C);    // Eigenzeit des Myons bis zum Boden
      return { gamma: g, tau: tau0, h: L, t, fraction: Math.exp(-t / tau0), range: beta * C * tau0 };
    }
    const tau = g * tau0;          // im Erdsystem verlängerte Lebensdauer
    const t = h / (beta * C);      // Erdzeit bis zum Boden
    return { gamma: g, tau, h, t, fraction: Math.exp(-t / tau), range: beta * C * tau };
  }

  /** Alltagsnäherung: (γ − 1) ≈ v²/(2c²), Zeitdifferenz nach T Sekunden */
  const gammaMinusOne = v => {
    const b = v / C;
    return b * b / 2;
  };
  const everydayDrift = (v, T) => gammaMinusOne(v) * T; // Sekunden

  root.KKRel = {
    C, isBeta, gammaBeta, gamma, betaFromGamma, velocityFromGamma,
    timeDilation, properTime, lengthContraction, properLength,
    survival, muonFraction, gammaMinusOne, everydayDrift
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
