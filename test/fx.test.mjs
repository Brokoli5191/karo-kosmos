// Effekte: Stufe voll/dezent/aus, „auto“ folgt prefers-reduced-motion – ausführen mit: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function load(reduced) {
  const root = { dataset: {} };
  const doc = { hidden: false, addEventListener() {}, dispatchEvent() {}, getElementById: () => null, documentElement: root };
  const window = { matchMedia: q => ({ matches: reduced && /reduce/.test(q) }) };
  const ctx = vm.createContext({ console, Math, JSON, Date, setTimeout, performance: { now: () => 0 }, window, document: doc, navigator: {}, CustomEvent: class {} });
  for (const f of ['merge.js', 'core.js', 'fx.js']) vm.runInContext(fs.readFileSync(new URL('../public/js/' + f, import.meta.url), 'utf8'), ctx, { filename: f });
  return { ...vm.runInContext('({ Fx, Store })', ctx), root };
}

test('auto = voll, bei reduzierter Bewegung dezent', () => {
  assert.equal(load(false).Fx.level(), 'voll');
  const { Fx, root } = load(true);
  assert.equal(Fx.level(), 'dezent');
  assert.equal(root.dataset.fx, 'dezent');
  assert.equal(Fx.full(), false);
  assert.equal(Fx.on(), true);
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
