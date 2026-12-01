'use strict';
/* =====================================================================
   Welt 3 · gemeinsame Zeichenhilfen
   SVG für Comic und Uhrenkette, Canvas für Labor und Zuglänge.
   Figuren: Einstein (Bahnsteig) und Zweistein (Zug, wie in Welt 2).
   ===================================================================== */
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
    const s = Math.abs(x) >= 1000 ? fmt(x / 1000, 3) + ' µs' : fmt(x, d) + ' ns';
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

  /** Zug von der Seite: Wagen mit Fenstern und Rädern */
  function trainSvg(x, y, w, hgt = 40, { win = true, ghost = false, cls = '' } = {}) {
    let out = `<g class="${cls}"${ghost ? ' opacity=".3"' : ''}><rect x="${x}" y="${y}" width="${w}" height="${hgt}" rx="6" class="fl-sheet st-text" stroke-width="2.4"/>`;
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
  function colors() {
    return {
      text: cssVar('--text'), ink: cssVar('--ink'), red: cssVar('--red'), pencil: cssVar('--pencil'), sheet: cssVar('--sheet'),
      paper: cssVar('--paper'), grid: cssVar('--grid'), ok: cssVar('--ok'), beam: cssVar('--beam'), water: cssVar('--water'),
      note: cssVar('--note'), inkWash: cssVar('--ink-wash'), redWash: cssVar('--red-wash')
    };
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
      if (m % labelEvery === 0) { c.fillStyle = k.pencil; c.fillText(fmt(m, 0), px, yTop + 19); }
    }
    c.restore();
  }

  return { NUM, NUM_S, ZW, EIN, ZW_OVER, ns, signed, spr, txt, arrow, wrap, trainSvg, trackSvg, boltSvg, flashSvg, clockSvg, stampSvg, colors, rr, trainCv, clockCv, label, splat, arrowCv, platformCv };
})();
