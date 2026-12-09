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
