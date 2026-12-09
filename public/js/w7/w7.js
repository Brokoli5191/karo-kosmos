'use strict';
/* =====================================================================
   Welt 7: Wien'sches Verschiebungsgesetz, Hertzsprung-Russell-Diagramm,
   Lebenszyklen der Sterne (Mitschrift IMG_45844 und IMG_45845).
   Diese Datei meldet die Welt an (Modi + Formeln). Jeder Modus hängt
   sich in seiner eigenen Datei per registerMode('w7', id, render) ein.
   Figuren: Einstein, Zweistein, Prof. Gamma und Schmiedin Resi.
   ===================================================================== */
registerWorld({
  id: 'w7',
  intro: 'Das Licht eines Sterns verrät seine **Temperatur** – das sagt das Wien’sche Verschiebungsgesetz. Temperatur und **Leuchtkraft** zusammen ordnen die Sterne im **Hertzsprung-Russell-Diagramm** (HRD). Die Lage im HRD erzählt, in welchem **Lebensabschnitt** ein Stern steckt, und seine **Masse** bestimmt, wie sein Leben weitergeht. Los geht’s in der Schmiede mit der Frage: **Warum glüht Eisen erst rot, dann weiß?**',
  modes: [
    { id: 'comic', title: 'Comic: Warum glüht Eisen?', icon: 'iComic', stars: true,
      desc: 'Warum glüht Eisen erst rot, dann weiß? In Resis Schmiede: Strahlungskurve, Glühfarben, das Wien’sche Gesetz und warum es keine grünen Sterne gibt – mit Vorhersage-Fragen.' },
    { id: 'labor', title: 'Schwarzer-Strahler-Labor', icon: 'w7glow', stars: true,
      desc: 'Temperaturregler, Strahlungskurve mit sichtbarem Bereich, Lage des Maximums und berechneter Farbeindruck – mit Aufträgen.' },
    { id: 'wien', title: 'Wien-Rechner', icon: 'w7wien', stars: true,
      desc: '$λ_{max}$ aus $T$ und $T$ aus $λ_{max}$: Sterne, Glühbirne, Herdplatte, Mensch. Mit Zufallszahlen und Einheiten-Fallen (nm, m, °C, K).' },
    { id: 'hrd', title: 'HRD-Sortierspiel', icon: 'w7hrd', stars: true,
      desc: 'Sterne mit Steckbrief ins Hertzsprung-Russell-Diagramm setzen, Gruppen erkennen und begründen: gleich heiß, aber heller heißt größer.' },
    { id: 'leben', title: 'Sternleben-Zeitreise', icon: 'w7life', stars: true,
      desc: 'Masse wählen und den Lebensweg im HRD verfolgen: Protostern, Hauptreihe, Riese oder Überriese – bis zum Weißen Zwerg, Neutronenstern oder Schwarzen Loch.' },
    { id: 'sonne', title: 'Zukunft der Sonne', icon: 'w7redgiant', stars: true,
      desc: 'Die Lebensabschnitte der Sonne und eines massereichen Sterns ordnen, Lückentext, und was aus der Erde wird.' },
    { id: 'detektiv', title: 'Stern-Detektiv', icon: 'detective', stars: true,
      desc: 'Zufalls-Sterne: aus dem Spektrum die Temperatur, dann die Lage im HRD, dann der Lebensabschnitt – die ganze Schlusskette.' },
    { id: 'errors', title: 'Fehlerjagd', icon: 'error', stars: true,
      desc: '„Rote Sterne sind heißer“, die Temperaturachse verkehrt, „die Sonne wird eine Supernova“, nm gegen m, °C gegen K – finde die Fehler und begründe.' },
    { id: 'boss', title: 'Boss: Schularbeit', icon: 'iBoss', stars: true,
      desc: 'Multiple Choice, Rechnen mit Einheiten, eine Schlusskette ordnen und Erklärungen – mit ca. 20 % Wiederholung aus Welt 1, 2 und 4.' },
    { id: 'spick', title: 'Spickzettel', icon: 'iSpick', stars: false, requires: 'boss',
      lockedText: 'Wird freigeschaltet, sobald du den Boss (Schularbeit) abgegeben hast.',
      desc: 'Die ganze Welt auf einem Zettel: Wien mit Beispielen, HRD lesen, Sternleben, Zukunft der Sonne und die typischen Fallen.' }
  ],
  formulas: [
    { id: 'w7-wien', unlock: 'wien', title: 'Wien’sches Verschiebungsgesetz', memoGroup: 'wien',
      tex: 'λ_{max}·T = 2{,}9·10^{−3}\\,\\text{m·K}',
      note: '$λ_{max}$ = Wellenlänge des Strahlungsmaximums **in Metern**, $T$ = Oberflächentemperatur **in Kelvin** ($T$ in K = Temperatur in °C + 273,15, meist gerundet + 273). Je heißer, desto kürzer $λ_{max}$. Sonne: $T ≈ 5800\\,\\text{K}$ ⇒ $λ_{max} ≈ 5·10^{−7}\\,\\text{m} = 500\\,\\text{nm}$. Wien liefert die Lage des Maximums, nicht allein den Farbeindruck. (Genauerer Wert der Konstante: $2{,}898·10^{−3}\\,\\text{m·K}$.)' },
    /* Release 2.1 (Formel-Memory, mindestens drei Formeln je Welt): Formeln, die in der Welt schon stehen, jetzt auch im Heft.
       Quellen: Spickzettel „Umrechnen“, Wien-Rechner (Hinweise, Verhältnis-Aufgabe), Warum-Text im HRD-Sortierspiel. */
    { id: 'w7-kelvin', unlock: 'wien', title: 'Celsius in Kelvin', origin: 'abgeleitet',
      tex: 'T = ϑ + 273',
      note: '$T$ in K = Temperatur $ϑ$ in °C + 273 (genau: 273,15). 0 K ist der absolute Nullpunkt. Wien gilt für die absolute Temperatur: zuerst in Kelvin umrechnen.' },
    { id: 'w7-ratio', unlock: 'wien', title: 'Verhältnis zweier Sterne (Wien)', origin: 'abgeleitet',
      tex: '\\frac{T_A}{T_B} = \\frac{λ_B}{λ_A}',
      note: 'Weil $λ_{max}·T$ konstant ist, gilt $λ_A·T_A = λ_B·T_B$. Kürzere Wellenlänge heißt **heißer**. Die Einheiten kürzen sich, Umrechnen ist hier nicht nötig.' },
    { id: 'w7-sb', unlock: 'hrd', title: 'Bonus: Stefan-Boltzmann-Gesetz', memoGroup: 'stefan-boltzmann', origin: 'abgeleitet', tex: 'L = 4πR^2·σT^4',
      note: 'Bonus: $L$ = Leuchtkraft, $R$ = Radius, $T$ = Oberflächentemperatur, $σ$ = Stefan-Boltzmann-Konstante. Also $L ∼ R^2·T^4$: Gleich heiß, aber 100-mal so hell heißt 10-mal so großer Radius. Doppelt so heiß heißt 16-mal so viel Strahlung pro Fläche.' }
  ]
});

/* Klang (Spielerei, im Labor gekennzeichnet): Knistern beim Glühen */
if (typeof Sound !== 'undefined') {
Sound.register('w7Crackle', K => { for (let i = 0; i < 4; i++) K.noise(Math.random() * .1, .008, { type: 'highpass', f: 2200 + Math.random() * 2500, v: .5 + Math.random() * .5, a: .001 }); }, { cls: 'phys' });
}

/* ---------------------------------------------------------------------
   Release 2.0: Ambient „funkelnde Sterne“, Themen-Feier „Sternexplosion“,
   Klänge für Interaktionen, Fehlerheft-Korrekturen.
   --------------------------------------------------------------------- */

/* Ambient: kleine Pixelsterne (Pluszeichen), die ohne Bewegung auf- und abblinken. Weltfarben: Gold, Orange, Himmelblau. */
if (typeof Particles !== 'undefined' && Particles.define) {
  const GLINT = ['#ffd43b', '#ff9f1a', '#7d9bf2', '#ffd43b'];
  Particles.define('w7twinkle', {
    spawn(p) { p.vx = 0; p.vy = 0; p.life = 1.4 + Math.random() * 1.6; p.c = GLINT[Math.floor(Math.random() * GLINT.length)]; p.big = Math.random() < .25; },
    step(p, dt) { return p.t < p.life; },
    draw(ctx, p, k) {
      // Helligkeit: sanft hoch, dann runter (in drei Stufen, ganzzahlig gezeichnet)
      const a = Math.sin(Math.PI * k);
      if (a < .15) return;
      const U = Particles.U, x = Math.round(p.x), y = Math.round(p.y);
      ctx.fillStyle = p.c;
      ctx.fillRect(x, y, U, U);
      if (a > .55) { ctx.fillRect(x - U, y, U, U); ctx.fillRect(x + U, y, U, U); ctx.fillRect(x, y - U, U, U); ctx.fillRect(x, y + U, U, U); }
      if (p.big && a > .85) { ctx.fillRect(x - 2 * U, y, U, U); ctx.fillRect(x + 2 * U, y, U, U); ctx.fillRect(x, y - 2 * U, U, U); ctx.fillRect(x, y + 2 * U, U, U); }
    }
  });
  /* Sternexplosion: Funken in Ringen nach außen mit kurzem Schweif (ganzzahlig) */
  const NOVA = ['#ffffff', '#ffd43b', '#ff9f1a', '#ff5a2a', '#7d9bf2'];
  Particles.define('w7nova', {
    spawn(p, o) {
      const a = o && o.dir != null ? o.dir : Math.random() * Math.PI * 2, v = (o && o.speed || 1) * (110 + Math.random() * 170);
      p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v; p.life = .6 + Math.random() * .5;
      p.c = NOVA[Math.floor(Math.random() * NOVA.length)]; p.ax = Math.cos(a); p.ay = Math.sin(a);
    },
    step(p, dt) { const k = Math.max(0, 1 - 2.6 * dt); p.vx *= k; p.vy *= k; p.x += p.vx * dt; p.y += p.vy * dt; return p.t < p.life; },
    draw(ctx, p, k) {
      const U = Particles.U, x = Math.round(p.x), y = Math.round(p.y);
      ctx.fillStyle = p.c;
      ctx.fillRect(x, y, U, U);
      if (k < .6) { ctx.fillRect(Math.round(p.x - p.ax * 2 * U), Math.round(p.y - p.ay * 2 * U), U, U); }
      if (k < .3) { ctx.fillRect(Math.round(p.x - p.ax * 4 * U), Math.round(p.y - p.ay * 4 * U), U, U); }
    }
  });
  /* Blitz in der Mitte: wächst als Kreuz und verglüht in 0,25 s */
  Particles.define('w7flash', {
    spawn(p) { p.vx = 0; p.vy = 0; p.life = .26; },
    step(p) { return p.t < p.life; },
    draw(ctx, p, k) {
      const U = Particles.U, r = Math.round((1 + k * 7)) * U, x = Math.round(p.x), y = Math.round(p.y);
      ctx.fillStyle = k < .5 ? '#ffffff' : '#ffd43b';
      ctx.fillRect(x - r, y, 2 * r + U, U); ctx.fillRect(x, y - r, U, 2 * r + U);
      ctx.fillRect(x - U, y - U, 3 * U, 3 * U);
    }
  });
  Particles.worlds.w7 = { type: 'w7twinkle', rate: 5 };
}
if (typeof Fx !== 'undefined' && Fx.celebrations) {
  Fx.celebrations.w7 = (x, y) => {
    if (typeof Particles === 'undefined' || !Fx.on()) return;
    Particles.burst(x, y, 'w7flash', 1);
    Particles.burst(x, y, 'w7nova', Fx.full() ? 44 : 22);
    if (Fx.full()) setTimeout(() => Particles.burst(x, y, 'stars', 10), 140);
    if (typeof Sound !== 'undefined') Sound.play('w7Nova');
  };
}

if (typeof Sound !== 'undefined') {
  /* HRD-Markierung setzen: kurzer Tick, Tonhöhe frei (pitch = Zeile im Diagramm), tonal */
  Sound.register('w7Mark', (K, o) => { const m = [79, 83, 86][(o && o.variant) || 0]; K.tone(K.note(m), 0, .08, { type: 'triangle', v: .35 }); K.noise(0, .012, { type: 'highpass', f: 4500, v: .3 }); }, { cls: 'ui', tonal: true, variants: 3 });
  /* Phasenwechsel im Sternleben: zwei aufsteigende Töne */
  Sound.register('w7Phase', K => { K.tone(K.note(72), 0, .16, { type: 'sine', v: .4 }); K.tone(K.note(79), .09, .26, { type: 'sine', v: .4 }); K.tone(K.note(79) * 2, .09, .12, { type: 'sine', v: .1 }); }, { cls: 'fb', tonal: true });
  /* Sternexplosion (Feier, Supernova): Knall, Rauschen nach außen, hoher Schimmer */
  Sound.register('w7Nova', K => { K.tone(120, 0, .28, { type: 'sine', v: .8, f2: 45 }); K.noise(0, .5, { f: 600, f2: 5200, q: .7, v: .5, a: .01 }); K.tone(K.note(91), .08, .3, { type: 'sine', v: .22 }); K.tone(K.note(98), .14, .3, { type: 'sine', v: .18 }); }, { cls: 'fan', vary: false, tonal: true });
  /* Weißer Zwerg / Schwarzes Loch (Ende der Zeitreise) */
  Sound.register('w7Fade', K => { K.tone(K.note(67), 0, .36, { type: 'sine', v: .35, f2: K.note(55) }); }, { cls: 'fb', tonal: true });
  Sound.register('w7Dark', K => { K.tone(90, 0, .32, { type: 'sine', v: .55, f2: 50 }); K.noise(0, .3, { type: 'lowpass', f: 500, f2: 80, v: .4, a: .05 }); }, { cls: 'fb' });
  /* Aha beim Auflösen im Comic */
  Sound.register('w7Aha', K => { K.tone(K.note(84), 0, .14, { type: 'sine', v: .35 }); K.tone(K.note(91), .08, .3, { type: 'sine', v: .4 }); }, { cls: 'fb', tonal: true });
}

/* Fehlerheft: Textkorrekturen von Release 2.0 (Aufgabentexte, die schon gespeichert sein können) */
if (typeof Fehlerheft !== 'undefined' && Fehlerheft.correct) {
  Fehlerheft.correct('w7', [
    ['Bei höherer Temperatur kommen alle sichtbaren Farben kräftig an ⇒ die Mischung wirkt weiß.', 'Bei höherer Temperatur kommen auch Gelb, Grün und ein wenig Blau dazu, und das Glühen wird sehr hell ⇒ es wirkt fast weiß.'],
    ['Einen Äther gibt es nicht – das zeigt der Michelson-Morley-Versuch.', 'Einen Ätherwind gibt es nicht – das zeigt der Michelson-Morley-Versuch.'],
    ['strahlt aber tausendmal so hell', 'strahlt aber einige tausend Mal so hell'],
    ['aber tausendfache Leuchtkraft.', 'aber er strahlt einige tausend Mal so hell.']
  ]);
}
