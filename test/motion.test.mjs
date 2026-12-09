// Motion-Tokens: CSS (base.css) und JS (Motion.T) sind dieselben Zahlen – ausführen mit: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const css = fs.readFileSync(new URL('../public/css/base.css', import.meta.url), 'utf8');

function loadMotion() {
  const ctx = vm.createContext({ console, Math, JSON, Date });
  vm.runInContext(fs.readFileSync(new URL('../public/js/motion.js', import.meta.url), 'utf8'), ctx, { filename: 'motion.js' });
  return vm.runInContext('({ Motion })', ctx).Motion;
}

test('Dauer-Tokens: --dur-* in base.css = Motion.T', () => {
  const Motion = loadMotion();
  const found = {};
  for (const m of css.matchAll(/--dur-(xs|s|m|l|xl):\s*(\d+)ms/g)) if (!(m[1] in found)) found[m[1]] = +m[2];
  assert.deepEqual(found, { ...Motion.T }, 'CSS und JS weichen ab');
  const keys = Object.keys(Motion.T);
  for (let i = 1; i < keys.length; i++) assert.ok(Motion.T[keys[i]] > Motion.T[keys[i - 1]], 'Tokens aufsteigend');
  assert.ok(Motion.T.xl <= 600, 'kein Effekt länger als 600 ms');
});

test('Easing-Tokens und Sprite-fps sind definiert', () => {
  for (const t of ['--ease-out', '--ease-in', '--ease-spring', '--ease-paper', '--spr-fps']) assert.match(css, new RegExp(t + ':'), t + ' fehlt');
});

test('Pixel-Bewegungen laufen in ganzen Sprite-Pixeln (kk-jump/hop/trip/bob nutzen var(--u))', () => {
  const part = /^(0|var\(--u\)|calc\(var\(--u\) \* -?\d+\))$/;
  for (const k of ['kk-jump', 'kk-hop', 'kk-trip', 'kk-bob', 'kk-rattle']) {
    const i = css.indexOf('@keyframes ' + k + ' ');
    assert.ok(i >= 0, k + ' fehlt');
    let d = 0, j = css.indexOf('{', i);
    const from = j;
    for (; j < css.length; j++) { if (css[j] === '{') d++; else if (css[j] === '}' && --d === 0) break; }
    const vals = [...css.slice(from, j).matchAll(/translate:\s*([^;]+);/g)].map(x => x[1].trim());
    assert.ok(vals.length, k + ' ohne translate');
    for (const v of vals) {
      const parts = v.match(/calc\(var\(--u\) \* -?\d+(?:\.\d+)?\)|var\(--u\)|\S+/g) || [];
      assert.ok(parts.length >= 1 && parts.length <= 2 && parts.join(' ') === v.replace(/\s+/g, ' '), `${k}: ${v} unlesbar`);
      for (const q of parts) assert.match(q, part, `${k}: ${q} ist kein ganzes Vielfaches von --u`);
    }
  }
});
