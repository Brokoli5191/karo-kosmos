import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

/* Welt 5: Aufgaben-Pool für die Wiederholung (Welt 10).
   Lädt Kern, UI-Bausteine, Fehlerheft, review.js und alle Welt-5-Dateien ohne DOM. Math ist eine eigene Kopie,
   damit die Generatoren mit fester Saat gezogen werden können (sie ziehen wie der Modus mit Math.random). */
const read = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
const W5_FILES = ['physics.js', 'kit.js', 'w5.js', 'comic.js', 'labor.js', 'herleitung.js', 'licht.js', 'trainer.js', 'spektrum.js', 'gruss.js', 'errors.js', 'boss.js', 'spick.js'];
const MATH = Object.create(Math);
const ctx = vm.createContext({ console, Math: MATH, JSON, Date, window: {}, document: {} });
for (const f of ['../public/js/merge.js', '../public/js/core.js', '../public/js/ui.js', '../public/js/fehlerheft.js', '../public/js/review.js', ...W5_FILES.map(f => '../public/js/w5/' + f)]) {
  vm.runInContext(read(f), ctx, { filename: f });
}
const R = vm.runInContext('KKReview', ctx);
const P = vm.runInContext('Review.POOLS.w5', ctx);
const W5 = vm.runInContext('W5Data', ctx);
const K = vm.runInContext('KKDop', ctx);
const FE = vm.runInContext('Fehlerheft', ctx);
const WORLD = vm.runInContext('WORLDS.w5', ctx);
const MODES = WORLD.modes.map(m => m.id);
const items = k => P[k].map(e => e.item);
const isGen = it => typeof it.gen === 'function';
const plainOf = vm.runInContext('plain', ctx);

test('Pool Welt 5: Mengen wie im Briefing, jede Aufgabe im Format (KKReview.check), Generatoren 50× gezogen', () => {
  assert.ok(P, 'Welt 5 hat keinen Pool angemeldet');
  assert.ok(P.mcq.length >= 8, `mcq ${P.mcq.length}`);
  assert.ok(P.num.length >= 2 && P.num.some(e => isGen(e.item)), 'num: zu wenige oder kein Generator');
  assert.ok(P.explain.length >= 1);
  const st = items('statements');
  assert.ok(st.length >= 8 && st.length <= 16, `Aussagen ${st.length} (Ziel 10–16)`);
  assert.ok(st.filter(s => s.ok === true).length >= 3 && st.filter(s => s.ok === false).length >= 3, 'Aussagen unausgewogen');
  for (const k of R.KINDS) {
    const keys = new Set();
    for (const e of P[k]) {
      for (let r = 0; r < (k === 'num' && isGen(e.item) ? 50 : 1); r++) { const bad = R.check(k, e.item, MODES); assert.equal(bad.length, 0, `${k} #${e.i} (${e.m}): ${bad.join('; ')}`); }
      assert.ok(!keys.has(e.key), `${k} #${e.i}: doppelt`);
      keys.add(e.key);
      if (['mcq', 'num', 'order', 'gap'].includes(k) && !isGen(e.item)) assert.ok(FE.recipe(R.data(e.item)), `${k} #${e.i}: kein Fehlerheft-Rezept`);
    }
  }
  // Teil C der Generalprobe kommt nur aus Welt 1 und 2
  assert.ok(items('order').every(o => !o.derivation));
});

test('Pool Welt 5: keine Kopien, dieselben Objekte wie in den Modi', () => {
  const B = W5.boss;
  const modeObjs = new Set([
    ...W5.comic.filter(p => p.q).map(p => p.q), ...W5.labor, ...W5.herleitung, ...W5.licht,
    ...B.MC, ...B.CALC, ...B.EXPLAIN,
    ...W5.spektrumBuild(K.spectrumCases(1)), ...W5.grussSteps(K.TWIN_TRIPS[0])
  ]);
  const reasons = new Set(W5.errors.map(I => I.reason.opts));
  for (const k of ['mcq', 'num', 'order', 'gap', 'explain']) {
    for (const it of items(k)) {
      if (isGen(it)) continue;
      if (it.m === 'errors') { assert.ok(reasons.has(it.opts), 'Fehlerjagd: Begründung ist eine Kopie'); continue; }
      assert.ok(modeObjs.has(it), `${k}: „${plainOf(it.q).slice(0, 60)}“ ist nicht das Objekt des Modus`);
    }
  }
  // Schularbeit: nur die eigenen Aufgaben, Wiederholung aus Welt 1 bis 4 meldet ihre Welt selbst
  for (const it of [...items('mcq'), ...items('num'), ...items('explain')]) if (it.world) assert.equal(it.world, 'w5');
  assert.equal(items('explain').length, B.EXPLAIN.filter(e => e.world === 'w5').length);
  // Der Comic ist ganz drin, die Fehlerjagd ohne „Welches c?“
  assert.equal(items('mcq').filter(it => it.m === 'comic').length, W5.comic.filter(p => p.q).length);
  assert.equal(items('mcq').filter(it => it.m === 'errors').length, W5.errors.length - 1);
});

test('Pool Welt 5: Fragen ohne Bezug auf Labor, Diagramm, Abspielen oder die vorige Frage', () => {
  const REF = /das Labor zeigt|nachmessen|abspielen|im Diagramm|Kurve erscheint|\b(oben|unten|wieder)\b|Gleiche (Situation|Reise|Relativgeschwindigkeit)/i;
  for (const k of ['mcq', 'num', 'order', 'gap']) {
    for (const it of items(k)) {
      const S = isGen(it) ? it.gen() : it;
      assert.ok(!REF.test(plainOf(S.q || '')), `${k} (${it.m}): „${plainOf(S.q).slice(0, 80)}“`);
    }
  }
});

test('Stimmt\'s?: Aussagen wörtlich aus der Fehlerjagd, Begründung ein Satz, Neues als abgeleitet markiert', () => {
  const lines = W5.errors.flatMap(I => I.lines.map(L => ({ I, L })));
  const okReason = I => I.reason.opts.find(o => o.ok).t;
  const reasonTexts = new Set(W5.errors.map(okReason));
  const sentences = s => (String(s).replace(/\$[^$]*\$/g, 'x').match(/[.!?](?=\s|$)/g) || []).length;
  for (const s of items('statements')) {
    assert.equal(s.m, 'errors');
    assert.equal(sentences(s.why), 1, `„${s.why}“: nicht genau ein Satz`);
    assert.ok(!/\bum (\$γ\$|γ)(?!-)/.test(s.t + s.why));
    if (s.origin) {
      assert.equal(s.origin, 'abgeleitet');
      assert.equal(s.ok, false);
      assert.ok(reasonTexts.has(s.why), 'abgeleitet: Begründung nicht wörtlich');
      continue;
    }
    const hit = lines.find(x => x.L.t === s.t);
    assert.ok(hit, `„${s.t}“ steht nicht wörtlich in der Fehlerjagd`);
    if (s.ok) assert.equal(s.why, hit.L.ok, 'richtige Zeile: Begründung = ihr „Stimmt: …“');
    else { assert.ok(hit.L.wrong); assert.equal(s.why, okReason(hit.I), 'falsche Zeile: Begründung = richtige Begründung der Karte'); }
  }
  assert.equal(items('statements').filter(s => s.origin).length, 2);
});

test('Generatoren: dieselben Zufallsgeneratoren und Bausteine wie die Modi (gleiche Saat, gleiche Aufgabe)', () => {
  const ser = v => JSON.stringify(v, (k, x) => (typeof x === 'function' ? String(x) : x));
  const gens = Object.fromEntries(items('num').filter(isGen).map(it => [`${it.m}:${it.key}`, it]));
  assert.deepEqual(Object.keys(gens).sort(), ['gruss:umkehr', 'spektrum:binary', 'spektrum:galaxyLine', 'spektrum:galaxyV', 'spektrum:galaxyZ', 'spektrum:shipV', 'spektrum:shipZ', 'spektrum:star',
    'trainer:light', 'trainer:radar', 'trainer:redshift', 'trainer:soundInverse', 'trainer:soundObserver', 'trainer:soundSource']);
  const spec = { star: 1, galaxyZ: 2, galaxyLine: 3, galaxyV: 4, binary: 6, shipZ: 9, shipV: 11 };
  for (const seed of [1, 7, 4242, 99991]) {
    const withSeed = fn => { MATH.random = K.mulberry32(seed); try { return fn(); } finally { delete MATH.random; } };
    for (const key of ['soundSource', 'soundObserver', 'soundInverse', 'light', 'redshift', 'radar']) {
      const want = withSeed(() => W5.trainerBuild(K.gen[key](MATH.random))[1]);
      assert.equal(ser(withSeed(() => gens['trainer:' + key].gen())), ser(want), `Trainer ${key}, Saat ${seed}`);
    }
    for (const [key, i] of Object.entries(spec)) {
      const want = withSeed(() => W5.spektrumBuild(K.spectrumCases(Math.floor(MATH.random() * 1e9)))[i]);
      assert.equal(ser(withSeed(() => gens['spektrum:' + key].gen())), ser(want), `Spektrum ${key}, Saat ${seed}`);
    }
    const want = withSeed(() => W5.grussSteps(K.pick(MATH.random, K.TWIN_TRIPS))[8]);
    assert.equal(ser(withSeed(() => gens['gruss:umkehr'].gen())), ser(want), `Grüße, Saat ${seed}`);
  }
  // Toleranz und typische Fehler wie im Modus: Keine Rückmeldung trifft die richtige Antwort
  for (const it of Object.values(gens)) {
    for (let r = 0; r < 40; r++) {
      const S = it.gen();
      const tol = S.tol != null ? S.tol : Math.abs(S.answer) * (S.rel || .02);
      for (const s of [-1, 0, 1]) for (const c of S.checks || []) assert.ok(!c.test(S.answer + s * tol), `${it.m}:${it.key}: „${plainOf(c.msg).slice(0, 40)}“`);
    }
  }
});

test('Formel-Memory: Titel als Bedeutung, gemeinsame Gruppen für Dopplerformeln (Rotverschiebung z gehört zum Licht-Doppler)', () => {
  const GROUP = { 'w5-src-a': 'doppler-klassisch', 'w5-src-r': 'doppler-klassisch', 'w5-obs-a': 'doppler-klassisch', 'w5-obs-r': 'doppler-klassisch',
    'w5-light-r': 'doppler-rel', 'w5-light-a': 'doppler-rel', 'w5-z': 'doppler-rel' };
  for (const f of WORLD.formulas) {
    assert.equal(f.memoGroup, GROUP[f.id], f.id);
    assert.equal(f.memo, undefined, `${f.id}: Titel trägt, kein eigener memo-Text`);
  }
  const cards = R.memoCards(WORLD.formulas.map(f => Object.assign({ world: 'w5' }, f)));
  assert.equal(cards.length, 7);
  assert.equal(new Set(cards.map(c => c.nt)).size, 7, 'zwei Formeln gleich');
  assert.equal(new Set(cards.map(c => c.nl)).size, 7, 'zwei Bedeutungen gleich');
  // je Gruppe höchstens eine pro Runde: Welt 5 allein gibt zwei Paare
  const round = R.pickMemo({ cards, n: 8, worlds: ['w5'], rng: R.rngFrom(5) });
  assert.equal(round.length, 2);
  assert.equal(new Set(round.map(c => c.group)).size, 2);
});
