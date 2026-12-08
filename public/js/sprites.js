'use strict';
/* =====================================================================
   Pixel-Sprites: Zeilen aus Buchstaben, jeder Buchstabe = eine Farbe.
   '.' = durchsichtig. Gerendert einmal auf Canvas, dann als data-URL.
   ===================================================================== */
const PAL = {
  k: '#1a1c33', w: '#ffffff', W: '#dfe5f1', g: '#9aa3b5', G: '#5d6577',
  s: '#f6c89a', S: '#d99b70', h: '#f4f4ef', H: '#c3c8d3',
  b: '#2a46c9', B: '#7d9bf2', c: '#a8e6ff', C: '#5fb7e0',
  r: '#d8343a', R: '#93181f', y: '#ffd43b', Y: '#f29b1d', o: '#ff7a1a',
  e: '#55b04f', E: '#2f7a33', n: '#9a6232', N: '#5e3a1a', q: '#2a2522',
  p: '#fff6d8', l: '#eef1f7', L: '#c0c7d6', v: '#8a5cd6', t: '#b9f04a'
};

const SPR = {
  /* Prof. Gamma – Cartoon-Prof mit wilden weißen Haaren */
  prof: [
    '...h..hh.hh.h...h.',
    '.h.hhhhhhhhhhhhh..',
    'hhhhhhhhhhhhhhhhhh',
    'hhhhhhHHHHHHHhhhhh',
    'hhhhHsssssssssHhhh',
    '.hhhsHHHsssHHHshh.',
    'hhhsskksssskksssh.',
    '.hhsswksssswksssh.',
    '..hsssssSSssssshh.',
    '...ssssSSSSsssss..',
    '...sshhhhhhhhss...',
    '...shhHhhhhHhhs...',
    '....shhhhhhhhs....',
    '.....sssrrsss.....',
    '......sssssS......',
    '...LllllwwllllL...',
    '..LlllllwwlllllL..',
    '.LllllllwwllbllllL',
    '.LllllllwwllbllllL',
    '.LlllllllllllllllL',
    '.LllllllllllllllLL',
    '.kkkkkkkkkkkkkkkk.'
  ],
  michelson: [
    '...qqqqqq...',
    '..qqqqqqqq..',
    '..qsssssqq..',
    '..ssssssss..',
    '..skssssks..',
    '..ssssSsss..',
    '..sqqqqqqs..',
    '...ssssss...',
    '....ssss....',
    '..NNNwwNNN..',
    '.NNNNwrwNNNN',
    '.NNNNwrwNNNN',
    '.NNNNNrNNNNN',
    '.NNNNNNNNNNN',
    '.kkkkkkkkkkk'
  ],
  morley: [
    '...HHHHHH...',
    '..HHHHHHHH..',
    '..HssssssH..',
    '..ssssssss..',
    '..skssssks..',
    '..ssssSsss..',
    '..HHHHHHHH..',
    '..HHHrrHHH..',
    '...HHHHHH...',
    '..GGGHHGGG..',
    '.GGGGwwwGGGG',
    '.GGGGwwwGGGG',
    '.GGGGGwGGGGG',
    '.GGGGGGGGGGG',
    '.kkkkkkkkkkk'
  ],
  einstein: [
    '.q.qqqqq.q..',
    'qqqqqqqqqqq.',
    'qqqssssssqq.',
    '.qssssssssq.',
    '..skssssks..',
    '..ssssSsss..',
    '..sqqqqqqs..',
    '...ssssss...',
    '....ssss....',
    '..GGGwwGGG..',
    '.GGGGbwbGGGG',
    '.GGGGwwwGGGG',
    '.GGGGGGGGGGG',
    '.GGGGGGGGGGG',
    '.kkkkkkkkkkk'
  ],
  /* Boot von oben, Bug zeigt nach oben */
  boat: [
    '....k....',
    '...kwk...',
    '..kwbwk..',
    '..kbbbk..',
    '.kbbBbbk.',
    '.kbbBbbk.',
    '.kbnnnbk.',
    '.kbbbbbk.',
    '.kbbsbbk.',
    '.kbbsbbk.',
    '.kbnnnbk.',
    '.kbbbbbk.',
    '.kbbbbbk.',
    '..kbbbk..',
    '...kkk...'
  ],
  lamp: [
    '....yy....',
    '...yYYy...',
    '...yYoy...',
    '....yy....',
    '..kccccck.',
    '..kc.y.ck.',
    '..kcyYyck.',
    '..kccccck.',
    '...kGGGk..',
    '..kggggggk',
    '.kGGGGGGGk',
    '..kgggggk.',
    '.kkkkkkkkk'
  ],
  laser: [
    'kkkkkkkkkkkkk...',
    'kGGGGGGGGGGGk...',
    'kGgggggggggGkkk.',
    'kGgrgyggggGGkrrr',
    'kGgggggggggGkkk.',
    'kGGGGGGGGGGGk...',
    'kkkkkkkkkkkkk...',
    '..kk......kk....'
  ],
  mirror: [
    'kkkkkkkkkk',
    'kWWcccccck',
    'kWccccccck',
    'kcWcccccck',
    'kccWcccWck',
    'kcccWccWck',
    'kccccWccck',
    'kcccccWcck',
    'kccccccWck',
    'kkkkkkkkkk',
    '....GG....',
    '..GGGGGG..'
  ],
  splitter: [
    '.........kc',
    '........kcW',
    '.......kcWk',
    '......kcWk.',
    '.....kcWk..',
    '....kcWk...',
    '...kcWk....',
    '..kcWk.....',
    '.kcWk......',
    'kcWk.......',
    'cWk...GG...',
    '.....GGGG..'
  ],
  screen: [
    'kkkkkkkkkk',
    'kwtwtwtwtk',
    'kwtwtwtwtk',
    'kwtwtwtwtk',
    'kwtwtwtwtk',
    'kwtwtwtwtk',
    'kwtwtwtwtk',
    'kkkkkkkkkk',
    '....GG....',
    '...GGGG...'
  ],
  photon: [
    '..y..',
    '.yYy.',
    'yYwYy',
    '.yYy.',
    '..y..'
  ],
  star: [
    '.....k.....',
    '....kyk....',
    '....kyk....',
    'kkkkyyykkkk',
    'kyyyyyyyyyk',
    '.kyyyyyyyk.',
    '..kyyyyyk..',
    '..kyykyyk..',
    '.kyyk.kyyk.',
    '.kkk...kkk.'
  ],
  lock: [
    '...kkkk...',
    '..kGggGk..',
    '..kg..gk..',
    '..kg..gk..',
    '.kkkkkkkk.',
    '.kyyyyyyk.',
    '.kyYkkYyk.',
    '.kyykkyyk.',
    '.kyyykyyk.',
    '.kYYYYYYk.',
    '.kkkkkkkk.'
  ],
  earth: [
    '....kkkk....',
    '..kkbbeekk..',
    '.kbbbeeebbk.',
    '.kbeebbbbbk.',
    'kbeeeebbbeek',
    'kbbeeebbbeek',
    'kbbbebbbbbbk',
    'kbbbbbbeebbk',
    '.kbbbbeeeebk',
    '.kbbbbbeebk.',
    '..kkbbbbkk..',
    '....kkkk....'
  ],
  sun: [
    '......y.......',
    '..y...y...y...',
    '...y.kkkk.y...',
    '....kyyyyk....',
    '..kkyYYYYykk..',
    '..kyYYYYYYyk..',
    'yykyYYYYYYykyy',
    '..kyYYYYYYyk..',
    '..kkyYYYYykk..',
    '....kyyyyk....',
    '...y.kkkk.y...',
    '..y...y...y...',
    '......y.......'
  ],
  rocket: [
    '.....kk.....',
    '....kwwk....',
    '...kwwwwk...',
    '...kwccwk...',
    '...kwccwk...',
    '...kwwwwk...',
    '..kkwrrwkk..',
    '.krkwwwwkrk.',
    'krrkwwwwkrrk',
    'kkk.kyyk.kkk',
    '.....yo.....',
    '.....o......'
  ],
  /* --- Welt-Symbole 14x14 --- */
  iW1: [
    '...kkkkkkk....',
    '...kWcccck....',
    '......y.......',
    '......y.......',
    '......y.....kk',
    '......y.....kc',
    'oy....yC....kc',
    'yyyyyyCyyyyykc',
    'oy...Cy.....kc',
    '......y.....kc',
    '......y.....kk',
    '......y.......',
    '....kkkkk.....',
    '....ktttk.....'
  ],
  iW2: [
    '....kkkkkk....',
    '..kkwwwwwwkk..',
    '.kwwwwkwwwwwk.',
    '.kwwwwkwwwwwk.',
    'kwwwwwkwwwwwwk',
    'kwwwwwkwwwwwwk',
    'kwwwwwkkkkwwwk',
    'kwwwwwwwwwwwwk',
    'kwwwwwwwwwwwwk',
    '.kwwwwwwwwwwk.',
    '.kwwwwwwwwwwk.',
    '..kkwwwwwwkk..',
    '....kkkkkk....',
    '..............'
  ],
  iW3: [
    '........kk....',
    '.......kyk....',
    '......kyyk....',
    '.....kyyk.....',
    '....kyyk......',
    '...kyyyyyyk...',
    '...kkkkyyyk...',
    '......kyyk....',
    '.....kyyk.....',
    '....kyyk......',
    '....kyk.......',
    '...kyk........',
    '...kk.........',
    '..............'
  ],
  iW4: [
    '......kk......',
    '.....kwwk.....',
    '....kwwwwk....',
    '....kwccwk....',
    '....kwccwk....',
    '....kwwwwk....',
    '...kkwrrwkk...',
    '..krkwwwwkrk..',
    '.krrkwwwwkrrk.',
    '.kkk.kyyk.kkk.',
    '......yo......',
    '.....oyo......',
    '......o.......',
    '..............'
  ],
  iW5: [
    '..............',
    '..............',
    '.k...k...k....',
    '.kk..kk..kk...',
    '..k...k...k...',
    '..kk..kk..kk..',
    '...k...k...k..',
    '..kk..kk..kk..',
    '..k...k...k...',
    '.kk..kk..kk...',
    '.k...k...k....',
    '..............',
    '.rrrrrbbbbbbb.',
    '..............'
  ],
  iW6: [
    '..............',
    '..............',
    '....kkkkkk....',
    '..kkwwwwwwkk..',
    '.kwwwkkkkwwwk.',
    'kwwwkbbbbkwwwk',
    'kwwkbbkkbbkwwk',
    'kwwkbbkkbbkwwk',
    'kwwwkbbbbkwwwk',
    '.kwwwkkkkwwwk.',
    '..kkwwwwwwkk..',
    '....kkkkkk....',
    '..............',
    '..............'
  ],
  iW7: [
    '......k.......',
    '.....kyk......',
    '.....kyk......',
    '.kkkkyYykkkk..',
    '.kyyyYYYyyyk..',
    '..kyyYYYyyk...',
    '...kyyyyyk....',
    '...kyykyyk....',
    '..kyyk.kyyk...',
    '..kkk...kkk...',
    '..........r...',
    '.........rRr..',
    '..........r...',
    '..............'
  ],
  iW8: [
    '..............',
    '....kkkkk.k...',
    '..kk.....kkk..',
    '.k.......kkkk.',
    '.k............',
    'k.............',
    'k......rr.....',
    'k......rr.....',
    'k............k',
    '.k..........k.',
    '.k..........k.',
    '..kk......kk..',
    '....kkkkkk....',
    '..............'
  ],
  iW9: [
    '..............',
    '...kkkkkkkk...',
    '.kk........kk.',
    'k.....yy.....k',
    'k....yYYy....k',
    'k....yYYy...bbk',
    '.kk...yy...kbbk',
    '...kkkkkkkk...',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............',
    '..............'
  ],
  /* --- Modus-Symbole --- */
  iComic: [
    '..kkkkkkkkkk..',
    '.kwwwwwwwwwwk.',
    'kwwkkwwkkwkkwk',
    'kwwwwwwwwwwwwk',
    'kwwkkkwkkkwwwk',
    'kwwwwwwwwwwwwk',
    '.kwwwwwwwwwwk.',
    '..kkkwwkkkkk..',
    '....kwk.......',
    '....kk........',
    '..............'
  ],
  iPuzzle: [
    '.....kk.......',
    '....kyyk......',
    '.kkkkyykkkk...',
    '.kyyyyyyyyk...',
    '.kyyyyyyyykk..',
    '.kyyyyyyyyyyk.',
    '.kyyyyyyyyyyk.',
    '.kyyyyyyyykk..',
    '.kyyyyyyyyk...',
    '.kkkkyykkkk...',
    '....kyyk......',
    '.....kk.......'
  ],
  iSort: [
    '..............',
    '.kkkk.kkkk.kkkk',
    '.kbbk.krrk.kyyk',
    '.kbbk.krrk.kyyk',
    '.kkkk.kkkk.kkkk',
    '..............',
    'kkkkkkkkkkkkkkk',
    'kwwwwkwwwwkwwwk',
    'kwbwwkwrwwkwywk',
    'kwwwwkwwwwkwwwk',
    'kkkkkkkkkkkkkkk'
  ],
  iBoss: [
    '.kkkkkkkkkk...',
    '.kwwwwwwwwkk..',
    '.kwkkkkkwwwwk.',
    '.kwwwwwwwwwwk.',
    '.kwkkkkkkwwwk.',
    '.kwwwwwwwwwwk.',
    '.kwkkkkwwrrwk.',
    '.kwwwwwwrwwrk.',
    '.kwkkkkkwrrwk.',
    '.kwwwwwwwwwwk.',
    '.kwwwwwwwwwwk.',
    '.kkkkkkkkkkkk.'
  ],
  iSpick: [
    '..kkkkkkkk....',
    '..kyyyyyykk...',
    '..kybbbyyyk...',
    '..kyyyyyyyk...',
    '..kybbbbyyk...',
    '..kyyyyyyyk...',
    '..kybbyyyyk...',
    '..kyyyyyyyk...',
    '..kkkkkkkkk...'
  ],
  /* Aufgeschlagenes Formelheft (Kopfzeile) */
  /* Lautsprecher (Ton an / aus) für die Kopfzeile */
  speaker: [
    '.....G......',
    '....GG...B..',
    'GGGGgG.B..B.',
    'GgggggG.B..B',
    'GgggggG.B..B',
    'GgggggG.B..B',
    'GgggggG.B..B',
    'GGGGgG.B..B.',
    '....GG...B..',
    '.....G......'
  ],
  speakerOff: [
    '.....G......',
    '....GG......',
    'GGGGgG.r...r',
    'GgggggG.r.r.',
    'GgggggG..r..',
    'GgggggG.r.r.',
    'GgggggGr...r',
    'GGGGgG......',
    '....GG......',
    '.....G......'
  ],
  fbook: [
    '.kkkkkk.kkkkkk.',
    'kwwwwwwkwwwwwwk',
    'kwbbbbwkwbbbwwk',
    'kwwwwwwkwwwwwwk',
    'kwbbbwwkwbbbbwk',
    'kwwwwwwkwwwwwwk',
    'kwbbbbwkwbbwwwk',
    'kwwwwwwkwwwwwwk',
    'kwbbwwwkwbbbbwk',
    'kwwwwwwkwwwwwwk',
    '.kkkkkkkkkkkkk.'
  ],
  /* --- Welt 2 --- */
  clock: [
    '...kkkkkk...',
    '..kwwwwwwk..',
    '.kwwwwwwwwk.',
    'kwwwwkwwwwwk',
    'kwwwwkwwwwwk',
    'kwwwwkkkkwwk',
    'kwwwwwwkwwwk',
    'kwwwwwwkwwwk',
    'kwwwwwwwwwwk',
    '.kwwwwwwwwk.',
    '..kwwwwwwk..',
    '...kkkkkk...'
  ],
  muon: [
    '.....y......',
    '....yYy.....',
    '...yYwYy....',
    '..yYwwwYy...',
    '...yYwYy....',
    '....yYy.....',
    '.....y......',
    '...c........',
    '..c.........',
    '.c..........'
  ],
  train: [
    '...kkkkkkkkkkkk.',
    '..kwwwwwwwwwwwwk',
    '.kwwwwwwwwwwwwwwk',
    'kwwbbbbbbwwwwwwwk',
    'kwwbwwwwbwwwwwwwk',
    'kwwbbbbbbwwwwwwwk',
    'kwwwwwwwwwwwwwwwk',
    'kkkkkkkkkkkkkkkkk',
    '.kGk..kGk..kGk..kGk',
    '..k....k....k....k'
  ],
  detective: [
    '....kkkk....',
    '..kkyyyykk..',
    '.kyyyyyyyyk.',
    '.kyywwwwyyk.',
    '.kyywwwwyyk.',
    '.kyyyyyyyyk.',
    '..kkyyyykk..',
    '....kyyk....',
    '.....kyk....',
    '......kk....'
  ],
  gamma: [
    '............',
    '...........k',
    '..........ky',
    '.........ky.',
    '........ky..',
    '.......ky...',
    '......ky....',
    '.....ky.....',
    '...kky......',
    '.kky........',
    'ky..........'
  ],
  /* --- Welt 4 --- */
  recipe: [
    '.kkkkkkkkkk.',
    '.kppppppppk.',
    '.kpEpkkkkpk.',
    '.kEppppppkk.',
    '.kppppppppk.',
    '.kpEpkkkkpk.',
    '.kEppppppkk.',
    '.kppppppppk.',
    '.kprpkkkkpk.',
    '.kpppppppkk.',
    '.kppppppkk..',
    '.kkkkkkkk...'
  ],
  garage: [
    '.....kk.....',
    '...kkrrkk...',
    '.kkrrrrrrkk.',
    'krrrrrrrrrrk',
    'kkkkkkkkkkkk',
    'kWkggggggkWk',
    'kWkGGGGGGkWk',
    'kWkggggggkWk',
    'kWkkbbbbkkWk',
    'kWkbbccbbkWk',
    'kWkbbbbbbkWk',
    'kkkkGkkGkkkk'
  ],
  twins: [
    '.q.qq....yyy..',
    'qqqqqq..yyyyy.',
    'qssssq.yssssy.',
    'skssks.skssks.',
    'ssssss.ssssss.',
    '.qqqq...ssss..',
    '..ss.....ss...',
    'GGwwGG.bbwwbb.',
    'GGGGGG.bbbbbb.',
    'GGGGGG.bbbbbb.',
    'kkkkkk.kkkkkk.'
  ],
  /* Richtertisch mit Hammer: „Paradox-Gericht“ (Welt 4) */
  court: [
    '.kkkkkkkkkk.',
    '.knnnnnnnnk.',
    '.kNNNNNNNNk.',
    '.kkkkkkkkkk.',
    '.....kk.....',
    '.....nk.....',
    '.....nk.....',
    '.....nk.....',
    '.....nk.....',
    '..kkkkkkkk..',
    '.kNNNNNNNNk.',
    'kkkkkkkkkkkk'
  ],
  error: [
    'kk.........kk',
    'krk.......krk',
    '.krk.....krk.',
    '..krk...krk..',
    '...krk.krk...',
    '....krkrk....',
    '.....krk.....',
    '....krkrk....',
    '...krk.krk...',
    '..krk...krk..',
    '.krk.....krk.',
    'krk.......krk',
    'kk.........kk'
  ],
  /* --- Welt 3 --- */
  /* Auge, in das ein Lichtstrahl fällt: „Sehen oder Passieren?“ */
  eye: [
    '.....kkkkkkk..',
    '....kwwwwwwwk.',
    'y..kwwwkkkwwwk',
    '.y.kwwkbbbkwwk',
    'yyykwwkbkbkwwk',
    '.y.kwwkbbbkwwk',
    'y..kwwwkkkwwwk',
    '....kwwwwwwwk.',
    '.....kkkkkkk..'
  ],
  /* drei Zuguhren auf einer Schiene, die hintere (links) geht vor */
  clockchain: [
    '.kkk...kkk...kkk.',
    'kykyk.kwkwk.kwkwk',
    'kykkk.kwkwk.kkkwk',
    'kyyyk.kwwwk.kwwwk',
    '.kkk...kkk...kkk.',
    '..k.....k.....k..',
    'kkkkkkkkkkkkkkkkk'
  ],
  /* Richterhammer: „Reihenfolge-Richter“ */
  gavel: [
    '.kkkkkkk......',
    '.knnnnnk......',
    'kknNNNnkk.....',
    'kknnnnnkk.....',
    '.knnnnnk......',
    '.kkkkkkk......',
    '.....knk......',
    '......knk.....',
    '.......knk....',
    '........knk...',
    '.........kk...',
    '..kkkkkkk.....',
    '.kGGGGGGGk....',
    '.kkkkkkkkk....'
  ]
};

/* Sprites mit automatischer dunkler Kontur (damit helle Haare auf Papier sichtbar bleiben) */
const OUTLINE = { prof: '#3b4057', michelson: '#3b4057', morley: '#3b4057', einstein: '#3b4057', boat: null };

/* Mienen für Prof Gamma (auch Zweistein = Prof mit anderer Palette) und Einstein.
   Gleiche Größe wie das Grundbild, nur Augen, Mund und Hand ändern sich: Ein Tausch des src verschiebt nichts. */
const FIG_MOODS = (() => {
  const at = (pts, c) => pts.map(([x, y]) => [x, y, c]);
  // Prof: Augen 2×2 bei x 5–6 / 11–12, Zeile 6 (kk) und 7 (wk); Mund Zeile 13 (rr bei x 8–9)
  const pClosed = [...at([[5, 6], [6, 6], [11, 6], [12, 6]], 's'), ...at([[5, 7], [6, 7], [11, 7], [12, 7]], 'k')];
  const pSmile = [...at([[8, 13], [9, 13]], 's'), ...at([[6, 13], [11, 13]], 'r'), ...at([[7, 14], [8, 14], [9, 14], [10, 14]], 'r')];
  const pThumb = [...at([[16, 10], [16, 11], [16, 12], [15, 13], [16, 13], [15, 14], [16, 14], [15, 15], [16, 15]], 's'), ...at([[17, 13], [17, 14], [17, 15]], 'S')];
  // Einstein: Augen 1 px bei x 3 / 8, Zeile 4; Mund unter dem Schnurrbart Zeile 7
  const eClosed = at([[3, 4], [8, 4]], 'S');
  return {
    prof: {
      blink: pClosed,
      happy: [...pClosed, ...pSmile],
      ponder: [...at([[5, 7], [6, 7], [11, 7], [12, 7]], 'w'), ...at([[8, 13]], 's'), ...at([[9, 13], [10, 13], [11, 13]], 'r'),
        ...at([[7, 15], [8, 15], [8, 14]], 's'), ...at([[9, 15]], 'S')],
      amazed: [...at([[5, 7], [6, 7], [11, 7], [12, 7]], 'k'), ...at([[8, 13], [9, 13], [8, 14], [9, 14]], 'k')],
      thumbs: [...pClosed, ...pSmile, ...pThumb]
    },
    einstein: {
      blink: eClosed,
      happy: [...eClosed, ...at([[4, 7], [5, 7], [6, 7], [7, 7]], 'r')],
      ponder: [...at([[3, 4], [8, 4]], 's'), ...at([[4, 4], [9, 4]], 'k'), ...at([[7, 7]], 'S'), ...at([[7, 2], [8, 2], [9, 2]], 'q')],
      amazed: at([[5, 7], [6, 7]], 'k'),
      thumbs: [...eClosed, ...at([[4, 7], [5, 7], [6, 7], [7, 7]], 'r'), ...at([[10, 8], [10, 9], [9, 10], [10, 10], [9, 11], [10, 11]], 's'), ...at([[11, 10], [11, 11]], 'S')]
    }
  };
})();
for (const [n, moods] of Object.entries(FIG_MOODS)) {
  for (const [m, cells] of Object.entries(moods)) {
    const rows = SPR[n].map(r => r.split(''));
    for (const [x, y, c] of cells) rows[y][x] = c;
    SPR[n + '_' + m] = rows.map(r => r.join(''));
    OUTLINE[n + '_' + m] = OUTLINE[n];
  }
}

const Sprites = (() => {
  const cache = new Map();
  function canvas(name, over) {
    const key = name + (over ? JSON.stringify(over) : '');
    if (cache.has(key)) return cache.get(key).cv;
    const rows = SPR[name];
    if (!rows) return null;
    const ol = OUTLINE[name] || null, o = ol ? 1 : 0;
    const w0 = Math.max(...rows.map(r => r.length)), h0 = rows.length;
    const w = w0 + 2 * o, hgt = h0 + 2 * o;
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = hgt;
    const ctx = cv.getContext('2d');
    const pal = Object.assign({}, PAL, over || {});
    const solid = (x, y) => { const r = rows[y]; if (!r) return false; const ch = r[x]; return !!ch && ch !== '.' && ch !== ' ' && !!pal[ch]; };
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (!solid(x, y)) continue;
        ctx.fillStyle = pal[row[x]];
        ctx.fillRect(x + o, y + o, 1, 1);
      }
    });
    if (ol) {
      ctx.fillStyle = ol;
      for (let y = -1; y <= h0; y++) for (let x = -1; x <= w0; x++) {
        if (solid(x, y)) continue;
        if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) ctx.fillRect(x + o, y + o, 1, 1);
      }
    }
    let url = '';
    try { url = cv.toDataURL(); } catch (e) { url = ''; }
    cache.set(key, { cv, url, w, h: hgt });
    return cv;
  }
  function info(name, over) {
    canvas(name, over);
    return cache.get(name + (over ? JSON.stringify(over) : ''));
  }
  /** <img>-HTML in ganzzahliger Vergrößerung */
  function img(name, scale = 3, { cls = '', alt = '', over = null, title = '' } = {}) {
    const i = info(name, over);
    if (!i) return '';
    // Figuren mit Mienen tragen data-fig (und die Palette), damit Figures sie blinzeln und reagieren lassen kann
    const fig = FIG_MOODS[name] ? ` data-fig="${name}"${over ? ` data-over="${esc(JSON.stringify(over))}"` : ''}` : '';
    return `<img class="px ${cls}" src="${i.url}" width="${i.w * scale}" height="${i.h * scale}" alt="${esc(alt)}"${alt ? '' : ' aria-hidden="true"'}${title ? ` title="${esc(title)}"` : ''}${fig}>`;
  }
  function el(name, scale = 3, opts) { return frag(img(name, scale, opts)); }
  return { canvas, info, img, el };
})();

/** Sterne-Leiste */
function starsHTML(n, max = 3, big = false) {
  let out = `<span class="stars${big ? ' big' : ''}" role="img" aria-label="${n} von ${max} Sternen">`;
  for (let i = 0; i < max; i++) {
    out += Sprites.img('star', big ? 4 : 2, { over: i < n ? null : { y: 'rgba(0,0,0,0)', k: '#8a93a8' } });
  }
  return out + '</span>';
}
