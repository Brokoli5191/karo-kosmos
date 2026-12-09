'use strict';
/* =====================================================================
   Gefühl: Ton-Anbindung an die UI, Rückmeldung (Juice), Haptik.
   Alles hängt sich zentral ein (Delegation, stamp(), Router-Hooks), damit
   die Welten nichts davon wissen müssen. Nichts hier blockiert eine Eingabe.
   ===================================================================== */

/* ---------------- Haptik (Android; iOS hat kein navigator.vibrate) ---------------- */
const Haptics = {
  PATTERN: { right: 12, wrong: [30, 40, 30], star: 8, modeDone: [20, 30, 60] },
  supported() { return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'; },
  on() { return this.supported() && Store.data.settings.vibrate !== false; },
  buzz(name) {
    if (!this.on()) return;
    try { navigator.vibrate(this.PATTERN[name] || name); } catch (e) { /* egal */ }
  }
};

/* ---------------- Rückmeldung: richtig / falsch, Serien ----------------
   stamp(card, ok) ist der eine Punkt, an dem jede Antwort im Spiel bewertet wird. */
const Juice = {
  streak: 0,
  run: { miss: 0, best: 0, t0: Date.now() },   // je Bildschirm: Fehlversuche, beste Serie, Startzeit (für kk-mode-done)
  lastEl: null,           // zuletzt angetippte Antwort (Knopf, Eingabe) – Ziel für Haken/Kringel
  answer(ok, container) {
    if (ok) {
      this.streak++;
      if (this.streak > this.run.best) this.run.best = this.streak;
      Sound.play('right');
      Haptics.buzz('right');
      if (this.streak === 3 || this.streak === 5 || this.streak === 10) {
        const level = this.streak;
        Sound.play('streak', { level, when: .38 });
      }
    } else {
      this.streak = 0;
      this.run.miss++;
      Sound.play('wrong');
      Haptics.buzz('wrong');
    }
    document.dispatchEvent(new CustomEvent('kk-answer', { detail: { ok, container, el: this.pick(container, ok), streak: this.streak } }));
  },
  /** Die gewählte Antwort in der Karte: zuletzt angetippt, sonst die markierte Option, sonst das Eingabefeld */
  pick(container, ok) {
    if (!container) return null;
    const l = this.lastEl;
    if (l && l.isConnected && container.contains(l) && l !== container) return l.closest('.opt, button, input, textarea, .sort-item, [data-drop], .gap') || l;
    return $(ok ? '.opt.right' : '.opt.wrong:last-of-type', container) || $('input.num-in', container) || null;
  }
};

/* ---------------- Ton-Anbindung an die Bedienung ---------------- */
(() => {
  if (typeof document === 'undefined') return;
  const isToggle = b => b.matches('.chip, .tab, [role="tab"], [role="switch"], [aria-pressed]');
  // Knöpfe: Capture-Phase, damit der Tick vor dem eigentlichen Klang kommt; Doppelungen fängt die 60-ms-Drossel ab
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('button, a[href], [role="button"]');
    if (!b || b.disabled) return;
    if (b.classList.contains('why-btn')) return; // eigener Klang (Rascheln)
    if (b.closest('.comic-nav')) return;          // Umblättern kommt vom neuen Bild
    if (/^\s*(Tipp|Hinweis)/.test(b.textContent)) { Sound.play('bell'); return; }
    if (b.matches('.ask-btn, .q-ask-btn, .ask-top')) { Sound.play('envelope'); return; }
    if (/Lösung(sweg)? zeigen/.test(b.textContent)) { Sound.play('page'); return; } // neutral, keine Belohnung
    Sound.play(isToggle(b) ? 'pen' : 'tap');
  }, true);
  // Gewählte Antwort merken (für Haken und Kringel)
  const mark = e => { const t = e.target; if (t && t.closest) Juice.lastEl = t.closest('.opt, button, input, textarea, .sort-item, .gap, [data-drop]') || t; };
  document.addEventListener('pointerdown', mark, true);
  document.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') mark(e); }, true);
  // Regler: leise Rasterticks (20 Raster), Tonhöhe folgt dem Wert. Texteingabe: leises Kratzen, gedrosselt.
  let typeT = 0, rangeDrag = false;
  document.addEventListener('input', e => {
    const t = e.target;
    if (!t || !t.matches) return;
    if (t.matches('input[type="range"]')) {
      if (t.dataset.tick === 'off') return; // Regler mit eigenem Messklang (z. B. Lichtuhr): kein Rastertick darüber
      const min = +t.min || 0, max = t.max === '' ? 100 : +t.max, v = +t.value;
      const f = max > min ? (v - min) / (max - min) : 0;
      const cell = Math.round(f * 20), now = performance.now();
      // Ziehen: 20 Raster. Tastatur (Pfeil, Bild auf/ab): jeder Schritt hörbar, sonst bliebe ein feiner Regler stumm
      if (cell !== t._kkCell || (e.isTrusted && !rangeDrag && now - (t._kkT || 0) > 45)) { t._kkCell = cell; t._kkT = now; Sound.play('tick', { pitch: .75 + .75 * f }); }
    } else if (t.matches('input[type="text"], input:not([type]), textarea')) {
      const now = performance.now();
      if (now - typeT > 90) { typeT = now; Sound.play('scratch', { vol: .6 }); }
    }
  }, true);
  // Regler federn: Griff wird beim Anfassen etwas größer und federt beim Loslassen zurück (CSS-Variable --th, Übergang in ui.css)
  document.addEventListener('pointerdown', e => {
    const t = e.target;
    if (!t || !t.matches || !t.matches('input[type="range"]') || t.disabled) return;
    t.style.setProperty('--th', '1.2'); rangeDrag = true;
    const up = () => { rangeDrag = false; t.style.removeProperty('--th'); document.removeEventListener('pointerup', up, true); document.removeEventListener('pointercancel', up, true); };
    document.addEventListener('pointerup', up, true);
    document.addEventListener('pointercancel', up, true);
  }, true);
  // Bildschirmwechsel: vor- oder zurückblättern (nicht direkt nach „Heft aufschlagen“)
  let depth = 0;
  Router.after.push(() => {
    const d = Router.stack.length;
    if (!Sound.recent('book', .4)) Sound.play(d < depth ? 'pageBack' : 'page');
    depth = d;
    Juice.streak = 0;
    Juice.run = { miss: 0, best: 0, t0: Date.now() };
  });
  // Comic: neues Bild = Umblättern (vor/zurück verschieden)
  const app = document.getElementById('app');
  if (app && window.MutationObserver) {
    new MutationObserver(list => {
      for (const m of list) for (const n of m.addedNodes) {
        if (n.nodeType !== 1 || !n.classList.contains('panel')) continue;
        if (n.classList.contains('in-r')) Sound.play('page');
        else if (n.classList.contains('in-l')) Sound.play('pageBack');
      }
    }).observe(app, { childList: true, subtree: true });
  }
  // Dialoge rascheln beim Auf- und Zumachen
  const open0 = Overlay.open;
  Overlay.open = function (el, o = {}) {
    Sound.play('rustleOpen');
    const onClose = o.onClose;
    return open0.call(this, el, Object.assign({}, o, { onClose: () => { Sound.play('rustleClose'); if (onClose) onClose(); } }));
  };
})();

/* ---------------- Ton-Knopf (Kopfzeile) und erste Frage ---------------- */
function soundBtn() {
  const b = h('button', { class: 'btn small icon snd-top', type: 'button' });
  const draw = () => {
    const on = Sound.on;
    b.innerHTML = Sprites.img(on ? 'speaker' : 'speakerOff', 2);
    b.setAttribute('aria-label', on ? 'Ton ausschalten' : 'Ton einschalten');
    b.dataset.zettel = on ? 'Ton: an' : 'Ton: aus'; b.removeAttribute('title');
    b.setAttribute('aria-pressed', String(on));
  };
  b.addEventListener('click', () => { Sound.setEnabled(!Sound.on); if (Sound.on) Sound.play('pen', { force: true }); });
  b._draw = draw;   // ein globaler kk-sound-Hörer zeichnet alle Knöpfe neu (früher: ein Hörer je Topbar, nie entfernt)
  draw();
  return b;
}
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('kk-sound', () => $$('.snd-top').forEach(b => b._draw && b._draw()));

/* Musik-Knopf (Kopfzeile, neben dem Lautsprecher): Noten-Sprite, schaltet nur die Hintergrundmusik */
function musicBtn() {
  if (typeof Music === 'undefined') return null;
  const b = h('button', { class: 'btn small icon mus-top', type: 'button' });
  const draw = () => {
    const on = Music.enabled;
    b.innerHTML = Sprites.img(on ? 'note' : 'noteOff', 2);
    b.setAttribute('aria-label', on ? 'Musik ausschalten' : 'Musik einschalten');
    b.dataset.zettel = on ? 'Musik: an' : 'Musik: aus'; b.removeAttribute('title');
    b.setAttribute('aria-pressed', String(on));
  };
  b.addEventListener('click', () => Music.setEnabled(!Music.enabled));
  b._draw = draw;
  draw();
  return b;
}
if (typeof document !== 'undefined' && document.addEventListener) document.addEventListener('kk-music', () => $$('.mus-top').forEach(b => b._draw && b._draw()));

/** Kleiner Zettel beim ersten Start: „Ton? Musik?“ (gilt pro Gerät, wird nicht synchronisiert). Jede Zeile verschwindet mit ihrer Antwort. */
const askAnswered = () => Sound.asked && (typeof Music === 'undefined' || Store.data.settings.musicAsked);
function askSoundOnce() {
  if (askAnswered() || $('.snd-ask')) return;
  const close = () => { box.classList.add('out'); setTimeout(() => box.remove(), 220); };
  const row = (icon, q, pick, need) => {
    if (!need) return null;
    const r = h('div', { class: 'ask-row' },
      h('span', { html: Sprites.img(icon, 2) }),
      h('span', { class: 'q' }, q),
      h('button', { class: 'btn small primary', type: 'button', onclick: () => { pick(true); r.remove(); if (askAnswered()) close(); } }, 'An'),
      h('button', { class: 'btn small', type: 'button', onclick: () => { pick(false); r.remove(); if (askAnswered()) close(); } }, 'Aus'));
    return r;
  };
  const box = h('div', { class: 'snd-ask note tape', role: 'dialog', 'aria-label': 'Ton und Musik' },
    row('speaker', 'Mit Ton spielen?', on => { Sound.setEnabled(on); if (on) Sound.play('right', { force: true }); }, !Sound.asked),
    row('note', 'Musik dazu?', on => Music.setEnabled(on), typeof Music !== 'undefined' && !Store.data.settings.musicAsked));
  document.body.append(box);
}
['kk-sound', 'kk-music'].forEach(ev => document.addEventListener(ev, () => { const a = $('.snd-ask'); if (a && askAnswered()) a.remove(); }));

/* =====================================================================
   Visuelle Effekte. Regeln: ein Effekt ≤ 600 ms, Effektebene ohne Zeiger
   (pointer-events: none), animiert werden nur transform und opacity,
   Filter nur auf statische Umrisse, jede rAF-Schleife endet von selbst
   und spätestens beim Bildschirmwechsel.
   Stufen: voll · dezent (ohne Bewegung, nur Ein-/Ausblenden) · aus.
   ===================================================================== */
const Fx = {
  stops: new Set(),
  reduced() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); },
  /** 'voll' | 'dezent' | 'aus' – „auto“ heißt: aus, wenn das Gerät weniger Bewegung wünscht (dezent hat noch Partikel) */
  level() {
    const v = Store.data.settings.fx;
    if (v === 'voll' || v === 'dezent' || v === 'aus') return v;
    return this.reduced() ? 'aus' : 'voll';
  },
  full() { return this.level() === 'voll'; },
  on() { return this.level() !== 'aus'; },
  apply() { const d = document.documentElement; if (d && d.dataset) d.dataset.fx = this.level(); },
  /** Ebene in Seitenkoordinaten (scrollt mit dem Inhalt) */
  layer() {
    let l = document.getElementById('fx-layer');
    if (!l) { l = h('div', { id: 'fx-layer', 'aria-hidden': 'true' }); document.body.append(l); }
    return l;
  },
  /** Element für ms in die Ebene setzen und danach entfernen */
  put(el, ms = 600) { this.layer().append(el); setTimeout(() => el.remove(), ms); return el; },
  box(el) { const r = el.getBoundingClientRect(); return { x: r.left + scrollX, y: r.top + scrollY, w: r.width, h: r.height, r }; },
  /** CSS-Klasse für die Dauer einer Animation setzen */
  /** Klasse kurz setzen (CSS-Animation). Ohne erzwungenes Layout: void offsetWidth kostete beim Wackeln
      nach dem Urkunden-Aufbau ein volles Layout der Seite (bis 43 ms bei CPU ×4). Läuft die Klasse noch,
      startet sie neu, sobald der Browser ein Bild ohne sie gezeichnet hat (zwei Frames). */
  pulse(el, cls, ms = 400) {
    if (!el) return;
    const T = this._pulseT || (this._pulseT = new WeakMap());
    let m = T.get(el); if (!m) T.set(el, m = {});
    clearTimeout(m[cls]);
    const on = () => { el.classList.add(cls); m[cls] = setTimeout(() => el.classList.remove(cls), ms); };
    if (!el.classList.contains(cls)) return on();
    el.classList.remove(cls);
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(() => requestAnimationFrame(on));
    else { void el.offsetWidth; on(); }
  },
  /** rAF-Schleife mit Höchstdauer; endet auch beim Bildschirmwechsel */
  run(fn, maxMs = 600) {
    let t = 0, stop = null;
    stop = loop(dt => { t += dt * 1000; if (fn(Math.min(1, t / maxMs), dt) === false || t >= maxMs) end(); });
    const end = () => { if (!stop) return; stop(); stop = null; this.stops.delete(end); };
    this.stops.add(end);
    return end;
  },
  stopAll() { for (const s of [...this.stops]) s(); },

  /* ---- Richtig: blauer Haken, Strich für Strich, um die gewählte Antwort ---- */
  check(el) {
    if (!el || !this.on()) return;
    const b = this.box(el), s = Math.min(34, Math.max(22, b.h * .8));
    const svg = frag(`<svg class="fx-check${this.full() ? '' : ' soft'}" width="${s}" height="${s}" viewBox="0 0 24 24"><path pathLength="1" d="M4 13 L10 19 L21 5"/></svg>`);
    Object.assign(svg.style, { left: (b.x + b.w - s * .9) + 'px', top: (b.y + (b.h - s) / 2) + 'px' });
    this.put(svg, 600);
  },
  /* ---- Falsch: roter Kuli-Kringel um die Antwort, Karte wackelt, Radiergummi-Krümel ---- */
  miss(el, card) {
    if (!this.on()) return;
    if (el) {
      const b = this.box(el), pad = 6;
      const w = b.w + 2 * pad, hh = b.h + 2 * pad;
      const svg = frag(`<svg class="fx-ring${this.full() ? '' : ' soft'}" width="${w}" height="${hh}" viewBox="0 0 ${w} ${hh}"><path pathLength="1" d="M${w * .52} ${3} C${w - 2} ${2}, ${w - 1} ${hh - 3}, ${w * .5} ${hh - 2} C${3} ${hh - 1}, ${1} ${4}, ${w * .56} ${6}"/></svg>`);
      Object.assign(svg.style, { left: (b.x - pad) + 'px', top: (b.y - pad) + 'px' });
      this.put(svg, 600);
      if (this.full()) for (let i = 0; i < 6; i++) {
        const c = h('i', { class: 'fx-crumb' });
        Object.assign(c.style, { left: (b.x + b.w * (.2 + Math.random() * .6)) + 'px', top: (b.y + b.h - 4) + 'px', '--dx': ((Math.random() - .5) * 40).toFixed(0) + 'px', '--rot': ((Math.random() - .5) * 200).toFixed(0) + 'deg', animationDelay: (Math.random() * 80).toFixed(0) + 'ms' });
        this.put(c, 600);
      }
    }
    if (card && this.full()) this.pulse(card, 'fx-shake', 320);
  },
  /* ---- Serie: Notizzettel „3er-Serie!“ klebt sich mit Klebeband an den Rand ---- */
  streak(n) {
    if (!this.on()) return;
    const old = $('.fx-streak'); if (old) old.remove();
    const el = h('div', { class: 'fx-streak note tape' + (this.full() ? '' : ' soft'), role: 'status' }, `${n}er-Serie!`);
    document.body.append(el);
    setTimeout(() => el.classList.add('out'), 1700);
    setTimeout(() => el.remove(), 2050);
  },
  /* ---- Tintenspritzer am Stempel (Squash & Stretch macht das CSS) ---- */
  splat(stampEl) {
    if (!stampEl || !this.full()) return;
    const b = this.box(stampEl);
    for (let i = 0; i < 7; i++) {
      const a = Math.random() * Math.PI * 2, d = 18 + Math.random() * 22;
      const dot = h('i', { class: 'fx-ink' + (stampEl.classList.contains('no') ? ' red' : '') });
      Object.assign(dot.style, { left: (b.x + b.w / 2) + 'px', top: (b.y + b.h / 2) + 'px', '--dx': (Math.cos(a) * (b.w / 2 + d)).toFixed(0) + 'px', '--dy': (Math.sin(a) * (b.h / 2 + d * .6)).toFixed(0) + 'px', '--s': (.5 + Math.random()).toFixed(2), animationDelay: '120ms' });
      this.put(dot, 600);
    }
  },
  /* ---- Sterne fliegen einzeln von der Aufgabe in die Sternanzeige ---- */
  flyStar(from, toEl, delayMs, onLand) {
    const land = () => { if (onLand) onLand(); };
    if (!this.full() || !toEl) { setTimeout(land, delayMs); return; }
    setTimeout(() => {
      if (!toEl.isConnected) return land();
      const t = this.box(toEl);
      const img = frag(Sprites.img('star', 4));
      const st = h('div', { class: 'fx-star' }, img);
      const sx = from ? from.x : scrollX + innerWidth / 2, sy = from ? from.y : scrollY + innerHeight * .75;
      Object.assign(st.style, { left: sx - 16 + 'px', top: sy - 16 + 'px', '--dx': (t.x + t.w / 2 - sx) + 'px', '--dy': (t.y + t.h / 2 - sy) + 'px' });
      this.put(st, 460);
      setTimeout(land, 420);
    }, delayMs);
  },
  /* ---- Konfetti aus Papierschnipseln und Pixel-Sternen: ≤ 120 Teilchen, ≤ 600 ms ---- */
  confetti() {
    if (!this.full()) return;
    // 2.0: Pixel-Konfetti auf der dauerhaften Partikel-Ebene (kein neues Vollbild-Canvas je Aufruf → kein Ruckler beim Start)
    if (typeof Particles !== 'undefined') {
      const x = innerWidth / 2, y = innerHeight * .42;
      if (Particles.burst(x, y, 'confetti', innerWidth < 500 ? 48 : 72, { life: .6 })) { Particles.burst(x, y, 'stars', 8, { life: .6 }); return; }
    }
    const cv = h('canvas', { class: 'confetti' });
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = innerWidth, H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    document.body.append(cv);
    const ctx = cv.getContext('2d');
    const cols = ['#2a46c9', '#d8343a', '#ffd43b', '#55b04f', '#7d9bf2', '#fff6d8'];
    const star = Sprites.canvas('star');
    const N = Math.min(120, W < 500 ? 70 : 110);
    const ps = Array.from({ length: N }, (_, i) => ({
      x: W / 2 + (Math.random() - .5) * 140, y: H * .42,
      vx: (Math.random() - .5) * 900, vy: -Math.random() * 700 - 250,
      r: Math.random() * 6, vr: (Math.random() - .5) * 14,
      w: 6 + Math.random() * 6, h: 3 + Math.random() * 4,
      c: cols[i % cols.length], star: i % 7 === 0
    }));
    this.run((k, dt) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.globalAlpha = k < .7 ? 1 : 1 - (k - .7) / .3;
      for (const p of ps) {
        p.vy += 1500 * dt; p.vx *= .985; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
        if (p.star && star) { ctx.imageSmoothingEnabled = false; ctx.drawImage(star, Math.round(p.x), Math.round(p.y), 14, 14); continue; }
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.scale(1, Math.cos(p.r * 1.7)); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore();
      }
    }, 600);
    setTimeout(() => cv.remove(), 650);
  },
  /* ---- Erster Abschluss: die Formeln des Modus schreiben sich ins Heft (Wischblende mit Stiftspitze) + Glitzern ---- */
  writeIn(el, delayMs = 0) {
    if (!el || !this.on()) return;
    el.classList.add('fx-write', this.full() ? 'go' : 'soft');
    el.style.setProperty('--d', delayMs + 'ms');
    if (!this.full()) return;
    setTimeout(() => {
      if (!el.isConnected) return;
      const b = this.box(el);
      for (let i = 0; i < 8; i++) {
        const g = h('i', { class: 'fx-glint' });
        Object.assign(g.style, { left: (b.x + Math.random() * b.w) + 'px', top: (b.y + Math.random() * b.h) + 'px', animationDelay: (Math.random() * 250).toFixed(0) + 'ms' });
        this.put(g, 600);
      }
    }, delayMs + 350);
  },
  /* ---- Graphitspur am Regler ---- */
  graphite(inp) {
    if (!this.on()) return;
    const b = this.box(inp);
    const min = +inp.min || 0, max = inp.max === '' ? 100 : +inp.max;
    const f = max > min ? (+inp.value - min) / (max - min) : 0;
    const x = b.x + 15 + f * (b.w - 30);
    const d = h('i', { class: 'fx-graphite' });
    Object.assign(d.style, { left: x + 'px', top: (b.y + b.h / 2) + 'px' });
    this.put(d, 600);
  },

  /* ---- 2.0: Wackeln, Hit-Stop, Hochzählen, Themen-Feier ---- */
  /** Bildschirm wackelt in ganzen Pixeln (nur Stufe voll) */
  shake(px = 2, ms = 150) {
    if (!this.full()) return;
    const app = document.getElementById('app'); if (!app) return;
    const p = Math.round(px), q = Math.round(px * .5);
    // Web Animation statt Custom Properties auf #app: --shake vererbt sich und zwang bei jedem Wackeln
    // den Style der ganzen Seite neu (bis 58 ms bei CPU ×4 nach dem Urkunden-Stempel)
    if (typeof app.animate === 'function') {
      if (this._shakeA) this._shakeA.cancel();
      const k = (x, y) => ({ translate: `${x}px ${y}px`, easing: 'step-end' });
      this._shakeA = app.animate([k(0, 0), k(p, 0), k(-p, q), k(q, -q), k(-q, 0), { translate: '0px 0px' }], { duration: Math.round(ms) });
      return;
    }
    app.style.setProperty('--shake', p + 'px');
    app.style.setProperty('--shake-ms', Math.round(ms) + 'ms');
    this.pulse(app, 'kk-shake', ms + 20);
  },
  /** Kurzes Einfrieren von Sprites und Partikeln (nie Eingaben), nur Stufe voll */
  hitStop(ms = 60) {
    if (!this.full()) return Promise.resolve();
    const d = document.documentElement;
    Ticker.freeze(ms);
    d.classList.add('kk-hitstop');
    clearTimeout(this._hsT);
    return new Promise(res => { this._hsT = setTimeout(() => { d.classList.remove('kk-hitstop'); res(); }, ms); });
  },
  /** Zahl zählt hoch (mit leisem Tick je Schritt); fmt formatiert den Wert. Bei „aus“ sofort. */
  countUp(el, from, to, { ms = 600, fmt = v => String(Math.round(v)), tick = true } = {}) {
    if (!el) return Promise.resolve();
    const L = this.level();
    if (L === 'aus' || from === to) { el.textContent = fmt(to); return Promise.resolve(); }
    const dur = L === 'dezent' ? ms / 2 : ms;
    let t = 0, last = null;
    el.textContent = fmt(from);
    return new Promise(res => {
      const stop = Ticker.add(dt => {
        if (!el.isConnected) { res(); return false; }
        t += dt * 1000;
        const k = Math.min(1, t / dur), e = 1 - Math.pow(1 - k, 3);
        const v = from + (to - from) * e, txt = fmt(v);
        if (txt !== last) { el.textContent = txt; if (tick && last != null) Sound.play('countTick', { pitch: .8 + .6 * k }); last = txt; }
        if (k >= 1) { el.textContent = fmt(to); res(); return false; }
      });
      this.stops.add(() => { stop(); el.textContent = fmt(to); res(); });
    });
  },
  /** Feuerwerk (Schularbeit Sehr gut, Urkunde): einige Raketen nacheinander, Panorama je Position */
  fireworks(n = 5) {
    if (!this.on() || typeof Particles === 'undefined') return;
    const k = this.full() ? n : Math.ceil(n / 2);
    for (let i = 0; i < k; i++) {
      const id = setTimeout(() => {
        this.stops.delete(stop);
        const x = innerWidth * (.18 + .64 * Math.random()), y = innerHeight * (.14 + .26 * Math.random());
        Particles.burst(x, y, 'stars', 12);
        Particles.burst(x, y, 'spark', 14);
        Sound.play('firework', { pan: Math.max(-1, Math.min(1, x / innerWidth * 2 - 1)) * .7 });
      }, i * 340);
      const stop = () => clearTimeout(id);
      this.stops.add(stop);
    }
  },
  /** Themen-Feier der Welt (je Welt registriert in Fx.celebrations.wN = (x, y) => …), sonst Sterne und Funken */
  celebrations: {},
  celebrate(worldId, x, y) {
    if (!this.on() || typeof Particles === 'undefined') return;
    if (x == null) { x = innerWidth / 2; y = innerHeight * .42; }
    const f = this.celebrations[worldId];
    if (typeof f === 'function') { try { f(x, y); return; } catch (e) { console.error(e); } }
    Particles.burst(x, y, 'stars', 14);
    Particles.burst(x, y, 'spark', 10);
  }
};

/* ---------------- Figuren: Atmen (idle, reines CSS), Blinzeln, Reaktionen, Antippen ----------------
   Betrifft jedes <img data-fig> in Sprechblasen, Welt-Übersichten und Comics. Mit Frame-Animationen (Anim)
   spielen die Figuren blink/jump/trip/…, ohne fällt alles auf die Mienen-Sprites (prof_happy …) zurück. */
const Figures = {
  MOODS: ['neutral', 'happy', 'ponder', 'amazed', 'thumbs'],
  /** Sprüche beim Antippen; Welten ergänzen: Figures.lines.w7resi = ['…'] */
  lines: {
    prof: ['Hoppla, kitzlig!', 'Ich bin ganz Ohr.', 'Licht ist immer gleich schnell. Ich leider nicht.', 'Noch eine Aufgabe?', 'E = mc², aber nur in Ruhe.', 'Mein Kaffee ist relativ kalt.', 'Psst: Im Formelheft steht alles.', 'Ich zähle mit. Bis jetzt: viele.'],
    einstein: ['Phantasie ist wichtiger als Wissen.', 'Gleichzeitig? Kommt drauf an!', 'Zweistein? Nie gehört.', 'Mach es so einfach wie möglich – aber nicht einfacher.'],
    karo: ['Los geht’s!', 'Welche Welt als Nächstes?', 'Karopapier ist mein Lieblingspapier.'],
    michelson: ['Die Streifen bewegen sich nicht!', 'Noch einmal justieren …'],
    morley: ['Null. Wieder null.', 'Das Quecksilber trägt den Stein.'],
    _: ['Hallo!', 'Na?', 'Ich hab zu tun!', 'Weiter geht’s!']
  },
  pokes: 0,
  fig(img) { return img && img.dataset ? img.dataset.fig : ''; },
  src(img, mood) {
    let over = null;
    try { over = img.dataset.over ? JSON.parse(img.dataset.over) : null; } catch (e) { over = null; }
    const i = Sprites.info(mood === 'neutral' ? img.dataset.fig : img.dataset.fig + '_' + mood, over);
    return i && i.url;
  },
  /** Figuren ohne Mienen-Sprites (Karo, Nebenfiguren) spielen stattdessen eine passende Animation */
  MOOD_ANIM: { happy: ['cheer', 'jump'], thumbs: ['cheer', 'jump'], amazed: ['amazed'], ponder: ['ponder'], blink: ['blink'] },
  show(img, mood) {
    if (mood === 'neutral') { Anim.idle(img); img.dataset.mood = 'neutral'; return; }
    const f = this.fig(img);
    const hasMood = typeof SPR !== 'undefined' && !!SPR[f + '_' + mood];
    if (!hasMood) {
      const a = (this.MOOD_ANIM[mood] || []).find(n => Anim.has(f + '.' + n));
      if (a && img.dataset.anim !== a) { img.dataset.mood = 'neutral'; Anim.play(img, f + '.' + a); }
      return;
    }
    const u = this.src(img, mood);
    if (!u) return;
    if (img.dataset.anim) Anim.stop(img);
    img.style.animation = 'none';
    if (img.getAttribute('src') !== u) img.setAttribute('src', u);
    img.dataset.mood = mood;
  },
  /** Miene für ms setzen, danach zurück zu neutral (idle) */
  set(img, mood, ms = 2000) {
    clearTimeout(img._moodT);
    this.show(img, mood);
    if (mood !== 'neutral') img._moodT = setTimeout(() => this.show(img, 'neutral'), ms);
  },
  /** Frame-Animation, falls vorhanden; sonst Miene */
  act(img, anim, fallbackMood, ms = 1600) {
    const f = this.fig(img);
    if (f && Anim.has(f + '.' + anim)) { clearTimeout(img._moodT); img.dataset.mood = 'neutral'; Anim.play(img, f + '.' + anim); return true; }
    if (fallbackMood) this.set(img, fallbackMood, ms);
    return false;
  },
  visible() {
    return $$('img[data-fig]').filter(im => { const r = im.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight; });
  },
  react(mood, ms = 2000) { if (Fx.on()) this.visible().forEach((im, k) => setTimeout(() => this.set(im, mood, ms), k * 90)); },
  /** Jubel (cheer, sonst Sprung, sonst Daumen) für bis zu drei sichtbare Figuren */
  cheer() {
    if (!Fx.on()) return;
    this.visible().slice(0, 3).forEach((im, k) => setTimeout(() => this.act(im, Anim.has(this.fig(im) + '.cheer') ? 'cheer' : 'jump', 'thumbs'), k * 90));
  },
  /** Reaktion auf eine Antwort: richtig = Lächeln, Serie = Sprung/Jubel, falsch = freundliches Stolpern */
  answer(ok, streak) {
    if (!Fx.on()) return;
    this.visible().slice(0, 3).forEach((im, k) => setTimeout(() => {
      if (!ok) this.act(im, 'trip', 'ponder');
      else if (streak >= 3 && (streak === 3 || streak === 5 || streak % 5 === 0)) this.act(im, Anim.has(this.fig(im) + '.cheer') ? 'cheer' : 'jump', 'thumbs');
      else this.set(im, 'happy', 1400);
    }, k * 90));
  },
  /** Antippen: zufällige Animation und ein kurzer Spruch */
  poke(img) {
    const f = this.fig(img);
    if (!f || !Fx.on()) return;
    const anims = ['jump', 'wave', 'amazed', 'ponder', 'trip', 'cheer'].filter(a => Anim.has(f + '.' + a));
    const pick = anims[Math.floor(Math.random() * anims.length)];
    if (pick) this.act(img, pick); else this.set(img, 'amazed', 1200);
    Sound.play('poke', { el: img });
    const pool = this.lines[f] || this.lines._;
    const line = pool[Math.floor(Math.random() * pool.length)];
    const old = img._pokeTip; if (old) old.remove();
    const b = Fx.box(img);
    const tip = h('div', { class: 'poke-tip', role: 'status' }, line);
    Object.assign(tip.style, { left: Math.round(b.x + b.w / 2) + 'px', top: Math.round(b.y - 6) + 'px' });
    img._pokeTip = Fx.put(tip, 1900);
    if (f === 'prof' && !img.dataset.over) {
      this.pokes++;
      if (this.pokes >= 10 && typeof Erfolge !== 'undefined') Erfolge.unlock('kitzlig');
    }
  },
  /** ein Takt: fällige Figuren blinzeln (nur in Ruhe) */
  tick(now) {
    if (!Fx.on()) return;
    for (const im of this.visible()) {
      if (!im._blink) { im._blink = now + 3000 + Math.random() * 3000; continue; }
      if (now < im._blink) continue;
      im._blink = now + 3000 + Math.random() * 3000;
      if ((im.dataset.mood || 'neutral') !== 'neutral' || im.dataset.anim) continue;
      const f = this.fig(im);
      if (Anim.has(f + '.blink')) { Anim.play(im, f + '.blink'); continue; }
      this.show(im, 'blink');
      setTimeout(() => { if (im.dataset.mood === 'blink') this.show(im, 'neutral'); }, 140);
    }
  }
};

/* Anbindung: Rückmeldungen, Bildschirmwechsel, Regler, Drag & Drop */
(() => {
  if (typeof document === 'undefined') return;
  Fx.apply();
  document.addEventListener('kk-answer', e => {
    const { ok, container, el, streak } = e.detail;
    const st = container && $$('.stamp:not(.stay)', container).slice(-1)[0];
    if (ok) { Fx.check(el && el !== container ? el : null); Fx.splat(st); if (streak === 3 || streak === 5 || streak === 10) setTimeout(() => Fx.streak(streak), 380); }
    else Fx.miss(el && el !== container ? el : null, container);
    Figures.answer(ok, streak);
  });
  // Antippen von Figuren (Sprechblasen, Comics, Karte): Animation + Spruch
  document.addEventListener('click', e => {
    const im = e.target && e.target.closest && e.target.closest('img[data-fig]');
    if (im && !im.closest('button, a, .opt, [data-drop]')) Figures.poke(im);
  });
  // Blinzeltakt: ein Intervall für alle Figuren, ruht bei verstecktem Tab
  if (typeof setInterval === 'function') setInterval(() => { if (!document.hidden) Figures.tick(performance.now()); }, 250);
  let gT = 0;
  document.addEventListener('input', e => {
    const t = e.target;
    if (!t || !t.matches || !t.matches('input[type="range"]')) return;
    const now = performance.now();
    if (now - gT > 45) { gT = now; Fx.graphite(t); }
  }, true);
})();


/* ---------------- Pixel-Mauszeiger ----------------
   Nur bei feinem Zeiger (Maus, Trackpad). Pfeil für alles, Bleistift über Antippbarem.
   Gezeichnet aus der Palette, doppelt so groß wie ein Sprite-Pixel; Hotspot = Spitze.
   CSS liest --cursor-default / --cursor-pointer (Fallback: Systemzeiger). */
(() => {
  if (typeof document === 'undefined' || !window.matchMedia || !window.matchMedia('(pointer: fine)').matches) return;
  const arrow = [
    'k.........', 'kk........', 'kwk.......', 'kwwk......', 'kwwwk.....', 'kwwwwk....', 'kwwwwwk...', 'kwwwwwwk..',
    'kwwwwwwwk.', 'kwwwwwkkkk', 'kwwkwwk...', 'kwk.kwwk..', 'kk..kwwk..', 'k....kwwk.', '.....kwwk.', '......kk..'
  ];
  // Bleistift diagonal: Spitze oben links, Graphit, Holz, Lack, Zwinge, Radiergummi
  const pencil = Array.from({ length: 13 }, (_, y) => Array.from({ length: 13 }, (_, x) => {
    const d = x - y, s = x + y;
    if (Math.abs(d) > 2 || s > 22) return '.';
    if (s <= 1 || Math.abs(d) === 2 || s >= 21) return 'k';
    if (s <= 3) return 'q';
    if (s <= 6) return 'S';
    if (s >= 18) return 'r';
    if (s >= 16) return 'g';
    return d > 0 ? 'Y' : 'y';
  }).join(''));
  const url = (rows, u = 2) => {
    const cv = document.createElement('canvas');
    cv.width = rows[0].length * u; cv.height = rows.length * u;
    const c = cv.getContext('2d');
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.' && PAL[ch]) { c.fillStyle = PAL[ch]; c.fillRect(x * u, y * u, u, u); } }));
    try { return cv.toDataURL(); } catch (e) { return ''; }
  };
  const a = url(arrow), p = url(pencil);
  if (!a || !p) return;
  const st = document.documentElement.style;
  st.setProperty('--cursor-default', `url(${a}) 1 1, auto`);
  st.setProperty('--cursor-pointer', `url(${p}) 1 1, pointer`);
})();
