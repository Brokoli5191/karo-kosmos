'use strict';
/* =====================================================================
   Bewegung 2.0: Motion-Tokens, Sprite-Animationen (Anim), Partikel-Ebene
   (Particles) und Bildschirm-Übergänge (Transition). Alles hängt am einen
   Ticker aus core.js. Nichts hier blockiert eine Eingabe: Ebenen ohne Zeiger,
   Übergänge ≤ 350 ms, Deko liest Simulationswerte nur.
   Stufen (Fx.level): voll · dezent (Frames ja, Wege nein, halbe Partikel,
   Übergang = Überblendung) · aus (nichts davon).
   ===================================================================== */

const Motion = (() => {
  const T = { xs: 90, s: 160, m: 260, l: 400, xl: 600 };   // gleich wie --dur-* in base.css (Test prüft das)
  const level = () => (typeof Fx !== 'undefined' && Fx.level ? Fx.level() : 'voll');
  return {
    T, level,
    /** Dauer in ms für ein Token (oder eine Zahl); 0 bei „aus“ */
    dur(k) { if (level() === 'aus') return 0; const v = T[k]; return v != null ? v : Math.max(0, +k || 0); }
  };
})();

/* ---------------- Sprite-Animationen ----------------
   Anim.play(img, 'prof.jump', { onEnd, loop }) spielt den Filmstreifen auf einem <img data-spr> (aus Sprites.img)
   und kehrt danach zu idle zurück. Die Wege (motion) sind CSS in ganzen Sprite-Pixeln. */
const Anim = (() => {
  const split = id => { const s = String(id), i = s.lastIndexOf('.'); return i < 0 ? [s, 'idle'] : [s.slice(0, i), s.slice(i + 1)]; };
  const overOf = el => { try { return el.dataset.over ? JSON.parse(el.dataset.over) : null; } catch (e) { return null; } };
  const figOf = el => (el && el.dataset ? (el.dataset.spr || el.dataset.fig || '') : '');
  const has = id => { const [f, n] = split(id); return !!(typeof SpriteAnim !== 'undefined' && SpriteAnim.anim(f, n)); };
  function scaleOf(el, st) {
    const w = +el.getAttribute('width') || (el.getBoundingClientRect ? el.getBoundingClientRect().width : 0);
    return Math.max(1, Math.round(w / st.w));
  }
  function show(el, st, scale, animation) {
    if (el.getAttribute('src') !== st.url) el.setAttribute('src', st.url);
    const s = el.style;
    s.aspectRatio = `${st.w}/${st.h}`; s.objectFit = 'cover'; s.objectPosition = '0 0';
    s.setProperty('--u', scale + 'px');
    // Neu starten ohne Reflow: abwechselnd die gleichen Keyframes unter zweitem Namen (kk-frames ↔ kk-frames-r).
    // Ein erzwungenes Layout (void offsetWidth) kostete beim Bildschirmaufbau je Figur ein volles Layout der halb gebauten Seite.
    const alt = !/\bkk-frames-r\b/.test(s.animation);
    s.animation = alt ? animation.replace(/\bkk-(frames|jump|hop|trip|bob|rattle)\b/g, 'kk-$1-r') : animation;
  }
  /** zurück in den Ruhezustand: idle-Streifen (zufällige Phase) oder das Grundbild */
  function idle(el) {
    if (!el) return;
    clearTimeout(el._kkT); el._kkT = 0;
    delete el.dataset.anim;
    const fig = figOf(el); if (!fig) return;
    const over = overOf(el);
    const st = Sprites.strip(fig, 'idle', over);
    if (st && st.n > 1) {
      const phase = Math.round(Math.random() * st.dur);
      show(el, st, scaleOf(el, st), `kk-frames ${st.dur}ms steps(${st.n},jump-none) -${phase}ms infinite`);
    } else {
      const i = Sprites.info(fig, over);
      if (i && el.getAttribute('src') !== i.url) el.setAttribute('src', i.url);
      el.style.animation = '';
    }
  }
  function play(el, id, { onEnd = null, loop = false, dust = true } = {}) {
    const done = () => { if (onEnd) try { onEnd(); } catch (e) { console.error(e); } };
    const [fig0, name] = split(id);
    const fig = fig0 || figOf(el);
    const st = el && el.isConnected !== false ? Sprites.strip(fig, name, overOf(el)) : null;
    if (!st || Motion.level() === 'aus') { if (onEnd) setTimeout(done, 0); return () => {}; }
    clearTimeout(el._kkT);
    const scale = scaleOf(el, st), lv = Motion.level();
    const parts = [`kk-frames ${st.dur}ms steps(${st.n},jump-none) ${loop ? 'infinite' : '1 both'}`];
    let total = st.dur;
    if (st.motion && lv === 'voll') {
      let md = st.dur, delay = 0;
      // Sprung: hebt nach den Aushol-Frames ab (lift, Standard 1) und landet genau auf dem land-Frame (kk-jump ist bei 86 % unten)
      const lift = Math.min(st.lift || 1, (st.land || 1) - 1);
      if (st.motion === 'jump' && st.land != null && st.land > lift) { delay = lift * st.dur / st.n; md = (st.land - lift) * st.dur / st.n / .86; }
      parts.push(`kk-${st.motion} ${Math.round(md)}ms step-end ${Math.round(delay)}ms ${loop ? 'infinite' : '1 both'}`);
      total = Math.max(total, delay + md);
    }
    show(el, st, scale, parts.join(', '));
    el.dataset.anim = name;
    if (dust && st.land != null && lv === 'voll' && typeof Particles !== 'undefined') {
      setTimeout(() => { if (el.dataset.anim === name && el.isConnected) Particles.at(el, 'dust', 4, { at: 'feet' }); }, Math.round(st.land * st.dur / st.n));
    }
    if (!loop) el._kkT = setTimeout(() => { if (el.dataset.anim === name) idle(el); done(); }, Math.round(total) + 30);
    return () => { if (el.dataset.anim === name) idle(el); };
  }
  function list() {
    const out = [];
    if (typeof SpriteAnim === 'undefined') return out;
    for (const f of SpriteAnim.figs()) for (const n of SpriteAnim.names(f)) out.push(f + '.' + n);
    return out;
  }
  /* Vorwärmen: Die Filmstreifen „idle“ und „talk“ entstehen sonst erst beim ersten Gebrauch (Canvas + toDataURL),
     mitten im Aufbau eines Bildschirms oder im ersten Frame der Sprechblase. Nach dem Laden rechnet sie der Leerlauf
     vor, ein Streifen pro Schritt (Safari ohne requestIdleCallback: kurze Pausen dazwischen). */
  let warmed = false;
  function warm() {
    if (typeof SpriteAnim === 'undefined' || typeof Sprites === 'undefined' || !Sprites.strip) return;
    const first = ['prof', 'karo', 'einstein', 'zweistein'];
    const figs = SpriteAnim.figs().sort((a, b) => (first.indexOf(b) + 1 ? 1 : 0) - (first.indexOf(a) + 1 ? 1 : 0));
    const todo = [];
    for (const f of figs) for (const n of ['idle', 'talk']) if (SpriteAnim.anim(f, n)) todo.push([f, n]);
    const ric = typeof requestIdleCallback === 'function' ? fn => requestIdleCallback(fn, { timeout: 2000 }) : fn => setTimeout(() => fn({ timeRemaining: () => 0 }), 60);
    const step = dl => {   // höchstens ~12 ms Arbeit am Stück, auch wenn der Leerlauf mehr anbietet (langsame Geräte)
      const t0 = performance.now();
      do { const t = todo.shift(); if (!t) { warmed = true; return; } try { Sprites.strip(t[0], t[1]); } catch (e) { /* egal */ } } while (todo.length && dl.timeRemaining() > 8 && performance.now() - t0 < 12);
      ric(step);
    };
    ric(step);
  }
  if (typeof window !== 'undefined' && window.addEventListener) window.addEventListener('load', () => setTimeout(warm, 1500));
  return { play, has, stop: idle, idle, list, split, warm, get warmed() { return warmed; } };
})();

/* ---------------- Partikel: eine Canvas-Ebene ohne Zeiger, ohne Glättung ----------------
   Koordinaten in Viewport-Pixeln. Ein Sprite-Pixel = U CSS-Pixel. Frames aus SpriteAnim 'pt' (Gruppe items),
   laufen von Geburt bis Tod einmal durch (cycle: fps → in Schleife, z. B. Konfetti). */
const Particles = (() => {
  const U = 2, MAX = 320;
  const ps = [];
  const types = {};
  const fcache = new Map();
  let cv = null, cx = null, W = 0, H = 0, dpr = 1, unsub = null, amb = null, calmOn = false, ambAcc = 0, wired = false;
  const lv = () => Motion.level();
  const rnd = (a, b) => a + Math.random() * (b - a);
  const COLORS = ['#2a46c9', '#d8343a', '#ffd43b', '#55b04f', '#7d9bf2', '#ff7a1a'];

  function layer() {
    if (cv && cv.isConnected) return true;
    if (typeof document === 'undefined' || !document.body) return false;
    cv = document.createElement('canvas');
    cv.id = 'px-layer'; cv.setAttribute('aria-hidden', 'true');
    document.body.append(cv);
    cx = cv.getContext('2d');
    size();
    if (!wired) { wired = true; window.addEventListener('resize', () => { if (cv) size(); }); }
    return true;
  }
  function size() {
    dpr = 1; // Pixel-Partikel (2 CSS-px je Sprite-Pixel) brauchen keine höhere Auflösung; pixelated skaliert scharf hoch
    W = innerWidth; H = innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    if (cx) cx.imageSmoothingEnabled = false;
  }
  /** Frame-Bild eines Partikel-Typs (gecacht, optional mit Farbe für 'r') */
  function frameImg(type, i, color) {
    const key = type + '|' + i + '|' + (color || '');
    if (fcache.has(key)) return fcache.get(key);
    const a = typeof SpriteAnim !== 'undefined' ? SpriteAnim.anim('pt', type) : null;
    let c = null;
    if (a) {
      const rows = a.frames[Math.min(i, a.frames.length - 1)];
      const [w, h] = Pix.size(rows);
      c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d'), pal = Object.assign({}, PAL, color ? { r: color } : {});
      rows.forEach((r, y) => { for (let x = 0; x < r.length; x++) { const ch = r[x]; if (ch !== '.' && pal[ch]) { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } } });
    }
    fcache.set(key, c);
    return c;
  }
  const nFrames = type => { const a = typeof SpriteAnim !== 'undefined' ? SpriteAnim.anim('pt', type) : null; return a ? a.frames.length : 0; };
  /** ganzzahliges Quadrat (für eigene draw-Funktionen) */
  function px(ctx, x, y, color, s = 1) { ctx.fillStyle = color; ctx.fillRect(Math.round(x), Math.round(y), U * s, U * s); }

  /* Eingebaute Typen: spawn setzt Bewegung, step = Standardphysik, Zeichnen über Frames (Ersatz: Quadrat) */
  const radial = (p, o, v0, v1) => { const a = o.dir != null ? o.dir + rnd(-(o.spread || .6), o.spread || .6) : rnd(0, Math.PI * 2), v = rnd(v0, v1) * (o.speed || 1); p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v; };
  const BUILTIN = {
    dust:     { spawn(p, o) { p.vx = rnd(-45, 45); p.vy = rnd(-40, -12); p.g = 50; p.life = rnd(.35, .5); p.drag = 4; p.c = '#c0c7d6'; } },
    spark:    { spawn(p, o) { radial(p, o, 110, 230); p.g = 260; p.life = rnd(.3, .45); p.drag = 2; p.c = '#ffd43b'; } },
    ink:      { spawn(p, o) { radial(p, o, 60, 150); p.g = 420; p.life = rnd(.35, .5); p.drag = 1; p.c = '#1a1c33'; } },
    stars:    { spawn(p, o) { radial(p, o, 40, 130); p.g = -15; p.life = rnd(.55, .9); p.drag = 2.5; p.c = '#ffd43b'; } },
    smoke:    { spawn(p, o) { p.vx = rnd(-18, 18); p.vy = rnd(-60, -25); p.g = -15; p.life = rnd(.7, 1.05); p.drag = 1.5; p.c = '#9aa3b5'; } },
    confetti: { cycle: 12, spawn(p, o) { radial(p, o, 160, 360); p.vy -= 200; p.g = 620; p.life = rnd(.9, 1.3); p.drag = 1.2; p.color = o.color || (o.colors || COLORS)[Math.floor(Math.random() * (o.colors || COLORS).length)]; p.c = p.color; } },
    chain:    { cycle: 12, spawn(p, o) { radial(p, o, 100, 210); p.vy -= 80; p.g = 700; p.life = rnd(.5, .7); p.drag = .8; p.c = '#5d6577'; } },
    note:     { spawn(p, o) { p.vx = rnd(-20, 20); p.vy = rnd(-75, -45); p.g = 0; p.life = rnd(.9, 1.2); p.drag = .5; p.c = '#2a46c9'; p.wob = rnd(0, 6); } }
  };
  function stepStd(p, dt) {
    p.vy += (p.g || 0) * dt;
    const k = Math.max(0, 1 - (p.drag || 0) * dt);
    p.vx *= k; p.vy *= k;
    p.x += p.vx * dt + (p.wob != null ? Math.sin(p.t * 7 + p.wob) * 12 * dt : 0);
    p.y += p.vy * dt;
    return p.t < p.life;
  }
  function drawStd(ctx, p, k) {
    const def = BUILTIN[p.type] || types[p.type] || {};
    const n = nFrames(p.type);
    if (n) {
      const i = def.cycle ? Math.floor(p.t * def.cycle) % n : Math.min(n - 1, Math.floor(k * n));
      const img = frameImg(p.type, i, p.color);
      if (img) { ctx.drawImage(img, Math.round(p.x - img.width * U / 2), Math.round(p.y - img.height * U / 2), img.width * U, img.height * U); return; }
    }
    px(ctx, p.x - U, p.y - U, p.c || '#9aa3b5', 1 + (k < .5 ? 1 : 0));
  }

  function tick(dt) {
    if (!cv || !cv.isConnected) { ps.length = 0; unsub = null; return false; }
    const frozen = typeof Ticker !== 'undefined' && Ticker.frozen;
    if (amb && !frozen && lv() !== 'aus') {
      const rate = (amb.rate || 3) * (calmOn ? .25 : 1) * (lv() === 'dezent' ? .5 : 1);
      ambAcc += rate * dt;
      while (ambAcc >= 1 && ps.length < MAX) { ambAcc -= 1; spawn(rnd(0, W), rnd(0, H), amb.type, { ambient: true }); }
    }
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.clearRect(0, 0, W, H);
    cx.imageSmoothingEnabled = false;
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i];
      if (!frozen) {
        p.t += dt;
        const def = types[p.type];
        const alive = def && def.step ? def.step(p, dt) !== false && p.t < p.life : stepStd(p, dt);
        if (!alive || p.y > H + 40 || p.x < -40 || p.x > W + 40) { ps.splice(i, 1); continue; }
      }
      const k = Math.min(1, p.t / p.life);
      const def = types[p.type];
      if (def && def.draw) def.draw(cx, p, k); else drawStd(cx, p, k);
    }
    if (!ps.length && !amb) { cx.clearRect(0, 0, W, H); unsub = null; return false; }
    return true;
  }
  function wake() { if (!unsub && typeof Ticker !== 'undefined') unsub = Ticker.add(tick); }
  function spawn(x, y, type, o = {}) {
    const p = { type, x, y, vx: 0, vy: 0, t: 0, life: o.life || 1, g: 0, drag: 0 };
    const def = types[type] || BUILTIN[type];
    if (def && def.spawn) def.spawn(p, o);
    if (o.life) p.life = o.life;
    ps.push(p);
    return p;
  }
  /** n Partikel des Typs an (x, y) (Viewport-Pixel); dezent = halbe Menge, aus = keine */
  function burst(x, y, type, n = 8, o = {}) {
    const L = lv();
    if (L === 'aus' || !Number.isFinite(x) || !Number.isFinite(y) || !layer()) return 0;
    if (L === 'dezent') n = Math.ceil(n / 2);
    n = Math.max(0, Math.min(n, MAX - ps.length));
    for (let i = 0; i < n; i++) spawn(x, y, type, o);
    if (n) wake();
    return n;
  }
  /** Mitte eines Elements (o.at = 'feet': unten Mitte, 'top': oben Mitte) */
  function at(el, type, n = 8, o = {}) {
    if (!el || !el.getBoundingClientRect) return 0;
    const r = el.getBoundingClientRect();
    if (!r.width && !r.height) return 0;
    const y = o.at === 'feet' ? r.bottom - 2 : o.at === 'top' ? r.top : r.top + r.height / 2;
    return burst(r.left + r.width / 2, y, type, n, o);
  }
  function define(type, def) { types[type] = def || {}; }
  function ambient(type, o = {}) {
    amb = type && lv() !== 'aus' ? { type, rate: o.rate || 3 } : null;
    ambAcc = 0;
    if (amb && layer()) wake();
  }
  function calm(on) { calmOn = !!on; }
  /** Bildschirmwechsel: Ambient aus, ruhig aus (laufende Bursts dürfen auslaufen) */
  function reset() { amb = null; calmOn = false; }
  /** Ebene und Frame-Bilder im Leerlauf vorbereiten: Sonst kostet der erste Burst (Konfetti!) einen Ruckler */
  function warm() {
    if (lv() === 'aus' || !layer()) return;
    for (const t of ['dust', 'spark', 'stars', 'ink', 'smoke', 'note']) for (let i = 0; i < nFrames(t); i++) frameImg(t, i);
    for (const c of COLORS) for (let i = 0; i < nFrames('confetti'); i++) frameImg('confetti', i, c);
  }
  if (typeof window !== 'undefined' && typeof document !== 'undefined' && window.addEventListener) {
    // ≈ 2 ms (CPU ×4: 8 ms), fällt in den ersten Seitenaufbau, wo es niemand merkt
    setTimeout(() => { try { warm(); } catch (e) { console.error(e); } }, 0);
  }
  /* Welt-Ambient: Welten melden ihren Typ an (worlds.wN = { type, rate }), der Kern schaltet ihn je Bildschirm.
     Lesebildschirme (Welt-Übersicht, Comic, Spickzettel) fast still, Schularbeit ohne (Prüfungsruhe). */
  const worlds = {};
  if (typeof Router !== 'undefined' && Router.after) Router.after.push(raw => {
    const m = /^(w\d+)(?:-([a-z]+))?$/.exec(raw || '');
    const a = m && worlds[m[1]];
    if (!a || !a.type || m[2] === 'boss') return;
    ambient(a.type, { rate: a.rate || 3 });
    calm(!m[2] || m[2] === 'comic' || m[2] === 'spick');
  });
  return { burst, at, define, ambient, calm, reset, warm, worlds, px, U, get count() { return ps.length; }, get ambientType() { return amb ? amb.type : null; } };
})();

/* ---------------- Übergänge ----------------
   Transition.run(kind, fn, { x, y }) deckt den Bildschirm in groben Pixeln zu, ruft fn bei voller Deckung
   und deckt wieder auf. Gesamt ≤ 350 ms, Ebene ohne Zeiger (Eingaben gehen durch). dezent → fade, aus → sofort. */
const Transition = (() => {
  const CELL = 8, COVER = 150, HOLD = 30, REVEAL = 170;
  let cur = null;
  const KINDS = ['iris', 'mosaic', 'checker', 'wipe', 'fade'];
  function paperColor() {
    let c = '#f7f4ea';
    try { c = getComputedStyle(document.body).backgroundColor || c; } catch (e) { /* Standard */ }
    const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c);
    return m ? [+m[1], +m[2], +m[3]] : [247, 244, 234];
  }
  /** Schwelle je Zelle (0…1): Zelle ist bei Fortschritt p gedeckt, wenn thr < p */
  function thresholds(kind, cols, rows, cxCell, cyCell) {
    const t = new Float32Array(cols * rows);
    const maxR = Math.max(Math.hypot(cxCell, cyCell), Math.hypot(cols - cxCell, cyCell), Math.hypot(cxCell, rows - cyCell), Math.hypot(cols - cxCell, rows - cyCell)) || 1;
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      let v;
      if (kind === 'iris') v = 1 - Math.hypot(x + .5 - cxCell, y + .5 - cyCell) / maxR;       // außen zuerst, die Figur zuletzt
      else if (kind === 'mosaic') v = Math.random();
      else if (kind === 'checker') { const B = 4, bx = Math.floor(x / B), by = Math.floor(y / B), lx = x % B - (B - 1) / 2, ly = y % B - (B - 1) / 2; v = ((bx + by) % 2) * .45 + (Math.abs(lx) + Math.abs(ly)) / (B - 1) * .5; }
      else v = (x / cols * .6 + y / rows * .4) * .92 + Math.random() * .08;                     // wipe: schräge Treppe
      t[y * cols + x] = Math.min(.999, Math.max(0, v));
    }
    return t;
  }
  function run(kind, fn, { x, y } = {}) {
    const L = Motion.level();
    if (cur) cur.finish();
    if (L === 'aus' || typeof document === 'undefined' || !document.body) { try { fn && fn(); } catch (e) { console.error(e); } return Promise.resolve(); }
    if (L === 'dezent' || !KINDS.includes(kind)) kind = L === 'dezent' ? 'fade' : 'wipe';
    if (typeof Sound !== 'undefined') Sound.play('swoosh', { kind });
    const W = innerWidth, H = innerHeight, cols = Math.ceil(W / CELL), rows = Math.ceil(H / CELL);
    const cv = document.createElement('canvas');
    cv.className = 'tr-layer'; cv.setAttribute('aria-hidden', 'true');
    cv.width = cols; cv.height = rows;
    document.body.append(cv);
    const g = cv.getContext('2d');
    const img = g.createImageData(cols, rows), buf = new Uint32Array(img.data.buffer);
    const [r, gg, b] = paperColor();
    const solid = (255 << 24) | (b << 16) | (gg << 8) | r;   // little-endian RGBA
    const px0 = x == null ? W / 2 : x, py0 = y == null ? H / 2 : y;
    const thr = kind === 'fade' ? null : thresholds(kind, cols, rows, px0 / CELL, py0 / CELL);
    let t = 0, called = false, unsub = null, resolve;
    const p = new Promise(res => { resolve = res; });
    const paint = cov => {
      if (!thr) { buf.fill(solid); g.putImageData(img, 0, 0); cv.style.opacity = String(cov); return; }
      for (let i = 0; i < buf.length; i++) buf[i] = thr[i] < cov ? solid : 0;
      g.putImageData(img, 0, 0);
    };
    const call = () => { if (called) return; called = true; try { fn && fn(); } catch (e) { console.error(e); } };
    const finish = () => { if (!cur || cur.cv !== cv) return; call(); if (unsub) unsub(); cv.remove(); cur = null; delete document.documentElement.dataset.tr; resolve(); };
    cur = { cv, finish };
    document.documentElement.dataset.tr = kind;   // CSS: kein zusätzliches Umblättern unter dem Übergang
    paint(0);
    unsub = Ticker.add(dt => {
      t += dt * 1000;
      if (t < COVER) { paint(t / COVER); return; }
      if (!called) { paint(1); call(); return; }                        // fn in einem eigenen Bild, damit der neue Bildschirm steht
      const k = (t - COVER - HOLD) / REVEAL;
      if (k <= 0) return;
      if (k >= 1) { unsub = null; finish(); return false; }
      paint(1 - k);
    });
    return p;
  }
  return { run, KINDS, get busy() { return !!cur; } };
})();
