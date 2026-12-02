import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

import '../public/js/w3/physics.js';

const S = globalThis.KKSim;
const C = S.C;
const ns = s => s * 1e9;
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} ≉ ${b}`);

test('Lampe in der Zugmitte: 80 m, 83,3 / 333,3 ns, Unterschied 250 ns = γ·v·L₀/c²', () => {
  const l = S.lamp(100, .6);
  near(l.gamma, 1.25, 1e-12);
  near(l.L, 80, 1e-9);
  near(ns(l.back), 250 / 3, 1e-6);
  near(ns(l.front), 1000 / 3, 1e-6);
  near(ns(l.diff), 250, 1e-6);
  near(ns(l.diffFormula), 250, 1e-6);
  near(ns(l.trainBack), ns(l.trainFront), 1e-12);         // im Zug gleichzeitig
  near(ns(l.clockBackAtArrival), ns(l.clockFrontAtArrival), 1e-6); // Zuguhren zeigen dasselbe
  near(ns(l.clockBackAtArrival), 500 / 3, 1e-6);
});

test('Hintere Uhr geht vor: v·L₀/c² = 200 ns, Anzeigen +100 / −100 ns', () => {
  near(ns(S.clockLead(100, .6)), 200, 1e-6);
  near(ns(S.trainClock(-50, 0, .6)), 100, 1e-6);
  near(ns(S.trainClock(50, 0, .6)), -100, 1e-6);
  near(ns(S.clockLead(300, .8)), 800, 1e-6);
});

test('Profi-Check: 250 ns Bahnsteig, vordere Uhr läuft 200 ns weiter, holt genau auf', () => {
  const p = S.proCheck(100, .6);
  near(ns(p.platformGap), 250, 1e-6);
  near(ns(p.frontRuns), 200, 1e-6);
  near(ns(p.lead), 200, 1e-6);
  near(ns(p.catchUp), 0, 1e-6);
});

test('Blitz-Variante: Einstein gleichzeitig, Zweistein vorne 200 ns früher', () => {
  const b = S.bolts(100, .6);
  near(b.einstein.dist, 40, 1e-9);
  near(ns(b.einstein.recvFront - b.einstein.recvBack), 0, 1e-9);
  near(b.zweistein.dist, 50, 1e-9);
  near(ns(b.zweistein.emitBack - b.zweistein.emitFront), 200, 1e-6);
  assert.ok(b.zweistein.recvFront < b.zweistein.recvBack, 'Zweistein empfängt vorne zuerst');
  // Laufzeit herausgerechnet: Unterschied bleibt
  near(ns((b.zweistein.recvBack - b.zweistein.dist / C) - (b.zweistein.recvFront - b.zweistein.dist / C)), 200, 1e-6);
  near(ns(b.platformRecvFront), 250 / 3, 1e-6);
  near(ns(b.platformRecvBack), 1000 / 3, 1e-6);
});

test('Lorentz-Transformation hin und zurück', () => {
  const e = { t: 1.3e-7, x: 42 };
  const back = S.toPlatform(S.toTrain(e, .6), .6);
  near(back.t, e.t, 1e-18);
  near(back.x, e.x, 1e-9);
});

test('Kausalität: Beispiele der Mitschrift-Korrektur', () => {
  assert.equal(S.classify(300, .5e-6), 'space');
  near(S.simultaneousBeta(300, .5e-6), .5, 1e-12);
  assert.equal(S.classify(300, 1e-6), 'light');
  assert.equal(S.classify(300, 2e-6), 'time');
  assert.ok(Number.isNaN(S.simultaneousBeta(300, 2e-6)));
  // im IS mit v = c²Δt/Δx ist Δt′ = 0, schneller kippt die Reihenfolge
  near(S.dtIn(300, .5e-6, .5), 0, 1e-18);
  assert.ok(S.dtIn(300, .5e-6, .6) < 0);
  // zeitartig: in keinem IS (v < c) kippt die Reihenfolge
  for (const b of [0, .3, .6, .9, .99]) assert.ok(S.dtIn(300, 2e-6, b) > 0);
  // selber Ort, selbe Zeit: in jedem IS gleichzeitig
  for (const b of [0, .5, .9]) near(S.dtIn(0, 0, b), 0, 1e-18);
});

test('Zuglänge: Version 1 (80 / 200 ns / 36 / 64 m) und Version 2 (250 ns / 45 / 125 m)', () => {
  const v1 = S.lengthV1(100, .6);
  near(v1.station, 80, 1e-9);
  near(ns(v1.dtTrain), 200, 1e-6);
  near(v1.drift, 36, 1e-9);
  near(v1.sepTrain, 64, 1e-9);
  near(v1.sepTrain, v1.station / v1.gamma, 1e-9);
  const v2 = S.lengthV2(100, .6);
  near(ns(v2.dtStation), 250, 1e-6);
  near(v2.drift, 45, 1e-9);
  near(v2.sepStation, 125, 1e-9);
  near(v2.sepStation, v2.gamma * 100, 1e-9);
  // Konsistenz mit der Lorentz-Transformation
  const f1 = S.toTrain({ t: 0, x: 80 }, .6);
  near(ns(f1.t), -200, 1e-6);
  const f2 = S.toPlatform({ t: 0, x: 100 }, .6);
  near(ns(f2.t), 250, 1e-6);
  near(f2.x, 125, 1e-9);
  // Boss-Aufgabe: L₀ = 200 m ⇒ 128 m
  near(S.lengthV1(200, .6).sepTrain, 128, 1e-9);
});

test('Reihenfolge-Richter: Zufallsfälle sind konsistent und enthalten den Lichtfall', () => {
  for (let seed = 1; seed < 200; seed++) {
    const cases = S.orderCases(S.mulberry32(seed), 8);
    assert.equal(cases.length, 8);
    assert.ok(cases.some(c => c.kind === 'light'), 'Lichtfall fehlt');
    assert.ok(cases.some(c => c.kind === 'space') && cases.some(c => c.kind === 'time'));
    for (const c of cases) {
      assert.equal(S.classify(c.dx, c.dtUs * 1e-6), c.kind, JSON.stringify(c));
      if (c.kind === 'space') {
        near(S.simultaneousBeta(c.dx, c.dtUs * 1e-6), c.beta, 1e-9);
        assert.ok(c.beta > 0 && c.beta < 1);
      }
    }
  }
});

test('Sehen oder Passieren: Aussendezeiten und Urteil passen zu den Typen', () => {
  for (let seed = 1; seed < 200; seed++) {
    const rng = S.mulberry32(seed);
    for (const type of ['same', 'flip', 'seenSame']) {
      const c = S.signalCase(rng, type);
      near(c.rA - S.runNs(c.dA), c.eA, 1e-9);
      near(c.rB - S.runNs(c.dB), c.eB, 1e-9);
      if (type === 'same') assert.equal(c.verdict, 'same');
      if (type === 'seenSame') { near(c.rA, c.rB, 1e-9); assert.notEqual(c.verdict, 'same'); }
      if (type === 'flip') {
        const seenFirst = c.rA < c.rB ? 'A' : 'B';
        assert.notEqual(c.verdict, 'same');
        assert.notEqual(c.verdict, seenFirst, 'gesehen zuerst ≠ passiert zuerst');
      }
      assert.ok(c.eA >= 0 && c.eB >= 0);
    }
  }
});

test('Welt-3-Definition: 9 Modi, 3 Formeln, Spick nach Boss', () => {
  let def = null;
  vm.runInNewContext(fs.readFileSync(new URL('../public/js/w3/w3.js', import.meta.url), 'utf8'), { registerWorld: d => { def = d; } });
  assert.ok(def);
  assert.equal(def.id, 'w3');
  assert.equal(def.modes.map(m => m.id).join(','), 'comic,lamp,signal,clocks,order,length,errors,boss,spick');
  for (const m of def.modes) {
    assert.ok(m.title && m.desc && m.icon, `Modus ${m.id} unvollständig`);
    assert.equal(typeof m.stars, 'boolean');
  }
  assert.equal(def.modes.find(m => m.id === 'spick').requires, 'boss');
  assert.equal(def.formulas.map(f => f.id).join(','), 'w3-sim,w3-lead,w3-order');
  for (const f of def.formulas) {
    assert.ok(f.title && (f.tex || f.text), `Formel ${f.id} unvollständig`);
    assert.ok(def.modes.some(m => m.id === f.unlock), `Formel ${f.id}: Modus ${f.unlock} fehlt`);
  }
  assert.equal(def.formulas.find(f => f.id === 'w3-lead').tex, 'Δt = \\frac{v·L_0}{c^2}');
  assert.equal(def.formulas.find(f => f.id === 'w3-order').tex, 'Δx > c·Δt');
});

test('Welt-3-Modi registrieren sich ohne DOM', () => {
  const draw = fs.readFileSync(new URL('../public/js/w3/draw.js', import.meta.url), 'utf8');
  const files = { comic: 'comic.js', lamp: 'lamp.js', signal: 'signal.js', clocks: 'clocks.js', order: 'order.js', length: 'length.js', errors: 'errors.js', boss: 'boss.js', spick: 'spick.js' };
  for (const [id, file] of Object.entries(files)) {
    const registered = [];
    const ctx = vm.createContext({ KKSim: S, console, registerMode: (world, mode, render) => registered.push({ world, mode, render }) });
    vm.runInContext(draw, ctx);
    vm.runInContext(fs.readFileSync(new URL('../public/js/w3/' + file, import.meta.url), 'utf8'), ctx);
    assert.equal(registered.length, 1, `${file} registriert ${registered.length} Modi`);
    assert.equal(registered[0].world, 'w3');
    assert.equal(registered[0].mode, id);
    assert.equal(typeof registered[0].render, 'function');
  }
});

test('Fehlerjagd enthält alle geforderten Fehler, Merksätze im Originalwortlaut', () => {
  const src = fs.readFileSync(new URL('../public/js/w3/errors.js', import.meta.url), 'utf8');
  for (const s of [
    'Wenn 2 Ereignisse in einem IS gleichzeitig sind, dann sind sie in keinem anderen IS gleichzeitig.',
    'Sind 2 Ereignisse in einem IS nicht gleichzeitig, dann sind sie in mind. einem IS gleichzeitig.',
    'nur ein Laufzeit-Effekt',
    'Schnell genug, und Ursache und Wirkung tauschen',
    'Gleichzeitig am selben Ort kann woanders ungleichzeitig sein',
    'Die Zug-Uhren sind falsch gestellt',
    'die vordere Zuguhr vor',
    'Quer zur Bewegung wird Gleichzeitigkeit auch relativ'
  ]) assert.ok(src.includes(s), `fehlt: ${s}`);
});

test('Boss: ca. 20 % Wiederholung aus Welt 1–2', () => {
  const src = fs.readFileSync(new URL('../public/js/w3/boss.js', import.meta.url), 'utf8');
  const mcRep = (src.slice(src.indexOf('const MC'), src.indexOf('const CALC')).match(/world: 'w[12]'/g) || []).length;
  const calcRep = (src.slice(src.indexOf('const CALC'), src.indexOf('const PRO')).match(/world: 'w[12]'/g) || []).length;
  const total = 8 * 1 + 6 * 2 + 6 + 3 * 3;
  const share = (mcRep * 1 + calcRep * 2) / total;
  assert.equal(total, 35);
  assert.ok(share >= .18 && share <= .22, `Wiederholungsanteil ${share}`);
});

test('index.html lädt alle Welt-3-Dateien und das Stylesheet, Changelog 1.3.0', () => {
  const html = fs.readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  const order = ['physics.js', 'draw.js', 'w3.js', 'comic.js', 'lamp.js', 'signal.js', 'clocks.js', 'order.js', 'length.js', 'errors.js', 'boss.js', 'spick.js'];
  let last = -1;
  for (const f of order) {
    const i = html.indexOf('js/w3/' + f);
    assert.ok(i > last, `${f} fehlt oder steht an falscher Stelle`);
    last = i;
  }
  assert.ok(html.indexOf('js/w3/') > html.indexOf('js/ui.js'), 'Welt 3 muss nach ui.js laden');
  assert.ok(html.includes('css/w3.css'), 'w3.css fehlt in index.html');
  const core = fs.readFileSync(new URL('../public/js/core.js', import.meta.url), 'utf8');
  const [maj, min] = /version: '(\d+)\.(\d+)/.exec(core).slice(1).map(Number);
  assert.ok(maj > 1 || min >= 3, 'Version mindestens 1.3');
  assert.ok(core.includes("v: '1.3.0'"));
});
