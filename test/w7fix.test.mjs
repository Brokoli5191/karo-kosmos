import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

/* ---------- Welt 7 im VM: core.js, sprites.js, ui.js und alle Welt-7-Dateien in Ladereihenfolge ---------- */
const W7_FILES = ['physics.js', 'sprites.js', 'kit.js', 'w7.js', 'comic.js', 'labor.js', 'wien.js', 'hrd.js', 'leben.js', 'sonne.js', 'detektiv.js', 'errors.js', 'boss.js', 'spick.js'];
const read = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');
function loadWorld7() {
  const ctx = vm.createContext({ console, window: {}, setTimeout, clearTimeout, performance: { now: () => 0 } });
  ctx.globalThis = ctx;
  for (const f of ['core.js', 'sprites.js', 'ui.js', ...W7_FILES.map(f => 'w7/' + f)]) vm.runInContext(read('../public/js/' + f), ctx, { filename: f });
  return ctx;
}
const W = loadWorld7();
const get = expr => vm.runInContext(expr, W);
const S = get('KKStar');
const W7 = get('W7');
const D = W7.data;
const plainOf = s => get('plain')(s);
const near = (a, b, eps) => assert.ok(Math.abs(a - b) <= eps, `${a} ≉ ${b}`);
const lg = Math.log10;

/* ---------- Fix-Runde: Boss Teil C ---------- */
test('Boss Teil C: orderBad nimmt genau die Reihenfolgen an, die die Abhängigkeiten erlauben (Start fest: Ablesen)', () => {
  const Bo = D.boss, orderBad = get('orderBad');
  // Abhängigkeiten: Ablesen(0) < Umrechnen(1) < Einsetzen(3); Umstellen(2) < Einsetzen(3); Einsetzen < Ins HRD(4) < Lebensabschnitt(5)
  const deps = [[0, 1], [1, 3], [2, 3], [3, 4], [4, 5]];
  const valid = o => deps.every(([a, b]) => o.indexOf(a) < o.indexOf(b));
  const perms = a => (a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])));
  assert.match(plainOf(Bo.PRO_TASK), /beginnt mit dem Ablesen/);
  let n = 0;
  for (const o of perms([0, 1, 2, 3, 4, 5])) {
    const accepted = orderBad(o, Bo.PRO_FREE) === -1;
    if (o[0] === 0) { assert.equal(accepted, valid(o), o.join('')); n++; }
    if (accepted) assert.ok(valid(o), 'akzeptiert, aber verletzt eine Abhängigkeit: ' + o.join(''));
  }
  assert.equal(n, 120);
  // Umstellen nennt keine falsche Abhängigkeit mehr
  assert.ok(!/welche Wellenlänge im Spektrum das Maximum ist/.test(Bo.PRO[2].need));
});

/* ---------- Fix-Runde: Stern-Detektiv und Wien-Rechner ---------- */
test('Detektiv: gezeigtes λ = λ der Lösung, Schritt-3-Text hat ein Subjekt, "Nano wie Mikro" bekommt eine eigene Rückmeldung', () => {
  const DT = D.detektiv, B = S.B_HEFT;
  for (let seed = 1; seed <= 400; seed++) for (let k = 0; k < DT.N_CASES; k++) {
    const c = DT.makeCase(seed, k);
    assert.ok(Number.isInteger(c.nm), `λ ganzzahlig ${seed}/${k}`);
    near(c.Tans * c.nm * 1e-9, B, 1e-12);
    const [q1, , q3] = DT.questions(c);
    assert.ok(q1.q.includes(`${c.nm}\\,\\text{nm}`), 'gezeigtes λ');
    assert.ok(plainOf(q1.solution).includes(String(c.nm)), 'Lösung nennt dasselbe λ');
    assert.ok(!/Diagramm (liegt|gehört)/.test(q3.task), q3.task);
    assert.ok(/ er (liegt|gehört)/.test(q3.task), q3.task);
    const hit = q1.checks.find(ch => ch.test(c.Tans * 1e-3));
    assert.ok(hit && /Nano heißt/.test(hit.msg), `Nano/Mikro ${seed}/${k}`);
  }
});

test('Wien-Rechner: 500 nm heißt nie "im Grünen"; Auftrag 6 der Zeitreise sagt nichts Falsches über Supernovae', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const t = D.wien.GEN.color(W7.rng(seed));
    assert.ok(t.given.nm >= 510 && t.given.nm <= 540, `nm ${t.given.nm}`);
  }
  const txt = JSON.stringify(D.leben.TASKS);
  assert.ok(!/Supernovae gibt es nur/.test(txt));
  assert.ok(/Ein einzelner Stern explodiert nur dann als Supernova/.test(txt));
});

test('HRD-Sirius-B-Frage: kein Ablenker ist eine wahre Aussage über die Entfernung', () => {
  const src = read('../public/js/w7/hrd.js');
  assert.ok(!src.includes("'Sirius B ist viel weiter entfernt als die Sonne.'"));
});
