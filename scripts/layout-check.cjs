#!/usr/bin/env node
/* =====================================================================
   Layout-Prüfung auf allen Seiten: 360×780 und 1440×900, hell und dunkel.
   Je Seite: Konsolenfehler, seitlich verschiebbare Seite, abgeschnittene oder nur
   per Scrollen lesbare Formeln (.fx, .m-long, .m), Tippflächen < 44 px, Sprechblasen
   ohne SVG-Umriss. Ausgabe: Befunde je Variante + Summe, Exit 1 bei Befunden.
   Aufruf: node scripts/layout-check.cjs  (Server auf KK_URL, Standard :8765) · KK_ROUTES=w1,w2-gamma
   Ausnahmen Tippfläche: Links im Fließtext (WCAG 2.5.8, „inline“), deaktivierte Elemente,
   Elemente, deren Klickfläche ein umschließendes <label> ≥ 44 px liefert.
   ===================================================================== */
const { chromium } = require('playwright');
const BASE = process.env.KK_URL || 'http://localhost:8765/';
const MIN = 44;

(async () => {
  const b = await chromium.launch();
  const all = [];
  for (const scheme of ['light', 'dark']) for (const [W, H] of [[360, 780], [1440, 900]]) {
    const tag = `${scheme} ${W}×${H}`;
    const p = await b.newPage({ viewport: { width: W, height: H }, colorScheme: scheme });
    const errs = [];
    p.on('pageerror', e => errs.push(e.message));
    p.on('console', m => { if (m.type() === 'error' && !/status of 404/.test(m.text())) errs.push(m.text()); });
    p.on('response', r => { if (r.status() >= 400 && !r.url().includes('/api/')) errs.push(`HTTP ${r.status()} ${r.url()}`); });
    await p.goto(BASE + '#karte'); await p.waitForTimeout(300);
    await p.evaluate(() => {
      Object.assign(Store.data.settings, { soundAsked: true, musicAsked: true, onboarded: true, textInstant: true, theme: 'auto' });
      Store.save(); try { sessionStorage.setItem('kk.title', '1'); } catch (e) { /* egal */ }
    });
    await p.reload(); await p.waitForTimeout(500);
    await p.evaluate(() => document.querySelectorAll('.snd-ask, .kk-title, .onboard').forEach(a => a.remove()));
    const routes = process.env.KK_ROUTES ? process.env.KK_ROUTES.split(',') : await p.evaluate(() => {
      const r = ['karte', 'info', 'formelheft', 'fehlerheft', 'erfolge', 'musik'];
      for (const w of Object.keys(WORLDS)) { r.push(w); for (const m of WORLDS[w].modes) if (m.render) r.push(`${w}-${m.id}`); }
      return r;
    });
    let n = 0;
    for (const r of routes) {
      const e0 = errs.length;
      await p.evaluate(r => { Overlay.closeAll(); location.hash = r; }, r);
      await p.waitForFunction(r => Router.current === r && !document.documentElement.dataset.tr, r, { timeout: 3000 }).catch(() => {});
      await p.waitForTimeout(350);
      const f = await p.evaluate(MIN => {
        const out = [];
        const vis = el => { const s = getComputedStyle(el); return el.getClientRects().length && s.visibility !== 'hidden' && s.display !== 'none' && !el.closest('[hidden], [aria-hidden="true"]'); };
        const name = el => (el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).slice(0, 2).join('.') : '') + ' „' + (el.getAttribute('aria-label') || el.textContent || el.value || '').trim().replace(/\s+/g, ' ').slice(0, 28) + '“');
        // 1. seitlich verschiebbare Seite
        const sw = document.documentElement.scrollWidth;
        if (sw > innerWidth + 1) {
          const wide = [...document.querySelectorAll('#app *')].filter(e => { const r = e.getBoundingClientRect(); return r.right > innerWidth + 1 && vis(e); }).slice(0, 2).map(name);
          out.push(`Overflow: Seite ${sw}px breit (${wide.join(', ')})`);
        }
        // 2. Formeln: Blockformeln und lange Inline-Formeln dürfen nicht scrollen müssen, Inline-Formeln nicht über den Rand
        for (const el of document.querySelectorAll('#app .fx, #app .m-long, #overlay-root .fx, #overlay-root .m-long')) {
          if (!vis(el)) continue;
          if (el.scrollWidth > el.clientWidth + 1) out.push(`Formel scrollt (${el.scrollWidth}/${el.clientWidth}px): ${name(el)}`);
          if (el.scrollHeight > el.clientHeight + 2) out.push(`Formel oben/unten abgeschnitten (${el.scrollHeight}/${el.clientHeight}px): ${name(el)}`);
        }
        for (const el of document.querySelectorAll('#app .m')) {
          if (!vis(el) || el.closest('.fx, .m-long')) continue;
          const r = el.getBoundingClientRect();
          if (r.right > innerWidth + 1 || r.left < -1) { out.push(`Formel ragt aus dem Bild: ${name(el)}`); continue; }
          for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
            const s = getComputedStyle(a);
            if (/(hidden|clip)/.test(s.overflowX) || /(hidden|clip)/.test(s.overflow)) {
              const q = a.getBoundingClientRect();
              if (r.right > q.right + 1 || r.left < q.left - 1) out.push(`Formel abgeschnitten von ${name(a)}: ${name(el)}`);
              break;
            }
          }
        }
        // 3. Tippflächen
        const sel = 'button, a[href], [role="button"], [role="tab"], input[type="checkbox"], input[type="radio"], input[type="range"], select, summary, .opt';
        const small = new Map();
        for (const el of document.querySelectorAll(`#app :is(${sel}), #overlay-root :is(${sel})`)) {
          if (!vis(el) || el.disabled) continue;
          const st = getComputedStyle(el);
          if (el.tagName === 'A' && st.display === 'inline') continue;               // Link im Fließtext
          let r = el.getBoundingClientRect();
          const lab = el.closest('label');
          if (lab) { const q = lab.getBoundingClientRect(); if (q.width * q.height > r.width * r.height) r = q; }
          if (el.type === 'range') { if (r.height + 0.5 >= MIN || r.height >= 20 && r.width >= MIN) continue; } // Regler: Schiene + Griff
          if (Math.min(r.width, r.height) + 0.5 < MIN) {
            const k = name(el) + ` ${Math.round(r.width)}×${Math.round(r.height)}`;
            small.set(k, (small.get(k) || 0) + 1);
          }
        }
        for (const [k, c] of small) out.push(`Tippfläche < ${MIN}px: ${k}${c > 1 ? ` (×${c})` : ''}`);
        // 4. Sprechblasen
        const naked = [...document.querySelectorAll('.prof')].filter(n => n.getClientRects().length && !n.querySelector('.bubble-svg')).length;
        if (naked) out.push(`${naked} Sprechblase(n) ohne Umriss`);
        return out;
      }, MIN);
      for (let i = e0; i < errs.length; i++) f.push('Konsole: ' + errs[i].slice(0, 160));
      for (const x of f) all.push(`${tag.padEnd(16)} ${r.padEnd(16)} ${x}`);
      n += f.length;
    }
    console.log(`${tag}: ${routes.length} Seiten, ${n} Befund(e)`);
    await p.close();
  }
  await b.close();
  for (const x of all) console.log('  ' + x);
  console.log(all.length ? `\n${all.length} Befund(e).` : '\nKeine Befunde.');
  process.exit(all.length ? 1 : 0);
})();
