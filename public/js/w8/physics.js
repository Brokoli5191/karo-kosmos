'use strict';
/* =====================================================================
   Welt 8 · gemeinsame Physik (reine Funktionen, ohne DOM)
   Bezugssysteme, Kreisbewegung, Scheinkräfte, Coriolis, Foucault.
   Dazu die Zufalls-Aufgaben (Rechen-Trainer, IS-Detektiv) und die
   Kräfte-Szenen, damit Node sie testen kann. Hängt sich an KKRot.
   ===================================================================== */
(function (root) {
  const TAU = 2 * Math.PI;
  const G = 9.81;                      // m/s²
  const DAY = 86400;                   // s (24 h)
  const SIDEREAL_DAY = 86164.0905;     // s (23 h 56 min 4 s, Drehung gegenüber den Sternen)
  const OMEGA_E = TAU / DAY;           // 7,2722·10⁻⁵ 1/s
  const OMEGA_E_HEFT = 7.27e-5;        // Wert im Formelheft
  const OMEGA_SID = TAU / SIDEREAL_DAY; // 7,2921·10⁻⁵ 1/s (Bonus)
  const R_EARTH = 6.371e6;             // m
  const rad = d => d * Math.PI / 180;

  /* ---------------- Formeln ---------------- */
  const omegaFromT = T => TAU / T;                 // ω = 2π/T
  const periodFromOmega = w => TAU / w;            // T = 2π/ω
  const speed = (w, r) => w * r;                   // v = ω·r
  const speedT = (r, T) => TAU * r / T;            // v = 2πr/T
  const centripetal = (m, v, r) => m * v * v / r;  // F = m·v²/r
  const centripetalW = (m, w, r) => m * w * w * r; // F = m·ω²·r
  const coriolis = (m, v, w) => 2 * m * v * w;     // F = 2·m·v·ω (v ⟂ ω)
  const coriolisAcc = (v, w) => 2 * v * w;
  /** Bonus: waagrechter Anteil auf der Erde bei der Breite φ (Grad): 2·m·v·ω·sin φ */
  const coriolisHorizontal = (m, v, w, phi) => 2 * m * v * w * Math.sin(rad(phi));
  const galilei = (u, v) => u - v;                 // u′ = u − v
  /** Bonus: Bahngeschwindigkeit eines Punktes der Erdoberfläche bei der Breite φ */
  const surfaceSpeed = (phi, w = OMEGA_E_HEFT, R = R_EARTH) => w * R * Math.cos(rad(phi));
  /** Foucault-Pendel: Dauer einer vollen Drehung der Schwingungsebene (h); am Äquator ∞ */
  function foucaultPeriodH(phi, dayH = SIDEREAL_DAY / 3600) {
    const s = Math.abs(Math.sin(rad(phi)));
    return s < 1e-9 ? Infinity : dayH / s;
  }
  /** Drehrate der Schwingungsebene in Grad pro Stunde; positiv = im Uhrzeigersinn (Nordhalbkugel) */
  const foucaultRate = (phi, dayH = SIDEREAL_DAY / 3600) => 360 * Math.sin(rad(phi)) / dayH;

  /* ---------------- Drehscheibe ----------------
     Scheibe (Radius R) dreht mit ω > 0 gegen den Uhrzeigersinn (von oben). Die Kugel gleitet
     reibungsfrei: Im Inertialsystem ist ihre Bahn eine Gerade mit konstanter Geschwindigkeit.
     Das mitrotierende System sieht dieselbe Bewegung, nur um −ω·t gedreht. Bei t = 0 decken sich beide. */
  const rotate = (p, a) => { const c = Math.cos(a), s = Math.sin(a); return { x: c * p.x - s * p.y, y: s * p.x + c * p.y }; };
  /**
   * Startzustand im Inertialsystem.
   * 'release': Kugel ruht auf der Scheibe bei (r, 0), Faden wird durchgeschnitten → v = ω·r tangential (+y).
   * 'center': Start in der Mitte, radial nach +x mit u (dort bewegt sich die Scheibe nicht, also auch relativ zur Scheibe u).
   * 'throw': Wurf vom Rand (R, 0) mit u relativ zur Scheibe genau zur Achse → v = (−u, ω·R).
   */
  function diskStart(kind, { w = 1, r = .5, u = 1, R = 1 } = {}) {
    if (kind === 'center') return { x: 0, y: 0, vx: u, vy: 0 };
    if (kind === 'throw') return { x: R, y: 0, vx: -u, vy: w * R };
    return { x: r, y: 0, vx: 0, vy: w * r };
  }
  function diskPos(s, w, t) {
    const p = { x: s.x + s.vx * t, y: s.y + s.vy * t };
    return { is: p, rot: rotate(p, -w * t) };
  }
  /** Geschwindigkeit relativ zur Scheibe, in Koordinaten des mitrotierenden Systems: v′ = R(−ωt)·(v − ω×p) */
  function diskRelVel(s, w, t) {
    const px = s.x + s.vx * t, py = s.y + s.vy * t;
    return rotate({ x: s.vx + w * py, y: s.vy - w * px }, -w * t);
  }
  /** Zeitpunkt, an dem die Kugel den Kreis mit Radius Rr verlässt (Infinity: nie) */
  function exitTime(s, Rr) {
    const a = s.vx * s.vx + s.vy * s.vy, b = 2 * (s.x * s.vx + s.y * s.vy), c = s.x * s.x + s.y * s.y - Rr * Rr;
    if (a === 0) return Infinity;
    const D = b * b - 4 * a * c;
    if (D < 0) return Infinity;
    const t = (-b + Math.sqrt(D)) / (2 * a);
    return t > 1e-12 ? t : Infinity;
  }
  /** Scheinkräfte im mitrotierenden System (rotierende Koordinaten): Zentrifugal m·ω²·ρ nach außen, Coriolis −2m·ω×v′ */
  function fictitious(s, w, t, m) {
    const p = diskPos(s, w, t).rot, v = diskRelVel(s, w, t);
    return {
      cf: { x: m * w * w * p.x, y: m * w * w * p.y },
      co: { x: 2 * m * w * v.y, y: -2 * m * w * v.x },
      v
    };
  }

  /* ---------------- Wetterkarte (Modell) ----------------
     Luftpaket im Druckfeld p(r) = 1015 hPa ∓ 20 hPa·exp(−r²/2L²) (Tief/Hoch).
     a = −∇p/ρ − f·k×v − k·v,  f = 2·ω_Erde·sin φ  (Nordhalbkugel f > 0, Südhalbkugel f < 0). */
  const AIR = { rho: 1.2, p0: 1015, dp: 20, L: 4.5e5, k: 3e-5 };
  const coriolisParam = phi => 2 * OMEGA_E_HEFT * Math.sin(rad(phi));
  function airAcc(x, y, vx, vy, { low = true, phi = 50, k = AIR.k } = {}) {
    const L2 = AIR.L * AIR.L;
    const g = AIR.dp * 100 * Math.exp(-(x * x + y * y) / (2 * L2)) / L2; // |∇p|/r in Pa/m²
    const s = low ? -1 : 1;
    const f = coriolisParam(phi);
    return { x: s * g * x / AIR.rho + f * vy - k * vx, y: s * g * y / AIR.rho - f * vx - k * vy };
  }
  /** Ein RK4-Schritt für ein Luftpaket { x, y, vx, vy } (m, m/s) */
  function airStep(p, dt, o) {
    const f = (x, y, vx, vy) => { const a = airAcc(x, y, vx, vy, o); return [vx, vy, a.x, a.y]; };
    const k1 = f(p.x, p.y, p.vx, p.vy);
    const k2 = f(p.x + k1[0] * dt / 2, p.y + k1[1] * dt / 2, p.vx + k1[2] * dt / 2, p.vy + k1[3] * dt / 2);
    const k3 = f(p.x + k2[0] * dt / 2, p.y + k2[1] * dt / 2, p.vx + k2[2] * dt / 2, p.vy + k2[3] * dt / 2);
    const k4 = f(p.x + k3[0] * dt, p.y + k3[1] * dt, p.vx + k3[2] * dt, p.vy + k3[3] * dt);
    const d = i => (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]) * dt / 6;
    return { x: p.x + d(0), y: p.y + d(1), vx: p.vx + d(2), vy: p.vy + d(3) };
  }
  /** Luftdruck (hPa) im Abstand r */
  const pressure = (r, low = true) => AIR.p0 + (low ? -1 : 1) * AIR.dp * Math.exp(-r * r / (2 * AIR.L * AIR.L));
  /** Radius der Isobare zum Druck P (hPa), NaN wenn es sie nicht gibt */
  function isobarRadius(P, low = true) {
    const q = (low ? AIR.p0 - P : P - AIR.p0) / AIR.dp;
    return q > 0 && q < 1 ? AIR.L * Math.sqrt(-2 * Math.log(q)) : NaN;
  }
  /** Drehsinn (von oben) der Bahn: Vorzeichen des Drehimpulses x·vy − y·vx, + = gegen den Uhrzeigersinn */
  const spinSign = p => Math.sign(p.x * p.vy - p.y * p.vx);

  /* ---------------- Zahlen für Aufgabentexte (deutsch, wie fmt in core.js) ---------------- */
  const de = (x, d = 2) => (Number.isFinite(x) ? x.toLocaleString('de-AT', { maximumFractionDigits: d, minimumFractionDigits: 0, useGrouping: 'min2' }).replace(/-/g, '−') : '–');
  function sig(x, s = 3) {
    if (!Number.isFinite(x) || x === 0) return de(x);
    const r = +x.toPrecision(s);
    return de(r, Math.max(0, s - 1 - Math.floor(Math.log10(Math.abs(r)))));
  }
  /** Zahl mit s gültigen Stellen, gerundet (für Lösungswege, die mit gerundeten Werten weiterrechnen) */
  const round = (x, s = 3) => +x.toPrecision(s);
  /** Wissenschaftlich für $…$: 7,27·10^{−5} */
  function sciTex(x, s = 3) {
    let e = Math.floor(Math.log10(Math.abs(x)));
    let m = +(x / Math.pow(10, e)).toPrecision(s);
    if (Math.abs(m) >= 10) { m = +(m / 10).toPrecision(s); e++; }
    return e === 0 ? de(m, s - 1) : `${de(m, s - 1)}·10^{${e < 0 ? '−' + -e : e}}`;
  }
  const U = u => `\\,\\text{${u}}`;

  /** numq-Checks aus typischen Fehlerwerten { value, msg }: test trifft bei höchstens 2 % Abstand.
      value bleibt stehen (die Tests prüfen damit, dass jeder Fehlerwert klar vom Ergebnis abweicht). */
  const checksOf = list => (list || []).map(c => ({ value: c.value, msg: c.msg, test: v => Math.abs(v - c.value) <= Math.abs(c.value) * .02 }));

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
  const shuffleR = (rng, arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* =====================================================================
     Rechen-Trainer: je Aufgabe erst die Formel wählen, dann rechnen.
     Gegebene Werte sind „schöne“ Zahlen, genau so angezeigt, wie gerechnet wird.
     checks: typische falsche Ergebnisse { value, msg } – der Modus macht daraus Tests.
     ===================================================================== */
  const CALC_TYPES = ['omega', 'speed', 'galilei', 'curve', 'chain', 'coriolis'];
  /* Ein typischer Fehler muss sich vom richtigen Ergebnis klar unterscheiden (sonst wäre die
     Aufgabe mit der falschen Formel lösbar, z. B. m·ω·r ≈ m·ω²·r bei ω ≈ 1): mehr als 6 % Abstand. */
  const DISTINCT = .06;
  const distinct = (answer, checks) => checks.every(c => Math.abs(c.value - answer) > DISTINCT * Math.abs(answer));
  function calcTask(type, rng) {
    for (let k = 0; k < 200; k++) {
      const t = calcRaw(type, rng);
      if (distinct(t.answer, t.checks)) return t;
    }
    throw new Error('Keine eindeutige Aufgabe für ' + type);
  }

  function calcRaw(type, rng) {
    if (type === 'omega') {
      if (rng() < .5) {
        const T = pick(rng, [5, 6, 8, 9, 10, 12, 15, 16, 18, 20]);
        const w = TAU / T;
        return {
          type, title: 'Ringelspiel',
          q: `Ein Ringelspiel dreht sich gleichmäßig und braucht für eine Umdrehung $T = ${T}${U('s')}$. Berechne seine Winkelgeschwindigkeit $ω$ in 1/s.`,
          unit: '1/s', answer: w,
          formula: FORMULA.omega,
          checks: [
            { value: 1 / T, msg: 'Da fehlt das $2π$: Ein Umlauf ist der Winkel $2π$, also $ω = \\frac{2π}{T}$, nicht $\\frac{1}{T}$.' },
            { value: TAU * T, msg: 'Umgekehrt: $ω = \\frac{2π}{T}$. Je länger eine Umdrehung dauert, desto **kleiner** ist $ω$.' },
            { value: T / TAU, msg: 'Das ist der Kehrwert. Richtig ist $ω = \\frac{2π}{T}$.' }
          ],
          hint: '$ω = \\frac{2π}{T}$, $T$ in Sekunden.',
          solution: `$ω = \\frac{2π}{T} = \\frac{2π}{${T}${U('s')}} ≈ ${sig(w, 3)}${U('1/s')}$`
        };
      }
      const n = pick(rng, [20, 24, 30, 36, 40, 45, 48, 50, 60]);
      const T = 60 / n, w = TAU * n / 60;
      return {
        type, title: 'Drehscheibe',
        q: `Eine Drehscheibe macht $n = ${n}$ Umdrehungen pro Minute. Berechne ihre Winkelgeschwindigkeit $ω$ in 1/s.`,
        unit: '1/s', answer: w,
        formula: FORMULA.omega,
        checks: [
          { value: TAU * n, msg: '$n$ zählt pro **Minute**. Erst die Umlaufdauer in Sekunden: $T = \\frac{60\\,\\text{s}}{n}$, dann $ω = \\frac{2π}{T}$.' },
          { value: n / 60, msg: 'Das sind die Umdrehungen pro Sekunde. Eine Umdrehung ist der Winkel $2π$: $ω = 2π·\\frac{n}{60\\,\\text{s}}$.' },
          { value: TAU * T, msg: 'Umgekehrt: $ω = \\frac{2π}{T}$, also durch $T$ teilen.' }
        ],
        hint: 'Erst $T = \\frac{60\\,\\text{s}}{n}$, dann $ω = \\frac{2π}{T}$.',
        solution: `$T = \\frac{60${U('s')}}{${n}} = ${sig(T, 3)}${U('s')}$, $ω = \\frac{2π}{T} = \\frac{2π}{${sig(T, 3)}${U('s')}} ≈ ${sig(w, 3)}${U('1/s')}$`
      };
    }
    if (type === 'speed') {
      if (rng() < .5) {
        const d = pick(rng, [40, 44, 48, 50, 54, 56, 60, 64]);
        const Tm = pick(rng, [3, 4, 5, 6, 8]);
        const r = d / 2, T = Tm * 60, w = TAU / T, v = w * r;
        return {
          type, title: 'Riesenrad',
          q: `Ein Riesenrad hat den Durchmesser $d = ${d}${U('m')}$ und dreht sich (ohne anzuhalten) in $T = ${Tm}${U('min')}$ einmal. Wie schnell bewegt sich eine Gondel am Rand? Gib $v$ in m/s an.`,
          unit: 'm/s', answer: v,
          formula: FORMULA.speed,
          checks: [
            { value: w * d, msg: 'Du hast mit dem Durchmesser gerechnet. $v = ω·r$ braucht den **Radius** $r = \\frac{d}{2}$.' },
            { value: TAU * r / Tm, msg: '$T$ steht in Minuten. In Sekunden umrechnen: $' + Tm + '\\,\\text{min} = ' + T + '\\,\\text{s}$.' },
            { value: TAU * d / Tm, msg: 'Zwei Fehler: Radius statt Durchmesser verwenden und $T$ in Sekunden umrechnen.' },
            { value: r / T, msg: 'Da fehlt das $2π$: Ein Umlauf ist der Umfang $2π·r$, nicht $r$.' }
          ],
          hint: '$r = \\frac{d}{2}$, $T$ in Sekunden, dann $v = \\frac{2π·r}{T} = ω·r$.',
          solution: `$r = \\frac{${d}${U('m')}}{2} = ${r}${U('m')}$, $T = ${T}${U('s')}$. $ω = \\frac{2π}{T} ≈ ${sig(w, 3)}${U('1/s')}$, $v = ω·r ≈ ${sig(w, 3)}${U('1/s')}·${r}${U('m')} ≈ ${sig(v, 3)}${U('m/s')}$`
        };
      }
      const r = pick(rng, [3, 3.5, 4, 4.5, 5, 6, 7, 8]);
      const T = pick(rng, [6, 7, 8, 9, 10, 12]);
      const w = TAU / T, v = w * r;
      return {
        type, title: 'Kettenkarussell',
        q: `Ein Sitz eines Kettenkarussells kreist auf einem Kreis mit $r = ${de(r, 1)}${U('m')}$, eine Runde dauert $T = ${T}${U('s')}$. Wie schnell ist der Sitz? Gib $v$ in m/s an.`,
        unit: 'm/s', answer: v,
        formula: FORMULA.speed,
        checks: [
          { value: r / T, msg: 'Da fehlt das $2π$: In einer Runde legt der Sitz den Umfang $2π·r$ zurück.' },
          { value: w * 2 * r, msg: 'Mit $2r$ (Durchmesser) gerechnet. Richtig: $v = ω·r$ mit dem Radius.' },
          { value: w, msg: 'Das ist $ω$. Die Bahngeschwindigkeit ist $v = ω·r$.' }
        ],
        hint: '$v = \\frac{2π·r}{T} = ω·r$.',
        solution: `$ω = \\frac{2π}{${T}${U('s')}} ≈ ${sig(w, 3)}${U('1/s')}$, $v = ω·r ≈ ${sig(w, 3)}${U('1/s')}·${de(r, 1)}${U('m')} ≈ ${sig(v, 3)}${U('m/s')}$`
      };
    }
    if (type === 'galilei') {
      const v = pick(rng, [72, 90, 108, 126]);
      if (rng() < .6) {
        const u = v + pick(rng, [18, 27, 36, 45]);
        const ans = (u - v) / 3.6;
        return {
          type, title: 'Überholen',
          q: `Ein Zug fährt mit $v = ${v}${U('km/h')}$ geradeaus. Auf der Straße daneben fährt ein Auto in **dieselbe Richtung** mit $u = ${u}${U('km/h')}$ (beides relativ zum Boden). Wie schnell ist das Auto **relativ zum Zug**? Gib $u′$ in m/s an.`,
          unit: 'm/s', answer: ans,
          formula: FORMULA.galilei,
          checks: [
            { value: u - v, msg: 'Die Differenz stimmt, aber in km/h. Gefragt ist m/s: durch 3,6 teilen.' },
            { value: (u + v) / 3.6, msg: 'Gleiche Richtung: Die Geschwindigkeiten werden abgezogen, $u′ = u − v$.' },
            { value: u + v, msg: 'Gleiche Richtung heißt abziehen: $u′ = u − v$. Und dann noch in m/s umrechnen.' }
          ],
          hint: '$u′ = u − v$, dann km/h durch 3,6 teilen.',
          solution: `$u′ = u − v = ${u}${U('km/h')} − ${v}${U('km/h')} = ${u - v}${U('km/h')} = ${sig(ans, 3)}${U('m/s')}$`
        };
      }
      const uc = pick(rng, [54, 72, 90]);
      const ans = (uc + v) / 3.6;
      return {
        type, title: 'Gegenverkehr',
        q: `Ein Zug fährt mit $v = ${v}${U('km/h')}$ nach Osten. Ein Auto fährt auf der Straße daneben mit $${uc}${U('km/h')}$ nach **Westen** (beides relativ zum Boden). Wie schnell ist das Auto **relativ zum Zug** (Betrag)? Gib $|u′|$ in m/s an.`,
        unit: 'm/s', answer: ans,
        formula: FORMULA.galilei,
        checks: [
          { value: uc + v, msg: 'Der Betrag stimmt, aber in km/h. Gefragt ist m/s: durch 3,6 teilen.' },
          { value: Math.abs(uc - v) / 3.6, msg: 'Vorzeichen beachten: Osten positiv, dann ist $u = −' + uc + '\\,\\text{km/h}$ und $u′ = u − v = −' + uc + ' − ' + v + '$.' },
          { value: Math.abs(uc - v), msg: 'Gegenverkehr: $u = −' + uc + '\\,\\text{km/h}$, also $u′ = u − v$ mit Vorzeichen. Und danach in m/s umrechnen.' }
        ],
        hint: 'Osten positiv: $u = −' + uc + '\\,\\text{km/h}$. Dann $u′ = u − v$ und in m/s umrechnen.',
        solution: `Osten positiv: $u′ = u − v = −${uc}${U('km/h')} − ${v}${U('km/h')} = −${uc + v}${U('km/h')}$. Betrag: $${uc + v}${U('km/h')} = ${sig(ans, 3)}${U('m/s')}$`
      };
    }
    if (type === 'curve') {
      for (;;) {
        const m = pick(rng, [900, 1000, 1100, 1200, 1300, 1400, 1500, 1600]);
        const vk = pick(rng, [36, 45, 54, 63, 72]);
        const r = pick(rng, [40, 50, 60, 75, 80, 100, 120, 150]);
        const v = vk / 3.6, a = v * v / r;
        if (a > 6 || a < 1) continue; // Haftreibung muss reichen (μ ≲ 0,6), aber nicht trivial klein
        const F = m * a;
        return {
          type, title: 'Kurvenfahrt',
          q: `Ein Auto ($m = ${de(m, 0)}${U('kg')}$) fährt mit $v = ${vk}${U('km/h')}$ durch eine flache Kurve mit $r = ${r}${U('m')}$. Wie groß ist die Zentripetalkraft auf das Auto? Gib $F$ in N an.`,
          unit: 'N', answer: F,
          formula: FORMULA.curve,
          checks: [
            { value: m * vk * vk / r, msg: '$v$ steht in km/h. Erst umrechnen: $' + vk + '\\,\\text{km/h} = ' + de(v, 1) + '\\,\\text{m/s}$ (durch 3,6).' },
            { value: m * v / r, msg: 'Das Quadrat fehlt: $F = \\frac{m·v^2}{r}$.' },
            { value: m * v * v, msg: 'Durch $r$ teilen: $F = \\frac{m·v^2}{r}$.' },
            { value: m * G, msg: 'Das ist die Gewichtskraft $m·g$. Gefragt ist die Kraft zur Kurvenmitte: $F = \\frac{m·v^2}{r}$.' }
          ],
          hint: 'km/h durch 3,6 teilen, dann $F = \\frac{m·v^2}{r}$.',
          solution: `$v = \\frac{${vk}}{3{,}6}${U('m/s')} = ${de(v, 1)}${U('m/s')}$, $F = \\frac{m·v^2}{r} = \\frac{${de(m, 0)}${U('kg')}·(${de(v, 1)}${U('m/s')})^2}{${r}${U('m')}} ≈ ${sig(F, 3)}${U('N')}$`
        };
      }
    }
    if (type === 'chain') {
      for (;;) {
        const m = pick(rng, [70, 75, 80, 85, 90, 95, 100, 110]);
        const r = pick(rng, [4, 4.5, 5, 5.5, 6, 6.5, 7, 8]);
        const T = pick(rng, [4, 5, 6, 7, 8]);
        const w = TAU / T, a = w * w * r;
        if (a < 3 || a > 12) continue; // wie bei echten Kettenkarussells
        const F = m * a;
        return {
          type, title: 'Kettenkarussell',
          q: `Ein Sitz eines Kettenkarussells mit Person ($m = ${m}${U('kg')}$) kreist auf $r = ${de(r, 1)}${U('m')}$, eine Runde dauert $T = ${T}${U('s')}$. Wie groß ist die Zentripetalkraft? Gib $F$ in N an.`,
          unit: 'N', answer: F,
          formula: FORMULA.chain,
          checks: [
            { value: m * w * r, msg: 'Das Quadrat bei $ω$ fehlt: $F = m·ω^2·r$.' },
            { value: m * r / (T * T), msg: 'Da fehlt das $2π$: $ω = \\frac{2π}{T}$, nicht $\\frac{1}{T}$.' },
            { value: m * w * w * 2 * r, msg: 'Mit $2r$ gerechnet. In $F = m·ω^2·r$ steht der Radius.' },
            { value: m * G, msg: 'Das ist die Gewichtskraft. Gefragt ist die Zentripetalkraft $m·ω^2·r$.' }
          ],
          hint: '$ω = \\frac{2π}{T}$, dann $F = m·ω^2·r$.',
          solution: `$ω = \\frac{2π}{${T}${U('s')}} ≈ ${sig(w, 3)}${U('1/s')}$, $F = m·ω^2·r ≈ ${m}${U('kg')}·(${sig(w, 3)}${U('1/s')})^2·${de(r, 1)}${U('m')} ≈ ${sig(F, 3)}${U('N')}$`
        };
      }
    }
    if (type === 'coriolis') {
      if (rng() < .5) {
        const m = pick(rng, [.1, .2, .25, .3, .4, .5]);
        const v = pick(rng, [.4, .5, .6, .8, 1, 1.2, 1.5]);
        const w = pick(rng, [1, 1.5, 2, 2.5, 3]);
        const F = 2 * m * v * w;
        return {
          type, title: 'Drehscheibe',
          q: `Auf einer Drehscheibe ($ω = ${de(w, 1)}${U('1/s')}$, Achse senkrecht) gleitet eine Kugel ($m = ${de(m, 2)}${U('kg')}$) mit $v = ${de(v, 1)}${U('m/s')}$ **relativ zur Scheibe** waagrecht. Wie groß ist die Corioliskraft im mitrotierenden System? Gib $F$ in N an.`,
          unit: 'N', answer: F,
          formula: FORMULA.coriolis,
          checks: [
            { value: m * v * w, msg: 'Der Faktor 2 fehlt: $F = 2·m·v·ω$.' },
            { value: m * v * v * w, msg: 'Nicht quadrieren: $F = 2·m·v·ω$.' },
            { value: 2 * v * w, msg: 'Das ist die Beschleunigung $2·v·ω$. Für die Kraft noch mit $m$ multiplizieren.' }
          ],
          hint: '$v ⟂ ω$ (waagrecht gegen senkrecht), also gilt $F = 2·m·v·ω$.',
          solution: `$F = 2·m·v·ω = 2·${de(m, 2)}${U('kg')}·${de(v, 1)}${U('m/s')}·${de(w, 1)}${U('1/s')} = ${sig(F, 3)}${U('N')}$`
        };
      }
      const mt = pick(rng, [200, 300, 400, 500, 600, 800]);
      const vk = pick(rng, [54, 72, 90, 108]);
      const m = mt * 1000, v = vk / 3.6, F = 2 * m * v * OMEGA_E_HEFT;
      return {
        type, title: 'Zug am Nordpol',
        q: `Ein Zug ($m = ${mt}${U('t')}$) fährt in Polnähe mit $v = ${vk}${U('km/h')}$ waagrecht; nimm an, er ist genau am Nordpol. Wie groß ist die Corioliskraft auf den Zug ($ω_{Erde} = 7{,}27·10^{−5}${U('1/s')}$)? Gib $F$ in N an.`,
        unit: 'N', answer: F,
        formula: FORMULA.coriolis,
        checks: [
          { value: m * v * OMEGA_E_HEFT, msg: 'Der Faktor 2 fehlt: $F = 2·m·v·ω$.' },
          { value: 2 * m * vk * OMEGA_E_HEFT, msg: '$v$ in m/s umrechnen: $' + vk + '\\,\\text{km/h} = ' + de(v, 1) + '\\,\\text{m/s}$.' },
          { value: 2 * mt * v * OMEGA_E_HEFT, msg: 'Die Masse in kg einsetzen: $' + mt + '\\,\\text{t} = ' + de(m, 0) + '\\,\\text{kg}$.' }
        ],
        hint: 'Am Pol steht die Erdachse senkrecht, die Fahrt ist waagrecht: $v ⟂ ω$, also $F = 2·m·v·ω$. Einheiten: kg und m/s.',
        solution: `$m = ${de(m, 0)}${U('kg')}$, $v = ${de(v, 1)}${U('m/s')}$. $F = 2·m·v·ω = 2·${de(m, 0)}${U('kg')}·${de(v, 1)}${U('m/s')}·7{,}27·10^{−5}${U('1/s')} ≈ ${sig(F, 3)}${U('N')}$`
      };
    }
    throw new Error('Unbekannter Aufgabentyp ' + type);
  }

  /* Formelwahl: je Typ eine Frage mit genau einer passenden Formel */
  const FORMULA = {
    omega: { m: 'rechnen', q: 'Welche Formel brauchst du, um aus der Umlaufdauer $T$ die Winkelgeschwindigkeit $ω$ zu berechnen?',
      opts: [
        { t: '$ω = \\frac{2π}{T}$', ok: true, why: 'Genau: In der Zeit $T$ überstreicht der Radius einmal den vollen Winkel $2π$.' },
        { t: '$ω = 2π·T$', why: 'Dann würde eine langsamere Drehung (größeres $T$) ein größeres $ω$ geben. Umgekehrt ist richtig: durch $T$ teilen.' },
        { t: '$v = ω·r$', why: 'Das verbindet $ω$ mit der Bahngeschwindigkeit. Hier gibt es aber kein $r$ und kein $v$.' },
        { t: '$ω = \\frac{T}{2π}$', why: 'Das ist der Kehrwert von $ω$, also $\\frac{1}{ω}$, keine Winkelgeschwindigkeit.' }
      ], hint: 'Winkel pro Zeit: Ein Umlauf ist $2π$ in der Zeit $T$.' },
    speed: { m: 'rechnen', q: 'Welche Formel brauchst du für die Bahngeschwindigkeit $v$ eines Punktes, der in der Zeit $T$ einmal einen Kreis mit Radius $r$ durchläuft?',
      opts: [
        { t: '$v = \\frac{2π·r}{T}$', ok: true, why: 'Genau: In der Zeit $T$ legt der Punkt den Umfang $2π·r$ zurück. Mit $ω = \\frac{2π}{T}$ ist das $v = ω·r$.' },
        { t: '$v = \\frac{r}{T}$', why: 'In einer Runde ist der Weg der ganze Umfang $2π·r$, nicht nur $r$.' },
        { t: '$v = \\frac{2π}{T}$', why: 'Das ist $ω$, die Winkelgeschwindigkeit. Für $v$ fehlt noch der Faktor $r$.' },
        { t: '$v = \\frac{π·r}{T}$', why: 'Dann wäre der Weg nur der halbe Umfang. Eine Runde ist der volle Umfang $2π·r$.' }
      ], hint: 'Weg einer Runde durch die Zeit einer Runde.' },
    galilei: { m: 'rechnen', q: 'Welche Formel brauchst du, um eine Geschwindigkeit $u$ (relativ zum Boden) in die Geschwindigkeit $u′$ relativ zu einem Fahrzeug umzurechnen, das sich mit $v$ geradlinig gleichförmig bewegt?',
      opts: [
        { t: '$u′ = u − v$', ok: true, why: 'Genau: die Galilei’sche Geschwindigkeitsaddition (Welt 1). Richtungen über das Vorzeichen.' },
        { t: '$u′ = u + v$', why: 'Das Vorzeichen stimmt nicht: Fährt das Fahrzeug mit $v$ mit, sieht man die Geschwindigkeit um $v$ kleiner: $u′ = u − v$.' },
        { t: '$v = ω·r$', why: 'Das ist die Bahngeschwindigkeit auf einem Kreis. Hier geht es um zwei gerade Bewegungen.' },
        { t: '$u′ = v − u$', why: 'Das Vorzeichen ist verdreht: Es käme genau das Negative des richtigen Ergebnisses heraus.' }
      ], hint: 'Galilei-Addition aus Welt 1.' },
    curve: { m: 'rechnen', q: 'Welche Formel brauchst du für die Zentripetalkraft, wenn Masse $m$, Geschwindigkeit $v$ und Kurvenradius $r$ gegeben sind?',
      opts: [
        { t: '$F = \\frac{m·v^2}{r}$', ok: true, why: 'Genau: die Zentripetalkraft mit $v$ und $r$.' },
        { t: '$F = 2·m·v·ω$', why: 'Das ist die Corioliskraft, eine Scheinkraft im rotierenden System. Hier ist die echte Kraft zur Kurvenmitte gefragt.' },
        { t: '$F = m·g$', why: 'Das ist die Gewichtskraft. Sie zeigt nach unten, nicht zur Kurvenmitte.' },
        { t: '$F = \\frac{m·v}{r}$', why: 'Die Einheit passt nicht: kg·(m/s)/m = kg/s, keine Kraft. Es heißt $v^2$.' }
      ], hint: 'Kraft zur Kreismitte mit $v$ und $r$.' },
    chain: { m: 'rechnen', q: 'Welche Formel brauchst du für die Zentripetalkraft, wenn Masse $m$, Radius $r$ und Umlaufdauer $T$ gegeben sind?',
      opts: [
        { t: '$F = m·ω^2·r$ mit $ω = \\frac{2π}{T}$', ok: true, why: 'Genau: erst $ω$ aus $T$, dann $F = m·ω^2·r$.' },
        { t: '$F = m·ω·r$ mit $ω = \\frac{2π}{T}$', why: 'Das Quadrat fehlt. Aus $F = \\frac{m·v^2}{r}$ mit $v = ω·r$ wird $m·ω^2·r$.' },
        { t: '$F = 2·m·v·ω$', why: 'Das ist die Corioliskraft auf bewegte Körper im rotierenden System – nicht die Kraft, die den Sitz im Kreis hält.' },
        { t: '$F = \\frac{m·r}{T}$', why: 'Die Einheit wäre kg·m/s, keine Kraft. Richtig ist $m·ω^2·r$.' }
      ], hint: 'Zentripetalkraft mit $ω$ statt $v$.' },
    coriolis: { m: 'rechnen', q: 'Welche Formel brauchst du für den Betrag der Corioliskraft auf einen Körper, der sich mit $v$ senkrecht zur Drehachse ($v ⟂ ω$) bewegt?',
      opts: [
        { t: '$F = 2·m·v·ω$', ok: true, why: 'Genau: die Schulform der Corioliskraft, gültig für $v ⟂ ω$.' },
        { t: '$F = m·ω^2·r$', why: 'Das ist der Betrag der Zentrifugalkraft (bzw. der Zentripetalkraft). Die Corioliskraft hängt von $v$ ab.' },
        { t: '$F = \\frac{m·v^2}{r}$', why: 'Das ist die Zentripetalkraft bei einer Kreisbahn. Coriolis wirkt auf bewegte Körper im rotierenden System.' },
        { t: '$F = m·v·ω$', why: 'Da fehlt der Faktor 2. Die Schulform lautet $F = 2·m·v·ω$.' }
      ], hint: 'Coriolis: Masse, Geschwindigkeit relativ zum rotierenden System, Winkelgeschwindigkeit – und ein Faktor 2.' }
  };

  /* =====================================================================
     IS-Detektiv: Fälle mit Zufallszahlen. Erst klassifizieren, dann begründen oder rechnen.
     ===================================================================== */
  const IS_GROUPS = {
    galilei: ['zug', 'autobahn'],
    plain: ['liftKonst', 'flugzeug', 'raumFrei'],
    linear: ['bremsen', 'anfahren', 'liftAn', 'raumSchub'],
    rotation: ['ringelspiel', 'kurve'],
    earth: ['labor']
  };
  const IS_TYPES = [].concat(...Object.values(IS_GROUPS));
  function isCase(type, rng) {
    for (let k = 0; k < 200; k++) {
      const c = isRaw(type, rng);
      if (c.follow.kind !== 'num' || distinct(c.follow.answer, c.follow.checks)) return c;
    }
    throw new Error('Kein eindeutiger Fall für ' + type);
  }

  /* Fälle ohne Zufallszahlen: feste Daten (der Wiederholungs-Pool verweist auf dieselben Fragen) */
  const IS_FIXED = {
    raumFrei: {
      type: 'raumFrei', is: true, title: 'Raumschiff weit draußen',
      text: 'Ein Raumschiff treibt weit weg von allen Sternen und Planeten. Das Triebwerk ist aus, das Schiff dreht sich nicht.',
      cls: { m: 'is', q: 'Ein Raumschiff treibt weit weg von allen Sternen und Planeten, Triebwerk aus, ohne Drehung. Ist das Raumschiff ein Inertialsystem?',
        opts: [
          { t: 'Ja, sogar ein sehr gutes: keine Beschleunigung, keine Drehung.', ok: true, why: 'Genau. Ohne Kräfte von außen und ohne Drehung ist das Schiff ein fast ideales IS.' },
          { t: 'Nein: Ohne Schwerkraft fehlt der feste Bezug für ein Inertialsystem.', why: 'Ein IS braucht keine Schwerkraft. Entscheidend ist nur, dass das System nicht beschleunigt und sich nicht dreht.' },
          { t: 'Nein: Es bewegt sich ja schnell durch den Weltraum.', why: 'Bewegung allein ist kein Problem. Gleichförmig und ohne Drehung heißt: IS.' }
        ], hint: 'Wird das Schiff beschleunigt? Dreht es sich?' },
      follow: { m: 'is', kind: 'mcq',
        q: 'Im Raumschiff (weit draußen, Triebwerk aus, ohne Drehung) lässt Zweistein einen Stift vorsichtig los, ohne ihm Schwung zu geben. Was macht der Stift?',
        opts: [
          { t: 'Er bleibt an seinem Platz schweben.', ok: true, why: 'Keine Kraft, keine Scheinkraft: Der Stift bleibt in Ruhe (Newton 1).' },
          { t: 'Er treibt langsam nach hinten zum Heck.', why: 'Das passiert nur, wenn das Schiff nach vorne beschleunigt. Hier ist das Triebwerk aus.' },
          { t: 'Er fällt zum Boden des Schiffs.', why: 'Weit draußen gibt es keine nennenswerte Schwerkraft und keine Beschleunigung – nichts zieht den Stift zum Boden.' }
        ], hint: 'Newton 1 im Inertialsystem.' }
    },
    labor: {
      type: 'labor', is: null, title: 'Physiklabor in Wien',
      text: 'Ein Physiklabor steht fest auf dem Boden in Wien und dreht sich mit der Erde mit (einmal in 24 h).',
      cls: { m: 'is', q: 'Ein Physiklabor in Wien dreht sich mit der Erde mit (einmal pro Tag). Ist es ein Inertialsystem?',
        opts: [
          { t: 'Nur näherungsweise: Die Erde dreht sich, langsam, aber messbar.', ok: true, why: 'Genau. Für die meisten Versuche reicht die Näherung. Ein Foucault-Pendel oder die Ablenkung der Winde zeigen aber die Drehung.' },
          { t: 'Ja, exakt: Der Boden unter dem Labor steht doch still.', why: 'Er steht nur relativ zur Erde still. Die Erde dreht sich – darum ist das Labor kein exaktes IS.' },
          { t: 'Nein, überhaupt nicht: Auf der Erde gilt Newton 1 grundsätzlich nicht.', why: 'Doch, sehr gut sogar. Die Abweichungen durch die Erddrehung sind winzig – aber messbar.' }
        ], hint: 'Die Erde dreht sich einmal pro Tag.' },
      follow: { m: 'is', kind: 'mcq',
        q: 'Ein Labor auf der Erde ist nur näherungsweise ein Inertialsystem. Woran kann man erkennen, dass sich die Erde dreht?',
        opts: [
          { t: 'An einem Foucault-Pendel: Seine Schwingungsebene dreht sich.', ok: true, why: 'Genau: Paris, 1851. Das Pendel hält seine Schwingungsebene, die Erde dreht sich darunter weg.' },
          { t: 'Daran, dass ein Ball auf dem Tisch ruhig liegen bleibt.', why: 'Das zeigt gerade, dass die Erde fast ein IS ist. Für die Drehung braucht man empfindlichere Versuche.' },
          { t: 'Daran, dass alle losgelassenen Gegenstände nach unten fallen.', why: 'Das ist die Gravitation, eine echte Kraft. Sie hat mit der Drehung nichts zu tun.' }
        ], hint: 'Ein berühmtes Pendel.' }
    }
  };

  function isRaw(type, rng) {
    if (type === 'zug') {
      const v = pick(rng, [72, 90, 108, 126, 144]);
      const up = pick(rng, [1.5, 2, 2.5, 3]);
      const ans = up + v / 3.6;
      return {
        type, is: true, title: 'Zug auf gerader Strecke',
        text: `Ein Zug fährt mit konstant $v = ${v}${U('km/h')}$ auf einer geraden Strecke. Den Bahnsteig (die Erdoberfläche) behandeln wir als Inertialsystem.`,
        cls: { q: `Ein Zug fährt mit konstant ${v} km/h geradeaus; der Bahnsteig gilt als Inertialsystem. Ist der Zug ein Inertialsystem?`,
          opts: [
            { t: 'Ja: Er bewegt sich gleichförmig geradeaus, ohne Drehung.', ok: true, why: 'Genau. Jedes System, das sich relativ zu einem IS geradlinig gleichförmig bewegt und nicht dreht, ist wieder ein IS (Galilei). Eine Kugel auf dem Tisch im Zug bleibt liegen.' },
            { t: 'Nein: Ein System, das sich bewegt, kann kein Inertialsystem sein.', why: 'Bewegung allein stört nicht – „bewegt“ ist ja relativ. Entscheidend ist, ob das System beschleunigt oder dreht.' },
            { t: 'Nein: Bei so hoher Geschwindigkeit wirken dort Scheinkräfte.', why: 'Scheinkräfte entstehen durch Beschleunigung, nicht durch Geschwindigkeit. Im gleichförmig fahrenden Zug bleibt ein Ball am Boden einfach liegen.' }
          ], hint: 'Beschleunigt der Zug? Dreht er sich?' },
        follow: { kind: 'num',
          q: `Ein Zug fährt mit konstant $v = ${v}${U('km/h')}$ geradeaus. Im Zug rollt eine Kugel mit $u′ = ${de(up, 1)}${U('m/s')}$ **relativ zum Zug** nach vorne. Wie schnell ist die Kugel **relativ zum Bahnsteig**? Gib $u$ in m/s an.`,
          unit: 'm/s', answer: ans,
          checks: [
            { value: up + v, msg: 'km/h und m/s gemischt: $' + v + '\\,\\text{km/h} = ' + de(v / 3.6, 1) + '\\,\\text{m/s}$.' },
            { value: v / 3.6 - up, msg: 'Die Kugel rollt in Fahrtrichtung, also addieren: aus $u′ = u − v$ folgt $u = u′ + v$.' },
            { value: up, msg: 'Das ist die Geschwindigkeit relativ zum Zug. Relativ zum Bahnsteig kommt der Zug dazu.' }
          ],
          hint: 'Aus $u′ = u − v$ folgt $u = u′ + v$. Erst $v$ in m/s umrechnen.',
          solution: `$v = \\frac{${v}}{3{,}6}${U('m/s')} = ${de(v / 3.6, 1)}${U('m/s')}$. Aus $u′ = u − v$: $u = u′ + v = ${de(up, 1)}${U('m/s')} + ${de(v / 3.6, 1)}${U('m/s')} = ${sig(ans, 3)}${U('m/s')}$` }
      };
    }
    if (type === 'autobahn') {
      const v = pick(rng, [80, 90, 100, 110]);
      const u = v + pick(rng, [10, 20, 30, 40]);
      return {
        type, is: true, title: 'Zwei Autos auf der Autobahn',
        text: `Auto A fährt mit konstant $v = ${v}${U('km/h')}$ geradeaus. Auto B überholt es in derselben Richtung mit $u = ${u}${U('km/h')}$ (beides relativ zur Straße, die als Inertialsystem gilt).`,
        cls: { q: `Auto A fährt mit konstant ${v} km/h geradeaus auf der Autobahn (die Straße gilt als Inertialsystem). Ist Auto A ein Inertialsystem?`,
          opts: [
            { t: 'Ja: konstante Geschwindigkeit, gerade Strecke, keine Drehung.', ok: true, why: 'Genau. Relativ zur Straße bewegt sich A gleichförmig geradeaus, also ist A wieder ein IS.' },
            { t: 'Nein: Auto B überholt, also ist A in Wirklichkeit das langsamere System.', why: 'Wer langsamer ist, hängt vom Bezugssystem ab. Für die Frage IS oder nicht zählt nur: Beschleunigt A oder dreht es sich?' },
            { t: 'Nein: Nur die Straße selbst kann ein Inertialsystem sein.', why: 'Es gibt unendlich viele Inertialsysteme: alle, die sich relativ zu einem IS gleichförmig geradeaus bewegen.' }
          ], hint: 'Gleichförmig, geradeaus, ohne Drehung?' },
        follow: { kind: 'num',
          q: `Auto A fährt mit $v = ${v}${U('km/h')}$, Auto B überholt es in derselben Richtung mit $u = ${u}${U('km/h')}$ (beides relativ zur Straße). Wie schnell ist B **relativ zu A**? Gib $u′$ in km/h an.`,
          unit: 'km/h', answer: u - v,
          checks: [
            { value: u + v, msg: 'Gleiche Richtung: abziehen, nicht addieren. $u′ = u − v$.' },
            { value: u, msg: 'Das ist die Geschwindigkeit relativ zur Straße. Relativ zu A: $u′ = u − v$.' },
            { value: (u - v) / 3.6, msg: 'Das ist schon in m/s. Gefragt ist km/h – oder schreib m/s dazu.' }
          ],
          hint: '$u′ = u − v$.',
          solution: `$u′ = u − v = ${u}${U('km/h')} − ${v}${U('km/h')} = ${u - v}${U('km/h')}$` }
      };
    }
    if (type === 'liftKonst') {
      const v = pick(rng, [1, 1.5, 2, 2.5, 3]);
      const m = pick(rng, [55, 60, 65, 70, 75, 80]);
      return {
        type, is: true, title: 'Lift mit konstanter Geschwindigkeit',
        text: `Ein Lift fährt mit konstant $${de(v, 1)}${U('m/s')}$ nach oben. Zweistein ($m = ${m}${U('kg')}$) steht darin auf einer Personenwaage.`,
        cls: { q: `Ein Lift fährt mit konstant ${de(v, 1)} m/s nach oben (die Erdoberfläche gilt als Inertialsystem). Ist der Lift während dieser Fahrt ein Inertialsystem?`,
          opts: [
            { t: 'Ja: Er fährt gleichförmig geradlinig, ohne Beschleunigung.', ok: true, why: 'Genau. Konstante Geschwindigkeit ohne Drehung – so gut ein IS wie der Boden selbst.' },
            { t: 'Nein: Er fährt nach oben, also dauernd gegen die Schwerkraft an.', why: 'Die Richtung spielt keine Rolle. Solange die Geschwindigkeit konstant ist, beschleunigt der Lift nicht.' },
            { t: 'Nein: In einem fahrenden Lift gibt es immer Scheinkräfte.', why: 'Nur während des Anfahrens und Bremsens. Bei konstanter Geschwindigkeit nicht.' }
          ], hint: 'Ändert sich die Geschwindigkeit des Lifts?' },
        follow: { kind: 'mcq',
          q: `Der Lift fährt mit konstant ${de(v, 1)} m/s nach oben. Was zeigt die Personenwaage für Zweistein (${m} kg)?`,
          opts: [
            { t: `${m} kg, genau wie im ruhenden Lift.`, ok: true, why: 'Im gleichförmig fahrenden Lift gibt es keine Scheinkraft. Die Waage trägt nur die Gewichtskraft $m·g$.' },
            { t: `Mehr als ${m} kg, weil der Lift nach oben fährt.`, why: 'Mehr zeigt die Waage nur beim Anfahren nach oben (Beschleunigung nach oben), nicht bei konstanter Fahrt.' },
            { t: `Weniger als ${m} kg, weil sich der Boden mitbewegt.`, why: 'Weniger zeigt sie nur beim Bremsen nach oben bzw. Anfahren nach unten. Gleichförmig: keine Änderung.' }
          ], hint: 'Gibt es im gleichförmig bewegten System eine Scheinkraft?' }
      };
    }
    if (type === 'flugzeug') {
      const v = pick(rng, [800, 850, 900]);
      return {
        type, is: true, title: 'Flugzeug im Reiseflug',
        text: `Ein Flugzeug fliegt ruhig mit konstant $${v}${U('km/h')}$ geradeaus und auf gleicher Höhe. Auf dem Klapptisch steht ein Glas Wasser.`,
        cls: { q: `Ein Flugzeug fliegt ruhig mit konstant ${v} km/h geradeaus auf gleicher Höhe (die Erdoberfläche gilt als Inertialsystem). Ist das Flugzeug ein Inertialsystem?`,
          opts: [
            { t: 'Ja: Geschwindigkeit und Richtung bleiben gleich.', ok: true, why: 'Genau. Ruhiger Geradeausflug mit konstanter Geschwindigkeit: Das Flugzeug ist ein IS (so gut wie die Erde).' },
            { t: 'Nein: Dafür ist es viel zu schnell.', why: 'Die Höhe der Geschwindigkeit ist egal. Nur Beschleunigung und Drehung machen ein System zum Nicht-IS.' },
            { t: 'Nein: Es schwebt in der Luft und hat keinen festen Boden.', why: 'Ein IS braucht keinen festen Boden. Entscheidend: Es beschleunigt nicht und dreht sich nicht.' }
          ], hint: 'Ändert sich die Geschwindigkeit oder die Richtung?' },
        follow: { kind: 'mcq',
          q: `Ein Flugzeug fliegt ruhig mit konstant ${v} km/h geradeaus. Was beobachtest du am Glas Wasser auf dem Klapptisch?`,
          opts: [
            { t: 'Die Wasseroberfläche ist waagrecht, wie zu Hause.', ok: true, why: 'Im IS gibt es keine Scheinkraft. Kein Experiment im Flugzeug verrät die Geschwindigkeit – das ist das Relativitätsprinzip.' },
            { t: 'Die Oberfläche ist nach hinten geneigt, wegen der Geschwindigkeit.', why: 'Geneigt wäre sie nur beim Beschleunigen (Start). Bei konstanter Geschwindigkeit nicht.' },
            { t: 'Das Wasser schwappt ständig nach hinten.', why: 'Nur eine Beschleunigung würde das Wasser nach hinten drücken. Im ruhigen Reiseflug passiert nichts.' }
          ], hint: 'Würde eine konstante Geschwindigkeit irgendetwas verraten?' }
      };
    }
    if (type === 'raumFrei') return IS_FIXED.raumFrei;
    if (type === 'bremsen') {
      const v = pick(rng, [60, 80, 100, 120]);
      return {
        type, is: false, title: 'Bremsender Zug',
        text: `Ein Zug fährt mit $${v}${U('km/h')}$ geradeaus und bremst dann gleichmäßig bis zum Stillstand. Auf dem glatten Boden liegt eine Kugel.`,
        cls: { q: `Ein Zug, der geradeaus mit ${v} km/h fährt, bremst gleichmäßig bis zum Stillstand. Ist der Zug während des Bremsens ein Inertialsystem?`,
          opts: [
            { t: 'Nein: Er wird langsamer, also wird er beschleunigt.', ok: true, why: 'Genau. Bremsen ist eine Beschleunigung gegen die Fahrtrichtung. Ein beschleunigtes System ist kein IS.' },
            { t: 'Ja: Er fährt ja weiterhin geradeaus.', why: 'Geradeaus reicht nicht: Auch die Geschwindigkeit muss konstant sein.' },
            { t: 'Ja, solange er noch nicht ganz steht, ist er ein Inertialsystem.', why: 'Während des Bremsens ändert sich die Geschwindigkeit dauernd – also kein IS.' }
          ], hint: 'Bleibt die Geschwindigkeit konstant?' },
        follow: { kind: 'mcq',
          q: 'Ein Zug bremst gleichmäßig. Auf dem glatten Boden liegt eine Kugel. Wohin rollt sie für die Fahrgäste?',
          opts: [
            { t: 'Nach vorne, in Fahrtrichtung.', ok: true, why: 'Vom Bahnsteig (IS) aus rollt die Kugel einfach gleichförmig weiter – der Zug bremst unter ihr weg. Im Zug erklärt man das mit einer Scheinkraft $F = m·a$ nach vorne, entgegen der Beschleunigung.' },
            { t: 'Nach hinten, gegen die Fahrtrichtung.', why: 'Nach hinten rollt sie beim Anfahren. Beim Bremsen behält sie ihre Geschwindigkeit, der Zug wird langsamer.' },
            { t: 'Sie bleibt liegen.', why: 'Das täte sie nur im IS. Im bremsenden Zug behält sie ihre Geschwindigkeit und rollt relativ zum Zug nach vorne.' }
          ], hint: 'Trägheit: Die Kugel behält ihre Geschwindigkeit, der Zug nicht.' }
      };
    }
    if (type === 'anfahren') {
      const a = pick(rng, [.5, .6, .8, 1]);
      return {
        type, is: false, title: 'Anfahrender Zug',
        text: `Ein Zug fährt aus dem Bahnhof an und wird mit $a = ${de(a, 1)}${U('m/s²')}$ schneller. Auf dem glatten Boden liegt eine Kugel.`,
        cls: { q: `Ein Zug fährt aus dem Bahnhof an und wird mit ${de(a, 1)} m/s² schneller. Ist der Zug beim Anfahren ein Inertialsystem?`,
          opts: [
            { t: 'Nein: Er wird schneller, also wird er beschleunigt.', ok: true, why: 'Genau. Jede Änderung der Geschwindigkeit ist eine Beschleunigung. Kein IS.' },
            { t: 'Ja: Am Anfang ist er noch langsam.', why: 'Nicht die Geschwindigkeit zählt, sondern ihre Änderung. Beim Anfahren ändert sie sich.' },
            { t: 'Ja: Er fährt geradeaus, ohne sich zu drehen – das reicht schon.', why: 'Keine Drehung reicht nicht. Die Geschwindigkeit muss auch konstant sein.' }
          ], hint: 'Ändert sich die Geschwindigkeit?' },
        follow: { kind: 'mcq',
          q: 'Ein Zug fährt an und wird schneller. Auf dem glatten Boden liegt eine Kugel. Wohin rollt sie für die Fahrgäste?',
          opts: [
            { t: 'Nach hinten, gegen die Fahrtrichtung.', ok: true, why: 'Vom Bahnsteig aus bleibt die Kugel liegen, der Zug fährt unter ihr los. Im Zug: Scheinkraft $F = m·a$ nach hinten, entgegen der Beschleunigung.' },
            { t: 'Nach vorne, in die Fahrtrichtung.', why: 'Nach vorne rollt sie beim Bremsen. Beim Anfahren bleibt sie (vom Bahnsteig aus) zurück.' },
            { t: 'Sie bleibt liegen, weil der Boden glatt ist.', why: 'Ohne Reibung kann der Zug sie nicht mitnehmen. Relativ zum Zug rollt sie nach hinten.' }
          ], hint: 'Vom Bahnsteig aus betrachtet: Was macht die Kugel, was macht der Zug?' }
      };
    }
    if (type === 'liftAn') {
      const a = pick(rng, [1, 1.2, 1.5, 2]);
      const m = pick(rng, [50, 55, 60, 65, 70, 75, 80, 90]);
      const F = m * (G + a);
      return {
        type, is: false, title: 'Lift fährt an',
        text: `Ein Lift fährt nach oben an: Er beschleunigt mit $a = ${de(a, 1)}${U('m/s²')}$ nach oben. Zweistein ($m = ${m}${U('kg')}$) steht auf einer Waage.`,
        cls: { q: `Ein Lift fährt nach oben an und beschleunigt dabei mit ${de(a, 1)} m/s² nach oben. Ist der Lift in dieser Phase ein Inertialsystem?`,
          opts: [
            { t: 'Nein: Beim Anfahren wird der Lift beschleunigt.', ok: true, why: 'Genau. Im Lift spürt man eine Scheinkraft $m·a$ nach unten – man fühlt sich schwerer.' },
            { t: 'Ja: Er fährt gerade nach oben, ohne sich zu drehen.', why: 'Ohne Drehung reicht nicht. Beim Anfahren ändert sich die Geschwindigkeit.' },
            { t: 'Ja: Die Erde ist ein Inertialsystem und der Lift ist mit ihr verbunden.', why: 'Der Lift beschleunigt relativ zur Erde. Damit ist er kein IS, auch wenn die Erde (näherungsweise) eins ist.' }
          ], hint: 'Ändert sich die Geschwindigkeit des Lifts?' },
        follow: { kind: 'num',
          q: `Ein Lift beschleunigt mit $a = ${de(a, 1)}${U('m/s²')}$ nach oben. Mit welcher Kraft drückt Zweistein ($m = ${m}${U('kg')}$) auf die Waage? Rechne mit $g = 9{,}81${U('m/s²')}$ und gib $F$ in N an.`,
          unit: 'N', answer: F,
          checks: [
            { value: m * G, msg: 'Das ist nur die Gewichtskraft. Im anfahrenden Lift kommt die Scheinkraft $m·a$ nach unten dazu.' },
            { value: m * (G - a), msg: 'Falsche Richtung: Der Lift beschleunigt nach **oben**, die Scheinkraft zeigt nach **unten** – Zweistein drückt stärker.' },
            { value: m * a, msg: 'Das ist nur die Scheinkraft. Die Gewichtskraft $m·g$ wirkt auch noch.' }
          ],
          hint: 'Im Lift: Gewichtskraft $m·g$ plus Scheinkraft $m·a$, beide nach unten.',
          solution: `Im Lift: $F = m·g + m·a = m·(g + a) = ${m}${U('kg')}·(9{,}81 + ${de(a, 1)})${U('m/s²')} ≈ ${sig(F, 3)}${U('N')}$. (Von außen: Die Waage muss Zweistein mitbeschleunigen, $F − m·g = m·a$.)` }
      };
    }
    if (type === 'raumSchub') {
      const a = pick(rng, [2, 3, 5, 8, 10]);
      return {
        type, is: false, title: 'Raumschiff mit Triebwerk',
        text: `Ein Raumschiff weit weg von allen Massen beschleunigt mit eingeschaltetem Triebwerk: $a = ${a}${U('m/s²')}$ nach vorne.`,
        cls: { q: `Ein Raumschiff weit weg von allen Sternen und Planeten beschleunigt mit Triebwerk mit ${a} m/s² nach vorne. Ist es ein Inertialsystem?`,
          opts: [
            { t: 'Nein: Das Triebwerk beschleunigt es.', ok: true, why: 'Genau. Ein beschleunigtes System ist kein IS – auch fern von allen Massen.' },
            { t: 'Ja: Weit weg von allen Massen ist jedes System ein Inertialsystem.', why: 'Fern von Massen fehlt die Gravitation, aber das Triebwerk beschleunigt das Schiff. Kein IS.' },
            { t: 'Ja, weil es sich nicht dreht.', why: 'Keine Drehung reicht nicht. Es darf auch nicht beschleunigen.' }
          ], hint: 'Was macht das Triebwerk mit der Geschwindigkeit?' },
        follow: { kind: 'mcq',
          q: `Ein Raumschiff (fern von allen Massen) beschleunigt mit ${a} m/s² nach vorne. Zweistein lässt einen Stift vorsichtig los. Was beobachtet er?`,
          opts: [
            { t: 'Der Stift bewegt sich zum Heck.', ok: true, why: 'Von außen bleibt der Stift einfach gleichförmig – das Schiff beschleunigt unter ihm weg. Im Schiff: Scheinkraft nach hinten, das Heck wird zum „Boden“.' },
            { t: 'Der Stift bleibt an seinem Platz schweben.', why: 'Das wäre im IS so (Triebwerk aus). Hier beschleunigt das Schiff, der Stift bleibt zurück.' },
            { t: 'Der Stift fliegt nach vorne zur Spitze.', why: 'Nach vorne würde er nur beim Bremsen des Schiffs fliegen.' }
          ], hint: 'Von außen betrachtet: Wer wird beschleunigt – das Schiff oder der Stift?' }
      };
    }
    if (type === 'ringelspiel') {
      const T = pick(rng, [6, 8, 10, 12]);
      return {
        type, is: false, title: 'Ringelspiel',
        text: `Ein Ringelspiel dreht sich gleichmäßig, eine Runde dauert $T = ${T}${U('s')}$. Zweistein sitzt darauf.`,
        cls: { q: `Ein Ringelspiel dreht sich gleichmäßig (eine Runde in ${T} s). Ist ein System, das sich mit dem Ringelspiel mitdreht, ein Inertialsystem?`,
          opts: [
            { t: 'Nein: Es dreht sich – und ein rotierendes System ist nie ein Inertialsystem.', ok: true, why: 'Genau. Drehung bedeutet Richtungsänderung, also Beschleunigung. Rotierende Systeme sind nie Inertialsysteme.' },
            { t: 'Ja: Es dreht sich gleichmäßig, also ganz ohne Beschleunigung.', why: 'Gleichmäßig heißt nur: konstantes Tempo. Die Richtung ändert sich trotzdem dauernd – das ist eine Beschleunigung (zur Mitte).' },
            { t: 'Ja, zumindest genau in der Mitte, wo man sich nicht bewegt.', why: 'Auch in der Mitte dreht sich das System. Ein Ball, der von dort wegrollt, wird darin seitlich abgelenkt (Coriolis).' }
          ], hint: 'Ändert sich die Bewegungsrichtung?' },
        follow: { kind: 'mcq',
          q: `Ein Ringelspiel dreht sich gleichmäßig (eine Runde in ${T} s). Welche Scheinkräfte braucht Zweistein im mitrotierenden System, um Bewegungen zu erklären?`,
          opts: [
            { t: 'Die Zentrifugalkraft und, für bewegte Körper, die Corioliskraft.', ok: true, why: 'Genau. Zentrifugal wirkt auf alles (nach außen), Coriolis nur auf Körper, die sich im rotierenden System bewegen.' },
            { t: 'Nur die Zentripetalkraft, weil er sich auf einem Kreis bewegt.', why: 'Die Zentripetalkraft ist keine Scheinkraft: Im IS ist sie die echte resultierende Kraft zur Mitte. Im mitrotierenden System ruht Zweistein.' },
            { t: 'Keine, solange er sich gut festhält.', why: 'Gerade weil er sich festhält, spürt er die Kraft vom Sitz. Im mitrotierenden System erklärt er das mit der Zentrifugalkraft.' }
          ], hint: 'Zwei Scheinkräfte gibt es in rotierenden Systemen.' }
      };
    }
    if (type === 'kurve') {
      const v = pick(rng, [30, 36, 40, 45, 50]);
      return {
        type, is: false, title: 'Bus in der Kurve',
        text: `Ein Bus fährt mit konstant $${v}${U('km/h')}$ durch eine Linkskurve. Auf dem Boden liegt ein Ball.`,
        cls: { q: `Ein Bus fährt mit konstant ${v} km/h durch eine Linkskurve. Ist der Bus in der Kurve ein Inertialsystem?`,
          opts: [
            { t: 'Nein: Das Tempo ist konstant, aber die Richtung ändert sich.', ok: true, why: 'Genau. Eine Richtungsänderung ist eine Beschleunigung (zur Kurvenmitte). Kein IS.' },
            { t: 'Ja: Das Tempo bleibt die ganze Zeit konstant, nur darauf kommt es an.', why: 'Für ein IS muss die ganze Geschwindigkeit konstant sein: Betrag **und** Richtung.' },
            { t: 'Ja, wenn die Kurve groß genug ist.', why: 'Auch eine große Kurve ändert die Richtung. Kein IS, nur die Scheinkräfte sind kleiner.' }
          ], hint: 'Geschwindigkeit hat Betrag und Richtung.' },
        follow: { kind: 'mcq',
          q: `Ein Bus fährt mit konstant ${v} km/h durch eine Linkskurve. Ein Ball liegt auf dem glatten Boden. Wohin rollt er für die Fahrgäste?`,
          opts: [
            { t: 'Nach rechts, zur Außenseite der Kurve.', ok: true, why: 'Von außen rollt der Ball geradeaus weiter, der Bus biegt nach links ab. Im Bus erklärt man das mit der Zentrifugalkraft nach außen.' },
            { t: 'Nach links, zur Innenseite der Kurve.', why: 'Zur Innenseite müsste ihn eine Kraft ziehen. Ohne Reibung zieht ihn nichts – er bleibt auf seiner geraden Bahn.' },
            { t: 'Er bleibt liegen, solange der Bus nicht bremst.', why: 'Ohne Reibung macht der Ball die Kurve nicht mit. Relativ zum Bus rollt er nach außen.' }
          ], hint: 'Von außen: Ohne Kraft bleibt der Ball auf seiner geraden Bahn.' }
      };
    }
    if (type === 'labor') return IS_FIXED.labor;
    throw new Error('Unbekannter Fall ' + type);
  }

  /** Sechs Fälle pro Durchgang: Galilei-Rechnung, ein weiteres IS, Beschleunigung, Drehung, Erde, ein Zufallsfall */
  function isRun(rng) {
    const out = [pick(rng, IS_GROUPS.galilei), pick(rng, IS_GROUPS.plain), pick(rng, IS_GROUPS.linear), pick(rng, IS_GROUPS.rotation), 'labor'];
    const rest = IS_TYPES.filter(t => !out.includes(t) && t !== 'labor');
    out.push(pick(rng, rest));
    return shuffleR(rng, out);
  }

  /* =====================================================================
     Kräfte-Zeichner: Szenen mit Kraft-Kasten. dir = Richtung in der Skizze (x rechts, y oben).
     kind: 'real' = echte Kraft (Wechselwirkung, gilt in jedem System),
           'schein' = Scheinkraft (nur im mitrotierenden System), 'wrong' = gibt es hier nicht.
     miss/extra: Erklärung, wenn die Kraft fehlt bzw. zu viel ist (je System).
     ===================================================================== */
  const ZP_EXTRA = src => `Die Zentripetalkraft ist keine zusätzliche Kraft, sondern die **resultierende** Kraft zur Mitte. Hier liefert sie ${src}. Noch einmal eingezeichnet wäre sie doppelt gezählt.`;
  const ZF_IS = 'Im Inertialsystem gibt es keine Zentrifugalkraft: Kein Körper übt sie aus. Von außen gesehen braucht der Körper eine Kraft **zur Mitte**, sonst flöge er geradeaus weiter.';
  const ZF_ROT = 'Im mitrotierenden System ruht der Körper. Damit die Kräfte im Gleichgewicht sind, braucht man die Scheinkraft **Zentrifugalkraft** nach außen ($m·ω^2·r$).';
  const FORCE_SCENES = [
    { id: 'puck', title: 'Puck am Faden', view: 'side',
      text: 'Ein Puck ($m = 0{,}2\\,\\text{kg}$) gleitet reibungsfrei auf einem Luftkissen und kreist mit einer Drehscheibe mit. Ein Faden hält ihn an der Achse (links) fest.',
      forces: [
        { id: 'g', name: 'Gewichtskraft', sym: 'F_G', dir: [0, -1], kind: 'real', miss: 'Die Erde zieht den Puck nach unten: Gewichtskraft $F_G = m·g$.' },
        { id: 'n', name: 'Normalkraft (Luftkissen)', sym: 'F_N', dir: [0, 1], kind: 'real', miss: 'Das Luftkissen trägt den Puck nach oben. Ohne diese Normalkraft würde er nach unten beschleunigt.' },
        { id: 's', name: 'Fadenkraft (zur Achse)', sym: 'F_S', dir: [-1, 0], kind: 'real', miss: 'Der Faden zieht den Puck zur Achse. Diese Fadenkraft ist hier die Zentripetalkraft.' },
        { id: 'zp', name: 'Zentripetalkraft (zusätzlich)', sym: 'F_{ZP}', dir: [-1, 0], kind: 'wrong', extra: ZP_EXTRA('die Fadenkraft') },
        { id: 'zf', name: 'Zentrifugalkraft (nach außen)', sym: 'F_{ZF}', dir: [1, 0], kind: 'schein', extraIs: ZF_IS, miss: ZF_ROT },
        { id: 'r', name: 'Reibung (nach außen)', sym: 'F_R', dir: [1, 0], kind: 'wrong', extra: 'Das Luftkissen macht die Bewegung reibungsfrei. Es gibt keine Reibungskraft.' }
      ],
      follow: { m: 'kraefte', kind: 'num', q: 'Ein Puck ($m = 0{,}2\\,\\text{kg}$) kreist an einem Faden reibungsfrei mit einer Drehscheibe mit: $r = 0{,}5\\,\\text{m}$, $ω = 3\\,\\text{1/s}$. Wie groß ist die Fadenkraft? Gib $F$ in N an.',
        unit: 'N', answer: .9,
        checks: checksOf([
          { value: .3, msg: 'Das Quadrat bei $ω$ fehlt: $F = m·ω^2·r$.' },
          { value: .45, msg: 'Mit $r^2$ gerechnet. Richtig ist $F = m·ω^2·r$ (aus $\\frac{m·v^2}{r}$ mit $v = ω·r$).' },
          { value: 3.6, msg: '$r$ gehört in den Zähler: $F = m·ω^2·r$.' }
        ]),
        hint: 'Die Fadenkraft ist die Zentripetalkraft: $F = m·ω^2·r$.',
        solution: '$F = m·ω^2·r = 0{,}2\\,\\text{kg}·(3\\,\\text{1/s})^2·0{,}5\\,\\text{m} = 0{,}9\\,\\text{N}$' } },
    { id: 'auto', title: 'Auto in der Kurve', view: 'back',
      text: 'Ein Auto fährt mit konstantem Tempo durch eine flache Linkskurve. Du siehst es von hinten, die Kurvenmitte liegt links. (Antrieb und Luftwiderstand wirken längs der Fahrt, heben sich auf und bleiben weg.)',
      forces: [
        { id: 'g', name: 'Gewichtskraft', sym: 'F_G', dir: [0, -1], kind: 'real', miss: 'Die Erde zieht das Auto nach unten: Gewichtskraft.' },
        { id: 'n', name: 'Normalkraft (Straße)', sym: 'F_N', dir: [0, 1], kind: 'real', miss: 'Die Straße trägt das Auto: Normalkraft nach oben.' },
        { id: 'h', name: 'Haftreibung (zur Kurvenmitte)', sym: 'F_H', dir: [-1, 0], kind: 'real', miss: 'Die Haftreibung zwischen Reifen und Straße zeigt zur Kurvenmitte. Sie ist hier die Zentripetalkraft – ohne sie würde das Auto geradeaus weiterfahren.' },
        { id: 'h2', name: 'Haftreibung (nach außen)', sym: 'F_H', dir: [1, 0], kind: 'wrong', extra: 'Die Reifen werden zur Kurvenmitte gedrückt, nicht nach außen: Die Haftreibung verhindert, dass das Auto nach außen rutscht.' },
        { id: 'zp', name: 'Zentripetalkraft (zusätzlich)', sym: 'F_{ZP}', dir: [-1, 0], kind: 'wrong', extra: ZP_EXTRA('die Haftreibung') },
        { id: 'zf', name: 'Zentrifugalkraft (nach außen)', sym: 'F_{ZF}', dir: [1, 0], kind: 'schein', extraIs: ZF_IS, miss: 'Im System des Autos (es dreht sich mit um die Kurvenmitte) ruht das Auto. Dort braucht man die Scheinkraft Zentrifugalkraft nach außen, gleich groß wie die Haftreibung.' }
      ],
      follow: { m: 'kraefte', kind: 'mcq', q: 'Ein Auto fährt mit konstantem Tempo durch eine flache Kurve. Welche Kraft liefert – von außen betrachtet – die Zentripetalkraft?',
        opts: [
          { t: 'Die Haftreibung zwischen Reifen und Straße.', ok: true, why: 'Genau. Sie zeigt zur Kurvenmitte. Auf Glatteis fehlt sie – dann fährt das Auto geradeaus weiter.' },
          { t: 'Die Zentrifugalkraft, die nach außen drückt.', why: 'Die Zentrifugalkraft gibt es nur im mitrotierenden System, und sie zeigt nach außen – nicht zur Mitte.' },
          { t: 'Die Normalkraft, mit der die Straße trägt.', why: 'Auf einer flachen Straße zeigt die Normalkraft senkrecht nach oben. Zur Kurvenmitte zeigt nur die Haftreibung.' }
        ], hint: 'Was passiert auf Glatteis in der Kurve?' } },
    { id: 'kette', title: 'Kettenkarussell', view: 'side',
      text: 'Ein Sitz mit Person hängt an einer Kette und kreist um die Achse (links). Die Kette ist schräg: vom Sitz nach oben zur Aufhängung hin.',
      forces: [
        { id: 'g', name: 'Gewichtskraft', sym: 'F_G', dir: [0, -1], kind: 'real', miss: 'Die Erde zieht Sitz und Person nach unten: Gewichtskraft.' },
        { id: 'k', name: 'Kettenkraft (schräg nach oben, zur Achse)', sym: 'F_K', dir: [-.6, .8], kind: 'real', miss: 'Die Kette zieht den Sitz entlang der Kette: schräg nach oben, zur Aufhängung hin.' },
        { id: 'k2', name: 'Kettenkraft (schräg nach oben, nach außen)', sym: 'F_K', dir: [.6, .8], kind: 'wrong', extra: 'Eine Kette kann nur ziehen, und zwar entlang der Kette zum Aufhängepunkt – also nach oben **zur Achse** hin.' },
        { id: 'zp', name: 'Zentripetalkraft (zusätzlich)', sym: 'F_{ZP}', dir: [-1, 0], kind: 'wrong', extra: ZP_EXTRA('die Resultierende aus Kettenkraft und Gewichtskraft (der waagrechte Anteil der Kettenkraft)') },
        { id: 'zf', name: 'Zentrifugalkraft (nach außen)', sym: 'F_{ZF}', dir: [1, 0], kind: 'schein', extraIs: ZF_IS, miss: ZF_ROT }
      ],
      follow: { m: 'kraefte', kind: 'mcq', q: 'Ein Sitz eines Kettenkarussells kreist an einer schrägen Kette. Woher kommt – von außen betrachtet – die Zentripetalkraft auf den Sitz mit Person?',
        opts: [
          { t: 'Die Summe aus Kettenkraft und Gewichtskraft zeigt waagrecht zur Achse.', ok: true, why: 'Genau. Der senkrechte Anteil der Kettenkraft hebt die Gewichtskraft auf, der waagrechte Anteil zeigt zur Achse – das ist die Zentripetalkraft.' },
          { t: 'Von der Zentrifugalkraft, die den Sitz samt Person nach außen schwingen lässt.', why: 'Im IS gibt es keine Zentrifugalkraft. Nach außen schwingt der Sitz, weil er ohne Kraft geradeaus weiterwollte.' },
          { t: 'Von der Gewichtskraft allein, weil sie den Sitz an der Kette nach unten zieht.', why: 'Die Gewichtskraft zeigt senkrecht nach unten. Zur Achse zeigt nur der waagrechte Anteil der Kettenkraft.' }
        ], hint: 'Zerleg die Kettenkraft in einen senkrechten und einen waagrechten Anteil.' } },
    { id: 'rotor', title: 'Rotor', view: 'side',
      text: 'Im Rotor (einer schnell drehenden Trommel) steht eine Person an der Wand. Der Boden senkt sich ab, die Person bleibt an der Wand. Die Achse ist links, die Wand rechts.',
      forces: [
        { id: 'g', name: 'Gewichtskraft', sym: 'F_G', dir: [0, -1], kind: 'real', miss: 'Die Erde zieht die Person nach unten: Gewichtskraft.' },
        { id: 'hr', name: 'Haftreibung an der Wand (nach oben)', sym: 'F_H', dir: [0, 1], kind: 'real', miss: 'Ohne Boden trägt nur die Haftreibung an der Wand die Person: nach oben, gleich groß wie die Gewichtskraft.' },
        { id: 'w', name: 'Normalkraft der Wand (zur Achse)', sym: 'F_N', dir: [-1, 0], kind: 'real', miss: 'Die Wand drückt die Person zur Achse. Diese Normalkraft ist hier die Zentripetalkraft.' },
        { id: 'w2', name: 'Normalkraft der Wand (nach außen)', sym: 'F_N', dir: [1, 0], kind: 'wrong', extra: 'Eine Wand kann nur drücken, also von der Wand weg – zur Achse hin. (Die Person drückt mit der Gegenkraft nach außen auf die **Wand** – diese Kraft wirkt aber auf die Wand, nicht auf die Person.)' },
        { id: 'zp', name: 'Zentripetalkraft (zusätzlich)', sym: 'F_{ZP}', dir: [-1, 0], kind: 'wrong', extra: ZP_EXTRA('die Normalkraft der Wand') },
        { id: 'zf', name: 'Zentrifugalkraft (nach außen)', sym: 'F_{ZF}', dir: [1, 0], kind: 'schein', extraIs: ZF_IS, miss: ZF_ROT }
      ],
      follow: { m: 'kraefte', kind: 'mcq', q: 'Im Rotor senkt sich der Boden ab, die Mitfahrer bleiben an der drehenden Wand. Warum rutschen sie – von außen betrachtet – nicht nach unten?',
        opts: [
          { t: 'Die Wand drückt sie zur Achse; so wird die Haftreibung nach oben groß genug.', ok: true, why: 'Genau. Je stärker die Wand drückt (Normalkraft = Zentripetalkraft), desto größer kann die Haftreibung werden.' },
          { t: 'Die Zentrifugalkraft drückt sie nach außen und hebt dabei die Gewichtskraft auf.', why: 'Von außen gibt es keine Zentrifugalkraft. Und eine waagrechte Kraft könnte eine senkrechte ohnehin nicht aufheben.' },
          { t: 'Weil sie sich sehr schnell bewegen und deshalb nichts mehr wiegen.', why: 'Die Gewichtskraft bleibt $m·g$. Getragen wird sie von der Haftreibung an der Wand.' }
        ], hint: 'Welche Kraft zeigt nach oben – und wovon hängt sie ab?' } },
    { id: 'kugel', title: 'Kugel auf der Drehscheibe', view: 'top',
      text: 'Eine Scheibe dreht sich gegen den Uhrzeigersinn. Eine Kugel gleitet reibungsfrei darüber und bewegt sich im gezeigten Moment **relativ zur Scheibe** gerade von der Mitte weg nach außen. Gezeichnet werden nur Kräfte in der Scheibenebene (Gewichtskraft und Normalkraft heben sich auf).',
      forces: [
        { id: 'zf', name: 'Zentrifugalkraft (nach außen)', sym: 'F_{ZF}', dir: [1, 0], kind: 'schein', extraIs: 'Im Inertialsystem gibt es keine Zentrifugalkraft. Von außen bewegt sich die Kugel ohne waagrechte Kraft geradlinig gleichförmig.', miss: 'Im mitrotierenden System gibt es die Zentrifugalkraft auf jeden Körper, der nicht in der Achse liegt – auch auf die bewegte Kugel.' },
        { id: 'cr', name: 'Corioliskraft (rechts der Bewegung)', sym: 'F_C', dir: [0, -1], kind: 'schein', extraIs: 'Im Inertialsystem gibt es keine Corioliskraft. Von außen fliegt die Kugel einfach geradeaus.', miss: 'Die Kugel bewegt sich relativ zur Scheibe. Im rotierenden System wirkt darum die Corioliskraft – bei Drehung gegen den Uhrzeigersinn nach rechts.' },
        { id: 'cl', name: 'Corioliskraft (links der Bewegung)', sym: 'F_C', dir: [0, 1], kind: 'wrong', extra: 'Die Scheibe dreht sich gegen den Uhrzeigersinn: Die Corioliskraft lenkt nach **rechts** ab (wie auf der Nordhalbkugel), nicht nach links.' },
        { id: 'zp', name: 'Zentripetalkraft (zur Mitte)', sym: 'F_{ZP}', dir: [-1, 0], kind: 'wrong', extra: 'Kein Faden, keine Reibung: Nichts zieht die Kugel zur Mitte. Darum bewegt sie sich im Inertialsystem geradeaus.' },
        { id: 'r', name: 'Reibung (gegen die Bewegung)', sym: 'F_R', dir: [-1, 0], kind: 'wrong', extra: 'Die Kugel gleitet reibungsfrei. Es gibt keine Reibungskraft.' }
      ],
      follow: null }
  ];
  /** Welche Kräfte gehören in welches System? frame 'is' | 'rot' */
  const forcesNeeded = (scene, frame) => scene.forces.filter(f => f.kind === 'real' || (frame === 'rot' && f.kind === 'schein')).map(f => f.id);
  /** Prüfen: { ok, missing:[force], extra:[force] } */
  function checkForces(scene, frame, chosen) {
    const need = new Set(forcesNeeded(scene, frame)), got = new Set(chosen);
    const missing = scene.forces.filter(f => need.has(f.id) && !got.has(f.id));
    const extra = scene.forces.filter(f => got.has(f.id) && !need.has(f.id));
    return { ok: !missing.length && !extra.length, missing, extra };
  }
  /** Erklärung zu einer fehlenden oder überzähligen Kraft im jeweiligen System */
  const forceWhy = (f, frame, isMissing) => (isMissing ? f.miss : (f.kind === 'schein' && frame === 'is' ? f.extraIs : f.extra)) || '';

  /* =====================================================================
     Herleitungen: Schritte mit Voraussetzungen. Jede Reihenfolge, in der
     jeder Schritt nach seinen Voraussetzungen steht, ist richtig.
     ===================================================================== */
  /** Erste Position, deren Schritt eine noch nicht dagewesene Voraussetzung braucht (−1 = alles richtig) */
  function depBad(order, deps) {
    const seen = new Set();
    for (let i = 0; i < order.length; i++) {
      const need = deps[order[i]] || [];
      if (need.some(d => !seen.has(d))) return i;
      seen.add(order[i]);
    }
    return -1;
  }

  root.KKRot = {
    TAU, G, DAY, SIDEREAL_DAY, OMEGA_E, OMEGA_E_HEFT, OMEGA_SID, R_EARTH, rad,
    omegaFromT, periodFromOmega, speed, speedT, centripetal, centripetalW, coriolis, coriolisAcc, coriolisHorizontal,
    galilei, surfaceSpeed, foucaultPeriodH, foucaultRate,
    rotate, diskStart, diskPos, diskRelVel, exitTime, fictitious,
    AIR, coriolisParam, airAcc, airStep, pressure, isobarRadius, spinSign,
    de, sig, round, sciTex, mulberry32, pick, shuffleR,
    CALC_TYPES, calcTask, FORMULA, IS_GROUPS, IS_TYPES, IS_FIXED, isCase, isRun, checksOf,
    FORCE_SCENES, forcesNeeded, checkForces, forceWhy, depBad
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
