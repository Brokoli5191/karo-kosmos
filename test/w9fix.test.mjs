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
