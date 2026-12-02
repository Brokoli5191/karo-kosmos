'use strict';
/* =====================================================================
   Welt 8 · gemeinsame Zeichen- und Fragehilfen
   SVG für Comic und Skizzen, Canvas-Farben (mit Weltakzent),
   Karten für schon gelöste Fragen und Fragen-Stapel mit Zwischenstand.
   Figuren: Einstein (steht daneben, Inertialsystem), Zweistein (fährt mit).
   ===================================================================== */
const W8 = (() => {
  const ZW_OVER = { h: '#ffd43b', H: '#dfa000' };
  const ZW = { who: 'Zweistein', sprite: 'prof', over: ZW_OVER };
  const EIN = { who: 'Einstein', sprite: 'einstein' };
  const FOU = { who: 'Léon Foucault', sprite: 'w8foucault' };
  const PROF = { who: 'Prof. Gamma', sprite: 'prof' };
  /** Sprechblase einer Figur */
  const say = (p, html, scale = 2) => profSays(html, { scale, who: p.who, sprite: p.sprite, over: p.over || null });

  /* ---------------- SVG ---------------- */
  const spr = (name, x, y, s = 3, extra = '', over = null) => {
    const i = Sprites.info(name, over);
    if (!i) return '';
    return `<image href="${i.url}" x="${x}" y="${y}" width="${i.w * s}" height="${i.h * s}" class="pxi" ${extra}/>`;
  };
  const txt = (x, y, t, cls = 'svt', extra = '') => `<text x="${x}" y="${y}" class="${cls}" ${extra}>${t}</text>`;
  /** Formelzeichen mit Index als SVG-Text: fsub(x, y, 'F', 'ZF') → F mit tiefgestelltem ZF */
  const fsub = (x, y, main, sub, cls = 'svm', extra = '') => `<text x="${x}" y="${y}" class="${cls}" ${extra}>${main}<tspan dy="4" class="w8-sub">${sub}</tspan></text>`;
  const arrow = (x1, y1, x2, y2, cls = 'st-ink', L = 8) => {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const p1 = [x2 - L * Math.cos(a - .45), y2 - L * Math.sin(a - .45)], p2 = [x2 - L * Math.cos(a + .45), y2 - L * Math.sin(a + .45)];
    return `<g class="${cls}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><polyline points="${p1} ${x2},${y2} ${p2}"/></g>`;
  };
  const wrap = (inner, vb = '0 0 320 180') => `<svg viewBox="${vb}" class="scene-svg" role="img" aria-hidden="true">${inner}</svg>`;
  const pts = arr => arr.map(p => `${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(' ');
  /**
   * Gebogener Drehpfeil um (cx, cy): von Winkel a0 nach a1 in Grad, mathematisch gezählt
   * (0° = rechts, positiv = gegen den Uhrzeigersinn am Bildschirm). Spitze bei a1.
   */
  function spin(cx, cy, r, a0, a1, cls = 'st-ink', ry = r) {
    const P = a => [cx + r * Math.cos(a * Math.PI / 180), cy - ry * Math.sin(a * Math.PI / 180)];
    const n = 24, arr = [];
    for (let k = 0; k <= n; k++) arr.push(P(a0 + (a1 - a0) * k / n));
    const [x2, y2] = arr[n], [x1, y1] = arr[n - 2];
    const a = Math.atan2(y2 - y1, x2 - x1), L = 8;
    const h1 = [x2 - L * Math.cos(a - .5), y2 - L * Math.sin(a - .5)], h2 = [x2 - L * Math.cos(a + .5), y2 - L * Math.sin(a + .5)];
    return `<g class="${cls}"><polyline points="${pts(arr)}" fill="none"/><polyline points="${pts([h1, [x2, y2], h2])}" fill="none"/></g>`;
  }
  /** Drehscheibe von oben: Rand, Speichen (um ang gedreht, Grad), Mitte */
  function diskSvg(cx, cy, R, ang = 0, { spokes = 4, cls = 'w8-disc' } = {}) {
    let s = `<circle cx="${cx}" cy="${cy}" r="${R}" class="${cls}"/>`;
    for (let k = 0; k < spokes; k++) {
      const a = (ang + k * 180 / spokes) * Math.PI / 180;
      s += `<line x1="${cx - R * Math.cos(a)}" y1="${cy + R * Math.sin(a)}" x2="${cx + R * Math.cos(a)}" y2="${cy - R * Math.sin(a)}" class="w8-spoke"/>`;
    }
    return s + `<circle cx="${cx}" cy="${cy}" r="3.5" class="fl-ink"/>`;
  }
  /** Ringelspiel von der Seite: gestreiftes Dach, Stange, Plattform, Gondeln */
  function carouselSvg(cx, top, w, { seats = true } = {}) {
    const h = w * .62, roofH = w * .2;
    let s = `<polygon points="${cx},${top} ${cx + w / 2},${top + roofH} ${cx - w / 2},${top + roofH}" class="w8-roof"/>`;
    for (let k = 1; k < 6; k += 2) {
      const x0 = cx - w / 2 + k * w / 6, x1 = x0 + w / 6;
      s += `<polygon points="${cx},${top} ${x1},${top + roofH} ${x0},${top + roofH}" class="w8-roof2"/>`;
    }
    for (let k = 0; k < 6; k++) s += `<path d="M${cx - w / 2 + k * w / 6} ${top + roofH} q${w / 12} ${w * .05} ${w / 6} 0" class="w8-roof"/>`;
    s += `<line x1="${cx}" y1="${top + roofH}" x2="${cx}" y2="${top + h}" class="st-text" stroke-width="3"/>`;
    s += `<ellipse cx="${cx}" cy="${top + h}" rx="${w / 2}" ry="${w * .07}" class="w8-floor"/>`;
    if (seats) for (const f of [-.36, .36]) {
      const x = cx + f * w;
      s += `<line x1="${x}" y1="${top + roofH + 3}" x2="${x}" y2="${top + h - w * .17}" class="st-text thin"/>`;
      s += `<rect x="${x - 9}" y="${top + h - w * .17}" width="18" height="10" rx="3" class="w8-seat"/>`;
    }
    return s;
  }
  /** Wetterkarten-Hintergrund: Isobaren (Ringe) mit Druckwerten, T oder H in der Mitte */
  function weatherSvg(cx, cy, scale, { low = true, labels = true } = {}) {
    let s = '';
    const ps = low ? [999, 1003, 1007, 1011] : [1031, 1027, 1023, 1019];
    for (const P of ps) {
      const r = KKRot.isobarRadius(P, low) * scale;
      if (!Number.isFinite(r)) continue;
      s += `<circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" class="w8-isobar"/>`;
      if (labels && r > 30) s += txt(cx + r * .7 + 2, cy - r * .7 - 2, P, 'svt tiny w8-iso-l');
    }
    return s + txt(cx, cy + 9, low ? 'T' : 'H', `svt w8-th ${low ? 'red' : 'ink'}`, 'text-anchor="middle"');
  }
  /**
   * Bahnen von Luftpaketen im Modell aus KKRot (exakt gerechnet, nicht geschätzt):
   * n Pakete auf einem Ring, t Sekunden lang. Rückgabe: Polylinien in Pixeln.
   */
  function airPaths(cx, cy, scale, { low = true, phi = 50, n = 6, r0 = 9e5, t = 1.4e5, dt = 600 } = {}) {
    const out = [];
    for (let k = 0; k < n; k++) {
      const a = (k / n) * 2 * Math.PI + .3;
      let p = { x: r0 * Math.cos(a), y: r0 * Math.sin(a), vx: 0, vy: 0 };
      const line = [[cx + p.x * scale, cy - p.y * scale]];
      for (let s = 0; s < t; s += dt) {
        p = KKRot.airStep(p, dt, { low, phi });
        if (s % (dt * 4) === 0) line.push([cx + p.x * scale, cy - p.y * scale]);
        if (Math.hypot(p.x, p.y) < 7e4 || Math.hypot(p.x, p.y) > 1.6e6) break;
      }
      out.push(line);
    }
    return out;
  }
  /** Polylinie mit Pfeilspitze am Ende */
  function pathArrow(line, cls = 'st-ink') {
    if (line.length < 3) return '';
    const [x2, y2] = line[line.length - 1], [x1, y1] = line[line.length - 3];
    const a = Math.atan2(y2 - y1, x2 - x1), L = 7;
    const h1 = [x2 - L * Math.cos(a - .5), y2 - L * Math.sin(a - .5)], h2 = [x2 - L * Math.cos(a + .5), y2 - L * Math.sin(a + .5)];
    return `<g class="${cls}"><polyline points="${pts(line)}" fill="none"/><polyline points="${pts([h1, [x2, y2], h2])}" fill="none"/></g>`;
  }

  /* ---------------- Canvas ---------------- */
  /** Farben aus den Tokens; der Weltakzent hängt an #app (nicht an :root) */
  function colors() {
    const app = document.getElementById('app');
    const acc = app ? getComputedStyle(app).getPropertyValue('--w-accent').trim() : '';
    return {
      text: cssVar('--text'), ink: cssVar('--ink'), red: cssVar('--red'), pencil: cssVar('--pencil'), sheet: cssVar('--sheet'),
      paper: cssVar('--paper'), grid: cssVar('--grid'), ok: cssVar('--ok'), beam: cssVar('--beam'), water: cssVar('--water'),
      note: cssVar('--note'), inkWash: cssVar('--ink-wash'), redWash: cssVar('--red-wash'), acc: acc || cssVar('--ink')
    };
  }
  function arrowCv(c, x1, y1, x2, y2, { col = '#000', w = 2, dash = null, head = 8 } = {}) {
    const len = Math.hypot(x2 - x1, y2 - y1);
    if (len < 1) return;
    const a = Math.atan2(y2 - y1, x2 - x1), hd = Math.min(head, len * .6);
    c.save();
    c.strokeStyle = col; c.fillStyle = col; c.lineWidth = w; c.lineCap = 'round';
    if (dash) c.setLineDash(dash);
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2 - hd * .6 * Math.cos(a), y2 - hd * .6 * Math.sin(a)); c.stroke();
    c.setLineDash([]);
    c.beginPath(); c.moveTo(x2, y2);
    c.lineTo(x2 - hd * Math.cos(a - .45), y2 - hd * Math.sin(a - .45));
    c.lineTo(x2 - hd * Math.cos(a + .45), y2 - hd * Math.sin(a + .45));
    c.closePath(); c.fill();
    c.restore();
  }
  /** Text mit Papier-Hintergrund (lesbar über Linien) */
  function labelCv(c, s, x, y, { col = '#000', bg = '#fff', font = '13px "Patrick Hand", cursive', align = 'left' } = {}) {
    c.save();
    c.font = font; c.textAlign = align; c.textBaseline = 'middle';
    const w = c.measureText(s).width;
    const x0 = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x;
    c.globalAlpha = .82; c.fillStyle = bg; c.fillRect(x0 - 3, y - 9, w + 6, 18); c.globalAlpha = 1;
    c.fillStyle = col; c.fillText(s, x, y);
    c.restore();
  }
  const NUM = '600 14px "STIX Two Text", "Times New Roman", serif';
  const HAND = '14px "Patrick Hand", cursive';

  /* ---------------- Fragen ---------------- */
  /** Karte einer schon gelösten Frage (nach dem Neuladen). Der Kontext für „Frag Claude“ bleibt vollständig. */
  function solvedCard({ q, label = '', answer = '', why = '', options = null }) {
    const card = qcard({ q, label });
    card.add(feedback(true, { title: 'Schon gelöst', body: answer ? 'Richtige Antwort: ' + answer : '', reason: why, reasonOpen: true }));
    askCtx(card, Object.assign({ tries: answer ? [{ t: plain(answer), ok: true }] : [], solved: true, feedback: plain(why) }, options ? { options } : {}), false);
    return card;
  }
  /** Multiple-Choice-Daten { q, opts, hint } als gelöste Karte */
  function solvedMcq(m, label = '') {
    const r = m.opts.find(o => o.ok);
    return solvedCard({ q: m.q, label, answer: r.t, why: r.why, options: m.opts.map(o => o.t) });
  }
  /** Zahlenfrage { q, unit, answer, solution } als gelöste Karte */
  function solvedNum(n, label = '', sig = 3) {
    return solvedCard({ q: n.q + (n.unit ? ` (Antwort in ${plain(n.unit)})` : ''), label, answer: `${fmtSig(n.answer, sig)}${n.unit ? ' ' + n.unit : ''}`, why: n.solution || n.explain || '' });
  }
  /** numq-Checks aus { value, msg } (relativer Abstand ≤ 2 %) */
  const checksOf = list => (list || []).map(c => ({ test: v => Math.abs(v - c.value) <= Math.abs(c.value) * .02, msg: c.msg }));
  /**
   * Fragen-Stapel mit gespeicherter Position: onPos(i) wird nach jedem Blättern aufgerufen.
   */
  function steps({ label, total, onPos }) {
    const st = qSteps({ label, total });
    const nav = st.el.querySelector('.qsteps-nav');
    if (nav && onPos) nav.addEventListener('click', () => onPos(st.index));
    return st;
  }
  /**
   * Regler mit − und + (für genaues Einstellen per Tippen oder Klick):
   * Beschriftung und Wert oben, darunter − Regler +. Pfeiltasten gehen am Regler wie gewohnt.
   */
  function fineSlider({ id, label, min, max, step, value, show = v => fmt(v), oninput }) {
    const out = h('span', { class: 'val' }, show(value));
    const inp = h('input', { type: 'range', id, min, max, step, value });
    const fire = v => { out.textContent = show(v); if (oninput) oninput(v); };
    inp.addEventListener('input', () => fire(parseFloat(inp.value)));
    const set = v => { v = +clamp(Math.round(v / step) * step, min, max).toFixed(4); inp.value = v; fire(v); };
    const btn = (sym, d, word) => h('button', { class: 'btn small w8-pm', type: 'button', 'aria-label': `${plain(label)} ${word}`, onclick: () => { set(parseFloat(inp.value) + d * step); Sound.play('click'); } }, sym);
    const wrap = h('div', { class: 'slider w8-sl' },
      h('label', { class: 'lab', for: id }, h('span', { html: rich(label) }), out),
      h('div', { class: 'w8-fine' }, btn('−', -1, 'kleiner'), inp, btn('+', 1, 'größer')));
    wrap.set = v => { inp.value = v; out.textContent = show(v); };
    wrap.input = inp;
    return wrap;
  }
  /** Breitengrad: 48° N · 0° (Äquator) · 35° S */
  const lat = phi => (Math.abs(phi) < .5 ? '0° (Äquator)' : `${fmt(Math.abs(phi), 0)}° ${phi > 0 ? 'N' : 'S'}`);
  /** Zeit in Stunden lesbar: 5,2 h · 1 d 4 h */
  const hours = h => (h < 48 ? `${fmt(h, 1)} h` : `${Math.floor(h / 24)} d ${fmt(h % 24, 0)} h`);

  return {
    ZW, EIN, FOU, PROF, ZW_OVER, say,
    spr, txt, fsub, arrow, wrap, pts, spin, diskSvg, carouselSvg, weatherSvg, airPaths, pathArrow,
    colors, arrowCv, labelCv, NUM, HAND,
    solvedCard, solvedMcq, solvedNum, checksOf, steps, fineSlider, lat, hours
  };
})();
