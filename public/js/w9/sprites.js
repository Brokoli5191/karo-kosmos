'use strict';
/* =====================================================================
   Welt 9 · Pixel-Sprites: Nebenfiguren (Eratosthenes, Tycho, Galilei,
   Kepler), Modus-Symbole und das neu gezeichnete Welt-Symbol iW9
   (Sonne im Brennpunkt der Ellipse, nicht in der Mitte!).
   ===================================================================== */
Object.assign(SPR, {
  /* Welt-Symbol: Ellipse, Sonne im linken Brennpunkt, Planet auf der Bahn */
  iW9: [
    '......kkkk......',
    '...kkk....kkk...',
    '..k.........BB..',
    '.k..........bbk.',
    'k..............k',
    'k.yyy..........k',
    'k.yYy..........k',
    'k.yyy..........k',
    'k..............k',
    '.k............k.',
    '..k..........k..',
    '...kkk....kkk...',
    '......kkkk......'
  ],
  /* Eratosthenes: Lorbeerkranz, weißer Bart, Toga */
  w9erato: [
    '...eEeEeE...',
    '..eHHHHHHe..',
    '..HssssssH..',
    '..skssssks..',
    '..ssssSsss..',
    '..hssssssh..',
    '..hhsrrshh..',
    '..hhhhhhhh..',
    '...hhhhhh...',
    '....hhhh....',
    '..ppppWppp..',
    '.pppppWpppp.',
    '.ppppWppppp.',
    '.pppWpppppp.',
    '.pppppppppp.',
    '.kkkkkkkkkk.'
  ],
  /* Tycho Brahe: Schnurrbart, Halskrause (und die Messingnase) */
  w9tycho: [
    '....ssss....',
    '..nssssssn..',
    '..nssssssn..',
    '..skssssks..',
    '..ssssYsss..',
    '.nnnnnnnnnn.',
    'nn.ssrrss.nn',
    '...ssssss...',
    '....ssss....',
    '..wWwWwWww..',
    '.wWwWwWwWww.',
    '.EEEEkkEEEE.',
    '.EEEEkkEEEE.',
    '.EEEEEEEEEE.',
    '.kkkkkkkkkk.'
  ],
  /* Galileo Galilei: grauer Bart, brauner Mantel */
  w9galilei: [
    '...HHHHHH...',
    '..HssssssH..',
    '..skssssks..',
    '..ssssSsss..',
    '..HssssssH..',
    '..HHsrrsHH..',
    '..HHHHHHHH..',
    '...HHHHHH...',
    '....HHHH....',
    '..NNNwwNNN..',
    '.NNNNwwNNNN.',
    '.NNNNNNNNNN.',
    '.NNNNNNNNNN.',
    '.NNNNNNNNNN.',
    '.kkkkkkkkkk.'
  ],
  /* Johannes Kepler: Spitzbart, Halskrause, schwarzes Wams */
  w9kepler: [
    '...qqqqqq...',
    '..qqqqqqqq..',
    '..qssssssq..',
    '..skssssks..',
    '..ssssSsss..',
    '..sqqqqqqs..',
    '...ssqqss...',
    '....sqqs....',
    '.....qq.....',
    '..wWwWwWww..',
    '.wWwWwWwWww.',
    '.GGGGkkGGGG.',
    '.GGGGkkGGGG.',
    '.GGGGkkGGGG.',
    '.GGGGGGGGGG.',
    '.kkkkkkkkkk.'
  ],
  /* Beweis-Sammler: Lupe über der Erdkugel */
  w9iBeweis: [
    '...kkkkk......',
    '..kcbbeek.....',
    '.kcbeebbbk....',
    '.kbbbbeebk....',
    '.kbeebbbbk....',
    '.kbbbbeebk....',
    '..kbbbbbk.....',
    '...kkkkkGk....',
    '.........kGk..',
    '..........kGk.',
    '...........kGk',
    '............kk'
  ],
  /* Eratosthenes-Experiment: Sonnenstrahlen, Stab und Schatten */
  w9iErato: [
    'yy............',
    'yYy...........',
    '.yy.y.........',
    '.....y...k....',
    '......y..k....',
    '.......y.k....',
    '........yk....',
    '.........kGGGG',
    'nnnnnnnnnnnnnn',
    'NNNNNNNNNNNNNN'
  ],
  /* Planetarium: Schleife des Mars vor den Sternen */
  w9iLoop: [
    '.y..........y.',
    '.....kkkk.....',
    '....k....k....',
    '...k......k...',
    '...k......k...',
    'kkkkkkkk..k...',
    '...k....kk....',
    '....kkkk.kkkrr',
    '............rr',
    '..y.......y...'
  ],
  /* Kepler-Labor: Ellipse mit Faden und zwei Nadeln */
  w9iKepler: [
    '.....kkkk.....',
    '...kk.nyn.kk..',
    '..k..n...n..k.',
    '.k..n.....n..k',
    'k..n.......n.k',
    'k.r.........rk',
    'k.R.........Rk',
    '.k...........k',
    '..k.........k.',
    '...kk.....kk..',
    '.....kkkkk....'
  ],
  /* Zeitstrahl: Linie mit Marken und Zetteln */
  w9iTime: [
    '.pp...pp...pp.',
    '.pp...pp...pp.',
    '..k....k....k.',
    '..k....k....k.',
    'kkkkkkkkkkkkkkk',
    '..r....b....e.',
    '..............'
  ],
  /* Rechen-Trainer: Rechenschieber-Taschenrechner */
  w9iCalc: [
    '.kkkkkkkkkk.',
    '.kcccccccck.',
    '.kcGGGGGGck.',
    '.kcccccccck.',
    '.kkkkkkkkkk.',
    '.kWkWkWkrk..',
    '.kkkkkkkkk..',
    '.kWkWkWkrk..',
    '.kkkkkkkkk..',
    '.kWkWkWkbk..',
    '.kkkkkkkkk..'
  ],
  /* Himmelsglobus (Armillarsphäre) als Deko */
  w9globe: [
    '......k.......',
    '....kkykk.....',
    '..kk.yYy.kk...',
    '.k..y.Y.y..k..',
    '.kyyyyYyyyyk..',
    'k...y.Y.y...k.',
    '.k...yYy...k..',
    '..kk..Y..kk...',
    '....kkkkk.....',
    '......k.......',
    '.....kkk......',
    '...nnnnnnn....',
    '..NNNNNNNNN...'
  ]
});
Object.assign(OUTLINE, { w9erato: '#3b4057', w9tycho: '#3b4057', w9galilei: '#3b4057', w9kepler: '#3b4057' });
