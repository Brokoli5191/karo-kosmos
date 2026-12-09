'use strict';
/* =====================================================================
   Welt 2: Gamma-Faktor, Zeitdilatation, Längenkontraktion
   Diese Datei meldet die Welt an (Modi + Formeln). Jeder Modus hängt
   sich in seiner eigenen Datei per registerMode('w2', id, render) ein.
   ===================================================================== */
registerWorld({
  id: 'w2',
  intro: 'In Welt 1 war $c$ für alle gleich. Jetzt ziehen wir die Konsequenz: **Zeit und Länge sind nicht absolut**. Zuerst die Lichtuhr als Denkwerkzeug, dann $γ$, die Zeitdilatation und die Längenkontraktion – beide mit Herleitung. Merksatz für alles: **Für wen sich die Uhr bewegt, der misst die längere Zeit.** Die Uhr selbst misst die **Eigenzeit** $Δt_0$ – sie ist immer die kleinste.',
  warn: { title: 'Achtung: Die Striche bedeuten jetzt etwas anderes!', text: 'In Welt 1 (Boot, Michelson-Morley) steht in der Mitschrift $Δt\'$ für **quer** und $Δt\'\'$ für **längs** (IMG_45842). Ab jetzt, bei der Lichtuhr (IMG_45847), ist $Δt\'$ die **Eigenzeit** der ruhenden Uhr in RS1 und $Δt\'\'$ die Zeit in RS2, für die die Uhr vorbeifliegt. Gleiche Striche, andere Bedeutung: Merk dir die **Rolle**, nicht den Strich – $Δt = γ·Δt_0$.' },
  modes: [
    { id: 'comic', title: 'Comic: Zweistein hat’s eilig', icon: 'iComic', stars: true,
      desc: 'Zweistein will mit der Lichtuhr beweisen, dass Zeit absolut ist. Einstein rechnet mit – inklusive $γ$.' },
    { id: 'lightclock', title: 'Lichtuhr-Simulator', icon: 'clock', stars: true,
      desc: 'Ruhende und bewegte Lichtuhr, Regler bis $0{,}999\\,c$, Tick-Zähler, Dreieck mit $d$, $s$, $e$ und beide Sichten.' },
    { id: 'gamma', title: 'γ-Werkstatt', icon: 'gamma', stars: true,
      desc: 'Die $γ(v)$-Kurve, Wertetabelle, Umkehrung $v(γ)$ und alle Grenzfälle – Alltagszahlen als Bonus.' },
    { id: 'derive', title: 'Herleitungs-Puzzle', icon: 'iPuzzle', stars: true,
      desc: 'Die 7 Schritte der Zeitdilatation, die Zug-Herleitung der Längenkontraktion und Lorentz-FitzGerald als Bonus.' },
    { id: 'myon', title: 'Myon-Mission', icon: 'muon', stars: true,
      desc: 'Myonen regnen aus 10 km. Klassisch, Erdsystem oder Myonsystem – beide relativistischen Sichten liefern dasselbe.' },
    { id: 'eigenzeit', title: 'Eigenzeit-Detektiv', icon: 'detective', stars: true,
      desc: 'Wer misst $Δt_0$, wer $L_0$? Viele Zufalls-Szenarien mit Rechnung – gegen den häufigsten Schularbeiten-Fehler.' },
    { id: 'train', title: 'Zuglänge messen', icon: 'train', stars: true,
      desc: 'Männchen-Kette mit synchronisierten Uhren (Idee 1) und Spritzpistolen im Zug (Idee 2): Wie misst man eine bewegte Länge? (Rätsel für Welt 3.)' },
    { id: 'errors', title: 'Fehlerjagd', icon: 'error', stars: true,
      desc: 'Falsche Rechnungen und Aussagen finden und begründen – inklusive der Stolperfalle aus der Mitschrift.' },
    { id: 'boss', title: 'Boss: Schularbeit', icon: 'iBoss', stars: true,
      desc: 'Herleitung, Rechnungen mit Einheiten, Erklärungen – und ca. 20 % Wiederholung aus Welt 1.' },
    { id: 'spick', title: 'Spickzettel', icon: 'iSpick', stars: false, requires: 'boss',
      lockedText: 'Wird freigeschaltet, sobald du den Boss (Schularbeit) geschafft hast.',
      desc: 'Die ganze Welt auf einem Zettel: Formeln, Herleitung, Grenzfälle, Myonen.' }
  ],
  formulas: [
    // memoGroup: dieselbe Physik steht auch in anderen Welten im Formelheft (Formel-Memory der Welt 10 nimmt höchstens eine je Runde)
    { id: 'w2-gamma', unlock: 'gamma', title: 'Gamma-Faktor', memoGroup: 'gamma',
      tex: 'γ = \\frac{1}{\\sqrt{1 − v^2/c^2}}',
      note: 'Dimensionslos, immer $γ ≥ 1$. Bei $v = 0$ ist $γ = 1$; für $v → c$ wächst $γ$ über alle Grenzen. Für $γ = 2$ ist $v ≈ 0{,}866\\,c$.' },
    { id: 'w2-v', unlock: 'gamma', title: 'Geschwindigkeit aus γ',
      tex: 'v = c·\\sqrt{1 − 1/γ^2}',
      note: 'Die Umkehrung von $γ(v)$. Beispiel: $γ = 2$ ⇒ $v = c·\\sqrt{1 − 1/4} ≈ 0{,}866\\,c$.' },
    { id: 'w2-td', unlock: 'lightclock', title: 'Zeitdilatation', memoGroup: 'zeitdilatation',
      tex: 'Δt = γ·Δt_0',
      note: 'Mitschrift: $Δt\'\' = Δt\'·γ$. Dabei ist $Δt_0 = Δt\'$ die **Eigenzeit**: die Zeit der Uhr in ihrem eigenen Ruhesystem, beide Ticks am selben Ort. Sie ist immer die kleinste gemessene Zeit.' },
    { id: 'w2-lc', unlock: 'derive', title: 'Längenkontraktion', memoGroup: 'laengenkontraktion',
      tex: 'L = \\frac{L_0}{γ}',
      note: '$L_0$ = Eigenlänge (im Ruhesystem des Objekts gemessen) = immer die größte Länge. Nur in Bewegungsrichtung; quer zur Bewegung bleibt alles gleich.' }
  ]
});

/**
 * Labor-Layout der Welt 2: labSplit mit der bisherigen Handy-Reihenfolge.
 * sim = Bühne und ihre Anzeigen (Laptop links), side = Umschalter, Regler und Fragen (Laptop rechts),
 * phone = dieselben Teile in der Reihenfolge, in der sie am Handy untereinander stehen (wie bisher, Abstand 18 px).
 */
function w2Lab(sim, side, phone) {
  phone.forEach((el, i) => el.style.setProperty('--ph', i));
  const el = labSplit(sim, side);
  el.classList.add('w2-split');
  return el;
}

/**
 * Canvas-Farben der Welt-2-Labore: const pal = w2Palette(); in jedem draw() cols = pal().
 * Neu gelesen wird nur, wenn das Farbschema wechselt (auch „wie System“, wenn das Gerät hell/dunkel umschaltet).
 */
function w2Palette() {
  const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  let key = '', cols = null;
  return () => {
    const k = (document.documentElement.getAttribute('data-theme') || '') + (mq && mq.matches ? '|dunkel' : '|hell');
    if (!cols || k !== key) {
      key = k;
      cols = {};
      for (const n of ['text', 'ink', 'red', 'pencil', 'sheet', 'paper', 'grid', 'ok', 'beam', 'water']) cols[n] = cssVar('--' + n);
    }
    return cols;
  };
}

/* Klänge: Lichtuhr-Tick (Tonhöhe fest, Zeitpunkt exakt) und Geigerzähler-Knacks beim Myon-Zerfall */
if (typeof Sound !== 'undefined') {
Sound.register('w2Tick', K => { K.tone(2093, 0, .025, { type: 'square', v: .3, exact: true }); K.noise(0, .01, { type: 'highpass', f: 6000, v: .3 }); }, { cls: 'phys', vary: false });
Sound.register('w2Geiger', K => { K.noise(0, .006, { type: 'highpass', f: 2500, v: 1.2, a: .0005 }); K.tone(3200, 0, .004, { type: 'square', v: .25, exact: true }); }, { cls: 'phys', vary: false });
/* Comic: Sprecherwechsel (Zweistein hell, Einstein tief), tonal in der Tonart der Musik, drei Varianten */
Sound.register('w2SpeakZ', (K, o) => { const m = 79 + [0, 4, 7][o.variant | 0]; K.tone(K.note(m), 0, .05, { type: 'square', v: .22 }); K.tone(K.note(m + 7), .05, .06, { type: 'square', v: .18 }); }, { cls: 'ui', tonal: true, variants: 3 });
Sound.register('w2SpeakE', (K, o) => { const m = 62 + [0, 4, 7][o.variant | 0]; K.tone(K.note(m), 0, .06, { type: 'triangle', v: .3 }); K.tone(K.note(m - 5), .055, .06, { type: 'triangle', v: .22 }); }, { cls: 'ui', tonal: true, variants: 3 });
}

/* =====================================================================
   Ambient und Themen-Feier (Release 2.0): Zahnräder und tickende Uhren.
   Reine Deko auf der Partikel-Ebene, ganzzahlig, Farben aus der Weltpalette.
   ===================================================================== */
const W2_GEARS = [
  ['...#...', '.#####.', '.##.##.', '###.###', '.##.##.', '.#####.', '...#...'],
  ['#.....#', '.#.#.#.', '..###..', '.##.##.', '..###..', '.#.#.#.', '#.....#']
];
/** Farbe der Welt: Akzent, im dunklen Thema heller (Zahnräder bleiben dezent über Alpha) */
function w2DecoColor(name, fallback) {
  try { return cssVar(name) || fallback; } catch { return fallback; }
}
if (typeof Particles !== 'undefined' && Particles.define) {
  Particles.define('w2gear', {
    spawn(p) {
      const s = Math.random();
      p.x = Math.round(p.x); p.y = Math.round(innerHeight * (.55 + .5 * Math.random()));
      p.vx = (Math.random() - .5) * 8; p.vy = -(5 + 9 * Math.random());
      p.life = 9 + 6 * Math.random();
      p.dir = Math.random() < .5 ? 1 : -1;               // Drehrichtung
      p.big = s < .3 ? 2 : 1;                            // Skalierung in Sprite-Pixeln
      p.ph = Math.floor(Math.random() * 2);
      p.col = w2DecoColor('--w-accent', '#2a46c9');
    },
    step(p, dt) { p.x += p.vx * dt; p.y += p.vy * dt; return true; },
    draw(ctx, p, k) {
      const u = 2 * p.big, fr = (Math.floor(p.t * 1.5) + p.ph) % 2, rows = W2_GEARS[p.dir > 0 ? fr : 1 - fr];
      const fade = Math.min(1, k * 6, (1 - k) * 6);
      ctx.globalAlpha = .2 * Math.max(0, fade);
      ctx.fillStyle = p.col;
      const x0 = Math.round(p.x), y0 = Math.round(p.y);
      for (let y = 0; y < 7; y++) for (let x = 0; x < 7; x++) if (rows[y][x] === '#') ctx.fillRect(x0 + x * u, y0 + y * u, u, u);
      ctx.globalAlpha = 1;
    }
  });
  /* Uhr der Feier: 9×9 Zifferblatt, der Zeiger springt viertelstündlich (tickt) */
  Particles.define('w2clock', {
    spawn(p, o) {
      p.vx = o.vx || 0; p.vy = o.vy || -60; p.life = 1.05; p.t = -(o.delay || 0);
      p.ph = Math.floor(Math.random() * 4);
    },
    step(p, dt) { if (p.t < 0) return true; p.x += p.vx * dt; p.y += p.vy * dt; p.vy *= Math.max(0, 1 - 1.8 * dt); return p.t < p.life; },
    draw(ctx, p, k) {
      if (p.t < 0) return;
      const u = 4, x0 = Math.round(p.x) - 18, y0 = Math.round(p.y) - 18;
      const ink = w2DecoColor('--ink', '#2a46c9'), red = w2DecoColor('--red', '#d8343a'), paper = w2DecoColor('--paper', '#fffdf5');
      const R = [[3, 0], [4, 0], [5, 0], [2, 1], [6, 1], [1, 2], [7, 2], [0, 3], [8, 3], [0, 4], [8, 4], [0, 5], [8, 5], [1, 6], [7, 6], [2, 7], [6, 7], [3, 8], [4, 8], [5, 8]];
      ctx.globalAlpha = Math.min(1, (1 - k) * 4);
      ctx.fillStyle = paper; ctx.fillRect(x0 + u, y0 + u, 7 * u, 7 * u);
      ctx.fillStyle = ink; for (const [x, y] of R) ctx.fillRect(x0 + x * u, y0 + y * u, u, u);
      const st = (p.ph + Math.floor(p.t * 8)) % 4;      // 8 Ticks je Sekunde
      const hand = [[4, 3], [5, 4], [4, 5], [3, 4]][st], hand2 = [[4, 2], [6, 4], [4, 6], [2, 4]][st];
      ctx.fillRect(x0 + 4 * u, y0 + 4 * u, u, u);
      ctx.fillStyle = red; ctx.fillRect(x0 + hand[0] * u, y0 + hand[1] * u, u, u); ctx.fillRect(x0 + hand2[0] * u, y0 + hand2[1] * u, u, u);
      ctx.globalAlpha = 1;
    }
  });
  Particles.worlds.w2 = { type: 'w2gear', rate: 1.1 };
}
if (typeof Fx !== 'undefined' && Fx.celebrations) {
  /** Themen-Feier „tickende Uhren“ (≈ 1,1 s): fünf Uhren fächern auf und ticken, dazu leise Tick-Klänge */
  Fx.celebrations.w2 = (x, y) => {
    const n = Particles.burst ? 5 : 0;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i - 2) * .5;
      Particles.burst(x, y, 'w2clock', 1, { vx: Math.cos(a) * 120, vy: Math.sin(a) * 120, delay: i * .07 });
      if (typeof Sound !== 'undefined') Sound.play('w2Tick', { when: i * .07 + .05, vol: .35, pan: (i - 2) * .25 });
    }
    Particles.burst(x, y, 'spark', 6);
  };
}
