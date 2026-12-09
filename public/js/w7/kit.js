'use strict';
/* =====================================================================
   Welt 7 · gemeinsame Bausteine
   SVG-Helfer, das HRD (eine Geometrie für alle Modi), Zufall mit Seed,
   Zahlen für K, L☉ und λ, gelöste Karten und die Fragen-Folge eines
   Modus (flow: eine Frage pro Bildschirm, Fehlversuche sofort gespeichert).
   Figuren: Einstein, Zweistein, Prof. Gamma, neu: Schmiedin Resi.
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
  // Zwischen Zahl und Einheit ein geschütztes Leerzeichen: kein Zeilenumbruch mitten in „1,1 L☉“ oder „4 500 K“
  const NB = ' ';
  const fmtK = T => `${fmt(Math.round(T), 0)}${NB}K`;
  const fmtC = t => `${fmt(Math.round(t), 0)}${NB}°C`;
  /** Leuchtkraft in L☉: 2 gültige Stellen, große Werte gerundet */
  const fmtL = L => `${L >= 1000 ? fmt(+L.toPrecision(2), 0) : fmtSig(L, 2)}${NB}L☉`;
  /** Wellenlänge (in m) mit passender Einheit: 500 nm, 9,35 µm */
  const fmtLam = (lam, sig = 3) => fmtQty(lam, 'm', sig, ['nm', 'µm', 'mm', 'm']).replace(/ (?=\S+$)/, NB);
  /** Jahre: 4,6 Mrd. Jahre, 20 Mio. Jahre, 10 000 Jahre */
  function fmtYears(a) {
    if (!Number.isFinite(a)) return '–';
    if (a >= 1e9) return `${fmtSig(a / 1e9, 3)}${NB}Mrd. Jahre`;
    if (a >= 1e6) return `${fmtSig(a / 1e6, 3)}${NB}Mio. Jahre`;
    return `${fmt(+a.toPrecision(2), 0)}${NB}Jahre`;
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
    giant: { x: hx(4300), y: hy(12), rot: 0, t: 'Riesen' },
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
  /** Schrift im HRD bleibt auf jedem Schirm gleich groß (ca. 14 bis 16 px): --w7-k = viewBox-Breite / echte Breite */
  const roFit = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(es => { for (const e of es) { const w = e.contentRect.width; if (w > 0) e.target.style.setProperty('--w7-k', (G.W / w).toFixed(3)); } }) : null;
  function fit(el) { if (roFit && el) roFit.observe(el); return el; }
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
    const el = fit(h('div', { class: 'w7-hrd' }));
    let o = { regions: [], labels: true, inner: '' }, lastCell = '', mark = null, picking = false, cb = {}, drag = false;
    const clampPlot = p => ({ x: clamp(p.x, G.x0 + 1, G.x1 - 1), y: clamp(p.y, G.y0 + 1, G.y1 - 1) });
    function draw(n = {}) {
      o = Object.assign(o, n);
      el.innerHTML = hrdSvg({ regions: o.regions, labels: o.labels, inner: o.inner + (picking && mark ? markerSvg(mark) : ''), cls: picking ? 'picking' : '' });
      el.classList.toggle('picking', picking);
    }
    function setMark(p, fromKey = false) {
      mark = clampPlot(p);
      // leiser Tick beim Setzen, beim Ziehen nur beim Wechsel in ein neues Rasterfeld; Tonhöhe folgt der Höhe im Diagramm
      const cell = Math.round(mark.x / 14) + ',' + Math.round(mark.y / 14);
      if (cell !== lastCell && typeof Sound !== 'undefined') { lastCell = cell; Sound.play('w7Mark', { pitch: 1.5 - (mark.y - G.y0) / (G.y1 - G.y0) * .8 }); }
      draw();
      if (cb.onMark) cb.onMark(mark, fromKey);
    }
    const pt = e => svgPoint(el.querySelector('svg'), e.clientX, e.clientY);
    el.addEventListener('pointerdown', e => {
      if (!picking || (e.button !== undefined && e.button > 0)) return;
      const p = pt(e);
      if (!inPlot(p.x, p.y)) return;
      e.preventDefault();
      // preventDefault verhindert auch den Fokus: mit der Maus danach gleich Pfeiltasten und Enter erlauben
      if (e.pointerType === 'mouse') el.focus({ preventScroll: true });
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
  /**
   * Eigene Frage-Karte im gelösten Zustand (nach dem Neuladen oder zum Nachlesen):
   * Frage, richtige Antwort, Erklärung und die eigenen Versuche für „Frag Claude“.
   */
  function solvedCard({ q, label = '', answer = '', why = '', tries = [], task = '', title = '' }) {
    const own = (tries || []).length ? tries : (answer ? [{ t: plain(answer), ok: true }] : []);
    const card = qcard({ q, label, ctx: { task: task || q, tries: own, solved: true, feedback: plain((answer ? answer + '. ' : '') + why) } });
    card.add(feedback(true, { title: title || ('Schon gelöst' + (answer ? ': ' + plain(answer) : '.')), body: why }));
    return card;
  }
  /** Versuche aus einer Frage-Karte (für den Speicherstand, gekürzt) */
  const triesOf = card => ((card && card._ask && card._ask.tries) || []).slice(-6).map(t => ({ t: String(t.t).slice(0, 160), ok: t.ok }));
  /** die Frage-Karte in einem Element (das Element selbst oder die erste .q-ask darin) */
  const askOf = el => (!el ? null : el._ask ? el : el.querySelector ? el.querySelector('.q-ask') : null);

  /**
   * Fragen-Folge eines Modus (eine Frage pro Bildschirm, qFlow) mit Zwischenstand in
   * parts['w7/<mode>'] = { n, at, mistakes, log, …extra() }.
   * make(j, done, api) baut Frage j; done = schon gelöst (dann gelöst zeigen).
   *   api.solved(card) nach dem Lösen (merkt die Versuche, nächste Frage kommt dazu),
   *   api.miss(d) zählt Fehlversuche eigener Karten sofort (card._ownMiss = true setzen);
   *   Karten von mcq/numq/orderq/gapq zählt liveMiss von selbst. api.log = gespeicherte Versuche der Frage.
   * Fehlversuche werden sofort gespeichert (auch nach dem Neuladen zählen sie).
   * „Fertig“ (nach der letzten Frage): ctx.finish, dann Progress.clearPart – danach wird nichts mehr gespeichert.
   * review: Kommt man nach dem Abschluss ohne Zwischenstand zurück, stehen alle Fragen gelöst da (nur lesen,
   * nichts wird gespeichert), mit „Nochmal von vorne“. review: false (Zufallsaufgaben): gleich ein neuer Durchgang.
   * again() = Startwerte einer Wiederholung (z. B. neuer Seed). onShow(i, F) meldet die Frage am Schirm.
   */
  function flow({ ctx, mode, total, label = 'Frage', make, stars = [1, 3], msg, extra = null, review = true, onShow = null, onFinish = null, again = null, againLabel = 'Nochmal von vorne' }) {
    const key = 'w7/' + mode;
    const saved = Store.data.parts[key] || {};
    const has = Number.isInteger(saved.n);
    const F = { saved, has, ended: false, mistakes: has ? Math.max(0, Math.floor(+saved.mistakes || 0)) : 0, log: has && Array.isArray(saved.log) ? saved.log.slice(0, total) : [] };
    F.readOnly = !has && review && ctx.done();
    F.tally = h('p', { class: 'muted w7-tally', 'aria-live': 'polite' });
    const showTally = () => { F.tally.textContent = F.readOnly ? 'Schon geschafft: alle Fragen gelöst.' : F.mistakes ? `${F.mistakes} Fehlversuch${F.mistakes === 1 ? '' : 'e'}` : 'Noch kein Fehler.'; };
    F.persist = () => {
      if (F.ended || F.readOnly) return;
      Store.data.parts[key] = Object.assign({}, extra ? extra() : {}, { n: F.n, at: Number.isInteger(F.at) ? F.at : 0, mistakes: F.mistakes, log: F.log });
      Store.save();
    };
    F.miss = d => { if (!d || F.ended || F.readOnly) return; F.mistakes += d; showTally(); F.persist(); };
    F.n = has ? clamp(Math.floor(saved.n), 0, total) : F.readOnly ? total : 0;
    F.at = has && Number.isInteger(saved.at) ? saved.at : null;
    F.restart = () => {
      Sound.play('click');
      Store.data.parts[key] = Object.assign({}, again ? again() : {}, { n: 0, at: 0, mistakes: 0, log: [] });
      Store.save();
      Router.render();
    };
    const addTo = (card, el) => (card.add ? card.add(el) : card.append(el));
    const Q = qFlow({
      label, total, solved: F.n, at: F.at,
      make: (j, done, next) => {
        const rec = F.log[j] || null;
        const api = {
          log: rec && Array.isArray(rec.tries) ? rec.tries : null,
          miss: F.miss,
          solved: card => {
            if (F.ended || F.readOnly) return;
            F.log[j] = { tries: triesOf(askOf(card)) };
            next();
          }
        };
        const el = make(j, done, api);
        const card = askOf(el);
        if (done && api.log && api.log.length && card) askCtx(card, { tries: api.log }, false);
        if (!done && !el._ownMiss) liveMiss(el, F.miss);
        return el;
      },
      save: s => { F.n = s.n; F.at = s.at; F.persist(); if (onShow) onShow(s.at, F); },
      onAll: (last, isFresh) => {
        if (F.readOnly && !isFresh) {
          addTo(last, h('div', { class: 'note stack-s' }, h('div', { html: rich('**Alles gelöst.** Mit „Zurück“ kannst du jede Frage nochmal ansehen und dazu Claude fragen.') }),
            h('div', { class: 'row' }, h('button', { class: 'btn small', type: 'button', onclick: F.restart }, againLabel))));
          return;
        }
        const fin = h('button', { class: 'btn primary', type: 'button' }, 'Fertig');
        const row = h('div', { class: 'row' }, fin);
        fin.addEventListener('click', () => {
          if (F.ended) return;
          F.ended = true;
          fin.disabled = true;
          Sound.play('click');
          if (typeof Fx !== 'undefined' && Fx.pulse) Fx.pulse(fin, 'fx-snap', 240);
          ctx.finish(starsFrom(F.mistakes, stars[0], stars[1]), msg(F.mistakes));
          Progress.clearPart('w7', mode);
          if (onFinish) onFinish();
          if (again) row.append(h('button', { class: 'btn', type: 'button', onclick: F.restart }, againLabel));
        });
        addTo(last, row);
        if (isFresh) setTimeout(() => fin.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' }), 60);
      }
    });
    F.el = Q.el; F.st = Q.st; F.q = Q;
    F.cur = () => Q.st.index;
    showTally();
    if (onShow) onShow(Q.st.index, F);
    return F;
  }

  /** Tag/Nacht-Wechsel melden (Umschalter im Spiel oder Systemeinstellung): fn() neu zeichnen. Rückgabe: abmelden */
  function onTheme(fn) {
    const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    if (mq && mq.addEventListener) mq.addEventListener('change', fn);
    const obs = typeof MutationObserver !== 'undefined' ? new MutationObserver(fn) : null;
    if (obs) obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    return () => { if (obs) obs.disconnect(); if (mq && mq.removeEventListener) mq.removeEventListener('change', fn); };
  }

  /** Kontrollsatz unter Aufgaben */
  const RULE = 'Merke: **Heiß = kurze Wellenlänge = links im HRD.** Einsetzen immer in m und K.';

  /** numq-Optionen einer gezogenen Zahlenaufgabe (Wien-Rechner, Stern-Detektiv, Wiederholungs-Pool): 2 % Toleranz wie im Modus */
  const numOpts = t => ({ q: t.q, unit: t.unit, answer: t.answer, rel: .02, checks: t.checks, hint: t.hint, solution: t.solution, explain: t.explain });

  const data = {};
  return {
    S, WHO, ZW_OVER, fmtK, fmtC, fmtL, fmtLam, fmtYears, rng, pick, between, newSeed,
    spr, txt, arrow, wrap, curvePath,
    G, hx, hy, invT, invL, inPlot, hrdFrame, hrdRegions, hrdStar, hrdSvg, svgPoint, hrdView, fit, markerSvg, REG, REG_LABEL,
    solvedCard, flow, triesOf, askOf, RULE, numOpts, data, onTheme
  };
})();
