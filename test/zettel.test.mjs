// Welt 10 · Zusammenfassung: Daten des Zettels, Reihenfolge der Karteikarten, kein Schreiben in Store.data
// ausführen mit: node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const read = p => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
const SRC = read('../public/js/w10/zettel.js');
const ctx = vm.createContext({ console, Math, JSON, Date, Object, Array, Map });
vm.runInContext(read('../public/js/w10/zettel-data.js'), ctx);
vm.runInContext(SRC, ctx);   // ohne registerMode: nur die reinen Funktionen
const Z = ctx.ZETTEL;
// Werte aus dem vm-Kontext haben eigene Prototypen: für deepEqual über JSON vergleichen
const plain = x => JSON.parse(JSON.stringify(x));
const eq = (a, b, m) => assert.deepEqual(plain(a), plain(b), m);
const K = ctx.KKZettel;

/** alle Strings in einem Datenbaum */
function strings(x, out = []) {
  if (typeof x === 'string') out.push(x);
  else if (Array.isArray(x)) x.forEach(y => strings(y, out));
  else if (x && typeof x === 'object') Object.values(x).forEach(y => strings(y, out));
  return out;
}

test('Zettel: 12 Sätze, 9 Welten in Reihenfolge, 12 Tabellenzeilen', () => {
  assert.equal(Z.saetze.length, 12);
  eq(Z.welten.map(W => W.w), ['w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7', 'w8', 'w9']);
  for (const W of Z.welten) assert.ok(W.title && W.title.trim(), W.w + ' ohne Titel');
  assert.equal(Z.tabelle.length, 12);
  for (const r of Z.tabelle) {
    assert.ok(r.f && r.tipp, 'Zeile ohne Formel oder Tipp');
    assert.ok(Array.isArray(r.auf) && r.auf.length >= 1, 'Zeile ohne aufgelöste Form: ' + r.f);
  }
});

test('Zettel: Kernpunkte, Warum-Fragen, Herleitungen und Fallen wie im Auftrag', () => {
  const n = k => Z.welten.map(W => W[k].length);
  // Auftrag „Inhalt des Zettels“: so viele Kernpunkte je Welt (3 bis 5)
  eq(n('kern'), [4, 5, 5, 3, 5, 5, 4, 5, 5]);
  for (const W of Z.welten) assert.ok(W.kern.length >= 3 && W.kern.length <= 5, W.w);
  // 29 Warum-Fragen, jede mit Kurzantwort
  eq(n('warum'), [4, 4, 3, 3, 3, 2, 4, 3, 3]);
  assert.equal(K.cards().length, 29);
  for (const W of Z.welten) for (const x of W.warum) {
    assert.ok(x.q && x.q.trim().endsWith('?'), W.w + ': Frage ohne „?“: ' + x.q);
    assert.ok(K.answerText(x.a).trim().length > 10, W.w + ': Kurzantwort fehlt: ' + x.q);
  }
  // Herleitung: vorhanden, außer Welt 3 (der Auftrag hat dort keine)
  for (const W of Z.welten) {
    if (W.w === 'w3') { assert.equal(W.herleitung.length, 0); continue; }
    assert.ok(W.herleitung.length >= 1, W.w + ' ohne Herleitung');
    for (const b of W.herleitung) assert.ok((b.ol && b.ol.length) || (b.ul && b.ul.length), W.w + ': leerer Herleitungsblock');
  }
  // Fallen: 2 bis 4, Welt 2 hat laut Auftrag 5
  for (const W of Z.welten) {
    const [lo, hi] = W.w === 'w2' ? [5, 5] : [2, 4];
    assert.ok(W.fallen.length >= lo && W.fallen.length <= hi, `${W.w}: ${W.fallen.length} Fallen`);
  }
  // Rezept nur in Welt 4, 6 Schritte
  eq(Z.welten.filter(W => W.rezept).map(W => W.w), ['w4']);
  assert.equal(Z.welten[3].rezept.length, 6);
});

test('Zettel: alle $ und == paarig, keine leeren Texte, Bonus sichtbar', () => {
  const all = strings(Z);
  for (const s of all) {
    assert.ok(s.trim().length, 'leerer Text');
    assert.equal((s.match(/\$/g) || []).length % 2, 0, 'unpaariges $: ' + s);
    assert.equal((s.match(/==/g) || []).length % 2, 0, 'unpaariges ==: ' + s);
    assert.equal((s.match(/\*\*/g) || []).length % 2, 0, 'unpaariges **: ' + s);
    const tex = s.match(/\$[^$]*\$/g) || [];
    for (const t of tex) {
      let d = 0; for (const ch of t) { d += ch === '{' ? 1 : ch === '}' ? -1 : 0; assert.ok(d >= 0, 'Klammer zu früh: ' + t); }
      assert.equal(d, 0, 'Klammern nicht paarig: ' + t);
    }
  }
  // Bonus-Stellen des Auftrags bleiben als Bonus markiert
  assert.ok(all.filter(s => /Bonus/.test(s)).length >= 4);
});

test('Karteikarten: eindeutige IDs je Welt und Frage', () => {
  const ids = K.cards().map(c => c.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.equal(ids[0], 'w1-1');
  assert.equal(ids.at(-1), 'w9-3');
});

test('Karteikarten: Reihenfolge nicht gewusst → nie gesehen → am längsten nicht gesehen', () => {
  const ids = ['a', 'b', 'c', 'd', 'e', 'f'];
  eq(K.order(ids, {}), ids, 'ohne Stand: Reihenfolge des Zettels');
  const seen = {
    a: { t: 50, k: 1 },
    b: { t: 40, k: 0 },
    c: { t: 10, k: 1 },
    e: { t: 30, k: 0 },
  };
  // nicht gewusst (älteste zuerst) → nie gesehen (Zettel-Reihenfolge) → gewusst (älteste zuerst)
  eq(K.order(ids, seen), ['e', 'b', 'd', 'f', 'c', 'a']);
  eq(K.pickRound(ids, seen, 3), ['e', 'b', 'd']);
  // kaputter Stand bricht nichts
  eq(K.order(ids, { a: null, b: 'x', c: { k: 0 } }), ['c', 'a', 'b', 'd', 'e', 'f']);
  eq(K.order(ids, null), ids);
});

test('Karteikarten: Runde zu 10, nicht gewusste kommen in der nächsten Runde zuerst', () => {
  const ids = K.cards().map(c => c.id);
  assert.equal(K.ROUND, 10);
  let st = { v: 1, seen: {} };
  const r1 = K.pickRound(ids, st.seen);
  eq(r1, ids.slice(0, 10));
  let now = 1000;
  r1.forEach((id, i) => { st = K.rate(st, id, i % 3 !== 0, now++); });
  const miss = r1.filter((_, i) => i % 3 === 0);
  const r2 = K.pickRound(ids, st.seen);
  eq(r2.slice(0, miss.length), miss);
  eq(r2.slice(miss.length), ids.slice(10, 10 + 10 - miss.length), 'danach die nie gesehenen');
  // rate ist rein: alter Stand bleibt unverändert
  const before = JSON.stringify(st);
  const st2 = K.rate(st, 'w1-1', true, 5000);
  assert.equal(JSON.stringify(st), before);
  eq(st2.seen['w1-1'], { t: 5000, k: 1 });
  // alle gesehen und gewusst: am längsten nicht gesehen zuerst
  let all = { v: 1, seen: {} };
  ids.forEach((id, i) => { all = K.rate(all, id, true, 10000 - i); });
  eq(K.pickRound(ids, all.seen, 3), ids.slice(-3).reverse());
});

test('zettel.js schreibt nicht in Store.data und löst keinen Upload aus', () => {
  const code = SRC.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:])\/\/.*$/gm, '$1');
  for (const bad of [/Store\.data/, /Store\.save/, /\bstamp\(/, /Juice\.answer/, /kk-answer/, /\bsetPart\(/, /Progress\./, /ctx\.finish/, /\bfetch\(/, /sessionStorage/]) {
    assert.ok(!bad.test(code), 'verboten: ' + bad);
  }
  assert.ok(/localStorage/.test(code) && /'kk\.zettel'/.test(code), 'Stand liegt in localStorage kk.zettel');
  // jeder localStorage-Zugriff steht in einem try
  for (const m of code.matchAll(/localStorage\.(get|set|remove)Item/g)) {
    const before = code.slice(Math.max(0, m.index - 120), m.index);
    assert.ok(/try\s*\{[^}]*$/.test(before), 'localStorage ohne try: ' + code.slice(m.index, m.index + 40));
  }
});
