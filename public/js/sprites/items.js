'use strict';
/* Frame-Animationen: Gruppe items (Pixel-Art-Agent). Format siehe docs/release-2.0/API.md, Abschnitt 3.
   Partikel (pt), Item-Sprites (it*), Schloss, Weiter-Pfeil, Musik-/Ton-Knöpfe, Sanduhr, Offline-Wolke.
   Nicht-Figuren: eigene dunkle Kontur k ist mitgezeichnet. */

/* ---------- Hilfen ---------- */
const itRev = rows => rows.slice().reverse();
const itCols = (rows, x0) => rows.map(r => r.slice(0, x0).padEnd(r.length, '.'));      // nur Spalten < x0 behalten

/* Sanduhr 9×12: Glas-Innenbreiten Zeile 2–9; top/bottom = gefüllte Sandzeilen (0–4), stream = Sandfaden (0 = aus, 1/2 = Phase) */
const itGlass = (top, bottom, stream) => {
  const wid = [5, 5, 3, 1, 1, 3, 5, 5];
  const rows = ['kkkkkkkkk', 'knnnnnnnk'];
  wid.forEach((w, i) => {
    const y = i + 2;
    const pad = '.'.repeat((9 - (w + 2)) / 2);
    const k = y <= 5 ? 5 - y : 9 - y;                  // Abstand vom Boden der Kammer
    const n = y <= 5 ? top : bottom;
    const c = k < n ? (k === n - 1 ? 'Y' : 'y') : 'c';
    rows.push(pad + 'k' + c.repeat(w) + 'k' + pad);
  });
  rows.push('knnnnnnnk', 'kkkkkkkkk');
  if (stream) {
    const g = rows.map(r => r.split(''));
    for (let y = 6; y <= 9 - bottom; y++) g[y][4] = (y + stream) % 2 ? 'y' : 'Y';
    return g.map(r => r.join(''));
  }
  return rows;
};

/* Wolke mit Blitz 14×10 */
const itCloud = [
  '....kkkk......',
  '...kllllkkk...',
  '..kllwlllllk..',
  '.kllllllllllk.',
  'kLLLLLLLLLLLLk',
  '.kkkkkkkkkkkk.',
  '..............',
  '..............',
  '..............',
  '..............'
];
const itBolt = [
  '...kk.',
  '..kyk.',
  '.kyyk.',
  'kyyyyk',
  '.kkyyk',
  '...kyk',
  '....kk'
];

Object.assign(SPR, {
  /* Formelrolle 12×12 */
  itScroll: [
    '.kkkkkkkkkk.',
    'knnnnnnnnnnk',
    '.kppppppppk.',
    '.kpbbpbbbpk.',
    '.kppppppppk.',
    '.kpbbbbpppk.',
    '.kppppppppk.',
    '.kpbpbbbbpk.',
    '.kppppppppk.',
    '.kSSSSSSSSk.',
    'knnnnnnnnnnk',
    '.kkkkkkkkkk.'
  ],
  /* Truhe 14×12 */
  itChest: [
    '..kkkkkkkkkk..',
    '.knnnnnnnnnnk.',
    'kYnnnnnnnnnnYk',
    'kYnnnnnnnnnnYk',
    'kkkkkkkkkkkkkk',
    'kYnnnkyykNnnYk',
    'kYnnnkyykNnnYk',
    'kYnnnkkkkNnnYk',
    'kYnnnnnnnNnnYk',
    'kNnnnnnnnnnnNk',
    'kNNNNNNNNNNNNk',
    '.kkkkkkkkkkkk.'
  ],
  /* Schlüssel 10×7 */
  itKey: [
    '.kkkk.....',
    'kyyyyk....',
    'ky..ykkkkk',
    'kY..Yyyyyk',
    'kyyyykkYkk',
    '.kkkk.kYk.',
    '......kkk.'
  ],
  /* Kette quer 16×5: flaches Glied, schmales Glied, flaches Glied */
  itHourglass: itGlass(4, 0, 0),
  itOffline: Pix.paste(itCloud, itBolt, 4, 3)
});

/* Kette zusammensetzen: Glieder überlappen sich */
(() => {
  const A = ['.kkkk.', 'kgWggk', 'kg..Gk', 'kGggGk', '.kkkk.'];
  const Bm = ['.kk.', 'kGgk', 'kWgk', 'kGgk', '.kk.'];
  let r = Pix.blank(16, 5);
  r = Pix.paste(r, A, 1, 0);
  r = Pix.paste(r, A, 9, 0);
  SPR.itChain = Pix.paste(r, Bm, 6, 0);
})();

/* ---------- Partikel ---------- */
SpriteAnim.define('pt', () => ({
  dust: { fps: 10, frames: [
    ['.......', '.......', '.......', '...L...', '..gLg..'],
    ['.......', '.......', '..gLg..', '.gLLLg.', '.ggLgg.'],
    ['.......', '..gL.g.', '.gLLLLg', 'gLgLLgg', '.g.gg..'],
    ['.......', '.g...g.', 'g.LL.gg', '.gLLgg.', '..g.g..'],
    ['.......', '.......', 'g.....g', '.g...g.', '.......']
  ] },
  spark: { fps: 12, frames: [
    ['.....', '..y..', '.yYy.', '..y..', '.....'],
    ['..y..', '..Y..', 'yYwYy', '..Y..', '..y..'],
    ['..Y..', '.....', 'Y.y.Y', '.....', '..Y..'],
    ['.....', '.....', '..Y..', '.....', '.....']
  ] },
  ink: { fps: 10, frames: [
    ['.....', '.....', '..B..', '.....', '.....'],
    ['.....', '..b..', '.bBb.', '..b..', '.....'],
    ['b.b.b', '.bBb.', 'bBBBb', '.bBb.', 'b.b.b'],
    ['b...b', '.....', '..B..', '.....', 'b...b']
  ] },
  stars: { fps: 10, frames: [
    ['.......', '.......', '...Y...', '..YwY..', '...Y...', '.......', '.......'],
    ['...y...', '...Y...', '..YwY..', 'yYYwYYy', '..YwY..', '...Y...', '...y...'],
    ['...Y...', '...y...', '...Y...', 'YyYwYyY', '...Y...', '...y...', '...Y...'],
    ['.......', '.......', '..Y.Y..', '...Y...', '..Y.Y..', '.......', '.......']
  ] },
  smoke: { fps: 8, frames: [
    ['.......', '.......', '.......', '..LL...', '.LggL..', '.GggG..', '..GG...'],
    ['.......', '.......', '..LL...', '.LggL..', 'LgggGL.', '.GggG..', '..GG...'],
    ['.......', '..LLL..', '.LgggL.', 'LggggGL', '.GgggG.', '..GGG..', '.......'],
    ['..LLL..', '.LgggL.', 'LgggggL', '.gGggG.', '..GGG..', '.......', '.......'],
    ['.LL.L..', 'L...gL.', '.......', '.L...L.', '.......', '.......', '.......']
  ] },
  confetti: { fps: 10, frames: [
    ['rr.', '.rr', '...'],
    ['.r.', '.r.', '.r.'],
    ['.rr', 'rr.', '...']
  ] },
  chain: { fps: 12, frames: [
    ['.GGGGG.', 'GW...gG', 'G.....G', 'Gg...gG', '.GGGGG.'],
    ['..GG...', '.GWgG..', '..Gg.G.', '...GgG.', '....GG.'],
    ['...G...', '..GgG..', '..GWG..', '..GgG..', '...G...'],
    ['.GG....', '.GgG...', '.G.gG..', '..GgW..', '...GG..']
  ] },
  note: { fps: 8, frames: (() => {
    const n = ['..bb.', '..b..', 'bbb..', 'bBb..', '.b...'];
    const f = (dx, dy) => Pix.shift(Pix.paste(Pix.blank(5, 7), n, 0, 0), dx, dy);
    return [f(0, 2), f(1, 1), f(0, 0)];
  })() }
}));

/* ---------- Formelrolle ---------- */
SpriteAnim.define('itScroll', () => {
  const B = Pix.rows('itScroll');
  const top = B.slice(0, 2), bot = B.slice(10), mid = B.slice(2, 10);
  const open = H => {
    const m = H - 4, rows = top.concat(mid.slice(0, m));
    if (m > 0) rows[rows.length - 1] = mid[7];             // unterer Papierrand statt Textzeile
    const out = rows.concat(bot);
    const pad = (12 - out.length) / 2;
    return Pix.blank(12, pad).concat(out, Pix.blank(12, pad));
  };
  const glint = i => {
    const [x, y] = [[3, 2], [5, 4], [7, 6], [9, 8]][i];
    const cells = [[x, y, 'y'], [x - 1, y + 1, 'Y'], [x + 1, y - 1, 'Y']].filter(([cx, cy]) => B[cy] && 'pS'.includes(B[cy][cx]));
    return Pix.set(B, cells);
  };
  return {
    unroll: { fps: 10, frames: [open(4), open(6), open(8), open(10), B] },
    shine: { fps: 8, loop: true, frames: [B, glint(0), glint(1), glint(2), glint(3)] }
  };
});

/* ---------- Truhe ---------- */
SpriteAnim.define('itChest', () => {
  const B = Pix.rows('itChest'), body = B.slice(5);
  const E = '..............';
  const lid3 = ['..kkkkkkkkkk..', '.kNNNNNNNNNNk.', '.kNNnnnnnnNNk.', 'kkkkkkkkkkkkkk'];
  const f1 = [E, '..kkkkkkkkkk..', '.knnnnnnnnnnk.', 'kYnnnnnnnnnnYk', 'kkyyyyyyyyyykk'].concat(body);
  const f2 = [E, '..kkkkkkkkkk..', '.kNNNNNNNNNNk.', 'kkkkkkkkkkkkkk', 'kyywwwwwwwwyyk'].concat(body);
  const glow = (a, b) => lid3.concat([a, b], body.slice(1));
  return {
    open: { fps: 9, frames: [B, f1, f2,
      glow('kkyywwwwwwyykk', 'kYyywwwwwwyyYk'),
      glow('kkyyywwwwyyykk', 'kYyyyywwyyyyYk')] },
    idle: { fps: 4, loop: true, frames: [B, Pix.set(B, [[4, 2, 'w']]), B, Pix.set(B, [[9, 3, 'w'], [10, 3, 'p']])] }
  };
});

/* ---------- Schlüssel ---------- */
SpriteAnim.define('itKey', () => {
  const B = Pix.rows('itKey');
  const f1 = ['..........', '.kkkk.....', 'kyyyykkkkk', 'kYyyYyyyyk', 'kyyyykkYkk', '.kkkk.kkk.', '..........'];
  const f2 = ['..........', '..........', '.kkkkkkkkk', 'kyyyyyyyyk', '.kkkkkkkkk', '..........', '..........'];
  return { turn: { fps: 10, frames: [B, f1, f2, itRev(f1), itRev(B)] } };
});

/* ---------- Schloss (10×11) ---------- */
SpriteAnim.define('lock', () => {
  const B = Pix.rows('lock'), body = B.slice(4);
  const shackle = rows => rows.concat(body);
  return {
    /* Bügel hebt sich aus dem Rumpf (Lücke 1, dann 2 Zeilen), schwenkt zur Seite und bleibt am linken Bein hängen */
    open: { fps: 9, frames: [
      B,
      shackle(['...kkkk...', '..kGggGk..', '..kg..gk..', '..........']),
      shackle(['...kkkk...', '..kGggGk..', '..........', '..........']),
      shackle(['..kkkk....', '.kGggGk...', '.kg..gk...', '.kg.......']),
      shackle(['.kkkk.....', 'kGggGk....', 'kg..gk....', 'kg........']),
      shackle(['.kkkk.....', 'kGggGk....', 'kg..gk....', 'kg........'])
    ] },
    rattle: { fps: 12, frames: [Pix.shift(B, -1, 0), Pix.shift(B, 1, 0), B] }
  };
});

/* ---------- Kette (16×5) ---------- */
SpriteAnim.define('itChain', () => {
  const B = Pix.rows('itChain');
  const A = ['.kkkk.', 'kgWggk', 'kg..Gk', 'kGggGk', '.kkkk.'];
  const Bm = ['.kk.', 'kGgk', 'kWgk', 'kGgk', '.kk.'];
  const compose = (dxL, dxR, mid) => mid(Pix.paste(Pix.paste(Pix.blank(16, 5), A, 1 + dxL, 0), A, 9 + dxR, 0));
  const cracked = r => Pix.set(Pix.paste(r, Bm, 6, 0), [[7, 2, 'k'], [8, 1, 'R'], [7, 3, 'R']]);
  const halves = (d, dy) => r => Pix.paste(Pix.paste(r, Bm.map(s => s.slice(0, 2)), 6 - d, dy), Bm.map(s => s.slice(2)), 8 + d, dy);
  return {
    break: { fps: 10, frames: [B, compose(0, 0, cracked), compose(0, 0, halves(1, 0)), compose(-1, 1, halves(1, 1)), compose(-1, 1, halves(1, 3))] }
  };
});

/* ---------- Weiter-Pfeil (7×4) ---------- */
SpriteAnim.define('arrowNext', () => {
  const B = Pix.swap(Pix.rows('arrowNext'), { b: 'B' });   // Füllung B statt b: trägt auch auf dunklem Grund
  return { bob: { fps: 4, loop: true, frames: [B, ['.......', 'kkkkkkk', '.kBBBk.', '..kBk..']] } };
});

/* ---------- Musik / Ton (12×10) ---------- */
SpriteAnim.define('note', () => {
  const B = Pix.swap(Pix.rows('note'), { b: 'B' });        // Balken in B: trägt auch auf dunklem Grund
  const drop = (x0, x1, stem) => {
    const part = B.slice(5, 9).map(r => r.slice(x0, x1 + 1));
    let r = B.map((s, y) => (y >= 5 && y <= 8) ? s.slice(0, x0) + '.'.repeat(x1 - x0 + 1) + s.slice(x1 + 1) : s);
    r = Pix.paste(r, part, x0, 6);
    return Pix.set(r, [[stem, 5, 'k']]);
  };
  return { play: { fps: 8, loop: true, frames: [B, drop(0, 4, 3), drop(7, 11, 10)] } };
});
SpriteAnim.define('speaker', () => {
  const B = Pix.rows('speaker');
  return { play: { fps: 8, loop: true, frames: [itCols(B, 7), itCols(B, 9), B] } };
});

/* ---------- Sanduhr ---------- */
SpriteAnim.define('itHourglass', () => ({
  loop: { fps: 8, loop: true, frames: [itGlass(4, 0, 0), itGlass(3, 1, 1), itGlass(3, 1, 2), itGlass(2, 2, 1), itGlass(2, 2, 2), itGlass(1, 3, 1), itGlass(1, 3, 2), itGlass(0, 4, 0), itGlass(0, 4, 0)] }
}));

/* ---------- Offline-Wolke ---------- */
SpriteAnim.define('itOffline', () => {
  const B = Pix.rows('itOffline');
  return { loop: { fps: 8, loop: true, frames: [B, B, B, B, B, B, B, B, itCloud, B, B, Pix.swap(B, { y: 'Y' }), B, B] } };
});
