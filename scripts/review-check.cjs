#!/usr/bin/env node
/* =====================================================================
   Prüfung der Wiederholungs-Pools (Welt 10) im echten Spiel.
   1. Jede Pool-Aufgabe: Format (KKReview.check), Quellmodus existiert, Generatoren 30× ziehen,
      Zahlen-Schlüssel endlich, Toleranz > 0, Lösungsweg vorhanden; Fehlerheft-Kennung gleich wie im Quellmodus.
   2. Mengen je Welt und Art (Mindestmengen für die Runden der Welt 10).
   3. Formel-Memory: Formeln mit Bedeutung, doppelte Formeln oder Bedeutungen über Welten hinweg.
   4. Runden (sobald Welt 10 da ist): 200 Blitzrunden, 200 Memory-Runden, je 50 Stimmt's/Rechen-Mix/Generalprobe:
      keine doppelte Aufgabe, alle ausgewählten Welten vertreten, kein Schlüssel fehlt, Memory eindeutig.
   Aufruf: node scripts/review-check.cjs  (Server auf KK_URL, Standard :8765) · KK_WORLD=w3 nur eine Welt
   Ausgabe: Befunde + Tabelle; Exit 1 bei Befunden. KK_LIST=1 schreibt alle Aussagen und Memory-Paare aus.
   ===================================================================== */
const { chromium } = require('playwright');
const BASE = process.env.KK_URL || 'http://localhost:8765/';
const ONLY = process.env.KK_WORLD || '';
const LIST = !!process.env.KK_LIST;

/** Mindestmengen je Welt (Welt 1–9), damit Runden ohne Wiederholung aus den letzten zwei Runden auskommen */
const MIN = { mcq: 8, num: 2, statements: 8, explain: 1 };

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/status of 404/.test(m.text())) errs.push(m.text()); });
  await p.goto(BASE + '#karte');
  await p.waitForFunction(() => typeof Review !== 'undefined' && typeof WORLDS !== 'undefined');
  const res = await p.evaluate(({ ONLY, MIN }) => {
    const out = { bad: [], table: [], memo: [], statements: [], rounds: [] };
    const worlds = Review.worlds().filter(w => !ONLY || w === ONLY);
    const FE = { mcq: 'mcq', num: 'numq', order: 'orderq', gap: 'gapq' };
    for (const w of worlds) {
      const P = Review.POOLS[w], modes = (WORLDS[w].modes || []).map(m => m.id);
      const row = { w };
      for (const k of KKReview.KINDS) {
        const list = P[k];
        row[k] = list.length;
        const keys = new Set();
        for (const e of list) {
          const where = `${w} ${k} #${e.i} (${e.m})`;
          const n = k === 'num' && typeof e.item.gen === 'function' ? 30 : 1;
          for (let r = 0; r < n; r++) for (const msg of KKReview.check(k, e.item, modes)) out.bad.push(`${where}: ${msg}`);
          if (keys.has(e.key)) out.bad.push(`${where}: doppelt im Pool`);
          keys.add(e.key);
          if (k === 'num' && typeof e.item.gen === 'function') {
            // Generator: Varianten müssen sich unterscheiden (Zufallszahlen) und tol/rel zur Größe passen
            const seen = new Set();
            for (let r = 0; r < 30; r++) { const d = e.item.gen(); seen.add(String(d.q) + d.answer); if (d.tol != null && d.tol >= Math.abs(d.answer) && d.answer !== 0) out.bad.push(`${where}: tol ${d.tol} ≥ |Antwort| ${d.answer}`); }
            if (seen.size < 3) out.bad.push(`${where}: Generator liefert kaum Varianten (${seen.size} in 30)`);
          }
          if (k === 'num' && typeof e.item.gen !== 'function' && e.item.tol != null && e.item.answer && e.item.tol >= Math.abs(e.item.answer)) out.bad.push(`${where}: tol ≥ |Antwort|`);
          if (k === 'order' && e.item.derivation && !['w1', 'w2'].includes(w)) out.bad.push(`${where}: Herleitung (Teil C) nur aus Welt 1 oder 2`);
          if (k === 'statements') out.statements.push({ w, m: e.m, ok: e.item.ok, t: e.item.t, why: e.item.why });
          // Fehlerheft: dieselbe Aufgabe bekommt dieselbe Kennung wie im Quellmodus (nur reine Daten)
          if (FE[k] && !(k === 'num' && typeof e.item.gen === 'function')) {
            const rec = Fehlerheft.recipe(KKReview.data(e.item));
            if (!rec) out.bad.push(`${where}: kein reines Daten-Rezept (Fehlerheft) – Funktionen außer checks/gen?`);
          }
        }
      }
      const st = P.statements;
      row.stTrue = st.filter(e => e.item.ok === true).length;
      row.stFalse = st.filter(e => e.item.ok === false).length;
      row.derive = P.order.filter(e => e.item.derivation).length;
      for (const [k, n] of Object.entries(MIN)) if (row[k] < n) out.bad.push(`${w}: nur ${row[k]} ${k} (mindestens ${n})`);
      if (row.stTrue < 3 || row.stFalse < 3) out.bad.push(`${w}: Aussagen unausgewogen (${row.stTrue} wahr, ${row.stFalse} falsch; je mindestens 3)`);
      if (w === 'w1' || w === 'w2') if (!row.derive) out.bad.push(`${w}: keine Herleitung (order mit derivation: true)`);
      out.table.push(row);
    }
    // Memory über alle Welten
    const cards = KKReview.memoCards(allFormulas().filter(f => !ONLY || f.world === ONLY));
    const byT = {}, byL = {};
    for (const c of cards) { (byT[c.nt] = byT[c.nt] || []).push(c); (byL[c.nl] = byL[c.nl] || []).push(c); }
    for (const [t, l] of Object.entries(byT)) if (l.length > 1 && !l.every(c => c.group && c.group === l[0].group)) out.bad.push(`Memory: gleiche Formel in ${l.map(c => c.id).join(', ')} ohne gemeinsame memoGroup`);
    for (const [t, l] of Object.entries(byL)) if (l.length > 1 && !l.every(c => c.group && c.group === l[0].group)) out.bad.push(`Memory: gleiche Bedeutung „${l[0].label}“ in ${l.map(c => c.id).join(', ')} ohne gemeinsame memoGroup`);
    for (const c of cards) if (c.label.length > 70) out.bad.push(`Memory ${c.id}: Bedeutung zu lang (${c.label.length} Zeichen, höchstens 70)`);
    out.memo = cards.map(c => ({ w: c.w, id: c.id, label: c.label, tex: c.tex, group: c.group }));
    const perW = {};
    for (const c of cards) perW[c.w] = (perW[c.w] || 0) + 1;
    for (const w of worlds) if ((perW[w] || 0) < 3) out.bad.push(`${w}: nur ${perW[w] || 0} Formeln fürs Memory (mindestens 3)`);
    // Runden der Welt 10 (sobald da)
    if (typeof W10 !== 'undefined' && W10.rounds && !ONLY) {
      for (const r of W10.rounds.selfTest()) out.rounds.push(r);
      for (const r of out.rounds) for (const msg of r.bad) out.bad.push(`${r.name}: ${msg}`);
    }
    return out;
  }, { ONLY, MIN });

  const pad = (s, n) => String(s).padEnd(n);
  console.log(pad('Welt', 6) + ['mcq', 'num', 'order', 'gap', 'state', 'wahr', 'falsch', 'expl', 'Herl'].map(x => pad(x, 7)).join(''));
  for (const r of res.table) console.log(pad(r.w, 6) + [r.mcq, r.num, r.order, r.gap, r.statements, r.stTrue, r.stFalse, r.explain, r.derive].map(x => pad(x, 7)).join(''));
  console.log(`Memory: ${res.memo.length} Formeln`);
  for (const r of res.rounds) console.log(`${r.name}: ${r.info}`);
  if (LIST) {
    console.log('\n--- Aussagen ---');
    for (const s of res.statements) console.log(`${s.w}/${s.m} [${s.ok ? 'stimmt' : 'stimmt nicht'}] ${s.t}\n    → ${s.why}`);
    console.log('\n--- Memory-Paare ---');
    for (const c of res.memo) console.log(`${c.id}${c.group ? ' {' + c.group + '}' : ''}: ${c.label}  ⇔  ${c.tex}`);
  }
  const bad = res.bad.concat(errs.map(e => 'Konsole: ' + e));
  if (bad.length) { console.log(`\n${bad.length} Befunde:`); for (const x of bad) console.log('  ✗ ' + x); }
  else console.log('\nAlles in Ordnung.');
  await b.close();
  process.exit(bad.length ? 1 : 0);
})();
