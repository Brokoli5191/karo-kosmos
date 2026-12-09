// Wiederholungs-Pools (Welt 10): Kennungen, Prüfung und Rundenauswahl von KKReview – ausführen mit: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import '../public/js/review.js';

const R = globalThis.KKReview;
const W = ['w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7', 'w8', 'w9'];

const mc = (w, i) => ({ m: 'boss', q: `${w} Frage ${i}?`, opts: [{ t: 'ja', ok: true, why: 'weil' }, { t: 'nein', why: 'nicht' }, { t: 'vielleicht', why: 'nie' }] });
/** Pool je Welt: n Aufgaben, als Einträge wie in Review.entries */
function entries(sizes) {
  const out = [];
  for (const [w, n] of Object.entries(sizes)) for (let i = 0; i < n; i++) { const item = mc(w, i); out.push({ w, k: 'mcq', i, m: item.m, key: R.keyOf(w, 'mcq', item, i), item }); }
  return out;
}

test('Kennung: gleicher Inhalt gleich (Reihenfolge der Antworten egal), anderer Inhalt anders; Generator je Modus und key', () => {
  const a = mc('w1', 1), b = { ...a, opts: a.opts.slice().reverse(), hint: 'anders', task: 'egal' };
  assert.equal(R.keyOf('w1', 'mcq', a, 0), R.keyOf('w1', 'mcq', b, 5));
  assert.notEqual(R.keyOf('w1', 'mcq', a, 0), R.keyOf('w1', 'mcq', mc('w1', 2), 0));
  assert.notEqual(R.keyOf('w1', 'mcq', a, 0), R.keyOf('w2', 'mcq', a, 0));
  const g = { m: 'trainer', key: 'gamma', gen: () => ({}) };
  assert.equal(R.keyOf('w2', 'num', g, 3), 'w2:num:gen:trainer:gamma');
  assert.equal(R.keyOf('w2', 'statements', { m: 'x', t: 'A', ok: true, why: 'b' }), R.keyOf('w2', 'statements', { m: 'y', t: 'A', ok: true, why: 'anders' }));
});

test('data(): Pool-Felder weg, Original unverändert', () => {
  const item = { m: 'boss', world: 'w2', mode: 'boss', origin: 'neu', memo: 'x', q: 'Q', opts: [], hint: 'h', id: 'e1' };
  const d = R.data(item);
  assert.deepEqual(Object.keys(d).sort(), ['hint', 'id', 'opts', 'q']);
  assert.equal(item.m, 'boss');
  assert.equal(d.opts, item.opts, 'flache Kopie: dieselben Antwort-Objekte');
});

test('check(): erkennt fehlende Schlüssel, falsche Quellmodi, Generatorfehler', () => {
  assert.deepEqual(R.check('mcq', mc('w1', 0), ['boss']), []);
  assert.match(R.check('mcq', { ...mc('w1', 0), opts: [{ t: 'a', why: 'x' }, { t: 'b', why: 'y' }] }).join(), /0 richtige/);
  assert.match(R.check('mcq', mc('w1', 0), ['comic']).join(), /Quellmodus „boss“/);
  assert.match(R.check('mcq', { ...mc('w1', 0), m: undefined, mode: 'comic' }, ['boss']).join(), /„comic“/);
  assert.deepEqual(R.check('num', { m: 'a', q: 'Q', unit: 'm', answer: 2, tol: .1, solution: 'S' }), []);
  assert.match(R.check('num', { m: 'a', q: 'Q', unit: 'm', answer: NaN, solution: 'S' }).join(), /keine Zahl/);
  assert.match(R.check('num', { m: 'a', gen: () => { throw new Error('kaputt'); } }).join(), /kaputt/);
  assert.deepEqual(R.check('num', { m: 'a', gen: () => ({ q: 'Q', unit: '', answer: 1.25, rel: .01, solution: 'S', checks: [{ test: v => v === .8, msg: 'Kehrwert' }] }) }), []);
  assert.match(R.check('gap', { m: 'a', text: 'A [0] und [1]', gaps: [{ opts: ['x', 'y'], ok: 0, why: 'w' }] }).join(), /2 Lücken im Text, 1 definiert/);
  assert.match(R.check('statements', { m: 'a', t: 'T', ok: 'ja', why: 'W' }).join(), /true\/false/);
  assert.match(R.check('explain', { m: 'a', q: 'Q', id: 'e1', keys: ['nur einer'] }).join(), /Musterpunkte/);
  assert.match(R.check('order', { m: 'a', q: 'Q', steps: [{ t: 'a' }, { t: 'b' }] }).join(), /3 Schritte/);
});

test('200 Blitzrunden (9 Welten, 10 Fragen): keine Doppelten, jede Welt dabei, letzte zwei Runden gemieden', () => {
  const E = entries(Object.fromEntries(W.map((w, i) => [w, 8 + i * 2])));
  const rng = R.rngFrom(7);
  const hist = [];
  for (let r = 0; r < 200; r++) {
    const recent = new Set(hist.slice(-2).flat());
    const round = R.pickRound({ entries: E, n: 10, worlds: W, recent, rng });
    const keys = round.map(e => e.key);
    assert.equal(round.length, 10);
    assert.equal(new Set(keys).size, 10, 'keine doppelte Aufgabe');
    assert.deepEqual([...new Set(round.map(e => e.w))].sort(), W.slice().sort(), 'alle 9 Welten');
    assert.ok(keys.every(k => !recent.has(k)), `Runde ${r}: Aufgabe aus den letzten zwei Runden`);
    hist.push(keys);
  }
});

test('Runde kürzer als Weltenzahl: n verschiedene Welten; kleine Pools: Wiederholung nur, wenn nichts anderes da ist', () => {
  const E = entries(Object.fromEntries(W.map(w => [w, 6])));
  const rng = R.rngFrom(3);
  for (let r = 0; r < 100; r++) {
    const round = R.pickRound({ entries: E, n: 5, worlds: W, rng });
    assert.equal(new Set(round.map(e => e.w)).size, 5);
  }
  // eine Welt mit 12 Aufgaben, Runden zu 10: dritte Runde muss 2 aus den letzten Runden nehmen, aber nicht mehr
  const one = entries({ w1: 12 });
  const h = [];
  for (let r = 0; r < 6; r++) {
    const recent = new Set(h.slice(-2).flat());
    const round = R.pickRound({ entries: one, n: 10, worlds: ['w1'], recent, rng });
    assert.equal(new Set(round.map(e => e.key)).size, 10);
    const old = round.filter(e => recent.has(e.key)).length;
    const fresh = 12 - [...recent].length;
    assert.equal(old, Math.max(0, 10 - fresh), `Runde ${r}: so wenig Wiederholung wie möglich`);
    h.push(round.map(e => e.key));
  }
});

test('Auswahl nur aus gewählten Welten; maxPerWorld verteilt; Gewichte wirken', () => {
  const E = entries(Object.fromEntries(W.map(w => [w, 10])));
  const rng = R.rngFrom(11);
  const sel = ['w2', 'w5', 'w7'];
  for (let r = 0; r < 50; r++) {
    const round = R.pickRound({ entries: E, n: 10, worlds: sel, rng });
    assert.ok(round.every(e => sel.includes(e.w)));
    const five = R.pickRound({ entries: E, n: 5, worlds: W, maxPerWorld: 1, rng });
    assert.equal(new Set(five.map(e => e.w)).size, 5, 'Rechen-Mix: 5 verschiedene Welten');
  }
  // Welt mit hohem Gewicht kommt beim Auffüllen deutlich öfter
  let heavy = 0, light = 0;
  for (let r = 0; r < 300; r++) {
    const round = R.pickRound({ entries: E, n: 6, worlds: ['w1', 'w2'], weightWorld: w => (w === 'w1' ? 6 : 1), rng });
    heavy += round.filter(e => e.w === 'w1').length; light += round.filter(e => e.w === 'w2').length;
  }
  assert.ok(heavy > 1.6 * light, `gewichtet: ${heavy} gegen ${light}`);
  // Aufgaben-Gewicht (Fehlerheft) wirkt innerhalb der Welt
  const target = E.find(e => e.w === 'w3');
  let hits = 0;
  for (let r = 0; r < 300; r++) if (R.pickRound({ entries: E, n: 1, worlds: ['w3'], weightItem: e => (e === target ? 20 : 1), rng })[0] === target) hits++;
  assert.ok(hits > 150, `Fehlerheft-Aufgabe ${hits}/300`);
});

test('Memory: 200 Runden mit 8 eindeutigen Paaren (Formel, Bedeutung, Gruppe)', () => {
  const F = [];
  for (const w of W) for (let i = 0; i < 6; i++) F.push({ world: w, id: `${w}-f${i}`, title: `${w} Formel ${i}`, tex: `x_{${w}} = ${i}` });
  F.push({ world: 'w1', id: 'w1-g', title: 'Gamma-Faktor', tex: 'γ = \\frac{1}{\\sqrt{1 − v^2/c^2}}', memoGroup: 'gamma' });
  F.push({ world: 'w2', id: 'w2-g', title: 'Gamma-Faktor', tex: 'γ = \\frac{1}{\\sqrt{1 − v^2/c^2}}', memoGroup: 'gamma' });
  F.push({ world: 'w2', id: 'w2-same', title: 'Anders benannt', tex: 'γ =  \\frac{1}{\\sqrt{1 − v^2/c^2}}' });
  F.push({ world: 'w3', id: 'w3-no', title: 'Ohne', tex: 'a = b', memo: false });
  F.push({ world: 'w3', id: 'w3-txt', title: 'Nur Text', text: 'kein tex' });
  const cards = R.memoCards(F);
  assert.ok(!cards.some(c => c.id === 'w3-no' || c.id === 'w3-txt'));
  const rng = R.rngFrom(5);
  for (let r = 0; r < 200; r++) {
    const pairs = R.pickMemo({ cards, n: 8, worlds: W, rng });
    assert.equal(pairs.length, 8);
    assert.equal(new Set(pairs.map(c => c.nt)).size, 8, 'Formeln eindeutig');
    assert.equal(new Set(pairs.map(c => c.nl)).size, 8, 'Bedeutungen eindeutig');
    const g = pairs.filter(c => c.group).map(c => c.group);
    assert.equal(new Set(g).size, g.length, 'höchstens eine je Gruppe');
    assert.ok(new Set(pairs.map(c => c.w)).size >= 8, 'Welten verteilt');
  }
});
