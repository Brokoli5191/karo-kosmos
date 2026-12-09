'use strict';
/* =====================================================================
   Welt 6: Optische Verzerrung bei hohen Geschwindigkeiten
   Diese Datei meldet die Welt an (Modi + Formeln). Jeder Modus hängt
   sich in seiner eigenen Datei per registerMode('w6', id, render) ein.
   Roter Faden: Sehen ≠ Messen. Einstein fotografiert, Zweistein fliegt.
   ===================================================================== */
registerWorld({
  id: 'w6',
  intro: 'Bis jetzt haben wir **gemessen**: bewegte Uhren gehen langsamer, bewegte Längen sind kürzer. Jetzt geht es ums **Sehen**. Was du siehst, ist Licht, das **gleichzeitig** bei deinem Auge **ankommt** – losgeschickt wurde es aber zu **verschiedenen Zeiten**. Darum sieht ein schnelles Objekt anders aus, als es gemessen ist: Ein gerader Stab erscheint gebogen, ein Raumschiff scheint schneller als Licht. Der rote Faden dieser Welt: **Sehen ≠ Messen.**',
  warn: { title: 'Achtung: „beobachten“ heißt hier „messen“', text: 'In der Mitschrift (IMG_45843) steht „hyperbolischer Stab: **sehen**“ gegenüber „Stab: **beobachten**“. Beobachten meint dort das **Messen** im eigenen Inertialsystem (alle Orte zur selben Zeit markieren), nicht das Anschauen. Gesehen ist der Stab gebogen, gemessen ist er gerade.' },
  modes: [
    { id: 'comic', title: 'Comic: Ein Foto aus der Vergangenheit', icon: 'iComic', stars: true,
      desc: 'Einstein fotografiert Zweisteins Lampenstab im Anflug. Warum sieht das Foto anders aus als der gemessene Stab – und warum scheint Zweistein schneller als Licht?' },
    { id: 'kamera', title: 'Laufzeit-Kamera', icon: 'w6cam', stars: true,
      desc: 'Setz ein Foto aus Lichtpunkten zusammen, die **gleichzeitig** ankommen: Wann hat jede Lampe ihr Licht losgeschickt, und wo war sie da?' },
    { id: 'stab', title: 'Stab-Labor', icon: 'w6rod', stars: true,
      desc: 'Regler für $v$ und Entfernung, Umschalter **sehen / messen**: Die Hyperbel entsteht live, exakt aus der Lichtlaufzeit. Dazu die vier Stufen beim Anflug.' },
    { id: 'ueberlicht', title: 'Überlicht-Rätsel', icon: 'w6race', stars: true,
      desc: 'Zeitstrahl: Wann passiert etwas, wann kommt das Licht an? Mit $0{,}8\\,c$ scheinbar $4\\,c$ schnell. Rechnen mit Zufallszahlen.' },
    { id: 'herleitung', title: 'Herleitungs-Puzzle', icon: 'iPuzzle', stars: true,
      desc: 'Die Herleitung von $v_{schein} = \\frac{v}{1 − v/c}$ und die Erklärung des gebogenen Stabs Schritt für Schritt ordnen, dazu ein Lückentext.' },
    { id: 'detektiv', title: 'Sehen-oder-Messen-Detektiv', icon: 'w6eye', stars: true,
      desc: 'Fotos, Teleskope, Marken und Uhren: Ist das gesehen oder gemessen? Erst zuordnen, dann rechnen, mit Zufallszahlen.' },
    { id: 'bullauge', title: 'Bonus: Blick durchs Bullauge', icon: 'w6port', stars: false,
      desc: '**Bonus**, für nichts Pflicht und ohne Sterne: Sternenhimmel bei hoher Geschwindigkeit. Aberration, Doppler-Farben und die Terrell-Drehung.' },
    { id: 'errors', title: 'Fehlerjagd', icon: 'error', stars: true,
      desc: '„Wir sehen die Längenkontraktion“, „Überlicht widerlegt die Relativitätstheorie“, „Was ich sehe, passiert jetzt“: Fehler finden und begründen.' },
    { id: 'boss', title: 'Boss: Schularbeit', icon: 'iBoss', stars: true,
      desc: 'Multiple Choice, Rechnen mit Einheiten, die Herleitung von $v_{schein}$ und Erklärungen, dazu ca. 20 % Wiederholung aus Welt 2 bis 4.' },
    { id: 'spick', title: 'Spickzettel', icon: 'iSpick', stars: false, requires: 'boss',
      lockedText: 'Wird freigeschaltet, sobald du den Boss (Schularbeit) abgegeben hast.',
      desc: 'Die ganze Welt auf einem Zettel: Sehen ≠ Messen, Hyperbel-Stab, scheinbare Überlichtgeschwindigkeit, typische Fallen.' }
  ],
  formulas: [
    { id: 'w6-laufzeit', unlock: 'kamera', title: 'Lichtlaufzeit',
      tex: 't = \\frac{s}{c}',
      note: 'Was du siehst, wurde vor $t = s/c$ ausgesandt: Mond ≈ 1,3 s, Sonne ≈ 8 min 19 s. Ein Foto sammelt Licht, das **gleichzeitig ankommt**, ausgesandt zu **verschiedenen** Zeiten.' },
    { id: 'w6-sehen', unlock: 'stab', title: 'Sehen ≠ Messen', memo: false,
      text: '**Gesehen:** Licht, das gleichzeitig beim Auge ankommt. **Gemessen:** Orte gleichzeitig im eigenen Inertialsystem markiert.',
      note: 'Quer anfliegender Stab: gemessen gerade und volle Länge (quer zur Bewegung keine Kontraktion), gesehen nach hinten gebogen (Hyperbel). Die Längenkontraktion ist eine Messung, keine Täuschung – das Aussehen ist ein zusätzlicher Effekt.' },
    /* 2.1: die dritte Formel des Spickzettels (Stabmitte gesehen), damit auch fürs Formel-Memory der Welt 10 */
    { id: 'w6-mitte', unlock: 'stab', title: 'Gesehene Lage der Stabmitte',
      tex: 'X = \\frac{x}{1 − v/c}',
      note: 'Gerader Stab, **quer** zu seiner Flugrichtung, fliegt mit $v$ direkt auf die Kamera zu. Beim Foto ist er gemessen $x$ entfernt. Das Licht der Mitte war $τ = \\frac{x}{c − v}$ unterwegs, gesehen wird sie bei $x + v·τ$. Die Enden erscheinen **nach hinten gebogen**, exakt auf einer Hyperbel.' },
    { id: 'w6-schein', unlock: 'ueberlicht', title: 'Scheinbare Geschwindigkeit bei Annäherung',
      tex: 'v_{schein} = \\frac{v}{1 − v/c}',
      note: 'Für ein Objekt, das direkt auf dich zufliegt. Beispiel: $v = 0{,}8\\,c$ ⇒ $v_{schein} = 4\\,c$. Reiner Laufzeiteffekt: Die Ankunftszeiten sind um den Faktor $(1 − v/c)$ gestaucht. Nichts ist schneller als Licht.' }
  ]
});

/* Klang: Kamera-Auslöser (Atmosphäre), wenn ein Bildpunkt aus ankommendem Licht entsteht */
if (typeof Sound !== 'undefined') {
Sound.register('w6Shutter', K => { K.noise(0, .02, { type: 'highpass', f: 2500, v: 1, a: .001 }); K.noise(.05, .03, { f: 1800, q: 2, v: .8, a: .001 }); K.tone(120, .05, .03, { type: 'square', v: .15 }); }, { cls: 'phys' });
}

/* Textkorrekturen 2.0 (API §12): erreichen auch Fehlerheft-Einträge, die vor der Korrektur gespeichert wurden */
if (typeof Fehlerheft !== 'undefined' && Fehlerheft.correct) {
  Fehlerheft.correct('w6', [
    ['Ein Teleskop beobachtet ein Raumschiff', 'Ein Teleskop fotografiert ein Raumschiff'],
    ['ist genau der Dopplerfaktor (Welt 5), wie bei den 3 Geburtstagsgrüßen pro Jahr im Anflug bei $0{,}8\\,c$ (Welt 4).',
     'ist genau der Kehrwert $\\frac{1}{k}$ des Dopplerfaktors $k$ (Welt 5). Bei $0{,}8\\,c$ ist $k = 3$, wie bei den 3 Geburtstagsgrüßen pro Jahr im Anflug (Welt 4).']
  ]);
}

/* ---------------- Atmosphäre: Linsenreflexe (Ambient) und Kamerablitz (Themen-Feier) ----------------
   Reine Deko auf der Partikel-Ebene, ganzzahlig gezeichnet, Farben der Welt (Violett = gesehen, Blau = gemessen). */
if (typeof Particles !== 'undefined' && Particles.define) {
  const rnd = (a, b) => a + Math.random() * (b - a);
  const LENS = ['#c3a8ff', '#7d9bf2', '#ffffff'];
  /** Ring aus 2×2-Pixeln (ganzzahlig) um (cx, cy) mit Radius R in CSS-Pixeln */
  const ring = (ctx, cx, cy, R, step = 2) => {
    const n = Math.max(8, Math.round(R * 1.1));
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      ctx.fillRect(Math.round((cx + Math.cos(a) * R) / step) * step, Math.round((cy + Math.sin(a) * R) / step) * step, step, step);
    }
  };
  Particles.define('w6lens', {
    spawn(p) {
      p.vx = rnd(6, 16); p.vy = rnd(-5, 5); p.life = rnd(5, 8);
      p.R = 3 * Math.floor(rnd(2, 6)); p.col = LENS[Math.floor(Math.random() * LENS.length)]; p.twin = Math.random() < .4;
    },
    step(p, dt) { p.x += p.vx * dt; p.y += p.vy * dt; return true; },
    draw(ctx, p, k) {
      ctx.save();
      ctx.globalAlpha = Math.sin(Math.PI * k) * .3;
      ctx.fillStyle = p.col;
      ring(ctx, p.x, p.y, p.R);
      if (p.twin) ring(ctx, p.x - p.vx * 1.4, p.y - p.vy * 1.4, Math.max(4, p.R * .5));   // kleiner Zwilling wie ein Linsenreflex
      ctx.restore();
    }
  });
  /* Feier: weißer Blitz (kurz, halbtransparent), Polaroid mit fünf Lichtpunkten. Die Punkte erscheinen nacheinander. */
  Particles.define('w6flash', {
    spawn(p) { p.life = .22; },
    step() { return true; },
    draw(ctx, p, k) {
      ctx.save(); ctx.globalAlpha = (1 - k) * (1 - k) * .5; ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, innerWidth, innerHeight); ctx.restore();
    }
  });
  Particles.define('w6photo', {
    spawn(p) { p.life = 1.15; p.y0 = p.y; },
    step(p, dt) { return true; },
    draw(ctx, p, k) {
      const x = Math.round(p.x / 2) * 2 - 30, y = Math.round((p.y0 - 8 * Math.min(1, k * 4) + (k > .8 ? (k - .8) * 60 : 0)) / 2) * 2 - 36;
      ctx.save();
      ctx.globalAlpha = k > .8 ? Math.max(0, 1 - (k - .8) * 5) : 1;
      ctx.fillStyle = '#1a1c33'; ctx.fillRect(x - 2, y - 2, 64, 76);            // Rand
      ctx.fillStyle = '#fffdf4'; ctx.fillRect(x, y, 60, 72);                      // Papier
      ctx.fillStyle = '#0b1024'; ctx.fillRect(x + 4, y + 4, 52, 48);              // Bildfläche
      const shown = Math.min(5, Math.floor(Math.max(0, k - .12) / .09));          // „entwickelt sich“
      for (let i = 0; i < shown; i++) { ctx.fillStyle = i % 2 ? '#7d9bf2' : '#c3a8ff'; ctx.fillRect(x + 10 + i * 10, y + 24 + Math.round(Math.pow(i - 2, 2) * 2) * 2 - 4, 6, 6); }
      ctx.restore();
    }
  });
  if (Particles.worlds) Particles.worlds.w6 = { type: 'w6lens', rate: 2 };
}
if (typeof Fx !== 'undefined' && Fx.celebrations) {
  Fx.celebrations.w6 = (x, y) => {
    Particles.burst(x, y, 'w6flash', 1);
    Particles.burst(x, y, 'w6photo', 1);
    Particles.burst(x, y, 'spark', 10, { speed: .8 });
  };
}

/* Klänge 2.0. Alles, was ein Ereignis der Simulation auslöst, ist phys (API §8): Zeitpunkt aus dem Zustand, keine Variation.
   w6Tick  = eine Lichtsekunde zurückgelegt (Takt = Abstand 1 Ls / v, Klang = Messung der Zeit)
   w6Arrive = Ankunft (Stab an der Kamera, Lichtblitz kommt an)
   w6Snap  = Lichtkreis geht durch die Kamera (Einrasten)
   w6Whoosh = Himmel wechselt (Bullauge), w6Soft = leises Umschalten: reine Bedienung, ui mit Varianten */
if (typeof Sound !== 'undefined') {
  const V = (o, list) => list[(o && o.variant) || 0] != null ? list[(o && o.variant) || 0] : list[0];
  Sound.register('w6Tick', K => { K.tone(1320, 0, .035, { type: 'square', v: .16 }); K.noise(0, .012, { type: 'highpass', f: 4000, v: .4 }); }, { cls: 'phys', vary: false });
  Sound.register('w6Arrive', K => { K.tone(660, 0, .45, { type: 'sine', v: .45 }); K.tone(990, 0, .3, { type: 'sine', v: .14 }); K.noise(0, .015, { type: 'highpass', f: 3000, v: .5 }); }, { cls: 'phys', vary: false });
  Sound.register('w6Snap', K => { K.tone(1760, 0, .04, { type: 'triangle', v: .3 }); }, { cls: 'phys', vary: false });
  Sound.register('w6Whoosh', (K, o) => { const [a, b] = V(o, [[900, 3200], [800, 2800], [1000, 3600]]); K.noise(0, .1, { f: a, f2: b, q: .8, v: .7, a: .02 }); }, { cls: 'ui', variants: 3 });
  Sound.register('w6Soft', (K, o) => { const [a, b] = V(o, [[2200, 3100], [2500, 3400], [2000, 2900]]); K.tone(a, 0, .03, { type: 'triangle', v: .22 }); K.tone(b, .035, .03, { type: 'triangle', v: .16 }); }, { cls: 'ui', variants: 3 });
}

/* Antippen: Einstein mit Kamera, zusätzliche Sprüche (API §3) */
if (typeof Figures !== 'undefined' && Figures.lines) {
  const l = Figures.lines.einstein || (Figures.lines.einstein = []);
  for (const t of ['Cheese! Das Licht ist gleich da.', 'Lächeln, bitte, ich blitze gleich.']) if (!l.includes(t)) l.push(t);
}
