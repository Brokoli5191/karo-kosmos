'use strict';
/* Frame-Animationen: Gruppe w10 (Pixel-Art-Agent). Format siehe docs/release-2.0/API.md, Abschnitt 3.
   Welt 10 „Generalprobe“: Karten-Knoten iW10 (Gipfel mit Fahne), Weltmotiv w10Room (Prüfungsraum),
   Modus-Icons w10Blitz/w10Memory/w10Stimmts/w10Rechen/w10Spick, Zeugnis-Stempel w10Seal (Abdruck) und w10Stamp,
   Erfolgs-Icons e_blitzmerker, e_formelfuchs, e_generalprobeSehrGut, e_allesGruen.
   Nicht-Figuren: eigene dunkle Kontur k ist mitgezeichnet (außer beim Stempelabdruck: nur Stempelfarbe). */

Object.assign(SPR, {
  /* --- Karten-Knoten 14x14: Gipfel mit Fahne, kleiner Nebengipfel rechts, Almwiese (letzter Knoten des Pfads) --- */
  iW10: [
    '......y.......',
    '......kkkkk...',
    '......krrrrk..',
    '......kRRRk...',
    '......kkkk....',
    '......kk......',
    '.....kwWk.....',
    '....kwwWWk....',
    '...kwwwgWWk.k.',
    '..kgwgggGWGkWk',
    '.kgggggggGGkGk',
    'kggggggggGGGGk',
    'keeeeeeeeEEEEk',
    'kkkkkkkkkkkkkk'
  ],
  /* --- Weltmotiv 28x20: Prüfungsraum (Wand p, Boden L) mit Tafel, Kreide, Wanduhr und zwei Bankreihen mit Prüfungsbögen --- */
  w10Room: [
    'kkkkkkkkkkkkkkkkkkkkkkkkkkkk',
    'kppppppppppppppppppppppppppk',
    'kpkkkkkkkkkkkkkkkkpppkkkpppk',
    'kpkEwwwEwwwEwEEEEkppkwkwkppk',
    'kpkEEEEEEEEEwEEwEkpkwkkwwkpk',
    'kpkEwwEwwwEEwEwEEkpkwwkwwkpk',
    'kpkEEEEEEEEEwwEEEkpkwwwwwkpk',
    'kpkEwwwwEwwEwwwwEkppkwwwkppk',
    'kpkkkkkkkkkkkkkkkkpppkkkpppk',
    'kppNNNNNNNNNwwNNNppppppppppk',
    'kLLLLLLLLLLLLLLLLLLLLLLLLLLk',
    'kLLLnnnnnLLLnnnnnLLLnnnnnLLk',
    'kLLLnnwnnLLLnnwnnLLLnnwnnLLk',
    'kLLLNNNNNLLLNNNNNLLLNNNNNLLk',
    'kLLLkLLLkLLLkLLLkLLLkLLLkLLk',
    'kLLnnnnnnnLnnnnnnnLnnnnnnnLk',
    'kLLnnwwnnnLnnwwnnnLnnwwnnnLk',
    'kLLNNNNNNNLNNNNNNNLNNNNNNNLk',
    'kLLkLLLLLkLkLLLLLkLkLLLLLkLk',
    'kkkkkkkkkkkkkkkkkkkkkkkkkkkk'
  ],
  /* --- Modus-Icons 14x12 (Größe wie iBoss) --- */
  /* Blitzrunde: Stoppuhr mit Blitz */
  w10Blitz: [
    '....kkk.......',
    '.....k....kk..',
    '..kkkkkk.kyk..',
    '.kwwwwwwkyyk..',
    'kwwwwkwwkyk...',
    'kwwwwkwkyyyyk.',
    'kwwwwkkkkyyk..',
    'kwwwwwwwkyk...',
    'kwwwwwwkyk....',
    '.kwwwwwkkk....',
    '..kkkkkk......',
    '..............'
  ],
  /* Formel-Memory: verdeckte Karte, davor die aufgedeckte mit Δ */
  w10Memory: [
    'kkkkkkk.......',
    'kbBbBbk.......',
    'kbbBbkkkkkkkkk',
    'kbBbBkwwwwwwwk',
    'kbbBbkwwwwwwwk',
    'kbBbBkwwwbwwwk',
    'kbbBbkwwbwbwwk',
    'kbBbBkwwbwbwwk',
    'kbbbbkwbwwwbwk',
    'kkkkkkwbbbbbwk',
    '.....kwwwwwwwk',
    '.....kkkkkkkkk'
  ],
  /* Stimmt's?: grüner Haken und rotes Kreuz */
  w10Stimmts: [
    '......kk......',
    '.....kek......',
    '....keEk......',
    'kk.keEk.......',
    'kekeEk........',
    'keeEk..kk...kk',
    '.kek...krk.krk',
    '..k.....krkrk.',
    '.........krk..',
    '........krkrk.',
    '.......krk.krk',
    '.......kk...kk'
  ],
  /* Rechen-Mix: Taschenrechner vor einem Rechenblatt */
  w10Rechen: [
    'kkkkkkk.......',
    'kppppkkkkkkkk.',
    'kpggkGGGGGGGGk',
    'kppkGkkkkkkGGk',
    'kpgkGktkttkGGk',
    'kppkGkkkkkkGGk',
    'kpgkGGGGGGGGGk',
    'kppkGwGwGwGoGk',
    'kpgkGGGGGGGGGk',
    'kkkkGwGwGwGoGk',
    '....kGGGGGGGGk',
    '....kkkkkkkkkk'
  ],
  /* Alle Spickzettel: Stapel aus drei Zetteln */
  w10Spick: [
    '....kkkkkkkkkk',
    '....kcccccccck',
    '..kkkkkkkkkkck',
    '..kttttttttkck',
    'kkkkkkkkkktkck',
    'kyyyyyyyyktkck',
    'kybbbbyyyktkkk',
    'kyyyyyyyyktk..',
    'kybbbbbyykkk..',
    'kyyyyyyyyk....',
    'kybbyyyyyk....',
    'kkkkkkkkkk....'
  ],
  /* --- Zeugnis-Stempel --- */
  /* Abdruck 16x16: Ring und Stern in Stempelfarbe, rechts unten kräftiger gedrückt (R), drei Fehlstellen im Ring;
     innen durchsichtig, damit das Papier (hell oder Nachtpapier) durchscheint */
  w10Seal: [
    '.....rrrr.r.....',
    '...rrrrrrrrrr...',
    '..rrrr....rrrr..',
    '.rrr........rr..',
    '.rr....rr....rr.',
    'rrr....rr....rrr',
    'rr..rrrrrrrr..rR',
    'rr...rrrrrr...RR',
    '.r....rrrr....RR',
    'rr...rrrrrr...RR',
    'rrr..rr..rr..RRR',
    '.rr.rr....rr.RR.',
    '.rrr........RRR.',
    '..rrrr....RRRR..',
    '...rrrrRRRRRR...',
    '.....rRRRRR.....'
  ],
  /* Stempel-Werkzeug 12x14: Holzknauf, Griff, Metallplatte, rotes Gummi */
  w10Stamp: [
    '....kkkk....',
    '...knnnNk...',
    '...knnNNk...',
    '....kkkk....',
    '....knNk....',
    '....knNk....',
    '....knNk....',
    '..kkknNkkk..',
    '.kggggggGGk.',
    'kggggggggGGk',
    'kGGGGGGGGGGk',
    'kkkkkkkkkkkk',
    'krrrrrrrrRRk',
    '.kkkkkkkkkk.'
  ],
  /* --- Erfolgs-Icons 16x16 (Plakette wie orden.js) --- */
  /* Blitzmerker: Blitz und 10 */
  e_blitzmerker: [
    '......kkkk......',
    '....kkyyyykk....',
    '..kkyybbbbyykk..',
    '..kybBoobbbbYk..',
    '.kybBoobbbbbbYk.',
    '.kyboobbbbbbbYk.',
    'kyboooobbwbwwwYk',
    'kybbboobwwbwbwYk',
    'kybboobbbwbwbwYk',
    'kyboobbbbwbwwwYk',
    '.kybbbbbbbbbbYk.',
    '.kybbbbbbbbbbYk.',
    '..kYbbbbbbbbYk..',
    '..kkYYbbbbYYkk..',
    '....kkYYYYkk....',
    '......kkkk......'
  ],
  /* Formelfuchs: Fuchskopf mit π */
  e_formelfuchs: [
    '......kkkk......',
    '....kkyyyykk....',
    '..kkyybbbbyykk..',
    '..kybBBbbbbbYk..',
    '.kyoBbbobbbbbYk.',
    '.kyooboobbbbbYk.',
    'kyoNoooNobwwwwYk',
    'kyooooooobbwbwYk',
    'kyokoookobbwbwYk',
    'kywwooowwbbwbwYk',
    '.kywwowwbbbbbYk.',
    '.kybwkwbbbbbbYk.',
    '..kYbbbbbbbbYk..',
    '..kkYYbbbbYYkk..',
    '....kkYYYYkk....',
    '......kkkk......'
  ],
  /* Generalprobe „Sehr gut“: Zeugnis mit roter 1 */
  e_generalprobeSehrGut: [
    '......kkkk......',
    '....kkyyyykk....',
    '..kkyybbbbyykk..',
    '..kybBBbbbbbYk..',
    '.kybpppppppLbYk.',
    '.kybpggggppLbYk.',
    'kybBppppprpLbbYk',
    'kybbpggprrpLbbYk',
    'kybbppppprpLbbYk',
    'kybbpggpprpLbbYk',
    '.kybppppprpLbYk.',
    '.kybpggprrrLbYk.',
    '..kYLLLLLLLLYk..',
    '..kkYYbbbbYYkk..',
    '....kkYYYYkk....',
    '......kkkk......'
  ],
  /* Alles grün: Ampel mit drei grünen Lichtern */
  e_allesGruen: [
    '......kkkk......',
    '....kkyyyykk....',
    '..kkyybbbbyykk..',
    '..kybBkkkkbbYk..',
    '.kybBkGGGGkbbYk.',
    '.kybbkGteGkbbYk.',
    'kybBbkGeEGkbbbYk',
    'kybbbkGGGGkbbbYk',
    'kybbbkGteGkbbbYk',
    'kybbbkGeEGkbbbYk',
    '.kybbkGGGGkbbYk.',
    '.kybbkGteGkbbYk.',
    '..kYbkGeEGkbYk..',
    '..kkYYkkkkYYkk..',
    '....kkYYYYkk....',
    '......kkkk......'
  ]
});

/* ---------------- Animationen ---------------- */

/* Gipfel: die Fahne flattert ruhig. Glatt → Falte läuft zur Spitze → Spitze hängt 1 px → fängt sich wieder.
   Vier Tuch-Zustände (x6–x11, Zeile 0–4), jeder zwei Takte gehalten (1 s je Durchlauf). */
SpriteAnim.define('iW10', () => {
  const B = Pix.rows('iW10');
  const clear = [];
  for (let x = 7; x <= 11; x++) for (let y = 0; y <= 4; y++) clear.push([x, y, '.']);
  const blank = Pix.set(B, clear);
  const cloth = [
    ['y.....', 'kkkkk.', 'krrrrk', 'kRRRk.', 'kkkk..'],   // glatt (Grundform)
    ['y.....', 'kkkkk.', 'krrRrk', 'kRRRk.', 'kkkk..'],   // Falte oben
    ['y.....', 'kkkk..', 'krrrk.', 'kRRRrk', 'kkkkk.'],   // Spitze hängt
    ['y.....', 'kkkkk.', 'krrrrk', 'kRRrRk', 'kkkkk.']    // fängt sich
  ].map(p => Pix.paste(blank, p, 6, 0));
  return { loop: { fps: 8, loop: true, frames: cloth.flatMap(f => [f, f]) } };
});

/* Prüfungsraum: die Kreide schreibt die unterste Tafelzeile, der Minutenzeiger der Wanduhr springt dabei je eine
   Viertelrunde weiter. Vier Zustände, jeder 0,75 s gehalten (Prüfungsruhe). */
SpriteAnim.define('w10Room', () => {
  const B = Pix.rows('w10Room');
  /* Uhr: Mitte (22,5), Stundenzeiger (21,4) bleibt; Minutenzeiger 2 px */
  const hand = [[[22, 3], [22, 4]], [[23, 5], [24, 5]], [[22, 6], [22, 7]], [[21, 5], [20, 5]]];
  const off = hand[0].map(([x, y]) => [x, y, 'w']);
  /* Kreidezeile y=7 (Lücke bei x=8), wird von links geschrieben */
  const chalk = [[4, 7], [5, 7], [6, 7], [7, 7], [9, 7], [10, 7]];
  const base = Pix.set(B, off.concat(chalk.map(([x, y]) => [x, y, 'E'])));
  const state = (i, n) => Pix.set(base, hand[i].map(([x, y]) => [x, y, 'k']).concat(chalk.slice(0, n).map(([x, y]) => [x, y, 'w'])));
  const S = [state(0, 1), state(1, 3), state(2, 5), state(3, 6)];
  const hold = 6;
  return { loop: { fps: 8, loop: true, frames: S.flatMap(f => Array(hold).fill(f)) } };
});
