'use strict';
/* =====================================================================
   Welt 7 · Pixel-Sprites: Schmiedin Resi und Modus-Symbole
   (eigene Namen mit Präfix w7, nur per Object.assign ergänzt)
   ===================================================================== */
Object.assign(SPR, {
  /* Schmiedin Resi: rotes Kopftuch, Lederschürze */
  w7resi: [
    '...rrrrrr...',
    '..rrrrrrrr..',
    '.rrrwrrrrrr.',
    '.qqssssssqq.',
    '.qssssssssq.',
    '..skssssks..',
    '..ssssSsss..',
    '..sssrrsss..',
    '...ssssss...',
    '....ssss....',
    '..NNnssnNN..',
    '.NnnnnnnnnN.',
    'snnnnnnnnnns',
    'snnnnnnnnnns',
    '.nnnnnnnnnn.',
    '.kkk....kkk.'
  ],
  /* Labor: Strahlungskurve über einem glühenden Stab */
  w7glow: [
    '..............',
    '.k............',
    '.k....rr......',
    '.k...r..r.....',
    '.k..r....r....',
    '.k..r.....r...',
    '.k.r.......rr.',
    '.kr..........r',
    '.kkkkkkkkkkkkk',
    '..............',
    '.RRrroYYyywww.',
    '.RRrroYYyywww.',
    '..............'
  ],
  /* Wien-Rechner: Thermometer und Welle */
  w7wien: [
    '....kk........',
    '...kwwk.......',
    '...kwrk...b...',
    '...kwrk..b.b..',
    '...kwrk.b...b.',
    '...kwrkb.....b',
    '...kwrk.......',
    '...kwrk...r...',
    '..kwrrrk.r.r..',
    '.kwrrrrrkr...r',
    '.kwrrrrrk.....',
    '..kwrrrk......',
    '...kkkk.......'
  ],
  /* HRD-Sortierspiel: Mini-Diagramm mit farbigen Sternen */
  w7hrd: [
    '..............',
    'k.B.......rr..',
    'k..B.....rRRr.',
    'k...b.....rr..',
    'k....cc.......',
    'k......y......',
    'k.......yY....',
    'k.........o...',
    'k..ww......o..',
    'k..ww.......r.',
    'k.............',
    'kkkkkkkkkkkkkk'
  ],
  /* Sternleben: gelber Stern → Roter Riese → Weißer Zwerg */
  w7life: [
    '..............',
    '........rrr...',
    '.......rRRRr..',
    '..y...rRRRRRr.',
    '.yYy..rRRRRRr.',
    '..y...rRRRRRr.',
    '.......rRRRr..',
    '........rrr...',
    '..............',
    'k.k.k.k.k.k.k.',
    '..............',
    '...........W..',
    '..........WwW.',
    '...........W..'
  ],
  /* Zukunft der Sonne: aufgeblähte Sonne, daneben die winzige Erde */
  w7redgiant: [
    '.....rrrr.....',
    '...rrRRRRrr...',
    '..rRRYYYYRRr..',
    '.rRYYYYYYYYRr.',
    '.rRYYYYYYYYRr.',
    'rRYYYYYYYYYYRr',
    'rRYYYYYYYYYYRr',
    'rRYYYYYYYYYYRr',
    '.rRYYYYYYYYRr.',
    '.rRYYYYYYYYRr.',
    '..rRRYYYYRRr..',
    '...rrRRRRrr...',
    '.....rrrr...be',
    '............eb'
  ]
});
Object.assign(OUTLINE, { w7resi: '#3b4057' });
