import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const src = f => fs.readFileSync(new URL('../public/js/w3/' + f, import.meta.url), 'utf8');

test('Inhaltskorrekturen 2.0 (w3-01 bis w3-05) stehen im Quelltext', () => {
  const boss = src('boss.js'), lamp = src('lamp.js'), len = src('length.js');
  assert.ok(boss.includes('zwei Uhren, die in diesem IS ruhen, gleichzeitig erreicht'), 'w3-01');
  assert.ok(!boss.includes('der Lichtblitz aus der Mitte in **jedem** IS beide Uhren'), 'w3-01 alt');
  assert.ok(lamp.includes('liegt im Bahnsteigsystem $200\\\\,\\\\text{ns}$ hinter der hinteren'), 'w3-02');
  assert.ok(!lamp.includes('startete im Bahnsteigsystem'), 'w3-02 alt');
  assert.ok(len.includes("solution: '$Δt = γ·200"), 'w3-03: Lösungsweg beginnt mit Ansatz');
  assert.ok(boss.includes("solution: '$t_L = ") && boss.includes("solution: '$L = 200/1{,}25"), 'w3-04');
  assert.ok(src('w3.js').includes("title: 'Reihenfolge kann nur kippen, wenn'"), 'w3-05');
  assert.ok(src('spick.js').includes('Reihenfolge kann nur kippen, wenn:'), 'w3-05 Spickzettel');
  assert.ok(!/kippen nur wenn/.test(src('w3.js') + src('spick.js')));
});

test('Fehlerheft.correct wird für w3 mit 5 Paaren angemeldet', () => {
  const calls = [];
  const ctx = vm.createContext({ registerWorld() {}, Fehlerheft: { correct: (w, p) => calls.push([w, p]) } });
  vm.runInContext(src('w3.js'), ctx);
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0], 'w3');
  assert.equal(calls[0][1].length, 5);
  for (const [a, b] of calls[0][1]) assert.ok(a && b && a !== b);
});

/* ---------- 2.0: Ambient, Themen-Feier, Klänge, Deko ---------- */
function loadW3WithStubs() {
  const reg = {}, defs = {}, played = [], bursts = [];
  const Particles = { define: (t, d) => { defs[t] = d; }, worlds: {}, burst: (...a) => { bursts.push(a); return 1; } };
  const Fx = { celebrations: {}, on: () => true, full: () => true };
  const Sound = { register: (n, f, o) => { reg[n] = { f, o }; }, play: (n, o) => played.push([n, o]) };
  const ctx = vm.createContext({ registerWorld() {}, Particles, Fx, Sound, innerWidth: 1000, innerHeight: 800, performance, setTimeout: f => { f(); return 0; }, console,
    W3Draw: { palette: () => ({ water: '#00f', beam: '#fa0' }) } });
  vm.runInContext(src('w3.js'), ctx);
  return { reg, defs, played, bursts, Particles, Fx };
}

test('Ambient „ferne Blitze und Regen“ ist angemeldet (w3rain) und zeichnet ganzzahlig', () => {
  const { defs, Particles } = loadW3WithStubs();
  assert.equal(Particles.worlds.w3.type, 'w3rain');
  assert.ok(Particles.worlds.w3.rate > 0);
  const calls = [];
  const cx = { save() {}, restore() {}, fillRect: (...a) => calls.push(a), set globalAlpha(v) {}, set fillStyle(v) {} };
  for (let i = 0; i < 200; i++) {
    const p = { x: 100.37, y: 50.81, t: 0, life: 1, vx: 0, vy: 0 };
    defs.w3rain.spawn(p);
    defs.w3rain.step(p, .016);
    p.t = .1;
    defs.w3rain.draw(cx, p, p.t / p.life);
  }
  assert.ok(calls.length > 0);
  for (const a of calls) for (const v of a) assert.ok(Number.isInteger(v), `nicht ganzzahlig: ${a}`);
});

test('Themen-Feier Blitze: angemeldet, kurz (≤ 1,2 s) und mit Klang', () => {
  const { Fx, bursts, played } = loadW3WithStubs();
  assert.equal(typeof Fx.celebrations.w3, 'function');
  Fx.celebrations.w3(500, 300);
  assert.ok(bursts.some(b => b[2] === 'w3strike'), 'Blitz-Partikel');
  assert.ok(bursts.some(b => b[2] === 'stars'));
  assert.ok(played.some(p => p[0] === 'w3Zap'));
  const src_ = src('w3.js');
  const delays = [...src_.matchAll(/}, (\d+)\);/g)].map(m => +m[1]);
  assert.ok(Math.max(...delays) + 340 <= 1200, 'Feier länger als 1,2 s');
});

test('Klänge der Welt 3: Ereignisse der Simulation sind phys, Feier ist tonal mit 3 Varianten', () => {
  const { reg } = loadW3WithStubs();
  for (const n of ['w3Ping', 'w3Flash', 'w3Set', 'w3Splat']) assert.equal(reg[n].o.cls, 'phys', n);
  assert.equal(reg.w3Zap.o.tonal, true);
  assert.equal(reg.w3Zap.o.variants, 3);
});

test('Simulationen: Klang im Moment des Ereignisses, Deko nur gezeichnet', () => {
  const clocks = src('clocks.js'), lengthSrc = src('length.js'), lamp = src('lamp.js');
  assert.ok(clocks.includes("Sound.play('w3Set'") && clocks.includes("Sound.play('w3Flash')"), 'Uhrenkette: Blitz und Stellen mit eigenem Klang');
  assert.ok(!clocks.includes("Sound.play('click')"));
  assert.ok(lengthSrc.includes("Sound.play('w3Splat'"), 'Zuglänge: Markierung hat einen Klang');
  for (const s of [clocks, lamp]) assert.ok(s.includes('photonCv') && s.includes('motionLinesCv'), 'Photon und Bewegungslinien');
  assert.ok(lamp.includes('countTo'), 'Zeitstempel zählen hoch');
  // Deko ändert keine Simulationswerte: kein Schreibzugriff auf T/hit/phase in den Deko-Aufrufen
  assert.ok(!/photonCv\([^)]*\)\s*[,;]?\s*(T|phase)\s*=/.test(lamp));
});

test('Comic: Rahmen zeichnet sich, Blase poppt, Parallaxe, Speedlines', () => {
  const comic = src('comic.js'), css = fs.readFileSync(new URL('../public/css/w3.css', import.meta.url), 'utf8');
  assert.ok(comic.includes('kk-draw') && comic.includes('kk-fill') && comic.includes("'kk-pop'"));
  assert.ok(comic.includes('w3-doodles') && comic.includes("addEventListener('scroll', parallax"));
  assert.ok(comic.includes("removeEventListener('scroll', parallax"), 'Cleanup des Scroll-Handlers');
  assert.ok(/speed: true/.test(comic));
  assert.ok(css.includes('.w3-speed') && css.includes('@keyframes w3Speed'));
  assert.ok(/data-fx="voll"\] \.w3-speed/.test(css), 'Speedlines laufen nur in Stufe voll');
});
