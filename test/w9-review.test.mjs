import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

/* ---------- Welt 9: Aufgaben-Pool für die Wiederholung (Welt 10) ----------
   Lädt core.js, sprites.js, ui.js, review.js und alle Welt-9-Dateien in Ladereihenfolge (wie im Spiel). */
const W9_FILES = ['physics.js', 'sprites.js', 'draw.js', 'w9.js', 'comic.js', 'beweise.js', 'eratos.js', 'planetarium.js', 'kepler.js', 'zeitstrahl.js', 'rechnen.js', 'errors.js', 'boss.js', 'spick.js'];
const ctx = vm.createContext({ console, window: {}, setTimeout, clearTimeout, performance: { now: () => 0 } });
ctx.globalThis = ctx;
for (const f of ['core.js', 'sprites.js', 'ui.js', 'review.js', ...W9_FILES.map(f => 'w9/' + f)]) {
  vm.runInContext(fs.readFileSync(new URL('../public/js/' + f, import.meta.url), 'utf8'), ctx, { filename: f });
}
const get = expr => vm.runInContext(expr, ctx);
const P = get('Review.POOLS.w9');
const KR = get('KKReview');
const Q = get('W9Q');
const MODES = get('WORLDS.w9.modes').map(m => m.id);
const firstStep = get('firstStep'), plain = get('plain');
// Arrays aus dem VM-Kontext haben einen anderen Prototyp: für deepEqual erst in normale Werte umwandeln
const js = v => JSON.parse(JSON.stringify(v));

test('Pool Welt 9: angemeldet, Mengen wie im Bericht', () => {
  assert.ok(P, 'Welt 9 meldet keinen Pool');
  const n = k => P[k].length;
  assert.deepEqual({ mcq: n('mcq'), num: n('num'), order: n('order'), gap: n('gap'), statements: n('statements'), explain: n('explain') },
    { mcq: 32, num: 24, order: 1, gap: 1, statements: 16, explain: 3 });
  assert.equal(P.num.filter(e => typeof e.item.gen === 'function').length, 14, 'Generatoren: 11 Rechen-Trainer, 1 Eratosthenes, 2 Polarstern');
  const st = P.statements.map(e => e.item);
  assert.equal(st.filter(s => s.ok).length, 8);
  assert.equal(st.filter(s => !s.ok).length, 8);
});

test('Pool Welt 9: jede Aufgabe besteht KKReview.check (Generatoren 50×), Quellmodus existiert, keine Kennung doppelt', () => {
  for (const k of KR.KINDS) {
    const keys = new Set();
    for (const e of P[k]) {
      const runs = k === 'num' && typeof e.item.gen === 'function' ? 50 : 1;
      for (let r = 0; r < runs; r++) assert.deepEqual([...KR.check(k, e.item, MODES)], [], `${k} #${e.i} (${e.m})`);
      assert.ok(MODES.includes(e.m) && e.m !== 'spick' && e.m !== 'boss', `${k} #${e.i}: Quellmodus ${e.m}`);
      assert.ok(!keys.has(e.key), `${k} #${e.i}: doppelt`);
      keys.add(e.key);
    }
  }
});

test('Keine Kopie: der Pool verweist auf dieselben Objekte wie die Modi', () => {
  const has = (k, obj) => P[k].some(e => e.item === obj);
  Q.comic.filter(p => p.q).forEach(p => assert.ok(has('mcq', p.q) && p.q.m === 'comic', 'Comic: ' + p.q.q));
  Q.beweise.CLUE_Q.forEach((c, i) => {
    assert.ok(has('mcq', c), 'Beweis-Sammler: ' + c.q);
    // dieselbe Frage wie vorher im Modus, dieselben Antwort-Objekte wie in CLUES
    assert.equal(c.q, `**Indiz:** ${Q.beweise.CLUES[i].text} ${Q.beweise.Q}`);
    assert.equal(c.opts, Q.beweise.CLUES[i].opts);
  });
  for (const T of Q.kepler.TASKS) assert.equal(has(T.kind === 'num' ? 'num' : 'mcq', T), T.kind === 'mc' || T.kind === 'num', 'Kepler: ' + T.q);
  for (const T of Q.eratos.TASKS) {
    const k = { mc: 'mcq', num: 'num', order: 'order', gap: 'gap' }[T.kind];
    assert.equal(!!k && has(k, T), !!T.m, 'Eratosthenes: ' + T.q);
  }
  const er = Q.eratos.TASKS;
  assert.equal(er.find(T => T.kind === 'order').steps, Q.eratos.DERIV);
  assert.equal(er.find(T => T.kind === 'gap').gaps, Q.eratos.GAPS.gaps);
  assert.equal(er.find(T => T.kind === 'gap').text, Q.eratos.GAPS.text);
  assert.deepEqual(js(Q.planetarium.TASKS.filter(T => has('mcq', T)).map(T => Q.planetarium.TASKS.indexOf(T))), [2, 5]);
  const B = Q.boss;
  for (const t of B.MC) assert.equal(has('mcq', t), t.world === 'w9', 'Schularbeit MC: ' + t.q);
  for (const t of B.CALC) assert.equal(has('num', t), t.world === 'w9', 'Schularbeit Rechnung: ' + t.q);
  for (const t of B.EXPLAIN) assert.ok(has('explain', t), 'Schularbeit Erklären: ' + t.q);
  for (const g of Q.rechnen.GEN) assert.ok(has('num', g), 'Rechen-Trainer: ' + g.key);
});

test('Nur Stoff aus Welt 9, keine Herleitung (Teil C) und keine Zeitstrahl-Daten', () => {
  for (const k of KR.KINDS) for (const e of P[k]) {
    assert.ok(!e.item.world || e.item.world === 'w9', `${k} #${e.i}: Welt ${e.item.world}`);
    assert.ok(!e.item.derivation, `${k} #${e.i}: derivation nur Welt 1 und 2`);
    assert.notEqual(e.m, 'zeitstrahl', `${k} #${e.i}: Zeitstrahl ist nicht im Pool`);
  }
});

test('Eigenständig: keine Pool-Frage verweist auf Zeichnung, Regler, Bühne oder Protokoll', () => {
  // „Bild“ allein heißt in Welt 9 meist „Weltbild“ (z. B. „Im Bild von Kopernikus“), daher nur „die Bilder“/„im Bild oben“
  const REF = /\b(Zeichnung|Regler|Protokoll|Bühne|die Bilder|Bild (oben|unten)|oben|unten|links|rechts|hier)\b/;
  for (const k of ['mcq', 'num', 'order', 'gap']) for (const e of P[k]) {
    const d = typeof e.item.gen === 'function' ? e.item.gen() : e.item;
    assert.ok(!REF.test(plain(d.q)), `${k} #${e.i}: ${d.q}`);
    // „Im Modell von Ptolemäus“ ist ein Weltbild, „Im Modell sind …“ meint das Planetarium
    for (const o of d.opts || []) assert.ok(!/\bIm Modell(?! von)\b/.test(o.why), `${k} #${e.i}: Warum verweist auf das Planetarium: ${o.why}`);
  }
});

test('Generatoren: neue Zahlen bei jedem Aufruf, Lösungsweg passt, erster Schritt verrät nichts', () => {
  for (const e of P.num.filter(x => typeof x.item.gen === 'function')) {
    const seen = new Set();
    for (let r = 0; r < 60; r++) {
      const d = e.item.gen();
      seen.add(d.q + d.answer);
      const ok = v => Math.abs(v - d.answer) <= Math.abs(d.answer) * (d.rel || .02);
      assert.ok(ok(+d.answer.toPrecision(3)), `${e.item.key}: gerundete Antwort`);
      for (const c of d.checks || []) assert.ok(!c.test(d.answer), `${e.item.key}: Check trifft die Antwort`);
      assert.ok(plain(firstStep(d.solution, ok)).length > 3, `${e.item.key}: kein erster Schritt`);
      assert.ok(typeof get('canonUnit')(d.unit) === 'string');
    }
    assert.ok(seen.size >= 4, `${e.item.key}: nur ${seen.size} Varianten`);
  }
});

test('Aussagen: aus Fehlerjagd und Spickzettel, wörtlich oder als „abgeleitet“ markiert, je ein Satz Begründung', () => {
  const items = Q.errors;
  const lines = items.flatMap(I => I.lines.map(L => L.t));
  const whys = items.flatMap(I => [...I.lines.map(L => L.why).filter(Boolean), I.reason.opts.find(o => o.ok).t]);
  const spick = Q.spick.flatMap(n => n.b).join(' ');
  for (const e of P.statements) {
    const s = e.item;
    assert.ok(['errors', 'kepler'].includes(s.m), s.t);
    assert.ok(whys.includes(s.why) || spick.includes(s.why), 'Begründung nicht aus der Welt: ' + s.why);
    // ein Satz: kein Satzende mitten in der Begründung (Abkürzungen wie „Mio.“ und „Chr.“ ausgenommen)
    assert.ok(!/[.!?] [A-ZÄÖÜ]/.test(s.why.replace(/(\d|Mio|Chr|v)\. /g, '')), 'mehr als ein Satz: ' + s.why);
    if (s.origin) {
      assert.equal(s.origin, 'abgeleitet', s.t);
      // zusammengezogen: Kartentitel bzw. Zeile davor + falsche Zeile, beides wörtlich
      const I = items.find(I => s.t.endsWith(I.lines.find(L => L.bad).t));
      assert.ok(I, 'abgeleitete Aussage ohne Karte: ' + s.t);
      const head = s.t.slice(0, -I.lines.find(L => L.bad).t.length);
      assert.ok(head === I.title + ': ' || head === I.lines[0].t + ' ', 'abgeleitet, aber nicht aus Titel/Zeile: ' + s.t);
    } else assert.ok(lines.includes(s.t) || spick.includes(s.t), 'nicht wörtlich: ' + s.t);
  }
  assert.equal(P.statements.filter(e => e.item.origin === 'abgeleitet').length, 4);
  assert.equal(P.statements.filter(e => e.item.origin === 'neu').length, 0);
});

test('Formel-Memory: drei Paare, eindeutig, Kepler 3 in der gemeinsamen Gruppe', () => {
  const cards = KR.memoCards(get('allFormulas()').filter(f => f.world === 'w9'));
  assert.deepEqual(js(cards.map(c => [c.id, c.label, c.group])), [
    ['w9-kepler3', '3. Kepler’sches Gesetz', 'kepler3'],
    ['w9-erato', 'Erdumfang nach Eratosthenes', null],
    ['w9-flaeche', 'Flächensatz in Perihel und Aphel', null]
  ]);
  assert.equal(new Set(cards.map(c => c.nt)).size, 3);
  for (const c of cards) assert.ok(c.label.length <= 60, c.label);
  // Spickzettel nennt dieselben Formeln wie das Formelheft
  const fb = Q.spick.find(n => n.h === 'Formelheft').b.join(' ');
  for (const f of get('WORLDS.w9.formulas')) assert.ok(fb.includes(f.tex) && fb.includes(f.title), 'Spickzettel ohne ' + f.id);
});

test('Modi benutzen die Pool-Daten: Zufallsaufgaben und Rechnungen über dieselben Funktionen', () => {
  const s = f => fs.readFileSync(new URL('../public/js/w9/' + f, import.meta.url), 'utf8');
  assert.ok(s('beweise.js').includes('numq(Object.assign(polarisQ(n), {'), 'Polarstern-Rechnung im Modus über polarisQ');
  assert.ok(s('beweise.js').includes('const M = CLUE_Q[CLUES.indexOf(c)];'), 'Indiz-Frage im Modus aus CLUE_Q');
  assert.ok(s('eratos.js').includes('numq(Object.assign(numOpts(T), {'), 'Rechnungen im Eratosthenes-Experiment über numOpts');
  assert.ok(/orderq\(\{ q: T\.q, label: T\.label, steps: T\.steps, free: T\.free/.test(s('eratos.js')), 'Herleitung aus den Daten');
  assert.ok(/gapq\(\{ q: T\.q, label: T\.label, text: T\.text, gaps: T\.gaps/.test(s('eratos.js')), 'Lückentext aus den Daten');
  // Optionen wie vorher im Modus (Bezeichnung, Toleranz)
  const r = Q.eratos.numOpts(Q.eratos.randTask(get('KKKepler').mulberry32(7)));
  assert.equal(r.label, 'Neue Zahlen');
  assert.equal(r.rel, .02);
  const fixed = Q.eratos.numOpts(Q.eratos.TASKS.find(T => T.kind === 'num'));
  assert.equal(fixed.label, 'Rechnen');
  const pn = Q.beweise.polarisQ(Q.beweise.polarisNum(get('KKKepler').mulberry32(3), 'dist'));
  assert.deepEqual(Object.keys(pn), ['q', 'label', 'unit', 'answer', 'rel', 'checks', 'hint', 'solution']);
  // Rechen-Trainer: trainerSet zieht über trainerTask (dieselbe Folge wie vorher)
  const K = get('KKKepler');
  const a = K.trainerSet(K.mulberry32(11)), b = [];
  { const rng = K.mulberry32(11); const k0 = K.pick(rng, ['kT', 'ka']); const k2 = K.pick(rng, ['moonT', 'moonA']); const e1 = K.pick(rng, ['eAlpha', 'eS']); const e2 = K.pick(rng, ['eStadien', 'eMars']);
    for (const t of [k0, 'eU', 'kRef', e1, k2, e2, 'sat']) b.push(K.trainerTask(rng, t)); }
  assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)));
});
