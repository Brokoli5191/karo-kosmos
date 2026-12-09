// Erfolge: Freischalten, Bedingungen aus kk-mode-done, stilles Nachtragen, Sync monoton – ausführen mit: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

function load() {
  const mem = {};
  const localStorage = { getItem: k => (k in mem ? mem[k] : null), setItem: (k, v) => { mem[k] = String(v); } };
  const window = { localStorage };
  const document = new EventTarget();
  document.hidden = false;
  const ctx = vm.createContext({
    console, Math, JSON, Date, window, document, localStorage, navigator: {}, CustomEvent, EventTarget,
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0
  });
  for (const f of ['merge.js', 'core.js']) vm.runInContext(fs.readFileSync(new URL('../public/js/' + f, import.meta.url), 'utf8'), ctx, { filename: f });
  // aus ui.js (braucht dort das DOM): dieselbe Regel
  vm.runInContext(`function worldComplete(wid) { const w = WORLDS[wid]; return !!(w && w.modes && w.modes.some(m => m.stars) && w.modes.filter(m => m.stars).every(m => Progress.isDone(wid, m.id))); }
    for (const wi of WORLD_INDEX) registerWorld({ id: wi.id, modes: [
      { id: 'comic', stars: true, render() {} }, { id: 'quiz', stars: true, render() {} },
      { id: 'boss', stars: true, render() {} }, { id: 'spick', stars: false, requires: 'boss', render() {} }] });`, ctx);
  vm.runInContext(fs.readFileSync(new URL('../public/js/erfolge.js', import.meta.url), 'utf8'), ctx, { filename: 'erfolge.js' });
  const done = d => document.dispatchEvent(new CustomEvent('kk-mode-done', { detail: Object.assign({ stars: 3, mistakes: 0, firstTime: true, grade: 0 }, d) }));
  return Object.assign(vm.runInContext('({ Erfolge, Store, Progress, KKMerge, WORLD_INDEX })', ctx), { done, document, mem });
}

test('Liste: 25 Orden (Auftrag: 20 bis 30), jede id hat ein Icon in der Orden-Gruppe', () => {
  const { Erfolge } = load();
  assert.equal(Erfolge.LIST.length, 25);
  const src = ['orden.js', 'w10.js'].map(f => fs.readFileSync(new URL('../public/js/sprites/' + f, import.meta.url), 'utf8')).join('\n');
  for (const e of Erfolge.LIST) assert.match(src, new RegExp(`\\be_${e.id}\\s*:`), `Icon e_${e.id} fehlt`);
  assert.match(src, /\borLocked\s*:/);
});

test('Modus abgeschlossen: erster Schritt, fehlerfrei nur ohne Fehlversuch und nicht in der Schularbeit', () => {
  const { Erfolge, done } = load();
  done({ world: 'w1', mode: 'quiz', mistakes: 2 });
  assert.ok(Erfolge.has('ersterModus'));
  assert.ok(!Erfolge.has('fehlerfrei'));
  done({ world: 'w1', mode: 'boss', mistakes: 0, grade: 2 });
  assert.ok(!Erfolge.has('fehlerfrei'), 'Schularbeit zählt nicht als fehlerfrei');
  done({ world: 'w1', mode: 'quiz', mistakes: 0 });
  assert.ok(Erfolge.has('fehlerfrei'));
  assert.equal(Erfolge.unlock('fehlerfrei'), false, 'zweites Mal ist nichts Neues');
});

test('Noten: sehr gut, zweiter Anlauf erst nach einer 5 in derselben Welt, Auszeichnung bei 9 × 1', () => {
  const { Erfolge, done, WORLD_INDEX } = load();
  done({ world: 'w2', mode: 'boss', grade: 3 });
  assert.ok(!Erfolge.has('zweiterAnlauf'));
  done({ world: 'w3', mode: 'boss', grade: 5 });
  done({ world: 'w2', mode: 'boss', grade: 4 });
  assert.ok(!Erfolge.has('zweiterAnlauf'), 'andere Welt zählt nicht');
  done({ world: 'w3', mode: 'boss', grade: 4 });
  assert.ok(Erfolge.has('zweiterAnlauf'));
  assert.ok(!Erfolge.has('sehrGut'));
  for (const wi of WORLD_INDEX.slice(0, 8)) done({ world: wi.id, mode: 'boss', grade: 1 });
  assert.ok(Erfolge.has('sehrGut'));
  assert.ok(!Erfolge.has('auszeichnung'));
  done({ world: WORLD_INDEX[8].id, mode: 'boss', grade: 1 });
  assert.ok(Erfolge.has('auszeichnung'));
});

test('Serien aus kk-answer, Fehlerheft-Zähler, Fortschritt still nachtragen', () => {
  const { Erfolge, Progress, document, WORLD_INDEX } = load();
  const ans = s => document.dispatchEvent(new CustomEvent('kk-answer', { detail: { ok: true, streak: s } }));
  ans(9); assert.ok(!Erfolge.has('serie10'));
  ans(10); assert.ok(Erfolge.has('serie10'));
  ans(25); assert.ok(Erfolge.has('serie25'));
  for (let i = 0; i < 4; i++) document.dispatchEvent(new CustomEvent('kk-fehler-weg'));
  assert.ok(!Erfolge.has('aufgeraeumt'));
  document.dispatchEvent(new CustomEvent('kk-fehler-weg'));
  assert.ok(Erfolge.has('aufgeraeumt'));
  // Ganze Welt 1 und alle Comics: Weltenbummler, Leseratte; Hälfte der Sterne noch nicht
  for (const m of ['comic', 'quiz', 'boss']) Progress.complete('w1', m, 3);
  for (const wi of WORLD_INDEX) Progress.complete(wi.id, 'comic', 3);
  const seen = [];
  document.addEventListener('kk-erfolg', e => seen.push(e.detail));
  Erfolge.checkProgress(true);
  assert.ok(Erfolge.has('ersteWelt') && Erfolge.has('leseratte'));
  assert.ok(!Erfolge.has('sternsammler') && !Erfolge.has('spickzettel'));
  assert.ok(seen.length && seen.every(d => d.silent), 'Nachtrag ohne Zettel');
});

test('Sync: Orden bleiben bei Merge erhalten, frühester Zeitstempel zählt', () => {
  const { KKMerge } = load();
  const a = { erfolge: { kitzlig: 200, serie10: 50 } }, b = { erfolge: { kitzlig: 100, ohrwurm: 300, kaputt: -1 } };
  const m1 = KKMerge.merge(a, b), m2 = KKMerge.merge(b, a);
  assert.deepEqual(m1.erfolge, m2.erfolge);
  assert.equal(m1.erfolge.kitzlig, 100);
  assert.equal(m1.erfolge.serie10, 50);
  assert.equal(m1.erfolge.ohrwurm, 300);
  assert.equal(m1.erfolge.kaputt, undefined);
});

test('Lichtgeschwindigkeit: nur Labor/Übung, unter 2 Minuten, ohne Fehler, 3 Sterne', () => {
  const { Erfolge, done } = load();
  done({ world: 'w1', mode: 'comic', mistakes: 0, stars: 3, ms: 30000 });
  assert.ok(!Erfolge.has('lichtgeschwindigkeit'), 'Comic zählt nicht');
  done({ world: 'w1', mode: 'quiz', mistakes: 0, stars: 3, ms: 130000 });
  assert.ok(!Erfolge.has('lichtgeschwindigkeit'), 'zu langsam');
  done({ world: 'w1', mode: 'quiz', mistakes: 1, stars: 3, ms: 60000 });
  assert.ok(!Erfolge.has('lichtgeschwindigkeit'), 'mit Fehlversuch');
  done({ world: 'w1', mode: 'quiz', mistakes: 0, stars: 3, ms: 60000 });
  assert.ok(Erfolge.has('lichtgeschwindigkeit'));
});

test('Volle Welt: alle Sterne einer Welt', () => {
  const { Erfolge, Progress, done } = load();
  Progress.complete('w2', 'comic', 3); Progress.complete('w2', 'quiz', 2); Progress.complete('w2', 'boss', 3);
  done({ world: 'w2', mode: 'boss', grade: 2 });
  assert.ok(!Erfolge.has('weltSterne'), 'ein Stern fehlt noch');
  Progress.complete('w2', 'quiz', 3);
  done({ world: 'w2', mode: 'quiz' });
  assert.ok(Erfolge.has('weltSterne'));
});
