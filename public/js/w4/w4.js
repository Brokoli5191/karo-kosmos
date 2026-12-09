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
  intro: 'Jetzt kommt alles zusammen: Zeitdilatation, Längenkontraktion und Gleichzeitigkeit an drei Klassikern, **Garage**, **Raumschiff** und **Zwillinge**. Für jede Aufgabe gilt dasselbe **Rezept**: Systeme festlegen, $γ$ berechnen, in **einem** System rechnen, im anderen gegenprüfen. Sieht etwas widersprüchlich aus: **Such nach der Gleichzeitigkeit.**',
  modes: [
    { id: 'comic', title: 'Comic: Zweistein reist', icon: 'iComic', stars: true,
      desc: 'Abschied, Reise, Umkehr, Wiedersehen – mit Vorhersage-Fragen. Wer ist am Ende jünger, und warum ist das kein Widerspruch?' },
    { id: 'rezept', title: 'Rezept-Trainer', icon: 'recipe', stars: true, music: 'calm',
      desc: 'Vier Verknüpfungsaufgaben mit Zufallszahlen, Schritt für Schritt nach dem Rezept. Jeder Schritt wird einzeln geprüft.' },
    { id: 'garage', title: 'Garagen-Paradoxon', icon: 'garage', stars: true, music: 'lively',
      desc: '5-m-Auto, 4-m-Garage, $0,8\\,c$. Animation mit Umschalter Garagen- / Autosystem, Tor-Uhren, E1 und E2 – und $v_{min}$ finden.' },
    { id: 'raumschiff', title: 'Raumschiff-Reise', icon: 'rocket', stars: true, music: 'lively',
      desc: 'Sternreise über 8 Lichtjahre: beide Sichten nebeneinander, Tabelle ausfüllen und die Frage „Wie spät ist es auf der Erde, wenn ich ankomme?“' },
    { id: 'zwillinge', title: 'Zwillings-Reise', icon: 'twins', stars: true,
      desc: 'Zeitleiste mit beiden Altersanzeigen, Umkehr mit Gleichzeitigkeitssprung, Regler für Entfernung und $v$. Bonus: Geburtstagsgrüße zählen.' },
    { id: 'gericht', title: 'Paradox-Gericht', icon: 'court', stars: true,
      desc: 'Paradox-Behauptungen vor Gericht. Du bist Richter: Welcher Effekt löst sie auf, und welche Annahme war falsch?' },
    { id: 'errors', title: 'Fehlerjagd', icon: 'error', stars: true,
      desc: '„Ist ja symmetrisch“, „die Beschleunigung bremst die Uhr“, „nur eine optische Täuschung“ – finde die Fehler und begründe.' },
    { id: 'boss', title: 'Boss: Generalprobe', icon: 'iBoss', stars: true,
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
// Ereignisse der Simulationen (alle phys: exaktes Timing, keine Variation): Umkehr, Ankunft, Wiedersehen
Sound.register('w4Turn', K => { K.tone(330, 0, .2, { type: 'triangle', v: .35, f2: 175 }); for (let i = 0; i < 3; i++) K.noise(.07 + i * .06, .015, { type: 'highpass', f: 3600 + i * 500, v: .22 }); }, { cls: 'phys', vary: false });
Sound.register('w4Arrive', K => { K.noise(0, .12, { type: 'lowpass', f: 1400, f2: 300, v: .25 }); K.tone(880, .06, .22, { type: 'sine', v: .3 }); K.tone(1320, .14, .26, { type: 'sine', v: .24 }); }, { cls: 'phys', vary: false });
Sound.register('w4Reunion', K => { [523.25, 659.25, 783.99].forEach((f, i) => K.tone(f, i * .09, .22, { type: 'triangle', v: .3 })); K.tone(1567.98, .28, .35, { type: 'sine', v: .22 }); }, { cls: 'phys', vary: false });
// Hammerschlag im Paradox-Gericht (Urteil): Holzklopf, tonlos, 3 Varianten
Sound.register('w4Hammer', (K, o) => { const v = (o && o.variant) || 0; K.noise(0, .05, { type: 'lowpass', f: 1500 - v * 150, v: .9 }); K.tone(150 - v * 12, 0, .12, { type: 'square', v: .35, f2: 90 }); K.tone(900, .005, .04, { type: 'triangle', v: .2 }); K.noise(.12, .14, { type: 'highpass', f: 3000, f2: 1500, v: .12 }); }, { cls: 'fb', variants: 3 });
// Kerze der Themen-Feier: Dreiklang-Töne in der Tonart der Musik (Feier, keine Simulation)
Sound.register('w4Candle', K => { K.tone(K.note(84), 0, .2, { type: 'triangle', v: .3 }); K.noise(0, .05, { type: 'highpass', f: 4200, v: .18 }); }, { cls: 'fb', tonal: true });
}

/* ---------- Release 2.0: Ambient „Konfetti-Flocken“ und Themen-Feier „Geburtstagskuchen“ ----------
   Reine Deko auf der Partikel-Ebene. Alles ganzzahlig gezeichnet, Farben der Welt (Petrol, Gelb, Rot, Blau). */
if (typeof Particles !== 'undefined') {
  const FLAKE = ['#2aa3b0', '#ffd43b', '#e8575c', '#7d9bf2'];
  /* Flocke: kippt in 3 Stufen (Quadrat, Querstrich, Hochstrich), taumelt langsam abwärts, nie hektisch */
  Particles.define('w4flake', {
    spawn(p) {
      p.vx = (Math.random() - .5) * 8; p.vy = 7 + Math.random() * 9; p.life = 7 + Math.random() * 5;
      p.c = FLAKE[Math.floor(Math.random() * FLAKE.length)]; p.sw = Math.random() * 6.28; p.ph = Math.floor(Math.random() * 3);
    },
    step(p, dt) { p.x += p.vx * dt + Math.sin(p.t * .9 + p.sw) * 7 * dt; p.y += p.vy * dt; return p.t < p.life; },
    draw(ctx, p, k) {
      const a = k < .12 ? k / .12 : k > .8 ? (1 - k) / .2 : 1;
      const f = (Math.floor(p.t * 3) + p.ph) % 3;
      const x = Math.round(p.x / 2) * 2, y = Math.round(p.y / 2) * 2;
      const prev = ctx.globalAlpha;
      ctx.globalAlpha = .42 * a; ctx.fillStyle = p.c;
      if (f === 0) ctx.fillRect(x, y, 4, 4); else if (f === 1) ctx.fillRect(x, y + 2, 6, 2); else ctx.fillRect(x + 2, y, 2, 6);
      ctx.globalAlpha = prev;
    }
  });
  Particles.worlds.w4 = { type: 'w4flake', rate: 2.2 };

  /* Kuchen: steigt auf, die drei Kerzen gehen nacheinander an (Tick je Kerze), dann Konfetti in Petrol und Gelb.
     Gesamt ≈ 1,1 s. Die Sprite-Zeilen kommen aus SPR.w4cake (Zeilen 0–1 = Flammen). */
  const CAKE_AT = [.38, .56, .74], CAKE_X = [2, 6, 10], CAKE_LIFE = 1.1, S = 3;
  Particles.define('w4cake', {
    spawn(p) { p.life = CAKE_LIFE; p.lit = 0; p.vx = 0; p.vy = 0; p.y0 = p.y; },
    step(p, dt) {
      const k = Math.min(1, p.t / .38), e = 1 - Math.pow(1 - k, 3);
      p.y = p.y0 - Math.round(e * 22);
      while (p.lit < 3 && p.t >= CAKE_AT[p.lit]) {
        const i = p.lit++;
        if (typeof Sound !== 'undefined') Sound.play('w4Candle', { pitch: 1 + i * .25 });
        Particles.burst(p.x + (CAKE_X[i] - 6) * S, p.y - 11 * S, 'spark', 3, { life: .25 });
      }
      if (!p.fin && p.t >= .86) { p.fin = true; Particles.burst(p.x, p.y - 10, 'confetti', 18, { colors: ['#2aa3b0', '#ffd43b', '#ffffff', '#e8575c'], life: .5 }); }
      return p.t < p.life;
    },
    draw(ctx, p, k) {
      const rows = SPR.w4cake, w = rows[0].length, x0 = Math.round(p.x - w * S / 2), y0 = Math.round(p.y - rows.length * S);
      const prev = ctx.globalAlpha;
      ctx.globalAlpha = p.t > .9 ? Math.max(0, 1 - (p.t - .9) / (CAKE_LIFE - .9)) : 1;
      rows.forEach((r, y) => {
        for (let x = 0; x < w; x++) {
          const ch = r[x];
          if (ch === '.' || !PAL[ch]) continue;
          const ci = CAKE_X.indexOf(x);
          if (y < 2 && ci >= 0 && p.lit <= ci) continue;   // Flamme erst, wenn die Kerze angezündet ist
          ctx.fillStyle = PAL[ch]; ctx.fillRect(x0 + x * S, y0 + y * S, S, S);
        }
      });
      ctx.globalAlpha = prev;
    }
  });
  if (typeof Fx !== 'undefined' && Fx.celebrations) Fx.celebrations.w4 = (x, y) => { Particles.burst(x, y + 20, 'w4cake', 1); };
}

/* Fehlerheft: korrigierte Wortlaute (Schularbeit A1, B3, B5) auch in schon gespeicherten Einträgen */
if (typeof Fehlerheft !== 'undefined' && Fehlerheft.correct) {
  Fehlerheft.correct('w4', [
    ['Kein Körper und kein Signal kann schneller als das Licht sein, auch nicht genau so schnell wie das Licht.', 'Kein Signal kann schneller als das Licht sein, und kein Körper mit Masse erreicht je die Lichtgeschwindigkeit.'],
    ['$t_{Erde} = 20$ J, $τ = 20/1,25 = 16$ J', '$t_{Erde} = 12/0,6 = 20$ J, $τ = 20/1,25 = 16$ J'],
    ['$t_{Erde} = 15$ J, $τ = 9$ J, Unterschied $6$ J', '$t_{Erde} = 2·6/0,8 = 15$ J, $τ = 15·\\frac{3}{5} = 9$ J, $t_{Erde} − τ = 15 − 9 = 6$ J']
  ]);
}
