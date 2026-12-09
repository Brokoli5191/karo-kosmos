// Korrekturen, die der Lead bei der Integration in Welt-Dateien nachgezogen hat – ausführen mit: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const src = p => fs.readFileSync(new URL('../public/js/' + p, import.meta.url), 'utf8');

test('w12-02: Lichtuhr-Ticks liegen im Stereobild auf der Bildschirmseite der Uhr (A links, B rechts)', () => {
  const s = src('w2/lightclock.js');
  assert.match(s, /Sound\.play\('w2Tick', \{[^}]*pan: c === 'A' \? -\.7 : \.7/);
  assert.doesNotMatch(s, /pan: moving \? \.7 : -\.7/);
});

test('w12-06: Zurücksetzen der Lichtuhr bricht vorausgeplante Ticks ab', () => {
  assert.match(src('w2/lightclock.js'), /const resetTime = \(\) => \{ T = 0; Sound\.cancel\('w2Tick'\); \}/);
});
