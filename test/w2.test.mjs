import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

import '../public/js/w2/physics.js';

const R = globalThis.KKRel;
const C = R.C;

const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} ≉ ${b}`);

test('gamma: Wertetabelle der Mitschrift', () => {
  const table = [
    [.1, 1.0050378], [.5, 1.1547005], [.6, 1.25], [.8, 5 / 3], [.866, 2],
    [.9, 2.2941573], [.95, 3.2025631], [.99, 7.0888121], [.999, 22.366272]
  ];
  for (const [b, g] of table) near(R.gammaBeta(b), g, b === .866 ? 2e-3 : 1e-4);
  near(R.gamma(0), 1);
  assert.equal(R.gamma(C), Infinity);
  assert.ok(Number.isNaN(R.gamma(1.01 * C)));
});

test('gamma: Umkehrung v(γ)', () => {
  near(R.betaFromGamma(2), Math.sqrt(3) / 2, 1e-12);
  near(R.velocityFromGamma(2), C * Math.sqrt(3) / 2, 1e-3);
  near(R.betaFromGamma(R.gammaBeta(.6)), .6, 1e-12);
});

test('Zeitdilatation und Eigenzeit', () => {
  near(R.timeDilation(2, .6), 2.5, 1e-12);
  near(R.properTime(2.5, .6), 2, 1e-12);
  near(R.timeDilation(3, .8), 5, 1e-12);
});

test('Längenkontraktion', () => {
  near(R.lengthContraction(100, .6), 80, 1e-12);
  near(R.lengthContraction(100, .8), 60, 1e-12);
  near(R.properLength(60, .8), 100, 1e-12);
});

test('Myon: klassisch, Erdsystem, Myonsystem', () => {
  const classic = R.muonFraction({ frame: 'classic' });
  const earth = R.muonFraction({ frame: 'earth' });
  const muon = R.muonFraction({ frame: 'muon' });

  near(classic.range, 659.34, .05);
  assert.ok(classic.fraction < 1e-6);
  near(earth.tau, 49.2058e-6, 1e-9);
  near(earth.range, 14747, 2);
  near(earth.fraction, .5076, 1e-3);
  near(muon.h, 447.1, .2);
  near(earth.fraction, muon.fraction, 1e-12);
});

test('Myon-Bonus bei 0,995 c', () => {
  const f = R.muonFraction({ frame: 'earth', beta: .995 });
  near(f.fraction, .219, .003);
});

test('Alltagsnäherung: Flugzeug, ISS, GPS', () => {
  const day = 86400;
  near(R.everydayDrift(250, day) * 1e9, 30.0, .2);
  near(R.everydayDrift(7660, day) * 1e9, 28.2e3, 100);
  near(R.everydayDrift(3870, day) * 1e9, 7.19e3, 10);
  near(R.everydayDrift(7660, 365.25 * day), .0103, 1e-4);
});

test('Welt-2-Definition: 10 Modi, 4 Formeln, Spick nach Boss', () => {
  let def = null;
  const ctx = { registerWorld: d => { def = d; } };
  vm.runInNewContext(fs.readFileSync(new URL('../public/js/w2/w2.js', import.meta.url), 'utf8'), ctx);
  assert.ok(def);
  assert.equal(def.id, 'w2');
  assert.equal(def.modes.length, 10);
  assert.equal(def.modes.map(m => m.id).join(','), 'comic,lightclock,gamma,derive,myon,eigenzeit,train,errors,boss,spick');
  for (const m of def.modes) {
    assert.ok(m.title && m.desc && m.icon, `Modus ${m.id} unvollständig`);
    assert.equal(typeof m.stars, 'boolean');
  }
  assert.equal(def.modes.find(m => m.id === 'spick').requires, 'boss');
  assert.equal(def.formulas.map(f => f.id).join(','), 'w2-gamma,w2-v,w2-td,w2-lc');
  for (const f of def.formulas) assert.ok(f.title && f.tex, `Formel ${f.id} unvollständig`);
});

test('Welt-2-Modi registrieren sich ohne DOM', () => {
  const files = {
    comic: 'comic.js', lightclock: 'lightclock.js', gamma: 'gamma.js', derive: 'derive.js',
    myon: 'myon.js', eigenzeit: 'eigenzeit.js', train: 'train.js', errors: 'errors.js',
    boss: 'boss.js', spick: 'spick.js'
  };
  for (const [id, file] of Object.entries(files)) {
    const registered = [];
    const code = fs.readFileSync(new URL('../public/js/w2/' + file, import.meta.url), 'utf8');
    vm.runInNewContext(code, {
      KKRel: R,
      console,
      registerMode: (world, mode, render) => registered.push({ world, mode, render })
    });
    assert.equal(registered.length, 1, `${file} registriert ${registered.length} Modi`);
    assert.equal(registered[0].world, 'w2');
    assert.equal(registered[0].mode, id);
    assert.equal(typeof registered[0].render, 'function');
  }
});

test('index.html lädt alle Welt-2-Dateien und das Stylesheet', () => {
  const html = fs.readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  for (const f of ['physics.js', 'w2.js', 'comic.js', 'lightclock.js', 'gamma.js', 'derive.js', 'myon.js', 'eigenzeit.js', 'train.js', 'errors.js', 'boss.js', 'spick.js']) {
    assert.ok(html.includes('js/w2/' + f), `${f} fehlt in index.html`);
  }
  assert.ok(html.includes('css/w2.css'), 'w2.css fehlt in index.html');
});


/* ---------------- Welt 2 im vm-Kontext (ohne DOM): Kern, UI-Bausteine, Physik, Weltdatei und Modi ---------------- */
const W2_FILES = ['physics.js', 'w2.js', 'comic.js', 'lightclock.js', 'gamma.js', 'derive.js', 'myon.js', 'eigenzeit.js', 'train.js', 'errors.js', 'boss.js', 'spick.js'];
const read = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const W2 = (() => {
  const ctx = vm.createContext({ console, Math, JSON, Date, window: {}, document: {} });
  for (const f of ['../public/js/merge.js', '../public/js/core.js', '../public/js/ui.js', ...W2_FILES.map(f => '../public/js/w2/' + f)]) vm.runInContext(read(f), ctx, { filename: f });
  return ctx;
})();
const plainOf = s => vm.runInContext('plain', W2)(s);
const askCleanOf = s => vm.runInContext('askClean', W2)(s);
const W2Q = vm.runInContext('W2Q', W2);
const src = f => read('../public/js/w2/' + f);

test('Sprache: keine Emojis in Welt 2, Foto-Nummern nie mitten im Satz', () => {
  for (const f of W2_FILES) {
    const s = src(f);
    assert.ok(!/\p{Extended_Pictographic}/u.test(s.replace(/[✓✗⇒⇔→←−·≈≤≥≠≙…↔]/g, '')), `${f}: Emoji gefunden`);
    // Claude bekommt Texte ohne Foto-Nummer: nach „auf IMG_…“ fehlt dann das Hauptwort
    assert.ok(!/\b(auf|in|von|aus|mit|laut|nach|zu)\s+IMG_\d+/.test(s), `${f}: Foto-Nummer direkt nach einer Präposition`);
  }
});

/** MC-Listen direkt im Quelltext (Listen mit Platzhaltern werden übersprungen) */
function inlineMc(file) {
  const s = src(file), out = [];
  let i = 0;
  while ((i = s.indexOf('opts: [', i)) >= 0) {
    let depth = 0, str = null, esc = false, k = i + 6;
    for (; k < s.length; k++) {
      const c = s[k];
      if (str) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === str) str = null; continue; }
      if (c === "'" || c === '"' || c === '`') str = c;
      else if (c === '[' || c === '{' || c === '(') depth++;
      else if ((c === ']' || c === '}' || c === ')') && --depth === 0) break;
    }
    try {
      const opts = vm.runInNewContext('(' + s.slice(i + 6, k + 1) + ')', {});
      if (opts.length >= 2 && opts.every(o => typeof o.t === 'string')) out.push({ opts, at: `${file}:${s.slice(0, i).split('\n').length}` });
    } catch { /* Liste mit Platzhaltern */ }
    i = k;
  }
  return out;
}
const lenOf = t => plainOf(t).length;

test('Multiple Choice: eine richtige, eigene Begründungen, keine Wegwerf-Antworten, richtige selten die längste', () => {
  const lists = W2_FILES.flatMap(inlineMc);
  assert.ok(lists.length >= 40, `nur ${lists.length} MC-Listen gefunden`);
  let longest = 0;
  for (const { opts, at } of lists) {
    assert.equal(opts.filter(o => o.ok).length, 1, `${at}: nicht genau eine richtige Antwort`);
    for (const o of opts) assert.ok(o.why && o.why.length > 15, `${at}: Begründung fehlt bei „${o.t}“`);
    assert.equal(new Set(opts.map(o => plainOf(o.t))).size, opts.length, `${at}: doppelte Option`);
    assert.equal(new Set(opts.map(o => o.why)).size, opts.length, `${at}: zwei Optionen mit derselben Begründung`);
    const ok = lenOf(opts.find(o => o.ok).t), others = opts.filter(o => !o.ok).map(o => lenOf(o.t));
    // Text-Antworten: keine Ablenker unter 60 % der richtigen Länge (Formel- und Zahlenantworten sind kurz und ausgenommen)
    if (ok >= 25) for (const n of others) assert.ok(n >= .6 * ok, `${at}: Ablenker mit ${n} Zeichen neben ${ok}`);
    if (ok > Math.max(...others)) longest++;
  }
  assert.ok(longest / lists.length <= .34, `richtige Antwort in ${longest} von ${lists.length} Fragen strikt die längste`);
});

test('Abschluss ohne Sperre: Wiederholungen enden mit Fenster und können den Bestwert verbessern', () => {
  for (const f of W2_FILES) {
    const s = src(f);
    let i = 0;
    while ((i = s.indexOf('ctx.finish(', i)) >= 0) {
      assert.ok(!/!ctx\.done\(\)/.test(s.slice(Math.max(0, i - 240), i)), `${f}: ctx.finish hinter !ctx.done()`);
      i++;
    }
  }
});

test('Fehlversuche zählen sofort: liveMiss statt Zählen beim Lösen', () => {
  for (const f of ['comic.js', 'gamma.js', 'myon.js', 'eigenzeit.js', 'errors.js', 'train.js', 'boss.js']) {
    const s = src(f);
    assert.match(s, /liveMiss\(/, `${f}: kein liveMiss`);
    assert.doesNotMatch(s, /mistakes \+= m\b/, `${f}: Fehler werden erst beim Lösen gezählt`);
  }
  // Schularbeit: Fehlversuche je Aufgabe im Zwischenstand, auch bei der Herleitung
  const b = src('boss.js');
  assert.match(b, /miss: Object\.assign\(\{\}, miss\)/);
  assert.match(b, /onMiss: \(\) => addMiss\('d0'\)\(1\)/);
  assert.match(b, /derPts\(missOf\('d0'\)\)/);
  // Prozent abgerundet: nie über einer Stern- oder Notengrenze, die nicht erreicht ist
  assert.match(b, /bossPctText\(pct\)/);
});

test('Lichtuhr: Zielfenster ±0,005 trennt richtig und falsch, Start bei 0,3 c löst keine Mission', () => {
  const [half, g125, stop] = W2Q.lightclock.MISSIONS;
  const r3 = Math.sqrt(3) / 2;
  for (const [M, x] of [[half, r3], [g125, .6]]) {
    assert.ok(M.test(x) && M.test(x - .0045) && M.test(x + .0045), `${M.id}: Ziel nicht im Fenster`);
    assert.ok(!M.test(x - .0055) && !M.test(x + .0055), `${M.id}: Fenster zu breit`);
    // mit Schrittweite 0,001 (Regler und Feinknöpfe) mindestens 5 Stellungen im Fenster
    let n = 0; for (let k = 0; k <= 999; k++) if (M.test(k / 1000)) n++;
    assert.ok(n >= 5, `${M.id}: nur ${n} Reglerstellungen treffen`);
  }
  assert.ok(!half.test(.5) && !half.test(.8) && !g125.test(.5) && !g125.test(.8));
  assert.ok(stop.test(.999) && !stop.test(.998) && !stop.test(.99), 'γ > 20 erst bei 0,999 c');
  for (const M of W2Q.lightclock.MISSIONS) assert.ok(!M.test(.3), `${M.id}: 0,3 c löst die Mission schon`);
});

test('Fehlerjagd: Claude bekommt keine Foto-Nummern, die Mitschrift-Zeilen bleiben unterscheidbar', () => {
  const { ITEMS, LINE_OK } = W2Q.errors;
  assert.equal(ITEMS.length, LINE_OK.length);
  ITEMS.forEach((I, k) => {
    assert.doesNotMatch(I.scene, /IMG_/, `Karte ${k + 1}: Foto-Nummer im Claude-Text`);
    if (I.lines.some(l => /IMG_/.test(l))) {
      assert.ok(Array.isArray(I.ask) && I.ask.length === I.lines.length, `Karte ${k + 1}: Zeilen für Claude fehlen`);
      assert.ok(I.ask.every(l => !/IMG_/.test(l)), `Karte ${k + 1}: Foto-Nummer in den Zeilen für Claude`);
      assert.equal(new Set(I.ask.map(plainOf)).size, I.ask.length, `Karte ${k + 1}: Zeilen für Claude nicht unterscheidbar`);
    }
    // Was über askClean an Claude geht, ist frei von Foto-Nummern und leeren Klammern
    for (const t of [I.title, I.hint, I.reason.q, I.reason.hint, ...I.reason.opts.flatMap(o => [o.t, o.why]), ...(LINE_OK[k] || []).filter(Boolean)]) {
      const c = askCleanOf(t);
      assert.ok(!/IMG_|\(\s*[:)]/.test(c), `Karte ${k + 1}: „${c.slice(0, 80)}“`);
    }
  });
});

test('w4-02: Ablenker in der Schularbeit behauptet nicht mehr, ein Lichtsignal sei unmöglich', () => {
  const b = src('boss.js');
  assert.match(b, /Kein Signal ist schneller als \$c\$, und kein Körper mit Masse erreicht \$c\$\./);
  // alter Wortlaut nur noch als Quelle der Fehlerheft-Korrektur
  assert.equal(b.split('erreicht oder überschreitet die Geschwindigkeit').length - 1, 1);
  assert.match(b, /Fehlerheft\.correct\('w2'/);
});

/* Welt-Datei in einer Stub-Umgebung laden: Ambient und Feier müssen sich anmelden */
function loadW2(level = 'voll') {
  const defs = {}, bursts = [], plays = [];
  const ctx = vm.createContext({
    registerWorld() {}, cssVar: n => '#123456', Math, console, Promise, innerHeight: 800, innerWidth: 400,
    window: {}, document: { documentElement: { getAttribute: () => '' } },
    Particles: { define: (t, d) => { defs[t] = d; }, burst: (x, y, t, n, o) => { bursts.push({ x, y, t, n, o }); }, worlds: {} },
    Fx: { celebrations: {} }, Sound: { register() {}, play: (n, o) => plays.push([n, o]) }
  });
  vm.runInContext(fs.readFileSync(new URL('../public/js/w2/w2.js', import.meta.url), 'utf8'), ctx);
  return { ctx, defs, bursts, plays };
}
const fakeCtx = () => { const ops = []; return { ops, set globalAlpha(v) { ops.push(['a', v]); }, set fillStyle(v) {}, fillRect: (...a) => ops.push(a) }; };

test('Ambient: Zahnräder als eigener Partikeltyp, ganzzahlig, dezent', () => {
  const { ctx, defs } = loadW2();
  const w = vm.runInContext('Particles.worlds.w2', ctx);
  assert.equal(w.type, 'w2gear');
  assert.ok(w.rate > 0 && w.rate <= 2, 'Rate dezent');
  const d = defs.w2gear, p = { x: 100.4, y: 0, t: 3.3, life: 10 };
  d.spawn(p);
  assert.ok(Number.isInteger(p.y) && p.y > 0);
  const c = fakeCtx(); d.draw(c, p, .5);
  assert.ok(c.ops.some(o => o.length === 4), 'zeichnet Pixel');
  for (const o of c.ops.filter(o => o.length === 4)) assert.ok(o.every(Number.isInteger), 'ganzzahlig ' + o);
  assert.ok(c.ops.filter(o => o[0] === 'a')[0][1] <= .25, 'Alpha dezent');
  assert.equal(d.step(p, .05), true);
});

test('Themen-Feier: tickende Uhren, kurz, nur Partikel und Klang', () => {
  const { ctx, defs, bursts, plays } = loadW2();
  vm.runInContext('Fx.celebrations.w2(100, 200)', ctx);
  const clocks = bursts.filter(b => b.t === 'w2clock');
  assert.equal(clocks.length, 5);
  const d = defs.w2clock, p = { x: 100, y: 200, t: 0, life: 1 };
  d.spawn(p, clocks[4].o);
  assert.ok(p.life <= 1.2, 'höchstens ≈ 1,2 s');
  assert.ok(p.t >= -.5, 'Verzögerung kurz');
  assert.ok(Math.max(...clocks.map(b => b.o.delay)) + p.life <= 1.4);
  assert.ok(plays.every(([n]) => n === 'w2Tick'));
  // Zeiger springt: zwei Zeitpunkte zeichnen unterschiedliche Pixel
  const q = { x: 100, y: 200, t: .01, life: 1, ph: 0 }, q2 = { ...q, t: .2 };
  const a = fakeCtx(), b = fakeCtx(); d.draw(a, q, .1); d.draw(b, q2, .2);
  assert.notDeepEqual(a.ops.filter(o => o.length === 4), b.ops.filter(o => o.length === 4));
});

test('Comic: Panels zeichnen sich, Blasen poppen und tippen, Parallaxe, Photon mit Schweif', () => {
  const c = src('comic.js'), css = fs.readFileSync(new URL('../public/css/w2.css', import.meta.url), 'utf8');
  assert.match(c, /w2-frame/); assert.match(c, /kk-draw/);
  assert.match(c, /kk-pop/); assert.match(c, /Typewriter\.run\(bubble/);
  assert.match(c, /w2-bg/); assert.match(c, /w2-speed/);
  assert.match(c, /w2-photon/);
  assert.match(css, /\.panel\.in-r \.w2-bg/);
  // Hintergrund langsamer als Vordergrund
  const bg = +css.match(/\.panel\.in-r \.w2-bg \{ --px: (\d+)px/)[1], fg = +css.match(/\.panel\.in-r \.w2-fg \{ --px: (\d+)px/)[1];
  assert.ok(bg < fg);
  // Stufen
  assert.match(css, /data-fx="aus"\][^{]*\.w2-photon/);
  assert.match(c, /clearTimeout\(popTimer\)/);
});

test('Simulationen: Deko liest nur, Zeitpunkte und Raten bleiben die der Physik', () => {
  const lc = src('lightclock.js'); // Tick-Takt: bewegte Uhr tickt um γ langsamer (Periode = rateOf · Eigenzeit)
  assert.match(lc, /const per = rateOf\(c\) \* T0/);                  // Tickzeit = rateOf · Eigenzeit
  assert.match(lc, /when: Math\.max\(0, \(n \* per - T\) \/ 20\)/);   // Einsatz exakt auf der Simulationszeit
  // Deko-Zusätze verändern T/phase nie: keine Zuweisung an T, phase oder sPx in den Deko-Blöcken
  const trail = lc.slice(lc.indexOf('// Deko: Schweif'), lc.indexOf('x.beginPath(); x.arc(px, py, 5'));
  assert.doesNotMatch(trail, /\b(T|phase|sPx|beta)\s*[-+]?=[^=]/);
  assert.match(src('myon.js'), /puff\(/);
  assert.match(src('train.js'), /Bewegungslinien hinter dem fahrenden Zug/);
  assert.match(src('errors.js'), /w2-pen/);
  assert.match(src('gamma.js'), /w2-marker/);
});

test('Klänge der Welt: Tick und Geiger bleiben phys ohne Variation, Comic-Klänge tonal mit 3 Varianten', () => {
  const w = src('w2.js');
  assert.match(w, /Sound\.register\('w2Tick'[\s\S]*cls: 'phys', vary: false/);
  assert.match(w, /Sound\.register\('w2Geiger'[\s\S]*cls: 'phys', vary: false/);
  assert.match(w, /w2SpeakZ[\s\S]*tonal: true, variants: 3/);
  assert.match(w, /w2SpeakE[\s\S]*tonal: true, variants: 3/);
});
