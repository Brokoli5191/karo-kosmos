// Welt 8: Bezugssysteme, Scheinkräfte, Coriolis – ausführen mit: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

import '../public/js/w8/physics.js';

const K = globalThis.KKRot;
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} ≉ ${b}`);
const rel = (a, b, r) => assert.ok(Math.abs(a - b) <= Math.abs(b) * r, `${a} ≉ ${b} (±${r * 100} %)`);
const src = f => fs.readFileSync(new URL('../public/' + f, import.meta.url), 'utf8');

test('Formelheft-Zahlen: ω_Erde = 2π/24 h = 7,27·10⁻⁵ 1/s, Sterntag 7,29·10⁻⁵ 1/s', () => {
  rel(K.OMEGA_E, 7.27e-5, .001);
  near(K.OMEGA_E, 2 * Math.PI / 86400, 1e-15);
  rel(K.OMEGA_SID, 7.292e-5, .001);
  rel(K.OMEGA_E_HEFT, K.OMEGA_E, .02);   // beide Werte liegen in der Toleranz
  rel(K.OMEGA_SID, K.OMEGA_E_HEFT, .02);
});

test('Formeln: ω = 2π/T, v = ω·r, F = m·v²/r = m·ω²·r, F = 2·m·v·ω, u′ = u − v', () => {
  near(K.omegaFromT(2), Math.PI);
  near(K.periodFromOmega(Math.PI), 2);
  near(K.speed(2, .5), 1);
  near(K.speedT(30.5, 255), 2 * Math.PI * 30.5 / 255);
  for (const [m, w, r] of [[.2, 3, .5], [80, 1.2566, 5], [1200, .2, 75]]) near(K.centripetal(m, w * r, r), K.centripetalW(m, w, r), 1e-9);
  near(K.centripetalW(.2, 3, .5), .9, 1e-12);
  near(K.coriolis(.2, .5, 2), .4, 1e-12);
  near(K.coriolisAcc(.1, 7.27e-5), 1.454e-5, 1e-12);       // Badewanne
  near(K.coriolisHorizontal(1, 1, 1, 0), 0, 1e-15);         // Äquator
  near(K.coriolisHorizontal(1, 1, 1, 90), 2, 1e-12);        // Pol
  near(K.galilei(35, 30), 5);
  rel(K.surfaceSpeed(0), 463, .002);                         // Bonus: Äquator ≈ 463 m/s
});

test('Riesenrad, Kurve und Zug am Pol (Boss-Zahlen)', () => {
  rel(K.speedT(30.5, 255), .75, .01);                       // 2,7 km/h
  near(1200 * 15 * 15 / 75, 3600);
  rel(K.coriolis(4e5, 20, 7.27e-5), 1163, .001);
  rel(K.omegaFromT(60 / 45), 4.712, .001);
});

test('Foucault: Pol ≈ 24 h (Sterntag), Wien ≈ 32 h, Äquator nie; Drehsinn', () => {
  rel(K.foucaultPeriodH(90), 23.934, .0005);
  rel(K.foucaultPeriodH(48.2), 32.1, .003);
  rel(K.foucaultPeriodH(48.2, 24), 32.19, .002);
  assert.equal(K.foucaultPeriodH(0), Infinity);
  assert.ok(K.foucaultRate(48) > 0 && K.foucaultRate(-48) < 0, 'Nord im Uhrzeigersinn, Süd dagegen');
  rel(K.foucaultPeriodH(-90), K.foucaultPeriodH(90), 1e-12);
});

test('Drehscheibe: von außen Gerade, mitrotierend dieselbe Bewegung um −ω·t gedreht', () => {
  const w = 2, r = .5;
  const s = K.diskStart('release', { w, r });
  // tangential: Geschwindigkeit senkrecht zum Radius, Betrag ω·r
  near(s.x * s.vx + s.y * s.vy, 0, 1e-12);
  near(Math.hypot(s.vx, s.vy), w * r, 1e-12);
  // mitrotierend startet die Kugel aus der Ruhe
  const v0 = K.diskRelVel(s, w, 0);
  near(Math.hypot(v0.x, v0.y), 0, 1e-12);
  // Austritt bei R = 1: t = √(R² − r²)/(ω·r)
  near(K.exitTime(s, 1), Math.sqrt(1 - r * r) / (w * r), 1e-12);
  let lastRho = r, lastAng = 0;
  for (const t of [.1, .4, .8, 1.3]) {
    const p = K.diskPos(s, w, t);
    const rho = Math.hypot(p.rot.x, p.rot.y), ang = Math.atan2(p.is.y, p.is.x) - w * t; // Polarwinkel mitrotierend, ohne Sprung
    near(Math.hypot(p.is.x, p.is.y), rho, 1e-12);                             // Drehung ändert Abstände nicht
    near(p.is.x, r, 1e-12);                                                    // Gerade x = r (tangential)
    assert.ok(rho > lastRho, 'driftet nach außen');
    assert.ok(ang < lastAng, 'bleibt hinter der Drehung zurück (im Uhrzeigersinn)');
    near(Math.cos(ang) * rho, p.rot.x, 1e-9); near(Math.sin(ang) * rho, p.rot.y, 1e-9);
    lastRho = rho; lastAng = ang;
    // Relativgeschwindigkeit = Ableitung der mitrotierenden Bahn
    const d = 1e-6, a = K.diskPos(s, w, t - d).rot, b = K.diskPos(s, w, t + d).rot, v = K.diskRelVel(s, w, t);
    near((b.x - a.x) / (2 * d), v.x, 1e-6); near((b.y - a.y) / (2 * d), v.y, 1e-6);
  }
  // aus der Mitte: Ablenkung nach rechts (−y bei Bewegung in +x)
  const c = K.diskStart('center', { u: 1 });
  for (const t of [.2, .5, .9]) assert.ok(K.diskPos(c, 1.5, t).rot.y < 0);
  // Drehung im Uhrzeigersinn (ω < 0): Ablenkung nach links
  for (const t of [.2, .5, .9]) assert.ok(K.diskPos(c, -1.5, t).rot.y > 0);
  // Wurf vom Rand zur Achse: Austritt nach t = 2Ru/(u² + ω²R²), verfehlt die Achse
  const th = K.diskStart('throw', { w: 1, u: 1, R: 1 });
  near(K.exitTime(th, 1), 1, 1e-12);
  near(Math.abs(th.x * th.vy - th.y * th.vx) / Math.hypot(th.vx, th.vy), 1 / Math.SQRT2, 1e-12); // Abstand der Geraden von der Achse
});

test('Scheinkräfte auf der Drehscheibe: Zentrifugal m·ω²·ρ nach außen, Coriolis 2·m·ω·v′ nach rechts', () => {
  const s = K.diskStart('center', { u: 1 }), m = .2, w = 2;
  for (const t of [.1, .3, .6]) {
    const f = K.fictitious(s, w, t, m), p = K.diskPos(s, w, t).rot;
    near(Math.hypot(f.cf.x, f.cf.y), m * w * w * Math.hypot(p.x, p.y), 1e-12);
    near(f.cf.x * p.x + f.cf.y * p.y, Math.hypot(f.cf.x, f.cf.y) * Math.hypot(p.x, p.y), 1e-12); // radial nach außen
    near(Math.hypot(f.co.x, f.co.y), 2 * m * w * Math.hypot(f.v.x, f.v.y), 1e-12);
    near(f.co.x * f.v.x + f.co.y * f.v.y, 0, 1e-12);                       // senkrecht zu v′
    assert.ok(f.v.x * f.co.y - f.v.y * f.co.x < 0, 'Coriolis rechts der Bewegung');
  }
});

test('Wetterkarte: Tief Nord gegen, Süd im Uhrzeigersinn; Hoch umgekehrt; Äquator ohne Wirbel', () => {
  const run = (low, phi) => {
    let ps = Array.from({ length: 8 }, (_, k) => { const a = k / 8 * 2 * Math.PI, r = low ? 9e5 : 2e5; return { x: r * Math.cos(a), y: r * Math.sin(a), vx: 0, vy: 0 }; });
    for (let i = 0; i < 300; i++) ps = ps.map(p => K.airStep(p, 300, { low, phi }));
    return ps;
  };
  for (const [low, phi, sign] of [[true, 50, 1], [true, -50, -1], [false, 50, -1], [false, -50, 1], [true, 30, 1], [true, -15, -1]]) {
    for (const p of run(low, phi)) assert.equal(K.spinSign(p), sign, `${low ? 'Tief' : 'Hoch'} ${phi}°`);
  }
  for (const p of run(true, 0)) {
    const L = Math.abs(p.x * p.vy - p.y * p.vx) / (Math.hypot(p.x, p.y) * Math.hypot(p.vx, p.vy));
    assert.ok(L < 1e-6, 'am Äquator radial');
  }
  // Isobaren-Radien passen zum Druckfeld
  for (const P of [999, 1003, 1007, 1011]) near(K.pressure(K.isobarRadius(P)), P, 1e-9);
  // Geostrophischer Wind bei 50° N realistisch (5–30 m/s)
  const ps = run(true, 50);
  for (const p of ps) { const v = Math.hypot(p.vx, p.vy); assert.ok(v > 3 && v < 40, `Wind ${v}`); }
});

test('Rechen-Trainer: 1500 Durchgänge × 6 Typen – sinnvolle Zahlen, eindeutige Fehler, Rundung passt', () => {
  const seen = {};
  for (let seed = 1; seed <= 1500; seed++) {
    const rng = K.mulberry32(seed);
    for (const type of K.CALC_TYPES) {
      const t = K.calcTask(type, rng);
      seen[type + t.title] = true;
      assert.ok(Number.isFinite(t.answer) && t.answer > 0, `${type}: Antwort ${t.answer}`);
      assert.ok(t.q && t.solution && t.hint && t.unit, `${type}: Text fehlt`);
      assert.ok(/Gib|Berechne/.test(t.q), `${type}: Frage nennt nicht, was gesucht ist`);
      for (const c of t.checks) assert.ok(Math.abs(c.value - t.answer) > .06 * t.answer, `${type}: Fehlerwert ${c.value} zu nah an ${t.answer}`);
      assert.equal(t.formula.opts.filter(o => o.ok).length, 1);
      // Rundung: Der Lösungsweg rechnet mit 3 gültigen Stellen weiter – das Ergebnis bleibt in der Toleranz (2 %)
      const num = s => +String(s).replace(/[\s  .]/g, '').replace(',', '.'); // de-AT: 1 000,5
      if (type === 'chain') {
        const [, m, r, T] = /m = (\d+)\\,\\text\{kg\}.*r = ([\d,]+)\\,\\text\{m\}.*T = (\d+)\\,\\text\{s\}/.exec(t.q).map(num);
        const wR = K.round(2 * Math.PI / T, 3);
        rel(m * wR * wR * r, t.answer, .02);
        rel(m * (2 * Math.PI / T) ** 2 * r, t.answer, 1e-12);
        const a = t.answer / m; assert.ok(a >= 3 && a <= 12, `Kettenkarussell a = ${a}`);
      }
      if (type === 'curve') {
        const a = t.answer / num(/m = ([\d\s  .]+)\\,\\text\{kg\}/.exec(t.q)[1]);
        assert.ok(a >= 1 && a <= 6, `Kurve a = ${a} (Haftreibung muss reichen)`);
      }
      if (type === 'speed') {
        // mit dem gerundeten ω aus dem Lösungsweg weitergerechnet: bleibt in der Toleranz
        const rz = /d = (\d+)\\,\\text\{m\}.*T = (\d+)\\,\\text\{min\}/.exec(t.q), kk = /r = ([\d,]+)\\,\\text\{m\}.*T = (\d+)\\,\\text\{s\}/.exec(t.q);
        const [r, T] = rz ? [num(rz[1]) / 2, num(rz[2]) * 60] : [num(kk[1]), num(kk[2])];
        rel(K.round(2 * Math.PI / T, 3) * r, t.answer, .02);
        rel(2 * Math.PI * r / T, t.answer, 1e-12);
      }
      if (type === 'galilei') assert.ok(t.answer > 2 && t.answer < 80, `Galilei ${t.answer}`);
      if (type === 'coriolis') assert.ok(t.answer > .01 && t.answer < 1e4, `Coriolis ${t.answer}`);
      if (type === 'omega') assert.ok(t.answer > .2 && t.answer < 8, `ω ${t.answer}`);
    }
  }
  // alle Varianten kommen vor
  for (const k of ['omegaRingelspiel', 'omegaDrehscheibe', 'speedRiesenrad', 'speedKettenkarussell', 'galileiÜberholen', 'galileiGegenverkehr', 'curveKurvenfahrt', 'chainKettenkarussell', 'coriolisDrehscheibe', 'coriolisZug am Nordpol']) assert.ok(seen[k], 'Variante fehlt: ' + k);
});

test('IS-Detektiv: 1500 Durchgänge – sechs verschiedene Fälle, alle Gruppen, eindeutige Antworten', () => {
  for (let seed = 1; seed <= 1500; seed++) {
    const types = K.isRun(K.mulberry32(seed));
    assert.equal(types.length, 6);
    assert.equal(new Set(types).size, 6, 'Fall doppelt');
    for (const g of ['galilei', 'plain', 'linear', 'rotation', 'earth']) assert.ok(types.some(t => K.IS_GROUPS[g].includes(t)), 'Gruppe fehlt: ' + g);
    types.forEach((type, i) => {
      const c = K.isCase(type, K.mulberry32(seed + 7919 * (i + 1)));
      assert.equal(c.cls.opts.filter(o => o.ok).length, 1);
      assert.ok(c.cls.opts.every(o => o.why), 'Begründung fehlt');
      if (c.follow.kind === 'num') {
        assert.ok(Number.isFinite(c.follow.answer) && c.follow.answer > 0);
        for (const ch of c.follow.checks) assert.ok(Math.abs(ch.value - c.follow.answer) > .06 * c.follow.answer, `${type}: Fehlerwert zu nah`);
      } else assert.equal(c.follow.opts.filter(o => o.ok).length, 1);
    });
  }
  // Inertialsystem-Urteile stimmen mit der Physik überein
  const truth = { zug: true, autobahn: true, liftKonst: true, flugzeug: true, raumFrei: true, bremsen: false, anfahren: false, liftAn: false, raumSchub: false, ringelspiel: false, kurve: false, labor: null };
  for (const [type, is] of Object.entries(truth)) assert.equal(K.isCase(type, K.mulberry32(1)).is, is, type);
  // Lift: m·(g + a)
  const lift = K.isCase('liftAn', K.mulberry32(5));
  const m = +/m = (\d+)/.exec(lift.follow.q)[1], a = +/a = ([\d,]+)/.exec(lift.follow.q)[1].replace(',', '.');
  near(lift.follow.answer, m * (9.81 + a), 1e-9);
});

test('Kräfte-Zeichner: von außen nur echte Kräfte, mitrotierend zusätzlich Scheinkräfte', () => {
  for (const s of K.FORCE_SCENES) {
    const is = K.forcesNeeded(s, 'is'), rot = K.forcesNeeded(s, 'rot');
    assert.ok(is.every(id => s.forces.find(f => f.id === id).kind === 'real'), s.id);
    assert.ok(rot.includes('zf'), `${s.id}: Zentrifugalkraft fehlt mitrotierend`);
    assert.ok(!is.includes('zf') && !is.includes('zp') && !rot.includes('zp'), `${s.id}: Zentripetalkraft ist keine eigene Kraft`);
    assert.deepEqual(rot.filter(id => !is.includes(id)).sort(), s.forces.filter(f => f.kind === 'schein').map(f => f.id).sort());
    assert.ok(K.checkForces(s, 'is', is).ok && K.checkForces(s, 'rot', rot).ok);
    assert.equal(K.checkForces(s, 'is', rot).ok, false);
    // jede Kraft hat eine Erklärung, wenn sie fehlt oder zu viel ist
    for (const f of s.forces) for (const fr of ['is', 'rot']) {
      const need = K.forcesNeeded(s, fr).includes(f.id);
      assert.ok(K.forceWhy(f, fr, need).length > 20, `${s.id}/${f.id}/${fr}: Erklärung fehlt`);
    }
    // Kräftegleichgewicht im mitrotierenden System (Richtungen): Summe der echten Kräfte zeigt zur Achse
    if (s.view !== 'top') {
      const real = s.forces.filter(f => f.kind === 'real');
      assert.ok(real.some(f => f.dir[0] < 0), `${s.id}: keine echte Kraft zur Achse`);
    }
  }
  const kugel = K.FORCE_SCENES.find(s => s.id === 'kugel');
  assert.deepEqual(K.forcesNeeded(kugel, 'is'), []);
  assert.deepEqual(K.forcesNeeded(kugel, 'rot').sort(), ['cr', 'zf']);
  assert.deepEqual(kugel.forces.find(f => f.id === 'cr').dir, [0, -1]); // rechts von +x (Drehung gegen den Uhrzeigersinn)
});

const perms = a => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p])));
const validOrder = (order, deps) => order.every((s, i) => (deps[s] || []).every(d => order.slice(0, i).includes(d)));

test('Herleitungen: depBad akzeptiert genau die Reihenfolgen, die die Voraussetzungen einhalten', () => {
  const sets = [
    [[], [], [0, 1], [1], [2, 3]],
    [[], [], [0, 1], [2], [3]],
    [[], [0], [0], [1, 2], [], [3, 4]]
  ];
  for (const deps of sets) {
    let ok = 0;
    for (const p of perms(deps.map((_, i) => i))) {
      const v = validOrder(p, deps);
      assert.equal(K.depBad(p, deps) === -1, v, p.join(','));
      if (v) ok++;
    }
    assert.ok(ok >= 2, 'mehrere richtige Reihenfolgen');
  }
});

/* ---------- Registry: core.js + Welt-8-Skripte in einer VM ---------- */
const html = src('index.html');
const W8FILES = ['physics.js', 'sprites.js', 'draw.js', 'w8.js', 'comic.js', 'drehscheibe.js', 'kreis.js', 'kraefte.js', 'is.js', 'wetter.js', 'rechnen.js', 'errors.js', 'boss.js', 'spick.js'];
function loadWorld() {
  const ctx = vm.createContext({ console, Math, JSON, Date, window: {}, document: {} });
  for (const f of ['js/merge.js', 'js/core.js', 'js/sprites.js', ...W8FILES.map(f => 'js/w8/' + f)]) vm.runInContext(src(f), ctx, { filename: f });
  return ctx;
}

test('Welt 8 in der VM: 10 Modi deklariert und gerendert, Formeln, Icons, Spick nach Boss', () => {
  const ctx = loadWorld();
  const w = vm.runInContext('WORLDS.w8', ctx);
  assert.equal(w.modes.map(m => m.id).join(','), 'comic,drehscheibe,kreis,kraefte,is,wetter,rechnen,errors,boss,spick');
  for (const m of w.modes) {
    assert.equal(typeof m.render, 'function', `${m.id} nicht gerendert`);
    assert.ok(m.title && m.desc && m.icon && typeof m.stars === 'boolean', `${m.id} unvollständig`);
    assert.ok(vm.runInContext(`!!SPR[${JSON.stringify(m.icon)}]`, ctx), `Icon ${m.icon} fehlt`);
  }
  const spick = w.modes.find(m => m.id === 'spick');
  assert.equal(spick.requires, 'boss'); assert.equal(spick.stars, false);
  assert.ok(vm.runInContext('!!SPR.iW8 && !!SPR.w8foucault', ctx));
  assert.equal(w.formulas.map(f => f.id).join(','), 'w8-gal,w8-omega,w8-v,w8-zp,w8-cor,w8-erde');
  for (const f of w.formulas) {
    assert.ok(f.title && (f.tex || f.text) && f.note, f.id);
    assert.ok(w.modes.some(m => m.id === f.unlock && m.stars), `Formel ${f.id}: Modus ${f.unlock}`);
  }
  assert.equal(w.formulas.find(f => f.id === 'w8-gal').tex, "u' = u − v");
  assert.match(w.formulas.find(f => f.id === 'w8-cor').title, /optional/);
  assert.match(w.formulas.find(f => f.id === 'w8-erde').tex, /7\{,\}27·10\^\{−5\}/);
});

test('index.html lädt Welt 8 nur zwischen den eigenen Markern, in Ladereihenfolge', () => {
  const a = html.indexOf('<!-- w8:js -->'), b = html.indexOf('<!-- /w8:js -->');
  assert.ok(a > 0 && b > a);
  const block = html.slice(a, b);
  let last = -1;
  for (const f of W8FILES) {
    const i = block.indexOf(`<script src="js/w8/${f}" defer></script>`);
    assert.ok(i > last, `${f} fehlt oder steht falsch`);
    last = i;
  }
  assert.equal((html.match(/js\/w8\//g) || []).length, W8FILES.length, 'Welt-8-Skripte außerhalb der Marker');
  const c = html.indexOf('<!-- w8:css -->'), d = html.indexOf('<!-- /w8:css -->');
  assert.ok(html.slice(c, d).includes('<link rel="stylesheet" href="css/w8.css">'));
  assert.equal((html.match(/css\/w8\.css/g) || []).length, 1);
  assert.ok(html.indexOf('js/w8/physics.js') > html.indexOf('js/ui.js'), 'Welt 8 nach ui.js');
});

/* ---------- Inhalte: Multiple Choice, Comic, Fehlerjagd, Boss ---------- */
function allMcqs() {
  const ctx = loadWorld();
  const data = id => vm.runInContext(`WORLDS.w8.modes.find(m => m.id === ${JSON.stringify(id)}).render.data`, ctx);
  const out = [];
  data('comic').PANELS.forEach(p => p.q && out.push(['comic', p.q]));
  data('drehscheibe').TASKS.filter(t => t.type === 'mcq').forEach(t => out.push(['labor', t]));
  K.FORCE_SCENES.forEach(s => s.follow && s.follow.kind === 'mcq' && out.push(['kräfte', s.follow]));
  K.IS_TYPES.forEach(t => { const c = K.isCase(t, K.mulberry32(3)); out.push(['is', c.cls]); if (c.follow.kind === 'mcq') out.push(['is', c.follow]); });
  const wd = data('wetter');
  [...wd.WTASKS, ...wd.FTASKS].filter(t => t.type === 'mcq').forEach(t => out.push(['wetter', t]));
  Object.values(K.FORMULA).forEach(f => out.push(['formel', f]));
  data('errors').ITEMS.forEach(I => out.push(['fehler', I.reason]));
  data('boss').MC.forEach(m => out.push(['boss', m]));
  return { out, data };
}

test('Multiple Choice: genau eine richtige Antwort, jede Option begründet, die richtige nicht systematisch die längste', () => {
  const { out } = allMcqs();
  let longest = 0;
  for (const [where, q] of out) {
    assert.equal(q.opts.filter(o => o.ok).length, 1, `${where}: ${q.q}`);
    assert.ok(q.opts.every(o => o.why && o.why.length > 10), `${where}: Begründung fehlt bei ${q.q}`);
    assert.ok(q.opts.length >= 3, `${where}: zu wenige Optionen`);
    const len = o => o.t.replace(/\$[^$]*\$/g, 'xxxx').length;
    const ok = q.opts.find(o => o.ok);
    if (q.opts.every(o => o === ok || len(o) < len(ok))) longest++;
  }
  const share = longest / out.length;
  assert.ok(share <= .35, `Richtige Antwort zu oft die längste: ${(share * 100).toFixed(0)} %`);
  assert.ok(out.length >= 60, 'Anzahl Fragen ' + out.length);
});

test('Comic: 8–14 Panels, Vorhersage-Fragen, Leitfrage und Foucault-Teaser', () => {
  const { data } = allMcqs();
  const P = data('comic').PANELS;
  assert.ok(P.length >= 8 && P.length <= 14, 'Panels ' + P.length);
  assert.ok(P.filter(p => p.q).length >= 8);
  const text = P.map(p => p.cap + ' ' + (p.q ? p.q.q : '')).join(' ');
  for (const s of ['Bezugssystem', 'Inertialsystem', 'Zentripetalkraft', 'Zentrifugalkraft', 'Corioliskraft', 'Tief', 'Badewanne', 'Foucault', 'Welt 9', 'Ätherwind', '7{,}27·10^{−5}']) assert.ok(text.includes(s), 'fehlt: ' + s);
});

test('Fehlerjagd: genau eine falsche Zeile je Karte, jede richtige Zeile begründet, alle Fallen der Spezifikation', () => {
  const { data } = allMcqs();
  const items = data('errors').ITEMS;
  assert.equal(items.length, 10);
  for (const I of items) {
    assert.equal(I.lines.filter(l => !l.ok).length, 1, I.title);
    assert.ok(!I.lines[I.wrong].ok && I.lines.every((l, k) => k === I.wrong || l.ok.length > 10), I.title);
  }
  const all = items.map(I => I.lines.map(l => l.t).join(' ')).join(' ');
  for (const s of ['Im Inertialsystem wirkt auf Zweistein zusätzlich eine Zentrifugalkraft', 'radial nach außen', 'Abflusswirbel in der Badewanne', 'Südhalbkugel lenkt die Corioliskraft bewegte Körper ebenfalls nach rechts', 'Flugzeug am Äquator']) assert.ok(all.includes(s), 'Falle fehlt: ' + s);
});

test('Boss: 35 Punkte, 20 % Wiederholung aus Welt 1/2, Notenschlüssel wie Welt 1/2', () => {
  const { data } = allMcqs();
  const B = data('boss');
  assert.equal(B.TOTAL, 35);
  assert.equal(B.MC.length * 1 + B.CALC.length * 2 + 6 + B.EXPLAIN.length * 3, 35);
  const rep = B.MC.filter(m => m.world !== 'w8').length * 1 + B.CALC.filter(c => c.world !== 'w8').length * 2;
  assert.ok(rep / 35 >= .18 && rep / 35 <= .22, 'Wiederholung ' + rep);
  assert.deepEqual(JSON.parse(JSON.stringify(B.GRADES.map(g => g[0]))), [87.5, 75, 62.5, 50, 0]);
  for (const c of B.CALC) {
    assert.ok(Number.isFinite(c.answer));
    for (const ch of c.checks) assert.ok(Math.abs(ch.value - c.answer) > .06 * c.answer, c.q);
  }
  rel(B.CALC[1].answer, .7515, .001);
  assert.equal(B.DERIV.steps.length, 5);
  assert.ok(!/Welt \d/.test(B.CALC.map(c => c.q).join(' ') + B.MC.map(m => m.q).join(' ')), 'Weltnamen in Boss-Fragen');
});

test('Herleitungen (Kreis-Puzzle und Boss): die vertauschbaren Stellen erlauben genau die Reihenfolgen der Voraussetzungen', () => {
  // orderBad aus ui.js (die echte Prüfung der Ordnungs-Fragen)
  const fn = /function orderBad\([\s\S]*?\n\}/.exec(src('js/ui.js'))[0];
  const orderBad = new Function(fn + '; return orderBad;')();
  const { data } = allMcqs();
  const list = [...data('kreis').PUZZLES.map(P => [P.key, P]), ['boss', data('boss').DERIV]];
  assert.equal(list.length, 4);
  for (const [name, D] of list) {
    const deps = D.steps.map(s => s.deps);
    let ok = 0;
    for (const p of perms(D.steps.map((_, i) => i))) {
      const v = validOrder(p, deps);
      assert.equal(orderBad(p, D.free) === -1, v, `${name}: ${p.join(',')}`);
      if (v) ok++;
    }
    assert.ok(ok >= 1, name);
  }
  // Jeder Schritt, der beim Prüfen als „passt hier noch nicht“ markiert werden kann, sagt warum
  for (const [name, D] of list) {
    for (const p of perms(D.steps.map((_, i) => i))) {
      const bad = orderBad(p, D.free);
      if (bad === -1) continue;
      const need = D.steps[p[bad]].need;
      assert.ok(need && need.length > 15, `${name}: Schritt „${D.steps[p[bad]].t}“ ohne Begründung`);
    }
  }
  // Lückentext: genau eine richtige Wahl pro Lücke, jede begründet, Lücken-Nummern passen
  for (const G of data('kreis').GAPS) {
    const ids = [...G.text.matchAll(/\[(\d)\]/g)].map(m => +m[1]);
    assert.deepEqual(ids, Array.from({ length: G.gaps.length }, (_, k) => k), G.text); // Array aus diesem Realm (VM-Arrays haben einen anderen Prototyp)
    for (const g of G.gaps) assert.ok(g.opts.length >= 3 && g.ok >= 0 && g.ok < g.opts.length && g.why.length > 10, G.text);
  }
});

test('Texte für Claude: keine Knöpfe, Regler oder Modusnamen, keine Spielmeta', () => {
  const { data } = allMcqs();
  const out = [];
  const SKIP = new Set(['todo', 'label', 'tab', 'title', 'setup', 'world', 'mode', 'id', 'type', 'key', 'kind', 'sym', 's']);
  const walk = (x, where) => {
    if (typeof x === 'string') out.push([where, x]);
    else if (Array.isArray(x)) x.forEach(y => walk(y, where));
    else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) if (!SKIP.has(k)) walk(v, where + '.' + k);
  };
  // Am Schirm darf „tipp auf Prüfen“ stehen (q der Einstell-Aufgaben); für Claude zählt dort task
  walk(data('drehscheibe').TASKS.map(t => (t.type === 'set' ? Object.assign({}, t, { q: '' }) : t)), 'labor');
  walk(data('comic').PANELS.map(p => p.q), 'comic');
  walk(data('kreis'), 'kreis');
  walk(K.FORCE_SCENES, 'kräfte');
  K.IS_TYPES.forEach(t => walk(K.isCase(t, K.mulberry32(9)), 'is'));
  for (const t of K.CALC_TYPES) walk(K.calcTask(t, K.mulberry32(4)), 'rechnen');
  walk(data('wetter'), 'wetter');
  walk(data('errors').ITEMS, 'fehler');
  const B = data('boss');
  walk([B.MC, B.CALC, B.DERIV, B.EXPLAIN], 'boss');
  assert.ok(out.length > 300, 'Texte ' + out.length);
  const BAD = /Regler|Knopf|Knöpfe|[Tt]ipp auf|Schaltfläche|Formelheft|Fehlerjagd|IS-Detektiv|Rechen-Trainer|Drehscheiben-Labor|Kräfte-Zeichner|Kreis-Puzzle|im Labor\b|Auftrag \d|Sterne?\b|\d\s*Punkte?\b|Punkte? (gibt|kostet|für)\b|zählt hier/;
  for (const [where, t] of out) assert.ok(!BAD.test(t), `${where}: ${t}`);
});

test('Sprachregeln: keine Emojis, keine Spielmeta in Fragen', () => {
  for (const f of W8FILES) {
    const s = src('js/w8/' + f);
    assert.ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2705}\u{274C}]/u.test(s), `Emoji in ${f}`);
  }
  const { out } = allMcqs();
  for (const [, q] of out) assert.ok(!/Welt 8|Modus \d|Level|Auftrag \d|Sterne? (für|kosten)/.test(q.q || ''), 'Meta in Frage: ' + q.q);
});
