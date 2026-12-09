'use strict';
/* =====================================================================
   Welt 3 · gemeinsame Zeichenhilfen und Bausteine
   SVG für Comic und Szenen, Canvas für Labore, dazu die Fragen-Folge
   (eine Frage pro Screen, Zwischenstand, Abschluss) für alle Modi.
   Figuren: Einstein (Bahnsteig) und Zweistein (Zug, wie in Welt 2).
   ===================================================================== */
/* Motiv-Sprites der Welt 3: Bahnhofsuhr (mit rotem Sekundenzeiger) */
if (typeof SPR !== 'undefined') Object.assign(SPR, {
  w3bhf: [
    '....kkkkk....',
    '..kkwwwwwkk..',
    '.kwwwwkwwwwk.',
    '.kwwwwkwwrwk.',
    'kwwwwwkwrwwwk',
    'kwwwwwkrwwwwk',
    'kwkwwwkkkkwkk',
    'kwwwwwwwwwwwk',
    'kwwwwwwwwwwwk',
    '.kwwwwwwwwwk.',
    '.kwwwwkwwwwk.',
    '..kkwwwwwkk..',
    '....kkkkk....',
    '......k......',
    '......k......',
    '.....kkk.....'
  ]
});

const W3Draw = (() => {
  /* Zahlen im Canvas in STIX (wie die Wertetabellen): Pixelify macht aus 5 und 2 bei kleiner Größe fast eine 8. */
  const NUM = '600 14px "STIX Two Text", "Times New Roman", serif';
  const NUM_S = '13px "STIX Two Text", "Times New Roman", serif';
  const ZW_OVER = { h: '#ffd43b', H: '#dfa000' };
  const ZW = { who: 'Zweistein', sprite: 'prof', over: ZW_OVER };
  const EIN = { who: 'Einstein', sprite: 'einstein' };

  /** Nanosekunden hübsch: 83,3 ns · 1,25 µs */
  const ns = (x, d = 1) => {
    if (!Number.isFinite(x)) return '–';
    if (Math.abs(x) < .5 * Math.pow(10, -d)) x = 0; // kein „−0 ns“
    const s = Math.abs(x) >= 1000 ? fmtQty(x, 'ns', 4, ['ns', 'µs']) : fmt(x, d) + ' ns';
    return s.replace(/^-/, '−');
  };
  const signed = (x, d = 1) => (x > 0.05 ? '+' : '') + ns(x, d);

  /* ---------------- SVG ---------------- */
  const spr = (name, x, y, s = 3, extra = '', over = null) => {
    const i = Sprites.info(name, over);
    if (!i) return '';
    return `<image href="${i.url}" x="${x}" y="${y}" width="${i.w * s}" height="${i.h * s}" class="pxi" ${extra}/>`;
  };
  const txt = (x, y, t, cls = 'svt', extra = '') => `<text x="${x}" y="${y}" class="${cls}" ${extra}>${t}</text>`;
  const arrow = (x1, y1, x2, y2, cls = 'st-ink') => {
    const a = Math.atan2(y2 - y1, x2 - x1), L = 8;
    const p1 = [x2 - L * Math.cos(a - .45), y2 - L * Math.sin(a - .45)], p2 = [x2 - L * Math.cos(a + .45), y2 - L * Math.sin(a + .45)];
    return `<g class="${cls}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><polyline points="${p1} ${x2},${y2} ${p2}"/></g>`;
  };
  const wrap = (inner, vb = '0 0 320 180') => `<svg viewBox="${vb}" class="scene-svg" role="img" aria-hidden="true">${inner}</svg>`;

  /** Speedlines hinter einem schnellen Zug (Fahrt nach rechts): drei Striche, die per CSS (w3-speed) nach hinten ziehen */
  const speedSvg = (x, y, hgt) => [.22, .5, .78].map((f, i) => `<line x1="${x - 8 - i * 6}" y1="${y + hgt * f}" x2="${x - 30 - i * 8}" y2="${y + hgt * f}" class="st-ink2 w3-speed" style="--i:${i}" pathLength="1"/>`).join('');
  /** Zug von der Seite: Wagen mit Fenstern und Rädern */
  function trainSvg(x, y, w, hgt = 40, { win = true, ghost = false, cls = '', speed = false } = {}) {
    let out = speed ? speedSvg(x, y, hgt) : '';
    out += `<g class="${cls}"${ghost ? ' opacity=".3"' : ''}><rect x="${x}" y="${y}" width="${w}" height="${hgt}" rx="6" class="fl-sheet st-text" stroke-width="2.4"/>`;
    if (win && !ghost) {
      const n = Math.max(1, Math.round(w / 34));
      const gap = 6, ww = (w - 12 - gap * (n - 1)) / n;
      for (let i = 0; i < n; i++) out += `<rect x="${x + 6 + i * (ww + gap)}" y="${y + 6}" width="${ww}" height="${hgt * .36}" rx="2" class="fl-water"/>`;
    }
    const wheels = Math.max(2, Math.round(w / 40));
    for (let i = 0; i < wheels; i++) {
      const cx = x + 12 + i * (w - 24) / (wheels - 1);
      out += `<circle cx="${cx}" cy="${y + hgt + 3}" r="5" class="fl-ink"/>`;
    }
    return out + '</g>';
  }
  /** Gleis + Bahnsteigkante */
  const trackSvg = (y, x0 = 6, x1 = 314) => `<line x1="${x0}" y1="${y}" x2="${x1}" y2="${y}" class="st-text" stroke-width="2.4"/>${Array.from({ length: Math.floor((x1 - x0) / 16) }, (_, k) => `<line x1="${x0 + 6 + k * 16}" y1="${y + 2}" x2="${x0 + 12 + k * 16}" y2="${y + 6}" class="st-ink2"/>`).join('')}`;
  /** Blitz (gezackt) */
  const boltSvg = (x, y, s = 1) => `<polygon points="${[[8, 0], [2, 14], [7, 14], [3, 28], [14, 10], [8, 10], [12, 0]].map(([a, b]) => `${x + a * s},${y + b * s}`).join(' ')}" class="fl-beam st-text" stroke-width="1.4"/>`;
  /** Lichtblitz-Stern */
  const flashSvg = (cx, cy, r = 9) => `<g>${[0, 45, 90, 135, 180, 225, 270, 315].map(a => { const rad = a * Math.PI / 180; return `<line x1="${cx + r * .45 * Math.cos(rad)}" y1="${cy + r * .45 * Math.sin(rad)}" x2="${cx + r * Math.cos(rad)}" y2="${cy + r * Math.sin(rad)}" class="st-beam"/>`; }).join('')}<circle cx="${cx}" cy="${cy}" r="${r * .35}" class="fl-beam"/></g>`;
  /** Uhr mit Digitalanzeige */
  function clockSvg(cx, cy, label, { hl = false, red = false, w = 54 } = {}) {
    const cls = red ? 'st-red' : (hl ? 'st-ink' : 'st-text');
    return `<g><rect x="${cx - w / 2}" y="${cy - 11}" width="${w}" height="22" rx="5" class="fl-sheet ${cls}" stroke-width="2"/>${txt(cx, cy + 5, label, `svm${red ? ' red' : ''}`, 'text-anchor="middle" font-size="13"')}</g>`;
  }
  /** Gestempelte Schrift */
  const stampSvg = (x, y, t, { red = false, rot = -8, size = 15 } = {}) => `<g transform="rotate(${rot} ${x} ${y})"><text x="${x}" y="${y}" class="svt stampy ${red ? 'red' : 'ink'}" text-anchor="middle" font-size="${size}">${t}</text></g>`;

  /* ---------------- Canvas ---------------- */
  /** Farben fürs Canvas: neu gelesen, sobald das Thema wechselt (auch „automatisch“ mit dem System). In jedem draw() holen. */
  let palKey = '', pal = null;
  function palette() {
    const dark = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    const key = (document.documentElement.getAttribute('data-theme') || '') + (dark ? '|dunkel' : '|hell');
    if (!pal || key !== palKey) { pal = colors(); palKey = key; }
    return pal;
  }
  function colors() {
    return {
      text: cssVar('--text'), ink: cssVar('--ink'), red: cssVar('--red'), pencil: cssVar('--pencil'), sheet: cssVar('--sheet'),
      paper: cssVar('--paper'), grid: cssVar('--grid'), ok: cssVar('--ok'), beam: cssVar('--beam'), water: cssVar('--water'),
      note: cssVar('--note'), inkWash: cssVar('--ink-wash'), redWash: cssVar('--red-wash')
    };
  }
  /* ---------------- Deko auf dem Canvas (liest nur Positionen, verändert nie Simulationswerte) ---------------- */
  const decoOn = () => typeof Fx !== 'undefined' && Fx.on();
  /** Photon: leuchtendes Pixel mit Schweif. (x, y) = Kopf, dir = +1 nach rechts, −1 nach links, u = Bühnenmaßstab */
  function photonCv(c, k, x, y, dir, u = 1) {
    const s = Math.max(3, Math.round(3 * u)), n = decoOn() ? (Fx.full() ? 7 : 3) : 0;
    c.save();
    for (let i = n; i >= 1; i--) {
      const w = Math.max(2, s - (i > 4 ? 1 : 0));
      c.globalAlpha = .8 - i * .1; c.fillStyle = k.beam;
      c.fillRect(Math.round(x - dir * i * s * 1.8 - w / 2), Math.round(y - w / 2), w, w);
    }
    c.globalAlpha = .35; c.fillStyle = k.beam; c.fillRect(Math.round(x - s * 2), Math.round(y - s * 2), s * 4, s * 4);
    c.globalAlpha = 1; c.fillStyle = k.text; c.fillRect(Math.round(x - s - 1), Math.round(y - s - 1), s * 2 + 2, s * 2 + 2);
    c.fillStyle = k.beam; c.fillRect(Math.round(x - s), Math.round(y - s), s * 2, s * 2);
    c.fillStyle = '#fff'; c.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), s, s);
    c.restore();
  }
  /** Bewegungslinien hinter einem relativistisch schnellen Zug (Bahnsteigsystem, nur beim Fahren) */
  function motionLinesCv(c, k, xBack, y, hgt, beta, now) {
    if (!decoOn() || beta < .3) return;
    const n = Fx.full() ? 4 : 2, len = 14 + beta * 40;
    c.save(); c.strokeStyle = k.pencil; c.lineWidth = 2; c.lineCap = 'butt';
    for (let i = 0; i < n; i++) {
      const yy = Math.round(y + hgt * (.2 + .6 * i / Math.max(1, n - 1))), ph = ((now / 700 + i * .37) % 1);
      const x1 = Math.round(xBack - 6 - ph * 18), x0 = Math.round(x1 - len * (1 - ph * .5));
      c.globalAlpha = .55 * (1 - ph);
      c.beginPath(); c.moveTo(x0, yy); c.lineTo(x1, yy); c.stroke();
    }
    c.restore();
  }
  /** Zahl zählt kurz hoch (Deko am Anzeigeelement; der Endwert steht sofort im Datenmodell, nicht im Zeitverlauf) */
  function countTo(el, to, fmtFn = ns, ms = 380) {
    if (!el) return;
    if (!decoOn() || !Number.isFinite(to)) { el.textContent = fmtFn(to); return; }
    Fx.countUp(el, 0, to, { ms, fmt: fmtFn, tick: false });
  }
  function rr(c, x, y, w, hh, r) {
    c.beginPath();
    if (c.roundRect) c.roundRect(x, y, w, hh, r);
    else { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + hh, r); c.arcTo(x + w, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  }
  function trainCv(c, k, x, y, w, hh, { ghost = false } = {}) {
    c.save();
    c.globalAlpha = ghost ? .3 : 1;
    rr(c, x, y, w, hh, 7);
    if (!ghost) { c.fillStyle = k.sheet; c.fill(); }
    c.strokeStyle = ghost ? k.pencil : k.text; c.lineWidth = ghost ? 2 : 3; c.stroke();
    if (!ghost) {
      const n = Math.max(1, Math.round(w / 52));
      const gap = 8, ww = (w - 16 - gap * (n - 1)) / n;
      c.fillStyle = k.water;
      for (let i = 0; i < n; i++) { rr(c, x + 8 + i * (ww + gap), y + 8, ww, hh * .32, 3); c.fill(); }
      c.fillStyle = k.pencil;
      const wheels = Math.max(2, Math.round(w / 46));
      for (let i = 0; i < wheels; i++) { c.beginPath(); c.arc(x + 14 + i * (w - 28) / (wheels - 1), y + hh + 3, 6, 0, Math.PI * 2); c.fill(); }
    }
    c.restore();
  }
  /** Digitaluhr als Kästchen; align: 'center' | 'left' | 'right' bezogen auf x */
  function clockCv(c, k, x, y, text, { color = null, title = '', align = 'center' } = {}) {
    c.save();
    c.font = NUM;
    const w = Math.max(64, c.measureText(text).width + 16), hh = 24;
    const W = c.canvas.clientWidth || c.canvas.width;
    c.font = '11px "Pixelify Sans", monospace';
    const tw = title ? c.measureText(title).width : 0;
    c.font = NUM;
    const lo = Math.max(2, tw / 2 - w / 2 + 2), hi = W - w - Math.max(2, tw / 2 - w / 2 + 2);
    const x0 = clamp(align === 'center' ? x - w / 2 : align === 'right' ? x - w : x, lo, Math.max(lo, hi));
    rr(c, x0, y, w, hh, 5);
    c.fillStyle = k.sheet; c.fill();
    c.strokeStyle = color || k.text; c.lineWidth = 2; c.stroke();
    c.fillStyle = color || k.ink; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(text, x0 + w / 2, y + hh / 2 + 1);
    if (title) { c.font = '11px "Pixelify Sans", monospace'; c.fillStyle = k.pencil; c.textBaseline = 'alphabetic'; c.fillText(title, x0 + w / 2, y - 4); }
    c.restore();
    return { x: x0, w };
  }
  function label(c, text, x, y, { font = '13px "Patrick Hand", cursive', color = '#000', align = 'left', base = 'alphabetic' } = {}) {
    c.save(); c.font = font; c.fillStyle = color; c.textAlign = align; c.textBaseline = base; c.fillText(text, x, y); c.restore();
  }
  function splat(c, x, y, r, color) {
    c.save(); c.fillStyle = color;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    [[1.4, -.6, .45], [-1.3, -.4, .35], [.6, 1.3, .3], [-.5, 1.4, .25]].forEach(([a, b, s]) => { c.beginPath(); c.arc(x + a * r, y + b * r, r * s, 0, Math.PI * 2); c.fill(); });
    c.restore();
  }
  function arrowCv(c, x1, y1, x2, y2, color, lw = 2) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    c.save(); c.strokeStyle = color; c.fillStyle = color; c.lineWidth = lw;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - 9 * Math.cos(a - .4), y2 - 9 * Math.sin(a - .4)); c.lineTo(x2 - 9 * Math.cos(a + .4), y2 - 9 * Math.sin(a + .4)); c.closePath(); c.fill();
    c.restore();
  }
  /** Bahnsteig mit Meter-Lineal. mapM(m) bildet einen Bahnsteig-Meter auf px ab (im Zugsystem bewegt und verkürzt). */
  function platformCv(c, k, W, yTop, mapM, { from = -400, to = 800, step = 20, labelEvery = 40 } = {}) {
    c.save();
    c.fillStyle = k.inkWash; c.fillRect(0, yTop, W, 20);
    c.strokeStyle = k.text; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(0, yTop); c.lineTo(W, yTop); c.stroke();
    c.font = '12px "STIX Two Text", "Times New Roman", serif'; c.textAlign = 'center';
    for (let m = Math.floor(from / step) * step; m <= to; m += step) {
      const px = mapM(m);
      if (px < -20 || px > W + 20) continue;
      c.strokeStyle = k.pencil; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(px, yTop); c.lineTo(px, yTop + (m % labelEvery === 0 ? 10 : 6)); c.stroke();
      if (m % labelEvery === 0 && px > 16 && px < W - 16) { c.fillStyle = k.pencil; c.fillText(fmt(m, 0).replace(/^-/, '−'), px, yTop + 19); } // Ränder: keine angeschnittenen Zahlen
    }
    c.restore();
  }

  /* ---------------- Fragen-Bausteine (eine Frage pro Screen) ---------------- */
  /** Szene oben in eine Frage-Karte setzen (Situation, Werte, Skizze). */
  function scene(card, head, html) {
    const el = h('div', { class: 'q-scene w3-scene' }, head ? h('span', { class: 'q-scene-h' }, head) : null, h('div', { html }));
    card.insertBefore(el, card.firstChild);
    return card;
  }
  /** Kontext einer Karte ohne Regler-Werte (die Aufgabe ist selbst vollständig). */
  const own = (card, o = {}) => askCtx(card, Object.assign({ lab: false }, o), false);

  /**
   * Labor-Auftrag als Frage-Karte: erledigt, sobald solve(versuch, rückmeldung, frisch, werte) aufgerufen wird.
   * Offen gehören die aktuellen Regler-Werte dazu; erledigt nur noch die Werte des Versuchs, der ihn erledigt hat
   * (doneValues beim Wiederherstellen), sonst widersprechen sich Antwort und Werte.
   */
  function taskCard({ q, label = 'Labor-Auftrag', task, done = false, doneTry = '', doneFb = '', doneValues = null }) {
    const card = qcard({ q, label, ctx: { task } });
    const fb = h('div', { class: 'stack-s' });
    card.add(fb);
    card.solve = (t, body, fresh = true, values = null) => {
      if (card._ask.solved) return false;
      const fixed = { lab: false, values: values || {} };
      if (fresh) askTry(card, t, true, Object.assign({ solved: true, feedback: plain(body) }, fixed));
      else askCtx(card, Object.assign({ tries: [{ t, ok: true }], solved: true, feedback: plain(body) }, fixed), false);
      fb.innerHTML = '';
      fb.append(feedback(true, { title: fresh ? 'Erledigt!' : 'Schon erledigt.', body }));
      if (fresh) { stamp(card, true); }
      return true;
    };
    if (done) card.solve(doneTry, doneFb, false, doneValues);
    return card;
  }

  /**
   * Fragen-Folge eines Modus mit Zwischenstand in parts['w3/<mode>'] = { n, at, mistakes, …extra() }.
   * make(j, done, next, F) baut Frage j. Fehlversuche in offenen Karten zählt liveMiss sofort (F.miss),
   * onDone der Karten ruft nur noch next(). F.persist() speichert,
   * onShow(i, F) meldet, welche Frage gerade am Schirm steht (z. B. damit ein Labor mitschaltet).
   * Nach „Fertig“: ctx.finish, Progress.clearPart, danach wird nichts mehr gespeichert.
   * Kommt man nach dem Abschluss ohne Zwischenstand zurück, stehen alle Fragen gelöst da (readOnly),
   * außer review: false (Zufallsaufgaben: der Modus zeigt dann selbst einen Abschluss-Bildschirm).
   */
  function flow({ ctx, mode, total, label = 'Frage', make, stars = [1, 4], msg, extra = null, review = true, fresh = false, onShow = null }) {
    const key = 'w3/' + mode;
    const saved = fresh ? {} : (Store.data.parts[key] || {});
    const has = Number.isInteger(saved.n);
    const F = { saved, has, mistakes: has ? (+saved.mistakes || 0) : 0, ended: false, n: 0, at: null };
    F.readOnly = !has && !fresh && review && ctx.done();
    F.tally = h('p', { class: 'muted w3-tally', 'aria-live': 'polite' });
    const showTally = () => { F.tally.textContent = F.readOnly ? 'Schon geschafft: alle Fragen gelöst.' : F.mistakes ? `${F.mistakes} Fehlversuch${F.mistakes === 1 ? '' : 'e'}` : 'Noch kein Fehler.'; };
    F.persist = () => {
      if (F.ended || F.readOnly) return;
      Store.data.parts[key] = Object.assign({}, extra ? extra() : {}, { n: F.n, at: Number.isInteger(F.at) ? F.at : 0, mistakes: F.mistakes });
      Store.save();
    };
    F.miss = m => { if (!m) return; F.mistakes += m; showTally(); F.persist(); };
    F.n = has ? clamp(Math.floor(saved.n), 0, total) : F.readOnly ? total : 0;
    F.at = has ? saved.at : null;
    const Q = qFlow({
      label, total, solved: F.n, at: F.at,
      make: (j, done, next) => { const el = make(j, done, next, F); if (!done) liveMiss(el, F.miss); return el; },
      save: s => { F.n = s.n; F.at = s.at; F.persist(); if (onShow) onShow(s.at, F); },
      onAll: (last, isFresh) => {
        if (F.readOnly && !isFresh) {
          last.add(h('div', { class: 'note stack-s' }, h('div', { html: rich('**Alles gelöst.** Du kannst jede Frage mit „Zurück“ nochmal ansehen und dazu Claude fragen.') }),
            h('div', { class: 'row' }, h('button', { class: 'btn small', type: 'button', onclick: () => { Store.data.parts[key] = { n: 0, at: 0, mistakes: 0 }; Store.save(); Router.render(); } }, 'Nochmal von vorne'))));
          return;
        }
        const fin = h('button', { class: 'btn primary', type: 'button' }, 'Fertig');
        fin.addEventListener('click', () => {
          if (F.ended) return;
          F.ended = true;
          fin.disabled = true;
          ctx.finish(starsFrom(F.mistakes, stars[0], stars[1]), msg(F.mistakes));
          Progress.clearPart('w3', mode);
        });
        last.add(h('div', { class: 'row' }, fin));
        if (isFresh) setTimeout(() => fin.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' }), 60);
      }
    });
    F.el = Q.el; F.st = Q.st; F.q = Q;
    showTally();
    if (onShow) onShow(Q.st.index, F);
    return F;
  }

  return { scene, own, liveMiss, taskCard, flow, palette, NUM, NUM_S, ZW, EIN, ZW_OVER, ns, signed, spr, txt, arrow, wrap, trainSvg, trackSvg, boltSvg, flashSvg, clockSvg, stampSvg, colors, rr, trainCv, clockCv, label, splat, arrowCv, platformCv, photonCv, motionLinesCv, countTo, decoOn, speedSvg };
})();
