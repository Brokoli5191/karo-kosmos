import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const src = f => fs.readFileSync(new URL('../public/js/w9/' + f, import.meta.url), 'utf8');

test('w9-01: Tychos Mars-Bahn (r = 46) umschließt die Erde (Abstand Erde–Sonne 30)', () => {
  const m = src('comic.js').match(/<circle cx="274" cy="58" r="(\d+)" class="w9-st-mars/);
  assert.ok(m, 'Mars-Bahn fehlt');
  const R = +m[1], d = Math.hypot(274 - 250, 58 - 76);
  assert.equal(d, 30);
  assert.ok(R / d > 1.5 && R / d < 1.55, 'Verhältnis ' + R / d);
  assert.ok(274 + R <= 320 && 58 - R >= 0, 'passt in die viewBox');
});

test('w9-02: Aristarch „vor allem“ aus einer Schrift von Archimedes', () => {
  const s = src('comic.js');
  assert.ok(s.includes('Wir kennen das vor allem aus einer Schrift von Archimedes.'));
  assert.ok(!s.includes('nur aus einer Schrift'));
});

test('w9-03: „Ein Fehlversuch“ statt „1 Fehlversuch“ im Abschluss', () => {
  const d = src('draw.js');
  const m = d.match(/const missText = [^\n]+/)[0];
  const missText = new Function(m.replace('const missText =', 'return') )();
  assert.equal(missText(1), 'Ein Fehlversuch.');
  assert.equal(missText(3), '3 Fehlversuche.');
  assert.equal(missText(0), 'Alles auf Anhieb richtig.');
  assert.ok(src('comic.js').includes("'Ein Fehlversuch'"));
});

test('w9-04: Lösungswege im Eratosthenes-Experiment runden auf drei Ziffern', () => {
  const s = src('eratos.js');
  assert.equal((s.match(/fmtSig\(R\.answer, 3\)/g) || []).length, 3);
  assert.ok(!/solution:[^\n]*fmt\(R\.answer/.test(s));
});

/* ---------- Ambient, Themen-Feier, Klänge ---------- */
import vm from 'node:vm';
function loadW9() {
  const types = {}, worlds = {}, celebrations = {}, reg = {};
  const noop = () => {};
  const ctx = vm.createContext({
    console, Math, performance: { now: () => 0 }, innerWidth: 1000, innerHeight: 800,
    registerWorld: noop,
    Particles: { define: (n, d) => { types[n] = d; }, worlds, px: noop, U: 2, burst: noop },
    Fx: { celebrations, level: () => 'voll' },
    W9Draw: { palette: () => ({ paper: '#ffffff', w9Star: '#fff4c2', w9Sky: '#18204a', w9Sun: '#ffc83a', w9Earth: '#3f8bcc', w9Mars: '#c8492c' }) },
    Sound: { register: (n, fn, o) => { reg[n] = o || {}; } }
  });
  vm.runInContext(src('w9.js'), ctx, { filename: 'w9.js' });
  return { types, worlds, celebrations, reg };
}

test('Ambient: w9star ist angemeldet, dreht sich langsam (≈ 240 s je Umdrehung) und lebt endlich', () => {
  const { types, worlds } = loadW9();
  assert.equal(worlds.w9.type, 'w9star');
  assert.ok(worlds.w9.rate > 0 && worlds.w9.rate <= 4, 'dezente Rate');
  const p = { x: 700, y: 400, t: 0, life: 1 };
  types.w9star.spawn(p);
  const r = p.r, a0 = p.a;
  assert.ok(p.life >= 9 && p.life <= 16);
  for (let i = 0; i < 20; i++) types.w9star.step(p, .05);
  assert.ok(Math.abs(Math.hypot(p.x - p.cx, p.y - p.cy) - r) < 1e-6, 'Radius bleibt');
  assert.ok(Math.abs((p.a - a0) - 2 * Math.PI / 240) < 1e-9, '1 s = 1/240 Umdrehung');
});

test('Themen-Feier: Planetenbahn dauert höchstens 1,2 s, Planet bleibt auf der Ellipse (Kepler-Gleichung)', () => {
  const { types, celebrations } = loadW9();
  assert.equal(typeof celebrations.w9, 'function');
  const p = { x: 300, y: 300, t: 0, life: 1 };
  types.w9orb.spawn(p);
  assert.ok(p.life <= 1.2);
  let alive = true, maxD = 0, minD = 1e9;
  for (p.t = 0; alive && p.t < 2; p.t += .02) {
    alive = types.w9orb.step(p, .02) !== false && p.t < p.life;
    const d = Math.hypot(p.px - 300, p.py - 300);
    maxD = Math.max(maxD, d); minD = Math.min(minD, d);
  }
  assert.ok(p.t <= 1.2 + .02, 'Ende bei ' + p.t);
  assert.ok(minD >= 78 * (1 - .62) - 3 && maxD <= 78 * (1 + .62) + 3, `Abstand ${minD}…${maxD}`);
  assert.ok(p.px % 2 === 0 && p.py % 2 === 0, 'ganzzahlig im Sprite-Raster');
});

test('Klang: Simulationsereignisse sind phys, Bedienklänge ui/fb mit Varianten', () => {
  const { reg } = loadW9();
  assert.equal(reg.w9Tick.cls, 'phys');
  assert.equal(reg.w9Turn.cls, 'phys');
  assert.equal(reg.w9Turn.vary, false);
  assert.equal(reg.w9Scratch.cls, 'ui');
  assert.equal(reg.w9Scratch.variants, 3);
  assert.equal(reg.w9Pin.variants, 3);
  assert.equal(reg.w9Fake.cls, 'fb');
});
