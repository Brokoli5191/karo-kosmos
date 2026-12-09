import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

/* ---------- Wiederholungs-Pool der Welt 3 (Welt 10): Kern, review.js und alle Welt-3-Dateien in Ladereihenfolge ---------- */
const W3_FILES = ['physics.js', 'draw.js', 'w3.js', 'comic.js', 'lamp.js', 'signal.js', 'clocks.js', 'order.js', 'length.js', 'errors.js', 'boss.js', 'spick.js'];
const ctx = vm.createContext({ console, window: {}, setTimeout, clearTimeout, performance: { now: () => 0 } });
ctx.globalThis = ctx;
for (const f of ['core.js', 'sprites.js', 'ui.js', 'review.js', ...W3_FILES.map(f => 'w3/' + f)]) {
  vm.runInContext(fs.readFileSync(new URL('../public/js/' + f, import.meta.url), 'utf8'), ctx, { filename: f });
}
const get = expr => vm.runInContext(expr, ctx);
const R = get('KKReview'), P = get('Review.POOLS.w3'), Q = get('W3Q'), S = get('KKSim');
const MODES = get('WORLDS.w3.modes').map(m => m.id);
const items = k => Array.from(P[k], e => e.item);   // Arrays aus dem VM in dieses Realm holen (deepEqual prüft Prototypen)
const plain = get('plain');

test('Pool der Welt 3: Mengen laut Briefing, jede Aufgabe besteht KKReview.check', () => {
  assert.ok(P, 'registerReview(w3) fehlt');
  assert.ok(P.mcq.length >= 8, 'mcq ' + P.mcq.length);
  assert.ok(P.num.length >= 2, 'num ' + P.num.length);
  assert.ok(P.num.some(e => typeof e.item.gen === 'function'), 'kein Generator');
  assert.ok(P.statements.length >= 10 && P.statements.length <= 16, 'Aussagen ' + P.statements.length);
  assert.ok(P.statements.filter(e => e.item.ok).length >= 3 && P.statements.filter(e => !e.item.ok).length >= 3, 'Aussagen unausgewogen');
  assert.ok(P.explain.length >= 1);
  assert.equal(P.gap.length, 0, 'Welt 3 hat keine Lückentexte');
  for (const k of R.KINDS) {
    const keys = new Set();
    for (const e of P[k]) {
      const n = typeof e.item.gen === 'function' ? 50 : 1;
      for (let r = 0; r < n; r++) assert.deepEqual(Array.from(R.check(k, e.item, MODES)), [], `${k} #${e.i}`);
      assert.ok(!keys.has(e.key), `${k} #${e.i} doppelt`);
      keys.add(e.key);
      assert.ok(!e.item.derivation, 'Herleitungen (Teil C) nur aus Welt 1 und 2');
      assert.ok(!('world' in e.item) || e.item.world === 'w3', `${k} #${e.i}: Wiederholung aus ${e.item.world} gehört nicht in den Pool der Welt 3`);
    }
  }
});

test('Keine Kopie: der Pool verweist auf dieselben Objekte wie die Modi', () => {
  const mcqSrc = new Set([...Q.boss.MC, ...Q.comic.map(p => p.q).filter(Boolean), ...Q.errors.map(I => I.reason), Q.length.FINAL]);
  for (const it of items('mcq')) assert.ok(mcqSrc.has(it), 'mcq nicht aus den Modus-Daten: ' + it.q);
  for (const it of items('num')) assert.ok(Q.boss.CALC.includes(it) || it === Q.order.V_GEN, 'num nicht aus den Modus-Daten: ' + it.q);
  assert.deepEqual(items('order'), [Q.boss.PRO_Q]);
  assert.equal(Q.boss.PRO_Q.steps, Q.boss.PRO, 'Profi-Check: dieselben Schritte wie die Schularbeit');
  for (const it of items('explain')) assert.ok(Q.boss.EXPLAIN.includes(it));
  // alle Schularbeits-Aufgaben der Welt 3 sind drin, keine der Wiederholung aus Welt 1/2
  assert.equal(items('mcq').filter(it => Q.boss.MC.includes(it)).length, Q.boss.MC.filter(m => m.world === 'w3').length);
  assert.equal(items('num').filter(it => Q.boss.CALC.includes(it)).length, Q.boss.CALC.filter(m => m.world === 'w3').length);
  assert.equal(items('explain').length, Q.boss.EXPLAIN.filter(m => m.world === 'w3').length);
  // die Bonus-Rechnung (Uhrenvorsprung) ist nie Pflicht und bleibt draußen
  assert.ok(!items('num').includes(Q.clocks.BONUS));
});

test('Quellmodus: Comic und Fehlerjagd tragen m nur an eigenständigen Fragen', () => {
  const comic = Q.comic.map(p => p.q).filter(q => q && q.m);
  assert.deepEqual(Array.from(comic, q => q.m), ['comic', 'comic']);
  for (const q of comic) assert.ok(!/\b(oben|hier|links|rechts)\b|\bBild\b/.test(plain(q.q)), q.q);
  const errs = Q.errors.map(I => I.reason).filter(r => r.m);
  assert.deepEqual(Array.from(errs, r => r.q), ['Warum können Ursache und Wirkung in keinem IS tauschen?', 'Warum bleibt Gleichzeitigkeit bei Bewegung quer zur Verbindungslinie erhalten?']);
  assert.equal(Q.length.FINAL.m, 'length');
  for (const e of P.mcq) assert.ok(MODES.includes(e.m) && e.m !== 'boss' && e.m !== 'spick', e.m);
});

test('Generator „v im IS der Gleichzeitigkeit“: frische Fälle, Antwort aus der Physik, Szene steht im Fragetext', () => {
  const G = Q.order.V_GEN;
  assert.equal(G.m, 'order');
  const seen = new Set();
  for (let r = 0; r < 300; r++) {
    const d = G.gen();
    const m = plain(d.q).match(/Δx = ([\d.,]+)\s*m, B passiert Δt = ([\d.,]+)\s*µs/);
    assert.ok(m, 'Szene fehlt im Fragetext: ' + d.q);
    const dx = +m[1].replace(/\./g, '').replace(',', '.'), dt = +m[2].replace(',', '.');
    assert.equal(S.classify(dx, dt * 1e-6), 'space');
    assert.ok(Math.abs(d.answer - S.simultaneousBeta(dx, dt * 1e-6)) < 1e-9);
    assert.ok(d.answer > 0 && d.answer < 1 && d.tol === .005 && d.unit === '$c$');
    assert.ok(d.q.endsWith(Q.order.calcQ({ dx, dtUs: dt, beta: d.answer, kind: 'space' }, ['', '']).q), 'Frage des Modus unverändert');
    assert.ok(d.solution.includes(`= ${get('fmt')(d.answer, 3)}$`));
    assert.ok(d.task.length > 200 && !/[$\\]/.test(d.task), 'Aufgabe für Claude vollständig und ohne TeX');
    // numq prüft erst die richtige Antwort, dann die Checks. Bei Δx = 300 m ist Δt in µs gleich v/c, dort deckt sich
    // der Check „Das ist Δt in µs“ mit der Antwort (Bestand des Modus, Inhalt unverändert); die anderen Checks nie.
    d.checks.forEach((c, j) => { if (!(j === 2 && dx === 300)) assert.ok(!c.test(d.answer), `Check ${j + 1} trifft die richtige Antwort`); });
    seen.add(d.q);
  }
  assert.ok(seen.size >= 15, `nur ${seen.size} Varianten`);
  // dieselbe Saat ⇒ dieselbe Runde wie im Modus
  const a = Q.order.draw(99), b = Q.order.draw(99);
  assert.equal(JSON.stringify(a), JSON.stringify(b));
});

test('Stimmt’s?: Aussagen sind Zeilen der Fehlerjagd, wörtlich; Begründung wörtlich aus derselben Karte oder markiert', () => {
  const sentences = s => plain(s).replace(/„[^“]*“/g, '„…“').split(/(?<=[.!?])\s+(?=[A-ZÄÖÜ])/).filter(x => x.trim()).length;
  for (const e of P.statements) {
    const st = e.item;
    assert.equal(st.m, 'errors');
    const k = Q.errors.findIndex(I => I.lines.includes(st.t));
    assert.ok(k >= 0, 'keine Zeile der Fehlerjagd: ' + st.t);
    const I = Q.errors[k], i = I.lines.indexOf(st.t);
    assert.equal(st.ok, i !== I.wrong, st.t);
    const verbatim = [I.ok[i], I.hint, I.reason.opts.find(o => o.ok).t].filter(Boolean);
    if (st.origin) assert.ok(['abgeleitet', 'neu'].includes(st.origin));
    else assert.ok(verbatim.includes(st.why), 'Begründung weder wörtlich noch markiert: ' + st.why);
    assert.equal(sentences(st.why), 1, 'Begründung ist nicht genau ein Satz: ' + st.why);
    assert.ok(!/\b(oben|unten|hier|diese[rm]? (Zeile|Aussage|Uhr|Lampe|Wand)|die Zuguhren|beide Beobachter|sind das)\b/i.test(plain(st.t)), 'braucht die Situation: ' + st.t);
    if (st.ok === false) assert.ok(!/^Stimmt\b/.test(st.why), 'falsche Aussage mit „Stimmt“ begründet: ' + st.t);
  }
  assert.equal(new Set(P.statements.map(e => e.item.t)).size, P.statements.length, 'doppelte Aussage');
});

test('Formel-Memory: mindestens 3 Paare, Bedeutungen kurz, Text ohne Formel bleibt draußen', () => {
  const cards = R.memoCards(get('allFormulas()').filter(f => f.world === 'w3'));
  assert.deepEqual(Array.from(cards, c => c.id), ['w3-lead', 'w3-order', 'w3-vsim']);
  for (const c of cards) assert.ok(c.label.length <= 60, c.label);
  assert.equal(new Set(cards.map(c => c.nl)).size, cards.length);
  assert.ok(/Bonus/.test(cards.find(c => c.id === 'w3-lead').label), 'Bonus bleibt markiert');
});

test('Modus Reihenfolge-Richter und Schularbeit benutzen die herausgezogenen Daten', () => {
  const order = fs.readFileSync(new URL('../public/js/w3/order.js', import.meta.url), 'utf8');
  assert.ok(order.includes('mcq({ ...judgeQ(cs, pr), label:') && order.includes('numq({ ...calcQ(cs, pr), label:'));
  assert.ok(order.includes("const { cases: CASES, pairs } = draw(seed);"));
  const boss = fs.readFileSync(new URL('../public/js/w3/boss.js', import.meta.url), 'utf8');
  assert.ok(boss.includes('q: PRO_Q.q, steps: PRO_Q.steps, task: PRO_Q.task'));
  // Urteil: Text des Modus unverändert, Optionen aus judgeOpts
  const cs = S.orderCases(S.mulberry32(5), 8)[0];
  const j = Q.order.judgeQ(cs, Q.order.PAIRS[0]);
  assert.equal(j.opts.length, 3);
  assert.ok(j.task.startsWith('Zwei Ereignisse A und B auf einer Geraden. A: ' + Q.order.PAIRS[0][0]));
});
