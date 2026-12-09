'use strict';
/* =====================================================================
   Bildschirme: Weltkarte, Welt-Übersicht, Modus-Rahmen, Formelheft, Info
   ===================================================================== */

/** „Sync pausiert bis 01:00“ in lokaler Zeit, „morgen“ wenn das Ende nicht mehr heute ist */
function syncPausedText(until, now = Date.now()) {
  if (!until) return 'Sync pausiert';
  const d = new Date(until), today = new Date(now);
  const hm = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  const tomorrow = d.toDateString() !== today.toDateString();
  return `Sync pausiert bis ${tomorrow ? 'morgen ' : ''}${hm}`;
}

/* Status-Zettel für den Sync */
function syncStatusEl(withLogout = false) {
  const el = h('div', { class: 'note sync-note', role: 'status' });
  const draw = () => {
    el.innerHTML = '';
    const s = Sync.state, mail = Sync.email;
    if (s === 'synced') {
      el.append(h('span', {}, 'Synchronisiert · ', h('b', {}, mail || '')));
      if (withLogout) el.append(h('button', { class: 'btn small', onclick: () => Sync.logout() }, 'Abmelden'));
    }
    else if (s === 'offline') {
      el.append(h('span', {}, 'Offline – wird später synchronisiert'));
      if (withLogout) el.append(h('button', { class: 'btn small', onclick: () => Sync.logout() }, 'Abmelden'));
    }
    else if (s === 'paused') {
      // Server-Schreiblimit erreicht: Fortschritt bleibt auf dem Gerät, danach wird einmal hochgeladen
      el.append(h('span', {}, syncPausedText(Sync.pausedUntil)));
      if (withLogout) el.append(h('button', { class: 'btn small', onclick: () => Sync.logout() }, 'Abmelden'));
    }
    else if (s === 'check') el.append(h('span', { class: 'muted' }, h('i', { class: 'px-planet small', 'aria-hidden': 'true' }), 'Sync wird geprüft …'));
    else el.append(h('span', {}, 'Nicht angemeldet'), h('button', { class: 'btn small', onclick: () => Sync.login() }, 'Anmelden'));
  };
  draw();
  el.off = Sync.on(draw);
  return el;
}

/* ---------------- Weltkarte (Schulheft-Doppelseite) ---------------- */
Router.add('karte', root => {
  document.getElementById('app').classList.add('wide');
  const s = Store.data.settings;

  const themeBtn = h('button', { class: 'btn small' }, Theme.isDark() ? 'Tagpapier' : 'Nachtpapier');
  themeBtn.addEventListener('click', () => {
    Theme.set(Theme.isDark() ? 'light' : 'dark');
    themeBtn.textContent = Theme.isDark() ? 'Tagpapier' : 'Nachtpapier';
  });

  const head = h('div', { class: 'map-head' },
    h('div', { class: 'logo-wrap' },
      h('h1', { class: 'logo' }, h('span', { class: 'l1' }, 'KARO'), h('span', { class: 'amp' }, '&'), h('span', { class: 'l2' }, 'KOSMOS')),
      h('p', { class: 'muted sub' }, 'Mein Physik-Lernheft für die Schularbeit')
    ),
    h('div', { class: 'row tools' }, musicBtn(), soundBtn(), themeBtn),
    // Schnellstart: „heute nur 5 Minuten“ = direkt eine Blitzrunde aus Welt 10
    isWorldPlayable('w10') && WORLDS.w10.modes.some(m => m.id === 'blitz' && m.render) ? h('div', { class: 'row map-quick' },
      h('button', { class: 'btn primary', type: 'button', onclick: () => { Sound.play('book'); Router.go('w10-blitz'); } },
        frag(Sprites.img('w10Blitz', 2, { alt: '' })), 'Schnell wiederholen'),
      WORLDS.w10.modes.some(m => m.id === 'zettel' && m.render) ? h('button', { class: 'btn', type: 'button', onclick: () => { Sound.play('book'); Router.go('w10-zettel'); } },
        frag(Sprites.img('w10Zettel', 2, { alt: '' })), 'Zusammenfassung') : null) : null
  );

  const curWorld = (WORLD_INDEX.find(wi => isWorldPlayable(wi.id) && !worldComplete(wi.id)) || {}).id;
  // Spielfigur Karo steht an der zuletzt besuchten Welt (sonst an der nächsten offenen) und läuft beim Antippen den Pfad entlang
  let karoAt = MapKaro.at();
  if (!karoAt || !WORLDS[karoAt]) karoAt = curWorld || 'w1';
  let walking = null;
  const nodes = WORLD_INDEX.map((wi, idx) => {
    const playable = isWorldPlayable(wi.id);
    const st = Progress.worldStars(wi.id);
    const stat = playable
      ? `<span class="wstat">${starsHTML(Math.round(st.max ? 3 * st.got / st.max : 0))}<span class="cnt">${st.got}/${st.max}</span></span>`
      : `<span class="wstat wip">${Sprites.img('lock', 2)} in Arbeit</span>`;
    const btn = h('button', { class: 'wbtn', type: 'button', 'aria-label': `Welt ${wi.num}: ${wi.full}${playable ? '' : ' (in Arbeit)'}` });
    btn.innerHTML = `
      <span class="disc">${Sprites.img(wi.icon, 3)}<span class="dnum">${wi.num}</span></span>
      <span class="wlab"><span class="wnum">Welt ${wi.num}</span><span class="wtitle">${esc(wi.title)}</span>${stat}</span>`;
    btn.addEventListener('click', () => {
      if (playable) {
        Sound.play('book');
        if (walking) { walking(); walking = null; MapKaro.set(wi.id); Router.go(wi.id); return; } // zweiter Tipp: sofort hinein
        walking = walkTo(wi.id, () => { walking = null; Router.go(wi.id); });
      } else {
        Sound.play('locked');
       
        btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake');
        toast(`Welt ${wi.num} ist noch in Arbeit.`);
      }
    });
    const disc = btn.querySelector('.disc');
    if (wi.id === karoAt) disc.append(frag(`<span class="map-karo" data-karo aria-hidden="true">${Sprites.img('karo', 2, { alt: '' })}</span>`));
    else if (wi.id === curWorld) disc.append(frag('<i class="map-pin" aria-hidden="true"></i>'));
    if (wi.id === curWorld && !Progress.worldStars(wi.id).got) disc.append(frag(`<span class="map-spark" aria-hidden="true">${Sprites.img('mpSpark', 2, { alt: '' })}</span>`));
    btn.prepend(frag(`<span class="map-ptr" aria-hidden="true">${Sprites.img('arrowNext', 2, { alt: '' })}</span>`));
    return h('li', { class: `wnode ${idx % 2 ? 'zr' : 'zl'} ${playable ? 'open' : 'locked'}${wi.id === curWorld ? ' cur' : ''}`, 'data-wid': wi.id }, btn);
  });

  const pageL = h('section', { class: 'page page-l', 'aria-label': 'Seite 1' },
    h('div', { class: 'page-h' }, h('span', { class: 'pixel' }, 'Weltkarte'), h('span', { class: 'muted' }, 'S. 1')),
    frag('<svg class="trail" aria-hidden="true"></svg>'),
    h('ol', { class: 'nodes' }, nodes.slice(0, 5))
  );
  const formelCount = allFormulas().length;
  const extras = h('div', { class: 'extras' },
    h('button', { class: 'note-btn note tape', type: 'button', onclick: () => Router.go('formelheft') },
      h('span', { class: 'pixel ink big' }, 'Mein Formelheft'),
      h('span', {}, `Alle ${formelCount} Formeln aus deinem Heft`)),
    (() => {
      const n = Fehlerheft.list().length;
      return h('button', { class: 'note-btn note tilt-l fe-note', type: 'button', onclick: () => Router.go('fehlerheft') },
        h('span', { class: 'pixel red big' }, 'Mein Fehlerheft'),
        h('span', {}, n ? `${n} ${n === 1 ? 'Aufgabe' : 'Aufgaben'} zum Wiederholen` : 'Noch leer'));
    })(),
    typeof Urkunde !== 'undefined' && Urkunde.all() ? h('button', { class: 'note-btn note tape cert-note', type: 'button', onclick: () => Urkunde.show() },
      h('span', { class: 'pixel ink big' }, 'Meine Urkunde'),
      h('span', {}, 'Schularbeit-bereit')) : null,
    typeof Erfolge !== 'undefined' ? h('button', { class: 'note-btn note orden-note', type: 'button', onclick: () => Router.go('erfolge') },
      h('span', { class: 'pixel ink big' }, 'Meine Orden'),
      h('span', {}, `${Erfolge.count()} von ${Erfolge.LIST.length} gesammelt`)) : null,
    h('button', { class: 'note-btn note tilt-r info-note', type: 'button', onclick: () => Router.go('info') },
      h('span', { class: 'pixel ink' }, `Version ${APP.version}`),
      h('span', {}, 'Changelog & Einstellungen'))
  );
  const pageR = h('section', { class: 'page page-r', 'aria-label': 'Seite 2' },
    h('div', { class: 'page-h' }, h('span', { class: 'pixel' }, 'Weltkarte'), h('span', { class: 'muted' }, 'S. 2')),
    frag('<svg class="trail" aria-hidden="true"></svg>'),
    h('ol', { class: 'nodes', start: '6' }, nodes.slice(5)),
    extras
  );
  const doodle = (cls, svg) => frag(`<svg class="doodle ${cls}" viewBox="0 0 32 32" aria-hidden="true">${svg}</svg>`);
  pageL.append(doodle('d1', '<path d="M16 16m-3 0a3 3 0 1 0 6 0a6 6 0 1 0-12 0a9 9 0 1 0 18 0a12 12 0 1 0-24 0"/>'),
    doodle('d2', '<path d="M16 3l3 9h9l-7 6 3 10-8-6-8 6 3-10-7-6h9z"/>'));
  pageR.append(doodle('d3', '<ellipse cx="16" cy="16" rx="13" ry="5"/><ellipse cx="16" cy="16" rx="13" ry="5" transform="rotate(60 16 16)"/><ellipse cx="16" cy="16" rx="13" ry="5" transform="rotate(-60 16 16)"/><circle cx="16" cy="16" r="2"/>'),
    doodle('d4', '<path d="M4 26c6-2 8-14 14-16s6 6 10 2"/><path d="M24 8l4 4-5 1"/>'));
  const spread = h('div', { class: 'spread' }, pageL, h('div', { class: 'binding', 'aria-hidden': 'true' }), pageR);

  const syncNote = syncStatusEl();
  root.append(head, syncNote, spread,
    h('p', { class: 'footer-note' }, `Karo & Kosmos · Version ${APP.version} (${APP.date}) · `, h('a', { href: '#info' }, 'Changelog')));

  if (!Store.available) root.prepend(h('div', { class: 'note', style: { marginBottom: '14px' } }, 'Hinweis: Dein Browser erlaubt hier kein Speichern. Du kannst trotzdem spielen, der Fortschritt geht aber beim Schließen verloren.'));

  const maskId = 'trail-mask-' + Date.now().toString(36);
  /* Lage relativ zur Seite in ungedrehten Seiten-Pixeln: Beim Umblättern ist die Seite noch skaliert/gedreht,
     getBoundingClientRect misst dann zu groß (Spur lief durch die Beschriftungen und über den Seitenrand) */
  const pageGeo = page => {
    const pr = page.getBoundingClientRect(), W = page.offsetWidth || pr.width, H = page.offsetHeight || pr.height;
    const kx = pr.width / W || 1, ky = pr.height / H || 1;
    return { W, H, rel: r => ({ x: (r.left - pr.left) / kx, y: (r.top - pr.top) / ky, w: r.width / kx, h: r.height / ky }) };
  };
  function drawTrails() {
    for (const page of [pageL, pageR]) {
      const svg = page.querySelector('svg.trail');
      const g = pageGeo(page), pr = { width: g.W, height: g.H };
      const pts = $$('.disc', page).map(d => { const r = g.rel(d.getBoundingClientRect()); return [r.x + r.w / 2, r.y + r.h / 2]; });
      svg.setAttribute('viewBox', `0 0 ${pr.width} ${pr.height}`);
      svg.setAttribute('width', pr.width); svg.setAttribute('height', pr.height);
      if (pts.length < 2) { svg.innerHTML = ''; continue; }
      let d = `M${pts[0][0]} ${pts[0][1]}`;
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
        const my = (y0 + y1) / 2;
        d += ` C${x0} ${my} ${x1} ${my} ${x1} ${y1}`;
      }
      // Beschriftungen aus dem Pfad ausstanzen: Sonst läuft die Punktlinie mitten durch Welt-Nummer und Titel
      const holes = $$('.wlab', page).map(l => {
        const r = g.rel(l.getBoundingClientRect());
        return `<rect x="${r.x - 6}" y="${r.y - 4}" width="${r.w + 12}" height="${r.h + 8}" rx="8" fill="#000"/>`;
      }).join('');
      const mid = maskId + (page === pageL ? '-l' : '-r'), all = `x="-40" y="-40" width="${pr.width + 80}" height="${pr.height + 80}"`;
      svg.innerHTML = `<defs><mask id="${mid}" maskUnits="userSpaceOnUse" ${all}><rect ${all} fill="#fff"/>${holes}</mask></defs>`
        + `<path d="${d}" class="trail-path" mask="url(#${mid})"/>`;
    }
  }
  requestAnimationFrame(() => {
    drawTrails();
    const wid = Fx.pendingWorld;
    if (wid) { Fx.pendingWorld = null; worldDoneFx(wid); }
    // Alle neun Welten geschafft: einmal die Urkunde (nach dem Welt-Stempel), danach liegt sie auf der Karte
    if (typeof Urkunde !== 'undefined' && Urkunde.all() && !Urkunde.seen()) {
      const t = setTimeout(() => { Fx.stops.delete(stop); if (Router.current === 'karte') Urkunde.maybe(); }, wid ? 1700 : 500);
      const stop = () => { clearTimeout(t); Fx.stops.delete(stop); };
      Fx.stops.add(stop);
    }
  });
  // Knoten-Loops (Licht flackert, Uhr tickt, Blitz …) und Glitzern am nächsten Ziel
  if (Fx.on() && typeof Anim !== 'undefined') {
    for (const wi of WORLD_INDEX) {
      const im = $(`.wnode[data-wid="${wi.id}"] .disc > img`, spread);
      if (im && Anim.has(wi.icon + '.loop')) Anim.play(im, wi.icon + '.loop', { loop: true });
    }
    for (const im of $$('.map-spark img', spread)) { const n = im.dataset.spr; if (Anim.has(n + '.loop')) Anim.play(im, n + '.loop', { loop: true }); }
  }
  /** Karo läuft über die Scheiben-Mitten (Pfad wie die Punktlinie) von Welt a nach Welt b; onEnd danach. Gibt Abbrechen zurück. */
  function walkTo(wid, onEnd, { stay = false } = {}) {
    const fromN = $(`.wnode[data-wid="${karoAt}"]`, spread), toN = $(`.wnode[data-wid="${wid}"]`, spread);
    const kEl = $('.map-karo', spread);
    const finish = () => { karoAt = wid; MapKaro.set(wid); onEnd && onEnd(); };
    const place = () => { if (kEl && toN) { kEl.classList.remove('walking'); $('.disc', toN).append(kEl); } };
    const page = fromN && fromN.closest('.page');
    if (!Fx.full() || !fromN || !toN || fromN === toN || !kEl || toN.closest('.page') !== page) { place(); finish(); return null; }
    const pr = page.getBoundingClientRect();
    const nodesOnPage = $$('.wnode', page);
    let i = nodesOnPage.indexOf(fromN), j = nodesOnPage.indexOf(toN);
    const step = i < j ? 1 : -1, pts = [];
    for (let k = i; k !== j + step; k += step) { const r = $('.disc', nodesOnPage[k]).getBoundingClientRect(); pts.push([r.left - pr.left + r.width / 2, r.top - pr.top + 14]); }
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let k = 1; k < pts.length; k++) { const [x0, y0] = pts[k - 1], [x1, y1] = pts[k], my = (y0 + y1) / 2; d += ` C${x0} ${my} ${x1} ${my} ${x1} ${y1}`; }
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    const svg = page.querySelector('svg.trail'); svg.append(path); path.style.display = 'none';
    const L = path.getTotalLength();
    const img = $('img', kEl), w = img.width, hh = img.height;
    kEl.classList.add('walking'); page.append(kEl);
    let dir = '', lastStep = 0, alive = true;
    const ms = Math.max(260, Math.min(560, L / .9));
    const stopRun = Fx.run(k => {
      if (!alive) return;
      const pt = path.getPointAtLength(L * k), ahead = path.getPointAtLength(Math.min(L, L * k + 4));
      const dx = ahead.x - pt.x, dy = ahead.y - pt.y;
      const nd = Math.abs(dx) > Math.abs(dy) * .8 ? (dx < 0 ? 'W' : 'E') : (dy < 0 ? 'N' : 'S');
      if (nd !== dir && (dx || dy)) {
        dir = nd;
        kEl.classList.toggle('flip', nd === 'W');
        const a = 'karo.' + (nd === 'W' || nd === 'E' ? 'walkE' : nd === 'N' ? 'walkN' : 'walkS');
        if (Anim.has(a)) Anim.play(img, a, { loop: true });
      }
      kEl.style.transform = `translate(${Math.round(pt.x - w / 2)}px, ${Math.round(pt.y - hh)}px)`;
      const now = k * ms;
      if (now - lastStep >= 150) {
        lastStep = now;
        Sound.play('step', { el: kEl });
        const r = kEl.getBoundingClientRect();
        if (typeof Particles !== 'undefined') Particles.burst(r.left + r.width / 2, r.bottom, 'dust', 2);
      }
      if (k >= 1) {
        alive = false; path.remove();
        if (typeof Anim !== 'undefined') Anim.stop(img);
        kEl.style.transform = ''; kEl.classList.remove('flip');
        place(); finish();
      }
    }, ms);
    return () => { alive = false; if (stopRun) stopRun(); path.remove(); place(); };
  }
  function worldDoneFx(wid) {
    const i = WORLD_INDEX.findIndex(x => x.id === wid);
    const from = $(`.wnode[data-wid="${wid}"]`, spread), next = WORLD_INDEX[i + 1];
    const to = next && $(`.wnode[data-wid="${next.id}"]`, spread);
    if (!from) return;
    const stampIt = () => {
      if (!from.isConnected) return;
      const st = h('div', { class: 'stamp stay world-stamp', 'aria-hidden': 'true' }, h('span', { class: 'stamp-ink' }, 'WELT GESCHAFFT'));
      from.style.position = 'relative'; from.append(st);
      Fx.splat(st);
      setTimeout(() => st.remove(), 2600);
    };
    const page = from.closest('.page');
    if (!to || to.closest('.page') !== page || !Fx.full()) { setTimeout(stampIt, Fx.on() ? 150 : 0); return; }
    // Teilstück der Spur zwischen den beiden Scheiben, durchgezogen nachgezeichnet
    const g = pageGeo(page);
    const c = el => { const r = g.rel($('.disc', el).getBoundingClientRect()); return [r.x + r.w / 2, r.y + r.h / 2]; };
    const [x0, y0] = c(from), [x1, y1] = c(to), my = (y0 + y1) / 2;
    const svg = page.querySelector('svg.trail');
    const seg = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    seg.setAttribute('d', `M${x0} ${y0} C${x0} ${my} ${x1} ${my} ${x1} ${y1}`);
    seg.setAttribute('class', 'trail-new'); seg.setAttribute('pathLength', '1');
    const base = svg.querySelector('.trail-path'); if (base) seg.setAttribute('mask', base.getAttribute('mask')); // Beschriftungen bleiben frei
    svg.append(seg);
    stampIt();
    // Karo wandert zur nächsten Welt (steht sie nicht schon woanders, startet sie an der geschafften)
    if (karoAt !== wid) { const k = $('.map-karo', spread); if (k) $('.disc', from).append(k); karoAt = wid; }
    setTimeout(() => { if (from.isConnected && !walking) walking = walkTo(next.id, () => { walking = null; }); }, 500);
  }
  const onR = () => drawTrails();
  window.addEventListener('resize', onR);
  document.fonts && document.fonts.ready.then(() => { if (spread.isConnected) drawTrails(); }).catch(() => {});
  // Nach dem Umblättern (Bildschirm-Übergang) noch einmal in Ruhe messen
  const onAnim = e => { if (e.target instanceof Element && e.target.contains(spread)) drawTrails(); };
  document.addEventListener('animationend', onAnim);
  return () => { window.removeEventListener('resize', onR); document.removeEventListener('animationend', onAnim); syncNote.off(); if (walking) walking(); };
});

/** Wo die Spielfigur auf der Karte steht (pro Gerät): zuletzt betretene Welt */
const MapKaro = {
  at() { try { return localStorage.getItem('kk.mapAt'); } catch (e) { return null; } },
  set(wid) { try { localStorage.setItem('kk.mapAt', wid); } catch (e) { /* ohne Speicher steht Karo an der nächsten offenen Welt */ } }
};
Router.after.push(raw => { const m = /^(w\d+)(?:-|$)/.exec(raw); if (m && MapKaro.at() !== m[1]) MapKaro.set(m[1]); });

/* ---------------- Welt-Übersicht ---------------- */
Router.add('world', (root, p) => {
  const w = WORLDS[p.world];
  if (!w || !isWorldPlayable(p.world)) {
    root.append(topbar({ title: 'Welt ' + (p.world || '').slice(1), back: 'karte', backLabel: 'Karte' }),
      h('div', { class: 'sheet stack' }, h('h2', {}, 'In Arbeit'), h('p', {}, 'Diese Welt wird gerade gebaut.')));
    return;
  }
  const st = Progress.worldStars(w.id);
  /* Sterne als Pixel-Leiste; was seit dem letzten Besuch dazukam, füllt sich mit Tick */
  const worldBar = (wid, s) => {
    if (!s.max) return null;
    let seen = {};
    try { seen = JSON.parse(localStorage.getItem('kk.barSeen') || '{}') || {}; } catch (e) { /* ohne Speicher: kein Nachfüllen */ }
    const from = Number.isFinite(seen[wid]) ? Math.min(seen[wid], s.got) : s.got;
    seen[wid] = s.got;
    try { localStorage.setItem('kk.barSeen', JSON.stringify(seen)); } catch (e) { /* egal */ }
    return pxBar(s.got, s.max, { label: 'Sterne', from, segs: Math.min(s.max, 30) });
  };
  // Welt von der Karte aus geöffnet: Titelkarte schreibt sich, das Weltmotiv springt auf, der Strich darunter zieht sich
  const stk = Router.stack, fresh = document.getElementById('app').dataset.turn === 'fwd' && stk[stk.length - 2] === 'karte';
  const wi = WORLD_INDEX.find(x => x.id === w.id);
  const mot = wi ? (wi.motif && SPR[wi.motif] ? wi.motif : wi.icon) : null;   // eigenes Weltmotiv (Welt 10), sonst das Kartenbild
  const motif = mot ? frag(Sprites.img(mot, 4, { alt: '' })) : null;
  if (motif && fresh && Fx.on() && typeof Anim !== 'undefined' && Anim.has(mot + '.loop')) setTimeout(() => motif.isConnected && Anim.play(motif, mot + '.loop', { loop: true }), 500);
  root.append(
    topbar({ title: `Welt ${w.num}`, sub: w.full, back: 'karte', backLabel: 'Karte', right: fbookBtn() }),
    h('div', { class: 'world-head stack' + (fresh ? ' wh-fresh' : '') },
      h('div', { class: 'wh-card' },
        motif ? h('span', { class: 'wh-motif' + (fresh ? ' kk-pop' : ''), style: { '--d': '220ms', '--pop-origin': '50% 100%' } }, motif) : null,
        h('div', { class: 'wh-tt' },
          h('h1', { class: 'world-title' }, w.title),
          frag(`<svg class="wh-line" viewBox="0 0 200 8" preserveAspectRatio="none" aria-hidden="true"><path class="${fresh ? 'kk-draw' : ''}" style="--d:420ms" pathLength="1" d="M2 5 C 50 2, 120 7, 198 3"/></svg>`))),
      h('div', { class: 'row wh-prog' }, h('span', { html: starsHTML(st.max ? Math.round(3 * st.got / st.max) : 0) }), worldBar(w.id, st), h('span', { class: 'muted' }, `${st.got} von ${st.max} Sternen`)),
      w.intro ? profSays(w.intro) : null,
      w.warn ? h('div', { class: 'fb bad world-warn', role: 'note' }, h('div', { class: 'fb-h' }, w.warn.title), h('div', { html: rich(w.warn.text) })) : null
    )
  );
  const list = h('ol', { class: 'mode-list' });
  // Schlösser: gesperrt rüttelt es beim Antippen; seit dem letzten Besuch frei geworden, schließt es sich einmal auf
  let lockSeen = {};
  try { lockSeen = JSON.parse(localStorage.getItem('kk.lockSeen') || '{}') || {}; } catch (e) { /* ohne Speicher: kein Aufschließen */ }
  const opens = [];
  w.modes.forEach((m, i) => {
    const pr = Progress.mode(w.id, m.id);
    const locked = m.requires && !Progress.isDone(w.id, m.requires);
    const lk = `${w.id}-${m.id}`, opening = !locked && !!m.requires && !!lockSeen[lk];
    if (locked) lockSeen[lk] = 1; else delete lockSeen[lk];
    const card = h('button', { class: `mode-card ${locked ? 'locked' : ''} ${i % 3 === 1 ? 'tape right' : ''} ${i % 3 === 2 ? 'dogear' : ''}`, type: 'button' });
    card.innerHTML = `
      <span class="ico">${Sprites.img(locked || opening ? 'lock' : m.icon, 3)}</span>
      <span class="txt">
        <span class="nr">Modus ${i + 1}</span>
        <h3>${esc(m.title)}</h3>
        <span class="desc">${rich(locked ? (m.lockedText || 'Noch gesperrt.') : m.desc)}</span>
        ${m.stars || m.mins ? `<span class="mc-foot">${m.stars ? starsHTML(pr.stars || 0) : ''}${m.mins ? `<span class="mins">ca. ${m.mins} min</span>` : ''}</span>` : ''}
      </span>
      ${pr.done ? '<span class="badge">geschafft</span>' : ''}`;
    card.addEventListener('click', () => {
      if (locked) {
        Sound.play('locked', { el: card });
        const im = card.querySelector('.ico img');
        if (im && Fx.on() && Anim.has('lock.rattle')) Anim.play(im, 'lock.rattle');
        toast(m.lockedText || 'Noch gesperrt.');
        return;
      }
        Router.go(`${w.id}-${m.id}`);
    });
    list.append(h('li', {}, card));
    if (opening) opens.push({ card, m });
  });
  try { localStorage.setItem('kk.lockSeen', JSON.stringify(lockSeen)); } catch (e) { /* egal */ }
  // Aufschließen: Schlüssel klickt, Bügel springt, das Modus-Bild poppt an seine Stelle (nie blockierend, Karte ist sofort antippbar)
  const swapIcon = (card, m) => {
    const ico = card.querySelector('.ico');
    if (!ico) return;
    ico.innerHTML = Sprites.img(m.icon, 3);
    ico.classList.remove('kk-pop'); void ico.offsetWidth; ico.classList.add('kk-pop');
    ico.style.setProperty('--pop-origin', '50% 50%');
    Sound.play('unlock', { el: card });
    if (Fx.on()) Particles.at(ico, 'spark', 8);
  };
  opens.forEach(({ card, m }, k) => {
    let t = setTimeout(() => {
      t = null; Fx.stops.delete(stop);
      if (!card.isConnected) return;
      const im = card.querySelector('.ico img');
      if (!im || !Fx.on() || !Anim.has('lock.open')) { swapIcon(card, m); return; }
      Sound.play('keyTurn', { el: card });
      Anim.play(im, 'lock.open', { onEnd: () => { if (card.isConnected) swapIcon(card, m); } });
    }, 450 + k * 550);
    const stop = () => { if (t) { clearTimeout(t); t = null; } Fx.stops.delete(stop); };
    Fx.stops.add(stop);
  });
  root.append(list,
    h('div', { class: 'row', style: { justifyContent: 'center', marginTop: '22px' } },
      h('button', { class: 'btn', onclick: () => Router.go('formelheft') }, 'Mein Formelheft'),
      h('button', { class: 'btn ghost', onclick: () => Router.go('karte') }, 'Zur Weltkarte')));
});

/* ---------------- Modus-Rahmen ---------------- */
Router.add('mode', (root, p) => {
  const w = WORLDS[p.world];
  const idx = w ? w.modes.findIndex(x => x.id === p.mode) : -1;
  const m = idx >= 0 ? w.modes[idx] : null;
  if (!m || !m.render) { Router.go(p.world || 'karte'); return; }
  const askBtn = h('button', { class: 'btn small ask-top', type: 'button', onclick: () => openAsk() }, 'Frag Claude');
  root.append(topbar({ title: m.title, sub: `Welt ${w.num} · Modus ${idx + 1}`, back: w.id, backLabel: 'Welt', right: [fbookBtn(), askBtn] }));
  if (m.requires && !Progress.isDone(w.id, m.requires)) {
    root.append(h('div', { class: 'sheet stack center' },
      h('div', { html: Sprites.img('lock', 5) }),
      h('h2', {}, 'Noch gesperrt'),
      h('p', { html: rich(m.lockedText || '') }),
      h('button', { class: 'btn primary', onclick: () => Router.go(`${w.id}-${m.requires}`) }, 'Dorthin')));
    return;
  }
  const body = h('div', { class: 'mode-body' });
  root.append(body);
  Help.reset({ world: w, mode: m });
  Help.set({ task: plain(m.desc) });
  const ctx = {
    world: w, mode: m,
    setHelp: o => Help.set(o),
    finish: (stars, msg, o = {}) => finishMode(w.id, m.id, stars, Object.assign({ msg }, o)),
    part: k => Progress.part(w.id, m.id, k),
    setPart: (k, v) => Progress.setPart(w.id, m.id, k, v),
    done: () => Progress.isDone(w.id, m.id)
  };
  if (m.id === 'boss') body.before(bossIntro(m.vs));
  return m.render(body, ctx);
});

/* ---------------- Musik je Bildschirm ----------------
   Thema: Welt wN oder Grundthema (Karte, Hefte, Info). Stimmung: Feld `music` der Moduskarte, sonst
   Comic/Spickzettel/Welt-Übersicht/Hefte ruhig, Schularbeit Prüfungsruhe, Labore/Simulatoren lebendiger, Rest normal.
   Welt von der Karte aus betreten: kurzer Signatur-Jingle aus dem Motiv des Themas. */
let musicLast = '';
Router.after.push(raw => {
  const prev = musicLast;
  musicLast = raw;
  if (typeof Music === 'undefined' || raw === 'musik') return; // music.js lädt nach screens.js
  const m = /^(w\d+)(?:-([a-z]+))?$/.exec(raw);
  Music.theme(m ? m[1] : 'karte');
  const card = m && m[2] && WORLDS[m[1]] ? WORLDS[m[1]].modes.find(x => x.id === m[2]) : null;
  Music.mood(card && card.music ? card.music
    : m && !m[2] ? 'calm'
    : !m ? (raw === 'karte' ? 'normal' : 'calm')
    : /^(comic|spick)$/.test(m[2]) ? 'calm' : m[2] === 'boss' ? 'exam'
    : card && /Labor|Simulator|Werkstatt/.test(card.title) ? 'lively' : 'normal');
  if (m && !m[2] && (prev === 'karte' || prev === '')) Music.signature(m[1]);
});

/** Schularbeit-Intro im Versus-Stil: Prof gegen Spielfigur, kurzer Trommelwirbel, Stempel. Reine Kopfzeile, die Aufgaben darunter sind sofort bedienbar. */
function bossIntro(title = 'SCHULARBEIT') {
  const lv = Fx.level();
  const band = h('div', { class: 'boss-vs', 'aria-hidden': 'true' },
    h('span', { class: 'vs-fig vs-l', html: Sprites.img('prof', 3, { alt: '' }) }),
    h('span', { class: 'vs-title pixel' }, title),
    h('span', { class: 'vs-fig vs-r', html: `<span class="vs-flip">${Sprites.img('karo', 3, { alt: '' })}</span>` }));
  if (lv !== 'aus') {
    const roll = lv === 'dezent' ? .3 : .55;
    Sound.play('drumroll', { dur: roll });
    Sound.play('stamp', { when: roll });
    const t = setTimeout(() => { if (band.isConnected && lv === 'voll') Fx.shake(2, 120); }, roll * 1000);
    Fx.stops.add(() => clearTimeout(t));
  }
  return band;
}

/* ---------------- Mein Fehlerheft ---------------- */
Router.add('fehlerheft', root => {
  const draw = () => {
    root.innerHTML = '';
    const items = Fehlerheft.list(), rep = Fehlerheft.replayable().length;
    root.append(topbar({ title: 'Mein Fehlerheft', sub: items.length ? `${items.length} ${items.length === 1 ? 'Aufgabe' : 'Aufgaben'}` : 'leer', back: 'karte', backLabel: 'Karte' }));
    if (!items.length) {
      root.append(h('div', { class: 'sheet stack' }, profSays('Dein Fehlerheft ist leer. Jede Aufgabe, die du falsch beantwortest, landet von selbst hier. Dann kannst du sie gezielt wiederholen.')));
      return;
    }
    root.append(h('div', { class: 'note crumbs', html: rich(`Hier sammeln sich deine falsch beantworteten Aufgaben. Beantwortest du eine **${Fehlerheft.NEED}-mal hintereinander auf Anhieb richtig**, wird sie gestrichen.`) }));
    if (rep) root.append(h('div', { class: 'row', style: { justifyContent: 'center', margin: '14px 0' } },
      h('button', { class: 'btn primary', onclick: () => Router.go('wiederholen') }, `Wiederholen (${Math.min(Fehlerheft.ROUND, rep)} ${Math.min(Fehlerheft.ROUND, rep) === 1 ? 'Aufgabe' : 'Aufgaben'})`)));
    for (const wi of WORLD_INDEX) {
      const mine = items.filter(e => e.w === wi.id);
      if (!mine.length) continue;
      root.append(h('section', { class: 'sheet lined stack-s fe-world' },
        h('h2', {}, `Welt ${wi.num} · ${wi.title}`),
        ...mine.map(e => {
          const { m } = Fehlerheft.modeOf(e);
          const dots = h('span', { class: 'fe-dots', 'aria-label': `${e.s || 0} von ${Fehlerheft.NEED} auf Anhieb richtig` },
            ...Array.from({ length: Fehlerheft.NEED }, (_, k) => h('i', { class: k < (e.s || 0) ? 'on' : '' })));
          const del = h('button', { class: 'btn ghost small', type: 'button' }, 'Streichen');
          del.addEventListener('click', () => { Fehlerheft.remove(e.id); Sound.play('scratch'); draw(); });
          return h('div', { class: 'fe-item' },
            h('div', { class: 'fe-mode pixel' }, (m ? m.title : 'Modus').replace(/[a-zäöüß]/g, c => c.toUpperCase())), // γ bleibt γ
            h('div', { class: 'fe-q', html: rich(e.d && e.d.q ? e.d.q : '') }),
            h('div', { class: 'fe-meta row' },
              h('span', { class: 'muted' }, `${e.n || 1}× falsch`), dots,
              e.k === 'ref' || !Fehlerheft.KINDS.includes(e.k) ? h('button', { class: 'btn small', type: 'button', onclick: () => Router.go(`${e.w}-${e.m}`) }, 'Im Modus üben') : null,
              del));
        })));
    }
  };
  draw();
});

/* Wiederholen: bis zu 10 Aufgaben aus dem Fehlerheft, gemischt, eine pro Seite */
Router.add('wiederholen', root => {
  const picked = Fehlerheft.pick();
  root.append(topbar({ title: 'Wiederholen', sub: 'aus dem Fehlerheft', back: 'fehlerheft', backLabel: 'Fehlerheft' }));
  if (!picked.length) { Router.back('fehlerheft'); return; }
  const before = new Set(Fehlerheft.list().map(e => e.id));
  const cards = [];
  const flow = qFlow({
    label: 'Aufgabe', total: picked.length,
    make: (i, done, next) => {
      const e = picked[i];
      const { w, m } = Fehlerheft.modeOf(e);
      const card = Fehlerheft.build(e, next) || h('div', { class: 'q-card' }, 'Diese Aufgabe gibt es nicht mehr.');
      cards.push(card);
      const wrap = h('div', { class: 'stack-s' }, h('div', { class: 'fe-from pixel' }, `${w ? 'Welt ' + w.num : ''}${m ? ' · ' + m.title : ''}`), card);
      return wrap;
    },
    onAll: () => {
      const first = cards.filter(c => !c._feMissed).length;
      const now = new Set(Fehlerheft.list().map(e => e.id));
      const gone = [...before].filter(id => !now.has(id)).length;
      Sound.play('modeDone'); Haptics.buzz('modeDone'); Fx.confetti();
      Figures.react('thumbs', 2000);
      const left = Fehlerheft.list().length;
      flow.el.after(h('div', { class: 'sheet stack center fe-done' },
        h('h2', { class: 'ink' }, 'Runde geschafft!'),
        h('p', {}, `${first} von ${picked.length} auf Anhieb richtig.` + (gone ? ` ${gone === 1 ? 'Eine Aufgabe ist' : gone + ' Aufgaben sind'} jetzt gestrichen.` : '')),
        h('div', { class: 'row', style: { justifyContent: 'center' } },
          Fehlerheft.replayable().length ? h('button', { class: 'btn primary', onclick: () => Router.go('wiederholen') }, 'Noch eine Runde') : null,
          h('button', { class: 'btn', onclick: () => Router.back('fehlerheft') }, left ? 'Zum Fehlerheft' : 'Fehlerheft ist leer!'))));
    }
  });
  root.append(h('div', { class: 'mode-body' }, flow.el));
});

/* ---------------- Formelheft ---------------- */
Router.add('formelheft', root => {
  const all = allFormulas();
  root.append(
    topbar({ title: 'Mein Formelheft', sub: `${all.length} Formeln`, back: 'karte', backLabel: 'Karte' }),
    h('div', { class: 'note crumbs', html: rich('Hier stehen alle Formeln, Welt für Welt, so wie in deinem Heft. Unter jeder Formel steht, in welchem Modus du sie übst. Die Striche bedeuten je nach Kapitel Verschiedenes.') })
  );
  root.append(...formelSections());
});

/**
 * Abschnitte des Formelhefts: immer alle Formeln. first: diese Welt zuerst. skipEmpty: Welten ohne Formeln weglassen.
 */
function formelSections({ first = null, skipEmpty = false } = {}) {
  const head = first ? WORLD_INDEX.filter(x => x.id === first) : [];
  const out = [];
  for (const wi of [...head, ...WORLD_INDEX.filter(x => x.id !== first)]) {
    const w = WORLDS[wi.id];
    const has = !!(w && w.formulas && w.formulas.length);
    if (!has && skipEmpty) continue;
    const sec = h('section', { class: 'fbook-sec stack' }, h('h2', { class: 'fbook-h' }, h('span', { class: 'wn' }, `Welt ${wi.num}`), ' ', wi.title));
    if (!has) {
      sec.append(h('p', { class: 'muted wip-line' }, 'in Arbeit'));
      out.push(sec);
      continue;
    }
    const grid = h('div', { class: 'fbook-grid' });
    for (const f of w.formulas) {
      const mode = w.modes.find(x => x.id === f.unlock);
      grid.append(h('article', { class: 'fcard sheet' },
        h('h3', {}, f.title),
        f.tex ? h('div', { html: TeX.block(f.tex) }) : null,
        f.text ? h('div', { class: 'ftext', html: rich(f.text) }) : null,
        f.note ? h('p', { class: 'muted fnote', html: rich(f.note) }) : null,
        h('span', { class: 'fsrc' }, 'geübt in: ' + (mode ? mode.title : f.unlock))
      ));
    }
    sec.append(grid);
    out.push(sec);
  }
  return out;
}

/**
 * Knopf „Formelheft“ für die Kopfzeile. Laptop: Spalte rechts ein-/ausklappen.
 * Handy: Fenster über der Seite. Beides ohne den Modus zu verlassen.
 */
function fbookBtn() {
  const b = h('button', { class: 'btn small fbook-top', type: 'button', 'aria-label': 'Formelheft', 'aria-pressed': String(FbDock.shown()),
    onclick: () => { Sound.play('click'); if (FbDock.wide()) FbDock.toggle(); else openFormelheft(); } },
  Sprites.el('fbook', 2, { alt: '' }), h('span', { class: 'bl' }, 'Formelheft'));
  return b;
}

/* ---------------- Formelheft daneben (Laptop) ----------------
   Ab 1100 px Breite steht das Heft als feste Spalte rechts; die Seite rückt zur Seite.
   Offen/zu wird pro Gerät gemerkt (settings), die Spalte folgt jedem Bildschirmwechsel. */
const FbDock = {
  mq: window.matchMedia ? window.matchMedia('(min-width: 1100px)') : null,
  el: null, key: '',
  wide() { return !!(this.mq && this.mq.matches); },
  on() { return !!Store.data.settings.fbDock; },
  allowed() { return /^w\d+/.test(Router.current || ''); },
  shown() { return this.on() && this.allowed() && this.wide(); },
  toggle() { Store.data.settings.fbDock = !this.on(); Store.save(); this.refresh(); },
  refresh() {
    const show = this.on() && this.allowed();
    document.body.classList.toggle('fb-docked', show);
    $$('.fbook-top').forEach(b => b.setAttribute('aria-pressed', String(show && this.wide())));
    if (!show) { if (this.el) this.el.hidden = true; return; }
    if (!this.el) { this.el = h('aside', { class: 'fb-dock', 'aria-label': 'Mein Formelheft' }); document.body.append(this.el); }
    this.el.hidden = false;
    const where = Help.where || {};
    const wid = where.world ? where.world.id : (/^(w\d+)/.exec(Router.current || '') || [])[1] || null;
    const exam = !!(where.mode && where.mode.id === 'boss');
    const key = [wid, exam].join('|');
    if (key === this.key && this.el.childElementCount) return; // gleiche Welt: Scrollstand behalten
    this.key = key;
    this.el.innerHTML = '';
    this.el.scrollTop = 0;
    this.el.append(
      h('div', { class: 'fb-dock-h' },
        h('h2', { class: 'ink' }, 'Mein Formelheft'),
        h('button', { class: 'btn small', type: 'button', onclick: () => this.toggle() }, 'Zuklappen')),
      exam
        ? h('div', { class: 'note', html: rich('**Schularbeit:** Das Formelheft ist erlaubt, wie in echt.') })
        : h('p', { class: 'muted' }, 'Alle Formeln aus deinem Heft. Die aktuelle Welt steht oben.'),
      ...formelSections({ first: wid, skipEmpty: true }));
  }
};
if (FbDock.mq) {
  const onMq = () => FbDock.refresh();
  if (FbDock.mq.addEventListener) FbDock.mq.addEventListener('change', onMq); else if (FbDock.mq.addListener) FbDock.mq.addListener(onMq);
}
Router.after.push(() => FbDock.refresh());

/**
 * Formelheft als Fenster über der aktuellen Seite (Zwischenstand bleibt, nichts wird verlassen).
 * In der Schularbeit (Boss) gilt wie in echt: Das ganze Formelheft ist erlaubt, auch noch gesperrte Formeln.
 */
function openFormelheft() {
  const where = Help.where || {};
  const wid = where.world ? where.world.id : (/^(w\d+)/.exec(Router.current || '') || [])[1] || null;
  const exam = !!(where.mode && where.mode.id === 'boss');
  let close = () => {};
  const secs = formelSections({ first: wid, skipEmpty: true });
  const box = h('div', { class: 'modal stack fbook-sheet', 'aria-label': 'Mein Formelheft' },
    h('div', { class: 'fbook-sheet-h' },
      h('h2', { class: 'ink' }, 'Mein Formelheft'),
      h('button', { class: 'btn small', type: 'button', onclick: () => close() }, 'Schließen')),
    exam
      ? h('div', { class: 'note', html: rich('**Schularbeit:** Das Formelheft ist erlaubt, wie in echt. Deine Antworten bleiben, wie sie sind.') })
      : h('p', { class: 'muted' }, 'Alle Formeln aus deinem Heft. Deine Eingaben auf der Seite bleiben, wie sie sind.'),
    secs.length ? secs : h('p', { class: 'muted' }, 'Noch keine Formeln.'),
    h('button', { class: 'btn primary block', type: 'button', onclick: () => close() }, exam ? 'Zurück zur Schularbeit' : 'Zurück zur Seite'));
  close = Overlay.open(box);
}

/* ---------------- Info: Version, Changelog, Einstellungen ---------------- */
/* ---------------- Orden (Erfolge) ---------------- */
Router.add('erfolge', root => {
  root.append(topbar({ title: 'Meine Orden', sub: `${Erfolge.count()} von ${Erfolge.LIST.length}`, back: 'karte', backLabel: 'Karte' }));
  const list = h('ul', { class: 'orden-grid' });
  for (const e of Erfolge.LIST) {
    const got = Erfolge.has(e.id);
    const t = got ? new Date(+Store.data.erfolge[e.id]) : null;
    list.append(h('li', { class: 'orden' + (got ? ' got' : ' locked') },
      h('span', { class: 'or-icon', html: Sprites.img(got ? 'e_' + e.id : 'orLocked', 3, { alt: '' }) }),
      h('span', { class: 'or-txt' },
        h('b', {}, e.title),
        h('span', { class: 'muted' }, e.how),
        got ? h('span', { class: 'or-date muted' }, 'erhalten am ' + t.toLocaleDateString('de-AT')) : h('span', { class: 'sr-only' }, 'noch nicht erhalten'))));
  }
  root.append(h('p', { class: 'muted' }, 'Orden gibt es für Ausdauer und Neugier. Für Sterne und Noten zählen sie nicht.'), list);
  // Neue Orden: kurz glänzen lassen (nur die zuletzt erhaltenen, höchstens drei)
  if (typeof Particles !== 'undefined') {
    const recent = Erfolge.LIST.filter(e => Erfolge.has(e.id) && Date.now() - Store.data.erfolge[e.id] < 864e5).slice(-3);
    recent.forEach((e, k) => { const im = $(`.orden:nth-child(${Erfolge.LIST.indexOf(e) + 1}) img`, list); if (im) setTimeout(() => Particles.at(im, 'spark', 5, { at: 'top' }), 300 + k * 200); });
  }
});

Router.add('info', root => {
  const s = Store.data.settings;
  let infoSync = null;
  root.append(topbar({ title: 'Info & Changelog', sub: `Version ${APP.version}`, back: 'karte', backLabel: 'Karte' }));

  const themeChips = h('div', { class: 'seg', role: 'group', 'aria-label': 'Papier' });
  [['auto', 'wie System'], ['light', 'Tagpapier'], ['dark', 'Nachtpapier']].forEach(([k, l]) => {
    const c = h('button', { class: 'chip', 'aria-pressed': String(s.theme === k) }, l);
    c.addEventListener('click', () => { Theme.set(k); $$('.chip', themeChips).forEach(x => x.setAttribute('aria-pressed', 'false')); c.setAttribute('aria-pressed', 'true'); });
    themeChips.append(c);
  });
  // Ton, Lautstärke, Vibration, Effekte gelten pro Gerät (settings werden nie synchronisiert)
  const chips = (label, items, cur, onPick) => {
    const g = h('div', { class: 'seg', role: 'group', 'aria-label': label });
    items.forEach(([k, l]) => {
      const c = h('button', { class: 'chip', 'aria-pressed': String(cur() === k) }, l);
      c.addEventListener('click', () => { onPick(k); g.sync(); });
      g.append(c);
    });
    g.sync = () => $$('.chip', g).forEach((c, i) => c.setAttribute('aria-pressed', String(cur() === items[i][0])));
    return g;
  };
  const soundChips = chips('Ton', [[false, 'Ton aus'], [true, 'Ton an']], () => Sound.on, k => { Sound.setEnabled(k); if (k) Sound.play('right', { force: true }); });
  const onSnd = () => soundChips.sync();
  document.addEventListener('kk-sound', onSnd);
  const volOut = h('span', { class: 'val' }, Math.round(Sound.volume * 100) + ' %');
  const vol = h('input', { type: 'range', id: 'set-vol', min: 0, max: 100, step: 5, value: Math.round(Sound.volume * 100), 'aria-label': 'Lautstärke' });
  vol.addEventListener('input', () => { Sound.setVolume(vol.value / 100); volOut.textContent = vol.value + ' %'; });
  vol.addEventListener('change', () => { Store.save(); Sound.play('bell', { force: true }); });
  const volWrap = h('div', { class: 'slider' }, h('label', { class: 'lab', for: 'set-vol' }, h('span', {}, 'Lautstärke'), volOut), vol);
  // Musik: eigener Kanal mit eigener Lautstärke, Prüfungsruhe in der Schularbeit, Musik-Box zum Probehören
  let musicSet = null, onMus = null;
  if (typeof Music !== 'undefined') {
    const musChips = chips('Musik', [[false, 'Musik aus'], [true, 'Musik an']], () => Music.enabled, k => Music.setEnabled(k));
    onMus = () => musChips.sync();
    document.addEventListener('kk-music', onMus);
    const mv = Math.round((Number.isFinite(+s.musicVol) ? +s.musicVol : .35) * 100);
    const mOut = h('span', { class: 'val' }, mv + ' %');
    const mVol = h('input', { type: 'range', id: 'set-mvol', min: 0, max: 100, step: 5, value: mv, 'aria-label': 'Musik-Lautstärke' });
    mVol.addEventListener('input', () => { Music.setVolume(mVol.value / 100); mOut.textContent = mVol.value + ' %'; });
    const quiet = chips('Prüfungsruhe', [[true, 'Prüfungsruhe an'], [false, 'Prüfungsruhe aus']], () => s.examQuiet !== false, k => { s.examQuiet = k; Store.save(); Music.mood(Music.mood()); });
    musicSet = h('div', { class: 'stack-s' }, h('span', { class: 'pixel' }, 'Musik'), musChips,
      h('div', { class: 'slider' }, h('label', { class: 'lab', for: 'set-mvol' }, h('span', {}, 'Musik-Lautstärke'), mOut), mVol),
      h('p', { class: 'muted' }, 'Prüfungsruhe: In der Schularbeit blendet die Musik aus, wie in einer echten Prüfung.'), quiet,
      h('div', {}, h('button', { class: 'btn small', type: 'button', onclick: () => Router.go('musik') }, 'Musik-Box: alle Themen anhören')));
  }
  const vibChips = Haptics.supported()
    ? chips('Vibration', [[true, 'Vibration an'], [false, 'Vibration aus']], () => s.vibrate !== false, k => { s.vibrate = k; Store.save(); if (k) Haptics.buzz('right'); })
    : h('p', { class: 'muted' }, 'Dieses Gerät kann nicht vibrieren (z. B. iPhone).');
  // Effekte: „auto“ = voll, außer das Gerät wünscht weniger Bewegung (dann aus)
  const fxChips = chips('Effekte', [['voll', 'voll'], ['dezent', 'dezent'], ['aus', 'aus']], () => Fx.level(), k => {
    s.fx = k === (Fx.reduced() ? 'aus' : 'voll') ? 'auto' : k; Store.save(); Fx.apply();
  });
  const fxNote = Fx.reduced() ? h('p', { class: 'muted' }, 'Dein Gerät wünscht weniger Bewegung, deshalb sind die Effekte von selbst aus. „Dezent“ kannst du trotzdem wählen.') : null;
  // Sprechblasen: tippen wie im Rollenspiel oder sofort ganz da (bei Effekte „aus“ immer sofort)
  const textChips = chips('Sprechblasen', [[false, 'Text tippt'], [true, 'Text sofort']], () => !!s.textInstant, k => { s.textInstant = k; Store.save(); });

  const resetWrap = h('div', { class: 'row' });
  const resetBtn = h('button', { class: 'btn red small' }, 'Fortschritt löschen');
  resetBtn.addEventListener('click', () => {
    resetWrap.innerHTML = '';
    resetWrap.append(h('span', {}, Sync.email ? 'Wirklich alle Sterne und Formeln löschen, auch auf deinen anderen Geräten?' : 'Wirklich alle Sterne und Formeln löschen?'),
      h('button', { class: 'btn red small', onclick: async () => { const r = await Sync.reset(); toast(r === 'pending' ? 'Gelöscht. Der Server folgt beim nächsten Sync.' : 'Fortschritt gelöscht.'); Router.go('karte'); } }, 'Ja, löschen'),
      h('button', { class: 'btn small', onclick: () => { resetWrap.innerHTML = ''; resetWrap.append(resetBtn); } }, 'Abbrechen'));
  });
  resetWrap.append(resetBtn);

  root.append(h('div', { class: 'stack' },
    h('section', { class: 'sheet lined stack' },
      h('h2', {}, 'Einstellungen'),
      h('div', { class: 'stack-s' }, h('span', { class: 'pixel' }, 'Papier'), themeChips),
      h('div', { class: 'stack-s' }, h('span', { class: 'pixel' }, 'Ton'), soundChips, volWrap),
      musicSet,
      h('div', { class: 'stack-s' }, h('span', { class: 'pixel' }, 'Vibration'), vibChips),
      h('div', { class: 'stack-s' }, h('span', { class: 'pixel' }, 'Effekte'), fxChips, fxNote),
      h('div', { class: 'stack-s' }, h('span', { class: 'pixel' }, 'Sprechblasen'), textChips),

      h('div', { class: 'stack-s' }, h('span', { class: 'pixel' }, 'Sync'), h('p', { class: 'muted' }, 'Spielen geht ohne Login. Angemeldet hast du am PC und am Handy denselben Stand.'), (infoSync = syncStatusEl(true))),
      h('div', { class: 'stack-s' }, h('span', { class: 'pixel' }, 'Speicher'),
        h('p', { class: 'muted' }, Store.available ? 'Dein Fortschritt wird in diesem Browser gespeichert, mit Login zusätzlich am Server.' : 'Speichern ist hier nicht möglich. Das Spiel läuft trotzdem.'),
        resetWrap)
    ),
    h('section', { class: 'sheet lined stack' },
      h('h2', {}, 'Changelog'),
      ...CHANGELOG.map(c => h('div', { class: 'stack-s' },
        h('h3', { class: 'ink' }, `Version ${c.v} · ${c.date}`),
        h('ul', { class: 'clog' }, ...c.items.map(t => h('li', { html: rich(t) })))))
    ),
    h('section', { class: 'sheet lined stack-s' },
      h('h2', {}, 'Über das Heft'),
      h('p', {}, 'Ein Lernspiel für die Physik-Schularbeit (Oberstufe). Welt für Welt kommt dazu.'),
      h('p', { class: 'muted' }, 'Schriften: Pixelify Sans, Patrick Hand, STIX Two Text (Google Fonts).')
    )
  ));
  return () => { if (infoSync) infoSync.off(); document.removeEventListener('kk-sound', onSnd); if (onMus) document.removeEventListener('kk-music', onMus); };
});

/* ---------------- Sprite-Galerie (Abnahme der Pixel-Animationen, nicht verlinkt) ----------------
   Jede Animation jeder Figur läuft in Schleife, mit ihrem Weg (motion). Fehlende Pflicht-Animationen stehen rot da. */
const FIGURES = [
  { fig: 'prof', who: 'Prof. Gamma' }, { fig: 'prof', who: 'Zweistein', over: { h: '#ffd43b', H: '#dfa000' } },
  { fig: 'einstein', who: 'Einstein' }, { fig: 'karo', who: 'Spielfigur (Karo)' },
  { fig: 'michelson', who: 'Michelson' }, { fig: 'morley', who: 'Morley' }, { fig: 'w5sani', who: 'Sanitäterin (W5)' },
  { fig: 'w7resi', who: 'Schmiedin Resi (W7)' }, { fig: 'w8foucault', who: 'Léon Foucault (W8)' },
  { fig: 'w9erato', who: 'Eratosthenes (W9)' }, { fig: 'w9tycho', who: 'Tycho Brahe (W9)' }, { fig: 'w9galilei', who: 'Galilei (W9)' }, { fig: 'w9kepler', who: 'Kepler (W9)' }
];
const FIG_REQUIRED = ['idle', 'blink', 'talk', 'jump', 'ponder', 'amazed', 'trip', 'wave', 'walk'];
const KARO_EXTRA = ['walkN', 'walkS', 'walkE'];
function spriteTile(fig, name, scale, over, label) {
  const st = Sprites.strip(fig, name, over);
  const cell = h('figure', { class: 'spr-cell' + (st ? '' : ' missing') });
  if (st) {
    const motion = st.motion ? `, kk-${st.motion} ${Math.max(st.dur, 500)}ms step-end infinite` : '';
    cell.append(frag(`<img class="px" src="${st.url}" width="${st.w * scale}" height="${st.h * scale}" alt="" style="${Sprites.stripStyle(st, scale, { loop: true }).replace(/;$/, '')}${motion ? '' : ''}">`));
    const im = cell.firstChild;
    if (st.n > 1) im.style.animation = `kk-frames ${st.dur}ms steps(${st.n},jump-none) infinite${motion}`;
    else if (motion) im.style.animation = motion.slice(2);
  } else cell.append(h('div', { class: 'spr-miss' }, 'fehlt'));
  cell.append(h('figcaption', {}, label || name, st ? h('small', {}, ` ${st.n} F · ${st.fps} fps${st.motion ? ' · ' + st.motion : ''}`) : null));
  return cell;
}
Router.add('sprites', root => {
  root.append(topbar({ title: 'Sprite-Galerie', sub: 'Abnahme der Pixel-Animationen', back: 'karte', backLabel: 'Karte' }));
  let scale = 4;
  const body = h('div', { class: 'stack' });
  const scaleChips = h('div', { class: 'seg', role: 'group', 'aria-label': 'Vergrößerung' });
  [2, 3, 4, 6].forEach(k => {
    const c = h('button', { class: 'chip', type: 'button', 'aria-pressed': String(k === scale) }, `${k}×`);
    c.addEventListener('click', () => { scale = k; $$('.chip', scaleChips).forEach(x => x.setAttribute('aria-pressed', String(x === c))); draw(); });
    scaleChips.append(c);
  });
  const draw = () => {
    body.innerHTML = '';
    let missing = 0;
    for (const f of FIGURES) {
      const need = FIG_REQUIRED.concat(f.fig === 'karo' ? KARO_EXTRA : []);
      const have = SpriteAnim.names(f.fig);
      const extra = have.filter(n => !need.includes(n));
      const miss = need.filter(n => !SpriteAnim.anim(f.fig, n));
      missing += miss.length;
      body.append(h('section', { class: 'sheet stack-s spr-fig', 'data-fig': f.fig },
        h('h2', {}, f.who, ' ', h('small', { class: miss.length ? 'red' : 'muted' }, miss.length ? `${miss.length} fehlen: ${miss.join(', ')}` : 'vollständig')),
        h('div', { class: 'spr-row' }, ...need.concat(extra).map(n => spriteTile(f.fig, n, scale, f.over)))));
    }
    const others = SpriteAnim.figs().filter(n => !FIGURES.some(f => f.fig === n));
    if (others.length) body.append(h('section', { class: 'sheet stack-s' }, h('h2', {}, 'Symbole, Knoten, Orden, Partikel'),
      h('div', { class: 'spr-row' }, ...others.flatMap(n => SpriteAnim.names(n).map(a => spriteTile(n, a, scale, null, `${n}.${a}`))))));
    body.prepend(h('p', { class: missing ? 'red' : 'muted', id: 'spr-summary' }, missing ? `${missing} Pflicht-Animationen fehlen.` : 'Alle Figuren haben alle Pflicht-Animationen.'));
    const all = h('details', { class: 'sheet' }, h('summary', {}, `Alle statischen Sprites (${Object.keys(SPR).length})`));
    const g = h('div', { class: 'row' });
    Object.keys(SPR).forEach(n => g.append(h('div', { class: 'center', style: { padding: '6px' }, html: `${Sprites.img(n, 3, { still: true })}<br><small>${n}</small>` })));
    all.append(g);
    body.append(all);
  };
  root.append(h('div', { class: 'row' }, h('span', { class: 'pixel' }, 'Größe'), scaleChips), body);
  draw();
});
