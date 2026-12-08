'use strict';
/* =====================================================================
   Welt 4: Verknüpfung relativistischer Effekte – Garage, Raumschiff,
   Zwillingsparadoxon. Diese Datei meldet die Welt an (Modi + Formeln)
   und stellt gemeinsame Bausteine (W4) und die Motiv-Sprites bereit.
   Jeder Modus hängt sich in seiner eigenen Datei per registerMode ein.
   Kein Buchfoto im Projekt: Garage und Raumschiff sind Standardbeispiele.
   ===================================================================== */

/* Motiv der Welt: Kalender und Geburtstagskuchen der Zwillinge (sprites.js bleibt unberührt) */
if (typeof SPR !== 'undefined') {
  Object.assign(SPR, {
    w4cake: [
      '..y...y...y...',
      '..o...o...o...',
      '..w...r...w...',
      '..w...r...w...',
      '.kkkkkkkkkkkk.',
      'kppppppppppppk',
      'kprppprppprppk',
      'knnnnnnnnnnnnk',
      'kppppppppppppk',
      'kNNNNNNNNNNNNk',
      'kkkkkkkkkkkkkk',
      '.LLLLLLLLLLLL.'
    ],
    w4cal: [
      '..k..k..k..k..',
      '.kkkkkkkkkkkk.',
      '.krrrrrrrrrrk.',
      '.krrrrrrrrrrk.',
      '.kwwwwwwwwwwk.',
      '.kwgwgwgwgwwk.',
      '.kwwwwwwwwwwk.',
      '.kwgwgwrrgwwk.',
      '.kwwwwwrrwwwk.',
      '.kwgwgwgwgwwk.',
      '.kwwwwwwwwwwk.',
      '.kkkkkkkkkkkk.'
    ]
  });
}

/* ---------- Gemeinsame Bausteine der Welt-4-Modi (DOM erst beim Aufruf) ---------- */
const W4 = {
  /** Zweistein = Prof-Sprite mit gelben Haaren */
  ZW: { h: '#ffd43b', H: '#dfa000' },
  /** Das Rezept für Verknüpfungsaufgaben (Spezifikation Welt 4) */
  RECIPE: [
    'Systeme festlegen: Wer ruht wo?',
    'Eigenzeit und Eigenlänge finden',
    '$γ$ berechnen',
    'In **einem** System rechnen',
    'Gegenprobe im anderen System',
    'Widerspruch? ⇒ nach der Gleichzeitigkeit suchen'
  ],
  /** Kurzform für Karten-Etiketten (die werden großgeschrieben: γ würde zu Γ) */
  RECIPE_LBL: ['Systeme festlegen', 'Eigenzeit und Eigenlänge', 'Gamma berechnen', 'In einem System rechnen', 'Gegenprobe', 'Gleichzeitigkeit suchen'],
  /** Zahl mit höchstens d Nachkommastellen, nie „−0“ */
  num(x, d = 2) {
    if (!Number.isFinite(x)) return fmt(x, d);
    const r = Math.round(x * Math.pow(10, d)) / Math.pow(10, d);
    return fmt(r === 0 ? 0 : r, d);
  },
  /** Zeit in Nanosekunden (Garage) mit festen Nachkommastellen, nie „−0,0 ns“ */
  ns(sec, d = 1) {
    const v = Math.round(sec * 1e9 * Math.pow(10, d)) / Math.pow(10, d);
    return fmtFix(v === 0 ? 0 : v, d) + ' ns';
  },
  /** Jahre: „6 J“, „3,6 J“ */
  yr(x, d = 2) { return W4.num(x, d) + ' J'; },
  /** Situationskasten oben in einer Frage-Karte: jede Frage ist für sich verständlich */
  scene(card, head, text) {
    card.insertBefore(h('div', { class: 'q-scene' }, h('span', { class: 'q-scene-h' }, head), h('div', { html: rich(text) })), card.firstChild);
    return card;
  },
  /** Fehlversuche-Zeile */
  tally(el, m) { el.textContent = m ? `${m} Fehlversuch${m === 1 ? '' : 'e'}` : 'Noch kein Fehler.'; },
  /** Bonus-Schild (Bonus ist nie Pflicht) */
  bonus(text = 'Bonus') { return h('span', { class: 'w4-bonus' }, text); },
  /** Zufall mit Startwert (gleiche Zahlen nach dem Neuladen) */
  rng(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
};

registerWorld({
  id: 'w4',
  intro: 'Jetzt kommt alles zusammen: Zeitdilatation, Längenkontraktion und die Relativität der Gleichzeitigkeit. Drei Klassiker – **Garage**, **Raumschiff**, **Zwillinge**. Einstein bleibt auf der Erde, Zweistein reist. Für jede Aufgabe gilt dasselbe **Rezept**: Systeme festlegen, Eigenzeit und Eigenlänge finden, $γ$ berechnen, in **einem** System rechnen, im anderen gegenprüfen. Und wenn etwas widersprüchlich aussieht: **Such nach der Gleichzeitigkeit.**',
  modes: [
    { id: 'comic', title: 'Comic: Zweistein reist, Einstein wartet', icon: 'iComic', stars: true,
      desc: 'Abschied, Reise, Umkehr, Wiedersehen – mit Vorhersage-Fragen. Wer ist am Ende jünger, und warum ist das kein Widerspruch?' },
    { id: 'rezept', title: 'Rezept-Trainer', icon: 'recipe', stars: true,
      desc: 'Vier Verknüpfungsaufgaben mit Zufallszahlen, Schritt für Schritt nach dem Rezept. Jeder Schritt wird einzeln geprüft.' },
    { id: 'garage', title: 'Garagen-Paradoxon', icon: 'garage', stars: true,
      desc: '5-m-Auto, 4-m-Garage, $0,8\\,c$. Animation mit Umschalter Garagen- / Autosystem, Tor-Uhren, E1 und E2 – und $v_{min}$ finden.' },
    { id: 'raumschiff', title: 'Raumschiff-Reise', icon: 'rocket', stars: true,
      desc: 'Sternreise über 8 Lichtjahre: beide Sichten nebeneinander, Tabelle ausfüllen und die Frage „Wie spät ist es auf der Erde, wenn ich ankomme?“' },
    { id: 'zwillinge', title: 'Zwillings-Reise', icon: 'twins', stars: true,
      desc: 'Zeitleiste mit beiden Altersanzeigen, Umkehr mit Gleichzeitigkeitssprung, Regler für Entfernung und $v$. Bonus: Geburtstagsgrüße zählen.' },
    { id: 'gericht', title: 'Paradox-Gericht', icon: 'court', stars: true,
      desc: 'Paradox-Behauptungen vor Gericht. Du bist Richter: Welcher Effekt löst sie auf, und welche Annahme war falsch?' },
    { id: 'errors', title: 'Fehlerjagd', icon: 'error', stars: true,
      desc: '„Ist ja symmetrisch“, „die Beschleunigung bremst die Uhr“, „nur eine optische Täuschung“ – finde die Fehler und begründe.' },
    { id: 'boss', title: 'Boss: Generalprobe Relativität', icon: 'iBoss', stars: true,
      desc: 'Schularbeit zu Garage, Sternreise und Zwillingen: Multiple Choice, Rechnen, eine Verknüpfungsaufgabe nach Rezept und Erklärungen – dazu Wiederholung aus Welt 1 bis 3.' },
    { id: 'spick', title: 'Spickzettel', icon: 'iSpick', stars: false, requires: 'boss',
      lockedText: 'Wird freigeschaltet, sobald du den Boss (Generalprobe) abgegeben hast.',
      desc: 'Rezept, Garage, Sternreise, Zwillinge und alle Zahlen auf einem Zettel.' }
  ],
  formulas: [
    { id: 'w4-reise', unlock: 'raumschiff', title: 'Reise: Erdzeit, Bordzeit, Schiffsstrecke',
      tex: 't_{Erde} = \\frac{s}{v} \\;\\; τ = \\frac{t_{Erde}}{γ} \\;\\; s_{Schiff} = \\frac{s}{γ}',
      note: '$s$ = Strecke Erde–Stern im Erdsystem, ihre Eigenlänge $L_0$ (Erde und Stern ruhen dort). $τ$ = Bordzeit = **Eigenzeit** (die Schiffsuhr ist bei Start und Ankunft dabei). Gegenprobe: $\\frac{s_{Schiff}}{v} = τ$. Beispiel: 8 Lj, $0,8\\,c$ ⇒ 10 J, 6 J, 4,8 Lj.' },
    { id: 'w4-zwillinge', unlock: 'zwillinge', title: 'Zwillinge: Altersunterschied',
      tex: 't_{Erde} − τ = t_{Erde}·(1 − \\frac{1}{γ})',
      note: 'Der Reisende ist jünger – er wechselt bei der Umkehr das Inertialsystem, der Daheimgebliebene nicht. Beispiel: 20 J − 12 J = 20 J·(1 − 3/5) = 8 J.' },
    { id: 'w4-sprung', unlock: 'zwillinge', title: 'Gleichzeitigkeitssprung bei der Umkehr (Bonus)',
      tex: 'Δt_{Sprung} = \\frac{2·v·L}{c^2}',
      note: 'So weit springt für den Reisenden „jetzt auf der Erde“, wenn er in der Entfernung $L$ umkehrt. Mit Lj und Jahren ($c = 1$): $2·0,8·8 = 12,8$ Jahre. Bilanz: $3,6 + 12,8 + 3,6 = 20$.' }
  ]
});

/* Klänge: Garagentor-Klonk, Ding pro empfangenem Geburtstagsgruß */
if (typeof Sound !== 'undefined') {
Sound.register('w4Gate', K => { K.noise(0, .09, { type: 'lowpass', f: 900, v: 1.1 }); K.tone(196, 0, .14, { type: 'square', v: .25, f2: 150 }); K.tone(392, .01, .08, { type: 'triangle', v: .15 }); }, { cls: 'phys', vary: false });
Sound.register('w4Greet', K => { K.tone(1567.98, 0, .3, { type: 'sine', v: .45 }); K.tone(3135.96, 0, .08, { type: 'sine', v: .08 }); }, { cls: 'phys', vary: false });
}
