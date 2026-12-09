// Welt 6: Pool für die Wiederholungswelt 10 (Release 2.1). Ausführen mit: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const src = f => fs.readFileSync(new URL('../public/' + f, import.meta.url), 'utf8');
const W6 = ['physics', 'sprites', 'kit', 'w6', 'comic', 'kamera', 'stab', 'ueberlicht', 'herleitung', 'detektiv', 'bullauge', 'errors', 'boss', 'spick'];

// wie index.html: merge, core, ui, review, dann Welt 6 in Ladereihenfolge
const ctx = vm.createContext({ console, Math, JSON, Date, window: {}, document: {} });
for (const f of ['js/merge.js', 'js/core.js', 'js/sprites.js', 'js/ui.js', 'js/review.js']) vm.runInContext(src(f), ctx, { filename: f });
for (const f of W6) vm.runInContext(src(`js/w6/${f}.js`), ctx, { filename: `w6/${f}.js` });
const run = code => vm.runInContext(code, ctx);
const P = run('Review.POOLS.w6');
const KINDS = run('KKReview.KINDS');
const MODES = run('WORLDS.w6.modes.map(m => m.id)');
const ALLSRC = W6.map(f => src(`js/w6/${f}.js`)).join('\n');

test('Pool w6: jede Aufgabe besteht KKReview.check, Generatoren in 50 Varianten', () => {
  const bad = [];
  for (const k of KINDS) for (const e of P[k]) {
    for (const msg of run('KKReview.check')(k, e.item, MODES)) bad.push(`${k} ${e.i} (${e.m}): ${msg}`);
    if (e.item.gen) for (let r = 0; r < 50; r++) {
      const o = e.item.gen();
      for (const msg of run('KKReview.check')('num', Object.assign({ m: e.m }, o), MODES)) bad.push(`${k} ${e.key}#${r}: ${msg}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('Pool w6: Mindestmengen des Briefings', () => {
  const n = k => P[k].length;
  assert.ok(n('mcq') >= 8, 'mcq ≥ 8');
  assert.ok(n('num') >= 2 && P.num.some(e => e.item.gen), 'num ≥ 2 mit Generator');
  const st = P.statements.map(e => e.item);
  assert.ok(st.length >= 8 && st.filter(s => s.ok).length >= 3 && st.filter(s => !s.ok).length >= 3, 'statements ≥ 8, je ≥ 3');
  assert.ok(n('explain') >= 1, 'explain ≥ 1');
  const memo = run(`KKReview.memoCards(allFormulas().filter(f => f.world === 'w6'))`);
  assert.ok(memo.length >= 3, 'mindestens 3 Formeln fürs Memory');
});

test('Pool w6: nur eigene Schularbeitsfragen, jede Aufgabe mit Quellmodus', () => {
  for (const k of KINDS) for (const e of P[k]) {
    assert.ok(MODES.includes(e.m), `${k} ${e.i}: Quellmodus ${e.m}`);
    if ('world' in e.item) assert.equal(e.item.world, 'w6', `${k} ${e.i}: Schularbeitsfrage aus fremder Welt`);
  }
  // Schularbeit (boss.js) trägt world/mode je Frage; davon nur die eigenen, aber alle eigenen
  const boss = src('js/w6/boss.js');
  const ownIn = (from, to) => boss.slice(boss.indexOf(from), boss.indexOf(to)).split("world: 'w6'").length - 1;
  const inPool = k => P[k].filter(e => e.item.world === 'w6').length;
  assert.equal(inPool('mcq'), ownIn('const MC = [', 'const CALC = ['));
  assert.equal(inPool('num'), ownIn('const CALC = [', 'const EXPLAIN = ['));
  assert.equal(inPool('explain'), ownIn('const EXPLAIN = [', 'const GRADES'));
  assert.ok(inPool('mcq') >= 6 && inPool('num') >= 4 && inPool('explain') === 2);
});

test('Pool w6: Aussagen ohne origin stehen wörtlich in den Quellen, keine Dubletten', () => {
  const st = P.statements.map(e => e.item);
  const plain = s => s.replace(/\\\\/g, '\\');
  for (const s of st) {
    if (s.origin) { assert.ok(['neu', 'abgeleitet'].includes(s.origin), s.t); continue; }
    assert.ok(ALLSRC.includes(plain(s.t)), `nicht wörtlich: ${s.t}`);
  }
  assert.equal(new Set(st.map(s => s.t)).size, st.length);
});

test('Pool w6: dieselben Objekte wie im Modus (keine Kopien)', () => {
  // Comic: jede Vorhersagefrage ist das Panel-Objekt selbst
  const comic = P.mcq.filter(e => e.m === 'comic' && !e.item.world);
  assert.equal(comic.length, 11);
  // Herleitung: die Schritte sind dieselben Arrays wie in KKSeen / W6Kit
  assert.equal(P.order[0].item.steps, run('W6Kit.DERIV_SCHEIN.steps'));
});
