// Effekte: Stufe voll/dezent/aus, „auto“ folgt prefers-reduced-motion – ausführen mit: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function load(reduced, extra = {}) {
  const root = { dataset: {} };
  const doc = { hidden: false, addEventListener() {}, dispatchEvent() {}, getElementById: () => null, documentElement: root };
  const window = { matchMedia: q => ({ matches: reduced && /reduce/.test(q) }) };
  const ctx = vm.createContext({ console, Math, JSON, Date, setTimeout, performance: { now: () => 0 }, window, document: doc, navigator: {}, CustomEvent: class {}, ...extra });
  for (const f of ['merge.js', 'core.js', 'fx.js']) vm.runInContext(fs.readFileSync(new URL('../public/js/' + f, import.meta.url), 'utf8'), ctx, { filename: f });
  return { ...vm.runInContext('({ Fx, Store })', ctx), root };
}

test('auto = voll, bei reduzierter Bewegung aus', () => {
  assert.equal(load(false).Fx.level(), 'voll');
  const { Fx, root } = load(true);
  // Abnahme 7: reduzierte Bewegung = ohne Bewegungseffekte (dezent hätte noch Partikel)
  assert.equal(Fx.level(), 'aus');
  assert.equal(root.dataset.fx, 'aus');
  assert.equal(Fx.full(), false);
  assert.equal(Fx.on(), false);
});

test('feste Wahl schlägt die Systemeinstellung', () => {
  const { Fx, Store } = load(true);
  Store.data.settings.fx = 'voll';
  assert.equal(Fx.level(), 'voll');
  Store.data.settings.fx = 'aus';
  assert.equal(Fx.on(), false);
});

test('stopAll beendet alle laufenden Effekt-Schleifen', () => {
  const { Fx } = load(false);
  let n = 0;
  Fx.stops.add(() => n++); Fx.stops.add(() => n++);
  Fx.stopAll();
  assert.equal(n, 2);
});

test('pulse: setzt die Klasse ohne erzwungenes Layout; Neustart über zwei Frames, alter Timer zählt nicht', () => {
  const timers = new Map(); let tid = 0; const frames = [];
  const extra = {
    setTimeout: (fn, ms) => { timers.set(++tid, { fn, ms }); return tid; },
    clearTimeout: id => { timers.delete(id); },
    requestAnimationFrame: fn => { frames.push(fn); return frames.length; }
  };
  const { Fx } = load(false, extra);
  let reads = 0;
  const cls = new Set();
  const el = { classList: { add: c => cls.add(c), remove: c => cls.delete(c), contains: c => cls.has(c) }, get offsetWidth() { reads++; return 100; } };
  Fx.pulse(el, 'kk-shake', 140);
  assert.ok(cls.has('kk-shake'));
  assert.equal(reads, 0, 'kein void offsetWidth');
  assert.equal(timers.size, 1);
  // Neustart, solange die Klasse noch sitzt: erst ab, nach zwei Frames wieder dran
  Fx.pulse(el, 'kk-shake', 140);
  assert.equal(cls.has('kk-shake'), false);
  assert.equal(timers.size, 0, 'alter Abbau-Timer gelöscht');
  frames.shift()(); assert.equal(cls.has('kk-shake'), false, 'nach einem Frame noch ab');
  frames.shift()(); assert.ok(cls.has('kk-shake'), 'nach zwei Frames wieder dran');
  assert.equal(reads, 0);
  const [[, t]] = [...timers]; assert.equal(t.ms, 140);
  t.fn(); assert.equal(cls.has('kk-shake'), false);
});
