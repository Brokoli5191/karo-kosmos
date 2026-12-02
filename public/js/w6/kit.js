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
    const H = 2 * fh + 30;
    let out = txt(8, 14, `v = ${fmt(beta, 2)} c · Stab 4 Ls lang · exakt berechnet`, 'svt tiny ink');
    xs.forEach((x, i) => {
      const fx = 6 + (i % 2) * 160, fy = 22 + Math.floor(i / 2) * (fh + 6);
      const ox = fx + 14, oy = fy + 22 + HALF * 1.18 * k;
      out += `<rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" rx="4" class="fl-sheet st-text" stroke-width="1.2"/>`;
      out += txt(fx + 6, fy + 14, `${i + 1}. Stufe: ${fmt(x, 1)} Ls entfernt`, 'svt tiny');
      out += rodSvg({ xNow: x, beta, ox, oy, k, rays: false, dots: false });
      out += `<circle cx="${ox}" cy="${oy}" r="3.4" class="fl-ink"/>`;
    });
    return { svg: wrap(out, `0 0 320 ${H}`, 'Vier Stufen beim Anflug: gemessen gerade, gesehen immer stärker gebogen'), height: H };
  }

  /**
   * Zeitstrahl: Schiff fliegt von Boje 1 (d1) zu Boje 2 (d2) direkt auf Einstein zu.
   * R = KKSeen.race(...); show = { dt, a1, a2, seen, v } welche Werte schon sichtbar sind; now = Animationszeit (Jahre) oder null.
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
      for (const [te, de] of [[R.t1, R.d1], [R.t2, R.d2]]) {
        if (now >= te && now <= te + de) out += `<circle cx="${f1(X(de - (now - te)))}" cy="38" r="4.2" class="fl-beam st-text" stroke-width="1"/>`;
      }
    }
    // Zeitachsen: oben die Ereignisse (gemessen), unten die Ankünfte bei Einstein (gesehen)
    const y1 = 92, y2 = 146;
    out += txt(6, 76, 'Ereignisse (gemessen, Erdzeit)', 'svt tiny ink');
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
   * Canvas, das nur bei Änderungen neu zeichnet. makeCanvas leert das Canvas bei jeder Größenanpassung
   * (auch bei gleicher Größe) – darum markiert ein eigener ResizeObserver es danach als „neu zeichnen“.
   * draw(CV, dt, now) liefert true, wenn es im nächsten Bild weiterzeichnen will (Animation).
   */
  function stage(parent, aspect, maxH, draw) {
    const CV = makeCanvas(parent, aspect, maxH);
    let dirty = true;
    const mark = () => { dirty = true; };
    const ro = window.ResizeObserver ? new ResizeObserver(mark) : null;
    if (ro) ro.observe(parent); else window.addEventListener('resize', mark);
    const stop = loop((dt, now) => { if (dirty) { dirty = false; if (draw(CV, dt, now) === true) dirty = true; } });
    return { CV, redraw: mark, dispose: () => { stop(); if (ro) ro.disconnect(); else window.removeEventListener('resize', mark); CV.dispose(); } };
  }
  /** Sprite ins Canvas (pixelig) */
  function sprite(c, name, x, y, s = 2) {
    const cv = Sprites.canvas(name);
    if (!cv) return;
    c.save(); c.imageSmoothingEnabled = false; c.drawImage(cv, Math.round(x), Math.round(y), cv.width * s, cv.height * s); c.restore();
  }

  /* ---------------- Fragen ---------------- */
  const KEYS = 'ABCDEFG';
  /**
   * Gelöste Karte (nach dem Neuladen oder im Comic): Frage, Lösung, Begründung –
   * und der Kontext für „Frag Claude“ bleibt vollständig.
   * def: { type: 'mcq'|'numq'|'custom', … } wie bei series(); rec: gespeicherter Eintrag { tries, shown, … }
   */
  function doneCard(def, rec = {}) {
    if (def.type === 'custom') return def.done(rec);
    const tries = Array.isArray(rec.tries) ? rec.tries : [];
    if (def.type === 'numq') {
      const ansTxt = fmtSig(def.answer, 3) + (def.unit ? ' ' + plain(def.unit) : '');
      const card = qcard({
        q: def.q, label: def.label,
        ctx: { task: def.q + (def.unit ? ` (Antwort in ${plain(def.unit)})` : ''), tries: tries.length ? tries : [{ t: ansTxt, ok: true }], solved: true, shown: !!rec.shown, feedback: rec.shown ? 'Lösungsweg: ' + (def.solution || '') : (def.explain || def.solution || '') }
      });
      const last = tries.length ? tries[tries.length - 1].t : ansTxt;
      card.add(h('div', { class: 'num-row' }, h('input', { class: 'num-in', type: 'text', value: rec.shown ? fmtSig(def.answer, 3) : last.replace(/\s.*$/, ''), disabled: true, 'aria-label': 'Deine Antwort' }), def.unit ? h('span', { class: 'unit', html: rich(def.unit) }) : null),
        feedback(true, { title: rec.shown ? 'Lösungsweg angezeigt' : 'Schon gelöst', body: def.solution || '', reason: def.explain || '' }));
      return card;
    }
    const right = def.opts.find(o => o.ok);
    const card = qcard({ q: def.q, label: def.label, ctx: { options: def.opts.map(o => o.t), tries: tries.length ? tries : [{ t: right.t, ok: true }], solved: true, feedback: right.why || def.explain || '' } });
    card.add(h('div', { class: 'opts' }, ...def.opts.map((o, i) => h('button', { class: 'opt' + (o.ok ? ' right' : ''), type: 'button', disabled: true }, h('span', { class: 'key', 'aria-hidden': 'true' }, KEYS[i]), h('span', { html: rich(o.t) })))),
      feedback(true, { title: 'Schon gelöst', reason: right.why || def.explain || '', more: def.more || '' }));
    return card;
  }

  /** Aktive Karte bauen; finish(m, extra) meldet „gelöst“ mit m Fehlversuchen */
  function build(def, finish) {
    if (def.type === 'mcq') return mcq(Object.assign({}, def, { onDone: (first, m) => finish(m) }));
    if (def.type === 'numq') return numq(Object.assign({}, def, { onDone: (first, m, shown) => finish(m, { shown: !!shown }) }));
    return def.make(finish);
  }

  /**
   * Fragen-Folge: eine Frage pro Screen (qSteps), gelöste bleiben zum Nachlesen und Nachfragen.
   * st = gespeicherter Zustand { i: gelöste Fragen, pos: Position im Stapel, rec: [{ m, tries, … }] } (wird verändert),
   * save() speichert ihn. onSolved(k, m, extra) nach jeder Frage, onAll() nach der letzten.
   */
  function series({ label = 'Frage', defs, st, save, onSolved = null, onAll = null }) {
    const Q = qSteps({ label, total: defs.length });
    st.rec = Array.isArray(st.rec) ? st.rec : [];
    st.i = Number.isInteger(st.i) ? clamp(st.i, 0, defs.length) : 0;
    for (let k = 0; k < st.i; k++) Q.add(doneCard(defs[k], st.rec[k] || {}));
    const activate = () => {
      const k = st.i;
      if (k >= defs.length) return;
      let card = null;
      const finish = (m, extra) => {
        if (st.i !== k) return;
        const tries = card && card._ask && Array.isArray(card._ask.tries) ? card._ask.tries.slice(-8).map(t => ({ t: String(t.t).slice(0, 160), ok: t.ok })) : [];
        st.rec[k] = Object.assign({ m: m || 0, tries }, extra || {});
        st.i = k + 1;
        st.pos = Math.min(k + 1, defs.length - 1);
        save();
        if (onSolved) onSolved(k, m || 0, extra || {});
        if (st.i < defs.length) activate(); else if (onAll) onAll();
      };
      card = build(defs[k], finish);
      Q.add(card);
    };
    activate();
    const pos = Number.isInteger(st.pos) ? st.pos : st.i;
    Q.show(clamp(pos, 0, Q.count - 1), false);
    Q.el.addEventListener('click', e => { if (e.target.closest('.qsteps-nav')) { st.pos = Q.index; save(); } });
    return Q;
  }
  const mistakesOf = st => (Array.isArray(st.rec) ? st.rec.reduce((a, r) => a + ((r && r.m) || 0), 0) : 0);

  /** Kleine Hinweis-Zeile in einer eigenen Karte */
  const hintLine = html => h('p', { class: 'muted', html: rich(html) });

  /* Herleitung von v_schein (Herleitungs-Puzzle und Schularbeit Teil C).
     deps = Schritte, die vorher dastehen müssen; unabhängige Schritte dürfen tauschen. */
  const DERIV_SCHEIN = {
    key: 'schein', title: 'Herleitung: $v_{schein} = \\frac{v}{1 − v/c}$',
    task: 'Herleitung der scheinbaren Geschwindigkeit: Ein Objekt fliegt mit v direkt auf einen Beobachter zu und sendet zwei Lichtblitze aus (A in der Entfernung d zur Zeit 0, B nach der Zeit Δt). Die Rechenschritte sollen in eine richtige Reihenfolge gebracht werden.',
    steps: [
      { t: 'Ein Objekt fliegt mit $v$ direkt auf dich zu. **Blitz A:** In der Entfernung $d$ sendet es einen Lichtblitz aus, zur Zeit $t_A = 0$.', deps: [], need: '' },
      { t: '**Blitz B:** Nach der Zeit $Δt$ ist das Objekt um $s = v·Δt$ näher, also in der Entfernung $d − v·Δt$, und blitzt wieder: $t_B = Δt$.', deps: [0], need: 'Blitz B wird erst beschrieben, wenn Blitz A (Entfernung $d$, Zeit $t_A = 0$) feststeht.' },
      { t: 'Blitz A braucht die Laufzeit $\\frac{d}{c}$ und kommt an bei $t_{A,an} = \\frac{d}{c}$.', deps: [0], need: 'Für die Ankunft von Blitz A brauchst du zuerst seine Entfernung $d$.' },
      { t: 'Blitz B kommt an bei $t_{B,an} = Δt + \\frac{d − v·Δt}{c}$.', deps: [1], need: 'Für die Ankunft von Blitz B muss zuerst dastehen, wann und wo er ausgesandt wird.' },
      { t: 'Gesehene Dauer: $Δt_{sehen} = t_{B,an} − t_{A,an} = Δt − \\frac{v·Δt}{c} = Δt·(1 − \\frac{v}{c})$. **| Δt herausheben**', deps: [2, 3], need: 'Die Differenz der Ankünfte geht erst, wenn beide Ankunftszeiten dastehen.' },
      { t: 'Scheinbare Geschwindigkeit: $v_{schein} = \\frac{s}{Δt_{sehen}} = \\frac{v·Δt}{Δt·(1 − v/c)} = \\frac{v}{1 − v/c}$. **| Δt kürzen**', deps: [4], need: 'Für $v_{schein}$ brauchst du zuerst die gesehene Dauer $Δt_{sehen}$.' },
      { t: 'Beispiel: $v = 0{,}8\\,c$ ⇒ $v_{schein} = \\frac{0{,}8\\,c}{0{,}2} = 4\\,c$. Nichts ist schneller als Licht, nur die Ankünfte sind gestaucht.', deps: [5], need: 'Das Zahlenbeispiel kommt zum Schluss, wenn die Formel fertig ist.' }
    ]
  };

  /** Sortierliste mit Griff (ziehen) und Antippen; per Tastatur: Tab, dann Enter/Leertaste */
  function sortList(steps, order) {
    const list = h('ol', { class: 'sort-list', 'aria-label': 'Schritte' });
    order.forEach(si => {
      const li = h('li', { class: 'sort-item', 'data-i': si, tabindex: '0' },
        h('span', { class: 'grip', 'aria-label': 'Ziehen zum Verschieben', title: 'ziehen' }, '⋮⋮'),
        h('span', { class: 'num' }), h('div', { class: 'body', html: rich(steps[si].t) }));
      li.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target === li) { e.preventDefault(); li.click(); } });
      list.append(li);
    });
    return list;
  }

  return { S, ZW, ZW_OVER, EIN, GAMMA, HALF, LAMPS, NUM, n2, ls, spr, txt, arrow, wrap, path, camSvg, rodSvg, stagesSvg, raceSvg, raceTable, colors, label, sprite, stage, doneCard, series, mistakesOf, hintLine, DERIV_SCHEIN, sortList };
})();
