'use strict';
/* Frame-Animationen: Gruppe knoten (Pixel-Art-Agent). Format siehe docs/release-2.0/API.md, Abschnitt 3.
   A: Welt-Knoten iW1–iW9 (je `loop`), B: Modus-Icons, C: Karten-Deko (Präfix mp, eigene Kontur k). */

/* ---------------- C: neue statische Sprites ---------------- */
Object.assign(SPR, {
  /* Stern, 5x5 */
  mpStar: [
    '..k..',
    '.kyk.',
    'kywyk',
    '.kyk.',
    '..k..'
  ],
  /* Komet, 13x7: Kopf rechts, der Schweif kommt aus den Frames */
  mpComet: [
    '.............',
    '.........kkk.',
    '........kwyyk',
    '........kyyYk',
    '........kyYYk',
    '.........kkk.',
    '.............'
  ],
  /* Fahne, 8x11: Mast links, Tuch rot */
  mpFlag: [
    '.y......',
    '.kkkkkk.',
    '.krrrrrk',
    '.krrrrrk',
    '.kRRRRRk',
    '.kkkkkk.',
    '.k......',
    '.k......',
    '.k......',
    '.k......',
    'kkk.....'
  ],
  /* Sockel unter einem Welt-Knoten, 20x8: Karopapier-Platte, leicht schräg von oben */
  mpPad: [
    '....kkkkkkkkkkkk....',
    '..kkwwcwwwwcwwwwkk..',
    '.kcccccccccccccccck.',
    'kwwwcwwwwcwwwwcwwwwk',
    'kLLLLLLLLLLLLLLLLLLk',
    '.kGGGGGGGGGGGGGGGGk.',
    '..kkkkkkkkkkkkkkkk..',
    '....................'
  ],
  /* Funkeln, 7x7 */
  mpSpark: [
    '...k...',
    '..kyk..',
    '.kywyk.',
    'kywwwyk',
    '.kywyk.',
    '..kyk..',
    '...k...'
  ]
});

/* ---------------- Hilfen ---------------- */
const KN = (() => {
  /** Basis-Sprite mit gleich langen Zeilen (iW9 und iSort haben ungleich lange Zeilen) */
  const base = n => Pix.set(Pix.rows(n), []);
  /** Frame: erst Farbtausch, dann Zellen setzen */
  const fr = (B, cells, swap) => Pix.set(swap ? Pix.swap(B, swap) : B, cells || []);
  const clear = (B, list) => Pix.set(B, list.map(([x, y]) => [x, y, '.']));
  /** Zellen aus `order` verschwinden (Farbe bg) und erscheinen nacheinander; up(n) = die ersten n sichtbar */
  const reveal = (B, bg, order) => {
    const hidden = Pix.set(B, order.map(([x, y]) => [x, y, bg]));
    return n => Pix.set(hidden, order.slice(0, n).map(([x, y]) => [x, y, B[y][x]]));
  };
  return { base, fr, clear, reveal };
})();

/* ---------------- A: Welt-Knoten ---------------- */

/* W1 Licht: ein Lichtpuls wandert durch das Interferometer, zuletzt leuchtet der Detektor */
SpriteAnim.define('iW1', () => {
  const B = KN.base('iW1');
  const path = [[1, 7], [3, 7], [5, 7], [8, 7], [10, 7], [6, 4], [6, 2], [6, 10]];
  /* Puls 2 px lang (waagrecht nach rechts, senkrecht nach unten), damit er bei Skala 2 trägt */
  return { loop: { fps: 8, loop: true, frames: path.map(([x, y], i) =>
    KN.fr(B, [[x, y, 'r'], i < 5 ? [x + 1, y, 'r'] : [x, y + 1, 'r']].concat(i === 7 ? [[5, 13, 'w'], [6, 13, 'w'], [7, 13, 'w']] : []))) } };
});

/* W2 Uhr: ein roter Sekundenpunkt tickt um das Zifferblatt */
SpriteAnim.define('iW2', () => {
  const B = KN.base('iW2');
  const ring = [[8, 2], [10, 4], [10, 8], [8, 10], [5, 10], [3, 8], [3, 4], [4, 2]];
  return { loop: { fps: 8, loop: true, frames: ring.map(([x, y]) => KN.fr(B, [[x, y, 'r']])) } };
});

/* W3 Blitz: lange Ruhe, dann lädt er orange, schimmert sanft auf (Creme statt Weiß, Frame für Frame nur
   1–2 Farbstufen Unterschied, kein Hell-Dunkel-Sprung) und glimmt aus. Aufflammen nur alle ca. 2,4 s. */
SpriteAnim.define('iW3', () => {
  const B = KN.base('iW3');
  const rest = Array(12).fill(B);                          // 1,5 s Ruhe
  return { loop: { fps: 8, loop: true, frames: rest.concat([
    KN.fr(B, [], { y: 'Y' }),
    KN.fr(B, [[9, 3, 'c'], [2, 6, 'c']], { y: 'o' }),
    KN.fr(B, [[9, 3, 'c'], [2, 6, 'c']], { y: 'Y' }),
    KN.fr(B, [[11, 5, 'c'], [1, 8, 'c'], [9, 3, 'C']], { y: 'p' }),
    KN.fr(B, [[11, 5, 'C'], [1, 8, 'C']], { y: 'y' }),
    KN.fr(B, [[1, 8, 'C']], { y: 'Y' }),
    KN.fr(B, [], { y: 'y' })
  ]) } };
});

/* W4 Raumschiff: Flamme flackert, der Rumpf hebt sich 1 px und sackt zurück */
SpriteAnim.define('iW4', () => {
  const B = KN.clear(KN.base('iW4'), [[4, 10], [5, 10], [6, 10], [7, 10], [8, 10], [4, 11], [5, 11], [6, 11], [7, 11], [8, 11], [6, 12]]);
  const flame = {
    s: [[6, 10, 'y'], [7, 10, 'o']],
    m: [[6, 10, 'y'], [7, 10, 'y'], [6, 11, 'o'], [7, 11, 'o']],
    l: [[6, 10, 'y'], [7, 10, 'y'], [5, 11, 'o'], [6, 11, 'y'], [7, 11, 'o'], [6, 12, 'o'], [6, 13, 'Y']]
  };
  const seq = [['s', 1], ['m', 1], ['l', 0], ['l', 0], ['m', 0], ['l', 0], ['m', 1], ['s', 1]];
  const frames = seq.map(([f, dy], i) => Pix.shift(KN.fr(B, flame[f].concat(i === 3 ? [[4, 12, 'o'], [8, 12, 'o']] : [])), 0, dy));
  return { loop: { fps: 8, loop: true, frames } };
});

/* W5 Sirene: Rot- und Blaulicht wechseln die Seite */
SpriteAnim.define('iW5', () => {
  const B = KN.base('iW5');
  const bar = s => s.split('').map((c, i) => [1 + i, 12, c]);
  const WV = { k: 'B' };                                   // Wellenlinien in Mittelton: trägt auf hellem und dunklem Grund
  const A = 'rrrrrrrbbbbbb', Z = 'bbbbbbbrrrrrr', T = 'rbrbrbrbrbrbr', T2 = 'brbrbrbrbrbrb';
  return { loop: { fps: 8, loop: true, frames: [
    KN.fr(B, bar(A).concat([[0, 12, 'y']]), WV),
    KN.fr(B, bar(A).concat([[0, 12, 'w']]), WV),
    KN.fr(B, bar(T), WV),
    KN.fr(B, bar(Z).concat([[13, 12, 'y']]), WV),
    KN.fr(B, bar(Z).concat([[13, 12, 'w']]), WV),
    KN.fr(B, bar(T2), WV)
  ] } };
});

/* W6 Kamera: Glanzpunkt wächst, dann Blitz */
SpriteAnim.define('iW6', () => {
  const B = KN.base('iW6');
  return { loop: { fps: 8, loop: true, frames: [
    B,
    KN.fr(B, [[5, 5, 'B']]),
    KN.fr(B, [[5, 5, 'B'], [6, 5, 'B'], [5, 6, 'B']]),
    KN.fr(B, [[5, 5, 'y'], [6, 5, 'B'], [5, 6, 'B']]),
    KN.fr(B, [[5, 5, 'w'], [6, 6, 'w'], [6, 5, 'y'], [5, 6, 'y']], { b: 'c' }),
    KN.fr(B, [[5, 5, 'w'], [6, 6, 'p'], [6, 5, 'y'], [5, 6, 'y']], { b: 'c' }),
    KN.fr(B, [[5, 5, 'w']], { b: 'B' }),
    KN.fr(B, [[5, 5, 'B']]),
    KN.fr(B, [[6, 5, 'B']])
  ] } };
});

/* W7 Stern: der Kern pulsiert (wächst, funkelt, schrumpft) */
SpriteAnim.define('iW7', () => {
  const B = KN.base('iW7');
  const L1 = [[4, 4, 'Y'], [8, 4, 'Y'], [6, 6, 'Y']];
  const L2 = L1.concat([[3, 4, 'Y'], [9, 4, 'Y'], [4, 5, 'Y'], [8, 5, 'Y'], [5, 6, 'Y'], [7, 6, 'Y']]);
  const L3 = L2.concat([[6, 4, 'w'], [6, 5, 'o']]);
  const L = [[], L1, L2, L3];
  return { loop: { fps: 8, loop: true, frames: [0, 1, 2, 3, 3, 2, 1, 0].map((l, i) => KN.fr(B, L[l].concat(i === 4 ? [[6, 4, 'p']] : []))) } };
});

/* W8 Karussell: rotes Pferdchen und gelbe Gondel kreisen im Ring */
SpriteAnim.define('iW8', () => {
  const B = KN.clear(KN.base('iW8'), [[7, 6], [8, 6], [7, 7], [8, 7]]);
  const o = [[6, 3], [8, 4], [9, 6], [8, 8], [6, 9], [4, 8], [3, 6], [4, 4]];
  return { loop: { fps: 8, loop: true, frames: o.map(([x, y], i) => {
    const [ox, oy] = o[(i + 4) % 8];
    return KN.fr(B, [[x, y, 'r'], [x + 1, y, 'r'], [x, y + 1, 'r'], [x + 1, y + 1, 'R'], [ox, oy, 'y']], { k: 'C' });
  }) } };
});

/* W9 Planetenbahn: der Mond kreist auf der Bahn */
SpriteAnim.define('iW9', () => {
  const B = KN.clear(KN.base('iW9'), [[12, 5], [13, 5], [12, 6], [13, 6]]);
  /* 8 Punkte mit gleichem Bogenabstand (je 4–5 px); Bahnlinie in Mittelton B (trägt auf hell und dunkel) */
  const P = [[6, 0], [10, 1], [13, 3], [12, 6], [8, 7], [4, 7], [1, 5], [2, 1]];
  return { loop: { fps: 8, loop: true, frames: P.map(([x, y]) => KN.fr(B, [[x, y, 'b'], [x + 1, y, 'b'], [x, y + 1, 'b'], [x + 1, y + 1, 'B']], { k: 'B' })) } };
});

/* ---------------- B: Modus-Icons ---------------- */

/* Comic: der Text in der Sprechblase wird getippt */
SpriteAnim.define('iComic', () => {
  const B = KN.base('iComic');
  const order = [[3, 2], [4, 2], [7, 2], [8, 2], [10, 2], [11, 2], [3, 4], [4, 4], [5, 4], [7, 4], [8, 4], [9, 4]];
  const up = KN.reveal(B, 'w', order);
  return { loop: { fps: 8, loop: true, frames: [up(3), up(6), up(9), up(12), Pix.set(up(12), [[11, 4, 'r']])] } };
});

/* Puzzle: das Teil wackelt (Kopf und Fuß scheren gegenläufig) */
SpriteAnim.define('iPuzzle', () => {
  const B = KN.base('iPuzzle');
  const [w] = Pix.size(B);
  const shear = s => B.map((r, y) => {
    const d = y <= 3 ? s : (y >= 8 ? -s : 0);
    if (!d) return r;
    return d > 0 ? '.'.repeat(d) + r.slice(0, w - d) : r.slice(-d) + '.'.repeat(-d);
  });
  return { loop: { fps: 8, loop: true, frames: [0, 1, 1, 0, -1, -1].map(shear) } };
});

/* Sortieren: die Karten tauschen reihum die Farbe, ein Punkt hüpft darüber */
SpriteAnim.define('iSort', () => {
  const B = KN.base('iSort');
  const xs = [2, 7, 12], cols = ['b', 'r', 'y'];
  const rot = k => xs.map((x, i) => [x, 8, cols[(i + k) % 3]]);
  const hop = (k, y) => [[xs[k % 3], y, cols[k % 3]]];
  return { loop: { fps: 8, loop: true, frames: [
    KN.fr(B, rot(0)),
    KN.fr(B, rot(0).concat(hop(0, 6))),
    KN.fr(B, rot(0).concat(hop(0, 5))),
    KN.fr(B, rot(1)),
    KN.fr(B, rot(1).concat(hop(1, 6))),
    KN.fr(B, rot(1).concat(hop(1, 5)))
  ] } };
});

/* Boss (Schularbeit): der rote Kringel wird gezogen und blinkt */
SpriteAnim.define('iBoss', () => {
  const B = KN.base('iBoss');
  const up = KN.reveal(B, 'w', [[9, 6], [10, 6], [11, 7], [10, 8], [9, 8], [8, 7]]);
  return { loop: { fps: 8, loop: true, frames: [up(2), up(3), up(4), up(5), up(6), KN.fr(up(6), [], { r: 'R' })] } };
});

/* Spickzettel: die Zeilen werden Pixel für Pixel geschrieben */
SpriteAnim.define('iSpick', () => {
  const B = KN.base('iSpick');
  const up = KN.reveal(B, 'y', [[4, 2], [5, 2], [6, 2], [4, 4], [5, 4], [6, 4], [7, 4], [4, 6], [5, 6]]);
  return { loop: { fps: 8, loop: true, frames: [up(3), up(5), up(7), up(9), Pix.set(up(9), [[7, 6, 'r']])] } };
});

/* ---------------- C: Karten-Deko ---------------- */

SpriteAnim.define('mpStar', () => {
  const B = Pix.rows('mpStar');
  const small = ['.....', '..k..', '.kyk.', '..k..', '.....'];
  const plus = ['..k..', '..y..', 'kywyk', '..y..', '..k..'];
  return { twinkle: { fps: 8, loop: true, frames: [B, small, plus, small] } };
});

SpriteAnim.define('mpComet', () => {
  const B = Pix.rows('mpComet');
  const shades = ['C', 'B', 'B', 'c', 'c', 'c', 'c'];
  /* Schweif: Mittelzeile (y=3) am längsten, Nebenzeilen kürzer; flackert je Frame */
  const tail = (len, up, dn, extra) => {
    const cells = [];
    for (let i = 0; i < len; i++) cells.push([7 - i, 3, shades[Math.min(i, 6)]]);
    for (let i = 0; i < up; i++) cells.push([7 - i, 2, shades[Math.min(i + 1, 6)]]);
    for (let i = 0; i < dn; i++) cells.push([7 - i, 4, shades[Math.min(i + 1, 6)]]);
    return Pix.set(B, cells.concat(extra || []));
  };
  return { loop: { fps: 8, loop: true, frames: [
    tail(7, 4, 3, [[2, 1, 'c']]),
    tail(5, 3, 4, [[4, 5, 'B']]),
    tail(6, 2, 3, [[3, 1, 'B'], [1, 4, 'c']]),
    tail(4, 4, 2, [[2, 5, 'c']])
  ] } };
});

SpriteAnim.define('mpFlag', () => {
  const pole = Pix.set(Pix.blank(8, 11), [[1, 0, 'y'], [0, 10, 'k'], [1, 10, 'k'], [2, 10, 'k']].concat([1, 2, 3, 4, 5, 6, 7, 8, 9].map(y => [1, y, 'G'])));
  const frame = f => {
    const cells = [];
    for (let c = 0; c < 6; c++) {
      const x = 2 + c, amp = [0, 0.8, 1, 1, 1, 1][c];
      const t = 1 + Math.round(amp * Math.sin(f * Math.PI / 2 - c * 0.9));
      cells.push([x, t, 'k'], [x, t + 1, c === 5 ? 'k' : 'r'], [x, t + 2, c === 5 ? 'k' : 'r'], [x, t + 3, c === 5 ? 'k' : 'R'], [x, t + 4, 'k']);
    }
    return Pix.set(pole, cells);
  };
  return { wave: { fps: 8, loop: true, frames: [0, 1, 2, 3].map(frame) } };
});

SpriteAnim.define('mpPad', () => {
  const G = Pix.swap(Pix.rows('mpPad'), { w: 'p' });
  const dots = (xs1, xs3) => xs1.map(x => [x, 1, 'y']).concat(xs3.map(x => [x, 3, 'y']));
  return { glow: { fps: 4, loop: true, frames: [
    Pix.set(G, dots([4, 10, 15], [2, 9, 14])),
    Pix.set(G, dots([3, 8, 13], [1, 7, 17])),
    Pix.set(G, dots([6, 12, 16], [3, 11, 16]))
  ] } };
});

SpriteAnim.define('mpSpark', () => {
  const B = Pix.rows('mpSpark');
  const s5 = ['.......', '...k...', '..kyk..', '.kywyk.', '..kyk..', '...k...', '.......'];
  const s3 = ['.......', '.......', '...k...', '..kwk..', '...k...', '.......', '.......'];
  const star = ['...k...', '...y...', '...y...', 'kyywyyk', '...y...', '...y...', '...k...'];
  return { loop: { fps: 8, loop: true, frames: [B, s5, s3, star] } };
});
