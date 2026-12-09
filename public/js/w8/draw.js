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
  /** Hintergrundkritzel für die Comic-Parallaxe: Blätter, Karussell-Dach, Pferdchen, Kreise (faint, reine Deko) */
  function doodles() {
    const leaf = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0 C10 -10 22 -6 26 0 C22 8 10 10 0 0 Z M0 0 L26 0"/></g>`;
    return `<svg viewBox="0 0 320 480" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      ${leaf(20, 40, 20)}${leaf(250, 110, 200)}${leaf(60, 200, 340)}${leaf(270, 260, 150)}${leaf(120, 330, 40)}${leaf(24, 410, 250)}
      <path d="M150 60 L196 30 L242 60 Z M196 30 L196 14 M160 60 L160 96 M232 60 L232 96"/>
      <path d="M40 270 C40 252 70 252 70 270 L76 290 M44 270 L38 298 M62 270 L66 298 M70 262 L82 254"/>
      <circle cx="270" cy="380" r="22"/><circle cx="270" cy="380" r="10"/>
      <path d="M190 190 A30 30 0 1 1 188 194 M188 194 L180 184 M188 194 L200 190"/>
    </svg>`;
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
  /**
   * Farben aus den Tokens; der Weltakzent hängt an #app (nicht an :root). Bei jedem Zeichnen neu lesen:
   * So folgt die Bühne sofort, wenn jemand bei offenem Modus zwischen hell und dunkel umschaltet.
   */
  function colors() {
    const root = getComputedStyle(document.documentElement);
    const app = document.getElementById('app');
    const v = n => root.getPropertyValue(n).trim() || '#000';
    const acc = app ? getComputedStyle(app).getPropertyValue('--w-accent').trim() : '';
    return {
      text: v('--text'), ink: v('--ink'), red: v('--red'), pencil: v('--pencil'), sheet: v('--sheet'),
      paper: v('--paper'), grid: v('--grid'), ok: v('--ok'), beam: v('--beam'), water: v('--water'),
      note: v('--note'), inkWash: v('--ink-wash'), redWash: v('--red-wash'), acc: acc || v('--ink')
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
  /** numq-Checks aus { value, msg } (relativer Abstand ≤ 2 %) */
  const checksOf = list => (list || []).map(c => ({ test: v => Math.abs(v - c.value) <= Math.abs(c.value) * .02, msg: c.msg }));
  /** Situation oben in eine Frage-Karte setzen (Fall, gegebene Werte) – wie in Welt 3 und 4 */
  function scene(card, head, html) {
    card.insertBefore(h('div', { class: 'q-scene' }, head ? h('span', { class: 'q-scene-h' }, head) : null, h('div', { html })), card.firstChild);
    return card;
  }
  /** Kontext einer Karte ohne Regler-Werte (die Aufgabe ist selbst vollständig) */
  const own = (card, o = {}) => askCtx(card, Object.assign({ lab: false }, o), false);
  const tallyText = m => (m ? `${m} Fehlversuch${m === 1 ? '' : 'e'}` : 'Noch kein Fehler.');

  /**
   * Fragen-Folge eines Modus (eine Frage pro Screen) mit Zwischenstand in parts['w8/<mode>'] = { n, at, mistakes, …extra() }.
   * make(j, done, next, F) baut Frage j und ruft next() auf, sobald sie gelöst ist (next(true), wenn dabei der
   * Lösungsweg gezeigt wurde: dann kommt die Frage nach dem Neuladen mit done = 'shown' zurück). Falsche Versuche
   * offener Karten zählt liveMiss sofort mit und speichert sie (F.miss), auch eigene Karten über askTry(karte, …, false).
   * „Fertig“: ctx.finish (der beste Wert bleibt, eine Wiederholung kann ihn verbessern) und Progress.clearPart –
   * danach wird nichts mehr gespeichert. Kommt man nach dem Abschluss ohne Zwischenstand zurück, stehen alle Fragen
   * gelöst da (nur ansehen, nichts wird gespeichert), dazu „Nochmal von vorne“ für eine echte Wiederholung.
   * review: false (Zufallsaufgaben) beginnt dann gleich frisch; again = Knopf für eine neue Runde nach „Fertig“.
   * onShow(i, F) meldet, welche Frage gerade am Schirm steht (z. B. damit ein Labor mitschaltet).
   */
  function flow({ ctx, mode, total, label = 'Frage', make, stars = [1, 4], msg, extra = null, review = true, again = '', onShow = null }) {
    const key = 'w8/' + mode;
    const saved = Store.data.parts[key] || {};
    const has = Number.isInteger(saved.n);
    const F = { saved, has, mistakes: has ? Math.max(0, Math.floor(+saved.mistakes || 0)) : 0, ended: false, n: 0, at: null };
    F.rev = new Set(has && Array.isArray(saved.rev) ? saved.rev.filter(Number.isInteger) : []); // Fragen mit gezeigtem Lösungsweg
    F.readOnly = !has && review && ctx.done();
    F.tally = h('p', { class: 'muted w8-tally', 'aria-live': 'polite' });
    const showTally = () => { F.tally.textContent = F.readOnly ? 'Schon geschafft: Alle Fragen sind gelöst und lassen sich hier ansehen.' : tallyText(F.mistakes); };
    F.persist = () => {
      if (F.ended || F.readOnly) return;
      Store.data.parts[key] = Object.assign({}, extra ? extra() : {}, { n: F.n, at: Number.isInteger(F.at) ? F.at : 0, mistakes: F.mistakes, rev: [...F.rev] });
      Store.save();
    };
    F.miss = m => { if (!m || F.ended || F.readOnly) return; F.mistakes += m; showTally(); F.persist(); };
    F.restart = () => { Sound.play('click'); Store.data.parts[key] = { n: 0, at: 0, mistakes: 0 }; Store.save(); Router.render(); };
    F.n = has ? clamp(Math.floor(saved.n), 0, total) : F.readOnly ? total : 0;
    F.at = has && Number.isInteger(saved.at) ? saved.at : null;
    const Q = qFlow({
      label, total, solved: F.n, at: F.at,
      make: (j, done, next) => {
        const el = make(j, done && F.rev.has(j) ? 'shown' : done, shown => { if (shown === true && !F.readOnly) F.rev.add(j); next(); }, F);
        if (!done && !F.readOnly) liveMiss(el, F.miss);
        return el;
      },
      save: s => { F.n = s.n; F.at = s.at; F.persist(); if (onShow) onShow(s.at, F); },
      onAll: (last, isFresh) => {
        if (F.readOnly && !isFresh) {
          last.add(h('div', { class: 'note stack-s' }, h('div', { html: rich('**Alles gelöst.** Mit „Zurück“ kannst du jede Frage nochmal ansehen und dazu Claude fragen.') }),
            h('div', { class: 'row' }, h('button', { class: 'btn small', type: 'button', onclick: F.restart }, 'Nochmal von vorne'))));
          return;
        }
        const fin = h('button', { class: 'btn primary', type: 'button' }, 'Fertig');
        const row = h('div', { class: 'row' }, fin);
        fin.addEventListener('click', () => {
          if (F.ended) return;
          F.ended = true;
          fin.disabled = true;
          ctx.finish(starsFrom(F.mistakes, stars[0], stars[1]), msg(F.mistakes));
          Progress.clearPart('w8', mode);
          if (again) row.append(h('button', { class: 'btn', type: 'button', onclick: () => { Sound.play('click'); Router.render(); } }, again));
        });
        last.add(row);
        if (isFresh) setTimeout(() => fin.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' }), 60);
      }
    });
    F.el = Q.el; F.st = Q.st; F.q = Q;
    showTally();
    if (onShow) onShow(Q.st.index, F);
    return F;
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
  const hours = h => { if (h < 48) return `${fmt(h, 1)} h`; const H = Math.round(h); return `${Math.floor(H / 24)} d ${H % 24} h`; };

  return {
    ZW, EIN, FOU, PROF, ZW_OVER, say,
    spr, txt, fsub, arrow, wrap, pts, spin, diskSvg, carouselSvg, doodles, weatherSvg, airPaths, pathArrow,
    colors, arrowCv, labelCv, NUM, HAND,
    checksOf, scene, own, flow, fineSlider, lat, hours
  };
})();
