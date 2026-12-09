import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

import '../public/js/w9/physics.js';

const K = globalThis.KKKepler;
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} ≉ ${b}`);
const DAYS = K.YEAR_D;

test('Eratosthenes: 7,2° und 5000 Stadien ⇒ 250 000 Stadien, Stadion 157,5 bis 185 m ⇒ 39 000 bis 46 000 km', () => {
  near(K.circumference(7.2, 5000), 250000, 1e-6);
  near(K.angleFrom(250000, 5000), 7.2, 1e-12);
  near(K.arcFrom(250000, 7.2), 5000, 1e-9);
  near(360 / 7.2, 50, 1e-12);
  const lo = 250000 * K.STADION.min / 1000, hi = 250000 * K.STADION.max / 1000;
  assert.ok(lo > 39000 && lo < 40000, 'untere Grenze ' + lo);
  assert.ok(hi > 46000 && hi < 47000, 'obere Grenze ' + hi);
  near(250000 * 160 / 1000, 40000, 1e-9);
  // Schattenwinkel aus Stab und Schatten und zurück
  for (const a of [1, 7.2, 20, 45]) near(K.shadowAngle(1, K.shadowLength(1, a)), a, 1e-9);
  // 1° Breite ≈ 111 km (40 000 km / 360°)
  near(K.U_EARTH_KM / 360, 111.1, .05);
});

test('Kepler 3: T²/a³ ≈ 1 für alle Planeten, Halley ≈ 75 a, Monde haben eine andere Konstante', () => {
  assert.equal(K.PLANETS.length, 8);
  for (const p of K.PLANETS) assert.ok(Math.abs(K.keplerConst(p.T, p.a) - 1) < .01, `${p.name}: ${K.keplerConst(p.T, p.a)}`);
  near(K.periodFrom(17.8), 75.1, .05);
  for (const x of [.4, 1.7, 5.2, 30]) { near(K.axisFrom(K.periodFrom(x)), x, 1e-9); near(K.periodFrom(x, 2, 3), 3 * Math.pow(x / 2, 1.5), 1e-9); }
  // Mond: T²/a³ ≈ 330 000 a²/AE³, Jupitermonde ≈ 1050: anderer Zentralkörper, andere Konstante
  const moon = K.MOONS.erde[0];
  const cMoon = K.keplerConst(moon.T / DAYS, moon.a / K.AU_KM);
  assert.ok(Math.abs(cMoon / 330000 - 1) < .01, 'Mond: ' + cMoon);
  const io = K.MOONS.jupiter[0];
  const cIo = K.keplerConst(io.T / DAYS, io.a / K.AU_KM);
  assert.ok(Math.abs(cIo / 1047 - 1) < .01, 'Io: ' + cIo);
  // alle Jupitermonde haben dieselbe Konstante (± 1 %)
  const cs = K.MOONS.jupiter.map(m => K.keplerConst(m.T, m.a));
  assert.ok(Math.max(...cs) / Math.min(...cs) < 1.01, 'Jupitermonde: ' + cs.join(', '));
  // die Falle: Mondabstand mit der Planeten-Konstante ≈ 26,6 Mio. km statt 384 400 km
  const trap = K.axisFrom(moon.T / DAYS) * K.AU_KM;
  assert.ok(trap > 26e6 && trap < 27.2e6, 'Falle: ' + trap);
});

test('Kepler 1 und 2: Fadenlänge 2a, gleiche Zeiten – gleiche Flächen, Tempo im Perihel : Aphel = (1 + e) : (1 − e)', () => {
  for (const e of [0, .017, .2, 1 / 3, .6, .967]) {
    // Gärtnerkonstruktion: r1 + r2 = 2a für jeden Punkt
    for (let t = 0; t < 6.3; t += .3) { const p = K.ellipsePoint(5, e, t); const s = K.strings(5, e, p.x, p.y); near(s.r1 + s.r2, 10, 1e-9); }
    // Flächensatz mit den exakten Orten aus M = E − e·sin E
    const area = K.ellipse(1, e).area;
    for (let k = 0; k < 12; k++) {
      const E1 = K.orbitAt(1, e, k / 12).E;
      let E2 = K.orbitAt(1, e, (k + 1) / 12).E;
      if (E2 < E1) E2 += 2 * Math.PI;
      near(K.sectorAreaE(1, e, E1, E2), area / 12, 1e-9);
    }
    // r·v ist in Perihel und Aphel gleich, Tempoverhältnis (1 + e)/(1 − e)
    const P = K.orbitAt(1, e, 0), A = K.orbitAt(1, e, .5);
    near(P.r * P.speed, A.r * A.speed, 1e-9);
    near(P.speed / A.speed, K.speedRatio(e), 1e-9);
  }
  near(K.eForSpeedRatio(2), 1 / 3, 1e-12);
  near(K.speedRatio(1 / 3), 2, 1e-12);
  // Erde: 29,3 km/s im Aphel ⇒ 30,3 km/s im Perihel
  near(29.3 * 152.1 / 147.1, 30.3, .01);
});

test('Planetarium: Rückläufigkeit rund um die Opposition, 780 Tage zwischen Oppositionen, beide Modelle zeigen dieselbe Richtung', () => {
  near(K.synodic(), 2.135, .001);
  near(K.synodic() * DAYS, 779.9, .3);
  const opts = { lambda0: 100, tOpp: 0 };
  const w = K.retroWindow(opts);
  assert.ok(Math.abs(w.t1 * DAYS + 36.3) < 1 && Math.abs(w.t2 * DAYS - 36.3) < 1, `Stillstände ${w.t1 * DAYS} / ${w.t2 * DAYS}`);
  assert.ok(Math.abs(w.days - 72.7) < 1, 'Dauer ' + w.days);
  assert.ok(Math.abs(w.arc - 15.9) < .5, 'Bogen ' + w.arc);
  assert.ok(K.isRetro(0, opts) && K.isRetro(K.synodic(), opts), 'In der Opposition ist Mars rückläufig');
  assert.ok(!K.isRetro(.3, opts) && !K.isRetro(-.3, opts) && !K.isRetro(1, opts), 'Fern der Opposition ist Mars rechtläufig');
  // In der Opposition: Erde und Mars auf derselben Seite der Sonne
  near(K.wrap180(K.sky(0, Object.assign({ incl: false }, opts)).helioE - K.sky(0, Object.assign({ incl: false }, opts)).helioM), 0, 1e-9);
  // Deferent (Marsbahn) + Epizykel (Erdbahn) liefert exakt dieselbe Richtung wie das heliozentrische Bild
  for (let t = -1; t <= 3; t += .05) {
    const s = K.sky(t, Object.assign({ incl: false }, opts));
    const g = K.epicycle(t, opts).planet;
    near(K.wrap180(Math.atan2(g.y, g.x) * 180 / Math.PI - s.lam), 0, 1e-9);
    near(Math.hypot(g.x, g.y), s.dist, 1e-12);
  }
  // Mars läuft um die Sonne nie rückwärts: helioM wächst immer
  for (let t = -1; t <= 3; t += .01) assert.ok(K.wrap180(K.sky(t + .01, opts).helioM - K.sky(t, opts).helioM) > 0);
});

test('Polarstern: 1000 Zufallsaufgaben passen zur Breite (1° ≈ 111 km)', () => {
  for (let seed = 1; seed <= 1000; seed++) {
    const rng = K.mulberry32(seed);
    for (const kind of ['south', 'north', 'dist']) {
      const t = K.polarisTask(rng, kind);
      if (kind === 'dist') { near(t.answer, Math.abs(t.alt2 - t.alt1) * K.KM_PER_DEG, 1e-9); assert.ok(t.answer > 500, 'zu nah: ' + t.answer); continue; }
      near(t.answer, t.alt1 + (kind === 'north' ? 1 : -1) * t.d / K.KM_PER_DEG, 1e-9);
      assert.ok(t.answer > 20 && t.answer < 75 && t.d >= 400, JSON.stringify(t));
    }
  }
});

test('Rechen-Trainer: 1000 Durchgänge, Antwort aus den angezeigten Werten, typische Fehler weit genug weg', () => {
  const MOON = K.MOONS.erde[0];
  const expect = T => ({
    kT: () => Math.pow(T.a, 1.5), ka: () => Math.pow(T.T, 2 / 3), kRef: () => T.ref.T * Math.pow(T.a2 / T.ref.a, 1.5),
    moonT: () => T.ref.T * Math.pow(T.a2 / T.ref.a, 1.5), moonA: () => T.ref.a * Math.pow(T.T2 / T.ref.T, 2 / 3),
    sat: () => MOON.T * Math.pow(T.a2 / MOON.a, 1.5) * 24, eU: () => 360 / T.alpha * T.s, eAlpha: () => 360 * T.s / 40000,
    eS: () => 40000 * T.alpha / 360, eStadien: () => 250000 * T.L / 1000, eMars: () => 360 / T.alpha * T.s
  })[T.type]();
  const seen = new Set();
  for (let seed = 1; seed <= 1000; seed++) {
    const set = K.trainerSet(K.mulberry32(seed));
    assert.equal(set.length, 7);
    for (const T of set) {
      seen.add(T.type);
      near(T.answer, expect(T), Math.abs(T.answer) * 1e-12);
      assert.ok(Number.isFinite(T.answer) && T.answer > 0, JSON.stringify(T));
      for (const w of T.wrong) assert.ok(Math.abs(w.v - T.answer) > .03 * Math.abs(T.answer), `${T.type}: Fehlerwert ${w.why} zu nah an der Antwort (${JSON.stringify(T)})`);
    }
  }
  assert.equal([...seen].sort().join(','), [...K.KEPLER_TYPES, ...K.ERATO_TYPES].sort().join(','));
});

/* ---------- Welt 9 im VM: core.js, sprites.js, ui.js und alle Welt-9-Dateien in Ladereihenfolge ---------- */
const W9_FILES = ['physics.js', 'sprites.js', 'draw.js', 'w9.js', 'comic.js', 'beweise.js', 'eratos.js', 'planetarium.js', 'kepler.js', 'zeitstrahl.js', 'rechnen.js', 'errors.js', 'boss.js', 'spick.js'];
function loadWorld9() {
  const ctx = vm.createContext({ console, window: {}, setTimeout, clearTimeout, performance: { now: () => 0 } });
  ctx.globalThis = ctx;
  const run = f => vm.runInContext(fs.readFileSync(new URL('../public/js/' + f, import.meta.url), 'utf8'), ctx, { filename: f });
  for (const f of ['core.js', 'sprites.js', 'ui.js', ...W9_FILES.map(f => 'w9/' + f)]) run(f);
  return ctx;
}
const W = loadWorld9();
const get = expr => vm.runInContext(expr, W);
const plainOf = s => get('plain')(s);
const Q = get('W9Q');
const KV = get('KKKepler');
const DERIV = get('W9Draw.ERATO_DERIV');
const src = f => fs.readFileSync(new URL('../public/js/w9/' + f, import.meta.url), 'utf8');

test('Welt-9-Registry: 10 Modi deklariert und gerendert, Formeln, Icons, Spick nach Boss', () => {
  const w = get('WORLDS.w9');
  assert.ok(w, 'Welt 9 nicht registriert');
  assert.ok(get("isWorldPlayable('w9')"));
  assert.equal(w.modes.map(m => m.id).join(','), 'comic,beweise,eratos,planetarium,kepler,zeitstrahl,rechnen,errors,boss,spick');
  const SPR = get('SPR');
  for (const m of w.modes) {
    assert.equal(typeof m.render, 'function', `Modus ${m.id} ohne render`);
    assert.ok(m.title && m.desc && m.icon, `Modus ${m.id} unvollständig`);
    assert.ok(SPR[m.icon], `Icon ${m.icon} fehlt`);
    assert.equal(typeof m.stars, 'boolean');
  }
  assert.ok(SPR.iW9, 'Welt-Icon fehlt');
  assert.equal(w.modes.find(m => m.id === 'spick').requires, 'boss');
  assert.equal(w.formulas.map(f => f.id).join(','), 'w9-kepler3,w9-erato,w9-flaeche');
  for (const f of w.formulas) {
    assert.ok(f.title && f.tex && f.note, `Formel ${f.id} unvollständig`);
    assert.ok(w.modes.some(m => m.id === f.unlock), `Formel ${f.id}: Modus ${f.unlock} fehlt`);
  }
  assert.equal(w.formulas[0].tex, '\\frac{T_1^2}{T_2^2} = \\frac{a_1^3}{a_2^3}');
  assert.equal(w.formulas[1].tex, 'U = \\frac{360°}{α}·s');
  assert.ok(/\(optional\)/.test(w.formulas[1].title), 'Eratosthenes-Formel muss „(optional)“ heißen');
  // Flächensatz in Perihel und Aphel: nicht in der Mitschrift, darum wie Eratosthenes „(optional)“
  assert.equal(w.formulas[2].tex, 'r_P·v_P = r_A·v_A');
  assert.ok(/\(optional\)/.test(w.formulas[2].title), 'Flächensatz-Formel muss „(optional)“ heißen');
  near(29.3 * 152.1 / 147.1, 30.3, .01);
  assert.ok(/147\{,\}1\$ Mio\. km und 30,3 km\/s/.test(w.formulas[2].note) && /152\{,\}1\$ Mio\. km und 29,3 km\/s/.test(w.formulas[2].note), 'Erdwerte im Flächensatz');
});

/* Alle Multiple-Choice-Fragen der Welt */
function allMcq() {
  const out = [];
  Q.comic.filter(p => p.q).forEach((p, i) => out.push({ where: 'comic ' + i, q: p.q.q, opts: p.q.opts }));
  Q.beweise.CLUES.forEach(c => out.push({ where: 'beweise ' + c.id, q: c.text, opts: c.opts }));
  Q.eratos.TASKS.filter(t => t.opts).forEach((t, i) => out.push({ where: 'eratos ' + i, q: t.q, opts: t.opts }));
  Q.planetarium.TASKS.filter(t => t.opts).forEach((t, i) => out.push({ where: 'planetarium ' + i, q: t.q, opts: t.opts }));
  Q.kepler.TASKS.filter(t => t.opts).forEach((t, i) => out.push({ where: 'kepler ' + i, q: t.q, opts: t.opts }));
  Q.errors.forEach((I, i) => out.push({ where: 'errors ' + i, q: I.reason.q, opts: I.reason.opts }));
  Q.boss.MC.forEach((m, i) => out.push({ where: 'boss ' + i, q: m.q, opts: m.opts }));
  return out;
}

test('Multiple Choice: genau eine richtige Antwort, jede Option mit eigener Begründung', () => {
  const all = allMcq();
  assert.ok(all.length >= 50, 'zu wenige MC-Fragen gefunden: ' + all.length);
  for (const m of all) {
    assert.equal(m.opts.filter(o => o.ok).length, 1, `${m.where}: nicht genau eine richtige Option`);
    assert.ok(m.opts.length >= 3, `${m.where}: weniger als drei Optionen`);
    for (const o of m.opts) assert.ok(o.why && o.why.length > 15, `${m.where}: Option ohne Begründung: ${o.t}`);
    assert.equal(new Set(m.opts.map(o => o.why)).size, m.opts.length, `${m.where}: Begründungen doppelt`);
    assert.equal(new Set(m.opts.map(o => o.t)).size, m.opts.length, `${m.where}: Optionen doppelt`);
  }
  // Lückentext: genau eine richtige Möglichkeit je Lücke
  for (const g of Q.eratos.GAPS.gaps) { assert.ok(g.ok >= 0 && g.ok < g.opts.length && g.why); assert.equal(new Set(g.opts).size, g.opts.length); }
  assert.equal((Q.eratos.GAPS.text.match(/\[\d\]/g) || []).length, Q.eratos.GAPS.gaps.length);
});

test('Multiple Choice: die richtige Antwort ist (fast) nie die längste', () => {
  const all = allMcq();
  const long = [];
  for (const m of all) {
    const len = m.opts.map(o => plainOf(o.t).length);
    const k = m.opts.findIndex(o => o.ok);
    if (len.every((l, i) => i === k || len[k] > l)) long.push(m.where);
  }
  assert.ok(long.length / all.length <= .1, `richtige Option strikt die längste in: ${long.join(', ')}`);
});

test('Multiple Choice: die richtige Antwort ist höchstens bei 35 % strikt die kürzeste und manchmal die längste', () => {
  const all = allMcq();
  const short = [], long = [];
  for (const m of all) {
    const len = m.opts.map(o => plainOf(o.t).length);
    const k = m.opts.findIndex(o => o.ok);
    if (len.every((l, i) => i === k || len[k] < l)) short.push(m.where);
    if (len.every((l, i) => i === k || len[k] > l)) long.push(m.where);
  }
  assert.ok(short.length / all.length <= .35, `richtige Option strikt die kürzeste in ${short.length} von ${all.length}: ${short.join(', ')}`);
  assert.ok(long.length >= 2, 'die richtige Option ist nie die längste');
});

/* Zahlenfragen: Antwort passt zur Physik, gerundete Eingaben werden akzeptiert */
const accepts = (q, v) => (q.tol != null ? Math.abs(v - q.answer) <= q.tol : Math.abs(v - q.answer) <= Math.abs(q.answer) * (q.rel || .02));
function roundedOk(q, where) {
  const tries = [+q.answer.toPrecision(3), +q.answer.toPrecision(4)];
  if (Math.abs(q.answer) >= 100) tries.push(Math.round(q.answer));
  for (const r of tries) assert.ok(accepts(q, r), `${where}: gerundete Eingabe ${r} wird nicht akzeptiert`);
  for (const c of q.checks || []) assert.ok(!c.test(q.answer), `${where}: Check trifft die richtige Antwort`);
}

test('Zahlenfragen der Modi stimmen mit der Physik überein und vertragen Rundung', () => {
  const E = Q.eratos.TASKS.filter(t => t.kind === 'num');
  near(E[0].answer, K.circumference(7.2, 5000), 1e-6);
  near(E[1].answer, 250000 * 160 / 1000, 1e-6);
  const P = Q.planetarium.TASKS.filter(t => t.kind === 'num');
  near(P[0].answer, K.synodic() * DAYS, 1e-9);
  const N = Q.kepler.TASKS.filter(t => t.kind === 'num');
  near(N[0].answer, 29.3 * 152.1 / 147.1, 1e-12);
  near(N[1].answer, K.keplerConst(11.86, 5.203), 1e-12);
  near(N[2].answer, K.periodFrom(17.8), 1e-12);
  // Einstell-Aufträge: e = 1/3 für doppeltes Tempo im Perihel, α = 360°/50
  near(K.speedRatio(1 / 3), 2, 1e-12);
  [...E, ...P, ...N].forEach((q, i) => roundedOk(q, 'Modus ' + i));
  for (let seed = 1; seed <= 300; seed++) {
    const rng = KV.mulberry32(seed);
    roundedOk(Q.eratos.randTask(rng), 'Eratosthenes zufällig ' + seed);
    for (const kind of ['south', 'north', 'dist']) roundedOk(Q.beweise.polarisNum(rng, kind), `Polarstern ${kind} ${seed}`);
    for (const T of KV.trainerSet(rng)) roundedOk(Q.rechnen.question(T), `Rechen-Trainer ${T.type} ${seed}`);
  }
});

test('Boss: Teil A–D, 37 Punkte, rund 20 % Wiederholung, Rechnungen stimmen, Fehlversuche bleiben gespeichert', () => {
  const B = Q.boss;
  assert.equal(B.TOTAL, 37);
  assert.equal(B.MC.length * 1 + B.CALC.length * 2 + 6 + B.EXPLAIN.length * 3, 37);
  const rep = B.MC.filter(m => m.world !== 'w9').length * 1 + B.CALC.filter(c => c.world !== 'w9').length * 2;
  assert.ok(rep / B.TOTAL >= .18 && rep / B.TOTAL <= .22, `Wiederholungsanteil ${rep / B.TOTAL}`);
  const W1 = get('WORLDS');
  for (const t of [...B.MC, ...B.CALC, ...B.EXPLAIN]) {
    if (t.world === 'w9') assert.ok(W1.w9.modes.some(m => m.id === t.mode), 'Modus fehlt: ' + t.mode);
    else assert.ok(['w1', 'w2', 'w3', 'w4'].includes(t.world), 'Wiederholung nur aus Welt 1–4: ' + t.world);
  }
  assert.equal(JSON.stringify(B.GRADES.map(g => g[0])), '[87.5,75,62.5,50,0]');
  near(B.CALC[0].answer, K.circumference(5, 555), 1e-9);
  near(B.CALC[1].answer, K.axisFrom(8), 1e-12);
  near(B.CALC[2].answer, K.axisFrom(3.551, 421700, 1.769), 1e-6);
  near(B.CALC[3].answer, 26.5 * 206.6 / 249.2, 1e-12);
  near(B.CALC[4].answer, 2 * Math.PI * 1.496e8 / (365.25 * 86400), 1e-12);
  near(B.CALC[5].answer, 2 * 11 * (3e4 / 3e8) ** 2 / 550e-9, 1e-12);
  near(B.CALC[6].answer, 1 / Math.sqrt(1 - .64), 1e-12);
  B.CALC.forEach((q, i) => roundedOk(q, 'Boss ' + i));
  assert.equal(DERIV.length, 6);
  for (const e of B.EXPLAIN) assert.ok(e.keys.length >= 4 && e.id && e.q);
  const s = src('boss.js');
  assert.ok(s.includes('miss: Object.assign({}, miss)'), 'Fehlversuche je Aufgabe müssen im Zwischenstand stehen');
  assert.ok(s.includes('bossPctText(pct)') && s.includes('bossPct(got, TOTAL)'), 'Prozent über den gemeinsamen Helfer (abgerundet, ohne Gleitkomma-Rauschen)');
  assert.ok(s.includes("Progress.clearPart('w9', 'boss')"), 'Nach der Abgabe muss der Zwischenstand weg');
});

test('Kepler-Labor: Gesetze und Tabellenwerte erscheinen erst nach der passenden Frage', () => {
  const st = Q.kepler.stationText;
  assert.ok(!/Brennpunkt|r_1 \+ r_2|Ellipse\*\*/.test(st('faden', 0)), 'Faden: Lösung vor dem ersten Versuch');
  assert.ok(/r_1 \+ r_2/.test(st('faden', 2)) && !/1\. Kepler/.test(st('faden', 2)));
  assert.ok(/1\. Kepler/.test(st('faden', 3)));
  assert.ok(!/r_P·v_P/.test(st('flaeche', 4)) && /r_P·v_P/.test(st('flaeche', 5)));
  assert.ok(!/etwa 1/.test(st('tabelle', 6)) && /etwa 1/.test(st('tabelle', 7)));
  assert.ok(!/Zentralkörper/.test(st('tabelle', 7)) && /Zentralkörper/.test(st('tabelle', 8)));
  assert.equal(Q.kepler.TASKS.length, 9);
});

test('Fehlerjagd: drei Zeilen, genau eine falsch, jede richtige Zeile begründet, die Fallen der Welt kommen vor', () => {
  assert.ok(Q.errors.length >= 10);
  for (const I of Q.errors) {
    assert.equal(I.lines.length, 3, I.title);
    assert.equal(I.lines.filter(l => l.bad).length, 1, I.title);
    for (const l of I.lines) if (!l.bad) assert.ok(l.why && /^Stimmt/.test(l.why), `${I.title}: richtige Zeile ohne Begründung`);
    assert.ok(I.reason.q && I.reason.hint, I.title);
  }
  const s = src('errors.js');
  for (const t of ['Im Mittelalter hielten die Gelehrten die Erde für eine flache Scheibe.', 'Die Sonne steht im Mittelpunkt der Ellipse.', 'Kopernikus ließ die Planeten auf Ellipsen laufen.', 'läuft Mars auf seiner Bahn ein Stück rückwärts', 'Also ist der Mond']) assert.ok(s.includes(t), 'Falle fehlt: ' + t);
  assert.ok(s.includes('shuffle(I.lines'), 'Zeilen müssen gemischt werden');
});

test('Zeitstrahl: Jahreszahlen aufsteigend, jede Karte gehört zu genau einer Person, Fallen-Texte passen', () => {
  const Z = Q.zeitstrahl;
  const year = w => { const m = /(\d+)/.exec(w); const y = +m[1]; return /v\. Chr\./.test(w) ? -y : y; };
  for (let i = 1; i < Z.EVENTS.length; i++) assert.ok(year(Z.EVENTS[i].when) >= year(Z.EVENTS[i - 1].when) || Z.FREE.some(g => g.includes(i) && g.includes(i - 1)), 'Reihenfolge bei ' + Z.EVENTS[i].who);
  assert.equal(new Set(Z.CHIPS.map(c => c.who)).size, Z.CHIPS.length);
  for (const c of Z.CHIPS) assert.ok(Z.PEOPLE.some(p => p.id === c.who) && c.hint, c.t);
  for (const k of Object.keys(Z.TRAPS)) { const [c, p] = k.split('>'); assert.ok(Z.CHIPS.some(x => x.id === c) && Z.PEOPLE.some(x => x.id === p) && Z.CHIPS.find(x => x.id === c).who !== p, k); }
  for (const A of Z.ARGS) {
    assert.ok(Z.BINS.some(b => b.id === A.cat) && A.ex, A.t);
    for (const b of Z.BINS) if (b.id !== A.cat) assert.ok(A.no[b.id], `${A.t}: keine Rückmeldung für ${b.id}`);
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
  };
  const num = (where, q) => {
    add(where + ' Aufgabe', q.task || q.q);
    add(where + ' Tipp', q.hint);
    add(where + ' Lösungsweg', q.solution);
    (q.checks || []).forEach((c, i) => add(`${where} Rückmeldung ${i + 1}`, c.msg));
  };
  const lab = (where, t) => { add(where + ' Aufgabe', t.task); add(where + ' Erklärung', t.why); add(where + ' Tipp', t.hint); };
  Q.comic.forEach((p, i) => { add(`Comic ${i + 1} Bildtext`, p.cap); if (p.q) mc(`Comic ${i + 1}`, p.q, p.q.task || p.q.q); });
  Q.beweise.CLUES.forEach(c => mc('Indiz ' + c.id, c, `Indiz: ${c.text} ${Q.beweise.Q}`));
  Q.eratos.TASKS.forEach((t, i) => (t.kind === 'num' ? num : t.kind === 'mc' ? mc : lab)(`Eratosthenes ${i + 1}`, t));
  DERIV.forEach((d, i) => { add(`Herleitung ${i + 1}`, d.t); add(`Herleitung ${i + 1} Hinweis`, d.need); });
  add('Lückentext', Q.eratos.GAPS.text);
  Q.eratos.GAPS.gaps.forEach((g, i) => { g.opts.forEach((o, k) => add(`Lücke ${i + 1} Möglichkeit ${k + 1}`, o)); add(`Lücke ${i + 1} Begründung`, g.why); });
  Q.planetarium.TASKS.forEach((t, i) => (t.kind === 'num' ? num : t.kind === 'mc' ? mc : lab)(`Planetarium ${i + 1}`, t));
  Q.kepler.TASKS.forEach((t, i) => {
    if (t.kind === 'num') num(`Kepler ${i + 1}`, t);
    else if (t.kind === 'mc') mc(`Kepler ${i + 1}`, t);
    else { lab(`Kepler ${i + 1}`, t); Object.values(t.wrong || {}).forEach((m, k) => add(`Kepler ${i + 1} Rückmeldung ${k + 1}`, m)); }
  });
  const Z = Q.zeitstrahl;
  Z.EVENTS.forEach((e, i) => { add(`Zeitstrahl ${i + 1}`, `${e.who}: ${e.what}`); add(`Zeitstrahl ${i + 1} Erklärung`, e.ex); });
  Z.PEOPLE.forEach(p => add('Person ' + p.id, p.ex));
  Z.CHIPS.forEach(c => { add('Karte ' + c.id, c.t); add('Karte ' + c.id + ' Tipp', c.hint); });
  Object.entries(Z.TRAPS).forEach(([k, m]) => add('Falle ' + k, m));
  Z.ARGS.forEach((A, i) => { add(`Argument ${i + 1}`, A.t); add(`Argument ${i + 1} Erklärung`, A.ex); Object.values(A.no).forEach((m, k) => add(`Argument ${i + 1} Rückmeldung ${k + 1}`, m)); });
  for (let seed = 1; seed <= 40; seed++) {
    const rng = KV.mulberry32(seed);
    num('Eratosthenes zufällig ' + seed, Q.eratos.randTask(rng));
    for (const kind of ['south', 'north', 'dist']) num(`Polarstern ${kind} ${seed}`, Q.beweise.polarisNum(rng, kind));
    for (const T of KV.trainerSet(rng)) num(`Rechen-Trainer ${T.type} ${seed}`, Q.rechnen.question(T));
  }
  Q.errors.forEach((I, i) => {
    const w = `Fehlerjagd ${i + 1}`;
    add(w + ' Thema', I.title);
    I.lines.forEach((l, k) => { add(`${w} Zeile ${k + 1}`, l.t); add(`${w} Bestätigung ${k + 1}`, l.why); });
    mc(w + ' Begründung', I.reason);
  });
  Q.boss.MC.forEach((m, i) => mc(`Boss MC ${i + 1}`, m));
  Q.boss.CALC.forEach((c, i) => num(`Boss Rechnung ${i + 1}`, c));
  add('Boss Herleitung', Q.boss.DERIV_TASK);
  Q.boss.EXPLAIN.forEach((e, i) => { add(`Boss Erklären ${i + 1}`, e.q); e.keys.forEach((k, j) => add(`Boss Erklären ${i + 1} Punkt ${j + 1}`, k)); });
  // Aufgaben, die die Modi selbst an „Frag Claude“ geben (setHelp, Karten-Kontext)
  for (const f of W9_FILES) {
    for (const m of src(f).matchAll(/(?:setHelp\(\{ task|ctx: \{ task|askCtx\(card, \{ task): '((?:[^'\\]|\\.)*)'/g)) add(`${f} Kontext`, m[1].replace(/\\'/g, "'"));
  }
  return out;
}

test('Frag Claude: kein TeX-Rest, keine Spiel- oder Bedienwörter, keine Foto-Nummern', () => {
  const all = claudeTexts();
  assert.ok(all.length > 800, 'zu wenige Texte: ' + all.length);
  const META = /\b(Welt(en)? \d|Modus|Level|Auftrag \d|Mission|Labor|Bühne|Kästchen|Regler|Knopf|Fehlerjagd|Schularbeit|Spickzettel|Comic|Formelheft|Beweis-Sammler|Beweismappe|Planetarium|Kepler-Labor|Zeitstrahl-Sortierer|Rechen-Trainer|Protokoll|Tabelle|Station|\d+(,\d+)? (von \d+ )?Punkte?n?\b|Stern(e|chen)? (bekommen|verdienen))|IMG_\d/;
  for (const { where, s } of all) {
    const t = forClaude(s);
    assert.ok(!/[\\{}$]/.test(t), `${where}: TeX-Rest in „${t}“`);
    assert.ok(!META.test(t), `${where}: Spielangabe in „${t}“`);
  }
});

test('Fragetexte verweisen nicht mit „oben“ oder „unten“ auf die Simulation', () => {
  const qs = [
    ...Q.eratos.TASKS.map(t => t.q), ...Q.planetarium.TASKS.map(t => t.q), ...Q.kepler.TASKS.map(t => t.q),
    ...Q.comic.filter(p => p.q).map(p => p.q.q), ...Q.boss.MC.map(m => m.q), ...Q.boss.CALC.map(c => c.q)
  ];
  for (const q of qs) assert.ok(!/\b(oben|unten|links|rechts)\b/.test(plainOf(q)), 'Lageangabe in: ' + q);
});

test('Zahlenfragen: der erste Schritt des Lösungswegs verrät nie das Ergebnis', () => {
  const firstStep = get('firstStep');
  const nums = [];
  Q.eratos.TASKS.filter(t => t.kind === 'num').forEach((q, i) => nums.push(['Eratosthenes ' + i, q]));
  Q.planetarium.TASKS.filter(t => t.kind === 'num').forEach((q, i) => nums.push(['Planetarium ' + i, q]));
  Q.kepler.TASKS.filter(t => t.kind === 'num').forEach((q, i) => nums.push(['Kepler ' + i, q]));
  Q.boss.CALC.forEach((q, i) => nums.push(['Boss ' + i, q]));
  for (let seed = 1; seed <= 1000; seed++) {
    const rng = KV.mulberry32(seed);
    nums.push(['Eratosthenes zufällig ' + seed, Q.eratos.randTask(rng)]);
    for (const kind of ['south', 'north', 'dist']) nums.push([`Polarstern ${kind} ${seed}`, Q.beweise.polarisNum(rng, kind)]);
    for (const T of KV.trainerSet(rng)) nums.push([`Rechen-Trainer ${T.type} ${seed}`, Q.rechnen.question(T)]);
  }
  // Hochzahlen (T², a^{3/2}) sind keine Ergebnisse
  const numbers = t => (t.replace(/(\d)[\s\u00a0\u202f](?=\d{3}\b)/g, '$1').replace(/\^\(?[\d/.,]+\)?|[²³]/g, ' ').match(/\d+(?:[.,]\d+)?/g) || []).map(x => +x.replace(',', '.'));
  for (const [where, q] of nums) {
    const acc = v => accepts(q, v);
    const raw = plainOf(firstStep(q.solution));
    assert.ok(raw.length > 3, `${where}: kein erster Schritt`);
    assert.ok(!numbers(raw).some(acc), `${where}: erster Schritt enthält das Ergebnis: ${raw}`);
    assert.equal(plainOf(firstStep(q.solution, acc)), raw, `${where}: Schutz in firstStep greift, der Lösungsweg beginnt ungünstig`);
    assert.ok(!numbers(plainOf(q.hint || '')).some(acc), `${where}: Tipp enthält das Ergebnis: ${q.hint}`);
    // Eine Zahl aus der Angabe abzuschreiben, ist nie „richtig“
    assert.ok(!numbers(plainOf(q.q)).some(acc), `${where}: eine gegebene Zahl wird als Antwort akzeptiert: ${q.q}`);
  }
});

test('Sprache und Bonus: keine Emojis, Bonus-Inhalte markiert, Spickzettel vollständig', () => {
  for (const f of W9_FILES) {
    const s = src(f);
    assert.ok(!/\p{Extended_Pictographic}/u.test(s.replace(/[✓✗⇒⇔→←−·≈≤≥≠≙…◀▶☉]/g, '')), `${f}: Emoji gefunden`);
  }
  // Newton und Bessel nur als Bonus
  for (const { where, s } of claudeTexts()) {
    if (/Newton|Bessel/.test(s)) assert.ok(/Bonus/.test(s), `${where}: Newton/Bessel ohne Bonus-Hinweis`);
  }
  const notes = Q.spick;
  assert.ok(notes.length >= 6);
  const all = notes.map(n => n.h + ' ' + n.b.join(' ')).join(' ');
  for (const t of ['Brennpunkt', 'Fixsternparallaxe', '\\frac{T_1^2}{T_2^2} = \\frac{a_1^3}{a_2^3}', 'U = \\frac{360°}{α}·s', 'Epizykel', 'Mythos', 'Zentralkörper']) assert.ok(all.includes(t), 'Spickzettel ohne ' + t);
});

test('index.html lädt alle Welt-9-Dateien in Reihenfolge und das Stylesheet', () => {
  const html = fs.readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
  const a = html.indexOf('<!-- w9:js -->'), b = html.indexOf('<!-- /w9:js -->');
  assert.ok(a > 0 && b > a, 'Marker fehlen');
  let last = a;
  for (const f of W9_FILES) {
    const i = html.indexOf('js/w9/' + f);
    assert.ok(i > last && i < b, `${f} fehlt oder steht an falscher Stelle`);
    last = i;
  }
  assert.ok(a > html.indexOf('js/ui.js'), 'Welt 9 muss nach ui.js laden');
  const c1 = html.indexOf('<!-- w9:css -->'), c2 = html.indexOf('<!-- /w9:css -->');
  const ci = html.indexOf('css/w9.css');
  assert.ok(ci > c1 && ci < c2, 'w9.css fehlt zwischen den Markern');
  const css = fs.readFileSync(new URL('../public/css/w9.css', import.meta.url), 'utf8');
  assert.ok(/#app\[data-world="w9"\] \{\s*--w-accent:/.test(css), 'Weltakzent fehlt');
  assert.ok(/prefers-color-scheme: dark/.test(css) && /:root\[data-theme="dark"\] #app\[data-world="w9"\]/.test(css), 'Akzent für Nachtpapier fehlt');
  // Reiter brechen am Handy um (gemeinsame Regel in ui.css, Welt 9 überschreibt sie nicht)
  const uiCss = fs.readFileSync(new URL('../public/css/ui.css', import.meta.url), 'utf8');
  assert.ok(/\.tabs \{[^}]*flex-wrap: wrap/.test(uiCss), 'Reiter müssen am Handy umbrechen');
  assert.ok(!/\.tabs[^{]*\{[^}]*(flex-wrap: nowrap|overflow-x)/.test(css), 'w9.css darf das Umbrechen der Reiter nicht aufheben');
});
