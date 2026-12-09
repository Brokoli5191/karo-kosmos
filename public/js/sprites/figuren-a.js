'use strict';
/* Frame-Animationen: Gruppe figuren-a (Pixel-Art-Agent). Format siehe docs/release-2.0/API.md, Abschnitt 3.
   Nebenfiguren: michelson, morley (W1), w5sani (W5), w7resi (W7), w8foucault (W8), je neun Pflicht-Animationen.
   Alle fünf haben denselben Aufbau (12 px breit, 1-px-Augen, Mund in der Gesichtsmitte, Mantel bis zum Boden).
   Darum ein kleiner Baukasten: Gesicht, Arme und Körperform werden aus dem Basis-Sprite abgeleitet, jede Figur
   bringt ihre Maße und ihre eigene Geste (ponder) mit. Die Kontur kommt beim Rendern (OUTLINE), keine eigene.
   Reihenfolge je Frame (pose): Gesicht, Neigung, Arme/Requisiten, dann zuletzt die Körperform (stretch, sink);
   so wandern Augen, Mund und Arme mit der Verformung mit. Nur ortsfeste Dinge (Pendelschnur) kommen danach (post). */
(() => {
  const W = 12;
  const blankRows = n => Array.from({ length: n }, () => '.'.repeat(W));
  /* Armposen: [dx nach innen, dy nach oben] vom Anker aus. Rechts: x = ax - dx, links: x = ax + dx.
     Hände stehen außen am Rand (Lücke zum Kopf), der Ärmel läuft 2 px durchgehend bis zur Hand. */
  const ARM = {
    up:   { sleeve: [[0, 0], [0, 1]], hand: [[0, 2], [0, 3]] },
    up2:  { sleeve: [[0, 0], [0, 1], [0, 2]], hand: [[0, 3], [0, 4]] },
    half: { sleeve: [[0, 0]], hand: [[0, 1], [0, 2]] },
    chin: { sleeve: [[0, 0], [1, 1]], hand: [[2, 2], [3, 2]] }
  };

  function kit(c) {
    const B = Pix.rows(c.name), set = Pix.set;
    const ex = [3, 8], mx = [5, 6];
    const eyes = (F, mode) => {
      const k = [];
      for (const x of ex) {
        if (mode === 'half') k.push([x, c.eyeY, 'G']);
        else if (mode === 'closed') k.push([x, c.eyeY, 'S'], [x < 6 ? x + 1 : x - 1, c.eyeY, 'S']);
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
      for (const [x, y] of a.link || []) cells.push([x, y, c.sleeve]);
      for (const [dx, dy] of p.sleeve) cells.push([X(dx), Y(dy), c.sleeve]);
      for (const [dx, dy] of p.hand) cells.push([X(dx), Y(dy), 's']);
      for (const [dx, dy, l] of extra) cells.push([X(dx), Y(dy), l]);
      return set(F, cells);
    };
    const arms = (F, pose, pose2 = pose) => arm(arm(F, 'L', pose), 'R', pose2);   // links, rechts; null = Arm unten lassen
    /* Körperform (immer zuletzt): sink = Rumpf n Zeilen kürzer, alles darüber rutscht nach unten (Atmen, Ducken);
       stretch = eine Stirnzeile (c.cut) weg, eine Rumpfzeile dazu (Haar bleibt, Rumpf wird länger) */
    const sink = (F, n = 1) => { const o = F.slice(); for (let i = 0; i < n; i++) o.splice(c.drop, 1); return [...blankRows(n), ...o]; };
    const stretch = F => { const o = F.slice(), d = o[c.drop]; o.splice(c.cut, 1); o.splice(c.drop, 0, d); return o; };
    const lean = (F, dx) => [...Pix.shift(F.slice(0, c.sr), dx, 0), ...F.slice(c.sr)];
    const feet = (F, pat) => { const o = F.slice(); o[o.length - 1] = pat; return o; };
    /* Eine Pose in fester Reihenfolge: Gesicht, Neigung, Arme, extra (Requisiten), Körperform, post (ortsfest).
       o = { eyes, mouth, hair, lean, arms: [links, rechts], extra: F => F, stretch, sink: n, post: F => F } */
    const pose = (o = {}) => {
      let F = B;
      if (o.eyes) F = eyes(F, o.eyes);
      if (o.mouth) F = mouth(F, o.mouth);
      if (o.hair) F = hairUp(F);
      if (o.lean) F = lean(F, o.lean);
      if (o.arms) { if (o.arms[0]) F = arm(F, 'L', o.arms[0]); if (o.arms[1]) F = arm(F, 'R', o.arms[1]); }
      if (o.extra) F = o.extra(F);
      if (o.stretch) F = stretch(F);
      if (o.sink) F = sink(F, o.sink);
      return o.post ? o.post(F) : F;
    };
    return { B, c, eyes, mouth, hairUp, arm, arms, sink, stretch, lean, feet, set, pose };
  }

  /* Neun Pflicht-Animationen; k = Baukasten, g = { ponder: pose => frames, feet: [6 Muster], hands: (F, i) => F } */
  function build(k, g) {
    const { B, eyes, mouth, feet, pose } = k;
    const out = {};
    out.idle = { fps: 3, loop: true, frames: [B, pose({ sink: 1 })] };
    out.blink = { fps: 10, frames: [B, eyes(B, 'half'), eyes(B, 'closed'), eyes(B, 'half')] };
    const wide = pose({ mouth: 'wide' });
    out.talk = { fps: 9, loop: true, frames: [pose({ mouth: 'small' }), wide, B, pose({ mouth: 'wide', sink: 1 }), pose({ mouth: 'small' }), wide] };
    /* Sprung: Frame 0 = Hocke, 1 bis land-1 = Luft (gestreckt, Arme hoch), ab land Landung und Nachfedern */
    const air = (o = {}) => pose(Object.assign({ mouth: 'grin', arms: ['up', 'up'], stretch: 1 }, o));
    out.jump = {
      fps: 10, motion: 'jump', land: 5,
      frames: [
        pose({ mouth: 'grin', sink: 2 }), air({ eyes: 'closed' }), air({ arms: ['up2', 'up2'] }), air(), pose({ mouth: 'grin', arms: ['up', 'up'] }),
        pose({ mouth: 'grin', sink: 2 }), pose({ mouth: 'grin', sink: 1 }), pose({ mouth: 'grin' })
      ]
    };
    out.ponder = { fps: 8, frames: g.ponder(pose) };
    const amz = (o = {}) => pose(Object.assign({ eyes: 'wide', mouth: 'O', hair: 1 }, o));
    out.amazed = {
      fps: 8, frames: [
        pose({ eyes: 'wide', mouth: 'O', sink: 1 }), amz({ stretch: 1 }), amz({ arms: ['half', 'half'], stretch: 1 }),
        amz({ arms: ['up', 'up'] }), amz({ arms: ['up', 'up'], sink: 1 }), pose({ eyes: 'wide', mouth: 'small' })
      ]
    };
    out.trip = {
      fps: 10, motion: 'trip', frames: [
        pose({ lean: 1 }), pose({ mouth: 'small', lean: 1, arms: ['half', 'half'] }),
        pose({ eyes: 'wide', mouth: 'O', lean: 2, arms: ['up', 'half'], sink: 1 }), pose({ eyes: 'wide', mouth: 'O', lean: 2, arms: ['half', 'up'] }),
        pose({ mouth: 'small', lean: 1, arms: ['up', 'half'] }), pose({ mouth: 'grin', sink: 1 }), pose({ mouth: 'grin' }), pose({ eyes: 'right', mouth: 'grin' })
      ]
    };
    const wv = (hand, o = {}) => pose(Object.assign({ mouth: 'grin', arms: [null, hand] }, o));
    out.wave = {
      fps: 9, frames: [pose({ mouth: 'small', arms: [null, 'half'] }), wv('up'), wv('up2'), wv('up'), wv('up2'), wv('up'), wv('up2', { sink: 1 }), pose({ mouth: 'small', arms: [null, 'half'] })]
    };
    const fp = g.feet, S = [0, 1, 0, 0, 1, 0];
    out.walk = {
      fps: 9, loop: true,
      frames: fp.map((p, i) => feet(g.hands(S[i] ? pose({ sink: 1 }) : B, i), p))
    };
    return out;
  }

  /* Gehen: Hände pendeln gegengleich (Phase i), Füße je Figur */
  const FEET_COAT = ['.NNNN....NNN', '..NNNN..NNN.', '...NNNNNN...', 'NNN....NNNN.', '.NNN...NNNN.', '....NNNNNN..'];
  const walkHands = (k, lx, rx) => (F, i) => {
    const l = [11, 12, 12, 13, 12, 12][i], r = [13, 12, 11, 11, 12, 13][i];
    return k.set(F, [[lx, l, 's'], [rx, r, 's']]);
  };

  /* ================= Michelson (Welt 1): braune Jacke, rote Krawatte, dunkles Haar mit Schnurrbart ================= */
  SpriteAnim.define('michelson', () => {
    const k = kit({
      name: 'michelson', eyeY: 4, mouthY: 7, drop: 11, sr: 9, cut: 2, hair: 'q', sleeve: 'N',
      hairUp: [[2, 0], [9, 0], [1, 1], [10, 1]],
      arm: { R: { x: 11, y: 9 }, L: { x: 0, y: 9, link: [[1, 9]] } }
    });
    const { B, arm, set } = k;
    /* Geste: erst Hand ans Kinn, dann hebt er den Spiegel und dreht am Justierknopf (gelb) */
    const chin = F => arm(F, 'R', 'chin');
    const mirror = (glint, knob) => F => {
      const o = set(arm(F, 'R', 'up'), [[10, 3, 'C'], [11, 3, 'C'], [10, 4, 'C'], [11, 4, 'C'], [glint ? 11 : 10, glint ? 3 : 4, 'w'], [11, 5, 'g']]);
      return set(o, knob ? [[10, 6, 'y']] : [[10, 6, 's']]);
    };
    return build(k, {
      ponder: P => [
        P({ eyes: 'up' }), P({ eyes: 'up', extra: chin }), P({ eyes: 'up', mouth: 'side', extra: chin }),
        P({ eyes: 'right', extra: mirror(0, 1) }), P({ eyes: 'right', extra: mirror(1, 0) }), P({ eyes: 'right', extra: mirror(0, 1) }),
        P({ eyes: 'right', extra: mirror(1, 0), sink: 1 })
      ],
      feet: FEET_COAT, hands: walkHands(k, 1, 11)
    });
  });
  /* ================= Morley (Welt 1): grauer Bart, graue Weste; streicht sich nachdenklich den Bart ================= */
  SpriteAnim.define('morley', () => {
    const k = kit({
      name: 'morley', eyeY: 4, mouthY: 7, drop: 11, sr: 9, cut: 2, hair: 'H', sleeve: 'G',
      hairUp: [[2, 0], [9, 0], [1, 1], [10, 1]],
      arm: { R: { x: 11, y: 9 }, L: { x: 0, y: 9, link: [[1, 9]] } }
    });
    const { arm, set } = k;
    const chin = F => arm(F, 'R', 'chin');
    const stroke = F => set(chin(F), [[9, 7, 'G'], [9, 8, 's'], [8, 8, 's'], [8, 7, 'H']]);
    return build(k, {
      ponder: P => [
        P({ eyes: 'up' }), P({ eyes: 'up', extra: chin }), P({ eyes: 'up', extra: stroke }),
        P({ eyes: 'right', extra: chin }), P({ eyes: 'up', extra: stroke }), P({ eyes: 'right', extra: chin, sink: 1 })
      ],
      feet: FEET_COAT, hands: walkHands(k, 1, 11)
    });
  });

  /* ================= Toni (Welt 5): Sanitäter mit rot-weißer Jacke; spricht ins Funkgerät ================= */
  SpriteAnim.define('w5sani', () => {
    const k = kit({
      name: 'w5sani', eyeY: 4, mouthY: 6, drop: 13, sr: 9, cut: 2, hair: 'n', sleeve: 'r',
      hairUp: [[2, 0], [9, 0], [1, 1], [10, 1]],
      arm: { R: { x: 11, y: 9 }, L: { x: 0, y: 9, link: [[1, 9]] } }
    });
    const { arm, set } = k;
    const radio = blink => F => set(arm(F, 'R', 'up'), [[10, 3, blink ? 'y' : 'G'], [11, 3, 'G'], [10, 4, 'G'], [11, 4, 'G'], [10, 5, 'g'], [11, 5, 'G'], [11, 2, 'g'], [11, 1, 'g']]);
    return build(k, {
      ponder: P => [
        P({ eyes: 'up' }), P({ eyes: 'up', extra: radio(0) }), P({ eyes: 'up', mouth: 'small', extra: radio(1) }),
        P({ eyes: 'right', extra: radio(0) }), P({ eyes: 'right', mouth: 'small', extra: radio(1) }), P({ eyes: 'up', extra: radio(0), sink: 1 })
      ],
      feet: FEET_COAT, hands: walkHands(k, 1, 11)
    });
  });

  /* ================= Resi (Welt 7): Schmiedin mit Kopftuch und Lederschürze; hebt den Hammer ================= */
  SpriteAnim.define('w7resi', () => {
    const k = kit({
      name: 'w7resi', eyeY: 5, mouthY: 7, drop: 13, sr: 10, cut: 3, hair: 'r', sleeve: 'n',
      hairUp: [[1, 1], [10, 1], [0, 2], [11, 2]],
      arm: { R: { x: 11, y: 11, clear: [[11, 12, '.'], [11, 13, '.']] }, L: { x: 0, y: 11, clear: [[0, 12, '.'], [0, 13, '.']] } }
    });
    const { arm, set } = k;
    const hammer = dy => F => set(arm(F, 'R', 'up'), [[10, 4 + dy, 'g'], [11, 4 + dy, 'G'], [10, 5 + dy, 'G'], [11, 5 + dy, 'G'], [11, 6 + dy, 'N'], [11, 7 + dy, 'N']].filter(c => c[1] < 8));
    const chin = F => arm(F, 'R', 'chin', [], 1);
    return build(k, {
      ponder: P => [
        P({ eyes: 'up' }), P({ eyes: 'up', extra: chin }), P({ eyes: 'right', extra: hammer(0) }),
        P({ eyes: 'right', mouth: 'side', extra: hammer(1) }), P({ eyes: 'up', extra: hammer(0) }), P({ eyes: 'right', extra: hammer(1), sink: 1 })
      ],
      feet: ['.NNN.....NNN', '..NNN...NNN.', '...NNN.NNN..', 'NNN.....NNN.', '.NNN...NNN..', '...NNN..NNN.'],
      hands: (F, i) => {
        const l = [11, 12, 12, 13, 12, 12][i], r = [13, 12, 11, 11, 12, 13][i];
        return set(F, [[0, 12, '.'], [0, 13, '.'], [11, 12, '.'], [11, 13, '.'], [0, l, 's'], [0, l + 1, 's'], [11, r, 's'], [11, r + 1, 's']]);
      }
    });
  });

  /* ================= Foucault (Welt 8): Vollbart, Gehrock; stupst sein Pendel an ================= */
  SpriteAnim.define('w8foucault', () => {
    const k = kit({
      name: 'w8foucault', eyeY: 4, mouthY: 7, drop: 13, sr: 10, cut: 2, hair: 'N', sleeve: 'G',
      hairUp: [[1, 0], [10, 0], [0, 1], [11, 1]],
      arm: { R: { x: 11, y: 10 }, L: { x: 0, y: 10, link: [[1, 10]] } }
    });
    const { arm, set } = k;
    /* Pendel an der Schnur von oben (x = 11, ortsfest, also nach der Körperform); bob = Höhe der Kugel (6 ruhig, 5 angestoßen) */
    const swing = (bob, hand) => ({
      extra: F => arm(F, 'R', hand),
      post: F => {
        const cells = [];
        for (let y = 0; y < bob; y++) cells.push([11, y, 'g']);
        cells.push([11, bob, 'y'], [11, bob + 1, 'y'], [11, bob + 2, 'Y']);
        return set(F, cells);
      }
    });
    return build(k, {
      ponder: P => [
        P({ eyes: 'up' }), P(Object.assign({ eyes: 'up' }, swing(6, 'half'))), P(Object.assign({ eyes: 'up' }, swing(6, 'up'))),
        P(Object.assign({ eyes: 'up' }, swing(5, 'up'))), P(Object.assign({ eyes: 'right' }, swing(6, 'half'))),
        P(Object.assign({ eyes: 'right', mouth: 'small', sink: 1 }, swing(6, 'half')))
      ],
      feet: FEET_COAT, hands: walkHands(k, 1, 11)
    });
  });
})();
