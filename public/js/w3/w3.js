'use strict';
/* =====================================================================
   Welt 3: Relativität der Gleichzeitigkeit
   Diese Datei meldet die Welt an (Modi + Formeln). Jeder Modus hängt
   sich in seiner eigenen Datei per registerMode('w3', id, render) ein.
   Figuren: Einstein am Bahnsteig, Zweistein im Zug.
   ===================================================================== */
registerWorld({
  id: 'w3',
  intro: 'In Welt 2 blieb ein Rätsel offen: Der Zug hält die Farbmarkierungen des Bahnhofs nicht für gleichzeitig. Jetzt klären wir, was **gleichzeitig** überhaupt heißt. Zwei Ereignisse an verschiedenen Orten sind in einem **Inertialsystem (IS)** gleichzeitig, wenn **synchronisierte Uhren dieses IS** dort dieselbe Zeit zeigen. Jedes IS synchronisiert mit seinem eigenen Licht korrekt – und trotzdem sind sich Bahnsteig und Zug nicht einig. **Keiner hat falsch synchronisiert.**',
  modes: [
    { id: 'comic', title: 'Comic: Zwei Blitze, ein Zug', icon: 'iComic', stars: true,
      desc: 'Vom Synchronisieren über die Lampe in der Zugmitte bis zu Einsteins Blitzen – mit Fragen zum Mitdenken.' },
    { id: 'lamp', title: 'Lampen-Labor', icon: 'lamp', stars: true, music: 'lively',
      desc: 'Lampe in der Zugmitte, Regler $v$, Umschalter Zug/Bahnsteig, Zeitstempel und Zuguhren an beiden Enden.' },
    { id: 'signal', title: 'Sehen oder Passieren?', icon: 'eye', stars: true,
      desc: 'Signale empfangen, Laufzeit herausrechnen, dann urteilen. Der Unterschied zwischen den Systemen bleibt.' },
    { id: 'clocks', title: 'Uhrenkette', icon: 'clockchain', stars: true, music: 'lively',
      desc: 'Zuguhren per Lichtblitz synchronisieren und im Bahnsteigsystem ablesen: Welche Uhr geht vor? Mit Profi-Check.' },
    { id: 'order', title: 'Reihenfolge-Richter', icon: 'gavel', stars: true,
      desc: 'Ereignis-Paare mit $Δx$ und $Δt$: Ist die Reihenfolge fix oder hängt sie vom IS ab? Inklusive Grenzfall Licht.' },
    { id: 'length', title: 'Zuglänge: Die Auflösung', icon: 'train', stars: true, music: 'lively',
      desc: 'Das Rätsel aus Welt 2: beide Markier-Versionen aus beiden Systemen, mit 80/64 m und 100/125 m.' },
    { id: 'errors', title: 'Fehlerjagd', icon: 'error', stars: true,
      desc: 'Falsche Aussagen finden und begründen – auch Sätze aus der Mitschrift kommen vor.' },
    { id: 'boss', title: 'Boss: Schularbeit', icon: 'iBoss', stars: true,
      desc: 'Multiple Choice, Rechnungen, Profi-Check ordnen, Erklär-Fragen – und ca. 20 % Wiederholung aus Welt 1 und 2.' },
    { id: 'spick', title: 'Spickzettel', icon: 'iSpick', stars: false, requires: 'boss',
      lockedText: 'Wird freigeschaltet, sobald du den Boss (Schularbeit) abgegeben hast.',
      desc: 'Die ganze Welt auf einem Zettel: Definition, Lampe, Blitze, Uhren, Kausalität, korrigierte Merksätze.' }
  ],
  /* Formel-Memory (Welt 10): memo = Bedeutung, wo der Titel allein nicht trägt. w3-sim ist Text ohne Formel (kein Paar).
     w3-vsim (Release 2.1) stand schon in der Notiz zu w3-order, im Reihenfolge-Richter und im Spickzettel (Kausalität). */
  formulas: [
    { id: 'w3-sim', unlock: 'lamp', title: 'Gleichzeitigkeit', memo: false,
      text: 'Licht aus der Mitte kommt **gleichzeitig** an $\\;⇔\\;$ Ereignisse **gleichzeitig** (in diesem IS)',
      note: 'Gilt in **jedem** IS mit dessen eigenem Licht und dessen eigenen Uhren. Verschiedene IS kommen zu verschiedenen Ergebnissen – keines hat falsch synchronisiert.' },
    { id: 'w3-lead', unlock: 'clocks', title: 'Hintere Uhr geht vor um (Bonus)', memo: 'Vorsprung der hinteren Zuguhr (Bonus)',
      tex: 'Δt = \\frac{v·L_0}{c^2}',
      note: 'Zuguhren, im Zugsystem synchronisiert, im Bahnsteigsystem gleichzeitig abgelesen. $L_0$ = Abstand der Uhren im Zugsystem. Beispiel: $100\\,\\text{m}$ bei $0{,}6\\,c$ ⇒ $200\\,\\text{ns}$.' },
    { id: 'w3-order', unlock: 'order', title: 'Reihenfolge kann nur kippen, wenn', memo: 'Reihenfolge zweier Ereignisse kann kippen',
      tex: 'Δx > c·Δt',
      note: '$Δx$: Abstand, $Δt$: Zeitabstand der beiden Ereignisse, beide im selben IS gemessen (Beträge). Ist $Δx > c·Δt$, gibt es ein IS mit $v = \\frac{c^2·Δt}{Δx}$ (entlang der Verbindungslinie), in dem beide gleichzeitig sind. Bei $Δx ≤ c·Δt$ ist die Reihenfolge in allen IS gleich: Ursache vor Wirkung.' },
    { id: 'w3-vsim', unlock: 'order', title: 'Beide gleichzeitig im IS mit', memo: 'IS, in dem zwei Ereignisse gleichzeitig sind',
      tex: 'v = \\frac{c^2·Δt}{Δx}',
      note: 'Nur bei $Δx > c·Δt$: In einem IS, das sich mit diesem $v$ entlang der Verbindungslinie bewegt, sind beide Ereignisse gleichzeitig. Bei $Δx ≤ c·Δt$ käme $v ≥ c$ heraus – so ein IS gibt es nicht. Beispiel: $300\\,\\text{m}$, $0{,}5\\,\\text{µs}$ ⇒ $v = 0{,}5\\,c$.' }
  ]
});

/* Klänge: Blitz und Ping, wenn Licht ein Zugende erreicht (Gleichzeitigkeit wird hörbar) */
if (typeof Sound !== 'undefined') {
/* Stellen einer Zuguhr (Uhrenkette) und Farbspritzer (Zuglänge): kurze Klicks im Moment des Ereignisses, phys = keine Drossel-Variation */
Sound.register('w3Set', K => { K.tone(1568, 0, .05, { type: 'square', v: .3 }); K.noise(0, .03, { type: 'highpass', f: 4000, v: .25 }); }, { cls: 'phys' });
Sound.register('w3Splat', K => { K.noise(0, .09, { type: 'lowpass', f: 1800, f2: 400, v: .6, a: .002 }); K.tone(140, 0, .07, { type: 'sine', v: .3, f2: 70 }); }, { cls: 'phys' });
/* Themen-Feier „Blitze“: Knistern und ein kurzes Motiv in der Tonart der Musik (tonal), drei Varianten */
Sound.register('w3Zap', (K, o) => {
  K.noise(0, .12, { type: 'highpass', f: 3500, f2: 1200, v: .35, a: .002 });
  [0, 4, 7].forEach((n, i) => K.tone(K.note(76 + n + 5 * ((o.variant || 0) % 3 === 1 ? 1 : 0)), .04 + i * .08, .15, { type: 'triangle', v: .22 }));
}, { cls: 'fb', tonal: true, variants: 3 });
Sound.register('w3Ping', K => { K.tone(1318.5, 0, .35, { type: 'sine', v: .55 }); K.tone(2637, 0, .08, { type: 'triangle', v: .1 }); }, { cls: 'phys', vary: false });
Sound.register('w3Flash', K => { K.noise(0, .12, { type: 'highpass', f: 3000, f2: 900, v: .7, a: .002 }); K.tone(220, 0, .1, { type: 'sawtooth', v: .12, f2: 90 }); }, { cls: 'phys' });
}

/* ---------------- Ambient „ferne Blitze und Regen“ und Themen-Feier „Blitze“ (Release 2.0) ----------------
   Alles ganzzahlig auf der Partikelebene, Weltfarben (--water, --beam), nichts davon liest oder verändert Simulationswerte. */
if (typeof Particles !== 'undefined') {
  let colT = -1e9, col = { rain: '#5b7be0', bolt: '#ffc35c' };
  const cols = () => {
    const n = performance.now();
    if (n - colT > 500 && typeof W3Draw !== 'undefined') { colT = n; try { const k = W3Draw.palette(); col = { rain: k.water || col.rain, bolt: k.beam || col.bolt }; } catch (e) { /* Standardfarben */ } }
    return col;
  };
  const rnd = (a, b) => a + Math.random() * (b - a);
  /** Zickzack von (x0, y0) nach (x1, y1) in n Stücken */
  function zigzag(x0, y0, x1, y1, n, jit) {
    const pts = [[x0, y0]];
    for (let i = 1; i < n; i++) pts.push([x0 + (x1 - x0) * i / n + rnd(-jit, jit), y0 + (y1 - y0) * i / n]);
    pts.push([x1, y1]);
    return pts;
  }
  /** Linienzug als ganzzahlige Quadrate (w Pixel breit): Pixel-Look statt glatter Linie */
  function pixPath(ctx, pts, w) {
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay)) / 2));
      for (let s = 0; s <= n; s++) ctx.fillRect(Math.round(ax + (bx - ax) * s / n - w / 2), Math.round(ay + (by - ay) * s / n - w / 2), w, w);
    }
  }
  Particles.define('w3rain', {
    spawn(p) {
      if (Math.random() < .05) {            // ferner Blitz: schwach, oben, kurz flackernd
        p.kind = 'bolt'; p.life = rnd(.28, .4); p.vx = p.vy = 0;
        p.y = rnd(0, innerHeight * .3);
        p.pts = zigzag(p.x, p.y, p.x + rnd(-14, 14), p.y + rnd(40, 90), 5, 9);
      } else { p.kind = 'drop'; p.life = rnd(.35, .6); p.vx = -35; p.vy = rnd(230, 300); }
    },
    step(p, dt) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.pts) for (const q of p.pts) { q[0] += p.vx * dt; q[1] += p.vy * dt; } return p.t < p.life; },
    draw(ctx, p, k) {
      const c = cols();
      ctx.save();
      if (p.kind === 'bolt') {
        const on = k < .25 || (k > .45 && k < .65);        // flackert zweimal
        if (on) { ctx.globalAlpha = .22; ctx.fillStyle = c.bolt; pixPath(ctx, p.pts, 6); ctx.globalAlpha = .5; pixPath(ctx, p.pts, 2); }
      } else {
        ctx.globalAlpha = .5 * (1 - k * .6); ctx.fillStyle = c.rain;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 6);
      }
      ctx.restore();
    }
  });
  Particles.worlds.w3 = { type: 'w3rain', rate: 7 };

  /* Themen-Feier: drei Blitze schlagen nacheinander ein (≈ 1 s), Funken am Einschlag, zum Schluss Sterne */
  Particles.define('w3strike', {
    spawn(p, o) { p.life = .34; p.vx = p.vy = 0; p.pts = zigzag(o.sx, -10, p.x, p.y, 7, 16); },
    step(p, dt) { return p.t < p.life; },
    draw(ctx, p, k) {
      const c = cols(), on = k < .3 || (k > .42 && k < .72);
      if (!on) return;
      ctx.save();
      ctx.globalAlpha = .3; ctx.fillStyle = c.bolt; pixPath(ctx, p.pts, 8);
      ctx.globalAlpha = 1; ctx.fillStyle = c.bolt; pixPath(ctx, p.pts, 4);
      ctx.fillStyle = '#fff'; pixPath(ctx, p.pts, 2);
      ctx.restore();
    }
  });
  if (typeof Fx !== 'undefined') Fx.celebrations.w3 = (x, y) => {
    Sound.play('w3Zap');
    const hits = [[x, y, 0], [x - 70, y + 24, 200], [x + 70, y + 24, 400]];
    hits.forEach(([hx, hy, at]) => setTimeout(() => {
      if (!Fx.on()) return;
      Particles.burst(hx, hy, 'w3strike', 1, { sx: hx + rnd(-30, 30) });
      setTimeout(() => { if (Fx.on()) Particles.burst(hx, hy, 'spark', 8); }, 120);
    }, at));
    setTimeout(() => { if (Fx.on()) Particles.burst(x, y, 'stars', 10); }, 700);
  };
}

/* Textkorrekturen (Release 2.0, Inhaltsfreigabe w3-01 bis w3-04): erreichen auch Einträge, die das Fehlerheft schon gespeichert hat */
if (typeof Fehlerheft !== 'undefined' && Fehlerheft.correct) {
  Fehlerheft.correct('w3', [
    ['Welche Aussage sorgt dafür, dass der Lichtblitz aus der Mitte in **jedem** IS beide Uhren gleichzeitig erreicht?',
      'Welche Aussage sorgt dafür, dass in **jedem** IS ein Lichtblitz aus der Mitte zwei Uhren, die in diesem IS ruhen, gleichzeitig erreicht?'],
    [String.raw`Die vordere Uhr startete im Bahnsteigsystem $200\,\text{ns}$ im Rückstand und läuft bis zum Eintreffen genau $200\,\text{ns}$ weiter.`,
      String.raw`Die vordere Uhr liegt im Bahnsteigsystem $200\,\text{ns}$ hinter der hinteren und läuft in den $250\,\text{ns}$ zwischen den beiden Treffern genau $250/1{,}25 = 200\,\text{ns}$ weiter.`],
    [String.raw`Die vordere Uhr muss noch $200\,\text{ns}$ (Zugzeit) laufen. Im Bahnhofssystem dauert das $γ·200\,\text{ns} = 1{,}25·200\,\text{ns} = 250\,\text{ns}$.`,
      String.raw`$Δt = γ·200\,\text{ns} = 1{,}25·200\,\text{ns} = 250\,\text{ns}$. Die vordere Uhr muss noch $200\,\text{ns}$ (Zugzeit) laufen, im Bahnhofssystem dauert das um den Faktor $γ$ länger.`],
    [String.raw`Laufzeit: $\frac{240\,\text{m}}{0{,}3\,\text{m/ns}} = 800\,\text{ns}$. Einschlag: $1000\,\text{ns} − 800\,\text{ns} = 200\,\text{ns}$.`,
      String.raw`$t_L = \frac{240\,\text{m}}{0{,}3\,\text{m/ns}} = 800\,\text{ns}$ (Laufzeit). Einschlag: $t_E = 1000\,\text{ns} − 800\,\text{ns} = 200\,\text{ns}$.`],
    [String.raw`Bahnhof: $200/1{,}25 = 160\,\text{m}$. Zug: $160/1{,}25 = 128\,\text{m}$`,
      String.raw`$L = 200/1{,}25 = 160\,\text{m}$ (Bahnhof). Zug: $d = 160/1{,}25 = 128\,\text{m}$`]
  ]);
}
