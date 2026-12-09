import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

import '../public/js/w2/physics.js';
import '../public/js/w4/physics.js';

const L = globalThis.KKLink;
const read = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');

/* Welt 4 im vm-Kontext (mit Stubs für Fehlerheft, Particles, Fx, Sound), um Anmeldungen zu prüfen */
function loadWorld(extra = {}) {
  const ctx = vm.createContext(Object.assign({ console, Math, JSON, Date, window: {}, document: {} }, extra));
  for (const f of ['merge.js', 'core.js', 'ui.js', 'w2/physics.js', 'w4/physics.js', 'w4/w4.js', 'w4/comic.js', 'w4/rezept.js', 'w4/garage.js', 'w4/raumschiff.js', 'w4/zwillinge.js', 'w4/gericht.js', 'w4/errors.js', 'w4/boss.js', 'w4/spick.js']) {
    vm.runInContext(read('../public/js/' + f), ctx, { filename: f });
  }
  return ctx;
}

test('w4-02: Ablenker in A1 behauptet nicht mehr, kein Signal sei genau so schnell wie Licht', () => {
  const W = loadWorld();
  const B = vm.runInContext('W4', W).data.boss;
  const t = B.MC[0].opts.map(o => o.t).join(' | ');
  assert.doesNotMatch(t, /auch nicht genau so schnell/);
  assert.match(t, /Kein Signal kann schneller als das Licht sein, und kein Körper mit Masse erreicht je die Lichtgeschwindigkeit\./);
  assert.equal(B.MC[0].opts.filter(o => o.ok).length, 1);
});

test('w4-04/05: Lösungswege der Schularbeit B3 und B5 beginnen mit dem Ansatz', () => {
  const W = loadWorld();
  const B = vm.runInContext('W4', W).data.boss;
  const b3 = B.CALC.find(c => c.answer === 16), b5 = B.CALC.find(c => c.answer === 6);
  assert.match(b3.solution, /^\$t_\{Erde\} = 12\/0,6 = 20\$ J/);
  assert.match(b5.solution, /^\$t_\{Erde\} = 2·6\/0,8 = 15\$ J/);
  assert.match(b5.solution, /15 − 9 = 6\$ J/);
  // Zahlen stimmen
  assert.ok(Math.abs(L.trip({ L0: 12, beta: .6 }).tau - 16) < 1e-12);
  assert.ok(Math.abs(L.twins({ L0: 6, beta: .8 }).diff - 6) < 1e-12);
  // Antwortschlüssel unverändert
  assert.equal(b3.tol, .2); assert.equal(b5.tol, .1);
});

test('w4-03: Schularbeit zählt Fehlversuche sofort (liveMiss), speichert und nutzt sie für die Punkte', () => {
  const src = read('../public/js/w4/boss.js');
  assert.equal((src.match(/liveMiss\(card, addMiss\(key\)\)/g) || []).length, 3, 'A, B und C');
  assert.match(src, /miss: Object\.assign\(\{\}, miss\)/);
  assert.match(src, /sv\.miss/);
  assert.doesNotMatch(src, /\(first, mis\) => t\.setPts\(mis/);
  assert.equal((src.match(/missOf\(key\)/g) || []).length >= 4, true);
});

test('w4-06: Rezept-Vorlage Sternreise ist als Standardbeispiel gekennzeichnet', () => {
  const src = read('../public/js/w4/rezept.js');
  assert.match(src, /key: 'trip', title: 'Sternreise', std: true,/);
  assert.equal((src.match(/std: true/g) || []).length, 3);
});

test('w4-01: Alle Grüße an Einstein und Zweistein erklingen (Toleranz wie im Zähler)', () => {
  const src = read('../public/js/w4/zwillinge.js');
  assert.match(src, /g\.recvEarthTime > prevT \+ 1e-9 && g\.recvEarthTime <= T \+ 1e-9/);
  // Original-Schleife bei 60 Bildern/s nachgebaut
  for (const [Lj, b] of [[8, .8], [6, .8], [3.5, .28], [12, .6]]) {
    const tw = L.twins({ L0: Lj, beta: b }), gr = L.greetings({ L0: Lj, beta: b });
    let T = 0, nE = 0, nZ = 0;
    while (T < tw.tEarth) {
      const prev = T, nt = T + 1 / 60;
      T = Math.min(tw.tEarth, nt);
      for (const g of gr.toEinstein) if (g.recvEarthTime > prev + 1e-9 && g.recvEarthTime <= T + 1e-9) nE++;
      for (const g of gr.toZweistein) if (g.recvEarthTime > prev + 1e-9 && g.recvEarthTime <= T + 1e-9) nZ++;
    }
    assert.equal(nE, gr.toEinstein.length, `Einstein ${Lj} Lj ${b} c`);
    assert.equal(nZ, gr.toZweistein.length, `Zweistein ${Lj} Lj ${b} c`);
  }
});

test('Welt 4 meldet Ambient, Themen-Feier und Fehlerheft-Korrekturen an', () => {
  const defs = {}, calls = [], worlds = {}, cel = {};
  const Particles = { define: (n, d) => { defs[n] = d; }, worlds, burst() { return 0; } };
  const W = loadWorld({ Particles, Fx: { celebrations: cel }, Fehlerheft: { correct: (w, p) => calls.push([w, p]) } });
  assert.equal(worlds.w4.type, 'w4flake');
  assert.ok(worlds.w4.rate > 0 && worlds.w4.rate <= 4);
  for (const n of ['w4flake', 'w4cake']) assert.ok(defs[n].spawn && defs[n].step && defs[n].draw, n);
  assert.equal(typeof cel.w4, 'function');
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0], 'w4');
  assert.equal(calls[0][1].length, 3);
  const B = vm.runInContext('W4', W).data.boss;
  const texts = [B.MC[0].opts[2].t, B.CALC.find(c => c.answer === 16).solution, B.CALC.find(c => c.answer === 6).solution];
  calls[0][1].forEach(([alt, neu], i) => { assert.notEqual(alt, neu); assert.equal(neu, texts[i]); });
  // Kuchen-Feier dauert höchstens ≈ 1,2 s
  const p = { x: 100, y: 100, t: 0, life: 1 };
  defs.w4cake.spawn(p, {});
  assert.ok(p.life <= 1.2);
});

test('P1-1: Alle Modi zählen Fehlversuche sofort (liveMiss) und nicht erst beim Lösen', () => {
  for (const f of ['comic', 'errors', 'garage', 'gericht', 'raumschiff', 'rezept', 'zwillinge', 'boss']) {
    const src = read(`../public/js/w4/${f}.js`);
    assert.match(src, /liveMiss\(/, f);
    // kein Zählen der Fehler im onDone der Standardkarten mehr
    assert.doesNotMatch(src, /onDone: \((?:first|f), m\) =>/, f);
    assert.doesNotMatch(src, /mistakes \+= m\b/, f);
  }
});
