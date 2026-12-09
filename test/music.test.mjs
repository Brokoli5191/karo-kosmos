// Musik-Engine mit Attrappen-AudioContext, Attrappen-Uhr und Attrappen-Timern – ausführen mit: node --test
// Prüft: Determinismus von score, Tonart, Tonumfang, BPM, Dichte je Stimmung, keine identischen 16-Takt-Fenster
// über 30 min, Scheduler (lückenlos 150 ms voraus, nichts doppelt, Pause/Weiter), Ducking-Kurve, qn, alignDelay,
// Überblendung, Prüfungsruhe, Belohnung, Signatur, Stimmen-Limit und Knoten-Lecks.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

/** Attrappe: zeichnet Automations-Aufrufe auf, Quellen melden onended erst über fireEnded(t) */
function fakeAudio() {
  const log = { nodes: [], srcs: [] };
  const param = v => {
    const p = {
      value: v, calls: [],
      setValueAtTime(x, t) { p.calls.push(['set', x, t]); p.value = x; return p; },
      linearRampToValueAtTime(x, t) { p.calls.push(['lin', x, t]); return p; },
      exponentialRampToValueAtTime(x, t) { p.calls.push(['exp', x, t]); return p; },
      setTargetAtTime(x, t, tau) { p.calls.push(['tgt', x, t, tau]); return p; },
      cancelScheduledValues(t) { p.calls.push(['cancel', t]); return p; }
    };
    return p;
  };
  const node = (kind, extra) => {
    const n = Object.assign({ kind, links: 0, cut: false, connect(d) { n.links++; return d; }, disconnect() { n.cut = true; } }, extra);
    log.nodes.push(n);
    return n;
  };
  const c = {
    currentTime: 0, sampleRate: 8000, state: 'running',
    resume() { c.state = 'running'; return Promise.resolve(); },
    suspend() { c.state = 'suspended'; return Promise.resolve(); },
    createGain: () => node('gain', { gain: param(1) }),
    createDynamicsCompressor: () => node('comp', { threshold: param(0), knee: param(0), ratio: param(0), attack: param(0), release: param(0) }),
    createStereoPanner: () => node('pan', { pan: param(0) }),
    createBiquadFilter: () => node('biquad', { type: '', Q: param(1), frequency: param(1000), gain: param(0) }),
    createDelay: () => node('delay', { delayTime: param(0) }),
    createConvolver: () => node('conv', { buffer: null, normalize: true }),
    createChannelMerger: () => node('merger'),
    createPeriodicWave: () => ({}),
    createBuffer: (ch, n, sr) => { const d = Array.from({ length: ch }, () => new Float32Array(n)); return { numberOfChannels: ch, length: n, sampleRate: sr, getChannelData: i => d[i] }; },
    createOscillator() { const s = node('osc', { type: 'sine', frequency: param(440), detune: param(0), setPeriodicWave() {}, start(t = 0) { s.t0 = t; }, stop(t = c.currentTime) { s.t1 = t; }, onended: null }); log.srcs.push(s); return s; },
    createBufferSource() { const s = node('buf', { buffer: null, loop: false, playbackRate: param(1), detune: param(0), start(t = 0) { s.t0 = t; }, stop(t = c.currentTime) { s.t1 = t; }, onended: null }); log.srcs.push(s); return s; }
  };
  c.destination = node('dest');
  const fireEnded = t => { for (const s of log.srcs) if (s.t1 != null && s.t1 <= t && !s.done) { s.done = true; if (s.onended) s.onended(); } };
  return { c, log, fireEnded };
}

/** Reproduzierbarer Zufall (mulberry32) für Tests, die vom Seed abhängen */
const rng = seed => () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/** Frische VM mit core.js + music.js, Attrappen-Timern und -Dokument; mit random: fester Zufall */
function boot(random) {
  const { c, log, fireEnded } = fakeAudio();
  const timers = { next: 1, iv: new Map(), to: new Map() };
  const listeners = {}, events = [];
  const document = {
    hidden: false,
    addEventListener(t, f) { (listeners[t] = listeners[t] || []).push(f); },
    removeEventListener(t, f) { listeners[t] = (listeners[t] || []).filter(x => x !== f); },
    dispatchEvent(e) { events.push(e.type); for (const f of listeners[e.type] || []) f(e); return true; }
  };
  class CustomEvent { constructor(type, o) { this.type = type; this.detail = o && o.detail; } }
  const sandbox = {
    console, Math: random ? Object.assign(Object.create(Math), { random }) : Math, JSON, Date, window: {}, document, CustomEvent, Float32Array,
    setInterval: (fn) => { const id = timers.next++; timers.iv.set(id, fn); return id; },
    clearInterval: id => { timers.iv.delete(id); },
    setTimeout: (fn, ms) => { const id = timers.next++; timers.to.set(id, { fn, ms }); return id; },
    clearTimeout: id => { timers.to.delete(id); }
  };
  const ctx = vm.createContext(sandbox);
  for (const f of ['merge.js', 'core.js', 'music.js']) vm.runInContext(fs.readFileSync(new URL('../public/js/' + f, import.meta.url), 'utf8'), ctx, { filename: f });
  const { Sound, Store, Music, Router } = vm.runInContext('({ Sound, Store, Music, Router })', ctx);
  Object.assign(Store.data.settings, { sound: true, soundAsked: true, music: false, musicAsked: false, musicVol: .35, examQuiet: true });
  Sound._test.use(c);
  const base = log.nodes.length;
  /** Uhr vorstellen und den Scheduler-Takt (setInterval) auslösen */
  const runTo = (t, step = .025) => {
    while (c.currentTime + step <= t + 1e-9) {
      c.currentTime = Math.round((c.currentTime + step) * 1e6) / 1e6;
      for (const fn of [...timers.iv.values()]) fn();
    }
  };
  const runTimeouts = () => { for (const [id, { fn }] of [...timers.to]) { timers.to.delete(id); fn(); } };
  const visibility = hidden => { document.hidden = hidden; document.dispatchEvent({ type: 'visibilitychange' }); };
  return { c, log, fireEnded, timers, events, listeners, Sound, Store, Music, Router, runTo, runTimeouts, visibility, base };
}

const { Music: M0 } = boot();
const IDS = M0.IDS;
const scaleSet = T => new Set(M0._test.MODES[T.mode].steps.map(s => (s + T.tonic) % 12));
const pc = m => ((m % 12) + 12) % 12;

test('11 Themen (Karte + 10 Welten), alle 60–80 BPM, eigene Färbung', () => {
  assert.deepEqual([...IDS], ['karte', 'w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7', 'w8', 'w9', 'w10']);
  for (const id of IDS) {
    const T = M0.THEMES[id];
    assert.ok(T.bpm >= 60 && T.bpm <= 80, `${id}: ${T.bpm} BPM`);
    assert.ok(T.name && T.motif && T.motif.notes.length >= 3 && T.motif.notes.length <= 7, id);
  }
  // Färbung: Instrumente der Welten wie im Auftrag
  const insts = id => new Set(M0.score(id, 3, 64, { mood: 'lively' }).map(e => e.inst));
  assert.ok(insts('w1').has('bell'), 'W1 Glöckchen');
  assert.ok(insts('w2').has('hat'), 'W2 Uhren-Hi-Hats');
  assert.ok(insts('w3').has('train') && insts('w3').has('glitter'), 'W3 Bahnfahrt + Blitz-Glitzer');
  assert.ok(insts('w4').has('box'), 'W4 Spieluhr');
  assert.ok(insts('w5').has('glide') && M0.THEMES.w5.padLfo, 'W5 Glides + Filterwelle');
  assert.ok(insts('w6').has('shutter') && M0.THEMES.w6.padCut < 1000, 'W6 Kamera, gedämpfte Flächen');
  assert.ok(insts('w7').has('drone') && insts('w7').has('glitter'), 'W7 Drone + Sterne');
  assert.equal(M0.THEMES.w8.arp.pats[0], 'circle', 'W8 kreisende Arpeggien');
  assert.ok(insts('w9').has('harp') && M0.THEMES.w9.prog === 'barock', 'W9 Cembalo + barocke Kadenzen');
  assert.ok(M0.THEMES.w10.bpm <= 64 && M0.THEMES.w10.padCut < 1000 && insts('w10').has('keys'), 'W10 ruhig: langsam, gedämpft, Klavier');
});

test('score ist deterministisch: gleicher Seed → gleiche Ereignisse, anderer Seed → andere', () => {
  for (const id of IDS) {
    const a = M0.score(id, 1234, 48), b = M0.score(id, 1234, 48), c = M0.score(id, 1235, 48);
    assert.deepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(b)), id);
    assert.notDeepEqual(JSON.parse(JSON.stringify(a)), JSON.parse(JSON.stringify(c)), id);
    for (let i = 1; i < a.length; i++) assert.ok(a[i].t >= a[i - 1].t, `${id}: sortiert`);
  }
});

test('Tonart: alle Töne liegen in der Skala des Themas (alle Stimmungen, mit Belohnung)', () => {
  for (const id of IDS) {
    const T = M0.THEMES[id], S = scaleSet(T);
    for (const mood of ['calm', 'normal', 'lively']) {
      for (const seed of [1, 99, 4242]) {
        const ev = M0.score(id, seed, 96, { mood, reward: [10, 18] });
        const bad = ev.filter(e => e.midi != null && !S.has(pc(e.midi)));
        assert.equal(bad.length, 0, `${id}/${mood}/${seed}: ${bad.slice(0, 3).map(e => e.inst + e.midi).join(' ')}`);
      }
    }
  }
});

test('Tonumfang: jedes Instrument bleibt in seinem Register, alles zwischen MIDI 29 und 105', () => {
  const { RANGE } = M0._test;
  for (const id of IDS) for (const mood of ['calm', 'lively']) {
    for (const e of M0.score(id, 77, 128, { mood, reward: [4, 12] })) {
      if (e.midi == null) { assert.ok(['hat', 'train', 'shutter'].includes(e.inst), e.inst); continue; }
      const [lo, hi] = RANGE[e.inst];
      assert.ok(e.midi >= lo && e.midi <= hi, `${id} ${e.inst} ${e.midi} ∉ [${lo}, ${hi}]`);
      assert.ok(e.vel > 0 && e.vel <= 1.2 && e.dur > 0, `${id} ${e.inst} vel ${e.vel} dur ${e.dur}`);
      assert.ok(e.step >= 0 && e.step <= 15, `${id} Schritt ${e.step}`);
    }
  }
});

test('Dichte: ruhig < normal < lebendig (je Thema, mehrere Seeds)', () => {
  for (const id of IDS) for (const seed of [5, 6, 7]) {
    const n = m => M0.score(id, seed, 64, { mood: m }).length;
    const [a, b, c] = [n('calm'), n('normal'), n('lively')];
    assert.ok(a < b && b < c, `${id}/${seed}: ${a} < ${b} < ${c}`);
  }
});

test('Keine identischen 16-Takt-Fenster über 30 min (je Thema, ruhig und normal, Ereignis-Ebene)', () => {
  for (const id of IDS) {
    const T = M0.THEMES[id], s16 = 60 / T.bpm / 4, bars = Math.ceil(1800 / (16 * s16));
    for (const mood of ['calm', 'normal']) {
      const ev = M0.score(id, 2026, bars, { mood });
      const per = Array.from({ length: bars }, () => []);
      for (const e of ev) per[e.bar].push(`${e.inst}${e.lane != null ? e.lane : ''}:${e.midi != null ? e.midi : 'v' + (e.v || 0)}:${e.step}:${Math.round(e.dur / s16)}`);
      const sig = per.map(x => x.join(','));
      const seen = new Map();
      for (let i = 0; i + 16 <= bars; i++) {
        const w = sig.slice(i, i + 16).join('|');
        assert.ok(!seen.has(w), `${id}/${mood}: Takte ${seen.get(w)}–${seen.get(w) + 15} und ${i}–${i + 15} identisch`);
        seen.set(w, i);
      }
      // Kontrollprobe: eine echte Schleife (loop: 4) muss auffallen
      if (id === 'karte' && mood === 'normal') {
        const lp = M0.score(id, 2026, 40, { loop: 4 }), q = Array.from({ length: 40 }, () => []);
        for (const e of lp) q[e.bar].push(`${e.inst}:${e.midi}:${e.step}`);
        assert.equal(q.slice(0, 16).join('|'), q.slice(4, 20).join('|'));
      }
    }
  }
});

test('Ebenen blenden über 8–16 Takte ein und aus (Präsenz ändert sich je Takt höchstens wenig)', () => {
  for (const id of IDS) for (const layer of ['pad', 'bass', 'arp', 'motif', 'tex']) {
    if (!M0.THEMES[id].L[layer]) continue;
    let prev = M0._test.presence(id, 11, layer, 0), changes = 0;
    for (let b = 1; b < 400; b++) {
      const p = M0._test.presence(id, 11, layer, b);
      assert.ok(Math.abs(p - prev) <= 1.5 / 8 + 1e-9, `${id}/${layer} Takt ${b}: Sprung ${prev.toFixed(2)} → ${p.toFixed(2)}`);
      if (Math.abs(p - prev) > .01) changes++;
      prev = p;
    }
    if (layer !== 'pad' && M0.THEMES[id].L[layer][0] < 1) assert.ok(changes > 20, `${id}/${layer} bewegt sich (${changes})`);
  }
});

test('qn: C-Dur-Eingabe landet in der Tonart des Themas, gleiche Stufe, Oktavlage bleibt', () => {
  for (const id of IDS) {
    const T = M0.THEMES[id], S = scaleSet(T), qn = m => M0._test.qnFor(id, m);
    assert.equal(pc(qn(60)), T.tonic, `${id}: C → Grundton`);
    assert.equal(pc(qn(67)), (T.tonic + M0._test.MODES[T.mode].steps[4]) % 12, `${id}: G → Quint`);
    let last = -Infinity;
    for (let m = 36; m <= 108; m++) {
      const q = qn(m);
      assert.ok(S.has(pc(q)), `${id}: ${m} → ${q} nicht in der Skala`);
      assert.ok(Math.abs(q - m) <= 6, `${id}: ${m} → ${q} (Oktavlage)`);
      assert.ok(q >= last, `${id}: monoton`);
      assert.equal(qn(m + 12), q + 12, `${id}: Oktave`);
      last = q;
    }
    // Akkord C-E-G bleibt ein Dur-Dreiklang (ionisch/lydisch/mixolydisch haben alle eine große Terz auf der I)
    assert.deepEqual([60, 64, 67].map(qn).map(q => q - qn(60)), [0, 4, 7], id);
  }
});

test('Signatur: ≤ 2 s, aus dem Motiv des Themas, in der Tonart', () => {
  for (const id of IDS) {
    const T = M0.THEMES[id], S = scaleSet(T), sig = M0._test.sigNotes(id);
    const end = Math.max(...sig.map(e => e.t + e.dur)) + .6; // + Ausklang der längsten Stimme
    assert.ok(end <= 2 + 1e-9, `${id}: ${end.toFixed(2)} s`);
    assert.ok(sig.every(e => S.has(pc(e.midi))), id);
    const mot = sig.filter(e => e.vel >= .7).map(e => e.midi);
    assert.equal(mot.length, T.motif.notes.length, id);
  }
});

test('Scheduler: plant lückenlos ~150 ms voraus, jedes Ereignis genau einmal, Pause/Weiter', () => {
  const B = boot();
  const { Music, c, timers, events } = B;
  assert.equal(Music.playing, false);
  Music.setEnabled(true);
  assert.equal(B.Store.data.settings.music, true);
  assert.equal(B.Store.data.settings.musicAsked, true);
  assert.ok(events.includes('kk-music'));
  assert.equal(Music.playing, true);
  assert.equal(timers.iv.size, 1, 'genau ein setInterval');
  const E = Music._test.engine(), I = Music._test.newest();
  assert.ok(I && I.id === 'karte');
  // Fade-in 3 s
  const fc = E.fade.gain.calls;
  assert.deepEqual(fc[fc.length - 1].slice(0, 2), ['lin', 1]);
  assert.ok(Math.abs(fc[fc.length - 1][2] - 3) < 1e-9);
  const got = [], seen = new Set();
  let tickNow = c.currentTime;
  E.trace = (inst, ev, at) => {
    const id = `${inst.qBar}:${inst.queue.indexOf(ev)}`;
    assert.ok(!seen.has(id), 'doppelt geplant: ' + id);
    seen.add(id);
    assert.ok(at >= tickNow - 1e-9 && at - tickNow <= Music._test.LOOKAHEAD + 1e-9, `${id}: ${at.toFixed(3)} bei ${tickNow.toFixed(3)}`);
    got.push({ bar: inst.qBar, t: Math.round((at - inst.origin) * 1e6) / 1e6, inst: ev.inst, midi: ev.midi });
  };
  // 40 s mit leicht unregelmäßigem Takt (20–32 ms); nach jedem Takt ist alles bis now + LOOKAHEAD geplant, nichts darüber
  const LA = Music._test.LOOKAHEAD, all = Music.score('karte', I.seed, Math.ceil(45 / I.bd));
  const upTo = t => { let n = 0; while (n < all.length && I.origin + all[n].t < t) n++; return n; };
  // Der Start plant sofort (ohne auf den ersten Takt zu warten): diese Ereignisse liefen vor dem Mitschreiben
  const first = upTo(c.currentTime + LA);
  assert.equal(E.stats.played, first, 'Start plant sofort bis now + LOOKAHEAD');
  for (let i = 0; i < first; i++) { got.push({ bar: all[i].bar, t: all[i].t, inst: all[i].inst, midi: all[i].midi }); seen.add(`${all[i].bar}:${i}`); }
  let k = 0;
  while (c.currentTime < 40) {
    c.currentTime = Math.round((c.currentTime + .02 + (k++ % 7) * .002) * 1e6) / 1e6;
    tickNow = c.currentTime;
    for (const fn of timers.iv.values()) fn();
    assert.ok(got.length >= upTo(c.currentTime + LA - 1e-6) && got.length <= upTo(c.currentTime + LA + 1e-6), `lückenlos bei ${c.currentTime}`);
  }
  const exp = all.filter(e => I.origin + e.t < c.currentTime + LA - 1e-6);
  assert.equal(got.length, exp.length, 'Anzahl geplanter Ereignisse');
  got.forEach((g, i) => { assert.equal(g.inst, exp[i].inst); assert.equal(g.midi, exp[i].midi); assert.ok(Math.abs(g.t - exp[i].t) < 1e-5, `${i}: ${g.t} ≠ ${exp[i].t}`); });
  assert.equal(E.stats.late, 0);
  // Pause im Hintergrund: Rampe runter, Scheduler steht
  const n0 = got.length;
  B.visibility(true);
  assert.equal(timers.iv.size, 0, 'Scheduler angehalten');
  const pc0 = E.fade.gain.calls[E.fade.gain.calls.length - 1];
  assert.deepEqual(pc0.slice(0, 2), ['lin', 0]);
  assert.ok(pc0[2] - c.currentTime <= .3 + 1e-9, 'Pause-Rampe ≤ 0,3 s');
  assert.equal(Music.playing, false, 'im Hintergrund nicht hörbar');
  assert.equal(c.state, 'suspended', 'Kern suspendiert den Kontext');
  B.Store.data.settings.sound = false; // nur Musik an: der Kontext muss trotzdem wieder anlaufen (Keep-Alive)
  c.state = 'running'; c.currentTime += 5; c.state = 'suspended';  // Kontext lief weiter (schlimmster Fall)
  for (const fn of timers.iv.values()) fn();
  assert.equal(got.length, n0, 'in der Pause wird nichts geplant');
  // Weiter: Zeitachse um die Pause verschoben, nichts doppelt, nichts nachgeholt
  tickNow = c.currentTime;
  B.visibility(false);
  assert.equal(c.state, 'running', 'Kontext läuft wieder');
  assert.equal(Music.playing, true);
  assert.equal(timers.iv.size, 1);
  const fcl = E.fade.gain.calls[E.fade.gain.calls.length - 1];
  assert.deepEqual(fcl.slice(0, 2), ['lin', 1]);
  const t1 = c.currentTime;
  while (c.currentTime < t1 + 20) { c.currentTime = Math.round((c.currentTime + .025) * 1e6) / 1e6; tickNow = c.currentTime; for (const fn of timers.iv.values()) fn(); }
  const exp2 = Music.score('karte', I.seed, Math.ceil(70 / I.bd)).filter(e => I.origin + e.t < c.currentTime + Music._test.LOOKAHEAD - 1e-6);
  assert.equal(got.length, exp2.length, 'nach der Pause geht es nahtlos weiter');
  got.forEach((g, i) => { assert.equal(g.inst, exp2[i].inst); assert.ok(Math.abs(g.t - exp2[i].t) < 1e-5); });
  assert.equal(E.stats.late, 0);
  assert.ok(E.stats.max <= Music._test.MAX_VOICES, 'Stimmen ' + E.stats.max);
});

test('Ducking: −8 dB, Attack 30 ms, Release 400 ms über die Automation des Duck-Pegels', () => {
  const B = boot();
  const { Music, Sound, c } = B;
  Music.setEnabled(true);
  B.runTo(2);
  const E = Music._test.engine(), p = E.duck.gain;
  assert.ok(Math.abs(20 * Math.log10(Music._test.DUCK) + 8) < 1e-9, '−8 dB');
  p.calls.length = 0;
  assert.equal(Sound.play('right', { force: true }), true);
  const set = p.calls.find(x => x[0] === 'set'), t0 = set[2];
  assert.ok(t0 >= c.currentTime && t0 - c.currentTime <= .07, 'Einsatz mit dem Klang (≤ 60 ms Rasterverzögerung)');
  const lin = p.calls.filter(x => x[0] === 'lin');
  assert.equal(lin.length, 2);
  assert.ok(Math.abs(lin[0][1] - Music._test.DUCK) < 1e-12 && Math.abs(lin[0][2] - (t0 + .03)) < 1e-9, 'Attack 30 ms auf −8 dB');
  const hold = p.calls.filter(x => x[0] === 'set')[1];
  assert.ok(Math.abs(hold[1] - Music._test.DUCK) < 1e-12 && hold[2] > t0 + .03, 'halten bis zum Klangende');
  assert.ok(hold[2] - t0 <= .4 + .03, 'nicht länger als der Feedback-Klang (≤ 400 ms)');
  assert.ok(lin[1][1] === 1 && Math.abs(lin[1][2] - (hold[2] + .4)) < 1e-9, 'Release 400 ms zurück auf 0 dB');
  // UI-Klänge ducken nicht
  p.calls.length = 0;
  Sound.play('tap', { force: true });
  assert.equal(p.calls.length, 0);
  // überlappend: zweiter Anlass während des Haltens verlängert, beginnt beim aktuellen Wert
  p.calls.length = 0;
  E.duckPts = [[0, 1]]; E.duckEnd = -Infinity;
  Music._test.duckAt(E, 10, .3);
  Music._test.duckAt(E, 10.2, .5);
  const sets = p.calls.filter(x => x[0] === 'set');
  assert.ok(Math.abs(sets[2][1] - Music._test.DUCK) < 1e-12 && Math.abs(sets[2][2] - 10.2) < 1e-9, 'Start im geduckten Zustand');
  assert.ok(Math.abs(p.calls[p.calls.length - 1][2] - (10.7 + .4)) < 1e-9, 'Release nach dem späteren Ende');
  // Fanfaren ducken auch
  p.calls.length = 0;
  Sound.play('modeDone', { force: true, when: 1 });
  assert.ok(p.calls.some(x => x[0] === 'lin' && Math.abs(x[1] - Music._test.DUCK) < 1e-12));
});

test('alignDelay ≤ max und landet auf dem Sechzehntel-Raster; ohne Musik 0', () => {
  const B = boot();
  const { Music, c } = B;
  assert.equal(Music.alignDelay(1, .06), 0, 'ohne Musik');
  Music.setEnabled(true);
  B.runTo(1);
  const I = Music._test.newest();
  for (let i = 0; i < 500; i++) {
    const t0 = c.currentTime + i * .0137, d = Music.alignDelay(t0, .06);
    assert.ok(d >= 0 && d <= .06 + 1e-9, `${d}`);
    if (d > 0) { const ph = (t0 + d - I.origin) / I.s16; assert.ok(Math.abs(ph - Math.round(ph)) < 1e-6, 'auf dem Raster'); }
    const full = Music.alignDelay(t0, 1);
    assert.ok(full < I.s16 + 1e-9);
    if (full > .06 + 1e-9) assert.equal(d, 0, 'zu weit weg → 0');
  }
});

test('Thema wechseln: 2 s Überblendung (alter Bus → 0, neuer Bus 0 → 1), Tonart folgt', () => {
  const B = boot();
  const { Music, c } = B;
  Music.setEnabled(true);
  B.runTo(5);
  const E = Music._test.engine(), old = Music._test.newest();
  Music.theme('w3');
  const nu = Music._test.newest();
  assert.equal(nu.id, 'w3');
  assert.equal(Music.key().bpm, 66);
  assert.equal(Music.key().tonic, 4);
  const oc = old.bus.gain.calls[old.bus.gain.calls.length - 1];
  assert.deepEqual(oc.slice(0, 2), ['lin', 0]);
  assert.ok(Math.abs(oc[2] - (c.currentTime + 2)) < 1e-9);
  const nc = nu.bus.gain.calls;
  assert.deepEqual(nc[0].slice(0, 2), ['set', 0]);
  assert.deepEqual(nc[1].slice(0, 2), ['lin', 1]);
  assert.ok(Math.abs(nc[1][2] - nc[0][2] - 2) < 1e-9);
  B.runTo(8);
  assert.equal(E.insts.length, 1, 'alte Instanz nach der Überblendung weg');
  assert.ok(E.stats.max <= Music._test.MAX_VOICES, 'Stimmen beim Überblenden ' + E.stats.max);
  assert.equal(Music.theme('w3-comic'), 'w3');
  assert.equal(Music.theme('info'), false);
  assert.equal(Music._test.newest().id, 'w3');
});

test('Stimmenlimit hält auch beim Überblenden (Lanes beider Instanzen zählen, Seeds fest)', () => {
  // Zufall fest: mit diesen Seeds stahl das alte admit() nur eine Stimme, während die Lanes der
  // neuen Instanz dazukamen; die Summe lag dann bei 9–10 (Fehler trat in ~1 % der Läufe auf)
  for (const s of [16, 49, 113, 349]) {
    const B = boot(rng(s));
    const { Music } = B;
    Music.setEnabled(true);
    B.runTo(5);
    const E = Music._test.engine();
    Music.theme('w3');
    B.runTo(8);
    assert.ok(E.stats.max <= Music._test.MAX_VOICES, `Seed ${s}: ${E.stats.max} Stimmen`);
  }
});

test('Prüfungsruhe: exam blendet aus (Standard), ohne Prüfungsruhe ruhig weiter; Wiederkehr blendet ein', () => {
  const B = boot();
  const { Music, Store, c } = B;
  Music.setEnabled(true);
  B.runTo(3);
  const E = Music._test.engine();
  Music.mood('exam');
  assert.equal(Music.playing, false);
  const fc = E.fade.gain.calls[E.fade.gain.calls.length - 1];
  assert.deepEqual(fc.slice(0, 2), ['lin', 0]);
  assert.ok(Math.abs(fc[2] - c.currentTime - 2) < 1e-9, '2 s ausblenden');
  assert.equal(B.timers.iv.size, 0);
  B.runTo(4);
  Music.mood('normal');
  assert.equal(Music.playing, true);
  assert.deepEqual(E.fade.gain.calls[E.fade.gain.calls.length - 1].slice(0, 2), ['lin', 1]);
  Store.data.settings.examQuiet = false;
  Music.mood('exam');
  assert.equal(Music.playing, true, 'ohne Prüfungsruhe spielt es weiter');
  assert.equal(Music._test.newest().target, 0, 'aber ruhig');
  Music.mood('lively');
  assert.equal(Music._test.newest().target, 2);
  assert.equal(Music.mood('quatsch'), false);
});

test('Belohnung: 8 Takte Zusatzstimme ab dem nächsten Takt, heller Tiefpass', () => {
  const ev = M0.score('w4', 5, 24, { reward: [6, 14] });
  const rw = ev.filter(e => e.rw);
  assert.ok(rw.length >= 8 * 3);
  assert.ok(rw.every(e => e.bar >= 6 && e.bar < 14));
  assert.equal(new Set(rw.map(e => e.bar)).size, 8);
  const B = boot();
  const { Music } = B;
  assert.equal(Music.reward(), false, 'ohne Musik nichts');
  Music.setEnabled(true);
  B.runTo(2);
  const I = Music._test.newest(), b0 = I.bar;
  assert.equal(Music.reward(), true);
  assert.deepEqual([...I.reward], [b0, b0 + 8]);
  B.runTo(2 + I.bd * 10);
  const E = Music._test.engine();
  const lp = E.lp.frequency.calls.filter(x => x[0] === 'tgt').map(x => x[1]);
  assert.ok(lp.includes(8500) && lp[lp.length - 1] === 5200, 'heller und wieder zurück');
});

test('Signatur nur mit Ton (auch wenn Musik aus ist), geht nicht übers Ducking', () => {
  const B = boot();
  const { Music, Store } = B;
  Store.data.settings.sound = false;
  assert.equal(Music.signature('w1'), false);
  Store.data.settings.sound = true;
  assert.equal(Music.playing, false);
  assert.equal(Music.signature('w1'), true);
  const E = Music._test.engine();
  assert.ok(E && !E.on, 'Kette steht, Musik bleibt aus');
  assert.equal(E.fade.gain.value, 0);
  assert.ok(E.sig.gain.calls.some(x => x[1] > 0), 'Signatur-Pegel');
  assert.equal(Music.signature('w9-kepler'), true);
});

test('Lautstärke und Ein/Aus werden gespeichert; Stop blendet aus und baut ab', () => {
  const B = boot();
  const { Music, Store, c } = B;
  assert.equal(Music.setVolume(.6), .6);
  assert.equal(Store.data.settings.musicVol, .6);
  assert.equal(Music.setVolume(7), 1);
  assert.equal(Music.setVolume(-1), 0);
  Music.setVolume(.35);
  Music.setEnabled(true);
  B.runTo(4);
  const E = Music._test.engine();
  Music.setVolume(.8);
  const vc = E.vol.gain.calls[E.vol.gain.calls.length - 1];
  assert.ok(Math.abs(vc[1] - Math.pow(.8, 1.7) * Music._test.MIX) < 1e-9);
  Music.setEnabled(false);
  assert.equal(Store.data.settings.music, false);
  assert.equal(Music.playing, false);
  const fc = E.fade.gain.calls[E.fade.gain.calls.length - 1];
  assert.deepEqual(fc.slice(0, 2), ['lin', 0]);
  assert.ok(Math.abs(fc[2] - c.currentTime - 1.5) < 1e-9, '1,5 s ausblenden');
  B.runTimeouts();
  assert.equal(Music._test.engine(), null, 'abgebaut');
  // Keep-Alive folgt playing
  Store.data.settings.sound = false;
  assert.equal(Music.start(), false, 'Musik aus → start tut nichts');
});

test('Keine Knoten-Lecks: Einzelstimmen trennen sich nach dem Ende, nach Stop ist alles getrennt', () => {
  const B = boot();
  const { Music, log, c, fireEnded } = B;
  Music.setEnabled(true);
  for (const id of ['w1', 'w9', 'w2', 'w5', 'w7']) {
    Music.theme(id);
    const stopAt = c.currentTime + 30;
    for (let t = c.currentTime; t < stopAt;) { t += 1; B.runTo(t); fireEnded(t - .01); }
  }
  const E = Music._test.engine();
  assert.ok(E.stats.played > 250, 'gespielt ' + E.stats.played);   // Seeds sind zufällig (Math.random): ≈ 450–650
  assert.ok(E.live <= Music._test.MAX_VOICES, 'lebende Einzelstimmen ' + E.live);
  Music.signature('w4');
  Music.setEnabled(false);
  B.runTo(c.currentTime + 3);
  B.runTimeouts();
  fireEnded(Infinity);
  const mine = log.nodes.slice(B.base);
  const open = mine.filter(n => n.links > 0 && !n.cut && n !== B.Sound.musicIn()); // musicIn gehört dem Kern und bleibt
  assert.equal(open.length, 0, `${open.length} von ${mine.length} Knoten hängen noch: ${[...new Set(open.map(n => n.kind))].join(', ')}`);
  assert.equal(E.live, 0);
  assert.ok(log.srcs.slice(0).every(s => s.t1 != null || s.done || s.t0 == null), 'jede gestartete Quelle hat ein Ende');
});

test('Höchstens 8 Stimmen gleichzeitig (Offline-Planung, jedes Thema, lebendig + Belohnung)', () => {
  const B = boot();
  for (const id of IDS) {
    const { c } = fakeAudio();
    const r = B.Music._render(c, c.createGain(), { theme: id, seconds: 180, mood: 'lively', reward: 4, seed: 9 });
    assert.ok(r.voices <= 8, `${id}: ${r.voices}`);
    assert.ok(r.played > 100, `${id}: ${r.played}`);
    assert.equal(r.late, 0);
    assert.ok(r.drops / r.played < .1, `${id}: ${r.drops} von ${r.played} verworfen`);
  }
});

test('API: playing nur, wenn hörbar (Lautstärke 0 = nicht hörbar), enabled = Einstellung, Musik-Box als Route #musik', () => {
  const B = boot();
  const { Music, Router } = B;
  assert.equal(typeof Router.screens.musik, 'function');
  for (const f of ['start', 'stop', 'setEnabled', 'setVolume', 'theme', 'mood', 'reward', 'signature', 'key', 'qn', 'alignDelay', 'score']) assert.equal(typeof Music[f], 'function', f);
  assert.equal(Music.enabled, false);
  Music.setEnabled(true);
  assert.equal(Music.enabled, true);
  assert.equal(Music.playing, true);
  Music.setVolume(0);
  assert.equal(Music.playing, false);
  Music.setVolume(.35);
  assert.equal(Music.playing, true);
  B.c.state = 'suspended';
  assert.equal(Music.playing, false, 'Kontext steht');
  B.c.state = 'running';
  const k = Music.key();
  assert.deepEqual([k.tonic, k.bpm, k.scale.length], [5, 70, 7]);
  assert.ok(B.events.includes('kk-music'), 'setEnabled feuert kk-music');
});

test('Rückfall-Start: erste Geste startet die Musik nur, wenn sie eingeschaltet und schon gefragt ist', () => {
  const B = boot();
  const { Music, Store } = B;
  const fire = type => { for (const f of B.listeners[type] || []) f({ type }); };
  Store.data.settings.music = true;                     // eingeschaltet, aber noch nicht gefragt → nichts
  fire('pointerdown');
  assert.equal(Music._test.state().started, false);
  Store.data.settings.musicAsked = true;
  fire('keydown');
  assert.equal(Music._test.state().started, true);
  assert.equal(Music.playing, true);
});
