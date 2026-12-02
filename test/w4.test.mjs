import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

import '../public/js/w2/physics.js';
import '../public/js/w4/physics.js';

const L = globalThis.KKLink;
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} ≉ ${b}`);

test('Garage: Längen in beiden Systemen', () => {
  const G = L.garage({ Lg: 4, Lc: 5, beta: .8 });
  near(G.gamma, 5 / 3, 1e-12);
  near(G.carLen, 3, 1e-12);
  near(G.garLen, 2.4, 1e-12);
  assert.equal(G.fitsGarageFrame, true);
  assert.equal(G.fitsCarFrame, false);
});

test('Garage: E1 vor E2 im Garagensystem, E2 vor E1 im Autosystem', () => {
  const G = L.garage();
  near(G.dt * 1e9, 4.1667, 1e-3);           // ≈ 4,2 ns
  near(G.cdt, 1.25, 1e-9);                  // c·Δt = 1,25 m
  near(G.dx, 4, 1e-12);
  near(G.dtCar * 1e9, -10.8333, 1e-3);      // E2 10,8 ns vor E1
  near(-G.dtCar, (5 - 2.4) / (.8 * 3e8), 1e-15); // Gegenprobe
  assert.equal(G.spacelike, true);
  assert.equal(G.flipped, true);
  near(G.bothClosed * 1e9, 4.1667, 1e-3);
});

test('Garage: Zeitstempel und Orte der Ereignisse', () => {
  const G = L.garage();
  near(G.garageFrame.E1.t * 1e9, 12.5, 1e-6);
  near(G.garageFrame.E2.t * 1e9, 16.6667, 1e-3);
  near(G.carFrame.E1.x, 0, 1e-9);           // Heck
  near(G.carFrame.E2.x, 5, 1e-9);           // Front
  near(G.carFrame.E1.t * 1e9, 20.8333, 1e-3);
  near(G.carFrame.E2.t * 1e9, 10, 1e-6);
  // Uhren: Was eine Uhr bei einem Ereignis zeigt, ist in beiden Systemen gleich.
  near(G.garageClockAtCarTime(0, G.carFrame.E1.t), G.garageFrame.E1.t, 1e-15);
  near(G.garageClockAtCarTime(4, G.carFrame.E2.t), G.garageFrame.E2.t, 1e-15);
  near(G.carClockAtGarageTime(0, G.garageFrame.E1.t), G.carFrame.E1.t, 1e-15);
  near(G.carClockAtGarageTime(5, G.garageFrame.E2.t), G.carFrame.E2.t, 1e-15);
});

test('Garage: Mindestgeschwindigkeit 0,6 c', () => {
  const G = L.garage();
  near(G.gammaMin, 1.25, 1e-12);
  near(G.betaMin, .6, 1e-12);
  near(L.garage({ beta: .6 }).dt, 0, 1e-18);
  assert.ok(L.garage({ beta: .5 }).dt < 0);
});

test('Sternreise: 8 Lj mit 0,8 c', () => {
  const T = L.trip({ L0: 8, beta: .8 });
  near(T.tEarth, 10, 1e-12);
  near(T.tau, 6, 1e-12);
  near(T.sShip, 4.8, 1e-12);
  near(T.tauShip, 6, 1e-12);
  near(T.earthNowShip, 3.6, 1e-12);
  near(T.lead, 6.4, 1e-12);
  near(T.starClock, 10, 1e-12);
  // allgemein: τ/γ + β·L0 = L0/β
  for (const [l, b] of [[4, .6], [12, .96], [3, .5]]) {
    const t = L.trip({ L0: l, beta: b });
    near(t.starClock, t.tEarth, 1e-9);
  }
});

test('Zwillinge: 20 Jahre gegen 12 Jahre, Bilanz aus Zweisteins Sicht', () => {
  const W = L.twins({ L0: 8, beta: .8 });
  near(W.tEarth, 20, 1e-12);
  near(W.tau, 12, 1e-12);
  near(W.diff, 8, 1e-12);
  near(W.diffFormula, 8, 1e-12);
  near(W.legEarthSeen, 3.6, 1e-12);
  near(W.jump, 12.8, 1e-12);
  near(W.nowAfter, 16.4, 1e-12);
  near(W.balance, 20, 1e-12);
  const s = L.twinState({ L0: 8, beta: .8 }, 10);
  near(s.x, 8, 1e-12);
  near(s.tau, 6, 1e-12);
});

test('Geburtstagsgrüße: 2 + 18 = 20 und 6 + 6 = 12', () => {
  const G = L.greetings({ L0: 8, beta: .8 });
  near(G.k, 3, 1e-12);
  assert.equal(G.toZweistein.length, 20);
  assert.equal(G.zweisteinOut, 2);
  assert.equal(G.zweisteinBack, 18);
  assert.equal(G.toEinstein.length, 12);
  near(G.seeTurn, 18, 1e-12);
  assert.equal(G.einsteinBefore, 6);
  assert.equal(G.einsteinAfter, 6);
  assert.equal(G.receivedByEinstein(20), 12);
  assert.equal(G.receivedByZweistein(20), 20);
  assert.equal(G.receivedByEinstein(17.9), 5);
});

test('Station: Stationsuhr misst die Eigenzeit', () => {
  const S = L.station({ L0: 300, beta: .6 });
  near(S.lenStation, 240, 1e-9);
  near(S.tStation * 1e9, 1333.333, 1e-2);
  near(S.tShip * 1e9, 1666.667, 1e-2);
  near(S.check, S.tStation, 1e-18);
});

test('Welt-4-Definition: 9 Modi, 3 Formeln, Spick nach Boss', () => {
  let def = null;
  vm.runInNewContext(fs.readFileSync(new URL('../public/js/w4/w4.js', import.meta.url), 'utf8'), { registerWorld: d => { def = d; } });
  assert.ok(def);
  assert.equal(def.id, 'w4');
  assert.equal(def.modes.map(m => m.id).join(','), 'comic,rezept,garage,raumschiff,zwillinge,gericht,errors,boss,spick');
  for (const m of def.modes) {
    assert.ok(m.title && m.desc && m.icon, `Modus ${m.id} unvollständig`);
    assert.equal(typeof m.stars, 'boolean');
  }
  assert.equal(def.modes.find(m => m.id === 'spick').requires, 'boss');
  assert.equal(def.formulas.map(f => f.id).join(','), 'w4-reise,w4-zwillinge,w4-sprung');
  for (const f of def.formulas) {
    assert.ok(f.title && f.tex, `Formel ${f.id} unvollständig`);
    assert.ok(def.modes.some(m => m.id === f.unlock), `Formel ${f.id}: Modus ${f.unlock} fehlt`);
  }
});

test('Welt-4-Modi registrieren sich ohne DOM', () => {
  const files = {
    comic: 'comic.js', rezept: 'rezept.js', garage: 'garage.js', raumschiff: 'raumschiff.js',
    zwillinge: 'zwillinge.js', gericht: 'gericht.js', errors: 'errors.js', boss: 'boss.js', spick: 'spick.js'
  };
  for (const [id, file] of Object.entries(files)) {
    const registered = [];
    const code = fs.readFileSync(new URL('../public/js/w4/' + file, import.meta.url), 'utf8');
    vm.runInNewContext(code, {
      KKLink: L, KKRel: globalThis.KKRel, console,
      registerMode: (world, mode, render) => registered.push({ world, mode, render })
    });
    assert.equal(registered.length, 1, `${file} registriert ${registered.length} Modi`);
    assert.equal(registered[0].world, 'w4');
    assert.equal(registered[0].mode, id);
    assert.equal(typeof registered[0].render, 'function');
  }
});

test('index.html lädt alle Welt-4-Dateien und das Stylesheet', () => {
  const html = fs.readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  for (const f of ['physics.js', 'w4.js', 'comic.js', 'rezept.js', 'garage.js', 'raumschiff.js', 'zwillinge.js', 'gericht.js', 'errors.js', 'boss.js', 'spick.js']) {
    assert.ok(html.includes('js/w4/' + f), `${f} fehlt in index.html`);
  }
  assert.ok(html.includes('css/w4.css'), 'w4.css fehlt in index.html');
});

test('Version mindestens 1.4 mit Changelog-Eintrag 1.4.0', () => {
  const core = fs.readFileSync(new URL('../public/js/core.js', import.meta.url), 'utf8');
  const [maj, min] = /version: '(\d+)\.(\d+)/.exec(core).slice(1).map(Number);
  assert.ok(maj > 1 || min >= 4, 'Version mindestens 1.4');
  assert.match(core, /v: '1\.4\.0'/);
});
