import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

/* ---------- Welt 1 im VM: core.js, sprites.js, ui.js und alle Welt-1-Dateien in Ladereihenfolge ---------- */
const W1_FILES = ['w1.js', 'comic.js', 'boot.js', 'labor.js', 'puzzle.js', 'sorter.js', 'boss.js', 'spick.js'];
function loadWorld1() {
  const ctx = vm.createContext({ console, window: {}, setTimeout, clearTimeout, performance: { now: () => 0 } });
  ctx.globalThis = ctx;
  const run = f => vm.runInContext(fs.readFileSync(new URL('../public/js/' + f, import.meta.url), 'utf8'), ctx, { filename: f });
  for (const f of ['core.js', 'sprites.js', 'ui.js', ...W1_FILES.map(f => 'w1/' + f)]) run(f);
  return ctx;
}
const W = loadWorld1();
const get = expr => vm.runInContext(expr, W);
const Q = get('W1Q');
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} ≉ ${b}`);

test('Welt-1-Registry: 7 Modi mit render, Icons, Formeln, Spickzettel nach dem Boss', () => {
  const w = get('WORLDS.w1');
  assert.equal(w.modes.map(m => m.id).join(','), 'comic,boot,labor,puzzle,sorter,boss,spick');
  const SPR = get('SPR');
  for (const m of w.modes) {
    assert.equal(typeof m.render, 'function', `Modus ${m.id} ohne render`);
    assert.ok(m.title && m.desc && m.icon && SPR[m.icon], `Modus ${m.id} unvollständig`);
  }
  assert.equal(w.modes.find(m => m.id === 'spick').requires, 'boss');
  for (const f of w.formulas) assert.ok(w.modes.some(m => m.id === f.unlock), `Formel ${f.id}: Modus ${f.unlock} fehlt`);
  // Die Modusbeschreibung nennt alle vier Teile der Schularbeit
  assert.match(w.modes.find(m => m.id === 'boss').desc, /Multiple Choice, Rechnen, eine Herleitung, Erklären/);
});

test('Schularbeit: Teile A–D, 34 Punkte, Notenschlüssel in Prozent', () => {
  const B = Q.boss;
  assert.equal(B.MC.length, 7);
  assert.equal(B.CALC.length, 6);
  assert.equal(B.EXPLAIN.length, 3);
  assert.equal(B.TOTAL, B.MC.length * 1 + B.CALC.length * 2 + 6 + B.EXPLAIN.length * 3);
  assert.equal(B.TOTAL, 34);
  assert.deepEqual(JSON.parse(JSON.stringify(B.GRADES)), [[87.5, 'Sehr gut (1)'], [75, 'Gut (2)'], [62.5, 'Befriedigend (3)'], [50, 'Genügend (4)'], [0, 'Nicht genügend (5)']]);
  // Herleitung: 6 / 4 / 2 / 1 Punkte nach Fehlversuchen, nie 0 (die Herleitung steht am Ende ja richtig da)
  assert.deepEqual([0, 1, 2, 3, 4, 9].map(B.derPts), [6, 4, 2, 1, 1, 1]);
  const src = fs.readFileSync(new URL('../public/js/w1/boss.js', import.meta.url), 'utf8');
  for (const label of ['Teil A · Multiple Choice', 'Teil B · Rechnen', 'Teil C · Herleitung', 'Teil D · Erklären']) assert.ok(src.includes(`'${label}'`), label + ' fehlt');
  assert.ok(!src.includes('Teil C · Erklären'), 'Erklär-Aufgaben heißen jetzt Teil D');
  // Fehlversuche je Aufgabe werden gespeichert (Neuladen gibt keine vollen Punkte zurück)
  assert.match(src, /miss: Object\.assign\(\{\}, miss\)/);
  assert.match(src, /onMiss: \(\) => addMiss\('d0'\)\(1\)/);
});

test('Teil C ist die Herleitung „längs“ aus dem Puzzle, Formeln wie im Formelheft', () => {
  const laengs = Q.puzzle.ORDERS.find(o => o.key === 'laengs');
  assert.equal(Q.boss.DER, laengs.steps, 'dieselben Schritte wie im Herleitungs-Puzzle');
  assert.equal(laengs.steps.length, 6);
  for (const s of laengs.steps.slice(1)) assert.ok(s.need && s.need.length > 20, 'jeder spätere Schritt erklärt, warum er nicht früher kommt');
  assert.equal(laengs.steps[1].t, '$Δt_{längs} = \\frac{d}{c + v} + \\frac{d}{c − v}$');
  assert.equal(laengs.steps[5].t, '$Δt_{längs} = \\frac{2d}{c}·γ^2$');
  const F = Object.fromEntries(get('WORLDS.w1').formulas.map(f => [f.id, f.tex]));
  assert.equal(F['w1-tl'], 'Δt_{längs} = \\frac{d}{c + v} + \\frac{d}{c − v} = \\frac{2d}{c}·γ^2');
  assert.equal(F['w1-tq'], 'Δt_{quer} = \\frac{2d}{\\sqrt{c^2 − v^2}} = \\frac{2d}{c}·γ');
  assert.ok(Q.puzzle.ORDERS.find(o => o.key === 'quer').steps[5].t.startsWith('$Δt_{quer} = \\frac{2d}{c}·γ$'));
  // Die Umformungskette stimmt auch numerisch
  for (const [c, v, d] of [[5, 3, 100], [3e8, 3e4, 11], [1, .9, 2]]) {
    const g = 1 / Math.sqrt(1 - v * v / (c * c));
    const chain = [d / (c + v) + d / (c - v), (d * (c - v) + d * (c + v)) / ((c + v) * (c - v)), 2 * d * c / (c * c - v * v), 2 * d / c / (1 - v * v / (c * c)), 2 * d / c * g * g];
    for (const x of chain) near(x / chain[0], 1, 1e-12);
  }
  // Text für Claude: eigenständig, ohne Spiel- und Modusnamen
  for (const t of [Q.boss.DER_TASK, ...Object.values(Q.puzzle.ORDER_TASK), Q.puzzle.GAP_SCENE, Q.boot.SCENE]) {
    assert.ok(!/Boot-Rennen|Puzzle|Schularbeit|Welt \d|Modus|Mission|Freies Spiel|Punkte/.test(t), 'Spielangabe im Claude-Text: ' + t);
  }
});

test('Boot-Analogie: Laufzeiten, γ und Verhältnis wie in Missionen und Schularbeit', () => {
  const { D, physics, MISSIONS } = Q.boot;
  assert.equal(D, 100);
  const still = physics(5, 0);
  near(still.tq, 40); near(still.tl, 40); assert.equal(still.winner, 'tie');
  const p = physics(5, 3);
  near(p.ceff, 4); near(p.tq, 50); near(p.tl, 62.5); near(p.gamma, 1.25); near(p.ratio, .8);
  near(p.ratio, 1 / p.gamma); near(p.tq, 2 * D / 5 * p.gamma); near(p.tl, 2 * D / 5 * p.g2);
  assert.equal(p.winner, 'quer');
  const s = physics(5, 4.5);
  assert.equal(Math.round(s.tq * 10) / 10, 91.8);
  assert.equal(Math.round(s.tl * 10) / 10, 210.5);
  near(s.tl / s.tq, s.gamma, 1e-12); // längs dauert um den Faktor γ länger
  assert.equal(Math.round(s.gamma * 100) / 100, 2.29);
  for (const v of [5, 6]) { const x = physics(5, v); assert.equal(x.winner, 'none'); assert.equal(x.tl, Infinity); }
  // Schularbeit Teil B rechnet mit denselben Zahlen
  const C = Q.boss.CALC;
  near(C[0].answer, p.tq); near(C[1].answer, p.tl); near(C[2].answer, physics(1, .6).gamma, 1e-12);
  near(C[3].answer, 2 * 11 * (3e4) ** 2 / ((3e8) ** 2 * 550e-9), 1e-12);
  near(C[4].answer, 11 * (3e4 / 3e8) ** 2 * 1e9, 1e-9);
  near(C[5].answer, 2 * 1100 / 550);
  // Missionen: c und v passen zu den Texten (0,9 c) und die Zusatzfrage hat genau eine richtige Antwort
  assert.equal(MISSIONS[2].v / MISSIONS[2].c, .9);
  assert.equal(MISSIONS[3].v, MISSIONS[3].c);
});

test('Multiple Choice in Schularbeit und Boot: genau eine richtige Antwort, jede Option mit eigener Begründung', () => {
  const all = [...Q.boss.MC.map((m, i) => ({ where: 'boss ' + i, opts: m.opts })),
    ...Q.boot.MISSIONS.filter(M => M.follow).map((M, i) => ({ where: 'boot Zusatzfrage ' + i, opts: M.follow.opts }))];
  for (const m of all) {
    assert.equal(m.opts.filter(o => o.ok).length, 1, `${m.where}: nicht genau eine richtige Option`);
    for (const o of m.opts) assert.ok(o.why && o.why.length > 15, `${m.where}: Option ohne Begründung: ${o.t}`);
    assert.equal(new Set(m.opts.map(o => o.why)).size, m.opts.length, `${m.where}: Begründungen doppelt`);
  }
  // Lückentext: jede Lücke hat eine gültige richtige Option und eine Begründung
  for (const s of Q.puzzle.GAP_SENTENCES) {
    const n = (s.text.match(/\[\d\]/g) || []).length;
    assert.equal(n, s.gaps.length, s.text);
    for (const g of s.gaps) { assert.ok(g.ok >= 0 && g.ok < g.opts.length); assert.ok(g.why && g.why.length > 15); }
  }
});

test('Sprache: keine Emojis in Welt 1', () => {
  for (const f of W1_FILES) {
    const src = fs.readFileSync(new URL('../public/js/w1/' + f, import.meta.url), 'utf8');
    assert.ok(!/\p{Extended_Pictographic}/u.test(src.replace(/[✓✗⇒⇔→←−·≈≤≥≠≙…↔⋮]/g, '')), `${f}: Emoji gefunden`);
  }
});

test('Labor-Bauteile: die Kachel-Regel trifft nicht das Punkte-Kästchen der Schularbeiten', () => {
  const css = fs.readFileSync(new URL('../public/css/w1.css', import.meta.url), 'utf8');
  // Jede Regel, die mit .part beginnt, schließt .pbox aus. Nicht über .tray binden: Der Geist beim Ziehen hängt am body.
  assert.ok(!/(^|[,}]\s*)\.part(?!:not\(\.pbox\))[\s{.:]/m.test(css), 'ungebundene .part-Regel gefunden');
  assert.match(css, /\.part:not\(\.pbox\):where\(#app\[data-world="w1"\] \.part, body > \.part\) \{/); // auf W1 beschränkt, der Geist am body bleibt erfasst
});

/* ---------- Release 2.0: Inhaltskorrekturen ---------- */
test('w4-02 (Welt 1): Ablenker nennt Lichtsignal nicht mehr als unmöglich, Fehlerheft-Korrektur angemeldet', () => {
  const src = fs.readFileSync(new URL('../public/js/w1/boss.js', import.meta.url), 'utf8');
  assert.ok(!src.includes('erreicht oder überschreitet die Geschwindigkeit'), 'alter Ablenker steht noch da');
  assert.ok(src.includes('Kein Signal ist schneller als $c$, und kein Körper mit Masse erreicht $c$.'));
  const w1 = fs.readFileSync(new URL('../public/js/w1/w1.js', import.meta.url), 'utf8');
  assert.match(w1, /Fehlerheft\.correct\('w1', \[\s*\['Kein Körper und kein Signal erreicht oder überschreitet die Geschwindigkeit \$c\$\.', 'Kein Signal ist schneller als \$c\$, und kein Körper mit Masse erreicht \$c\$\.'\]/);
});

test('w12-04/w12-05: Streifen-Ticks zählen Sprünge voll, Quellenwechsel setzt nur den Zähler neu', () => {
  const src = fs.readFileSync(new URL('../public/js/w1/labor.js', import.meta.url), 'utf8');
  assert.ok(!/Math\.min\(4, Math\.abs\(f - lastF\)\)/.test(src), 'Tick-Kappung bei 4 noch da');
  assert.match(src, /const k = Math\.abs\(f - lastF\);/);
  assert.match(src, /lam = l; lastF = Math\.floor\(N\(\)\);/);
  // Rechnung: Sprung 1650 nm -> 0 sind 6 Streifen (550 nm), 5 (633 nm); Quellenwechsel bei 275 nm ändert floor, ohne dass ein Streifen wandert
  assert.equal(Math.floor(2 * 1650 / 550), 6);
  assert.equal(Math.floor(2 * 1650 / 633), 5);
  assert.notEqual(Math.floor(2 * 275 / 550), Math.floor(2 * 275 / 633));
});

/* ---------- Release 2.0: Ambient und Themen-Feier ---------- */
test('Ambient w1wave und Feier w1ring: angemeldet, ganzzahlig gezeichnet, Feier ≤ 1,2 s', () => {
  const types = {}, bursts = [];
  const ctx = vm.createContext({ console, performance: { now: () => 1000 },
    Particles: { U: 2, define: (n, d) => { types[n] = d; }, worlds: {}, burst: (...a) => bursts.push(a) },
    Fx: { celebrations: {} } });
  vm.runInContext(fs.readFileSync(new URL('../public/js/w1/w1.js', import.meta.url), 'utf8').replace("registerWorld({", "globalThis.__w = ({"), ctx);
  assert.deepEqual(JSON.parse(JSON.stringify(vm.runInContext('Particles.worlds.w1', ctx))), { type: 'w1wave', rate: 2.5 });
  assert.equal(typeof vm.runInContext('Fx.celebrations.w1', ctx), 'function');
  const rects = [];
  const g = { fillRect: (...a) => rects.push(a), set fillStyle(v) {}, set globalAlpha(v) {} };
  // Ambient: Stück Welle, alle Rechtecke auf dem 2-px-Raster
  const w = { x: 100.7, y: 50.3, t: 1, life: 8 }; types.w1wave.spawn(w); types.w1wave.step(w, .05);
  types.w1wave.draw(g, w, .5);
  assert.ok(rects.length >= 8);
  for (const r of rects) { assert.equal(r[0] % 2, 0); assert.equal(r[1] % 2, 0); }
  // Feier: 8 Ringe, zwei Quellen, letzter Ring endet nach höchstens 1,2 s
  const ps = [];
  for (let i = 0; i < 8; i++) { const p = { x: 300, y: 200, t: 0, life: 1 }; types.w1ring.spawn(p, {}); ps.push(p); }
  assert.deepEqual(ps.map(p => p.src), [0, 1, 0, 1, 0, 1, 0, 1]);
  assert.ok(Math.max(...ps.map(p => p.life - p.t)) <= 1.2 + 1e-9);
  rects.length = 0; const q = ps[0]; q.t = .3; types.w1ring.draw(g, q, .4);
  assert.ok(rects.length >= 8);
  for (const r of rects) { assert.equal(r[0] % 2, 0); assert.equal(r[1] % 2, 0); }
  // verzögerte Ringe zeichnen noch nichts
  rects.length = 0; types.w1ring.draw(g, ps[7], 0); assert.equal(rects.length, 0);
});

/* ---------- Release 2.0: Comic ---------- */
test('Comic: Rahmen zeichnet sich, Blase poppt, Sprecher je Figur, Kritzel-Parallaxe langsamer im Hintergrund', () => {
  const src = fs.readFileSync(new URL('../public/js/w1/comic.js', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../public/css/w1.css', import.meta.url), 'utf8');
  assert.match(src, /pathLength="1" class="kk-draw"/);
  assert.match(src, /scene-svg kk-fill/);
  assert.match(src, /classList\.add\('kk-pop'\)/);
  assert.match(src, /who: 'Einstein', sprite: 'einstein'/);
  assert.match(src, /who: 'Michelson', sprite: 'michelson'/);
  // fern 90 s, nah 36 s: der Hintergrund bewegt sich langsamer als der Vordergrund
  const far = +/\.w1-doodle\.far \{ animation: w1Drift (\d+)s/.exec(css)[1], near = +/\.w1-doodle\.near \{ animation: w1Drift (\d+)s/.exec(css)[1];
  assert.ok(far > near);
  // Dauerbewegung nur in Stufe voll
  for (const m of css.matchAll(/^(.*?)\{[^}]*animation: w1(?:Drift|Speed|Flow|Stream|Bob|Earth)/gm)) assert.match(m[1], /data-fx="voll"/, m[1]);
  // Speedlines an Raumschiff und Längs-Boot, jede Szene hat Kritzelebenen und Rahmen
  assert.ok((src.match(/\$\{speed\(/g) || []).length >= 2);
  assert.match(src, /doodle\('far', DOODLE_FAR\) \+ doodle\('near', DOODLE_NEAR\) \+ SCENES\[P\.s\]\(\) \+ FRAME/);
});

/* ---------- Release 2.0: Simulationen, Sorter, Klang ---------- */
test('Klänge der Welt 1: Ereignisse der Simulation sind phys, Rückmeldungen nicht, Moduskarten tragen music', () => {
  const reg = {};
  const ctx = vm.createContext({ console, performance: { now: () => 0 }, Sound: { register: (n, f, o) => { reg[n] = o || {}; } } });
  vm.runInContext(fs.readFileSync(new URL('../public/js/w1/w1.js', import.meta.url), 'utf8').replace('registerWorld({', 'globalThis.__w = ({'), ctx);
  for (const n of ['w1Fringe', 'w1Splash', 'w1Arrive', 'w1Start', 'w1Stuck']) assert.equal(reg[n].cls, 'phys', n);
  assert.equal(reg.w1LampOn.cls, 'fb'); assert.equal(reg.w1LampOn.tonal, true);
  assert.equal(reg.w1Notch.cls, 'ui'); assert.equal(reg.w1Notch.variants, 3);
  const modes = Object.fromEntries(vm.runInContext('__w.modes', ctx).map(m => [m.id, m.music]));
  assert.deepEqual([modes.comic, modes.boot, modes.labor], ['calm', 'lively', 'lively']);
});

test('Boot: Dekoebene verändert die Simulation nicht (Kielwasser, Sterne, Kringel nur lesend), Stottern zum Zeitpunkt t1', () => {
  const src = fs.readFileSync(new URL('../public/js/w1/boot.js', import.meta.url), 'utf8');
  assert.match(src, /v >= c && !race\.stuck && t >= p\.t1/); // Moment, in dem das Längs-Boot wenden müsste
  assert.match(src, /Sound\.play\('w1Start'\)/);
  assert.match(src, /Sound\.play\('w1Arrive', \{ pan, pitch: id === 'q' \? 1 : 1\.122 \}\)/);
  assert.match(src, /Fx\.countUp\(bs\[i\], 0, val/);
  // race.t wird nur an einer Stelle fortgeschrieben
  assert.equal((src.match(/race\.t \+= /g) || []).length, 1);
  assert.ok(!/race\.t\s*=\s*(?!0)/.test(src.replace(/race = \{[^}]*\}/, '')), 'race.t wird von der Deko nicht gesetzt');
});

test('Sorter: Karte fliegt auf ihren Stapel, Zähler poppt mit Tick; Labor: Schweif und Raster-Tick', () => {
  const sorter = fs.readFileSync(new URL('../public/js/w1/sorter.js', import.meta.url), 'utf8');
  const labor = fs.readFileSync(new URL('../public/js/w1/labor.js', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../public/css/w1.css', import.meta.url), 'utf8');
  assert.match(sorter, /'fly-' \+ bin/);
  assert.deepEqual(['p1', 'p2', 'f'].every(id => css.includes(`.scard.fly-${id}`)), true);
  assert.match(css, /:root\[data-fx="voll"\] \.scard\.fly-p1/);
  assert.match(sorter, /Sound\.play\('tick'\)/);
  assert.match(labor, /const TRAIL = 4/);
  assert.match(labor, /Sound\.play\('w1Notch'\)/);
});

test('Welt 1: Helfer $$ (Mehrfachauswahl) wird in Sorter und Boot-Ergebnis benutzt, nicht $', () => {
  for (const [f, re] of [['sorter.js', /\$\$\('\.bin', root\)\.forEach/], ['boot.js', /const bs = \$\$\('b', note\)/]]) assert.match(fs.readFileSync(new URL('../public/js/w1/' + f, import.meta.url), 'utf8'), re, f);
});
