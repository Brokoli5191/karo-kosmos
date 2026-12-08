'use strict';
/* Frame-Animationen: Gruppe einstein (Pixel-Art-Agent). Format siehe docs/release-2.0/API.md, Abschnitt 3.
   Basis 12×15: Haare Zeile 0–3, Augen (x 3 / 8, Zeile 4), Schnurrbart Zeile 6, Mund Zeile 7, Kragen Zeile 9, Mantel 10–14.
   Alle Frames werden aus dem Basis-Sprite abgeleitet; Augen- und Mundpositionen bleiben wie bei den Mienen-Sprites. */
SpriteAnim.define('einstein', () => {
  const B = Pix.rows('einstein');
  const [W] = Pix.size(B);
  const blank = '.'.repeat(W);
  const at = (c, pts) => pts.map(([x, y]) => [x, y, c]);
  const P = (r, ...groups) => Pix.set(r, groups.flat());
  const row = (r, i, s) => r.map((x, k) => (k === i ? s : x));

  /* Augen */
  const EYE = {
    half: at('G', [[3, 4], [8, 4]]),
    shut: at('S', [[3, 4], [8, 4]]),
    up: [...at('s', [[3, 4], [8, 4]]), ...at('k', [[3, 3], [8, 3]])],
    look: [...at('s', [[3, 4], [8, 4]]), ...at('k', [[4, 4], [9, 4]])],
    wide: [...at('w', [[3, 3], [8, 3]]), ...at('k', [[3, 4], [8, 4]])]
  };
  /* Mund (Zeile 7 unter dem Schnurrbart, Kinn Zeile 8) */
  const MOUTH = {
    a: at('k', [[5, 7], [6, 7]]),
    b: [...at('r', [[4, 7], [5, 7], [6, 7], [7, 7]]), ...at('R', [[5, 8], [6, 8]])],
    c: at('S', [[5, 7], [6, 7]]),
    smile: at('r', [[4, 7], [5, 7], [6, 7], [7, 7]]),
    o: [...at('r', [[5, 7], [6, 7]]), ...at('R', [[5, 8], [6, 8]])],   // Mundinneres rot, trennt sich vom Schnurrbart
    side: at('S', [[7, 7]]),
    smirk: [...at('S', [[3, 7], [4, 7]]), ...at('r', [[6, 7], [7, 7], [8, 7]])]
  };
  const BROW = at('q', [[7, 2], [8, 2], [9, 2]]);

  /* Haare: Zeile 0 (Spitzen) und Zeile 1–2 (Seitenflügel) */
  const hairB = f => row(f, 0, 'q..qqqqq..q.');
  const hairC = f => row(f, 0, '.qq.qqq.qq..');
  const hairUp = f => row(row(row(f, 0, 'q.q.q.q.q.q.'), 1, 'qqqqqqqqqqqq'), 2, 'qqqssssssqqq');
  const hairUp2 = f => row(row(row(f, 0, '.q.q.qq.q.q.'), 1, 'qqqqqqqqqqqq'), 2, 'qqqssssssqqq');

  /* Körpergeometrie: Stauchen (Kopf sinkt), Strecken (Mantel hebt ab) */
  const sq1 = f => [blank, ...f.slice(0, 13), f[14]];
  const sq2 = f => [blank, blank, ...f.slice(0, 12), f[14]];
  const air = f => row(f, 14, '..kkkkkkkk..');   // Luft: Höhe bleibt, Beine angezogen (schmaler Saum)
  /* Kopf (Zeile 0–8) seitlich verschieben, Körper bleibt */
  const headDx = (f, dx) => [...Pix.shift(f.slice(0, 9), dx, 0), ...f.slice(9)];
  const bodyDx = (f, dx) => [...f.slice(0, 9), ...Pix.shift(f.slice(9), dx, 0)];

  /* Arme: Ärmel G, Hand s. Links = x 0, rechts = x 11 */
  const ARM = {
    /* Hände über Ohrhöhe (Zeile 3–4), Ärmel G als durchgehender Arm bis Zeile 9, 1 px Luft zum Gesicht */
    lUp: [...at('G', [[0, 5], [0, 6], [0, 7], [0, 8], [0, 9], [1, 9]]), ...at('s', [[0, 3], [0, 4]])],
    rUp: [...at('G', [[11, 5], [11, 6], [11, 7], [11, 8], [11, 9], [10, 9]]), ...at('s', [[11, 3], [11, 4]])],
    rUpB: [...at('G', [[11, 4], [11, 5], [11, 6], [11, 7], [11, 8], [11, 9], [10, 9]]), ...at('s', [[11, 2], [11, 3]])],
    rUpC: [...at('G', [[11, 6], [11, 7], [11, 8], [11, 9], [10, 9]]), ...at('s', [[11, 4], [11, 5]])],
    lOut: [...at('G', [[0, 10], [0, 9], [0, 8]]), ...at('s', [[0, 7], [0, 6]])],
    rOut: [...at('G', [[11, 10], [11, 9], [11, 8]]), ...at('s', [[11, 7], [11, 6]])],
    lBack: [...at('G', [[0, 10], [0, 11], [0, 12]]), ...at('s', [[0, 13]])],
    rBack: [...at('G', [[11, 10], [11, 11], [11, 12]]), ...at('s', [[11, 13]])],
    lGone: at('.', [[1, 12], [1, 13]]),
    rGone: at('.', [[11, 12], [11, 13]]),
    chin: [...at('s', [[8, 8], [9, 8], [8, 9], [9, 9]]), ...at('G', [[10, 9], [10, 10]])],
    chinB: [...at('s', [[8, 8], [9, 8], [9, 9]]), ...at('G', [[8, 9], [10, 9], [10, 10]])],
    chest: [...at('s', [[8, 10], [9, 10]]), ...at('G', [[9, 9]])]
  };
  const F = (...g) => P(B, ...g);

  /* ---- idle: ruhig atmen, Haar wippt, Schalk-Grinsen ---- */
  const idle = [B, hairB(B), sq1(B), sq1(B)];   // Haar nur einmal pro Zyklus, Atmen mit Pause

  /* ---- blink: halb – zu – halb (Pose wie idle 0) ---- */
  const blink = [F(EYE.half), F(EYE.shut), F(EYE.shut), F(EYE.half)];

  /* ---- talk: Mundstellungen, Nicken ---- */
  const talk = [F(MOUTH.a), F(MOUTH.b), sq1(F(MOUTH.a)), F(MOUTH.smile), F(MOUTH.b), F(MOUTH.c)];

  /* ---- jump (land = 5) ---- */
  const cheerA = hairUp(F(EYE.shut, MOUTH.smile, ARM.lUp, ARM.rUp));
  const jump = [
    sq2(F(EYE.shut, MOUTH.smile)),                       // 0 Ausholen, tief
    air(hairB(F(EYE.shut, MOUTH.smile, ARM.lUp, ARM.rUp))), // 1 Abheben
    air(cheerA),                                         // 2 oben, Haare fliegen
    air(hairUp2(F(EYE.shut, MOUTH.smile, ARM.lUp, ARM.rUpB))), // 3 oben, Haare zurück
    air(hairB(F(EYE.shut, MOUTH.smile, ARM.lUp, ARM.rUp))),    // 4 fallend
    sq2(F(EYE.shut, MOUTH.smile, ARM.lOut, ARM.rOut)),   // 5 Landung (Staub)
    sq1(hairB(F(MOUTH.smile))),                          // 6 Nachfedern
    F(MOUTH.smile)                                       // 7 normal
  ];

  /* ---- cheer: beide Arme hoch, Freude ---- */
  const ch = (extra = []) => F(EYE.shut, MOUTH.smile, ARM.lUp, ARM.rUp, extra);
  const cheer = [
    sq1(F(EYE.shut, MOUTH.smile, ARM.lOut, ARM.rOut)),
    ch(), hairUp(ch()), sq1(hairUp2(ch())), ch(), hairUp(ch()), sq1(ch()), ch()
  ];

  /* ---- ponder: Hand ans Kinn, Blick nach oben ---- */
  const ponder = [
    F(ARM.chest),
    F(EYE.up, ARM.chinB, MOUTH.side),
    F(EYE.up, ARM.chin, MOUTH.side),
    F(EYE.up, ARM.chin, MOUTH.side, BROW),
    F(EYE.up, ARM.chinB, MOUTH.side, BROW),
    F(EYE.look, ARM.chin, MOUTH.side, BROW)   // Standbild für die Miene einstein_ponder (Augen auf Basis-Höhe)
  ];

  /* ---- amazed: große Augen, O-Mund, Haare stehen ab ---- */
  const am = (extra = []) => F(EYE.wide, MOUTH.o, extra);
  const amazed = [
    sq1(am()),
    air(hairUp(am())),
    hairUp2(am()),
    hairUp(am(ARM.lOut, ARM.rOut)),
    am()                                  // Standbild für die Miene einstein_amazed: Augenhöhe wie Basis
  ];

  /* ---- trip: freundliches Stolpern, Arme rudern, gefangen, Grinsen ---- */
  /* Kopf zuerst versetzen, Arme danach aufsetzen: so bleiben sie innerhalb der Leinwand */
  const lean = (face, dx, ...arms) => P(headDx(face, dx), ...arms);
  const trip = [
    hairB(F(EYE.wide, MOUTH.a)),                                                    // 0 bemerkt es
    lean(F(EYE.wide, MOUTH.o), 1, ARM.lUp, ARM.rBack),                              // 1 kippt vor
    sq1(lean(F(EYE.wide, MOUTH.o), 1, ARM.lUp, ARM.rOut)),                          // 2 rudert
    sq2(lean(hairC(F(EYE.wide, MOUTH.o)), 0, ARM.lOut, ARM.rOut)),                  // 3 tiefster Punkt
    air(hairUp(F(EYE.wide, MOUTH.o, ARM.lUp, ARM.rUp))),                           // 4 fängt sich
    sq1(hairB(F(EYE.shut, MOUTH.smile, ARM.lOut, ARM.rOut))),                      // 5 federt
    F(EYE.shut, MOUTH.smirk),                                                       // 6 Grinsen
    F(MOUTH.smirk, at('S', [[8, 4]]))                                               // 7 Schalk
  ];

  /* ---- wave: rechter Arm hoch, winken ---- */
  const wv = (arm, extra = []) => F(MOUTH.smile, arm, extra);
  const wave = [
    wv(ARM.rUp),
    wv(ARM.rUpB),
    wv(ARM.rUpC),
    hairB(wv(ARM.rUpB)),
    wv(ARM.rUp),
    wv(ARM.rUpB, EYE.shut),
    wv(ARM.rUpC),
    wv(ARM.rUp)
  ];

  /* ---- walk: Schritt auf der Stelle, Schuhe N (auch im Dunkelthema sichtbar), Arme gegengleich ---- */
  const feet = (f, s) => row(f, 14, s);
  const walk = [
    feet(F(ARM.lBack, ARM.rGone), '.NNNN...NNN.'),
    hairB(sq1(feet(F(), '..NNNNNNNN..'))),
    feet(F(ARM.rBack, ARM.lGone), '.NNN...NNNN.'),
    sq1(feet(F(), '..NNNNNNNN..'))
  ];

  return {
    idle: { fps: 3, loop: true, frames: idle },
    blink: { fps: 10, frames: blink },
    talk: { fps: 10, loop: true, frames: talk },
    jump: { fps: 10, frames: jump, motion: 'jump', land: 5 },
    ponder: { fps: 8, frames: ponder },
    amazed: { fps: 10, frames: amazed },
    trip: { fps: 10, frames: trip, motion: 'trip' },
    wave: { fps: 8, frames: wave },
    walk: { fps: 8, loop: true, frames: walk },
    cheer: { fps: 10, frames: cheer }
  };
});
