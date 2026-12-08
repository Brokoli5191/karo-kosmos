'use strict';
/* Frame-Animationen: Gruppe figuren-a (Pixel-Art-Agent). Format siehe docs/release-2.0/API.md, Abschnitt 3.
   Nebenfiguren: michelson, morley (W1), w5sani (W5), w7resi (W7), w8foucault (W8), je neun Pflicht-Animationen.
   Alle fünf haben denselben Aufbau (12 px breit, 1-px-Augen, Mund in der Gesichtsmitte, Mantel bis zum Boden).
   Darum ein kleiner Baukasten: Gesicht, Arme und Körperform werden aus dem Basis-Sprite abgeleitet, jede Figur
   bringt ihre Maße und ihre eigene Geste (ponder) mit. Die Kontur kommt beim Rendern (OUTLINE), keine eigene. */
(() => {
  const W = 12;
  const blankRows = n => Array.from({ length: n }, () => '.'.repeat(W));
  /* Armposen: [dx nach innen, dy nach oben] vom Anker aus. Rechts: x = ax - dx, links: x = ax + dx. */
  const ARM = {
    up:     { sleeve: [[0, 0], [0, 1]], hand: [[0, 2], [0, 3]] },
    upIn:   { sleeve: [[0, 0], [1, 1]], hand: [[1, 2], [1, 3]] },
    half:   { sleeve: [[0, 0]], hand: [[0, 1], [0, 2]] },
    halfIn: { sleeve: [[0, 0]], hand: [[1, 1], [1, 2]] },
    chin:   { sleeve: [[0, 0], [1, 1]], hand: [[2, 2], [3, 2]] }
  };

  function kit(c) {
    const B = Pix.rows(c.name), set = Pix.set;
    const ex = [3, 8], mx = [5, 6];
    const eyes = (F, mode) => {
      const k = [];
      for (const x of ex) {
        if (mode === 'half') k.push([x, c.eyeY, 'S']);
        else if (mode === 'closed') k.push([x, c.eyeY, 's']);
        else if (mode === 'up') k.push([x, c.eyeY, 's'], [x, c.eyeY - 1, 'k']);
        else if (mode === 'left') k.push([x, c.eyeY, 's'], [x - 1, c.eyeY, 'k']);
        else if (mode === 'right') k.push([x, c.eyeY, 's'], [x + 1, c.eyeY, 'k']);
        else if (mode === 'wide') k.push([x, c.eyeY - 1, 'w'], [x, c.eyeY, 'k']);
      }
      return set(F, k);
    };
    const mouth = (F, mode) => {
      const y = c.mouthY;
      if (mode === 'small') return set(F, [[5, y, 'R'], [6, y, 'R']]);
      if (mode === 'wide') return set(F, [[5, y, 'k'], [6, y, 'k'], [5, y + 1, 'R'], [6, y + 1, 'R']]);
      if (mode === 'O') return set(F, [[5, y, 'k'], [6, y, 'k'], [5, y + 1, 'k'], [6, y + 1, 'k']]);
      if (mode === 'grin') return set(F, [[4, y, 'R'], [5, y, 'w'], [6, y, 'w'], [7, y, 'R']]);
      if (mode === 'side') return set(F, [[5, y, 's'], [6, y, 'R'], [7, y, 'R']]);
      return F;
    };
    const hairUp = F => set(F, c.hairUp.map(([x, y]) => [x, y, c.hair]));
    /* Arm: side 'R' | 'L', pose aus ARM, dy = Anker nach oben schieben, extra = [[dx, dy, letter]] */
    const arm = (F, side, pose, extra = [], dyShift = 0) => {
      const a = c.arm[side], p = ARM[pose], cells = [], X = dx => (side === 'R' ? a.x - dx : a.x + dx), Y = dy => a.y - dy - dyShift;
      for (const [x, y, l] of a.clear || []) cells.push([x, y, l]);
      for (const [dx, dy] of p.sleeve) cells.push([X(dx), Y(dy), c.sleeve]);
      for (const [dx, dy] of p.hand) cells.push([X(dx), Y(dy), 's']);
      for (const [dx, dy, l] of extra) cells.push([X(dx), Y(dy), l]);
      return set(F, cells);
    };
    const arms = (F, pose, pose2 = pose) => arm(arm(F, 'L', pose), 'R', pose2);
    /* Körperform: sink = 1 Zeile kürzer (Atmen, Ducken), stretch = Kopfzeile weg, Rumpfzeile dazu (gestreckt) */
    const sink = (F, n = 1) => { const o = F.slice(); for (let i = 0; i < n; i++) o.splice(c.drop, 1); return [...blankRows(n), ...o]; };
    const stretch = F => { const o = F.slice(), d = o[c.drop]; o.shift(); o.splice(c.drop, 0, d); return o; };
    const lean = (F, dx) => [...Pix.shift(F.slice(0, c.sr), dx, 0), ...F.slice(c.sr)];
    const feet = (F, pat) => { const o = F.slice(); o[o.length - 1] = pat; return o; };
    return { B, c, eyes, mouth, hairUp, arm, arms, sink, stretch, lean, feet, set };
  }

  /* Neun Pflicht-Animationen; k = Baukasten, g = { ponder: frames, feet: [6 Muster], hands: (F, i) => F } */
  function build(k, g) {
    const { B, eyes, mouth, hairUp, arms, arm, sink, stretch, lean, feet } = k;
    const grin = F => mouth(F, 'grin');
    const R = eyes(B, 'right'), L = eyes(B, 'left');
    const out = {};
    out.idle = { fps: 3, loop: true, frames: [B, R, sink(R), sink(L)] };
    out.blink = { fps: 10, frames: [B, eyes(B, 'half'), eyes(B, 'closed'), eyes(B, 'half')] };
    out.talk = { fps: 9, loop: true, frames: [mouth(B, 'small'), mouth(B, 'wide'), B, sink(mouth(B, 'wide')), mouth(B, 'small'), mouth(B, 'wide')] };
    const air = F => arms(stretch(F), 'up');
    out.jump = {
      fps: 10, motion: 'jump', land: 5,
      frames: [grin(B), grin(sink(B)), grin(sink(B, 2)), air(grin(eyes(B, 'closed'))), air(grin(B)), grin(sink(B, 2)), grin(sink(B)), grin(B)]
    };
    out.ponder = { fps: 8, frames: g.ponder };
    const amz = F => hairUp(mouth(eyes(F, 'wide'), 'O'));
    out.amazed = {
      fps: 8, frames: [
        mouth(eyes(sink(B), 'wide'), 'O'), amz(stretch(B)), arms(amz(stretch(B)), 'half'),
        arms(amz(B), 'upIn'), arms(amz(sink(B)), 'upIn'), mouth(eyes(B, 'wide'), 'small')
      ]
    };
    out.trip = {
      fps: 10, motion: 'trip', frames: [
        lean(B, 1), mouth(lean(arm(arm(B, 'L', 'half'), 'R', 'half'), 1), 'small'),
        mouth(sink(lean(arms(eyes(B, 'wide'), 'up', 'half'), 2)), 'O'), mouth(lean(arms(eyes(B, 'wide'), 'half', 'up'), 2), 'O'),
        mouth(lean(arms(B, 'upIn', 'halfIn'), 1), 'small'), grin(sink(B)), grin(B), grin(eyes(B, 'right'))
      ]
    };
    const wv = (pose, F = B) => grin(arm(F, 'R', pose));
    out.wave = {
      fps: 9, frames: [mouth(arm(B, 'R', 'half'), 'small'), wv('up'), wv('upIn'), wv('up'), wv('upIn'), wv('up'), wv('upIn', sink(B)), mouth(arm(B, 'R', 'half'), 'small')]
    };
    const fp = g.feet, S = [0, 1, 0, 0, 1, 0];
    out.walk = {
      fps: 9, loop: true,
      frames: fp.map((p, i) => feet(g.hands(S[i] ? sink(B) : B, i), p))
    };
    return out;
  }

  /* Gehen: Hände pendeln gegengleich (Phase i), Füße je Figur */
  const FEET_COAT = ['.kkkk....kkk', '..kkkk..kkk.', '...kkkkkk...', 'kkk....kkkk.', '.kkk...kkkk.', '....kkkkkk..'];
  const handsCoat = (k) => (F, i) => {
    const ph = [-1, 0, 0, 1, 0, 0][i] + (i === 2 ? -0 : 0);
    const l = [11, 12, 13][ph + 1] ?? 12, r = [13, 12, 11][ph + 1] ?? 12;
    return k.set(F, [[0, i === 2 ? 11 : l, 's'], [11, i === 5 ? 11 : r, 's']]);
  };
  const walkHands = (k, lx, rx) => (F, i) => {
    const l = [11, 12, 12, 13, 12, 12][i], r = [13, 12, 11, 11, 12, 13][i];
    return k.set(F, [[lx, l, 's'], [rx, r, 's']]);
  };

  /* ================= Michelson (Welt 1): braune Jacke, rote Krawatte, dunkles Haar mit Schnurrbart ================= */
  SpriteAnim.define('michelson', () => {
    const k = kit({
      name: 'michelson', eyeY: 4, mouthY: 7, drop: 11, sr: 9, hair: 'q', sleeve: 'N',
      hairUp: [[2, 0], [9, 0], [1, 1], [10, 1]],
      arm: { R: { x: 11, y: 9 }, L: { x: 1, y: 9 } }
    });
    const { B, eyes, mouth, arm, set, sink } = k;
    /* Geste: erst Hand ans Kinn, dann hebt er den Spiegel und dreht am Justierknopf (gelb) */
    const up = F => eyes(F, 'up');
    const chin = F => arm(F, 'R', 'chin');
    const mirror = (F, glint, knob) => {
      let o = arm(F, 'R', 'up');
      o = set(o, [[10, 3, 'C'], [11, 3, 'C'], [10, 4, 'C'], [11, 4, 'C'], [glint ? 11 : 10, glint ? 3 : 4, 'w'], [11, 5, 'g']]);
      return set(o, knob ? [[10, 6, 'y']] : [[10, 6, 's']]);
    };
    return build(k, {
      ponder: [up(B), up(chin(B)), up(mouth(chin(B), 'side')), mirror(eyes(B, 'right'), 0, 1), mirror(eyes(B, 'right'), 1, 0), mirror(eyes(B, 'right'), 0, 1), mirror(sink(eyes(B, 'right')), 1, 0)],
      feet: FEET_COAT, hands: walkHands(k, 0, 11)
    });
  });
  /* ================= Morley (Welt 1): grauer Bart, graue Weste; streicht sich nachdenklich den Bart ================= */
  SpriteAnim.define('morley', () => {
    const k = kit({
      name: 'morley', eyeY: 4, mouthY: 7, drop: 11, sr: 9, hair: 'H', sleeve: 'G',
      hairUp: [[2, 0], [9, 0], [1, 1], [10, 1]],
      arm: { R: { x: 11, y: 9 }, L: { x: 1, y: 9 } }
    });
    const { B, eyes, arm, sink, set } = k;
    const up = F => eyes(F, 'up');
    const chin = F => arm(F, 'R', 'chin');
    const stroke = F => set(chin(F), [[9, 7, 'G'], [9, 8, 's'], [8, 8, 's'], [8, 7, 'H']]);
    return build(k, {
      ponder: [up(B), up(chin(B)), up(stroke(B)), eyes(chin(B), 'right'), up(stroke(B)), eyes(sink(chin(B)), 'right')],
      feet: FEET_COAT, hands: walkHands(k, 0, 11)
    });
  });

  /* ================= Toni (Welt 5): Sanitäter mit rot-weißer Jacke; spricht ins Funkgerät ================= */
  SpriteAnim.define('w5sani', () => {
    const k = kit({
      name: 'w5sani', eyeY: 4, mouthY: 6, drop: 13, sr: 9, hair: 'n', sleeve: 'r',
      hairUp: [[2, 0], [9, 0], [1, 1], [10, 1]],
      arm: { R: { x: 11, y: 9 }, L: { x: 1, y: 9 } }
    });
    const { B, eyes, mouth, arm, set, sink } = k;
    const radio = (F, blink, talk) => {
      const o = set(arm(F, 'R', 'up'), [[10, 3, blink ? 'y' : 'G'], [11, 3, 'G'], [10, 4, 'G'], [11, 4, 'G'], [10, 5, 'g'], [11, 5, 'G'], [11, 2, 'g'], [11, 1, 'g']]);
      return talk ? mouth(o, 'small') : o;
    };
    return build(k, {
      ponder: [eyes(B, 'up'), radio(eyes(B, 'up'), 0, 0), radio(eyes(B, 'up'), 1, 1), radio(eyes(B, 'right'), 0, 0), radio(eyes(B, 'right'), 1, 1), radio(sink(eyes(B, 'up')), 0, 0)],
      feet: FEET_COAT, hands: walkHands(k, 0, 11)
    });
  });

  /* ================= Resi (Welt 7): Schmiedin mit Kopftuch und Lederschürze; hebt den Hammer ================= */
  SpriteAnim.define('w7resi', () => {
    const k = kit({
      name: 'w7resi', eyeY: 5, mouthY: 7, drop: 13, sr: 10, hair: 'r', sleeve: 'n',
      hairUp: [[1, 1], [10, 1], [0, 2], [11, 2]],
      arm: { R: { x: 11, y: 11, clear: [[11, 12, '.'], [11, 13, '.']] }, L: { x: 0, y: 11, clear: [[0, 12, '.'], [0, 13, '.']] } }
    });
    const { B, eyes, mouth, arm, set, sink } = k;
    const hammer = (F, dy) => set(arm(F, 'R', 'up'), [[10, 4 + dy, 'g'], [11, 4 + dy, 'G'], [10, 5 + dy, 'G'], [11, 5 + dy, 'G'], [11, 6 + dy, 'N'], [11, 7 + dy, 'N']].filter(c => c[1] < 8));
    const chin = F => arm(F, 'R', 'chin', [], 1);
    return build(k, {
      ponder: [eyes(B, 'up'), eyes(chin(B), 'up'), hammer(eyes(B, 'right'), 0), hammer(mouth(eyes(B, 'right'), 'side'), 1), hammer(eyes(B, 'up'), 0), hammer(sink(eyes(B, 'right')), 1)],
      feet: ['.kkk.....kkk', '..kkk...kkk.', '...kkk.kkk..', 'kkk.....kkk.', '.kkk...kkk..', '...kkk..kkk.'],
      hands: (F, i) => {
        const l = [11, 12, 12, 13, 12, 12][i], r = [13, 12, 11, 11, 12, 13][i];
        return set(F, [[0, 12, '.'], [0, 13, '.'], [11, 12, '.'], [11, 13, '.'], [0, l, 's'], [0, l + 1, 's'], [11, r, 's'], [11, r + 1, 's']]);
      }
    });
  });

  /* ================= Foucault (Welt 8): Vollbart, Gehrock; stupst sein Pendel an ================= */
  SpriteAnim.define('w8foucault', () => {
    const k = kit({
      name: 'w8foucault', eyeY: 4, mouthY: 7, drop: 13, sr: 10, hair: 'N', sleeve: 'G',
      hairUp: [[1, 0], [10, 0], [0, 1], [11, 1]],
      arm: { R: { x: 11, y: 10 }, L: { x: 1, y: 10 } }
    });
    const { B, eyes, mouth, arm, set, sink } = k;
    /* Pendel an der Schnur von oben (x = 11); bob = Höhe der Kugel (6 ruhig, 5 angestoßen) */
    const pendulum = (F, bob, hand) => {
      const cells = [];
      for (let y = 0; y < bob; y++) cells.push([11, y, 'g']);
      cells.push([11, bob, 'y'], [11, bob + 1, 'y'], [11, bob + 2, 'Y']);
      return set(arm(F, 'R', hand), cells);
    };
    return build(k, {
      ponder: [eyes(B, 'up'), pendulum(eyes(B, 'up'), 6, 'half'), pendulum(eyes(B, 'up'), 6, 'up'), pendulum(eyes(B, 'up'), 5, 'up'), pendulum(eyes(B, 'right'), 6, 'half'), pendulum(mouth(eyes(sink(B), 'right'), 'small'), 6, 'half')],
      feet: FEET_COAT, hands: walkHands(k, 0, 11)
    });
  });
})();
