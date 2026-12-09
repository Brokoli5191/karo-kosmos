import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

/* Welt 4 · Pool der Wiederholung (Welt 10): Mengen, Format, dieselben Daten wie die Modi */
const read = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const W4_FILES = ['physics.js', 'w4.js', 'comic.js', 'rezept.js', 'garage.js', 'raumschiff.js', 'zwillinge.js', 'gericht.js', 'errors.js', 'boss.js', 'spick.js'];
const ctx = vm.createContext({ console, Math, JSON, Date, window: {}, document: {} });
for (const f of ['../public/js/merge.js', '../public/js/core.js', '../public/js/ui.js', '../public/js/review.js', '../public/js/w2/physics.js', ...W4_FILES.map(f => '../public/js/w4/' + f)]) {
  vm.runInContext(read(f), ctx, { filename: f });
}
const run = s => vm.runInContext(s, ctx);
const W4 = run('W4'), KKReview = run('KKReview'), P = run('Review.POOLS.w4'), WORLDS = run('WORLDS');
const MODES = WORLDS.w4.modes.map(m => m.id);
const items = k => P[k].map(e => e.item);
const isGen = it => typeof it.gen === 'function';

test('Pool Welt 4: Mindestmengen und Format (Generatoren 30-mal gezogen)', () => {
  assert.ok(P.mcq.length >= 8, `mcq ${P.mcq.length}`);
  assert.ok(P.num.length >= 2, `num ${P.num.length}`);
  assert.ok(P.num.filter(e => isGen(e.item)).length >= 1, 'kein Generator');
  assert.ok(P.explain.length >= 1, `explain ${P.explain.length}`);
  const st = items('statements');
  assert.ok(st.length >= 8 && st.length <= 16, `statements ${st.length}`);
  assert.ok(st.filter(s => s.ok).length >= 3 && st.filter(s => !s.ok).length >= 3, 'je mindestens 3 wahre und falsche Aussagen');
  for (const k of KKReview.KINDS) {
    const keys = new Set();
    for (const e of P[k]) {
      const n = k === 'num' && isGen(e.item) ? 30 : 1;
      for (let r = 0; r < n; r++) assert.equal(KKReview.check(k, e.item, MODES).join('; '), '', `${k} #${e.i} (${e.m})`);
      assert.ok(!keys.has(e.key), `${k} #${e.i}: doppelt`);
      keys.add(e.key);
    }
  }
});

test('Pool Welt 4: nur Aufgaben aus Welt 4, Quellmodus gesetzt, keine Spielangaben', () => {
  for (const k of KKReview.KINDS) for (const e of P[k]) {
    assert.ok(MODES.includes(e.m), `${k} #${e.i}: Quellmodus ${e.m}`);
    assert.ok(e.item.world == null || e.item.world === 'w4', `${k} #${e.i}: Aufgabe aus ${e.item.world}`);
    if (e.item.origin != null) assert.ok(['neu', 'abgeleitet'].includes(e.item.origin), `${k} #${e.i}: origin ${e.item.origin}`);
  }
  // Fragen, die auf die Szene, ein Bild oder die Frage davor verweisen, gehören nicht in den Pool
  const texts = [...items('mcq').map(x => x.q), ...items('num').filter(x => !isGen(x)).map(x => x.q), ...items('statements').map(x => x.t)];
  for (const t of texts) assert.ok(!/\b(oben|hier|links|rechts|Regler|Bild|Simulation|markierte|Gleiche Reise)\b/.test(t), `Kontext nötig: „${t}“`);
});

test('Pool Welt 4: dieselben Objekte wie in den Modi (keine Kopien)', () => {
  const D = W4.data;
  const same = (arr, src, what) => arr.forEach(x => assert.ok(src.includes(x), `${what}: Kopie statt Verweis`));
  const mcq = items('mcq'), num = items('num').filter(x => !isGen(x));
  same(mcq.filter(x => x.m === 'comic'), D.comic.map(p => p.q), 'Comic');
  same(mcq.filter(x => x.m === 'gericht'), D.gericht.EFFECT_QS, 'Gericht');
  same(mcq.filter(x => x.world === 'w4'), D.boss.MC, 'Boss MC');
  same(num.filter(x => x.world === 'w4'), D.boss.CALC, 'Boss Rechnen');
  same(items('explain'), D.boss.EXPLAIN, 'Boss Erklären');
  assert.ok(mcq.includes(D.raumschiff.clash) && num.includes(D.raumschiff.lead), 'Raumschiff');
  assert.ok(num.includes(D.garage.vmin), 'Garage');
  assert.equal(mcq.filter(x => x.m === 'comic').length, 2);
  assert.equal(mcq.filter(x => x.m === 'gericht').length, 2);
  // Gericht: die Effekt-Frage im Pool ist die des Modus (Frage, Optionen, Hinweis)
  D.gericht.CASES.forEach((K, i) => { assert.equal(D.gericht.EFFECT_QS[i].q, K.effQ); assert.equal(!!D.gericht.EFFECT_QS[i].m, !!K.alone); });
  // Fehlerjagd: Aussagen sind Zeilen der Karten; falsche Zeile ⇒ ok false mit der richtigen Begründung
  const errs = items('statements').filter(s => s.m === 'errors');
  assert.equal(errs.length, D.errors.reduce((a, I) => a + (I.alone || []).length, 0));
  for (const s of errs) {
    const I = D.errors.find(I => I.lines.includes(s.t));
    assert.ok(I, `„${s.t}“ steht in keiner Karte`);
    const i = I.lines.indexOf(s.t);
    assert.equal(s.ok, i !== I.wrong);
    assert.equal(s.why, s.ok ? I.ok[i] : I.reason.opts.find(o => o.ok).t);
  }
});

test('Pool Welt 4: Aussagen mit einem Satz Begründung, ohne Doppelte, Sprachregeln', () => {
  const st = items('statements');
  const sentences = t => (t.replace(/\$[^$]*\$/g, 'X').match(/[.!?](?=\s|$)/g) || []).length;
  for (const s of st) {
    assert.equal(sentences(s.why), 1, `why mit mehr als einem Satz: „${s.why}“`);
    assert.ok(!/\bsieht\b|\bgesehen\b/.test(s.t + s.why), `„gemessen“, nicht „gesehen“: „${s.t}“`);
  }
  const ts = st.map(s => s.t);
  assert.equal(new Set(ts).size, ts.length, 'doppelte Aussage');
  // jede neue oder abgeleitete Aussage ist markiert und steht so nicht schon als Fehlerjagd-Zeile im Pool
  for (const s of st.filter(s => s.origin)) assert.ok(!W4.data.errors.some(I => I.lines.includes(s.t)), `„${s.t}“ doppelt zur Fehlerjagd`);
});

test('Pool Welt 4: Rezept-Generatoren ziehen nur Rechenschritte und passen zur Aufgabe', () => {
  const RT = W4.recipeTasks;
  for (const [key, idx] of Object.entries(RT.DRILL)) {
    for (let s = 0; s < 200; s++) {
      const T = RT.TEMPLATES[key](run(`W4.rng(${s * 7919 + 1})`));
      for (const i of idx) assert.equal(T.items[i].type, 'num', `${key}: Schritt ${i} ist keine Rechenfrage`);
    }
  }
  for (const e of P.num.filter(e => isGen(e.item))) {
    assert.equal(e.m, 'rezept');
    const seen = new Set();
    for (let r = 0; r < 40; r++) {
      const d = e.item.gen();
      seen.add(d.q + d.answer);
      assert.ok(Number.isFinite(d.answer) && d.tol < Math.abs(d.answer), `${e.item.key}: tol ${d.tol} zu ${d.answer}`);
      assert.ok(d.task && !/<|\$|\*\*/.test(d.task), `${e.item.key}: Kontext für Claude als reiner Text`);
    }
    assert.ok(seen.size >= 10, `${e.item.key}: nur ${seen.size} Varianten`);
  }
});

test('Formel-Memory Welt 4: mindestens drei Paare mit kurzer Bedeutung', () => {
  const cards = KKReview.memoCards(WORLDS.w4.formulas.map(f => Object.assign({ world: 'w4' }, f)));
  assert.ok(cards.length >= 3, `nur ${cards.length} Memory-Formeln`);
  for (const c of cards) assert.ok(c.label.length <= 70, `Bedeutung zu lang: ${c.label}`);
  assert.equal(new Set(cards.map(c => c.nt)).size, cards.length);
});
