import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

import '../public/js/w5/physics.js';

const D = globalThis.KKDop;
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} ≉ ${b}`);
const nearRel = (a, b, r) => assert.ok(Math.abs(a - b) <= Math.abs(b) * r, `${a} ≉ ${b} (± ${r * 100} %)`);
const read = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');

/* Welt 5 im vm-Kontext laden: Kern, UI-Bausteine, Physik, Bausteine, Weltdatei und alle Modi (ohne DOM).
   sprites.js braucht die Sprite-Tabelle der Seite und wird nur in index.html geprüft. */
const W5_FILES = ['physics.js', 'sprites.js', 'kit.js', 'w5.js', 'comic.js', 'labor.js', 'herleitung.js', 'licht.js', 'trainer.js', 'spektrum.js', 'gruss.js', 'errors.js', 'boss.js', 'spick.js'];
function loadWorld() {
  const ctx = vm.createContext({ console, Math, JSON, Date, window: {}, document: {} });
  for (const f of ['../public/js/merge.js', '../public/js/core.js', '../public/js/ui.js', ...W5_FILES.filter(f => f !== 'sprites.js').map(f => '../public/js/w5/' + f)]) {
    vm.runInContext(read(f), ctx, { filename: f });
  }
  return ctx;
}
const WORLD = loadWorld();
const W5 = vm.runInContext('W5Data', WORLD);
const K = vm.runInContext('KKDop', WORLD);
const plainOf = vm.runInContext('plain', WORLD);
const firstStepOf = vm.runInContext('firstStep', WORLD);
const SRC = Object.fromEntries(W5_FILES.map(f => [f, read('../public/js/w5/' + f)]));

/* ---------------- Physik: Schall ---------------- */
test('Schall: vier Formeln, Wellenlängen vor und hinter der Quelle, Quelle schlägt Beobachter', () => {
  near(D.srcApproach(343, 171.5), 686);
  near(D.srcRecede(343, 171.5), 343 * 343 / 514.5);   // 228,67 Hz (Labor, Ohr B)
  near(D.obsApproach(343, 171.5), 514.5);
  near(D.obsRecede(343, 171.5), 171.5);
  near(D.lambdaFront(343, 171.5), .5, 1e-12);
  near(D.lambdaBack(343, 171.5), 1.5, 1e-12);
  near(D.sound(440, 0, 20), D.srcApproach(440, 20));
  near(D.sound(440, 0, -20), D.srcRecede(440, 20));
  near(D.sound(440, 10, 0), D.obsApproach(440, 10));
  near(D.sound(440, -10, 0), D.obsRecede(440, 10));
  assert.ok(Number.isNaN(D.sound(440, 0, 343)), 'Schallmauer: keine Frequenz');
  // Rettung 440 Hz mit 20 m/s (Comic, Labor): vorher 467 Hz, nachher 416 Hz
  near(D.srcApproach(440, 20), 467.24, .01);
  near(D.srcRecede(440, 20), 415.76, .01);
  // Gleiches v: Quellformel / Beobachterformel = 1/(1 − β²) > 1
  for (const v of [10, 60, 90, 171.5, 300]) near(D.srcApproach(500, v) / D.obsApproach(500, v), 1 / (1 - (v / 343) ** 2), 1e-12);
});

test('Wellenfronten: Abstände und Ankunftszeiten am Ohr ergeben genau die Formeln', () => {
  const f = 343, c = 343, v = 171.5;
  const src = t => ({ x: v * t, y: 0 });
  const cr = D.crests({ f, c, src, t: 1, kMin: 0 });
  assert.equal(cr.length, 344);
  assert.ok(cr.every(k => k.r >= 0 && k.r <= c));
  assert.equal(D.crests({ f, c, src, t: 1, rMax: 34.3 }).length, 35); // 0,1 s · 343 Hz = 34,3 Perioden
  const front = cr.map(k => k.x + k.r), back = cr.map(k => k.x - k.r);
  near(front[1] - front[0], D.lambdaFront(f, v), 1e-9);
  near(back[0] - back[1], D.lambdaBack(f, v), 1e-9);
  // Quelle fährt auf ein ruhendes Ohr zu bzw. von ihm weg
  const arr = (k, x) => D.arrival({ S: src(k / f), t0: k / f, P0: { x, y: 0 } });
  near(D.measured(arr(3, 2000), arr(4, 2000)), D.srcApproach(f, v), 1e-6);
  near(D.measured(arr(3, -2000), arr(4, -2000)), D.srcRecede(f, v), 1e-6);
  // Ohr fährt auf die ruhende Quelle zu bzw. weg (Wellenberge bleiben λ = c/f auseinander)
  const arrO = (k, u) => D.arrival({ S: { x: 0, y: 0 }, t0: k / f, P0: { x: 2000, y: 0 }, u: { x: u, y: 0 } });
  near(D.measured(arrO(3, -v), arrO(4, -v)), D.obsApproach(f, v), 1e-6);
  near(D.measured(arrO(3, v), arrO(4, v)), D.obsRecede(f, v), 1e-6);
});

test('Vorbeifahrt: weit weg die Formeln, mit seitlichem Abstand ohne Sprung, beim Vorbeifahren der Originalton', () => {
  const o = { f: 440, v: 20 };
  nearRel(D.passAt({ ...o, d: 30, tr: -300 }).f, D.srcApproach(440, 20), 1e-4);
  nearRel(D.passAt({ ...o, d: 30, tr: 300 }).f, D.srcRecede(440, 20), 1e-4);
  let last = Infinity, jump = 0;
  for (let tr = -10; tr <= 10; tr += .01) {
    const x = D.passAt({ ...o, d: 30, tr }).f;
    assert.ok(x <= last + 1e-9, 'Ton fällt monoton');
    if (last < Infinity) jump = Math.max(jump, last - x);
    last = x;
  }
  assert.ok(jump < .5, `Sprung ${jump} Hz bei d = 30 m`);
  // Gesendet genau beim Vorbeifahren (cos θ = 0), empfangen d/c später: Originalton
  near(D.passAt({ ...o, d: 30, tr: 30 / 343 }).f, 440, 1e-6);
  // ohne seitlichen Abstand: Sprung von der Näher- auf die Entfernen-Formel
  near(D.passAt({ ...o, d: 0, tr: -1 }).f, D.srcApproach(440, 20), 1e-9);
  near(D.passAt({ ...o, d: 0, tr: 1 }).f, D.srcRecede(440, 20), 1e-9);
});

/* ---------------- Physik: Licht, Rotverschiebung, Radar ---------------- */
test('Licht: Dopplerfaktor symmetrisch, Herleitung in beiden Systemen mit Zeitdilatation', () => {
  near(D.kFactor(.6), 2, 1e-12);
  near(D.kFactor(.8), 3, 1e-12);
  near(D.kFactor(.28), 4 / 3, 1e-12);       // Formelheft-Beispiel
  near(D.kFactor(-.6), .5, 1e-12);
  near(D.lightRecede(450, .6), 900, 1e-9);  // Boss
  near(D.lightRecede(500, .6), 1000, 1e-9); // Schall gegen Licht
  near(D.lightApproach(450, .6), 225, 1e-9);
  near(D.lightFreqApproach(1, .5), Math.sqrt(3), 1e-12);
  for (const b of [.05, .28, .5, .6, .8, .95]) {
    near(D.viaSource(1, b), D.lightFreqRecede(1, b), 1e-12);
    near(D.viaObserver(1, b), D.lightFreqRecede(1, b), 1e-12);
    near(D.lightFreqRecede(1, b) * D.lightFreqApproach(1, b), 1, 1e-12);
    near(D.betaFromK(D.kFactor(b)), b, 1e-12);
    near(D.betaFromZ(D.zExact(b)), b, 1e-12);
  }
  near(D.transverse(1, .6), .8, 1e-12);
  // v ≪ c: alle drei Formeln fast gleich, f' ≈ f·(1 + v/c)
  for (const x of [1 / (1 - .01), 1 + .01, D.kFactor(.01)]) nearRel(x, 1.01, 2e-4);
  near(D.zExact(.28), 1 / 3, 1e-12);        // Formelheft-Beispiel z
  near(D.zExact(.5), Math.sqrt(3) - 1, 1e-12);
});

test('Rotverschiebung und Radar', () => {
  near(D.zOf(656.3, 662.9), 6.6 / 656.3, 1e-12);
  near(D.C_KMS * .22 / 656.3, 100.56, .01);
  near(D.radarShiftApprox(24e9, 25), 4000, 1e-6);
  nearRel(D.radarShift(24e9, 25), 4000, 1e-6);
  near(D.radarReflect(1, 3e7), D.kFactor(.1) ** 2, 1e-12); // klassisch zweimal = relativistisch k²
});

test('Geburtstagsgrüße: 2 + 18 = 20 und 6 + 6 = 12 bei 0,8 c, alle Transfer-Reisen ganzzahlig', () => {
  const G = D.greetings({ L: 8, beta: .8 });
  near(G.k, 3, 1e-12);
  assert.equal(G.zweisteinOut, 2);
  assert.equal(G.zweisteinBack, 18);
  assert.equal(G.toZweistein.length, 20);
  assert.equal(G.einsteinBefore, 6);
  assert.equal(G.einsteinAfter, 6);
  assert.equal(G.toEinstein.length, 12);
  near(G.seeTurn, 18, 1e-12);
  assert.equal(G.receivedByEinstein(17.9), 5);
  for (const T of D.TWIN_TRIPS) {
    const where = `${T.bt}·c, ${T.L} Lj`;
    near(D.kFactor(T.beta), T.k, 1e-12);
    const tw = D.twins({ L: T.L, beta: T.beta }), g = D.greetings({ L: T.L, beta: T.beta });
    const half = tw.tau / 2;
    const want = { zweisteinOut: half / T.k, zweisteinBack: half * T.k, einsteinBefore: tw.seeTurn / T.k, einsteinAfter: (tw.half - T.L) * T.k };
    for (const [key, x] of Object.entries(want)) {
      assert.ok(Math.abs(x - Math.round(x)) < 1e-9, `${where}: ${key} = ${x} nicht ganzzahlig`);
      assert.equal(g[key], Math.round(x), `${where}: ${key}`);
    }
    for (const x of [tw.tEarth, tw.tau, tw.seeTurn]) assert.ok(Math.abs(x - Math.round(x)) < 1e-9, `${where}: ${x} nicht ganzzahlig`);
    assert.equal(g.toZweistein.length, Math.round(tw.tEarth), `${where}: ein Gruß pro Erdjahr`);
    assert.equal(g.toEinstein.length, Math.round(tw.tau), `${where}: ein Gruß pro Bordjahr`);
    near(eval(T.bt.replace(',', '.')), T.beta, 1e-12);
  }
});

/* ---------------- Registry und Laden ---------------- */
test('Welt-5-Definition: 10 Modi, 7 Formeln, Spick nach Boss, Formelheft und Beschreibungen verraten nichts', () => {
  const def = vm.runInContext('WORLDS.w5', WORLD);
  assert.equal(def.modes.map(m => m.id).join(','), 'comic,labor,herleitung,licht,trainer,spektrum,gruss,errors,boss,spick');
  for (const m of def.modes) {
    assert.ok(m.title && m.desc && m.icon, `Modus ${m.id} unvollständig`);
    assert.equal(typeof m.stars, 'boolean');
    assert.equal(typeof m.render, 'function', `Modus ${m.id} hat kein render`);
  }
  const spick = def.modes.find(m => m.id === 'spick');
  assert.equal(spick.requires, 'boss');
  assert.equal(spick.stars, false);
  assert.equal(def.formulas.map(f => f.id).join(','), 'w5-src-a,w5-src-r,w5-obs-a,w5-obs-r,w5-light-r,w5-light-a,w5-z');
  for (const f of def.formulas) {
    assert.ok(f.title && f.tex, `Formel ${f.id} unvollständig`);
    assert.ok(def.modes.some(m => m.id === f.unlock), `Formel ${f.id}: Modus ${f.unlock} fehlt`);
    // In der Schularbeit ist das ganze Heft offen: keine Beispiele mit Werten aus Aufgaben (0,5 c, 0,6 c, 0,8 c)
    assert.ok(!/0\{,\}[568]\\,c|Faktor genau|= 2·λ/.test(f.note || ''), `Formel ${f.id}: Beispiel verrät eine Aufgabe`);
  }
  const desc = Object.fromEntries(def.modes.map(m => [m.id, m.desc]));
  assert.ok(!/\d+ \+ \d+ = \d+/.test(desc.gruss), 'Grußkarten: Zählung in der Beschreibung');
  assert.ok(!/c \+ v|v·T/.test(desc.herleitung), 'Herleitung: Lücken-Antwort in der Beschreibung');
  assert.match(def.warn.text, /343/);
});

test('index.html lädt alle Welt-5-Dateien in Reihenfolge und das Stylesheet', () => {
  const html = read('../public/index.html');
  let last = -1;
  for (const f of W5_FILES) {
    const i = html.indexOf('js/w5/' + f);
    assert.ok(i > last, `${f} fehlt oder steht an falscher Stelle`);
    last = i;
  }
  assert.ok(html.includes('css/w5.css'), 'w5.css fehlt in index.html');
  assert.ok(html.indexOf('<!-- w5:js -->') < html.indexOf('js/w5/physics.js') && html.indexOf('js/w5/spick.js') < html.indexOf('<!-- /w5:js -->'));
});

/* ---------------- Qualität der Fragen ---------------- */
const lenOf = t => plainOf(t).length;
/** Multiple Choice: genau eine richtige, jede mit eigener Begründung, keine doppelten Texte */
function checkMc(opts, where) {
  assert.equal(opts.filter(o => o.ok).length, 1, `${where}: nicht genau eine richtige Antwort`);
  for (const o of opts) assert.ok(o.why && o.why.length > 8, `${where}: Begründung fehlt bei „${o.t}“`);
  assert.equal(new Set(opts.map(o => plainOf(o.t))).size, opts.length, `${where}: doppelte Option`);
}
/** Anteil der Fragen, bei denen die richtige Antwort strikt die längste ist (länger als jede falsche) */
function longestShare(list) {
  let n = 0, longest = 0;
  for (const opts of list) {
    n++;
    const ok = lenOf(opts.find(o => o.ok).t), other = Math.max(...opts.filter(o => !o.ok).map(o => lenOf(o.t)));
    if (ok > other) longest++;
  }
  return longest / n;
}
/* Beim Schall ist „bewegter Beobachter“ (gegenüber der Luft) Fachsprache, darum hier keine Regel dagegen. */
const TEXT_RULES = (s, where) => {
  const t = String(s);
  assert.ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u.test(t.replace(/[✓✗]/g, '')), `${where}: Emoji in „${t.slice(0, 60)}“`);
  assert.ok(!/\bum (\$γ\$|γ)(?!-)/.test(t), `${where}: „um γ“ statt „um den Faktor γ“`);
  assert.ok(!/Krankenwagen|Martinshorn/.test(t), `${where}: österreichisch heißt das Rettung bzw. Folgetonhorn`);
};
/** Spielangaben haben in Texten für Claude nichts verloren (Claude sieht nur die Aufgabe) */
const GAME_REF = /\bWelt \d|\bModus\b|\bBild \d|\bAuftrag \d|\bFrage \d|\bLevel\b|\bPunkte?\b|Frag Claude|\bWeiter\b|\b[Kk]lick/;

const SEEDS = n => Array.from({ length: n }, (_, i) => 1 + i * 7919);
const trainerSteps = seed => K.trainerTasks(seed).flatMap(t => W5.trainerBuild(t));
const spektrumSteps = seed => W5.spektrumBuild(K.spectrumCases(seed));
const grussSteps = i => W5.grussSteps(K.TWIN_TRIPS[i % K.TWIN_TRIPS.length]);
/** ein Durchgang durch alle Modi, die aus Schritt-Beschreibungen bestehen */
const oneRun = seed => [['Labor', W5.labor], ['Herleitung', W5.herleitung], ['Licht', W5.licht],
  ['Trainer', trainerSteps(seed)], ['Spektrum', spektrumSteps(seed)], ['Grußkarten', grussSteps(seed)]];

test('Comic: 8–14 Bilder, Vorhersagen mit genau einer richtigen Antwort und eigenständigem Kontext', () => {
  const P = W5.comic;
  assert.ok(P.length >= 8 && P.length <= 14);
  const mcs = [];
  P.forEach((p, i) => {
    for (const x of [p.cap, p.post || '']) TEXT_RULES(x, `Bild ${i + 1}`);
    if (!p.q) return;
    checkMc(p.q.opts, `Bild ${i + 1}`);
    assert.ok(p.q.task && p.q.task.length > 60, `Bild ${i + 1}: Kontext für Claude fehlt`);
    assert.ok(!GAME_REF.test(p.q.task), `Bild ${i + 1}: Spielangabe im Kontext`);
    for (const o of p.q.opts) { TEXT_RULES(o.t, `Bild ${i + 1}`); TEXT_RULES(o.why, `Bild ${i + 1}`); }
    mcs.push(p.q.opts);
  });
  assert.ok(mcs.length >= 8, 'zu wenige Vorhersage-Fragen');
  assert.ok(longestShare(mcs) <= .34, `Comic: richtige Antwort zu oft die längste (${longestShare(mcs)})`);
});

test('Alle Schritt-Modi: Multiple Choice sauber, Rechenfragen mit Lösungsweg, Rückmeldungen treffen nie die richtige Antwort', () => {
  let nNum = 0, nMc = 0;
  const runs = [7, ...SEEDS(60)].map(oneRun);
  for (const run of runs) {
    for (const [mode, steps] of run) {
      steps.forEach((S, i) => {
        const where = `${mode} ${i + 1}`;
        assert.ok(S.q && S.q.length > 20, `${where}: Fragetext fehlt`);
        TEXT_RULES(S.q, where);
        if (S.task) { assert.ok(!GAME_REF.test(S.task), `${where}: Spielangabe in der Aufgabe für Claude`); TEXT_RULES(S.task, where); }
        if (S.kind === 'mcq') {
          nMc++;
          checkMc(S.opts, where);
          for (const o of S.opts) { TEXT_RULES(o.t, where); TEXT_RULES(o.why, where); }
        }
        if (S.kind === 'gap') for (const g of S.gaps) assert.ok(g.opts.length >= 2 && g.opts[g.ok] && g.why, `${where}: Lücke unvollständig`);
        if (S.kind === 'order') assert.ok(S.steps.length >= 4, `${where}: zu wenige Schritte`);
        if (S.kind !== 'num') return;
        nNum++;
        const tol = S.tol != null ? S.tol : Math.abs(S.answer) * (S.rel || .02);
        assert.ok(Number.isFinite(S.answer), `${where}: Antwort ${S.answer}`);
        assert.ok(tol > 0 && tol <= Math.abs(S.answer) * .021 + 1e-9, `${where}: Toleranz ${tol} zu ${S.answer}`);
        assert.ok(S.hint && S.solution, `${where}: Tipp oder Lösungsweg fehlt`);
        for (const x of [S.hint, S.solution]) TEXT_RULES(x, where);
        for (const s of [-1, -.5, 0, .5, 1]) {
          const x = S.answer + s * tol;
          for (const c of S.checks || []) assert.ok(!c.test(x), `${where}: Rückmeldung „${plainOf(c.msg).slice(0, 50)}“ trifft ${x} (Antwort ${S.answer})`);
        }
      });
    }
  }
  assert.ok(nNum > 600 && nMc > 400, `${nNum} Rechen-, ${nMc} MC-Fragen`);
});

test('Alle Multiple-Choice-Fragen der Welt: richtige Antwort höchstens in jeder dritten Frage die längste', () => {
  const mcOf = steps => steps.filter(S => S.kind === 'mcq').map(S => S.opts);
  const run = oneRun(7).flatMap(([, steps]) => mcOf(steps));
  const all = [...W5.comic.filter(p => p.q).map(p => p.q.opts), ...run, ...W5.errors.map(I => I.reason.opts), ...W5.boss.MC.map(m => m.opts)];
  assert.ok(all.length >= 40, `nur ${all.length} Listen`);
  assert.ok(longestShare(all) <= .34, `Welt 5: richtige Antwort in ${Math.round(longestShare(all) * 100)} % der Fragen strikt die längste`);
  // Zufallsmodi über viele Durchgänge
  for (const [name, make] of [['Trainer', trainerSteps], ['Spektrum', spektrumSteps]]) {
    const lists = SEEDS(200).flatMap(s => mcOf(make(s)));
    assert.ok(longestShare(lists) <= .34, `${name}: richtige Antwort zu oft die längste (${longestShare(lists)})`);
  }
  for (const [name, steps] of [['Labor', W5.labor], ['Licht', W5.licht], ['Grußkarten', grussSteps(0)]]) {
    const lists = mcOf(steps);
    if (lists.length >= 3) assert.ok(longestShare(lists) <= .34, `${name}: richtige Antwort zu oft die längste`);
  }
});

/** Anteil der Fragen, bei denen die richtige Antwort strikt die kürzeste ist */
function shortestShare(list) {
  let n = 0, shortest = 0;
  for (const opts of list) {
    n++;
    const ok = lenOf(opts.find(o => o.ok).t), other = Math.min(...opts.filter(o => !o.ok).map(o => lenOf(o.t)));
    if (ok < other) shortest++;
  }
  return shortest / n;
}

test('Alle Multiple-Choice-Fragen der Welt: richtige Antwort höchstens bei 35 % strikt die kürzeste und manchmal die längste', () => {
  const mcOf = steps => steps.filter(S => S.kind === 'mcq').map(S => S.opts);
  const fixed = [...W5.comic.filter(p => p.q).map(p => p.q.opts), ...mcOf(W5.labor), ...mcOf(W5.herleitung), ...mcOf(W5.licht),
    ...W5.errors.map(I => I.reason.opts), ...W5.boss.MC.map(m => m.opts)];
  const groups = {
    'feste Karten': fixed,
    Trainer: SEEDS(200).flatMap(s => mcOf(trainerSteps(s))),
    Spektrum: SEEDS(200).flatMap(s => mcOf(spektrumSteps(s))),
    Grußkarten: [0, 1, 2, 3, 4, 5].flatMap(i => mcOf(grussSteps(i)))
  };
  for (const [name, list] of Object.entries(groups)) {
    assert.ok(list.length >= 10, `${name}: nur ${list.length} Listen`);
    assert.ok(shortestShare(list) <= .35, `${name}: richtige Antwort in ${Math.round(shortestShare(list) * 100)} % der Fragen strikt die kürzeste`);
  }
  const pooled = Object.values(groups).flat();
  assert.ok(shortestShare(pooled) <= .35, `Welt 5 gesamt: ${Math.round(shortestShare(pooled) * 100)} % strikt die kürzeste`);
  // Je Karte (feste Karten, ein Durchgang der Zufallsmodi): auch einzelne Kartenarten dürfen das Muster nicht haben
  const run = oneRun(7).flatMap(([, steps]) => mcOf(steps));
  assert.ok(shortestShare([...fixed, ...run]) <= .35, `ein Durchgang: ${Math.round(shortestShare([...fixed, ...run]) * 100)} % strikt die kürzeste`);
  const longN = fixed.filter(opts => lenOf(opts.find(o => o.ok).t) > Math.max(...opts.filter(o => !o.ok).map(o => lenOf(o.t)))).length;
  assert.ok(longN >= 3, `richtige Antwort nur in ${longN} festen Karten die längste`);
});

/* ---------------- Schall-Aufgaben: Formeln klar getrennt, Toleranz 1 %, falsche Formel erkannt ----------------
   Gerechnet wie in der Schule: Faktor auf 3 geltende Ziffern, Ergebnis auf 3 geltende Ziffern. */
const r3 = x => Number(x.toPrecision(3));
const accepts = (S, x) => Math.abs(x - S.answer) <= (S.tol != null ? S.tol : Math.abs(S.answer) * (S.rel || .02));
const checkFor = (S, x) => (S.checks || []).find(c => c.test(x));

test('Rechen-Trainer: 1000 Zufallsdurchgänge – Quell- und Beobachterformel ≥ 3 % auseinander, Rundung auf 3 Stellen reicht', () => {
  const C = 343;
  let n = 0;
  for (const seed of SEEDS(1000)) {
    const tasks = K.trainerTasks(seed);
    const steps = tasks.flatMap(t => W5.trainerBuild(t));
    tasks.forEach((t, ti) => {
      const S = steps[2 * ti + 1];
      assert.equal(S.kind, 'num');
      near(S.answer, t.answer, 1e-9);
      if (t.type === 'soundSrc' || t.type === 'soundObs') {
        n++;
        assert.equal(t.kmh / 3.6, t.v, `v = ${t.kmh} km/h : 3,6 ist keine ganze Zahl`);
        assert.ok(t.v >= 60 && t.v <= 90);
        assert.equal(S.rel, D.REL_SOUND);
        const src = t.type === 'soundSrc', A = t.kind.endsWith('A');
        const good = src ? (A ? C / (C - t.v) : C / (C + t.v)) : (A ? (C + t.v) / C : (C - t.v) / C);
        const bad = src ? (A ? (C + t.v) / C : (C - t.v) / C) : (A ? C / (C - t.v) : C / (C + t.v));
        const wrongVal = t.f * bad;
        assert.ok(Math.abs(wrongVal - t.answer) / t.answer >= .03, `Formeln nur ${Math.abs(wrongVal / t.answer - 1)} auseinander`);
        const student = r3(t.f * r3(good)), wrongStudent = r3(t.f * r3(bad));
        assert.ok(accepts(S, student), `${t.kind}: gerundet ${student} statt ${t.answer} nicht angenommen`);
        assert.ok(!checkFor(S, student), `${t.kind}: Rückmeldung trifft die gerundete richtige Antwort`);
        assert.ok(!accepts(S, wrongVal) && !accepts(S, wrongStudent), `${t.kind}: falsche Formel wird angenommen`);
        for (const x of [wrongVal, wrongStudent]) {
          const c = checkFor(S, x);
          assert.ok(c && /Formel/.test(c.msg) && /(Quelle|Beobachter)\*\*/.test(c.msg), `${t.kind}: falsche Formel (${x}) nicht erkannt`);
        }
        // km/h statt m/s und Lichtgeschwindigkeit werden erkannt
        assert.ok(checkFor(S, t.wrong.find(w => w.id === 'kmh').value), `${t.kind}: km/h nicht erkannt`);
        assert.ok(checkFor(S, t.wrong.find(w => w.id === 'light').value), `${t.kind}: Lichtgeschwindigkeit nicht erkannt`);
      }
      if (t.type === 'soundInv') {
        const student = r3(C * (1 - r3(t.f / t.fHeard)));
        assert.ok(accepts(S, student), `Umkehraufgabe: gerundet ${student} statt ${t.answer}`);
        const obs = t.wrong.find(w => w.id === 'obs').value;
        assert.ok(obs / t.answer >= 1.06 && !accepts(S, obs) && checkFor(S, obs), 'Umkehraufgabe: Beobachterformel nicht erkannt');
      }
      if (t.type === 'light') {
        const k = D.kFactor(t.beta), student = r3(t.lam * r3(t.kind === 'lightR' ? k : 1 / k));
        assert.ok(accepts(S, student), `Licht: gerundet ${student} statt ${t.answer}`);
        for (const w of t.wrong) {
          assert.ok(Math.abs(w.value - t.answer) / t.answer >= .03, `Licht: ${w.id} zu nah an der Lösung`);
          assert.ok(!accepts(S, w.value) && checkFor(S, w.value), `Licht: ${w.id} nicht erkannt`);
        }
      }
      if (t.type === 'radar') {
        const student = r3(2 * r3(t.v) / 3e8 * t.fGHz * 1e9);
        assert.ok(accepts(S, student), `Radar: gerundet ${student} statt ${t.answer}`);
        assert.ok(checkFor(S, t.answer / 2) && checkFor(S, t.wrong.find(w => w.id === 'kmh').value), 'Radar: typische Fehler nicht erkannt');
      }
      if (t.type === 'redshift') {
        const student = r3(r3(Math.abs(t.dl) / 656.3) * 3e5);
        assert.ok(accepts(S, student), `Rotverschiebung: gerundet ${student} statt ${t.answer}`);
        near(t.answer, Math.abs(t.lamObs - 656.3) * 3e5 / 656.3, 1e-6 * t.answer + .5);
      }
    });
  }
  assert.ok(n >= 2000);
});

test('Spektrallinien: 1000 Zufallsdurchgänge – Zahlen aus den angezeigten Werten, Linien konsistent', () => {
  for (const seed of SEEDS(1000)) {
    const [star, galaxy, binary, andromeda, ship] = K.spectrumCases(seed);
    near(star.answer, Math.abs(star.dl) * 3e5 / 656.3, 1e-9);
    assert.equal(star.away, star.dl > 0);
    assert.ok(Math.abs(star.dl) >= .1, 'Verschiebung ablesbar');
    near(galaxy.z, (galaxy.lamK - 393.4) / 393.4, 1e-12);
    assert.ok(galaxy.z > 0 && galaxy.z < .04);
    near(binary.answer * 2, binary.full, 1e-9);
    assert.ok(binary.lmax > 656.3 && binary.lmin < 656.3);
    assert.equal(andromeda.away, false);
    nearRel(andromeda.answer, 300, .02);
    near(ship.lamObs / ship.lam0, ship.k, 1e-12);
    near(D.kFactor(ship.beta), ship.k, 1e-12);
    const steps = spektrumSteps(seed);
    assert.equal(steps.length, 12);
  }
});

/* ---------------- „So fängt die Rechnung an“ verrät nie das Ergebnis (wie Welt 4) ---------------- */
const NUM_RE = /(?<![\p{L}\p{N}_^′'.,]|\^-)(\d{1,3}(?: \d{3})+|\d+)(?:,(\d+))?(?:\s*·\s*10\^\(?(-?\d+)\)?)?/gu;
const mathText = tex => plainOf(`$${tex}$`).replace(/−/g, '-');
const numbersIn = tex => [...mathText(tex).matchAll(NUM_RE)].map(m => parseFloat(m[1].replace(/ /g, '') + (m[2] ? '.' + m[2] : '')) * (m[3] ? 10 ** +m[3] : 1));
function hintParts(solution) {
  const m = /^[^$]*\$([^$]+)\$/.exec(firstStepOf(solution));
  if (!m) return [];
  const parts = [];
  let depth = 0, from = 0;
  for (let i = 0; i < m[1].length; i++) {
    const ch = m[1][i];
    if (ch === '{') depth++;
    else if (ch === '}') depth--;
    else if (depth === 0 && (ch === '=' || ch === '≈')) { parts.push(m[1].slice(from, i)); from = i + 1; }
  }
  parts.push(m[1].slice(from));
  return parts.length > 1 ? parts.slice(1) : parts;
}
function hintLeaks(solution, answer, tol) {
  for (const part of hintParts(solution)) {
    const nums = numbersIn(part);
    const rest = mathText(part).replace(NUM_RE, '').replace(/[\s\p{L}/µ°%+-]/gu, '');
    if (nums.length !== 1 || rest) continue;
    if ([-9, -6, -3, 0, 3, 6, 9].some(k => Math.abs(Math.abs(nums[0]) * 10 ** k - Math.abs(answer)) <= tol)) return nums[0];
  }
  return undefined;
}
/** Steht die gesuchte Zahl im Tipp? Werte, die schon in der Aufgabe stehen (z. B. c = 343 m/s), verraten nichts. */
const numsOfText = s => numbersIn(plainOf(s).replace(/\$/g, ''));
const tipLeaks = (hint, answer, tol, q = '') => {
  const given = numsOfText(q);
  return numsOfText(hint).find(x => Math.abs(Math.abs(x) - Math.abs(answer)) <= tol && !given.includes(x));
};

test('Rechenhinweis und Tipp verraten nie die Antwort (alle Modi, Boss)', () => {
  // Prüfung der Prüfung: „Ansatz = Ergebnis“ wird erkannt, „Größe = Ansatz = Ergebnis“ nicht
  assert.equal(hintLeaks('$\\frac{1}{1 − 0{,}5} = 2$', 2, .02), 2);
  assert.equal(hintLeaks('$f\'/f = \\frac{c}{c − v} = \\frac{1}{1 − 0{,}5} = 2$', 2, .02), undefined);
  assert.equal(tipLeaks('Erst $v$ umrechnen: $90 : 3{,}6 = 25$ m/s.', 25, .1), 25);
  let n = 0;
  const all = [...[7, ...SEEDS(300)].flatMap(s => oneRun(s).flatMap(([mode, steps]) => steps.map((S, i) => [`${mode} ${i + 1}`, S]))),
    ...W5.boss.CALC.map((c, i) => [`Boss B${i + 1}`, c])];
  for (const [where, S] of all) {
    if (S.kind && S.kind !== 'num') continue;
    n++;
    const tol = S.tol != null ? S.tol : Math.abs(S.answer) * (S.rel || .02);
    assert.equal(hintLeaks(S.solution, S.answer, tol), undefined, `${where}: „${plainOf(firstStepOf(S.solution))}“ enthält die Antwort ${S.answer}`);
    assert.equal(tipLeaks(S.hint, S.answer, tol, S.q), undefined, `${where}: Tipp „${plainOf(S.hint)}“ enthält die Antwort ${S.answer}`);
    assert.ok(firstStepOf(S.solution), `${where}: Lösungsweg beginnt nicht mit „Größe = Ansatz“`);
  }
  assert.ok(n > 2000, `nur ${n} Rechenfragen`);
});

/* ---------------- Fehlerjagd, Boss, Spickzettel ---------------- */
test('Fehlerjagd: je Karte genau eine falsche Zeile, jede richtige Zeile begründet, ausgewogene Begründungen', () => {
  const items = W5.errors;
  assert.ok(items.length >= 10);
  const mcs = [];
  items.forEach((I, i) => {
    const where = `Karte ${i + 1}`;
    assert.ok(I.title && I.lines.length === 3, `${where}: Zeilen`);
    assert.equal(I.lines.filter(l => l.wrong).length, 1, `${where}: nicht genau eine falsche Zeile`);
    for (const l of I.lines) if (!l.wrong) assert.ok(l.ok && l.ok.startsWith('Stimmt'), `${where}: Zeile ohne Stimmt-Begründung`);
    checkMc(I.reason.opts, where);
    assert.ok(I.reason.hint, `${where}: Tipp fehlt`);
    mcs.push(I.reason.opts);
    for (const x of [...I.lines.map(l => l.t + ' ' + (l.ok || '')), ...I.reason.opts.map(o => o.t + ' ' + o.why)]) TEXT_RULES(x, where);
  });
  // Pflicht-Fallen: c beim Schall, Vorzeichen, „immer höher“, „lauter = höher“, Licht mit Schallformel, z ≈ v/c, Radar
  const wrong = items.map(I => plainOf(I.lines.find(l => l.wrong).t)).join(' | ');
  for (const re of [/3·10\^8/, /entfernt sich/, /immer höher/, /lauter/, /0,6·c/]) assert.match(wrong, re);
  assert.ok(longestShare(mcs) <= .34, `Fehlerjagd: richtige Begründung zu oft die längste (${longestShare(mcs)})`);
});

test('Boss: Teil A–D, 37 Punkte, ca. 20 % Wiederholung aus Welt 1 bis 4, Schall-Aufgaben trennscharf', () => {
  const B = W5.boss;
  assert.equal(B.TOTAL, 37);
  assert.equal(B.MC.length + 2 * B.CALC.length + 6 + 3 * B.EXPLAIN.length, 37);
  assert.equal(B.REPEAT, B.MC.filter(m => m.world !== 'w5').length + 2 * B.CALC.filter(c => c.world !== 'w5').length);
  const share = B.REPEAT / B.TOTAL;
  assert.ok(share >= .15 && share <= .25, `Wiederholung ${share}`);
  for (const w of ['w1', 'w2', 'w3', 'w4']) assert.ok(B.MC.some(m => m.world === w) || B.CALC.some(c => c.world === w), `keine Wiederholung aus ${w}`);
  for (const x of [...B.MC, ...B.CALC, ...B.EXPLAIN]) assert.ok(vm.runInContext('WORLD_INDEX', WORLD).some(wi => wi.id === x.world) && x.mode, 'Welt/Modus fehlt');
  B.MC.forEach((m, i) => { checkMc(m.opts, `MC ${i + 1}`); TEXT_RULES(m.q, `MC ${i + 1}`); assert.ok(m.hint, `MC ${i + 1}: Tipp fehlt`); });
  assert.ok(longestShare(B.MC.map(m => m.opts)) <= .34, 'Boss: richtige Antwort zu oft die längste');
  for (const c of B.CALC) {
    const tol = c.tol != null ? c.tol : Math.abs(c.answer) * c.rel;
    assert.ok(Number.isFinite(c.answer) && tol > 0 && tol <= Math.abs(c.answer) * .021 + 1e-9, `Toleranz ${tol} zu ${c.answer}`);
    for (const s of [-1, 0, 1]) for (const k of c.checks || []) assert.ok(!k.test(c.answer + s * tol), `Typfehler-Prüfung trifft die Antwort (${c.answer})`);
  }
  // B1 Quelle nähert sich, B2 Beobachter nähert sich: die jeweils andere Formel liegt > 4 % daneben und wird erkannt
  const [B1, B2, B3, B4, B5, B6, B7] = B.CALC;
  near(B1.answer, 400 * 343 / 263, 1e-9);
  near(B2.answer, 500 * 413 / 343, 1e-9);
  for (const [c, wrongVal] of [[B1, D.obsApproach(400, 80)], [B2, D.srcApproach(500, 70)]]) {
    assert.ok(Math.abs(wrongVal / c.answer - 1) > .04);
    assert.equal(c.rel, D.REL_SOUND);
    for (const x of [wrongVal, r3(wrongVal)]) {
      assert.ok(!accepts(c, x), 'falsche Formel angenommen');
      assert.ok(/Formel/.test((checkFor(c, x) || {}).msg || ''), `falsche Formel (${x}) nicht erkannt`);
    }
    assert.ok(accepts(c, r3(c.answer)), 'auf 3 Stellen gerundet nicht angenommen');
  }
  near(B3.answer, 900, 1e-9);
  near(B4.answer, 100.56, .01);
  near(B5.answer, 4000, 1e-6);
  near(B6.answer, 10, 1e-12);
  near(B7.answer, 4, 1e-12);
  // Teil C und D
  assert.equal(B.DERIVATION.length, 6);
  assert.equal(B.DERIVATION[0].need, '');
  for (const s of B.DERIVATION.slice(1)) assert.ok(s.need.length > 10);
  for (const e of B.EXPLAIN) assert.ok(e.keys.length >= 4 && e.q.length > 60 && e.id);
  // Notenschlüssel identisch mit Welt 1 und 2
  const grades = src => /const GRADES = (\[.*\]);/.exec(src)[1];
  assert.equal(grades(SRC['boss.js']), grades(read('../public/js/w2/boss.js')));
  assert.equal(grades(SRC['boss.js']), grades(read('../public/js/w1/boss.js')));
});

test('Spickzettel: alle Formeln, Fehlerliste, Bonus markiert, ohne Emojis', () => {
  const N = W5.spick;
  assert.ok(N.length >= 8);
  for (const n of N) for (const t of n.b) TEXT_RULES(t, n.h);
  assert.ok(N.filter(n => /^Bonus/.test(n.h)).length >= 1, 'Bonus-Abschnitt fehlt');
  const all = N.flatMap(n => n.b).join(' ');
  for (const tex of ['\\frac{c}{c − v}', '\\frac{c}{c + v}', '\\frac{c + v}{c}', '\\frac{c − v}{c}', '\\sqrt{\\frac{1 + v/c}{1 − v/c}}', 'z = \\frac{Δλ}{λ}']) assert.ok(all.includes(tex), `Spickzettel ohne ${tex}`);
  assert.ok(N.some(n => /Fehler/.test(n.h) && n.b.every(t => /✗.*✓/.test(t))), 'Fehlerliste mit ✗ → ✓');
});

/* ---------------- Quelltext: Texte und Kontexte für Claude ---------------- */
test('Quelltext der Welt: keine Emojis, Aufgaben für Claude ohne Spielangaben', () => {
  for (const [f, src] of Object.entries(SRC)) {
    TEXT_RULES(src, f);
    for (const m of src.matchAll(/\b(?:task|ctx): (['`])((?:\\.|(?!\1)[^\\])*)\1/g)) {
      assert.ok(!GAME_REF.test(m[2]), `${f}: Spielangabe in „${m[2].slice(0, 80)}“`);
    }
  }
});

/* ---------------- Korrekturrunde 1.5.x ---------------- */
test('Boss Teil C: dieselbe freie Gruppe wie im Herleitungs-Modus (Schritte 3 und 4 tauschbar)', () => {
  assert.match(SRC['boss.js'], /steps: DERIVATION[^\n]*free: \[\[3, 4\]\]/);
  assert.match(SRC['herleitung.js'], /steps: SRC, free: \[\[3, 4\]\]/);
});

test('Rechen-Trainer: Schall-Lösungen liegen mehr als 3 % von c = 343 entfernt', () => {
  for (const seed of SEEDS(1500)) for (const t of K.trainerTasks(seed)) {
    if (t.type === 'soundSrc' || t.type === 'soundObs') assert.ok(Math.abs(t.answer - 343) > .03 * t.answer, `Seed ${seed}: ${t.answer} ≈ 343`);
  }
});

test('Multiple Choice: die richtige Antwort ist höchstens in 45 % der festen Fragen die kürzeste', () => {
  const mcOf = steps => steps.filter(S => S.kind === 'mcq').map(S => S.opts);
  const all = [...W5.comic.filter(p => p.q).map(p => p.q.opts), ...mcOf(W5.labor), ...mcOf(W5.licht), ...mcOf(grussSteps(0)), ...W5.errors.map(I => I.reason.opts), ...W5.boss.MC.map(m => m.opts)];
  const shortest = all.filter(o => lenOf(o.find(x => x.ok).t) < Math.min(...o.filter(x => !x.ok).map(x => lenOf(x.t)))).length;
  assert.ok(shortest / all.length <= .45, `${shortest} von ${all.length} Fragen: richtige Antwort strikt die kürzeste`);
});

test('Licht: die Lichtkurve fehlt in beiden Richtungen, solange eine Lichtfrage offen ist', () => {
  assert.match(SRC['licht.js'], /dir: k === 'light' \? undefined/);
});

/* ---------------- 2.0 Inhaltskorrekturen ---------------- */
test('2.0 w5-01: „ihrer“ ohne Bezug ist weg, Antwort bleibt √3', () => {
  assert.ok(!SRC['licht.js'].includes('aus ihrer Sicht'));
  assert.ok(SRC['licht.js'].includes('auch in diesem System.'));
});
test('2.0 w5-03: Exoplaneten-Wackeln „einige bis einige zehn m/s“, ohne neue Zahl', () => {
  for (const f of ['spektrum.js', 'spick.js']) {
    assert.ok(SRC[f].includes('einigen bis einigen zehn m/s'), f);
    assert.ok(!/mit einigen m\/s/.test(SRC[f]), f);
    assert.ok(!SRC[f].includes('56 m/s'), f);
  }
});
test('2.0 w5-03/w5-01: Korrekturen sind beim Fehlerheft angemeldet', () => {
  const calls = [];
  const ctx = vm.createContext({ console, Math, JSON, Date, window: {}, document: {}, Fehlerheft: { correct: (w, p) => calls.push([w, p]) } });
  for (const f of ['../public/js/merge.js', '../public/js/core.js', '../public/js/ui.js', '../public/js/w5/physics.js', '../public/js/w5/kit.js', '../public/js/w5/w5.js']) vm.runInContext(read(f), ctx, { filename: f });
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0], 'w5');
  assert.ok(calls[0][1].some(p => p[0].includes('aus ihrer Sicht') && p[1].includes('in diesem System')));
});
test('2.0 w5-N1: Sirene startet nach App-Wechsel wieder', () => {
  const m = SRC['labor.js'].match(/function toneUpdate\(sm\) \{([^\n]*)\}/);
  assert.ok(m && /playingB && tone && !tone\.alive && !document\.hidden\) startTone\(\)/.test(m[1]));
});

/* ---------------- 2.0 Atmosphäre: Ambient und Themen-Feier ---------------- */
function loadAtmo() {
  const types = {}, bursts = [], rects = [];
  const P = { U: 2, worlds: {}, define: (n, d) => { types[n] = d; }, burst: (x, y, t, n, o) => { bursts.push([t, n, o]); } };
  const ctx = vm.createContext({ console, Math, JSON, Date, window: {}, document: {}, Particles: P, Fx: { celebrations: {} } });
  for (const f of ['../public/js/merge.js', '../public/js/core.js', '../public/js/ui.js', '../public/js/w5/physics.js', '../public/js/w5/kit.js', '../public/js/w5/w5.js']) vm.runInContext(read(f), ctx, { filename: f });
  const g = { fillRect: (x, y, w, h) => rects.push([x, y, w, h]), set globalAlpha(v) {}, set fillStyle(v) {} };
  return { types, bursts, rects, P, Fx: vm.runInContext('Fx', ctx), g };
}
test('2.0 Ambient: Typ w5ring ist angemeldet, zeichnet nur ganzzahlig', () => {
  const A = loadAtmo();
  assert.equal(A.P.worlds.w5.type, 'w5ring');
  assert.ok(A.P.worlds.w5.rate > 0 && A.P.worlds.w5.rate <= 2);
  const p = { x: 100.4, y: 50.6, t: 0, life: 4 }; A.types.w5ring.spawn(p);
  A.types.w5ring.draw(A.g, Object.assign(p, { t: 2 }), .5);
  assert.ok(A.rects.length > 8);
  assert.ok(A.rects.every(r => r.every(Number.isInteger)));
});
test('2.0 Themen-Feier: Schallwellenringe, höchstens 1,2 s', () => {
  const A = loadAtmo();
  assert.equal(typeof A.Fx.celebrations.w5, 'function');
  A.Fx.celebrations.w5(100, 100);
  const waves = A.bursts.filter(b => b[0] === 'w5wave');
  assert.equal(waves.length, 4);
  let max = 0;
  for (const [, , o] of waves) { const p = { x: 1, y: 1 }; A.types.w5wave.spawn(p, o); max = Math.max(max, p.life); }
  assert.ok(max <= 1.2 + 1e-9, 'Dauer ' + max);
});

/* ---------------- 2.0 Comic ---------------- */
test('2.0 Comic: Panels zeichnen sich, Blasen poppen, Parallaxe, Speedlines nur als Deko', () => {
  const c = SRC['comic.js'];
  assert.ok(c.includes('kk-draw') && c.includes('kk-fill') && c.includes('kk-pop'));
  assert.ok(c.includes('w5-doodle') && c.includes('w5-speed'));
  assert.ok(!/Math\.random|setInterval|requestAnimationFrame\(\s*function/.test(c.replace(/requestAnimationFrame\(\(\) => requestAnimationFrame/g, '')), 'keine eigene Schleife');
  const css = read('../public/css/w5.css');
  assert.ok(/data-fx="aus"\][^{]*w5-speed/.test(css) && /data-fx="dezent"\][^{]*w5-speed/.test(css));
});

/* ---------------- 2.0 Klang ---------------- */
test('2.0 Klang: Simulations-Ereignisse sind phys, Bedienklänge ui mit 3 Varianten', () => {
  const ctx = vm.createContext({ console, Math, JSON, Date, window: {}, document: {} });
  for (const f of ['../public/js/merge.js', '../public/js/core.js', '../public/js/ui.js', '../public/js/w5/physics.js', '../public/js/w5/kit.js', '../public/js/w5/w5.js']) vm.runInContext(read(f), ctx, { filename: f });
  const reg = vm.runInContext('Sound._test.REG', ctx);
  for (const n of ['w5Siren', 'w5Tick', 'w5Letter', 'w5Turn']) assert.equal(reg[n].cls, 'phys', n);
  for (const n of ['w5Tick', 'w5Letter', 'w5Turn']) assert.equal(reg[n].vary, false, n);
  for (const n of ['w5Grab', 'w5Drop', 'w5Shift']) { assert.equal(reg[n].cls, 'ui', n); assert.equal(reg[n].variants, 3, n); }
});
test('2.0 Klang: Labor und Grüße rufen die Physik-Klänge an den Ereigniszeitpunkten', () => {
  assert.ok(/w5Tick/.test(SRC['labor.js']) && /w5Grab/.test(SRC['labor.js']) && /w5Drop/.test(SRC['labor.js']));
  assert.ok(/w5Letter/.test(SRC['gruss.js']) && /w5Turn/.test(SRC['gruss.js']));
  // der Dauerton verrät keine noch verborgene Antwort
  assert.ok(/earHidden\(hear\)/.test(SRC['labor.js']));
});
test('2.0 Moduskarten tragen music, Figuren Sprüche', () => {
  assert.match(SRC['w5.js'], /music: 'lively'/);
  assert.match(SRC['w5.js'], /Figures\.lines\.w5sani/);
});
