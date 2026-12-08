// Ton-Engine mit Attrappen-AudioContext: Dauer je Klasse, Drossel, Stimmenzahl, exakte Physik-Tonhöhen – ausführen mit: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function fakeAudio() {
  const log = { osc: [], src: [], gains: 0 };
  const param = v => ({ value: v, setValueAtTime(x) { this.value = x; }, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = extra => Object.assign({ connect(n) { return n || this; }, disconnect() {} }, extra);
  const c = {
    currentTime: 10, sampleRate: 8000, state: 'running', destination: node({}),
    resume: () => Promise.resolve(), suspend: () => Promise.resolve(),
    createGain() { log.gains++; return node({ gain: param(1) }); },
    createDynamicsCompressor: () => node({ threshold: param(0), knee: param(0), ratio: param(0), attack: param(0), release: param(0) }),
    createStereoPanner: () => node({ pan: param(0) }),
    createBiquadFilter: () => node({ type: '', Q: param(1), frequency: param(1000) }),
    createBuffer: (ch, n) => ({ getChannelData: () => new Float32Array(n) }),
    createOscillator() { const o = node({ type: '', frequency: param(0), start(t) { o.t0 = t; }, stop(t) { o.t1 = t; } }); log.osc.push(o); return o; },
    createBufferSource() { const s = node({ buffer: null, start(t) { s.t0 = t; }, stop(t) { s.t1 = t; } }); log.src.push(s); return s; }
  };
  return { c, log };
}

const { c, log } = fakeAudio();
const ctx = vm.createContext({ console, Math, JSON, Date, setTimeout, window: {}, document: { hidden: false } });
for (const f of ['merge.js', 'core.js', ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `w${n}/w${n}.js`)]) vm.runInContext(fs.readFileSync(new URL('../public/js/' + f, import.meta.url), 'utf8'), ctx, { filename: f });
const { Sound, Store } = vm.runInContext('({ Sound, Store })', ctx);
Store.data.settings.sound = true; Store.data.settings.soundAsked = true;
Sound._test.use(c);

test('Jeder Klang hält die Höchstdauer seiner Klasse ein', () => {
  const { REG, LIMIT } = Sound._test;
  assert.ok(Object.keys(REG).length >= 25);
  for (const n of ['w1Fringe', 'w2Tick', 'w2Geiger', 'w3Ping', 'w4Gate', 'w4Greet', 'w5Siren', 'w6Shutter', 'w7Crackle', 'w8Creak', 'w9Tick']) assert.ok(REG[n], n);
  for (const [name, def] of Object.entries(REG)) {
    if (def.hold) continue;
    for (const opts of [{}, { n: 3, level: 10, grade: 1 }, { grade: 5 }]) {
      const K = Sound._test.kit({ connect() {} }, 0, 1);
      def.fn(K, opts);
      assert.ok(K.envEnd <= LIMIT[def.cls] + 1e-9, `${name} (${def.cls}) dauert ${K.envEnd.toFixed(3)} s > ${LIMIT[def.cls]} s`);
    }
  }
});

test('UI-Klänge liegen etwa 18 dB unter dem Feedback, Fanfaren darüber', () => {
  const { LEVEL } = Sound._test;
  assert.ok(Math.abs(20 * Math.log10(LEVEL.ui / LEVEL.fb) + 18) < .01);
  assert.ok(LEVEL.fan > LEVEL.fb);
});

test('Drossel: derselbe Klang höchstens alle 60 ms; aus = stumm', () => {
  assert.equal(Sound.play('pen'), true);
  assert.equal(Sound.play('pen'), false);
  assert.equal(Sound.play('pen', { when: .07 }), true);
  Store.data.settings.sound = false;
  assert.equal(Sound.play('bell'), false);
  Store.data.settings.sound = true;
});

test('Physik-Klänge ohne Zufallsvariation, Variation bei UI höchstens ±3 %', () => {
  Sound.register('_probe', (K, o) => K.tone(o.f, 0, .05, { type: 'sine' }), { cls: 'phys', vary: false });
  for (let i = 0; i < 5; i++) { log.osc.length = 0; Sound.play('_probe', { f: 523.25, when: i }); assert.equal(log.osc[0].frequency.value, 523.25); }
  Sound.register('_probe2', (K, o) => K.tone(1000, 0, .05, { type: 'sine' }), { cls: 'ui' });
  for (let i = 0; i < 20; i++) { log.osc.length = 0; Sound.play('_probe2', { when: 10 + i }); const f = log.osc[0].frequency.value; assert.ok(f >= 970 && f <= 1030, String(f)); }
});

test('Physik-Klänge: exakte Tonhöhe ohne Zufall (Lichtuhr, Ping, Gruß, Kepler)', () => {
  const { REG } = Sound._test;
  for (const n of ['w1Fringe', 'w1Arrive', 'w2Tick', 'w3Ping', 'w4Greet', 'w9Tick', 'w5Siren']) assert.equal(REG[n].vary, false, n);
});

test('Stimmen: höchstens 6 gleichzeitig', () => {
  for (let i = 0; i < 12; i++) Sound.play('bell', { when: 20 + i * .1 });
  assert.ok(Sound._test.voices() <= 6, String(Sound._test.voices()));
});

test('2.0: Physik-Klänge ohne Drossel, ohne Tonart-Quantisierung und ohne Varianten', () => {
  Sound.register('_phys', K => K.tone(440, 0, .03, { type: 'sine' }), { cls: 'phys', tonal: true, variants: 3 });
  const def = Sound._test.REG._phys;
  assert.equal(def.tonal, false); assert.equal(def.variants, 0); assert.equal(def.vary, false);
  // zwei gleichzeitige Ankünfte (Boot-Rennen bei v = 0) müssen beide klingen
  assert.equal(Sound.play('_phys', { when: 40 }), true);
  assert.equal(Sound.play('_phys', { when: 40 }), true);
});

test('2.0: Sound.cancel bricht vorgeplante Stimmen eines Klangs ab', () => {
  Sound.register('_tick', K => K.tone(880, 0, .02, { type: 'sine' }), { cls: 'phys' });
  for (let i = 0; i < 3; i++) Sound.play('_tick', { when: 50 + i * .5 });
  assert.ok(Sound.cancel('_tick') >= 1);
  assert.equal(Sound.cancel('_tick'), 0);
});
