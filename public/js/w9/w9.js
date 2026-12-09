'use strict';
/* =====================================================================
   Welt 9: Weltbilder und Kepler'sche Gesetze
   Diese Datei meldet die Welt an (Modi + Formeln). Jeder Modus hängt
   sich in seiner eigenen Datei per registerMode('w9', id, render) ein.
   Quelle Mitschrift: Kepler (IMG_45846); alles andere ergänzt das Spiel.
   ===================================================================== */
registerWorld({
  id: 'w9',
  intro: 'In Welt 1 flog die Erde ganz selbstverständlich mit 30 km/s um die Sonne. Aber **woher wissen wir das eigentlich?** Wir sehen doch jeden Tag, wie die Sonne über den Himmel zieht. In dieser Welt reist du von Aristoteles bis Kepler: Warum die Erde eine **Kugel** ist, wie **Eratosthenes** sie vermessen hat, warum Planeten **Schleifen** fahren und wie **Kepler** aus genauen Messdaten seine drei Gesetze fand. Schwerpunkte: Versuche, Mathematisches, kugelförmige Erde. Die Kepler’schen Gesetze stehen in deiner Mitschrift (IMG_45846), den Rest ergänzt dieses Heft.',
  modes: [
    { id: 'comic', title: 'Comic: Zeitreise durch die Weltbilder', icon: 'iComic', stars: true,
      desc: 'Von Aristoteles bis Kepler: Erdschatten, Schiffe, Eratosthenes, Epizyklen, Kopernikus, Tycho, Galilei und Kepler – mit Vorhersage-Fragen.' },
    { id: 'beweise', title: 'Beweis-Sammler: Ist die Erde eine Kugel?', icon: 'w9iBeweis', stars: true,
      desc: 'Indizien prüfen: Welche Beobachtung beweist die Krümmung der Erde, welche nicht – und warum? Dazu Polarstern-Rechnungen mit Zufallszahlen.' },
    { id: 'eratos', title: 'Eratosthenes-Experiment', icon: 'w9iErato', stars: true,
      desc: 'Schattenwinkel einstellen, Mittelpunktswinkel verstehen, Erdumfang berechnen – mit Herleitung, Lückentext und der Frage, wie lang ein Stadion war.' },
    { id: 'planetarium', title: 'Planetarium: Die Mars-Schleife', icon: 'w9iLoop', stars: true,
      desc: 'Mars vor den Sternen, Sonne in der Mitte und Erde in der Mitte nebeneinander: Wann wird Mars rückläufig, und welches Modell erklärt die Schleife?' },
    { id: 'kepler', title: 'Kepler-Labor', icon: 'w9iKepler', stars: true,
      desc: 'Ellipse mit Faden und Nadeln, Flächen gleicher Zeit, die $T^2/a^3$-Tabelle – und die Falle mit dem Mond.' },
    { id: 'zeitstrahl', title: 'Zeitstrahl-Sortierer', icon: 'w9iTime', stars: true,
      desc: 'Wer, wann, was? Entdeckungen ordnen, Personen zuordnen und Argumente für und gegen die Weltbilder sortieren.' },
    { id: 'rechnen', title: 'Rechen-Trainer', icon: 'w9iCalc', stars: true,
      desc: 'Kepler 3 mit Planeten, Monden und Satelliten, Eratosthenes vorwärts und rückwärts – immer neue Zufallszahlen.' },
    { id: 'errors', title: 'Fehlerjagd', icon: 'error', stars: true,
      desc: 'Falsche Aussagen und Rechnungen zu Weltbildern, Eratosthenes und Kepler finden und begründen – mit den bekanntesten Mythen und Rechenfallen.' },
    { id: 'boss', title: 'Boss: Schularbeit', icon: 'iBoss', stars: true,
      desc: 'Multiple Choice, Rechnen mit Einheiten, die Eratosthenes-Herleitung und Erklärungen – mit ca. 20 % Wiederholung aus Welt 1 und 2 (Michelson-Morley, Relativitätsprinzip, γ).' },
    { id: 'spick', title: 'Spickzettel', icon: 'iSpick', stars: false, requires: 'boss',
      lockedText: 'Wird freigeschaltet, sobald du den Boss (Schularbeit) abgegeben hast.',
      desc: 'Kugel-Belege, Eratosthenes, Weltbilder, Kepler 1–3, Zahlen und Fallen auf einem Zettel.' }
  ],
  formulas: [
    { id: 'w9-kepler3', unlock: 'kepler', title: '3. Kepler’sches Gesetz', memoGroup: 'kepler3',
      tex: '\\frac{T_1^2}{T_2^2} = \\frac{a_1^3}{a_2^3}',
      note: '$T$ = Umlaufzeit, $a$ = große Halbachse der Ellipse. Gilt nur für Körper um **denselben Zentralkörper** (alle Planeten um die Sonne, alle Jupitermonde um Jupiter). Mit $a$ in AE und $T$ in Jahren ist für die Planeten $T^2/a^3 ≈ 1$. Dazu: **1.** Die Bahnen sind Ellipsen, die Sonne steht in **einem** Brennpunkt. **2.** Der Fahrstrahl überstreicht in gleichen Zeiten gleiche Flächen, in Sonnennähe ist der Planet also schneller.' },
    { id: 'w9-erato', unlock: 'eratos', title: 'Erdumfang nach Eratosthenes (optional)', memo: 'Erdumfang nach Eratosthenes',
      tex: 'U = \\frac{360°}{α}·s',
      note: '$α$ = Schattenwinkel zur selben Mittagszeit (= Mittelpunktswinkel), $s$ = Entfernung der beiden Orte in Nord-Süd-Richtung. Eratosthenes: $α = 7{,}2° = \\frac{360°}{50}$, $s = 5000$ Stadien ⇒ $U = 250\\,000$ Stadien ≈ 40 000 km (je nach Stadionlänge etwa 39 000 bis 46 000 km).' },
    { id: 'w9-flaeche', unlock: 'kepler', title: 'Flächensatz in Perihel und Aphel (optional)', memo: 'Flächensatz in Perihel und Aphel',
      tex: 'r_P·v_P = r_A·v_A',
      note: '$r$ = Abstand zur Sonne, $v$ = Bahngeschwindigkeit, P = Perihel (sonnennächster Punkt), A = Aphel (sonnenfernster Punkt). Aus dem 2. Kepler’schen Gesetz: Im Perihel und im Aphel steht die Geschwindigkeit senkrecht auf dem Fahrstrahl, das in der kurzen Zeit $Δt$ überstrichene Dreieck hat die Fläche $\\frac{1}{2}·r·v·Δt$. Gleiche Flächen ⇒ $r_P·v_P = r_A·v_A$. Erde: Anfang Jänner $147{,}1$ Mio. km und 30,3 km/s, Anfang Juli $152{,}1$ Mio. km und 29,3 km/s.' }
  ]
});

/* Klänge: Stiftkratzen beim Ellipsenzeichnen, Planeten-Tick (Rate ∝ Bahngeschwindigkeit, Kepler 2) */
if (typeof Sound !== 'undefined') {
Sound.register('w9Scratch', K => { K.noise(0, .07, { f: 3200, f2: 4200, q: 1.5, v: .5, a: .01 }); }, { cls: 'ui', variants: 3 });
Sound.register('w9Tick', K => { K.tone(1046.5, 0, .03, { type: 'square', v: .3, exact: true }); }, { cls: 'phys', vary: false });
/* Wendepunkt der Mars-Schleife: zwei feste Töne (Quinte), Ereignis der Simulation, darum phys */
Sound.register('w9Turn', K => { K.tone(659.3, 0, .09, { type: 'triangle', v: .35, exact: true }); K.tone(987.8, .07, .14, { type: 'triangle', v: .3, exact: true }); }, { cls: 'phys', vary: false });
/* Beleg-Pin klatscht aufs Blatt (Beweis-Sammler): dumpfer Klatsch plus heller Ton; Scheinbeleg: nur der Klatsch */
Sound.register('w9Pin', K => { K.noise(0, .05, { type: 'lowpass', f: 900, v: .9 }); K.tone(220, 0, .06, { type: 'sine', v: .5, f2: 110 }); K.tone(1318.5, .03, .1, { type: 'triangle', v: .25 }); }, { cls: 'fb', variants: 3 });
Sound.register('w9Fake', K => { K.noise(0, .06, { type: 'lowpass', f: 700, v: .8 }); K.tone(196, 0, .08, { type: 'sine', v: .45, f2: 130 }); }, { cls: 'fb', variants: 3 });
}

/* ---------- Ambient: langsam drehender Sternenhimmel ----------
   Sterne laufen auf Kreisen um die Bildmitte (eine Umdrehung in etwa 240 s), blenden weich ein und aus.
   Rein Deko auf der Partikel-Ebene; Farben aus der Weltpalette, ganzzahlig gezeichnet. */
const W9Sky = (typeof Particles !== 'undefined' && typeof W9Draw !== 'undefined' && typeof Fx !== 'undefined') ? (() => {
  const OMEGA = 2 * Math.PI / 240;
  const lum = c => { const m = /^#([0-9a-f]{6})$/i.exec(c || ''); if (!m) return 1; const n = parseInt(m[1], 16); return (((n >> 16) & 255) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) / 255; };
  const cols = () => {
    const c = W9Draw.palette();
    return lum(c.paper) < .5 ? [c.w9Star, c.w9Star, c.w9Sun, c.w9Earth] : [c.w9Sky, c.w9Sky, c.w9Earth, c.w9Mars];
  };
  const pal = { t: 0, c: null };
  Particles.define('w9star', {
    spawn(p) {
      const cx = innerWidth / 2, cy = innerHeight / 2, dx = p.x - cx, dy = p.y - cy;
      p.cx = cx; p.cy = cy; p.r = Math.hypot(dx, dy); p.a = Math.atan2(dy, dx);
      p.life = 9 + Math.random() * 7; p.big = Math.random() < .25;
      const now = performance.now();
      if (!pal.c || now - pal.t > 2000) { pal.c = cols(); pal.t = now; }
      p.c = pal.c[Math.floor(Math.random() * pal.c.length)] || '#888';
    },
    step(p, dt) { p.a += OMEGA * dt; p.x = p.cx + p.r * Math.cos(p.a); p.y = p.cy + p.r * Math.sin(p.a); return p.t < p.life; },
    draw(g, p, k) {
      const a = Math.sin(Math.PI * k), tw = .75 + .25 * Math.sin(p.t * 3 + p.r);
      g.globalAlpha = Math.max(0, Math.min(1, a * tw * .85));
      const x = p.x, y = p.y;
      Particles.px(g, x, y, p.c, 1);
      if (p.big && a > .5) { Particles.px(g, x - 2, y, p.c, .5); Particles.px(g, x + 4, y, p.c, .5); Particles.px(g, x, y - 2, p.c, .5); Particles.px(g, x, y + 4, p.c, .5); }
      g.globalAlpha = 1;
    }
  });
  Particles.worlds.w9 = { type: 'w9star', rate: 3 };

  /* Themen-Feier „Planetenbahn“: kleiner Planet umrundet die Sonne auf einer Ellipse (Brennpunkt), schnell nahe der Sonne
     (gelöst über die Kepler-Gleichung), mit Schweif. Höchstens 1,2 s. Dezent: stehende Bahn mit Planet, kurz sichtbar. */
  const U = Particles.U || 2, snap = v => Math.round(v / U) * U;
  const A = 78, E = .62, B = A * Math.sqrt(1 - E * E), TILT = -.38;
  Particles.define('w9orb', {
    spawn(p) {
      p.life = 1.15; p.cx = p.x; p.cy = p.y; p.hist = []; p.still = typeof Fx !== 'undefined' && Fx.level() === 'dezent';
      const c = W9Draw.palette(); p.sun = c.w9Sun; p.pl = lum(c.paper) < .5 ? c.w9Earth : c.w9Earth; p.orb = lum(c.paper) < .5 ? c.w9Star : c.w9Sky;
    },
    step(p, dt) {
      const M = p.still ? 1.1 : 2 * Math.PI * Math.min(1, p.t / 1.1);
      let En = M; for (let i = 0; i < 5; i++) En -= (En - E * Math.sin(En) - M) / (1 - E * Math.cos(En));
      const ox = A * (Math.cos(En) - E), oy = B * Math.sin(En), c = Math.cos(TILT), s = Math.sin(TILT);
      const x = p.cx + ox * c - oy * s, y = p.cy + ox * s + oy * c;
      p.px = snap(x); p.py = snap(y);
      const last = p.hist[p.hist.length - 1];
      if (!p.still && (!last || last[0] !== p.px || last[1] !== p.py)) { p.hist.push([p.px, p.py]); if (p.hist.length > 9) p.hist.shift(); }
      p.x = p.cx; p.y = p.cy;
      return p.t < p.life;
    },
    draw(g, p, k) {
      const fade = k > .75 ? (1 - k) / .25 : 1, c = Math.cos(TILT), s = Math.sin(TILT);
      g.globalAlpha = .8 * fade;
      for (let i = 0; i < 48; i += 1) { const t = i / 48 * 2 * Math.PI, ox = A * (Math.cos(t) - E), oy = B * Math.sin(t); Particles.px(g, snap(p.cx + ox * c - oy * s) - 1, snap(p.cy + ox * s + oy * c) - 1, p.orb, 1); }
      g.globalAlpha = fade;
      p.hist.forEach((q, i) => { g.globalAlpha = fade * (i + 1) / p.hist.length * .8; Particles.px(g, q[0] - U / 2, q[1] - U / 2, p.pl, 1); });
      g.globalAlpha = fade;
      Particles.px(g, snap(p.cx) - U * 1.5, snap(p.cy) - U * 1.5, p.sun, 3);
      Particles.px(g, p.px - U, p.py - U, p.pl, 2);
      g.globalAlpha = 1;
    }
  });
  Fx.celebrations.w9 = (x, y) => {
    Particles.burst(x, y, 'w9orb', 1);
    Particles.burst(x, y, 'stars', 8);
  };
  return { OMEGA };
})() : null;
