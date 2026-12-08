'use strict';
/* Frame-Animationen: Gruppe figuren-b (Pixel-Art-Agent). Format siehe docs/release-2.0/API.md, Abschnitt 3.
   Die vier Nebenfiguren aus Welt 9: Eratosthenes, Tycho Brahe, Galilei, Kepler.
   Die Basis-Sprites (public/js/w9/sprites.js) haben keine Arme; Arme und Gesten werden hier an den
   freien Randspalten 0 und 11 ergänzt. Außenkontur kommt automatisch (OUTLINE). Alle Frames 12 px breit. */
(() => {
  const P = Pix;
  const W = 12;
  const HEM = {
    tuck: '..kkkkkkkk..', step: '.kkkk..kkkk.', pass: '..kkkkkkkk..', foot: '.kkkkkkk..k.', foot2: '.k..kkkkkkk.'
  };

  /* Gesicht: Augen (open/half/closed/up/wide), Mund (closed/small/wide/o/smile) */
  function face(r, c, o) {
    const cells = [];
    const [x1, x2] = c.ex, ey = c.ey, my = c.my;
    for (const x of [x1, x2]) {
      if (o.eyes === 'half') cells.push([x, ey, 'G']);
      else if (o.eyes === 'closed') cells.push([x, ey, 'S']);
      else if (o.eyes === 'up') cells.push([x, ey, c.sk], [x, ey - 1, 'k']);
      else if (o.eyes === 'wide') cells.push([x, ey - 1, 'w']);
    }
    const m = o.mouth;
    if (m === 'small') cells.push([5, my, 'R'], [6, my, 'R']);
    else if (m === 'wide') cells.push([5, my, 'R'], [6, my, 'R'], [5, my + 1, 'R'], [6, my + 1, 'R']);
    else if (m === 'o') cells.push([5, my, 'R'], [6, my, 'R'], [5, my + 1, 'k'], [6, my + 1, 'k']);
    else if (m === 'smile') for (const q of c.smile) cells.push(q);
    return P.set(r, cells);
  }
  /* Stauchen: eine Rumpfzeile fällt weg, der Kopf rutscht 1 px nach unten */
  const sqz = (r, row) => { const o = r.slice(); o.splice(row, 1); o.unshift('.'.repeat(W)); return o; };
  /* Oberkörper (Zeilen vor split) um dx kippen */
  const lean = (r, dx, split) => P.shift(r.slice(0, split), dx, 0).concat(r.slice(split));
  const hemRow = (r, k) => { const o = r.slice(); o[o.length - 1] = HEM[k]; return o; };
  const under = (r, cells) => P.set(r, cells.filter(([x, y]) => r[y] && r[y][x] === '.'));

  /* Arm an der Randspalte: Schulter bei sy+1, Hand bei (hx, hy), Ärmel dazwischen */
  function armCells(c, side, hy, hx, hc) {
    const cx = side === 'R' ? 11 : 0, a = c.sy + 1, out = [];
    const lo = Math.min(a, hy), hi = Math.max(a, hy);
    for (let y = lo; y <= hi; y++) out.push([cx, y, c.sl]);
    out.push([hx == null ? cx : hx, hy, hc || 's']);
    return out;
  }

  /* o: { eyes, mouth, lean, hem, tufts, arms:[[side, hy, hx?, farbe?]], extra, force, sq } */
  function pose(B, c, o = {}) {
    let r = face(B, c, o);
    if (o.lean) r = lean(r, o.lean, c.split);
    if (o.hem) r = hemRow(r, o.hem);
    if (o.tufts) r = P.set(r, c.tufts);
    for (const a of o.arms || []) r = under(r, armCells(c, a[0], a[1], a[2], a[3]));
    if (o.force) r = P.set(r, o.force);
    if (o.sq) r = sqz(r, c.sq);
    return r;
  }

  function build(name, c) {
    const B = P.rows(name), sy = c.sy;
    const f = o => pose(B, c, o);
    const up = sy - 4, mid = sy - 1;
    const arms2 = (h, h2 = h) => [['L', h], ['R', h2]];
    const A = {};

    /* Atmen: 2 Frames oben, 2 gestaucht, gleich lang ein- wie ausatmen (4 Frames laut Auftrag, fps 3, Zyklus 1,3 s) */
    A.idle = { fps: 3, loop: true, frames: [f({}), f({}), f({ sq: 1 }), f({ sq: 1 })] };
    A.blink = { fps: 10, frames: [f({ eyes: 'half' }), f({ eyes: 'closed' }), f({ eyes: 'closed' }), f({ eyes: 'half' })] };
    A.talk = { fps: 8, loop: true, frames: [
      f({ mouth: 'small' }), f({ mouth: 'wide' }), f({ mouth: 'small' }), f({ sq: 1 }),
      f({ mouth: 'wide', sq: 1 }), f({ mouth: 'small' })] };

    /* Sprung: Hocke nur in Frame 0, Frames 1–4 sind Luft (gestreckt, Arme hoch, Saum eingezogen),
       Frame 5 = Landung (gestaucht, land: 5), dann normal */
    A.jump = { fps: 10, motion: 'jump', land: 5, frames: [
      f({ sq: 1, arms: arms2(sy + 4), mouth: 'smile' }),
      f({ arms: arms2(up + 1), mouth: 'smile', hem: 'tuck' }),
      f({ arms: arms2(up), mouth: 'smile', hem: 'tuck' }),
      f({ arms: arms2(up - 1, up), mouth: 'smile', hem: 'tuck', eyes: 'up' }),
      f({ arms: arms2(up, up - 1), mouth: 'smile', hem: 'tuck' }),
      f({ sq: 1, arms: arms2(sy + 4), mouth: 'smile' }),
      f({ arms: arms2(sy + 2), mouth: 'smile' }),
      f({ mouth: 'smile' })] };

    /* Grübeln: Blick nach oben, Geste je Figur (Bart streichen, Schnurrbart zwirbeln, Zirkel) */
    const pa = c.ponder;
    A.ponder = { fps: 8, frames: [
      f({ eyes: 'up', ...pa[0] }), f({ eyes: 'up', ...pa[0] }), f({ eyes: 'up', ...pa[1] }),
      f({ eyes: 'up', ...pa[1] }), f({ eyes: 'up', ...pa[0] }), f({ ...pa[0] })] };

    /* Staunen: große Augen, Mund „O“, Haarbüschel stehen ab, Arme hoch (Galilei: Fernrohr) */
    const am = c.amazed || (() => ({}));
    const aF = (i, o, h) => f({ ...o, tufts: 1, ...am(i), arms: am(i).arms || arms2(h) });
    A.amazed = { fps: 8, frames: [
      f({ eyes: 'wide', mouth: 'o', tufts: 1, arms: arms2(sy + 1), sq: 1 }),
      aF(1, { eyes: 'wide', mouth: 'o' }, mid),
      aF(2, { eyes: 'wide', mouth: 'o' }, up + 1),
      aF(3, { eyes: 'wide', mouth: 'o' }, up + 1),
      f({ mouth: 'small', ...am(4), arms: am(4).arms || arms2(mid) })] };

    /* Stolpern (freundlich): Schreck, Kippen, Arme rudern, Fangen, Grinsen */
    A.trip = { fps: 10, motion: 'trip', frames: [
      f({ eyes: 'wide', mouth: 'small', arms: arms2(sy + 2) }),
      f({ eyes: 'wide', mouth: 'o', lean: 1, arms: [['L', up], ['R', sy + 2]] }),
      f({ eyes: 'wide', mouth: 'o', lean: 1, hem: 'foot', arms: [['L', up - 1], ['R', mid]] }),
      f({ eyes: 'wide', mouth: 'o', lean: 1, hem: 'foot', arms: [['L', sy + 1], ['R', up - 1]], sq: 1 }),
      f({ eyes: 'half', mouth: 'small', lean: -1, hem: 'foot2', arms: [['L', mid], ['R', sy + 1]] }),
      f({ eyes: 'half', mouth: 'small', arms: arms2(sy + 2), sq: 1 }),
      f({ mouth: 'smile', arms: arms2(sy + 2) }),
      f({ mouth: 'smile', eyes: 'closed' })] };

    /* Winken: rechte Hand hoch, 2–3× hin und her. Die Hand ist 2 px breit (linke Spalte dunkler, damit sie
       nicht mit dem Gesicht verschmilzt) und kippt zwischen Faust-Block und hochgestreckter Hand. */
    const wb = c.wb != null ? c.wb : up;
    const wv = big => f({ mouth: 'smile', arms: [['R', wb + 1, 11, c.sl]], force: big
      ? [[10, wb - 1, 'S'], [11, wb - 1, 's'], [10, wb, 'S'], [11, wb, 's']]
      : [[11, wb - 3, 's'], [11, wb - 2, 's'], [11, wb - 1, 's']] });
    A.wave = { fps: 8, frames: [
      f({ mouth: 'smile', arms: [['R', mid]] }), wv(true), wv(false), wv(true), wv(false), wv(true),
      f({ mouth: 'smile', arms: [['R', mid]] })] };

    /* Gehen auf der Stelle: Kontakt (gestaucht) – Durchgang – Kontakt – Durchgang, Arme gegengleich */
    A.walk = { fps: 8, loop: true, frames: [
      f({ sq: 1, hem: 'step', arms: [['L', sy + 4], ['R', sy + 2]] }),
      f({ hem: 'pass', arms: [['L', sy + 3], ['R', sy + 3]] }),
      f({ sq: 1, hem: 'step', arms: [['L', sy + 2], ['R', sy + 4]] }),
      f({ hem: 'pass', arms: [['L', sy + 3], ['R', sy + 3]] })] };
    return A;
  }

  /* Grübelgeste am Bart: Hand 2×2 (oben s, unten S) bei (7–8, y..y+1), Unterarm schräg nach rechts unten.
     a = Ärmel oben, b = Ärmelkante unten. y = oberste Handzeile. */
  const strokeHand = (y, a, b) => [
    [7, y, 's'], [8, y, 's'], [7, y + 1, 'S'], [8, y + 1, 'S'],
    [9, y + 1, a], [10, y + 1, a], [10, y + 2, b], [11, y + 2, b]];

  /* ---------- Eratosthenes (12×16): Toga, weißer Bart; streicht sich beim Grübeln den Bart ---------- */
  SpriteAnim.define('w9erato', () => build('w9erato', {
    ex: [3, 8], ey: 3, my: 6, sk: 's', sl: 'p', sy: 10, sq: 13, split: 9,
    smile: [[4, 6, 'r'], [7, 6, 'r']],
    tufts: [[1, 1, 'e'], [10, 1, 'e'], [1, 2, 'E'], [10, 2, 'E']],
    ponder: [{ force: strokeHand(8, 'p', 'L', 'p') }, { force: strokeHand(7, 'p', 'L', 'p') }]
  }));

  /* ---------- Tycho Brahe (12×15): Schnurrbart, Halskrause; zwirbelt den Schnurrbart ---------- */
  SpriteAnim.define('w9tycho', () => build('w9tycho', {
    ex: [3, 8], ey: 3, my: 6, sk: 's', sl: 'E', sy: 9, sq: 11, split: 7, wb: 4,
    smile: [[4, 6, 'r'], [7, 6, 'r']],
    tufts: [[1, 2, 'n'], [10, 2, 'n'], [1, 3, 'n'], [10, 3, 'n']],
    ponder: [
      { arms: [['L', 7, 0, 'S']] },
      { arms: [['L', 7, 1, 'S']], force: [[0, 6, '.'], [0, 5, 'n']] }]
  }));

  /* ---------- Galilei (12×15): grauer Bart, brauner Mantel; hebt das Fernrohr (amazed) ---------- */
  SpriteAnim.define('w9galilei', () => {
    /* Fernrohr, 2 px breit, schräg (unten x 9–10, oben x 10–11): Tubus N mit Lichtkante n, Ringe Y an 2 Stellen,
       Linse c oben; Hand 2×2 am Fuß. In Frame 2/3 ausgezogen (2 Zeilen länger). */
    const scope = ext => {
      const top = ext ? 1 : 3, t = [[10, 9, 's'], [11, 9, 's'], [11, 10, 'N']];
      for (let y = 8; y > top; y--) {
        const x = y >= 7 ? 9 : 10;
        const ring = y === 7 || y === top + 3;
        t.push([x, y, ring ? 'Y' : 'N'], [x + 1, y, ring ? 'Y' : 'n']);
      }
      t.push([10, top, 'c'], [11, top, 'c']);
      return t;
    };
    return build('w9galilei', {
      ex: [3, 8], ey: 2, my: 5, sk: 's', sl: 'N', sy: 9, sq: 12, split: 9,
      smile: [[4, 5, 'r'], [7, 5, 'r']],
      tufts: [[1, 1, 'H'], [10, 1, 'H'], [1, 2, 'H'], [10, 2, 'H']],
      ponder: [{ force: strokeHand(7, 'n', 'N') }, { force: strokeHand(6, 'n', 'N') }],
      amazed: i => i === 0 ? {} : ({ arms: [['L', i === 3 ? 12 : 8]], force: scope(i === 2 || i === 3) })
    });
  });

  /* ---------- Kepler (12×16): Spitzbart, Halskrause, schwarzes Wams; Zirkel in der linken Hand ---------- */
  SpriteAnim.define('w9kepler', () => {
    const chin = [[7, 8, 'S'], [8, 8, 'g'], [9, 8, 'g'], [10, 9, 'g']];
    const hand = [[0, 9, 's'], [0, 10, 'g'], [0, 11, 'g'], [0, 8, 'y'], [0, 7, 'g'], [0, 6, 'g']];
    return build('w9kepler', {
      ex: [3, 8], ey: 3, my: 5, sk: 's', sl: 'g', sy: 9, sq: 13, split: 9,
      smile: [[5, 5, 'r'], [6, 5, 'r']],
      tufts: [[1, 1, 'q'], [10, 1, 'q'], [1, 2, 'q'], [10, 2, 'q']],
      ponder: [{ force: chin.concat(hand, [[1, 7, 'g'], [1, 6, 'g']]) }, { force: chin.concat(hand) }]
    });
  });
})();
