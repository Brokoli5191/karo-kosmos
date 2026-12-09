'use strict';
/* =====================================================================
   Welt 6 · Baukasten
   - Figuren (Einstein fotografiert, Zweistein fliegt den Lampenstab)
   - exakt berechnete SVG-Bilder: Stab gesehen/gemessen, vier Stufen,
     Zeitstrahl für die scheinbare Überlichtgeschwindigkeit
   - Canvas-Farben (Welt-Akzent liegt auf #app)
   - Fragen-Folgen: eine Frage pro Screen, Zwischenstand bleibt erhalten
   ===================================================================== */
const W6Kit = (() => {
  const S = KKSeen;
  const ZW_OVER = { h: '#ffd43b', H: '#dfa000' };
  const ZW = { who: 'Zweistein', sprite: 'prof', over: ZW_OVER };
  const EIN = { who: 'Einstein', sprite: 'einstein' };
  const GAMMA = { who: 'Prof. Gamma', sprite: 'prof' };

  /* Der Lampenstab: 4 Ls lang, quer zur Flugrichtung, fünf Lampen */
  const HALF = 2;
  const LAMPS = [2, 1, 0, -1, -2];

  /* Zahlen im Canvas in STIX (Pixelify macht bei kleiner Größe aus 5 und 2 fast eine 8) */
  const NUM = '600 13px "STIX Two Text", "Times New Roman", serif';
  const n2 = (x, d = 2) => fmt(x, d);
  const ls = (x, d = 2) => `${fmt(x, d)} Ls`;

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
  const wrap = (inner, vb = '0 0 320 180', label = '') => `<svg viewBox="${vb}" class="scene-svg" role="img" ${label ? `aria-label="${esc(label)}"` : 'aria-hidden="true"'}>${inner}</svg>`;
  const path = pts => 'M' + pts.map(p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' L');
  /** Kamera (Einsteins Auge) an der Stelle (x, y) = Objektivmitte */
  const camSvg = (x, y, s = 2) => spr('w6cam', x - 14 * s, y - 6.5 * s, s);

  /**
   * Draufsicht auf Stab und Kamera, exakt: px = ox + k·X, py = oy − k·y.
   * seen/meas = gesehene bzw. gemessene Lage zeichnen, rays = Lichtwege zur Kamera.
   */
  function rodSvg({ xNow, beta, ox, oy, k, seen = true, meas = true, rays = false, lamps = LAMPS, half = HALF, dots = true }) {
    const P = (X, y) => [ox + k * X, oy - k * y];
    let out = '';
    if (rays && seen) for (const y of lamps) { const [x1, y1] = P(S.seenX(xNow, y, beta), y); out += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${ox}" y2="${oy}" class="st-beam thin"/>`; }
    if (meas) {
      const [mx, my0] = P(xNow, half), [, my1] = P(xNow, -half);
      out += `<line x1="${mx.toFixed(1)}" y1="${my0.toFixed(1)}" x2="${mx.toFixed(1)}" y2="${my1.toFixed(1)}" class="st-ink thick"/>`;
      if (dots) for (const y of lamps) { const [px, py] = P(xNow, y); out += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="3.2" class="fl-sheet st-ink" stroke-width="1.6"/>`; }
    }
    if (seen) {
      const pts = S.seenCurve(xNow, beta, half, 41).map(p => P(p.X, p.y));
      out += `<path d="${path(pts)}" class="w6-st-see thick" fill="none"/>`;
      if (dots) for (const y of lamps) { const [px, py] = P(S.seenX(xNow, y, beta), y); out += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="3.4" class="fl-beam w6-st-see" stroke-width="1.6"/>`; }
    }
    return out;
  }

  /** Vier Stufen beim Anflug (Vorbild: Skizze der Mitschrift), exakt für β und die Entfernungen xs. */
  function stagesSvg(beta = 0.6, xs = [2, 1, 0.5, 0.2]) {
    const Xmax = Math.max(...xs.map(x => S.seenX(x, HALF, beta))) * 1.06 + .25;
    const fw = 148, k = Math.min((fw - 22) / Xmax, 24), fh = Math.ceil(2 * HALF * 1.18 * k) + 30;
    const rows = Math.ceil(xs.length / 2), H = 22 + rows * (fh + 6) + 2;
    let out = txt(8, 14, `v = ${fmt(beta, 2)} c · Stab 4 Ls lang · exakt berechnet`, 'svt tiny ink');
    xs.forEach((x, i) => {
      const fx = xs.length === 1 ? 86 : 6 + (i % 2) * 160, fy = 22 + Math.floor(i / 2) * (fh + 6);
      const ox = fx + 14, oy = fy + 22 + HALF * 1.18 * k;
      out += `<rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="4" class="fl-sheet st-text" stroke-width="1.2"/>`;
      out += txt(fx + 6, fy + 14, `${i + 1}. Stufe: ${fmt(x, 1)} Ls entfernt`, 'svt tiny');
      out += rodSvg({ xNow: x, beta, ox, oy, k, rays: false, dots: false });
      out += `<circle cx="${ox}" cy="${oy}" r="3.4" class="fl-ink"/>`;
    });
    const lbl = xs.length === 1 ? 'Erste Stufe beim Anflug: gemessen gerade, gesehen gebogen' : 'Vier Stufen beim Anflug: gemessen gerade, gesehen immer stärker gebogen';
    return { svg: wrap(out, `0 0 320 ${H}`, lbl), height: H };
  }

  /**
   * Zeitstrahl: Schiff fliegt von Boje 1 (d1) zu Boje 2 (d2) direkt auf Einstein zu.
   * R = KKSeen.race(...); show = { dt, a1, a2, seen, v } welche Werte schon sichtbar sind; now = Animationszeit (Jahre) oder null.
   * Auch die Animation zeigt nur, was schon gelöst ist: Ein Blitz wandert erst zu Einstein, wenn seine Ankunft berechnet ist.
   */
  function raceSvg(R, show = {}, now = null) {
    const W = 340, L = 30, Rr = 326;
    const dMax = Math.max(R.d1, R.d2) * 1.04;
    const tMax = Math.max(R.a2, R.a1, R.t2) * 1.05 + .3;
    const X = d => L + (Rr - L) * d / dMax;
    const T = t => L + (Rr - L) * t / tMax;
    const f1 = v => v.toFixed(1);
    let out = '';
    // Raum: Einstein links, Bojen als Fähnchen, Schiff
    out += txt(6, 12, 'Raum: Entfernung von Einstein', 'svt tiny ink');
    out += `<line x1="${L}" y1="38" x2="${Rr}" y2="38" class="st-text" stroke-width="1.6"/>`;
    out += spr('einstein', 4, 20, 1.2);
    for (const [d, nm] of [[R.d1, 'B1'], [R.d2, 'B2']]) {
      const x = X(d);
      out += `<line x1="${f1(x)}" y1="24" x2="${f1(x)}" y2="44" class="st-red"/><polygon points="${f1(x)},24 ${f1(x + 10)},27.5 ${f1(x)},31" class="fl-red"/>`;
      out += txt(x - 3, 22, nm, 'svt tiny red', 'text-anchor="end"');
      out += txt(Math.min(x, Rr - 18), 56, `${fmt(d, 2)} Lj`, 'svt tiny', 'text-anchor="middle"');
    }
    const shipD = now == null ? R.d1 : (now < R.t1 ? R.d1 : now <= R.t2 ? R.d1 + (R.d2 - R.d1) * (now - R.t1) / R.dt : R.d2);
    out += spr('w6race', X(shipD) - 6, 34, 1.2);
    if (now != null) {
      for (const [te, de, on] of [[R.t1, R.d1, show.a1], [R.t2, R.d2, show.a2]]) {
        if (on && now >= te && now <= te + de) out += `<circle cx="${f1(X(de - (now - te)))}" cy="38" r="4.2" class="fl-beam st-text" stroke-width="1"/>`;
      }
    }
    // Zeitachsen: oben die Ereignisse (gemessen), unten die Ankünfte bei Einstein (gesehen)
    const y1 = 92, y2 = 146;
    out += txt(6, 71, 'Ereignisse (gemessen, Erdzeit)', 'svt tiny ink');
    for (const y of [y1, y2]) out += `<line x1="${L}" y1="${y}" x2="${Rr}" y2="${y}" class="st-text" stroke-width="1.4"/>`;
    const step = tMax > 26 ? 4 : 2;
    for (let t = 0; t <= tMax; t += step) {
      out += `<line x1="${f1(T(t))}" y1="${y1 - 3}" x2="${f1(T(t))}" y2="${y1 + 3}" class="st-text thin"/>`;
      out += `<line x1="${f1(T(t))}" y1="${y2 - 3}" x2="${f1(T(t))}" y2="${y2 + 3}" class="st-text thin"/>` + txt(T(t), y2 + 15, fmt(t, 0), 'svt tiny', 'text-anchor="middle"');
    }
    out += txt(6, y2 + 31, 'Ankunft bei Einstein (gesehen)', 'svt tiny w6-tx-see');
    out += txt(Rr, y2 + 31, 'Zeit in Jahren', 'svt tiny', 'text-anchor="end"');
    // Dauern als dicke Balken direkt auf den Achsen
    if (show.dt) out += `<line x1="${f1(T(R.t1))}" y1="${y1}" x2="${f1(T(R.t2))}" y2="${y1}" class="st-red" stroke-width="5" opacity=".55"/>`;
    if (show.a1 && show.a2) out += `<line x1="${f1(T(R.a1))}" y1="${y2}" x2="${f1(T(R.a2))}" y2="${y2}" class="w6-st-see" stroke-width="5" opacity=".6"/>`;
    // Licht: schräg vom Ereignis zur Ankunft
    if (show.a1) out += `<line x1="${f1(T(R.t1))}" y1="${y1}" x2="${f1(T(R.a1))}" y2="${y2}" class="st-beam"/>`;
    if (show.a2) out += `<line x1="${f1(T(R.t2))}" y1="${y1}" x2="${f1(T(R.a2))}" y2="${y2}" class="st-beam"/>`;
    const ev = (t, y, cls) => `<circle cx="${f1(T(t))}" cy="${y}" r="4.6" class="${cls}"/>`;
    out += ev(R.t1, y1, 'fl-red') + txt(T(R.t1), y1 - 8, 'B1', 'svt tiny red', 'text-anchor="middle"');
    if (show.dt) out += ev(R.t2, y1, 'fl-red') + txt(T(R.t2), y1 - 8, 'B2', 'svt tiny red', 'text-anchor="middle"');
    if (show.a1) out += ev(R.a1, y2, 'w6-fl-see');
    if (show.a2) out += ev(R.a2, y2, 'w6-fl-see');
    if (now != null) out += `<line x1="${f1(T(now))}" y1="${y1 - 12}" x2="${f1(T(now))}" y2="${y2 + 4}" class="st-ink2 dash"/>`;
    return wrap(out, `0 0 ${W} ${y2 + 38}`, 'Zeitstrahl: Ereignisse oben, Ankunft des Lichts bei Einstein unten');
  }
  /** Werte zum Zeitstrahl als Tabelle (unbekannte Werte als „?“) */
  function raceTable(R, show = {}, { compact = false } = {}) {
    const q = (on, v) => (on ? v : '?');
    const yr = x => `${fmt(x, 2)} J`;
    const rows = compact ? [
      ['Flugdauer $Δt$ (gemessen)', q(show.dt, yr(R.dt))],
      ['gesehene Dauer $Δt_{sehen}$', q(show.seen, yr(R.dtSeen))],
      ['$v_{schein} = \\frac{s}{Δt_{sehen}}$', q(show.v, fmt(R.vSeen, 2) + ' c')]
    ] : [
      [`Blitz 1 bei Boje 1 (${fmt(R.d1, 2)} Lj), Erdzeit`, '0 J'],
      [`Blitz 2 bei Boje 2 (${fmt(R.d2, 2)} Lj), Erdzeit $Δt$`, q(show.dt, yr(R.dt))],
      ['Ankunft von Blitz 1 bei Einstein', q(show.a1, yr(R.a1))],
      ['Ankunft von Blitz 2 bei Einstein', q(show.a2, yr(R.a2))],
      ['gesehene Dauer $Δt_{sehen}$', q(show.seen, yr(R.dtSeen))],
      ['$v_{schein} = \\frac{s}{Δt_{sehen}}$', q(show.v, fmt(R.vSeen, 2) + ' c')]
    ];
    return `<div class="tbl-wrap"><table class="vals w6-tbl"><tbody>${rows.map(([k, v]) => `<tr><td>${rich(k)}</td><td class="v">${rich(v)}</td></tr>`).join('')}</tbody></table></div>`;
  }

  /* ---------------- Canvas ---------------- */
  /** Farben für das Canvas, bei jedem Zeichnen neu gelesen (Tag/Nacht kann wechseln, der Welt-Akzent liegt auf #app) */
  function colors() {
    const app = document.getElementById('app');
    const see = app ? getComputedStyle(app).getPropertyValue('--w-accent').trim() : '';
    return {
      text: cssVar('--text'), ink: cssVar('--ink'), red: cssVar('--red'), pencil: cssVar('--pencil'), sheet: cssVar('--sheet'),
      paper: cssVar('--paper'), grid: cssVar('--grid'), ok: cssVar('--ok'), beam: cssVar('--beam'), note: cssVar('--note'),
      see: see || cssVar('--ink'), inkWash: cssVar('--ink-wash')
    };
  }
  function label(c, text, x, y, { font = '13px "Patrick Hand", cursive', color = '#000', align = 'left', base = 'alphabetic' } = {}) {
    c.save(); c.font = font; c.fillStyle = color; c.textAlign = align; c.textBaseline = base; c.fillText(text, x, y); c.restore();
  }
  /**
   * Canvas, das nur bei Änderungen neu zeichnet: nach redraw(), nach jeder Größenänderung (makeCanvas → onResize)
   * und wenn Tag/Nacht wechselt (Einstellung oder System), damit die Farben stimmen.
   * maxH darf eine Funktion sein (am Laptop neben den Fragen niedriger, siehe labH).
   * draw(CV, dt, now) liefert true, wenn es im nächsten Bild weiterzeichnen will (Animation).
   */
  function stage(parent, aspect, maxH, draw) {
    const CV = makeCanvas(parent, aspect, maxH);
    let dirty = true;
    const mark = () => { dirty = true; };
    CV.onResize = mark;
    const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    if (mq && mq.addEventListener) mq.addEventListener('change', mark);
    const themeObs = window.MutationObserver ? new MutationObserver(mark) : null;
    if (themeObs) themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    const stop = loop((dt, now) => { if (dirty) { dirty = false; if (draw(CV, dt, now) === true) dirty = true; } });
    return {
      CV, redraw: mark,
      dispose: () => { stop(); CV.dispose(); if (themeObs) themeObs.disconnect(); if (mq && mq.removeEventListener) mq.removeEventListener('change', mark); }
    };
  }
  /**
   * Höchste Bühnenhöhe für makeCanvas: nebeneinander (Laptop, labSplit) side, untereinander (Handy) single.
   * side darf von der Fensterhöhe abhängen, damit Bühne und Anzeigen ganz auf den Schirm passen.
   */
  const labH = (split, side, single) => () => {
    const grid = split && split.firstElementChild && getComputedStyle(split.firstElementChild).display === 'grid';
    return grid ? (typeof side === 'function' ? side(window.innerHeight || 800) : side) : single;
  };
  /** Sprite ins Canvas (pixelig) */
  function sprite(c, name, x, y, s = 2) {
    const cv = Sprites.canvas(name);
    if (!cv) return;
    c.save(); c.imageSmoothingEnabled = false; c.drawImage(cv, Math.round(x), Math.round(y), cv.width * s, cv.height * s); c.restore();
  }
  /** Feintaster neben einem Regler (Ziele am Handy sicher treffen): step = Schrittweite, set(v) übernimmt den Wert */
  function fine(get, set, step, { min, max, fmtStep }) {
    const go = d => { set(clamp(Math.round((get() + d) / step) * step, min, max)); Sound.play('click'); };
    const b1 = h('button', { class: 'btn small', type: 'button', 'aria-label': `um ${fmtStep} verringern` }, '− ' + fmtStep);
    const b2 = h('button', { class: 'btn small', type: 'button', 'aria-label': `um ${fmtStep} erhöhen` }, '+ ' + fmtStep);
    b1.addEventListener('click', () => go(-step));
    b2.addEventListener('click', () => go(step));
    const row = h('div', { class: 'row w6-fine' }, b1, b2);
    row.disable = on => { b1.disabled = b2.disabled = !!on; };
    return row;
  }

  /* ---------------- Zwischenstand und Wiederholung ---------------- */
  /**
   * Zwischenstand eines Modus in parts['w6/<mode>']: P = part(mode, ctx, { review, extra }).
   * P.st = { i: gelöste Fragen, pos: gezeigte Frage, rec: [{ m, tries, … }] je gelöster Frage, cur: Fehlversuche der offenen Frage }.
   * P.readOnly: Der Modus ist schon geschafft und kein neuer Durchgang begonnen. Alle Fragen stehen gelöst zum Nachlesen da,
   *   gespeichert wird nichts. review: false (Zufallsaufgaben): Nach dem Abschluss beginnt immer ein frischer Durchgang.
   * P.save() speichert { …extra(), i, pos, rec, cur }, nie beim Nachlesen und nie nach dem Abschluss.
   * P.end() nach dem Abschluss: Zwischenstand leeren (clearPart), danach nichts mehr speichern.
   * P.restart(): „Nochmal von vorne“ – frischer Durchgang. Die besten Sterne bleiben, ein besserer Durchgang zählt.
   */
  function part(mode, ctx, { review = true, extra = null } = {}) {
    const key = 'w6/' + mode;
    const sv = Store.data.parts[key] || {};
    const has = Number.isInteger(sv.i);
    const P = { key, sv, has, ended: false, readOnly: review && !has && ctx.done() };
    P.st = {
      i: has ? Math.max(0, sv.i) : (P.readOnly ? 999 : 0),
      pos: Number.isInteger(sv.pos) ? sv.pos : null,
      rec: Array.isArray(sv.rec) ? sv.rec : [],
      cur: Number.isFinite(sv.cur) ? sv.cur : 0
    };
    P.save = () => {
      if (P.ended || P.readOnly) return;
      Store.data.parts[key] = Object.assign({}, extra ? extra() : {}, { i: P.st.i, pos: Number.isInteger(P.st.pos) ? P.st.pos : 0, rec: P.st.rec, cur: P.st.cur });
      Store.save();
    };
    P.end = () => { if (P.ended) return; P.ended = true; Progress.clearPart('w6', mode); };
    // Diese Ansicht speichert danach nichts mehr (auch nicht beim Verlassen), der neue Durchgang beginnt beim Neuaufbau
    P.restart = () => { Sound.play('click'); P.ended = true; Store.data.parts[key] = { i: 0, pos: 0, rec: [], cur: 0 }; Store.save(); Router.render(); };
    return P;
  }

  /* ---------------- Fragen ---------------- */
  /** Gespeicherte Antworten wieder in den Kontext für „Frag Claude“ setzen (gelöste Karte nach dem Neuladen) */
  const withTries = (card, rec) => {
    if (card && rec && Array.isArray(rec.tries) && rec.tries.length) askCtx(card, { tries: rec.tries }, false);
    return card;
  };
  /**
   * Gelöste Karte (nach dem Neuladen oder beim Nachlesen): die gemeinsame „Schon gelöst“-Ansicht von mcq/numq,
   * mit den gespeicherten Antworten im Kontext für „Frag Claude“.
   * def: { type: 'mcq'|'numq'|'custom', … } wie bei series(); rec: gespeicherter Eintrag { tries, shown, … }
   */
  function doneCard(def, rec = {}) {
    if (def.type === 'custom') {
      const c = def.done(rec || {});
      if (c && def.lab !== true) askCtx(c, { lab: false }, false);
      return c;
    }
    let card;
    if (def.type === 'numq') {
      const tries = Array.isArray(rec.tries) ? rec.tries : [];
      const last = tries.length && tries[tries.length - 1].ok ? String(tries[tries.length - 1].t).replace(/\s.*$/, '') : '';
      card = numq(Object.assign({}, def, { onDone: null, done: rec.shown ? 'shown' : true, doneValue: rec.shown ? '' : last }));
    } else card = mcq(Object.assign({}, def, { onDone: null, done: true }));
    withTries(card, rec);
    if (def.lab !== true) askCtx(card, { lab: false }, false);
    return card;
  }

  /** Aktive Karte bauen; finish(m, extra) meldet „gelöst“ mit m Fehlversuchen */
  function build(def, finish) {
    let card;
    if (def.type === 'mcq') card = mcq(Object.assign({}, def, { onDone: (first, m) => finish(m) }));
    else if (def.type === 'numq') card = numq(Object.assign({}, def, { onDone: (first, m, shown) => finish(m, { shown: !!shown }) }));
    else return def.make(finish);
    // Fragen ohne Bezug zur Simulation: Regler-Werte gehören nicht in den Text für Claude
    if (def.lab !== true) askCtx(card, { lab: false }, false);
    return card;
  }
  const triesOf = card => (card && card._ask && Array.isArray(card._ask.tries) ? card._ask.tries.slice(-8).map(t => ({ t: String(t.t).slice(0, 160), ok: t.ok })) : []);

  /**
   * Fragen-Folge: eine Frage pro Screen (qSteps), gelöste bleiben zum Nachlesen und Nachfragen.
   * P = part(...) liefert Zustand und Speichern. Fehlversuche zählen sofort (liveMiss) und überstehen ein Neuladen.
   * onSolved(k, m, extra) nach jeder Frage, onAll(letzteKarte) nach der letzten (Modus ruft ctx.finish und P.end),
   * onShow(i) bei jedem Blättern. again = Beschriftung des Knopfs für einen frischen Durchgang.
   */
  function series({ label = 'Frage', defs, P, onSolved = null, onAll = null, onShow = null, again = 'Nochmal von vorne' }) {
    const st = P.st;
    let ready = false;
    const Q = qSteps({ label, total: defs.length, onShow: i => { if (ready) { st.pos = i; P.save(); } if (onShow) onShow(i); } });
    st.i = clamp(Number.isInteger(st.i) ? st.i : 0, 0, defs.length);
    const againRow = () => h('div', { class: 'row' }, h('button', { class: 'btn small', type: 'button', onclick: () => P.restart() }, again));
    if (P.readOnly) {
      defs.forEach((d, k) => Q.add(doneCard(d, st.rec[k] || {})));
      Q.cards[Q.count - 1].add(h('div', { class: 'note stack-s' },
        h('div', { html: rich('**Alles gelöst.** Du kannst jede Frage mit „Zurück“ nochmal ansehen und dazu Claude fragen. Gespeichert wird dabei nichts.') }), againRow()));
      Q.show(Q.count - 1, false);
      ready = true;
      return Q;
    }
    for (let k = 0; k < st.i; k++) Q.add(doneCard(defs[k], st.rec[k] || {}));
    const activate = () => {
      const k = st.i;
      if (k >= defs.length) return;
      let card = null;
      const finish = (m, extra) => {
        if (st.i !== k || P.ended) return;
        const miss = Math.max(m || 0, st.cur || 0);
        st.rec[k] = Object.assign({ m: miss, tries: triesOf(card) }, extra || {});
        st.cur = 0;
        // Gelöste eigene Karte: die Laborwerte laufen nicht mehr mit zu „Frag Claude“ (die Lösung steht im Feedback)
        if (card && defs[k].type === 'custom' && defs[k].lab !== true) askCtx(card, { lab: false }, false);
        st.i = k + 1;
        P.save();
        if (onSolved) onSolved(k, miss, extra || {});
        if (st.i < defs.length) activate();
        else {
          if (onAll) onAll(card);
          if (card && card.add) card.add(againRow());
        }
        Q.refresh();
      };
      card = build(defs[k], finish);
      liveMiss(card, d => { st.cur = (st.cur || 0) + d; P.save(); });
      Q.add(card);
    };
    activate();
    Q.show(clamp(Number.isInteger(st.pos) ? st.pos : st.i, 0, Q.count - 1), false);
    ready = true;
    return Q;
  }
  const mistakesOf = st => (Array.isArray(st.rec) ? st.rec.reduce((a, r) => a + ((r && r.m) || 0), 0) : 0) + (st.cur || 0);

  /** Kleine Hinweis-Zeile in einer eigenen Karte */
  /**
   * Zahlen in einer frisch gebauten Werte-Tabelle zählen kurz vom letzten Wert zum neuen (reine Anzeige, Endwert = Text der Tabelle).
   * memo merkt je Zelle den letzten Wert; Zellen ohne reine Zahl (mit Formel) bleiben unberührt.
   */
  const countCells = (root, memo, ms = 240) => {
    root.querySelectorAll('td.v').forEach((td, i) => {
      const m = /^([-−]?\d+(?:,\d+)?)([^\d]*)$/.exec(td.textContent.trim());
      if (!m) { memo[i] = null; return; }
      const to = parseFloat(m[1].replace(',', '.').replace('−', '-')), dec = (m[1].split(',')[1] || '').length, suf = m[2];
      const from = memo[i]; memo[i] = to;
      if (from == null || from === to || Fx.level() !== 'voll') return;
      Fx.countUp(td, from, to, { ms, tick: false, fmt: v => fmtFix(v, dec) + suf });
    });
  };
  const hintLine = html => h('p', { class: 'muted', html: rich(html) });

  /**
   * Herleitung von v_schein (Herleitungs-Puzzle und Schularbeit Teil C) für orderq.
   * free: Die Ankunft von Blitz A und der ganze Blitz B hängen nur vom ersten Schritt ab und dürfen tauschen.
   */
  const DERIV_SCHEIN = {
    title: 'Herleitung: $v_{schein} = \\frac{v}{1 − v/c}$',
    task: 'Herleitung der scheinbaren Geschwindigkeit: Ein Objekt fliegt mit v direkt auf einen Beobachter zu und sendet zwei Lichtblitze aus, Blitz A zur Zeit 0 in der Entfernung d und Blitz B nach der Zeit Δt. Die Rechenschritte sollen in eine richtige Reihenfolge gebracht werden.',
    free: [[1, 2]],
    steps: [
      { t: 'Ein Objekt fliegt mit $v$ direkt auf dich zu und blitzt zweimal: **Blitz A** zur Zeit $t_A = 0$ in der Entfernung $d$, **Blitz B** zur Zeit $t_B = Δt$.', need: 'Am Anfang steht die Situation: wer wann und wo blitzt.' },
      { t: 'Blitz A braucht die Laufzeit $\\frac{d}{c}$ und kommt an bei $t_{A,an} = \\frac{d}{c}$.', need: 'Für die Ankunft von Blitz A brauchst du zuerst seine Entfernung $d$ aus der Ausgangssituation.' },
      { t: 'Bis Blitz B ist das Objekt um $s = v·Δt$ näher gekommen. Blitz B kommt an bei $t_{B,an} = Δt + \\frac{d − v·Δt}{c}$.', need: 'Blitz B braucht die Ausgangssituation: Entfernung $d$ und Zeit $Δt$.' },
      { t: 'Gesehene Dauer: $Δt_{sehen} = t_{B,an} − t_{A,an}$, das heißt $Δt_{sehen} = Δt − \\frac{v·Δt}{c} = Δt·(1 − \\frac{v}{c})$. **| Δt herausheben**', need: 'Die Differenz der Ankünfte geht erst, wenn beide Ankunftszeiten dastehen.' },
      { t: 'Scheinbare Geschwindigkeit: $v_{schein} = \\frac{s}{Δt_{sehen}}$, also $v_{schein} = \\frac{v·Δt}{Δt·(1 − v/c)} = \\frac{v}{1 − v/c}$. **| Δt kürzen**', need: 'Für $v_{schein}$ brauchst du zuerst die gesehene Dauer $Δt_{sehen}$.' },
      { t: 'Beispiel: $v = 0{,}8\\,c$ ⇒ $v_{schein} = \\frac{0{,}8\\,c}{0{,}2} = 4\\,c$. Nichts ist schneller als Licht, nur die Ankünfte sind gestaucht.', need: 'Das Zahlenbeispiel kommt zum Schluss, wenn die Formel fertig ist.' }
    ]
  };

  /** Sortierliste einer orderq-Karte auch mit der Tastatur bedienen: Tab zur Zeile, Enter/Leertaste nimmt und setzt sie */
  function kbdSort(card) {
    for (const li of card.querySelectorAll('.sort-item')) {
      li.tabIndex = 0;
      li.addEventListener('keydown', e => {
        if ((e.key === 'Enter' || e.key === ' ') && e.target === li && !li.closest('.locked')) { e.preventDefault(); li.click(); }
      });
    }
    return card;
  }

  return { S, ZW, ZW_OVER, EIN, GAMMA, HALF, LAMPS, NUM, n2, ls, spr, txt, arrow, wrap, path, camSvg, rodSvg, stagesSvg, raceSvg, raceTable, colors, label, sprite, stage, labH, fine, part, withTries, doneCard, series, mistakesOf, hintLine, countCells, DERIV_SCHEIN, kbdSort };
})();
