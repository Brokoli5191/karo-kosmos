// Welt 8, Release 2.0: Inhaltskorrekturen und Deko-Regeln – ausführen mit: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import '../public/js/w8/physics.js';

const K = globalThis.KKRot;
const src = f => fs.readFileSync(new URL('../public/' + f, import.meta.url), 'utf8');

test('w8-01 Foucault: nur am Pol fest gegenüber den Sternen', () => {
  const s = src('js/w8/wetter.js');
  assert.ok(!s.includes('Schwingungsebene (gegenüber den Sternen)'));
  assert.match(s, /Am Pol bleibt die Ebene dabei gegenüber den Sternen fest/);
  assert.match(s, /Abseits des Pols dreht sich der Boden langsamer/);
});
test('w8-02 Windrauschen ist als Stimmung beschriftet', () => {
  assert.match(src('js/w8/wetter.js'), /Das Windrauschen ist nur Stimmung/);
});
test('w8-03 Comic: Coriolis nicht für Bewegung parallel zur Achse', () => {
  const s = src('js/w8/comic.js');
  assert.ok(!s.includes('jeder **bewegte** Körper'));
  assert.match(s, /außer er bewegt sich parallel zur Drehachse/);
});
test('w8-04 Zahlenformat: echtes Minus, Gruppierung erst ab fünf Stellen', () => {
  assert.equal(K.de(1200, 0), '1200');
  assert.equal(K.de(12000, 0), '12 000'.replace(' ', K.de(12000, 0)[2]));
  assert.ok(K.sciTex(K.coriolisParam(-45), 3).startsWith('−1,03'));
  assert.ok(!/-/.test(K.de(-3.5)));
});
test('w8-05 Fehlerjagd Kettenkarussell: 80·1,26·5 = 504', () => {
  assert.equal(Math.round(80 * 1.26 * 5), 504);
  const s = src('js/w8/errors.js');
  assert.match(s, /≈ 504\\\\,\\\\text\{N\}/);
  assert.ok(!s.includes('≈ 503'));
});
test('w8-06 Foucault am Pol: Lösungsweg nennt die Größe', () => {
  assert.match(src('js/w8/wetter.js'), /\$T = T_\{Erde\} ≈ 24/);
});
test('w8-07 Uhr: nie „24 h“ als Rest', () => {
  const line = /const hours = (h => \{[^\n]*\});/.exec(src('js/w8/draw.js'))[1];
  const fmt = (x, d) => x.toFixed(d).replace('.', ',');
  const hours = eval(`(${line.replace(/^h => /, 'h => ')})`);
  assert.equal(hours(71.5), '3 d 0 h');
  assert.equal(hours(71.33), '2 d 23 h');
  assert.equal(hours(48), '2 d 0 h');
  assert.equal(hours(5.2), '5,2 h');
  for (let h = 48; h < 200; h += .1) assert.ok(!/ 24 h/.test(hours(h)), String(h));
});
test('Fehlerheft-Korrekturen für w8 angemeldet', () => {
  assert.match(src('js/w8/w8.js'), /Fehlerheft\.correct\('w8'/);
});
