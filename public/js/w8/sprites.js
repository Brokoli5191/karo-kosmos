'use strict';
/* =====================================================================
   Welt 8 · eigene Pixel-Sprites (Drehscheibe, Kräfte, Wetterkarte,
   Rechner) und Léon Foucault als Nebenfigur. Namen mit Präfix w8.
   ===================================================================== */
Object.assign(SPR, {
  /* Drehscheibe von oben: Speichen, Kugel am Rand, Bahn tangential weg */
  w8disc: [
    '................',
    '..............bb',
    '.....kkkkk....bb',
    '...kkWWLWWkk.b..',
    '..kkWWWLWWWrr...',
    '..kWWWWLWWWrr...',
    '.kWWWWWLWWWWWk..',
    '.kWWWWWLWWWWWk..',
    '.kLLLLLGLLLLLk..',
    '.kWWWWWLWWWWWk..',
    '.kWWWWWLWWWWWk..',
    '..kWWWWLWWWWk...',
    '..kkWWWLWWWkk...',
    '...kkWWLWWkk....',
    '.....kkkkk......',
    '................'
  ],
  /* Kugel mit echter Kraft zur Mitte (blau) und Scheinkraft nach außen (rot) */
  w8force: [
    '.......kkk.......',
    '......kyyyk......',
    '..b..kyyyyyk..r..',
    '.bb..kyyyyyk..rr.',
    'bbbbbkyyYyykrrrrr',
    '.bb..kyyyyyk..rr.',
    '..b..kyyyyyk..r..',
    '......kyyyk......',
    '.......kkk.......'
  ],
  /* Tief auf der Wetterkarte: Isobaren, T, Wind gegen den Uhrzeigersinn */
  w8low: [
    '.....kbbb......',
    '....kbb.bbb....',
    '..bb.......bb..',
    '..b..BBBBB..b..',
    '.b..B.....B..b.',
    '.b.B.rrrrr.B.b.',
    'bb.B...r...B.bb',
    'b..B...r...B..b',
    'bb.B...r...B.bb',
    '.b.B...r...B.b.',
    '.b..B.....B..b.',
    '..b..BBBBB..b..',
    '..bb.......bb..',
    '....bbb.bbk....',
    '......bbbk.....'
  ],
  /* Taschenrechner */
  w8calc: [
    'kkkkkkkkkkkk',
    'kGGGGGGGGGGk',
    'kGccccccccGk',
    'kGcbbcbbbcGk',
    'kGccccccccGk',
    'kGGGGGGGGGGk',
    'kGwwGwwGwwGk',
    'kGwwGwwGwwGk',
    'kGGGGGGGGGGk',
    'kGwwGwwGrrGk',
    'kGwwGwwGrrGk',
    'kGGGGGGGGGGk',
    'kGwwGwwGwwGk',
    'kkkkkkkkkkkk'
  ],
  /* Léon Foucault (1851): dunkles Haar, Vollbart, Gehrock mit weißem Kragen */
  w8foucault: [
    '..NNNNNNNN..',
    '.NNNNNNNNNN.',
    '.NNssssssNN.',
    '.NssssssssN.',
    '..skssssks..',
    '..ssssSsss..',
    '.NsNNNNNNsN.',
    '.NNNssssNNN.',
    '..NNNNNNNN..',
    '...NNNNNN...',
    '..GGGwwGGG..',
    '.GGGGwkwGGGG',
    '.GGGGwwwGGGG',
    '.GGGGGGGGGGG',
    '.kkkkkkkkkkk'
  ]
});
Object.assign(OUTLINE, { w8foucault: '#3b4057' });
