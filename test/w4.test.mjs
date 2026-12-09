import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

import '../public/js/w2/physics.js';
import '../public/js/w4/physics.js';

const L = globalThis.KKLink;
const near = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} ≉ ${b}`);
const read = f => fs.readFileSync(new URL(f, import.meta.url), 'utf8');

/* Welt 4 im vm-Kontext laden: Kern, UI-Bausteine, Physik, Weltdatei und alle Modi (ohne DOM) */
const W4_FILES = ['physics.js', 'w4.js', 'comic.js', 'rezept.js', 'garage.js', 'raumschiff.js', 'zwillinge.js', 'gericht.js', 'errors.js', 'boss.js', 'spick.js'];
function loadWorld() {
  const ctx = vm.createContext({ console, Math, JSON, Date, window: {}, document: {} });
  for (const f of ['../public/js/merge.js', '../public/js/core.js', '../public/js/ui.js', '../public/js/w2/physics.js', ...W4_FILES.map(f => '../public/js/w4/' + f)]) {
    vm.runInContext(read(f), ctx, { filename: f });
  }
  return ctx;
}
const WORLD = loadWorld();
const W4 = vm.runInContext('W4', WORLD);
const plainOf = vm.runInContext('plain', WORLD);

/* ---------------- Physik ---------------- */
test('Garage: Längen in beiden Systemen', () => {
  const G = L.garage({ Lg: 4, Lc: 5, beta: .8 });
  near(G.gamma, 5 / 3, 1e-12);
  near(G.carLen, 3, 1e-12);
  near(G.garLen, 2.4, 1e-12);
  assert.equal(G.fitsGarageFrame, true);
  assert.equal(G.fitsCarFrame, false);
});

test('Garage: E1 vor E2 im Garagensystem, E2 vor E1 im Autosystem', () => {
  const G = L.garage();
  near(G.dt * 1e9, 4.1667, 1e-3);           // ≈ 4,2 ns
  near(G.cdt, 1.25, 1e-9);                  // c·Δt = 1,25 m
  near(G.dx, 4, 1e-12);
  near(G.dtCar * 1e9, -10.8333, 1e-3);      // E2 10,8 ns vor E1
  near(-G.dtCar, (5 - 2.4) / (.8 * 3e8), 1e-15); // Gegenprobe
  assert.equal(G.spacelike, true);
  assert.equal(G.flipped, true);
  near(G.bothClosed * 1e9, 4.1667, 1e-3);
});

test('Garage: Zeitstempel, Orte der Ereignisse und Tor-Uhren', () => {
  const G = L.garage();
  near(G.garageFrame.E1.t * 1e9, 12.5, 1e-6);
  near(G.garageFrame.E2.t * 1e9, 16.6667, 1e-3);
  near(G.carFrame.E1.x, 0, 1e-9);           // Heck
  near(G.carFrame.E2.x, 5, 1e-9);           // Front
  near(G.carFrame.E1.t * 1e9, 20.8333, 1e-3);
  near(G.carFrame.E2.t * 1e9, 10, 1e-6);
  // Was eine Uhr bei einem Ereignis zeigt, ist in beiden Systemen gleich.
  near(G.garageClockAtCarTime(0, G.carFrame.E1.t), G.garageFrame.E1.t, 1e-15);
  near(G.garageClockAtCarTime(4, G.carFrame.E2.t), G.garageFrame.E2.t, 1e-15);
  near(G.carClockAtGarageTime(0, G.garageFrame.E1.t), G.carFrame.E1.t, 1e-15);
  near(G.carClockAtGarageTime(5, G.garageFrame.E2.t), G.carFrame.E2.t, 1e-15);
  // Im Autosystem geht die Ausfahrt-Uhr (hinten in der Bewegung der Garage) um v·L/c² vor: 0,8·4 m / c ≈ 10,67 ns
  near((G.garageClockAtCarTime(4, 0) - G.garageClockAtCarTime(0, 0)) * 1e9, .8 * 4 / 3e8 * 1e9, 1e-9);
  // Lorentz-Transformation: invariantes Intervall für E1–E2
  const c = 3e8, a = G.garageFrame, b = G.carFrame;
  near((c * (a.E2.t - a.E1.t)) ** 2 - (a.E2.x - a.E1.x) ** 2, (c * (b.E2.t - b.E1.t)) ** 2 - (b.E2.x - b.E1.x) ** 2, 1e-9);
});

test('Garage: Mindestgeschwindigkeit 0,6 c', () => {
  const G = L.garage();
  near(G.gammaMin, 1.25, 1e-12);
  near(G.betaMin, .6, 1e-12);
  near(L.garage({ beta: .6 }).dt, 0, 1e-18);
  assert.ok(L.garage({ beta: .5 }).dt < 0);
  near(L.garage({ Lg: 3, Lc: 5 }).betaMin, .8, 1e-12);
});

test('Sternreise: 8 Lj mit 0,8 c', () => {
  const T = L.trip({ L0: 8, beta: .8 });
  near(T.tEarth, 10, 1e-12);
  near(T.tau, 6, 1e-12);
  near(T.sShip, 4.8, 1e-12);
  near(T.tauShip, 6, 1e-12);
  near(T.earthNowShip, 3.6, 1e-12);
  near(T.lead, 6.4, 1e-12);
  near(T.starClock, 10, 1e-12);
  // allgemein: τ/γ + β·L0 = L0/β
  for (const [l, b] of [[4, .6], [12, .96], [3, .5]]) {
    const t = L.trip({ L0: l, beta: b });
    near(t.starClock, t.tEarth, 1e-9);
  }
  const t = L.trip({ L0: 12, beta: .6 });
  near(t.tau, 16, 1e-12);
  near(t.sShip, 9.6, 1e-12);
});

test('Zwillinge: 20 Jahre gegen 12 Jahre, Bilanz aus Zweisteins Sicht', () => {
  const W = L.twins({ L0: 8, beta: .8 });
  near(W.tEarth, 20, 1e-12);
  near(W.tau, 12, 1e-12);
  near(W.diff, 8, 1e-12);
  near(W.diffFormula, 8, 1e-12);
  near(W.legEarthSeen, 3.6, 1e-12);
  near(W.jump, 12.8, 1e-12);
  near(W.nowAfter, 16.4, 1e-12);
  near(W.balance, 20, 1e-12);
  const s = L.twinState({ L0: 8, beta: .8 }, 10);
  near(s.x, 8, 1e-12);
  near(s.tau, 6, 1e-12);
  // Bilanz geht für alle L und v auf; der fehlende Rest ist genau der Sprung 2·v·L/c²
  for (const [l, b] of [[3, .6], [15, .6], [8, .866], [20, .99]]) {
    const w = L.twins({ L0: l, beta: b });
    near(w.balance, w.tEarth, 1e-9);
    near(w.tEarth - 2 * w.legEarthSeen, 2 * b * l, 1e-9);
  }
  near(L.twins({ L0: 6, beta: .8 }).diff, 6, 1e-12);
  near(L.twins({ L0: 15, beta: .6 }).diff, 10, 1e-12);
  near(L.gammaBeta(Math.sqrt(3) / 2), 2, 1e-12);
});

test('Geburtstagsgrüße: 2 + 18 = 20 und 6 + 6 = 12, Dopplerfaktor 3 bei 0,8 c', () => {
  const G = L.greetings({ L0: 8, beta: .8 });
  near(G.k, 3, 1e-12);
  assert.equal(G.toZweistein.length, 20);
  assert.equal(G.zweisteinOut, 2);
  assert.equal(G.zweisteinBack, 18);
  assert.equal(G.toEinstein.length, 12);
  near(G.seeTurn, 18, 1e-12);
  assert.equal(G.einsteinBefore, 6);
  assert.equal(G.einsteinAfter, 6);
  assert.equal(G.receivedByEinstein(20), 12);
  assert.equal(G.receivedByZweistein(20), 20);
  assert.equal(G.receivedByEinstein(17.9), 5);
});

test('Station: Stationsuhr misst die Eigenzeit', () => {
  const S = L.station({ L0: 300, beta: .6 });
  near(S.lenStation, 240, 1e-9);
  near(S.tStation * 1e9, 1333.333, 1e-2);
  near(S.tShip * 1e9, 1666.667, 1e-2);
  near(S.check, S.tStation, 1e-18);
});

/* ---------------- Registry und Laden ---------------- */
test('Welt-4-Definition: 9 Modi, 3 Formeln, Spick nach Boss', () => {
  const def = vm.runInContext('WORLDS.w4', WORLD);
  assert.ok(def);
  assert.equal(def.modes.map(m => m.id).join(','), 'comic,rezept,garage,raumschiff,zwillinge,gericht,errors,boss,spick');
  for (const m of def.modes) {
    assert.ok(m.title && m.desc && m.icon, `Modus ${m.id} unvollständig`);
    assert.equal(typeof m.stars, 'boolean');
    assert.equal(typeof m.render, 'function', `Modus ${m.id} hat kein render`);
  }
  assert.equal(def.modes.find(m => m.id === 'spick').requires, 'boss');
  assert.equal(def.modes.find(m => m.id === 'spick').stars, false);
  assert.equal(def.formulas.map(f => f.id).join(','), 'w4-reise,w4-zwillinge,w4-sprung');
  for (const f of def.formulas) {
    assert.ok(f.title && f.tex, `Formel ${f.id} unvollständig`);
    assert.ok(def.modes.some(m => m.id === f.unlock), `Formel ${f.id}: Modus ${f.unlock} fehlt`);
  }
  // Icons: eigene Sprites (Kuchen, Kalender) stehen in w4.js
  const src = read('../public/js/w4/w4.js');
  for (const s of ['w4cake', 'w4cal']) assert.match(src, new RegExp(s + ': \\['), `Sprite ${s} fehlt`);
});

test('index.html lädt alle Welt-4-Dateien in Reihenfolge und das Stylesheet', () => {
  const html = read('../public/index.html');
  let last = -1;
  for (const f of W4_FILES) {
    const i = html.indexOf('js/w4/' + f);
    assert.ok(i > last, `${f} fehlt oder steht an falscher Stelle`);
    last = i;
  }
  assert.ok(html.includes('css/w4.css'), 'w4.css fehlt in index.html');
});

test('Version mindestens 1.4 mit Changelog-Eintrag 1.4.0', () => {
  const core = read('../public/js/core.js');
  const [maj, min] = /version: '(\d+)\.(\d+)/.exec(core).slice(1).map(Number);
  assert.ok(maj > 1 || min >= 4, 'Version mindestens 1.4');
  assert.match(core, /v: '1\.4\.0'/);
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
const TEXT_RULES = (s, where) => {
  const t = String(s);
  assert.ok(!/[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u.test(t.replace(/[✓✗]/g, '')), `${where}: Emoji in „${t.slice(0, 60)}“`);
  assert.ok(!/\bum (\$γ\$|γ)(?!-)/.test(t), `${where}: „um γ“ statt „um den Faktor γ“`);
  assert.ok(!/bewegte[rn]? Beobachter/.test(t), `${where}: „bewegter Beobachter“`);
};

test('Comic: 8–14 Bilder, Vorhersagen mit genau einer richtigen Antwort und eigenem Kontext', () => {
  const P = W4.data.comic;
  assert.ok(P.length >= 8 && P.length <= 14);
  const mcs = [];
  P.forEach((p, i) => {
    TEXT_RULES(p.cap, `Bild ${i + 1}`);
    if (!p.q) return;
    checkMc(p.q.opts, `Bild ${i + 1}`);
    assert.ok(p.q.task && p.q.task.length > 60, `Bild ${i + 1}: Kontext für Claude fehlt`);
    assert.ok(!/\bBild \d|\bWelt \d|\bModus/.test(p.q.task), `Bild ${i + 1}: Spielangabe im Kontext`);
    p.q.opts.forEach(o => { TEXT_RULES(o.t, `Bild ${i + 1}`); TEXT_RULES(o.why, `Bild ${i + 1}`); });
    mcs.push(p.q.opts);
  });
  assert.ok(longestShare(mcs) <= .34, `Comic: richtige Antwort zu oft die längste (${longestShare(mcs)})`);
  // Bonus-Bilder sind markiert und nicht die einzigen Fragen
  assert.ok(P.filter(p => p.bonus).length >= 1 && P.filter(p => p.q && !p.bonus).length >= 8);
});

test('Rezept-Trainer: 1000 Zufallsdurchgänge – Grenzen, Eindeutigkeit, Rundung', () => {
  const RT = W4.recipeTasks;
  const mcs = [];
  const r2 = x => Math.round(x * 100) / 100, r3 = x => Math.round(x * 1000) / 1000, r1 = x => Math.round(x * 10) / 10, r0 = x => Math.round(x);
  const seen = new Set();
  for (let s = 0; s < 1000; s++) {
    const seed = 1 + s * 7717;
    const order = RT.orderFor(seed);
    assert.equal([...order].sort().join(','), [...RT.ORDER].sort().join(','), 'jede Aufgabe genau einmal');
    for (let ti = 0; ti < 4; ti++) {
      const T = RT.build(seed, ti);
      seen.add(T.key);
      assert.ok(T.items.length >= 8 && T.items.length <= 10, `${T.key}: Anzahl Fragen`);
      // Schritte 1–6 kommen alle vor, in aufsteigender Reihenfolge
      const steps = T.items.map(i => i.step);
      assert.deepEqual([...new Set(steps)], [0, 1, 2, 3, 4, 5], `${T.key}: Rezeptschritte`);
      for (let i = 1; i < steps.length; i++) assert.ok(steps[i] >= steps[i - 1]);
      for (const it of T.items) {
        if (it.type === 'mc') { checkMc(it.opts, T.key); mcs.push(it.opts); continue; }
        assert.ok(Number.isFinite(it.answer) && it.answer > 0, `${T.key}: Antwort ${it.answer}`);
        assert.ok(it.tol > 0 && it.tol <= Math.max(.05, it.answer * .031), `${T.key}: Toleranz ${it.tol} zu ${it.answer}`);
        assert.ok(['', 'Jahre', 'Lj', 'm', 'ns'].includes(it.unit), `${T.key}: Einheit ${it.unit}`);
        for (const c of it.checks || []) assert.ok(!c.test(it.answer), `${T.key}: Typfehler-Prüfung trifft die richtige Antwort (${plainOf(it.q).slice(0, 50)})`);
        assert.ok(it.solution && it.hint, `${T.key}: Lösungsweg/Tipp fehlt`);
        for (const x of [it.q, it.solution, it.hint, it.explain || '']) assert.ok(!/\\frac\{[^}]*[_^]\{/.test(x), `${T.key}: verschachtelte Klammer in \\frac (plain)`);
      }
      // Rundung: Wer mit den angezeigten (gerundeten) Zwischenwerten weiterrechnet, liegt in der Toleranz
      const num = T.items.filter(i => i.type === 'num');
      const a = num.map(i => i.answer);
      const ok = (k, v) => assert.ok(Math.abs(v - a[k]) <= num[k].tol, `${T.key} Zahl ${k}: ${v} statt ${a[k]} ± ${num[k].tol}`);
      const g = a[0], gs = r3(g), b = Math.sqrt(1 - 1 / (g * g)), v = b * 3e8;
      assert.ok(b > 0 && b < 1, 'v < c');
      if (T.key === 'trip') {           // [γ, t_Erde, τ, s_Schiff, s/v, Erduhr jetzt, Vorlauf]
        const L0 = a[1] * b;
        ok(2, r2(a[1]) / gs); ok(3, L0 / gs); ok(4, r2(a[3]) / b); ok(5, r2(a[2]) / gs); ok(6, r2(a[1]) - r2(a[5]));
      }
      if (T.key === 'twins') {          // [γ, t_Erde, τ, Unterschied, Erdzeit der Flüge, fehlender Rest]
        ok(2, r2(a[1]) / gs); ok(3, r2(a[1]) - r2(a[2])); ok(4, r2(a[2]) / gs); ok(5, r2(a[1]) - r2(a[4]));
      }
      if (T.key === 'station') {        // [γ, L, Δt0 (ns), Δt (ns), Δt/γ (ns)]
        const L0 = a[1] * g;
        ok(1, L0 / gs); ok(2, r1(a[1]) / v * 1e9); ok(4, r0(a[3]) / gs);
      }
      if (T.key === 'garage') {         // [γ, Auto, beide zu (ns), Garage, E2 vor E1 (ns)]
        const Lc = a[1] * g, Lg = a[3] * g;
        ok(1, Lc / gs); ok(2, (Lg - r2(a[1])) / v * 1e9); ok(3, Lg / gs); ok(4, (Lc - r2(a[3])) / v * 1e9);
      }
    }
  }
  assert.equal(seen.size, 4);
  assert.ok(longestShare(mcs) <= .34, `Rezept: richtige Antwort zu oft die längste (${longestShare(mcs)})`);
});

test('Rezept-Trainer: Zahlen stimmen mit Formeln, Gegenprobe und Lorentz-Transformation überein', () => {
  const RT = W4.recipeTasks;
  for (let s = 0; s < 300; s++) {
    for (let ti = 0; ti < 4; ti++) {
      const T = RT.build(17 + s * 131, ti);
      const a = T.items.filter(i => i.type === 'num').map(i => i.answer);
      const g = a[0], b = Math.sqrt(1 - 1 / (g * g));
      assert.ok([1.25, 5 / 3].some(x => Math.abs(x - g) < 1e-12), 'γ für 0,6 c oder 0,8 c');
      if (T.key === 'trip') {
        near(a[4], a[2], 1e-9);                       // Gegenprobe: s_Schiff/v = τ
        near(a[5] + a[6], a[1], 1e-9);                // Erduhr jetzt + Vorlauf = Sternuhr = t_Erde
        near(a[6], b * (a[1] * b), 1e-9);             // Vorlauf = v·L0/c² (Bonus-Formel)
      }
      if (T.key === 'twins') near(a[5], 2 * b * (a[1] * b / 2), 1e-9); // fehlender Rest = 2·v·L/c²
      if (T.key === 'station') near(a[4], a[2], 1e-6); // Stationsuhr in beiden Systemen gleich
      if (T.key === 'garage') {
        const G = L.garage({ Lg: a[3] * g, Lc: a[1] * g, beta: b });
        near(a[2], G.dt * 1e9, 1e-6);
        near(a[4], -G.dtCar * 1e9, 1e-6);
        assert.ok(G.spacelike && G.flipped && G.fitsGarageFrame && !G.fitsCarFrame);
      }
    }
  }
});

/* ---------------- „So fängt die Rechnung an“ verrät nie das Ergebnis ----------------
   numq zeigt nach einem falschen Versuch firstStep(solution) aus ui.js. Kein Teil dieses Hinweises (zwischen „=“
   und „≈“) darf schon die gesuchte Zahl sein, auch nicht in anderer Vorsilbe (s statt ns). Ein Ansatz, in dem die
   Zahl nur als Rechengröße vorkommt (5 m·3/5), verrät nichts. Lösungswege: „Größe = Ansatz = Ergebnis“. */
const firstStepOf = vm.runInContext('firstStep', WORLD);
/** Zahl im Klartext: Komma, Tausender-Abstand, ·10^x; Ziffern in Namen (E1, c^2) zählen nicht */
const NUM_RE = /(?<![\p{L}\p{N}_^′'.,]|\^-)(\d{1,3}(?: \d{3})+|\d+)(?:,(\d+))?(?:\s*·\s*10\^\(?(-?\d+)\)?)?/gu;
const mathText = tex => plainOf(`$${tex}$`).replace(/−/g, '-');
const numbersIn = tex => [...mathText(tex).matchAll(NUM_RE)].map(m => parseFloat(m[1].replace(/ /g, '') + (m[2] ? '.' + m[2] : '')) * (m[3] ? 10 ** +m[3] : 1));
/** Teile der Hinweis-Formel rechts von „=“ bzw. „≈“ (ohne „=“: die ganze Formel) */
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
/** Steht ein Ergebnis (eine einzelne Zahl, höchstens mit Einheit) im Hinweis, das zur Antwort passt? */
function hintLeaks(solution, answer, tol) {
  for (const part of hintParts(solution)) {
    const nums = numbersIn(part);
    const rest = mathText(part).replace(NUM_RE, '').replace(/[\s\p{L}/µ°%+-]/gu, '');
    if (nums.length !== 1 || rest) continue; // eine Rechnung, kein Ergebnis
    if ([-9, -6, -3, 0, 3, 6, 9].some(k => Math.abs(Math.abs(nums[0]) * 10 ** k - Math.abs(answer)) <= tol)) return nums[0];
  }
  return undefined;
}
/** numq-Aufrufe direkt im Quelltext eines Modus: Antwort, Toleranz und Lösungsweg */
function inlineNumq(file) {
  const src = read('../public/js/w4/' + file), out = [];
  let i = 0;
  while ((i = src.indexOf('numq({', i)) >= 0) {
    let depth = 0, str = null, esc = false, k = i + 4;
    for (; k < src.length; k++) {
      const c = src[k];
      if (str) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === str) str = null; continue; }
      if (c === "'" || c === '"' || c === '`') str = c;
      else if (c === '{' || c === '(' || c === '[') depth++;
      else if ((c === '}' || c === ')' || c === ']') && --depth === 0) break;
    }
    const block = src.slice(i, k + 1);
    const a = /answer: (.+?), tol: ([\d.]+)/.exec(block), s = /solution: ('(?:[^'\\]|\\.)*')/.exec(block);
    if (a && s) out.push({ where: `${file}:${src.slice(0, i).split('\n').length}`, answer: a[1], tol: +a[2], solution: vm.runInNewContext(s[1]) });
    i = k;
  }
  return out;
}

test('Rechenhinweis nach einem Fehlversuch verrät nie die Antwort (Rezept, Boss, Modi)', () => {
  // Prüfung der Prüfung: alte Form „Ansatz = Ergebnis“ wird erkannt, „Größe = Ansatz = Ergebnis“ nicht
  assert.ok(hintLeaks('$12/1,25 = 9,6$ Lj', 9.6, .1) !== undefined);
  assert.ok(hintLeaks('$\\frac{2,6\\,\\text{m}}{2,4·10^8\\,\\text{m/s}} ≈ 1,08·10^{−8}$ s', 10.83, .3) !== undefined);
  assert.equal(hintLeaks('$s_{Schiff} = \\frac{12}{1,25} = 9,6$ Lj', 9.6, .1), undefined);
  assert.deepEqual(numbersIn('t′_{E1} − t′_{E2} = \\frac{1 667\\,\\text{ns}}{2,4·10^8}'), [1667, 2.4e8]);
  assert.equal(hintLeaks('$L = 5\\,\\text{m}·\\frac{3}{5} = 3$ m', 3, .06), undefined);
  assert.equal(hintLeaks('$10 − 6,4 = 3,6$ J', 3.6, .05), 3.6);
  let n = 0;
  const RT = W4.recipeTasks;
  for (let s = 0; s < 500; s++) {
    for (let ti = 0; ti < 4; ti++) {
      const T = RT.build(3 + s * 5113, ti);
      for (const it of T.items.filter(x => x.type === 'num')) {
        n++;
        const hit = hintLeaks(it.solution, it.answer, it.tol);
        assert.equal(hit, undefined, `${T.key}: „${plainOf(firstStepOf(it.solution))}“ enthält die Antwort ${it.answer}`);
      }
    }
  }
  const B = W4.data.boss;
  for (const c of [...B.CALC, ...B.RECIPE.filter(r => r.type === 'num')]) {
    n++;
    assert.equal(hintLeaks(c.solution, c.answer, c.tol), undefined, `Boss: „${plainOf(firstStepOf(c.solution))}“ enthält die Antwort ${c.answer}`);
  }
  const sandbox = { ns: x => x * 1e9, G0: L.garage({ Lg: 4, Lc: 5, beta: .8 }) };
  const inline = ['garage.js', 'raumschiff.js', 'zwillinge.js'].flatMap(inlineNumq);
  // Rechenfragen, die als Daten vor dem Modus stehen (auch im Pool der Wiederholung): dieselbe Prüfung
  const pooled = [['garage', W4.data.garage.vmin], ['raumschiff', W4.data.raumschiff.lead]]
    .map(([f, d]) => ({ where: `${f}.js (Daten)`, answer: String(d.answer), tol: d.tol, solution: d.solution }));
  assert.ok(inline.length + pooled.length >= 8, `nur ${inline.length + pooled.length} numq-Aufgaben gefunden`);
  for (const q of [...inline, ...pooled]) {
    n++;
    const answer = vm.runInNewContext(q.answer, sandbox);
    assert.ok(Number.isFinite(answer), `${q.where}: Antwort ${q.answer}`);
    assert.equal(hintLeaks(q.solution, answer, q.tol), undefined, `${q.where}: „${plainOf(firstStepOf(q.solution))}“ enthält die Antwort ${answer}`);
  }
  assert.ok(n > 4000);
});

test('Zahlen-Helfer: Nanosekunden und Jahre ohne „−0“ und ohne lange Kommazahlen', () => {
  assert.equal(W4.ns(-1e-12), '0,0 ns');
  assert.equal(W4.ns(1.25e-8), '12,5 ns');
  assert.equal(W4.ns(4.16667e-9, 2), '4,17 ns');
  assert.equal(W4.ns(-1.0833e-8), '−10,8 ns');
  assert.equal(W4.yr(3.6), '3,6 J');
  assert.equal(W4.num(-0.0001, 2), '0');
  assert.equal(W4.num(16.66666, 2), '16,67');
});

test('Paradox-Gericht: je Fall ein Effekt und genau eine falsche Annahme, ausgewogene Antworten', () => {
  const { CASES, EFFECTS } = W4.data.gericht;
  assert.ok(CASES.length >= 8);
  const all = [];
  CASES.forEach((K, i) => {
    const eff = Object.entries(EFFECTS).map(([k, t]) => ({ t, ok: k === K.effect, why: k === K.effect ? K.effectOk : K.effectWhy[k] }));
    checkMc(eff, `Fall ${i + 1} Effekt`);
    checkMc(K.assume, `Fall ${i + 1} Annahme`);
    all.push(eff, K.assume);
    assert.ok(K.claim.length > 80 && K.effQ && K.verdict, `Fall ${i + 1}: Behauptung, Frage oder Urteil fehlt`);
    for (const x of [K.claim, K.verdict, ...K.assume.map(o => o.t + ' ' + o.why)]) TEXT_RULES(x, `Fall ${i + 1}`);
  });
  // die drei Effekt-Antworten sind gleich lang formuliert
  const lens = Object.values(EFFECTS).map(t => t.length);
  assert.ok(Math.max(...lens) - Math.min(...lens) <= 6);
  assert.ok(longestShare(all) <= .34, `Gericht: richtige Antwort zu oft die längste (${longestShare(all)})`);
  const assume = CASES.map(K => K.assume);
  assert.ok(longestShare(assume) <= .34, `Gericht: falsche Annahme zu oft die längste Aussage (${longestShare(assume)})`);
});

test('Fehlerjagd: je Karte genau eine falsche Zeile, jede richtige Zeile begründet, ausgewogene Begründungen', () => {
  const items = W4.data.errors;
  assert.ok(items.length >= 10);
  const mcs = [];
  items.forEach((I, i) => {
    assert.ok(I.lines.length === 3 && Number.isInteger(I.wrong) && I.wrong >= 0 && I.wrong < 3, `Karte ${i + 1}: Zeilen`);
    I.lines.forEach((l, k) => { if (k !== I.wrong) assert.ok(I.ok[k] && I.ok[k].startsWith('Stimmt'), `Karte ${i + 1}: Zeile ${k + 1} ohne Begründung`); });
    assert.equal(I.ok[I.wrong], null, `Karte ${i + 1}: falsche Zeile mit Stimmt-Begründung`);
    assert.ok(I.scene && I.scene.length > 40 && I.hint, `Karte ${i + 1}: Situation oder Tipp fehlt`);
    checkMc(I.reason.opts, `Karte ${i + 1}`);
    mcs.push(I.reason.opts);
    for (const x of [I.scene, ...I.lines, ...I.reason.opts.map(o => o.t + ' ' + o.why)]) TEXT_RULES(x, `Karte ${i + 1}`);
    for (const x of [...I.lines, ...I.reason.opts.map(o => o.t)]) assert.ok(!/\\(frac|sqrt)\{[^}]*[_^]\{/.test(x), `Karte ${i + 1}: verschachtelte Klammer`);
  });
  // Pflicht-Fehler der Spezifikation kommen vor
  const all = items.map(I => I.lines[I.wrong]).join(' ');
  for (const re of [/symmetrisch/, /Beschleunigung/, /unrecht/, /optische Täuschung/]) assert.match(all, re);
  assert.ok(longestShare(mcs) <= .34, `Fehlerjagd: richtige Begründung zu oft die längste (${longestShare(mcs)})`);
});

test('Boss: Teil A–D, 37 Punkte, etwa 20 % Wiederholung, gleicher Notenschlüssel wie Welt 1 und 2', () => {
  const B = W4.data.boss;
  assert.equal(B.TOTAL, 37);
  const rep = B.MC.filter(m => m.world !== 'w4').length + B.CALC.filter(c => c.world !== 'w4').length * 2;
  const share = rep / B.TOTAL;
  assert.ok(share >= .15 && share <= .25, `Wiederholung ${share}`);
  for (const w of ['w1', 'w2', 'w3']) assert.ok(B.MC.some(m => m.world === w) || B.CALC.some(c => c.world === w), `keine Wiederholung aus ${w}`);
  B.MC.forEach((m, i) => { checkMc(m.opts, `MC ${i + 1}`); TEXT_RULES(m.q, `MC ${i + 1}`); });
  assert.ok(longestShare(B.MC.map(m => m.opts)) <= .34, 'Boss: richtige Antwort zu oft die längste');
  assert.ok(longestShare([...B.MC, ...B.RECIPE.filter(r => r.type === 'mc')].map(m => m.opts)) <= .34, 'Boss mit Teil C: richtige Antwort zu oft die längste');
  for (const c of [...B.CALC, ...B.RECIPE.filter(r => r.type === 'num')]) {
    assert.ok(Number.isFinite(c.answer) && c.tol > 0 && c.tol <= Math.abs(c.answer) * .021 + 1e-9, `Toleranz ${c.tol} zu ${c.answer}`);
    for (const k of c.checks || []) assert.ok(!k.test(c.answer), `Typfehler-Prüfung trifft die Antwort (${c.answer})`);
  }
  B.RECIPE.filter(r => r.type === 'mc').forEach(r => checkMc(r.opts, 'Teil C'));
  assert.equal(B.RECIPE.reduce((a, r) => a + r.pts, 0), 8);
  for (const e of B.EXPLAIN) assert.ok(e.keys.length >= 4 && e.q.length > 60);
  // Notenschlüssel identisch mit Welt 1 und 2
  const grades = src => /const GRADES = (\[.*\]);/.exec(src)[1];
  assert.equal(grades(read('../public/js/w4/boss.js')), grades(read('../public/js/w2/boss.js')));
  assert.equal(grades(read('../public/js/w4/boss.js')), grades(read('../public/js/w1/boss.js')));
  // Physik der Rechenaufgaben
  near(L.trip({ L0: 12, beta: .6 }).tau, 16, 1e-12);
  near(L.twins({ L0: 6, beta: .8 }).diff, 6, 1e-12);
  near(L.garage({ Lg: 3, Lc: 5 }).betaMin, .8, 1e-12);
  near(L.trip({ L0: 6, beta: .6 }).lead, 3.6, 1e-12);
});

/** MC-Listen direkt im Quelltext eines Modus (Listen mit Platzhaltern werden übersprungen) */
function inlineMc(file) {
  const src = read('../public/js/w4/' + file), out = [];
  let i = 0;
  while ((i = src.indexOf('opts: [', i)) >= 0) {
    let depth = 0, str = null, esc = false, k = i + 6;
    for (; k < src.length; k++) {
      const c = src[k];
      if (str) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === str) str = null; continue; }
      if (c === "'" || c === '"' || c === '`') str = c;
      else if (c === '[' || c === '{' || c === '(') depth++;
      else if ((c === ']' || c === '}' || c === ')') && --depth === 0) break;
    }
    try {
      const opts = vm.runInNewContext('(' + src.slice(i + 6, k + 1) + ')', {});
      if (opts.length >= 2 && opts.every(o => typeof o.t === 'string')) out.push(opts);
    } catch { /* Liste mit Platzhaltern */ }
    i = k;
  }
  return out;
}

test('Alle Multiple-Choice-Fragen der Welt: richtige Antwort höchstens in jeder dritten Frage die längste', () => {
  const { CASES, EFFECTS } = W4.data.gericht, B = W4.data.boss, RT = W4.recipeTasks;
  const inline = ['garage.js', 'raumschiff.js', 'zwillinge.js'].flatMap(inlineMc);
  assert.ok(inline.length >= 8, `nur ${inline.length} MC-Listen in den Modi gefunden`);
  inline.forEach((opts, i) => checkMc(opts, `Modus-Frage ${i + 1}`));
  assert.ok(longestShare(inline) <= .34, `Modi: richtige Antwort zu oft die längste (${longestShare(inline)})`);
  // Rezept: jede Aufgabe einmal, wie in einem Durchgang
  const rezept = [0, 1, 2, 3].flatMap(ti => RT.build(7, ti).items.filter(it => it.type === 'mc').map(it => it.opts));
  const all = [
    ...W4.data.comic.filter(p => p.q).map(p => p.q.opts),
    ...CASES.flatMap(K => [Object.entries(EFFECTS).map(([k, t]) => ({ t, ok: k === K.effect })), K.assume]),
    ...W4.data.errors.map(I => I.reason.opts),
    ...[...B.MC, ...B.RECIPE.filter(r => r.type === 'mc')].map(m => m.opts),
    ...rezept, ...inline
  ];
  assert.ok(all.length >= 60, `nur ${all.length} Listen`);
  assert.ok(longestShare(all) <= .34, `Welt 4: richtige Antwort in ${Math.round(longestShare(all) * 100)} % der Fragen strikt die längste`);
});

test('Spickzettel: Rezept mit sechs Schritten, Fehlerliste ohne Emojis, Bonus markiert', () => {
  const N = W4.data.spick;
  assert.equal(N[0].b.length, 6);
  assert.match(N[0].b[0], /Systeme festlegen/);
  for (const n of N) for (const t of n.b) TEXT_RULES(t, n.h);
  assert.ok(N.some(n => /^Bonus/.test(n.h)));
  const src = read('../public/js/w4/spick.js');
  assert.ok(!/\u274C|\u2714|\u2705|\u2757/.test(src));
});
