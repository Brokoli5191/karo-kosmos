'use strict';
/* =====================================================================
   Welt 8: Bezugssysteme, Inertialsysteme, Scheinkräfte, Corioliskraft
   Diese Datei meldet die Welt an (Modi + Formeln). Jeder Modus hängt
   sich in seiner eigenen Datei per registerMode('w8', id, render) ein.
   Formel-Memory (Welt 10): memoGroup = dieselbe Physik in einer anderen Welt,
   memo = Bedeutung statt Titel, memo: false = nicht ins Memory (reiner Zahlenwert).
   ===================================================================== */
registerWorld({
  id: 'w8',
  intro: 'Bewegung lässt sich nur **relativ zu einem Bezugssystem** beschreiben. In einem **Inertialsystem** (unbeschleunigt, ohne Drehung) gilt Newtons erstes Gesetz. In beschleunigten und besonders in **rotierenden** Systemen braucht man zusätzlich **Scheinkräfte**, um Bewegungen zu erklären – Kräfte ohne Wechselwirkung: Zentrifugalkraft und Corioliskraft. Einstein steht neben dem Ringelspiel, Zweistein fährt mit. Themen der Mitschrift (IMG_45840, IMG_45841): Kugel auf der Drehplatte, Zentrifugal- gegen Zentripetalkraft, ruhende gegen rotierende Scheibe, Tiefdruckgebiet, Geschwindigkeit braucht ein Bezugssystem.',
  modes: [
    { id: 'comic', title: 'Comic: Ballwerfen', icon: 'iComic', stars: true,
      desc: 'Zweistein fährt im Prater Ringelspiel und wirft einen Ball. Fliegt der Ball um die Kurve? Von Galilei bis zum Tief und zum Foucault-Pendel.' },
    { id: 'drehscheibe', title: 'Drehscheiben-Labor', icon: 'w8disc', stars: true, music: 'lively',
      desc: 'Kugel loslassen, aus der Mitte rollen, zum Partner werfen – von außen oder mitrotierend. Die Bahn wird gezeichnet, $v = ω·r$ live.' },
    { id: 'kreis', title: 'Kreis-Puzzle', icon: 'iPuzzle', stars: true,
      desc: 'Herleitung zum Ordnen: von $T$ über $ω$ zu $v = ω·r$ und $F = m·ω^2·r$, dazu ein Lückentext.' },
    { id: 'kraefte', title: 'Kräfte-Zeichner', icon: 'w8force', stars: true,
      desc: 'Kraftpfeile setzen – einmal von außen (Inertialsystem), einmal mitrotierend. Welche Kraft ist echt, welche Schein?' },
    { id: 'is', title: 'IS-Detektiv', icon: 'detective', stars: true,
      desc: 'Zug, Lift, Bus, Raumschiff, Labor: Ist das ein Inertialsystem? Mit Galilei-Rechnung und Scheinkräften.' },
    { id: 'wetter', title: 'Coriolis-Wetterkarte', icon: 'w8low', stars: true, music: 'lively',
      desc: 'Luft strömt ins Tief und wird abgelenkt: Drehsinn auf Nord- und Südhalbkugel, Äquator, Badewannen-Mythos und das Foucault-Pendel.' },
    { id: 'rechnen', title: 'Rechen-Trainer', icon: 'w8calc', stars: true,
      desc: 'Erst die passende Formel wählen, dann rechnen: $ω$, $v$, Galilei, Zentripetal- und Corioliskraft – mit Einheiten und Zufallszahlen.' },
    { id: 'errors', title: 'Fehlerjagd', icon: 'error', stars: true,
      desc: 'Falsche Aussagen und Rechnungen finden und begründen: Zentrifugalkraft im Inertialsystem, Badewanne, Nord und Süd, Faktor 2.' },
    { id: 'boss', title: 'Boss: Schularbeit', icon: 'iBoss', stars: true,
      desc: 'Multiple Choice, Rechnen, Herleitung, Erklären – mit Punkten und Note, ca. 20 % Wiederholung aus Welt 1 und 2.' },
    { id: 'spick', title: 'Spickzettel', icon: 'iSpick', stars: false, requires: 'boss',
      lockedText: 'Wird freigeschaltet, sobald du den Boss (Schularbeit) abgegeben hast.',
      desc: 'Die ganze Welt auf einem Zettel: Bezugssysteme, Kreisformeln, Scheinkräfte, Coriolis, Foucault.' }
  ],
  formulas: [
    { id: 'w8-gal', unlock: 'comic', title: 'Galilei: Geschwindigkeit im anderen System', memoGroup: 'galilei',
      tex: "u' = u − v",
      note: '$u$ = Geschwindigkeit eines Körpers im System S (z. B. Boden), $v$ = Geschwindigkeit des Systems S′ (z. B. Zug) relativ zu S, $u′$ = Geschwindigkeit des Körpers relativ zu S′. Richtungen über das Vorzeichen. Gilt für $v ≪ c$, für Licht nicht (Welt 1).' },
    { id: 'w8-omega', unlock: 'drehscheibe', title: 'Winkelgeschwindigkeit',
      tex: 'ω = \\frac{2π}{T}',
      note: '$T$ = Umlaufdauer in s, $ω$ in 1/s. In der Zeit $T$ überstreicht der Radius den vollen Winkel $2π$.' },
    { id: 'w8-v', unlock: 'drehscheibe', title: 'Bahngeschwindigkeit',
      tex: 'v = ω·r',
      note: 'Auch $v = \\frac{2π·r}{T}$. Je weiter außen, desto schneller; in der Mitte ($r = 0$) ist $v = 0$.' },
    { id: 'w8-zp', unlock: 'kreis', title: 'Zentripetalkraft', memoGroup: 'zentripetal',
      tex: 'F = \\frac{m·v^2}{r} = m·ω^2·r',
      note: 'Im Inertialsystem die **resultierende** Kraft zur Mitte, geliefert von einer echten Kraft (Seil, Reibung, Normalkraft, Gravitation). Gleich groß, aber nach außen: die **Zentrifugalkraft** – eine Scheinkraft, nur im mitrotierenden System.' },
    { id: 'w8-cor', unlock: 'wetter', title: 'Corioliskraft (optional)', memo: 'Corioliskraft', memoGroup: 'coriolis',
      tex: 'F = 2·m·v·ω',
      note: 'Schulform, gilt nur für $v ⟂ ω$ (z. B. waagrecht auf der Drehscheibe oder am Pol). Lenkt im rotierenden System bewegte Körper ab: auf der Nordhalbkugel nach rechts, auf der Südhalbkugel nach links.' },
    { id: 'w8-erde', unlock: 'wetter', title: 'Winkelgeschwindigkeit der Erde', memo: false,
      tex: 'ω_{Erde} = 7{,}27·10^{−5}\\;\\text{1/s}',
      note: '$ω = \\frac{2π}{24\\,\\text{h}} = \\frac{2π}{86\\,400\\,\\text{s}}$. Bonus: Gegenüber den Sternen dauert eine Drehung 23 h 56 min (Sterntag), damit $7{,}29·10^{−5}$ 1/s.' }
  ]
});

/* Klänge: Karussell-Knarzen (einmal pro Umdrehung), Rollgeräusch (folgt der Relativgeschwindigkeit), Wind (Atmosphäre) */
if (typeof Sound !== 'undefined') {
Sound.register('w8Creak', K => { K.tone(95, 0, .25, { type: 'sawtooth', v: .14, f2: 120, glide: .2 }); K.noise(0, .22, { f: 700, f2: 1100, q: 8, v: .4, a: .03 }); }, { cls: 'phys' });
Sound.register('w8Roll', K => {
  const c = K.c, src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  const n = Math.floor(c.sampleRate * 1.5), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  src.buffer = b; src.loop = true;
  f.type = 'lowpass'; f.frequency.value = 300; f.Q.value = 2; g.gain.value = 0;
  src.connect(f).connect(g).connect(K.out); src.start();
  return {
    set(p, now) { const v = clamp(p.speed || 0, 0, 3); f.frequency.setTargetAtTime(200 + 500 * v, now, .05); g.gain.setTargetAtTime(.5 * Math.min(1, v), now, .05); },
    stop() { try { src.stop(); } catch (e) { /* aus */ } }
  };
}, { cls: 'phys', vary: false, hold: true });
Sound.register('w8Wind', K => {
  const c = K.c, src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), lfo = c.createOscillator(), lg = c.createGain();
  const n = Math.floor(c.sampleRate * 2), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  src.buffer = b; src.loop = true;
  f.type = 'bandpass'; f.frequency.value = 500; f.Q.value = .8;
  lfo.frequency.value = .23; lg.gain.value = 250; lfo.connect(lg).connect(f.frequency);
  g.gain.setValueAtTime(0, c.currentTime); g.gain.linearRampToValueAtTime(.22, c.currentTime + .6);
  src.connect(f).connect(g).connect(K.out); src.start(); lfo.start();
  return { stop() { try { src.stop(); lfo.stop(); } catch (e) { /* aus */ } } };
}, { cls: 'phys', hold: true });

/* ---- Release 2.0: Klänge für jede Interaktion (alles synthetisiert) ---- */
// Drehscheibe: Faden durchschneiden (Schnitt + kurzes Sirren), Kugel anstoßen (dumpfer Stoß), Werfen (Luftzug)
Sound.register('w8Snip', (K, o) => { const v = o.variant | 0; K.noise(0, .02, { type: 'highpass', f: 4200 + 500 * v, v: .5, a: .002 }); K.tone(2400 + 200 * v, .01, .07, { type: 'triangle', v: .22, f2: 1500 }); }, { cls: 'ui', variants: 3 });
Sound.register('w8Push', (K, o) => { K.tone(150 + 20 * (o.variant | 0), 0, .1, { type: 'sine', v: .55, f2: 80 }); K.noise(0, .03, { type: 'lowpass', f: 900, v: .25 }); }, { cls: 'ui', variants: 3 });
Sound.register('w8Whoosh', K => { K.noise(0, .26, { type: 'bandpass', f: 500, f2: 1900, q: 1.2, v: .45, a: .06 }); K.tone(330, .02, .16, { type: 'triangle', v: .12, f2: 660 }); }, { cls: 'fb' });
// Ereignis der Simulation: Kugel verlässt das Bild (sinkender Ton, immer gleich)
Sound.register('w8Out', K => { K.tone(520, 0, .22, { type: 'sine', v: .3, f2: 240 }); }, { cls: 'phys', vary: false });
// Kräfte-Zeichner: echte Kraft = heller, voller Ton; Scheinkraft = hohler, gedämpfter Ton (tonal, drei Varianten)
Sound.register('w8Real', (K, o) => { const m = 72 + [0, 4, 7][o.variant | 0]; K.tone(K.note(m), 0, .1, { type: 'triangle', v: .35 }); K.tone(K.note(m + 12), 0, .08, { type: 'sine', v: .12 }); }, { cls: 'ui', tonal: true, variants: 3 });
Sound.register('w8Schein', (K, o) => { const m = 60 + [0, 3, 7][o.variant | 0]; K.tone(K.note(m), 0, .1, { type: 'square', v: .16, f2: K.note(m) * .97 }); K.noise(0, .08, { type: 'bandpass', f: 600, q: 4, v: .12 }); }, { cls: 'ui', tonal: true, variants: 3 });
// Comic: Blättern (Papier) und Aufdecken der Szene (kleiner aufsteigender Zweiklang)
Sound.register('w8Turn', (K, o) => { K.noise(0, .07, { type: 'bandpass', f: 2500, f2: 1400, q: .8, v: .3, a: .01 }); K.tone(K.note(76 + [0, 4, 7][o.variant | 0]), .01, .05, { type: 'triangle', v: .12 }); }, { cls: 'ui', tonal: true, variants: 3 });
Sound.register('w8Reveal', K => { K.tone(K.note(72), 0, .09, { type: 'triangle', v: .3 }); K.tone(K.note(79), .08, .14, { type: 'triangle', v: .26 }); }, { cls: 'fb', tonal: true });
// Wetterkarte: Das markierte Luftpaket erreicht das Zentrum (Ereignis der Simulation, fester Ton)
Sound.register('w8Arrive', K => { K.tone(880, 0, .35, { type: 'sine', v: .28 }); K.tone(1320, 0, .2, { type: 'sine', v: .1 }); }, { cls: 'phys', vary: false });
// Foucault: Stundentick (1 Simulationsstunde = 1 s, genau wie die Striche im Bild) und Glocke bei voller Drehung
Sound.register('w8Hour', K => { K.tone(1400, 0, .03, { type: 'square', v: .18, exact: true }); K.noise(0, .012, { type: 'highpass', f: 4000, v: .2 }); }, { cls: 'phys', vary: false });
Sound.register('w8Bell', K => { K.tone(660, 0, .9, { type: 'sine', v: .35 }); K.tone(990, 0, .6, { type: 'sine', v: .15 }); K.tone(1660, 0, .3, { type: 'sine', v: .06 }); }, { cls: 'phys', vary: false });
// Themen-Feier Wirbel: Luftzug, der um die Mitte kreist, mit kreisendem Arpeggio (tonal)
Sound.register('w8Swirl', K => {
  K.noise(0, .9, { type: 'bandpass', f: 350, f2: 2400, q: 1, v: .3, a: .25 });
  [72, 76, 79, 84, 79, 76].forEach((m, i) => K.tone(K.note(m), .08 + i * .13, .14, { type: 'triangle', v: .2 }));
}, { cls: 'fan', tonal: true });
}

/* ---- Ambient „kreisende Blätter“ und Themen-Feier „Wirbel“ (Deko auf der Partikel-Ebene, ganzzahlig) ---- */
const W8_LEAF = [
  ['..#..', '.###.', '#####', '.###.', '..#..'],
  ['#....', '###..', '.###.', '..###', '....#']
];
const W8_ARROW = ['..#..', '...#.', '#####', '...#.', '..#..'];   // kleiner Drehpfeil (Spitze rechts)
function w8Col(name, fb) {
  try { const v = getComputedStyle(document.getElementById('app') || document.documentElement).getPropertyValue(name).trim(); return v || fb; } catch (e) { return fb; }
}
let w8Stage = { t: -1, r: null };
/** Bühne der Simulationen: Blätter zeichnen sich nie darüber (Rechteck wird höchstens alle 0,4 s neu gelesen) */
function w8OverStage(x, y, now) {
  if (typeof document === 'undefined') return false;
  if (now - w8Stage.t > 400) {
    w8Stage.t = now;
    const el = document.querySelector('.w8-stage');
    w8Stage.r = el && el.isConnected ? el.getBoundingClientRect() : null;
  }
  const r = w8Stage.r;
  return !!r && x > r.left - 8 && x < r.right + 8 && y > r.top - 8 && y < r.bottom + 8;
}
function w8Px(ctx, rows, x0, y0, u) {
  for (let y = 0; y < rows.length; y++) for (let x = 0; x < rows[y].length; x++) if (rows[y][x] === '#') ctx.fillRect(x0 + x * u, y0 + y * u, u, u);
}
if (typeof Particles !== 'undefined' && Particles.define) {
  Particles.define('w8leaf', {
    spawn(p) {
      p.cx = Math.round(p.x); p.cy = Math.round(p.y);
      p.r = 14 + 22 * Math.random(); p.a0 = Math.random() * 6.283; p.w = (Math.random() < .5 ? -1 : 1) * (.9 + 1.1 * Math.random());
      p.dx = 3 + 7 * Math.random(); p.dy = (Math.random() - .5) * 6;
      p.life = 9 + 5 * Math.random(); p.col = Math.random() < .35 ? w8Col('--ink', '#2a46c9') : w8Col('--w-accent', '#0f7d84');
    },
    step(p, dt) {
      p.cx += p.dx * dt; p.cy += p.dy * dt;
      const a = p.a0 + p.w * p.t;
      p.x = p.cx + p.r * Math.cos(a); p.y = p.cy + p.r * .62 * Math.sin(a);
      return true;
    },
    draw(ctx, p, k) {
      const x = Math.round(p.x), y = Math.round(p.y);
      if (w8OverStage(x, y, p.t * 1000 + p.a0 * 1e6)) return;
      const fade = Math.max(0, Math.min(1, k * 5, (1 - k) * 5));
      ctx.globalAlpha = .3 * fade; ctx.fillStyle = p.col;
      w8Px(ctx, W8_LEAF[Math.floor(p.t * 3 + p.a0) & 1], x - 5, y - 5, 2);
      ctx.globalAlpha = 1;
    }
  });
  let swirlI = 0;
  Particles.define('w8swirl', {
    spawn(p, o) {
      const n = 14, i = swirlI++ % n;
      p.x0 = p.x; p.y0 = p.y; p.a0 = i / n * 6.283; p.dir = (o.dir || 1);
      p.arrow = i % 3 === 0; p.life = 1.0; p.t = -(i % 4) * .03;
      p.col = i % 2 ? w8Col('--w-accent', '#0f7d84') : w8Col('--ink', '#2a46c9');
    },
    step(p, dt) {
      if (p.t < 0) return true;
      const k = p.t / p.life, e = 1 - Math.pow(1 - k, 2);
      const a = p.a0 + p.dir * 5.5 * e, r = 6 + 120 * e;
      p.x = p.x0 + r * Math.cos(a); p.y = p.y0 + r * .8 * Math.sin(a); p.ang = a;
      return p.t < p.life;
    },
    draw(ctx, p, k) {
      if (p.t < 0) return;
      ctx.globalAlpha = Math.min(1, (1 - k) * 3); ctx.fillStyle = p.col;
      const x = Math.round(p.x) - 5, y = Math.round(p.y) - 5;
      if (p.arrow) w8Px(ctx, W8_ARROW, x, y, 2); else w8Px(ctx, W8_LEAF[Math.floor(p.t * 10) & 1], x, y, 2);
      ctx.globalAlpha = 1;
    }
  });
  if (Particles.worlds) Particles.worlds.w8 = { type: 'w8leaf', rate: 1.3 };
}
if (typeof Fx !== 'undefined' && Fx.celebrations) {
  /** Themen-Feier „Wirbel“ (≈ 1,1 s): Blätter und Drehpfeile kreisen nach außen, dazu Funken */
  Fx.celebrations.w8 = (x, y) => {
    Particles.burst(x, y, 'w8swirl', 14, { dir: 1 });
    Particles.burst(x, y, 'spark', 4);
    Sound.play('w8Swirl');
  };
}

/* Textkorrekturen (Release 2.0): auch für schon gespeicherte Fehlerheft-Einträge */
if (typeof Fehlerheft !== 'undefined' && Fehlerheft.correct) {
  Fehlerheft.correct('w8', [
    ['≈ 503\\,\\text{N}', '≈ 504\\,\\text{N}'],
    ['unter dem Pendel weg: $≈ 24', 'unter dem Pendel weg: $T = T_{Erde} ≈ 24']
  ]);
}

/* Sprüche beim Antippen (Foucault und Einstein-Ergänzung); inhaltlich korrekt, kurz */
if (typeof Figures !== 'undefined' && Figures.lines) {
  Figures.lines.w8foucault = ['Mein Pendel hält seine Ebene, der Boden dreht sich weg.', 'Am Pol dauert eine Drehung einen Sterntag.', 'Paris, 1851: Die Erde dreht sich wirklich!', 'Am Äquator dreht sich gar nichts. Probier es aus!'];
}
