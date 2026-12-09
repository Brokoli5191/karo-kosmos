'use strict';
/* =====================================================================
   Welt 5: Dopplereffekt klassisch und relativistisch, Rot- und
   Blauverschiebung. Diese Datei meldet die Welt an (Modi + Formeln).
   Jeder Modus hängt sich in seiner eigenen Datei per registerMode ein.
   Die Mitschrift enthält zu Doppler fast nichts: Inhalte aus der
   Standardphysik, Formeln wie im Formelheft.
   ===================================================================== */
registerWorld({
  id: 'w5',
  intro: 'Tatütata! Fährt die Rettung an dir vorbei, kippt der Ton nach unten – obwohl der Sanitäter nichts verstellt. Das ist der **Dopplereffekt**, benannt nach dem Salzburger Christian Doppler (1842). Beim **Schall** gibt es ein Medium, die Luft: Es kommt darauf an, **wer sich gegenüber der Luft bewegt**. Beim **Licht** gibt es kein Medium (Welt 1). Dort zählt nur die Relativgeschwindigkeit, und in der Formel steckt die Zeitdilatation (Welt 2). Daraus folgen Rot- und Blauverschiebung in der Astronomie – und die Auflösung der Geburtstagsgrüße aus Welt 4.',
  warn: { title: 'Achtung: Welches c?', text: 'In den Schallformeln ist $c$ die **Schallgeschwindigkeit** $≈ 343$ m/s (Luft, 20 °C), nicht die Lichtgeschwindigkeit. Nur beim Licht ist $c = 3·10^8$ m/s.' },
  modes: [
    { id: 'comic', title: 'Comic: Die Sirene', icon: 'iComic', stars: true,
      desc: 'Die Rettung fährt vorbei: Warum kippt der Ton? Mit Sanitäter Toni, Vorhersage-Fragen und einem ersten Blick auf Licht und Sterne.' },
    { id: 'labor', music: 'lively', title: 'Wellen­fronten-Labor', icon: 'w5waves', stars: true,
      desc: 'Wellenberge sehen und am Ohr zählen: Quelle oder Beobachter bewegt sich gegenüber der Luft? Dazu die Vorbeifahrt mit Tonhöhen-Schreiber.' },
    { id: 'herleitung', music: 'calm', title: 'Herleitungs-Puzzle', icon: 'iPuzzle', stars: true,
      desc: 'Die Schallformeln Schritt für Schritt aus Wellenlänge und Periode: für die bewegte Quelle und für den bewegten Beobachter. Dazu kurze Lückentexte.' },
    { id: 'licht', music: 'calm', title: 'Schall gegen Licht', icon: 'w5sl', stars: true,
      desc: 'Gleiche Situation, Medium an oder aus. Warum die Lichtformel symmetrisch ist und die Zeitdilatation enthält.' },
    { id: 'trainer', music: 'lively', title: 'Rechen-Trainer', icon: 'w5calc', stars: true,
      desc: 'Erst die richtige Formel wählen, dann rechnen: Rettung, Zug, Raumschiff, Stern, Radar – mit Zufallszahlen und Einheiten.' },
    { id: 'spektrum', music: 'calm', title: 'Spektral­linien-Detektiv', icon: 'w5spec', stars: true,
      desc: 'Verschobene Spektren lesen: Kommt der Stern näher oder entfernt er sich, und wie schnell? Galaxien, Doppelsterne, Andromeda.' },
    { id: 'gruss', music: 'lively', title: 'Gruß­karten-Zähler', icon: 'w5card', stars: true,
      desc: 'Die Geburtstagsgrüße der Zwillinge aus Welt 4: Wer bekommt wann wie viele? Jetzt mit dem Dopplerfaktor nachgezählt.' },
    { id: 'errors', title: 'Fehlerjagd', icon: 'error', stars: true,
      desc: 'Lichtgeschwindigkeit in der Schallformel, falsches Vorzeichen, „lauter ist höher“ – finde die Fehler und begründe.' },
    { id: 'boss', title: 'Boss: Schularbeit', icon: 'iBoss', stars: true,
      desc: 'Multiple Choice, Rechnen mit Einheiten, eine Herleitung und Erklärungen – mit ca. 20 % Wiederholung aus Welt 1 bis 4.' },
    { id: 'spick', title: 'Spickzettel', icon: 'iSpick', stars: false, requires: 'boss',
      lockedText: 'Wird freigeschaltet, sobald du die Schularbeit (Boss) abgegeben hast – egal mit welcher Note.',
      desc: 'Formeln, Fallen und Anwendungen auf einem Zettel.' }
  ],
  /* Formel-Memory (Welt 10): Bedeutung = Titel. memoGroup = gemeinsamer Name für dieselbe Physik, falls sie auch in einer
     anderen Welt als Formel steht; je Gruppe höchstens eine Formel pro Runde (also auch nur eine der vier Schallformeln). */
  formulas: [
    { id: 'w5-src-a', unlock: 'labor', memoGroup: 'doppler-klassisch', title: 'Schall: Quelle nähert sich',
      tex: 'f\' = f·\\frac{c}{c − v}',
      note: '$c$ = **Schallgeschwindigkeit** $≈ 343$ m/s (Luft, 20 °C), $v$ = Geschwindigkeit der Quelle gegenüber der Luft. Vor der Quelle sind die Wellenberge zusammengedrängt: $λ\' = \\frac{c − v}{f}$, der Ton ist höher.' },
    { id: 'w5-src-r', unlock: 'labor', memoGroup: 'doppler-klassisch', title: 'Schall: Quelle entfernt sich',
      tex: 'f\' = f·\\frac{c}{c + v}',
      note: '$c$ = **Schallgeschwindigkeit** $≈ 343$ m/s (Luft, 20 °C). Hinter der Quelle sind die Wellenberge auseinandergezogen: $λ\' = \\frac{c + v}{f}$, der Ton ist tiefer.' },
    { id: 'w5-obs-a', unlock: 'labor', memoGroup: 'doppler-klassisch', title: 'Schall: Beobachter nähert sich',
      tex: 'f\' = f·\\frac{c + v}{c}',
      note: '$c$ = **Schallgeschwindigkeit** $≈ 343$ m/s (Luft, 20 °C). Die Quelle ruht in der Luft, $λ = \\frac{c}{f}$ bleibt gleich. Der Beobachter fährt den Wellenbergen mit $v$ entgegen: Sie kommen relativ zu ihm mit $c + v$ an.' },
    { id: 'w5-obs-r', unlock: 'labor', memoGroup: 'doppler-klassisch', title: 'Schall: Beobachter entfernt sich',
      tex: 'f\' = f·\\frac{c − v}{c}',
      note: '$c$ = **Schallgeschwindigkeit** $≈ 343$ m/s (Luft, 20 °C). Bei gleichem $v$ ist das Ergebnis ein anderes als bei der Quelle: Beim Schall zählt, wer sich gegenüber der Luft bewegt.' },
    { id: 'w5-light-r', unlock: 'licht', memoGroup: 'doppler-rel', title: 'Licht: Quelle entfernt sich',
      tex: 'λ\' = λ·\\sqrt{\\frac{1 + v/c}{1 − v/c}}',
      note: '$c = 3·10^8$ m/s. Kein Medium: Nur die Relativgeschwindigkeit $v$ zählt, die Formel enthält die Zeitdilatation. **Rotverschiebung**. Als Frequenz: $f\' = f·\\sqrt{\\frac{1 − v/c}{1 + v/c}}$. Beispiel: $v = 0{,}28\\,c$ ⇒ $λ\' = \\frac{4}{3}·λ$.' },
    { id: 'w5-light-a', unlock: 'licht', memoGroup: 'doppler-rel', title: 'Licht: Quelle nähert sich',
      tex: 'λ\' = λ·\\sqrt{\\frac{1 − v/c}{1 + v/c}}',
      note: '**Blauverschiebung**. Als Frequenz: $f\' = f·\\sqrt{\\frac{1 + v/c}{1 − v/c}}$. Ob sich Quelle oder Beobachter bewegt, ist beim Licht egal. Beispiel: $v = 0{,}28\\,c$ ⇒ $λ\' = \\frac{3}{4}·λ$.' },
    { id: 'w5-z', unlock: 'spektrum', memoGroup: 'rotverschiebung', title: 'Rotverschiebung',
      tex: 'z = \\frac{Δλ}{λ} ≈ \\frac{v}{c}',
      note: '$Δλ = λ\' − λ$, $λ$ = Wellenlänge im Labor. $z > 0$: Rotverschiebung (entfernt sich), $z < 0$: Blauverschiebung (nähert sich). $z ≈ v/c$ gilt nur für $v ≪ c$. Exakt: $1 + z = \\sqrt{\\frac{1 + v/c}{1 − v/c}}$, bei $v = 0{,}28\\,c$ ist $z = \\frac{1}{3} ≈ 0{,}33$ statt $0{,}28$.' }
  ]
});

/* ---------- Atmosphäre 2.0: Schallringe (Ambient) und Schallwellenringe (Themen-Feier) ----------
   Reine Deko auf der Partikelebene: ganzzahlige Pixelpunkte in Weltfarben, keine Verbindung zu einer Simulation. */
(function () {
  if (typeof Particles === 'undefined' || !Particles.define) return;
  const U = Particles.U || 2;
  const dark = () => { try { const d = document.documentElement.dataset.theme; return d ? d === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches; } catch (e) { return false; } };
  const ACC = () => (dark() ? '#c4a2ff' : '#7b3fc4');
  /** Ring aus Pixelpunkten: Abstand ≈ 3 Sprite-Pixel, ganzzahlige Positionen */
  function ring(ctx, x, y, r, col, a) {
    if (r < 3 || a <= 0) return;
    const n = Math.max(8, Math.round(r * 2 * Math.PI / (U * 3)));
    ctx.globalAlpha = a; ctx.fillStyle = col;
    for (let i = 0; i < n; i++) { const t = i / n * 2 * Math.PI; ctx.fillRect(Math.round(x + Math.cos(t) * r), Math.round(y + Math.sin(t) * r), U, U); }
    ctx.globalAlpha = 1;
  }
  /* Ambient: ein langsamer, sehr heller Ring, der sich weitet und verblasst */
  Particles.define('w5ring', {
    spawn(p) { p.life = 3.6 + Math.random() * 1.2; p.r0 = 6 + Math.random() * 8; p.r1 = 46 + Math.random() * 34; p.x = Math.round(p.x); p.y = Math.round(p.y); },
    step(p) { return p.t < p.life; },
    draw(ctx, p, k) { ring(ctx, p.x, p.y, Math.round(p.r0 + (p.r1 - p.r0) * (1 - (1 - k) * (1 - k))), ACC(), .26 * (1 - k)); }
  });
  Particles.worlds.w5 = { type: 'w5ring', rate: 1.1 };
  /* Themen-Feier: vier Wellenringe nacheinander (Rot → Violett → Blau → Gold, Dopplerfarben), zusammen ≤ 1,2 s */
  const COLS = ['#d8343a', '#7b3fc4', '#2a46c9', '#ffd43b'];
  Particles.define('w5wave', {
    spawn(p, o) { p.dly = o.dly || 0; p.dur = .8; p.life = p.dly + p.dur; p.col = o.col || '#7b3fc4'; p.rmax = o.rmax || 120; p.x = Math.round(p.x); p.y = Math.round(p.y); },
    step(p) { return p.t < p.life; },
    draw(ctx, p) {
      const k = (p.t - p.dly) / p.dur;
      if (k < 0) return;
      const e = 1 - (1 - k) * (1 - k);
      ring(ctx, p.x, p.y, Math.round(8 + (p.rmax - 8) * e), p.col, .95 * (1 - k * k));
    }
  });
  if (typeof Fx !== 'undefined' && Fx.celebrations) {
    Fx.celebrations.w5 = (x, y) => {
      COLS.forEach((col, i) => Particles.burst(x, y, 'w5wave', 1, { dly: i * .1, col, rmax: 70 + i * 28 }));
      Particles.burst(x, y, 'spark', 8, { colors: COLS });
    };
  }
})();

/* Textkorrekturen 2.0 (API §12): erreichen auch Aufgaben, die schon im Fehlerheft liegen. */
if (typeof Fehlerheft !== 'undefined' && Fehlerheft.correct) {
  Fehlerheft.correct('w5', [
    ['auch aus ihrer Sicht.', 'auch in diesem System.'],
    ['nur mit einigen m/s hin und her', 'nur mit einigen bis einigen zehn m/s hin und her'],
    ['Der Stern wackelt mit einigen m/s,', 'Der Stern wackelt mit einigen bis einigen zehn m/s,']
  ]);
}

/* Klang: Sirene der Vorbeifahrt. Dauerklang mit exakter Frequenz f' (keine Zufallsvariation) und eigener Lautstärke. */
if (typeof Sound !== 'undefined') {
Sound.register('w5Siren', (K, o) => {
  const c = K.c, osc = c.createOscillator(), g = c.createGain();
  osc.type = 'triangle'; osc.frequency.value = o.f || 440; g.gain.value = 0;
  osc.connect(g).connect(K.out); osc.start();
  return {
    set(p, now) {
      if (p.f) osc.frequency.setTargetAtTime(p.f, now, .01);
      g.gain.setTargetAtTime(.55 * clamp(p.a == null ? 1 : p.a, 0, 1), now, .03);
    },
    stop() { try { osc.stop(); } catch (e) { /* schon aus */ } }
  };
}, { cls: 'phys', vary: false, hold: true });
}

/* Klänge 2.0 (Physik zum Hören, API §8):
   Alles, was ein Ereignis einer Simulation auslöst, ist `phys` (exakte Zeit, keine Variation, keine Tonart-Quantisierung):
   w5Tick = Wellenberg erreicht ein Ohr (Klang = Messung: Takt = Ankunftsrate, Zeitlupe 1 : 100),
   w5Letter = Brief startet/kommt an, w5Turn = Umkehr des Zwillings.
   Bedienklänge (Greifen, Loslassen, Verschieben) sind `ui` mit 3 Varianten. */
if (typeof Sound !== 'undefined') {
  Sound.register('w5Tick', (K, o) => { K.tone(o.ear === 'B' ? 1250 : 1900, 0, .02, { type: 'square', v: .3, exact: true }); K.noise(0, .01, { type: 'highpass', f: 4200, v: .25 }); }, { cls: 'phys', vary: false });
  Sound.register('w5Letter', (K, o) => { K.tone(o.arrive ? 1320 : 880, 0, .06, { type: 'triangle', v: .35, exact: true }); K.noise(0, .02, { f: 3000, q: 3, v: .15 }); }, { cls: 'phys', vary: false });
  Sound.register('w5Turn', K => { K.tone(520, 0, .09, { type: 'triangle', v: .4, exact: true }); K.tone(780, .09, .12, { type: 'triangle', v: .4, exact: true }); }, { cls: 'phys', vary: false });
  const V = (o, l) => l[(o && o.variant) || 0];
  Sound.register('w5Grab', (K, o) => { const f = V(o, [330, 370, 300]); K.tone(f, 0, .07, { type: 'triangle', v: .45, f2: f * 1.5, glide: .05 }); }, { cls: 'ui', variants: 3 });
  Sound.register('w5Drop', (K, o) => { const f = V(o, [440, 400, 490]); K.tone(f, 0, .09, { type: 'triangle', v: .4, f2: f * .6, glide: .07 }); K.noise(0, .02, { type: 'lowpass', f: 700, v: .4 }); }, { cls: 'ui', variants: 3 });
  Sound.register('w5Shift', (K, o) => { const f = V(o, [520, 560, 480]); K.tone(f, 0, .1, { type: 'sine', v: .35 }); K.tone(f * 1.5, .01, .08, { type: 'triangle', v: .12 }); }, { cls: 'ui', variants: 3 });
}

/* Sprüche beim Antippen der Welt-5-Figuren (Figures.lines, API §3) */
if (typeof Figures !== 'undefined' && Figures.lines) {
  Figures.lines.w5sani = ['Tatütata! Gern geschehen.', 'Ich fahre nur schnell vorbei. Der Ton kippt von selbst.', 'Meine Sirene hat immer 440 Hz. Hörst du das auch?', 'Kein Stau, keine Ausrede, nur Doppler.'];
}
