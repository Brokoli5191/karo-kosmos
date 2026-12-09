// Fehlerheft: Erfassen, Streichen nach 2× richtig in Folge, Sync-Merge pro Eintrag – ausführen mit: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function load() {
  const mem = {};
  const window = { localStorage: { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } } };
  const ctx = vm.createContext({ console, Math, JSON, Date, window, document: {}, navigator: {} });
  for (const f of ['merge.js', 'core.js', 'fehlerheft.js']) vm.runInContext(fs.readFileSync(new URL('../public/js/' + f, import.meta.url), 'utf8'), ctx, { filename: f });
  return vm.runInContext('({ Fehlerheft, Store, KKMerge })', ctx);
}
const J = v => JSON.parse(JSON.stringify(v));

test('falsch → Eintrag mit Welt, Modus, Aufgabe; 2× auf Anhieb richtig in Folge → gestrichen', () => {
  const { Fehlerheft: F, Store } = load();
  const d = F.recipe({ q: 'Wie groß ist γ bei 0,6 c?', answer: 1.25, unit: '', checks: [{ test: () => true }], onDone() {} });
  assert.equal(d.checks, undefined, 'Funktionen und Rückrufe gehören nicht in die Bauanleitung');
  const info = { w: 'w2', m: 'gamma', k: 'numq', d, id: F.idOf('w2', 'gamma', 'numq', d) };
  F.miss(info);
  assert.equal(F.list().length, 1);
  assert.deepEqual(J(F.list()[0]).w, 'w2');
  assert.equal(F.hit(info), 'step');
  F.miss(info); // Fehler dazwischen: Serie wieder 0
  assert.equal(F.list()[0].s, 0);
  assert.equal(F.list()[0].n, 2);
  assert.equal(F.hit(info), 'step');
  assert.equal(F.hit(info), 'gone');
  assert.equal(F.list().length, 0);
  assert.equal(Store.data.fehler[info.id].x, 1, 'Grabstein bleibt für den Sync');
});

test('Zufallsaufgaben: jede gezogene Variante ist ein eigener Eintrag und kommt mit ihren Werten wieder', () => {
  const { Fehlerheft: F } = load();
  const a = F.recipe({ q: 'v = 0,6 c. γ = ?', answer: 1.25 }), b = F.recipe({ q: 'v = 0,8 c. γ = ?', answer: 5 / 3 });
  assert.notEqual(F.idOf('w2', 'gamma', 'numq', a), F.idOf('w2', 'gamma', 'numq', b));
  F.miss({ w: 'w2', m: 'gamma', k: 'numq', d: b, id: F.idOf('w2', 'gamma', 'numq', b) });
  assert.equal(F.replayable()[0].d.answer, 5 / 3);
  // Antwortreihenfolge (gemischt) ändert die Identität nicht
  const o1 = { q: 'Welches Postulat?', opts: [{ t: 'A', ok: true }, { t: 'B' }] }, o2 = { q: 'Welches Postulat?', opts: [{ t: 'B' }, { t: 'A', ok: true }] };
  assert.equal(F.idOf('w1', 'quiz', 'mcq', o1), F.idOf('w1', 'quiz', 'mcq', o2));
});

test('Spickzettel zählt nicht, Aufgaben ohne Text auch nicht', () => {
  const { Fehlerheft: F } = load();
  assert.equal(F.describe({ _fe: { k: 'mcq', d: { q: 'x' } }, _feW: 'w1', _feM: 'spick' }), null);
  assert.equal(F.describe({ _feW: 'w1', _feM: 'labor' }), null);
  assert.equal(F.describe({ _feW: 'w1', _feM: 'labor', _ask: { task: 'Stell den Regler so ein, dass …' } }).k, 'ref');
});

test('Wiederholen nimmt höchstens 10 Aufgaben, nur wiederholbare', () => {
  const { Fehlerheft: F } = load();
  for (let i = 0; i < 14; i++) { const d = { q: 'Aufgabe ' + i, opts: [{ t: 'a', ok: true }, { t: 'b' }] }; F.miss({ w: 'w1', m: 'quiz', k: 'mcq', d, id: F.idOf('w1', 'quiz', 'mcq', d) }); }
  F.miss({ w: 'w1', m: 'labor', k: 'ref', d: { q: 'Labor' }, id: 'fref' });
  const p = F.pick();
  assert.equal(p.length, 10);
  assert.ok(p.every(e => e.k === 'mcq'));
  assert.equal(new Set(p.map(e => e.id)).size, 10);
});

test('Merge: last-write-wins pro Eintrag, kommutativ', () => {
  const { KKMerge } = load();
  const a = { fehler: { f1: { t: 10, w: 'w1', m: 'x', n: 1, s: 0 }, f2: { t: 50, w: 'w2', m: 'y', n: 3, s: 1 } } };
  const b = { fehler: { f1: { t: 20, w: 'w1', m: 'x', n: 2, s: 0 }, f3: { t: 5, w: 'w3', m: 'z', n: 1, s: 0 } } };
  const ab = J(KKMerge.merge(a, b).fehler), ba = J(KKMerge.merge(b, a).fehler);
  assert.deepEqual(ab, ba);
  assert.equal(ab.f1.n, 2, 'neuerer Stand gewinnt');
  assert.deepEqual(Object.keys(ab).sort(), ['f1', 'f2', 'f3'], 'Einträge beider Geräte bleiben');
});

test('Merge: Streichen (Grabstein) gewinnt gegen älteren Stand, neuer Fehler holt den Eintrag zurück', () => {
  const { KKMerge } = load();
  const phone = { fehler: { f1: { t: 30, x: 1 } } };
  const laptop = { fehler: { f1: { t: 20, w: 'w1', m: 'x', n: 1, s: 1 } } };
  assert.equal(KKMerge.merge(phone, laptop).fehler.f1.x, 1);
  assert.equal(KKMerge.merge(laptop, phone).fehler.f1.x, 1);
  const again = { fehler: { f1: { t: 40, w: 'w1', m: 'x', n: 2, s: 0 } } };
  assert.equal(KKMerge.merge(phone, again).fehler.f1.n, 2);
  // gleicher Zeitstempel: Inhalt entscheidet, Ergebnis unabhängig von der Reihenfolge
  const p = { fehler: { f9: { t: 7, n: 1 } } }, q = { fehler: { f9: { t: 7, n: 2 } } };
  assert.deepEqual(J(KKMerge.merge(p, q).fehler), J(KKMerge.merge(q, p).fehler));
});

test('Merge: Reset (höhere Epoch) leert auch das Fehlerheft der anderen Seite; Müll fliegt raus', () => {
  const { KKMerge } = load();
  const old = { epoch: 1, fehler: { f1: { t: 10, n: 1 } } }, reset = { epoch: 2, fehler: {} };
  assert.deepEqual(J(KKMerge.merge(old, reset).fehler), {});
  const dirty = { fehler: { a: 5, b: null, c: { n: 1 }, d: { t: 'x' }, e: { t: 3, n: 1 } } };
  assert.deepEqual(Object.keys(KKMerge.clean(dirty).fehler), ['e']);
  assert.ok(!KKMerge.same({ fehler: {} }, { fehler: { e: { t: 3 } } }), 'Fehlerheft-Änderung löst Sync aus');
});

test('Textkorrekturen der Welten erreichen schon gespeicherte Einträge, ohne ID oder Speicher zu ändern', () => {
  const { Fehlerheft: F, Store } = load();
  const d = F.recipe({ q: 'Licht aus der Mitte erreicht in jedem IS beide Enden gleichzeitig?', opts: [{ t: 'ja, in jedem IS', ok: false, why: 'in jedem IS' }, { t: 'nein', ok: true }] });
  const id = F.idOf('w3', 'boss', 'mcq', d);
  F.miss({ w: 'w3', m: 'boss', k: 'mcq', d, id });
  F.correct('w3', [['in jedem IS', 'im Zug-IS'], ['', 'leer zählt nicht'], 'kein Paar']);
  const e = F.list()[0];
  assert.equal(e.id, id);
  assert.match(e.d.q, /im Zug-IS/);
  assert.equal(e.d.opts[0].t, 'ja, im Zug-IS');
  assert.equal(e.d.opts[0].why, 'im Zug-IS');
  assert.equal(e.d.opts[1].ok, true, 'Nicht-Text bleibt');
  assert.match(Store.data.fehler[id].d.q, /in jedem IS/, 'gespeichert bleibt das Original (Sync unberührt)');
  F.correct('w4', [['IS', 'XX']]);
  assert.match(F.list()[0].d.q, /Zug-IS/, 'Korrekturen gelten nur für ihre Welt');
});
