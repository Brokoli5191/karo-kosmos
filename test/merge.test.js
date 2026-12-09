// Tests für public/js/merge.js – ausführen mit: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
require('../public/js/merge.js');
const { merge, clean, same, empty } = globalThis.KKMerge;
const KKMerge = globalThis.KKMerge;

test('modes: done ODER, stars Maximum, last Maximum', () => {
  const a = { modes: { 'w1/boot': { done: true, stars: 2, last: 5 } }, updatedAt: 1 };
  const b = { modes: { 'w1/boot': { done: false, stars: 3, last: 9 }, 'w1/comic': { done: true, stars: 1, last: 2 } }, updatedAt: 2 };
  const m = merge(a, b);
  assert.deepEqual(m.modes['w1/boot'], { done: true, stars: 3, last: 9 });
  assert.deepEqual(m.modes['w1/comic'], { done: true, stars: 1, last: 2 });
});

test('parts: pro Schlüssel gewinnt der neuere Zwischenstand (t), kein Vereinigen', () => {
  const a = { parts: { 'w1/labor': { a: true, mistakes: 2, t: 10 }, 'w1/comic': { page: 3, solved: [2, 4], t: 30 } } };
  const b = { parts: { 'w1/labor': { b: true, mistakes: 1, t: 20 }, 'w1/comic': { page: 1, solved: [4, 5], t: 5 }, 'w2/myon': { q: 2, t: 1 } } };
  const m = merge(a, b);
  assert.deepEqual(m.parts['w1/labor'], { b: true, mistakes: 1, t: 20 });
  assert.deepEqual(m.parts['w1/comic'], { page: 3, solved: [2, 4], t: 30 });
  assert.deepEqual(m.parts['w2/myon'], { q: 2, t: 1 });
  assert.deepEqual(merge(b, a).parts, m.parts);
});

test('parts: Abschluss { t } leert den Zwischenstand auf allen Geräten, neuer Versuch gewinnt wieder', () => {
  const server = { parts: { 'w1/boss': { pts: { a: 3, b: 2 }, t: 100 } } };
  const finished = { parts: { 'w1/boss': { t: 200 } } };
  assert.deepEqual(merge(server, finished).parts['w1/boss'], { t: 200 });
  const retry = { parts: { 'w1/boss': { pts: { a: 1 }, t: 300 } } };
  assert.deepEqual(merge(merge(server, finished), retry).parts['w1/boss'], { pts: { a: 1 }, t: 300 });
});

test('drafts: neuerer Eintrag gewinnt, alte Strings gehen nicht verloren', () => {
  const a = { drafts: { e1: { v: 'alt', t: 10 }, e2: 'nur lokal' } };
  const b = { drafts: { e1: { v: 'neu', t: 20 } } };
  const m = merge(a, b);
  assert.equal(m.drafts.e1.v, 'neu');
  assert.equal(m.drafts.e2.v, 'nur lokal');
  assert.equal(merge(b, a).drafts.e1.v, 'neu');
});

test('settings werden nicht synchronisiert', () => {
  const c = clean({ settings: { theme: 'dark' }, modes: {} });
  assert.equal('settings' in c, false);
});

test('Reset-Epoch: höhere Epoch gewinnt komplett, Gleichstand wird gemergt', () => {
  const server = { modes: { 'w1/boot': { done: true, stars: 3, last: 50 } }, epoch: 0 };
  const afterReset = { modes: { 'w1/sorter': { done: true, stars: 2, last: 10 } }, epoch: 1 };
  assert.deepEqual(merge(server, afterReset).modes, { 'w1/sorter': { done: true, stars: 2, last: 10 } });
  assert.deepEqual(merge(afterReset, server).modes, { 'w1/sorter': { done: true, stars: 2, last: 10 } });
  assert.equal(merge(server, afterReset).epoch, 1);
  const other = { modes: { 'w1/comic': { done: true, stars: 1, last: 5 } }, epoch: 1 };
  assert.deepEqual(Object.keys(merge(afterReset, other).modes).sort(), ['w1/comic', 'w1/sorter']);
});

test('resetState: mit Konto über die bekannte Server-Epoch hinaus, ohne Konto nur lokal', () => {
  assert.equal(KKMerge.resetState({ epoch: 0 }, 0, true).epoch, 1);
  assert.equal(KKMerge.resetState({ epoch: 3 }, 1, true).epoch, 3); // zweiter Offline-Reset: Epoch bleibt über dem Server
  assert.equal(KKMerge.resetState({ epoch: 2 }, 2, true).epoch, 3);
  assert.equal(KKMerge.resetState({ epoch: 2 }, 2, false).epoch, 2);
  assert.deepEqual(KKMerge.resetState({ epoch: 2, modes: { x: {} } }, 2, true).modes, {});
});

test('drafts: gleicher Zeitstempel – der Wert entscheidet, unabhängig von der Reihenfolge', () => {
  const a = { drafts: { e1: { v: 'aaa', t: 5 } } }, b = { drafts: { e1: { v: 'bbb', t: 5 } } };
  assert.deepEqual(merge(a, b).drafts, merge(b, a).drafts);
});

test('Eigenschaften: kommutativ, assoziativ, idempotent, modes nie kleiner (2000 Zufallsfälle)', () => {
  let seed = 7;
  const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
  const pick = arr => arr[Math.floor(rnd() * arr.length)];
  const gen = () => {
    const s = { modes: {}, parts: {}, drafts: {}, epoch: pick([0, 0, 1, 2]), updatedAt: Math.floor(rnd() * 100) };
    for (const k of ['w1/a', 'w1/b', 'w2/c']) {
      if (rnd() < .6) s.modes[k] = { done: rnd() < .5, stars: Math.floor(rnd() * 4), last: Math.floor(rnd() * 50) };
      if (rnd() < .6) s.parts[k] = rnd() < .3 ? { t: Math.floor(rnd() * 20) } : { i: Math.floor(rnd() * 5), l: [pick([1, 2, 3])], t: Math.floor(rnd() * 20) };
      if (rnd() < .4) s.drafts[k] = { v: pick(['x', 'y', 'z']), t: Math.floor(rnd() * 10) };
    }
    return s;
  };
  const eq = (x, y) => assert.ok(same(x, y), JSON.stringify([x, y]));
  for (let n = 0; n < 2000; n++) {
    const a = gen(), b = gen(), c = gen();
    eq(merge(a, b), merge(b, a));
    eq(merge(merge(a, b), c), merge(a, merge(b, c)));
    eq(merge(a, a), clean(a));
    const m = merge(a, b);
    for (const side of [a, b]) {
      if (side.epoch !== m.epoch) continue;
      for (const [k, v] of Object.entries(side.modes)) {
        assert.ok(m.modes[k].stars >= v.stars && (!v.done || m.modes[k].done));
      }
    }
  }
});

test('Merge ist idempotent und reihenfolgeunabhängig', () => {
  const a = { modes: { x: { done: true, stars: 1, last: 1 } }, parts: { p: { n: 1, l: [1] } }, updatedAt: 3 };
  const b = { modes: { y: { done: false, stars: 2, last: 4 } }, parts: { p: { n: 2, l: [2] } }, updatedAt: 4 };
  const ab = merge(a, b), ba = merge(b, a);
  assert.deepEqual(ab.modes, ba.modes);
  assert.ok(same(merge(ab, ab), ab));
  assert.ok(same({ modes: { a: 1, b: 2 } }, { modes: { b: 2, a: 1 } }));
});

test('erfolge: monoton – Vereinigung, frühester Zeitstempel, Reihenfolge egal', () => {
  const a = { erfolge: { ersteWelt: 50, serie10: 70 } };
  const b = { erfolge: { ersteWelt: 30, fehlerLeer: 90, kaputt: 'x', null0: 0 } };
  const m = merge(a, b);
  assert.deepEqual(m.erfolge, { ersteWelt: 30, serie10: 70, fehlerLeer: 90 });
  assert.deepEqual(merge(b, a).erfolge, m.erfolge);
  // Ein Gerät ohne Erfolge (älterer Stand) nimmt keinen weg
  assert.deepEqual(merge(m, { modes: {} }).erfolge, m.erfolge);
  assert.ok(same(merge(m, m), m));
});

test('erfolge: Reset mit höherer Epoch leert sie, gleiche Epoch bleibt monoton', () => {
  const old = { epoch: 1, erfolge: { serie10: 5 } };
  const reset = { epoch: 2, erfolge: {} };
  assert.deepEqual(merge(old, reset).erfolge, {});
  assert.deepEqual(merge({ epoch: 2, erfolge: { a: 1 } }, reset).erfolge, { a: 1 });
});
