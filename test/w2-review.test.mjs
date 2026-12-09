import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

/* Aufgaben-Pool der Welt 2 für die Wiederholungswelt (Welt 10): Kern, UI-Bausteine, review.js und alle Welt-2-Dateien im vm-Kontext */
const W2_FILES = ['physics.js', 'w2.js', 'comic.js', 'lightclock.js', 'gamma.js', 'derive.js', 'myon.js', 'eigenzeit.js', 'train.js', 'errors.js', 'boss.js', 'spick.js'];
const read = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const ctx = vm.createContext({ console, Math, JSON, Date, window: {}, document: {} });
for (const f of ['../public/js/merge.js', '../public/js/core.js', '../public/js/ui.js', '../public/js/review.js', ...W2_FILES.map(f => '../public/js/w2/' + f)]) {
  vm.runInContext(read(f), ctx, { filename: f });
}
const run = s => vm.runInContext(s, ctx);
const KKReview = run('KKReview'), Review = run('Review'), W2Q = run('W2Q'), plain = run('plain');
const P = Review.POOLS.w2;
const MODES = run('WORLDS').w2.modes.map(m => m.id);
const items = k => P[k].map(e => e.item);
const isGen = x => typeof x.gen === 'function';

test('Pool: Mengen wie im Briefing, Herleitungen für Teil C', () => {
  assert.ok(P, 'Welt 2 meldet keinen Pool');
  assert.ok(P.mcq.length >= 8, `nur ${P.mcq.length} mcq`);
  assert.ok(P.num.length >= 2 && P.num.some(e => isGen(e.item)), 'num: mindestens 2, davon ein Generator');
  const st = items('statements');
  assert.ok(st.length >= 8 && st.length <= 16, `${st.length} Aussagen`);
  assert.ok(st.filter(s => s.ok).length >= 3 && st.filter(s => !s.ok).length >= 3, 'Aussagen unausgewogen');
  assert.ok(P.explain.length >= 1);
  assert.ok(items('order').some(o => o.derivation), 'keine Herleitung mit derivation: true');
});

test('Pool: jede Aufgabe besteht KKReview.check, Generatoren 30-mal', () => {
  for (const k of KKReview.KINDS) for (const e of P[k]) {
    const n = k === 'num' && isGen(e.item) ? 30 : 1;
    for (let r = 0; r < n; r++) { const bad = [...KKReview.check(k, e.item, MODES)]; assert.equal(bad.length, 0, `${k} #${e.i} (${e.m}): ${bad.join('; ')}`); }
  }
  const keys = KKReview.KINDS.flatMap(k => P[k].map(e => e.key));
  assert.equal(new Set(keys).size, keys.length, 'doppelte Kennung im Pool');
});

test('Pool: kein Stoff aus Welt 1 (Wiederholungsteil der Schularbeit), Bonus bleibt im Modus', () => {
  for (const k of KKReview.KINDS) for (const x of items(k)) assert.ok(!x.world || x.world === 'w2', `${k}: ${x.q || x.t}`);
  const { ORDERS } = W2Q.derive;
  assert.ok(!items('order').includes(ORDERS.find(O => O.key === 'lf')), 'Bonus Lorentz-FitzGerald im Pool');
  // Dieselbe Herleitung steckt auch in der Schularbeit (Teil C): im Pool nur einmal, aus dem Herleitungs-Modus
  assert.equal(items('order').filter(o => /Δt''/.test(o.q)).length, 1);
  assert.ok(items('order').every(o => o.m === 'derive'));
});

test('Keine Kopie: Pool-Aufgaben sind dieselben Objekte wie in den Modi', () => {
  const { MC, CALC, EXPLAIN } = W2Q.boss;
  const src = new Set([
    ...MC, ...CALC, ...EXPLAIN,
    ...W2Q.comic.PANELS.filter(p => p.q).map(p => p.q),
    ...W2Q.gamma.TASKS, ...W2Q.myon.QUESTIONS,
    ...W2Q.derive.ORDERS, ...W2Q.derive.GAP_SENTENCES,
    ...W2Q.errors.ITEMS.map(I => I.reason)
  ]);
  for (const k of ['mcq', 'num', 'order', 'gap', 'explain']) {
    for (const x of items(k)) if (!isGen(x)) assert.ok(src.has(x), `${k}: „${plain(x.q || x.text).slice(0, 60)}“ ist eine Kopie`);
  }
  // Aussagen: Texte und Begründungen kommen wörtlich aus der Fehlerjagd
  const { ITEMS, LINE_OK, STATEMENTS } = W2Q.errors;
  assert.deepEqual(items('statements'), STATEMENTS);
  for (const s of STATEMENTS) {
    const k = ITEMS.findIndex(I => I.lines.includes(s.t));
    assert.ok(k >= 0, `Aussage „${s.t}“ steht in keiner Karte`);
    const i = ITEMS[k].lines.indexOf(s.t);
    assert.equal(s.ok, i !== ITEMS[k].wrong, `„${s.t}“: falscher Schlüssel`);
    assert.equal(s.why, s.ok ? LINE_OK[k][i] : ITEMS[k].reason.opts.find(o => o.ok).t);
    assert.match(plain(s.why), /^[^.!?]+[.!?]$/, `„${s.why}“ ist nicht genau ein Satz`);
  }
});

test('Generatoren: dieselben Fälle wie der Eigenzeit-Detektiv, Fallbeschreibung im Fragetext, neue Zahlen', () => {
  const gens = P.num.filter(e => isGen(e.item));
  const { SCENARIOS, POOL_KEYS } = W2Q.eigenzeit;
  assert.equal(gens.length, SCENARIOS.length);
  assert.deepEqual(gens.map(e => e.item.key), POOL_KEYS);
  gens.forEach(e => {
    const seen = new Set();
    for (let r = 0; r < 40; r++) {
      const d = e.item.gen();
      seen.add(d.q + '|' + d.answer);
      assert.equal(e.item.m, 'eigenzeit');
      assert.ok(d.tol > 0 && d.tol < Math.abs(d.answer), `${e.item.key}: tol ${d.tol} zu ${d.answer}`);
      assert.ok(/\$/.test(d.q) && d.q.split('?').length >= 2, `${e.item.key}: Frage ohne Fall`);
      assert.ok(Array.isArray(d.checks) && d.checks.length >= 1);
    }
    assert.ok(seen.size >= 3, `${e.item.key}: nur ${seen.size} Varianten`);
  });
});

test('Formel-Memory: gemeinsame Gruppen mit Welt 1 und Welt 4', () => {
  const f = Object.fromEntries(run('WORLDS').w2.formulas.map(x => [x.id, x]));
  assert.equal(f['w2-gamma'].memoGroup, 'gamma');
  assert.equal(f['w2-td'].memoGroup, 'zeitdilatation');
  assert.equal(f['w2-lc'].memoGroup, 'laengenkontraktion');
  const cards = KKReview.memoCards(run('allFormulas()').filter(x => x.world === 'w2'));
  assert.ok(cards.length >= 3, `nur ${cards.length} Formeln fürs Memory`);
  assert.equal(new Set(cards.map(c => c.nl)).size, cards.length, 'zwei Formeln mit derselben Bedeutung');
});
