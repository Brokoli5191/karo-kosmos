// Tests für public/js/merge.js – ausführen mit: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
require('../public/js/merge.js');
const { merge, clean, same, empty } = globalThis.KKMerge;

test('modes: done ODER, stars Maximum, last Maximum', () => {
  const a = { modes: { 'w1/boot': { done: true, stars: 2, last: 5 } }, updatedAt: 1 };
  const b = { modes: { 'w1/boot': { done: false, stars: 3, last: 9 }, 'w1/comic': { done: true, stars: 1, last: 2 } }, updatedAt: 2 };
  const m = merge(a, b);
  assert.deepEqual(m.modes['w1/boot'], { done: true, stars: 3, last: 9 });
  assert.deepEqual(m.modes['w1/comic'], { done: true, stars: 1, last: 2 });
});

test('parts: Booleans ODER, Listen vereinigen, Zahlen Maximum', () => {
  const a = { parts: { 'w1/labor': { a: true, mistakes: 2 }, 'w1/comic': { page: 3, solved: [2, 4] } } };
  const b = { parts: { 'w1/labor': { a: false, b: true, mistakes: 1 }, 'w1/comic': { page: 1, solved: [4, 5] } } };
  const m = merge(a, b);
  assert.deepEqual(m.parts['w1/labor'], { a: true, mistakes: 2, b: true });
  assert.deepEqual(m.parts['w1/comic'], { page: 3, solved: [2, 4, 5] });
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

test('Reset: veralteter Stand wird verworfen, neuerer bleibt', () => {
  const server = empty(100);
  const stale = { modes: { 'w1/boot': { done: true, stars: 3, last: 50 } }, updatedAt: 60 };
  const fresh = { modes: { 'w1/sorter': { done: true, stars: 2, last: 150 } }, updatedAt: 150 };
  assert.deepEqual(merge(stale, server).modes, {});
  assert.deepEqual(merge(server, stale).modes, {});
  assert.equal(merge(server, fresh).modes['w1/sorter'].stars, 2);
  assert.equal(merge(server, stale).resetAt, 100);
});

test('Merge ist idempotent und reihenfolgeunabhängig', () => {
  const a = { modes: { x: { done: true, stars: 1, last: 1 } }, parts: { p: { n: 1, l: [1] } }, updatedAt: 3 };
  const b = { modes: { y: { done: false, stars: 2, last: 4 } }, parts: { p: { n: 2, l: [2] } }, updatedAt: 4 };
  const ab = merge(a, b), ba = merge(b, a);
  assert.deepEqual(ab.modes, ba.modes);
  assert.ok(same(merge(ab, ab), ab));
  assert.ok(same({ modes: { a: 1, b: 2 } }, { modes: { b: 2, a: 1 } }));
});
