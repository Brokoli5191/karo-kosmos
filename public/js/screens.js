'use strict';
/* =====================================================================
   Bildschirme: Weltkarte, Welt-Übersicht, Modus-Rahmen, Formelheft, Info
   ===================================================================== */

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
    else if (s === 'check') el.append(h('span', { class: 'muted' }, 'Sync wird geprüft …'));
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
    Sound.play('click');
  });

  const head = h('div', { class: 'map-head' },
    h('div', { class: 'logo-wrap' },
      h('h1', { class: 'logo' }, h('span', { class: 'l1' }, 'KARO'), h('span', { class: 'amp' }, '&'), h('span', { class: 'l2' }, 'KOSMOS')),
      h('p', { class: 'muted sub' }, 'Mein Physik-Lernheft für die Schularbeit')
    ),
    h('div', { class: 'row tools' }, soundBtn(), themeBtn)
  );

  const curWorld = (WORLD_INDEX.find(wi => isWorldPlayable(wi.id) && !worldComplete(wi.id)) || {}).id;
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
      if (playable) { Sound.play('book'); Router.go(wi.id); }
      else {
        Sound.play('locked');
       
        btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake');
        toast(`Welt ${wi.num} ist noch in Arbeit.`);
      }
    });
    if (wi.id === curWorld) btn.querySelector('.disc').append(frag('<i class="map-pin" aria-hidden="true"></i>'));
    return h('li', { class: `wnode ${idx % 2 ? 'zr' : 'zl'} ${playable ? 'open' : 'locked'}${wi.id === curWorld ? ' cur' : ''}`, 'data-wid': wi.id }, btn);
  });

  const pageL = h('section', { class: 'page page-l', 'aria-label': 'Seite 1' },
    h('div', { class: 'page-h' }, h('span', { class: 'pixel' }, 'Weltkarte'), h('span', { class: 'muted' }, 'S. 1')),
    frag('<svg class="trail" aria-hidden="true"></svg>'),
    h('ol', { class: 'nodes' }, nodes.slice(0, 5))
  );
  const formelCount = (() => { const all = allFormulas(); return { got: unlockedFormulaIds().size, all: all.length }; })();
  const extras = h('div', { class: 'extras' },
    h('button', { class: 'note-btn note tape', type: 'button', onclick: () => Router.go('formelheft') },
      h('span', { class: 'pixel ink big' }, 'Mein Formelheft'),
      h('span', {}, `${formelCount.got} von ${formelCount.all} Formeln freigeschaltet`)),
    (() => {
      const n = Fehlerheft.list().length;
      return h('button', { class: 'note-btn note tilt-l fe-note', type: 'button', onclick: () => Router.go('fehlerheft') },
        h('span', { class: 'pixel red big' }, 'Mein Fehlerheft'),
        h('span', {}, n ? `${n} ${n === 1 ? 'Aufgabe' : 'Aufgaben'} zum Wiederholen` : 'Noch leer'));
    })(),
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
  function drawTrails() {
    for (const page of [pageL, pageR]) {
      const svg = page.querySelector('svg.trail');
      const pr = page.getBoundingClientRect();
      const pts = $$('.disc', page).map(d => { const r = d.getBoundingClientRect(); return [r.left - pr.left + r.width / 2, r.top - pr.top + r.height / 2]; });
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
        const r = l.getBoundingClientRect();
        return `<rect x="${r.left - pr.left - 6}" y="${r.top - pr.top - 4}" width="${r.width + 12}" height="${r.height + 8}" rx="8" fill="#000"/>`;
      }).join('');
      const mid = maskId + (page === pageL ? '-l' : '-r'), all = `x="-40" y="-40" width="${pr.width + 80}" height="${pr.height + 80}"`;
      svg.innerHTML = `<defs><mask id="${mid}" maskUnits="userSpaceOnUse" ${all}><rect ${all} fill="#fff"/>${holes}</mask></defs>`
        + `<path d="${d}" class="trail-path" mask="url(#${mid})"/>`;
    }
  }
  requestAnimationFrame(() => { drawTrails(); if (Fx.pendingWorld) { const wid = Fx.pendingWorld; Fx.pendingWorld = null; worldDoneFx(wid); } });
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
    const pr = page.getBoundingClientRect();
    const c = el => { const r = $('.disc', el).getBoundingClientRect(); return [r.left - pr.left + r.width / 2, r.top - pr.top + r.height / 2]; };
    const [x0, y0] = c(from), [x1, y1] = c(to), my = (y0 + y1) / 2;
    const svg = page.querySelector('svg.trail');
    const seg = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    seg.setAttribute('d', `M${x0} ${y0} C${x0} ${my} ${x1} ${my} ${x1} ${y1}`);
    seg.setAttribute('class', 'trail-new'); seg.setAttribute('pathLength', '1');
    const base = svg.querySelector('.trail-path'); if (base) seg.setAttribute('mask', base.getAttribute('mask')); // Beschriftungen bleiben frei
    svg.append(seg);
    const L = seg.getTotalLength();
    const walker = h('span', { class: 'walker', 'aria-hidden': 'true', html: Sprites.img('prof', 1) });
    page.append(walker);
    Fx.run(k => {
      const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      const pt = seg.getPointAtLength(L * e);
      walker.style.transform = `translate(${pt.x - 9}px, ${pt.y - 24 - Math.abs(Math.sin(k * Math.PI * 6)) * 3}px)`;
      if (k >= 1) { walker.remove(); stampIt(); }
    }, 600);
    setTimeout(() => { walker.remove(); }, 900);
  }
  const onR = () => drawTrails();
  window.addEventListener('resize', onR);
  document.fonts && document.fonts.ready.then(drawTrails).catch(() => {});
  return () => { window.removeEventListener('resize', onR); syncNote.off(); };
});

/* ---------------- Welt-Übersicht ---------------- */
Router.add('world', (root, p) => {
  const w = WORLDS[p.world];
  if (!w || !isWorldPlayable(p.world)) {
    root.append(topbar({ title: 'Welt ' + (p.world || '').slice(1), back: 'karte', backLabel: 'Karte' }),
      h('div', { class: 'sheet stack' }, h('h2', {}, 'In Arbeit'), h('p', {}, 'Diese Welt wird gerade gebaut.')));
    return;
  }
  const st = Progress.worldStars(w.id);
  root.append(
    topbar({ title: `Welt ${w.num}`, sub: w.full, back: 'karte', backLabel: 'Karte', right: fbookBtn() }),
    h('div', { class: 'world-head stack' },
      h('h1', { class: 'world-title' }, w.title),
      h('div', { class: 'row' }, h('span', { html: starsHTML(st.max ? Math.round(3 * st.got / st.max) : 0) }), h('span', { class: 'muted' }, `${st.got} von ${st.max} Sternen`)),
      w.intro ? profSays(w.intro) : null,
      w.warn ? h('div', { class: 'fb bad world-warn', role: 'note' }, h('div', { class: 'fb-h' }, w.warn.title), h('div', { html: rich(w.warn.text) })) : null
    )
  );
  const list = h('ol', { class: 'mode-list' });
  w.modes.forEach((m, i) => {
    const pr = Progress.mode(w.id, m.id);
    const locked = m.requires && !Progress.isDone(w.id, m.requires);
    const card = h('button', { class: `mode-card ${locked ? 'locked' : ''} ${i % 3 === 1 ? 'tape right' : ''} ${i % 3 === 2 ? 'dogear' : ''}`, type: 'button' });
    card.innerHTML = `
      <span class="ico">${Sprites.img(locked ? 'lock' : m.icon, locked ? 3 : 3)}</span>
      <span class="txt">
        <span class="nr">Modus ${i + 1}</span>
        <h3>${esc(m.title)}</h3>
        <span class="desc">${rich(locked ? (m.lockedText || 'Noch gesperrt.') : m.desc)}</span>
        ${m.stars ? `<span>${starsHTML(pr.stars || 0)}</span>` : ''}
      </span>
      ${pr.done ? '<span class="badge">geschafft</span>' : ''}`;
    card.addEventListener('click', () => {
      if (locked) { Sound.play('locked'); toast(m.lockedText || 'Noch gesperrt.'); return; }
      Sound.play('click');
      Router.go(`${w.id}-${m.id}`);
    });
    list.append(h('li', {}, card));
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
    finish: (stars, msg) => finishMode(w.id, m.id, stars, { msg }),
    part: k => Progress.part(w.id, m.id, k),
    setPart: (k, v) => Progress.setPart(w.id, m.id, k, v),
    done: () => Progress.isDone(w.id, m.id)
  };
  return m.render(body, ctx);
});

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
  const unlocked = unlockedFormulaIds();
  const all = allFormulas();
  root.append(
    topbar({ title: 'Mein Formelheft', sub: `${unlocked.size} von ${all.length} Formeln`, back: 'karte', backLabel: 'Karte' }),
    h('div', { class: 'note crumbs', html: rich('Jede Formel erscheint hier, sobald du den passenden Modus geschafft hast. Die Formeln stehen so in deinem Heft; die Striche bedeuten je nach Kapitel Verschiedenes.') })
  );
  root.append(...formelSections());
});

/**
 * Abschnitte des Formelhefts. all: auch noch gesperrte Formeln zeigen (Schularbeit: ganzes Heft erlaubt).
 * first: diese Welt zuerst. skipEmpty: Welten ohne Formeln weglassen.
 */
function formelSections({ all = false, first = null, skipEmpty = false } = {}) {
  const unlocked = unlockedFormulaIds();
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
      if (all || unlocked.has(f.id)) {
        grid.append(h('article', { class: 'fcard sheet' },
          h('h3', {}, f.title),
          f.tex ? h('div', { html: TeX.block(f.tex) }) : null,
          f.text ? h('div', { class: 'ftext', html: rich(f.text) }) : null,
          f.note ? h('p', { class: 'muted fnote', html: rich(f.note) }) : null,
          h('span', { class: 'fsrc' }, 'aus: ' + (mode ? mode.title : f.unlock))
        ));
      } else {
        const go = h('button', { class: 'btn small', onclick: () => Router.go(`${wi.id}-${f.unlock}`) }, 'Hinspielen');
        grid.append(h('article', { class: 'fcard sheet locked' },
          h('h3', {}, f.title),
          h('div', { class: 'cover note' }, h('span', { html: Sprites.img('lock', 2) }), h('span', {}, 'Freischalten mit: ', h('b', {}, mode ? mode.title : f.unlock)), go)
        ));
      }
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
  const b = h('button', { class: 'btn small fbook-top', type: 'button', 'aria-label': 'Formelheft', title: 'Formelheft', 'aria-pressed': String(FbDock.shown()),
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
  allowed() { return /^w\d/.test(Router.current || ''); },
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
    const wid = where.world ? where.world.id : (/^(w\d)/.exec(Router.current || '') || [])[1] || null;
    const exam = !!(where.mode && where.mode.id === 'boss');
    const key = [wid, exam, unlockedFormulaIds().size].join('|');
    if (key === this.key && this.el.childElementCount) return; // gleiche Welt: Scrollstand behalten
    this.key = key;
    this.el.innerHTML = '';
    this.el.scrollTop = 0;
    this.el.append(
      h('div', { class: 'fb-dock-h' },
        h('h2', { class: 'ink' }, 'Mein Formelheft'),
        h('button', { class: 'btn small', type: 'button', onclick: () => this.toggle() }, 'Zuklappen')),
      exam
        ? h('div', { class: 'note', html: rich('**Schularbeit:** Das Formelheft ist erlaubt – hier stehen alle Formeln, auch die noch nicht freigeschalteten.') })
        : h('p', { class: 'muted' }, 'Dein Formelheft: freigeschaltete Formeln und was noch fehlt. Die aktuelle Welt steht oben.'),
      ...formelSections({ all: exam, first: wid, skipEmpty: true }));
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
  const wid = where.world ? where.world.id : (/^(w\d)/.exec(Router.current || '') || [])[1] || null;
  const exam = !!(where.mode && where.mode.id === 'boss');
  let close = () => {};
  const secs = formelSections({ all: exam, first: wid, skipEmpty: true });
  const box = h('div', { class: 'modal stack fbook-sheet', 'aria-label': 'Mein Formelheft' },
    h('div', { class: 'fbook-sheet-h' },
      h('h2', { class: 'ink' }, 'Mein Formelheft'),
      h('button', { class: 'btn small', type: 'button', onclick: () => close() }, 'Schließen')),
    exam
      ? h('div', { class: 'note', html: rich('**Schularbeit:** Das Formelheft ist erlaubt – hier stehen alle Formeln, auch die noch nicht freigeschalteten. Deine Antworten bleiben, wie sie sind.') })
      : h('p', { class: 'muted' }, 'Hier stehen die Formeln, die du schon freigeschaltet hast. Deine Eingaben auf der Seite bleiben, wie sie sind.'),
    secs.length ? secs : h('p', { class: 'muted' }, 'Noch keine Formeln.'),
    h('button', { class: 'btn primary block', type: 'button', onclick: () => close() }, exam ? 'Zurück zur Schularbeit' : 'Zurück zur Seite'));
  close = Overlay.open(box);
}

/* ---------------- Info: Version, Changelog, Einstellungen ---------------- */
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
  const vibChips = Haptics.supported()
    ? chips('Vibration', [[true, 'Vibration an'], [false, 'Vibration aus']], () => s.vibrate !== false, k => { s.vibrate = k; Store.save(); if (k) Haptics.buzz('right'); })
    : h('p', { class: 'muted' }, 'Dieses Gerät kann nicht vibrieren (z. B. iPhone).');
  // Effekte: „auto“ = voll, außer das Gerät wünscht weniger Bewegung (dann dezent)
  const fxChips = chips('Effekte', [['voll', 'voll'], ['dezent', 'dezent'], ['aus', 'aus']], () => Fx.level(), k => {
    s.fx = k === (Fx.reduced() ? 'dezent' : 'voll') ? 'auto' : k; Store.save(); Fx.apply();
  });
  const fxNote = Fx.reduced() ? h('p', { class: 'muted' }, 'Dein Gerät wünscht weniger Bewegung, deshalb sind die Effekte von selbst dezent.') : null;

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
      h('div', { class: 'stack-s' }, h('span', { class: 'pixel' }, 'Vibration'), vibChips),
      h('div', { class: 'stack-s' }, h('span', { class: 'pixel' }, 'Effekte'), fxChips, fxNote),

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
  return () => { if (infoSync) infoSync.off(); document.removeEventListener('kk-sound', onSnd); };
});

/* ---------------- Sprite-Bogen (Kontrolle, nicht verlinkt) ---------------- */
Router.add('sprites', root => {
  root.append(topbar({ title: 'Sprite-Bogen', back: 'karte', backLabel: 'Karte' }));
  const g = h('div', { class: 'row' });
  Object.keys(SPR).forEach(n => g.append(h('div', { class: 'sheet center', style: { padding: '8px' }, html: `${Sprites.img(n, 4)}<br><small>${n}</small>` })));
  root.append(g);
});
