'use strict';
/* Frame-Animationen: Gruppe karo (Pixel-Art-Agent). Format siehe docs/release-2.0/API.md, Abschnitt 3.
   Karo = Spielfigur der Lernenden: Oberstufe, rot-weiß kariertes Hemd (Karopapier), Rucksack, Bleistift hinterm Ohr.
   Basis 14×18 (neu gesetzt, überschreibt den Platzhalter aus sprites.js), Kontur kommt automatisch.
   Frames entstehen aus Kopf/Rumpf-Teil + Beine (comp) und kleinen Pixel-Änderungen (Pix.set). */
Object.assign(SPR, {
  karo: [
    '....NNNNNN....',
    '..NNNnnNNNNN..',
    '.NNNNNNNNnNNN.',
    '.NNNssNNssNNr.',
    '.NNssssssssNy.',
    '.NsskssssksSy.',
    '.NsskssssksSN.',
    '..ssssSSssss..',
    '...sssRRsss...',
    '.....SssS.....',
    'Yrwrwrwrwrwrr' + 'Y',
    'Yrrwrwrwrwrwr' + 'Y',
    'Ysrwrwrwrwrws' + 'Y',
    'Ysrwrwrwrwrws' + 'Y',
    '..wrwrwrwrwr..',
    '..bbbbbbbbbb..',
    '..bbbb..bbbb..',
    '.wwwww..wwwww.'
  ]
});

SpriteAnim.define('karo', () => {
  const W = 14, H = 18;
  const B = Pix.rows('karo');
  const U = B.slice(0, 15);                       // Kopf + Rumpf (Zeilen 0–14), Beine kommen extra
  const at = (pts, c) => pts.map(([x, y]) => [x, y, c]);
  const P = '..bbbbbbbbbb..';

  /* ---------- Beine; Zeilenzahl = 3 − dy des Oberkörpers ---------- */
  const flip = a => a.map(r => r.split('').reverse().join(''));
  const liftL = [P, '.wwwww..bbbb..', '........wwwww.'];
  const L = {
    stand: [P, '..bbbb..bbbb..', '.wwwww..wwwww.'],
    liftL, liftR: flip(liftL),
    c2: ['.bbbbbbbbbbbb.', 'wwwww....wwwww'],     // gestaucht (dy 1), Beine breit
    c2s: ['..bbbbbbbbbb..', '.wwwww..wwwww.'],    // gestaucht, Beine eng
    long: ['...bbbbbbbb...', '...bbbbbbbb...', '...wwwwwwww...'],
    tuck: [P, '.wwwww..wwwww.', '..............'],
    kick: [P, '..bbbb..bbbbb.', '.wwwww.....www'],
    back: [P, '..bbbb..bbbb..', 'wwwww....wwwww']
  };
  /* Oberkörper u um (dx, dy) versetzt, Beine l darunter; ops danach */
  const comp = (u, l, dy = 0, dx = 0, ops = []) => {
    let f = Pix.blank(W, H);
    f = Pix.paste(f, l, 0, 15 + dy);
    f = Pix.paste(f, u, dx, dy);
    return ops.length ? Pix.set(f, ops) : f;
  };
  /* Kopf 1 px tiefer (Atmen, Nicken): Kinn überdeckt den Hals */
  const nodU = u => Pix.paste(Pix.paste(Pix.blank(W, 15), u.slice(9), 0, 9), u.slice(0, 9), 0, 1);
  const F = (ops = [], l = L.stand, o = {}) => {
    let u = ops.length ? Pix.set(U, ops) : U;
    if (o.nod) u = nodU(u);
    return comp(u, l, o.dy || 0, o.dx || 0, o.post || []);
  };

  /* ---------- Gesicht (Vorderansicht): Augen x 4 / 9, Zeilen 5–6; Mund Zeile 8 ---------- */
  const eyes = (a, b) => [...at([[4, 5], [9, 5]], a), ...at([[4, 6], [9, 6]], b)];
  const eyesHalf = eyes('S', 'k');
  const eyesShut = eyes('s', 'N');
  const eyesUp = eyes('k', 's');
  const eyesHappy = [...eyes('k', 's'), ...at([[3, 6], [5, 6], [8, 6], [10, 6]], 'k')];   // ^ ^
  const eyesBig = [...at([[3, 5], [5, 5], [8, 5], [10, 5], [3, 6], [5, 6], [8, 6], [10, 6]], 'w'), ...eyes('k', 'k')];
  const eyesLeft = [...at([[4, 5], [4, 6], [9, 5], [9, 6]], 'w'), ...at([[3, 5], [3, 6], [8, 5], [8, 6]], 'k')];
  const mClosed = at([[6, 8], [7, 8]], 'R');
  const mO = [...at([[5, 8], [8, 8]], 'R'), ...at([[6, 8], [7, 8]], 'k')];
  const mWide = [...at([[5, 8], [8, 8]], 'k'), ...at([[6, 8], [7, 8]], 'R')];
  const mGrin = [...at([[4, 8], [9, 8]], 'R'), ...at([[5, 8], [8, 8]], 'w'), ...at([[6, 8], [7, 8]], 'R')];
  const mSide = [...at([[6, 8]], 's'), ...at([[7, 8], [8, 8]], 'R')];
  const hairUp = [...at([[2, 0], [4, 0], [9, 0], [11, 0], [3, 1], [10, 1]], 'N')];

  /* ---------- Arme (Vorderansicht): Ärmel x 1 / 12, Rucksack bleibt an x 0 / 13 ---------- */
  const clrL = at([[1, 10], [1, 11], [1, 12], [1, 13]], '.');
  const clrR = at([[12, 10], [12, 11], [12, 12], [12, 13]], '.');
  const upL = [...clrL, ...at([[1, 10], [0, 9], [0, 8]], 'r'), ...at([[0, 7], [0, 6], [0, 5]], 's')];
  const upR = [...clrR, ...at([[12, 10], [13, 9], [13, 8]], 'r'), ...at([[13, 7], [13, 6], [13, 5]], 's')];
  const hiL = [...clrL, ...at([[1, 10], [1, 9]], 'r'), ...at([[1, 8], [1, 7]], 's')];
  const hiR = [...clrR, ...at([[12, 10], [12, 9]], 'r'), ...at([[12, 8], [12, 7]], 's')];
  const outL = [...clrL, ...at([[1, 10]], 'r'), ...at([[0, 11]], 'r'), ...at([[0, 12]], 's')];
  const outR = [...clrR, ...at([[12, 10]], 'r'), ...at([[13, 11]], 'r'), ...at([[13, 12]], 's')];
  const halfR = [...clrR, ...at([[12, 10], [13, 10]], 'r'), ...at([[13, 9]], 's')];
  const shortL = at([[1, 13]], '.');                       // Arm vor: Unterarm verkürzt
  const longR = at([[12, 14]], 's');                       // Arm zurück: länger
  const shortR = at([[12, 13]], '.');
  const longL = at([[1, 14]], 's');
  const chinR = [...clrR, ...at([[12, 10], [12, 9]], 'r'), ...at([[12, 8], [11, 8], [11, 9]], 's'), ...at([[10, 9]], 'S')];
  const waveA = [...clrR, ...at([[12, 10], [13, 9]], 'r'), ...at([[13, 8], [13, 7], [13, 6]], 's')];
  const waveB = [...clrR, ...at([[12, 10], [12, 9]], 'r'), ...at([[12, 8], [12, 7], [13, 7], [13, 8]], 's')];

  /* ======================= Vorderansicht ======================= */
  const idle0 = F();
  const idle1 = F([], L.stand, { nod: true });
  const talk = [F(mClosed), F(mO), F(mWide, L.stand, { nod: true }), F(mO), F(mClosed), F(mWide), F(mO, L.stand, { nod: true }), F(mClosed)];

  // Gehen: Kontakt (1 px tiefer, Beine breit) – Passieren (Fuß hoch) – Stand
  const walkF = [
    F([...shortL, ...longR], L.c2, { dy: 1 }),
    F([], L.liftL),
    F([], L.stand),
    F([...shortR, ...longL], L.c2, { dy: 1 }),
    F([], L.liftR),
    F([], L.stand)
  ];

  /* ======================= Rückansicht ======================= */
  const BK = [
    '....NNNNNN....',
    '..NNNnnNNNNN..',
    '.NNNNNNNNnNNN.',
    '.rNNNNNNNNNNN.',
    '.yNNNNnNNNNNN.',
    '.yNsNNNNNNsNN.',
    '.NNsNNNNNNsNN.',
    '..NNNNNNNNNN..',
    '...NNNNNNNN...',
    '.....SssS.....',
    '.rwoooooooowr.',
    '.rrYYYYYYYYrr.',
    '.swYnnnnnnYws.',
    '.srYnnnnnnYrs.',
    '..wrYYYYYYrw..'
  ];
  const FB = (ops = [], l = L.stand, o = {}) => {
    let u = ops.length ? Pix.set(BK, ops) : BK;
    if (o.nod) u = nodU(u);
    return comp(u, l, o.dy || 0, o.dx || 0);
  };
  const bShortL = at([[1, 13]], '.'), bLongR = at([[12, 14]], 's');
  const bShortR = at([[12, 13]], '.'), bLongL = at([[1, 14]], 's');
  const walkB = [
    FB([...bShortL, ...bLongR], L.c2, { dy: 1 }),
    FB([], L.liftL),
    FB([], L.stand),
    FB([...bShortR, ...bLongL], L.c2, { dy: 1 }),
    FB([], L.liftR),
    FB([], L.stand)
  ];
  const idleB = [FB(), FB([], L.stand, { nod: true })];

  /* ======================= Seitenansicht (nach rechts) ======================= */
  const SD = [
    '....NNNNNN....',
    '..NNNnnNNNNN..',
    '.NNNNrNNNnNNN.',
    '.NNNNyNNNNssN.',
    '.NNNNyNNNsssN.',
    '.NNNNsNNsskss.',
    '.NNNNSNNsskssS',
    '..NNNNNsssss..',
    '....NNNsssRs..',
    '......SSs.....',
    '..YYwrwrwr....',
    '..YYrwrwrw....',
    '..YYwrwrwr....',
    '..YYrwrwrw....',
    '....wrwrwr....'
  ];
  const sArm = k => {
    if (k === 1) return [...at([[7, 10], [8, 11]], 'r'), ...at([[9, 12], [9, 13]], 's')];       // Arm vor
    if (k === 2) return [...at([[6, 10], [6, 11]], 'r'), ...at([[5, 12], [5, 13]], 's')];       // Arm zurück
    return [...at([[7, 10], [7, 11]], 'r'), ...at([[7, 12], [7, 13]], 's')];
  };
  const SL = {
    stand: ['....bbbbbb....', '....bbbbbb....', '....wwwwwww...'],
    c2: ['..bbbbbbbbbb..', '.WWWWW..wwwww.'],
    c2b: ['..bbbbbbbbbb..', '.wwwww..WWWWW.'],
    passA: ['....bbbbbb....', '..bbbbbbbb....', '.WWWW....wwww..'.slice(0, 14)],
    passB: ['....bbbbbb....', '....bbbbbbbb..', '..WWWWWW.wwww.'.slice(0, 14)]
  };
  const FS = (arm, l, o = {}) => {
    let u = Pix.set(SD, sArm(arm));
    if (o.nod) u = nodU(u);
    return comp(u, l, o.dy || 0, 0);
  };
  const walkS = [
    FS(2, SL.c2, { dy: 1 }),
    FS(0, SL.passA),
    FS(0, SL.stand),
    FS(1, SL.c2b, { dy: 1 }),
    FS(0, SL.passB),
    FS(0, SL.stand)
  ];
  const idleS = [FS(0, SL.stand), FS(0, SL.stand, { nod: true })];

  /* ======================= Sprung ======================= */
  const armsBack = [...at([[1, 13]], 'S'), ...at([[12, 13]], 'S')];
  const jump = [
    F([...mClosed], L.c2s, { dy: 1 }),
    F([...eyesUp, ...mClosed, ...upL, ...upR], L.long),
    F([...eyesHappy, ...mO, ...upL, ...upR], L.tuck),
    F([...eyesHappy, ...mO, ...upL, ...upR, ...hairUp], L.kick),
    F([...mClosed], L.c2s, { dy: 1 }),
    F([...mClosed], L.stand),
  ];
  void armsBack;

  /* ======================= Staunen ======================= */
  const amazed = [
    F([...eyesBig, ...mO]),
    F([...eyesBig, ...mWide, ...hairUp, ...outL, ...outR], L.stand),
    F([...eyesBig, ...mWide, ...hairUp, ...outL, ...outR], L.c2s, { dy: 1 }),
    F([...eyesBig, ...mO, ...hairUp, ...outL, ...outR]),
    F([...eyesBig, ...mO])
  ];

  /* ======================= Grübeln ======================= */
  const ponder = [
    F([...halfR, ...eyesUp]),
    F([...chinR, ...eyesUp, ...mClosed]),
    F([...chinR, ...eyesUp, ...mSide]),
    F([...chinR, ...eyesLeft, ...mSide], L.stand, { nod: true }),
    F([...chinR, ...eyesUp, ...mSide]),
    F([...chinR, ...eyesLeft, ...mClosed])
  ];

  /* ======================= Stolpern (freundlich) ======================= */
  const trip = [
    F([...shortL, ...longR], L.c2, { dy: 1 }),
    F([...eyesBig, ...mO, ...shortR, ...longL], L.liftL),
    F([...eyesBig, ...mO, ...outL, ...upR], L.c2s, { dy: 1, dx: 1 }),
    F([...eyesBig, ...mWide, ...upL, ...upR], L.c2, { dy: 1, dx: 1 }),
    F([...eyesBig, ...mO, ...outL, ...outR], L.c2s, { dy: 1 }),
    F([...eyesShut, ...mClosed, ...outL, ...outR], L.stand),
    F([...eyesHappy, ...mGrin], L.stand),
    F([...eyesHappy, ...mGrin], L.stand, { nod: true })
  ];

  /* ======================= Winken ======================= */
  const wave = [
    F([...halfR, ...eyesHappy, ...mClosed]),
    F([...waveA, ...eyesHappy, ...mGrin]),
    F([...waveB, ...eyesHappy, ...mGrin]),
    F([...waveA, ...eyesHappy, ...mGrin], L.stand, { nod: true }),
    F([...waveB, ...eyesHappy, ...mGrin]),
    F([...halfR, ...eyesHappy, ...mClosed])
  ];

  /* ======================= Jubeln (Welt geschafft) ======================= */
  const cheer = [
    F([...outL, ...outR], L.c2s, { dy: 1 }),
    F([...eyesUp, ...mWide, ...upL, ...upR], L.long),
    F([...eyesHappy, ...mWide, ...upL, ...upR], L.tuck),
    F([...eyesHappy, ...mWide, ...hairUp, ...upL, ...upR], L.kick),
    F([...eyesShut, ...mO, ...outL, ...outR], L.c2s, { dy: 1 }),
    F([...eyesHappy, ...mGrin, ...upL, ...upR]),
    F([...eyesHappy, ...mGrin, ...hiL, ...upR], L.stand, { nod: true }),
    F([...eyesHappy, ...mGrin, ...upL, ...hiR]),
    F([...eyesHappy, ...mGrin, ...hiL, ...hiR], L.stand, { nod: true })
  ];

  return {
    idle: { fps: 3, loop: true, frames: [idle0, idle0, idle1, idle1] },
    blink: { fps: 10, frames: [F(eyesHalf), F(eyesShut), F(eyesHalf)] },
    talk: { fps: 10, loop: true, frames: talk },
    jump: { fps: 10, frames: jump, motion: 'jump', land: 4 },
    ponder: { fps: 8, frames: ponder },
    amazed: { fps: 8, frames: amazed },
    trip: { fps: 10, frames: trip, motion: 'trip' },
    wave: { fps: 9, frames: wave },
    walk: { fps: 9, loop: true, frames: walkF },
    walkS: { fps: 9, loop: true, frames: walkF },
    walkN: { fps: 9, loop: true, frames: walkB },
    walkE: { fps: 9, loop: true, frames: walkS },
    idleN: { fps: 3, loop: true, frames: [idleB[0], idleB[0], idleB[1], idleB[1]] },
    idleE: { fps: 3, loop: true, frames: [idleS[0], idleS[0], idleS[1], idleS[1]] },
    cheer: { fps: 10, frames: cheer, motion: 'jump', land: 4 }
  };
});
