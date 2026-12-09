// Welt 6: optische Verzerrung – Physik, Zufallsaufgaben, Registry. Ausführen mit: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

import '../public/js/w6/physics.js';

const S = globalThis.KKSeen;
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} ≉ ${b}`);
const src = f => fs.readFileSync(new URL('../public/' + f, import.meta.url), 'utf8');
const r2 = x => Math.round(x * 100) / 100;
const MODES = ['comic', 'kamera', 'stab', 'ueberlicht', 'herleitung', 'detektiv', 'bullauge', 'errors', 'boss', 'spick'];

test('Stab: Licht von (X, y), τ früher ausgesandt, kommt genau zur Fotozeit bei O an', () => {
  for (const b of [0.05, 0.3, 0.6, 0.8, 0.95, 0.99]) for (const x of [0.2, 1, 2, 6]) for (const y of [-3, -1, 0, 0.5, 2, 7]) {
    const tau = S.lightTime(x, y, b), X = S.seenX(x, y, b);
    near(X, x + b * tau, 1e-12);                 // damals um v·τ weiter weg
    near(tau, Math.hypot(X, y), 1e-9 * (1 + tau)); // c·τ = Lichtweg (c = 1)
    const e = S.emission(x, y, b, tau);
    near(e.offset, 0, 1e-9 * (1 + tau));         // Laufzeit-Kamera: genau beim Foto
    assert.ok(X >= x - 1e-12, 'physikalischer Ast: X ≥ x');
  }
});

test('Stab: Hyperbel der Mitschrift, Scheitel, Asymptoten, Grenzfälle', () => {
  for (const b of [0.2, 0.6, 0.9]) for (const x of [0.5, 2, 5]) {
    const H = S.hyperbola(x, b);
    near(H.vertex, S.seenCenter(x, b), 1e-12);
    near(S.seenX(x, 0, b), x / (1 - b), 1e-12);
    for (const y of [0.3, 1, 2, 4]) {
      const X = S.seenX(x, y, b);
      near(S.hyperbolaResidual(X, y, x, b) / (1 + X * X), 0, 1e-10);
      near((X - H.center) ** 2 / H.a ** 2 - y * y / H.b ** 2, 1, 1e-9);
      assert.ok(X > S.seenX(x, 0, b), 'Enden nach hinten gebogen');
    }
    // Asymptote: X − X0 → β·γ·|y|
    near((S.seenX(x, 1e5, b) - H.center) / 1e5, H.wing, 1e-6);
  }
  // v → 0: gerade, gesehen = gemessen
  for (const y of [-2, 0, 2]) near(S.seenX(2, y, 1e-12), 2, 1e-9);
  // x → 0: Knick mit Flügeln X = β·γ·|y|
  near(S.seenX(0, 2, .6), .6 * 1.25 * 2, 1e-12);
  assert.ok(Number.isNaN(S.lightTime(1, 1, 1)), 'v = c ist kein Inertialsystem');
});

test('Laufzeit-Kamera und vier Stufen (0,6 c, Stab 4 Ls, beim Foto 2 Ls)', () => {
  near(S.lightTime(2, 0, .6), 5, 1e-12);
  near(S.lightTime(2, 1, .6), 5.240728, 1e-6);
  near(S.lightTime(2, 2, .6), 5.876953, 1e-6);
  near(S.seenX(2, 2, .6), 5.526172, 1e-6);
  const bends = [2, 1, .5, .2].map(x => S.seenX(x, 2, .6) - S.seenCenter(x, .6));
  for (let i = 1; i < bends.length; i++) assert.ok(bends[i] > bends[i - 1], 'Biegung wächst beim Anflug');
  near(bends[0], .526172, 1e-6);
  near(S.seenCenter(3, .8) / 3, 5, 1e-12);   // Stab-Labor: Faktor 5
  near(S.seenCenter(1, .5), 2, 1e-12);       // doppelt so weit bei 0,5 c
  near(S.seenCenter(6e5, .5), 1.2e6, 1e-6);  // Schularbeit
});

test('Scheinbare Überlichtgeschwindigkeit: 0,8 c → 4 c, Zeitstrahl, Wegflug', () => {
  near(S.apparentApproach(.8), 4, 1e-12);
  near(S.apparentApproach(.75), 3, 1e-12);
  near(S.apparentApproach(.5), 1, 1e-12);
  near(S.betaFromApparent(4), .8, 1e-12);
  near(S.betaFromApparent(2), 2 / 3, 1e-12);
  for (const b of [.1, .37, .8, .99]) near(S.betaFromApparent(S.apparentApproach(b)), b, 1e-12);
  const R = S.race({ beta: .8, d1: 10, s: 8 });   // Comic
  near(R.dt, 10, 1e-12); near(R.a1, 10, 1e-12); near(R.a2, 12, 1e-12); near(R.dtSeen, 2, 1e-12); near(R.vSeen, 4, 1e-12);
  const B = S.race({ beta: .6, d1: 9, s: 6 });    // Schularbeit
  near(B.dt, 10, 1e-12); near(B.a2, 13, 1e-12); near(B.dtSeen, 4, 1e-12);
  for (const b of [.2, .5, .9, .999]) {
    const A = S.race({ beta: b, d1: 2, s: 8, away: true });
    near(A.vSeen, b / (1 + b), 1e-12);
    assert.ok(A.vSeen < .5, 'Wegflug nie über c/2');
    near(S.race({ beta: b, d1: 10, s: 8 }).dtSeen, S.seenDuration(8 / b, b), 1e-9);
  }
  // Bonus schräger Anflug: Maximum β·γ bei cos θ = β
  for (const b of [.6, .9, .99]) {
    const M = S.transverseMax(b);
    near(S.apparentTransverse(b, M.thetaDeg), b * S.gammaBeta(b), 1e-9);
    assert.ok(S.apparentTransverse(b, M.thetaDeg + 3) < M.vSeen && S.apparentTransverse(b, M.thetaDeg - 3) < M.vSeen);
  }
});

test('Uhr im Anflug: gemessen γ·Δt0, gesehen γ·(1 − β)·Δt0 = 1/Dopplerfaktor', () => {
  near(S.seenTick(1, .8), 1 / 3, 1e-12);  // 3-mal so schnell (Welt 4: 3 Grüße pro Jahr)
  near(S.seenTick(60, .6), 30, 1e-12);
  for (const b of [.1, .5, .9]) {
    near(S.seenTick(1, b), Math.sqrt((1 - b) / (1 + b)), 1e-12);
    near(S.seenTick(1, b, true), Math.sqrt((1 + b) / (1 - b)), 1e-12);
  }
});

test('Lichtlaufzeiten: Mond, Sonne, Jupiter', () => {
  near(S.travelTime(3.844e8), 1.281, 1e-3);
  near(S.travelTime(1.495978707e11), 498.66, .01);   // 8 min 19 s
  near(S.travelTime(588.5e9) / 60, 32.7, .05);       // Jupiter nah
  near(S.travelTime(968.5e9) / 60, 53.8, .05);       // Jupiter fern
});

test('Bonus: Aberration, Doppler im Bullauge, Terrell-Würfel', () => {
  near(S.aberrDeg(90, .5), 60, 1e-9);
  near(S.aberrDeg(90, .9), 25.8419, 1e-4);
  near(S.aberrDeg(0, .7), 0, 1e-6);
  near(S.aberrDeg(180, .7), 180, 1e-6);
  for (const b of [.3, .9]) for (const t of [10, 60, 120, 170]) {
    const ct2 = S.aberrCos(S.aberrCos(Math.cos(t * S.DEG), b), -b);
    near(ct2, Math.cos(t * S.DEG), 1e-12);            // Rücktransformation
    assert.ok(S.aberrDeg(t, b) < t, 'Sterne rücken nach vorne');
  }
  near(S.dopplerStar(1, .6), 2, 1e-12);                 // voraus √(1,6/0,4)
  near(S.dopplerStar(-1, .6), .5, 1e-12);
  near(S.dopplerStar(-.6, .6), 1 / 1.25, 1e-12);        // θ' = 90° ⇒ D = 1/γ
  const T = S.terrellCube(1, .6);
  near(T.front, .8, 1e-12); near(T.side, .6, 1e-12); near(T.angleDeg, 36.8699, 1e-4);
});

test('Herleitung v_schein: genau die zwei erlaubten Reihenfolgen (orderBad aus ui.js)', () => {
  const ctx = vm.createContext({ KKSeen: S, console });
  vm.runInContext(src('js/w6/kit.js'), ctx);
  const P = vm.runInContext('W6Kit.DERIV_SCHEIN', ctx);
  assert.equal(P.steps.length, 6);
  for (const st of P.steps) assert.ok(st.t && st.need, 'jeder Schritt mit Text und Begründung');
  const ui = src('js/ui.js');
  const at = ui.indexOf('function orderBad');
  const orderBad = vm.runInNewContext(ui.slice(at, ui.indexOf('\n}\n', at) + 2) + ';orderBad');
  const perms = a => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms(a.slice(0, i).concat(a.slice(i + 1))).map(p => [x, ...p])));
  const ok = perms([0, 1, 2, 3, 4, 5]).filter(p => orderBad(p, P.free) === -1).map(p => p.join(''));
  assert.deepEqual(ok.sort(), ['012345', '021345']);   // nur die beiden Ankunftszeiten dürfen tauschen
  assert.equal(orderBad([1, 0, 2, 3, 4, 5], P.free), 0);
  assert.equal(orderBad([0, 1, 2, 4, 3, 5], P.free), 3);
});

test('Zufall Überlicht-Rätsel: 2000 Fälle, glatte Zahlen, nie trivial, Rundung passt', () => {
  for (let seed = 1; seed <= 2000; seed++) {
    const rng = S.mulberry32(seed * 7919);
    const R = S.genRace(rng);
    assert.ok(R.beta > 0 && R.beta < 1);
    assert.ok(Number.isInteger(Math.round(R.dt * 1e6) / 1e6) && Math.abs(R.dt - Math.round(R.dt)) < 1e-9, 'Δt ganzzahlig');
    for (const v of [R.s, R.d1, R.d2, R.a1, R.a2, R.dtSeen]) {
      assert.ok(Number.isFinite(v) && v > 0);
      near(r2(v), v, 1e-9);                                  // höchstens 2 Nachkommastellen: keine Rundung nötig
    }
    assert.ok(R.d2 >= 1 - 1e-9 && R.d1 > R.d2);
    assert.ok(R.vSeen > 1, 'scheinbar schneller als Licht');
    near(R.vSeen, S.apparentApproach(R.beta), 1e-9);
    near(R.dtSeen, R.dt * (1 - R.beta), 1e-9);
    // typische Fehler liegen außerhalb der 2-%-Toleranz
    for (const wrong of [R.s, R.s * R.beta, R.d1 / R.beta]) assert.ok(Math.abs(wrong - R.dt) > .02 * R.dt);
    for (const wrong of [R.d2, R.dt, R.dt - R.d2]) assert.ok(Math.abs(wrong - R.a2) > .02 * R.a2);
    for (const wrong of [R.dt, R.a1 + R.a2, R.a2]) assert.ok(Math.abs(wrong - R.dtSeen) > .02 * R.dtSeen);
    assert.ok(Math.abs(R.beta - R.vSeen) > .02 * R.vSeen);
    const F = S.genFormula(rng), I = S.genInverse(rng), C = S.genClock(rng);
    assert.ok(F.beta > 0 && F.beta < 1 && S.apparentApproach(F.beta) > 1);
    assert.ok(Math.abs(S.apparentRecede(F.beta) - S.apparentApproach(F.beta)) > .02 * S.apparentApproach(F.beta));
    assert.ok(I.beta > 0 && I.beta < 1 && I.vs > 1);
    assert.ok(C.seen > 0 && C.seen < 60 && C.measured > 60, 'gemessen langsamer, gesehen schneller');
    const gR = Math.round(C.gamma * 1000) / 1000;            // γ wird mit 3 Nachkommastellen gezeigt
    assert.ok(Math.abs(gR * 60 * (1 - C.beta) - C.seen) < .005 * C.seen);
    for (const wrong of [C.measured, 60 * (1 - C.beta), 60 / C.gamma, 60]) assert.ok(Math.abs(wrong - C.seen) > .02 * C.seen);
  }
});

test('Zufall Detektiv: je Falltyp 1500 Fälle, Antworten endlich und nie gleich den Angaben', () => {
  for (const type of S.DETECTIVE_TYPES) {
    for (let seed = 1; seed <= 1500; seed++) {
      const c = S.genDetective(type, S.mulberry32(seed * 104729 + type.length));
      assert.ok(c && Number.isFinite(c.answer) && c.answer > 0, `${type}: Antwort`);
      if (c.beta !== undefined) assert.ok(c.beta > 0 && c.beta < 1, `${type}: β < 1`);
      const off = (a, b) => Math.abs(a - b) > .02 * Math.abs(b);
      if (type === 'photo') { assert.ok(off(c.x, c.answer) && c.answer > c.x); assert.ok(off(c.x / (1 + c.beta), c.answer)); }
      if (type === 'marks') { assert.ok(c.answer < c.L0 && off(c.L0, c.answer) && off(c.L0 * c.gamma, c.answer)); assert.ok(Math.abs(Math.round(c.gamma * 1000) / 1000 * c.answer - c.L0) < .01 * c.L0); }
      if (type === 'telescope') { assert.ok(c.answer < 1 && off(c.vs, c.answer) && off(1 / c.vs, c.answer)); near(S.apparentApproach(c.answer), c.vs, 1e-9); }
      if (type === 'clocks') { assert.ok(c.answer > c.dt0 && off(c.dt0, c.answer) && off(c.dt0 / c.gamma, c.answer)); assert.ok(off(S.seenTick(c.dt0, c.beta), c.answer)); }
      if (type === 'jupiter') { assert.ok(c.answer > 32 && c.answer < 54, 'Jupiter 33 bis 54 min'); assert.ok(c.dkm >= 588.5e6 && c.dkm <= 968.5e6); }
      if (type === 'blink') { assert.ok(c.answer < 60 && off(c.measured, c.answer) && off(60 * (1 - c.beta), c.answer)); }
    }
  }
});

test('Welt-6-Definition: 10 Modi, 4 Formeln, Spickzettel nach dem Boss, Bonus markiert', () => {
  let def = null;
  vm.runInNewContext(src('js/w6/w6.js'), { registerWorld: d => { def = d; } });
  assert.equal(def.id, 'w6');
  assert.equal(def.modes.map(m => m.id).join(','), MODES.join(','));
  for (const m of def.modes) {
    assert.ok(m.title && m.desc && m.icon, `Modus ${m.id} unvollständig`);
    assert.equal(typeof m.stars, 'boolean');
  }
  const sp = def.modes.find(m => m.id === 'spick');
  assert.equal(sp.requires, 'boss'); assert.equal(sp.stars, false);
  const bu = def.modes.find(m => m.id === 'bullauge');
  assert.match(bu.title, /Bonus/); assert.match(bu.desc, /Bonus/);
  assert.equal(def.formulas.map(f => f.id).join(','), 'w6-laufzeit,w6-sehen,w6-mitte,w6-schein');
  for (const f of def.formulas) {
    assert.ok(f.title && (f.tex || f.text) && f.note, `Formel ${f.id} unvollständig`);
    assert.ok(def.modes.some(m => m.id === f.unlock), `Formel ${f.id}: Modus ${f.unlock} fehlt`);
    assert.notEqual(f.unlock, 'bullauge', 'Bonus schaltet keine Formel frei');
  }
  assert.equal(def.formulas.find(f => f.id === 'w6-schein').tex, 'v_{schein} = \\frac{v}{1 − v/c}');
  assert.equal(def.formulas.find(f => f.id === 'w6-mitte').tex, 'X = \\frac{x}{1 − v/c}');
});

test('Registry: core.js + Welt-6-Skripte im vm, alle Modi gerendert, Symbole vorhanden', () => {
  const ctx = vm.createContext({ console, Math, JSON, Date, window: {}, document: {} });
  for (const f of ['js/merge.js', 'js/core.js', 'js/sprites.js', 'js/ui.js']) vm.runInContext(src(f), ctx);
  const html = src('index.html');
  const block = html.slice(html.indexOf('<!-- w6:js -->'), html.indexOf('<!-- /w6:js -->'));
  const files = [...block.matchAll(/src="js\/w6\/([a-z0-9]+\.js)"/g)].map(m => m[1]);
  assert.deepEqual(files, ['physics.js', 'sprites.js', 'kit.js', 'w6.js', ...MODES.map(m => m + '.js')]);
  for (const f of files) vm.runInContext(src('js/w6/' + f), ctx, { filename: f });
  const info = vm.runInContext(`({
    modes: WORLDS.w6.modes.map(m => ({ id: m.id, render: typeof m.render, icon: !!SPR[m.icon] })),
    playable: isWorldPlayable('w6'), iW6: !!SPR.iW6,
    widths: Object.keys(SPR).filter(k => k.startsWith('w6') || k === 'iW6').map(k => [k, new Set(SPR[k].map(r => r.length)).size])
  })`, ctx);
  assert.equal(info.playable, true);
  for (const m of info.modes) {
    assert.equal(m.render, 'function', `${m.id} ohne render`);
    assert.ok(m.icon, `${m.id}: Symbol fehlt in SPR`);
  }
  assert.ok(info.iW6);
  for (const [k, n] of info.widths) assert.equal(n, 1, `Sprite ${k}: Zeilen verschieden lang`);
  // Stylesheet und Skripte nur zwischen den eigenen Markern
  const css = html.slice(html.indexOf('<!-- w6:css -->'), html.indexOf('<!-- /w6:css -->'));
  assert.ok(css.includes('href="css/w6.css"'));
  assert.equal((html.match(/css\/w6\.css/g) || []).length, 1);
  assert.equal((html.match(/js\/w6\//g) || []).length, files.length);
  assert.ok(html.indexOf('js/w6/physics.js') > html.indexOf('js/ui.js'));
});

/** Alle opts-Listen einer Datei: genau eine richtige Antwort, Längen der Antworten */
function optionBlocks(code) {
  const out = [];
  let i = 0;
  while ((i = code.indexOf('opts: [', i)) >= 0) {
    let j = i + 7, depth = 1;
    while (j < code.length && depth > 0) {
      const ch = code[j];
      if (ch === '\'' || ch === '`' || ch === '"') { const q = ch; j++; while (j < code.length && code[j] !== q) { if (code[j] === '\\') j++; j++; } }
      else if (ch === '[') depth++;
      else if (ch === ']') depth--;
      j++;
    }
    const body = code.slice(i, j);
    const items = [...body.matchAll(/\{ t: (['`])((?:\\.|(?!\1).)*)\1(, ok: true)?/g)].map(m => ({ text: m[2], len: m[2].replace(/\\\\/g, '\\').length, ok: !!m[3] }));
    if (items.length) out.push(items);
    i = j;
  }
  return out;
}

test('Multiple Choice: genau eine richtige Antwort, die richtige ist nicht systematisch die längste', () => {
  let n = 0, longest = 0;
  for (const f of ['comic', 'kamera', 'stab', 'ueberlicht', 'detektiv', 'bullauge', 'errors', 'boss']) {
    for (const items of optionBlocks(src(`js/w6/${f}.js`))) {
      assert.equal(items.filter(x => x.ok).length, 1, `${f}: nicht genau eine richtige Antwort`);
      assert.ok(items.length >= 3, `${f}: zu wenige Antworten`);
      n++;
      const okItem = items.find(x => x.ok);
      if (items.every(x => x.ok || x.len < okItem.len)) longest++;
      // Verräter: nur die falschen Antworten beginnen mit „Weil“
      const weil = items.map(x => /^Weil\b/.test(x.text));
      assert.ok(!(weil.some(Boolean) && !weil[items.indexOf(okItem)]), `${f}: „Weil“ nur bei falschen Antworten: ${okItem.text}`);
      // die richtige Antwort ist nicht viel länger als die längste falsche
      const maxWrong = Math.max(...items.filter(x => !x.ok).map(x => x.len));
      assert.ok(okItem.len <= maxWrong * 1.35 + 8, `${f}: richtige Antwort auffällig lang: ${okItem.text}`);
    }
  }
  assert.ok(n >= 45, `nur ${n} MC-Fragen gefunden`);
  assert.ok(longest / n <= .35, `richtige Antwort in ${Math.round(100 * longest / n)} % der Fälle die längste`);
});

test('Texte für Claude: keine Modus-Namen, keine Bedienelemente, keine Weltnummern', () => {
  const bad = /Fehlerjagd|Detektiv|Labor|Regler|Live-Werte|Knopf|Laufzeit-Kamera|Überlicht-Rätsel|Herleitungs-Puzzle|Bullauge|Spickzettel|Welt \d|\b(oben|unten)\b/;
  for (const f of MODES) {
    const code = src(`js/w6/${f}.js`);
    // task: '…' / task: `…` und die Szenen-Konstanten, aus denen Aufgaben für Claude gebaut werden
    const lits = [...code.matchAll(/(?:\btask: (?:[A-Z_0-9]+ \+ )?|\b(?:SETUP|SCENE|SCENE_R|FREE_TASK|TASK\d|T\d) = )(['`])((?:\\.|(?!\1).)*)\1/g)].map(m => m[2]);
    assert.ok(f === 'comic' || lits.length, `${f}: keine Aufgabentexte gefunden`);
    for (const t of lits) assert.ok(!bad.test(t), `${f}: Claude-Text mit Spiel-Begriff: ${t.slice(0, 120)}`);
    if (f !== 'comic') assert.ok(/ctx\.setHelp\(\{ task: /.test(code), `${f}: eigener Aufgabentext für Claude fehlt`);
  }
  // Comic: Ohne Frage-Karte bekommt Claude den Bildtext, so wie askClean (ui.js) ihn kürzt
  const ui = src('js/ui.js');
  const at = ui.indexOf('function askClean');
  const askClean = vm.runInNewContext(ui.slice(at, ui.indexOf('\n}\n', at) + 2) + ';askClean');
  const caps = [...src('js/w6/comic.js').matchAll(/\b(?:cap|pre): '((?:\\.|[^'])*)'/g)].map(m => askClean(m[1]));
  assert.ok(caps.length >= 12, 'Comic: Bildtexte gefunden');
  for (const t of caps) assert.ok(!bad.test(t) && !/dieser Welt|Bonus/.test(t), `comic: Bildtext mit Spiel-Begriff: ${t.slice(0, 120)}`);
});

test('Fehlerjagd, Comic und Schularbeit: Fallen, Mitschrift, Wiederholungsanteil', () => {
  const err = src('js/w6/errors.js');
  for (const s of ['Auf einem Foto sieht man die Längenkontraktion direkt.', 'widerlegt $v_{schein} = 4\\\\,c$ die Relativitätstheorie', 'Was ich sehe, passiert genau in diesem Moment.', 'Die Biegung auf dem Foto ist seine Längenkontraktion.']) {
    assert.ok(err.includes(s), `Falle fehlt: ${s}`);
  }
  const all = MODES.map(m => src(`js/w6/${m}.js`)).join('\n');
  assert.ok(all.includes('Alles, was man sieht, ist in der Vergangenheit passiert. Je weiter etwas weg ist, desto weiter in der Vergangenheit.'));
  assert.ok(all.includes('hyperbolischer Stab: sehen'));
  assert.ok(!/IMG_458(?!43)\d\d/.test(all), 'nur die in der Spezifikation genannte Mitschrift-Seite zitieren');
  assert.ok(!/bewegte[rn]? Beobachter/.test(all), 'Sprachregel: kein „bewegter Beobachter“');
  assert.ok(!/um γ\b|um \$γ\$/.test(all), 'Sprachregel: „um den Faktor γ“');
  const boss = src('js/w6/boss.js');
  const mc = boss.slice(boss.indexOf('const MC'), boss.indexOf('const CALC'));
  const calc = boss.slice(boss.indexOf('const CALC'), boss.indexOf('const EXPLAIN'));
  const mcN = (mc.match(/world: 'w\d'/g) || []).length, calcN = (calc.match(/world: 'w\d'/g) || []).length;
  const rep = (mc.match(/world: 'w[1-5]'/g) || []).length + 2 * (calc.match(/world: 'w[1-5]'/g) || []).length;
  const total = mcN + 2 * calcN + 6 + 2 * 3;
  assert.equal(total, 32);
  assert.ok(rep / total >= .15 && rep / total <= .25, `Wiederholungsanteil ${rep / total}`);
});

test('Korrekturen 2.0: Kehrwert des Dopplerfaktors, Teleskop fotografiert, Klang = Stimmung, Fehlerheft angemeldet', () => {
  const ue = src('js/w6/ueberlicht.js'), sp = src('js/w6/spick.js'), de = src('js/w6/detektiv.js'), ka = src('js/w6/kamera.js'), w6 = src('js/w6/w6.js');
  assert.ok(ue.includes('kehrwert') || ue.includes('Kehrwert $\\\\frac{1}{k}$ des Dopplerfaktors $k$'));
  assert.ok(sp.includes('= \\\\frac{1}{k}$ ist der Kehrwert des relativistischen Dopplerfaktors $k$'));
  assert.ok(!/ist genau der Dopplerfaktor/.test(ue) && !/ist der relativistische Dopplerfaktor/.test(sp));
  assert.ok(de.includes('Ein Teleskop fotografiert ein Raumschiff') && !de.includes('Teleskop beobachtet'));
  assert.ok(ka.includes('nur Stimmung, es zeigt keine Physik'));
  assert.ok(w6.includes("Fehlerheft.correct('w6'"));
});

test('Release 2.0: Ambient, Themen-Feier, Klänge und Deko-Regeln', () => {
  const w6 = src('js/w6/w6.js');
  assert.ok(/Particles\.worlds\.w6 = \{ type: 'w6lens'/.test(w6), 'Ambient angemeldet');
  assert.ok(/Fx\.celebrations\.w6 = /.test(w6), 'Themen-Feier angemeldet');
  assert.ok(!/Particles\.ambient\(/.test(MODES.map(m => src(`js/w6/${m}.js`)).join('\n') + w6), 'Ambient nicht selbst schalten');
  // Klänge: Ereignisse der Simulation sind phys ohne Variation
  for (const n of ['w6Tick', 'w6Arrive', 'w6Snap']) assert.match(w6, new RegExp(`'${n}'[^\\n]*cls: 'phys', vary: false`), `${n}: phys`);
  assert.match(w6, /'w6Whoosh'[^\n]*variants: 3/);
  // Deko ändert keine Simulation: Klänge hängen nur an x bzw. Zeitstrahl-Zeitpunkten
  assert.match(src('js/w6/stab.js'), /Math\.floor\(x \+ 1e-9\) < Math\.floor\(x0 \+ 1e-9\)/);
  assert.match(src('js/w6/ueberlicht.js'), /cross\(RR\.a1\)/);
  // Keine eigenen rAF-Schleifen für Deko
  for (const m of MODES) assert.ok(!/requestAnimationFrame/.test(src(`js/w6/${m}.js`)), `${m}: kein eigenes rAF`);
});
