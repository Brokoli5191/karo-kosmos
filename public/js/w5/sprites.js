'use strict';
/* =====================================================================
   Welt 5 · Pixel-Sprites: Rettungsauto, Sanitäter Toni, Sirene, Ohr
   und Modus-Symbole. Eigene Namen mit Präfix w5, damit nichts kollidiert.
   ===================================================================== */
Object.assign(SPR, {
  /* Rettungsauto von der Seite, Fahrtrichtung rechts, zwei Blaulichter */
  w5amb: [
    '..kbBk.........kbBk.......',
    '.kkkkkkkkkkkkkkkkkkkk.....',
    '.kwwwwwwwwwwwwwwwwwwk.....',
    '.kwwwwwwwwwwwwwwwwwwkkkk..',
    '.kwwwwwwwwwwwwwwwwwwkwcck.',
    '.kwwwwwwwwwwwwwwwwwwkwccck',
    '.krrrrrrrrrrrrrrrrrrrrrrrk',
    '.kwwwwwwwwwwwwwwwwwwwwwwwk',
    '.kwwwwwwwwwwwwwwwwwwwwwwyk',
    '.kWWWWWWWWWWWWWWWWWWWWWWWk',
    '.kkkkqqqkkkkkkkkkkkqqqkkkk',
    '....qGGq..........qGGq....',
    '.....qq............qq.....'
  ],
  /* Sanitäter Toni: rot-weiße Jacke mit Reflexstreifen */
  w5sani: [
    '...nnnnnn...',
    '..nnnnnnnn..',
    '..nssssssn..',
    '..ssssssss..',
    '..skssssks..',
    '..ssssSsss..',
    '..sssrrsss..',
    '...ssssss...',
    '....ssss....',
    '..rrrwwrrr..',
    '.rrrrwwrrrrr',
    '.rWWWWWWWWWr',
    '.rrrrrrrrrrr',
    '.rrrrrrrrrrr',
    '.kkkkkkkkkkk'
  ],
  /* Sirene mit Blaulicht (Quelle im Labor) */
  w5siren: [
    '...kkkk...',
    '..kBBbbk..',
    '.kBbbbbbk.',
    '.kbbbbbbk.',
    '.kbbbbbbk.',
    'kkkkkkkkkk',
    'kGgggggggk',
    'kGGGGGGGGk',
    'kkkkkkkkkk'
  ],
  /* Ohr (Messpunkt im Labor) */
  w5ear: [
    '..kkkkk..',
    '.ksssssk.',
    'kssSSSssk',
    'ksSkkkSsk',
    'ksSk.kSsk',
    'ksSSksSsk',
    '.kssSSSsk',
    '..kssSsk.',
    '..ksssk..',
    '.kssk....',
    '.kkk.....'
  ],
  /* Modus: Wellenfronten-Labor – vorne eng, hinten weit */
  w5waves: [
    '..............',
    '.k............',
    'k..k....k.k.k.',
    'k.k......k.k.k',
    'k.k......k.k.k',
    'k.k..rr..k.k.k',
    'k.k..rr..k.k.k',
    'k.k......k.k.k',
    'k.k......k.k.k',
    'k..k....k.k.k.',
    '.k............',
    '..............'
  ],
  /* Modus: Schall gegen Licht – Lautsprecher und Glühbirne */
  w5sl: [
    '.........kkk..',
    '........kyyyk.',
    '.......kyyyyyk',
    '.k.....kyyyyyk',
    'kk..k..kyyyyyk',
    'kkk..k..kyyyk.',
    'kkk..k..kyyyk.',
    'kk..k....kGk..',
    '.k.......kGk..',
    '.........kkk..'
  ],
  /* Modus: Rechen-Trainer */
  w5calc: [
    'kkkkkkkkkkkk',
    'kGGGGGGGGGGk',
    'kGcccccccCGk',
    'kGcccccccCGk',
    'kGGGGGGGGGGk',
    'kGwkwkwkrkGk',
    'kGGGGGGGGGGk',
    'kGwkwkwkrkGk',
    'kGGGGGGGGGGk',
    'kGwkwkwkbkGk',
    'kGGGGGGGGGGk',
    'kkkkkkkkkkkk'
  ],
  /* Modus: Spektrallinien-Detektiv – Spektrum mit Linien, Pfeil nach Rot */
  w5spec: [
    'kkkkkkkkkkkkkk',
    'kvbbkCeeyykork',
    'kvbbkCeeyykork',
    'kvbbkCeeyykork',
    'kvbbkCeeyykork',
    'kkkkkkkkkkkkkk',
    '..........r...',
    '..rrrrrrrrrrr.',
    '..........r...'
  ],
  /* Modus: Grußkarten-Zähler – Kuvert mit Herz */
  w5card: [
    'kkkkkkkkkkkkkk',
    'kwkwwwwwwwwkwk',
    'kwwkwwwwwwkwwk',
    'kwwwkwwwwkwwwk',
    'kwwwwkwwkwwwwk',
    'kwwwwwkkwwwwwk',
    'kwwwwwwwwwrwrk',
    'kwwwwwwwwwrrrk',
    'kwwwwwwwwwwrwk',
    'kkkkkkkkkkkkkk'
  ]
});
Object.assign(OUTLINE, { w5sani: '#3b4057' });
