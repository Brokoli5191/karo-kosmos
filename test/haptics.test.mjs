// Haptik: Muster, Feature-Erkennung, Schalter pro Gerät – ausführen mit: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const calls = [];
const doc = { hidden: false, addEventListener() {}, dispatchEvent() {}, getElementById: () => null };
function load(nav) {
  const ctx = vm.createContext({ console, Math, JSON, Date, setTimeout, performance: { now: () => 0 }, window: {}, document: doc, navigator: nav, CustomEvent: class { constructor(t, o) { this.type = t; Object.assign(this, o); } } });
  for (const f of ['merge.js', 'core.js', 'fx.js']) vm.runInContext(fs.readFileSync(new URL('../public/js/' + f, import.meta.url), 'utf8'), ctx, { filename: f });
  return vm.runInContext('({ Haptics, Store })', ctx);
}

test('Muster wie spezifiziert, nur mit navigator.vibrate', () => {
  const { Haptics, Store } = load({ vibrate: p => calls.push(p) });
  assert.deepEqual(JSON.parse(JSON.stringify(Haptics.PATTERN)), { right: 12, wrong: [30, 40, 30], star: 8, modeDone: [20, 30, 60] });
  Haptics.buzz('wrong');
  assert.equal(JSON.stringify(calls.pop()), '[30,40,30]');
  Store.data.settings.vibrate = false;
  Haptics.buzz('right');
  assert.equal(calls.length, 0);
  const ios = load({}).Haptics;
  assert.equal(ios.supported(), false);
  ios.buzz('right'); // darf nicht werfen
});
