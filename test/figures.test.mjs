// Mienen der Figuren: gleiche Größe wie das Grundbild, nur erlaubte Farben – ausführen mit: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const ctx = vm.createContext({ console, Math, JSON });
for (const f of ['core.js', 'sprites.js']) {
  try { vm.runInContext(fs.readFileSync(new URL('../public/js/' + f, import.meta.url), 'utf8'), ctx, { filename: f }); } catch (e) { if (f === 'sprites.js') throw e; }
}
const { SPR, PAL, FIG_MOODS, OUTLINE } = vm.runInContext('({ SPR, PAL, FIG_MOODS, OUTLINE })', ctx);

test('jede Miene hat genau die Maße des Grundbilds (kein Springen beim Tausch)', () => {
  for (const [n, moods] of Object.entries(FIG_MOODS)) {
    assert.deepEqual(Object.keys(moods).sort(), ['amazed', 'blink', 'happy', 'ponder', 'thumbs']);
    for (const m of Object.keys(moods)) {
      const a = SPR[n], b = SPR[n + '_' + m];
      assert.equal(b.length, a.length, `${n}_${m} Zeilen`);
      b.forEach((r, y) => assert.equal(r.length, a[y].length, `${n}_${m} Zeile ${y}`));
      assert.equal(OUTLINE[n + '_' + m], OUTLINE[n]);
      for (const r of b) for (const c of r) assert.ok(c === '.' || PAL[c], `${n}_${m}: unbekannte Farbe ${c}`);
      assert.notEqual(b.join(''), a.join(''), `${n}_${m} unterscheidet sich`);
    }
  }
});
