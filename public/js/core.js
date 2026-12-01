'use strict';
/* =====================================================================
   Karo & Kosmos – Kern: Version, Speicher, Welten-Registry, Router,
   Formel-Renderer, Sound. Welten hängen sich über registerWorld()/
   registerMode() ein und dürfen sich gegenseitig nicht berühren.
   ===================================================================== */

const APP = {
  name: 'Karo & Kosmos',
  version: '1.4.0',
  date: '02.12.2026'
};

const CHANGELOG = [
  {
    v: '1.4.0', date: '02.12.2026', items: [
      '**Welt 4 komplett:** Verknüpfung relativistischer Effekte – Garagen-Paradoxon, Sternreise und Zwillingsparadoxon. Einstein bleibt auf der Erde, Zweistein reist.',
      'Neun Modi: Comic „Zweistein reist, Einstein wartet“, Rezept-Trainer, Garagen-Paradoxon, Raumschiff-Reise, Zwillings-Reise, Paradox-Gericht, Fehlerjagd, Boss „Generalprobe Relativität“ (Welt 1–4) und Spickzettel.',
      'Das **Rezept** für Verknüpfungsaufgaben zieht sich durch alle Modi; der Rezept-Trainer prüft jeden Schritt einzeln, mit Zufallszahlen.',
      'Garage mit Umschalter Garagen- / Autosystem, Tor-Uhren, E1/E2 mit Zeitstempeln und Aufgabe $v_{min}$. Sternreise mit beiden Sichten nebeneinander und der Auflösung $3{,}6 + 6{,}4 = 10$.',
      'Zwillings-Reise mit Altersanzeigen, animiertem Gleichzeitigkeitssprung, Reglern für Entfernung und $v$ sowie Geburtstagsgrüße-Zähler (Teaser für Welt 5).',
      'Garage und Raumschiff sind als **Standardbeispiel** gekennzeichnet (keine Buchseiten im Projekt).',
      'Drei neue Formelheft-Einträge: Reise, Altersunterschied der Zwillinge, Gleichzeitigkeitssprung (Bonus).'
    ]
  },
  {
    v: '1.2.0', date: '02.12.2026', items: [
      '**Welt 2 komplett:** γ-Faktor, Zeitdilatation und Längenkontraktion – mit beiden Schreibweisen aus der Mitschrift und der Brücke über die Eigenzeit.',
      'Zehn Modi: Comic „Zweistein hat’s eilig“, Lichtuhr-Simulator, γ-Werkstatt, Herleitungs-Puzzle, Myon-Mission, Eigenzeit-Detektiv, Zuglänge messen, Fehlerjagd, Boss und Spickzettel.',
      'Lichtuhr mit Regler bis 0,999 c, Tick-Zählern, Dreieck d/s/e und Umschalter Sicht RS1 / RS2.',
      'Myonen aus 10 km: klassisch, Erdsystem und Myonsystem im direkten Vergleich.',
      'Vier neue Formelheft-Einträge: γ, v aus γ, Zeitdilatation, Längenkontraktion.',
      'Fehlerjagd mit den Stolperfallen der Mitschrift (d = e² − s², IMG_45849) und saubere Trennung von gravitativer Zeitdilatation.'
    ]
  },
  {
    v: '1.1.1', date: '02.12.2026', items: [
      'Sync-Zettel zeigt kein überflüssiges „null“ mehr an.'
    ]
  },
  {
    v: '1.1.0', date: '02.12.2026', items: [
      'Umzug auf eigene Seite (Cloudflare) mit Login nur für den Sync: PC und Handy haben denselben Stand. Spielen geht weiter ohne Login.',
      'Sync führt Fortschritt zusammen statt zu überschreiben (Sterne, geschaffte Modi, Teilschritte, Entwürfe).',
      '„Frag Claude“: in jedem Modus und nach jeder falschen Antwort, mit fertigem Kontext zur Aufgabe.',
      'Kein Wischen mehr zum Blättern (nur Knöpfe und Pfeiltasten). Sortierer und Schularbeit merken sich den Zwischenstand.',
      'App-Symbol zum Ablegen auf dem Startbildschirm.'
    ]
  },
  {
    v: '1.0.0', date: '01.12.2026', items: [
      'Hauptmenü als Schulheft-Weltkarte mit 9 Welten (Welt 1 spielbar, 2–9 „in Arbeit“).',
      'Welt 1 komplett: Comic, Boot-Rennen, Interferometer-Labor (Aufbau, Spiegel, Drehung), Herleitungs-Puzzle, Postulate-Sortierer, Schularbeit (Boss) und Spickzettel.',
      '„Mein Formelheft“: Formeln werden mit den Modi freigeschaltet.',
      'Fortschritt (Sterne, Modi) wird lokal gespeichert; das Spiel läuft auch ohne Speicher.',
      'Tag- und Nachtpapier, Ton (standardmäßig aus).'
    ]
  }
];

/* ---------------- Kleine Helfer ---------------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

/** DOM-Baustein: h('div', {class:'x', onclick:fn}, kind1, 'text', ...) */
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  if (attrs) {
    for (const [k, v] of Object.entries(attrs)) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k === 'html') el.innerHTML = v;
      else if (k === 'text') el.textContent = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (v === true) el.setAttribute(k, '');
      else el.setAttribute(k, v);
    }
  }
  for (const kid of kids.flat()) {
    if (kid == null || kid === false) continue;
    el.append(kid instanceof Node ? kid : document.createTextNode(String(kid)));
  }
  return el;
}
/** HTML-String → Element (erstes Element) */
function frag(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Zahl deutsch formatieren: 0,4 · 1 234,5 */
function fmt(x, digits = 2) {
  if (x === Infinity) return '∞';
  if (!Number.isFinite(x)) return '–';
  return x.toLocaleString('de-AT', { maximumFractionDigits: digits, minimumFractionDigits: 0 });
}
function fmtFix(x, digits = 2) {
  if (!Number.isFinite(x)) return x === Infinity ? '∞' : '–';
  return x.toLocaleString('de-AT', { maximumFractionDigits: digits, minimumFractionDigits: digits });
}

/** Eingaben wie „0,4“, „1.1e-7“, „1,1·10^-7“, „3165 nm“ lesen. Gibt NaN zurück, wenn nichts Sinnvolles drinsteht. */
function parseNum(str) {
  if (str == null) return NaN;
  let s = String(str).trim().toLowerCase();
  s = s.replace(/[\s  ]/g, '').replace(/[−–]/g, '-');
  s = s.replace(/[a-zµ]+$/i, m => (m === 'e' ? m : ''));          // Einheit hinten weg
  s = s.replace(/(\d),(\d)/g, '$1.$2').replace(/,/g, '.');
  s = s.replace(/[·x*×]10\^?\(?(-?\d+)\)?/, 'e$1');
  s = s.replace(/^10\^\(?(-?\d+)\)?$/, '1e$1');
  if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/.test(s)) return NaN;
  return parseFloat(s);
}

/* ---------------- Speicher (localStorage, immer in try/catch) ---------------- */
const Store = (() => {
  const KEY = 'karoKosmos.v1';
  let data = null;
  let available = true;

  const isObj = v => v !== null && typeof v === 'object' && !Array.isArray(v);
  const fpOf = d => JSON.stringify([d.modes, d.parts, d.drafts]);
  let lastFp = '';

  function fresh() { return { modes: {}, parts: {}, drafts: {}, resetAt: 0, updatedAt: 0, settings: { sound: false, theme: 'auto' }, sync: { email: null, pendingReset: false } }; }

  function load() {
    let raw = null;
    try { raw = window.localStorage.getItem(KEY); } catch (e) { available = false; }
    try { data = raw ? JSON.parse(raw) : fresh(); } catch (e) { data = fresh(); }
    if (!isObj(data)) data = fresh();
    const f = fresh();
    for (const k of ['modes', 'parts', 'drafts', 'settings', 'sync']) if (!isObj(data[k])) data[k] = f[k];
    data.settings = Object.assign(f.settings, data.settings);
    data.sync = Object.assign(f.sync, data.sync);
    data.resetAt = +data.resetAt || 0;
    data.updatedAt = +data.updatedAt || 0;
    lastFp = fpOf(data);
    return data;
  }
  /** Speichert lokal. Echte Fortschritts-Änderungen setzen updatedAt und stoßen den Sync an. */
  function save(fromSync) {
    const f = fpOf(data), changed = f !== lastFp;
    if (changed) { lastFp = f; if (!fromSync) data.updatedAt = Date.now(); }
    let ok = true;
    try { window.localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { available = false; ok = false; }
    if (changed && !fromSync && typeof Sync !== 'undefined') Sync.changed();
    return ok;
  }
  /** Fortschritt löschen; Einstellungen und Login-Info bleiben (gelten pro Gerät). */
  function reset() {
    const keep = { settings: data.settings, sync: data.sync };
    data = Object.assign(fresh(), keep);
    data.resetAt = data.updatedAt = Date.now();
    lastFp = fpOf(data);
    try { window.localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) { available = false; }
  }
  return {
    get data() { return data || load(); },
    load, save, reset,
    get available() { return available; }
  };
})();

const Progress = {
  key: (w, m) => `${w}/${m}`,
  mode(w, m) { return Store.data.modes[this.key(w, m)] || { done: false, stars: 0 }; },
  isDone(w, m) { return !!this.mode(w, m).done; },
  /** Modus abschließen. Gibt zurück, ob neu und welche Formeln neu frei sind. */
  complete(w, m, stars) {
    const k = this.key(w, m);
    const before = Store.data.modes[k] || { done: false, stars: 0 };
    const formulasBefore = unlockedFormulaIds();
    const rec = { done: true, stars: Math.max(before.stars || 0, stars || 0), last: Date.now() };
    Store.data.modes[k] = rec;
    Store.save();
    const after = unlockedFormulaIds();
    const fresh = [...after].filter(id => !formulasBefore.has(id));
    return { firstTime: !before.done, improved: rec.stars > (before.stars || 0), stars: rec.stars, newFormulas: fresh };
  },
  part(w, m, p) { return !!(Store.data.parts[this.key(w, m)] || {})[p]; },
  setPart(w, m, p, val = true) {
    const k = this.key(w, m);
    Store.data.parts[k] = Object.assign({}, Store.data.parts[k], { [p]: val });
    Store.save();
  },
  worldStars(wid) {
    const w = WORLDS[wid];
    if (!w || !w.modes) return { got: 0, max: 0 };
    let got = 0, max = 0;
    for (const m of w.modes) {
      if (!m.stars) continue;
      max += 3;
      got += this.mode(wid, m.id).stars || 0;
    }
    return { got, max };
  },
  draft(id, val) {
    const d = Store.data.drafts[id];
    if (val === undefined) return d && typeof d === 'object' ? (d.v || '') : (d || '');
    Store.data.drafts[id] = { v: val, t: Date.now() };
    Store.save();
  }
};

/* ---------------- Welten-Registry ---------------- */
const WORLD_INDEX = [
  { id: 'w1', num: 1, title: 'Michelson-Morley & Postulate', full: 'Michelson-Morley-Experiment & Postulate der sRT', icon: 'iW1' },
  { id: 'w2', num: 2, title: 'γ, Zeitdilatation & Längenkontraktion', full: 'Gamma-Faktor, Zeitdilatation, Längenkontraktion (mit Herleitungen)', icon: 'iW2' },
  { id: 'w3', num: 3, title: 'Relativität der Gleichzeitigkeit', full: 'Relativität der Gleichzeitigkeit', icon: 'iW3' },
  { id: 'w4', num: 4, title: 'Garage, Raumschiff & Zwillinge', full: 'Verknüpfung relativistischer Effekte: Garage, Raumschiff, Zwillingsparadoxon', icon: 'iW4' },
  { id: 'w5', num: 5, title: 'Dopplereffekt', full: 'Dopplereffekt klassisch & relativistisch, Rot- und Blauverschiebung', icon: 'iW5' },
  { id: 'w6', num: 6, title: 'Optische Verzerrung', full: 'Optische Verzerrung bei hohen Geschwindigkeiten', icon: 'iW6' },
  { id: 'w7', num: 7, title: 'Wien, HRD & Sternleben', full: 'Wien’sches Verschiebungsgesetz, Hertzsprung-Russell-Diagramm, Lebenszyklen der Sterne', icon: 'iW7' },
  { id: 'w8', num: 8, title: 'Bezugssysteme & Coriolis', full: 'Bezugssysteme, Inertialsysteme, Scheinkräfte, Corioliskraft', icon: 'iW8' },
  { id: 'w9', num: 9, title: 'Weltbilder & Kepler', full: 'Weltbilder & Kepler’sche Gesetze', icon: 'iW9' }
];

/** id → { id, title, intro, modes:[{id,title,desc,icon,stars,render,locked?}], formulas:[...] } */
const WORLDS = {};

function registerWorld(def) {
  const base = WORLD_INDEX.find(w => w.id === def.id) || {};
  WORLDS[def.id] = Object.assign({}, base, WORLDS[def.id] || {}, def);
  WORLDS[def.id].modes = def.modes || WORLDS[def.id].modes || [];
}
function registerMode(worldId, modeId, render) {
  const w = WORLDS[worldId];
  if (!w) { console.warn('Welt fehlt für Modus', worldId, modeId); return; }
  const m = w.modes.find(x => x.id === modeId);
  if (!m) { console.warn('Modus nicht deklariert', worldId, modeId); return; }
  m.render = render;
}
function isWorldPlayable(id) { return !!(WORLDS[id] && WORLDS[id].modes && WORLDS[id].modes.some(m => m.render)); }

function allFormulas() {
  const out = [];
  for (const wi of WORLD_INDEX) {
    const w = WORLDS[wi.id];
    if (w && w.formulas) for (const f of w.formulas) out.push(Object.assign({ world: wi.id }, f));
  }
  return out;
}
function unlockedFormulaIds() {
  const s = new Set();
  for (const f of allFormulas()) if (Progress.isDone(f.world, f.unlock)) s.add(f.id);
  return s;
}

/* ---------------- Formel-Renderer (Mini-TeX → HTML) ----------------
   Unterstützt: \frac{a}{b}, \sqrt{x}, ^{..} ^x, _{..} _x, \text{..}, \, (schmal), \; (Abstand)
   Einzelne lateinische Buchstaben werden kursiv (Variablen), Wörter bleiben aufrecht. */
const TeX = (() => {
  const LETTER = /[A-Za-zÄÖÜäöüß]/;
  function italic(text) {
    return esc(text).replace(/(?<![A-Za-zÄÖÜäöüß&#;])([A-Za-z])(?![A-Za-zÄÖÜäöüß;])/g, '<i>$1</i>');
  }
  function parse(src) {
    let i = 0;
    function group() {
      // liest {…} oder ein einzelnes Zeichen
      if (src[i] === '{') {
        i++;
        const out = seq('}');
        i++;
        return out;
      }
      if (src[i] === '\\') return command();
      const ch = src[i++] || '';
      return LETTER.test(ch) ? italic(ch) : esc(ch);
    }
    function rawGroup() {
      if (src[i] !== '{') return '';
      let depth = 0, start = i + 1;
      for (; i < src.length; i++) {
        if (src[i] === '{') depth++;
        else if (src[i] === '}') { depth--; if (depth === 0) break; }
      }
      const s = src.slice(start, i);
      i++;
      return esc(s);
    }
    function command() {
      const m = /^\\([a-zA-Z]+|.)/.exec(src.slice(i));
      const name = m[1];
      i += m[0].length;
      if (name === 'frac') {
        const a = group(), b = group();
        return `<span class="fr"><span class="n">${a}</span><span class="d">${b}</span></span>`;
      }
      if (name === 'sqrt') {
        const a = group();
        return `<span class="sq"><svg viewBox="0 0 10 20" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12.5 L2.6 11 L5.6 19.5 L10 .4"/></svg><span class="ra">${a}</span></span>`;
      }
      if (name === 'text') return `<span class="tx">${rawGroup()}</span>`;
      if (name === ',') return '<span style="margin-left:.17em"></span>';
      if (name === ';') return '<span style="margin-left:.4em"></span>';
      if (name === '\\') return '<br>';
      return esc(name);
    }
    function seq(stop) {
      let out = '', buf = '';
      const flush = () => { if (buf) { out += italic(buf); buf = ''; } };
      while (i < src.length && src[i] !== stop) {
        const ch = src[i];
        if (ch === '\\') { flush(); out += command(); }
        else if (ch === '^') { flush(); i++; out += `<sup>${group()}</sup>`; }
        else if (ch === '_') { flush(); i++; out += `<sub>${group()}</sub>`; }
        else if (ch === '{') { flush(); out += group(); }
        else { buf += ch; i++; }
      }
      flush();
      return out;
    }
    return seq(null);
  }
  return {
    html: src => parse(String(src)),
    inline: src => `<span class="m">${parse(String(src))}</span>`,
    block: src => `<div class="fx">${parse(String(src))}</div>`
  };
})();

/** Fließtext mit $Formel$, **fett**, ==Textmarker== → HTML. Inhalte stammen aus dem Spiel selbst. */
function rich(s) {
  if (s == null) return '';
  return String(s)
    .replace(/\$\$([^$]+)\$\$/g, (_, f) => TeX.block(f))
    .replace(/\$([^$]+)\$/g, (_, f) => TeX.inline(f))
    .replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>')
    .replace(/==([^=]+)==/g, '<mark>$1</mark>');
}

/* ---------------- Ton (standardmäßig aus) ---------------- */
const Sound = (() => {
  let ctx = null;
  function ac() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  function tone(freq, t0, dur, type = 'square', vol = .05) {
    const c = ac(); if (!c) return;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, c.currentTime + t0);
    g.gain.setValueAtTime(vol, c.currentTime + t0);
    g.gain.exponentialRampToValueAtTime(.0001, c.currentTime + t0 + dur);
    o.connect(g).connect(c.destination);
    o.start(c.currentTime + t0); o.stop(c.currentTime + t0 + dur + .02);
  }
  const SFX = {
    ok() { tone(660, 0, .09); tone(990, .09, .14); },
    no() { tone(220, 0, .12, 'sawtooth', .04); tone(165, .12, .18, 'sawtooth', .04); },
    click() { tone(1200, 0, .03, 'square', .025); },
    stamp() { tone(90, 0, .12, 'triangle', .12); },
    win() { [523, 659, 784, 1046].forEach((f, k) => tone(f, k * .1, .16)); }
  };
  return {
    play(name) {
      if (!Store.data.settings.sound) return;
      try { SFX[name] && SFX[name](); } catch (e) { /* Ton ist optional */ }
    },
    unlock() { ac(); }
  };
})();

/* ---------------- Theme ---------------- */
const Theme = {
  hostValue: null,
  init() {
    this.hostValue = document.documentElement.getAttribute('data-theme');
    this.apply();
  },
  apply() {
    const t = Store.data.settings.theme;
    const root = document.documentElement;
    if (t === 'light' || t === 'dark') root.setAttribute('data-theme', t);
    else if (this.hostValue) root.setAttribute('data-theme', this.hostValue);
    else root.removeAttribute('data-theme');
  },
  set(t) { Store.data.settings.theme = t; Store.save(); this.apply(); },
  isDark() {
    const a = document.documentElement.getAttribute('data-theme');
    if (a) return a === 'dark';
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  }
};

/* ---------------- Router ---------------- */
const Router = {
  screens: {},
  cleanup: null,
  current: '',
  add(name, fn) { this.screens[name] = fn; },
  go(hash) {
    if (('#' + hash) === location.hash) this.render();
    else location.hash = hash;
  },
  render() {
    const raw = (location.hash || '').slice(1) || 'karte';
    if (this.cleanup) { try { this.cleanup(); } catch (e) { console.error(e); } this.cleanup = null; }
    Overlay.closeAll();
    if (typeof Help !== 'undefined') Help.reset();
    const app = document.getElementById('app');
    app.className = '';
    app.innerHTML = '';
    this.current = raw;
    let fn = this.screens[raw], param = null;
    const m = /^(w\d)(?:-([a-z]+))?$/.exec(raw);
    if (!fn && m) { fn = m[2] ? this.screens.mode : this.screens.world; param = { world: m[1], mode: m[2] }; }
    if (!fn) fn = this.screens.karte;
    const root = h('div', { class: 'screen-in' });
    app.append(root);
    try {
      const c = fn(root, param);
      if (typeof c === 'function') this.cleanup = c;
    } catch (e) {
      console.error(e);
      root.append(h('div', { class: 'sheet stack' }, h('h2', { text: 'Hoppla.' }), h('p', { text: 'Diese Seite konnte nicht geladen werden. Zurück zur Karte?' }), h('button', { class: 'btn', onclick: () => Router.go('karte') }, 'Zur Weltkarte')));
    }
    window.scrollTo(0, 0);
  }
};

/* ---------------- Overlay-Verwaltung (Modals) ---------------- */
const Overlay = {
  stack: [],
  open(el, { onClose } = {}) {
    const back = h('div', { class: 'modal-back', role: 'dialog', 'aria-modal': 'true' }, el);
    const close = () => {
      back.remove();
      this.stack = this.stack.filter(x => x.back !== back);
      document.removeEventListener('keydown', onKey);
      if (onClose) onClose();
    };
    const onKey = e => { if (e.key === 'Escape') close(); };
    back.addEventListener('click', e => { if (e.target === back) close(); });
    document.addEventListener('keydown', onKey);
    document.getElementById('overlay-root').append(back);
    this.stack.push({ back, close });
    const f = el.querySelector('button, [tabindex]');
    if (f) setTimeout(() => f.focus({ preventScroll: true }), 30);
    return close;
  },
  closeAll() { [...this.stack].forEach(x => x.close()); }
};

/* rAF-Schleifen, die beim Bildschirmwechsel sauber enden */
function loop(fn) {
  let id = 0, last = performance.now(), alive = true;
  const step = now => {
    if (!alive) return;
    const dt = Math.min(.05, (now - last) / 1000);
    last = now;
    fn(dt, now);
    id = requestAnimationFrame(step);
  };
  id = requestAnimationFrame(step);
  return () => { alive = false; cancelAnimationFrame(id); };
}
