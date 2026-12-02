// Eingaben lesen: Zahlen, Brüche, Hochzahlen, Einheiten – ausführen mit: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const ctx = vm.createContext({ console, Math, JSON, Date, window: {}, document: {} });
vm.runInContext(fs.readFileSync(new URL('../public/js/merge.js', import.meta.url), 'utf8'), ctx);
vm.runInContext(fs.readFileSync(new URL('../public/js/core.js', import.meta.url), 'utf8'), ctx);
const { parseNum, parseQty, toUnit } = vm.runInContext('({ parseNum, parseQty, toUnit })', ctx);
const near = (a, b) => assert.ok(Math.abs(a - b) <= Math.abs(b) * 1e-12, `${a} ≉ ${b}`);

test('Zahlen: Komma, Punkt, Zehnerpotenzen, Unicode-Hochzahlen, Brüche', () => {
  near(parseNum('0,4'), .4);
  near(parseNum('62.5'), 62.5);
  near(parseNum('1,1·10^-7'), 1.1e-7);
  near(parseNum('1,1·10⁻⁷'), 1.1e-7);
  near(parseNum('3·10⁸'), 3e8);
  near(parseNum('3 × 10^8'), 3e8);
  near(parseNum('1.5E8'), 1.5e8);
  near(parseNum('5/3'), 5 / 3);
  near(parseNum('5/4'), 1.25);
  near(parseNum('−0,5'), -.5);
  near(parseNum('1.234,5'), 1234.5);
  near(parseNum('10 000'), 10000);
  assert.ok(Number.isNaN(parseNum('abc')));
  assert.ok(Number.isNaN(parseNum('5/0')));
});

test('Einheiten: umrechnen, gleiche Dimension, sonst gezielte Meldung', () => {
  near(toUnit(parseQty('3,2 µm'), 'nm').value, 3200);
  near(toUnit(parseQty('3,2 μm'), 'nm').value, 3200);   // griechisches μ
  near(toUnit(parseQty('3165nm'), 'nm').value, 3165);
  near(toUnit(parseQty('0,0032 mm'), 'nm').value, 3200);
  near(toUnit(parseQty('49,2 µs'), 'µs').value, 49.2);
  near(toUnit(parseQty('4,92·10^-5 s'), 'µs').value, 49.2);
  near(toUnit(parseQty('0,08 km'), 'm').value, 80);
  near(toUnit(parseQty('5 ns'), 'ns').value, 5);
  near(toUnit(parseQty('5'), 'nm').value, 5);
  near(toUnit(parseQty('5 Jahre'), 'Jahre').value, 5);
  near(toUnit(parseQty('0,4 Streifen'), 'Streifen').value, .4);
  near(toUnit(parseQty('0,866 c'), '').value, .866);
  assert.equal(toUnit(parseQty('3 s'), 'nm').error, 'Einheit passt nicht, gefragt ist nm.');
  assert.equal(toUnit(parseQty('3 kg'), 'm').error, 'Einheit passt nicht, gefragt ist m.');
  assert.ok(toUnit(parseQty('1,25 m'), '').error);
});
