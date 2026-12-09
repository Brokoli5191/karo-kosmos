// Welt 8: Aufgaben-Pool für die Wiederholung (Welt 10) – ausführen mit: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const src = f => fs.readFileSync(new URL('../public/' + f, import.meta.url), 'utf8');
const W8FILES = ['physics.js', 'sprites.js', 'draw.js', 'w8.js', 'comic.js', 'drehscheibe.js', 'kreis.js', 'kraefte.js', 'is.js', 'wetter.js', 'rechnen.js', 'errors.js', 'boss.js', 'spick.js'];

/** Kern + Fehlerheft + review.js + Welt 8 in einer VM (wie im Browser: review.js vor den Welten) */
function load() {
  const ctx = vm.createContext({ console, Math, JSON, Date, window: {}, document: {} });
  for (const f of ['js/merge.js', 'js/core.js', 'js/sprites.js', 'js/fehlerheft.js', 'js/review.js', ...W8FILES.map(f => 'js/w8/' + f)]) vm.runInContext(src(f), ctx, { filename: f });
  const run = s => vm.runInContext(s, ctx);
  const data = id => run(`WORLDS.w8.modes.find(m => m.id === ${JSON.stringify(id)}).render.data`);
  return { run, data, K: run('KKRot'), R: run('KKReview'), P: run('Review.POOLS.w8'), FH: run('Fehlerheft') };
}

test('Pool w8: Mengen wie in review-check (mcq ≥ 8, num ≥ 2 mit Generator, Aussagen ausgewogen, Erklären, Memory)', () => {
  const { P, run, R } = load();
  const n = k => P[k].length;
  assert.ok(n('mcq') >= 8, 'mcq ' + n('mcq'));
  assert.ok(n('num') >= 2 && P.num.some(e => typeof e.item.gen === 'function'), 'num');
  const st = P.statements.map(e => e.item);
  assert.ok(st.length >= 10 && st.length <= 16, 'Aussagen ' + st.length);
  assert.ok(st.filter(s => s.ok).length >= 3 && st.filter(s => !s.ok).length >= 3, 'wahr/falsch');
  assert.ok(n('explain') >= 1);
  assert.equal(P.order.filter(e => e.item.derivation).length, 0, 'Herleitungen für Teil C nur aus Welt 1 und 2');
  const cards = R.memoCards(run('allFormulas()').filter(f => f.world === 'w8'));
  assert.ok(cards.length >= 3, 'Memory ' + cards.length);
  for (const c of cards) assert.ok(c.label.length <= 60, c.label);
  assert.deepEqual([...cards.map(c => c.group).filter(Boolean)], ['galilei', 'zentripetal', 'coriolis']); // [...]: Array aus diesem Realm
});

test('Pool w8: jede Aufgabe im richtigen Format, Quellmodus der Welt, reines Daten-Rezept, keine doppelte Kennung', () => {
  const { P, run, R, FH } = load();
  const modes = run('WORLDS.w8.modes.map(m => m.id)');
  for (const k of R.KINDS) {
    const keys = new Set();
    for (const e of P[k]) {
      const gen = k === 'num' && typeof e.item.gen === 'function';
      for (let r = 0; r < (gen ? 30 : 1); r++) assert.deepEqual([...R.check(k, e.item, modes)], [], `${k} #${e.i} (${e.m})`);
      assert.ok(!keys.has(e.key), `${k} #${e.i} doppelt`);
      keys.add(e.key);
      if (['mcq', 'num', 'order', 'gap'].includes(k) && !gen) assert.ok(FH.recipe(R.data(e.item)), `${k} #${e.i}: kein Daten-Rezept`);
    }
  }
});

test('Pool w8: keine Kopien – die Aufgaben sind dieselben Objekte wie in den Modi', () => {
  const { P, data, K } = load();
  const B = data('boss'), D = data('drehscheibe'), Wd = data('wetter'), Kr = data('kreis');
  const known = new Set([
    ...data('comic').PANELS.map(p => p.q).filter(Boolean),
    ...D.TASKS, ...Wd.WTASKS, ...Wd.FTASKS, ...Kr.PUZZLES, ...Kr.GAPS,
    ...K.FORCE_SCENES.map(s => s.follow).filter(Boolean),
    ...Object.values(K.FORMULA), ...Object.values(K.IS_FIXED).flatMap(c => [c.cls, c.follow]),
    ...B.MC, ...B.CALC, B.DERIV, ...B.EXPLAIN
  ]);
  for (const k of ['mcq', 'num', 'order', 'gap', 'explain']) {
    for (const e of P[k]) {
      if (typeof e.item.gen === 'function') continue;
      assert.ok(known.has(e.item), `${k} #${e.i} (${e.m}) ist keine Aufgabe eines Modus`);
    }
  }
  // Schularbeit: nur Welt 8, world/mode bleiben; der Bonus und Satz 4 des Lückentexts bleiben draußen
  for (const e of [...P.mcq, ...P.num, ...P.order, ...P.explain]) if (e.item.world) assert.equal(e.item.world, 'w8');
  assert.equal(P.mcq.filter(e => B.MC.includes(e.item)).length, B.MC.filter(m => m.world === 'w8').length);
  assert.ok(!P.order.some(e => e.item.bonus));
  assert.deepEqual([...P.gap.map(e => Kr.GAPS.indexOf(e.item))], [0, 1, 2]);
  assert.ok(!P.num.some(e => e.item === Wd.BONUS), 'Bonus ist freiwillig');
});

test('Pool w8: Lückentext und Herleitung im Modus unverändert (Frage, Text für Claude, Zuordnung Teil C)', () => {
  const { data } = load();
  for (const G of data('kreis').GAPS) {
    assert.equal(G.q, 'Ergänze die Lücken im Satz.');
    assert.equal(G.task, 'Lückentext zur Kreisbewegung: Ein Körper läuft auf einem Kreis mit Radius r in der Umlaufdauer T herum.');
  }
  const B = data('boss');
  const c = B.TASKS.find(t => t.part === 'C');
  assert.equal(c.data, B.DERIV);
  assert.equal(c.data.world + '/' + c.data.mode, 'w8/kreis');
});

test('Pool w8: Checks der festen Rechenaufgaben treffen wie vorher (±2 %) und behalten ihre Fehlerwerte', () => {
  const { P } = load();
  for (const e of P.num) {
    if (typeof e.item.gen === 'function') continue;
    for (const c of e.item.checks) {
      assert.ok(Number.isFinite(c.value) && c.msg.length > 10);
      assert.ok(c.test(c.value * 1.019) && c.test(c.value * .981) && !c.test(c.value * 1.03), e.item.q);
      assert.ok(!c.test(e.item.answer), `Check trifft die richtige Antwort: ${e.item.q}`);
    }
  }
});

test('Pool w8: Generatoren ziehen wie der Modus – neue Zahlen, passender Lösungsweg, typische Fehler', () => {
  const { P, K } = load();
  const gens = P.num.filter(e => typeof e.item.gen === 'function');
  assert.deepEqual([...gens.filter(e => e.m === 'rechnen').map(e => e.item.key)], [...K.CALC_TYPES]);
  assert.deepEqual([...gens.filter(e => e.m === 'is').map(e => e.item.key)], ['zug', 'autobahn', 'liftAn']);
  for (const e of gens) {
    const seen = new Set();
    for (let r = 0; r < 40; r++) {
      const d = e.item.gen();
      seen.add(d.q + d.answer);
      assert.ok(Number.isFinite(d.answer) && d.answer > 0 && d.solution && d.hint && d.unit, e.item.key);
      assert.ok(d.checks.length >= 2 && d.checks.every(c => typeof c.test === 'function' && !c.test(d.answer)), e.item.key);
    }
    assert.ok(seen.size >= 5, `${e.item.key}: nur ${seen.size} Varianten`);
  }
});

test('Aussagen w8: Fehlerjagd-Zeilen wörtlich; richtig = Begründung der Zeile, falsch = Korrektur; abgeleitete markiert', () => {
  const { P, data } = load();
  const items = data('errors').ITEMS;
  const fixes = items.map(I => I.reason.opts.find(o => o.ok).t);
  for (const { item: s } of P.statements) {
    assert.equal(s.m, 'errors');
    assert.ok(!/\b(dann|oben|hier|links|rechts im Bild)\b/.test(s.t) || /Nordhalbkugel|Südhalbkugel/.test(s.t), 'Verweis: ' + s.t);
    if (s.origin) {
      assert.equal(s.origin, 'abgeleitet');
      assert.equal(s.ok, false);
      assert.ok(fixes.includes(s.why), s.t);
      continue;
    }
    const I = items.find(J => J.lines.some(l => l.t === s.t));
    assert.ok(I, 'nicht wörtlich aus der Fehlerjagd: ' + s.t);
    const k = I.lines.findIndex(l => l.t === s.t);
    assert.equal(s.ok, k !== I.wrong, s.t);
    assert.equal(s.why, s.ok ? I.lines[k].ok.replace(/^Stimmt: /, '') : fixes[items.indexOf(I)], s.t);
  }
  assert.equal(P.statements.filter(e => e.item.origin).length, 2);
});
