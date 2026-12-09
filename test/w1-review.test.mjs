import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

/* ---------- Welt 1 mit Wiederholungs-Pool (review.js) und Fehlerheft im VM, Ladereihenfolge wie in index.html ---------- */
const W1_FILES = ['w1.js', 'comic.js', 'boot.js', 'labor.js', 'puzzle.js', 'sorter.js', 'boss.js', 'spick.js'];
const ctx = vm.createContext({ console, window: {}, setTimeout, clearTimeout, performance: { now: () => 0 } });
ctx.globalThis = ctx;
for (const f of ['core.js', 'sprites.js', 'ui.js', 'fehlerheft.js', 'review.js', ...W1_FILES.map(f => 'w1/' + f)]) {
  vm.runInContext(fs.readFileSync(new URL('../public/js/' + f, import.meta.url), 'utf8'), ctx, { filename: f });
}
const get = expr => vm.runInContext(expr, ctx);
const Q = get('W1Q'), P = get('Review.POOLS.w1'), K = get('KKReview'), FH = get('Fehlerheft');
const items = k => P[k].map(e => e.item);
const MODES = get('WORLDS.w1.modes').map(m => m.id);

test('Pool Welt 1: Mengen je Art, Aussagen ausgewogen, alle Herleitungen für Teil C', () => {
  const n = Object.fromEntries(K.KINDS.map(k => [k, P[k].length]));
  assert.deepEqual(n, { mcq: 12, num: 7, order: 4, gap: 6, statements: 16, explain: 3 });
  const st = items('statements');
  assert.equal(st.filter(s => s.ok === true).length, 10);
  assert.equal(st.filter(s => s.ok === false).length, 6);
  assert.ok(items('order').every(o => o.derivation === true), 'jede order-Aufgabe ist eine Herleitung');
  for (const k of ['mcq', 'num', 'gap', 'statements', 'explain']) assert.ok(items(k).every(x => !x.derivation), k + ' mit derivation');
});

test('Pool Welt 1: jede Aufgabe besteht KKReview.check, Quellmodus aus Welt 1, keine doppelte Kennung', () => {
  for (const k of K.KINDS) {
    const keys = new Set();
    for (const e of P[k]) {
      assert.deepEqual([...K.check(k, e.item, MODES)], [], `${k} #${e.i}`);
      assert.ok(MODES.includes(e.m) && e.m !== 'spick' && e.m !== 'boss', `${k} #${e.i}: Quellmodus ${e.m}`);
      assert.ok(!keys.has(e.key), `${k} #${e.i} doppelt`);
      keys.add(e.key);
    }
  }
});

test('Keine Kopie: der Pool verweist auf dieselben Objekte wie die Modi', () => {
  const same = (a, b, what) => { assert.equal(a.length, b.length, what); a.forEach((x, i) => assert.equal(x, b[i], `${what} #${i}`)); };
  const mcq = items('mcq');
  const follow = Q.boot.MISSIONS.filter(M => M.follow).map(M => M.follow);
  same(mcq.filter(x => x.m === 'boot'), follow, 'Boot-Zusatzfrage');
  same(mcq.filter(x => x.m === 'labor'), [Q.labor.Q_SPLIT, Q.labor.Q_BRIGHT, Q.labor.Q_DARK], 'Labor-MC');
  same(mcq.filter(x => x.mode), Q.boss.MC, 'Schularbeit Teil A');
  same(items('num'), [Q.labor.Q_LASER, ...Q.boss.CALC], 'Rechnen');
  same(items('order'), [...Q.puzzle.DERIV, Q.boss.DER_Q], 'Herleitungen');
  same(items('gap'), Q.puzzle.GAPS, 'Lückentext');
  same(items('statements'), Q.sorter.STATEMENTS, 'Aussagen');
  same(items('explain'), Q.boss.EXPLAIN, 'Teil D');
  // Comic: nur die Raumschiff-Frage (die übrigen bauen auf Bild und Bildtext auf)
  const comic = mcq.filter(x => x.m === 'comic');
  assert.equal(comic.length, 1);
  assert.match(comic[0].q, /^Ein Raumschiff fliegt mit \$0\{,\}5\\,c\$ auf dich zu/);
  // Inhalte hängen an den Quell-Arrays (Schritte, Lücken, Texte der Sortierkarten)
  Q.puzzle.DERIV.forEach((d, i) => { assert.equal(d.steps, Q.puzzle.ORDERS[i].steps); assert.equal(d.q, Q.puzzle.ORDER_Q[Q.puzzle.ORDERS[i].key]); assert.equal(d.task, Q.puzzle.ORDER_TASK[Q.puzzle.ORDERS[i].key]); });
  assert.equal(Q.boss.DER_Q.steps, Q.puzzle.ORDERS.find(o => o.key === 'laengs').steps);
  Q.puzzle.GAPS.forEach((g, i) => { assert.equal(g.gaps, Q.puzzle.GAP_SENTENCES[i].gaps); assert.equal(g.text, Q.puzzle.GAP_SENTENCES[i].text); assert.equal(g.task, Q.puzzle.GAP_SCENE); });
  Q.sorter.STATEMENTS.forEach((s, i) => {
    const C = Q.sorter.CARDS[i];
    assert.equal(s.t, C.t);
    assert.equal(s.ok, C.cat !== 'f');
    assert.equal(s.why, C.cat === 'f' ? C.no : C.ex, 'Begründung wörtlich: Korrektur bzw. Erklärung der Karte');
    assert.ok(!s.origin, 'keine neuen Texte nötig');
  });
});

test('Modi bauen ihre Karten aus denselben Daten (Quelltext)', () => {
  const src = f => fs.readFileSync(new URL('../public/js/w1/' + f, import.meta.url), 'utf8');
  for (const q of ['Q_SPLIT', 'Q_BRIGHT', 'Q_DARK']) assert.match(src('labor.js'), new RegExp(`mcq\\(w1Opts\\(${q}, \\{ done: solvedBefore`));
  assert.match(src('labor.js'), /numq\(w1Opts\(Q_LASER, \{ done: solvedBefore/);
  assert.match(src('puzzle.js'), /const D = DERIV\[tabIdx\];/);
  assert.match(src('puzzle.js'), /gapq\(\{ q: GAPS\[i\]\.q, label: '', text: GAPS\[i\]\.text, gaps: GAPS\[i\]\.gaps, task: GAPS\[i\]\.task, done,/);
  assert.match(src('boss.js'), /orderq\(w1Opts\(DER_Q, \{/);
  assert.match(src('boot.js'), /task: F\.task, done: solvedBefore/);
  // Pool-Meldung am Ende der Datei, nur wenn der Kern sie anbietet
  for (const f of ['comic.js', 'boot.js', 'labor.js', 'puzzle.js', 'sorter.js', 'boss.js']) {
    assert.match(src(f), /if \(typeof registerReview === 'function'\) registerReview\('w1', \{[^\n]*\}\);\n\}\)\(\);\n$/, f);
  }
});

test('Fehlerheft: Modus und Pool bauen dieselbe Aufgabe (gleiche Kennung, gleiche Bauanleitung)', () => {
  const fn = () => {};
  const w1Opts = get('w1Opts');
  const labor = [['mcq', Q.labor.Q_SPLIT], ['mcq', Q.labor.Q_BRIGHT], ['mcq', Q.labor.Q_DARK], ['numq', Q.labor.Q_LASER]];
  for (const [k, item] of labor) {
    const mode = FH.recipe(w1Opts(item, { done: false, onDone: fn }));
    const pool = FH.recipe(K.data(item));
    assert.deepEqual(mode, pool);
    assert.ok(!('m' in mode), 'm gehört nicht in die Bauanleitung');
    assert.equal(FH.idOf('w1', 'labor', k, mode), FH.idOf('w1', item.m, k, pool));
  }
  assert.equal(w1Opts(Q.labor.Q_DARK).mix, false, 'Reihenfolge der Optionen bleibt fest');
  const der = FH.recipe(w1Opts(Q.boss.DER_Q, { done: false, okText: fn, onMiss: fn, onSolved: fn }));
  assert.deepEqual(der, FH.recipe(K.data(Q.boss.DER_Q)));
  assert.deepEqual(Object.keys(der).sort(), ['needDefault', 'okTitle', 'q', 'steps', 'task']);
  for (const D of Q.puzzle.DERIV) {
    const mode = FH.recipe({ q: D.q, steps: D.steps, task: D.task, done: false, okText: D.okText, onMiss: fn, onSolved: fn });
    assert.deepEqual(mode, FH.recipe(K.data(D)));
  }
  for (const G of Q.puzzle.GAPS) {
    const mode = { q: G.q, label: '', text: G.text, gaps: G.gaps, task: G.task };
    assert.equal(FH.idOf('w1', 'puzzle', 'gapq', FH.recipe(mode)), FH.idOf('w1', G.m, 'gapq', FH.recipe(K.data(G))));
  }
  // Recipes passen ins Fehlerheft (sonst bliebe nur ein Verweis)
  for (const k of ['mcq', 'num', 'order', 'gap']) for (const e of P[k]) assert.ok(FH.recipe(K.data(e.item)), `${k} #${e.i} ohne Bauanleitung`);
});

test('Eigenständig: keine Pool-Aufgabe verweist auf Regler, Bühne oder eine vorige Frage', () => {
  const bad = /\b(Regler|Schalter|Simulation|Bühne|oben|unten|links|rechts|musstest|daraus|dieser Rechnung|tatsächlich)\b/;
  for (const k of ['mcq', 'num', 'order', 'gap', 'explain']) for (const e of P[k]) {
    for (const t of [e.item.q, e.item.text, e.item.hint]) if (t) assert.ok(!bad.test(t), `${k} #${e.i}: ${t}`);
  }
  for (const s of items('statements')) assert.ok(!bad.test(s.t), s.t);
});

test('Formel-Memory Welt 1: Gruppen für dieselbe Physik in Welt 2 und 8, memo: false für Texte und Mehrfachformeln', () => {
  const F = Object.fromEntries(get('WORLDS.w1.formulas').map(f => [f.id, f]));
  assert.equal(F['w1-gamma'].memoGroup, 'gamma');
  assert.equal(F['w1-lf'].memoGroup, 'laengenkontraktion');
  assert.equal(F['w1-add'].memoGroup, 'galilei');
  for (const id of ['w1-nums', 'w1-l2', 'w1-p1', 'w1-p2', 'w1-hd', 'w1-ds']) assert.equal(F[id].memo, false, id);
  assert.equal(F['w1-lf'].memo, 'Längenkontraktion', 'ohne „Vorschau Welt 2“');
  const cards = K.memoCards(get('allFormulas()').filter(f => f.world === 'w1'));
  assert.deepEqual([...cards.map(c => c.id)], ['w1-add', 'w1-gamma', 'w1-vl', 'w1-vq', 'w1-N', 'w1-tq', 'w1-tl', 'w1-ratio', 'w1-lf']);
  for (const c of cards) assert.ok(c.label.length <= 60, c.label);
  assert.equal(new Set(cards.map(c => c.nt)).size, cards.length, 'Formeln eindeutig');
  assert.equal(new Set(cards.map(c => c.nl)).size, cards.length, 'Bedeutungen eindeutig');
  // Mit den Gruppen der anderen Welten ist eine Memory-Runde eindeutig
  const round = K.pickMemo({ cards, n: 8, worlds: ['w1'], rng: K.rngFrom(7) });
  assert.equal(round.length, 8);
  for (const c of round) assert.ok(K.memoFits(round.filter(x => x !== c), c), c.id);
});
