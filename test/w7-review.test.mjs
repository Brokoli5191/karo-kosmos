import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

/* Release 2.1, Welt 7: Aufgaben-Pool für Welt 10 (registerReview). Lädt core, sprites, ui, review und alle Welt-7-Dateien. */
const W7_FILES = ['physics.js', 'sprites.js', 'kit.js', 'w7.js', 'comic.js', 'labor.js', 'wien.js', 'hrd.js', 'leben.js', 'sonne.js', 'detektiv.js', 'errors.js', 'boss.js', 'spick.js'];
const read = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const ctx = vm.createContext({ console, window: {}, setTimeout, clearTimeout, performance: { now: () => 0 } });
ctx.globalThis = ctx;
for (const f of ['core.js', 'sprites.js', 'ui.js', 'review.js', ...W7_FILES.map(f => 'w7/' + f)]) vm.runInContext(read('../public/js/' + f), ctx, { filename: f });
const get = expr => vm.runInContext(expr, ctx);
const KKReview = get('KKReview'), W7 = get('W7'), D = W7.data, plain = get('plain');
const P = get('Review.POOLS.w7');
const items = k => P[k].map(e => e.item);
const MODES = get('WORLDS.w7.modes').map(m => m.id);

test('Pool w7: Mengen, Format (KKReview.check), Quellmodus, nur Stoff dieser Welt', () => {
  const n = Object.fromEntries(KKReview.KINDS.map(k => [k, P[k].length]));
  assert.deepEqual(n, { mcq: 26, num: 11, order: 0, gap: 1, statements: 16, explain: 3 });
  for (const k of KKReview.KINDS) for (const e of P[k]) {
    const reps = typeof e.item.gen === 'function' ? 50 : 1;
    for (let r = 0; r < reps; r++) { const bad = KKReview.check(k, e.item, MODES); assert.equal(bad.length, 0, `${k} #${e.i}: ${bad.join('; ')}`); }
    assert.ok(!e.item.world || e.item.world === 'w7', `${k} #${e.i}: Aufgabe aus ${e.item.world}`);
  }
  assert.equal(new Set(KKReview.KINDS.flatMap(k => P[k].map(e => e.key))).size, KKReview.KINDS.reduce((s, k) => s + P[k].length, 0), 'doppelte Kennung');
  const st = items('statements');
  assert.equal(st.filter(s => s.ok).length, 8);
  assert.equal(st.filter(s => !s.ok).length, 8);
});

test('Pool w7: keine Kopien – dieselben Objekte wie in den Modi', () => {
  const src = new Set([...D.comic.filter(p => p.q).map(p => p.q), ...D.hrd.SIZE, ...D.sonne.MCS, ...D.errors.map(I => I.reason), ...D.boss.MC]);
  for (const q of items('mcq')) assert.ok(src.has(q), 'mcq nicht aus den Moduldaten: ' + q.q);
  assert.equal(items('gap')[0], D.sonne.GAPS);
  assert.equal(items('explain').length, D.boss.EXPLAIN.filter(e => e.world === 'w7').length);
  items('explain').forEach(e => assert.ok(D.boss.EXPLAIN.includes(e)));
  const fixed = items('num').filter(x => typeof x.gen !== 'function');
  assert.equal(fixed.length, 4);
  fixed.forEach(c => assert.ok(D.boss.CALC.includes(c) && c.world === 'w7'));
  // Wiederholung aus anderen Welten (Schularbeit) nicht im Pool
  for (const t of [...D.boss.MC, ...D.boss.CALC]) if (t.world !== 'w7') assert.ok(!items('mcq').includes(t) && !items('num').includes(t));
  // Ausgelassen, weil ohne Bild bzw. Simulation nicht verständlich
  assert.ok(!items('mcq').includes(D.comic.find(p => p.s === 'shift').q));
  for (const t of D.labor.concat(D.leben.TASKS)) assert.ok(!items('mcq').includes(t));
});

test('Pool w7: Generatoren sind die Ziehungen der Modi (Wien-Rechner, Stern-Detektiv), mit neuen Zahlen je Aufruf', () => {
  const gens = items('num').filter(x => typeof x.gen === 'function');
  assert.equal(gens.map(g => `${g.m}:${g.key}`).join(','), 'wien:starT2L,wien:starL2T,wien:glowC,wien:camL2T,wien:coolC,wien:ratio,detektiv:temperatur');
  const newSeed = W7.newSeed;
  try {
    W7.newSeed = () => 4242;
    for (const g of gens) {
      const d = g.gen();
      const t = g.m === 'wien' ? D.wien.task(4242, D.wien.ORDER.indexOf(g.key)) : D.detektiv.questions(D.detektiv.makeCase(4242, 0))[0];
      for (const f of ['q', 'unit', 'answer', 'hint', 'solution', 'explain']) assert.equal(d[f], t[f], `${g.key}.${f}`);
      assert.equal(d.rel, .02, `${g.key}: Toleranz wie im Modus`);
      assert.equal(d.checks.length, t.checks.length);
      assert.equal(Object.keys(d).sort().join(','), 'answer,checks,explain,hint,q,rel,solution,unit');
    }
  } finally { W7.newSeed = newSeed; }
  for (const g of gens) {
    const seen = new Set();
    for (let r = 0; r < 30; r++) seen.add(g.gen().q);
    assert.ok(seen.size >= 3, `${g.key}: kaum Varianten`);
  }
});

test('Stimmt\'s?: Aussagen wörtlich aus der Fehlerjagd, Begründung = Bestätigung bzw. Korrektur, ein Satz', () => {
  const lines = new Map();
  D.errors.forEach(I => I.lines.forEach((l, i) => lines.set(l, { I, i })));
  for (const s of items('statements')) {
    assert.equal(s.m, 'errors');
    const parts = [];
    let rest = s.t;
    for (const [l, at] of lines) if (rest.startsWith(l)) { parts.push(at); rest = rest.slice(l.length).replace(/^ /, ''); }
    assert.equal(rest, '', 'nicht wörtlich: ' + s.t);
    assert.ok(parts.every(p => p.I === parts[0].I), 'Zeilen aus verschiedenen Karten: ' + s.t);
    const I = parts[0].I, wrong = parts.some(p => I.ok[p.i] === null);
    assert.equal(s.ok, !wrong, s.t);
    assert.equal(s.why, wrong ? I.reason.opts.find(o => o.ok).t : I.ok[parts[parts.length - 1].i].replace(/^Stimmt: /, ''));
    assert.equal(s.origin, parts.length > 1 ? 'abgeleitet' : undefined, s.t);
    // allein beurteilbar: beginnt nicht mit einem Bezug auf die Vorzeile
    assert.ok(!/^(Also|Deshalb|Danach|Dort)\b/.test(s.t), s.t);
    const one = plain(s.why).replace(/\b(Mrd|Mio|ca)\. /g, '$1 ');
    assert.ok(!/[.!?] +[A-ZÄÖÜ]/.test(one), 'mehr als ein Satz: ' + s.why);
  }
  // die Fallen der Welt sind als falsche Aussagen dabei
  const no = items('statements').filter(s => !s.ok).map(s => s.t).join(' ');
  for (const trap of ['heißer', 'links unten', 'Supernova', 'länger', '800\\,\\text{K}', 'grün']) assert.ok(no.includes(trap), 'Falle fehlt: ' + trap);
});

test('Pool w7: Texte ohne Bezug auf Bild, Simulation oder Spiel', () => {
  const META = /\b(Welt(en)? \d|Modus|Level|Auftrag \d|Mission|Labor|Bühne|Kästchen|Regler|Knopf|Fehlerjagd|Schularbeit|Spickzettel|Comic|Formelheft|Wien-Rechner|HRD-Sortierspiel|Sternleben-Zeitreise|Stern-Detektiv|Zeitleiste|Abspielen|abspielen|Simulation|im Bild|drei Kurven|Kurve merken|über dem Diagramm|steht jetzt im HRD|Probier es|[Ii]m Diagramm)\b|\bStell \S+ .*\bein\b|\bWähle \d/;
  const texts = [];
  const add = (where, s) => { if (s) texts.push([where, plain(String(s))]); };
  for (const q of items('mcq')) { add('mcq ' + q.q, q.q); add('Tipp', q.hint); q.opts.forEach(o => { add('Option', o.t); add('Warum', o.why); }); }
  for (const c of items('num')) { const d = typeof c.gen === 'function' ? c.gen() : c; add('num', d.q); add('Tipp', d.hint); add('Lösung', d.solution); }
  for (const g of items('gap')) { add('Lücke', g.text); g.gaps.forEach(x => add('Lücke warum', x.why)); }
  for (const s of items('statements')) { add('Aussage', s.t); add('Aussage warum', s.why); }
  for (const e of items('explain')) { add('Erklären', e.q); e.keys.forEach(k => add('Punkt', k)); }
  for (const [where, t] of texts) assert.ok(!META.test(t), `${where}: „${t}“`);
});

test('Formel-Memory w7: mindestens drei eindeutige Paare, Gruppen wien und stefan-boltzmann', () => {
  const cards = KKReview.memoCards(get('allFormulas()').filter(f => f.world === 'w7'));
  assert.ok(cards.length >= 3);
  assert.equal(new Set(cards.map(c => c.nt)).size, cards.length);
  assert.equal(new Set(cards.map(c => c.nl)).size, cards.length);
  assert.ok(cards.every(c => c.label.length <= 60));
  assert.equal(cards.filter(c => c.group).map(c => `${c.id}:${c.group}`).join(','), 'w7-wien:wien,w7-sb:stefan-boltzmann');
});

test('registerReview verändert keine Aufgaben', () => {
  const snap = () => JSON.stringify(KKReview.KINDS.map(k => items(k).map(x => (typeof x.gen === 'function' ? x.key : x))));
  const before = snap();
  for (const k of KKReview.KINDS) for (const it of items(k)) KKReview.check(k, it, MODES);
  get("registerReview('wx', { mcq: W7.data.hrd.SIZE })");
  assert.equal(snap(), before);
});
