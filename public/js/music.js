'use strict';
/* =====================================================================
   Musik-Engine „Papier & Pixel“ (Release 2.0). API: docs/release-2.0/API.md, Abschnitt 9.
   Generative Hintergrundmusik: Lo-fi/Ambient mit einer Prise Chiptune, 60–80 BPM, Dur und modal.

   1. Komposition (rein, deterministisch, in Node testbar): Thema × Seed × Takt → Noten-Ereignisse.
      Bausteine: Akkordfolgen-Pool, Bassfiguren, Flächen (Shell-Voicings), Arpeggien, sparsame Motive, Texturen.
      Jede Entscheidung kommt aus rnd(seed, Merkmal, Takt …): gleicher Seed → gleiche Musik, jeder Takt anders.
      Ebenen blenden über 8–16 Takte ein und aus (Präsenz-Kurven), Akkordfolgen wechseln alle 8 Takte.
   2. Klang (Web Audio): Flächen, Bass, Drone und Gleitstimme sind Dauer-Stimmen („Lanes“, je Thema fest),
      alles andere sind kurze Einzelstimmen, die sich am Ende selbst abmelden (onended → disconnect).
      Höchstens 8 Stimmen gleichzeitig (Lanes mitgezählt). Cembalo-Zupfer sind per Karplus-Strong vorgerechnet.
      Signalweg: Stimmen → Thema-Bus (Überblendung) → Mix → Ducking → Fade → Lautstärke → Hoch-/Tiefpass
      → Bandschwanken (modulierte Verzögerung = Detune-LFO für alle Stimmen) → trocken + Hall (Convolver mit
      generierter Impulsantwort) → Sound.musicIn() → gemeinsamer Kompressor. Die Welt-Signatur kommt hinter
      Ducking und Fade dazu (klingt auch, wenn die Musik aus ist).
   3. Laufzeit: Lookahead-Scheduler (setInterval 25 ms, 150 ms voraus), Themen mit 2 s Überblendung,
      Stimmung, Belohnung, Signatur, Prüfungsruhe, Pause im Hintergrund.
   4. Musik-Box (#musik): alle Themen probehören und abnehmen.
   ===================================================================== */
const Music = (() => {
  /* ---------------- Konstanten ---------------- */
  const LOOKAHEAD = .15, TICK_MS = 25, MAX_VOICES = 8;
  const FADE_IN = 3, FADE_OUT = 1.5, XFADE = 2;
  const DUCK = Math.pow(10, -8 / 20), DUCK_A = .03, DUCK_R = .4;
  const LP0 = 5200, LP_RW = 8500;  // Tiefpass der Musik, bei der Belohnung heller
  const ENERGY = { calm: 0, normal: 1, lively: 2 };
  const clampN = (x, a, b) => Math.min(b, Math.max(a, x));
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  const r3 = x => Math.round(x * 1000) / 1000;
  const mod = (a, n) => ((a % n) + n) % n;

  /** Modi: Stufen, Stufe mit vermindertem Dreiklang (meiden), Wendungsakkord am Abschnittsende */
  const MODES = {
    ionisch: { steps: [0, 2, 4, 5, 7, 9, 11], dim: 6, turn: 4 },
    lydisch: { steps: [0, 2, 4, 6, 7, 9, 11], dim: 3, turn: 1 },
    mixolydisch: { steps: [0, 2, 4, 5, 7, 9, 10], dim: 2, turn: 6 }
  };
  const PC = ['C', 'Des', 'D', 'Es', 'E', 'F', 'Fis', 'G', 'As', 'A', 'B', 'H'];
  /** Akkordfolgen als Stufen (0 = I). Kein verminderter Dreiklang. barock: zwei Akkorde pro Takt. */
  const PROG = {
    dur: [[0, 5, 3, 4], [0, 2, 5, 3], [3, 4, 2, 5], [0, 3, 5, 4], [1, 4, 0, 5], [0, 4, 5, 3], [5, 3, 0, 4], [3, 0, 1, 4], [0, 1, 3, 0], [3, 2, 1, 0], [0, 3, 0, 4], [5, 1, 4, 0]],
    lyd: [[0, 1, 0, 1], [0, 1, 6, 5], [0, 4, 1, 0], [5, 1, 0, 0], [0, 2, 1, 0], [0, 1, 2, 1], [5, 4, 1, 0], [0, 5, 1, 4]],
    mixo: [[0, 6, 3, 0], [0, 4, 6, 3], [0, 3, 6, 3], [5, 6, 0, 0], [0, 6, 5, 3], [3, 6, 0, 4], [0, 1, 6, 0], [3, 4, 6, 0]],
    barock: [[0, 4, 5, 2, 3, 0, 3, 4], [0, 3, 4, 0, 5, 1, 4, 0], [0, 5, 1, 4, 0, 3, 4, 0], [5, 1, 4, 0, 3, 0, 4, 0], [0, 4, 0, 3, 1, 4, 4, 0], [0, 2, 3, 0, 1, 4, 0, 0]]
  };
  /** Bassfiguren: [Schritt, Ton, Länge in Sechzehnteln]; r Grundton, f Quint, t Terz, o Oktave, a Annäherung an den nächsten Akkord */
  const BASS = [
    [[0, 'r', 16]],
    [[0, 'r', 8], [8, 'f', 8]],
    [[0, 'r', 4], [4, 'r', 4], [8, 'r', 4], [12, 'f', 4]],
    [[0, 'r', 6], [6, 'r', 2], [8, 'f', 8]],
    [[0, 'r', 12], [12, 'a', 4]],
    [[0, 'r', 10], [10, 'o', 2], [12, 'f', 4]],
    [[0, 'r', 4], [4, 't', 4], [8, 'f', 4], [12, 'a', 4]],
    [[0, 'r', 3], [3, 'r', 5], [10, 'f', 6]]
  ];
  /** Arpeggio-Figuren: Index in die Akkordtöne (zwei Oktaven) */
  const ARP = {
    up: (i, n) => i % n,
    down: (i, n) => n - 1 - (i % n),
    updown: (i, n) => { const p = Math.max(1, 2 * n - 2), k = i % p; return k < n ? k : p - k; },
    broken: (i, n) => [0, 2, 1, 3, 2, 4, 3, 5][i % 8] % n,
    skip: (i, n) => [0, 2, 4, 1, 3, 5][i % 6] % n,
    alberti: (i, n) => [0, 2, 1, 2][i % 4] % n,
    circle: (i, n) => { const m = Math.min(n, 6), p = 2 * m - 2, k = i % p; return k < m ? k : p - k; }
  };
  /** Tonumfang je Instrument (MIDI) */
  const RANGE = { pad: [48, 79], bass: [33, 50], drone: [29, 50], glide: [55, 86], keys: [55, 91], bell: [67, 100], box: [67, 100], harp: [43, 91], chip: [52, 91], glitter: [79, 105] };
  const LANE = { pad: 1, bass: 1, drone: 1, glide: 1 };
  const LAYERS = ['pad', 'bass', 'arp', 'motif', 'tex'];

  /**
   * Themen: gleiche Klangfamilie, eigene Färbung. tonic = Tonklasse (0 = C), sev = Anteil Septakkorde,
   * L = Ebenen [Wahrscheinlichkeit an, Mindest-Präsenz], bass = Figuren (einfach → bewegt), motif.notes = [Schritt, Stufe, Länge].
   */
  const THEMES = {
    karte: {
      name: 'Grundthema', tonic: 5, mode: 'ionisch', bpm: 70, swing: .1, sev: .55, prog: 'dur',
      padC: 62, padCut: 1500, padAtk: .8, L: { pad: [1, .65], bass: [.9, .55], arp: [.5, .4], motif: [.9, .6] },
      bass: [0, 1, 3, 4, 5, 7], arp: { inst: 'chip', base: 60, pats: ['up', 'updown', 'broken'] },
      motif: { inst: 'keys', p: .3, reg: 72, notes: [[0, 4, 4], [4, 2, 2], [6, 1, 2], [8, 2, 6]] }, tex: [], sparkle: 'keys'
    },
    w1: {
      name: 'Lichtwellen', tonic: 2, mode: 'lydisch', bpm: 76, swing: .05, sev: .35, prog: 'lyd',
      padC: 66, padCut: 2600, padAtk: 1.1, L: { pad: [1, .6], bass: [.75, .45], arp: [.85, .5], motif: [.8, .5], tex: [.6, .4] },
      bass: [0, 1, 4], arp: { inst: 'bell', base: 72, pats: ['up', 'skip', 'down'] },
      motif: { inst: 'bell', p: .28, reg: 79, notes: [[0, 4, 2], [2, 3, 2], [4, 4, 2], [6, 6, 6], [12, 4, 4]] }, tex: ['shimmer'], sparkle: 'bell'
    },
    w2: {
      name: 'Uhrwerk', tonic: 7, mode: 'ionisch', bpm: 72, swing: 0, sev: .3, prog: 'dur',
      padC: 62, padCut: 1400, padAtk: .7, L: { pad: [1, .6], bass: [.9, .6], arp: [.55, .4], motif: [.8, .5], tex: [1, .7] },
      bass: [2, 1, 2, 3], arp: { inst: 'chip', base: 62, pats: ['up', 'broken'] },
      motif: { inst: 'keys', p: .28, reg: 74, notes: [[0, 4, 1], [2, 4, 1], [4, 5, 1], [6, 4, 2], [8, 2, 4]] }, tex: ['clock'], sparkle: 'box'
    },
    w3: {
      name: 'Bahnfahrt', tonic: 4, mode: 'mixolydisch', bpm: 66, swing: .08, sev: .25, prog: 'mixo',
      padC: 64, padCut: 1900, padAtk: 1.6, L: { pad: [1, .7], bass: [.8, .5], arp: [.3, .4], motif: [.7, .5], tex: [.85, .5] },
      bass: [0, 4, 1, 7], arp: { inst: 'chip', base: 60, pats: ['up', 'down'] },
      motif: { inst: 'keys', p: .24, reg: 71, notes: [[0, 0, 4], [4, 4, 4], [8, 6, 8]] }, tex: ['train', 'blitz'], sparkle: 'glitter'
    },
    w4: {
      name: 'Spieluhr', tonic: 0, mode: 'ionisch', bpm: 78, swing: .14, sev: 0, prog: 'dur',
      padC: 62, padCut: 1600, padAtk: .7, L: { pad: [1, .6], bass: [.9, .6], arp: [.85, .5], motif: [.85, .6] },
      bass: [1, 3, 5, 7], arp: { inst: 'box', base: 72, pats: ['updown', 'broken', 'skip'] },
      motif: { inst: 'box', p: .36, reg: 79, notes: [[0, 4, 1], [1, 5, 1], [2, 4, 1], [3, 2, 1], [4, 0, 2], [8, 4, 2], [10, 7, 4]] }, tex: [], sparkle: 'box'
    },
    w5: {
      name: 'Wellen', tonic: 10, mode: 'ionisch', bpm: 68, swing: .1, sev: .5, prog: 'dur',
      padC: 62, padCut: 1100, padAtk: .9, padLfo: [.09, 650], L: { pad: [1, .65], bass: [.85, .5], arp: [.35, .4], motif: [.85, .6] },
      bass: [0, 1, 4, 3], arp: { inst: 'chip', base: 60, pats: ['up', 'updown'] },
      motif: { inst: 'glide', p: .34, reg: 70, notes: [[0, 2, 4], [4, 4, 4], [8, 3, 6], [14, 2, 2]] }, tex: [], sparkle: 'bell'
    },
    w6: {
      name: 'Dunkelkammer', tonic: 9, mode: 'mixolydisch', bpm: 64, swing: .1, sev: .6, prog: 'mixo',
      padC: 58, padCut: 800, padAtk: 1.2, keysCut: 1400, L: { pad: [1, .7], bass: [.85, .5], arp: [.4, .4], motif: [.75, .5], tex: [.6, .5] },
      bass: [0, 1, 3, 4], arp: { inst: 'keys', base: 57, pats: ['broken', 'up'] },
      motif: { inst: 'keys', p: .26, reg: 69, notes: [[0, 4, 2], [2, 6, 2], [4, 4, 4], [12, 3, 4]] }, tex: ['shutter'], sparkle: 'keys'
    },
    w7: {
      name: 'Sternenhimmel', tonic: 3, mode: 'lydisch', bpm: 60, swing: 0, sev: .4, prog: 'lyd', drone: true,
      padC: 65, padCut: 2100, padAtk: 2.2, L: { pad: [1, .7], bass: [1, .6], arp: [.2, .3], motif: [.6, .5], tex: [.95, .6] },
      bass: [], arp: { inst: 'bell', base: 72, pats: ['skip'] },
      motif: { inst: 'bell', p: .2, reg: 75, notes: [[0, 0, 6], [6, 4, 2], [8, 8, 8]] }, tex: ['stars'], sparkle: 'glitter'
    },
    w8: {
      name: 'Karussell', tonic: 8, mode: 'ionisch', bpm: 74, swing: 0, sev: .3, prog: 'dur', chipWave: 'triangle',
      padC: 63, padCut: 1500, padAtk: .8, L: { pad: [1, .6], bass: [.85, .55], arp: [1, .7], motif: [.65, .5] },
      bass: [1, 0, 5, 3], arp: { inst: 'chip', base: 63, pats: ['circle'] },
      motif: { inst: 'keys', p: .22, reg: 75, notes: [[0, 0, 2], [2, 2, 2], [4, 4, 2], [6, 2, 2], [8, 0, 4]] }, tex: [], sparkle: 'box'
    },
    w9: {
      name: 'Kepler', tonic: 2, mode: 'ionisch', bpm: 72, swing: 0, sev: 0, prog: 'barock', hr: 2,
      padC: 62, padCut: 1300, padAtk: .6, L: { pad: [1, .55], bass: [.9, .6], arp: [.85, .55], motif: [.8, .5] },
      bass: [2, 6, 1, 6], arp: { inst: 'harp', base: 62, pats: ['alberti', 'up'] },
      motif: { inst: 'harp', p: .32, reg: 74, notes: [[0, 0, 1], [1, 1, 1], [2, 2, 1], [3, 0, 1], [4, 4, 2], [6, 3, 2], [8, 2, 4]] }, tex: [], sparkle: 'harp'
    },
    /* Welt 10: Prüfungsraum. Ruhig und konzentriert: langsam, gedämpfte Flächen, sparsame Klavier-Brechungen, Motiv aus Welt-1-Glöckchen */
    w10: {
      name: 'Prüfungsraum', tonic: 1, mode: 'ionisch', bpm: 62, swing: 0, sev: .2, prog: 'dur',
      padC: 61, padCut: 950, padAtk: 1.4, keysCut: 1700, L: { pad: [1, .7], bass: [.8, .55], arp: [.45, .35], motif: [.7, .5] },
      bass: [0, 1, 3], arp: { inst: 'keys', base: 61, pats: ['alberti', 'broken'] },
      motif: { inst: 'bell', p: .2, reg: 77, notes: [[0, 2, 4], [4, 4, 4], [8, 3, 2], [10, 1, 6]] }, tex: [], sparkle: 'keys'
    }
  };
  const IDS = Object.keys(THEMES);
  for (const id of IDS) { const T = THEMES[id]; T.id = id; if (T.tex.length) T.L.tex = T.L.tex || [.8, .5]; }

  /* ---------------- Zufall (rein, deterministisch) ---------------- */
  const R = { PA: 1, PB: 2, PC: 3, TURN: 4, SEV: 5, VOI: 6, CEN: 7, PV: 8, BP: 9, BV: 10, BA: 11, AP: 12, AF: 13, AK: 14, AV: 15, AO: 16, MO: 17, MV: 18, MS: 19, MD: 20, MVV: 21, TX: 22, TV: 23, TN: 24, LEN: 25, ON: 26, LVL: 27, DR: 28, RW: 29 };
  function mix32(h) { h = Math.imul(h ^ (h >>> 16), 0x85ebca6b); h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35); return (h ^ (h >>> 16)) >>> 0; }
  /** Zahl in [0, 1) aus Seed, Merkmal und bis zu zwei Indizes – dieselben Eingaben, dieselbe Zahl */
  function rnd(seed, tag, a = 0, b = 0) {
    let h = mix32((seed >>> 0) ^ Math.imul(tag + 1, 0x9e3779b1));
    h = mix32(h ^ Math.imul((a | 0) + 0x632be5ab, 0x27d4eb2f));
    h = mix32(h ^ Math.imul((b | 0) + 0x165667b1, 0x85ebca77));
    return h / 4294967296;
  }

  /* ---------------- Theorie ---------------- */
  const steps = T => MODES[T.mode].steps;
  const pcOf = (T, deg) => (T.tonic + steps(T)[mod(deg, 7)]) % 12;
  /** Stufe (auch < 0 oder > 6) → MIDI, root = MIDI des Grundtons in der Bezugsoktave */
  const degMidi = (T, deg, root) => { const o = Math.floor(deg / 7); return root + 12 * o + steps(T)[deg - 7 * o]; };
  /** Grundton-MIDI ≤ ref */
  const rootBelow = (T, ref) => ref - mod(ref - T.tonic, 12);
  /** MIDI mit Tonklasse pc möglichst nah an ref */
  const near = (pc, ref) => { const d = mod(pc - ref, 12); return ref + (d > 6 ? d - 12 : d); };
  const barDur = T => 240 / T.bpm;
  const keyName = T => `${PC[T.tonic]}-${T.mode === 'ionisch' ? 'Dur' : T.mode[0].toUpperCase() + T.mode.slice(1)}`;
  /** Bass-Grundton der Stufe c (MIDI 33…47) */
  function bassRoot(T, c) { const m = 34 + mod(T.tonic - 10, 12) + steps(T)[mod(c, 7)]; return m > 47 ? m - 12 : m; }
  const ivl = (T, c, k) => mod(steps(T)[mod(c + k, 7)] - steps(T)[mod(c, 7)], 12); // Abstand Stufe c → c+k (Halbtöne)

  /* ---------------- Komposition ---------------- */
  /** Akkordfolge des Abschnitts (8 Takte); je 16 Takte eine neue Wahl, der zweite Abschnitt wiederholt oder wechselt */
  function progFor(T, seed, sec) {
    const pool = PROG[T.prog], per = sec >> 1;
    const a = Math.floor(rnd(seed, R.PA, per) * pool.length);
    if (!(sec & 1) || rnd(seed, R.PB, per) < .55) return pool[a];
    let i = Math.floor(rnd(seed, R.PC, per) * pool.length);
    if (i === a) i = (i + 1) % pool.length;
    return pool[i];
  }
  /** Akkordstufe in Takt b (half: zweite Takthälfte bei zwei Akkorden pro Takt) */
  function chordAt(T, seed, b, half = 0) {
    const hr = T.hr || 1, sec = Math.floor(b / 8), P = progFor(T, seed, sec);
    const k = (mod(b, 8) * hr + half) % P.length;
    if (mod(b, 8) === 7 && half === hr - 1 && rnd(seed, R.TURN, sec) < .3) return MODES[T.mode].turn;
    return P[k];
  }
  /** Präsenz einer Ebene in Takt b (0 = aus): Zielwerte alle L Takte (L ∈ 8, 12, 16), dazwischen weich überblendet */
  function presence(T, seed, layer, b) {
    const cfg = T.L[layer]; if (!cfg) return 0;
    const li = LAYERS.indexOf(layer);
    const L = [8, 12, 16][Math.floor(rnd(seed, R.LEN, li) * 3)];
    const k = Math.floor(b / L), f = (b - k * L) / L, s = f * f * (3 - 2 * f);
    const tgt = j => (rnd(seed, R.ON, li, j) < cfg[0] ? cfg[1] + (1 - cfg[1]) * rnd(seed, R.LVL, li, j) : 0);
    const v0 = tgt(k), v1 = tgt(k + 1);
    return v0 + (v1 - v0) * s;
  }
  /** Fläche: zwei Töne (Shell-Voicing: Terz + Septime, sonst Terz + Quinte; ohne Bass Grundton + Terz) nahe der Mitte */
  function padVoicing(T, seed, b, half, c, bassOn) {
    const sev = T.sev > 0 && rnd(seed, R.SEV, b, half) < T.sev && ivl(T, c + 2, 4) !== 6;
    const degs = !bassOn ? [c, c + 2] : sev ? [c + 2, c + 6] : [c + 2, c + 4];
    const C = T.padC + Math.round((rnd(seed, R.CEN, b >> 3) - .5) * 4);
    const cands = [];
    for (const [lo, hi] of [[degs[0], degs[1]], [degs[1], degs[0]]]) {
      const x = near(pcOf(T, lo), C - 3);
      const y = x + (mod(pcOf(T, hi) - x, 12) || 12);
      cands.push([x, y, Math.abs((x + y) / 2 - C)]);
    }
    cands.sort((p, q) => p[2] - q[2]);
    const v = cands[rnd(seed, R.VOI, b, half) < .3 ? 1 : 0];
    return [v[0], v[1]].map(m => clampOct(m, RANGE.pad));
  }
  const clampOct = (m, [lo, hi]) => { while (m < lo) m += 12; while (m > hi) m -= 12; return m; };
  /** Akkordtöne über zwei Oktaven ab base (für Arpeggien und Belohnung), im Tonumfang des Instruments */
  function chordList(T, c, base, inst, sev) {
    const degs = [c, c + 2, c + 4]; if (sev) degs.push(c + 6);
    const root = rootBelow(T, base), out = [];
    for (let k = 0; k < degs.length * 2; k++) out.push(degMidi(T, degs[k % degs.length] + 7 * Math.floor(k / degs.length), root));
    out.sort((a, b) => a - b);
    const [lo, hi] = RANGE[inst] || [40, 100];
    const inR = out.filter(m => m >= lo && m <= hi);
    return inR.length >= 2 ? inR : out.map(m => clampOct(m, [lo, hi])).sort((a, b) => a - b);
  }
  /** Stimmung → Pegelstufe (0 ruhig … 1 normal … 2 lebendig) */
  const lv = (e, a, b, c) => (e <= 1 ? a + (b - a) * e : b + (c - b) * (e - 1));

  /**
   * Ein Takt: Ereignisse { t (s ab Taktbeginn), bar, step (0–15), inst, midi, dur (s), vel, lane? }.
   * energy: 0 ruhig, 1 normal, 2 lebendig; rw: Takt der Belohnung (0–7) oder −1.
   */
  function barEvents(T, seed, b, energy = 1, rw = -1) {
    const e = clampN(+energy || 0, 0, 2), s16 = 60 / T.bpm / 4, out = [];
    const hr = T.hr || 1, seg = 16 / hr;
    const tAt = st => (st + (st % 2 ? T.swing || 0 : 0)) * s16;
    const add = (st, o) => { if (st < 0 || st > 15) return null; o.bar = b; o.step = st; o.t = r3(tAt(st)); o.dur = r3(o.dur); o.vel = r3(o.vel); out.push(o); return o; };
    const P = {}; for (const k of LAYERS) P[k] = presence(T, seed, k, b);
    const chords = []; for (let i = 0; i < hr; i++) chords.push(chordAt(T, seed, b, i));
    const half = st => Math.min(hr - 1, Math.floor(st / seg));
    const bassOn = P.bass > .08;
    // 1. Fläche: zwei Lanes, Akkordwechsel atmen
    for (let i = 0; i < hr; i++) {
      padVoicing(T, seed, b, i, chords[i], bassOn).forEach((m, lane) =>
        add(i * seg, { inst: 'pad', lane, midi: m, dur: seg * s16, vel: P.pad * (.86 + .14 * rnd(seed, R.PV, b, i * 2 + lane)) }));
    }
    // 2. Bass (Welt 7: tiefer Drone alle zwei Takte)
    if (T.drone) {
      if (bassOn && b % 2 === 0) {
        const c = rnd(seed, R.DR, b) < .6 ? 0 : chords[0];
        add(0, { inst: 'drone', lane: 'drone', midi: bassRoot(T, c), dur: 32 * s16, vel: P.bass });
      }
    } else if (bassOn && T.bass.length) {
      const n = Math.max(1, Math.round(T.bass.length * lv(e, .34, .67, 1)));
      const pat = BASS[T.bass[Math.floor(rnd(seed, R.BP, b) * n)]];
      for (const [st, tone0, len] of pat) {
        const hi = half(st), c = chords[hi];
        const tone = st % seg === 0 ? 'r' : tone0;
        const r = bassRoot(T, c);
        let m = r;
        if (tone === 'f') m = r + ivl(T, c, 4);
        else if (tone === 't') m = r + ivl(T, c, 2);
        else if (tone === 'o') m = r + 12;
        else if (tone === 'a') {
          const nc = hi < hr - 1 ? chords[hi + 1] : chordAt(T, seed, b + 1, 0);
          const nr = bassRoot(T, nc), down = rnd(seed, R.BA, b, st) < .5;
          m = nr + (down ? -mod(steps(T)[mod(nc, 7)] - steps(T)[mod(nc - 1, 7)], 12) : ivl(T, nc, 1));
        }
        m = clampOct(m, RANGE.bass);
        add(st, { inst: 'bass', lane: 'bass', midi: m, dur: len * s16 * .96, vel: P.bass * (st === 0 ? 1 : .8 + .12 * rnd(seed, R.BV, b, st)) });
      }
    }
    // 3. Arpeggio
    const pa = P.arp * lv(e, .5, 1, 1.1);
    if (T.arp && pa > .1) {
      const A = T.arp, pat = ARP[A.pats[Math.floor(rnd(seed, R.AP, b >> 1) * A.pats.length)]];
      const fast = e > 1.4 && rnd(seed, R.AF, b) < .5 * (e - 1);
      const keep = lv(e, .5, .78, .95), up = rnd(seed, R.AO, b >> 3) < .3 ? 12 : 0;
      const lists = chords.map((c, i) => chordList(T, c, A.base + up, A.inst, rnd(seed, R.SEV, b, i) < T.sev && ivl(T, c + 2, 4) !== 6));
      let i = 0;
      for (let st = 0; st < 16; st += fast ? 1 : 2) {
        const list = lists[half(st)], idx = pat(i++, list.length);
        if (rnd(seed, R.AK, b, st) >= keep) continue;
        add(st, { inst: A.inst, midi: list[idx], dur: (fast ? 1 : 2) * s16 * .9, vel: Math.min(1, pa) * (st % 4 === 0 ? 1 : .78) * (.85 + .15 * rnd(seed, R.AV, b, st)) });
      }
    }
    // 4. Motiv: sparsam, nie in zwei Takten hintereinander, an den Akkord angepasst und abgewandelt
    const pm = T.motif.p * lv(e, .55, 1, 1.3), has = x => rnd(seed, R.MO, x) < pm;
    if (P.motif > .15 && has(b) && !has(b - 1)) {
      const M = T.motif;
      let notes = M.notes.map(n => n.slice());
      const v = Math.floor(rnd(seed, R.MV, b) * 6);
      if (v === 3 && notes.length > 2) { const last = notes.pop(); notes[notes.length - 1][2] += last[2]; }
      if (v === 4) { const f0 = notes[0][1]; notes = notes.map(([s, d, l]) => [s, f0 - (d - f0), l]); }
      if (v === 5 && notes.length > 3) { notes = notes.slice(0, Math.ceil(notes.length / 2)); notes[notes.length - 1][2] *= 2; }
      const c = chords[0], set = [c, c + 2, c + 4].map(x => mod(x, 7));
      const shifts = [0, -1, 1, -2, 2, 3, -3].filter(s => set.includes(mod(notes[0][1] + s, 7)));
      const sh = shifts[rnd(seed, R.MS, b) < .35 && shifts.length > 1 ? 1 : 0] || 0;
      const lastStep = notes[notes.length - 1][0];
      const off = lastStep + 2 <= 15 && rnd(seed, R.MD, b) < .25 ? 2 : 0;
      const root = rootBelow(T, M.reg), [lo, hi] = RANGE[M.inst];
      let ms = notes.map(n => degMidi(T, n[1] + sh, root));
      while (Math.max(...ms) > hi) ms = ms.map(m => m - 12);
      while (Math.min(...ms) < lo) ms = ms.map(m => m + 12);
      notes.forEach((n, i) => add(n[0] + off, { inst: M.inst, lane: M.inst === 'glide' ? 'glide' : undefined, m: 1, midi: ms[i], dur: n[2] * s16 * .95, vel: P.motif * .9 * (i === 0 ? 1 : .85 + .15 * rnd(seed, R.MVV, b, i)) }));
    }
    // 5. Texturen der Welt
    const pt = P.tex * lv(e, .6, 1, 1.1), tk = lv(e, .55, .85, 1);
    if (pt > .08) for (const kind of T.tex) {
      if (kind === 'clock') {        // Uhr: tick-tack auf jeder Achtel, ruhig nur Viertel
        for (let st = 0; st < 16; st += 2) {
          if (st % 4 && rnd(seed, R.TX, b, st) >= tk) continue;
          add(st, { inst: 'hat', v: (st / 2) % 2, vel: Math.min(1, pt) * (st % 8 === 0 ? 1 : .72) });
          if (e > 1.4 && rnd(seed, R.TV, b, st) < .15) add(st + 1, { inst: 'hat', v: 0, vel: Math.min(1, pt) * .45 });
        }
      } else if (kind === 'train') { // Schienenstöße, sehr leise: da-dum … da-dum
        [[0, 1], [3, .7], [8, .9], [11, .65]].forEach(([st, a], i) => {
          if (i % 2 && rnd(seed, R.TX, b, st) >= tk) return;
          add(st, { inst: 'train', vel: Math.min(1, pt) * a });
        });
      } else if (kind === 'shutter') {
        if (rnd(seed, R.TX, b) < .35 * tk) add(rnd(seed, R.TV, b) < .5 ? 0 : 8, { inst: 'shutter', vel: Math.min(1, pt) });
      } else {                       // Glitzern: shimmer (W1), blitz (W3, selten, kurzer Lauf abwärts), stars (W7)
        const list = chordList(T, chords[0], 86, 'glitter', false);
        if (kind === 'blitz') {
          if (rnd(seed, R.TX, b) < .18 * tk) {
            const st = 2 * Math.floor(rnd(seed, R.TV, b) * 6);
            for (let k = 0; k < 3; k++) add(st + k, { inst: 'glitter', midi: list[list.length - 1 - k] || list[0], dur: s16, vel: Math.min(1, pt) * (.8 - k * .15) });
          }
        } else {
          const n = Math.floor(rnd(seed, R.TN, b) * (kind === 'stars' ? 3 : 2.4) * tk);
          for (let k = 0; k < n; k++) {
            const st = Math.floor(rnd(seed, R.TX, b, k) * 8) * 2 + (kind === 'stars' && k ? 1 : 0);
            add(st, { inst: 'glitter', midi: list[Math.floor(rnd(seed, R.TV, b, k) * list.length)], dur: s16, vel: Math.min(1, pt) * (.6 + .4 * rnd(seed, R.AV, b, 40 + k)) });
          }
        }
      }
    }
    // 6. Belohnung: 8 Takte eine zusätzliche helle Stimme (Lautstärke schwillt an und ab)
    if (rw >= 0 && rw < 8) {
      const f = [.5, .75, .9, 1, 1, .9, .75, .5][rw], inst = T.sparkle;
      const sts = b % 2 ? [2, 6, 10, 14] : [0, 6, 8, 12];
      sts.forEach((st, i) => {
        const list = chordList(T, chords[half(st)], 76, inst, false);
        const m = list[Math.min(list.length - 1, Math.floor(list.length / 2) + ((i + rw) % 3))];
        add(st, { inst, rw: 1, midi: m, dur: 2 * s16, vel: .55 * f });
      });
    }
    out.sort((a, b2) => a.t - b2.t);
    out.meta = { P, chords };
    return out;
  }

  const energyOf = m => (typeof m === 'number' ? clampN(m, 0, 2) : (ENERGY[m] != null ? ENERGY[m] : 1));
  /**
   * Reine Funktion: Noten-Ereignisse eines Themas über bars Takte (t in s ab Takt 0).
   * opts: { mood: 'calm'|'normal'|'lively' oder Zahl 0…2, reward: [ab, bis), loop: k (Prüfprobe: Inhalt wiederholt sich alle k Takte) }
   */
  function score(id, seed = 1, bars = 16, o = {}) {
    const T = THEMES[id]; if (!T) throw new Error('Unbekanntes Thema: ' + id);
    const e = energyOf(o.mood), bd = barDur(T), out = [];
    for (let b = 0; b < bars; b++) {
      const rw = o.reward && b >= o.reward[0] && b < o.reward[1] ? b - o.reward[0] : -1;
      for (const ev of barEvents(T, seed >>> 0, o.loop ? b % o.loop : b, e, rw)) {
        ev.bar = b; ev.t = Math.round((ev.t + b * bd) * 1e6) / 1e6; out.push(ev);
      }
    }
    return out;
  }
  /** Welt-Signatur: das Motiv des Themas über dem Grundakkord, höchstens 2 s (mit Ausklang) */
  function sigNotes(id) {
    const T = THEMES[id] || THEMES.karte, M = T.motif, s16 = 60 / T.bpm / 4 * .7;
    const inst = M.inst === 'glide' ? 'keys' : M.inst;
    const root = rootBelow(T, M.reg), [lo, hi] = RANGE[inst];
    let ms = M.notes.map(n => degMidi(T, n[1], root));
    while (Math.max(...ms) > hi) ms = ms.map(m => m - 12);
    while (Math.min(...ms) < lo) ms = ms.map(m => m + 12);
    const out = [];
    const chord = [0, 2, 4].map(d => clampOct(degMidi(T, d, rootBelow(T, 64)), [55, 76]));
    chord.forEach(m => out.push({ t: 0, inst: 'keys', midi: m, dur: .9, vel: .45 }));
    M.notes.forEach((n, i) => out.push({ t: r3(n[0] * s16), inst, midi: ms[i], dur: r3(Math.min(.5, n[2] * s16)), vel: i === M.notes.length - 1 ? .9 : .75 }));
    const lastEnd = Math.max(...out.map(e => e.t + e.dur));
    if (lastEnd > 1.4) { const k = 1.4 / lastEnd; for (const e of out) { e.t = r3(e.t * k); e.dur = r3(e.dur * k); } }
    return out;
  }
  /** C-Dur-Note → Tonart des Themas (gleiche Stufe, Oktavlage bleibt: höchstens 6 Halbtöne Abstand) */
  function qnFor(T, midi) {
    const m = Math.round(+midi);
    if (!Number.isFinite(m)) return midi;
    const DEG = [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6];
    const oct = Math.floor(m / 12), deg = DEG[mod(m, 12)];
    const shift = T.tonic > 5 ? T.tonic - 12 : T.tonic;
    return oct * 12 + shift + steps(T)[deg];
  }

  /* ---------------- Klang ---------------- */
  /** Pegel je Instrument (Spitze bei vel 1) und Priorität beim Stimmen-Limit */
  const LVL = { pad: .05, bass: .15, drone: .075, glide: .07, keys: .1, bell: .06, box: .075, harp: .14, chip: .035, glitter: .028, hat: .05, train: .06, shutter: .035 };
  const MIX = 1.25;  // Gesamtpegel der Musik (+2 dB), bei 35 % ≈ −29 dBFS RMS hinter dem Kompressor
  const volGain = v => Math.pow(clampN(Number.isFinite(+v) ? +v : .35, 0, 1), 1.7) * MIX;

  function lcg(s) { return () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296; }
  /** Hall: generierte Impulsantwort (Rauschen, RT60 ≈ 1,7 s, Ausklang wird dunkler), Energie je Kanal = 1 */
  function impulse(c) {
    const sr = c.sampleRate, len = Math.floor(sr * 1.8), buf = c.createBuffer(2, len, sr);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch), r = lcg(0x2545f491 + ch * 7919), pre = Math.floor(sr * (.011 + ch * .003));
      const dec = Math.exp(-1 / (.25 * sr));
      let env = 1, y = 0, a = .6, sum = 0;
      for (let i = 0; i < len; i++) {
        if ((i & 63) === 0) a = .06 + .54 * Math.exp(-i / (sr * .6));
        const x = i < pre ? 0 : (r() * 2 - 1) * env;
        if (i >= pre) env *= dec;
        y += a * (x - y); d[i] = y;
      }
      [[.017, .45], [.029, -.3], [.043, .22]].forEach(([t, g]) => { const i = Math.floor(sr * (t + ch * .004)); if (i < len) d[i] += g; });
      for (let i = 0; i < len; i++) sum += d[i] * d[i];
      const k = sum > 0 ? 1 / Math.sqrt(sum) : 1;
      for (let i = 0; i < len; i++) d[i] *= k;
    }
    return buf;
  }
  /** Papierknistern: gedämpftes Rauschen und vereinzelte Knackser (7,3 s, läuft als Schleife) */
  function crackleBuf(c) {
    const sr = 22050, len = Math.floor(sr * 7.3), buf = c.createBuffer(1, len, sr), d = buf.getChannelData(0), r = lcg(0x1234567);
    let y = 0;
    for (let i = 0; i < len; i++) { y += .25 * ((r() * 2 - 1) - y); d[i] = y * .012; }
    for (let i = 0; ;) {
      i += 1 + Math.floor(-Math.log(1 - r()) * sr / 6);
      if (i >= len) break;
      const a = (.08 + .5 * r() * r()) * (r() < .5 ? -1 : 1), L = 3 + Math.floor(r() * 18);
      for (let k = 0; k < L && i + k < len; k++) d[i + k] += a * Math.pow(.62, k) * (k % 2 ? -.6 : 1);
    }
    return buf;
  }
  function noiseBuf(c) {
    const n = Math.floor(c.sampleRate), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0), r = lcg(0xbadc0de);
    for (let i = 0; i < n; i++) d[i] = r() * 2 - 1;
    return buf;
  }
  /** Cembalo/Pizzicato: Karplus-Strong, je Ton einmal vorgerechnet; Feinstimmung über playbackRate */
  function ksBuf(E, midi) {
    if (E.ks[midi]) return E.ks[midi];
    const c = E.c, sr = Math.min(24000, c.sampleRate), f = hz(midi);
    const N = Math.max(2, Math.round(sr / f - .5)), f0 = sr / (N + .5), len = Math.floor(sr * 1.1);
    const buf = c.createBuffer(1, len, sr), d = buf.getChannelData(0), line = new Float32Array(N), r = lcg(midi * 2654435761);
    for (let i = 0; i < N; i++) line[i] = r() * 2 - 1;
    for (let i = N - 1; i > 0; i--) line[i] = .5 * (line[i] + line[i - 1]);
    const rho = Math.pow(.001, 1 / (.9 * f0));
    let j = 0, peak = 1e-6;
    for (let i = 0; i < len; i++) {
      const j2 = j + 1 === N ? 0 : j + 1, a = line[j];
      d[i] = a; if (Math.abs(a) > peak) peak = Math.abs(a);
      line[j] = rho * .5 * (a + line[j2]); j = j2;
    }
    const fade = Math.floor(sr * .03), k = .7 / peak;
    for (let i = 0; i < len; i++) d[i] *= k * (i > len - fade ? (len - i) / fade : 1);
    return (E.ks[midi] = { buf, rate: f / f0, len: len / sr / (f / f0) });
  }

  /**
   * Klangkette an einem Kontext aufbauen. out: Zielknoten (Sound.musicIn() oder beim Offline-Rendern dessen Gegenstück).
   * o: { fade (Startwert), vol (0…1), sig (Pegel Signatur), crackle (bool) }
   */
  function build(c, out, o = {}) {
    const E = { c, out, insts: [], voices: [], live: 0, on: false, ks: {}, nodes: [], srcs: [], duckPts: [[0, 1]], duckEnd: -Infinity,
      stats: { max: 0, drops: 0, steals: 0, late: 0, played: 0 }, trace: null };
    const g = v => { const n = c.createGain(); n.gain.value = v; E.nodes.push(n); return n; };
    const bq = (type, f, q) => { const n = c.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; E.nodes.push(n); return n; };
    E.mix = g(1); E.duck = g(1); E.fade = g(o.fade == null ? 0 : o.fade); E.vol = g(volGain(o.vol)); E.sig = g(o.sig == null ? 0 : o.sig); E.pre = g(1);
    // Anker für die Automation (Rampen brauchen ein Ereignis davor)
    E.duck.gain.setValueAtTime(1, c.currentTime); E.fade.gain.setValueAtTime(E.fade.gain.value, c.currentTime);
    E.hp = bq('highpass', 38, .5); E.lp = bq('lowpass', LP0, .4);
    E.mix.connect(E.duck); E.duck.connect(E.fade); E.fade.connect(E.vol); E.vol.connect(E.pre); E.sig.connect(E.pre);
    E.pre.connect(E.hp); E.hp.connect(E.lp);
    let tail = E.lp;
    const t0 = c.currentTime;
    if (c.createDelay) { // Bandschwanken: Verzögerung mit LFO → sanftes Detune aller Stimmen (≈ ±5 Cent, 0,43 Hz, dazu langsame Drift)
      E.wow = c.createDelay(.05); E.wow.delayTime.value = .012; E.nodes.push(E.wow);
      for (const [rate, depth] of [[.43, .0011], [.071, .0009]]) {
        const l = c.createOscillator(), lg = g(depth); l.type = 'sine'; l.frequency.value = rate;
        l.connect(lg); lg.connect(E.wow.delayTime); l.start(t0); E.srcs.push(l); E.nodes.push(l);
      }
      tail.connect(E.wow); tail = E.wow;
    }
    E.dry = g(.82); tail.connect(E.dry); E.dry.connect(out);
    if (c.createConvolver) {
      E.send = bq('highpass', 220, .5); E.conv = c.createConvolver(); E.conv.normalize = false; E.conv.buffer = impulse(c); E.nodes.push(E.conv);
      E.wet = g(.3); tail.connect(E.send); E.send.connect(E.conv); E.conv.connect(E.wet); E.wet.connect(out);
    }
    E.noise = noiseBuf(c);
    if (o.crackle !== false) {
      const s = c.createBufferSource(); s.buffer = crackleBuf(c); s.loop = true;
      const hp = bq('highpass', 700, .5), cg = g(.06);
      s.connect(hp); hp.connect(cg); cg.connect(E.mix); s.start(t0); E.srcs.push(s); E.nodes.push(s);
    }
    if (c.createPeriodicWave) { // warme Fläche: weiche Obertonreihe
      const im = new Float32Array([0, 1, .5, .3, .2, .14, .1, .07, .05, .035, .025, .018, .012]);
      try { E.warm = c.createPeriodicWave(new Float32Array(im.length), im); } catch (e) { E.warm = null; }
    }
    return E;
  }
  function dispose(E) {
    for (const s of E.srcs) { try { s.stop(); } catch (e) { /* schon aus */ } }
    for (const I of E.insts) killInst(I);
    for (const n of E.nodes) { try { n.disconnect(); } catch (e) { /* weg */ } }
    E.insts = []; E.voices = []; E.ks = {}; E.on = false;
  }
  function mkOsc(E, type, f, det = 0) {
    const o = E.c.createOscillator();
    if (type === 'warm') { if (E.warm && o.setPeriodicWave) o.setPeriodicWave(E.warm); else o.type = 'triangle'; } else o.type = type;
    o.frequency.value = f; if (det && o.detune) o.detune.value = det;
    return o;
  }
  /** Wert festhalten und ab t neu planen (cancelAndHoldAtTime, sonst aktueller Wert) */
  function hold(p, t) {
    if (p.cancelAndHoldAtTime) { try { p.cancelAndHoldAtTime(t); return; } catch (e) { /* weiter unten */ } }
    const v = p.value; p.cancelScheduledValues(t); p.setValueAtTime(v, t);
  }

  /* ---- Thema-Instanz: Bus, Flächen-Lanes, Bass/Drone, Gleitstimme ---- */
  function startInst(E, id, seed, origin, energy, fadeIn = 0) {
    const c = E.c, T = THEMES[id];
    const I = { id, T, seed: seed >>> 0, origin, bar: 0, qBar: 0, queue: [], qi: 0, bd: barDur(T), s16: 60 / T.bpm / 4,
      energy, target: energy, reward: null, stopAt: Infinity, lanes: [], nodes: [], srcs: [], loop: 0, meta: null };
    const g = v => { const n = c.createGain(); n.gain.value = v; I.nodes.push(n); return n; };
    const bq = (type, f, q) => { const n = c.createBiquadFilter(); n.type = type; n.frequency.value = f; n.Q.value = q; I.nodes.push(n); return n; };
    const pan = p => { if (!c.createStereoPanner) return I.bus; const n = c.createStereoPanner(); n.pan.value = p; n.connect(I.bus); I.nodes.push(n); return n; };
    const t0 = Math.max(c.currentTime, origin - .05);
    I.bus = g(fadeIn ? 0 : 1); I.bus.connect(E.mix);
    I.bus.gain.setValueAtTime(fadeIn ? 0 : 1, t0);
    if (fadeIn) I.bus.gain.linearRampToValueAtTime(1, t0 + fadeIn);
    I.pl = pan(-.4); I.pr = pan(.4);
    const osc = (type, f, det) => { const o = mkOsc(E, type, f, det); I.srcs.push(o); I.nodes.push(o); return o; };
    /** Lane: gs = Pegel-Knoten (gleiche Hüllkurve), osc = [Oszillator, Frequenzfaktor] */
    const lane = (kind, parts) => {
      const L = { kind, gs: [], osc: [] };
      for (const [dest, list, chan] of parts) {
        const lg = g(0);
        for (const [type, ratio, lvl, det] of list) {
          const o = osc(type, 110 * ratio, det);
          if (lvl === 1) o.connect(lg); else { const x = g(lvl); o.connect(x); x.connect(lg); }
          L.osc.push([o, ratio]);
        }
        if (chan != null) lg.connect(dest, 0, chan); else lg.connect(dest);
        L.gs.push(lg);
      }
      I.lanes.push(L);
      return L;
    };
    // Fläche: je Lane zwei verstimmte Oszillatoren, links und rechts (breit, schwebend)
    I.padLP = bq('lowpass', T.padCut, .6); I.padLP.connect(I.bus);
    if (T.padLfo) { // Welt 5: wellenförmige Filterbewegung
      const l = osc('sine', T.padLfo[0]), lg = g(T.padLfo[1]); l.connect(lg); lg.connect(I.padLP.frequency);
    }
    const merge = c.createChannelMerger ? c.createChannelMerger(2) : null;
    if (merge) { I.nodes.push(merge); merge.connect(I.padLP); }
    I.pad = [0, 1].map(() => lane('pad', merge
      ? [[merge, [['warm', 1, 1, -7]], 0], [merge, [['warm', 1, 1, 7]], 1]]
      : [[I.padLP, [['warm', 1, 1, -7], ['warm', 1, 1, 7]]]]));
    if (T.drone) I.drone = lane('drone', [[I.bus, [['sine', 1, 1, 0], ['triangle', 2, .12, 0], ['sine', 1.5, .18, 0]]]]);
    else {
      const blp = bq('lowpass', 520, .7); blp.connect(I.bus);
      I.bass = lane('bass', [[blp, [['sine', 1, 1, 0], ['triangle', 1, .3, 0]]]]);
    }
    if (T.motif.inst === 'glide') {
      const glp = bq('lowpass', 1900, .5); glp.connect(I.pl);
      I.glide = lane('glide', [[glp, [['triangle', 1, 1, 0], ['sine', 2, .2, 4]]]]);
    }
    for (const s of I.srcs) s.start(t0);
    E.insts.push(I);
    return I;
  }
  function killInst(I) {
    for (const s of I.srcs) { try { s.stop(); } catch (e) { /* schon aus */ } }
    for (const n of I.nodes) { try { n.disconnect(); } catch (e) { /* weg */ } }
    I.srcs = []; I.nodes = [];
  }
  /** Instanz ausblenden; danach enden ihre Oszillatoren und alle Knoten trennen sich (onended → disconnect) */
  function endInst(E, I, at, fade) {
    if (I.stopAt < Infinity) return;
    I.stopAt = at + fade;
    const p = I.bus.gain; hold(p, at); p.linearRampToValueAtTime(0, at + fade);
    const nodes = I.nodes;
    if (I.srcs.length) I.srcs[0].onended = () => { for (const n of nodes) { try { n.disconnect(); } catch (e) { /* weg */ } } };
    for (const s of I.srcs) { try { s.stop(at + fade + .1); } catch (e) { /* schon aus */ } }
  }

  /** Lane-Note: Frequenz setzen/gleiten, Hüllkurve über setTargetAtTime (Lanes klingen durch, nie hart) */
  function laneNote(L, at, f, dur, pk, o) {
    for (const [osc, r] of L.osc) {
      if (o.glide) osc.frequency.setTargetAtTime(f * r, at - (o.pre || 0), o.glide);
      else osc.frequency.setValueAtTime(f * r, at);
    }
    for (const lg of L.gs) {
      const p = lg.gain;
      if (o.dip) p.setTargetAtTime(0, at - o.dip, o.dip / 4);
      p.setTargetAtTime(pk, at, o.atk);
      if (o.dec) p.setTargetAtTime(pk * o.sus, at + o.dec, o.decT);
      p.setTargetAtTime(0, at + Math.max(.02, dur - (o.relAt || 0)), o.rel);
    }
  }
  /** Einzelstimme: baut den Klang, startet und stoppt ihn; am Ende trennen sich alle Knoten */
  function voice(E, T, ev, at, dest) {
    const c = E.c, f = hz(ev.midi || 60), pk = (LVL[ev.inst] || .04) * ev.vel;
    const nodes = [], srcs = [];
    const G = c.createGain(); G.gain.value = 0; nodes.push(G); G.connect(dest);
    const osc = (type, fr, det) => { const o = mkOsc(E, type, fr, det); srcs.push(o); nodes.push(o); return o; };
    const gn = v => { const n = c.createGain(); n.gain.value = v; nodes.push(n); return n; };
    const filt = (type, fr, q) => { const n = c.createBiquadFilter(); n.type = type; n.frequency.value = fr; n.Q.value = q; nodes.push(n); return n; };
    const noise = () => { const s = c.createBufferSource(); s.buffer = E.noise; srcs.push(s); nodes.push(s); return s; };
    const p = G.gain, d = ev.dur || .2;
    let end = at + d + .4, offset = 0;
    switch (ev.inst) {
      case 'keys': { // weiches E-Piano: Dreieck + Oktav-Sinus, Tiefpass schließt sich
        const lp = filt('lowpass', Math.min(T && T.keysCut || 3200, 900 + 2600 * ev.vel), .3);
        lp.frequency.setTargetAtTime(Math.min(lp.frequency.value, 500 + f * .6), at + .01, .35);
        const o1 = osc('triangle', f), o2 = osc('sine', f * 2, 3), g2 = gn(.22);
        o1.connect(lp); o2.connect(g2); g2.connect(lp); lp.connect(G);
        p.setValueAtTime(0, at); p.linearRampToValueAtTime(pk, at + .006); p.setTargetAtTime(pk * .3, at + .006, .45); p.setTargetAtTime(0, at + d, .1);
        end = at + d + .45; break;
      }
      case 'bell': { // Glas: FM mit unharmonischem Modulator
        const car = osc('sine', f), m = osc('sine', f * 3.5), mg = gn(f * 1.4);
        mg.gain.setValueAtTime(f * 1.4, at); mg.gain.setTargetAtTime(f * .1, at, .25);
        m.connect(mg); mg.connect(car.frequency); car.connect(G);
        p.setValueAtTime(0, at); p.linearRampToValueAtTime(pk, at + .003); p.setTargetAtTime(0, at + .003, .3); p.setTargetAtTime(0, at + d + .15, .08);
        end = at + d + .6; break;
      }
      case 'box': { // Spieluhr: Sinus + kurzer unharmonischer Zinken-Anschlag
        const o1 = osc('sine', f), o2 = osc('sine', f * 5.4), g2 = gn(.25);
        g2.gain.setValueAtTime(.25, at); g2.gain.setTargetAtTime(0, at, .04);
        o1.connect(G); o2.connect(g2); g2.connect(G);
        p.setValueAtTime(0, at); p.linearRampToValueAtTime(pk, at + .002); p.setTargetAtTime(0, at + .002, .28); p.setTargetAtTime(0, at + d + .1, .08);
        end = at + d + .5; break;
      }
      case 'chip': { // Prise Chiptune: Rechteck (W8 Dreieck), weich gefiltert
        const o = osc(T && T.chipWave || 'square', f), lp = filt('lowpass', 1700, .5);
        o.connect(lp); lp.connect(G);
        p.setValueAtTime(0, at); p.linearRampToValueAtTime(pk, at + .004); p.setTargetAtTime(pk * .5, at + .004, .07); p.setTargetAtTime(0, at + d, .05);
        end = at + d + .28; break;
      }
      case 'harp': { // Cembalo-Pizzicato (Karplus-Strong)
        const k = ksBuf(E, ev.midi), s = c.createBufferSource(); s.buffer = k.buf; s.playbackRate.value = k.rate;
        srcs.push(s); nodes.push(s); s.connect(G);
        const rel = at + Math.max(d, .25) + .15;
        p.setValueAtTime(pk, at); p.setTargetAtTime(0, rel, .1);
        end = Math.min(at + k.len, rel + .5); break;
      }
      case 'glitter': { // Sternfunkeln, Lichtglitzern
        const o1 = osc('sine', f), o2 = osc('sine', f * 2.01), g2 = gn(.3);
        o1.connect(G); o2.connect(g2); g2.connect(G);
        p.setValueAtTime(0, at); p.linearRampToValueAtTime(pk, at + .003); p.setTargetAtTime(0, at + .003, .09);
        end = at + .6; break;
      }
      case 'hat': { // Uhr: tick (hell) und tack (tiefer)
        const s = noise(), fl = ev.v ? filt('bandpass', 3800, 1.2) : filt('highpass', 7000, .7);
        s.connect(fl); fl.connect(G);
        p.setValueAtTime(pk, at); p.setTargetAtTime(0, at + .002, ev.v ? .018 : .012);
        end = at + .12; offset = ((ev.bar * 16 + ev.step) * .137) % .8; break;
      }
      case 'train': { // Schienenstoß, gedämpft
        const s = noise(), lp = filt('lowpass', 150, .8); s.connect(lp); lp.connect(G);
        p.setValueAtTime(pk, at); p.setTargetAtTime(0, at + .004, .07);
        end = at + .35; offset = ((ev.bar * 16 + ev.step) * .211) % .6; break;
      }
      case 'shutter': { // Kamera: zwei leise Klicks
        const s = noise(), bp = filt('bandpass', 2600, 1.5); s.connect(bp); bp.connect(G);
        p.setValueAtTime(pk, at); p.setTargetAtTime(0, at + .001, .008); p.setValueAtTime(pk * .6, at + .07); p.setTargetAtTime(0, at + .071, .01);
        end = at + .2; offset = ((ev.bar * 16) * .173) % .7; break;
      }
      default: { const o = osc('sine', f); o.connect(G); p.setValueAtTime(0, at); p.linearRampToValueAtTime(pk, at + .01); p.setTargetAtTime(0, at + d, .08); end = at + d + .4; }
    }
    for (const s of srcs) { if (s.buffer && offset) s.start(at, offset); else s.start(at); s.stop(end); }
    E.live++;
    srcs[0].onended = () => { for (const n of nodes) { try { n.disconnect(); } catch (e) { /* weg */ } } E.live--; };
    return { end, G, srcs };
  }
  const prioOf = ev => (ev.m || ev.rw ? 3 : (ev.inst === 'hat' || ev.inst === 'train' || ev.inst === 'shutter' || ev.inst === 'glitter') ? 1 : 2);
  const lanesAt = (E, at) => E.insts.reduce((s, I) => s + (at < I.stopAt + .1 ? I.lanes.length : 0), 0);
  /** Stimmen-Limit: höchstens MAX_VOICES (Lanes mitgezählt). Voll → leiseste Priorität stehlen oder verwerfen. */
  function admit(E, prio, at) {
    E.voices = E.voices.filter(v => v.end > at);
    const lanes = lanesAt(E, at);
    // so lange stehlen, bis Platz ist: beim Überblenden kommen die Lanes der neuen Instanz dazu,
    // dann liegt die Summe schon über dem Limit und eine einzelne gestohlene Stimme reicht nicht
    while (lanes + E.voices.length >= MAX_VOICES) {
      let k = -1;
      for (let i = 0; i < E.voices.length; i++) {
        const v = E.voices[i];
        if (v.prio < prio && (k < 0 || v.prio < E.voices[k].prio || (v.prio === E.voices[k].prio && v.end < E.voices[k].end))) k = i;
      }
      if (k < 0) { E.stats.drops++; return false; }
      const v = E.voices.splice(k, 1)[0]; E.stats.steals++;
      try { hold(v.G.gain, at); v.G.gain.setTargetAtTime(0, at, .012); for (const s of v.srcs) s.stop(at + .08); } catch (e) { /* weg */ }
    }
    return true;
  }
  function play(E, I, ev, at) {
    const T = I.T, f = hz(ev.midi);
    if (E.trace) E.trace(I, ev, at);
    E.stats.played++;
    if (ev.inst === 'pad') return laneNote(I.pad[ev.lane], at, f, ev.dur, LVL.pad * ev.vel, { glide: .025, pre: .03, atk: T.padAtk / 3, relAt: .12, rel: .5 });
    if (ev.inst === 'bass') return laneNote(I.bass, at, f, ev.dur, LVL.bass * ev.vel, { dip: .03, atk: .012, dec: .08, sus: .55, decT: .5, relAt: .03, rel: .06 });
    if (ev.inst === 'drone') return laneNote(I.drone, at, f, ev.dur, LVL.drone * ev.vel, { glide: .5, atk: 1.2, relAt: .6, rel: 1 });
    if (ev.inst === 'glide') return laneNote(I.glide, at, f, ev.dur, LVL.glide * ev.vel, { glide: .07, atk: .04, dec: .1, sus: .7, decT: .8, rel: .2 });
    const prio = prioOf(ev);
    if (!admit(E, prio, at)) return null;
    const side = ev.m ? I.pl : (ev.inst === T.arp.inst && !ev.rw) ? I.pr : [I.pl, I.bus, I.pr][(ev.bar * 16 + ev.step) % 3];
    const v = voice(E, T, ev, at, side);
    v.prio = prio; E.voices.push(v);
    E.stats.max = Math.max(E.stats.max, lanesAt(E, at) + E.voices.length);
    return v;
  }

  /* ---- Scheduler: plant alle Ereignisse bis now + LOOKAHEAD, jedes genau einmal ---- */
  function pump(E, I, now, horizon) {
    for (let guard = 0; guard < 4000; guard++) {
      if (I.qi >= I.queue.length) {
        const bs = I.origin + I.bar * I.bd;
        if (bs >= horizon || bs >= I.stopAt) return;
        I.energy += clampN(I.target - I.energy, -.5, .5);   // Stimmungswechsel gleitet über 2 Takte
        const rw = I.reward && I.bar >= I.reward[0] && I.bar < I.reward[1] ? I.bar - I.reward[0] : -1;
        I.queue = barEvents(I.T, I.seed, I.loop ? I.bar % I.loop : I.bar, I.energy, rw);
        I.meta = { bar: I.bar, P: I.queue.meta.P, chords: I.queue.meta.chords, energy: I.energy, rw };
        if (rw === 0 && I.stopAt === Infinity) E.lp.frequency.setTargetAtTime(LP_RW, bs, I.bd / 3);
        if (rw === 7 && I.stopAt === Infinity) E.lp.frequency.setTargetAtTime(LP0, bs + I.bd, I.bd / 2);
        I.qBar = I.bar; I.qi = 0; I.bar++;
        continue;
      }
      const ev = I.queue[I.qi], at = I.origin + I.qBar * I.bd + ev.t;
      if (at >= horizon) return;
      I.qi++;
      if (at >= I.stopAt) continue;
      if (I.stopAt < Infinity && !LANE[ev.inst]) continue;    // beim Ausblenden nur noch Fläche und Bass
      if (at < now - .05) { E.stats.late++; continue; }      // zu spät (Hänger): auslassen statt nachholen
      play(E, I, ev, Math.max(at, now));
    }
  }
  function tick(E, now) {
    const horizon = now + LOOKAHEAD;
    for (const I of E.insts.slice()) pump(E, I, now, horizon);
    E.insts = E.insts.filter(I => now < I.stopAt + .5);
    E.horizon = horizon;
  }
  /** Ducking: −8 dB, Attack 30 ms, halten, Release 400 ms; überlappende Anlässe verlängern das Halten */
  function duckAt(E, t0, dur) {
    const p = E.duck.gain, t1 = t0 + DUCK_A, end = Math.max(t1, t0 + dur, E.duckEnd);
    const v0 = duckValue(E, t0);
    // festhalten (cancelAndHold, sonst abbrechen) und immer neu verankern: ohne Anker begänne die Rampe bei Zeit 0
    if (p.cancelAndHoldAtTime) { try { p.cancelAndHoldAtTime(t0); } catch (e) { p.cancelScheduledValues(t0); } } else p.cancelScheduledValues(t0);
    p.setValueAtTime(v0, t0);
    p.linearRampToValueAtTime(DUCK, t1);
    p.setValueAtTime(DUCK, end);
    p.linearRampToValueAtTime(1, end + DUCK_R);
    E.duckPts = E.duckPts.filter(q => q[0] < t0 && q[0] > t0 - 5).concat([[t0, v0], [t1, DUCK], [end, DUCK], [end + DUCK_R, 1]]);
    E.duckEnd = end;
  }
  function duckValue(E, t) {
    const P = E.duckPts;
    if (!P.length || t <= P[0][0]) return P.length ? P[0][1] : 1;
    for (let i = 1; i < P.length; i++) if (t <= P[i][0]) { const [ta, va] = P[i - 1], [tb, vb] = P[i]; return tb > ta ? va + (vb - va) * (t - ta) / (tb - ta) : vb; }
    return P[P.length - 1][1];
  }
  function fadeTo(E, v, t, dur) { const p = E.fade.gain; hold(p, t); p.linearRampToValueAtTime(v, t + Math.max(.01, dur)); E.fadeTarget = v; }

  /* ---------------- Laufzeit ---------------- */
  let E = null;              // Engine am echten Kontext
  let cur = 'karte';         // gewünschtes Thema
  let moodName = 'normal';
  let started = false;       // Music.start() nach einer Geste
  let hidden = false;        // Tab im Hintergrund (Musik pausiert)
  let pausedAt = 0;
  let timer = 0, killT = 0;
  const S = () => (typeof Store !== 'undefined' ? Store.data.settings : {});
  const ctx = () => (typeof Sound !== 'undefined' && Sound.context ? Sound.context(true) : null);
  const examSilent = () => moodName === 'exam' && S().examQuiet !== false;
  const want = () => !!(S().music && started && !examSilent());
  const energyNow = () => (moodName === 'exam' ? 0 : energyOf(moodName));
  const sigLevel = () => Math.pow(typeof Sound !== 'undefined' ? Sound.volume : .8, 1.7) * 1.1;
  const newest = () => { if (!E) return null; for (let i = E.insts.length - 1; i >= 0; i--) if (E.insts[i].stopAt === Infinity) return E.insts[i]; return null; };
  const newSeed = () => (Math.floor(Math.random() * 4294967296) >>> 0) || 1;
  const emit = () => { if (typeof document !== 'undefined' && document.dispatchEvent && typeof CustomEvent !== 'undefined') document.dispatchEvent(new CustomEvent('kk-music')); };

  function ensure() {
    if (E) return E;
    const c = ctx(); if (!c || typeof Sound === 'undefined') return null;
    const out = Sound.musicIn(); if (!out) return null;
    E = build(c, out, { fade: 0, vol: S().musicVol, sig: sigLevel() });
    return E;
  }
  function startTimer() { if (!timer && E) timer = setInterval(() => { if (E) tick(E, E.c.currentTime); }, TICK_MS); }
  function stopTimer() { if (timer) { clearInterval(timer); timer = 0; } }
  function scheduleKill(sec) {
    clearTimeout(killT);
    killT = setTimeout(() => { killT = 0; if (E && !E.on && !want()) { stopTimer(); dispose(E); E = null; } }, sec * 1000);
  }
  /** Zustand herstellen: spielen (Einblenden) oder schweigen (Ausblenden, danach abbauen) */
  function update(fadeIn = FADE_IN, fadeOut = FADE_OUT) {
    if (want()) {
      if (!ensure()) return;
      clearTimeout(killT); killT = 0;
      if (E.on) return;
      const c = E.c, now = c.currentTime;
      if (c.state === 'suspended' && !(typeof document !== 'undefined' && document.hidden)) { try { c.resume().catch(() => {}); } catch (e) { /* egal */ } }
      E.on = true;
      for (const I of E.insts) endInst(E, I, now, .2);            // alte Reste: frisch beginnen
      startInst(E, cur, newSeed(), now + .1, energyNow(), 0);
      fadeTo(E, 1, now, fadeIn);
      hidden = typeof document !== 'undefined' && !!document.hidden;
      if (!hidden) { tick(E, now); startTimer(); } else pausedAt = now;
    } else if (E && E.on) {
      const now = E.c.currentTime;
      E.on = false; stopTimer();
      fadeTo(E, 0, now, fadeOut);
      for (const I of E.insts) endInst(E, I, now + fadeOut, .3);
      scheduleKill(fadeOut + 4);
    }
  }

  /* ---- öffentliche API ---- */
  function start() {
    if (!S().music) return false;
    started = true;
    update(FADE_IN);
    return !!(E && E.on);
  }
  function stop() { started = false; update(FADE_IN, FADE_OUT); return true; }
  function setEnabled(on) {
    const s = S(); s.music = !!on; s.musicAsked = true;
    if (typeof Store !== 'undefined') Store.save();
    if (on) start(); else update(FADE_IN, FADE_OUT);
    emit();
    return !!on;
  }
  function setVolume(v) {
    const s = S(); s.musicVol = clampN(Number.isFinite(+v) ? +v : .35, 0, 1);
    if (typeof Store !== 'undefined') Store.save();
    if (E) E.vol.gain.setTargetAtTime(volGain(s.musicVol), E.c.currentTime, .05);
    return s.musicVol;
  }
  /** Thema wählen: 'karte' oder 'w1'…'w9' (auch 'w3-comic' → 'w3'); läuft Musik, 2 s Überblendung */
  function theme(id) {
    if (id == null) return cur;
    const m = /^(w\d+)(?:$|-)/.exec(String(id));
    const next = THEMES[id] ? id : m ? m[1] : null;
    if (!next) return false;
    cur = next;
    const I = newest();
    if (E && E.on && I && I.id !== next) {
      const now = E.c.currentTime;
      endInst(E, I, now, XFADE);
      startInst(E, next, newSeed(), now + .05, energyNow(), XFADE);
      if (!hidden) tick(E, now);
    }
    return next;
  }
  /** Stimmung: calm (Comic, Lesen) · normal · lively (Simulation, Labor) · exam (Prüfungsruhe: ausblenden, sonst calm) */
  function mood(m) {
    if (m == null) return moodName;
    if (!(m in ENERGY) && m !== 'exam') return false;
    moodName = m;
    const e = energyNow();
    if (E) for (const I of E.insts) I.target = e;
    update(2, 2);
    return m;
  }
  /** Belohnung nach „Modus geschafft“: ab dem nächsten Takt 8 Takte Zusatzstimme und hellerer Klang */
  function reward() {
    const I = newest();
    if (!active() || !I) return false;
    if (I.reward && I.bar < I.reward[1]) return true;
    I.reward = [I.bar, I.bar + 8];
    return true;
  }
  /** Kurzer Jingle (≤ 2 s) aus dem Motiv des Welt-Themas – auch ohne Musik, aber nur mit Ton; ohne Ducking */
  function signature(wid) {
    if (typeof Sound === 'undefined' || !Sound.on) return false;
    const id = THEMES[wid] ? wid : (/^(w\d+)/.exec(String(wid)) || [])[1] || 'karte';
    if (!ensure()) return false;
    const c = E.c, now = c.currentTime;
    if (c.state === 'suspended' && !(typeof document !== 'undefined' && document.hidden)) { try { c.resume().catch(() => {}); } catch (e) { /* egal */ } }
    E.sig.gain.setTargetAtTime(sigLevel(), now, .01);
    let t0 = now + .03;
    if (active()) t0 += alignDelay(t0, .12);
    const T = THEMES[id];
    for (const ev of sigNotes(id)) voice(E, T, Object.assign({ bar: 0, step: 0 }, ev), t0 + ev.t, E.sig);
    if (!E.on) scheduleKill(6);
    return true;
  }
  /** Musik ist eingeschaltet und gestartet (auch während der Pause im Hintergrund): hält den Kontext wach */
  function active() { return !!(E && E.on && want()); }
  /** Musik ist gerade hörbar: aktiv, Kontext läuft, Seite sichtbar, Lautstärke > 0 (zählt z. B. Musikminuten) */
  function playing() {
    const v = S().musicVol;
    return active() && !hidden && E.c.state === 'running' && !(Number.isFinite(+v) && +v <= 0);
  }
  function key() {
    const T = THEMES[cur];
    return { tonic: T.tonic, scale: steps(T).slice(), bpm: T.bpm, mode: T.mode, name: keyName(T), theme: cur, title: T.name };
  }
  function qn(midi) { return qnFor(THEMES[cur], midi); }
  /** Sekunden von t0 bis zum nächsten Sechzehntel des laufenden Themas; liegt es weiter als max weg: 0 */
  function alignDelay(t0, max = .06) {
    const I = newest();
    if (!active() || !I || !Number.isFinite(+t0)) return 0;
    const ph = (t0 - I.origin) / I.s16, d = (Math.ceil(ph - 1e-6) - ph) * I.s16;
    if (d < 1e-4) return 0;
    return d <= max + 1e-9 ? d : 0;
  }

  /* ---- Verdrahtung mit dem Kern ---- */
  if (typeof Sound !== 'undefined') {
    if (Sound.setKeepAlive) Sound.setKeepAlive(() => active());
    Sound.onDuck = (t0, dur) => { if (E && E.on) duckAt(E, +t0, Math.max(.05, +dur || 0)); };
  }
  if (typeof document !== 'undefined' && document.addEventListener) {
    document.addEventListener('visibilitychange', () => {
      if (!E || !E.on) { hidden = !!document.hidden; return; }
      const now = E.c.currentTime;
      if (document.hidden && !hidden) {         // Pause: Rampe runter, Scheduler anhalten
        hidden = true; pausedAt = now; stopTimer(); fadeTo(E, 0, now, .25);
      } else if (!document.hidden && hidden) {  // weiter, wo die Musik war (Zeitachse um die Pause verschieben)
        hidden = false;
        if (E.c.state === 'suspended') { try { E.c.resume().catch(() => {}); } catch (e) { /* egal */ } }
        const dt = Math.max(0, now - pausedAt);
        for (const I of E.insts) { I.origin += dt; if (I.stopAt < Infinity) I.stopAt += dt; }
        fadeTo(E, 1, now, .8); tick(E, now); startTimer();
      }
    });
    // Rückfall: Wurde Music.start() noch nicht gerufen (Titel übersprungen), startet die erste Geste die Musik.
    const first = () => { if (!started && S().music && S().musicAsked) start(); };
    document.addEventListener('pointerdown', first, { capture: true, passive: true });
    document.addEventListener('keydown', first, { capture: true });
  }

  /** Offline-Rendern (Prüfskript): gleiche Kette an einem OfflineAudioContext, alle Ereignisse vorab geplant */
  function renderInto(c, out, o = {}) {
    const id = THEMES[o.theme] ? o.theme : 'karte', T = THEMES[id], secs = o.seconds || 60;
    const E2 = build(c, out, { fade: 1, vol: o.vol == null ? .35 : o.vol, sig: 0, crackle: o.crackle !== false });
    E2.on = true;
    const I = startInst(E2, id, o.seed == null ? 1 : o.seed, .05, energyOf(o.mood || 'normal'), 0);
    I.loop = o.loop || 0;
    if (o.reward != null) I.reward = [o.reward, o.reward + 8];
    for (const [t, d] of o.ducks || []) duckAt(E2, t, d);
    for (let t = 0; t < secs; t += .1) tick(E2, t);
    return { theme: id, key: keyName(T), bpm: T.bpm, barDur: barDur(T), bars: I.bar, voices: E2.stats.max, drops: E2.stats.drops, steals: E2.stats.steals, played: E2.stats.played, late: E2.stats.late, seed: I.seed };
  }

  /* ---------------- Musik-Box (#musik) ---------------- */
  const LABEL = id => (id === 'karte' ? 'Karte' : 'Welt ' + id.slice(1));
  const LAYER_NAME = { pad: 'Fläche', bass: 'Bass', arp: 'Arpeggio', motif: 'Motiv', tex: 'Textur' };
  if (typeof Router !== 'undefined' && Router.add) Router.add('musik', root => {
    const s = S();
    const click = () => { if (typeof Sound !== 'undefined') Sound.play('boxClick'); };
    const segs = [];
    const seg = (label, items, curFn, pick) => {
      const g = h('div', { class: 'seg', role: 'group', 'aria-label': label });
      items.forEach(([k, l]) => {
        const c = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(curFn() === k) }, l);
        c.addEventListener('click', () => { pick(k); sync(); });
        g.append(c);
      });
      g.sync = () => $$('.chip', g).forEach((c, i) => c.setAttribute('aria-pressed', String(curFn() === items[i][0])));
      segs.push(g);
      return g;
    };
    const sync = () => { segs.forEach(g => g.sync()); drawPlay(); draw(); };
    const msg = h('p', { class: 'muted', id: 'mb-msg', 'aria-live': 'polite' });
    const say = t => { msg.textContent = t; };
    const playBtn = h('button', { class: 'btn primary', type: 'button', id: 'mb-play' });
    const drawPlay = () => { const on = !!s.music; playBtn.textContent = on ? 'Musik ausschalten' : 'Musik einschalten'; playBtn.setAttribute('aria-pressed', String(on)); };
    playBtn.addEventListener('click', () => { click(); setEnabled(!s.music); sync(); });
    const themeSeg = seg('Thema', IDS.map(id => [id, `${LABEL(id)} · ${THEMES[id].name}`]), () => cur, id => {
      click(); theme(id); if (!s.music) setEnabled(true); say(`${LABEL(id)}: ${THEMES[id].name}, ${keyName(THEMES[id])}, ${THEMES[id].bpm} BPM.`);
    });
    const moodSeg = seg('Stimmung', [['calm', 'ruhig'], ['normal', 'normal'], ['lively', 'lebendig'], ['exam', 'Schularbeit']], () => moodName, m => {
      click(); mood(m);
      say(m === 'exam' ? (s.examQuiet !== false ? 'Schularbeit: Die Musik blendet aus (Prüfungsruhe).' : 'Schularbeit ohne Prüfungsruhe: Die Musik spielt ruhig weiter.') : '');
    });
    const quietSeg = seg('Prüfungsruhe', [[true, 'Prüfungsruhe an'], [false, 'Prüfungsruhe aus']], () => s.examQuiet !== false, v => {
      click(); s.examQuiet = v; if (typeof Store !== 'undefined') Store.save(); mood(moodName);
    });
    const rewardBtn = h('button', { class: 'btn', type: 'button', id: 'mb-reward' }, 'Belohnung');
    rewardBtn.addEventListener('click', () => { click(); say(reward() ? 'Belohnung: Ab dem nächsten Takt kommt für 8 Takte eine helle Stimme dazu.' : 'Die Belohnung hörst du nur, wenn Musik läuft.'); });
    const sigBtn = h('button', { class: 'btn', type: 'button', id: 'mb-sig' }, 'Welt-Signatur');
    sigBtn.addEventListener('click', () => { say(signature(cur) ? `Signatur von ${LABEL(cur)} (${THEMES[cur].name}).` : 'Die Signatur ist ein Klang: Schalte zuerst den Ton ein (Lautsprecher oben).'); });
    const duckBtn = h('button', { class: 'btn', type: 'button', id: 'mb-duck' }, 'Ducking-Probe');
    duckBtn.addEventListener('click', () => {
      if (typeof Sound === 'undefined' || !Sound.on) { say('Ducking hörst du nur mit Ton (Lautsprecher oben).'); return; }
      Sound.play('right', { force: true }); say('Während des Klangs wird die Musik um 8 dB leiser.');
    });
    const volOut = h('span', { class: 'val' }, Math.round((s.musicVol != null ? s.musicVol : .35) * 100) + ' %');
    const vol = h('input', { type: 'range', id: 'mb-vol', min: 0, max: 100, step: 5, value: Math.round((s.musicVol != null ? s.musicVol : .35) * 100), 'aria-label': 'Musik-Lautstärke' });
    vol.addEventListener('input', () => { setVolume(vol.value / 100); volOut.textContent = vol.value + ' %'; });
    const status = h('p', { class: 'pixel', id: 'mb-status' });
    const layers = h('div', { class: 'stack-s', id: 'mb-layers' });
    const bar = v => h('span', { style: { display: 'inline-block', width: '120px', height: '10px', border: '1px solid var(--pencil)', verticalAlign: 'middle' } },
      h('span', { style: { display: 'block', height: '100%', width: Math.round(clampN(v, 0, 1) * 100) + '%', background: 'var(--ink)' } }));
    function draw() {
      const T = THEMES[cur], I = newest();
      const parts = [LABEL(cur), T.name, keyName(T), `${T.bpm} BPM`];
      if (I && active()) {
        const el = Math.max(0, E.c.currentTime - I.origin), b = Math.floor(el / I.bd);
        parts.push(`Takt ${b + 1}, Schlag ${Math.floor((el - b * I.bd) / (I.bd / 4)) + 1}`, `Stimmen ${Math.min(MAX_VOICES, lanesAt(E, E.c.currentTime) + E.voices.filter(v => v.end > E.c.currentTime).length)}/${MAX_VOICES}`);
      } else parts.push(hidden ? 'pausiert (Hintergrund)' : examSilent() && s.music ? 'Prüfungsruhe' : 'steht');
      status.innerHTML = '';                                   // Teile brechen nie in sich um („C-Dur“, „78 BPM“)
      parts.forEach((t, i) => { if (i) status.append(' · '); status.append(h('span', { style: { whiteSpace: 'nowrap' } }, t)); });
      layers.innerHTML = '';
      const P = I && I.meta && active() ? I.meta.P : null;
      for (const k of LAYERS) {
        if (!T.L[k]) continue;
        layers.append(h('div', { class: 'row', style: { gap: '8px' } }, h('span', { style: { minWidth: '6.5em' } }, LAYER_NAME[k]), bar(P ? P[k] : 0)));
      }
      if (I && I.meta && I.meta.rw >= 0 && active()) layers.append(h('div', { class: 'row' }, h('span', { class: 'pixel' }, `Belohnung: Takt ${I.meta.rw + 1} von 8`)));
    }
    const onEv = () => sync();
    document.addEventListener('kk-music', onEv);
    document.addEventListener('kk-sound', onEv);
    const t = setInterval(draw, 250);
    root.append(topbar({ title: 'Musik-Box', sub: 'Alle Themen probehören', back: 'info', backLabel: 'Info' }));
    root.append(h('div', { class: 'stack' },
      h('section', { class: 'sheet lined stack' },
        h('h2', {}, 'Musik-Box'),
        h('p', {}, 'Hier hörst du die Hintergrundmusik jeder Welt. Sie wird beim Spielen laufend neu zusammengesetzt und wiederholt sich nie genau.'),
        h('div', { class: 'row' }, playBtn),
        status,
        h('div', { class: 'stack-s' }, h('span', { class: 'pixel' }, 'Thema'), themeSeg),
        h('div', { class: 'stack-s' }, h('span', { class: 'pixel' }, 'Stimmung'), moodSeg,
          h('p', { class: 'muted' }, 'Ruhig: Comics und Lesetexte. Lebendig: Simulationen und Labore. Schularbeit: Prüfungsruhe.')),
        h('div', { class: 'stack-s' }, h('span', { class: 'pixel' }, 'Probieren'), h('div', { class: 'row' }, rewardBtn, sigBtn, duckBtn), msg),
        h('div', { class: 'slider' }, h('label', { class: 'lab', for: 'mb-vol' }, h('span', {}, 'Musik-Lautstärke'), volOut), vol),
        h('div', { class: 'stack-s' }, h('span', { class: 'pixel' }, 'Schularbeit'), quietSeg)
      ),
      h('section', { class: 'sheet lined stack-s' }, h('h2', {}, 'Was gerade spielt'), layers,
        h('p', { class: 'muted' }, 'Die Balken zeigen, wie präsent jede Ebene im aktuellen Takt ist. Ebenen blenden über 8 bis 16 Takte ein und aus.'))
    ));
    sync();
    return () => { clearInterval(t); document.removeEventListener('kk-music', onEv); document.removeEventListener('kk-sound', onEv); };
  });

  return {
    start, stop, setEnabled, setVolume, theme, mood, reward, signature, key, qn, alignDelay, score,
    get playing() { return playing(); },
    get enabled() { return !!S().music; },
    get current() { return cur; },
    THEMES, IDS,
    /** Offline-Rendern für scripts/music-check.cjs */
    _render: renderInto,
    // für Tests: Bausteine und Zustand
    _test: {
      barEvents: (id, seed, b, e, rw) => barEvents(THEMES[id], seed >>> 0, b, e, rw), presence: (id, seed, layer, b) => presence(THEMES[id], seed >>> 0, layer, b),
      chordAt: (id, seed, b, half) => chordAt(THEMES[id], seed >>> 0, b, half), sigNotes, qnFor: (id, m) => qnFor(THEMES[id], m), RANGE, MODES, LVL,
      LOOKAHEAD, TICK_MS, MAX_VOICES, DUCK, DUCK_A, DUCK_R, XFADE, FADE_IN, MIX,
      engine: () => E, newest, build, startInst, tick: now => E && tick(E, now == null ? E.c.currentTime : now), duckAt, duckValue,
      state: () => ({ started, hidden, moodName, cur, timer: !!timer, kill: !!killT, on: !!(E && E.on) })
    }
  };
})();
