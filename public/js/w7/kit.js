'use strict';
/* =====================================================================
   Welt 7 · gemeinsame Bausteine
   SVG-Helfer, das HRD (eine Geometrie für alle Modi), Zufall mit Seed,
   Zahlen für K, L☉ und λ, gelöste Karten und ein Fragen-Stapel mit
   Speicherstand (qSteps). Figuren: Einstein, Zweistein, Prof. Gamma,
   neu: Schmiedin Resi.
   ===================================================================== */
const W7 = (() => {
  const S = KKStar;
  const ZW_OVER = { h: '#ffd43b', H: '#dfa000' };
  const WHO = {
    zw: { who: 'Zweistein', sprite: 'prof', over: ZW_OVER },
    ein: { who: 'Einstein', sprite: 'einstein' },
    prof: { who: 'Prof. Gamma', sprite: 'prof' },
    resi: { who: 'Schmiedin Resi', sprite: 'w7resi' }
  };

  /* ---------------- Zahlen ---------------- */
  const fmtK = T => `${fmt(Math.round(T), 0)} K`;
  const fmtC = t => `${fmt(Math.round(t), 0)} °C`;
  /** Leuchtkraft in L☉: 2 gültige Stellen, große Werte gerundet */
  const fmtL = L => `${L >= 1000 ? fmt(+L.toPrecision(2), 0) : fmtSig(L, 2)} L☉`;
  /** Wellenlänge (in m) mit passender Einheit: 500 nm, 9,35 µm */
  const fmtLam = (lam, sig = 3) => fmtQty(lam, 'm', sig, ['nm', 'µm', 'mm', 'm']);
  /** Jahre: 4,6 Mrd. Jahre, 20 Mio. Jahre, 10 000 Jahre */
  function fmtYears(a) {
    if (!Number.isFinite(a)) return '–';
    if (a >= 1e9) return `${fmtSig(a / 1e9, 3)} Mrd. Jahre`;
    if (a >= 1e6) return `${fmtSig(a / 1e6, 3)} Mio. Jahre`;
    return `${fmt(+a.toPrecision(2), 0)} Jahre`;
  }

  /* ---------------- Zufall mit Seed ---------------- */
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  const pick = (r, arr) => arr[Math.floor(r() * arr.length)];
  /** ganze Zahl in [a, b] auf step gerundet */
  const between = (r, a, b, step = 1) => a + step * Math.floor(r() * (Math.floor((b - a) / step) + 1));
  const newSeed = () => Math.floor(Math.random() * 1e9) + 1;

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

  /** Planck-Kurve als SVG-Pfad (normiert auf das Maximum bei Tn), λ von 0 bis lamMax (m) */
  function curvePath(T, { x0, y0, w, hgt, lamMax, norm = null }) {
    const bmax = norm || S.peakHeight(T);
    let d = '';
    const n = 120;
    for (let i = 0; i <= n; i++) {
      const lam = Math.max(1e-9, lamMax * i / n);
      const v = Math.min(1.08, S.planck(lam, T) / bmax);
      d += `${i ? 'L' : 'M'}${(x0 + w * i / n).toFixed(1)} ${(y0 + hgt * (1 - v)).toFixed(1)}`;
    }
    return d;
  }

  /* ---------------- HRD ----------------
     viewBox 340 × 322. Innenfläche dunkel wie eine Sternkarte (in beiden Themes),
     Achsenbeschriftung außen in Theme-Farben. */
  const G = { W: 340, H: 322, x0: 46, x1: 330, y0: 34, y1: 280 };
  const LT0 = Math.log10(S.HRD.tHot), LT1 = Math.log10(S.HRD.tCool);
  const hx = T => G.x0 + (LT0 - Math.log10(T)) / (LT0 - LT1) * (G.x1 - G.x0);
  const hy = L => G.y1 - (Math.log10(L) - S.HRD.lMin) / (S.HRD.lMax - S.HRD.lMin) * (G.y1 - G.y0);
  const invT = x => Math.pow(10, LT0 - (x - G.x0) / (G.x1 - G.x0) * (LT0 - LT1));
  const invL = y => Math.pow(10, S.HRD.lMin + (G.y1 - y) / (G.y1 - G.y0) * (S.HRD.lMax - S.HRD.lMin));
  const inPlot = (x, y) => x >= G.x0 && x <= G.x1 && y >= G.y0 && y <= G.y1;
  const lx = lt => G.x0 + (LT0 - lt) / (LT0 - LT1) * (G.x1 - G.x0);
  const ly = ll => G.y1 - (ll - S.HRD.lMin) / (S.HRD.lMax - S.HRD.lMin) * (G.y1 - G.y0);
  const ptsToPath = pts => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('') + 'Z';

  /** Gebiete als Polygone (aus denselben Regeln wie KKStar.classify) */
  function regionPaths() {
    const steps = [];
    for (let lt = LT0; lt >= LT1 - 1e-9; lt -= (LT0 - LT1) / 60) steps.push(lt);
    const ms = steps.map(lt => [lt, S.msLogL(lt)]);
    const band = [...ms.map(([lt, l]) => [lx(lt), ly(Math.min(S.HRD.lMax, l + .55))]), ...ms.slice().reverse().map(([lt, l]) => [lx(lt), ly(Math.max(S.HRD.lMin, l - .55))])];
    // Überriesen: mind. 0,6 dex über der Hauptreihe und log L ≥ 3,9 (oben)
    const sup = steps.map(lt => [lt, Math.max(3.95, S.msLogL(lt) + .7)]).filter(([, l]) => l < S.HRD.lMax - .05);
    const superPoly = [...sup.map(([lt, l]) => [lx(lt), ly(l)]), [lx(sup[sup.length - 1][0]), ly(S.HRD.lMax - .05)], [lx(sup[0][0]), ly(S.HRD.lMax - .05)]];
    // Riesen (kühl, über der Hauptreihe, unter den Überriesen)
    const giantPoly = [[6300, 1.0], [6300, 2.2], [3200, 3.6], [2900, 3.4], [3000, 1.3], [4600, 0.5]].map(([T, l]) => [hx(T), ly(l)]);
    // Weiße Zwerge: zwischen R = 0,007 und 0,02 R☉
    const wdT = []; for (let T = 50000; T >= 5200; T /= 1.08) wdT.push(T);
    const wdPoly = [...wdT.map(T => [hx(T), hy(Math.max(1e-4, S.lumOf(T, .02)))]), ...wdT.slice().reverse().map(T => [hx(T), hy(Math.max(1e-4, S.lumOf(T, .007)))])];
    return { ms: ptsToPath(band), super: ptsToPath(superPoly), giant: ptsToPath(giantPoly), wd: ptsToPath(wdPoly) };
  }
  const REG = regionPaths();
  const REG_LABEL = {
    ms: { x: hx(4450), y: hy(Math.pow(10, S.msLogL(Math.log10(4450)))) + 4, rot: 40, t: 'Hauptreihe' },
    giant: { x: hx(4300), y: hy(400), rot: 0, t: 'Riesen' },
    super: { x: hx(9000), y: hy(3e5), rot: 0, t: 'Überriesen' },
    wd: { x: hx(20000), y: hy(1.2e-3), rot: 24, t: 'Weiße Zwerge' }
  };

  /** Achsen, Spektralklassen, Ticks (ohne Inhalt) */
  function hrdFrame({ compact = false } = {}) {
    let s = `<rect x="${G.x0}" y="${G.y0}" width="${G.x1 - G.x0}" height="${G.y1 - G.y0}" class="w7-plot"/>`;
    // Spektralklassen oben
    for (const [k, hi, lo] of S.CLASSES) {
      const xa = hx(Math.min(hi, S.HRD.tHot)), xb = hx(Math.max(lo, S.HRD.tCool));
      s += `<line x1="${xb}" y1="${G.y0 - 8}" x2="${xb}" y2="${G.y0}" class="w7-ax thin"/>`;
      s += txt((xa + xb) / 2, G.y0 - 11, k, 'w7-cls', 'text-anchor="middle"');
    }
    s += txt(G.x0, 12, 'Spektralklasse', 'w7-axl');
    // Temperatur-Achse unten: Faktor 2 pro Strich
    for (const T of [40000, 20000, 10000, 5000, 2500]) {
      const x = hx(T);
      s += `<line x1="${x}" y1="${G.y1}" x2="${x}" y2="${G.y1 + 5}" class="w7-ax"/>`;
      s += txt(Math.min(x, G.x1 - 14), G.y1 + 18, fmt(T, 0), 'w7-tick', 'text-anchor="middle"');
    }
    s += txt((G.x0 + G.x1) / 2, G.y1 + 36, compact ? '← heißer · T in K · kühler →' : '← heißer · Temperatur T in K · kühler →', 'w7-axl', 'text-anchor="middle"');
    // Leuchtkraft links, logarithmisch
    for (let e = S.HRD.lMin; e <= S.HRD.lMax; e += 2) {
      const y = ly(e);
      s += `<line x1="${G.x0 - 5}" y1="${y}" x2="${G.x0}" y2="${y}" class="w7-ax"/>`;
      s += `<line x1="${G.x0}" y1="${y}" x2="${G.x1}" y2="${y}" class="w7-grid"/>`;
      s += txt(G.x0 - 7, y + 4, e === 0 ? '1' : `10${supNum(e)}`, 'w7-tick', 'text-anchor="end"');
    }
    s += `<text class="w7-axl" text-anchor="middle" transform="translate(11 ${(G.y0 + G.y1) / 2}) rotate(-90)">Leuchtkraft L in L☉</text>`;
    s += `<rect x="${G.x0}" y="${G.y0}" width="${G.x1 - G.x0}" height="${G.y1 - G.y0}" class="w7-frame"/>`;
    return s;
  }
  /** Gebiete zeichnen; show = Liste der Gebiete, labels = mit Namen */
  function hrdRegions(show = ['ms', 'giant', 'super', 'wd'], labels = true) {
    let s = '';
    for (const k of ['super', 'giant', 'ms', 'wd']) {
      if (!show.includes(k)) continue;
      s += `<path d="${REG[k]}" class="w7-reg w7-reg-${k}"/>`;
    }
    if (labels) for (const k of show) {
      const L = REG_LABEL[k];
      s += txt(L.x, L.y, L.t, 'w7-reg-lab', `text-anchor="middle" transform="rotate(${L.rot} ${L.x} ${L.y})"`);
    }
    return s;
  }
  /** Stern als Punkt in seiner Farbe (r in viewBox-Einheiten) */
  function hrdStar(T, L, { r = 5, label = '', anchor = 'start', id = '', cls = '' } = {}) {
    const x = hx(T), y = hy(L), c = S.color(T).hex;
    const lab = label ? txt(anchor === 'end' ? x - r - 3 : x + r + 3, y + 4, esc(label), 'w7-star-lab', `text-anchor="${anchor}"`) : '';
    return `<g class="w7-star ${cls}"${id ? ` data-id="${id}"` : ''}><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${c}"/>${lab}</g>`;
  }
  /** Komplettes HRD als SVG-String (eigene Clip-ID pro Bild, damit versteckte Karten nichts stören) */
  let clipN = 0;
  function hrdSvg({ regions = ['ms', 'giant', 'super', 'wd'], labels = true, inner = '', compact = false, cls = '' } = {}) {
    const id = 'w7clip' + (++clipN);
    return `<svg viewBox="0 0 ${G.W} ${G.H}" class="w7-hrd-svg ${cls}" role="img" aria-label="Hertzsprung-Russell-Diagramm: Temperatur nach rechts abnehmend, Leuchtkraft nach oben zunehmend">
      <defs><clipPath id="${id}"><rect x="${G.x0}" y="${G.y0}" width="${G.x1 - G.x0}" height="${G.y1 - G.y0}"/></clipPath></defs>
      ${hrdFrame({ compact })}
      <g clip-path="url(#${id})"><g class="w7-regions">${hrdRegions(regions, labels)}</g><g class="w7-inner">${inner}</g></g>
      <g class="w7-dyn"></g>
    </svg>`;
  }
  /** Bildschirmpunkt → viewBox-Koordinaten des HRD */
  function svgPoint(svg, clientX, clientY) {
    const r = svg.getBoundingClientRect();
    return { x: (clientX - r.left) * G.W / r.width, y: (clientY - r.top) * G.H / r.height };
  }
  const markerSvg = m => `<line x1="${G.x0}" y1="${m.y.toFixed(1)}" x2="${m.x.toFixed(1)}" y2="${m.y.toFixed(1)}" class="w7-cross"/><line x1="${m.x.toFixed(1)}" y1="${m.y.toFixed(1)}" x2="${m.x.toFixed(1)}" y2="${G.y1}" class="w7-cross"/><circle cx="${m.x.toFixed(1)}" cy="${m.y.toFixed(1)}" r="9" class="w7-mark"/><circle cx="${m.x.toFixed(1)}" cy="${m.y.toFixed(1)}" r="2.4" fill="#ffffff"/>`;
  /**
   * HRD als Element. draw({ regions, labels, inner }) zeichnet neu.
   * setPicking(true, { onMark, onEnter }): Tippen/Klicken oder Ziehen setzt eine Markierung,
   * Pfeiltasten verschieben sie (Umschalt = größer), Enter prüft.
   */
  function hrdView() {
    const el = h('div', { class: 'w7-hrd' });
    let o = { regions: [], labels: true, inner: '' }, mark = null, picking = false, cb = {}, drag = false;
    const clampPlot = p => ({ x: clamp(p.x, G.x0 + 1, G.x1 - 1), y: clamp(p.y, G.y0 + 1, G.y1 - 1) });
    function draw(n = {}) {
      o = Object.assign(o, n);
      el.innerHTML = hrdSvg({ regions: o.regions, labels: o.labels, inner: o.inner + (picking && mark ? markerSvg(mark) : ''), cls: picking ? 'picking' : '' });
      el.classList.toggle('picking', picking);
    }
    function setMark(p, fromKey = false) {
      mark = clampPlot(p);
      draw();
      if (cb.onMark) cb.onMark(mark, fromKey);
    }
    const pt = e => svgPoint(el.querySelector('svg'), e.clientX, e.clientY);
    el.addEventListener('pointerdown', e => {
      if (!picking || (e.button !== undefined && e.button > 0)) return;
      const p = pt(e);
      if (!inPlot(p.x, p.y)) return;
      e.preventDefault();
      drag = true;
      try { el.setPointerCapture(e.pointerId); } catch (_) { /* egal */ }
      setMark(p);
    });
    el.addEventListener('pointermove', e => { if (drag && picking) setMark(pt(e)); });
    const up = () => { drag = false; };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
    el.addEventListener('keydown', e => {
      if (!picking) return;
      const d = e.shiftKey ? 12 : 3;
      const m = mark || { x: (G.x0 + G.x1) / 2, y: (G.y0 + G.y1) / 2 };
      const mv = { ArrowLeft: [-d, 0], ArrowRight: [d, 0], ArrowUp: [0, -d], ArrowDown: [0, d] }[e.key];
      if (mv) { e.preventDefault(); setMark({ x: m.x + mv[0], y: m.y + mv[1] }, true); }
      else if (e.key === 'Enter' && cb.onEnter) { e.preventDefault(); cb.onEnter(); }
    });
    return {
      el, draw,
      /** nur den beweglichen Teil (über dem Diagramm, nicht abgeschnitten) neu setzen */
      dyn(html) { const g = el.querySelector('.w7-dyn'); if (g) g.innerHTML = html; },
      get mark() { return mark; },
      setPicking(on, callbacks = {}) {
        picking = !!on; cb = callbacks; mark = null;
        if (picking) { el.tabIndex = 0; el.setAttribute('aria-label', 'Diagramm: tippen oder klicken setzt die Markierung, Pfeiltasten verschieben sie, Enter prüft'); }
        else { el.removeAttribute('tabindex'); el.removeAttribute('aria-label'); }
        draw();
      },
      /** Markierung in Temperatur und Leuchtkraft */
      markTL() { return mark ? { T: invT(mark.x), L: invL(mark.y) } : null; }
    };
  }

  /* ---------------- Fragen ---------------- */
  /** Gelöste Frage (nach Neuladen oder zum Nachlesen): Frage, richtige Antwort, Erklärung, eigene Versuche */
  function solvedCard({ q, label = '', answer = '', why = '', tries = [], task = '' }) {
    const card = qcard({ q, label, ctx: { task: task || q, tries: tries || [], solved: true, feedback: plain(answer + ' ' + why) } });
    card.add(feedback(true, { title: 'Schon gelöst' + (answer ? ': ' : '') + plain(answer), body: why }));
    return card;
  }
  /**
   * Fragen-Stapel mit Speicherstand. state = { i, mistakes, log: [] } wird über save() gesichert.
   * make(i, done) baut die Karte i; done(mistakes, info) nach dem Lösen (info = { tries, answer }).
   * solved(i, rec) baut die Karte i im gelösten Zustand (nach Neuladen).
   */
  function seq({ mount, label = 'Frage', total, state, save, make, solved, onAll }) {
    const st = qSteps({ label, total });
    mount.append(st.el);
    state.log = Array.isArray(state.log) ? state.log : [];
    const k0 = Math.min(state.i || 0, total);
    for (let k = 0; k < k0; k++) st.add(solved(k, state.log[k] || {}));
    function next(go) {
      const k = state.i;
      if (k >= total) return;
      const card = make(k, (m, info = {}) => {
        if (state.i !== k) return;
        state.mistakes = (state.mistakes || 0) + (m || 0);
        state.log[k] = { tries: (info.tries || []).slice(-6), answer: info.answer || '' };
        state.i = k + 1;
        save();
        if (state.i >= total) { if (onAll) onAll(); }
        else next(false);
      });
      st.add(card, { go });
    }
    if (k0 < total) next(true);
    else if (st.count) st.show(st.count - 1, false);
    return st;
  }
  /** Versuche aus einer mcq/numq-Karte (für den Speicherstand) */
  const triesOf = card => ((card && card._ask && card._ask.tries) || []).map(t => ({ t: String(t.t).slice(0, 120), ok: t.ok }));

  /** Kontrollsatz unter Aufgaben */
  const RULE = 'Merke: **Heiß = kurze Wellenlänge = links im HRD.** Einsetzen immer in m und K.';

  const data = {};
  return {
    S, WHO, ZW_OVER, fmtK, fmtC, fmtL, fmtLam, fmtYears, rng, pick, between, newSeed,
    spr, txt, arrow, wrap, curvePath,
    G, hx, hy, invT, invL, inPlot, hrdFrame, hrdRegions, hrdStar, hrdSvg, svgPoint, hrdView, markerSvg, REG, REG_LABEL,
    solvedCard, seq, triesOf, RULE, data
  };
})();
