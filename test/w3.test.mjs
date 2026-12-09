import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

import '../public/js/w3/physics.js';

const S = globalThis.KKSim;
const C = S.C;
const ns = s => s * 1e9;
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} ≉ ${b}`);

test('Lampe in der Zugmitte: 80 m, 83,3 / 333,3 ns, Unterschied 250 ns = γ·v·L₀/c²', () => {
  const l = S.lamp(100, .6);
  near(l.gamma, 1.25, 1e-12);
  near(l.L, 80, 1e-9);
  near(ns(l.back), 250 / 3, 1e-6);
  near(ns(l.front), 1000 / 3, 1e-6);
  near(ns(l.diff), 250, 1e-6);
  near(ns(l.diffFormula), 250, 1e-6);
  near(ns(l.trainBack), ns(l.trainFront), 1e-12);         // im Zug gleichzeitig
  near(ns(l.clockBackAtArrival), ns(l.clockFrontAtArrival), 1e-6); // Zuguhren zeigen dasselbe
  near(ns(l.clockBackAtArrival), 500 / 3, 1e-6);
});

test('Hintere Uhr geht vor: v·L₀/c² = 200 ns, Anzeigen +100 / −100 ns', () => {
  near(ns(S.clockLead(100, .6)), 200, 1e-6);
  near(ns(S.trainClock(-50, 0, .6)), 100, 1e-6);
  near(ns(S.trainClock(50, 0, .6)), -100, 1e-6);
  near(ns(S.clockLead(300, .8)), 800, 1e-6);
});

test('Profi-Check: 250 ns Bahnsteig, vordere Uhr läuft 200 ns weiter, holt genau auf', () => {
  const p = S.proCheck(100, .6);
  near(ns(p.platformGap), 250, 1e-6);
  near(ns(p.frontRuns), 200, 1e-6);
  near(ns(p.lead), 200, 1e-6);
  near(ns(p.catchUp), 0, 1e-6);
});

test('Blitz-Variante: Einstein gleichzeitig, Zweistein vorne 200 ns früher', () => {
  const b = S.bolts(100, .6);
  near(b.einstein.dist, 40, 1e-9);
  near(ns(b.einstein.recvFront - b.einstein.recvBack), 0, 1e-9);
  near(b.zweistein.dist, 50, 1e-9);
  near(ns(b.zweistein.emitBack - b.zweistein.emitFront), 200, 1e-6);
  assert.ok(b.zweistein.recvFront < b.zweistein.recvBack, 'Zweistein empfängt vorne zuerst');
  // Laufzeit herausgerechnet: Unterschied bleibt
  near(ns((b.zweistein.recvBack - b.zweistein.dist / C) - (b.zweistein.recvFront - b.zweistein.dist / C)), 200, 1e-6);
  near(ns(b.platformRecvFront), 250 / 3, 1e-6);
  near(ns(b.platformRecvBack), 1000 / 3, 1e-6);
});

test('Lorentz-Transformation hin und zurück', () => {
  const e = { t: 1.3e-7, x: 42 };
  const back = S.toPlatform(S.toTrain(e, .6), .6);
  near(back.t, e.t, 1e-18);
  near(back.x, e.x, 1e-9);
});

test('Kausalität: Beispiele der Mitschrift-Korrektur', () => {
  assert.equal(S.classify(300, .5e-6), 'space');
  near(S.simultaneousBeta(300, .5e-6), .5, 1e-12);
  assert.equal(S.classify(300, 1e-6), 'light');
  assert.equal(S.classify(300, 2e-6), 'time');
  assert.ok(Number.isNaN(S.simultaneousBeta(300, 2e-6)));
  // im IS mit v = c²Δt/Δx ist Δt′ = 0, schneller kippt die Reihenfolge
  near(S.dtIn(300, .5e-6, .5), 0, 1e-18);
  assert.ok(S.dtIn(300, .5e-6, .6) < 0);
  // zeitartig: in keinem IS (v < c) kippt die Reihenfolge
  for (const b of [0, .3, .6, .9, .99]) assert.ok(S.dtIn(300, 2e-6, b) > 0);
  // selber Ort, selbe Zeit: in jedem IS gleichzeitig
  for (const b of [0, .5, .9]) near(S.dtIn(0, 0, b), 0, 1e-18);
});

test('Zuglänge: Version 1 (80 / 200 ns / 36 / 64 m) und Version 2 (250 ns / 45 / 125 m)', () => {
  const v1 = S.lengthV1(100, .6);
  near(v1.station, 80, 1e-9);
  near(ns(v1.dtTrain), 200, 1e-6);
  near(v1.drift, 36, 1e-9);
  near(v1.sepTrain, 64, 1e-9);
  near(v1.sepTrain, v1.station / v1.gamma, 1e-9);
  const v2 = S.lengthV2(100, .6);
  near(ns(v2.dtStation), 250, 1e-6);
  near(v2.drift, 45, 1e-9);
  near(v2.sepStation, 125, 1e-9);
  near(v2.sepStation, v2.gamma * 100, 1e-9);
  // Konsistenz mit der Lorentz-Transformation
  const f1 = S.toTrain({ t: 0, x: 80 }, .6);
  near(ns(f1.t), -200, 1e-6);
  const f2 = S.toPlatform({ t: 0, x: 100 }, .6);
  near(ns(f2.t), 250, 1e-6);
  near(f2.x, 125, 1e-9);
  // Boss-Aufgabe: L₀ = 200 m ⇒ 128 m
  near(S.lengthV1(200, .6).sepTrain, 128, 1e-9);
});

test('Reihenfolge-Richter: 1000 Zufallsrunden sind konsistent und enthalten den Lichtfall', () => {
  for (let seed = 1; seed <= 1000; seed++) {
    const cases = S.orderCases(S.mulberry32(seed), 8);
    assert.equal(cases.length, 8);
    assert.ok(cases.some(c => c.kind === 'light'), 'Lichtfall fehlt');
    assert.ok(cases.some(c => c.kind === 'space') && cases.some(c => c.kind === 'time'));
    for (const c of cases) {
      assert.equal(S.classify(c.dx, c.dtUs * 1e-6), c.kind, JSON.stringify(c));
      if (c.kind === 'space') {
        near(S.simultaneousBeta(c.dx, c.dtUs * 1e-6), c.beta, 1e-9);
        assert.ok(c.beta > 0 && c.beta < 1);
      }
    }
  }
});

test('Sehen oder Passieren: 1000 Zufallsrunden, Aussendezeiten und Urteil passen zu den Typen', () => {
  for (let seed = 1; seed <= 1000; seed++) {
    const rng = S.mulberry32(seed);
    for (const type of ['same', 'flip', 'seenSame']) {
      const c = S.signalCase(rng, type);
      near(c.rA - S.runNs(c.dA), c.eA, 1e-9);
      near(c.rB - S.runNs(c.dB), c.eB, 1e-9);
      if (type === 'same') assert.equal(c.verdict, 'same');
      if (type === 'seenSame') { near(c.rA, c.rB, 1e-9); assert.notEqual(c.verdict, 'same'); }
      if (type === 'flip') {
        const seenFirst = c.rA < c.rB ? 'A' : 'B';
        assert.notEqual(c.verdict, 'same');
        assert.notEqual(c.verdict, seenFirst, 'gesehen zuerst ≠ passiert zuerst');
      }
      assert.ok(c.eA >= 0 && c.eB >= 0);
    }
  }
});

/* ---------- Welt 3 im VM: core.js, sprites.js, ui.js und alle Welt-3-Dateien in Ladereihenfolge ---------- */
function loadWorld3() {
  const ctx = vm.createContext({ console, window: {}, setTimeout, clearTimeout, performance: { now: () => 0 } });
  ctx.globalThis = ctx;
  const run = f => vm.runInContext(fs.readFileSync(new URL('../public/js/' + f, import.meta.url), 'utf8'), ctx, { filename: f });
  for (const f of ['core.js', 'sprites.js', 'ui.js', ...W3_FILES.map(f => 'w3/' + f)]) run(f);
  return ctx;
}
const W3_FILES = ['physics.js', 'draw.js', 'w3.js', 'comic.js', 'lamp.js', 'signal.js', 'clocks.js', 'order.js', 'length.js', 'errors.js', 'boss.js', 'spick.js'];
const W = loadWorld3();
const get = expr => vm.runInContext(expr, W);
const plainOf = s => get('plain')(s);

test('Welt-3-Registry: 9 Modi deklariert und gerendert, Formeln, Icons, Spick nach Boss', () => {
  const w = get('WORLDS.w3');
  assert.ok(w, 'Welt 3 nicht registriert');
  assert.equal(w.modes.map(m => m.id).join(','), 'comic,lamp,signal,clocks,order,length,errors,boss,spick');
  const SPR = get('SPR');
  for (const m of w.modes) {
    assert.equal(typeof m.render, 'function', `Modus ${m.id} ohne render`);
    assert.ok(m.title && m.desc && m.icon, `Modus ${m.id} unvollständig`);
    assert.ok(SPR[m.icon], `Icon ${m.icon} fehlt`);
    assert.equal(typeof m.stars, 'boolean');
  }
  assert.ok(SPR.iW3 && SPR.w3bhf, 'Welt-Icon oder Bahnhofsuhr fehlt');
  assert.equal(w.modes.find(m => m.id === 'spick').requires, 'boss');
  assert.equal(w.formulas.map(f => f.id).join(','), 'w3-sim,w3-lead,w3-order,w3-vsim');
  for (const f of w.formulas) {
    assert.ok(f.title && (f.tex || f.text), `Formel ${f.id} unvollständig`);
    assert.ok(w.modes.some(m => m.id === f.unlock), `Formel ${f.id}: Modus ${f.unlock} fehlt`);
  }
  assert.equal(w.formulas.find(f => f.id === 'w3-lead').tex, 'Δt = \\frac{v·L_0}{c^2}');
  assert.ok(/Bonus/.test(w.formulas.find(f => f.id === 'w3-lead').title), 'Uhrenvorsprung muss als Bonus markiert sein');
  assert.equal(w.formulas.find(f => f.id === 'w3-order').tex, 'Δx > c·Δt');
  assert.equal(w.formulas.find(f => f.id === 'w3-vsim').tex, 'v = \\frac{c^2·Δt}{Δx}');
});

const Q = get('W3Q');
/* Alle Multiple-Choice-Fragen der Welt (Zufallsfälle des Richters mit einer Stichprobe) */
function allMcq() {
  const out = [];
  Q.comic.filter(p => p.q).forEach((p, i) => out.push({ where: 'comic ' + i, q: p.q.q, task: p.q.task, opts: p.q.opts }));
  Q.lamp.filter(s => s.kind === 'mcq').forEach((s, i) => out.push({ where: 'lamp ' + i, q: s.q, task: s.task, opts: s.opts }));
  Q.clocks.STEPS.filter(s => s.kind === 'mcq').forEach((s, i) => out.push({ where: 'clocks ' + i, q: s.q, task: s.task, opts: s.opts }));
  out.push({ where: 'signal', q: Q.signal.FINAL.q, task: Q.signal.FINAL.task, opts: Q.signal.FINAL.opts });
  Q.length.Q.filter(q => q.opts).forEach((q, i) => out.push({ where: 'length Auswahl ' + i, q: q.q, task: q.task, opts: q.opts }));
  out.push({ where: 'length', q: Q.length.FINAL.q, task: Q.length.FINAL.task, opts: Q.length.FINAL.opts });
  Q.errors.forEach((I, i) => out.push({ where: 'errors ' + i, q: I.reason.q, task: I.scene, opts: I.reason.opts }));
  Q.boss.MC.forEach((m, i) => out.push({ where: 'boss ' + i, q: m.q, task: m.q, opts: m.opts }));
  for (const cs of S.orderCases(S.mulberry32(7), 8)) out.push({ where: 'order ' + cs.kind, q: 'Urteil', task: 'x', opts: Q.order.judgeOpts(cs) });
  return out;
}

test('Multiple Choice: genau eine richtige Antwort, jede Option mit eigener Begründung', () => {
  const all = allMcq();
  assert.ok(all.length >= 45, 'zu wenige MC-Fragen gefunden: ' + all.length);
  for (const m of all) {
    assert.equal(m.opts.filter(o => o.ok).length, 1, `${m.where}: nicht genau eine richtige Option`);
    for (const o of m.opts) assert.ok(o.why && o.why.length > 15, `${m.where}: Option ohne Begründung: ${o.t}`);
    assert.equal(new Set(m.opts.map(o => o.why)).size, m.opts.length, `${m.where}: Begründungen doppelt`);
  }
  // Reihenfolge-Richter: für 1000 Runden passt die richtige Option zur Art des Falls
  for (let seed = 1; seed <= 1000; seed++) {
    for (const cs of S.orderCases(S.mulberry32(seed), 8)) {
      const opts = Q.order.judgeOpts(cs);
      assert.equal(opts.filter(o => o.ok).length, 1);
      const ok = opts.findIndex(o => o.ok);
      assert.equal(ok, { time: 0, light: 1, space: 2 }[cs.kind], JSON.stringify(cs));
    }
  }
});

test('Multiple Choice: die richtige Antwort ist nicht systematisch die längste', () => {
  const all = allMcq();
  let longest = 0;
  for (const m of all) {
    const len = m.opts.map(o => plainOf(o.t).length);
    const k = m.opts.findIndex(o => o.ok);
    if (len.every((l, i) => i === k || len[k] > l)) longest++;
  }
  const share = longest / all.length;
  assert.ok(share <= .34, `richtige Option in ${Math.round(share * 100)} % der Fragen strikt die längste`);
});

test('Fehlerjagd: drei Zeilen, genau eine falsch, jede richtige Zeile begründet, Merksätze im Original', () => {
  assert.ok(Q.errors.length >= 10);
  for (const I of Q.errors) {
    assert.equal(I.lines.length, 3, I.title);
    assert.ok(I.wrong >= 0 && I.wrong < 3, I.title);
    I.lines.forEach((l, i) => {
      if (i === I.wrong) assert.equal(I.ok[i], null, `${I.title}: falsche Zeile darf keine Bestätigung haben`);
      else assert.ok(I.ok[i] && /^Stimmt/.test(I.ok[i]), `${I.title}: Zeile ${i + 1} ohne Begründung`);
    });
    assert.ok(I.scene && I.hint && I.reason.hint, `${I.title}: Situation oder Tipp fehlt`);
  }
  const src = fs.readFileSync(new URL('../public/js/w3/errors.js', import.meta.url), 'utf8');
  for (const s of [
    'Wenn 2 Ereignisse in einem IS gleichzeitig sind, dann sind sie in keinem anderen IS gleichzeitig.',
    'Sind 2 Ereignisse in einem IS nicht gleichzeitig, dann sind sie in mind. einem IS gleichzeitig.',
    'nur ein Laufzeit-Effekt',
    'Schnell genug, und Ursache und Wirkung tauschen',
    'am selben Ort gleichzeitig passieren, können in einem anderen IS ungleichzeitig sein',
    'Die Zuguhren sind falsch gestellt',
    'geht die vordere Zuguhr vor',
    'Quer zur Bewegung wird Gleichzeitigkeit auch relativ'
  ]) assert.ok(src.includes(s), `fehlt: ${s}`);
  assert.ok(src.includes('shuffle(I.lines'), 'Zeilen müssen gemischt werden');
});

test('Comic: 8 bis 14 Bilder, jede Vorhersage-Frage mit eigenständiger Aufgabe', () => {
  const P = Q.comic;
  assert.ok(P.length >= 8 && P.length <= 14, `${P.length} Bilder`);
  const qs = P.filter(p => p.q);
  assert.ok(qs.length >= 8);
  for (const p of qs) assert.ok((p.q.task || p.q.q).length >= 60, 'Aufgabe zu knapp: ' + p.q.q);
});

/* Zahlenfragen: Antwort passt zur Physik, gerundete Eingaben werden akzeptiert */
const accepts = (q, v) => (q.tol != null ? Math.abs(v - q.answer) <= q.tol : Math.abs(v - q.answer) <= Math.abs(q.answer) * (q.rel || .02));
function roundedOk(q, where) {
  // so rundet das Spiel selbst: 3–4 gültige Stellen, ab 100 auch ganze Zahlen
  const tries = [+q.answer.toPrecision(3), +q.answer.toPrecision(4)];
  if (Math.abs(q.answer) >= 100) tries.push(Math.round(q.answer));
  for (const r of tries) assert.ok(accepts(q, r), `${where}: gerundete Eingabe ${r} wird nicht akzeptiert`);
  for (const c of q.checks || []) assert.ok(!c.test(q.answer), `${where}: Check trifft die richtige Antwort`);
}

test('Zahlenfragen der Labore stimmen mit der Physik überein und vertragen Rundung', () => {
  const lamp = S.lamp(100, .6), pro = S.proCheck(100, .6);
  const L = Q.lamp.filter(s => s.kind === 'num');
  near(L[0].answer, ns(lamp.trainFront), 1e-6);
  near(L[1].answer, ns(lamp.diff), 1e-6);
  const C = Q.clocks.STEPS.filter(s => s.kind === 'num');
  near(C[0].answer, ns(pro.platformGap), 1e-6);
  near(C[1].answer, ns(pro.frontRuns), 1e-6);
  near(Q.clocks.BONUS.answer, ns(S.clockLead(300, .8)), 1e-6);
  const v1 = S.lengthV1(100, .6), v2 = S.lengthV2(100, .6), LQ = Q.length.Q;
  [v1.station, null, v1.drift, v1.sepTrain, ns(v2.dtStation), v2.drift, v2.sepStation].forEach((a, i) => { if (a !== null) near(LQ[i].answer, a, 1e-6); });
  // Frage 2 ist eine Auswahl (die Zahl steht in der Frage): richtig ist der Uhrenvorsprung, 200 ns in Zugzeit
  near(ns(v1.dtTrain), 200, 1e-6);
  assert.equal(plainOf(LQ[1].opts.find(o => o.ok).t), '200 ns');
  // 250 ns in Version 2 = γ · 200 ns (Uhrenvorsprung, Zeitdilatation)
  near(ns(v2.dtStation), v2.gamma * ns(S.clockLead(100, .6)), 1e-6);
  [...L, ...C, Q.clocks.BONUS, ...LQ.filter(q => !q.opts)].forEach((q, i) => roundedOk(q, 'Labor ' + i));
});

test('Zuglänge: das Labor zeigt das System der Frage am Schirm', () => {
  for (const q of Q.length.Q) {
    assert.ok(q.f === 'station' || q.f === 'train', 'System fehlt: ' + q.q);
    if (/Bahnhofssystem:\*\*|\*\*im Bahnhofssystem\*\*/.test(q.q)) assert.equal(q.f, 'station', q.q);
    if (/Zugsystem:\*\*|\*\*im Zugsystem\*\*|Für den Zug/.test(q.q)) assert.equal(q.f, 'train', q.q);
  }
});

test('Boss: Teil A–D, 35 Punkte, 20 % Wiederholung, Rechnungen stimmen', () => {
  const B = Q.boss;
  assert.equal(B.TOTAL, 35);
  assert.equal(B.MC.length * 1 + B.CALC.length * 2 + 6 + B.EXPLAIN.length * 3, 35);
  const rep = B.MC.filter(m => m.world !== 'w3').length * 1 + B.CALC.filter(c => c.world !== 'w3').length * 2;
  assert.ok(rep / B.TOTAL >= .18 && rep / B.TOTAL <= .22, `Wiederholungsanteil ${rep / B.TOTAL}`);
  assert.equal(JSON.stringify(B.GRADES.map(g => g[0])), '[87.5,75,62.5,50,0]');
  near(B.CALC[0].answer, ns(S.lamp(150, .6).diff), 1e-6);
  near(B.CALC[1].answer, 1000 - S.runNs(240), 1e-9);
  near(B.CALC[2].answer, S.simultaneousBeta(1200, 3e-6), 1e-12);
  near(B.CALC[3].answer, S.lengthV1(200, .6).sepTrain, 1e-9);
  near(B.CALC[4].answer, 60 / (5 / 3), 1e-9);
  B.CALC.forEach((q, i) => roundedOk(q, 'Boss ' + i));
  assert.equal(B.PRO.length, 6);
  for (const e of B.EXPLAIN) assert.ok(e.keys.length >= 4 && e.id && e.q);
  // Keine Pflicht-Rechnung mit der Bonus-Formel v·L₀/c² (Uhrenvorsprung)
  for (const c of B.CALC) assert.ok(!/geht .*vor/.test(c.q), 'Bonus-Rechnung im Boss: ' + c.q);
});

test('Aufgaben für „Frag Claude“: eigenständig, ohne Spielangaben', () => {
  const tasks = [
    ...Q.comic.filter(p => p.q).map(p => p.q.task || p.q.q),
    ...Q.lamp.map(s => s.task), ...Q.clocks.STEPS.map(s => s.task), Q.clocks.BONUS.task,
    Q.signal.FINAL.task, ...Q.length.Q.map(q => q.task), Q.length.FINAL.task
  ];
  for (const t of tasks) {
    assert.ok(t && t.length >= 60, 'Aufgabe fehlt oder ist zu knapp: ' + t);
    assert.ok(!/\b(Welt \d|Modus|Level|Auftrag \d|Mission|Stern)/.test(t), 'Spielangabe in: ' + t);
  }
});

/* ---------- Texte für „Frag Claude“, so wie askText sie bekommt: plain(askClean(…)) ---------- */
const forClaude = s => plainOf(get('askClean')(s));
function claudeTexts() {
  const out = [];
  const add = (where, s) => { if (s != null && s !== '') out.push({ where, s: String(s) }); };
  const mc = (where, q, task) => {
    add(where + ' Aufgabe', task || q.task || q.q);
    (q.opts || []).forEach((o, i) => { add(`${where} Option ${i + 1}`, o.t); add(`${where} Begründung ${i + 1}`, o.why); });
    add(where + ' Tipp', q.hint);
    add(where + ' Erklärung', q.explain);
  };
  const num = (where, q) => {
    add(where + ' Aufgabe', q.task || q.q);
    add(where + ' Tipp', q.hint);
    add(where + ' Lösungsweg', q.solution);
    add(where + ' Erklärung', q.explain);
    (q.checks || []).forEach((c, i) => add(`${where} Rückmeldung ${i + 1}`, c.msg));
  };
  Q.comic.forEach((p, i) => { add(`Comic ${i + 1} Bildtext`, p.cap); if (p.q) mc(`Comic ${i + 1}`, p.q, p.q.task || p.q.q); });
  Q.lamp.forEach((s, i) => (s.kind === 'num' ? num : mc)(`Lampe ${i + 1}`, s));
  Q.clocks.STEPS.forEach((s, i) => (s.kind === 'num' ? num : mc)(`Uhren ${i + 1}`, s));
  num('Uhren Bonus', Q.clocks.BONUS);
  mc('Signal Fazit', Q.signal.FINAL);
  Q.length.Q.forEach((s, i) => (s.opts ? mc : num)(`Zuglänge ${i + 1}`, s));
  mc('Zuglänge Fazit', Q.length.FINAL);
  Q.errors.forEach((I, i) => {
    const w = `Fehlerjagd ${i + 1}`;
    add(w + ' Situation', I.scene);
    I.lines.forEach((l, k) => { add(`${w} Zeile ${k + 1}`, l); add(`${w} Bestätigung ${k + 1}`, I.ok[k]); });
    add(w + ' Tipp', I.hint);
    mc(w + ' Begründung', I.reason);
  });
  Q.boss.MC.forEach((m, i) => mc(`Boss MC ${i + 1}`, m));
  Q.boss.CALC.forEach((c, i) => num(`Boss Rechnung ${i + 1}`, c));
  Q.boss.PRO.forEach((p, i) => { add(`Boss Ordnen ${i + 1}`, p.t); add(`Boss Ordnen ${i + 1} Hinweis`, p.need); });
  Q.boss.EXPLAIN.forEach((e, i) => { add(`Boss Erklären ${i + 1}`, e.q); e.keys.forEach((k, j) => add(`Boss Erklären ${i + 1} Punkt ${j + 1}`, k)); });
  for (const cs of S.orderCases(S.mulberry32(11), 8)) {
    Q.order.judgeOpts(cs).forEach((o, i) => { add(`Richter ${cs.kind} Option ${i + 1}`, o.t); add(`Richter ${cs.kind} Begründung ${i + 1}`, o.why); });
    if (cs.kind === 'space') { const t = Q.order.calcText(cs); add('Richter Lösungsweg', t.solution); add('Richter Erklärung', t.explain); }
  }
  return out;
}

test('Frag Claude: kein TeX-Rest, keine Spiel- oder Bedienwörter, keine Foto-Nummern', () => {
  const all = claudeTexts();
  assert.ok(all.length > 300, 'zu wenige Texte: ' + all.length);
  const META = /\b(Welt(en)? \d|Modus|Level|Auftrag \d|Mission|Sterne?\b|Labor|Bühne|Kästchen|Regler|Knopf|Profi-Check|Uhrenkette|Fehlerjagd|Schularbeit|Spickzettel|Reihenfolge-Richter|Sehen oder Passieren|Comic|Formelheft)|IMG_\d/;
  for (const { where, s } of all) {
    const t = forClaude(s);
    assert.ok(!/[\\{}$]/.test(t), `${where}: TeX-Rest in „${t}“`);
    assert.ok(!META.test(t), `${where}: Spielangabe in „${t}“`);
  }
});

test('Bonus-Formel v·L₀/c²: in Pflichtinhalten immer als Bonus markiert', () => {
  for (const { where, s } of claudeTexts()) {
    if (where.startsWith('Uhren Bonus') || !/v·L_0|v·L₀|v·L0/.test(s)) continue;
    assert.ok(/Bonus/.test(s), `${where}: Bonus-Formel ohne Hinweis: ${s}`);
  }
});

test('Zahlenfragen: der erste Schritt des Lösungswegs verrät nie das Ergebnis', () => {
  const firstStep = get('firstStep');
  const nums = [];
  Q.lamp.filter(s => s.kind === 'num').forEach((q, i) => nums.push(['Lampe ' + i, q]));
  Q.clocks.STEPS.filter(s => s.kind === 'num').forEach((q, i) => nums.push(['Uhren ' + i, q]));
  nums.push(['Uhren Bonus', Q.clocks.BONUS]);
  Q.length.Q.filter(s => !s.opts).forEach((q, i) => nums.push(['Zuglänge ' + i, q]));
  Q.boss.CALC.forEach((q, i) => nums.push(['Boss ' + i, q]));
  for (let seed = 1; seed <= 1000; seed++) {
    for (const cs of S.orderCases(S.mulberry32(seed), 8)) {
      if (cs.kind === 'space') nums.push([`Richter ${seed}`, { answer: cs.beta, tol: .005, solution: Q.order.calcText(cs).solution }]);
    }
  }
  const numbers = t => (t.match(/\d+(?:[.,]\d+)?/g) || []).map(x => +x.replace(',', '.'));
  for (const [where, q] of nums) {
    const acc = v => accepts(q, v);
    const raw = plainOf(firstStep(q.solution));
    assert.ok(raw.length > 3, `${where}: kein erster Schritt`);
    assert.ok(!numbers(raw).some(acc), `${where}: erster Schritt enthält das Ergebnis: ${raw}`);
    assert.equal(plainOf(firstStep(q.solution, acc)), raw, `${where}: Schutz in firstStep greift, der Lösungsweg beginnt ungünstig`);
  }
});

test('Sprache: keine Emojis, „um den Faktor γ“, messen statt sehen, kein Foto', () => {
  const files = ['w3.js', 'comic.js', 'lamp.js', 'signal.js', 'clocks.js', 'order.js', 'length.js', 'errors.js', 'boss.js', 'spick.js', 'draw.js'];
  for (const f of files) {
    const src = fs.readFileSync(new URL('../public/js/w3/' + f, import.meta.url), 'utf8');
    assert.ok(!/\p{Extended_Pictographic}/u.test(src.replace(/[✓✗⇒⇔→←−·≈≤≥≠≙…]/g, '')), `${f}: Emoji gefunden`);
    assert.ok(!/um \$?γ\$? (?!·)/.test(src) && !/um \$γ\$/.test(src), `${f}: „um γ“ statt „um den Faktor γ“`);
    assert.ok(!/bewegte[rn]? Beobachter/.test(src), `${f}: „bewegter Beobachter“`);
    assert.ok(!/Foto vom Bahnsteig|vom Bahnsteig aus gesehen|vom Bahnsteig ansehen/.test(src), `${f}: Sehen statt Messen`);
  }
});

test('index.html lädt alle Welt-3-Dateien und das Stylesheet, Changelog 1.3.0', () => {
  const html = fs.readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  let last = -1;
  for (const f of W3_FILES) {
    const i = html.indexOf('js/w3/' + f);
    assert.ok(i > last, `${f} fehlt oder steht an falscher Stelle`);
    last = i;
  }
  assert.ok(html.indexOf('js/w3/') > html.indexOf('js/ui.js'), 'Welt 3 muss nach ui.js laden');
  assert.ok(html.includes('css/w3.css'), 'w3.css fehlt in index.html');
  const css = fs.readFileSync(new URL('../public/css/w3.css', import.meta.url), 'utf8');
  assert.ok(/#app\[data-world="w3"\] \{ --w-accent:/.test(css), 'Weltakzent fehlt');
  assert.ok(/prefers-color-scheme: dark/.test(css) && /:root\[data-theme="dark"\] #app\[data-world="w3"\]/.test(css), 'Akzent für Nachtpapier fehlt');
  const core = fs.readFileSync(new URL('../public/js/core.js', import.meta.url), 'utf8');
  const [maj, min] = /version: '(\d+)\.(\d+)/.exec(core).slice(1).map(Number);
  assert.ok(maj > 1 || min >= 3, 'Version mindestens 1.3');
  assert.ok(core.includes("v: '1.3.0'"));
});
