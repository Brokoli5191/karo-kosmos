#!/usr/bin/env node
/* Prüft die Frame-Animationen (public/js/sprites/*.js) ohne Browser.
   node scripts/sprite-check.cjs [--fig prof] [--strict]
   Regeln: docs/release-2.0/API.md, Abschnitt 3. --strict: Exit 1 auch bei fehlenden Pflicht-Animationen. */
'use strict';
const vm = require('vm'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', 'public', 'js');
const args = process.argv.slice(2);
const only = args.includes('--fig') ? args[args.indexOf('--fig') + 1] : null;
const strict = args.includes('--strict');

const noop = () => {};
const el = () => ({ getContext: () => ({ fillRect: noop, drawImage: noop }), toDataURL: () => 'data:', style: {}, setAttribute: noop, append: noop, classList: { add: noop } });
const ctx = vm.createContext({ console: { log: noop, warn: (...a) => console.warn(...a), error: (...a) => console.error(...a) },
  document: { createElement: el, addEventListener: noop, documentElement: { dataset: {} } }, window: {}, navigator: {},
  matchMedia: () => ({ matches: false, addEventListener: noop }), localStorage: { getItem: () => null, setItem: noop }, sessionStorage: { getItem: () => null, setItem: noop } });
const run = f => { try { vm.runInContext(fs.readFileSync(f, 'utf8'), ctx, { filename: f }); return true; } catch (e) { return e.message; } };

run(path.join(root, 'sprites.js'));
for (const d of fs.readdirSync(root).filter(d => /^w\d+$/.test(d))) { const f = path.join(root, d, 'sprites.js'); if (fs.existsSync(f)) run(f); }
const groupDir = path.join(root, 'sprites');
const loadErr = [];
for (const f of fs.existsSync(groupDir) ? fs.readdirSync(groupDir).filter(f => f.endsWith('.js')).sort() : []) {
  const r = run(path.join(groupDir, f)); if (r !== true) loadErr.push(`${f}: ${r}`);
}

const G = vm.runInContext('({ SPR, PAL, SpriteAnim })', ctx);
const FIGS = ['prof', 'einstein', 'karo', 'michelson', 'morley', 'w5sani', 'w7resi', 'w8foucault', 'w9erato', 'w9tycho', 'w9galilei', 'w9kepler'];
const REQ = ['idle', 'blink', 'talk', 'jump', 'ponder', 'amazed', 'trip', 'wave', 'walk'];
const KARO = ['walkN', 'walkS', 'walkE'];
const MOTIONS = ['jump', 'hop', 'trip', 'bob'];
const LOOPS = /^(idle[NSE]?|talk|walk[NSE]?)$/;
const letters = new Set(Object.keys(G.PAL).concat('.'));
const size = rows => [Math.max(0, ...rows.map(r => r.length)), rows.length];

const errors = [...loadErr.map(e => 'Laden: ' + e)], warns = [], lines = [];
let frames = 0, anims = 0;
const figs = new Set(G.SpriteAnim.figs().concat(FIGS));
for (const fig of [...figs].sort()) {
  if (only && fig !== only) continue;
  const isFig = FIGS.includes(fig);
  let def = null;
  try { def = G.SpriteAnim.get(fig); } catch (e) { errors.push(`${fig}: Definition wirft ${e.message}`); }
  const base = G.SPR[fig];
  const names = def ? Object.keys(def) : [];
  const missing = isFig ? REQ.concat(fig === 'karo' ? KARO : []).filter(n => !names.includes(n)) : [];
  for (const name of names) {
    const a = def[name], id = `${fig}.${name}`;
    if (!a || !Array.isArray(a.frames) || !a.frames.length) { errors.push(`${id}: keine frames`); continue; }
    anims++;
    const want = base ? size(base) : size(a.frames[0]);
    a.frames.forEach((fr, i) => {
      frames++;
      if (!Array.isArray(fr) || fr.some(r => typeof r !== 'string')) { errors.push(`${id}[${i}]: Frame ist kein Zeilen-Array`); return; }
      const [w, h] = size(fr);
      if (fr.some(r => r.length !== w)) errors.push(`${id}[${i}]: Zeilen ungleich lang`);
      if (w !== want[0] || h !== want[1]) errors.push(`${id}[${i}]: ${w}×${h} statt ${want[0]}×${want[1]}${base ? ' (Basis-Sprite)' : ' (erster Frame)'}`);
      const bad = [...new Set(fr.join('').split('').filter(c => !letters.has(c)))];
      if (bad.length) errors.push(`${id}[${i}]: unbekannte Farben ${bad.join(' ')}`);
      if (i && fr.join('\n') === a.frames[i - 1].join('\n')) warns.push(`${id}[${i}]: gleich wie Frame ${i - 1} (Haltezeit gewollt?)`);
    });
    const fps = a.fps || 10;
    if (isFig || /^(idle|loop)$/.test(name)) {
      const [lo, hi] = /^idle/.test(name) ? [3, 6] : [8, 12];
      if (fps < lo || fps > hi) errors.push(`${id}: fps ${fps} außerhalb ${lo}–${hi}`);
    }
    if (isFig && /^idle/.test(name) && (a.frames.length < 2 || a.frames.length > 4)) errors.push(`${id}: ${a.frames.length} Frames, Auftrag: Idle/Atmen 2–4 Frames`);
    if (isFig && /^walk/.test(name) && (a.frames.length < 4 || a.frames.length > 8)) errors.push(`${id}: ${a.frames.length} Frames, Auftrag: Gehen 4–8 Frames`);
    if (isFig && a.loop && !LOOPS.test(name)) errors.push(`${id}: loop nur bei idle*, talk, walk*`);
    if (isFig && LOOPS.test(name) && !a.loop) warns.push(`${id}: ohne loop (idle/talk/walk sollen schleifen)`);
    if (a.motion != null && !MOTIONS.includes(a.motion)) errors.push(`${id}: motion '${a.motion}' unbekannt (${MOTIONS.join(', ')})`);
    if (a.land != null && !(Number.isInteger(a.land) && a.land >= 0 && a.land < a.frames.length)) errors.push(`${id}: land ${a.land} außerhalb der Frames`);
    if (a.motion === 'jump' && a.land == null) warns.push(`${id}: motion 'jump' ohne land`);
  }
  if (isFig || def) lines.push(`${fig.padEnd(11)} ${String(names.length).padStart(2)} Anim. ${missing.length ? '· fehlt: ' + missing.join(', ') : '· vollständig'}`);
  if (missing.length && strict) errors.push(`${fig}: Pflicht-Animationen fehlen (${missing.join(', ')})`);
}

console.log(lines.join('\n'));
console.log(`\n${anims} Animationen, ${frames} Frames.`);
if (warns.length) console.log('\nHinweise:\n- ' + warns.join('\n- '));
if (errors.length) { console.log('\nFehler:\n- ' + errors.join('\n- ')); process.exit(1); }
console.log('ok');
