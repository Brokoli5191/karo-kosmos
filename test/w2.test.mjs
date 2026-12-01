import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

import '../public/js/w2/physics.js';

const R = globalThis.KKRel;
const C = R.C;

const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} ≉ ${b}`);

test('gamma: Wertetabelle der Mitschrift', () => {
  const table = [
    [.1, 1.0050378], [.5, 1.1547005], [.6, 1.25], [.8, 5 / 3], [.866, 2],
    [.9, 2.2941573], [.95, 3.2025631], [.99, 7.0888121], [.999, 22.366272]
  ];
  for (const [b, g] of table) near(R.gammaBeta(b), g, b === .866 ? 2e-3 : 1e-4);
  near(R.gamma(0), 1);
  assert.equal(R.gamma(C), Infinity);
  assert.ok(Number.isNaN(R.gamma(1.01 * C)));
});

test('gamma: Umkehrung v(γ)', () => {
  near(R.betaFromGamma(2), Math.sqrt(3) / 2, 1e-12);
  near(R.velocityFromGamma(2), C * Math.sqrt(3) / 2, 1e-3);
  near(R.betaFromGamma(R.gammaBeta(.6)), .6, 1e-12);
});

test('Zeitdilatation und Eigenzeit', () => {
  near(R.timeDilation(2, .6), 2.5, 1e-12);
  near(R.properTime(2.5, .6), 2, 1e-12);
  near(R.timeDilation(3, .8), 5, 1e-12);
});

test('Längenkontraktion', () => {
  near(R.lengthContraction(100, .6), 80, 1e-12);
  near(R.lengthContraction(100, .8), 60, 1e-12);
  near(R.properLength(60, .8), 100, 1e-12);
});

test('Myon: klassisch, Erdsystem, Myonsystem', () => {
  const classic = R.muonFraction({ frame: 'classic' });
  const earth = R.muonFraction({ frame: 'earth' });
  const muon = R.muonFraction({ frame: 'muon' });

  near(classic.range, 659.34, .05);
  assert.ok(classic.fraction < 1e-6);
  near(earth.tau, 49.2058e-6, 1e-9);
  near(earth.range, 14747, 2);
  near(earth.fraction, .5076, 1e-3);
  near(muon.h, 447.1, .2);
  near(earth.fraction, muon.fraction, 1e-12);
});

test('Myon-Bonus bei 0,995 c', () => {
  const f = R.muonFraction({ frame: 'earth', beta: .995 });
  near(f.fraction, .219, .003);
});

test('Alltagsnäherung: Flugzeug, ISS, GPS', () => {
  const day = 86400;
  near(R.everydayDrift(250, day) * 1e9, 30.0, .2);
  near(R.everydayDrift(7660, day) * 1e9, 28.2e3, 100);
  near(R.everydayDrift(3870, day) * 1e9, 7.19e3, 10);
  near(R.everydayDrift(7660, 365.25 * day), .0103, 1e-4);
});

test('Welt-2-Definition: 10 Modi, 4 Formeln, Spick nach Boss', () => {
  let def = null;
  const ctx = { registerWorld: d => { def = d; } };
  vm.runInNewContext(fs.readFileSync(new URL('../public/js/w2/w2.js', import.meta.url), 'utf8'), ctx);
  assert.ok(def);
  assert.equal(def.id, 'w2');
  assert.equal(def.modes.length, 10);
  assert.equal(def.modes.map(m => m.id).join(','), 'comic,lightclock,gamma,derive,myon,eigenzeit,train,errors,boss,spick');
  for (const m of def.modes) {
    assert.ok(m.title && m.desc && m.icon, `Modus ${m.id} unvollständig`);
    assert.equal(typeof m.stars, 'boolean');
  }
  assert.equal(def.modes.find(m => m.id === 'spick').requires, 'boss');
  assert.equal(def.formulas.map(f => f.id).join(','), 'w2-gamma,w2-v,w2-td,w2-lc');
  for (const f of def.formulas) assert.ok(f.title && f.tex, `Formel ${f.id} unvollständig`);
});

test('Welt-2-Modi registrieren sich ohne DOM', () => {
  const files = {
    comic: 'comic.js', lightclock: 'lightclock.js', gamma: 'gamma.js', derive: 'derive.js',
    myon: 'myon.js', eigenzeit: 'eigenzeit.js', train: 'train.js', errors: 'errors.js',
    boss: 'boss.js', spick: 'spick.js'
  };
  for (const [id, file] of Object.entries(files)) {
    const registered = [];
    const code = fs.readFileSync(new URL('../public/js/w2/' + file, import.meta.url), 'utf8');
    vm.runInNewContext(code, {
      KKRel: R,
      console,
      registerMode: (world, mode, render) => registered.push({ world, mode, render })
    });
    assert.equal(registered.length, 1, `${file} registriert ${registered.length} Modi`);
    assert.equal(registered[0].world, 'w2');
    assert.equal(registered[0].mode, id);
    assert.equal(typeof registered[0].render, 'function');
  }
});

test('index.html lädt alle Welt-2-Dateien und das Stylesheet', () => {
  const html = fs.readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  for (const f of ['physics.js', 'w2.js', 'comic.js', 'lightclock.js', 'gamma.js', 'derive.js', 'myon.js', 'eigenzeit.js', 'train.js', 'errors.js', 'boss.js', 'spick.js']) {
    assert.ok(html.includes('js/w2/' + f), `${f} fehlt in index.html`);
  }
  assert.ok(html.includes('css/w2.css'), 'w2.css fehlt in index.html');
});

