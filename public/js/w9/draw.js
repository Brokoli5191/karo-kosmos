'use strict';
/* =====================================================================
   Welt 9 · gemeinsame Helfer
   SVG-Bausteine für Comic und Labore, Canvas mit wechselndem Seitenverhältnis, Figuren,
   Labor-Aufträge, Tastatur für Reihenfolgen, Feinregler, Fragen-Folge mit Zwischenstand.
   ===================================================================== */
const W9Draw = (() => {
  /* Figuren */
  const ZW = { who: 'Zweistein', sprite: 'prof', over: { h: '#ffd43b', H: '#dfa000' } };
  const EIN = { who: 'Einstein', sprite: 'einstein' };
  const PROF = { who: 'Prof. Gamma', sprite: 'prof' };
  const ERA = { who: 'Eratosthenes', sprite: 'w9erato' };
  const KEP = { who: 'Kepler', sprite: 'w9kepler' };
  const TYC = { who: 'Tycho Brahe', sprite: 'w9tycho' };
  const GAL = { who: 'Galilei', sprite: 'w9galilei' };
  const say = (who, html, scale = 2) => profSays(html, { scale, who: who.who, sprite: who.sprite, over: who.over || null });

  /* Farben aus #app lesen (dort hängen die Welt-Farben). Bei jedem Zeichnen neu holen: Tag/Nacht kann wechseln. */
  const COLS = ['--text', '--ink', '--ink-2', '--red', '--pencil', '--sheet', '--paper', '--grid', '--ok', '--beam', '--water', '--note', '--w-accent', '--w9-parch', '--w9-sky', '--w9-star', '--w9-mars', '--w9-sun', '--w9-earth'];
  function colors() {
    const cs = getComputedStyle(document.getElementById('app') || document.documentElement);
    const o = {};
    for (const k of COLS) o[k.slice(2).replace(/-(\w)/g, (_, c) => c.toUpperCase())] = cs.getPropertyValue(k).trim() || cssVar(k);
    return o;
  }
  /* Für Bühnen, die jedes Bild neu zeichnen: dieselben Farben, aber nur neu gelesen, wenn Tag/Nacht wechselt */
  let pal = null, palKey = '';
  function palette() {
    const app = document.getElementById('app');
    const dark = !!(window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    const key = [document.documentElement.getAttribute('data-theme') || '', dark ? 'dunkel' : 'hell', app ? app.getAttribute('data-world') : ''].join('|');
    if (!pal || key !== palKey) { pal = colors(); palKey = key; }
    return pal;
  }

  /* Herleitung des Erdumfangs (Schritte 1–3 sind unabhängige Voraussetzungen) */
  const ERATO_DERIV = [
    { t: 'Am Mittag der Sommersonnenwende steht die Sonne in **Syene** senkrecht (im Zenit). Der Stab wirft keinen Schatten, seine Verlängerung zeigt zum Erdmittelpunkt.', need: '' },
    { t: 'Die Sonne ist sehr weit weg: Ihre Strahlen fallen in Syene und in Alexandria **parallel** ein.', need: '' },
    { t: 'Zur selben Zeit misst Eratosthenes in **Alexandria** den Winkel $α = 7{,}2°$ zwischen Stab und Sonnenstrahl.', need: '' },
    { t: 'Auch der Stab in Alexandria zeigt zum Erdmittelpunkt. Er schneidet die beiden parallelen Strahlen: Schattenwinkel und **Mittelpunktswinkel** sind Wechselwinkel, also ist auch der Mittelpunktswinkel $α$.', need: 'Für die Wechselwinkel brauchst du zuerst alle drei Zutaten: Syene im Zenit, parallele Strahlen und den gemessenen Winkel in Alexandria.' },
    { t: 'Bogen und Winkel wachsen im selben Verhältnis: $s : U = α : 360°$.', need: 'Das Verhältnis gilt für den Winkel am Erdmittelpunkt. Den musst du vorher kennen.' },
    { t: '**| · U** und **| · 360° : α** ⇒ $U = \\frac{360°}{α}·s = 50·5000\\,\\text{Stadien} = 250\\,000\\,\\text{Stadien}$.', need: 'Umformen kannst du erst, wenn die Verhältnisgleichung dasteht.' }
  ];

  /* ---------------- SVG ---------------- */
  const spr = (name, x, y, s = 3, extra = '', over = null) => {
    const i = Sprites.info(name, over);
    if (!i) return '';
    return `<image href="${i.url}" x="${x}" y="${y}" width="${i.w * s}" height="${i.h * s}" class="pxi" ${extra}/>`;
  };
  const txt = (x, y, t, cls = 'svt', extra = '') => `<text x="${x}" y="${y}" class="${cls}" ${extra}>${t}</text>`;
  const arrow = (x1, y1, x2, y2, cls = 'st-ink', L = 8) => {
    const a = Math.atan2(y2 - y1, x2 - x1);
    const p1 = [x2 - L * Math.cos(a - .45), y2 - L * Math.sin(a - .45)], p2 = [x2 - L * Math.cos(a + .45), y2 - L * Math.sin(a + .45)];
    return `<g class="${cls}"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><polyline points="${p1} ${x2},${y2} ${p2}"/></g>`;
  };
  const wrap = (inner, vb = '0 0 320 180', label = '') => `<svg viewBox="${vb}" class="scene-svg"${label ? ` role="img" aria-label="${esc(label)}"` : ' aria-hidden="true"'}>${inner}</svg>`;
  /** Bogen um (cx, cy) mit Radius r von Winkel a1 bis a2 (Grad, mathematisch, y nach unten gespiegelt) */
  function arcPath(cx, cy, r, a1, a2) {
    const P = a => [cx + r * Math.cos(a * Math.PI / 180), cy - r * Math.sin(a * Math.PI / 180)];
    const [x1, y1] = P(a1), [x2, y2] = P(a2);
    const large = Math.abs(a2 - a1) > 180 ? 1 : 0, sweep = a2 > a1 ? 0 : 1;
    return `M${x1.toFixed(2)} ${y1.toFixed(2)} A${r} ${r} 0 ${large} ${sweep} ${x2.toFixed(2)} ${y2.toFixed(2)}`;
  }
  /** Sonne als SVG-Kreis mit Strahlen */
  function sunSvg(cx, cy, r = 10, rays = true) {
    let out = '';
    if (rays) for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4;
      out += `<line x1="${(cx + (r + 3) * Math.cos(a)).toFixed(1)}" y1="${(cy + (r + 3) * Math.sin(a)).toFixed(1)}" x2="${(cx + (r + 8) * Math.cos(a)).toFixed(1)}" y2="${(cy + (r + 8) * Math.sin(a)).toFixed(1)}" class="st-beam thin"/>`;
    }
    return out + `<circle cx="${cx}" cy="${cy}" r="${r}" class="w9-fl-sun st-text" stroke-width="1.2"/>`;
  }
  /** Zahl mit deutschem Komma für SVG-Texte */
  const n = (x, d = 1) => fmt(x, d);

  /* ---------------- Canvas mit wechselndem Seitenverhältnis ----------------
     aspectFn(breite) → Seitenverhältnis; maxH: Zahl oder Funktion(breite) (z. B. je nach Labor-Layout).
     S.onfit = zeichnen: läuft nach jeder Größenänderung (die Spaltenbreite ändert sich auch mit dem Layout). */
  function fitCanvas(parent, aspectFn, maxH = 640) {
    const cv = h('canvas', { class: 'px stage-cv' });
    parent.append(cv);
    const ctx = cv.getContext('2d');
    const S = { w: 0, h: 0, dpr: 1, ctx, cv, onfit: null };
    function fit() {
      const w = Math.max(240, parent.clientWidth);
      const hh = Math.min(typeof maxH === 'function' ? maxH(w) : maxH, Math.round(w * aspectFn(w)));
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      if (S.w === w && S.h === hh && S.dpr === dpr) return;
      cv.width = Math.round(w * dpr); cv.height = Math.round(hh * dpr);
      cv.style.width = w + 'px'; cv.style.height = hh + 'px';
      Object.assign(S, { w, h: hh, dpr });
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (S.onfit) S.onfit();
    }
    fit();
    let ro = null;
    if (window.ResizeObserver) { ro = new ResizeObserver(() => fit()); ro.observe(parent); }
    else window.addEventListener('resize', fit);
    S.dispose = () => { if (ro) ro.disconnect(); else window.removeEventListener('resize', fit); };
    return S;
  }
  function label(c, text, x, y, { font = '13px "Patrick Hand", cursive', color = '#000', align = 'left', base = 'alphabetic' } = {}) {
    c.save(); c.font = font; c.fillStyle = color; c.textAlign = align; c.textBaseline = base; c.fillText(text, x, y); c.restore();
  }
  function arrowCv(c, x1, y1, x2, y2, color, lw = 2, head = 8) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    c.save(); c.strokeStyle = color; c.fillStyle = color; c.lineWidth = lw;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - head * Math.cos(a - .4), y2 - head * Math.sin(a - .4)); c.lineTo(x2 - head * Math.cos(a + .4), y2 - head * Math.sin(a + .4)); c.closePath(); c.fill();
    c.restore();
  }
  function dot(c, x, y, r, fill, stroke = null, lw = 1.4) {
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = fill; c.fill();
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
  }

  /* ---------------- Fragen (eine Frage pro Screen) ---------------- */
  /** Multiple Choice; kurze Antworten stehen am Laptop nebeneinander */
  function mc(o) {
    const c = mcq(o);
    if (o.opts.every(x => plain(x.t).length <= 34)) c.classList.add('w9-optgrid');
    return c;
  }
  /** Kontext einer Karte ohne Labor-Werte (die Aufgabe ist selbst vollständig). */
  const own = (card, o = {}) => askCtx(card, Object.assign({ lab: false }, o), false);

  /* Erledigt-Rückmeldung in eine Labor-Karte schreiben. Offen gehören die aktuellen Labor-Werte dazu,
     erledigt nur noch die Werte des Versuchs, der sie erledigt hat (sonst widersprechen sich Antwort und Werte). */
  function solveInto(card, fb, t, body, fresh, values, title = '') {
    if (card._ask.solved) return false;
    const fixed = { lab: false, values: values || {} };
    if (fresh) askTry(card, t, true, Object.assign({ solved: true, feedback: plain(body) }, fixed));
    else askCtx(card, Object.assign({ tries: [{ t, ok: true }], solved: true, feedback: plain(body) }, fixed), false);
    fb.innerHTML = '';
    fb.append(feedback(true, { title: title || (fresh ? 'Erledigt!' : 'Schon erledigt.'), reason: body, reasonOpen: true }));
    if (fresh) { stamp(card, true); Sound.play('ok'); }
    return true;
  }
  /**
   * Labor-Auftrag als Frage-Karte: erledigt, sobald card.solve(versuch, rückmeldung, frisch, werte, titel)
   * aufgerufen wird (aus dem Labor heraus). done = schon erledigt (doneTry, doneFb, doneValues beim Wiederherstellen).
   * card.fb nimmt Rückmeldungen zu falschen Versuchen auf.
   */
  function taskCard({ q, label = 'Auftrag', task, done = false, doneTry = '', doneFb = '', doneValues = null }) {
    const card = qcard({ q, label, ctx: { task } });
    const fb = h('div', { class: 'stack-s' });
    card.add(fb);
    card.fb = fb;
    card.solve = (t, body, fresh = true, values = null, title = '') => solveInto(card, fb, t, body, fresh, values, title);
    if (done) card.solve(doneTry, doneFb, false, doneValues);
    return card;
  }
  /**
   * Labor-Auftrag mit Prüfknopf. check() → { ok, said (Versuch in Worten), msg (Rückmeldung, wenn falsch), values }.
   * Falsche Versuche landen als Antwort in der Karte; liveMiss zählt sie sofort. onSolved(r) nach dem Erledigen.
   */
  function checkCard({ q, label = 'Einstellen', task, why: body, hint = '', btn = 'Einstellung prüfen', okTitle = 'Richtig eingestellt!', check, done = false, doneTry = '', doneValues = null, onSolved = null }) {
    const card = qcard({ q, label, ctx: { task } });
    const b = h('button', { class: 'btn primary', type: 'button' }, btn);
    const fb = h('div', { class: 'stack-s' });
    card.add(h('div', { class: 'row' }, b), fb);
    card.solve = (t, fresh = true, values = null) => { b.disabled = true; return solveInto(card, fb, t, body, fresh, values, fresh ? okTitle : 'Schon erledigt.'); };
    if (done) { card.solve(doneTry, false, doneValues); return card; }
    b.addEventListener('click', () => {
      if (card._ask.solved) return;
      const r = check();
      if (r.ok) { if (card.solve(r.said, true, r.values) && onSolved) onSolved(r); return; }
      fb.innerHTML = '';
      askTry(card, r.said, false, { feedback: plain(r.msg) + (hint ? ' Tipp: ' + plain(hint) : '') });
      fb.append(feedback(false, { title: r.title || 'Noch nicht.', reason: r.msg, hint }));
      stamp(card, false); Sound.play('no');
    });
    return card;
  }

  /**
   * Tastatur für Reihenfolge-Fragen (orderq): Tab erreicht jeden Schritt, Eingabe/Leertaste wählt aus
   * (und tauscht wie Antippen), Pfeiltasten hoch/runter verschieben den Schritt.
   */
  function kbdSort(card) {
    const list = card.querySelector('.sort-list');
    if (!list) return card;
    const items = () => $$('.sort-item', list);
    const locked = () => list.classList.contains('locked');
    const sync = () => items().forEach((it, i) => {
      if (locked()) it.removeAttribute('tabindex'); else it.tabIndex = 0;
      const nb = it.querySelector('.num');
      if (nb) nb.textContent = (i + 1) + '.';
    });
    sync();
    if (locked()) return card;
    list.addEventListener('keydown', e => {
      const it = e.target.closest && e.target.closest('.sort-item');
      if (!it || locked()) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); it.click(); return; }
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
      e.preventDefault();
      const sib = e.key === 'ArrowUp' ? it.previousElementSibling : it.nextElementSibling;
      if (!sib) return;
      const pk = list.querySelector('.sort-item.picked');
      if (pk) pk.click(); // Auswahl von sortable() aufheben
      if (e.key === 'ArrowUp') sib.before(it); else sib.after(it);
      items().forEach(x => x.classList.remove('ok', 'bad'));
      sync(); it.focus(); Sound.play('click');
    });
    if (window.MutationObserver) new MutationObserver(sync).observe(list, { attributes: true, attributeFilter: ['class'] });
    return card;
  }

  /** Regler mit Feinknöpfen − / + (am Handy trifft man so jeden Wert, auch ohne ruhige Hand) */
  function fineSlider(o) {
    const s = slider(o);
    const dec = (String(o.step).split('.')[1] || '').length;
    const name = plain(o.label);
    const nudge = d => {
      s.input.value = clamp(+(parseFloat(s.input.value) + d * o.step).toFixed(dec), o.min, o.max);
      s.input.dispatchEvent(new Event('input', { bubbles: true }));
      Sound.play('click');
    };
    const minus = h('button', { class: 'btn small w9-fine', type: 'button', 'aria-label': `${name}: kleiner` }, '−');
    const plus = h('button', { class: 'btn small w9-fine', type: 'button', 'aria-label': `${name}: größer` }, '+');
    minus.addEventListener('click', () => nudge(-1));
    plus.addEventListener('click', () => nudge(1));
    const row = h('div', { class: 'w9-fine-row' });
    s.input.replaceWith(row);
    row.append(minus, s.input, plus);
    return s;
  }

  /**
   * Fragen-Folge eines Modus mit Zwischenstand in parts['w9/<mode>'] = { n, at, mistakes, …extra() }.
   * make(j, done, next, F) baut Frage j. Fehlversuche in offenen Karten zählt liveMiss sofort (F.miss);
   * Karten mit eigenem Zähler (Ziehen und Ablegen, Klicks im Labor) setzen el.ownMiss = true und rufen F.miss(1) selbst.
   * Nach „Fertig“: ctx.finish, Progress.clearPart, danach wird nichts mehr gespeichert.
   * Kommt man nach dem Abschluss ohne Zwischenstand zurück, stehen alle Fragen gelöst da (F.readOnly, mit
   * „Nochmal von vorne“), außer review: false (Zufallsaufgaben: F.again, eine neue Runde beginnt).
   */
  function flow({ ctx, mode, total, label = 'Frage', make, stars = [1, 4], msg, extra = null, review = true, onShow = null }) {
    const key = 'w9/' + mode;
    const saved = Store.data.parts[key] || {};
    const has = Number.isInteger(saved.n);
    const F = { saved, has, mistakes: has ? (+saved.mistakes || 0) : 0, ended: false, n: 0, at: null };
    F.readOnly = !has && review && ctx.done();
    F.again = !has && !review && ctx.done();
    F.tally = h('p', { class: 'muted w9-tally', 'aria-live': 'polite' });
    const showTally = () => { F.tally.textContent = F.readOnly ? 'Schon geschafft: alle Fragen gelöst.' : F.mistakes ? `${F.mistakes} Fehlversuch${F.mistakes === 1 ? '' : 'e'}` : 'Noch kein Fehler.'; };
    F.persist = () => {
      if (F.ended || F.readOnly) return;
      Store.data.parts[key] = Object.assign({}, extra ? extra() : {}, { n: F.n, at: Number.isInteger(F.at) ? F.at : 0, mistakes: F.mistakes });
      Store.save();
    };
    F.miss = m => { if (!m || F.ended || F.readOnly) return; F.mistakes += m; showTally(); F.persist(); };
    F.n = has ? clamp(Math.floor(saved.n), 0, total) : F.readOnly ? total : 0;
    F.at = has ? saved.at : null;
    const Q = qFlow({
      label, total, solved: F.n, at: F.at,
      make: (j, done, next) => { const el = make(j, done, next, F); if (!done && !el.ownMiss) liveMiss(el, F.miss); return el; },
      save: s => { F.n = s.n; F.at = s.at; F.persist(); if (onShow) onShow(s.at); },
      onAll: (last, isFresh) => {
        if (F.readOnly && !isFresh) {
          last.add(h('div', { class: 'note stack-s' }, h('div', { html: rich('**Alles gelöst.** Du kannst jede Frage mit „Zurück“ nochmal ansehen und dazu Claude fragen.') }),
            h('div', { class: 'row' }, h('button', { class: 'btn small', type: 'button', onclick: () => { Sound.play('click'); Store.data.parts[key] = { n: 0, at: 0, mistakes: 0 }; Store.save(); Router.render(); } }, 'Nochmal von vorne'))));
          return;
        }
        const fin = h('button', { class: 'btn primary', type: 'button' }, 'Fertig');
        fin.addEventListener('click', () => {
          if (F.ended) return;
          F.ended = true;
          fin.disabled = true;
          ctx.finish(starsFrom(F.mistakes, stars[0], stars[1]), msg(F.mistakes));
          Progress.clearPart('w9', mode);
        });
        last.add(h('div', { class: 'row' }, fin));
        if (isFresh) setTimeout(() => fin.scrollIntoView({ block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' }), 60);
      }
    });
    F.el = Q.el; F.st = Q.st; F.q = Q;
    showTally();
    if (onShow) onShow(Q.st.index);
    return F;
  }
  /** Fehlversuche als Satz für die Abschluss-Meldung */
  const missText = (m, none = 'Alles auf Anhieb richtig.') => (m ? `${m} Fehlversuch${m === 1 ? '' : 'e'}.` : none);

  return { ZW, EIN, PROF, ERA, KEP, TYC, GAL, say, colors, palette, spr, txt, arrow, wrap, arcPath, sunSvg, n, fitCanvas, label, arrowCv, dot, mc, own, taskCard, checkCard, kbdSort, fineSlider, flow, missText, ERATO_DERIV };
})();
