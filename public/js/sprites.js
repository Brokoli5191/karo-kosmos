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
  /* Noten (Musik an / aus) für die Kopfzeile, gleiche Höhe wie der Lautsprecher */
  note: [
    '...kkkkkkkk.',
    '...kbbbbbbk.',
    '...k......k.',
    '...k......k.',
    '...k......k.',
    '.kkk....kkk.',
    'kBBk...kBBk.',
    'kBBk...kBBk.',
    '.kk.....kk..',
    '............'
  ],
  noteOff: [
    '...gggggggg.',
    '...g......g.',
    '...g...r..g.',
    '...g..r...g.',
    '...g.r....g.',
    '.gggr...ggg.',
    'g..g...g..g.',
    'g.rg...g..g.',
    '.r.....gg...',
    'r...........'
  ],
  /* Spielfigur „Karo“ (kariertes Hemd), Platzhalter – die Pixel-Art-Gruppe zeichnet sie neu */
  karo: [
    '...qqqqqq...',
    '..qqqqqqqq..',
    '.qqqssssqqq.',
    '..qssssssq..',
    '..skssssks..',
    '..ssssSsss..',
    '...ssrrss...',
    '....ssss....',
    '..bwbwbwbw..',
    '.bwbwbwbwbw.',
    'swbwbwbwbwbs',
    'sbwbwbwbwbws',
    '..GGGGGGGG..',
    '..GGG..GGG..',
    '..GGG..GGG..',
    '..kkk..kkk..'
  ],
  /* Pixel-Pfeil „weiter“ unten rechts in der Sprechblase */
  arrowNext: [
    'kkkkkkk',
    '.kbbbk.',
    '..kbk..',
    '...k...'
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
const OUTLINE = { prof: '#3b4057', michelson: '#3b4057', morley: '#3b4057', einstein: '#3b4057', karo: '#3b4057', boat: null };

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
/* Abgleich mit den Animationen (Pixel-Review IT-3, KN-2): Linien und Füllungen im Mittelton tragen auf Tag- und
   Nachtpapier. Ohne diesen Abgleich spränge die Farbe beim Wechsel Standbild ↔ Animation. */
for (const [n, sw] of [['iW5', { k: 'B' }], ['iW8', { k: 'C' }], ['iW9', { k: 'B' }], ['arrowNext', { b: 'B' }], ['note', { b: 'B' }]]) {
  if (SPR[n]) SPR[n] = SPR[n].map(r => r.replace(/./g, ch => sw[ch] || ch));
}

/* ---------------- Werkzeuge für Frames (Pixel-Art-Agenten) ----------------
   Alle Funktionen arbeiten auf Zeilen-Arrays wie in SPR und geben neue Arrays zurück. */
const Pix = {
  rows(name) { return (SPR[name] || []).slice(); },
  size(rows) { return [Math.max(0, ...rows.map(r => r.length)), rows.length]; },
  blank(w, h) { return Array.from({ length: h }, () => '.'.repeat(w)); },
  /** Zellen setzen: [[x, y, 'c'], …] (außerhalb wird ignoriert) */
  set(rows, cells) {
    const [w] = Pix.size(rows);
    const g = rows.map(r => r.padEnd(w, '.').split(''));
    for (const [x, y, c] of cells) if (g[y] && x >= 0 && x < w) g[y][x] = c;
    return g.map(r => r.join(''));
  },
  /** Verschieben um dx, dy (gleiche Größe, freie Stellen durchsichtig) */
  shift(rows, dx, dy) {
    const [w, h] = Pix.size(rows);
    const out = Pix.blank(w, h).map(r => r.split(''));
    rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const X = x + dx, Y = y + dy; if (r[x] !== '.' && out[Y] && X >= 0 && X < w) out[Y][X] = r[x]; } });
    return out.map(r => r.join(''));
  },
  flipX(rows) { const [w] = Pix.size(rows); return rows.map(r => r.padEnd(w, '.').split('').reverse().join('')); },
  /** Farben tauschen: { a: 'b' } */
  swap(rows, map) { return rows.map(r => r.split('').map(c => (c in map ? map[c] : c)).join('')); },
  /** Teilbild einsetzen ('.' im Teil bleibt durchsichtig) */
  paste(rows, part, x0, y0) {
    const cells = [];
    part.forEach((r, y) => { for (let x = 0; x < r.length; x++) if (r[x] !== '.') cells.push([x0 + x, y0 + y, r[x]]); });
    return Pix.set(rows, cells);
  }
};

/* ---------------- Frame-Animationen: Registry ----------------
   SpriteAnim.define('prof', () => ({ idle: { fps, loop, frames: [rows…] }, jump: {…, motion: 'jump'}, … }))
   Die Funktion läuft erst beim ersten Gebrauch, dann sind alle Basis-Sprites (auch die der Welten) geladen. */
const SpriteAnim = (() => {
  const defs = {}, cache = {};
  function define(fig, d) { defs[fig] = d; delete cache[fig]; Sprites._drop(fig); }
  function get(fig) {
    if (cache[fig] !== undefined) return cache[fig];
    const d = defs[fig];
    if (!d) return null;
    let o = null;
    try { o = typeof d === 'function' ? d() : d; } catch (e) { console.warn('SpriteAnim', fig, e); o = null; }
    cache[fig] = o && typeof o === 'object' ? o : null;
    return cache[fig];
  }
  const anim = (fig, name) => { const o = get(fig); return (o && o[name] && Array.isArray(o[name].frames) && o[name].frames.length) ? o[name] : null; };
  return { define, get, anim, figs: () => Object.keys(defs), names: fig => Object.keys(get(fig) || {}) };
})();

const Sprites = (() => {
  const cache = new Map();
  const strips = new Map();
  /* Nachtpapier: Dunkle Konturen (k, Auto-Kontur) gehen auf dem dunklen Grund unter. Dort zeichnet der Renderer
     die Außenkante hell: Auto-Kontur in DARK_EDGE, sonst jedes dunkle Pixel, das an Transparenz grenzt.
     Innen-k (Augen, Mund) bleibt. Größe und Layout ändern sich nicht. */
  const DARK_EDGE = '#8a93b0';
  const lum = new Map();
  function isDarkCol(c) {
    if (!lum.has(c)) {
      const m = /^#([0-9a-f]{6})$/i.exec(c || '');
      let L = 1;
      if (m) {
        const n = parseInt(m[1], 16), ch = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); };
        L = .2126 * ch(n >> 16 & 255) + .7152 * ch(n >> 8 & 255) + .0722 * ch(n & 255);
      }
      lum.set(c, L < .05);
    }
    return lum.get(c);
  }
  const night = () => typeof Theme !== 'undefined' && typeof document !== 'undefined' && !!document.documentElement && Theme.isDark();
  const tkey = () => (night() ? 'N|' : '');
  // erzeugte Bild-URL → wie sie neu entsteht (für den Themenwechsel an Ort und Stelle)
  const back = new Map();
  /** Zeilen in einen Kontext zeichnen (mit optionaler Kontur), ox/oy = linke obere Ecke inkl. Kontur; nt = Nachtpapier */
  function draw(ctx, rows, ox, oy, pal, ol, w0, h0, nt = false) {
    const o = ol ? 1 : 0;
    const solid = (x, y) => { if (x < 0 || x >= w0) return false; const r = rows[y]; if (!r) return false; const ch = r[x]; return !!ch && ch !== '.' && ch !== ' ' && !!pal[ch]; };
    rows.forEach((row, y) => {
      for (let x = 0; x < Math.min(row.length, w0); x++) {
        if (!solid(x, y)) continue;
        const c = pal[row[x]];
        const edge = nt && !ol && isDarkCol(c) && (!solid(x - 1, y) || !solid(x + 1, y) || !solid(x, y - 1) || !solid(x, y + 1));
        ctx.fillStyle = edge ? DARK_EDGE : c;
        ctx.fillRect(ox + x + o, oy + y + o, 1, 1);
      }
    });
    if (ol) {
      ctx.fillStyle = nt ? DARK_EDGE : ol;
      for (let y = -1; y <= h0; y++) for (let x = -1; x <= w0; x++) {
        if (solid(x, y)) continue;
        if (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1)) ctx.fillRect(ox + x + o, oy + y + o, 1, 1);
      }
    }
  }
  const baseOf = name => String(name).replace(/_(blink|happy|ponder|amazed|thumbs)$/, '');
  function canvas(name, over) {
    const key = tkey() + name + (over ? JSON.stringify(over) : '');
    if (cache.has(key)) return cache.get(key).cv;
    // Mienen „ponder“/„amazed“ = letzter Frame der gleichnamigen Animation, damit der Wechsel Miene ↔ Animation nicht springt
    const mm = /^(.+)_(ponder|amazed)$/.exec(name);
    const ma = mm && typeof SpriteAnim !== 'undefined' ? SpriteAnim.anim(mm[1], mm[2]) : null;
    const rows = ma && SPR[mm[1]] ? ma.frames[ma.frames.length - 1].slice(0, SPR[mm[1]].length) : SPR[name];
    if (!rows) return null;
    const ol = OUTLINE[name] || null, o = ol ? 1 : 0;
    const w0 = Math.max(...rows.map(r => r.length)), h0 = rows.length;
    const w = w0 + 2 * o, hgt = h0 + 2 * o;
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = hgt;
    draw(cv.getContext('2d'), rows, 0, 0, Object.assign({}, PAL, over || {}), ol, w0, h0, night());
    let url = '';
    try { url = cv.toDataURL(); } catch (e) { url = ''; }
    cache.set(key, { cv, url, w, h: hgt });
    if (url) back.set(url, () => { const i = info(name, over); return i && i.url; });
    return cv;
  }
  function info(name, over) {
    canvas(name, over);
    return cache.get(tkey() + name + (over ? JSON.stringify(over) : ''));
  }
  /**
   * Film-Streifen einer Animation: alle Frames nebeneinander, jeder in der Größe des Basis-Sprites (mit Kontur).
   * → { url, w, h (ein Frame), n, fps, loop, motion, land, dur (ms) } oder null
   */
  function strip(fig, name, over) {
    const key = fig + '.' + name + (over ? JSON.stringify(over) : '') + (night() ? '|N' : '');
    if (strips.has(key)) return strips.get(key);
    const a = typeof SpriteAnim !== 'undefined' ? SpriteAnim.anim(fig, name) : null;
    const base = SPR[fig] || (a && a.frames[0]);   // ohne Basis-Sprite (z. B. Partikel): Größe des ersten Frames
    if (!a || !base) { strips.set(key, null); return null; }
    const ol = OUTLINE[fig] || null, o = ol ? 1 : 0;
    const w0 = Math.max(...base.map(r => r.length)), h0 = base.length;
    const w = w0 + 2 * o, hgt = h0 + 2 * o, n = a.frames.length;
    let res = null;
    try {
      const cv = document.createElement('canvas');
      cv.width = w * n; cv.height = hgt;
      const ctx = cv.getContext('2d'), pal = Object.assign({}, PAL, over || {});
      // Frames mit anderer Größe werden auf die Basisgröße beschnitten bzw. aufgefüllt (Layout bleibt ruhig)
      const nt = night();
      a.frames.forEach((rows, i) => draw(ctx, rows.slice(0, h0), i * w, 0, pal, ol, w0, h0, nt));
      const fps = clamp(+a.fps || 10, 1, 30);
      res = { url: cv.toDataURL(), w, h: hgt, n, fps, loop: !!a.loop, motion: a.motion || null, land: a.land == null ? null : +a.land, lift: Math.max(1, +a.lift || 1), dur: Math.round(1000 * n / fps) };
    } catch (e) { res = null; }
    strips.set(key, res);
    if (res) back.set(res.url, () => { const st = strip(fig, name, over); return st && st.url; });
    return res;
  }
  /** Thema gewechselt: Bilder auf der Seite tauschen ihre Quelle aus (gleiche Größe), nichts wird neu aufgebaut */
  function retheme() {
    if (typeof document === 'undefined') return 0;
    const old = new Map(back);
    back.clear();
    let n = 0;
    for (const im of document.querySelectorAll('img.px')) {
      const f = old.get(im.getAttribute('src'));
      if (f) { const u = f(); if (u) { im.setAttribute('src', u); n++; } }
    }
    for (const im of document.querySelectorAll('image')) {
      const a = im.hasAttribute('href') ? 'href' : 'xlink:href';
      const f = old.get(im.getAttribute(a));
      if (f) { const u = f(); if (u) { im.setAttribute(a, u); n++; } }
    }
    for (const [u, f] of old) if (!back.has(u)) back.set(u, f);   // spätere Wechsel finden auch nicht sichtbare Bilder wieder
    return n;
  }
  /** Inline-Stil, der einen Streifen per CSS steps() abspielt (object-position läuft von Frame 0 bis n−1) */
  function stripStyle(st, scale, { loop = st.loop, phase = 0 } = {}) {
    const base = `aspect-ratio:${st.w}/${st.h};object-fit:cover;object-position:0 0;--u:${scale}px;`;
    if (st.n < 2) return base;
    return base + `animation:kk-frames ${st.dur}ms steps(${st.n},jump-none) ${phase ? `-${phase}ms ` : ''}${loop ? 'infinite' : '1 both'};`;
  }
  /** <img>-HTML in ganzzahliger Vergrößerung. Figuren mit idle-Animation atmen von selbst (reines CSS). */
  function img(name, scale = 3, { cls = '', alt = '', over = null, title = '', still = false } = {}) {
    const i = info(name, over);
    if (!i) return '';
    const fig = baseOf(name);
    const isFig = !!(FIG_MOODS[fig] || (typeof SpriteAnim !== 'undefined' && SpriteAnim.anim(fig, 'talk')));
    const idle = !still && name === fig ? strip(fig, 'idle', over) : null;
    const src = idle ? idle.url : i.url;
    const style = idle ? ` style="${stripStyle(idle, scale, { phase: Math.round(Math.random() * idle.dur) })}"` : '';
    // Figuren tragen data-fig (und die Palette), damit Figures und Anim sie bewegen können
    const data = ` data-spr="${esc(fig)}"` + (isFig ? ` data-fig="${esc(fig)}"` : '') + (over ? ` data-over="${esc(JSON.stringify(over))}"` : '');
    return `<img class="px ${cls}" src="${src}" width="${i.w * scale}" height="${i.h * scale}" alt="${esc(alt)}"${alt ? '' : ' aria-hidden="true"'}${title ? ` title="${esc(title)}"` : ''}${data}${style}>`;
  }
  function el(name, scale = 3, opts) { return frag(img(name, scale, opts)); }
  /** SVG-Schnipsel mit laufender Frame-Animation (für Comic-Szenen und Skizzen in SVG) */
  function svgAnim(fig, name, x, y, scale = 3, over = null) {
    const st = strip(fig, name, over) || null;
    if (!st) { const i = info(fig, over); return i ? `<image href="${i.url}" x="${x}" y="${y}" width="${i.w * scale}" height="${i.h * scale}" class="pxi"/>` : ''; }
    return `<svg x="${x}" y="${y}" width="${st.w * scale}" height="${st.h * scale}" viewBox="0 0 ${st.w} ${st.h}" overflow="hidden" class="pxs" aria-hidden="true">`
      + `<image href="${st.url}" width="${st.w * st.n}" height="${st.h}" class="pxi kk-svgf" style="--to:-${st.w * st.n}px;animation-duration:${st.dur}ms;animation-timing-function:steps(${st.n});animation-iteration-count:${st.loop ? 'infinite' : 1}"/></svg>`;
  }
  return { canvas, info, img, el, strip, stripStyle, svgAnim, baseOf, retheme, DARK_EDGE, _drop(fig) { for (const k of [...strips.keys()]) if (k.startsWith(fig + '.')) strips.delete(k); } };
})();

/** Sterne-Leiste */
function starsHTML(n, max = 3, big = false) {
  let out = `<span class="stars${big ? ' big' : ''}" role="img" aria-label="${n} von ${max} Sternen">`;
  for (let i = 0; i < max; i++) {
    out += Sprites.img('star', big ? 4 : 2, { over: i < n ? null : { y: 'rgba(0,0,0,0)', k: '#8a93a8' } });
  }
  return out + '</span>';
}
