'use strict';
/* Frame-Animationen: Gruppe prof (Pixel-Art-Agent). Format siehe docs/release-2.0/API.md, Abschnitt 3.
   Prof. Gamma, 18×22. Augen x 5–6 / 11–12, Zeilen 6–7; Mund Zeile 13 (wie FIG_MOODS). Zweistein nutzt dieselben Frames. */
SpriteAnim.define('prof', () => {
  const B = Pix.rows('prof');
  const blinkClosed = Pix.rows('prof_blink');
  const at = (c, pts) => pts.map(([x, y]) => [x, y, c]);
  const mir = cells => cells.map(([x, y, c]) => [17 - x, y, c]);
  const set = (rows, ...lists) => Pix.set(rows, [].concat(...lists));

  /* Kopf (Zeilen 0–13) um 1 px senken: Atmen, Nicken. Zeile 14 (Hals) fällt weg. */
  const nod = rows => [Pix.blank(18, 1)[0], ...rows.slice(0, 14), ...rows.slice(15)];
  /* Stauchen: n Mantelzeilen herausnehmen, alles darüber rutscht herunter (unten bleibt der Saum). */
  const squash = (rows, n) => {
    const keep = rows.filter((_, y) => !(n >= 1 && y === 17) && !(n >= 2 && y === 19) && !(n >= 3 && y === 16));
    return [...Pix.blank(18, rows.length - keep.length), ...keep];
  };

  /* Gesichter */
  const mouthOpen = at('k', [[8, 13], [9, 13]]);
  const mouthWide = [...at('k', [[7, 13], [8, 13], [9, 13], [10, 13]]), ...at('r', [[8, 14], [9, 14]])];
  const mouthO = at('k', [[8, 13], [9, 13], [8, 14], [9, 14]]);
  const smile = [...at('s', [[8, 13], [9, 13]]), ...at('r', [[6, 13], [11, 13], [7, 14], [8, 14], [9, 14], [10, 14]])];
  const grin = [...at('r', [[6, 13], [11, 13], [7, 14], [8, 14], [9, 14], [10, 14]]), ...at('k', [[7, 13], [8, 13], [9, 13], [10, 13]])];
  const frown = [...at('r', [[7, 14], [10, 14]])];
  const eyesBig = [
    ...at('w', [[5, 6], [6, 6], [4, 7], [7, 7], [5, 8], [6, 8], [11, 6], [12, 6], [10, 7], [13, 7], [11, 8], [12, 8]]),
    ...at('k', [[5, 7], [6, 7], [11, 7], [12, 7]])
  ];
  const eyesUp = at('w', [[5, 7], [6, 7], [11, 7], [12, 7]]);        // Blick nach oben (wie prof_ponder)
  const eyesHalf = [...at('S', [[5, 6], [6, 6], [11, 6], [12, 6]]), ...at('k', [[5, 7], [6, 7], [11, 7], [12, 7]])];   // Lid halb zu (S), unten noch Auge
  const eyesShut = [...at('s', [[5, 6], [6, 6], [11, 6], [12, 6]]), ...at('k', [[5, 7], [6, 7], [11, 7], [12, 7]])];
  const eyesDown = at('s', [[5, 6], [6, 6], [11, 6], [12, 6]]);
  const browsSad = [...at('H', [[7, 4], [10, 4]]), ...at('s', [[7, 5], [10, 5]])];
  const hairTop = at('h', [[3, 0], [7, 0], [10, 0], [16, 0], [5, 0], [13, 0]]);

  /* Arme: Ärmel l (Fläche), L (Schatten), g (Kontur zum weißen Mantel/Haar), Hände s/S */
  const armUpL = [...at('s', [[0, 3], [1, 3], [0, 4], [1, 4], [0, 5], [1, 5]]), ...at('S', [[2, 4], [2, 5]]), ...at('g', [[0, 6], [1, 6]]),
    ...at('L', [[0, 7], [0, 8], [0, 9], [0, 10], [0, 11], [0, 12], [0, 13], [1, 14]]),
    ...at('l', [[1, 7], [1, 8], [1, 9], [1, 10], [1, 11], [1, 12], [1, 13], [2, 14], [2, 15]]),
    ...at('g', [[2, 7], [2, 8], [2, 9], [2, 10], [2, 11], [2, 12], [2, 13], [3, 14]])];
  const armUpR = mir(armUpL);
  /* Arm schräg halb gehoben */
  const armDiagL = [...at('s', [[0, 10], [1, 10], [0, 11], [1, 11]]), ...at('g', [[0, 12], [1, 11 + 1]]),
    ...at('L', [[1, 13], [2, 14], [3, 15]]), ...at('l', [[2, 12], [2, 13], [3, 14], [3, 13]]), ...at('g', [[3, 12], [4, 13], [4, 14], [5, 15]])];
  const armDiagR = mir(armDiagL);
  /* Arm waagrecht */
  const armOutL = [...at('s', [[0, 14], [0, 15], [0, 16]]), ...at('L', [[1, 14], [2, 14]]), ...at('l', [[1, 15], [2, 15]]), ...at('g', [[1, 16], [2, 16]])];
  const armOutR = mir(armOutL);
  /* Arm schwingt beim Gehen */
  const armSwingL = [...at('g', [[1, 16]]), ...at('L', [[0, 17], [0, 18]]), ...at('s', [[0, 19], [0, 20]])];
  const armSwingR = mir(armSwingL);
  const thumbs = [...at('s', [[16, 10], [16, 11], [16, 12], [15, 13], [16, 13], [15, 14], [16, 14], [15, 15], [16, 15]]), ...at('S', [[17, 13], [17, 14], [17, 15]]),
    ...at('g', [[14, 13], [14, 14], [14, 15]]), ...at('L', [[15, 16]])];

  /* Kopf des Frames um dx versetzen (Zeilen 0–14), Mantel bleibt */
  const tilt = (rows, dx) => {
    const head = Pix.shift(rows.slice(0, 15), dx, 0);
    return [...head, ...rows.slice(15)];
  };

  const idle0 = B;
  const idleHair = set(B, at('.', [[3, 0]]), at('h', [[4, 0]]), at('.', [[16, 1]]), at('h', [[17, 1]]));
  const idleLow = nod(B);

  /* Gehen: Füße als 2×1 N unter dem Saum; das hintere Bein hebt sich 1 Zeile in den Mantel */
  const stepA = rows => set(rows, at('N', [[3, 21], [4, 21]]), at('.', [[12, 21], [13, 21]]), at('N', [[12, 20], [13, 20]]));
  const stepB = rows => set(rows, at('N', [[13, 21], [14, 21]]), at('.', [[4, 21], [5, 21]]), at('N', [[4, 20], [5, 20]]));

  /* ---- jump: Ausholen, Strecken, Luft, Landung ---- */
  /* Hocke nur in Frame 0 (motion.js hebt danach ab), Frame 1–4 Luft (gestreckt, Arme hoch), 5 Landung gestaucht */
  const jump = [
    squash(set(B, mouthOpen), 2),
    set(B, armUpL, armUpR, mouthWide),
    set(B, armUpL, armUpR, mouthWide, at('.', [[3, 0], [6, 0], [12, 0]]), at('h', [[3, 1]])),   // Haare wehen nach unten
    set(idleHair, armUpL, armUpR, mouthOpen),
    set(B, armDiagL, armDiagR, mouthOpen),
    squash(set(B, armOutL, armOutR, smile), 2),
    squash(set(B, smile), 1),
    set(B, smile)
  ];

  /* ---- talk ---- */
  const talk = [
    B,
    set(B, mouthOpen),
    nod(set(B, mouthWide)),
    set(B, mouthOpen),
    B,
    nod(set(B, mouthOpen)),
    set(B, mouthWide),
    set(B, mouthOpen)
  ];

  /* ---- ponder ---- */
  /* Hand 2×2 (s) unter dem Kinn, Unterarm als geschlossene Fläche L mit g-Kante nach außen, keine w-Pixel */
  const ponderHand = [...at('s', [[9, 15], [10, 15], [9, 16], [10, 16]]), ...at('S', [[9, 17], [10, 17]]),
    ...at('L', [[11, 16], [12, 16], [12, 17], [13, 17], [13, 18], [14, 18], [14, 19], [15, 19]]),
    ...at('g', [[13, 16], [14, 17], [15, 18], [16, 19]])];
  const ponderRise = [...at('s', [[12, 17], [13, 17], [12, 18], [13, 18]]), ...at('S', [[12, 19], [13, 19]]),
    ...at('L', [[14, 18], [15, 18], [15, 19], [16, 19]]), ...at('g', [[16, 18]])];
  const ponderMouth = [...at('s', [[8, 13]]), ...at('r', [[9, 13], [10, 13], [11, 13]])];
  // letzter Frame = Standbild für die Miene prof_ponder: Blick nach oben, Hand am Kinn, gleiche Augenhöhe wie die Basis
  const ponder = [
    set(B, ponderRise),
    set(B, ponderHand),
    set(B, ponderHand, eyesUp, ponderMouth),
    set(B, ponderHand, eyesUp, ponderMouth, at('.', [[3, 0]]), at('h', [[4, 0]])),
    nod(set(B, ponderHand, eyesUp, ponderMouth)),
    set(B, ponderHand, eyesUp, ponderMouth)
  ];

  /* ---- amazed ---- */
  const amazedSpikes = rows => set(squash(rows, 1), hairTop);
  const amazed = [
    set(B, eyesBig),
    amazedSpikes(set(B, eyesBig, mouthO)),
    set(amazedSpikes(set(B, eyesBig, mouthO)), at('.', [[3, 0], [13, 0]]), at('h', [[2, 0], [2, 1], [14, 0], [14, 1]])),
    amazedSpikes(set(B, eyesBig, mouthO)),
    set(B, eyesBig, mouthO)
  ];

  /* ---- trip: freundliches Stolpern ---- */
  const trip = [
    set(B, eyesBig, armDiagL, armDiagR, mouthO),
    tilt(squash(set(B, eyesBig, armOutL, armOutR, mouthO), 1), -1),
    tilt(set(B, eyesBig, armDiagL, armOutR, mouthWide), 1),
    tilt(squash(set(B, eyesBig, armOutL, armDiagR, mouthO), 1), -1),
    squash(set(B, armOutL, armOutR, eyesShut, mouthOpen), 2),
    squash(set(B, armSwingL, armSwingR, smile), 1),
    set(B, grin)
  ];

  /* ---- wave ---- */
  const lean = (cells, k) => cells.map(([x, y, c]) => (y <= 9 ? [x + k, y, c] : [x, y, c]));
  const waveA = lean(armUpR, -1), waveB = armUpR, waveRaise = armDiagR;
  const wave = [
    set(B, waveRaise, smile),
    set(B, waveA, smile),
    set(B, waveA, smile),
    nod(set(B, waveA, grin)),
    set(B, waveB, smile),
    set(B, waveA, grin),
    set(B, waveB, smile),
    set(B, waveRaise, smile)
  ];

  /* ---- walk ---- */
  const walk = [
    stepA(set(B, armSwingL)),
    nod(stepA(set(B, armSwingL))),
    set(B),
    stepB(set(B, armSwingR)),
    nod(stepB(set(B, armSwingR))),
    set(B)
  ];

  /* ---- cheer ---- */
  const cheer = [
    set(B, armDiagL, armDiagR, smile),
    set(B, armUpL, armUpR, grin),
    nod(set(B, armUpL, armUpR, grin)),
    set(idleHair, armUpL, armUpR, grin, at('.', [[0, 8], [1, 8]]), at('s', [[0, 7], [1, 7]])),
    set(B, armUpL, armUpR, grin),
    nod(set(B, armUpL, armUpR, grin)),
    set(idleHair, armUpL, armUpR, grin, at('.', [[16, 8], [17, 8]]), at('s', [[16, 7], [17, 7]])),
    set(B, armDiagL, armDiagR, smile)
  ];

  /* ---- sad: geknickt, dann Daumen hoch ---- */
  const sadFace = [...eyesDown, ...browsSad, ...frown];
  const sad = [
    nod(B),
    squash(nod(set(B, sadFace)), 1),
    squash(nod(set(B, sadFace)), 2),
    squash(set(B, sadFace, at('s', [[4, 8]])), 2),
    squash(nod(set(B, sadFace)), 2),
    nod(set(B, eyesUp, smile)),
    set(B, thumbs, smile),
    set(B, thumbs, grin, eyesShut),
    nod(set(B, thumbs, grin, eyesShut)),
    set(B, thumbs, smile, eyesShut)
  ];

  /* ---- point: zeigt nach rechts ---- */
  const pointBase = [...at('g', [[13, 13], [14, 13], [15, 13]]), ...at('l', [[13, 14], [14, 14], [15, 14]]),
    ...at('L', [[13, 15], [14, 15], [15, 15]]), ...at('g', [[14, 16], [15, 16]])];
  const pointArm = [...pointBase, ...at('s', [[16, 13], [17, 13], [16, 14], [17, 14], [17, 12]]), ...at('S', [[16, 15], [17, 15]])];
  const pointArmUp = [...pointBase, ...at('s', [[16, 12], [17, 12], [16, 13], [17, 13], [17, 11]]), ...at('S', [[16, 14], [17, 14]])];
  const pointHalf = [...at('g', [[14, 15], [15, 15], [16, 16], [16, 17]]), ...at('l', [[15, 16], [16, 17]]), ...at('s', [[17, 16], [17, 17]]), ...at('L', [[15, 17], [14, 16]])];
  const point = [
    set(B, pointHalf, mouthOpen),
    set(B, pointArm, mouthWide),
    set(B, pointArmUp, mouthOpen),
    nod(set(B, pointArm, mouthWide)),
    set(B, pointArm, mouthOpen)
  ];

  return {
    idle: { fps: 3, loop: true, frames: [idle0, idleHair, idleLow, idleLow] },
    blink: { fps: 12, frames: [B, set(B, eyesHalf), blinkClosed, blinkClosed, set(B, eyesHalf), B] },
    talk: { fps: 10, loop: true, frames: talk },
    jump: { fps: 10, frames: jump, motion: 'jump', land: 5 },
    ponder: { fps: 8, frames: ponder },
    amazed: { fps: 8, frames: amazed },
    trip: { fps: 9, frames: trip, motion: 'trip' },
    wave: { fps: 8, frames: wave },
    walk: { fps: 9, loop: true, frames: walk },
    cheer: { fps: 10, frames: cheer },
    sad: { fps: 8, frames: sad },
    point: { fps: 8, frames: point }
  };
});
