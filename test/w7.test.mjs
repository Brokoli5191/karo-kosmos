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

/* ---------------- Physik ---------------- */
test('Wien: Heft-Konstante, Sonne bei 500 nm, Umkehrung', () => {
  assert.equal(S.B_HEFT, 2.9e-3);
  near(S.wienPeak(5800), 5e-7, 1e-15);
  near(S.wienT(5e-7), 5800, 1e-9);
  near(S.wienPeak(2900), 1e-6, 1e-15);
  // Das Maximum der Planck-Kurve liegt dort, wo Wien es sagt (genaue Konstante, 0,5 % Toleranz)
  for (const T of [800, 1600, 3000, 5800, 12000, 30000]) {
    const lp = S.B_EXACT / T;
    assert.ok(S.planck(lp, T) > S.planck(lp * 1.005, T) && S.planck(lp, T) > S.planck(lp * 0.995, T), `Maximum bei ${T} K`);
  }
  // Heißer ⇒ bei jeder Wellenlänge mehr (die Kurven schneiden sich nie)
  for (const nm of [100, 300, 500, 800, 2000, 6000]) assert.ok(S.planck(nm * 1e-9, 6000) > S.planck(nm * 1e-9, 3000));
});

test('Farbe und Anteil im Sichtbaren passen zu den Texten', () => {
  const [r1, , b1] = S.color(3000).rgb, [r2, , b2] = S.color(20000).rgb;
  assert.ok(r1 > b1 + 80, 'kühler Strahler rötlich');
  assert.ok(b2 > r2, 'heißer Strahler bläulich');
  const sun = S.color(5800).rgb;
  assert.ok(Math.min(...sun) > 200, 'Sonne fast weiß: ' + sun);
  assert.equal(S.colorWord(1000), 'rot');
  assert.equal(S.colorWord(20000), 'blau-weiß');
  assert.equal(S.colorWord(500), 'kein sichtbares Glühen');
  const vf = S.visibleFraction(2900);
  assert.ok(vf > .09 && vf < .13, 'Labor-Auftrag: rund 10 % bei 2900 K, ist ' + vf);
  assert.ok(S.visibleFraction(293) < 1e-12, 'Zimmertemperatur: nichts Sichtbares');
  assert.equal(S.band(5e-7), 'vis');
  assert.equal(S.band(2.9e-3 / 9900), 'uv');
  assert.equal(S.band(2.9e-3 / 3000), 'ir');
});

test('Sterne: Gruppe im HRD wie im Steckbrief, Notiz vor der Frage verrät die Gruppe nicht', () => {
  assert.equal(S.STARS.length, 13);
  for (const s of S.STARS) {
    assert.equal(S.classify(s.T, s.L), s.group, `${s.name}: classify`);
    assert.ok(s.T >= S.HRD.tCool && s.T <= S.HRD.tHot && lg(s.L) >= S.HRD.lMin && lg(s.L) <= S.HRD.lMax, `${s.name} außerhalb des HRD`);
    assert.ok(!/Hauptreihe|Riese|Zwerg|Überriese/.test(s.pre || s.note), `${s.name}: Notiz verrät die Gruppe`);
    assert.ok(s.cls && s.note, `${s.name}: Klasse oder Notiz fehlt`);
  }
  assert.equal(S.specClass(5800), 'G');
  assert.equal(S.specClass(3000), 'M');
  assert.equal(S.specClass(25000), 'B');
  assert.equal(S.specClass(40000), 'O');
});

test('Lebenswege: richtige Richtung, Masse bestimmt Dauer und Ende', () => {
  const T = id => S.TRACKS.find(t => t.id === id);
  assert.equal(S.TRACKS.map(t => t.id).join(','), 'm03,m1,m3,m12,m40');
  assert.equal(S.TRACKS.map(t => t.fate).join(','), 'none,wd,wd,ns,bh');
  // Sonne: heute (4,6 Mrd. Jahre) auf der Hauptreihe, als Roter Riese nach rechts oben
  const sun = T('m1');
  assert.equal(sun.nodes[4].mark, 'heute');
  near(sun.nodes[4].age, 4.6e9, 1);
  assert.equal(sun.nodes[4].st, 'ms');
  const rg = sun.nodes.findIndex(n => n.st === 'rg');
  assert.ok(sun.nodes[rg].T < sun.nodes[rg - 1].T && sun.nodes[rg + 2].L > sun.nodes[rg - 1].L, 'Roter Riese: kühler und heller');
  // Dauer der Hauptreihe nimmt mit der Masse ab
  const msLen = t => { const p = S.phases(t).find(x => x.st === 'ms'); return p.to - p.from; };
  const lens = S.TRACKS.map(msLen);
  for (let i = 1; i < lens.length; i++) assert.ok(lens[i] < lens[i - 1], 'Hauptreihe kürzer bei mehr Masse');
  near(msLen(sun) / 1e10, 1, .05);
  // Rote Zwerge: länger als das Universum alt ist
  assert.ok(msLen(T('m03')) > 1.38e10);
  // 12 Sonnenmassen: ZAMS wie in der Vorhersage-Frage beschrieben
  assert.equal(T('m12').nodes[1].T, 27000);
  assert.equal(T('m12').nodes[1].L, 12000);
  // trackAt: an den Knoten genau, dazwischen logarithmisch
  const p = S.trackAt(sun, 4);
  near(p.T, 5772, 1e-6);
  near(p.age, 4.6e9, 1);
  assert.equal(p.st, 'ms');
  assert.equal(S.trackAt(sun, sun.nodes.length - 1).end, true);
  near(S.lifetime(1), 1e10, 1);
});

/* ---------------- Registry ---------------- */
test('Welt-7-Registry: 10 Modi, Icons, Spick nach Boss, Wien im Formelheft', () => {
  const w = get('WORLDS.w7');
  assert.ok(w, 'Welt 7 nicht registriert');
  assert.equal(w.modes.map(m => m.id).join(','), 'comic,labor,wien,hrd,leben,sonne,detektiv,errors,boss,spick');
  const SPR = get('SPR');
  for (const m of w.modes) {
    assert.equal(typeof m.render, 'function', `Modus ${m.id} ohne render`);
    assert.ok(m.title && m.desc && m.icon, `Modus ${m.id} unvollständig`);
    assert.ok(SPR[m.icon], `Icon ${m.icon} fehlt`);
  }
  assert.ok(SPR.iW7, 'Welt-Icon fehlt');
  assert.equal(w.modes.find(m => m.id === 'spick').requires, 'boss');
  // Release 2.1: Wien unverändert an erster Stelle, dazu drei Formeln aus Spickzettel, Wien-Rechner und HRD (Formel-Memory)
  assert.equal(w.formulas.map(f => f.id).join(','), 'w7-wien,w7-kelvin,w7-ratio,w7-sb');
  assert.equal(w.formulas[0].tex, 'λ_{max}·T = 2{,}9·10^{−3}\\,\\text{m·K}');
  assert.equal(w.formulas[0].unlock, 'wien');
  for (const f of w.formulas) {
    assert.ok(w.modes.some(m => m.id === f.unlock), `${f.id}: Modus ${f.unlock} fehlt`);
    assert.ok(f.title && f.tex && f.note, `${f.id} unvollständig`);
    if (f.id !== 'w7-wien') assert.equal(f.origin, 'abgeleitet', `${f.id}: neue Formel ohne origin`);
  }
  assert.equal(w.formulas.find(f => f.id === 'w7-sb').memoGroup, 'stefan-boltzmann');
  assert.equal(w.formulas[0].memoGroup, 'wien');
});

/* ---------------- Zahlenfragen ---------------- */
const accepts = (q, v) => (q.tol != null ? Math.abs(v - q.answer) <= q.tol : Math.abs(v - q.answer) <= Math.abs(q.answer) * (q.rel || .02));
function roundedOk(q, where) {
  const tries = [+q.answer.toPrecision(3), +q.answer.toPrecision(4)];
  if (Math.abs(q.answer) >= 100) tries.push(Math.round(q.answer));
  for (const r of tries) assert.ok(accepts(q, r), `${where}: gerundete Eingabe ${r} wird nicht akzeptiert`);
  for (const c of q.checks || []) {
    assert.ok(!c.test(q.answer), `${where}: Check trifft die richtige Antwort`);
    for (const r of tries) assert.ok(!c.test(r), `${where}: Check trifft die gerundete Antwort ${r}`);
  }
}
const WIEN = D.wien;
const B = S.B_HEFT;
const allWien = (n = 1000) => { const out = []; for (let seed = 1; seed <= n; seed++) for (let i = 0; i < WIEN.ORDER.length; i++) out.push([seed, i, WIEN.task(seed, i)]); return out; };

test('Wien-Rechner: 1000 Durchgänge, Antworten stimmen, Rundung wird akzeptiert, Checks treffen nie die Lösung', () => {
  assert.equal(WIEN.ORDER.join(','), 'starT2L,starL2T,glowC,band,camL2T,coolC,ratio,color');
  for (const [seed, i, t] of allWien()) {
    const where = `Wien ${seed}/${i} ${t.type}`;
    assert.equal(t.type, WIEN.ORDER[i]);
    assert.equal(JSON.stringify(WIEN.task(seed, i)), JSON.stringify(t), `${where}: nicht reproduzierbar`);
    if (t.kind === 'mc') {
      assert.equal(t.opts.filter(o => o.ok).length, 1, where);
      if (t.type === 'band') {
        const b = S.band(B / t.given.T);
        assert.equal(t.opts.findIndex(o => o.ok), { ir: 0, vis: 1, uv: 2 }[b], where);
      }
      continue;
    }
    if (t.type === 'starT2L') near(t.answer, B / t.given.T * 1e9, 1e-9);
    if (t.type === 'starL2T') near(t.answer, B / (t.given.nm * 1e-9), 1e-6);
    if (t.type === 'glowC' || t.type === 'coolC') near(t.answer, B / (t.given.C + 273) * 1e6, 1e-9);
    if (t.type === 'camL2T') near(t.answer, B / (t.given.um * 1e-6), 1e-6);
    if (t.type === 'ratio') assert.equal(t.answer, t.given.k);
    roundedOk(t, where);
    // Mit 273 statt 273,15 gerechnet ist es auch richtig
    if (t.given.C != null) assert.ok(accepts(t, B / (t.given.C + 273) * 1e6), `${where}: +273 nicht akzeptiert`);
    // Typische Fehler werden erkannt
    const hit = v => (t.checks || []).some(c => c.test(v));
    if (t.unit === 'nm') assert.ok(hit(t.answer * 1e-9), `${where}: Meter statt nm nicht erkannt`);
    if (t.unit === 'K' && t.type === 'starL2T') assert.ok(hit(t.answer * 1e-9), `${where}: nm eingesetzt nicht erkannt`);
    if (t.given.C != null) assert.ok(hit(B / t.given.C * 1e6) || t.given.C === 0, `${where}: °C eingesetzt nicht erkannt`);
  }
});

test('Stern-Detektiv: Fälle passen zur Physik, die Gruppe ist eindeutig', () => {
  const DT = D.detektiv;
  const seen = new Set();
  for (let seed = 1; seed <= 1000; seed++) {
    const types = [];
    for (let k = 0; k < DT.N_CASES; k++) {
      const c = DT.makeCase(seed, k);
      const where = `Detektiv ${seed}/${k} ${c.type}`;
      types.push(c.type);
      seen.add(c.type);
      assert.equal(S.classify(c.Tans, c.L), c.group, `${where}: Gruppe ${S.classify(c.Tans, c.L)} statt ${c.group}`);
      assert.equal(S.classify(c.T, c.L), c.group, where);
      near(c.Tans, B / (c.nm * 1e-9), 1e-6);
      assert.ok(Math.abs(c.Tans / c.T - 1) < .006, `${where}: λ auf 3 Stellen gerundet verschiebt T zu stark`);
      assert.equal(new Set(c.dis).size, 2);
      assert.ok(!c.dis.includes(c.type), where);
      const [q1, q2, q3] = DT.questions(c);
      roundedOk(q1, where);
      assert.equal(q2.opts.filter(o => o.ok).length, 1);
      assert.equal(q3.opts.filter(o => o.ok).length, 1);
      assert.equal(q2.opts.find(o => o.ok).t, S.GROUP[c.group]);
      assert.ok(q3.q.includes(DT.IN_GROUP[c.group]));
    }
    assert.equal(new Set(types).size, DT.N_CASES, `Detektiv ${seed}: ein Typ doppelt`);
    // „Fall 1“ … im Diagramm: Namen überdecken sich nicht und bleiben im Bild (wie in detektiv.js gesetzt)
    const r = 5.5, G = W7.G;
    const boxes = Array.from({ length: DT.N_CASES }, (_, k) => {
      const c = DT.makeCase(seed, k), x = W7.hx(c.Tans), y = W7.hy(c.L), w = 6.2 * 6;
      return { k, dot: [x - r, x + r, y - r, y + r], lab: c.Tans < 4500 ? [x - r - 3 - w, x - r - 3, y - 6, y + 6] : [x + r + 3, x + r + 3 + w, y - 6, y + 6] };
    });
    const hit = (a, b) => a[0] < b[1] && b[0] < a[1] && a[2] < b[3] && b[2] < a[3];
    for (const a of boxes) {
      assert.ok(a.lab[0] >= G.x0 && a.lab[1] <= G.x1 && a.dot[2] >= G.y0 && a.dot[3] <= G.y1, `Detektiv ${seed}: Fall ${a.k + 1} ragt aus dem Diagramm`);
      for (const b of boxes) if (a !== b) assert.ok(!hit(a.lab, b.lab) && !hit(a.lab, b.dot), `Detektiv ${seed}: Fall ${a.k + 1} überdeckt Fall ${b.k + 1}`);
    }
  }
  assert.equal(seen.size, DT.TYPES.length);
});

test('Labor und Boss: Zahlen stimmen', () => {
  const set = D.labor.filter(t => t.type === 'set');
  assert.equal(set.length, 2);
  near(S.wienT(set[0].lam), 2900, 1e-9);
  assert.ok(set[0].done.includes('2900'));
  near(Math.round(S.wienT(set[1].lam) / 100) * 100, 7600, 1e-9);
  assert.ok(set[1].done.includes('7600'));
  const C = D.boss.CALC;
  near(C[0].answer, B / 9900 * 1e9, 1e-9);
  assert.equal(S.band(C[0].answer * 1e-9), 'uv');
  near(C[1].answer, B / 306 * 1e6, 1e-9);
  near(C[2].answer, B / 240e-9, 1e-6);
  near(C[3].answer, 3, 0);
  near(C[4].answer, 4.2 / .8, 1e-12);
  near(C[5].answer, 4.2 / .8 * .6, 1e-12);
  C.forEach((q, i) => roundedOk(q, 'Boss ' + i));
});

/* ---------------- Multiple Choice ---------------- */
function allMcq(samples = 3) {
  const out = [];
  D.comic.filter(p => p.q).forEach((p, i) => out.push({ where: 'comic ' + i, opts: p.q.opts }));
  D.labor.filter(t => t.opts).forEach((t, i) => out.push({ where: 'labor ' + i, opts: t.opts }));
  for (let seed = 1; seed <= samples; seed++) WIEN.ORDER.forEach((_, i) => { const t = WIEN.task(seed, i); if (t.kind === 'mc') out.push({ where: `wien ${seed} ${t.type}`, opts: t.opts }); });
  D.hrd.SIZE.forEach((q, i) => out.push({ where: 'hrd Größe ' + i, opts: q.opts }));
  for (const s of S.STARS) out.push({ where: 'hrd Gruppe ' + s.id, opts: ['ms', 'giant', 'super', 'wd'].map(g => ({ t: S.GROUP[g], ok: g === s.group, why: D.hrd.groupWhy(s, g) })) });
  D.leben.TASKS.filter(t => t.opts).forEach((t, i) => out.push({ where: 'leben ' + i, opts: t.opts }));
  D.sonne.MCS.forEach((q, i) => out.push({ where: 'sonne ' + i, opts: q.opts }));
  for (let seed = 1; seed <= samples; seed++) for (let k = 0; k < D.detektiv.N_CASES; k++) {
    const [, q2, q3] = D.detektiv.questions(D.detektiv.makeCase(seed, k));
    out.push({ where: `detektiv ${seed}/${k} Gruppe`, opts: q2.opts }, { where: `detektiv ${seed}/${k} Abschnitt`, opts: q3.opts });
  }
  D.errors.forEach((I, i) => out.push({ where: 'errors ' + i, opts: I.reason.opts }));
  D.boss.MC.forEach((m, i) => out.push({ where: 'boss ' + i, opts: m.opts }));
  return out;
}

test('Multiple Choice: genau eine richtige Antwort, jede Option mit eigener Begründung', () => {
  const all = allMcq(40);
  assert.ok(all.length >= 60, 'zu wenige MC-Fragen: ' + all.length);
  for (const m of all) {
    assert.equal(m.opts.filter(o => o.ok).length, 1, `${m.where}: nicht genau eine richtige Option`);
    assert.ok(m.opts.length >= 3, `${m.where}: zu wenige Optionen`);
    for (const o of m.opts) assert.ok(o.why && o.why.length > 15, `${m.where}: Option ohne Begründung: ${o.t}`);
    assert.equal(new Set(m.opts.map(o => o.why)).size, m.opts.length, `${m.where}: Begründungen doppelt`);
    assert.equal(new Set(m.opts.map(o => o.t)).size, m.opts.length, `${m.where}: Optionen doppelt`);
  }
});

test('Multiple Choice: die richtige Antwort ist nicht systematisch die längste', () => {
  const all = allMcq(3);
  let longest = 0;
  const which = [];
  for (const m of all) {
    const len = m.opts.map(o => plainOf(o.t).length);
    const k = m.opts.findIndex(o => o.ok);
    if (len.every((l, i) => i === k || len[k] > l)) { longest++; which.push(m.where); }
  }
  const share = longest / all.length;
  assert.ok(share <= .34, `richtige Option in ${Math.round(share * 100)} % der Fragen strikt die längste: ${which.join(', ')}`);
  // Stern-Detektiv: Die Aussagen zum Lebensabschnitt sind ähnlich lang (die Länge verrät nichts)
  const L = Object.values(D.detektiv.SAY).map(s => s.length);
  assert.ok(Math.max(...L) - Math.min(...L) <= 12, 'Detektiv-Aussagen zu ungleich lang: ' + L);
});

/* ---------------- Inhalte ---------------- */
test('Comic: 8 bis 14 Bilder, jede Vorhersage-Frage mit Auflösung danach', () => {
  const P = D.comic;
  assert.ok(P.length >= 8 && P.length <= 14, `${P.length} Bilder`);
  const qs = P.filter(p => p.q);
  assert.ok(qs.length >= 8, 'zu wenige Fragen: ' + qs.length);
  for (const p of P) assert.equal(typeof D.comicScenes[p.s], 'function', 'Szene fehlt: ' + p.s);
  for (const p of qs) assert.ok((plainOf(p.cap) + ' ' + plainOf(p.q.q)).length >= 60, 'Aufgabe zu knapp: ' + p.q.q);
});

test('HRD-Sortierspiel: jeder Durchgang hat Sonne, 2 Hauptreihe, 1 Weißen Zwerg, 1 Riesen, 2 Überriesen', () => {
  const by = id => S.STARS.find(s => s.id === id);
  for (let seed = 1; seed <= 500; seed++) {
    const ids = D.hrd.pickStars(seed);
    assert.equal(ids.length, 7);
    assert.equal(ids[0], 'sonne');
    assert.equal(new Set(ids).size, 7);
    const g = ids.map(id => by(id).group);
    assert.equal(g.filter(x => x === 'ms').length, 3);
    assert.equal(g.filter(x => x === 'wd').length, 1);
    assert.equal(g.filter(x => x === 'giant').length, 1);
    assert.equal(g.filter(x => x === 'super').length, 2);
    assert.equal(JSON.stringify(D.hrd.pickStars(seed)), JSON.stringify(ids));
    // Punkte und Namen überdecken sich nicht und bleiben im Diagramm (Schrift 12,5 Einheiten, grob 6 Einheiten je Zeichen)
    const r = 5.5, G = W7.G;
    const box = id => {
      const s = by(id), x = W7.hx(s.T), y = W7.hy(s.L), w = 6.2 * s.name.length;
      const end = D.hrd.anchorOf(s) === 'end';
      return { s, dot: [x - r, x + r, y - r, y + r], lab: end ? [x - r - 3 - w, x - r - 3, y - 6, y + 6] : [x + r + 3, x + r + 3 + w, y - 6, y + 6] };
    };
    const hit = (a, b) => a[0] < b[1] && b[0] < a[1] && a[2] < b[3] && b[2] < a[3];
    const B = ids.map(box);
    for (const a of B) {
      assert.ok(a.lab[0] >= G.x0 && a.lab[1] <= G.x1, `${a.s.name}: Name ragt aus dem Diagramm`);
      for (const b of B) if (a !== b) {
        assert.ok(!hit(a.lab, b.lab), `Namen ${a.s.name} und ${b.s.name} überdecken sich`);
        assert.ok(!hit(a.lab, b.dot), `Name ${a.s.name} liegt auf dem Punkt von ${b.s.name}`);
      }
    }
  }
  for (const s of S.STARS) {
    assert.ok(D.hrd.fullNote(s).includes(s.cls));
    assert.ok(!/Hauptreihe|Riese|Zwerg/.test(D.hrd.placeTask(s).replace(/Hertzsprung-Russell/, '')), 'Platzieren verrät die Gruppe: ' + s.id);
  }
});

test('Sternleben: Vorhersagen vor dem Abspielen, Aufträge passen zu den Lebenswegen', () => {
  const T = D.leben.TASKS;
  assert.equal(T.length, 6);
  const ids = S.TRACKS.map(t => t.id);
  for (const t of T) {
    if (t.lock) {
      assert.ok(ids.includes(t.lock.track));
      const tr = S.TRACKS.find(x => x.id === t.lock.track);
      assert.ok(t.lock.u >= 0 && t.lock.u <= tr.nodes.length - 1);
      assert.equal(S.trackAt(tr, t.lock.u).st, 'ms', 'Vorhersage startet auf der Hauptreihe');
    }
    if (t.type === 'run') { assert.ok(ids.includes(t.track)); assert.ok(t.done && t.task); }
  }
  // Die Vorhersage zur Sonne kommt vor dem Abspielen der Sonne
  assert.ok(T[0].lock && T[0].lock.track === 'm1' && T[1].type === 'run' && T[1].track === 'm1');
  assert.equal(S.TRACKS.find(t => t.id === 'm40').fate, 'bh');
  // Die Vorhersage zur Lebensdauer zeigt keine Lebensdauer an
  assert.ok(T[2].lock.hideLife);
});

test('Zukunft der Sonne: Reihenfolgen, Lückentext mit je einer richtigen Wahl', () => {
  const { ORDERS, GAPS } = D.sonne;
  assert.equal(ORDERS.length, 2);
  for (const O of ORDERS) {
    assert.equal(O.steps[0].need, '');
    for (const s of O.steps.slice(1)) assert.ok(s.need && s.need.length > 20, 'Hinweis fehlt: ' + s.t);
    assert.ok(O.task.length >= 60);
  }
  assert.equal((GAPS.text.match(/\[\d\]/g) || []).length, GAPS.gaps.length);
  GAPS.gaps.forEach((g, i) => {
    assert.ok(GAPS.text.includes(`[${i}]`));
    assert.ok(g.opts.length >= 3 && g.ok >= 0 && g.ok < g.opts.length);
    assert.equal(new Set(g.opts).size, g.opts.length);
    assert.ok(g.why.length > 20);
  });
});

test('Fehlerjagd: drei Zeilen, genau eine falsch, jede richtige Zeile begründet, alle Fallen dabei', () => {
  const I = D.errors;
  assert.ok(I.length >= 8);
  for (const it of I) {
    assert.equal(it.lines.length, 3, it.title);
    assert.equal(it.ok.filter(x => x === null).length, 1, it.title);
    it.ok.forEach((o, i) => { if (o !== null) assert.ok(/^Stimmt/.test(o), `${it.title}: Zeile ${i + 1}`); });
    assert.ok(it.reason.q && it.reason.hint);
  }
  const all = I.map(it => it.lines[it.ok.indexOf(null)]).join(' ');
  for (const trap of ['heißer', 'links unten', 'Supernova', 'länger', 'nm', '800\\,\\text{K}', 'grün']) assert.ok(all.includes(trap), 'Falle fehlt: ' + trap);
});

test('Boss: Teil A–D, 35 Punkte, 20 % Wiederholung, Notenschlüssel, Schlusskette', () => {
  const Bo = D.boss;
  assert.equal(Bo.TOTAL, 35);
  assert.equal(Bo.MC.length * 1 + Bo.CALC.length * 2 + 6 + Bo.EXPLAIN.length * 3, 35);
  const rep = Bo.MC.filter(m => m.world !== 'w7').length + Bo.CALC.filter(c => c.world !== 'w7').length * 2;
  assert.equal(rep, 7);
  assert.ok(Bo.MC.concat(Bo.CALC, Bo.EXPLAIN).every(t => ['w1', 'w2', 'w4', 'w7'].includes(t.world)), 'nur Welt 1–4 und 7');
  for (const t of Bo.MC.concat(Bo.CALC, Bo.EXPLAIN)) {
    const w = get('WORLDS')[t.world];
    if (w) assert.ok(w.modes.some(m => m.id === t.mode), `Modus ${t.world}/${t.mode} fehlt`);
  }
  assert.equal(JSON.stringify(Bo.GRADES.map(g => g[0])), '[87.5,75,62.5,50,0]');
  assert.equal(Bo.PRO.length, 6);
  assert.equal(Bo.PRO[0].need, '');
  assert.ok(Bo.PRO.slice(1).every(p => p.need));
  assert.ok(Bo.PRO[3].t.includes('4000'), 'Einsetzen: 725 nm ⇒ 4000 K');
  near(B / 725e-9, 4000, 1);
  assert.equal(S.classify(4000, 300), 'giant');
  assert.equal(JSON.stringify([0, 1, 2, 3].map(Bo.proPts)), '[6,4,2,1]');
  for (const e of Bo.EXPLAIN) assert.ok(e.keys.length >= 4 && e.id && e.q);
});

/* ---------------- Texte für „Frag Claude“ (so wie askText sie bekommt: plain(askClean(…))) ---------------- */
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
  D.comic.forEach((p, i) => {
    add(`Comic ${i + 1} Bildtext`, p.ctx || p.cap);
    add(`Comic ${i + 1} Auflösung`, p.after);
    if (p.q) mc(`Comic ${i + 1}`, p.q, plainOf(p.cap) + ' Frage: ' + plainOf(p.q.q));
  });
  D.labor.forEach((t, i) => { if (t.opts) mc(`Labor ${i + 1}`, t); else { add(`Labor ${i + 1} Aufgabe`, t.task); add(`Labor ${i + 1} Lösung`, t.done); } });
  for (let seed = 1; seed <= 60; seed++) WIEN.ORDER.forEach((_, i) => { const t = WIEN.task(seed, i); (t.kind === 'mc' ? mc : num)(`Wien ${seed} ${t.type}`, t); });
  for (const s of S.STARS) {
    add(`HRD ${s.id} Platzieren`, D.hrd.placeTask(s));
    mc(`HRD ${s.id} Gruppe`, { opts: ['ms', 'giant', 'super', 'wd'].map(g => ({ t: S.GROUP[g], why: D.hrd.groupWhy(s, g) + (g === s.group ? ' ' + D.hrd.fullNote(s) : '') })) }, D.hrd.groupTask(s));
  }
  D.hrd.SIZE.forEach((q, i) => mc(`HRD Größe ${i + 1}`, q));
  D.leben.TASKS.forEach((t, i) => { if (t.opts) mc(`Sternleben ${i + 1}`, t); else { add(`Sternleben ${i + 1} Aufgabe`, t.task); add(`Sternleben ${i + 1} Lösung`, t.done); } });
  Object.entries(D.leben.FATE).forEach(([k, f]) => add('Sternleben Ende ' + k, f.text));
  D.sonne.ORDERS.forEach((O, i) => { add(`Sonne Ordnen ${i + 1}`, O.task); add(`Sonne Ordnen ${i + 1} Lösung`, O.ok); O.steps.forEach((s, j) => { add(`Sonne Ordnen ${i + 1} Schritt ${j + 1}`, s.t); add(`Sonne Ordnen ${i + 1} Hinweis ${j + 1}`, s.need); }); });
  D.sonne.MCS.forEach((q, i) => mc(`Sonne Frage ${i + 1}`, q));
  add('Sonne Lückentext', D.sonne.GAPS.text);
  D.sonne.GAPS.gaps.forEach((g, i) => { add(`Sonne Lücke ${i + 1}`, g.why); g.opts.forEach((o, j) => add(`Sonne Lücke ${i + 1} Wahl ${j + 1}`, o)); });
  for (let seed = 1; seed <= 40; seed++) for (let k = 0; k < D.detektiv.N_CASES; k++) {
    const [q1, q2, q3] = D.detektiv.questions(D.detektiv.makeCase(seed, k));
    num(`Detektiv ${seed}/${k} T`, q1);
    mc(`Detektiv ${seed}/${k} Gruppe`, q2);
    mc(`Detektiv ${seed}/${k} Abschnitt`, q3);
  }
  D.errors.forEach((I, i) => {
    const w = `Fehlerjagd ${i + 1}`;
    I.lines.forEach((l, k) => { add(`${w} Zeile ${k + 1}`, l); add(`${w} Bestätigung ${k + 1}`, I.ok[k]); });
    mc(w + ' Begründung', I.reason, `Fehlersuche zum Thema „${I.title}“. Diese Aussage ist falsch: „${plainOf(I.lines[I.ok.indexOf(null)])}“. ${plainOf(I.reason.q)}`);
  });
  D.boss.MC.forEach((m, i) => mc(`Boss MC ${i + 1}`, m));
  D.boss.CALC.forEach((c, i) => num(`Boss Rechnung ${i + 1}`, c));
  D.boss.PRO.forEach((p, i) => { add(`Boss Ordnen ${i + 1}`, p.t); add(`Boss Ordnen ${i + 1} Hinweis`, p.need); });
  add('Boss Ordnen Aufgabe', D.boss.PRO_TASK);
  D.boss.EXPLAIN.forEach((e, i) => { add(`Boss Erklären ${i + 1}`, e.q); e.keys.forEach((k, j) => add(`Boss Erklären ${i + 1} Punkt ${j + 1}`, k)); });
  return out;
}
const META = /\b(Welt(en)? \d|Modus|Level|Auftrag \d|Mission|Labor|Bühne|Kästchen|Regler|Knopf|Fehlerjagd|Schularbeit|Spickzettel|Comic|Formelheft|Wien-Rechner|HRD-Sortierspiel|Sternleben-Zeitreise|Stern-Detektiv|Schwarzer-Strahler-Labor|Zeitleiste|Abspielen)|IMG_\d/;

test('Frag Claude: kein TeX-Rest, keine Spiel- oder Bedienwörter, keine Foto-Nummern', () => {
  const all = claudeTexts();
  assert.ok(all.length > 800, 'zu wenige Texte: ' + all.length);
  for (const { where, s } of all) {
    const t = forClaude(s);
    assert.ok(!/[\\{}$]/.test(t), `${where}: TeX-Rest in „${t}“`);
    assert.ok(!META.test(t), `${where}: Spielangabe in „${t}“`);
  }
});

test('Frag Claude: Aufgaben eigenständig, auch die festen Aufgabentexte im Quelltext', () => {
  const tasks = [
    ...D.comic.filter(p => p.q).map(p => plainOf(p.cap) + ' Frage: ' + plainOf(p.q.q)),
    ...D.labor.map(t => t.task), ...D.leben.TASKS.map(t => t.task), ...D.sonne.ORDERS.map(O => O.task),
    ...S.STARS.map(D.hrd.placeTask), ...S.STARS.map(D.hrd.groupTask), D.boss.PRO_TASK
  ];
  for (const t of tasks) assert.ok(t && t.length >= 60, 'Aufgabe fehlt oder ist zu knapp: ' + t);
  // setHelp- und task-Texte, die nur im Quelltext stehen (einfache Anführungszeichen)
  for (const f of W7_FILES) {
    const src = read('../public/js/w7/' + f);
    for (const m of src.matchAll(/\btask: '((?:[^'\\]|\\.)*)'/g)) assert.ok(!META.test(m[1]), `${f}: Spielangabe in „${m[1]}“`);
    for (const m of src.matchAll(/const SIM = '((?:[^'\\]|\\.)*)'/g)) assert.ok(!META.test(m[1]), `${f}: Spielangabe in „${m[1]}“`);
  }
});

test('Zahlenfragen: der erste Schritt des Lösungswegs verrät nie das Ergebnis', () => {
  const firstStep = get('firstStep');
  const nums = [];
  for (const [seed, i, t] of allWien(1000)) if (t.kind === 'num') nums.push([`Wien ${seed} ${t.type}`, t]);
  for (let seed = 1; seed <= 300; seed++) for (let k = 0; k < D.detektiv.N_CASES; k++) nums.push([`Detektiv ${seed}/${k}`, D.detektiv.questions(D.detektiv.makeCase(seed, k))[0]]);
  D.boss.CALC.forEach((q, i) => nums.push(['Boss ' + i, q]));
  const numbers = t => (t.match(/\d+(?:[.,]\d+)?/g) || []).map(x => +x.replace(',', '.'));
  for (const [where, q] of nums) {
    const acc = v => accepts(q, v);
    const raw = plainOf(firstStep(q.solution));
    assert.ok(raw.length > 3 && /=/.test(raw), `${where}: kein erster Schritt (${raw})`);
    assert.ok(!numbers(raw).some(acc), `${where}: erster Schritt enthält das Ergebnis: ${raw}`);
    assert.equal(plainOf(firstStep(q.solution, acc)), raw, `${where}: Schutz in firstStep greift, der Lösungsweg beginnt ungünstig`);
  }
});

test('Bonus-Formeln (Stefan-Boltzmann, Lebensdauer-Faustformel) sind immer als Bonus markiert', () => {
  const texts = claudeTexts().map(x => x.s);
  for (const f of W7_FILES) texts.push(...read('../public/js/w7/' + f).split('\n'));
  for (const s of texts) {
    if (!/R\^2·T\^4|R\^2·σT\^4|\(M\/M_☉\)\^\{−2\{,\}5\}|Stefan-Boltzmann/.test(s) || /^\s*(\/\*|\*|\/\/)/.test(s)) continue;
    assert.ok(/Bonus/.test(s), 'Bonus-Formel ohne Hinweis: ' + s.trim().slice(0, 160));
  }
});

test('Sprache: keine Emojis, Fachbegriffe groß, Kelvin richtig', () => {
  for (const f of W7_FILES) {
    const src = read('../public/js/w7/' + f);
    assert.ok(!/\p{Extended_Pictographic}/u.test(src.replace(/[✓✗⇒⇔→←↑↓−·≈≤≥≠≙…☉⋮]/g, '')), `${f}: Emoji gefunden`);
    assert.ok(!/\brote[rnm]? (Zwerg|Zwerge|Zwergen|Riese|Riesen)\b/.test(src), `${f}: „roter Zwerg/Riese“ klein geschrieben`);
    assert.ok(!/\bweiße[rnm]? (Zwerg|Zwerge|Zwergen)\b/.test(src), `${f}: „weißer Zwerg“ klein geschrieben`);
    assert.ok(!/°K|Grad Kelvin/.test(src), `${f}: Kelvin ohne Grad`);
  }
  const spick = D.spick.map(n => n.h + ' ' + n.b.join(' ')).join(' ');
  for (const k of ['2{,}9·10^{−3}', 'Hauptreihe', 'Weißer Zwerg', 'Supernova', 'Keine Supernova', '273']) assert.ok(spick.includes(k), 'Spickzettel ohne ' + k);
});

test('index.html lädt alle Welt-7-Dateien in Reihenfolge und das Stylesheet', () => {
  const html = read('../public/index.html');
  let last = -1;
  for (const f of W7_FILES) {
    const i = html.indexOf('js/w7/' + f);
    assert.ok(i > last, `${f} fehlt oder steht an falscher Stelle`);
    last = i;
  }
  const a = html.indexOf('<!-- w7:js -->'), b = html.indexOf('<!-- /w7:js -->');
  assert.ok(a > 0 && b > a && html.indexOf('js/w7/physics.js') > a && last < b, 'Welt 7 steht nicht zwischen ihren Markern');
  assert.ok(html.indexOf('js/w7/') > html.indexOf('js/ui.js'), 'Welt 7 muss nach ui.js laden');
  assert.ok(html.includes('css/w7.css'), 'w7.css fehlt in index.html');
  const css = read('../public/css/w7.css');
  assert.ok(/#app\[data-world="w7"\] \{ --w-accent:/.test(css), 'Weltakzent fehlt');
  assert.ok(/prefers-color-scheme: dark/.test(css) && /:root\[data-theme="dark"\] #app\[data-world="w7"\]/.test(css), 'Akzent für Nachtpapier fehlt');
});
