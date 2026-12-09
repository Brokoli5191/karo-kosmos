import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

/* Release 2.0, Welt 7: Inhaltskorrekturen w7-01 … w7-11 halten den neuen Stand fest (Quelltext-Prüfung). */
const src = f => fs.readFileSync(new URL('../public/js/w7/' + f, import.meta.url), 'utf8');

test('w7-01 Boss e1: Weißglut nicht mit "alle Farben kräftig" erklärt', () => {
  const s = src('boss.js');
  assert.ok(s.includes('kommen auch Gelb, Grün und ein wenig Blau dazu'));
  assert.ok(!s.includes('kommen alle sichtbaren Farben kräftig an ⇒ die Mischung wirkt weiß'));
});
test('w7-02 Spickzettel: Überriesen ganz oben, heiß oder kühl', () => {
  const s = src('spick.js');
  assert.ok(s.includes('**Überriesen** ganz oben, kühl wie Beteigeuze oder heiß wie Rigel'));
  assert.ok(!s.includes('Überriesen** oben rechts'));
});
test('w7-03 Wien: °C-Aufgaben rechnen durchgehend mit 273', () => {
  const s = src('wien.js');
  assert.equal((s.match(/const T = C \+ 273, ans/g) || []).length, 2);
  assert.ok(!s.includes('C + 273.15'));
});
test('w7-04 10 M☉: einige tausend Mal so hell', () => {
  assert.ok(src('leben.js').includes('einige tausend Mal so hell'));
  assert.ok(src('errors.js').includes('einige tausend Mal so hell'));
  assert.ok(!/tausendmal so hell|tausendfache Leuchtkraft/.test(src('leben.js') + src('errors.js')));
});
test('w7-05a Detektiv: Roter Zwerg bekommt msSun nicht als Ablenker', () => {
  const m = src('detektiv.js').match(/redDwarf: \[([^\]]*)\]/);
  assert.ok(m && !m[1].includes('msSun') && m[1].includes('super'));
});
test('w7-07 nm-Rückmeldung nennt den echten Wert statt fest ·10⁻⁷', () => {
  const s = src('wien.js');
  assert.ok(!s.includes('… ·10^{−7}'));
  assert.ok(s.includes('Nano heißt $10^{−9}$') && s.includes('${sciTex(lam)}'));
});
test('w7-09 Detektiv: Temperaturbereich der Spektralklasse', () => {
  assert.ok(src('detektiv.js').includes('das ist der Temperaturbereich der Spektralklasse'));
});
test('w7-11 Boss: Ätherwind statt Äther', () => {
  assert.ok(src('boss.js').includes('Einen Ätherwind gibt es nicht – das zeigt der Michelson-Morley-Versuch'));
});
test('Fehlerheft-Korrekturen für w7 angemeldet', () => {
  const s = src('w7.js');
  assert.ok(s.includes("Fehlerheft.correct('w7'"));
  for (const k of ['Ätherwind', 'einige tausend Mal', 'ein wenig Blau']) assert.ok(s.includes(k));
});
